const unread = {};
let FEEDBACK = [], fq = '', deferredPrompt = null;
const avInner = (name, av) => av ? `<img src="${esc(av)}" alt="">` : esc((name || '?')[0]);
const avOf = u => users.find(x => x.username === u);
let STORIES = [], STORY_ORDER = [], storyG = 0, storyI = 0, storyTimer = null;
const REACT = ['❤️', '😂', '😮', '😢', '🔥', '👏'];
const REASON_KEYS = ['spam', 'harass', 'violence', 'nudity', 'fake', 'other'];
let reportTarget = null;
const I18N = {
ar:{voiceRec:'تسجيل صوتي',stopRec:'إيقاف التسجيل',voiceAttached:'تم إرفاق تسجيل صوتي ✓',openOriginal:'فتح المنشور الأصلي',editPost:'تعديل المنشور',saved:'المحفوظات',noSaved:'لا توجد منشورات محفوظة',accountsTitle:'الحسابات',addAccount:'إضافة حساب',current:'الحالي',switchTo:'تبديل',searchPosts:'بحث في المنشورات',savedDone:'تم الحفظ',unsavedDone:'تم إلغاء الحفظ',views:'مشاهدة',reels:'ريلز',noReels:'لا توجد ريلز بعد',e_upload_failed:'فشل رفع الملف، حاول مرة أخرى',noNotifs:'لا توجد إشعارات',notifsTitle:'الإشعارات',markRead:'تعليم الكل كمقروء',newStory:'قصة جديدة',myStory:'قصتي',storyText:'اكتب شيئاً (اختياري)',storyPublished:'تم نشر القصة، تختفي بعد 24 ساعة',confirmDelStory:'تبي تحذف هذه القصة؟',saveAll:'حفظ التغييرات',r_spam:'رسائل مزعجة أو إعلان',r_harass:'تنمّر أو إساءة',r_violence:'عنف أو تهديد',r_nudity:'محتوى غير لائق',r_fake:'حساب أو خبر مزيف',r_other:'سبب آخر',blockUser:'حظر',unblockUser:'إلغاء الحظر',muteUser:'كتم',unmuteUser:'إلغاء الكتم',firstName:'الاسم الأول',lastName:'اسم العائلة',changeAvatar:'تغيير الصورة',editProfile:'تعديل الملف الشخصي',changeEmail:'تغيير البريد الإلكتروني',newEmail:'البريد الجديد (Gmail)',emailChanged:'تم تغيير البريد. صار البريد القديم متاحاً لإنشاء حساب جديد.',email:'البريد',privacy:'الخصوصية',hideFriends:'إخفاء قائمة الأصدقاء',defVis:'الخصوصية الافتراضية للمنشورات',vis_public:'عام',vis_friends:'الأصدقاء فقط',vis_private:'خاص',visibility:'من يرى المنشور؟',reportTitle:'الإبلاغ عن مشكل أو الإبلاغ',reportPh:'اكتب المشكلة أو الملاحظة...',sendReport:'إرسال',reportSentOk:'تم إرسال بلاغك للإدارة، شكراً لك',install:'تثبيت التطبيق على الشاشة الرئيسية',installHint:'التثبيت غير متاح الآن في متصفحك. من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».',shareWith:'مشاركة مع صديق',shared:'تمت المشاركة',noResults:'لا توجد نتائج',searchUsers:'بحث بالاسم أو اسم المستخدم',lastSeen:'آخر ظهور',followers:'متابعون',friendsHidden:'مخفي',postsLbl:'منشور',sendMsg:'مراسلة',newMsgFrom:'رسالة جديدة من',act_profile:'عدّل ملف حساب',e_email_taken:'هذا البريد مستخدم بالفعل',edited:'معدّلة',reply:'رد',copy:'نسخ',edit:'تعديل',comments:'التعليقات',viewAll:'عرض كل التعليقات',noComments:'لا توجد تعليقات بعد',typing:'يكتب...',photo:'صورة',voice:'رسالة صوتية',recording:'جارٍ التسجيل... اضغط للإرسال',editMsg:'تعديل الرسالة',save:'حفظ',ideas:'أفكار لتطوير Connect',ideasSub:'أفكار مقترحة للإصدارات القادمة.',tagline:'تواصل مع أصدقائك بالصور والملفات والمحادثات الخاصة',feed:'الرئيسية',friends:'الأصدقاء',chat:'الرسائل',profile:'حسابي',
login:'دخول',signUp:'إنشاء الحساب',toRegister:'ليس لديك حساب؟ سجّل بالجيميل',haveAccount:'عندي حساب بالفعل',loginId:'اسم المستخدم أو الجيميل',password:'كلمة السر',username:'اسم المستخدم',name:'الاسم',
newPost:'منشور جديد',whatsOnMind:'ماذا تفكر؟',publish:'نشر',cancel:'إلغاء',like:'إعجاب',comment:'تعليق',share:'مشاركة',writeComment:'اكتب تعليقك...',delete:'حذف',deletePost:'حذف المنشور',noPosts:'لا توجد منشورات بعد',
confirmDelPost:'تبي تحذف هذا المنشور؟',confirmDelMsg:'تبي تحذف هذه الرسالة؟',reportReason:'سبب البلاغ:',reportSent:'تم إرسال البلاغ للإدارة',reportedBy:'بلاغ من',reason:'السبب',dismiss:'تجاهل',
tabIn:'الواردة',tabOut:'المرسلة',tabSug:'اقتراحات',tabFr:'أصدقائي',accept:'قبول',reject:'رفض',cancelReq:'إلغاء الطلب',remove:'إزالة',add:'إضافة',msgBtn:'مراسلة',
noReq:'لا توجد طلبات',noSug:'لا توجد اقتراحات الآن',noFriends:'ما عندك أصدقاء بعد',mutual:'أصدقاء مشتركون',noChats:'لا توجد محادثات بعد',typeMsg:'اكتب رسالة...',
call:'مكالمة فيديو',incoming:'مكالمة واردة من',mute:'كتم',unmute:'تشغيل الصوت',camOff:'إيقاف الكاميرا',camOn:'تشغيل الكاميرا',
bioLabel:'نبذة عنك',saveProfile:'حفظ',posts:'منشورات',likesGot:'إعجابات',friendsLbl:'أصدقاء',online:'متصل',offline:'غير متصل',adminPanel:'لوحة الإدارة',
settings:'الإعدادات',preferences:'التفضيلات',language:'اللغة',theme:'الوضع الليلي',security:'الأمان',changePw:'تغيير كلمة السر',curPw:'كلمة السر الحالية',newPw2:'كلمة السر الجديدة',pwSaved:'تم تغيير كلمة السر',
account:'الحساب',switchAcc:'تسجيل الدخول بحساب آخر',logout:'تسجيل الخروج',confirmLogout:'تبي تسجل خروجك؟',arName:'العربية',enName:'English',
tab_users:'المستخدمون',tab_reports:'البلاغات',tab_logs:'سجل النشاط',tab_stats:'الإحصائيات',search:'بحث بالاسم أو الجيميل',suspend:'تعطيل مؤقت',unsuspend:'تفعيل الحساب',suspended:'معطّل',
noUsers:'لا يوجد مستخدمون',noReports:'لا توجد بلاغات مفتوحة',noLogs:'لا يوجد نشاط بعد',viewPosts:'منشوراته',setPw:'تعيين كلمة سر جديدة',makeAdmin:'جعله مدير',removeAdmin:'إزالة الإدارة',
confirmDel:'تبي تحذف هذا الحساب نهائياً مع كل بياناته؟',newPwPrompt:'كلمة السر الجديدة للمستخدم {u} (8 أحرف على الأقل):',pwChanged:'تم تغيير كلمة السر، وتم تسجيل خروج المستخدم',
adminKeyPrompt:'أدخل مفتاح لوحة الإدارة',totalUsers:'مستخدم',totalMsgs:'رسالة',activeNow:'متصل الآن',suspendedCount:'حسابات معطّلة',openReports:'بلاغات مفتوحة',newUsersWeek:'مستخدمون جدد آخر 7 أيام',
created:'تاريخ الإنشاء',lastLogin:'آخر دخول',
act_suspend:'عطّل حساباً',act_unsuspend:'فعّل حساباً',act_delete_user:'حذف حساباً',act_role:'غيّر صلاحية حساب',act_password:'عيّن كلمة سر لحساب',act_delete_post:'حذف منشوراً',act_delete_post_reported:'حذف منشوراً مبلّغاً عنه',act_dismiss_report:'تجاهل بلاغاً',
e_bad_username:'اسم المستخدم: حروف إنجليزية وأرقام و_ فقط (3 إلى 20)',e_bad_gmail:'لازم يكون بريد Gmail صحيح (...@gmail.com)',e_weak_password:'كلمة السر لازم تكون 8 أحرف على الأقل',
e_bad_name:'اكتب اسمك',e_username_taken:'اسم المستخدم أو الجيميل مستخدم سابقاً',e_wrong_login:'البيانات غير صحيحة',e_forbidden:'ليس لديك صلاحية',e_self:'لا يمكنك تنفيذ هذا على حسابك',
e_bad_user:'مستخدم غير صالح',e_empty:'اكتب نصاً أو أرفق ملفاً',e_generic:'حدث خطأ، حاول مرة أخرى',e_not_found:'غير موجود',e_login:'سجّل دخولك من جديد',
e_suspended:'هذا الحساب معطّل',e_wrong_old:'كلمة السر الحالية غير صحيحة',e_bad_admin_key:'مفتاح الإدارة غير صحيح',e_admin_disabled:'لوحة الإدارة غير مفعّلة (أضف ADMIN_KEY)'},
en:{voiceRec:'Voice recording',stopRec:'Stop recording',voiceAttached:'Voice note attached ✓',openOriginal:'Open original post',editPost:'Edit post',saved:'Saved',noSaved:'No saved posts',accountsTitle:'Accounts',addAccount:'Add account',current:'Current',switchTo:'Switch',searchPosts:'Search posts',savedDone:'Saved',unsavedDone:'Removed from saved',views:'views',reels:'Reels',noReels:'No reels yet',e_upload_failed:'File upload failed, please try again',noNotifs:'No notifications',notifsTitle:'Notifications',markRead:'Mark all as read',newStory:'New story',myStory:'My story',storyText:'Write something (optional)',storyPublished:'Story published, it disappears after 24 hours',confirmDelStory:'Delete this story?',saveAll:'Save changes',r_spam:'Spam or ads',r_harass:'Harassment or abuse',r_violence:'Violence or threats',r_nudity:'Inappropriate content',r_fake:'Fake account or news',r_other:'Other reason',blockUser:'Block',unblockUser:'Unblock',muteUser:'Mute',unmuteUser:'Unmute',firstName:'First name',lastName:'Last name',changeAvatar:'Change photo',editProfile:'Edit profile',changeEmail:'Change email',newEmail:'New email (Gmail)',emailChanged:'Email changed. The old address is now free for a new account.',email:'Email',privacy:'Privacy',hideFriends:'Hide friends list',defVis:'Default post visibility',vis_public:'Public',vis_friends:'Friends only',vis_private:'Private',visibility:'Who can see this post?',reportTitle:'Report a problem',reportPh:'Describe the problem or feedback...',sendReport:'Send',reportSentOk:'Your report was sent to the admins, thank you',install:'Install app on home screen',installHint:'Install is not available in this browser now. Use the browser menu and choose "Add to Home screen".',shareWith:'Share with a friend',shared:'Shared',noResults:'No results',searchUsers:'Search by name or username',lastSeen:'Last seen',followers:'Followers',friendsHidden:'Hidden',postsLbl:'Posts',sendMsg:'Message',newMsgFrom:'New message from',act_profile:'edited a profile',e_email_taken:'This email is already in use',edited:'edited',reply:'Reply',copy:'Copy',edit:'Edit',comments:'Comments',viewAll:'View all comments',noComments:'No comments yet',typing:'typing...',photo:'Photo',voice:'Voice message',recording:'Recording... tap to send',editMsg:'Edit message',save:'Save',ideas:'Ideas to improve Connect',ideasSub:'Suggested features for the next versions.',tagline:'Connect with friends through photos, files and private chats',feed:'Home',friends:'Friends',chat:'Messages',profile:'Profile',
login:'Log in',signUp:'Create account',toRegister:'No account? Sign up with Gmail',haveAccount:'I already have an account',loginId:'Username or Gmail',password:'Password',username:'Username',name:'Name',
newPost:'New post',whatsOnMind:"What's on your mind?",publish:'Post',cancel:'Cancel',like:'Like',comment:'Comment',share:'Share',writeComment:'Write a comment...',delete:'Delete',deletePost:'Delete post',noPosts:'No posts yet',
confirmDelPost:'Delete this post?',confirmDelMsg:'Delete this message?',reportReason:'Reason for report:',reportSent:'Report sent to admins',reportedBy:'Reported by',reason:'Reason',dismiss:'Dismiss',
tabIn:'Incoming',tabOut:'Sent',tabSug:'Suggestions',tabFr:'Friends',accept:'Accept',reject:'Decline',cancelReq:'Cancel request',remove:'Remove',add:'Add',msgBtn:'Message',
noReq:'No requests',noSug:'No suggestions right now',noFriends:'No friends yet',mutual:'mutual friends',noChats:'No conversations yet',typeMsg:'Type a message...',
call:'Video call',incoming:'Incoming call from',mute:'Mute',unmute:'Unmute',camOff:'Camera off',camOn:'Camera on',
bioLabel:'About you',saveProfile:'Save',posts:'Posts',likesGot:'Likes',friendsLbl:'Friends',online:'Online',offline:'Offline',adminPanel:'Admin panel',
settings:'Settings',preferences:'Preferences',language:'Language',theme:'Dark mode',security:'Security',changePw:'Change password',curPw:'Current password',newPw2:'New password',pwSaved:'Password changed',
account:'Account',switchAcc:'Log in to another account',logout:'Log out',confirmLogout:'Log out of this account?',arName:'العربية',enName:'English',
tab_users:'Users',tab_reports:'Reports',tab_logs:'Activity log',tab_stats:'Stats',search:'Search by name or Gmail',suspend:'Suspend',unsuspend:'Reactivate',suspended:'Suspended',
noUsers:'No users',noReports:'No open reports',noLogs:'No activity yet',viewPosts:'Their posts',setPw:'Set new password',makeAdmin:'Make admin',removeAdmin:'Remove admin',
confirmDel:'Permanently delete this account and all its data?',newPwPrompt:'New password for user {u} (8+ characters):',pwChanged:'Password changed and user signed out',
adminKeyPrompt:'Enter admin panel key',totalUsers:'users',totalMsgs:'messages',activeNow:'Online now',suspendedCount:'Suspended accounts',openReports:'Open reports',newUsersWeek:'New users, last 7 days',
created:'Created',lastLogin:'Last login',
act_suspend:'suspended an account',act_unsuspend:'reactivated an account',act_delete_user:'deleted an account',act_role:'changed role of',act_password:'set password for',act_delete_post:'deleted a post',act_delete_post_reported:'deleted a reported post',act_dismiss_report:'dismissed a report',
e_bad_username:'Username: letters, numbers and _ only (3 to 20)',e_bad_gmail:'Must be a valid Gmail address (...@gmail.com)',e_weak_password:'Password must be at least 8 characters',
e_bad_name:'Enter your name',e_username_taken:'Username or email already used',e_wrong_login:'Wrong credentials',e_forbidden:'Not allowed',e_self:"You can't do that to your own account",
e_bad_user:'Invalid user',e_empty:'Write text or attach a file',e_generic:'Something went wrong',e_not_found:'Not found',e_login:'Please log in again',
e_suspended:'This account is suspended',e_wrong_old:'Current password is wrong',e_bad_admin_key:'Wrong admin key',e_admin_disabled:'Admin panel disabled (set ADMIN_KEY)'}
};

// ===== أيقونات بأسلوب SF Symbols / iOS 26 =====
const P = {
  home:'<path d="M3.5 10.6 12 3.5l8.5 7.1V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-6v6H5A1.5 1.5 0 0 1 3.5 20z"/>',
  friends:'<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20.5c.5-3.6 3.3-5.8 6.5-5.8s6 2.2 6.5 5.8"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.9c1.9.7 3.1 2.6 3.5 5.6"/>',
  chat:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-4.5A2.5 2.5 0 0 1 4 14.5z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.2 8-6.2s7.2 2.2 8 6.2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  chev:'<path d="M9 5l7 7-7 7"/>',
  send:'<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
  video:'<rect x="2.5" y="6.5" width="13" height="11" rx="3"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  end:'<path d="M2.5 13.5c5.5-5 13.5-5 19 0l-2.7 2.9-3.3-1.6v-2.6c-2-.6-4-.6-6 0v2.6l-3.3 1.6z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  logout:'<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  comment:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-4.5A2.5 2.5 0 0 1 4 14.5z"/>',
  share:'<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v6.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V13"/>',
  trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  userPlus:'<circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.5 3.3-5.5 7.5-5.5s6.9 2 7.5 5.5M19 8v6M16 11h6"/>',
  userMinus:'<circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.5 3.3-5.5 7.5-5.5s6.9 2 7.5 5.5M16 11h6"/>',
  mute:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M3.5 3.5l17 17"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  play:'<path d="M7 5v14l12-7z"/>',
  bookmark:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.35-5.65M20 4v5h-5"/>',
  reply:'<path d="M9 15 4 10l5-5M4 10h10a6 6 0 0 1 6 6v2"/>',
  copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 9"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const hydrate = (root = document) => root.querySelectorAll('[data-ic]').forEach(el => { el.innerHTML = ic(el.dataset.ic); });

// ===== أدوات =====
let lang = localStorage.getItem('lang') || 'ar';
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = d => d ? new Date(d).toLocaleString(lang === 'ar' ? 'ar' : 'en') : '-';
const errMsg = c => I18N[lang]['e_' + c] ? t('e_' + c) : t('e_generic');
const isLight = () => document.documentElement.classList.contains('light');

let token = localStorage.getItem('token') || '';
let me = null, socket = null, view = 'feed', chatWith = null, fTab = 'in';
let posts = [], users = [], online = new Set(), CHATS = [], SUG = [], ADM = [], STATS = {}, LOGS = [], REPORTS = [];
let F = { friends: [], incoming: [], outgoing: [] }, adminTab = 'users', adminKey = '';
let pc = null, localStream = null, callPeer = null, pendingOffer = null, pendingIce = [];
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

if (localStorage.getItem('light') === '1') document.documentElement.classList.add('light');

async function api(url, opts = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (adminKey && url.startsWith('/api/admin')) headers['x-admin-key'] = adminKey;
  let body = opts.body;
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch(url, { method: opts.method || 'GET', headers, body });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const err = new Error(data.error || 'generic'); err.detail = data.detail || ''; throw err; }
  return data;
}
async function run(fn) { try { await fn(); } catch (e) { alert(errMsg(e.message) + (e.detail ? '\n' + e.detail : '')); } }

// ===== اللغة والوضع =====
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
  renderView();
  if ($('settings').classList.contains('open')) renderSettings();
}
function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lang', lang); applyLang(); }
function toggleTheme() {
  const light = document.documentElement.classList.toggle('light');
  localStorage.setItem('light', light ? '1' : '0');
  renderSettings();
}

// ===== الطبقات (الدردشة والإعدادات) =====
function openLayer(id) { $(id).classList.add('open'); document.body.classList.add('layer-open'); }
function closeLayer(id) {
  $(id).classList.remove('open');
  if (!document.querySelector('.layer.open')) document.body.classList.remove('layer-open');
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeLayer(b.dataset.close));

// ===== شاشة الدخول =====
function showAuth(f) { ['f-login', 'f-register'].forEach(id => $(id).classList.toggle('hidden', id !== f)); }
$('go-register').onclick = () => showAuth('f-register');
$('go-login').onclick = () => showAuth('f-login');
function enter(tok, user) { token = tok; localStorage.setItem('token', tok); me = user; saveAccount(tok, user); startApp(); }
$('btn-login').onclick = () => run(async () => {
  const r = await api('/api/login', { method: 'POST', body: { login: $('l-id').value, password: $('l-pw').value } });
  enter(r.token, r.user);
});
$('btn-register').onclick = () => run(async () => {
  const r = await api('/api/register', { method: 'POST', body: {
    username: $('r-user').value, name: $('r-name').value,
    email: $('r-email').value.trim().toLowerCase(), password: $('r-pw').value } });
  enter(r.token, r.user);
});
window.logout = () => {
  if (!confirm(t('confirmLogout'))) return;
  api('/api/logout', { method: 'POST' }).catch(() => {}).finally(() => {
    localStorage.removeItem('token'); location.reload();
  });
};

// ===== تحميل البيانات =====
const loadUsers = async () => { users = await api('/api/users'); };
const loadPosts = async () => { posts = await api('/api/posts'); STORIES = await api('/api/stories').catch(() => []); };
const loadFriends = async () => { F = await api('/api/friends'); SUG = await api('/api/suggestions'); };
const loadChats = async () => { CHATS = await api('/api/chats'); };
async function loadAdmin() {
  try { [ADM, STATS, LOGS, REPORTS] = await Promise.all([api('/api/admin/users'), api('/api/admin/stats'), api('/api/admin/logs'), api('/api/admin/reports')]);
    FEEDBACK = await api('/api/admin/feedback').catch(() => []); }
  catch (e) { adminKey = ''; ADM = []; alert(errMsg(e.message)); }
}

async function startApp() {
  $('auth').classList.add('hidden');
  $('app').classList.remove('hidden');
  socket = io({ auth: { token } });
  socket.on('presence', async list => { online = new Set(list); await loadUsers(); renderView(); setTyping(false); });
  socket.on('post:new', p => {
    if (posts.some(x => x.id === p.id)) return;
    posts.unshift(p);
    if (view !== 'feed') return;
    const feed = $('feed');
    if (!feed.querySelector('article')) return renderFeed();
    const wrap = document.createElement('div');
    wrap.innerHTML = postHTML(p);
    const bar = feed.querySelector('.stories');
    feed.insertBefore(wrap.firstElementChild, bar ? bar.nextSibling : feed.firstChild);
  });
  socket.on('post:update', p => paintPost(p));
  socket.on('post:delete', id => {
    posts = posts.filter(p => p.id !== id);
    document.querySelector(`article[data-pid="${id}"]`)?.remove();
  });
  socket.on('msg:seen', ({ by }) => {
    if (by !== chatWith) return;
    for (const m of MSGS) if (m.from === me.username && m.to === by && !(m.readBy || []).includes(by)) m.readBy = [...(m.readBy || []), by];
    renderSeen();
  });
  socket.on('msg', async m => {
    if (m.to === me.username && m.from !== chatWith && !(me.mutes || []).includes(m.from)) notifyMsg(m);
    if (chatWith && m.from === chatWith) markRead(chatWith);
    if (chatWith && (m.from === chatWith || m.to === chatWith)) paint(m);
    if (view === 'chat') { await loadChats(); if (!chatWith) renderChats(); }
  });
  socket.on('msg:update', m => {
    const i = MSGS.findIndex(x => x.id === m.id);
    if (i > -1) MSGS[i] = m;
    document.querySelector(`[data-id="${m.id}"]`)?.replaceWith(msgEl(m));
  });
  socket.on('msg:delete', ({ id }) => {
    MSGS = MSGS.filter(x => x.id !== id);
    document.querySelector(`[data-id="${id}"]`)?.remove();
  });
  socket.on('chat:cleared', async ({ with: w }) => {
    if (chatWith === w) { MSGS = []; $('messages').innerHTML = ''; }
    await loadChats();
    if (view === 'chat' && !chatWith) renderChats();
  });
  socket.on('typing', d => {
    if (!chatWith || d.from !== chatWith) return;
    setTyping(true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => setTyping(false), 2500);
  });
  socket.on('notify', n => {
    if (n.kind !== 'msg') showToast(n.text);
    NOTIFS.unshift(n);
    setBell(NOTIF_UNREAD + 1);
    if (n.kind === 'story') refreshStories();
    if ($('notifs').classList.contains('open')) paintNotifs();
  });
  socket.on('call:offer', onOffer);
  socket.on('call:answer', async d => {
    if (!pc) return;
    await pc.setRemoteDescription(d.answer);
    pendingIce.splice(0).forEach(c => pc.addIceCandidate(c).catch(() => {}));
  });
  socket.on('call:ice', d => { if (pc && pc.remoteDescription) pc.addIceCandidate(d.candidate).catch(() => {}); else pendingIce.push(d.candidate); });
  socket.on('call:end', endCall);

  await Promise.all([loadUsers(), loadPosts(), loadFriends(), loadChats()]);
  loadNotifs();
  applyLang();
  showView('feed');
}

// ===== التنقل =====
async function showView(v) {
  if (v === 'admin' && !adminKey) { adminKey = prompt(t('adminKeyPrompt')) || ''; if (!adminKey) return; }
  view = v;
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'view-' + v));
  const idx = ['feed', 'friends', 'chat', 'profile'].indexOf(v);
  document.querySelectorAll('.tabs [data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  $('ind').style.opacity = idx > -1 ? 1 : 0;
  if (idx > -1) $('ind').style.insetInlineStart = `calc(6px + ${idx} * (100% - 12px) / 4)`;
  await reload();
  renderView();
}
async function reload() {
  if (view === 'feed') await loadPosts();
  if (view === 'friends' || view === 'profile') await loadFriends();
  if (view === 'chat') await loadChats();
  if (view === 'admin') await loadAdmin();
}
window.showView = showView;
document.querySelectorAll('.tabs [data-view]').forEach(b => b.onclick = () => showView(b.dataset.view));
$('refresh').onclick = async () => {
  $('refresh').classList.add('spin');
  await run(() => reload().then(renderView));
  setTimeout(() => $('refresh').classList.remove('spin'), 600);
};
$('gear').onclick = () => openSettings();

function renderView() {
  if (!me) return;
  $('title').textContent = t({ feed: 'feed', friends: 'friends', chat: 'chat', profile: 'profile', admin: 'adminPanel' }[view]);
  $('gear').classList.toggle('hidden', view !== 'profile');
  if (view === 'feed') renderFeed();
  if (view === 'friends') renderFriends();
  if (view === 'chat' && !chatWith) renderChats();
  if (view === 'profile') renderProfile();
  if (view === 'admin') renderAdmin();
  hydrate($('view-' + view));
}

// ===== المنشورات =====
let commentsPostId = null;
function fileHTML(f) {
  if (f.type.startsWith('audio/')) return `<audio class="audio-msg" controls preload="metadata" src="${esc(f.url)}"></audio>`;
  if (f.type.startsWith('image/')) return `<img class="media" src="${esc(f.url)}" alt="">`;
  if (f.type.startsWith('video/')) return `<video class="media" src="${esc(f.url)}" controls playsinline></video>`;
  return `<a class="file" href="${esc(f.url)}" download="${esc(f.name)}">📎 ${esc(f.name)}</a>`;
}
function reactRow(kind, id, rx, picker = true) {
  const chips = Object.entries(rx || {}).map(([e, us]) =>
    `<button class="rchip ${us.includes(me.username) ? 'mine' : ''}" onclick="event.stopPropagation();react('${kind}',${id},'${e}')"><span>${e}</span>${us.length > 1 ? `<b>${us.length}</b>` : ''}</button>`).join('');
  const pick = picker ? `<details class="rpick"><summary>😊</summary><div class="rpicker">${REACT.map(e => `<button onclick="event.stopPropagation();react('${kind}',${id},'${e}')">${e}</button>`).join('')}</div></details>` : '';
  return `<div class="rx" onclick="event.stopPropagation()"><div class="rchips">${chips}</div>${pick}</div>`;
}
function postHTML(p) {
  const canDel = p.author === me.username || me.role === 'admin';
  const rx = p.reactions || {};
  const total = Object.values(rx).reduce((s, us) => s + us.length, 0);
  const myEmoji = Object.keys(rx).find(e => rx[e].includes(me.username));
  const embed = embedHTML(p);
  return `<article class="card" data-pid="${p.id}">
    <div class="post-head">
      <div class="avatar">${avInner(p.name, avOf(p.author)?.avatar)}</div>
      <div style="flex:1;min-width:0;cursor:pointer" onclick="openUser('${esc(p.author)}')"><b>${esc(p.name)}</b><small>@${esc(p.author)}</small></div>
      ${p.author === me.username ? `<button class="icon-btn glass-btn" onclick="editPost(${p.id})" aria-label="edit">${ic('edit')}</button>` : ''}
      <button class="icon-btn glass-btn ${(me.saved || []).includes(p.id) ? 'on' : ''}" onclick="toggleSave(${p.id})" aria-label="save">${ic('bookmark')}</button>
      ${canDel ? `<button class="icon-btn glass-btn" onclick="delPost(${p.id})" aria-label="delete">${ic('trash')}</button>` : ''}
      ${p.author !== me.username ? `<button class="icon-btn glass-btn" onclick="reportPost(${p.id})" aria-label="report">${ic('flag')}</button>` : ''}
    </div>
    ${p.text ? `<p>${esc(p.text)}</p>` : ''}
    ${p.files.map(fileHTML).join('')}${embed}
    <div class="actions">
      <button class="lk ${myEmoji ? 'liked' : ''}" onpointerdown="lkDown(${p.id})" onpointerup="lkUp(${p.id})" onpointercancel="lkCancel()" onpointerleave="lkCancel()">${myEmoji ? `<span class="lkem">${myEmoji}</span>` : ic('heart')}<span>${total} ${t('like')}</span></button>
      <button onclick="commentPost(${p.id})">${ic('comment')}<span>${p.comments.length} ${t('comment')}</span></button>
      <button onclick="sharePost(${p.id})">${ic('share')}<span>${p.shares} ${t('share')}</span></button>
    </div>
    ${reactRow('post', p.id, rx, false)}
    <small class="muted vw">${(p.views || []).length} ${t('views')}</small>
    <div class="cmts">${p.comments.slice(-2).map(c => `<div class="cmt"><b>${esc(c.name)}</b> ${esc(c.text)}</div>`).join('')}${p.comments.length > 2 ? `<button class="more" onclick="commentPost(${p.id})">${t('viewAll')}</button>` : ''}</div>
  </article>`;
}
function renderFeed() {
  $('feed').innerHTML = storiesBar() + (posts.length ? posts.map(postHTML).join('') : `<p class="empty">${t('noPosts')}</p>`);
}
// تحديث جزئي: لا نعيد بناء المنشور كله حتى لا تتوقف الفيديوهات
function paintPost(p) {
  const i = posts.findIndex(x => x.id === p.id);
  if (i > -1) posts[i] = p; else posts.unshift(p);
  const els = [...document.querySelectorAll(`article[data-pid="${p.id}"]`)];
  for (const el of els) {
    const fresh = document.createElement('div');
    fresh.innerHTML = postHTML(p);
    for (const sel of ['.post-head', '.actions', '.rx', '.vw', '.cmts']) {
      const oldN = el.querySelector(sel), newN = fresh.querySelector(sel);
      if (oldN && newN) oldN.replaceWith(newN);
    }
  }
  if (!els.length && view === 'feed') renderFeed();
  if (commentsPostId === p.id && $('comments').classList.contains('open')) paintComments();
}
let lkTimer = null, lkFired = false;
window.lkDown = id => { lkFired = false; clearTimeout(lkTimer); lkTimer = setTimeout(() => { lkFired = true; openPicker('post', id); }, 450); };
window.lkUp = id => { clearTimeout(lkTimer); if (!lkFired) run(() => api(`/api/posts/${id}/like`, { method: 'POST' })); };
window.lkCancel = () => clearTimeout(lkTimer);
function openPicker(kind, id) {
  $('rpick-list').innerHTML = REACT.map(e => `<button onclick="closeOverlay('rpick');react('${kind}',${id},'${e}')">${e}</button>`).join('');
  openOverlay('rpick');
}
window.likePost = id => run(() => api(`/api/posts/${id}/like`, { method: 'POST' }));

window.delPost = id => run(async () => {
  if (!confirm(t('confirmDelPost'))) return;
  await api(`/api/posts/${id}`, { method: 'DELETE' });
});
window.commentPost = id => {
  commentsPostId = id;
  paintComments();
  openLayer('comments');
  setTimeout(() => $('cm-list').scrollTo({ top: 1e9 }), 350);
};
function paintComments() {
  const p = posts.find(x => x.id === commentsPostId);
  if (!p) return;
  $('cm-title').textContent = `${t('comments')} (${p.comments.length})`;
  $('cm-list').innerHTML = p.comments.length ? p.comments.map(c => {
    const own = c.author === me.username;
    const canDel = own || p.author === me.username || me.role === 'admin';
    const acts = (own || canDel) ? `<div class="cm-acts">${own ? `<button onclick="editComment(${p.id},${c.id})">${t('edit')}</button>` : ''}${canDel ? `<button class="danger-t" onclick="deleteComment(${p.id},${c.id})">${t('delete')}</button>` : ''}</div>` : '';
    return `<div class="cm-row"><div class="avatar sm">${avInner(c.name, avOf(c.author)?.avatar)}</div>
      <div class="cbub"><b>${esc(c.name)}${c.edited ? ` · <small>${t('edited')}</small>` : ''}</b><div>${esc(c.text)}</div>${acts}</div></div>`;
  }).join('') : `<p class="empty">${t('noComments')}</p>`;
}
window.editComment = (pid, cid) => {
  const p = posts.find(x => x.id === pid);
  const c = p && p.comments.find(x => x.id === cid);
  if (!c) return;
  $('edit-box').value = c.text;
  $('edit-save').onclick = () => run(async () => {
    await api(`/api/posts/${pid}/comments/${cid}`, { method: 'PUT', body: { text: $('edit-box').value } });
    closeOverlay('edit');
  });
  $('edit-cancel').onclick = () => closeOverlay('edit');
  openOverlay('edit');
};
window.deleteComment = (pid, cid) => run(async () => {
  if (!confirm(t('confirmDelComment'))) return;
  await api(`/api/posts/${pid}/comments/${cid}`, { method: 'DELETE' });
});
$('cm-form').onsubmit = e => {
  e.preventDefault();
  const text = $('cm-input').value.trim();
  if (!text || !commentsPostId) return;
  $('cm-input').value = '';
  run(() => api(`/api/posts/${commentsPostId}/comments`, { method: 'POST', body: { text } }));
};
$('fab').onclick = () => { $('post-vis').value = localStorage.getItem('defVis') || 'public'; $('modal').classList.remove('hidden'); };
$('cancel-post').onclick = () => $('modal').classList.add('hidden');
$('publish').onclick = () => run(async () => {
  const fd = new FormData();
  fd.append('text', $('post-text').value);
  fd.append('vis', $('post-vis').value);
  fd.append('embed', $('post-link').value.trim());
  $('post-link').value = '';
  [...$('post-files').files].forEach(f => fd.append('files', f));
  await api('/api/posts', { method: 'POST', body: fd });
  $('post-text').value = ''; $('post-files').value = '';
  $('modal').classList.add('hidden');
});

// ===== الأصدقاء: تبويبات منفصلة =====
const person = (p, actions = '') => `<div class="row" style="cursor:default">
  <div class="avatar">${avInner(p.name, p.avatar)}</div>
  <div style="flex:1;min-width:0"><b>${esc(p.name)}</b>
    <small>@${esc(p.username)}${p.mutual != null ? ` · ${p.mutual} ${t('mutual')}` : ''}</small></div>
  <div class="row-actions">${actions}</div></div>`;
const chipBtn = (cls, label, onclick) => `<button class="chip ${cls}" onclick="${onclick}">${label}</button>`;
function renderFriends() {
  const tabs = [['in', 'tabIn', F.incoming.length], ['out', 'tabOut', F.outgoing.length], ['sug', 'tabSug', SUG.length], ['fr', 'tabFr', F.friends.length]];
  $('seg').innerHTML = tabs.map(([k, l, n]) =>
    `<button class="${fTab === k ? 'on' : ''}" onclick="setFTab('${k}')">${t(l)}${n ? `<em>${n}</em>` : ''}</button>`).join('');
  const panes = {
    in: [F.incoming, p => person(p, chipBtn('ok', t('accept'), `fr('accept','${esc(p.username)}')`) + chipBtn('', t('reject'), `fr('reject','${esc(p.username)}')`)), 'noReq'],
    out: [F.outgoing, p => person(p, chipBtn('', t('cancelReq'), `fr('cancel','${esc(p.username)}')`)), 'noReq'],
    sug: [SUG, p => person(p, chipBtn('ok', t('add'), `fr('request','${esc(p.username)}')`)), 'noSug'],
    fr: [F.friends, p => person(p, chipBtn('', t('msgBtn'), `openChatWith('${esc(p.username)}')`) + chipBtn('', t('remove'), `fr('remove','${esc(p.username)}')`)), 'noFriends'],
  };
  if (fq.trim()) { $('friends-body').innerHTML = userSearchHTML(); return; }
  const [list, render, empty] = panes[fTab];
  $('friends-body').innerHTML = `<div class="pane">${list.map(render).join('') || `<p class="small-empty">${t(empty)}</p>`}</div>`;
}
window.setFTab = k => { fTab = k; renderFriends(); };
window.fr = (action, user) => run(async () => {
  await api(`/api/friends/${action}`, { method: 'POST', body: { user } });
  await loadFriends();
  renderFriends();
});

// ===== المحادثات =====
let MSGS = [], replyTo = null, typingTimer = null, lastTyping = 0, rec = null, recChunks = [];
const openOverlay = id => $(id).classList.remove('hidden');
const closeOverlay = id => $(id).classList.add('hidden');
function renderChats() {
  $('chat-list').innerHTML = CHATS.map(c => `
    <div class="row" onclick="openChat('${esc(c.user.username)}')">
      <div class="avatar">${avInner(c.user.name, c.user.avatar)}</div>
      <div style="flex:1;min-width:0"><b>${esc(c.user.name)}</b><small>${esc(c.last)}</small></div>
      <span class="dot ${c.user.online ? 'on' : ''}"></span>
    </div>`).join('') || `<p class="empty">${t('noChats')}</p>`;
}
window.openChatWith = async u => { await showView('chat'); await openChat(u); };
window.openChat = async u => {
  chatWith = u; setReply(null);
  const name = (CHATS.find(c => c.user.username === u)?.user.name) || (users.find(x => x.username === u)?.name) || u;
  $('chat-with').textContent = name;
  $('chat-av').innerHTML = avInner(name, avOf(u)?.avatar);
  unread[u] = 0; updateBadge();
  setTyping(false);
  openLayer('chatbox');
  await drawChat(u);
};
async function drawChat(u) {
  MSGS = await api(`/api/messages?with=${encodeURIComponent(u)}`);
  $('messages').innerHTML = '';
  MSGS.forEach(m => $('messages').appendChild(msgEl(m)));
  $('messages').scrollTop = 1e9;
  markRead(u);
  renderSeen();
}
function markRead(u) { api('/api/messages/read', { method: 'POST', body: { with: u } }).catch(() => {}); }
function renderSeen() {
  document.querySelectorAll('.seenrow').forEach(e => e.remove());
  if (!chatWith) return;
  let last = null;
  for (const m of MSGS) if (m.from === me.username && (m.readBy || []).includes(chatWith)) last = m;
  const el = last && document.querySelector(`[data-id="${last.id}"]`);
  if (!el) return;
  const av = avOf(chatWith)?.avatar;
  const row = document.createElement('div');
  row.className = 'seenrow';
  row.innerHTML = av ? `<img class="seen-av" src="${esc(av)}" alt="">` : `<span class="seen-av">${esc((chatWith || '?')[0])}</span>`;
  el.after(row);
}
function paint(m) {
  if (!MSGS.some(x => x.id === m.id)) MSGS.push(m);
  $('messages').appendChild(msgEl(m));
  renderSeen();
  $('messages').scrollTo({ top: 1e9, behavior: 'smooth' });
}
function setTyping(on) {
  const s = $('chat-status');
  s.textContent = on ? t('typing') : statusLine(chatWith);
  s.classList.toggle('live', !!on);
}
$('chat-refresh').onclick = () => { if (chatWith) run(() => drawChat(chatWith)); };
$('back-chat').onclick = () => {
  chatWith = null;
  closeLayer('chatbox');
  setTimeout(() => { if (view === 'chat') renderChats(); }, 300);
};
function msgEl(m) {
  const d = document.createElement('div');
  d.className = 'bubble' + (m.from === me.username ? ' mine' : '');
  d.dataset.id = m.id;
  let h = '';
  if (m.reply) h += `<div class="quote">${esc(m.reply.text)}</div>`;
  if (m.type === 'image' && m.file) h += `<img class="chat-img" src="${esc(m.file.url)}" alt="">`;
  if (m.type === 'audio' && m.file) h += `<audio controls preload="metadata" src="${esc(m.file.url)}"></audio>`;
  if (m.text) h += `<div>${esc(m.text)}</div>`;
  const time = new Date(m.time).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' });
  h += `<div class="meta">${m.edited ? t('edited') + ' · ' : ''}${time}</div>`;
  h += reactRow('msg', m.id, m.reactions, false);
  d.innerHTML = h;
  d.addEventListener('click', e => { if (!e.target.closest('audio')) openMsgMenu(m); });
  return d;
}
function setReply(m) {
  replyTo = m;
  $('reply-bar').classList.toggle('show', !!m);
  if (m) $('reply-text').textContent = m.text || t(m.type === 'audio' ? 'voice' : 'photo');
}
$('reply-x').onclick = () => setReply(null);
function openMsgMenu(m) {
  const mine = m.from === me.username;
  const acts = [['reply', 'reply', () => { setReply(m); $('msg-input').focus(); }]];
  if (m.text) acts.push(['copy', 'copy', () => navigator.clipboard?.writeText(m.text).catch(() => {})]);
  if (mine && (!m.type || m.type === 'text')) acts.push(['edit', 'edit', () => openEdit(m)]);
  if (mine) acts.push(['trash', 'delete', () => { if (confirm(t('confirmDelMsg'))) api(`/api/messages/${m.id}`, { method: 'DELETE' }).catch(() => {}); }, true]);
  const box = $('msg-menu');
  box.innerHTML = `<div class="sheet menu-sheet"><div class="rx-menu">${REACT.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>${acts.map(([icn, label, , danger], i) =>
    `<button class="menu-item ${danger ? 'danger-t' : ''}" data-i="${i}">${ic(icn)}<span>${t(label)}</span></button>`).join('')}</div>`;
  box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { closeOverlay('msg-menu'); react('msg', m.id, b.dataset.e); });
  box.querySelectorAll('.menu-item').forEach(b => b.onclick = () => { closeOverlay('msg-menu'); acts[+b.dataset.i][2](); });
  openOverlay('msg-menu');
}
$('msg-menu').onclick = e => { if (e.target.id === 'msg-menu') closeOverlay('msg-menu'); };
function openEdit(m) {
  $('edit-box').value = m.text;
  $('edit-save').onclick = () => run(async () => {
    const text = $('edit-box').value.trim();
    if (!text) return;
    await api(`/api/messages/${m.id}`, { method: 'PUT', body: { text } });
    closeOverlay('edit');
  });
  $('edit-cancel').onclick = () => closeOverlay('edit');
  openOverlay('edit');
}
$('msg-form').onsubmit = e => {
  e.preventDefault();
  const text = $('msg-input').value.trim();
  if (!text || !chatWith) return;
  socket.emit('msg:send', { to: chatWith, text, replyTo: replyTo?.id });
  $('msg-input').value = '';
  setReply(null);
};
$('msg-input').oninput = () => {
  if (!chatWith || Date.now() - lastTyping < 1500) return;
  lastTyping = Date.now();
  socket.emit('typing', { to: chatWith });
};
$('msg-input').onfocus = () => setTimeout(() => $('messages').scrollTo({ top: 1e9 }), 300);
async function sendFile(file, type) {
  const fd = new FormData();
  fd.append('file', file);
  const up = await api('/api/chat/upload', { method: 'POST', body: fd });
  socket.emit('msg:send', { to: chatWith, type, file: up, replyTo: replyTo?.id });
  setReply(null);
}
$('attach').onclick = () => $('img-file').click();
$('img-file').onchange = () => run(async () => {
  const f = $('img-file').files[0];
  $('img-file').value = '';
  if (f && chatWith) await sendFile(f, 'image');
});
$('voice').onclick = async () => {
  if (rec) { rec.stop(); return; }
  if (!chatWith) return;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { return alert('Microphone permission denied'); }
  rec = new MediaRecorder(stream);
  recChunks = [];
  rec.ondataavailable = e => { if (e.data.size) recChunks.push(e.data); };
  rec.onstop = () => {
    stream.getTracks().forEach(tr => tr.stop());
    const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' });
    rec = null;
    $('voice').classList.remove('rec');
    $('msg-input').placeholder = t('typeMsg');
    if (blob.size > 2000) run(() => sendFile(new File([blob], 'voice.webm', { type: blob.type }), 'audio'));
  };
  rec.start();
  $('voice').classList.add('rec');
  $('msg-input').placeholder = t('recording');
};

// ===== الأصدقاء: تبويبات منفصلة =====
// ===== الملف الشخصي =====
function renderProfile() {
  const mine = posts.filter(p => p.author === me.username);
  const likes = mine.reduce((s, p) => s + p.likes.length, 0);
  $('profile').innerHTML = `
    <div class="card" style="text-align:center">
      <div class="avatar xl">${avInner(me.name, me.avatar)}</div>
      <h3>${esc(me.name)} ${me.role === 'admin' ? '<span class="role">Admin</span>' : ''}</h3>
      <small class="muted">@${esc(me.username)}</small>
      ${me.bio ? `<p class="bio">${esc(me.bio)}</p>` : ''}
      <div class="info">${esc(me.email)}</div>
      <div class="stats" style="margin-top:18px">
        <div><b>${mine.length}</b>${t('posts')}</div>
        <div><b>${likes}</b>${t('likesGot')}</div>
        <div><b>${F.friends.length}</b>${t('friendsLbl')}</div>
      </div>
      <div class="row-btns center" style="margin-top:14px"><button class="chip ok" onclick="openProfileEdit()">${t('editProfile')}</button></div>
    </div>
    ${me.role === 'admin' ? `<div class="card"><button class="btn-grad" onclick="showView('admin')">${t('adminPanel')}</button></div>` : ''}`;
}
window.openProfileEdit = () => { $('pe-name').value = me.name || ''; $('pe-bio').value = me.bio || ''; openOverlay('pedit'); };
window.saveProfileEdit = () => run(async () => {
  me = await api('/api/me', { method: 'PUT', body: { name: $('pe-name').value, bio: $('pe-bio').value, avatar: me.avatar || '' } });
  closeOverlay('pedit');
  renderProfile();
});

// ===== الإعدادات =====
function openSettings() { renderSettings(); openLayer('settings'); }
window.openSettings = openSettings;
function renderSettings() {
  const body = $('settings-body');
  const open = body.querySelector('.group.open') ? 'open' : '';
  const parts = (me.name || '').split(' ');
  const defVis = localStorage.getItem('defVis') || 'public';
  body.innerHTML = `
    <div class="acc-box">
      <div class="avatar big" onclick="$('av-file').click()">${avInner(me.name, me.avatar)}</div>
      <button class="chip" style="margin-top:12px" onclick="$('av-file').click()">${t('changeAvatar')}</button>
      <input type="file" id="av-file" accept="image/*" class="hidden">
      <h3 style="margin-top:10px">${esc(me.name)}</h3>
      <small class="muted">@${esc(me.username)}</small>
    </div>
    <h4 class="grp-title">${t('editProfile')}</h4>
    <div class="group glass pad">
      <input id="s-first" value="${esc(parts[0] || '')}" placeholder="${t('firstName')}">
      <input id="s-last" value="${esc(parts.slice(1).join(' '))}" placeholder="${t('lastName')}">
      <button class="btn-grad" onclick="saveNames()">${t('saveProfile')}</button>
    </div>
    <h4 class="grp-title">${t('security')}</h4>
    <div class="group glass pad">
      <small class="muted" style="display:block;margin-bottom:10px">${esc(me.email)}</small>
      <input id="s-email" type="email" placeholder="${t('newEmail')}" autocomplete="email">
      <input id="s-npw" type="password" placeholder="${t('newPw2')}" autocomplete="new-password">
      <input id="s-epw" type="password" placeholder="${t('curPw')}" autocomplete="current-password">
      <button class="btn-grad" onclick="saveSecurity()">${t('saveAll')}</button>
    </div>
    <h4 class="grp-title">${t('privacy')}</h4>
    <div class="group glass">
      <div class="set-row" onclick="toggleHide()"><span class="set-ic">${ic('eye')}</span><b>${t('hideFriends')}</b><span class="switch ${me.hideFriends ? 'on' : ''}"><i></i></span></div>
      <div class="set-row"><span class="set-ic">${ic('lock')}</span><b>${t('defVis')}</b>
        <select class="sel" onchange="localStorage.setItem('defVis', this.value)">
          <option value="public" ${defVis === 'public' ? 'selected' : ''}>${t('vis_public')}</option>
          <option value="friends" ${defVis === 'friends' ? 'selected' : ''}>${t('vis_friends')}</option>
          <option value="private" ${defVis === 'private' ? 'selected' : ''}>${t('vis_private')}</option>
        </select></div>
    </div>
    <h4 class="grp-title">${t('preferences')}</h4>
    <div class="group glass">
      <div class="set-row" onclick="toggleLang()"><span class="set-ic">${ic('globe')}</span><b>${t('language')}</b><em>${lang === 'ar' ? t('arName') : t('enName')}</em></div>
      <div class="set-row" onclick="toggleTheme()"><span class="set-ic">${ic('moon')}</span><b>${t('theme')}</b><span class="switch ${isLight() ? '' : 'on'}"><i></i></span></div>
      <div class="set-row" onclick="installApp()"><span class="set-ic">${ic('download')}</span><b>${t('install')}</b></div>
    </div>
    <h4 class="grp-title">${t('account')}</h4>
    <div class="group glass">
      ${accountsBlock()}<div class="set-row" onclick="openSaved()"><span class="set-ic">${ic('bookmark')}</span><b>${t('saved')}</b><span class="chev">${ic('chev')}</span></div>
      <div class="set-row" onclick="logout()"><span class="set-ic red">${ic('logout')}</span><b style="color:#ff3b30">${t('logout')}</b></div>
    </div>
    <h4 class="grp-title">${t('reportTitle')}</h4>
    <div class="group glass pad">
      <textarea id="rep-text" rows="3" placeholder="${t('reportPh')}"></textarea>
      <button class="btn-grad" onclick="sendReport()">${t('sendReport')}</button>
    </div>`;
  hydrate(body);
}
window.toggleLang = toggleLang;
window.toggleTheme = toggleTheme;
window.switchAccount = () => logout();
window.saveNames = () => run(async () => {
  const name = ($('s-first').value.trim() + ' ' + $('s-last').value.trim()).trim() || me.name;
  me = await api('/api/me', { method: 'PUT', body: { name, bio: me.bio || '', avatar: me.avatar || '' } });
  renderSettings(); renderView();
});
window.saveSecurity = () => run(async () => {
  const email = $('s-email').value.trim();
  const newPassword = $('s-npw').value;
  if (!email && !newPassword) return;
  me = await api('/api/me/email', { method: 'PUT', body: { email, newPassword, password: $('s-epw').value } });
  alert(email ? t('emailChanged') : t('pwSaved'));
  renderSettings();
});
window.toggleHide = () => run(async () => {
  me = await api('/api/me/settings', { method: 'PUT', body: { hideFriends: !me.hideFriends } });
  renderSettings();
});
window.sendReport = () => run(async () => {
  const text = $('rep-text').value.trim();
  if (!text) return;
  await api('/api/feedback', { method: 'POST', body: { text } });
  $('rep-text').value = '';
  alert(t('reportSentOk'));
});

// ===== لوحة الإدارة =====
function renderAdmin() {
  if (!me || me.role !== 'admin') return;
  const tabs = ['users', 'reports', 'logs', 'stats'].map(k =>
    `<button class="chip ${adminTab === k ? 'ok' : ''}" onclick="setAdminTab('${k}')">${t('tab_' + k)}</button>`).join('');
  const body = { users: usersHTML, reports: reportsHTML, logs: logsHTML, stats: statsHTML }[adminTab]();
  $('admin-body').innerHTML = `<div class="row-actions" style="padding:8px 14px;justify-content:flex-start">${tabs}</div>${body}`;
}
window.setAdminTab = k => { adminTab = k; renderAdmin(); };
function usersHTML() {
  return `<div style="padding:0 14px"><input id="admin-q" placeholder="${t('search')}" oninput="$('admin-users').innerHTML = userCards(this.value)"></div>
    <div id="admin-users">${userCards()}</div>`;
}
function userCards(q = '') {
  q = q.trim().toLowerCase();
  return ADM.filter(u => !q || [u.username, u.name, u.email].some(x => String(x).toLowerCase().includes(q))).map(u => `
    <div class="card">
      <div class="post-head">
        <div class="avatar">${esc((u.name || '?')[0])}</div>
        <div style="flex:1;min-width:0"><b>${esc(u.name)}</b> <span class="role">${esc(u.role)}</span>
          ${u.suspended ? `<span class="role" style="background:#ff3b30">${t('suspended')}</span>` : ''}<small class="muted" style="display:block">@${esc(u.username)}</small></div>
      </div>
      <div class="info">📧 ${esc(u.email)}</div>
      <div class="info">📝 ${esc(u.bio || '-')}</div>
      <div class="info">🗓 ${t('created')}: ${fmt(u.createdAt)} · 🔑 ${t('lastLogin')}: ${fmt(u.lastLogin)}</div>
      <div class="info">📰 ${u.posts} ${t('posts')} · 👥 ${u.friends} · 💬 ${u.messages} · ${u.online ? t('online') : t('offline')}</div>
      ${u.username === me.username ? '' : `<div class="row-actions" style="margin-top:10px;justify-content:flex-start">
        <button class="chip" onclick="toggleSuspend('${esc(u.username)}', ${!u.suspended})">${u.suspended ? t('unsuspend') : t('suspend')}</button>
        <button class="chip" onclick="editUser('${esc(u.username)}')">${t('edit')}</button>
        <button class="chip" onclick="viewUserPosts('${esc(u.username)}')">${t('viewPosts')}</button>
        <button class="chip" onclick="setPassword('${esc(u.username)}')">${t('setPw')}</button>
        <button class="chip" onclick="setRole('${esc(u.username)}','${u.role === 'admin' ? 'user' : 'admin'}')">${u.role === 'admin' ? t('removeAdmin') : t('makeAdmin')}</button>
        <button class="danger" onclick="delUser('${esc(u.username)}')">${t('delete')}</button></div>`}
      <div id="up-${esc(u.username)}"></div>
    </div>`).join('') || `<p class="small-empty">${t('noUsers')}</p>`;
}
window.viewUserPosts = u => run(async () => {
  const ps = await api(`/api/admin/users/${u}/posts`);
  $('up-' + u).innerHTML = ps.length ? ps.map(p => `
    <div class="cmt">${esc(p.text || '📎 ' + (p.files[0]?.name || ''))} <small>(${fmt(p.time)})</small>
      <button class="chip danger" onclick="delAdminPost(${p.id},'${esc(u)}')">${ic('trash')}</button></div>`).join('')
    : `<p class="small-empty">${t('noPosts')}</p>`;
  hydrate($('up-' + u));
});
window.delAdminPost = (id, u) => run(async () => {
  if (!confirm(t('confirmDelPost'))) return;
  await api(`/api/posts/${id}`, { method: 'DELETE' });
  await loadPosts();
  window.viewUserPosts(u);
});
window.toggleSuspend = (u, on) => run(async () => { await api(`/api/admin/users/${u}/suspend`, { method: 'POST', body: { on } }); await loadAdmin(); renderAdmin(); });
window.setRole = (u, role) => run(async () => { await api(`/api/admin/users/${u}/role`, { method: 'POST', body: { role } }); await loadAdmin(); renderAdmin(); });
window.setPassword = u => run(async () => {
  const pw = prompt(t('newPwPrompt').replace('{u}', u));
  if (pw === null) return;
  await api(`/api/admin/users/${u}/password`, { method: 'POST', body: { password: pw } });
  alert(t('pwChanged'));
});
window.delUser = u => run(async () => {
  if (!confirm(t('confirmDel'))) return;
  await api(`/api/admin/users/${u}`, { method: 'DELETE' });
  await loadAdmin(); await loadUsers(); renderAdmin();
});
function reportsHTML() {
  const fb = FEEDBACK.map(f => `<div class="card"><div class="info">@${esc(f.by)} · ${fmt(f.time)}</div><p>${esc(f.text)}</p></div>`).join('');
  const bar = `<div class="row-btns" style="justify-content:flex-start;padding:8px 14px"><button class="chip danger" onclick="clearReports()">${t('clearReports')}</button></div>`;
  return bar + (fb ? `<div class="grp-title">${t('reportTitle')}</div>${fb}` : '') + reportsList();
}
function reportsList() {
  if (!REPORTS.length) return `<p class="small-empty">${t('noReports')}</p>`;
  return REPORTS.map(r => `
    <div class="card">
      <div class="info">${t('reportedBy')}: @${esc(r.by)} · ${fmt(r.time)}</div>
      <div class="info">${t('reason')}: ${esc(r.reason || '-')}</div>
      <p>${r.post ? esc(r.post.text || '📎 ' + (r.post.files[0]?.name || '')) : '—'}</p>
      <div class="row-actions" style="justify-content:flex-start">
        <button class="chip" onclick="resolveReport(${r.id},'dismiss')">${t('dismiss')}</button>
        <button class="danger" onclick="resolveReport(${r.id},'delete')">${t('deletePost')}</button>
        <button class="chip" onclick="deleteReport(${r.id})">${t('delete')}</button>
      </div>
    </div>`).join('');
}
window.resolveReport = (id, action) => run(async () => {
  await api(`/api/admin/reports/${id}/resolve`, { method: 'POST', body: { action } });
  await loadAdmin(); renderAdmin();
});
function logsHTML() {
  if (!LOGS.length) return `<p class="small-empty">${t('noLogs')}</p>`;
  return LOGS.map(l => `<div class="card"><div class="info">${fmt(l.time)}</div>
    <div><b>@${esc(l.by)}</b> ${esc(t('act_' + l.action))} <span class="info">${esc(l.target)}</span></div></div>`).join('');
}
function statsHTML() {
  const max = Math.max(1, ...STATS.week.map(d => d.users));
  return `<div class="card"><div class="stats">
      <div><b>${STATS.users}</b>${t('totalUsers')}</div><div><b>${STATS.posts}</b>${t('posts')}</div><div><b>${STATS.messages}</b>${t('totalMsgs')}</div></div>
      <div class="stats" style="margin-top:14px"><div><b>${STATS.online}</b>${t('activeNow')}</div><div><b>${STATS.suspended}</b>${t('suspendedCount')}</div><div><b>${STATS.reports}</b>${t('openReports')}</div></div></div>
    <div class="card"><div class="grp-title" style="margin:0 0 10px">${t('newUsersWeek')}</div>
      ${STATS.week.map(d => `<div class="info">${d.day}
        <span style="display:inline-block;height:10px;background:var(--grad);border-radius:6px;width:${Math.round(d.users / max * 100)}%;min-width:2px;transition:width .6s var(--ease)"></span>
        ${d.users}</div>`).join('')}</div>`;
}

// ===== مكالمات الفيديو =====
$('call-btn').onclick = () => { if (chatWith) startCall(chatWith); };
function makePC(to) {
  const c = new RTCPeerConnection(ICE);
  c.onicecandidate = e => e.candidate && socket.emit('call:ice', { to, candidate: e.candidate });
  c.ontrack = e => { $('remoteVideo').srcObject = e.streams[0]; };
  return c;
}
async function getMedia() {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  $('localVideo').srcObject = localStream;
}
function showCall(on) { $('call').classList.toggle('on', on); }
async function startCall(to) {
  try { await getMedia(); } catch { return alert('Camera/mic permission denied'); }
  callPeer = to;
  pc = makePC(to);
  localStream.getTracks().forEach(tr => pc.addTrack(tr, localStream));
  showCall(true);
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit('call:offer', { to, offer });
}
function onOffer(d) {
  if (pc) return;
  pendingOffer = d; callPeer = d.from;
  $('incoming-name').textContent = d.from;
  $('incoming').classList.remove('hidden');
}
$('accept').onclick = async () => {
  $('incoming').classList.add('hidden');
  try { await getMedia(); } catch { return alert('Camera/mic permission denied'); }
  pc = makePC(callPeer);
  localStream.getTracks().forEach(tr => pc.addTrack(tr, localStream));
  await pc.setRemoteDescription(pendingOffer.offer);
  const ans = await pc.createAnswer();
  await pc.setLocalDescription(ans);
  socket.emit('call:answer', { to: callPeer, answer: ans });
  showCall(true);
  pendingIce.splice(0).forEach(c => pc.addIceCandidate(c).catch(() => {}));
};
$('reject').onclick = () => {
  $('incoming').classList.add('hidden');
  if (callPeer) socket.emit('call:end', { to: callPeer });
  callPeer = null; pendingOffer = null;
};
$('mic-btn').onclick = () => {
  const tr = localStream && localStream.getAudioTracks()[0];
  if (!tr) return;
  tr.enabled = !tr.enabled;
  $('mic-btn').classList.toggle('off', !tr.enabled);
  $('mic-btn').innerHTML = ic(tr.enabled ? 'mic' : 'mute');
};
$('cam-btn').onclick = () => {
  const tr = localStream && localStream.getVideoTracks()[0];
  if (!tr) return;
  tr.enabled = !tr.enabled;
  $('cam-btn').classList.toggle('off', !tr.enabled);
  $('localVideo').classList.toggle('off', !tr.enabled);
};
$('end-call').onclick = () => { if (callPeer) socket.emit('call:end', { to: callPeer }); endCall(); };
function endCall() {
  if (pc) pc.close();
  pc = null;
  if (localStream) localStream.getTracks().forEach(tr => tr.stop());
  localStream = null;
  $('localVideo').srcObject = null;
  $('remoteVideo').srcObject = null;
  pendingIce = [];
  showCall(false);
  $('incoming').classList.add('hidden');
  ['mic-btn', 'cam-btn'].forEach(id => $(id).classList.remove('off'));
  $('localVideo').classList.remove('off');
  $('mic-btn').innerHTML = ic('mic');
  callPeer = null; pendingOffer = null;
}

// ===== البداية =====
(async () => {
  hydrate();
  applyLang();
  showAuth('f-login');
  if (!token) return;
  try { me = await api('/api/me'); saveAccount(token, me); startApp(); }
  catch { dropAccount(token); localStorage.removeItem('token'); token = ''; }
})();

if (window.visualViewport) {
  const fit = () => document.querySelectorAll('.layer').forEach(l => { l.style.height = visualViewport.height + 'px'; });
  visualViewport.addEventListener('resize', fit);
  fit();
}

// ===== الإصدار 11: الملف الشخصي، البحث، الإشعارات، المشاركة =====
function ago(ts) {
  const diff = (Date.now() - ts) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar' : 'en', { numeric: 'auto' });
  for (const [unit, sec] of [['day', 86400], ['hour', 3600], ['minute', 60]])
    if (diff >= sec) return rtf.format(-Math.floor(diff / sec), unit);
  return rtf.format(0, 'second');
}
function statusLine(u) {
  if (online.has(u)) return t('online');
  const seen = avOf(u)?.seen;
  return seen ? `${t('lastSeen')}: ${ago(seen)}` : t('offline');
}
function showToast(text) {
  const el = document.createElement('div');
  el.className = 'toast glass';
  el.textContent = text;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 500); }, 2800);
}
function updateBadge() {
  const n = Object.values(unread).reduce((a, b) => a + b, 0);
  const b = $('badge-chat');
  b.textContent = n > 9 ? '9+' : n;
  b.classList.toggle('hidden', !n);
}
function notifyMsg(m) {
  unread[m.from] = (unread[m.from] || 0) + 1;
  updateBadge();
  showToast(`${t('newMsgFrom')} ${avOf(m.from)?.name || m.from}`);
}
function userSearchHTML() {
  const q = fq.trim().toLowerCase();
  const rows = users.filter(u => u.username !== me.username &&
    (u.username.includes(q) || (u.name || '').toLowerCase().includes(q))).slice(0, 30);
  return rows.map(u => `<div class="row" onclick="openUser('${esc(u.username)}')">
    <div class="avatar">${avInner(u.name, u.avatar)}</div>
    <div style="flex:1;min-width:0"><b>${esc(u.name)}</b><small>@${esc(u.username)}</small></div>
    <span class="dot ${u.online ? 'on' : ''}"></span></div>`).join('') || `<p class="small-empty">${t('noResults')}</p>`;
}
window.openChatFromProfile = u => { closeLayer('uprof'); openChatWith(u); };
window.sharePost = id => {
  const list = F.friends;
  $('share-list').innerHTML = list.length ? list.map(f => `<div class="row" onclick="shareTo('${esc(f.username)}',${id})">
      <div class="avatar">${avInner(f.name, f.avatar)}</div>
      <div style="flex:1;min-width:0"><b>${esc(f.name)}</b><small>@${esc(f.username)}</small></div>${ic('share')}</div>`).join('')
    : `<p class="small-empty">${t('noFriends')}</p>`;
  openOverlay('share');
};
window.shareTo = (u, id) => {
  const p = posts.find(x => x.id === id);
  if (p) socket.emit('msg:send', { to: u, text: `📌 @${p.author}: ${(p.text || '📎').slice(0, 160)}` });
  api(`/api/posts/${id}/share`, { method: 'POST' }).catch(() => {});
  closeOverlay('share');
  showToast(t('shared'));
};
window.editUser = u => run(async () => {
  const user = ADM.find(x => x.username === u);
  const name = prompt(t('name'), user?.name || ''); if (name === null) return;
  const bio = prompt(t('bioLabel'), user?.bio || ''); if (bio === null) return;
  const email = prompt(t('email'), user?.email || ''); if (email === null) return;
  await api(`/api/admin/users/${u}/profile`, { method: 'PUT', body: { name, bio, email } });
  await loadAdmin(); renderAdmin();
});
window.installApp = async () => {
  if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; }
  else alert(t('installHint'));
};
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
document.addEventListener('change', e => {
  if (e.target.id !== 'av-file' || !e.target.files[0]) return;
  run(async () => {
    const fd = new FormData();
    fd.append('file', e.target.files[0]);
    const up = await api('/api/chat/upload', { method: 'POST', body: fd });
    me = await api('/api/me', { method: 'PUT', body: { name: me.name, bio: me.bio || '', avatar: up.url } });
    renderSettings(); renderView();
  });
});
$('fsearch').oninput = e => { fq = e.target.value; renderFriends(); };
$('chat-av').onclick = () => { if (chatWith) openUser(chatWith); };
$('chat-with').onclick = () => { if (chatWith) openUser(chatWith); };
$('share-close').onclick = () => closeOverlay('share');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');

// ===== الإصدار 17: تفاعلات، إبلاغ بأسباب، حظر وكتم، إشعارات =====
window.react = (kind, id, emoji) => run(() => api(`/api/${kind === 'post' ? 'posts' : 'messages'}/${id}/react`, { method: 'POST', body: { emoji } }));
window.openUser = async u => {
  const d = await api(`/api/users/${encodeURIComponent(u)}`);
  const name = esc(d.username);
  const b = (fn, label, cls = '') => `<button class="chip ${cls}" onclick="${fn}">${label}</button>`;
  let btns = '';
  if (!d.isMe) {
    if (d.blocked) btns = b(`fru('unblock','${name}')`, t('unblockUser'), 'ok');
    else if (d.friend) btns = b(`openChatFromProfile('${name}')`, t('sendMsg'), 'ok')
      + b(`fru('remove','${name}')`, t('remove'))
      + b(`fru('${d.muted ? 'unmute' : 'mute'}','${name}')`, t(d.muted ? 'unmuteUser' : 'muteUser'))
      + b(`fru('block','${name}')`, t('blockUser'), 'danger');
    else if (d.pending) btns = b(`fru('cancel','${name}')`, t('cancelReq')) + b(`fru('block','${name}')`, t('blockUser'), 'danger');
    else if (d.incoming) btns = b(`fru('accept','${name}')`, t('accept'), 'ok') + b(`fru('reject','${name}')`, t('reject')) + b(`fru('block','${name}')`, t('blockUser'), 'danger');
    else btns = b(`fru('request','${name}')`, t('add'), 'ok') + b(`fru('block','${name}')`, t('blockUser'), 'danger');
  }
  const status = d.online ? t('online') : (d.seen ? `${t('lastSeen')}: ${ago(d.seen)}` : t('offline'));
  $('up-title').textContent = '@' + d.username;
  $('up-body').innerHTML = `
    <div class="acc-box">
      <div class="avatar xl">${avInner(d.name, d.avatar)}</div>
      <h3>${esc(d.name)}</h3>
      <small class="muted">@${esc(d.username)} · ${status}</small>
      ${d.bio ? `<p class="bio">${esc(d.bio)}</p>` : ''}
      <div class="stats up-stats" style="margin-top:14px">
        <div><b>${d.postsCount}</b>${t('postsLbl')}</div>
        <div><b>${d.friendsCount ?? '—'}</b>${d.friendsCount == null ? t('friendsHidden') : t('followers')}</div>
      </div>
      <div class="row-btns center" style="flex-wrap:wrap">${btns}</div>
    </div>
    <div>${d.blocked ? '' : d.posts.map(p => `<article class="card">${p.text ? `<p>${esc(p.text)}</p>` : ''}${p.files.map(fileHTML).join('')}<small class="muted">${fmt(p.time)}</small></article>`).join('') || `<p class="small-empty">${t('noPosts')}</p>`}</div>`;
  openLayer('uprof');
};
window.fru = (action, u) => run(async () => {
  await api(`/api/friends/${action}`, { method: 'POST', body: { user: u } });
  me = await api('/api/me');
  await loadFriends();
  await window.openUser(u);
});
window.reportPost = id => {
  reportTarget = id;
  $('rsn-list').innerHTML = REASON_KEYS.map(k => `<button class="menu-item" onclick="sendReport2('${k}')">${t('r_' + k)}</button>`).join('');
  openOverlay('rsn');
};
window.sendReport2 = k => run(async () => {
  await api(`/api/posts/${reportTarget}/report`, { method: 'POST', body: { reason: t('r_' + k) } });
  closeOverlay('rsn');
  showToast(t('reportSent'));
});

// ===== الإصدار 18: القصص (تختفي بعد 24 ساعة) =====
async function refreshStories() {
  STORIES = await api('/api/stories').catch(() => []);
  if (view === 'feed') renderFeed();
}
function storiesBar() {
  const mine = STORIES.filter(g => g.mine);
  const others = STORIES.filter(g => !g.mine);
  STORY_ORDER = [...mine, ...others];
  return `<div class="stories">
    <button onclick="openOverlay('scompose')"><div class="ring plus">${ic('plus')}</div><small>${t('newStory')}</small></button>
    ${STORY_ORDER.map((g, i) => `<button onclick="openStory(${i})"><div class="ring">${storyThumb(g)}</div>
      <small>${esc(g.mine ? t('myStory') : g.user.name)}</small></button>`).join('')}
  </div>`;
}
function openStory(g) { storyG = g; storyI = 0; $('story').classList.add('show'); paintStory(); }
function closeStory() { clearTimeout(storyTimer); $('story').classList.remove('show'); }
function paintStory() {
  clearTimeout(storyTimer);
  const grp = STORY_ORDER[storyG];
  if (!grp) return closeStory();
  const s = grp.items[storyI];
  if (!s) {
    storyG++; storyI = 0;
    return storyG < STORY_ORDER.length ? paintStory() : closeStory();
  }
  const isVideo = s.file && s.file.type && s.file.type.startsWith('video/');
  const media = !s.file ? '' : isVideo
    ? `<video src="${esc(s.file.url)}" autoplay playsinline controls></video>`
    : `<img src="${esc(s.file.url)}" alt="">`;
  $('story-box').innerHTML = `
    <div class="story-bar">${grp.items.map((x, i) => `<i class="${i < storyI ? 'done' : i === storyI ? 'on' : ''}"></i>`).join('')}</div>
    <div class="story-head">
      <div class="avatar sm">${avInner(grp.user.name, grp.user.avatar)}</div>
      <div style="flex:1"><b>${esc(grp.user.name)}</b><small> · ${ago(s.time)}</small></div>
      ${grp.mine ? `<button class="icon-btn glass-btn" onclick="deleteStory(${s.id})" aria-label="delete">${ic('trash')}</button>` : ''}
      <button class="icon-btn glass-btn" onclick="closeStory()" aria-label="close">${ic('x')}</button>
    </div>
    <div class="story-media">${media}</div>
    ${s.text ? `<p class="story-text">${esc(s.text)}</p>` : ''}
    <div class="story-tap"><span onclick="storyPrev()"></span><span onclick="storyNext()"></span></div>`;
  storyTimer = setTimeout(storyNext, isVideo ? 15000 : 5000);
}
window.storyNext = () => { storyI++; paintStory(); };
window.storyPrev = () => {
  if (storyI > 0) { storyI--; }
  else if (storyG > 0) { storyG--; storyI = Math.max(0, STORY_ORDER[storyG].items.length - 1); }
  paintStory();
};
window.closeStory = closeStory;
window.deleteStory = id => run(async () => {
  if (!confirm(t('confirmDelStory'))) return;
  await api(`/api/stories/${id}`, { method: 'DELETE' });
  closeStory();
  await refreshStories();
});
window.publishStory = () => run(async () => {
  const f = $('sc-file').files[0];
  const text = $('sc-text').value.trim();
  if (!f && !text) return;
  const fd = new FormData();
  if (f) fd.append('file', f);
  fd.append('text', text);
  await api('/api/stories', { method: 'POST', body: fd });
  $('sc-file').value = ''; $('sc-text').value = '';
  closeOverlay('scompose');
  await refreshStories();
  showToast(t('storyPublished'));
});

// ===== الإصدار 19: الإشعارات (الجرس) =====
const NOTIF_ICON = { friend: 'userPlus', msg: 'chat', comment: 'comment', react: 'heart', story: 'photo' };
let NOTIFS = [], NOTIF_UNREAD = 0;
function setBell(n) {
  NOTIF_UNREAD = n;
  const b = $('bell-badge');
  b.textContent = n > 9 ? '9+' : n;
  b.classList.toggle('hidden', !n);
}
async function loadNotifs() {
  try { const r = await api('/api/notifications'); NOTIFS = r.items; setBell(r.unread); } catch {}
}
function notifRow(n) {
  return `<div class="nrow ${n.read ? '' : 'unread'}" onclick="openNotif(${n.id})">
    <div class="nicon">${ic(NOTIF_ICON[n.kind] || 'bell')}</div>
    <div style="flex:1;min-width:0"><div class="ntext">${esc(n.text)}</div><small class="muted">${ago(n.time)}</small></div>
    ${n.read ? '' : '<span class="ndot"></span>'}</div>`;
}
function paintNotifs() {
  $('notifs-body').innerHTML = NOTIFS.map(notifRow).join('') || `<p class="empty">${t('noNotifs')}</p>`;
}
window.openNotifs = async () => {
  await loadNotifs();
  paintNotifs();
  openLayer('notifs');
};
window.markAllRead = () => run(async () => {
  await api('/api/notifications/read', { method: 'POST' });
  await loadNotifs();
  paintNotifs();
});
window.openNotif = id => {
  const n = NOTIFS.find(x => x.id === id);
  if (!n) return;
  closeLayer('notifs');
  if (n.kind === 'msg' && n.from) return openChatWith(n.from);
  if (n.go === 'friends') return showView('friends');
  return showView('feed');
};
$('bell').onclick = () => openNotifs();

// ===== الإصدار 21: الريلز، المشاهدات، المشغّل الواحد، إيصال القراءة =====
let VIEWED = new Set();
document.addEventListener('play', e => {
  if (e.target.tagName !== 'VIDEO') return;
  document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); });
  const el = e.target.closest('[data-pid],[data-rid]');
  const id = el && (el.dataset.pid || el.dataset.rid);
  if (id && !VIEWED.has(id)) {
    VIEWED.add(id);
    api(`/api/posts/${id}/view`, { method: 'POST' }).catch(() => {});
  }
}, true);
window.openReels = async () => {
  const items = await api('/api/reels').catch(() => []);
  $('reels-body').innerHTML = items.length ? items.map(reelHTML).join('') : `<p class="empty">${t('noReels')}</p>`;
  openLayer('reels');
};
function reelHTML(p) {
  const media = p.embed
    ? `<iframe src="${esc(p.embed.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`
    : `<video src="${esc((p.files.find(f => f.type && f.type.startsWith('video/')) || {}).url || '')}" loop playsinline controls preload="metadata"></video>`;
  const mine = (p.likes || []).includes(me.username);
  return `<section class="reel" data-rid="${p.id}">
    <div class="reel-media">${media}</div>
    <div class="reel-info"><b>${esc(p.name)}</b> <small>@${esc(p.author)}</small><p>${esc(p.text || '')}</p><small>${(p.views || []).length} ${t('views')}</small></div>
    <div class="reel-side"><button class="${mine ? 'liked' : ''}" onclick="likePost(${p.id})">${ic('heart')}<span>${(p.likes || []).length}</span></button></div>
  </section>`;
}
document.querySelector('#reels [data-close]').addEventListener('click', () => {
  document.querySelectorAll('#reels video').forEach(v => v.pause());
});
$('reels-btn').onclick = () => openReels();
$('rpick').onclick = e => { if (e.target.id === 'rpick') closeOverlay('rpick'); };
window.deleteReport = id => run(async () => {
  await api(`/api/admin/reports/${id}`, { method: 'DELETE' });
  await loadAdmin();
  renderAdmin();
});

// ===== الإصدار 22: النشر بالصوت، فيسبوك، تعديل المنشور، المحفوظات، البحث، تبديل الحسابات =====
function embedHTML(p) {
  if (!p.embed) return '';
  const link = p.embed.url ? `<a class="embed-link" href="${esc(p.embed.url)}" target="_blank" rel="noopener">${t('openOriginal')}</a>` : '';
  const fb = p.embed.provider === 'facebook' ? ' fb' : '';
  return `<div class="embed${fb}"><iframe src="${esc(p.embed.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" scrolling="no"></iframe></div>${link}`;
}
// النشر بالصوت: تسجيل داخل نافذة النشر ويُرفق كملف
let PENDING_AUDIO = null, pubRec = null, pubChunks = [];
$('pub-rec').onclick = async () => {
  if (pubRec) { pubRec.stop(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { return alert('Microphone permission denied'); }
  pubRec = new MediaRecorder(stream);
  pubChunks = [];
  pubRec.ondataavailable = e => { if (e.data.size) pubChunks.push(e.data); };
  pubRec.onstop = () => {
    stream.getTracks().forEach(tr => tr.stop());
    const type = pubRec.mimeType || 'audio/webm';
    PENDING_AUDIO = new File([new Blob(pubChunks, { type })], 'voice.webm', { type });
    pubRec = null;
    $('pub-rec').textContent = t('voiceRec');
    $('pub-rec-state').textContent = t('voiceAttached');
  };
  pubRec.start();
  $('pub-rec').textContent = t('stopRec');
};
$('publish').onclick = () => run(async () => {
  const text = $('post-text').value.trim();
  const link = $('post-link').value.trim();
  if (!text && !link && !PENDING_AUDIO && !$('post-files').files.length) return;
  const fd = new FormData();
  fd.append('text', text);
  fd.append('vis', $('post-vis').value);
  fd.append('embed', link);
  [...$('post-files').files].forEach(f => fd.append('files', f));
  if (PENDING_AUDIO) fd.append('files', PENDING_AUDIO);
  await api('/api/posts', { method: 'POST', body: fd });
  $('post-text').value = ''; $('post-files').value = ''; $('post-link').value = '';
  PENDING_AUDIO = null; $('pub-rec-state').textContent = '';
  $('pub-rec').textContent = t('voiceRec');
  $('modal').classList.add('hidden');
});
// تعديل المنشور باستخدام نافذة التعديل نفسها
window.editPost = id => {
  const p = posts.find(x => x.id === id);
  if (!p) return;
  $('edit-box').value = p.text || '';
  $('edit-save').onclick = () => run(async () => {
    await api(`/api/posts/${id}`, { method: 'PUT', body: { text: $('edit-box').value } });
    closeOverlay('edit');
  });
  $('edit-cancel').onclick = () => closeOverlay('edit');
  openOverlay('edit');
};
// المحفوظات
window.toggleSave = id => run(async () => {
  const r = await api(`/api/posts/${id}/save`, { method: 'POST' });
  me = await api('/api/me');
  showToast(t(r.saved ? 'savedDone' : 'unsavedDone'));
  const p = posts.find(x => x.id === id);
  if (p) paintPost(p);
});
window.openSaved = async () => {
  const list = await api('/api/saved').catch(() => []);
  $('saved-body').innerHTML = list.length ? list.map(postHTML).join('') : `<p class="empty">${t('noSaved')}</p>`;
  openLayer('savedl');
};
// بحث في المنشورات دون إعادة بناء الصفحة (حتى لا تتوقف الفيديوهات)
$('psearch').oninput = e => {
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('#feed article').forEach(a => {
    const p = posts.find(x => x.id === Number(a.dataset.pid));
    const hit = !q || !p || (p.text || '').toLowerCase().includes(q) || (p.name || '').toLowerCase().includes(q) || p.author.includes(q);
    a.style.display = hit ? '' : 'none';
  });
};
// تبديل الحسابات المحفوظة على الجهاز
function getAccounts() { try { return JSON.parse(localStorage.getItem('accounts') || '[]'); } catch { return []; } }
function setAccounts(list) { localStorage.setItem('accounts', JSON.stringify(list)); }
function saveAccount(tok, user) {
  const list = getAccounts().filter(a => a.u !== user.username);
  list.unshift({ u: user.username, name: user.name, avatar: user.avatar || '', token: tok });
  setAccounts(list.slice(0, 10));
}
function dropAccount(tok) { setAccounts(getAccounts().filter(a => a.token !== tok)); }
function accountsBlock() {
  const rows = getAccounts().map(a => `<div class="set-row" ${a.token === token ? '' : `onclick="switchTo('${esc(a.u)}')"`}>
      <div class="avatar sm">${avInner(a.name, a.avatar)}</div>
      <div style="flex:1;min-width:0"><b>${esc(a.name)}</b><small class="muted" style="display:block">@${esc(a.u)}</small></div>
      <em>${a.token === token ? t('current') : t('switchTo')}</em></div>`).join('');
  return rows + `<div class="set-row" onclick="addAccount()"><span class="set-ic">${ic('plus')}</span><b>${t('addAccount')}</b></div>`;
}
window.switchTo = u => {
  const a = getAccounts().find(x => x.u === u);
  if (!a) return;
  localStorage.setItem('token', a.token);
  location.reload();
};
window.addAccount = () => { localStorage.removeItem('token'); location.reload(); };
window.switchAccount = () => window.addAccount();
window.logout = () => {
  if (!confirm(t('confirmLogout'))) return;
  dropAccount(token);
  api('/api/logout', { method: 'POST' }).catch(() => {}).finally(() => {
    localStorage.removeItem('token');
    location.reload();
  });
};

// ===== الإصدار 23: إصلاحات الريلز والمحفوظات والإعجابات =====
// الطبقات تُنقل لآخر الصفحة لتظهر فوق الإعدادات
document.body.appendChild($('savedl'));
document.body.appendChild($('reels'));
function reelSide(p) {
  const mine = (p.likes || []).includes(me.username);
  return `<button class="${mine ? 'liked' : ''}" onclick="reelLike(${p.id})">${ic('heart')}<span>${(p.likes || []).length}</span></button>`;
}
function reelItem(p) {
  let media;
  if (p.embed) {
    let src = p.embed.src;
    if (p.embed.provider === 'youtube' && !src.includes('enablejsapi')) src += (src.includes('?') ? '&' : '?') + 'enablejsapi=1';
    media = `<iframe src="${esc(src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  } else {
    const v = p.files.find(f => f.type && f.type.startsWith('video/'));
    media = `<video src="${esc(v ? v.url : '')}" loop playsinline controls preload="auto"></video>`;
  }
  return `<section class="reel" data-rid="${p.id}">
    <div class="reel-media">${media}</div>
    <div class="reel-info"><b>${esc(p.name)}</b> <small>@${esc(p.author)}</small><p>${esc(p.text || '')}</p><small>${(p.views || []).length} ${t('views')}</small></div>
    <div class="reel-side">${reelSide(p)}</div></section>`;
}
window.reelLike = id => run(async () => {
  const p = await api(`/api/posts/${id}/like`, { method: 'POST' });
  const i = posts.findIndex(x => x.id === id);
  if (i > -1) posts[i] = p;
  const el = document.querySelector(`[data-rid="${id}"] .reel-side`);
  if (el) el.innerHTML = reelSide(p);
});
// تشغيل الفيديو الظاهر فقط، وإيقاف الباقي: فيديو واحد في كل مرة
let reelObs = null;
function setupReels() {
  if (reelObs) reelObs.disconnect();
  reelObs = new IntersectionObserver(entries => {
    for (const en of entries) {
      const sec = en.target;
      const v = sec.querySelector('video');
      const ifr = sec.querySelector('iframe');
      if (en.isIntersecting && en.intersectionRatio >= 0.6) {
        document.querySelectorAll('#reels video').forEach(x => { if (x !== v) x.pause(); });
        document.querySelectorAll('#reels iframe').forEach(f => {
          if (f !== ifr && f.src.includes('youtube.com/embed')) f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
        });
        if (v) { v.currentTime = 0; v.play().catch(() => {}); }
        if (ifr && ifr.src.includes('youtube.com/embed')) ifr.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
      } else if (v) {
        v.pause();
      }
    }
  }, { root: $('reels-body'), threshold: [0, 0.6] });
  document.querySelectorAll('#reels .reel').forEach(r => reelObs.observe(r));
}
window.openReels = async () => {
  const items = await api('/api/reels').catch(() => []);
  $('reels-body').innerHTML = items.length ? items.map(reelItem).join('') : `<p class="empty">${t('noReels')}</p>`;
  openLayer('reels');
  setupReels();
};
document.querySelector('#reels [data-close]').addEventListener('click', () => {
  document.querySelectorAll('#reels video').forEach(v => v.pause());
  document.querySelectorAll('#reels iframe').forEach(f => { try { f.src = f.src; } catch {} });
});

// صورة القصة نفسها تظهر في الدائرة (آخر قصة صورة)، وإلا صورة الحساب
function storyThumb(g) {
  const imgs = g.items.filter(x => x.file && x.file.type && x.file.type.startsWith('image/'));
  const last = imgs[imgs.length - 1];
  return last ? `<img class="story-thumb" src="${esc(last.file.url)}" alt="">` : avInner(g.user.name, g.user.avatar);
}

window.clearReports = () => run(async () => {
  if (!confirm(t('confirmClearReports'))) return;
  await api('/api/admin/reports/clear', { method: 'POST' });
  await loadAdmin();
  renderAdmin();
});
