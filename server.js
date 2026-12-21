const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const { Server } = require('socket.io');
const { Pool } = require('pg');
const webpush = require('web-push');

const PORT = process.env.PORT || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

if (!process.env.DATABASE_URL || !process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.error('Missing DATABASE_URL or CLOUDINARY_* variables. Add them in Render > Environment.');
  process.exit(1);
}
// Neon يتطلب SSL. الشهادات موثوقة، لذلك نتحقق منها.
const pool = new Pool({
  connectionString: (process.env.DATABASE_URL || '').trim(),
  ssl: process.env.PGSSL === 'false' ? false : { rejectUnauthorized: true },
  max: 5,
});

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e7 });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

// الحالة تُحمّل من PostgreSQL عند التشغيل، وتُحفظ فيه بعد كل تغيير
const db = {
  users: {}, sessions: {}, posts: [], messages: [], friends: [], requests: [],
  reports: [], feedback: [], logs: [], blocks: [], mutes: [], stories: [], storyId: 1,
  notifications: [], notifId: 1,
  groups: [], pushSubs: [], groupId: 1, vapid: null,
  postId: 1, msgId: 1, logId: 1, reportId: 1, feedbackId: 1, cmtId: 0,
};
const TABLES = ['groups', 'pushsubs', 'users', 'sessions', 'posts', 'messages', 'friends', 'requests', 'reports', 'feedback', 'logs', 'blocks', 'mutes', 'stories', 'notifications', 'meta'];

async function loadAll() {
  const rows = async t => (await pool.query(`SELECT k, data FROM ${t}`)).rows;
  const byId = (a, b) => a.id - b.id;
  for (const r of await rows('users')) db.users[r.k] = r.data;
  for (const r of await rows('sessions')) db.sessions[r.k] = r.data;
  db.posts = (await rows('posts')).map(r => r.data).sort(byId);
  db.messages = (await rows('messages')).map(r => r.data).sort(byId);
  db.friends = (await rows('friends')).map(r => r.k);
  db.requests = (await rows('requests')).map(r => r.data);
  db.reports = (await rows('reports')).map(r => r.data).sort(byId);
  db.feedback = (await rows('feedback')).map(r => r.data).sort(byId);
  db.logs = (await rows('logs')).map(r => r.data).sort(byId);
  db.blocks = (await rows('blocks')).map(r => r.k);
  db.mutes = (await rows('mutes')).map(r => r.k);
  db.stories = (await rows('stories')).map(r => r.data).sort(byId);
  db.notifications = (await rows('notifications')).map(r => r.data).sort(byId);
  const meta = (await rows('meta')).find(r => r.k === 'counters');
  db.groups = (await rows('groups')).map(r => r.data).sort(byId);
  db.pushSubs = (await rows('pushsubs')).map(r => r.data);
  const vap = (await rows('meta')).find(r => r.k === 'vapid');
  if (vap) db.vapid = vap.data;
  if (meta) Object.assign(db, meta.data);
}

// المزامنة: نقارن الحالة الحالية بآخر نسخة محفوظة، ونكتب الفرق فقط داخل معاملة واحدة
const snap = {};
function entriesOf() {
  return {
    users: Object.entries(db.users),
    sessions: Object.entries(db.sessions),
    posts: db.posts.map(p => [String(p.id), p]),
    messages: db.messages.map(m => [String(m.id), m]),
    friends: db.friends.map(k => [k, true]),
    requests: db.requests.map(r => [`${r.from}|${r.to}`, r]),
    reports: db.reports.map(r => [String(r.id), r]),
    feedback: db.feedback.map(f => [String(f.id), f]),
    logs: db.logs.map(l => [String(l.id), l]),
    blocks: db.blocks.map(k => [k, true]),
    mutes: db.mutes.map(k => [k, true]),
    stories: db.stories.map(x => [String(x.id), x]),
    notifications: db.notifications.map(n => [String(n.id), n]),
    groups: db.groups.map(g => [String(g.id), g]),
    pushsubs: db.pushSubs.map(x => [x.key, x]),
    meta: [['counters', { postId: db.postId, msgId: db.msgId, logId: db.logId, reportId: db.reportId, feedbackId: db.feedbackId, cmtId: db.cmtId, storyId: db.storyId, notifId: db.notifId, groupId: db.groupId }], ['vapid', db.vapid || {}]],
  };
}
async function syncTable(client, table, entries) {
  const cur = new Map(entries.map(([k, v]) => [k, JSON.stringify(v)]));
  const prev = snap[table] || new Map();
  for (const [k, json] of cur) {
    if (prev.get(k) !== json)
      await client.query(`INSERT INTO ${table} (k, data) VALUES ($1, $2::jsonb) ON CONFLICT (k) DO UPDATE SET data = EXCLUDED.data`, [k, json]);
  }
  const gone = [...prev.keys()].filter(k => !cur.has(k));
  if (gone.length) await client.query(`DELETE FROM ${table} WHERE k = ANY($1::text[])`, [gone]);
  return cur;
}
async function flush() {
  const e = entriesOf();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const next = {};
    for (const t of Object.keys(e)) next[t] = await syncTable(client, t, e[t]);
    await client.query('COMMIT');
    Object.assign(snap, next);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
let saveT = null, chain = Promise.resolve();
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    chain = chain.then(flush).catch(err => console.error('save failed:', err.message));
  }, 150);
}

// ===== الملفات: تُرفع إلى Cloudinary (خطة مجانية بدون بطاقة)، ونحفظ الرابط الآمن =====
const CLD = { cloud: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(), key: (process.env.CLOUDINARY_API_KEY || '').trim(), secret: (process.env.CLOUDINARY_API_SECRET || '').trim() };
const isUpload = u => u.startsWith('/uploads/') || u.startsWith('https://res.cloudinary.com/');
async function storeFile(f) {
  if (/\.(apk|exe|bat|sh|msi)$/i.test(f.originalname || '')) throw new Error('نوع الملف غير مسموح به');
  const ts = Math.floor(Date.now() / 1000);
  const signature = crypto.createHash('sha1').update(`timestamp=${ts}${CLD.secret}`).digest('hex');
  const form = new FormData();
  form.append('file', new Blob([f.buffer], { type: f.mimetype || 'application/octet-stream' }), f.originalname || 'file');
  form.append('api_key', CLD.key);
  form.append('timestamp', String(ts));
  form.append('signature', signature);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLD.cloud}/auto/upload`, { method: 'POST', body: form });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.secure_url) throw new Error('cloudinary ' + r.status + ': ' + ((data.error && data.error.message) || 'no details'));
  return { url: data.secure_url, name: String(f.originalname || '').slice(0, 120), type: f.mimetype || '' };
}
// يحوّل الملفات المرفوعة إلى Cloudinary قبل وصولها للمسار
const storeMw = async (req, res, next) => {
  try {
    if (req.file) req.stored = await storeFile(req.file);
    if (req.files) req.stored = await Promise.all(req.files.map(storeFile));
    next();
  } catch (err) {
    console.error('upload failed:', err.message);
    res.status(500).json({ error: 'upload_failed', detail: String(err.message).slice(0, 200) });
  }
};

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(err => {
  console.error(err);
  if (!res.headersSent) res.status(500).json({ error: 'generic' });
});

const online = new Map(); // username -> Set(socketId)
const now = () => Date.now();
const clean = s => String(s || '').trim().toLowerCase();
const USER_RE = /^[a-z0-9_]{3,20}$/;
const GMAIL_RE = /^[a-z0-9.]{6,30}@gmail\.com$/;

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const newSalt = () => crypto.randomBytes(16).toString('hex');
const findByEmail = e => Object.values(db.users).find(u => u.email === e);
const pairKey = (a, b) => [a, b].sort().join('|');
const friendsOf = u => db.friends.filter(k => k.split('|').includes(u)).map(k => k.split('|').find(x => x !== u));
const areFriends = (a, b) => db.friends.includes(pairKey(a, b));
const blockKey = (a, b) => `${a}>${b}`;
const isBlocked = (a, b) => db.blocks.includes(blockKey(a, b)) || db.blocks.includes(blockKey(b, a));
const mutesOf = u => db.mutes.filter(k => k.startsWith(u + '>')).map(k => k.split('>')[1]);
const card = u => ({ username: u, name: db.users[u].name, bio: db.users[u].bio, online: online.has(u), avatar: db.users[u].avatar || '', seen: db.users[u].seen || 0 });
const fullUser = u => ({ username: u.username, name: u.name, email: u.email, bio: u.bio, role: u.role, createdAt: u.createdAt, avatar: u.avatar || '', hideFriends: !!u.hideFriends, mutes: mutesOf(u.username), saved: u.saved || [] });

function makeSession(username) {
  const tok = crypto.randomBytes(32).toString('hex');
  db.sessions[tok] = username;
  save();
  return tok;
}
function logAdmin(by, action, target) {
  db.logs.push({ id: db.logId++, by, action, target, time: now() });
  if (db.logs.length > 1000) db.logs.shift();
}

function auth(req, res, next) {
  const tok = (req.headers.authorization || '').replace('Bearer ', '');
  const un = db.sessions[tok];
  const u = un && db.users[un];
  if (!u) return res.status(401).json({ error: 'login' });
  if (u.suspended) return res.status(403).json({ error: 'suspended' });
  if (ADMIN_EMAIL && u.email === ADMIN_EMAIL && u.role !== 'admin') { u.role = 'admin'; save(); }
  req.user = u;
  req.token = tok;
  next();
}
function adminOnly(req, res, next) {
  auth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    const need = process.env.ADMIN_KEY || '';
    if (!need) return res.status(503).json({ error: 'admin_disabled' });
    const given = Buffer.from(String(req.headers['x-admin-key'] || ''));
    const want = Buffer.from(need);
    if (given.length !== want.length || !crypto.timingSafeEqual(given, want))
      return res.status(403).json({ error: 'bad_admin_key' });
    next();
  });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== فحص الاتصال: افتح /api/health في المتصفح =====
app.get('/api/health', wrap(async (req, res) => {
  let database = 'error', tables = false;
  try {
    await pool.query('SELECT 1');
    database = 'connected';
    const r = await pool.query("SELECT to_regclass('public.users') AS t");
    tables = !!r.rows[0].t;
  } catch (err) {
    console.error('health db check failed:', err.message);
  }
  let cloudinary = 'missing';
  if (CLD.cloud && CLD.key && CLD.secret) {
    cloudinary = 'auth_failed';
    try {
      const r = await fetch(`https://api.cloudinary.com/v1_1/${CLD.cloud}/usage`, {
        headers: { Authorization: 'Basic ' + Buffer.from(`${CLD.key}:${CLD.secret}`).toString('base64') },
      });
      if (r.ok) cloudinary = 'connected';
      else cloudinary = 'auth_failed_' + r.status;
    } catch { cloudinary = 'unreachable'; }
  }
  res.json({ version: 'v27', ok: database === 'connected' && tables && cloudinary === 'connected', database,
    tables: tables ? 'ready' : 'missing', cloudinary, node: process.version });
}));

// ===== التسجيل وتسجيل الدخول =====
app.post('/api/register', (req, res) => {
  const username = clean(req.body.username);
  const email = clean(req.body.email);
  const name = String(req.body.name || '').trim().slice(0, 40);
  const password = String(req.body.password || '');
  if (!USER_RE.test(username)) return res.status(400).json({ error: 'bad_username' });
  if (!GMAIL_RE.test(email)) return res.status(400).json({ error: 'bad_gmail' });
  if (password.length < 8) return res.status(400).json({ error: 'weak_password' });
  if (!name) return res.status(400).json({ error: 'bad_name' });
  if (db.users[username] || findByEmail(email)) return res.status(409).json({ error: 'username_taken' });
  const salt = newSalt();
  db.users[username] = { username, name, email, salt, pass: hash(password, salt), bio: '',
    role: email === ADMIN_EMAIL ? 'admin' : 'user', createdAt: now(), lastLogin: now() };
  save();
  res.json({ token: makeSession(username), user: fullUser(db.users[username]) });
});

app.post('/api/login', (req, res) => {
  const id = clean(req.body.login);
  const u = db.users[id] || findByEmail(id);
  if (!u || hash(String(req.body.password || ''), u.salt) !== u.pass)
    return res.status(401).json({ error: 'wrong_login' });
  if (u.suspended) return res.status(403).json({ error: 'suspended' });
  u.lastLogin = now(); save();
  res.json({ token: makeSession(u.username), user: fullUser(u) });
});

app.post('/api/logout', auth, (req, res) => {
  delete db.sessions[req.token]; save();
  res.json({ ok: true });
});

// ===== الحساب الشخصي =====
app.get('/api/me', auth, (req, res) => res.json(fullUser(req.user)));
app.put('/api/me', auth, (req, res) => {
  req.user.name = String(req.body.name || req.user.name).trim().slice(0, 40) || req.user.name;
  req.user.bio = String(req.body.bio || '').slice(0, 300);
  if (typeof req.body.avatar === 'string' && (req.body.avatar === '' || isUpload(req.body.avatar))) req.user.avatar = req.body.avatar.slice(0, 200);
  save();
  res.json(fullUser(req.user));
});

app.post('/api/me/password', auth, (req, res) => {
  const oldPw = String(req.body.old || ''), newPw = String(req.body.password || '');
  if (hash(oldPw, req.user.salt) !== req.user.pass) return res.status(400).json({ error: 'wrong_old' });
  if (newPw.length < 8) return res.status(400).json({ error: 'weak_password' });
  req.user.salt = newSalt();
  req.user.pass = hash(newPw, req.user.salt);
  for (const t of Object.keys(db.sessions))
    if (db.sessions[t] === req.user.username && t !== req.token) delete db.sessions[t];
  save();
  res.json({ ok: true });
});

app.get('/api/users/:u', auth, (req, res) => {
  const u = clean(req.params.u), me = req.user.username, owner = db.users[u];
  if (!owner) return res.status(404).json({ error: 'not_found' });
  const posts = db.posts.filter(p => p.author === u && canSee(p, me)).reverse();
  const hide = owner.hideFriends && u !== me;
  res.json({ ...card(u), createdAt: owner.createdAt, friendsCount: hide ? null : friendsOf(u).length, friendsHidden: hide,
    friend: areFriends(me, u), blocked: db.blocks.includes(blockKey(me, u)), muted: db.mutes.includes(blockKey(me, u)), pending: db.requests.some(r => r.from === me && r.to === u),
    incoming: db.requests.some(r => r.from === u && r.to === me), postsCount: posts.length, posts, isMe: u === me });
});

app.put('/api/me/email', auth, (req, res) => {
  if (hash(String(req.body.password || ''), req.user.salt) !== req.user.pass) return res.status(400).json({ error: 'wrong_old' });
  const email = clean(req.body.email);
  const newPw = String(req.body.newPassword || '');
  if (email) {
    if (!GMAIL_RE.test(email)) return res.status(400).json({ error: 'bad_gmail' });
    const other = findByEmail(email);
    if (other && other !== req.user) return res.status(409).json({ error: 'email_taken' });
    req.user.email = email;
  }
  if (newPw) {
    if (newPw.length < 8) return res.status(400).json({ error: 'weak_password' });
    req.user.salt = newSalt();
    req.user.pass = hash(newPw, req.user.salt);
    for (const t of Object.keys(db.sessions))
      if (db.sessions[t] === req.user.username && t !== req.token) delete db.sessions[t];
  }
  save();
  res.json(fullUser(req.user));
});

app.put('/api/me/settings', auth, (req, res) => {
  if (typeof req.body.hideFriends === 'boolean') req.user.hideFriends = req.body.hideFriends;
  save(); res.json(fullUser(req.user));
});

app.post('/api/feedback', auth, (req, res) => {
  const text = String(req.body.text || '').trim().slice(0, 1000);
  if (!text) return res.status(400).json({ error: 'empty' });
  db.feedback.push({ id: db.feedbackId++, by: req.user.username, text, time: now() }); save();
  res.json({ ok: true });
});

app.get('/api/users', auth, (req, res) =>
  res.json(Object.keys(db.users).map(card))
);

// ===== الصداقات والاقتراحات =====
app.get('/api/friends', auth, (req, res) => {
  const me = req.user.username;
  res.json({
    friends: friendsOf(me).map(card),
    incoming: db.requests.filter(r => r.to === me).map(r => card(r.from)),
    outgoing: db.requests.filter(r => r.from === me).map(r => card(r.to))
  });
});

function acceptReq(from, to) {
  db.requests = db.requests.filter(r => !(r.from === from && r.to === to));
  if (!areFriends(from, to)) db.friends.push(pairKey(from, to));
}

app.post('/api/friends/:action', auth, (req, res) => {
  const me = req.user.username, other = clean(req.body.user), a = req.params.action;
  if (!db.users[other] || other === me) return res.status(400).json({ error: 'bad_user' });
  if (a === 'request') {
    if (isBlocked(me, other)) return res.status(403).json({ error: 'blocked' });
    if (areFriends(me, other)) return res.json({ ok: true });
    if (db.requests.some(r => r.from === other && r.to === me)) acceptReq(other, me);
    else if (!db.requests.some(r => r.from === me && r.to === other)) {
      db.requests.push({ from: me, to: other, time: now() });
      notify(other, { kind: 'friend', text: `${req.user.name} أرسل لك طلب صداقة` });
    }
  } else if (a === 'accept') {
    if (!db.requests.some(r => r.from === other && r.to === me)) return res.status(404).json({ error: 'not_found' });
    acceptReq(other, me);
    notify(other, { kind: 'friend', text: `${req.user.name} قبل طلب صداقتك` });
  } else if (a === 'reject') {
    db.requests = db.requests.filter(r => !(r.from === other && r.to === me));
  } else if (a === 'cancel') {
    db.requests = db.requests.filter(r => !(r.from === me && r.to === other));
  } else if (a === 'block') {
    if (!db.blocks.includes(blockKey(me, other))) db.blocks.push(blockKey(me, other));
    db.friends = db.friends.filter(k => k !== pairKey(me, other));
    db.requests = db.requests.filter(r => !((r.from === me && r.to === other) || (r.from === other && r.to === me)));
  } else if (a === 'unblock') {
    db.blocks = db.blocks.filter(k => k !== blockKey(me, other));
  } else if (a === 'mute' || a === 'unmute') {
    const k = blockKey(me, other);
    db.mutes = db.mutes.filter(x => x !== k);
    if (a === 'mute') db.mutes.push(k);
  } else if (a === 'remove') {
    db.friends = db.friends.filter(k => k !== pairKey(me, other));
    db.messages = db.messages.filter(m => !((m.from === me && m.to === other) || (m.from === other && m.to === me)));
    relay('chat:cleared', me, { with: other });
    relay('chat:cleared', other, { with: me });
  } else return res.status(400).json({ error: 'bad_action' });
  save();
  res.json({ ok: true });
});

app.get('/api/suggestions', auth, (req, res) => {
  const me = req.user.username;
  const mine = friendsOf(me);
  const pending = new Set([
    ...db.requests.filter(r => r.from === me).map(r => r.to),
    ...db.requests.filter(r => r.to === me).map(r => r.from)
  ]);
  const list = Object.keys(db.users)
    .filter(u => u !== me && !mine.includes(u) && !pending.has(u))
    .map(u => ({ ...card(u), mutual: friendsOf(u).filter(x => mine.includes(x)).length }))
    .sort((a, b) => b.mutual - a.mutual)
    .slice(0, 30);
  res.json(list);
});

// ===== المحادثات الخاصة (بين شخصين فقط) =====
app.get('/api/chats', auth, (req, res) => {
  const me = req.user.username, map = {};
  for (const m of db.messages) {
    if (m.from !== me && m.to !== me) continue;
    const other = m.from === me ? m.to : m.from;
    if (!db.users[other]) continue;
    if (!map[other] || map[other].time < m.time) map[other] = { user: card(other), last: m.text, time: m.time };
  }
  for (const g of db.groups) if (g.members.includes(me)) {
    const last = [...db.messages].reverse().find(m => m.to === 'g:' + g.id);
    map['g:' + g.id] = { user: { username: 'g:' + g.id, name: g.name, avatar: '', online: false, seen: 0 }, last: last ? (last.text || '📎') : '', time: last ? last.time : g.time, group: true };
  }
  res.json(Object.values(map).sort((a, b) => b.time - a.time));
});

app.get('/api/messages', auth, (req, res) => {
  const me = req.user.username, w = clean(req.query.with);
  if (w.startsWith('g:')) {
    const g = groupOf(w, me);
    return res.json(g ? db.messages.filter(m => m.to === 'g:' + g.id) : []);
  }
  res.json(db.messages.filter(m => (m.from === me && m.to === w) || (m.from === w && m.to === me)));
});

app.delete('/api/messages/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const m = db.messages.find(x => x.id === id);
  if (!m || m.from !== req.user.username) return res.status(403).json({ error: 'forbidden' });
  db.messages = db.messages.filter(x => x.id !== id);
  save();
  relay('msg:delete', m.to, { id });
  relay('msg:delete', m.from, { id });
  res.json({ ok: true });
});

app.post('/api/messages/:id/react', auth, (req, res) => {
  const m = db.messages.find(x => x.id === Number(req.params.id));
  const emoji = String(req.body.emoji || '');
  const u = req.user.username;
  if (!m || (m.from !== u && m.to !== u) || !REACTIONS.includes(emoji)) return res.status(400).json({ error: 'bad_emoji' });
  toggleReaction(m, emoji, u);
  save();
  relay('msg:update', m.to, m); relay('msg:update', m.from, m);
  res.json(m);
});

// ===== القصص: تختفي بعد 24 ساعة =====
const STORY_MS = 24 * 60 * 60 * 1000;
function pruneStories() {
  const before = db.stories.length;
  db.stories = db.stories.filter(x => now() - x.time < STORY_MS);
  if (db.stories.length !== before) save();
}
app.get('/api/stories', auth, (req, res) => {
  pruneStories();
  const me = req.user.username;
  const groups = {};
  for (const x of db.stories) {
    if (x.author !== me && !areFriends(me, x.author)) continue;
    (groups[x.author] = groups[x.author] || []).push(x);
  }
  res.json(Object.entries(groups)
    .map(([u, items]) => ({ user: card(u), mine: u === me, items: items.sort((a, b) => a.time - b.time) }))
    .sort((a, b) => Number(b.mine) - Number(a.mine)));
});
app.post('/api/stories', auth, upload.single('file'), storeMw, (req, res) => {
  const text = String(req.body.text || '').trim().slice(0, 200);
  const file = req.stored || null;
  if (!text && !file) return res.status(400).json({ error: 'empty' });
  pruneStories();
  const x = { id: db.storyId++, author: req.user.username, text, file: file ? { url: file.url, type: file.type } : null, time: now() };
  db.stories.push(x); save();
  for (const f of friendsOf(req.user.username)) notify(f, { kind: 'story', text: `${req.user.name} نشر قصة جديدة` });
  res.json(x);
});
app.delete('/api/stories/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const x = db.stories.find(y => y.id === id);
  if (!x || x.author !== req.user.username) return res.status(403).json({ error: 'forbidden' });
  db.stories = db.stories.filter(y => y.id !== id);
  save();
  res.json({ ok: true });
});

// ===== الإشعارات =====
app.get('/api/notifications', auth, (req, res) => {
  const me = req.user.username;
  const items = db.notifications.filter(n => n.to === me).slice(-100).reverse();
  res.json({ items, unread: db.notifications.filter(n => n.to === me && !n.read).length });
});
app.post('/api/notifications/read', auth, (req, res) => {
  const me = req.user.username;
  let changed = false;
  for (const n of db.notifications) if (n.to === me && !n.read) { n.read = true; changed = true; }
  if (changed) save();
  res.json({ ok: true });
});

app.post('/api/messages/read', auth, (req, res) => {
  const me = req.user.username, w = clean(req.body.with);
  let changed = false;
  for (const m of db.messages) if (m.from === w && m.to === me) {
    m.readBy = m.readBy || [];
    if (!m.readBy.includes(me)) { m.readBy.push(me); changed = true; }
  }
  if (changed) { save(); relay('msg:seen', w, { by: me }); }
  res.json({ ok: true });
});

// ===== إشعارات الهاتف (Web Push) =====
function sendPush(username, payload) {
  for (const sub of db.pushSubs.filter(x => x.username === username)) {
    webpush.sendNotification(sub.sub, JSON.stringify(payload)).catch(err => {
      if (err.statusCode === 404 || err.statusCode === 410) { db.pushSubs = db.pushSubs.filter(x => x.key !== sub.key); save(); }
    });
  }
}
app.get('/api/push/key', auth, (req, res) => res.json({ key: db.vapid ? db.vapid.publicKey : '' }));
app.post('/api/push/subscribe', auth, (req, res) => {
  const sub = req.body.subscription;
  if (!sub || !sub.endpoint) return res.status(400).json({ error: 'bad_sub' });
  const key = crypto.createHash('sha1').update(sub.endpoint).digest('hex');
  db.pushSubs = db.pushSubs.filter(x => x.key !== key);
  db.pushSubs.push({ key, username: req.user.username, sub });
  save();
  res.json({ ok: true });
});

// ===== مجموعات المحادثة (بين أصدقاء يختارهم المنشئ) =====
const gidOf = to => (String(to || '').startsWith('g:') ? Number(String(to).slice(2)) : 0);
function groupOf(to, me) { const g = db.groups.find(x => x.id === gidOf(to)); return g && g.members.includes(me) ? g : null; }
function groupMsg(me, to, { text, type, file, replyTo }) {
  const g = groupOf(to, me);
  if (!g) return;
  const body = String(text || '').trim().slice(0, 2000);
  if (!body && !file) return;
  const kind = ['text', 'image', 'audio'].includes(type) ? type : 'text';
  const m = { id: db.msgId++, from: me, to: 'g:' + g.id, text: body, type: kind, time: now() };
  if (file && isUpload(String(file.url || ''))) m.file = { url: String(file.url), name: String(file.name || '').slice(0, 120) };
  db.messages.push(m); save();
  for (const u of g.members) relay('msg', u, m);
  for (const u of g.members) if (u !== me) sendPush(u, { title: g.name, body: `${db.users[me].name}: ${body || '📎'}`, url: '/' });
}
app.post('/api/groups', auth, (req, res) => {
  const me = req.user.username;
  const name = String(req.body.name || '').trim().slice(0, 40);
  const picked = Array.isArray(req.body.members) ? req.body.members.map(clean) : [];
  const members = [...new Set([me, ...picked])].filter(u => u === me || areFriends(me, u));
  if (!name) return res.status(400).json({ error: 'bad_name' });
  if (members.length < 3) return res.status(400).json({ error: 'few_members' });
  const g = { id: db.groupId++, name, owner: me, members, time: now() };
  db.groups.push(g); save();
  res.json({ ...g, key: 'g:' + g.id });
});
app.post('/api/groups/:id/leave', auth, (req, res) => {
  const g = db.groups.find(x => x.id === Number(req.params.id));
  if (!g || !g.members.includes(req.user.username)) return res.status(404).json({ error: 'not_found' });
  g.members = g.members.filter(u => u !== req.user.username);
  if (!g.members.length) db.groups = db.groups.filter(x => x !== g);
  save();
  res.json({ ok: true });
});

app.post('/api/chat/upload', auth, upload.single('file'), storeMw, (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'empty' });
  res.json(req.stored);
});

app.put('/api/messages/:id', auth, (req, res) => {
  const m = db.messages.find(x => x.id === Number(req.params.id));
  if (!m || m.from !== req.user.username) return res.status(403).json({ error: 'forbidden' });
  if (m.type && m.type !== 'text') return res.status(400).json({ error: 'empty' });
  const text = String(req.body.text || '').trim().slice(0, 2000);
  if (!text) return res.status(400).json({ error: 'empty' });
  m.text = text; m.edited = true; save();
  relay('msg:update', m.to, m);
  relay('msg:update', m.from, m);
  res.json(m);
});

// ===== المنشورات =====
const findPost = id => db.posts.find(p => p.id === Number(id));
const canSee = (p, who) => p.author === who || !p.vis || p.vis === 'public' || (p.vis === 'friends' && areFriends(who, p.author));
const broadcastPost = (ev, p) => { for (const u of online.keys()) if (canSee(p, u)) relay(ev, u, p); };

app.get('/api/posts', auth, (req, res) => res.json([...db.posts].filter(p => canSee(p, req.user.username)).reverse()));

app.post('/api/posts', auth, upload.array('files', 10), storeMw, (req, res) => {
  const text = String(req.body.text || '').slice(0, 2000);
  const files = req.stored || [];
  const embed = parseEmbed(req.body.embed);
  if (String(req.body.embed || '').trim() && !embed) return res.status(400).json({ error: 'bad_embed' });
  if (!text && !files.length && !embed) return res.status(400).json({ error: 'empty' });
  const p = { id: db.postId++, author: req.user.username, name: req.user.name, text, files, vis: ['public', 'friends', 'private'].includes(req.body.vis) ? req.body.vis : 'public',
    likes: [], comments: [], shares: 0, views: [], embed, time: now() };
  db.posts.push(p); save();
  broadcastPost('post:new', p);
  res.json(p);
});

// تعديل منشورك
app.put('/api/posts/:id', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  if (p.author !== req.user.username) return res.status(403).json({ error: 'forbidden' });
  const text = String(req.body.text || '').slice(0, 2000);
  if (!text.trim() && !(p.files || []).length && !p.embed) return res.status(400).json({ error: 'empty' });
  p.text = text; p.edited = true; save();
  broadcastPost('post:update', p);
  res.json(p);
});

// حفظ المنشورات (المحفوظات)
app.post('/api/posts/:id/save', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p || !canSee(p, req.user.username)) return res.status(404).json({ error: 'not_found' });
  req.user.saved = req.user.saved || [];
  const on = !req.user.saved.includes(p.id);
  req.user.saved = on ? [...req.user.saved, p.id] : req.user.saved.filter(x => x !== p.id);
  save();
  res.json({ saved: on });
});

app.get('/api/saved', auth, (req, res) => {
  const ids = req.user.saved || [];
  res.json(db.posts.filter(p => ids.includes(p.id) && canSee(p, req.user.username)).reverse());
});

app.delete('/api/posts/:id', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  if (p.author !== req.user.username && req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  db.posts = db.posts.filter(x => x !== p);
  if (p.author !== req.user.username) logAdmin(req.user.username, 'delete_post', p.id);
  save();
  io.emit('post:delete', p.id);
  res.json({ ok: true });
});

app.post('/api/posts/:id/like', auth, (req, res) => {
  const p = findPost(req.params.id);
  const u = req.user.username;
  if (!p || !canSee(p, u)) return res.status(404).json({ error: 'not_found' });
  const added = toggleReaction(p, '❤️', u);
  p.likes = p.reactions['❤️'] || [];
  if (added && p.author !== u) notify(p.author, { kind: 'react', text: `${req.user.name} أعجب بمنشورك` });
  save(); broadcastPost('post:update', p); res.json(p);
});

app.put('/api/posts/:id/comments/:cid', auth, (req, res) => {
  const p = findPost(req.params.id);
  const c = p && p.comments.find(x => x.id === Number(req.params.cid));
  if (!c) return res.status(404).json({ error: 'not_found' });
  if (c.author !== req.user.username) return res.status(403).json({ error: 'forbidden' });
  const text = String(req.body.text || '').trim().slice(0, 500);
  if (!text) return res.status(400).json({ error: 'empty' });
  c.text = text; c.edited = true; save();
  broadcastPost('post:update', p);
  res.json(p);
});

app.delete('/api/posts/:id/comments/:cid', auth, (req, res) => {
  const p = findPost(req.params.id);
  const c = p && p.comments.find(x => x.id === Number(req.params.cid));
  if (!c) return res.status(404).json({ error: 'not_found' });
  const allowed = c.author === req.user.username || p.author === req.user.username || req.user.role === 'admin';
  if (!allowed) return res.status(403).json({ error: 'forbidden' });
  p.comments = p.comments.filter(x => x !== c);
  save();
  broadcastPost('post:update', p);
  res.json(p);
});

app.post('/api/posts/:id/comments', auth, (req, res) => {
  const p = findPost(req.params.id);
  const text = String(req.body.text || '').trim().slice(0, 500);
  if (!p || !text) return res.status(400).json({ error: 'empty' });
  p.comments.push({ id: ++db.cmtId, name: req.user.name, author: req.user.username, text });
  if (p.author !== req.user.username) notify(p.author, { kind: 'comment', text: `${req.user.name} علّق على منشورك` });
  save(); broadcastPost('post:update', p); res.json(p);
});

const REACTIONS = ['❤️', '😂', '😮', '😢', '🔥', '👏'];
// كل شخص له تفاعل واحد فقط: الضغط على تفاعل جديد يستبدل القديم، والضغط على نفسه يلغيه
function toggleReaction(obj, emoji, u) {
  obj.reactions = obj.reactions || {};
  const had = (obj.reactions[emoji] || []).includes(u);
  for (const e of Object.keys(obj.reactions)) {
    obj.reactions[e] = obj.reactions[e].filter(x => x !== u);
    if (!obj.reactions[e].length) delete obj.reactions[e];
  }
  if (!had) obj.reactions[emoji] = [...(obj.reactions[emoji] || []), u];
  return !had;
}
app.post('/api/posts/:id/react', auth, (req, res) => {
  const p = findPost(req.params.id);
  const emoji = String(req.body.emoji || '');
  const u = req.user.username;
  if (!p || !REACTIONS.includes(emoji) || !canSee(p, u)) return res.status(400).json({ error: 'bad_emoji' });
  if (toggleReaction(p, emoji, u) && p.author !== u) notify(p.author, { kind: 'react', text: `${req.user.name} تفاعل ${emoji} مع منشورك` });
  p.likes = p.reactions['❤️'] || [];
  save(); broadcastPost('post:update', p); res.json(p);
});

function parseEmbed(raw) {
  const url = String(raw || '').trim();
  if (!url) return null;
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,20})/)))
    return { provider: 'youtube', url, src: `https://www.youtube.com/embed/${m[1]}` };
  if ((m = url.match(/tiktok\.com\/.*\/video\/(\d+)/)))
    return { provider: 'tiktok', url, src: `https://www.tiktok.com/embed/v2/${m[1]}` };
  if ((m = url.match(/instagram\.com\/(reel|reels|p)\/([\w-]+)/)))
    return { provider: 'instagram', url, src: `https://www.instagram.com/${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}/embed` };
  if ((m = url.match(/(?:^|\/\/|\.)(?:facebook\.com|fb\.watch|fb\.com)\//i))) {
    const video = /\/videos\/|\/watch|fb\.watch|\/reel\//i.test(url);
    return { provider: 'facebook', url, src: `https://www.facebook.com/plugins/${video ? 'video' : 'post'}.php?href=${encodeURIComponent(url)}&show_text=false&width=560` };
  }
  return null;
}

app.post('/api/posts/:id/view', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p || !canSee(p, req.user.username)) return res.status(404).json({ error: 'not_found' });
  p.views = p.views || [];
  if (!p.views.includes(req.user.username)) { p.views.push(req.user.username); save(); }
  res.json({ views: p.views.length });
});

app.post('/api/posts/:id/share', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  p.shares++; save(); broadcastPost('post:update', p); res.json(p);
});

// ===== لوحة الإدارة =====
app.get('/api/admin/users', adminOnly, (req, res) => {
  res.json(Object.values(db.users).map(u => ({
    username: u.username, name: u.name, email: u.email, bio: u.bio, role: u.role,
    createdAt: u.createdAt, lastLogin: u.lastLogin, online: online.has(u.username), suspended: !!u.suspended,
    posts: db.posts.filter(p => p.author === u.username).length,
    friends: friendsOf(u.username).length,
    messages: db.messages.filter(m => m.from === u.username).length
  })));
});

app.delete('/api/admin/users/:u', adminOnly, (req, res) => {
  const u = clean(req.params.u);
  if (u === req.user.username) return res.status(400).json({ error: 'self' });
  if (!db.users[u]) return res.status(404).json({ error: 'not_found' });
  delete db.users[u];
  logAdmin(req.user.username, 'delete_user', u);
  for (const t of Object.keys(db.sessions)) if (db.sessions[t] === u) delete db.sessions[t];
  db.posts = db.posts.filter(p => p.author !== u);
  db.messages = db.messages.filter(m => m.from !== u && m.to !== u);
  db.friends = db.friends.filter(k => !k.split('|').includes(u));
  db.requests = db.requests.filter(r => r.from !== u && r.to !== u);
  save();
  io.emit('presence', [...online.keys()]);
  res.json({ ok: true });
});

app.post('/api/admin/users/:u/password', adminOnly, (req, res) => {
  const u = clean(req.params.u);
  const password = String(req.body.password || '');
  if (!db.users[u]) return res.status(404).json({ error: 'not_found' });
  if (password.length < 8) return res.status(400).json({ error: 'weak_password' });
  db.users[u].salt = newSalt();
  db.users[u].pass = hash(password, db.users[u].salt);
  logAdmin(req.user.username, 'password', u);
  // إلغاء كل جلسات هذا المستخدم ليسجل دخوله بكلمة السر الجديدة
  for (const t of Object.keys(db.sessions)) if (db.sessions[t] === u) delete db.sessions[t];
  save();
  res.json({ ok: true });
});

app.get('/api/admin/feedback', adminOnly, (req, res) => res.json([...db.feedback].reverse()));

app.put('/api/admin/users/:u/profile', adminOnly, (req, res) => {
  const u = clean(req.params.u), o = db.users[u];
  if (!o) return res.status(404).json({ error: 'not_found' });
  if (req.body.name) o.name = String(req.body.name).trim().slice(0, 40);
  if (typeof req.body.bio === 'string') o.bio = req.body.bio.slice(0, 300);
  if (req.body.email) {
    const e = clean(req.body.email);
    if (!GMAIL_RE.test(e)) return res.status(400).json({ error: 'bad_gmail' });
    const other = findByEmail(e);
    if (other && other !== o) return res.status(409).json({ error: 'email_taken' });
    o.email = e;
  }
  logAdmin(req.user.username, 'profile', u); save();
  res.json({ ok: true });
});

// ----- البلاغات -----
app.post('/api/posts/:id/report', auth, (req, res) => {
  const p = findPost(req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const reason = String(req.body.reason || '').trim().slice(0, 300);
  if (!db.reports.some(r => r.postId === p.id && r.by === req.user.username && r.status === 'open')) {
    db.reports.push({ id: db.reportId++, postId: p.id, by: req.user.username, reason, status: 'open', time: now() });
    save();
  }
  res.json({ ok: true });
});

app.get('/api/admin/reports', adminOnly, (req, res) =>
  res.json(db.reports.filter(r => r.status === 'open').map(r => ({ ...r, post: findPost(r.postId) || null })))
);

app.delete('/api/admin/reports/:id', adminOnly, (req, res) => {
  const id = Number(req.params.id);
  db.reports = db.reports.filter(r => r.id !== id);
  logAdmin(req.user.username, 'dismiss_report', id);
  save();
  res.json({ ok: true });
});

app.post('/api/admin/reports/clear', adminOnly, (req, res) => {
  db.reports = [];
  logAdmin(req.user.username, 'dismiss_report', 'all');
  save();
  res.json({ ok: true });
});

app.post('/api/admin/reports/:id/resolve', adminOnly, (req, res) => {
  const r = db.reports.find(x => x.id === Number(req.params.id));
  if (!r) return res.status(404).json({ error: 'not_found' });
  if (req.body.action === 'delete') {
    const p = findPost(r.postId);
    if (p) { db.posts = db.posts.filter(x => x !== p); io.emit('post:delete', p.id); }
    db.reports.forEach(x => { if (x.postId === r.postId) x.status = 'resolved'; });
    logAdmin(req.user.username, 'delete_post_reported', r.postId);
  } else {
    r.status = 'dismissed';
    logAdmin(req.user.username, 'dismiss_report', r.id);
  }
  save();
  res.json({ ok: true });
});

// ----- تعطيل وتفعيل الحسابات -----
app.post('/api/admin/users/:u/suspend', adminOnly, (req, res) => {
  const u = clean(req.params.u);
  if (u === req.user.username) return res.status(400).json({ error: 'self' });
  if (!db.users[u]) return res.status(404).json({ error: 'not_found' });
  db.users[u].suspended = !!req.body.on;
  if (db.users[u].suspended)
    for (const t of Object.keys(db.sessions)) if (db.sessions[t] === u) delete db.sessions[t];
  logAdmin(req.user.username, db.users[u].suspended ? 'suspend' : 'unsuspend', u);
  save();
  io.emit('presence', [...online.keys()]);
  res.json({ ok: true });
});

// ----- منشورات مستخدم معيّن، وسجل النشاط، والإحصائيات -----
app.get('/api/admin/users/:u/posts', adminOnly, (req, res) =>
  res.json(db.posts.filter(p => p.author === clean(req.params.u)).reverse())
);

app.get('/api/admin/logs', adminOnly, (req, res) => res.json([...db.logs].reverse().slice(0, 300)));

app.get('/api/admin/stats', adminOnly, (req, res) => {
  const day = 86400e3, t = now();
  const week = Array.from({ length: 7 }, (_, i) => {
    const from = t - (6 - i) * day, to = from + day;
    return { day: new Date(from).toISOString().slice(0, 10),
      users: Object.values(db.users).filter(u => u.createdAt >= from && u.createdAt < to).length };
  });
  res.json({
    users: Object.keys(db.users).length, posts: db.posts.length, messages: db.messages.length,
    friendships: db.friends.length, online: online.size, week,
    suspended: Object.values(db.users).filter(u => u.suspended).length,
    reports: db.reports.filter(r => r.status === 'open').length
  });
});

app.post('/api/admin/users/:u/role', adminOnly, (req, res) => {
  const u = clean(req.params.u);
  if (u === req.user.username) return res.status(400).json({ error: 'self' });
  if (!db.users[u]) return res.status(404).json({ error: 'not_found' });
  db.users[u].role = req.body.role === 'admin' ? 'admin' : 'user';
  logAdmin(req.user.username, 'role', u);
  save();
  res.json({ ok: true });
});

// ===== Socket.IO: الرسائل الفورية ومكالمات الفيديو =====
const NOTIF_GO = { friend: 'friends', msg: 'chat', comment: 'feed', react: 'feed', story: 'feed' };
function notify(to, payload) {
  const n = { id: db.notifId++, to, kind: payload.kind, text: payload.text, from: payload.from || '', go: NOTIF_GO[payload.kind] || '', time: now(), read: false };
  db.notifications.push(n);
  if (db.notifications.length > 500) db.notifications = db.notifications.slice(-500);
  save();
  relay('notify', to, n);
  sendPush(to, { title: 'Connect', body: payload.text, url: '/' });
}
function relay(ev, to, payload) {
  const s = online.get(clean(to));
  if (s) for (const id of s) io.to(id).emit(ev, payload);
}

io.use((socket, next) => {
  const un = db.sessions[socket.handshake.auth && socket.handshake.auth.token];
  if (!un || !db.users[un] || db.users[un].suspended) return next(new Error('auth'));
  socket.user = un;
  next();
});

io.on('connection', socket => {
  const me = socket.user;
  if (!online.has(me)) online.set(me, new Set());
  online.get(me).add(socket.id);
  io.emit('presence', [...online.keys()]);

  socket.on('msg:send', ({ to, text, type, file, replyTo } = {}) => {
    if (String(to || '').startsWith('g:')) return groupMsg(me, to, { text, type, file, replyTo });
    const t = clean(to), body = String(text || '').trim().slice(0, 2000);
    const kind = ['text', 'image', 'audio'].includes(type) ? type : 'text';
    if (!db.users[t] || t === me || (!body && !file) || isBlocked(me, t)) return;
    const m = { id: db.msgId++, from: me, to: t, text: body, type: kind, time: now() };
    if (file && isUpload(String(file.url || ''))) m.file = { url: String(file.url), name: String(file.name || '').slice(0, 120) };
    const r = replyTo && db.messages.find(x => x.id === Number(replyTo));
    if (r && ((r.from === me && r.to === t) || (r.from === t && r.to === me)))
      m.reply = { id: r.id, text: (r.text || (r.type === 'audio' ? 'رسالة صوتية' : 'صورة')).slice(0, 120) };
    db.messages.push(m); save();
    if (!db.notifications.some(n => n.to === t && n.kind === 'msg' && !n.read && n.from === me))
      notify(t, { kind: 'msg', from: me, text: `${db.users[me].name} أرسل لك رسالة` });
    relay('msg', t, m);
    relay('msg', me, m);
  });

  socket.on('call:offer', d => relay('call:offer', d.to, { from: me, offer: d.offer }));
  socket.on('call:answer', d => relay('call:answer', d.to, { answer: d.answer }));
  socket.on('call:ice', d => relay('call:ice', d.to, { candidate: d.candidate }));
  socket.on('call:end', d => relay('call:end', d.to, {}));
  socket.on('typing', d => relay('typing', d && d.to, { from: me }));

  socket.on('disconnect', () => {
    const s = online.get(me);
    if (s) { s.delete(socket.id); if (!s.size) { online.delete(me); db.users[me].seen = now(); save(); } }
    io.emit('presence', [...online.keys()]);
  });
});

async function init() {
  for (const t of TABLES)
    await pool.query(`CREATE TABLE IF NOT EXISTS ${t} (k TEXT PRIMARY KEY, data JSONB NOT NULL)`);
  await loadAll();
  // نعتبر الحالة المحمّلة محفوظة بالفعل حتى لا نعيد كتابتها عند التشغيل
  const e = entriesOf();
  for (const t of Object.keys(e)) snap[t] = new Map(e[t].map(([k, v]) => [k, JSON.stringify(v)]));
  if (!db.vapid || !db.vapid.publicKey) { db.vapid = webpush.generateVAPIDKeys(); save(); }
  webpush.setVapidDetails('mailto:admin@connect.local', db.vapid.publicKey, db.vapid.privateKey);
  server.listen(PORT, () => console.log('Connect running on port ' + PORT + ' (PostgreSQL)'));
}

process.on('SIGTERM', async () => {
  clearTimeout(saveT);
  await chain.catch(() => {});
  await flush().catch(() => {});
  process.exit(0);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

init().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
