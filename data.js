/* ============================================================
   הדף השבועי של בני עקיבא — תשפ"ז
   נתוני התוכנית. הקובץ הזה הוא היחיד שמתעדכן שבוע-שבוע.
   ============================================================ */

/* הכניסה לניהול — בסיסמת הקריאה (READ_KEY), והשרת בודק (?gate, gateKey ב-index.html). אין קוד כניסה בקובץ.
   מכשיר שנכנס פעם עם הקוד הישן ואין בו סיסמה (8.99.937) — אינו מכשיר ניהול עד שיקליד אותה. */
(function () {
  try {
    if (localStorage.getItem('df:admOk') !== '1') return;
    var c = JSON.parse(localStorage.getItem('df:cfg') || '{}') || {};
    if (!String(c.readKey || '').trim()) localStorage.removeItem('df:admOk');
  } catch (e) {}
})();

/* כתובת ה-Apps Script שכותב הרשמות ותשובות חידה לגיליון.
   חייבת לשבת כאן ולא רק במסך הניהול — הגדרה במסך הניהול נשמרת
   על מכשיר אחד בלבד, וראשי החטיבות פותחים את האפליקציה במכשירים
   שלהם. בדיקה: פתיחת הכתובת בדפדפן אמורה להחזיר {"status":"ok"}. */
var APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyaLr78iFMbHYVvNOVKbAjiQsy3Hk2FeL5vUaKo5euf_m4MinMqVIScFCvkjFBnpyNt/exec';

/* **דרך האתר שלנו, אחרי כישלון** (8.99.477; הכרטיסים 473, האתגר 474–476).
   בטלפונים עם סינון (VPN) הפנייה ל-script.google.com נחסמת, והשמירות נפלו בשקט.
   פנייה ישירה שנכשלה (נחסמה / אין תשובה) — המכשיר עובר ליום לנתיב `/api/gs` באתר
   (api/gs.js מעביר לאותו סקריפט). פנייה דרכנו שנכשלה — חזרה לישירה.
   **רק בלי סיסמה:** כתובת או גוף עם `key`/`vk` (ניהול) — תמיד ישירות.
   POST — `fetch` עטוף כאן (כישלון ← מיד אותה שליחה בדרך השנייה). JSONP — `GsSrc`
   בכתובת ו-`GsBad` בכישלון, בכל מקום שיוצר <script> לסקריפט (LJsonp, pair.js, join). */
function GsIs(u) { return typeof u === 'string' && u.indexOf(APPS_SCRIPT_URL) === 0; }
function GsAdm(u, b) { return /[?&](key|vk)=[^&]/.test(String(u || '')) || (typeof b === 'string' && /"(key|vk)"\s*:\s*"[^"]/.test(b)); }
function GsViaOn() { try { return (+localStorage.getItem('df:gsVia') || 0) > Date.now() - 864e5; } catch (e) { return false; } }
function GsViaSet(on) { try { localStorage.setItem('df:gsVia', on ? String(Date.now()) : '0'); } catch (e) {} }
function GsVia(u) { return '/api/gs' + u.slice(APPS_SCRIPT_URL.length); }
function GsSrc(u) { return GsIs(u) && !GsAdm(u) && GsViaOn() ? GsVia(u) : u; }
/* `u` — הכתובת שנוסתה בפועל (sc.src). */
function GsBad(u) {
  u = String(u || '');
  if (/\/api\/gs(\?|$)/.test(u)) GsViaSet(false);
  else if (GsIs(u) && !GsAdm(u)) GsViaSet(true);
}
(function () {
  if (typeof window === 'undefined' || !window.fetch || window.fetch.__gs) return;
  var F = window.fetch;
  var W = function (u, o) {
    if (!GsIs(u) || !o || String(o.method || '').toUpperCase() !== 'POST' || GsAdm(u, o.body)) return F.apply(window, arguments);
    var via = GsViaOn();
    var go = function (v) { return F.call(window, v ? GsVia(u) : u, o); };
    return go(via).then(function (r) {
      /* דרכנו — התשובה גלויה (אותו אתר): 5xx = לא עבר. */
      if (via && r && r.status >= 500) { GsViaSet(false); return go(false); }
      return r;
    }, function () {
      GsViaSet(!via);
      return go(!via);
    });
  };
  W.__gs = 1;
  window.fetch = W;
})();

/* הוואטסאפ של הרכז — **ריק בקוד, ובכוונה**.

   כאן ישב מספר טלפון אמיתי, והריפו ציבורי. וזו לא הייתה רק
   בעיית פרטיות: כל עוד היה כאן ערך, השדה בניהול נראה מלא בלי
   שאיש הקליד בו דבר — ולכן הוא מעולם לא נשמר להגדרות ומעולם לא
   פורסם. הגיליון פשוט לא הכיל שורת `coordWa`, וכל מי שנשען
   עליה מהגיליון לא מצא כלום.

   ממלאים בניהול ← מערכת, ואז **פרסום**. עד שזה קורה, כל מקום
   שמשתמש בו פשוט אינו מציג את הקישור.

   פורמט בינלאומי בלי +. */
var COORD_WA = '';

/* ------------------------------------------------------------
   שם עמוד לקישור בתוך האפליקציה (8.99.451).
   ------------------------------------------------------------
   ב-Vercel (cleanUrls) `learn.html` מופנה ל-`learn` — עוד סיבוב
   לרשת לפני שהעמוד מתחיל להגיע, וברשת עמוסה זה מורגש בלחיצה.
   העמוד הנוכחי נפתח בלי `.html` — אנחנו בייצור, ומקשרים ישר לשם
   הנקי. עם `.html` (שרת פיתוח בלי cleanUrls) — עם הסיומת. */
function PageUrl(n) {
  return /\.html$/.test(location.pathname) ? n + '.html' : n;
}

/* ------------------------------------------------------------
   "המסך שלי כתלמיד" (8.99.363): מצב תלמיד בלשונית בלבד.
   ------------------------------------------------------------
   `df:asStu` ב-sessionStorage — נדלק ב-admAsStu, נכבה ב"חזרה לניהול"
   ובסגירת הלשונית. בזמן שהוא דלוק המכשיר נראה ומתנהג כמו של תלמיד
   (הדף האינטראקטיבי, החידון, הכרטיסים, העלון), אבל `df:admOk`, סשן
   הניהול והחשבון לא זזים — הלימוד נספר כרגיל, בחשבון האמיתי.
   כל בדיקה של "מכשיר ניהול" שמשפיעה על מה שרואים — דרך isAdminView. */
function asStuOn() {
  try { return sessionStorage.getItem('df:asStu') === '1'; } catch (e) { return false; }
}
/* דף מטקסט (tools/tzura/app.py → daf-auto/<מסכת>/<דף>.json) — מ-9.12 במסלול הרגיל, לכל מי שמגיע לדף.
   "חזרה לסריקה" — מתג במסך המצגות בניהול (לשונית TZ_SCAN_TAB, בלי פריסה); learn קורא אותה בפתיחה
   ושומר במכשיר (df:tzScan) למקרה שהקריאה נכשלת. */
var TZ_AUTO = { megila: ['י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל', 'לא', 'לב', 'יח', 'יט', 'כ'], taanit: ['י', 'יא', 'יב', 'יג', 'יד'] };
/* דף מוכן שעוד לא נפתח: הדף החדש רק בתצוגת ניהול (isAdminView), התלמידים רואים את הסריקה.
   **מ-8.99.832 הפתיחה היא רק המתג בניהול** (לשונית "דף" ← "פתיחת הדף לתלמידים", OpenIs ב-deck.js).
   אחיאסף: "ברגע שאני מחליט לפתוח אותו בניהול — זה אמור להיפתח", בלי שכבה נוספת בקוד. דף שכאן
   ונפתח במתג — התלמידים רואים את הדף החדש. (מגילה יא נפתחה במתג ב-18.12 והוצאה מכאן.) */
var TZ_HOLD = { megila: ['יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל', 'לא', 'לב', 'יח', 'יט', 'כ'], taanit: ['יב', 'יג', 'יד'] };
/* פיצ'רים בבדיקה (feat.js, 21.12): [מפתח, נוסח השם]. פיצ'ר חדש נכנס כאן ופתוח קודם רק לתלמיד
   הבדיקה ("המסך שלי כתלמיד"); הפתיחה לכולם - בניהול או במסך של תלמיד הבדיקה. השרת - featAll_. */
/* tm3dall ו-tm3dad פתוחים לכולם בקוד מ-29.12 (אחיאסף) - ירדו מהרשימה. */
var FEATS = [['tm3', 'featTm3'], ['cafls', 'featCafLs'], ['tm3smart', 'featTm3Smart']];
/* מצב הכרעה (hkr.js, 25.12): הערכים שנשמרים בלשונית "הכרעות" וב-hkr/points.json (נתונים, לא נוסח שעל המסך). */
var HKR_V = { done: 'הוכרע', open: 'פתוח', pt: 'נקודה פתוחה', soft: 'מקום שרוכך', lamdan: 'למדן', free: 'הערה על קטע' };
var TZ_SCAN_TAB = 'דף מטקסט';
/* גופני השוואה לגמרא בדף מטקסט (tools/tzura/render.py VARS) — `tzf=<שם>` בכתובת.
   **הסדר הוא הדירוג** — מהקרוב לוילנא ביותר (צורת האות ורוחבה מול הסריקה, 8.12). */
var TZ_FONTS = [['drugulin', 'Drugulin CLM'], ['frankclm', 'Frank Ruehl CLM'], ['frankb', 'Frank Ruhl Libre Bold'],
  ['keter', 'Keter YG'], ['frankm', 'Frank Ruhl Libre Medium'], ['noto', 'Noto Serif Hebrew'], ['david', 'David Libre']];
function tzKey_(mas, daf) { return mas + '|' + String(daf == null ? '' : daf).replace(/["'׳״\s]/g, ''); }
function TzListed(mas, daf) {
  return (TZ_AUTO[mas] || []).indexOf(tzKey_(mas, daf).split('|')[1]) >= 0;
}
/* מפה {מסכת|דף: 1} של הדפים שחזרו לסריקה, משורות הלשונית (מסכת · דף · סריקה) */
function TzScanFrom(rows) {
  var out = {};
  (rows || []).slice(1).forEach(function (r) { if (r && r[0] && String(r[2] || '').trim() === '1') out[tzKey_(r[0], r[1])] = 1; });
  return out;
}
function TzScanGet() {
  try { return JSON.parse(localStorage.getItem('df:tzScan') || '{}') || {}; } catch (e) { return {}; }
}
function TzHeld(mas, daf) {
  if ((TZ_HOLD[mas] || []).indexOf(tzKey_(mas, daf).split('|')[1]) < 0 || isAdminView() || asStuSees(mas, daf)) return false;
  /* נפתח במתג בניהול — לא מוחזק (8.99.832) */
  return !(typeof OpenIs === 'function' && (OpenIs(mas, daf) || OpenIs(mas, daf, 1)));
}
function TzOn(mas, daf) {
  if (TzHeld(mas, daf)) return false;
  var sc = TzScanGet();
  return TzListed(mas, daf) && !sc[tzKey_('*', '')] && !sc[tzKey_(mas, daf)];
}
function isAdminView() {
  if (asStuOn()) return false;
  try { return localStorage.getItem('df:admOk') === '1'; } catch (e) { return false; }
}
/* "המסך שלי כתלמיד" במכשיר ניהול רואה כל דף שהוכן (TZ_AUTO), גם לפני שנפתח לתלמידים
   (8.99.856, אחיאסף 21.12: "אצלי אין הגבלות ... כשאני אפתח את התלמידים זה ייפתח להם, אבל
   אצלי זה אמור להיות פתוח"). התלמידים - רק המתג בניהול, כמו קודם. */
function asStuSees(mas, daf) {
  if (!asStuOn()) return false;
  try { if (localStorage.getItem('df:admOk') !== '1') return false; } catch (e) { return false; }
  return TzListed(mas, daf);
}
/* פתוח למכשיר הזה: נפתח לתלמידים (OpenIs, deck.js), או דף מוכן אצל תלמיד הבדיקה. */
function OpenSee(mas, daf, am) {
  return (typeof OpenIs === 'function' && OpenIs(mas, daf, am)) || asStuSees(mas, daf);
}

/* ------------------------------------------------------------
   הכניסה העצמאית לדף האינטראקטיבי (`inter` → `join?ch=inter`).
   ------------------------------------------------------------
   ערוץ ציבורי נפרד מהישיבות: נרשם כ"אחר" (כמו `out=1`) ועמודת
   `ערוץ` מסמנת אותו. בלי הגרלות וכרטיסים, בלי שם וסמל של בני עקיבא,
   ולא נספר בסכומי הדף השבועי (partCalc_, recountLearn_, quizSum_).
   נשמר במכשיר (`df:chan`) — נדלק בכתובת עם `ch=inter`, ויורד רק
   בקישור של ישיבה במכשיר שעוד לא נרשם (ראו join.html). */
/* מבצע חנוכה — הגרלה כל ערב (8.99.673). אותם מועדים כמו HNK_DAYS_ בשרת:
   [נר, הדף שמציעים, סוף היום = מועד ההגרלה]. HNK_FROM–HNK_TO — מתי הבאנר בבית. */
var HNK_DAYS = [
  [2, 'ב', 1796576400000], [3, 'ג', 1796662800000], [4, 'ד', 1796749200000],
  [5, 'ה', 1796835600000], [6, 'ו', 1796922000000], [7, 'ז', 1796995800000],
  [8, 'ח', 1797138000000]   /* ראשון 13.12 07:00 בבוקר (8.99.791) */
];
var HNK_FROM = 1796482800000, HNK_TO = 1797220800000;   /* עד שני 14.12 06:00 */
function HnkOn() { var t = Date.now(); return t >= HNK_FROM && t < HNK_TO; }
/* חידון חנוכה והמשחק — סגורים עד א׳ כסלו תשפ״ח (1.12.2027). = HQ_SHUT_TO_ בשרת (8.99.795). */
var HQ_SHUT_TO = 1827612000000;
function HqShut() { return Date.now() < HQ_SHUT_TO; }
/* היום של עכשיו (אינדקס ב-HNK_DAYS), או -1 אחרי ההגרלה האחרונה. */
function HnkCur() {
  var t = Date.now();
  for (var i = 0; i < HNK_DAYS.length; i++) if (t < HNK_DAYS[i][2]) return i;
  return -1;
}
/* כמה נרות דולקים הלילה (משחק חנוכה, 8.99.704): מערב הנר הראשון (HNK_N1 — 4.12 16:30 שעון ישראל)
   נר נוסף בכל ערב באותה שעה, עד שמונה. מחוץ לחנוכה — שמונה, כמו קודם. */
var HNK_N1 = Date.UTC(2026, 11, 4, 14, 30);
function HnkNight() {
  var t = Date.now();
  if (t < HNK_N1 || t >= HNK_TO) return 8;
  return Math.min(8, Math.floor((t - HNK_N1) / 864e5) + 1);
}
var INTER_CH = 'אינטראקטיבי';
function InterOn() {
  if (/[?&]ch=inter(&|$)/.test(location.search)) return true;
  try { return localStorage.getItem('df:chan') === 'inter'; } catch (e) { return false; }
}
/* **הערוץ — גם ל-Service Worker**, שאינו רואה את localStorage. התראה
   שמגיעה למכשיר של הערוץ העצמאי מוצגת בלי סמל הישיבות (ראו push ב-sw.js).
   נשמר במטמון `df-chan` (ה-SW אינו מוחק אותו בעדכון גרסה); במכשיר של
   הישיבות הוא נמחק, וההתראה — כמו קודם. */
var CHAN_CACHE = 'df-chan', CHAN_KEY = '/__df-chan';
/* נקרא כאן, ושוב ב-join אחרי שהוכרע הערוץ (קישור של ישיבה מכבה אותו). */
var CHAN_P = null;
function ChanSync() {
  if (typeof caches === 'undefined' || typeof location === 'undefined') return;
  /* ההדגמה במקרן (prj.js) — לא נוגעים בערוץ של המכשיר האמיתי. */
  if (window.PrjOn) return;
  var on = InterOn();
  /* בתור — כתיבה ומחיקה שנקראו ברצף לא יתהפכו. */
  var go = function () {
    return on ? caches.open(CHAN_CACHE).then(function (c) { return c.put(CHAN_KEY, new Response('inter')); })
              : caches['delete'](CHAN_CACHE);
  };
  try {
    CHAN_P = (CHAN_P ? CHAN_P.then(go, go) : go())['catch'](function () {});
  } catch (e) {}
}
ChanSync();

/* ------------------------------------------------------------
   "ביטול" במקום חלון אישור (8.99.374).
   ------------------------------------------------------------
   אחיאסף: "אני לא אוהב את ההודעות הקופצות". אין confirm() באפליקציה.
   פעולה שביקשה אישור — הכפתור שנלחץ הופך ל"ביטול · 4" לארבע שניות,
   ואז היא מתבצעת. לחיצה על "ביטול" — שום דבר לא קרה. יציאה מהמסך
   (מעבר לאפליקציה אחרת, סגירה) בזמן הספירה — שום דבר לא קרה.
   כמה פעולות ממתינות יחד, כל אחת בכפתור שלה — המסך לא קופא.

   שימוש — בראש פונקציה שמופעלת מלחיצה:
       if (!SureLater(fn, this, arguments)) return;
   כשהזמן נגמר הפונקציה רצה שוב מההתחלה, ואז SureLater מחזיר true
   (התנאים שלפניו נבדקים שוב — המצב אולי השתנה בארבע השניות).
   ארגומנט רביעי — מה לעשות כשבוטל (למשל להחזיר בורר לריק); חמישי — ראו msg.
   באמצע זרימה (אחרי קריאה לשרת): SureThen(cb[, onCancel]).

   הכפתור — זה שנלחץ אחרון (לכידה במסמך). מסך שצויר מחדש בזמן
   הספירה — מחפשים כפתור עם אותו onclick/id ומסמנים אותו. לא נמצא,
   או שלא היה כפתור — פס קטן בתחתית המסך עם אותו "ביטול". */
var SURE = { el: null, at: 0, go: 0, L: [], ms: 4000 };
function sureLbl_(n) {
  var t = (typeof UI !== 'undefined' && UI.sureUndo) || '× {n}';
  return t.replace('{n}', n);
}
function sureSig_(el) {
  if (!el || !el.getAttribute) return '';
  if (el.id) return '#' + el.id;
  var o = el.getAttribute('onclick');
  return o ? el.tagName + '|' + o : '';
}
function sureFind_(sig) {
  if (!sig) return null;
  if (sig.charAt(0) === '#') return document.getElementById(sig.slice(1));
  var i = sig.indexOf('|'), tag = sig.slice(0, i), oc = sig.slice(i + 1);
  var L = document.getElementsByTagName(tag);
  for (var k = 0; k < L.length; k++) if (L[k].getAttribute('onclick') === oc) return L[k];
  return null;
}
function sureOn_(x, el) {
  x.el = el;
  x.act = actSig_(el);
  x.html = el.innerHTML;
  x.css = el.getAttribute('style');
  el.__sure = x;
  el.style.minWidth = el.offsetWidth ? el.offsetWidth + 'px' : '';
  el.style.background = '#fff';
  el.style.color = '#B42318';
  el.style.borderColor = '#B42318';
  el.style.boxShadow = 'inset 0 0 0 1.5px #B42318';
  el.textContent = sureLbl_(x.n);
}
function sureOff_(x) {
  var el = x.el;
  if (el) {
    el.__sure = null;
    if (el.isConnected !== false) {
      el.innerHTML = x.html;
      if (x.css === null) el.removeAttribute('style'); else el.setAttribute('style', x.css);
    }
  }
  x.el = null;
  if (x.bar && x.bar.parentNode) x.bar.parentNode.removeChild(x.bar);
  x.bar = null; x.barB = null;
}
function sureBar_(x) {
  if (x.bar || !document.body) return;
  var w = document.createElement('div');
  w.setAttribute('style', 'position:fixed;left:50%;transform:translateX(-50%);bottom:' +
    (84 + 56 * SURE.L.indexOf(x)) + 'px;z-index:2147483000;width:max-content;max-width:min(92vw,520px);box-sizing:border-box;' +
    'display:flex;align-items:center;gap:12px;padding:8px 8px 8px 8px;border-radius:16px;' +
    'background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.2);font:inherit');
  if (x.msg) {
    var m = document.createElement('div');
    m.setAttribute('style', 'flex:1;font-size:.86rem;line-height:1.45;color:#222;padding:0 6px;white-space:pre-line');
    m.textContent = x.msg;
    w.appendChild(m);
  }
  var b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('style', 'flex:none;padding:10px 20px;border-radius:999px;border:1.5px solid #B42318;' +
    'background:#fff;color:#B42318;font:inherit;font-weight:700');
  b.textContent = sureLbl_(x.n);
  w.appendChild(b);
  w.__sure = x;
  document.body.appendChild(w);
  x.bar = w; x.barB = b;
}
function sureTick_(x) {
  if (x.el && !document.documentElement.contains(x.el)) {
    var nw = sureFind_(x.sig);
    x.el.__sure = null; x.el = null;
    if (nw && !nw.__sure) sureOn_(x, nw);
  }
  if (!x.el) sureBar_(x);
  var t = sureLbl_(x.n);
  if (x.el) x.el.textContent = t;
  if (x.barB) x.barB.textContent = t;
}
function sureDrop_(x) {
  var i = SURE.L.indexOf(x);
  if (i >= 0) SURE.L.splice(i, 1);
  clearInterval(x.iv);
  sureOff_(x);
}
function sureCancel_(x) {
  sureDrop_(x);
  if (x.no) { try { x.no(); } catch (e) {} }
}
/* ------------------------------------------------------------
   הודעה בתוך המסך במקום alert() (8.99.377).
   ------------------------------------------------------------
   פס בתחתית שנעלם לבד (ארבע שניות, יותר להודעה ארוכה) או בלחיצה.
   לא עוצר דבר — הקוד שאחריו ממשיך מיד, כמו שהיה אחרי "אישור".
   SayMsgNext — להודעה שמיד אחריה רענון/מעבר עמוד: נשמרת בלשונית
   (sessionStorage) ומוצגת בעמוד הבא. */
var SAYMSG = null;
function SayMsg(t) {
  t = String(t == null ? '' : t);
  if (!t || typeof document === 'undefined') return;
  if (!document.body) {
    document.addEventListener('DOMContentLoaded', function () { SayMsg(t); });
    return;
  }
  if (SAYMSG) { clearTimeout(SAYMSG.t); if (SAYMSG.el.parentNode) SAYMSG.el.parentNode.removeChild(SAYMSG.el); }
  var el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.setAttribute('style', 'position:fixed;left:50%;transform:translateX(-50%);bottom:84px;' +
    'z-index:2147483001;width:max-content;max-width:min(92vw,520px);padding:12px 18px;' +
    'border-radius:14px;background:#1F2A44;color:#fff;font:inherit;font-size:.92rem;' +
    'line-height:1.5;white-space:pre-line;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer');
  el.textContent = t;
  var x = { el: el };
  var gone = function () {
    clearTimeout(x.t);
    if (el.parentNode) el.parentNode.removeChild(el);
    if (SAYMSG === x) SAYMSG = null;
  };
  el.onclick = gone;
  x.t = setTimeout(gone, Math.min(10000, Math.max(4000, t.length * 70)));
  SAYMSG = x;
  document.body.appendChild(el);
}
function SayMsgNext(t) {
  try { sessionStorage.setItem('df:sayMsg', String(t || '')); } catch (e) { SayMsg(t); }
}
(function () {
  var t = '';
  try { t = sessionStorage.getItem('df:sayMsg') || ''; sessionStorage.removeItem('df:sayMsg'); } catch (e) {}
  if (t) SayMsg(t);
})();

/* ------------------------------------------------------------
   WaGate (1.1.2027, אחיאסף): וואטסאפ שנפתח רק אחרי אימות בשרת — בלי החלון הריק.
   עד עכשיו הלחיצה פתחה חלון ריק (כדי שהדפדפן יתיר אותו) וחיכתה בו לשרת; באפליקציה
   המותקנת זה מסך about:blank. עכשיו האימות נעשה מראש כשהמסך נטען (put), והלחיצה
   פותחת את הקישור כמו כל קישור וואטסאפ רגיל (open). אין אימות טרי — האימות בלחיצה,
   והפתיחה מיד כשהוא חוזר, כל עוד הלחיצה עוד "חיה" בדפדפן (live). */
var WaGate = (function () {
  var C = {}, TTL = 180000;
  return {
    fresh: function (k, sig) { var c = C[k]; return !!c && c.sig === sig && Date.now() - c.t < TTL; },
    put: function (k, sig) { C[k] = { sig: sig, t: Date.now() }; },
    drop: function (k) { delete C[k]; },
    live: function (t0) {
      var u = typeof navigator !== 'undefined' && navigator.userActivation;
      return u ? !!u.isActive : Date.now() - t0 < 4500;
    },
    open: function (url) {
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };
})();

/* ------------------------------------------------------------
   וואטסאפ באנדרואיד (1.1.2027, אחיאסף): קישור wa.me / api.whatsapp.com נפתח לפעמים
   בתוך האפליקציה המותקנת כדף אינטרנט ("Share on WhatsApp" עם "Open app"), ובמיוחד
   כשיש וואטסאפ ביזנס. באנדרואיד כל קישור כזה — לחיצה או window.open — עובר
   ישירות לאפליקציה (intent עם scheme=whatsapp, שגם וואטסאפ וגם וואטסאפ ביזנס
   מקבלות; כששתיהן מותקנות אנדרואיד שואל באיזו). אין וואטסאפ בטלפון — הקישור הרגיל.
   במחשב ובאייפון — בלי שינוי. */
function WaIntent(url) {
  var m = /^https?:\/\/(?:www\.)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)(\/[^?#]*)?(\?[^#]*)?/i.exec(String(url || ''));
  if (!m) return '';
  var path = m[2] || '', qs = (m[3] || '').replace(/^\?/, ''), ph = '', tx = '', i, kv, v;
  if (m[1].toLowerCase() === 'wa.me') ph = path.replace(/[^0-9]/g, '');
  else if (!/^\/send\/?$/i.test(path) && path !== '' && path !== '/') return '';
  qs = qs ? qs.split('&') : [];
  for (i = 0; i < qs.length; i++) {
    kv = qs[i].split('=');
    try { v = decodeURIComponent((kv.slice(1).join('=') || '').replace(/\+/g, ' ')); } catch (e) { v = ''; }
    if (kv[0] === 'text') tx = v;
    else if (kv[0] === 'phone' && !ph) ph = v.replace(/[^0-9]/g, '');
  }
  var q = [];
  if (ph) q.push('phone=' + ph);
  if (tx) q.push('text=' + encodeURIComponent(tx));
  return 'intent://send/' + (q.length ? '?' + q.join('&') : '') +
    '#Intent;scheme=whatsapp;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
}
(function () {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !/Android/i.test(navigator.userAgent || '')) return;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target;
    while (a && a.nodeName !== 'A') a = a.parentNode;
    if (!a || !a.getAttribute) return;
    var it = WaIntent(a.getAttribute('href'));
    if (!it) return;
    e.preventDefault();
    window.location.href = it;
  }, true);
  var op = window.open;
  window.open = function (url) {
    var it = WaIntent(url);
    if (!it) return op.apply(window, arguments);
    window.location.href = it;
    return { closed: true, close: function () {}, location: {} };
  };
})();

/* cb רץ אחרי הספירה; onCancel — כשבוטל (לחיצה או יציאה מהמסך).
   msg — כשהפעולה לא באה מלחיצה (העלאה, אחרי קריאה לשרת): הפס בתחתית
   אומר מה עומד לקרות, אחרת "ביטול" לבדו אינו מובן. */
function SureThen(cb, onCancel, msg) {
  var el = SURE.el && Date.now() - SURE.at < 10000 &&
           document.documentElement.contains(SURE.el) ? SURE.el : null;
  if (el && el.__sure) el = null;
  var x = { n: Math.round(SURE.ms / 1000), cb: cb, no: onCancel, msg: msg || '', sig: sureSig_(el) };
  SURE.L.push(x);
  if (el) sureOn_(x, el); else sureBar_(x);
  SURE.el = null;
  x.iv = setInterval(function () {
    x.n--;
    if (x.n > 0) { sureTick_(x); return; }
    sureDrop_(x);
    x.cb();
  }, 1000);
  return x;
}
function SureLater(fn, self, args, onCancel, msg) {
  if (SURE.go) return true;
  var a = Array.prototype.slice.call(args || []);
  var x = SureThen(function () {
    SURE.go = 1; SURE.act = x.act || '';
    try { fn.apply(self, a); } finally { SURE.go = 0; SURE.act = ''; }
  }, onCancel, msg);
  return false;
}
/* ------------------------------------------------------------
   "✓" על כפתור שהפעולה שלו הצליחה (8.99.561) — רוחבי.
   ------------------------------------------------------------
   אחרי "ביטול · 4" הפעולה יוצאת לשרת. כשהשרת ענה "ok", הכפתור שנלחץ
   נשאר מסומן ✓ ולא לחיץ — גם כשהמסך צויר מחדש לפני שהרענון הביא את
   המצב החדש (עומס, תשובה ישנה). לפי onclick עם ארגומנטים בלבד (כפתור
   כללי כמו f() — לא), בלשונית הזו, לרבע שעה; אחר כך — מה שהשרת אומר.
   ActSig() — בתוך הפעולה, מיד בלחיצה; ActDone(sig) — כשהשרת אישר. */
var ACT_MS = 15 * 60 * 1000;
function actSig_(el) {
  var o = el && el.getAttribute ? el.getAttribute('onclick') : '';
  return o && /\([^)\s]/.test(o) ? el.tagName + '|' + o : '';
}
function actMap_() {
  var m = {};
  try { m = JSON.parse(sessionStorage.getItem('df:actDone') || '{}') || {}; } catch (e) {}
  var now = Date.now();
  for (var k in m) if (!(now - m[k] < ACT_MS)) delete m[k];
  return m;
}
function ActSig() { return SURE.go ? SURE.act || '' : ''; }
function ActDone(sig) {
  if (!sig) return;
  var m = actMap_();
  m[sig] = Date.now();
  try { sessionStorage.setItem('df:actDone', JSON.stringify(m)); } catch (e) {}
  actWatch_();
  ActSweep();
}
/* thenable שהשרת ענה עליו ok → ✓. מחזיר אותו בלי לשנות. */
function ActAfter(sig, p) {
  if (sig && p && p.then) p.then(function (r) { if (r && (r.status === 'ok' || r.status === 'success')) ActDone(sig); }, function () {});
  return p;
}
function ActSweep() {
  if (typeof document === 'undefined') return;
  var m = actMap_(), n = 0;
  for (var sig in m) {
    n++;
    var i = sig.indexOf('|'), oc = sig.slice(i + 1), L = document.getElementsByTagName(sig.slice(0, i));
    for (var k = 0; k < L.length; k++) {
      var el = L[k];
      if (el.__sure || el.__act || el.getAttribute('onclick') !== oc) continue;
      el.__act = 1;
      el.disabled = true;
      el.setAttribute('aria-disabled', 'true');
      el.style.opacity = '.6';
      el.style.pointerEvents = 'none';
      el.textContent = '✓ ' + el.textContent;
    }
  }
  return n;
}
var ACT_OB = null;
function actWatch_() {
  if (ACT_OB || typeof MutationObserver === 'undefined' || !document.body) return;
  var t = 0;
  ACT_OB = new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () { t = 0; if (!ActSweep() && ACT_OB) { ACT_OB.disconnect(); ACT_OB = null; } }, 0);
  });
  ACT_OB.observe(document.body, { childList: true, subtree: true });
}
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  var go = function () { if (ActSweep()) actWatch_(); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  document.addEventListener('click', function (e) {
    var t = e.target, b = t;
    while (b && b !== document && !b.__sure) b = b.parentNode;
    if (b && b.__sure) {
      e.preventDefault();
      e.stopImmediatePropagation();
      sureCancel_(b.__sure);
      return;
    }
    SURE.el = t && t.closest ? t.closest('button,a,[role="button"],input[type="button"],input[type="submit"],.btn') : null;
    SURE.at = Date.now();
  }, true);
  /* יוצאים מהמסך — שום דבר לא יוצא שלא ראו יוצא. */
  function away() {
    SURE.L.slice().forEach(sureCancel_);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') away();
  });
  window.addEventListener('pagehide', away);
})();

/* ------------------------------------------------------------
   גוגל־שיטס כמקור נתונים — בלי Apps Script.
   הגיליון צריך להיות משותף כ"כל מי שיש לו הקישור — מציג",
   והאפליקציה קוראת ממנו ישירות דרך נקודת ה-gviz.

   הגיליון הציבורי הזה לא מכיל טלפונים. לשונית "מוסדות",
   ובה ארבע עמודות בשורה הראשונה:

       code | name | last | joined
       avir | ישיבת אביר יעקב | TRUE | TRUE

   רשימת אנשי הקשר (עם טלפונים) היא גיליון נפרד, ומזהה שלו
   מוזן במסך הניהול ונשמר על המכשיר בלבד — כדי שלא יישב בקוד.
   ------------------------------------------------------------ */
/* הריפו הציבורי. הניהול שואל אותו אילו שקפים קיימים בתיקייה,
   ומקשר להעלאה. אין כאן סוד — הריפו פתוח ממילא. */
var REPO = 'ahiasaf/Hadaf-Hashvui';

var SHEET_ID  = '1OdC-qFaX3sK6nZMgmWWXb8LDUvQSir2ItZKt-f1yop0';
var SHEET_TAB = 'מוסדות';

/* גרסת תמונות המאגר, ונדבקת לכתובת של כל דף: `...-a.webp?v=7.12.0`.

   תמונות הדף נשמרות במכשיר לצמיתות, כדי שאפשר יהיה ללמוד בלי
   רשת. זה נכון כל עוד תמונה של דף אינה משתנה — והיא כן משתנה:
   בכל בנייה מחדש של המאגר. וזו לא החלפה תמימה, כי הסימונים
   נשמרים כשבר מרוחב התמונה: מכשיר שמחזיק תמונה ישנה מצייר את
   כל הסימונים במקום הלא נכון, ואינו מתלונן.

   ניקוי המטמון לבדו אינו מספיק. הוא מתרחש כשה-Service Worker
   החדש נכנס לתפקידו, וזה קורה מאוחר — הרכז שפתח את הסטודיו קיבל
   את הקוד החדש (הוא נטען מהרשת) ואת התמונה הישנה (היא מהמטמון),
   וראה דף אחד מעודכן ליד דף שלא. כתובת אחרת פשוט אינה נמצאת
   במטמון, ולכן היא נמשכת מהרשת מיד — גם תחת ה-Worker הישן.

   חייבת להיות זהה ל-APP_VERSION. `tools/preflight.py` בודק. */
var DAF_REV = '8.99.975';
/* חידון חנוכה — נקודות לשאלה (אחיאסף, 30.11). */
var HQ_PTS = 5;
/* חידון חנוכה — הספירה לאחור אחרי השליחה, בשניות. בבדיקת העומס: 100 שליחות באותה שנייה — האחרונה נקלטה תוך 20. */
var HQ_WAIT = 30;
/* ============================================================
   עדכון קריטי — רק הוא מודיע למשתמש.
   ============================================================
   כל גרסה אחרת נכנסת בשקט (כשהאפליקציה ברקע, או בפתיחה הבאה —
   ראו upLater ב-getapp.js). גרסה שהיא **תיקון קריטי**: כותבים כאן
   את מספרה (זהה ל-DAF_REV), ומי שהאפליקציה פתוחה אצלו יראה "יש
   עדכון חשוב — לחצו כאן". בגרסה הבאה — מרוקנים. */
var UPD_CRITICAL = '';

/* "הסוגיה היומית" — החוברת הדיגיטלית.

   האתר מציג את החוברות כספר מתהפך (Flipbook), ועד עכשיו הקישור
   הוביל לעמוד הראשון והתלמיד דפדף עשרות עמודים עד לדף שלו.
   עכשיו כל דף מקבל את העמוד שלו.

   `books` — קידומת הקישור לכל חוברת. **חוברת לכל כמה פרקים, ולכל
   אחת מזהה Flipbook משלה** (df_6714 אינו תקף לכולן), ולכן זו מפה
   ולא כתובת אחת.
   `pages` — לכל דף: באיזו חוברת הוא, ובאיזה עמוד הוא מתחיל.

   העמוד הוא זה של **ע"א**, כי יחידת הלימוד השבועית היא הדף כולו.
   הנתונים נבנים ב-tools/sugya-index.py, שקורא את החוברות עצמן.   */
var SUGYA = {
  taanit: {
    books: {
      a: 'https://www.sugiayomit.co.il/%d7%9e%d7%a1%d7%9b%d7%aa-%d7%aa%d7%a2%d7%a0%d7%99%d7%aa-%d7%a4%d7%a8%d7%a7-%d7%90-%d7%91/#flipbook-df_6714/',
      b: 'https://www.sugiayomit.co.il/%d7%9e%d7%a1%d7%9b%d7%aa-%d7%aa%d7%a2%d7%a0%d7%99%d7%aa-%d7%a4%d7%a8%d7%a7-%d7%92-%d7%93/#flipbook-df_6721/'
    },
    pages: {
      /* 'ב:' — עמוד ב של דף ב, שנלמד בשבוע משלו (ראו CAL_TAANIT). */
      'ב':['a',8], 'ב:':['a',10], 'ג':['a',16], 'ד':['a',24], 'ה':['a',34], 'ו':['a',43], 'ז':['a',53],
      'ח':['a',67], 'ט':['a',78], 'י':['a',88], 'יא':['a',99], 'יב':['a',108],
      'יג':['a',118], 'יד':['a',128], 'טו':['a',138], 'טז':['a',149], 'יז':['a',161],
      'יח':['a',172], 'יט':['b',9], 'כ':['b',21], 'כא':['b',33], 'כב':['b',47],
      'כג':['b',60], 'כד':['b',77], 'כה':['b',94], 'כו':['b',108], 'כז':['b',119],
      'כח':['b',129], 'כט':['b',139], 'ל':['b',151], 'לא':['b',161]
    }
  },
  megila: {
    books: {
      a: 'https://www.sugiayomit.co.il/%d7%9e%d7%a1%d7%9b%d7%aa-%d7%9e%d7%92%d7%99%d7%9c%d7%94-%d7%90-%d7%97%d7%9c%d7%a7-%d7%a8%d7%90%d7%a9%d7%95%d7%9f/#flipbook-df_6678/',
      b: 'https://www.sugiayomit.co.il/%d7%9e%d7%a1%d7%9b%d7%aa-%d7%9e%d7%92%d7%99%d7%9c%d7%94-%d7%90-%d7%97%d7%9c%d7%a7-%d7%a9%d7%a0%d7%99/#flipbook-df_6683/',
      c: 'https://www.sugiayomit.co.il/%d7%9e%d7%a1%d7%9b%d7%aa-%d7%9e%d7%92%d7%99%d7%9c%d7%94-%d7%91-%d7%93/#flipbook-df_6687/'
    },
    pages: {
      'ב':['a',6], 'ג':['a',19], 'ד':['a',29], 'ה':['a',37], 'ו':['a',48], 'ז':['a',62],
      'ח':['a',74], 'ט':['a',82], 'י':['b',7], 'יא':['b',15], 'יב':['b',20], 'יג':['b',35],
      'יד':['b',46], 'טו':['b',56], 'טז':['b',67], 'יז':['b',79], 'יח':['c',12],
      'יט':['c',25], 'כ':['c',34], 'כא':['c',42], 'כב':['c',51], 'כג':['c',60],
      'כד':['c',68], 'כה':['c',76], 'כו':['c',86], 'כז':['c',94], 'כח':['c',106],
      'כט':['c',117], 'ל':['c',128], 'לא':['c',137], 'לב':['c',144]
    }
  }
};

/* ------------------------------------------------------------
   שלבי השנה. הלוח לא מתחיל בבראשית אלא עכשיו — כדי שראש חטיבה
   שנכנס יראה איפה הוא עומד, ושההרשמה היא שלב בתוכנית ולא בקשה.
   ------------------------------------------------------------ */
var PHASES = [
  { t:'הרשמה והזמנת גמרות', sub:'אב - אלול',        from:'2026-06-01', to:'2026-09-13' },
  { t:'חלוקה והשקה בישיבות', sub:'תשרי',            from:'2026-09-14', to:'2026-10-03' },
  { t:'הדף השבועי',          sub:'31 שבועות · מבראשית', from:'2026-10-04', to:'2027-06-05' },
  { t:'חגיגת סיום המסכת',    sub:'בשבועות',         from:'2027-06-06', to:'2027-06-20' }
];

/* המועד האחרון להזמנת גמרות — ברירת המחדל. כ"ט אלול תשפ"ז,
   ערב ראש השנה. ניתן לשינוי בניהול ← הגדרות, ומה שנקבע שם
   מתפרסם לכל ראשי החטיבות. */
var ORDER_BY = '2026-09-17';
/* מתי נפתחת רשימת השמות בלוח. הוטמע מהניהול, 14.9.26. */
var ROSTER_DEF = 'now';

/* השכבות שהתוכנית מיועדת להן. אחרות יכולות להצטרף — הן נספרות
   בסך הלומדים ובאבות ובנים — אבל אינן מוצגות כשכבה בלוח, כי
   הפילוח לפי שכבה הוא של התוכנית ולא של כל מי שנכנס. */
var PROG_GRADES = ['ז׳', 'ח׳'];

var PROGRAM = {
  name:      'הדף השבועי של בני עקיבא',
  short:     'הדף השבועי',
  year:      'תשפ"ז',
  // שבוע 1 מתחיל ביום ראשון, כ"ג תשרי תשפ"ז = 4.10.2026.
  // כל שבוע מתחיל ביום ראשון, והפרשה היא של השבת שבסופו.
  startDate: '2026-10-04',
  // **פתיחה מוקדמת.** מהתאריך הזה ועד startDate התוכנית כבר פעילה,
  // ושבוע 1 (בראשית, דף ב) הוא השבוע הנוכחי — כדי שמי שרוצה
  // להקדים יוכל. כל מה שנשען על "השבוע" (סימון, לוח הצוות, פסי
  // ההתקדמות, העדכונים) פועל כבר מעכשיו. ריק = בלי פתיחה מוקדמת.
  earlyFrom: '2026-09-25',
  lastYear:  { students: 350, masechet: 'תענית' },
  contact:   { coord: 'אחיאסף פנש', head: 'הרב פלטי גרנות' }
};

/* הדף של ההדגמה — תמיד תענית ב. (ע״א), לכולם ובכל שבוע.
   עליו הוקלט התסריט (DEMO_DEF ב-learn.html) ועליו סודרה המצגת.
   כשההדגמה הלכה אחרי "הדף של השבוע", ביום ראשון 11.10 היא עברה
   לב: — עם מצגת וקטעים אחרים — והפסיקה להיראות כפי שתוכננה. */
var DEMO_UNIT = { mas: 'taanit', daf: 'ב', am: 1 };

/* ------------------------------------------------------------
   לוח השנה — מועתק מהסימניות המודפסות.
   [ תאריך עברי , פרשה , דף (null = שבוע חופשה) , עמוד ]

   האיבר הרביעי — 'א' או 'ב' — אומר שבשבוע הזה לומדים עמוד אחד
   בלבד. בלעדיו לומדים את הדף כולו. בתענית דף ב נלמד בשני
   שבועות (ב. ואז ב:), ודפים ג–כ"ד זזו בשבוע אחד קדימה — על
   חשבון חופשת פורים, ולכן מדף כ"ה והלאה הלוח לא זז והסיום נשאר
   ב-6.6.2027. ראו גם `LAm` ב-learned.js.
   ------------------------------------------------------------ */

/* שם השבוע בלי דף (8.99.680, הכותרת בבית) — לפי מה שכתוב בלוח בשורה שלו. הראשון שמתאים. */
var OFF_NAMES = [['חנוכה', 'חנוכה'], ['פסח', 'פסח'], ['שבת הגדול', 'פסח'], ['אחרי מות', 'פסח']];
function OffName(row) {
  var t = String((row && row[1]) || '');
  for (var i = 0; i < OFF_NAMES.length; i++) if (t.indexOf(OFF_NAMES[i][0]) >= 0) return OFF_NAMES[i][1];
  return '';
}
var CAL_TAANIT = [
  ['כ"ג-כ"ט תשרי',        'בראשית',              'ב', 'א'],
  ['א\'-ו\' חשוון',        'נח',                  'ב', 'ב'],
  ['ז\'-י"ג חשוון',        'לך לך',               'ג'],
  ['י"ד-כ\' חשוון',        'וירא',                'ד'],
  ['כ"א-כ"ז חשוון',        'חיי שרה',             'ה'],
  ['כ"ח חשוון-ד\' כסלו',   'תולדות',              'ו'],
  ['ה\'-י"א כסלו',         'ויצא',                'ז'],
  ['י"ב-י"ח כסלו',         'וישלח',               'ח'],
  ['י"ט-כ"ה כסלו',         'וישב',                'ט'],
  ['כ"ו כסלו-ב\' טבת',     'מקץ · חנוכה',         null],
  ['ג\'-ט\' טבת',          'ויגש',                'י'],
  ['י\'-ט"ז טבת',          'ויחי',                'י"א'],
  ['י"ז-כ"ג טבת',          'שמות',                'י"ב'],
  ['כ"ד טבת-א\' שבט',      'וארא',                'י"ג'],
  ['ב\'-ח\' שבט',          'בא',                  'י"ד'],
  ['ט\'-ט"ו שבט',          'בשלח',                'ט"ו'],
  ['ט"ז-כ"ב שבט',          'יתרו',                'ט"ז'],
  ['כ"ג-כ"ט שבט',          'משפטים',              'י"ז'],
  ['ל\' שבט-ו\' אדר א\'',  'תרומה',               'י"ח'],
  ['ז\'-י"ג אדר א\'',      'תצוה',                'י"ט'],
  ['י"ד-כ\' אדר א\'',      'כי תשא',              'כ\''],
  ['כ"א-כ"ז אדר א\'',      'ויקהל',               'כ"א'],
  ['כ"ח אדר א\'-ד\' אדר ב\'','פקודי',             'כ"ב'],
  ['ה\'-י"א אדר ב\'',      'ויקרא',               'כ"ג'],
  ['י"ב-י"ח אדר ב\'',      'צו · פורים',          'כ"ד'],
  ['י"ט-כ"ה אדר ב\'',      'שמיני',               'כ"ה'],
  ['כ"ו אדר ב\'-ג\' ניסן', 'תזריע',               'כ"ו'],
  ['ד\'-י\' ניסן',         'מצורע · שבת הגדול',   null],
  ['י"א-י"ז ניסן',         'שבת חוה"מ פסח',       null],
  ['י"ח-כ"ד ניסן',         'אחרי מות',            null],
  ['כ"ה ניסן-א\' אייר',    'קדושים',              'כ"ז'],
  ['ב\'-ח\' אייר',         'אמור',                'כ"ח'],
  ['ט\'-ט"ו אייר',         'בהר',                 'כ"ט'],
  ['ט"ז-כ"ב אייר',         'בחוקותי',             'ל\''],
  ['כ"ג-כ"ט אייר',         'במדבר',               'ל"א'],
  ['א\' סיוון',            'חגיגת סיום המסכת',    'סיום']
];

var CAL_MEGILA = [
  ['כ"ג-כ"ט תשרי',        'בראשית',             'ב', 'א'],
  ['א\'-ו\' חשוון',        'נח',                'ב', 'ב'],
  ['ז\'-י"ג חשוון',        'לך לך',             'ג'],
  ['י"ד-כ\' חשוון',        'וירא',              'ד'],
  ['כ"א-כ"ז חשוון',        'חיי שרה',           'ה'],
  ['כ"ח חשוון-ד\' כסלו',   'תולדות',            'ו'],
  ['ה\'-י"א כסלו',         'ויצא',              'ז'],
  ['י"ב-י"ח כסלו',         'וישלח',             'ח'],
  ['י"ט-כ"ה כסלו',         'וישב',              'ט'],
  ['כ"ו כסלו-ב\' טבת',     'מקץ · חנוכה',       null],
  ['ג\'-ט\' טבת',          'ויגש',              'י'],
  ['י\'-ט"ז טבת',          'ויחי',              'י"א'],
  ['י"ז-כ"ג טבת',          'שמות',              'י"ב'],
  ['כ"ד טבת-א\' שבט',      'וארא',              'י"ג'],
  ['ב\'-ח\' שבט',          'בא',                'י"ד'],
  ['ט\'-ט"ו שבט',          'בשלח',              'ט"ו'],
  ['ט"ז-כ"ב שבט',          'יתרו',              'ט"ז'],
  ['כ"ג-כ"ט שבט',          'משפטים',            'י"ז'],
  ['ל\' שבט-ו\' אדר א\'',  'תרומה',             'י"ח'],
  ['ז\'-י"ג אדר א\'',      'תצוה',              'י"ט'],
  ['י"ד-כ\' אדר א\'',      'כי תשא',            'כ\''],
  ['כ"א-כ"ז אדר א\'',      'ויקהל',             'כ"א'],
  ['כ"ח אדר א\'-ד\' אדר ב\'','פקודי',           'כ"ב'],
  ['ה\'-י"א אדר ב\'',      'ויקרא',             'כ"ג'],
  // פורים — מגילה לא עוצרת, ולומדים כ"ד (כמו בתענית, מאז שדף ב
  // התחלק לשני שבועות).
  ['י"ב-י"ח אדר ב\'',      'צו · פורים',        'כ"ד'],
  ['י"ט-כ"ה אדר ב\'',      'שמיני',             'כ"ה'],
  ['כ"ו אדר ב\'-ג\' ניסן', 'תזריע',             'כ"ו'],
  ['ד\'-י\' ניסן',         'מצורע · שבת הגדול', null],
  ['י"א-י"ז ניסן',         'שבת חוה"מ פסח',     null],
  ['י"ח-כ"ד ניסן',         'אחרי מות',          null],
  ['כ"ה ניסן-א\' אייר',    'קדושים',            'כ"ז'],
  ['ב\'-ח\' אייר',         'אמור',              'כ"ח'],
  ['ט\'-ט"ו אייר',         'בהר',               'כ"ט'],
  ['ט"ז-כ"ב אייר',         'בחוקותי',           'ל\''],
  ['כ"ג-כ"ט אייר',         'במדבר',             'ל"א'],
  // **הסיום הוא גם שבוע של דף.** דף ב התחלק לשני שבועות ואין במגילה
  // חופשה לספוג את ההזזה, ולכן ל"ב — הדף האחרון — נלמד בעיגול הסיום.
  // ל"ב הוא עמוד אחד (המסכת נגמרת בע"א). האיבר החמישי 'סיום' הוא מה
  // שמצייר אותו כעיגול הסיום (TrailWeeks, RailHtml).
  ['א\' סיוון',            'חגיגת סיום המסכת',  'ל"ב', 'א', 'סיום']
];

/* גבולות הפרקים — לאימות מול הסימנייה המודפסת לפני פרסום */
var CHAPTERS = {
  taanit: [ {n:'פרק ראשון', from:2, to:15}, {n:'פרק שני', from:15, to:18},
            {n:'פרק שלישי', from:18, to:26}, {n:'פרק רביעי', from:26, to:31} ],
  megila: [ {n:'פרק ראשון', from:2, to:17}, {n:'פרק שני', from:17, to:21},
            {n:'פרק שלישי', from:21, to:26}, {n:'פרק רביעי', from:26, to:32} ]
};

var TRACKS = [
  /* אין שיוך לכיתות: כל ישיבה בוחרת מסכת אחת או את שתיהן. */
  { id:'taanit', masechet:'תענית',
    sefaria:'Taanit', cal:CAL_TAANIT, dapim:30 },
  { id:'megila', masechet:'מגילה',
    sefaria:'Megillah', cal:CAL_MEGILA, dapim:31 }
];

/* ------------------------------------------------------------
   מסלול ההשלמה — לנרשמים חדשים מישיבת ראשון לציון וישיבת גבעת
   שמואל, שהצטרפו כשהמסלול הרגיל כבר בדף ד׳ (25.10.2026).
   ------------------------------------------------------------
   נפתח בדף ב׳ שלם בשבוע 4 (וירא), לומד גם בשבוע חנוכה (10) ובשבוע
   שבת הגדול (28) — לימוד ביתי דרך האפליקציה — ונח בפסח (29–30)
   כמו כולם. משבוע 31 (קדושים) זהה לרגיל דף-לדף עד הסיום.
   שבועות 1–3 ריקים: המסלול עוד לא היה קיים.

   **המסכת אינה משתנה** — `baseTrack` הוא המסכת, וכל מה שנשמר לפי
   מסכת+דף (התוכן, החידון, המצגת, פתיחת הדפים, הנקודות) הוא של
   המסכת. מה ששונה הוא הלוח בלבד: איזה דף בכל שבוע, ולכן הסימון
   נשמר כ-'taanit-hashlama|שבוע' ונשלח כך ל"לימוד".

   **לא בתוך TRACKS.** עשרות מקומות עוברים על TRACKS כעל רשימת
   המסכתות (הזמנת גמרות, פתיחת דפים, מצגות, מאגר שאלות, בורר
   המסכת). מסלול נוסף שם היה מכפיל את כולם. מי שמחפש מסלול לפי
   מזהה — `TrackById` (למטה), שמכיר את שתי הרשימות.

   `forInsts` — הישיבות שנרשם חדש דרך הקישור שלהן משויך אוטומטית,
   רק אחרי שהבעלים אישר בניהול ← עוד ← "מסלול השלמה" (`hashOn`).
   ------------------------------------------------------------ */
var CAL_TAANIT_HASHLAMA = [
  ['כ"ג-כ"ט תשרי',        'בראשית',              null],
  ['א\'-ו\' חשוון',        'נח',                  null],
  ['ז\'-י"ג חשוון',        'לך לך',               null],
  ['י"ד-כ\' חשוון',        'וירא',                'ב'],
  ['כ"א-כ"ז חשוון',        'חיי שרה',             'ג'],
  ['כ"ח חשוון-ד\' כסלו',   'תולדות',              'ד'],
  ['ה\'-י"א כסלו',         'ויצא',                'ה'],
  ['י"ב-י"ח כסלו',         'וישלח',               'ו'],
  ['י"ט-כ"ה כסלו',         'וישב',                'ז'],
  ['כ"ו כסלו-ב\' טבת',     'מקץ · חנוכה',         'ח'],
  ['ג\'-ט\' טבת',          'ויגש',                'ט'],
  ['י\'-ט"ז טבת',          'ויחי',                'י'],
  ['י"ז-כ"ג טבת',          'שמות',                'י"א'],
  ['כ"ד טבת-א\' שבט',      'וארא',                'י"ב'],
  ['ב\'-ח\' שבט',          'בא',                  'י"ג'],
  ['ט\'-ט"ו שבט',          'בשלח',                'י"ד'],
  ['ט"ז-כ"ב שבט',          'יתרו',                'ט"ו'],
  ['כ"ג-כ"ט שבט',          'משפטים',              'ט"ז'],
  ['ל\' שבט-ו\' אדר א\'',  'תרומה',               'י"ז'],
  ['ז\'-י"ג אדר א\'',      'תצוה',                'י"ח'],
  ['י"ד-כ\' אדר א\'',      'כי תשא',              'י"ט'],
  ['כ"א-כ"ז אדר א\'',      'ויקהל',               'כ\''],
  ['כ"ח אדר א\'-ד\' אדר ב\'','פקודי',             'כ"א'],
  ['ה\'-י"א אדר ב\'',      'ויקרא',               'כ"ב'],
  ['י"ב-י"ח אדר ב\'',      'צו · פורים',          'כ"ג'],
  ['י"ט-כ"ה אדר ב\'',      'שמיני',               'כ"ד'],
  ['כ"ו אדר ב\'-ג\' ניסן', 'תזריע',               'כ"ה'],
  ['ד\'-י\' ניסן',         'מצורע · שבת הגדול',   'כ"ו'],
  ['י"א-י"ז ניסן',         'שבת חוה"מ פסח',       null],
  ['י"ח-כ"ד ניסן',         'אחרי מות',            null],
  ['כ"ה ניסן-א\' אייר',    'קדושים',              'כ"ז'],
  ['ב\'-ח\' אייר',         'אמור',                'כ"ח'],
  ['ט\'-ט"ו אייר',         'בהר',                 'כ"ט'],
  ['ט"ז-כ"ב אייר',         'בחוקותי',             'ל\''],
  ['כ"ג-כ"ט אייר',         'במדבר',               'ל"א'],
  ['א\' סיוון',            'חגיגת סיום המסכת',    'סיום']
];
/* זהה לתענית, והסיום — כמו במגילה הרגילה: ל"ב (עמוד אחד) בשבוע הסיום. */
var CAL_MEGILA_HASHLAMA = CAL_TAANIT_HASHLAMA.slice(0, 35).concat([
  ['א\' סיוון',            'חגיגת סיום המסכת',    'ל"ב', 'א', 'סיום']
]);
/* ------------------------------------------------------------
   מסלול נר תמיד (8.99.408) — כל תלמיד של ישיבת נר תמיד בשכבה ט׳
   ומעלה (TrackNtOk), גם מי שכבר רשום. החלטת אחיאסף, 1.11.2026.
   ------------------------------------------------------------
   נפתח בדף ב׳ שלם בשבוע 5 (חיי שרה), ונח **בכל** החופשות — חנוכה (10),
   שבת הגדול ופסח (28–30). שבוע שבועות (36) — לומדים. ולכן הוא נמשך
   אחרי א׳ סיוון: תענית מסתיימת בל״א בשבוע 38, מגילה בל״ב בשבוע 39.
   **אין מתג ואין קישור:** השיוך לפי הישיבה והשכבה, במכשיר (LHashFam)
   ובשרת (rafPpl_), באותו כלל. הורה — לפי הבן (השרת מחזיר `hs` = 2).
   ------------------------------------------------------------ */
var CAL_TAANIT_NT = CAL_TAANIT_HASHLAMA.slice(0, 3).concat([
  ['י"ד-כ\' חשוון',        'וירא',                null],
  ['כ"א-כ"ז חשוון',        'חיי שרה',             'ב'],
  ['כ"ח חשוון-ד\' כסלו',   'תולדות',              'ג'],
  ['ה\'-י"א כסלו',         'ויצא',                'ד'],
  ['י"ב-י"ח כסלו',         'וישלח',               'ה'],
  ['י"ט-כ"ה כסלו',         'וישב',                'ו'],
  ['כ"ו כסלו-ב\' טבת',     'מקץ · חנוכה',         null],
  ['ג\'-ט\' טבת',          'ויגש',                'ז'],
  ['י\'-ט"ז טבת',          'ויחי',                'ח'],
  ['י"ז-כ"ג טבת',          'שמות',                'ט'],
  ['כ"ד טבת-א\' שבט',      'וארא',                'י'],
  ['ב\'-ח\' שבט',          'בא',                  'י"א'],
  ['ט\'-ט"ו שבט',          'בשלח',                'י"ב'],
  ['ט"ז-כ"ב שבט',          'יתרו',                'י"ג'],
  ['כ"ג-כ"ט שבט',          'משפטים',              'י"ד'],
  ['ל\' שבט-ו\' אדר א\'',  'תרומה',               'ט"ו'],
  ['ז\'-י"ג אדר א\'',      'תצוה',                'ט"ז'],
  ['י"ד-כ\' אדר א\'',      'כי תשא',              'י"ז'],
  ['כ"א-כ"ז אדר א\'',      'ויקהל',               'י"ח'],
  ['כ"ח אדר א\'-ד\' אדר ב\'','פקודי',             'י"ט'],
  ['ה\'-י"א אדר ב\'',      'ויקרא',               'כ\''],
  ['י"ב-י"ח אדר ב\'',      'צו · פורים',          'כ"א'],
  ['י"ט-כ"ה אדר ב\'',      'שמיני',               'כ"ב'],
  ['כ"ו אדר ב\'-ג\' ניסן', 'תזריע',               'כ"ג'],
  ['ד\'-י\' ניסן',         'מצורע · שבת הגדול',   null],
  ['י"א-י"ז ניסן',         'שבת חוה"מ פסח',       null],
  ['י"ח-כ"ד ניסן',         'אחרי מות',            null],
  ['כ"ה ניסן-א\' אייר',    'קדושים',              'כ"ד'],
  ['ב\'-ח\' אייר',         'אמור',                'כ"ה'],
  ['ט\'-ט"ו אייר',         'בהר',                 'כ"ו'],
  ['ט"ז-כ"ב אייר',         'בחוקותי',             'כ"ז'],
  ['כ"ג-כ"ט אייר',         'במדבר',               'כ"ח'],
  ['א\'-ז\' סיוון',         'נשא · שבועות',        'כ"ט'],
  ['ח\'-י"ד סיוון',        'בהעלותך',             'ל\'']
]);
/* תענית — ל"א בשבוע 38 הוא גם הסיום (האיבר החמישי, כמו במגילה הרגילה).
   מגילה — ל"א בשבוע 38, ול"ב (עמוד אחד) בשבוע 39 עם הסיום. */
var CAL_MEGILA_NT = CAL_TAANIT_NT.concat([
  ['ט"ו-כ"א סיוון',        'שלח',                 'ל"א'],
  ['כ"ב-כ"ח סיוון',        'קרח · סיום המסכת',    'ל"ב', 'א', 'סיום']
]);
CAL_TAANIT_NT = CAL_TAANIT_NT.concat([
  ['ט"ו-כ"א סיוון',        'שלח · סיום המסכת',    'ל"א', null, 'סיום']
]);
var NT_INST = 'nertamid';
/* שכבה ט׳ ומעלה — בכל כתיב ("ט׳", "י״א", "יא"). */
function TrackNtGrade(g) {
  return ['ט', 'י', 'יא', 'יב'].indexOf(String(g || '').replace(/["'׳״\s]/g, '')) >= 0;
}
/* תלמיד (לא הורה) של נר תמיד בשכבה ט׳ ומעלה. */
function TrackNtOk(code, grade, role) {
  return code === NT_INST && role !== 'dad' && TrackNtGrade(grade);
}

/* `fam` — משפחת המסלולים: 'hashlama' (קישור הישיבה + hashOn) או 'nertamid'
   (לפי הישיבה והשכבה). TrackHash / TrackHashInst — לפי המשפחה. */
var TRACKS_HASHLAMA = [
  { id:'taanit-hashlama', masechet:'תענית', sefaria:'Taanit', fam:'hashlama',
    cal:CAL_TAANIT_HASHLAMA, dapim:30, forInsts:['givat', 'rishon'], baseTrack:'taanit' },
  { id:'megila-hashlama', masechet:'מגילה', sefaria:'Megillah', fam:'hashlama',
    cal:CAL_MEGILA_HASHLAMA, dapim:31, forInsts:['givat', 'rishon'], baseTrack:'megila' },
  { id:'taanit-nertamid', masechet:'תענית', sefaria:'Taanit', fam:'nertamid',
    cal:CAL_TAANIT_NT, dapim:30, forInsts:[], baseTrack:'taanit' },
  { id:'megila-nertamid', masechet:'מגילה', sefaria:'Megillah', fam:'nertamid',
    cal:CAL_MEGILA_NT, dapim:31, forInsts:[], baseTrack:'megila' }
];
/* הלוח הארוך ביותר — השבוע של המכשיר אינו נעצר בא׳ סיוון כשהוא במסלול
   שממשיך אחריו (LWeek ב-learned.js). */
function TrackMaxWk(fam) {
  var n = CAL_TAANIT.length;
  for (var i = 0; i < TRACKS_HASHLAMA.length; i++)
    if (TRACKS_HASHLAMA[i].fam === fam) n = Math.max(n, TRACKS_HASHLAMA[i].cal.length);
  return n - 1;
}
/* מסלול לפי מזהה — גם מסלול השלמה. null = אין כזה. */
function TrackById(id) {
  var all = TRACKS.concat(TRACKS_HASHLAMA);
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
/* המסכת של מסלול: 'taanit-hashlama' → 'taanit'; מסלול רגיל — הוא עצמו. */
function TrackBase(id) {
  var t = TrackById(id);
  return t ? (t.baseTrack || t.id) : id;
}
/* המסלול החלופי של מסכת במשפחה `fam` (ברירת מחדל — השלמה), או ''. */
function TrackHash(base, fam) {
  fam = fam || 'hashlama';
  for (var i = 0; i < TRACKS_HASHLAMA.length; i++)
    if (TRACKS_HASHLAMA[i].fam === fam && TRACKS_HASHLAMA[i].baseTrack === TrackBase(base)) return TRACKS_HASHLAMA[i].id;
  return '';
}
/* האם נרשם חדש מהישיבה הזו משויך למסלול השלמה (דרך הקישור). */
function TrackHashInst(code) {
  for (var i = 0; i < TRACKS_HASHLAMA.length; i++)
    if (TRACKS_HASHLAMA[i].fam === 'hashlama' && TRACKS_HASHLAMA[i].forInsts.indexOf(code) >= 0) return true;
  return false;
}

/* ------------------------------------------------------------
   המוסדות. joined=true ⇐ אישרו השתתפות בתשפ"ז.
   last=true ⇐ היו בתוכנית בתשפ"ו.

   `head` — שם ראש החטיבה, לפנייה אישית אליו. **אין בו סוד**:
   שם המוסד ושם ראש החטיבה אינם מידע מוגן, ואחיאסף אישר
   במפורש להטמיע אותם. **טלפונים לא נכנסים לכאן לעולם** — הם
   חיים בגיליון הפרטי בלבד, והרשימה הזו גלויה לכל מי שנכנס.

   אפשר גם למלא אותו בגיליון המוסדות, עמודה F, ואז הוא גובר
   על מה שכאן — ראו `instFromRows()`.
   ------------------------------------------------------------ */
var INSTITUTIONS = [
  { code:'avir',    name:'ישיבת אביר יעקב',            last:true,  joined:false  },
  { code:'ohel',    name:'ישיבת אהל שלמה',             last:false, joined:false,
    head:'הרב יגאל בוטוש' },
  { code:'oretzion',name:'ישיבת אור עציון',            last:false, joined:false,
    head:'הרב נחמיה ארנטל' },
  { code:'baryohai',name:'ישיבת בר יוחאי',             last:false, joined:true },
  { code:'givat',   name:'ישיבת גבעת שמואל',           last:true,  joined:true,
    head:'הרב אלעזר אוליאל' },
  { code:'hadarom', name:'ישיבת הדרום',                last:true,  joined:true,
    head:'הרב אלעד לסרי' },
  { code:'halihot', name:'ישיבת השומרון', last:false, joined:false,
    head:'הרב מנור עמרמי' },
  { code:'harel',   name:'ישיבת הראל חולון',           last:true,  joined:true,
    head:'הרב חיים גורן' },
  { code:'hadera',  name:'ישיבת חדרה',                 last:true,  joined:true,
    head:'הרב שלמה זוננשטיין' },
  { code:'harish',  name:'ישיבת חריש',                 last:false, joined:false,
    head:'הרב רז לגזיאל' },
  { code:'yavne',   name:'ישיבת יבנה',                 last:true,  joined:true,
    head:'הרב אלחנן אפטרבוט' },
  { code:'lapid',   name:'ישיבת לפיד תורת נחום',       last:false, joined:true,
    head:'הרב שלום צבי קרל' },
  { code:'binyamin',name:'ישיבת מטה בנימין',           last:false, joined:false,
    head:'הרב יונתן מרמור' },
  { code:'neve',    name:'ישיבת נווה הרצוג',           last:true,  joined:true,
    head:'הרב מני כהן' },
  { code:'nahal',   name:'ישיבת נחל יצחק — נחלים',     last:false, joined:false,
    head:'הרב ברגר אסף' },
  { code:'nertamid',name:'ישיבת נר תמיד',              last:false, joined:true,
    head:'רויטל פישר', fem:true },
  { code:'netivmeir',name:'ישיבת נתיב מאיר',           last:false, joined:false,
    head:'הרב נועם ברנדל' },
  { code:'netivot', name:'ישיבת נתיבות חיים',          last:false, joined:false,
    head:'הרב אליאור אוחנה' },
  { code:'eli',     name:'ישיבת עלי',                  last:false, joined:false,
    head:'הרב נריה מימון' },
  { code:'kiryat',  name:'ישיבת קרית הרצוג',           last:false, joined:true,
    head:'הרב יואב קרוטהמר' },
  { code:'rishon',  name:'ישיבת ראשל"צ',               last:false, joined:true,
    head:'ליטל צימניס', fem:true },
  { code:'raanana', name:'ישיבת רעננה',                last:true,  joined:true,
    head:'הרב אהרן ישורון' },
  { code:'tapuah',  name:'ישיבת תפוח / מערב השומרון',  last:false, joined:true },
  { code:'tikvot',  name:'ישיבת תקוות יעקב',           last:false, joined:false,
    head:'הרב בועז מנצורה' }
];

/* ------------------------------------------------------------
   מי יכול להינות מהתוכנית.
   רצועה בראש מסך ההרשמה. תפקידה אינו להסביר אלא להרחיב אופק:
   שראש החטיבה יבין, שנייה לפני שהוא מקליד מספר, שיש כאן מערכת
   שיכולה לרוץ בכל הישיבה ולא רק בשיעור אחד.

   `sub` היא הלב, ולכן היא מופיעה אחרי שלוש הדרכים ולא לפניהן —
   קודם רואים את ההיקף, ואז מקבלים את המשמעות שלו.
   `icon` בוחר את הסמל שמצויר ב-FIT_ICONS שב-index.html.
   ------------------------------------------------------------ */
var FIT = {
  title: 'התוכנית עבור',
  sub:   'הישיבה כולה מסיימת מסכת!',
  items: [
    { t:'איש צוות שמוביל קבוצה', icon:'group' },
    { t:'אב ובנו שלומדים בבית', icon:'pair'  },
    { t:'תלמיד שלומד בכוחות עצמו', icon:'solo' }
  ]
};

/* ------------------------------------------------------------
   שאר המלל של מסך ההרשמה.
   הכול כאן ולא בתוך הקוד, כדי שיהיה ניתן לעריכה ממסך הניהול.
   ------------------------------------------------------------ */
/* תמונת ההנצחה (data URL, JPEG 264×320 — מסגרת 132×160). אושרה לפרסום
   על ידי אחיאסף (6.11.2026). ריקה — ההנצחה מוצגת בלי תמונה. */
var MEM_IMG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCAFAAQgDASIAAhEBAxEB/8QAHAAAAQQDAQAAAAAAAAAAAAAAAAMEBQYBAgcI/8QAQhAAAgEDAwIDBgQEBQEGBwAAAQIDAAQRBRIhBjETQVEHImFxgZEUMqGxQlLB0RUjYuHwQxckJVNy8SYzY4KSstL/xAAZAQADAQEBAAAAAAAAAAAAAAAAAQIDBAX/xAAmEQEBAAICAgICAgMBAQAAAAAAAQIRAyESMQRBIlETYRQyM3GR/9oADAMBAAIRAxEAPwD1RRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRmgCioXWes+ntABOpaxZWxHBVpAW+w5qtT+2fQiD/AIZp+tarj+K1smKn6mlbINVf6KoX/aH1FI8Zg6B1MxOM7pLqJGwfUZ4+tA9qN5A7Le9E9RQbTgtHEJV+hU8j5UpnKdxsX2iqbY+1npa7mW3nu5tPuDx4V7C0TZ+tW22ure8hWa2mjmibkOjAg/WqIrRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBRRRQBmitFbitwc0tnYKKKKZCiiigCiiigCiiigCiim2pajbaVYzXt3II4IVLMx/53oBPV9ZsNCsJb/UbmO3t4xku57n0HqfhXAesPbHqPVtxLZabNNpWiKxWS4jGZJB6E+p9AfmarntF611H2iatcNDI0ekWJwcH3Ix8P5mPmftVFvr92s03SolkjlI4lJyxHmQOw+NZ2XL/AMFzmM/tf9H6y6c0O/lFvo1rM8a7lutRJnlkbzx/CPkB9amJfbLql0Ua1uIoIf4Yo1A/SvP8t7iYsrEg54zT/StRiiu0a4Jyo7jBxWuExnVjnzyyve3bNZ9uWqadZeOwiUZC4jQbiT8/kftUnoHtxm1ayE8cUDMjbZVdMMPt6+tcO1yMamsAEjrHlnDbePT9B+9ROhapJ09qymQk28n+XMPVT5/TvV2YeWtdJ8s9b329g6f1P0z1rbCzv4rdpHGDb3ahgT/pY/7GmF101rPQkjap0dLNPaA7ptJlYuCvmYyf2P0NcXtLhlYbH3KeVbtketdR6F66mslSyv3aa17Lzkx/EH0+FPPg8ZvGnx/I3dZuo9H9YWHWOlre2bgOOJYj+aNvMH61PVyXXrS56T6mt+renIzcW93tOp2EIyZkJA8ZAP4hnn1HPka6yjblBwRn1rGXbpZooopgUUUUAUUUUAUUUUAUUUUAUUUUAgrVuG+NNw+POjxPjULOwcis03jkpcU5SsZoooqkiiiigCiiigCub+1fX9OuLC80G5DtDFALu8ZG2lUDKFQEebEgV0S4mW3gkmf8salj8gM15k6z1q41bQ7t4MPd9QXckufJLWDIBz5ZcnHyrLPLVkVJ1agijdRdLlNMtIbG1ku2Mu3JWOONBtIHc5wBVB6la2s3jsraQyCKMNKVP/UKjzHkP71O2TXraJHprXbRWwVpmSMkM4J7E9yPdPHA7etVu802Ozcs5O3bkZ8/hV3lxvTCcOXuoZLeSXjt8/KpnT44bPcCy+5wzsOM/AUxTMe2VxtUnKqe5pNpXYCMjK8t9aNjxWZb21kBbxpCCOQcYP0/tUPqNhbufEQsIn90HGQPhSS72QKXcEeXlilBaXJj3ROSp7jNHlD8aldJ1DVdORbVCtym3MRdfEI/0ggj7eVWDSestSilC/hbGWQDIT34mPw7nmqppdrfPMgj8UPnjHH1q1TaG9zarHdQ7JAQFnXgqOc/WqvNZ1KMfjeXenUegvaMdVv9Mg/CzwD8R+GmaY5EII42sO2W9QK79C2+NW+FeRej76TRdZi/zVd5QkRdx+bn+IeYIyDXq/Q/D/wm2MUhkjZAVJbOB6Z88dufSssOS5ZXba8Uwk0fUUUVqkUUUUAUUUUAUUUUAUUUUAUUUUBGF6xvpMtWynkVCtnMTU6VsimacClQ+BSijrNFIJISaXq5UWCiiimQooooCF6zklj6V1Vof/mfhn2/btXmLrEnR9OttNhkLTxW6W7sDwiglmA+bFjXprradbfpq8dl3DaB8uRg/fFeUOsbh7+5kJCja2GxyWPpn1AA+9cvJ/u2wn4bR+gafPqd4RE295FHD8AIBgD64qWvelr2K3eSeCMtISApOdgz+pNKez2FpNWw4G4nJzyKuPUE6x3AXA4GCf6UWfbXim+nHL/R57e72tbPsQ9wO4+VbN07dXKiS3iYZOBng1dLqUSyFwQz9+3albTcTlSF88+lZXkrsx+JhZ2rNr0VeyRZcxlv9WRj5VaIeh4re1jjV1LgAbiw5PrU3Z+K0XuBTkcnJBp9FI6wY28g4/MOKe7ReHHG9Iay6P8Aw8sR/EwAZ3Nxzj0FXrTdLsZUVWWNx37CoNZrnBUxsVH8pDZ+lPre4WP/ADPBMZ7H3ShrXCz7Y8mN10b9b9FRDULLWbACJSRFIq9t38DH611f2bXbXHTkcMn54GKMpGCp9KqKuNW0a6tu7eHlc+o5FTvsvud630eCC2yUjuAxGDg/Sj1nHLd3C7+l9ooorpYCiiigCisEgUbhmg4zRRRQQoorGaAzRWN1FARBHNZFZYc0AZNQbdWpRTk1oF+dKxjFJRaNOM0uO1JIwHnSgYGqhVmiiiqSKKKKAq3tJd06WmCd3ljXGM55/wBq8waj4Ul5MsYZtpIyfMkDP1r057T0aTo+6C7shk/L3xnB/evMkzeHqrrjKuSSAOE/5muPk/6Onjm8Ep0dZCxvVmkDLnOOewPnT/qG6M97JGQdijavwH9al9B0do9KjupUyXOcHk4qG1+4t9PurmWZ1CA7QT5nFLe3Rx+OPaJaPLYIwMY9KXt2jVue1U6/6rG9zG4U+X+1R46uvw+1FZlPnij+OtP8zGdOxadNE8e1WAx5Uusu5hh9qscc44xXL9M6mvImDynhe4Pnz/z7VYpdYuLaxF1FG7qSePrU7100mWOXcX22dVjKAjI8+K2kSRCCpycfKuO33X2rRe5awKCc5HcmlLHqbX7qNTIl6ig590f3rea125s+SS9O56EzJcosnAfirN7PMWur31mwAZVIH0by+HNcx6G6gurqaKG8Ve/uNnLA+Wa6Dpt1FpPXMd3KriK9tgCw7K5IBz6dqjP3L/bK3e5+46dRWB2ozXW5GawW2isFsUhJKKm09N3fnvWgfBpEvWQxz51JnQcEVndSCtxW2/5U9m3Z/jWhf41oWrQvmkC4fHnRTfdRQCJ70AgVhgT2rGw/GgtFQ3pSiEmk4YSe+aeRxYpKaopxSyrishQKzVyItFFFFUQrDMFGT2FZpC+B/Bz7e/htj7GlbqCe3J+tPatb3UF9psNok9sTs3pJiQEHuR2wcVw221EahrReGPw0JPccjnBNTWpRPDayyxsFmkmfDMfJf980wtrOMrc6haFRlcluwDHg48u9ebxct5LvL7ex8n4k4Z+H06y0jR6JYFYyIvCGXVc/tXGtfuhqd5cS3UypbwNgc8HAxk10nT5FuulbOWeCAL4bR+LISWLZ4VQCAfPk9sVR26btr2Q3KyFoQ3uu6+65H8q9j8zxW2V1dObjx3HPpNehik/8P0wy4PEkqcE/Cln1zVLyPMsEarnG0RAkDHp3xXQbfRARtiuUHoDbKf2xW1zot4I2EtzAsX/04drfvxT8uvS/8bLftzuHx1lVtmxW5xg/1rqej2LX+gz2q7Q7JlTjzxVRn0+MTIERyOdzHkkfGrj0bM3jIo/KaXutccLjLty7WNA1O0uREJPD3cj3sE060voTXr4bhf7FPO5pTx9K7BqnT9vdSSxzW0Uyg52suf8A2qHt+mrSGfebKONQexJbA+tXLZ0ynBhl2Y9P9NalpijwtcW9C8sGib3D67hkfSun6mX1TQrKYnZPG4yRxv2kNxgnIIzTDSngh2R8Koxjbxj5Uj1NJd6VZM8WHiMsc0bgcqQ21lI+IOfofhU54/jRh/0kjuiTB4UcHhlB+4rUy0xsbr8Vp9rOF2iSJH2+mVFKF66ZtwXqlZJT60iWJNals1gGjSdt81kVpms7qNAruo3mky1YLUtHtvuNYJrTd8aM0zbbqK0zRSB2sNbCEUqK2Ap6LbREwBxStFFVIVFFFFMhRRRQBWrgMpB7HvWSwFIyTY86VPTyx7TrBtHv2sOVSKWRT9XY/wBqadHWEV/YTxCTIntWZ1z7oO/9xxXVPatoDjWY9XEKy2c0RWQMoIWVRxn58fauedM/h9P1KaOGAwx3EErhA2dzZXJ+A4rzZh45ae1lzfycKQMSy6WbW4fw7SwTZIAeTvY5A/1ELj/7jTTUpo4Lfa/hq4GAi8CMY7D4AcfemV7qrx28zSkkS3gKg+iJxx9agb7UjcxvMzAtv2D5AVpthxe+0rYaiIGLlhx2HlTbU+rkiBSMGRx5f3qr3OrtuMaEhj+Y+eKaTTmaPYiFcHkjzPxoxxtb8nyMfpcoZpb2wE+5TuAOAOPlU1pDfhp4ChC5UkYNcui1bV7G3FtBMgjXnDJuOPTNSWmdS3hAjlVhIezKOCP6VVxs9M5zY29u339nDrdvDsuTDKqncY3wfga5Rq3UOtaBqEkFxKZ4EYgPnJHPnSq3F7qMtuo1OW1gj5KRPy//AKgOT37UrqWmNLA7v75yct3wPWr1vtGOVx3IcaV1bLe7Sko2kc4NX/RuoEntrS0vVMwnMgAx5AZ/SuDrbGyu/EspfeU5KH+LmuodHSrqHU2h2shYKoG4j1kzk/bFRZZdDLkmePc9PSduIxawiIgx+Guwj+XAxWG863VFhjWNBhUAUD0A4rRq648y1qaxmgmsU0tgaM1rRQcrcmsZrWgGkbbNFYopHGaKxRSM9WUetLI4qND04hk7VSZdn+aKTVxitt/wpyjTaikzKBWVlBo2NN6K13itXejY0xK3emUrZpaR88U2bvSKo/W9Ih17SbjTZ3kjSZcb4/zIQcgjNc6v/ZNadP6Xd6r/AIjc3t3BFtiDIERVPDZAzkkV1Om+qWn4/TLu1HeaFkHzI4qM8Jl204ubLD8Zenl7V51/w1MLnZNISc8gkVWba4RIZEYK3v5+QIH9qsWscGe3fkB92PPIPaqnMGKsR7pXkkcH5VySbdlurslqFnLbMZYUV97AqQfKmMGv20cv4YWUss2Od/GDU1YXjGAxSKHVRkEkfalZbGzu1UyR7sdnUYZfrWkuuqUx3/rWIdC1TU9k0Olt77BAA+CCVzyD8Kd6d0pfusVwdEvJY3cRjEgxuzjB+oxTqK61eyi8O21NohuRgzRhyNowO/lintkmuXFuIG6lmRN/i4SNFO7du749T2on91pePP3JD+16Q1W0jMn4XT9PaPIMk772/Lny4+Heqmk3VGq69PpcV1AbOFzG1xGmU/1Y+Pl86tqdMWGrgHWdRe+YkFi7liwAxg84x9Kn4rGw0+JUtYYobeMZCqB28u37VpqT0Ws9/lf/AI59c6BBpt8CWJKqCc88+tW/2dJ+J620vw8nfIn2Uf2qI11kaczYwSTsz5j/AJirx7CdFN31BPqLKoS0jP8A+Tcf1NZyds87qXTuTMa0JpRlpMiupw2NCaxWTWtPZM0UUYoOQCs0UUjZorFZqVCigUUGTB8qVjbFI1up4q6xh2kpx3rfxs+dNA1bBqWl7Kl2J70byPOhOeayy8Ugz45FYaYkd6SINAFMbZJJ861xW4FbbaRk8UDI5FKbaNtGxp5m9qekHQerL+KNcQTN4yDHYH3sfqa5tdrtm3DlW8s13v29aXm5tLsKP8yArn/Up/sf0rgMku1tkhAXOM+tcv3Y6rd4ysIP83aR3PHkadwTNDle4HBIpN4QQNihsDgg+Y5pwEVo1JZVdQOccnNOX9ibl6bSXEpH+VKVwBjPNJfiroLgTEsfIU5wse0oQzchv70/06BJZSWkG0c5C5qpNNd3KezfSvxs7p4TyKcgHC9/Wr9AHWxFuEO7I3Fh3+BqM0y7t1l25UKDwR2BqUW+WS7MQIJlHAzjPzFaSROdsmkPrtobu7trZAwduTnseMDP969AezTpdOm+moQwHj3IErnHOMe6Ptz9a4yoNxq6bFT3iIUwBwM859fMfWvSMaCOJUUYCqAB8hWeHeW2XJuSQlIKbtTmSm7A5NbMaTNYxWxU0AU0NcUYpXaa1IoPTSitiKxQGB3rPejFZpGKKyKKR6I4rIFK7PhWNnwq9stNa2HejaaUC0Hpunat8ZFYRaXVRiko3KZrG0AU4ZRSR70hprgVkCsE81kGmGaQvb21022e5vJ0ghQZZ3OAKxeX9rp8Xi3c6Qp6scZ9cDzryn7Tfateda6s9tbvJDp5l8G3QH3WQnaG48yCTzUZZaFq/wDtA690/reeTT9OVxFY2i3qSOMNKsj7c48hgKeeeRXENVQJcOyrjJJ5qT0bXUj9pGpQkYiu7RrWMEdtgUrj6LimuspsuZAuDg4rC9Xf7dXH+XGYw3Xhx7SSVH6GnC3qod2Q3meeO9R0igjC5+XfFIsCoGGxu7elOSJtsPrvVEMvirIFyBkClbXqEISrkeh2nGfrVcuInc8rmkDbk8CJvvWskZ+eUWiLqFIJG2uTkgjmrD07qrSXn4qVixQYQDvnB7VRtN0mSaRdyBV710rpzRobeDe/OF447etTlr1FYXLL2snTjtdazab1UASIo57e9+vzr01jPbzrzT0tbINVR/4Tk4PkMHFdZ9n3tCg1Xp20N7uM0Sm3d0GSzpgEEevalxe9K+R1penipFoaQs+o9KvmVIb2Mu3ZW90n71I7c+Va6/TCZGn4etlhApztHpWCAPKjs9wgYwBxSTLTo4pCTzpg3IrWlGFaGgmM0UYooDNFAFFJRfHwrUrW5rU1SK121sKxmjNBFEYDypQPx3pAUncXMVrE0s8qRRKMl3YAD6mjR7OHkpMnNQF31todsm5bprgjygQt+vaqn1F7VbuGxun0jSy8ka7kV5AHcDvjggHHanrSblHQb/UrTS7dri8mWKNRnnufkPOuYdW+2prYGDQ4VVzkeLMASPiB5VyHWfaRf6+8ktzDqzKeWaPD7PmMVANqemTMgt9Uku3kXcWaAptP8vc896zytqLmtXVHW19daXdzz3NzLLMfw4mL5O5hlsDyAXIx/qFcs/EAarZIgAxJuIAwBwccVOdT37La2Fru2xxQeLs9Gc5Jz6421X7aLbc2lw/BMy5+ROKWOP2VyK67NJpvVEN4uQ42P+gz/WrK9wLxRKMYZe9QXV0PjzibGSp2t9BWdDu2WEROcrn3fhU594yuv4+fdiQlgO3jv34FN/AKnL42+fHapVEV+efWhrbxPysSSD34rLbsvHv0jFtSz5Xnvxnyp3ZacsiksjHB8qU/CgNh0x6Y86UWOVHHhOyg96e2f8ekpZWC220lVQdyX/YCpi0kLOAu7w85KEennmoyxhZlO/LNjlj3qctYgqgjsBj5UttMcEut/HpOnT3hJXZE3PmCRgfXJFNfZJfSN03qBLHcl74qknnJ4P8ASqz1rrZjto9Nj4Lq88gz/CvYH6nP0qW9lzG36ZuGJ5lcP+orbin24fl5fl4r/qV34bQ3qcLcP4coHlJ5N9cYPxwasehde6hDCIXkEwjHu+IMkr8+9VG4Q3ul3FuRgshK/BhyD9wKiLTVTG0cytgMAT9RzWtxc2OTuFj15ZTFUuY2iY9yvvAVOwajaXS5huI3+G7mvN1z1LqlhbTulo+yMtmadCUwDjPu84+J4p/0R1Pf61Y3E19EmY5xEHtnOGXaCSDnkc1ljc/VaeUeh2ORwKSNcVGsXcMv/dNWurfnI8XOPuD/AEqcsOtOobIDxzBqMXmV5OP0NVuz3FeUdIatCKr+ldd6XqR8OYm0l7Yk/Ln5+X1qwBgwDKQykZBByDVSyhiis0UzAoooqFFc1jNa5ozVs21YJwCT5Vq0iopZiFUDJJ7Cqp1BrrXEbJExS1HmTtMp/tTnZW6HUfXK2INvpUaXE+cGV8+Gvy/mP6VQr6/vdUkMt/cSTMT/ABngfJewpyzwzSMXZ1J5zwRTC8itIyztqaKf9dXOmVtpNLfaCUuGXPkDWkqt+bw2OORxzURqPWug6P7lzq1nuAztR9x+wzUYfa90yqEJeyv/AKRbuftxStCE6rtrvSdUD2z3KWV0TMPBk2COXzz6+oHbBIqianbb9YkdI3jiu5fdXgHBOCcD6mrZ1L7R9N1Szlis7a7uGDB03RiNUYefPPaqvpUj3lxLqd0CpIaGBe+GP5j88HH1rO5XSfGb6Y1bF/qJ2cxAgLjyUcD9BSWoLttsp+ZMEfTmnVrbiZ55GJCowRcDtW13CPAYFhnHaolOt7vF0hY8rMob6kVG6YVV3gY4lQ8r6jyIqQgAks4cHJCAFSe+KjNasZAi3ltuWaIZyvfb/tRO+mmGXjdrFblkwTu2+oqQt5FYeXPfFVTRuqrdlWG/zG47SjlT8x5VYhuCi4tmEkTcqyHINZcnHZe3pcPNMp0m47RZIt3GQODigWyqwLIMfCnOgSrdxbZAjSEYxnGTT2507w2YlHxjyFY6rr1L6I20YPukKf0p/deHY2e89iPuaY25VZ1AQDkd+/2pDqu722xhhbMjDaKJN1Gd8ZapOp3Ml0mpX7twVFvF9W5ronSi/hNAhiHGQucfMVQNTg/DWmmaZtYSzTb3DDHA/wB6vmn4S3iQZA3KP1H9q7MPTxOTLeVtXS0lAJXzzVY2gB0/kdlHyDGpe0n8+O9V6S4xNOR/57//ALVrO0G99dXkGoS3H4NLxYPDlhMMgWZMAHBB8sg/MHFWP2bxzR9LWzvAI3knmnKpggZc8Y+Hb6VQeqbG7W9h1TTLgw3QhCMvdJVBPDCpro72n6fY2sGm6vbjTZYYwgZh/luc5JB+NT5XeqeMk7XLUoc8p7kmTweAa00/VBgx3IKY86kXv7DVrRZraeORGGcghhTKa2DIybY+3uso7U1pHxDcDcriUeRcZx8j3H3qb0HqK50h1QuWhPeF2yp/9J8jVY02CW2Cb2yp9Oxp7dzxWsO6RHdc8lBnb8T8KVxlLdjr1ndw39ulxA2UYdj3U+h+NLVxrpTq2a0uoDHNglz41uG4kA7kfCuyQSx3UEc8R3RyKGU/A0vTXG7ZorbbRU1bWgVnbTbVNRh0mye6mYAKMKpON7HsKq3XtmoPtE67/BX3+BWYlFyg3yjb+fj3QPUedc4TV9R1C9Vr5pYyQR4TtnFSPUHUlnr2pSfjHMc6HMU7YVW54wfL4DzFQequ4uY5CqsnYEZVgD8R3rOcguP6V/rX2kXFlJJpWkx5uUA33BIKx59B5mqBLbanqcqvqF/dXAOT77nHPwp9o1l+IudTnkXO66kAJ54DEd6lLZUJkgx78fvD5Gqyz0w7V86ZFp8kbhBsLbW49afjTY424UAGneoQCW0kUdwMik7KX8XYRyDIYDafnU+VPRlcWaRgrEuZHO1Vz3J7VL3OlfhIIrOP/MVFCApzk92I+ZNQOtpKyYBIx+lQ9tqWqWoIiupkB/1VUm4Uq5ruhQRfhWRVPbOcn1NN54oZm94eHkcEg9/jVffWtcWISQ3btjk7gGrEPUmsSx4KW5btkx/0BxUzCnuJoWSwh1VmcKcqxHbinFu8ZIR542k2k7M8kY9Kq015qty+Li4dR6INtSehaUIC1+dzFuFbOSB5k/OjLHU7p7MeodBaxdrmBcwnlgB+TPn8v2qMstRvNMk8S0neMnuAeD8x2NdAixPpgYqHwSGB5yD3Bqla5pH+G3AMWTby5aMn+H1U/EftWvFyeU8ck2XG7ia0n2hXllNG81pDJt8090n9xV+s/al07qKBLk3djKR/1I8p91z+1cTV9pwc0sXIXPervBhW2PzOXH727VLeQeJHd2skc0DHO6Mhl+4qh6l1yw6gw9tugV9uM4bv3pfoG4svwV68ZxdRxM7rIcbvIbfhVefSJNSvbhjJtdBuzjzrnmEmVla8vycuTGRZIZhqnWMsqhvDhdmAbjavZR/z1q/Wy+9AOO+77Kf7iqD0eHnmuLuVVEjkIcdjjjNXe2Y+Nwfyof1IH9K21qacax2xwp5qsFzljnhmY/c1YEl2ROxP5UJ/Sq1nMajOOKAdzqHSIMM/5YP6mo+4023lz4sasPQinc7tvCAnARRgfL/ek5Py4PmcVz53trjIhpdKewzLpV1LZse6oco3zXt+1Nl6/wCo9HHhXNsl1Gv8UZxkfKrEyqYz2GKj7rT0fOVB4oxyPSc6Z9qOk6kUhuJfwkpwCkx28+nxroCut3Zs9tKu8qQhPIya4fqPSUN7ZtIE2upGGXuKX6a1/WujnbxZHvNO4Dhjloh/MPhWmOc+ysdM0vS59M1RRIY32x7t2Djk4IHxrr/s/wCoLXWNKlsonBuNMk/DzL8xuU/LBx9K5e2pwSaWNS3Hw/D8XH0zimHsd1+TTvadeWczYi1QMp9N5AdT+4+tTllqtMI9EYoozRVLaiuO+03qb8ReXDrMfwtkxtIEU8SXB/M3x2gE/QV1bWL8aXpN3fH/AKELOo9WxwPvivPM0P8AifUOn6VI4aKwje4u2zkGVmy5+/H0rLmy+i9dq37QrqKxt7PTY/dvLi3DSt/KnYD5kD7Yrnn+I32nRmFdQvIowDhY5Tt+npU51lfnW9avb/Jw8hMeP4VHCj7AVV72ZntncAlsYdf60+OajDK7u1zsbP8Aw7SrJHBDum+QnuXJJP70yvX/AAesW75O2QGM/uKkpLlbyONVI2bA8ZPmrDcp/XH0qG6oYrawT9mjcZ+lKe00/uQUyR2PcVG6K4jvLm0I91vfUfOpZ2WWONh+WRdw+1V+Um01iB84DNtPxpwVMX1krrgjOPhULNpaDgAVaplBCnAINRcyL4uMd6eN0KiLCFYbrwZFBSQY+VLpYpbyMAo+1bX0exQ/mjA0+nUMQ4BO4AinaWkRf+EI8kYI7le+KnUe3udPhksgCAvCD+KMcEfMVBXkTNnOaYafqkuhXeHLNbOeQOdh9RTuO50N9rTprpEWiJyr8j45pPULCO4jlsJ8BX5jfH5G8j/zypSLwrh1uY/ejcAhweAT6UvOv4nfjlkGBnzrLeqvUrnF1aSQSSQyLtkjYqy+hH9K0tIpLtlgRSzE/p5mrJ1Na+NBHqcY9+PEVwPMj+Fvp2+1NeiLYza7JIOVigdj9eK7P5N4+TKY96TOmafDpFlPPnczj3mIxnA4UfCsWim30u8vHI3MpJOPWn2vAJapGgx4j5NNdYxDoMVuv5p5FT+9c0u/a7Ep0rb/AIbS4mYEM43n61ZLDDSOccZAz8h/cmmGnxiK3ijxgKAKkdOQmJGxy3vH6kn+1bJP752XTpiGwdvH14/rUKWzwPX0qU1V9tpGnHvyD7Dn+1MIFBkXI880wVZ08ZzjJzjNAAkuEGT2LEelNQxYqT3bk0vASryyHuAFFct9toy+AD6VvDEHG1xztrVMyv2470tLJ4OAvAHaltUhzZ26y21wowdoBpOTR4/EyyBo34Ix6jtS3TUiy3EyfwujD5VOR2jXFjuQbnjwCO+ajKni57pmq3Ol3z9M3MrPYRTssWeTt8hz6Z7U6a+k0Tra2vIyVeBopRjzxj+1MeuLU2vVMc+TsnVJ047HGD+orHUlzv1OyuAwBeFc/c0re9rx+3smCdLqGOeM5SVRIp+BGR+9FV72b351LobR5ycsIPCJ+Kkr+wFFdUu5sNfaNqMWl9J3M8jAHcgjU/xMDkD7jP0rgEc7aZ03qeql2NzfymBC3fYo7/UnNdG9sesHUtatdCgYFbZfEkx5yN2H0AH3rl3tLkFlBpulRNhIYSzD/UT/AMNYZfllpOV1FAnBCkc9qgrhzG7AeflUzJJmMhmzj9KgtS3DJzz5GujGOa1cQrxafb4x4lqnhsB5qDj/AJ9aT1oJe6W8kZBDrv8AqO9LXt0gH4mPaYpIlAUejAEk/E5phYSK0V3ZHnwyWX4qe9ZyHTjQLo3Oi25Y5aPMZ+lMeowFSOdf4GB48uaT6WlAW+tT/A+4D4H/ANq01pvFtZU74GRVyfkVvS2Rv4luhPpmmVzE3uuAeTW2mXCtp0DEj3o1/anEzDAJztJ74rOGjLyHdEV8yKUsz42nRt/Enu/ank8KzW/ujkDg0y0gYa4tW7/nWmGzWy3EZIHvDyqG1HSvGVht5FT0HuvtOQQTS89qsq+ho3oaVDS7m40zdEQXjPBjJx9R8atNpJFdw+NbOWUL7/qp8wR5Go2907BLbfeNI2RmtpfxVmwE6ja8bfllHof70Zd9nEpJbxmVkdd0MyEMvkQeDUV0bZPpusazasSTFCFVv5lJyD9qmlmS8SO6gVgoBVkY+8jean41iwgVdZuZQRlrVA2fQMR/WlMtSw9G2rn8RfRQ98ANxSepJ4+saZZDlUzKw9PKlUXxdYmJ4CkD9KTtj4vUNzcjkQosS/Puf3q8Pacr0sz8RkKOSMD5nipCzJX8p4HAqNifxmRSO53fbn98U+t8gDGcedbVDOqS7riGP+VS2Pmcf0rVAFjkccFUOPmeP60zvJy97KwPAwg+g/3pYzD8IPIySBM+WAM/2pZXUVGgChyN3btkURsSoJYbWY9qS8RYzkyL/wCn1pOO8iA951XazfvXL6aypUMEC5yOM8UhezBU3ggj96HvrHw1D3CbgfeBPkaZ6uI0tQ8EyyIeODyPgalaR0K8WznknYjaf0zVt0LVYDOVR/dfkHNc+tsSaPcOTyQBn0OaR03Vntpiu7jPmaXsSrN7WbBXj0zUohhN7QNgdm7/ANKo2tye9ZMSDiMDP1NXvUtSTXejdShfBeJkuFPoyk8/UZrnWuOQ0GPKNf3NTj3Wk9PUvsJv1ueihbbsvbzvx/pbB/fNFVf2BXxgt4Y2OBcNJEee7bVZf2P3orbjy60div2149/qt7rl626SV2lXPbjtXPOq719RvWlZt2eNx+dW/Vpo9PsLyFZS7RKttn1bux+5/SudyvKzv2YA5PyrLCd7Zcl6Rk3AIxzUTfEMGB9KmrpQw3JUFqAOG8jXXi57YssABsRYuuD4SBHPqFHB/WoaG7e11KF34DAxvnj4c/pU2IvGiZ094MAWB+Q5FQuuWc0sBn2HxY/eY/zAefzpY0bLaM3g9RXUIPDoT88H/etdRJwQB34NMdPuDLq9pdKfzxkN9qfXRHvE8c+dVZ2PpL9P3CvpcCv+ZBt+3FTwCzW7YH5ePjVM0XdNbvGpwUkz9DVnsW2GTfPGhZcYJyc4rKztU9FraTBeNlORzTM5gvYrhfyk7W+tPUVWnTE0e7w+cedN5jCpKPMoVk3dv0pEzdxGKWRsFhnPHpRb3gdQM9q3SdJAg/ExNkBST8qZPFHGxcSxqpzx3wRQe0g8aXCdgf6VAzBrC9yM7Se2KmFMKe/FcoAwDYI4/emeqIkyK/iI5J2nZ5fGiF0cSrJakapajcMYuIR/1E9R/qHOK2sJoX1G9aJ1dFhQq3wJJpTQmaSBo274xzUfp0f4fUtVhUKu1EKfAEtxSVsvE4iku7iQ8DAB+QpvpEnhIhkB8W4lyBg8k8j9KaTXrvaS2siFJJMKD5HJxShvxDdNPcI2yEZKR87myEUD9a34sZ7rPOrbDG0cxMg2lVx8OTz+wqQj2gZyD58VVdO6p/CNKpYIXb8lyCpX5Ht+tTFvrVpco0M0b20jqQkqHKkn1xWtx/RGxcsWkx+dt33ouXUxQxs+3IZ/qeB+1KX9r+BgMwuI3RACRgg8nFR9w0LXbOY5JNqqmMHaOBWXJ1FYxGXIvN6mGKOWNosNvbGGz3GO9N9LuZvw+oid2jlthyYwDgDngH61Ky2t1ebxFCBFISB74Qg8ZGQeOa0stAnh8crJBErHw5VO5ic8c5FRMpIvW70xfNdR7rU6hvIiLxyvEudnBK8d++fhitNP1KY31laXk0UkE3uMUIZX4447q4NSF5oUjNIXu4CIUEXMefcIA9PT9qQi6cVZlMOo2sTxkMNtumfpmlM8ddjVTMduo0WZEJD7ipyPQ96rpjYB5M9vXvU+r3VnAYJpIbtNmS0Q2seck4PHn61EQFZYpYyJmRsAOYyB39e1YtYsXREZu7LUbeQ7kliaPnzyj/7VSNZYieJSTwiCp2xvp9J1PSVt3x4t6S4/mj2hSD9zVe1o/wDf2A7BwB8sCpk/La3ZPZjfvYaHDdx5zb30b/Tbg/tRSfszVZemb1SM/wCYhz8gaK5cua4XUdOPHMp2qGualGqG23bsHJ5/Mx5JNVwuGZsMCGU0hPLJd4ctuY980lAcS4Yn0zXfjjqPOt3WJWBY4B49KidRQOjHscVMPtXcAPlTG7iJiYnBOK1xqLDy1vDb+HIeAY1P6Cnd5It9aHwiCwGdvrUTaMksEQdsf5aj4E0sVFkWm8QqijPB70tdizpB6JJHb6q8cibwFbanIOT6VN3GlXJSW58FYo+Dtdhn+tV67vkvbr8RDH4cgDcr5/GrZpMz3nTyGSfEpiMahz/Ep44+grTPrsRD6dMBLKJtyA84UdzVn0aYFXZIVjU8AuOSB86rOn3CW946lT4c4Dop8iDyvzByKsNrexTHKoMj+X0qOQSpoTRGUHcMEYKhfOkjaRSqJGVUPPO0cUnFd4X3FGfOs72Nu57EHPFZ7V/RVbMQxs7XLyAcYzgYz6YpZ7SELvVEJ88jzptE0j+6pOSp7/Kt4p3SPa3PFGwXR0VffRdnnnGKaah4D6bMYrYL72VlAHPNa3DeIhDHJxwtNYtrxTxJIwkAOVL/ABH8PlQCehXbAkYwRS4RV126Y9prZW+RDf7030uErK6b8eXal7kGDU4yWJDQOMj4FTR9jSJu0/8AErfHZNznnjg8UnAgmuIlY5DymV8+SRj/APomtJZ8PdTknCHYuac2FsTHcnBOyL8Mjerbct92NdOPWLHP2dr/AIcdMlle1NxOitLKUfbsZj7qE+vKjFZk0eK1jims7h497rGyKez55+BAwe48u9IWk0MHieIypG1yLqQnsyKAyD5FmUfQ1qbu4iiuruZpCVZ5hG/8LsMKPng5I8two+ukJDSdUne3ke4bxIzK0CuiY3KO5IzSumOuoJL75QMxO1R2pjLH+B02G1DYMcWG+LtwT+prbpyRoblSpyuTxio5W+Cdh03BcLvlBcnHjEfpS3+Hxo8m+IKGA/OSeRSNxcs5eSJwpyOD2NFvdbsbm7ZrnaRITadYysQiJmSMDGCcVqmn2QEcwsiGGAwUAKPL0oNy7IGGF2HjHmKjtV1WC3Mm8zbuNqxnuc+lT/S+tEob9LjXksILeBrdZA0zgY9zIyPh2qZurmwglWwOlRxTeIwMsKgKgB91uPiRx6ConpyxCNI2A1xOxd/n5D6UnrlvPZ9WJPattM8SyvHgYckUZa9HNoXTLh7nqG1ikBItGI59eSf2H2qN1aUtes4/8ypLS0WLqPUCGyFlmIY/M/3qFvJN9x8C/wDWnJ2qV3D2XkJ01PLnAN1Gpz6Fcf1opD2duV6Vu4yThZ4ifl/wUVwcknk6Za5UmBuZCOPhSDN72R5Vkq6ow7E+VaMBGQR3B5r1HnHKgMoyOTWt1GvgMQOy+VYa4DMvPcdvSt5BlMeWKU6K+kHZTeJbIQeV4+xre7d3gIY9xtplE3hTTxL/AASHtS34lSu1snHNaydlvpCxq0d2yeRU4+1W7pHUYYJJbK5aJY5B4kbSdg3mM+WR+1VUzCbUECAYBIz606VzFIHZQwHcfCrzmzid1uxRNQBhkR4bltysjAhJR8R/MKd2tl+EJwwKkDsf0qDiuIWMkf4ZCrHhlOCMdj86zPqd0RsRFQDsSSTWdlvRSLQpSMh2nEa+eTzSses2cZMYkZyRj3RmqpHp1zexLI90+SOw7ULosz5Ely+0eQ4qZjPuqq0nqi3hkVQ9vHg/mnl2j9AacI2o3YMttHpsy44KTMwI+gqrR6FbjAO5z8TTiPQ4oW8S3eWCQfxRsVP6UfjC0sNtBrF1KEYWsKk8+HGSy/Ik807bTRYRhTM7NJ7oBC/M5PfNVB9GuJpVdrq4dgfzNI2f3qxQtJbQW5luJJdjY/zDnHallqegLEMJXfPGeaNTuo4wkpxuQtz8CDn9qyziNnx5sTUJq7u0ixjne2MfTNTjN0W6jSCCWdba3jTxJJm8Qj9T+1SVlejSrRbbUIJrWTczGR0yjsTk8jioL/HZ9L1KG8hiRvCBURyjyxgg/H41aLXrHStSBaYNbhwPEiYe6p+B9K69daZXHfaK0tmvro4iWJgC6lQCV8ztJ4HJ47kc4xTm6jBnsbAIUWScSOpOfdXkkn4nHNPZtE0i7zNaSIGPnC+1v04pvbaTNZzm6uJ5pgkTIhfHujPPI79qLj3spCeqzK7EFh77E4PoP9ya10tvAvI2U5B54rW8tjIilwDgDPHmeT+tIxWoilRlYpjzPYVhl3WuOlrvbZgr3Fu+ExudCM7cefyqNMqKHKOrg8rtalj1DbWKBm1O0YL3Qyjd9Kai86e1Bmns7mIEN/mRFghHqQD3HyrLVaHayPIm4O208kD0qM1C52alhjiODafDHJZsDz9MGnUr6Lbx4N5GR5bZMk8+YFRxvI5Zi9vCW2gDc+DuX1A7/eiQ03bSy2N7bX0ikRN7w28gemcUj1l1to7zxGygkluoVKLIw27RnIz96Uk1ZNP0yS8IX/JjOI0Hf4VzITSXly9xNy8jFjjtknJo48PK7qr0tehyOIbm6kOWYZJ9STk1GytvuIwMcsKkLJ0i0eQDAcE5+1RNuxe+hB/mxT13acrs/R80kfTd6kZwxkjI+PBopLpJv/h+87grIpOO5G00V5uVst07sJLH/9k=';

var UI = {
  /* הצעת ההתקנה במחשב בלבד (index.html deskInst*, join.html dskInst* — 8.99.831). בטלפון — לא שונה. */
  deskInstQ:    'להתקין את הדף השבועי במחשב?',
  deskInstTxt:  'כך הוא ייפתח בחלון משלו, בלחיצה אחת, בלי לחפש את הקישור.',
  deskInstGo:   'התקנה',
  deskInstNo:   'לא עכשיו',
  deskInstFab:  'התקנה במחשב',
  deskInstX:    'סגירה',
  deskInstMac:  'בתפריט "קובץ" למעלה בוחרים "הוספה ל-Dock".',
  deskInstOk:   'הבנתי',
  /* כניסת צוות (index.html, gateFld) — סיסמת הקריאה, נבדקת בשרת. */
  gateFldLbl: 'סיסמת הקריאה',
  gateFldGo:  'כניסה',
  gateWait:   'בודק…',
  gateBad:    'סיסמה שגויה',
  gateMany:   'יותר מדי ניסיונות. נסו שוב בעוד דקה.',
  gateFail:   'אין חיבור. נסו שוב.',
  /* שלוש דקות לפחות - 5 מתוך 7 (three-min.js). */
  tm3Title: "שלוש דקות לפחות",
  /* עיצוב 27.12 (אחיאסף): כרטיס מבצע של היום, מונה בעיגול בדף, והכרזה. */
  tm3Mark: "3 דקות",
  tm3Unit: "דקות",
  /* סבב 2 (27.12): ימי השבוע בכרטיס, וכללי המבצע. */
  tm3WeekK: "{n} מתוך {g} ימים",
  tm3WeekDone: "השבוע הושלם",
  tm3AriaWeek: "השבוע: {n} מתוך {g} ימים",
  tm3DayLetters: "א׳|ב׳|ג׳|ד׳|ה׳|ו׳",
  tm3RulesLink: "כללי המבצע",
  tm3RulesTop: "בחודש הקרוב!!",
  tm3RulesH: "המבצע שיעזור לכם ללמוד!",
  tm3RulesP: "מכירים את זה שאתם רוצים ללמוד את הדף, אבל בסוף זה לא יוצא?\n\n\"מחר אני אלמד\"...\n\"אחרי המבחן אני אלמד\"...\n\"במוצאי שבת אני אלמד\"...\n\nאז בדיוק בשביל זה בנינו לכם מבצע מיוחד לחודש הקרוב!\n\nרק 3 דקות ביום של לימוד, ואתם בדרך לסיים את הדף השבועי!\n\n🎁 כל יום - הגרלה שווה!\n\n🏆 מי שלמד חמישה ימים בשבוע - ייכנס להגרלה נוספת!",
  tm3RulesList: "",
  tm3RulesOk: "הבנתי",
  /* זיהוי לימוד (8.99.948). בלי לומר לתלמיד איך זה עובד. tm3SmartRun - כל שורה היא הודעה, מתחלפות. */
  tm3SmartRule: "ויש כאן מערכת חכמה שמזהה לימוד. לומדים בנחת - והדקות נספרות.",
  tm3SmartHi: "יש כאן מערכת חכמה שמזהה לימוד 💡 לומדים בנחת - והדקות נספרות.",
  tm3SmartRun: "רגע, לאן ממהרים? 🙂 קוראים בנחת, והשעון ממשיך איתכם.\nוואו, איזה קצב! 🙂 עוצרים רגע ללמוד, והשעון ממשיך.\nהשעון מחכה לכם 🙂 לומדים קטע בנחת, וממשיכים.",
  tm3SmartBack: "יופי, ככה לומדים! 👏",
  tm3PopChip: "מבצע חדש",
  tm3PopH: "3 דקות בכל יום",
  tm3PopP: "לומדים שלוש דקות כל יום, וזוכים בפרסים שווים!",
  tm3PopGo: "יאללה",
  tm3Days: "ראשון|שני|שלישי|רביעי|חמישי|שישי",
  tm3Sat: "מוצאי שבת",
  tm3AdminInfo: "סיכום מצטבר בלבד, בלי שמות.",
  tm3Loading: "מעדכנים את הסיכום...",
  tm3ReadError: "לא הצלחנו לטעון את הסיכום.",
  tm3Retry: "לנסות שוב",
  tm3Off: "כבוי",
  tm3Active: "פעיל",
  /* הגרלה יומית (אחיאסף 27.12). tm3dWinT/B - ההתראה לזוכה, נקראת בשרת (autoTxMap_) - במירכאות בודדות. */
  tm3DailyLine: 'כל יום יש זוכה! מגרילים בין מי שלמד 3 דקות',
  /* הזוכה של היום לכולם (28.12): {win} - השם הפרטי של הזוכה, {inst} - הישיבה. נקרא בשרת - במירכאות בודדות. */
  tm3dAllT: 'יש זוכה היום! 🎉',
  tm3dAllB: 'היום זכה {win} מ{inst}. לומדים 3 דקות ונכנסים להגרלה של מחר!',
  tm3dAllH: 'התראה לכולם על הזוכה',
  tm3dAllMe: 'עכשיו רק אצלך (תלמיד הבדיקה). פותחים לכולם בניהול ← פיצ\'רים בבדיקה.',
  tm3dAllOpen: 'פתוח לכולם - נשלחת אחרי כל הגרלה יומית.',
  tm3dAllN: 'תגיע ל-{n} מכשירים של תלמידים והורים.',
  tm3dAllWin: '[שם הזוכה]',
  tm3dAllInst: '[הישיבה]',
  /* המודעה היומית של הזוכה (29.12, הצעה 2). {day} - שם היום, {y} - שנת התוכנית. */
  tm3AdCamp: 'מבצע 3 דקות',
  tm3AdHead: 'הזוכה של יום {day}',
  tm3AdMin: 'דקות למד היום',
  tm3AdMinY: 'דקות למד ביום {day}',
  tm3AdCta: 'מחר זה יכול להיות אתה',
  tm3AdCtaNext: 'בהגרלה הבאה זה יכול להיות אתה',
  tm3AdBrand: 'הדף השבועי',
  tm3AdBrand2: 'של ישיבות בני עקיבא',
  tm3AdYear: 'שנת {y}',
  tm3AdAlt: 'הזוכה היומי במבצע 3 דקות',
  tm3AdClose: 'סגירה',
  tm3AdImg: 'תמונת המודעה',
  tm3AdShare: 'שיתוף התמונה',
  tm3AdSave: 'הורדת התמונה',
  tm3AdErr: 'לא הצלחנו להכין את התמונה.',
  /* בניהול ← התראות (1.1.2027): להפיק את המודעה של הזוכה האחרון. */
  tm3AdPushH: 'המודעה של הזוכה היומי',
  tm3AdPushP: 'אותה מודעה שקופצת לכולם אחרי ההגרלה - לשיתוף או להורדה.',
  tm3AdPushGo: 'הפקת המודעה',
  tm3AdNone: 'עוד אין זוכה מהימים האחרונים.',
  tm3dWinT: 'זכית בהגרלה היומית!',
  tm3dWinB: 'לחץ כאן לבחירת פרס',
  tm3dH: 'הגרלה יומית',
  tm3dInfo: 'ראשון עד חמישי ב-20:00, בלי חגים. זוכה אחד מבין מי שלמד 3 דקות מאז ההגרלה הקודמת, ותלמיד זוכה לכל היותר פעם ב-30 יום. אחרי שהמבצע נסגר - עוד הגרלה אחרונה על מי שלמד עד הסגירה.',
  tm3dOn: 'דלוקה',
  tm3dOff: 'כבויה',
  tm3dNext: 'ההגרלה הבאה: {d}, בשעה 20:00',
  tm3dDry: 'כמה בהגרלה עד עכשיו?',
  tm3dDryRes: '{n} בהגרלה הבאה עד עכשיו (בלי הגרלה ובלי התראה)',
  tm3dDryPick: 'אילו הגרלנו עכשיו: {w}',
  tm3dNone: 'אין משתתפים - לא הוגרל',
  tm3dFail: 'נכשלה: {why}',
  tm3dPushFail: 'ההתראה לזוכה לא נשלחה',
  tm3dNoPrz: 'עוד לא בחר פרס',
  tm3dEmpty: 'עוד לא היו הגרלות יומיות.',
  tm3dErr: 'לא הצלחנו לעדכן - נסו שוב.',
  /* הגרלה שבועית (אחיאסף 27.12) - מי שלמד 5 ימים. tm3wWinT/B נקראות בשרת - במירכאות בודדות. */
  tm3wWinT: 'זכית בהגרלה השבועית!',
  tm3wWinB: 'לחץ כאן לבחירת פרס',
  tm3wH: 'הגרלה שבועית',
  tm3wInfo: 'ראשון ב-21:00, ובחג - ביום ההגרלה הבא. בין מי שלמד 3 דקות ב-5 ימים שונים בשבוע (ראשון עד מוצאי שבת). זוכה אחד, ותלמיד זוכה בה לכל היותר פעם ב-30 יום. גם השבוע האחרון של המבצע מוגרל.',
  tm3wDays: 'ראשון|שני|שלישי|רביעי|חמישי|שישי|מוצאי שבת',
  tm3wNext: 'ההגרלה הבאה: {d}, בשעה {h}',
  tm3wDry: 'מי כבר הגיע ל-5 ימים השבוע?',
  tm3wDryRes: '{n} כבר למדו 5 ימים השבוע (בלי הגרלה ובלי התראה)',
  tm3wNone: 'אף אחד לא הגיע ל-5 ימים - לא הוגרל',
  tm3wWeek: 'השבוע של {d}',
  tm3wEmpty: 'עוד לא היו הגרלות שבועיות.',
  /* לשונית הנוסחים בניהול המבצע, וההתראה על פתיחת המבצע (נשלחת רק כשאחיאסף אומר). */
  tm3RunH: 'המבצע',
  tm3RunInfo: 'מתג אחד מדליק את המבצע ואת שתי ההגרלות, לכל התלמידים, לחודש. אחרי חודש הכול נסגר לבד, ואפשר להאריך.',
  tm3RunOn: 'פועל עד {d}',
  tm3RunOff: 'כבוי',
  tm3RunEnded: 'הסתיים ב-{d}',
  tm3RunExt: 'הארכה',
  tm3RunDays: '{n} ימים',
  tm3RunDay1: 'יום אחד',
  tm3RunWith: 'נדלקת ונכבית עם המבצע',
  tm3PrzH: 'הפרסים לזוכים',
  tm3PrzInfo: 'התלמיד רואה רק פרס שאפשר להנפיק עכשיו. פרס חסר יופיע לו לבד כשיתווסף לחשבון השוברים (הרשימה מתעדכנת פעם ביום, או ב"הפעלה עכשיו" של HappyGift).',
  tm3PrzHg: 'זמין - מונפק אוטומטית',
  tm3PrzStock: 'זמין - {n} במלאי',
  tm3PrzMiss: 'חסר בחשבון השוברים',
  tm3TabSum: 'סיכום',
  tm3TabRaf: 'הגרלות',
  tm3TabTx: 'נוסחים',
  tm3TxInfo: 'כל הנוסחים של המבצע במקום אחד. שינוי נשמר מיד במכשיר הזה, ומגיע לכולם אחרי "פרסום".',
  tm3TxCard: 'כרטיס הבית',
  tm3TxPop: 'ההכרזה שקופצת בכניסה',
  tm3TxRules: 'כללי המבצע',
  tm3TxPush: 'התראות',
  tm3TxStudy: 'בדף הלימוד ולקורא מסך',
  tm3TxPrz: 'הפרסים (בלי מחירים)',
  tm3TxAdm: 'נוסחי הניהול',
  tm3LaunchT: 'מבצע חדש: 3 דקות בכל יום',
  tm3LaunchB: 'לומדים שלוש דקות כל יום, וזוכים בפרסים שווים!',
  tm3Pupils: "תלמידים שהשלימו לפחות יום",
  tm3Completions: "ימים שהושלמו",
  tm3Weeks: "פעמים שהגיעו ל-5 ימים בשבוע",
  tm3ThisWeek: "השבוע",
  tm3SelfActive: "פעיל רק אצלך",
  /* פיצ'רים בבדיקה (feat.js, 21.12): נפתחים קודם רק לתלמיד הבדיקה, ואז לכולם. */
  featTitle: "פיצ'רים בבדיקה",
  featInfo: "פיצ'ר חדש פתוח קודם רק אצלך - לתלמיד שאיתו נכנסים ב'המסך שלי כתלמיד'. כשמוכן, פותחים לכולם.",
  featMineInfo: "פתוח עכשיו רק אצלך. אחרי שבדקת, אפשר לפתוח לכולם מכאן.",
  featStMe: "רק אצלך",
  featStAll: "פתוח לכולם",
  featOpen: "לפתוח לכולם",
  featClose: "להחזיר רק אצלי",
  featErr: "לא הצלחנו לעדכן. כדאי לנסות שוב.",
  featTm3: "שלוש דקות לפחות",
  featTm3dAll: "שלוש דקות - התראה לכולם על הזוכה היומי",
  featTm3Smart: "שלוש דקות - מערכת חכמה שמזהה לימוד",
  featTm3dAd: "שלוש דקות - המודעה היומית של הזוכה",
  featCafLs: "שיעורי ההפסקה בלפיד",
  /* מצב הכרעה (hkr.js, 25.12): מעבר על הנקודות הפתוחות של הכותבים בתוך הדף. */
  hkrTitle: 'מצב הכרעה',
  hkrLoading: 'טוען את הנקודות…',
  hkrPrev: 'הנקודה הקודמת',
  hkrNext: 'הנקודה הבאה',
  hkrPos: '{i} מתוך {n}',
  hkrSeg: 'קטע {n}',
  hkrBackSeg: 'חזרה לקטע של הנקודה',
  hkrLeft: 'נשארו {n} פתוחות',
  hkrFlt: 'סינון',
  hkrOpenP: 'פתיחת החלונית',
  hkrMinP: 'כיווץ החלונית',
  hkrFltMas: 'מסכת',
  hkrFltDaf: 'דף',
  hkrFltKind: 'סוג',
  hkrFltShow: 'להציג',
  hkrFltAll: 'הכול',
  hkrKindOpen: 'נקודה פתוחה',
  hkrKindSoft: 'מקום שרוכך',
  hkrShowOpen: 'רק מה שעוד פתוח',
  hkrShowAll: 'גם מה שהוכרע',
  hkrNone: 'אין נקודות פתוחות בסינון הזה.',
  hkrNoPts: 'עוד אין נקודות לבדיקה.',
  hkrByLamdan: 'מהלמדן',
  hkrByWriter: 'מכותב הפירוש',
  hkrDoneLbl: '✓ הוכרע',
  hkrEdLbl: '✎ הפירוש נערך',
  hkrRepPh: 'התגובה שלך לכותב',
  hkrTpLbl: '✓ טיפלתי',
  hkrTpOrig: 'ההערה שלך',
  hkrSave: 'שמירת התגובה',
  hkrDone: '✓ הוכרע',
  hkrUndo: 'להחזיר לפתוח',
  hkrEdit: '✎ עריכת הפירוש',
  hkrEditDone: '✓ סיום עריכה',
  hkrRo: 'תצוגה בלבד. תגובה, הכרעה ועריכה - ממכשיר הניהול.',
  hkrSaving: 'שומר…',
  hkrSaved: 'נשמר ✓',
  hkrFail: 'לא נשמר - נסו שוב.',
  hkrMoving: 'עובר לדף של הנקודה…',
  hkrEntry: 'מצב הכרעה',
  hkrEntryN: '{n} פתוחות',
  hkrEntryDone: 'הכל הוכרע',
  hkrEntryNone: 'אין נקודות בדף',
  /* הערה חופשית על קטע בלי נקודה (8.99.938) */
  hkrFreePh: 'הערה שלך על הקטע או על האיור',
  hkrFreeSave: 'שמירת ההערה',
  hkrUnsv: 'עוד לא הועלו לגיליון: הערות בקטעים {list}',
  hkrUpAll: '⬆ להעלות הכל',
  featNoMe: "התלמיד הזה לא נמצא ברשימת הלומדים, ולכן הפיצ'רים לא נפתחו אצלו.",
  /* ההודעה המלאה בתוך האפליקציה — הכפתור שסוגר אותה. ראו inbox.js. */
  inboxOk:   'מעולה ✓',
  /* הכפתור שנלחץ, בזמן שהפעולה ממתינה (במקום חלון אישור). ראו SureThen. */
  sureUndo:  'ביטול · {n}',
  /* מתג, ולא שני כרטיסים. זו שאלת כן/לא, וכרטיסים גדולים עשו
     ממנה החלטה — הכבידו על עמוד שכל מטרתו לא להכביד. */
  s2:        'האם תרצו לרכוש גמרות?',
  wantSub:   'נבצע רכישה מרוכזת במחיר מוזל. ' +
             'ניתן להזמין עד יום הכיפורים.',
  /* המועד האחרון. חייב להופיע כתאריך: "עד סוף אלול" מחייב כל
     ראש חטיבה לחשב, ומי שמחשב דוחה. {date} מגיע מההגדרות. */
  /* **הסוגריים המסולסלים הם תבנית ולא טקסט.** בניהול הוקלד
     "עד ראש השנה {10.9.2026}" — ו-{10.9.2026} אינו משתנה מוכר,
     ולכן הוא הוצג על המסך כמו שהוא, סוגריים ועוד. כאן נשאר
     הנוסח בלי הסוגריים; מי שרוצה שהתאריך יופיע מעצמו יכתוב
     {date}, והוא נמשך מההגדרה. */
  orderBy:   'אפשר להזמין עד יום הכיפורים.',
  s3:        'כמה זה עולה לכם?',
  s4:        'מי אתם?',
  hint:      'בשלב זה אנחנו מבקשים הערכה כללית, כדי שנוכל להתארגן, ' +
             'ללא התחייבות.',
  twoM:      'בתוכנית יש שתי מסכתות לבחירה: מגילה ותענית. ' +
             'ניתן גם לשלב ביניהם.',
  savedNote: 'הטופס מלא מהרשמה קודמת ששלחתם מהמכשיר הזה',
  savedGo:   'לעדכון הפרטים',
  savedNew:  'התחלה מחדש',
  instLabel: 'בחרו את הישיבה',
  /* "ישיבה אחרת" — אין לה אזור ניהול ואין שם בקשה אישית, ולכן
     השם והטלפון נשאלים כאן. בלעדיהם ההרשמה אינה נשלחת. */
  otherWho:  'השם שלך',
  otherPh:   'הטלפון שלך',
  otherNeed: 'נא למלא שם וטלפון - כדי שנדע מי נרשם.',
  /* תקרת הכמות לכל סוג גמרא (REG_QTY_MAX ב-index.html). {n} — התקרה. */
  qtyMax:    'אפשר להזמין עד {n} גמרות מכל סוג.',
  /* שם ומספר אינם נשאלים עוד בהרשמה — הם אצלנו ממילא.
     המפתחות נשארים כדי שפרסום ישן לא יישבר על מפתח חסר. */
  whoLabel:  'ראש החטיבה',
  phoneLabel:'הטלפון שלו',
  send:      'שליחת ההרשמה',
  update:    'עדכון ההרשמה',
  /* **הכפתור עצמו מתחלף.** קודם נפתחה מתחתיו תיבה שאמרה
     "ההרשמה נשלחה", ולידה כפתור שליחה שנראה כאילו לא נלחץ —
     שני מסרים סותרים באותו מסך. */
  sent:      'ההרשמה נשלחה ✓',
  done:      'ההרשמה נשלחה.',

  /* ---- באייפון: קודם מתקינים, ואז ממלאים ----
     המסך הזה מוצג במקום הטופס לכל אייפון שטרם התקין. ראו
     `regPreNeeded` ב-index.html.

     **בלי כותרת ובלי הסבר.** עמדו כאן "קודם נוסיף את
     האפליקציה למסך הבית" ופסקה שהסבירה למה אחסון האייפון
     נפרד מספארי. "תן לבן אדם הוראה ישירה, הוא סומך עליך —
     מה אתה צריך להסביר לו למה עשית מה שעשית." המדריך פותח
     בהוראה הראשונה, וזהו. */
  preSkip:   'להירשם בלי להתקין',
  preSkipSub:'(פחות מומלץ, השימוש פחות נוח)',
  preCopy:   'העתקת הקישור',
  /* הישיבה כבר רשומה, והמכשיר הזה אינו זה שנרשם. */
  regDup:    'הישיבה כבר רשומה. ההרשמה הזו תעדכן את הפרטים, ' +
             'והקישור ללוח נשאר זה שכבר נשלח לצוות.',
  /* {n} = הכמות הנדרשת · {name} = שם המהדורה */
  cond:      'המחיר המסובסד מותנה בכך שנגיע ל־<b>{n} הזמנות</b> של ' +
             '{name}. <em>אל דאגה, בעזרת ה׳ נגיע לכך!</em>',
  saving:    'חסכון של {sum} מול המחיר הרגיל',

  /* --- שני העיגולים והרשימה שמתחתיהם ---
     מותר בהם <br>.  {n} = המספר · {mas} = המסכת של אשתקד.

     הנוסח כאן הוא של תשפ"ו בכוונה. כל עוד הישיבות לא אישרו
     רשמית אי אפשר לכתוב שהן כבר בתוכנית השנה, ומה שכן אפשר
     לומר — ונכון לומר — הוא שהן היו בה אשתקד. כשיאשרו, בניהול
     ← מוסדות יש מתג שמחליף גם את המקור וגם את שתי השורות. */
  ringStuNow:   'תלמידים<br>בתוכנית ב{year}',
  ringInstLast: 'ישיבות היו<br>בתוכנית תשפ"ו',
  ringInstNow:  'ישיבות כבר<br>בתוכנית תשפ"ז',
  inTitleLast:  'הישיבות שהשתתפו',
  inTitleNow:   'מי כבר בפנים',
  inOpen:       'ועוד {n} מקומות פתוחים',
  inNote:       'הרשימה מתעדכנת בכל הרשת - כל ישיבה שנרשמת מופיעה כאן.',

  /* --- הערכת מספר התלמידים ---
     נשאלת מיד אחרי רצועת "למי מתאים" ולפני הגמרות. זו שאלת
     השתתפות ולא שאלת רכישה, ולכן היא לא יושבת בתוך ההזמנה. */
  sizeLabel: 'לכמה תלמידים אתם מכוונים?',
  /* היעד הארצי. שורה נפרדת ובמשקל מלא ולא בתוך ההסבר האפור —
     זה המספר שקובע באיזה גובה נכתב המספר שמתחתיו, ובגופן של
     הערת שוליים הוא פשוט לא נקרא. ריק = לא מוצג. */
  sizeAim:   'השנה מכוונים ל־2000 לומדים ברשת כולה.',
  sizeHint:  'אחרי ההרשמה נשלח לכם קישור הצטרפות אותו תוכלו לשלוח ' +
             'לתלמידים ולהורים, ומשם יגיע המספר המדויק.',
  sizeUnit:  'תלמידים',

  /* --- המסכת שהישיבה לומדת --- */
  masLabel:  'לחצו על המסכת שתלמדו',
  masHint:   'ניתן לבחור בשתיהן',

  /* --- הקישור שראש החטיבה מקבל בסיום ההרשמה ---
     זה מה שהופך את ההרשמה מטופס להתחלה: הוא שולח, ומיד חוזר
     אליו כלי. {inst} שם הישיבה · {url} הקישור עצמו.

     `linkWa` הוא ההודעה שההורים באמת קוראים, ולכן היא כתובה
     כדי שאפשר יהיה להעביר אותה הלאה כמו שהיא. */
  linkTitle: 'הקישור של {inst}',
  linkNote:  'שלחו אותו לקבוצות הכיתה ולהורים. כל מי שנכנס דרכו ' +
             'נרשם אליכם - תלמיד שלומד לבד, חבורה, או אבא ובן שלומדים יחד.',
  /* ההודעה לתלמידים — הנוסח של אחיאסף, כמו שהוא.
     החתימה: כשיש ישיבה — "צוות {inst}". כשהקישור כללי (עמוד
     הקישורים, הקישורים הכלליים בניהול) השורה הזו יורדת, ונשאר
     "באהבה," פתוח, שכל שולח יוסיף את שמו. */
  linkWa:    'בנים יקרים,\n\n' +
             'מוזמנים להכיר את *הדף האינטראקטיבי* 📱\n\n' +
             'דרך חדשה ומהנה ללימוד גמרא בזמנכם הפנוי 📖\n\n' +
             'אפליקציה שהופכת את לימוד מסכתות תענית ומגילה למשימה שכל אחד יכול לצלוח 💪\n\n' +
             '🎁 בכל שבוע מגרילים פרסים בין המשתתפים!\n\n' +
             'להצטרפות כנסו:\n{url}\n\n' +
             'באהבה,\nצוות {inst}',
  /* --- ההודעה להורים ---
     נשלחת לקבוצות הורים, לצד הפלייר. אותה חתימה: "צוות {inst}"
     כשנשלחת מישיבה, ופתוחה כשהקישור כללי. */
  dadWa:     'הורים יקרים,\n\n' +
             'מוזמנים להכיר את *הדף השבועי* 📖\n\n' +
             'דרך חדשה ומהנה ללימוד גמרא בערבים עם הבן 🌙\n\n' +
             'אנחנו יודעים כמה מחבר ומקרב לימוד של אבא ובן 🤝\n\n' +
             'האפליקציה הופכת את לימוד מסכת תענית או מגילה למשימה מהנה שכל אחד יכול לצלוח 💪\n\n' +
             'מתחילים בבראשית ומסיימים בשבועות, וחוגגים יחד עם הבן 🍷\n\n' +
             'להצטרפות כנסו:\n{url}\n\n' +
             'באהבה,\nצוות {inst}',
  linkWaBtn: 'שליחה בוואטסאפ',
  linkCopy:  'העתקת הקישור',
  linkCopied:'הקישור הועתק',
  /* השורה הירוקה שנשארת רגע אחרי שגרסה חדשה נכנסה מעצמה. */
  updated:   'האפליקציה עודכנה',
  /* רק בגרסה שמסומנת כתיקון קריטי (UPD_CRITICAL). */
  updCrit:   'יש עדכון חשוב - לחצו כאן',
  linkAgain: 'הקישור להצטרפות של התלמידים',

  /* --- הקישור השני: לצוות ---
     שני קישורים שנראים דומה הם הזמנה לטעות, והטעות כאן היא
     חד־כיוונית: קישור הצוות שנשלח בטעות לקבוצת כיתה אי אפשר
     להחזיר. לכן הם לא יושבים זה לצד זה כשווים — לכל אחד צבע
     משלו, כותרת שאומרת למי הוא, ומשפט אחד שאומר למי הוא לא. */
  teamTitle: 'קישור לצוות',
  teamNote:  'כאן תוכלו לראות אילו תלמידים לומדים, ולעודד אותם. ' +
             'העבירו את הקישור הזה לצוות שלכם. שימו לב - לא לשלוח לתלמידים.',
  /* נשלח לר"מים ולראשי חטיבות. מוביל לעמוד הצוות — שמכיל את
     הלוח, ולכן ההודעה אומרת גם מה עוד יש שם. */
  teamWa:    '*הדף השבועי של בני עקיבא · {inst}*\n\n' +
             'דף גמרא אחד בשבוע, ומסכת שלמה עד סוף השנה.\n\n' +
             'בעמוד הזה: מה התוכנית, מה כדאי לעשות איתה, ' +
             'הדף של השבוע לפתיחה בכיתה, והלוח שלכם - מי הצטרף ' +
             'ומי למד.\n\n' +
             'לצוות בלבד - לא לשלוח לתלמידים:\n{url}',
  teamWaBtn: 'שליחת הקישור לצוות',

  /* אחרי שהרכז אימת איש צוות — נשלחת מהניהול. {name} שם פרטי, {inst} הישיבה. */
  accWa:     'שלום {name}, אימתנו את פרטיך. רשימת התלמידים של {inst} פתוחה עכשיו ' +
             'באזור הניהול האישי שבאפליקציה "הדף השבועי", וממנו אפשר גם לשלוח להם הודעות.',
  /* ההתראה שאיש הצוות מקבל ברגע שהרכז לוחץ "אישור". {inst} הישיבה. */
  accOkT:    'אושרת - רשימת התלמידים פתוחה',
  accOkB:    'התלמידים של {inst} מחכים לך באזור הניהול האישי. אפשר כבר לשלוח להם הודעות.',
  /* לפני האימות, כשיש טלפון — הרכז פונה כדי לזהות. {name} שם פרטי, {inst} הישיבה. */
  accIdWa:   'שלום {name}, כאן הדף השבועי של בני עקיבא. קיבלנו בקשה לגישה לרשימת ' +
             'התלמידים של {inst} - רק לוודא שזה אתה, ונפתח לך אותה.',
  /* לפני האימות, כשאין טלפון — הרכז שולח (לקבוצה או לאדם) קישור
     שמבקש את המספר. {inst} הישיבה · {url} הקישור. */
  accPhWa:   'שלום, כאן הדף השבועי של בני עקיבא. כדי לפתוח את רשימת התלמידים של ' +
             '{inst} אנחנו צריכים לאמת את מספר הטלפון שלך. ' +
             'אפשר להשלים אותו באזור הניהול האישי שבאפליקציה, או כאן:\n{url}',
  /* --- ההודעה שנשלחת לראשי החטיבות אחד־אחד ---
     לא לקבוצה: הודעה שנפתחת ב"הרב ישראל היקר" ויוצאת מאותו
     מספר לכולם היא הודעה שאיש לא עונה לה. במוקד השיחות יש שם
     וטלפון לכל אחד, ולכן כל שליחה היא פנייה אישית באמת.

     {name}  השם הפרטי, כפי שהוא ברשימת אנשי הקשר
     {greet} בוקר טוב · צהריים טובים · ערב טוב, לפי השעה עכשיו
     {inst}  שם הישיבה שלו
     {url}   הקישור לאפליקציה, פתוח כבר על הישיבה שלו */
  blastWa:   '*"הדף השבועי של רשת בני עקיבא"* (מסע בר מצווה)\n\n' +
             '*הרב {name} היקר, {greet}*,\n' +
             'זה אחיאסף.\n\n' +
             'אני אוביל השנה בעזרת ה\' את תוכנית "הדף השבועי של ' +
             'רשת בני עקיבא".\n\n' +
             '*לקראת הזום שיתקיים מחר*, בין השעות 11:00-11:30\n' +
             'עם אלחנן והרב פלטי,\n\n' +
             '*אשמח לדעת האם יש שאלות או הבהרות* שהיית רוצה ' +
             'שנתייחס אליהם בזום.\n\n' +
             'בנוסף,\n' +
             '*מצורפת האפליקציה,* בה גם ניתן להזמין גמרות ושננתם ' +
             'בהנחה משמעותית לתלמידים.\n' +
             '*אשמח מאוד אם תוכל כעת להיכנס לאפליקציה ולהצטרף* ' +
             'ע"י לחיצה על כפתור ההצטרפות (מלבן צהוב במרכז).\n\n' +
             '{url}\n\n' +
             '*ההצטרפות תאפשר לך*:\n' +
             '- *להזמין* גמרות בהנחה משמעותית.\n' +
             '- *לקבל* תמונת מצב של התלמידים שהצטרפו.\n' +
             '- *לשלוח* הודעות אישיות לתלמידים דרכה.\n\n' +
             '*אני לרשותכם לכל שאלה*,\n' +
             'אחיאסף',
  teamCopy:  'העתקת הקישור לצוות',
  kidsWaBtn: 'שליחת הקישור לתלמידים',
  kidsCopy:  'העתקת הקישור לתלמידים',
  kidsTitle: 'קישור לתלמידים',

  /* --- ההודעה שראש החטיבה שולח לקבוצות ---
     המספרים של הישיבה שלו, ולא של התוכנית. "שבעה סיימו השבוע"
     בקבוצה של הכיתה עושה יותר מכל קריאה להצטרף, כי הוא מדבר על
     מי שנמצא שם.

     {inst} · {daf} · {n} מצטרפים · {did} סיימו השבוע ·
     {dads} אבות ובנים · {url} קישור ההצטרפות. */
  groupBtn: 'הודעה לקבוצה',
  /* אחרי שהתחילו — המספרים הם ההודעה. "{did} כבר סיימו" בקבוצת
     כיתה עושה יותר מכל קריאה להצטרף, כי הוא מדבר על מי שנמצא שם. */
  groupWa:  '*הדף השבועי · {inst}*\n\n' +
            'השבוע לומדים דף {daf}.\n' +
            '{did} מתוך {n} כבר סיימו אותו.\n\n' +
            'עוד לא התחלת? דף אחד בשבוע, וזה הכל - ' +
            'לבד, בחברותא, או בבית עם אבא:\n{url}',
  /* לפני שהלימוד התחיל אין עדיין מה לדווח, ולכן ההודעה היא
     ההזמנה עצמה — ורק מספר אחד, כדי שיהיה ברור שלא הוא הראשון. */
  groupWaPre: '*השנה אתה מסיים מסכת.*\n\n' +
            'דף אחד בשבוע. זה הכל.\n\n' +
            'מתחילים בפרשת בראשית, ומסיימים בחגיגת סיום לפני שבועות.\n\n' +
            '*ואיך לומדים?*\n' +
            'איך שבא לך - בקבוצה, בחברותא, בבית עם אבא או אח גדול, או לבד.\n\n' +
            '{n} כבר נרשמו מ{inst}. הדף נפתח בטלפון קטע אחר קטע, ' +
            'עם הביאור לצידו:\n{url}',
  linkStep1: '1 · לשלוח לתלמידים',
  /* ============================================================
     השלב שהוחזר: הקישור לר"מים.
     ============================================================
     הוא ירד מכאן פעם, בטענה שמי שנרשם כבר מקבל את הלוח באותו
     מכשיר. זה נכון לגביו — ולא לגבי מה שהוא בא לעשות כאן:
     להעביר לכל הר"מים את הקישור *שלהם*. אלה שני דברים שונים,
     ולכן הוא חזר, עם הניסוח הנכון. */
  linkStep2: '2 · לשלוח לר"מים',
  /* בכרטיס הלוח אין "שלב 1" ו"שלב 3", ולכן אין כאן מספר —
     מספר בודד הוא שאלה על מה שלפניו. */
  /* "מה שראש החטיבה רואה מיד אחרי ההרשמה" (thanksH/Body/Go/How) ירד
     ב-8.99.195: השליחה לר"מים עברה לסוף התהליך — כרטיס "שליחת
     הקישור" באזור הניהול (PANEL.shr*). הנוסח שאחיאסף הכתיב —
     `git show 11c107a:data.js`, חפשו thanksBody. */
  /* ============================================================
     מה שקורה אחרי הלחיצה — ונאמר לפניה.
     ============================================================
     קישור וואטסאפ בלי נמען פותח את וואטסאפ עם ההודעה מוכנה
     **ועוצר על בורר אנשי הקשר**. מי שלא מכיר את זה רואה
     שוואטסאפ נפתח ו"לא קרה כלום", סוגר, ומניח שהכפתור שבור.
     המשפט הזה הוא ההבדל בין כפתור שעובד לכפתור ששבר אמון. */
  waHow:     'וואטסאפ ייפתח עם ההודעה מוכנה - ואז בחרו למי לשלוח: ' +
             'קבוצת הר״מים, או אנשי קשר.',
  waHowKids: 'וואטסאפ ייפתח עם ההודעה מוכנה - ואז בחרו למי לשלוח: ' +
             'קבוצת הכיתה, או אנשי קשר.',
  /* הלוח. אחרון בסדר בכוונה: השניים הראשונים הם מה שהוא עושה
     עכשיו, והוא מה שנפתח מחר — ואז הוא כבר יהיה מלא. */
  linkStep3: '3 · המצב אצלכם',
  boardBtn:  'פתיחת הלוח ←',
  boardNote: 'שמרו את הקישור - כאן תראו כמה הצטרפו וכמה למדו. ' +
             'גם הקישור לתלמידים נמצא שם, כדי שתצטרכו לזכור אחד בלבד.',

  /* --- הערה מעל הגמרות ---
     ריקה בכוונה. הכותרת "אם תרצו לרכוש גמרות" כבר אומרת שאין
     כאן חובה, ופסקה שמסבירה את זה שוב רק מאריכה. השדה קיים
     כדי שאפשר יהיה להוסיף משפט כשיהיה בו צורך; כשהוא ריק —
     הוא לא מוצג כלל. */
  orderNote: '',

  /* --- העמוד הראשי ---
     {mas} המסכת · {n} מספר · {offer} מה שמוצע כרגע.  */
  ctaBtn:      'להצטרפות לחצו',
  /* מתחת לכפתור, רק במכשיר שאין בו סימן של איש צוות — כדי
     שתלמיד לא יירשם כאן כצוות. ריק = לא מוצג. */
  stuHint:     'ההרשמה כאן היא לצוות הישיבה. תלמיד או הורה?',
  stuHintGo:   'ההצטרפות שלכם כאן ←',
  ctaSub:      'דקה אחת · {offer}',
  ctaSubAgain: 'אם כבר שלחתם הרשמה - אפשר לעדכן אותה',
  trackCap:    'המסלול השנתי - מסכת {mas}',
  trackNote:   'דף בשבוע - וסיום המסכת בא׳ סיוון ←',
  /* "המסלול שלך" — כשהתלמיד כבר התחיל את הדף של השבוע. {mas} המסכת · {d} הדף */
  myCap:       'המסלול שלך - מסכת {mas}',
  myWeek:      'השבוע: דף {d}',
  myRaf:       'אתה בתוך ההגרלה השבועית',
  /* הכפתור הלבן — הדף. הקטן — המצגת. המשולש נשאר עם המצגת,
     כי הוא הסמל שכולם מזהים כ"תנגן". */
  deckGo:      'פתיחת הדף',
  deckAlt:     '▶ מצגת',
  weekGo:      'לדף ולחומרי הלימוד',
  trackBtn:    'המסלול',
  /* שבוע בלי דף בלוח (8.99.680) — הבאנר הכחול בבית. {n} = שם השבוע (OFF_NAMES), {d} = דף, {p} = פרשה. */
  offH:        'שבוע {n} - עצירת רענון!',
  offH0:       'שבוע חופשי - עצירת רענון!',
  offArtHnk:   'חג אורים שמח',
  offP:        'השבוע הוא שלך: לחזור, להשלים, או לנוח.',
  offFill:     'להשלים את דף {d}',
  offRev:      'לחזור על דף {d}',
  offRest1:    'רוצה לנוח? גם זה בסדר. בשבוע הבא - דף {d}, פרשת {p}.',
  offRestL:    'רוצה לנוח? גם זה בסדר. חוזרים בפרשת {p} - דף {d}.',
  offGuestH:   'שבוע {n} - הזמן הכי טוב להצטרף',
  offGuestH0:  'שבוע חופשי - הזמן הכי טוב להצטרף',
  offGuestP:   'מתחילים מדף {d}.',
  offGuestGo:  'אני מצטרף',
  deckSoon:    'המצגת לשבוע זה בהכנה',
  /* הדף האינטראקטיבי מוכן דף־דף, ולא לכל המסכת בבת אחת.
     לדף שעוד לא סומן בסטודיו לא מוצג כפתור שיוביל למסך ריק —
     מוצגת השורה הזו. ראו `paintInter` ב-index.html. */
  interSoon:   'הדף האינטראקטיבי לדף הזה ייפתח בהמשך',

  /* ============================================================
     ההודעה לתלמיד שנתקע בהתקנה.
     ============================================================
     נשלחת מרשימת "מי נתקע" שבניהול, בלחיצה על "וואטסאפ".

     היא הייתה שאלון: מה לחצת, מה הופיע, שלח צילום מסך. זה
     היה נכון כל עוד לא ידענו מה נשבר — ועכשיו יודעים. רוב
     הרשימה היא אייפון אחד ואותה תקלה אחת: חתימת הדפדפן של
     אפל קפואה על 18, המדריך הסיק "אייפון ישן", וההוראה
     הראשונה הצביעה על סמל שלא קיים במכשירים החדשים. מי
     שנשאל שלוש שאלות במקום לקבל תשובה עונה פעם אחת ונושר.

     `{name}` — השם הפרטי · `{link}` — קישור ההצטרפות של
     הישיבה שלו · `{dev}` — "אייפון" או "אנדרואיד".
     ============================================================ */
  stuckWa:     'היי {name}! זה אחיאסף, מהדף השבועי.\n' +
               'תיקנתי את הבעיה.\n' +
               'תיכנס שוב לקישור ותנסה, זה ייקח דקה.\n' +
               'תכתוב לי אם עבד.\n\n' +
               '{link}',
  /* התווית והמשפט מעל חלק התלמידים. ניתנים לעריכה כי הם
     משתנים לפי מי שמסתכל: בפלייר לתלמיד "הדף שלך השבוע",
     בפלייר להורים "הדף שלכם השבוע", ובאתר עצמו הנוסח שמדבר
     אל ראש החטיבה. */
  stageTag:    'מה התלמידים יראו',
  stageSub:    'המסך שנפתח אצל התלמיד ואצל מעביר השיעור, בכל שבוע.',
  zoneTag:     'לראשי החטיבות',
  zoneSub:     'הצטרפות לתוכנית והזמנת הגמרות.',

  /* --- האזור של הרכז בישיבה ---
     מופיע רק אצל מי שכבר נרשם. משפט חי נושא את הרגש, ופס אחד
     נושא את המידע — לא תרשים. הפס הוא הדבר שיש בו תנועה: הוא
     מתמלא כל שבוע, וזו התחושה שהלוח אמור לתת.
     {n} מספר · {all} סך הכל · {daf} הדף · {inst} הישיבה */
  /* השם אומר מה זה, לא למי זה. "לרכז התוכנית" הוא תפקיד;
     "מסך הלימוד של הישיבה" הוא הדבר עצמו. */
  coordTag:    'מסך הלימוד של הישיבה',
  coordSub:    'מה קורה אצלכם, שבוע אחרי שבוע.',

  /* הרגע שאחרי ההרשמה. מופיע פעם אחת בלבד — בכניסה הבאה הלוח
     כבר סתם נמצא שם. חגיגיות עדינה: משפט אחד, קו זהב שנמתח,
     והמספר שעולה. בלי קונפטי ובלי קפיצות — זו תוכנית לימוד. */
  /* בלי שם הישיבה — הוא כבר כתוב בתווית שמעל האזור, ופעמיים
     באותו מסך זה לא הדגשה אלא רעש. */
  hailTitle:   'הישיבה בתוכנית',
  hailSub:     'מכאן זה שלכם.',

  /* השורה שמעל כותרת הדף בבאנר. לפני שהשנה מתחילה היא אומרת
     מתי מתחילים, ואחר כך היא מונה שבועות — ולכן היא גם השורה
     שמתעדכנת מעצמה לאורך השנה. */
  stageSoon:   'נפתח בפרשת בראשית',

  cbHero:      '{n} תלמידים',
  cbHeroSub:   'מהישיבה לומדים את הדף השבועי',
  cbBar:       '{n} מתוך {all} סיימו את דף {daf}',
  cbDads:      'אבות ובנים',

  /* אין עדיין מצטרפים, או שהלימוד טרם התחיל — אין מה למדוד,
     ולכן אומרים מה יהיה כאן ולא מציגים אפסים. */
  /* לא "כאן יופיעו נתונים" אלא מה לעשות עכשיו, ובלשון פעילה.
     הודעה גנרית במקום ריק אומרת "עוד לא קרה כלום"; משפט שמבקש
     פעולה אומר "זה תלוי בך". */
  cbEmpty:     'שלחו לתלמידים את הקישור',
  cbEmptySub:  'כל מי שיצטרף יופיע כאן בלוח, לפי שכבה ולפי דרך ' +
               'הלימוד. וכל שבוע מחכה להם חידה.',
  /* לפני שהלימוד מתחיל מוצגת שורת השבוע הראשון בשפת הסימנייה
     — עיגול הדף, הפרשה, והתאריך העברי. בלי משפט שמבטיח מה
     יקרה: יש מסלול שנתי מעוצב, והוא אומר את זה בעצמו. */
  cbSoon:      'מתחילים',
  cbSend:      'שליחת ההזמנה לתלמידים ולהורים',
  /* הכרטיס בעמוד הראשי הוא תקציר. הפירוט — מי לומד, באיזו
     מסגרת, ומי סיים השבוע — יושב בלוח המלא, ולשם מוביל הכפתור
     הזה. וגם קישור הצוות נמצא שם, ולא כאן: הוא נושא קוד, והוא
     צריך לשבת ליד המשפט שאומר למי אסור לשלוח אותו. */
  /* קישור שקט ולא כפתור, ולכן גם הכיתוב קצר: "מסך הלימוד
     המלא · מי לומד ואיך" היה תיאור של יעד, וזה מה שהופך
     קישור למלבן. */
  cbBoard:     'לראות פירוט',
  /* הקישור לצוות ירד מהחזית. ראש חטיבה שנרשם מהטלפון שלו מקבל
     את הלוח באותו מכשיר — אין מה למסור לו. מה שנשאר הוא בדיוק
     מה שהוא כן: דרך לצרף עוד איש צוות, ורשת ביטחון למכשיר
     חדש. */
  teamAlso:    'עוד איש צוות?',
  teamAlsoSub: 'הקישור הזה פותח אצלו את עמוד הצוות - ובתוכו הלוח ' +
               'הזה. שלחו רק למי שאתם רוצים שיראה.',
  /* ההצטרפות נקלטה, אבל קוד הגישה של הישיבה כבר שייך למי
     שנרשם ראשון. אין כאן כישלון — יש חסר, ואומרים אותו. */
  cbNote:      'חזקו ואמצו!',
  /* שחזור במכשיר חדש. הלוח מציג מספרים ציבוריים בלבד, ולכן אין
     כאן מה לשמור מפני מי שיבחר ישיבה שאינה שלו. */
  cbBack:      'כבר נרשמתם, והלוח נעלם? בחרו את הישיבה שלכם',

  /* --- ההצעה שבשורה שמתחת לכפתור ---
     נבחרת לפי מצב המחירים: אחיד לכולן, טווח, מהדורה אחת, או
     בלי הנחה כלל.  {p} מחיר · {list} מחיר רגיל · {name} מהדורה */
  offerAll:  'הגמרות במחיר מוזל, {p} במקום {list}',
  offerFrom: 'הגמרות במחיר מוזל, החל מ־{p} במקום {list}',
  offerOne:  '{name} במחיר מוזל, {p} במקום {list}',
  offerNone: 'הזמנה מרוכזת לכל הישיבה',

  /* ---- /hagrala — עמוד הקידום של ההגרלה, לפני שיש זוכים ----
     נפתח מהודעת הקידום. התמונה עצמה קבועה (promo/hagrala.jpg);
     שתי ההסתייגויות הן מלל חי מתחתיה. */
  hagAlt:    'הגרלה! אפשרות בחירה בין הפרסים הבאים: ארוחת ילדים בבורגרנץ\', קפה ומאפה ליחיד במאפה נאמן, פרצל קלאסי במיסטר פרצלס, פיצה משפחתית ותוספת בפיצה סטורי, וספר דיגיטלי בסטימצקי',
  hagNote:   'ייתכנו שינויים באפשרויות הפרס בהתאם למלאי ולזמינות אצל הספק.',
  hagIllus:  'התמונות להמחשה בלבד.',
  /* /hagrala אחרי פרסום — התוצאות */
  hagWinH: 'יש זוכים בהגרלה!',
  hagMine: 'הזוכה מ{inst}',
  /* לזוכה — בלי "זכית!" בפתיחה: התמונה כבר אומרת */
  hagMeCall: 'ניצור איתך קשר במהלך השבוע בנוגע לפרס.',
  /* הכפתור ללימוד, מתחת ל"לא זכית?..." */
  hagGoWeek: 'ללימוד של השבוע',
  hagOthers: 'שאר הזוכים',
  /* כשאין זוכה מהמוסד של הקורא — הרשימה כולה */
  hagAllWin: 'רשימת הזוכים',
  hagHidden: 'העמוד הזה אינו פתוח כרגע.',
  /* ---- בחירת הפרס — לזוכה (ולהורה: "הבן שלך זכה") ----
     בעמוד ההגרלה ובבאנר בבית. {name} — שם הבן. {due} — עד מתי. {p} — הפרס. */
  przH:      'בחר את הפרס שלך',
  przHDad:   'בחרו את הפרס של {name}',
  przKidH:   '{name} זכה בהגרלה!',
  przDue:    'יש לבחור עד {due}.',
  przDueDad: 'יש לבחור עד {due}.',
  przAsk:    'לבחור ב{p}?\n\nשימו לב: אחרי הבחירה אין אפשרות להחליף פרס.',
  przFail:   'הבחירה לא נשמרה. בדקו את החיבור ונסו שוב.',
  przMine:   'הפרס שלך',
  przMineDad: 'הפרס של {name}',
  przSoon:   'הפרס שלך יגיע בקרוב',
  przSoonDad: 'הפרס של {name} יגיע בקרוב',
  przAuto:   'לא נבחר פרס בזמן, והמערכת הגרילה אותו.',
  przArr:    'הפרס הגיע!',
  przNote:   'התמונות להמחשה בלבד - תמונות מקור אמיתיות של הרשתות, לא התחייבות להגשה המדויקת.',
  /* חמשת הפרסים — שם ורשת. התמונות קבועות (promo/prz-*.jpg). */
  przN_burger: 'ארוחת ילדים',      przS_burger: 'בורגרנץ\'',
  przN_maafe:  'קפה ומאפה ליחיד',  przS_maafe:  'מאפה נאמן',
  przN_pretzel: 'פרצל קלאסי מתוק סוכר קינמון', przS_pretzel: 'מיסטר פרצלס',
  przN_pizza:  'פיצה משפחתית + תוספת', przS_pizza: 'פיצה סטורי',
  przN_book:   'ספר דיגיטלי',      przS_book:   'סטימצקי',
  /* שובר לשולחן הזוכה בחבר מביא חבר בלבד (8.99.561) — לא בבחירת הפרס. */
  przN_meal4:  'ארוחה לארבעה',     przS_meal4:  'בורגרנץ\'',
  /* פרסי מבצע "שלוש דקות" (אחיאסף 27.12) - לזוכי ההגרלה היומית והשבועית. השם כפי שאחיאסף כתב; בלי מחירים.
     האיורים - promo/prz-<מפתח>.jpg (מה-PDF שלו). przX_ - שורה נוספת בכרטיס (ריק - בלי). */
  przS_jetlak: 'ג\'טלק',     przN_jetlak: 'חצי ליטר גלידה ושני ופלים',
  przS_golda: 'גולדה',       przN_golda: 'קילו גלידה ושלושה רטבים',   przX_golda: 'למימוש בסניף כשר בלבד',
  przS_pikabook: 'פיקאבוק',  przN_pikabook: 'אלבום תמונות ריבועי קטן',
  przS_shemesh: 'פיצה שמש',  przN_shemesh: 'פיצה משפחתית, לחם שום ושתי פחיות',
  przS_stbook: 'סטימצקי',    przN_stbook: 'ספר מתוך ספרי המבצע המרכזי',
  przBooks: 'אילו ספרים יש',
  /* אין עמוד רשמי ל"ספרי המבצע המרכזי" - עמוד המבצעים של סטימצקי (לא בדיוק אותו מבחר). */
  przBooksUrl: 'https://www.steimatzky.co.il/sale',
  przNoteTm3: 'התמונות להמחשה בלבד.',
  przNoneTm3: 'הפרסים בדרך - כשיהיה אפשר לבחור, הם יופיעו כאן.',
  /* הבאנר בבית — לזוכה עד שהפרס נמסר */
  przBanWin: '🎉 זכית בהגרלה! לבחירת פרס',
  przBanDad: '🎉 {name} זכה בהגרלה! לבחירת פרס',
  przBanSoon: '🎁 הפרס שלך יגיע בקרוב',
  przBanSoonDad: '🎁 הפרס של {name} יגיע בקרוב',
  przBanArr: '🎁 לקבלת הפרס לחץ',
  /* ---- שוברי זכייה (8.99.471) — בחירה סופית, השובר מיד, ו"השוברים שלי" ----
     {p} — הפרס. {n} — ימים. {name} — שם הבן (להורה). */
  vchSoldOut: 'אזל זמנית',
  vchAskH:   'בחרת: {p}',
  vchAskP:   'הבחירה סופית - לא ניתן לחזור אחורה',
  vchYes:    'מאשר, זה סופי ✓',
  vchNo:     'עוד לא',
  vchOut:    'הפרס הזה אזל זה עתה. אפשר לבחור פרס אחר.',
  vchH:      'השובר שלך',
  vchHDad:   'השובר של {name}',
  vchGo:     'פתיחת קישור מימוש',
  vchDays:   'נשארו עוד {n} ימים למימוש',
  vchDays1:  'נשאר עוד יום אחד למימוש',
  vchDays0:  'היום היום האחרון למימוש',
  vchExp:    'פג תוקף',
  vchUsedL:  'מומש',
  vchUsedBtn: 'מימשתי',
  /* 8.99.704 — מסך השובר: הקוד בגדול, התמונה, התוקף, ופרטים נוספים מ-HappyGift (בלחיצה). */
  vchCodeL:  'הקוד למימוש - מציגים אותו בקופה',
  vchUntil:  'בתוקף עד {d}',
  vchMore:   'פרטים נוספים',
  vchAbout:  'על השובר',
  vchHowL:   'איך מממשים',
  vchWhereL: 'איפה מממשים',
  vchSmallL: 'תנאים',
  vchMineH:  'השוברים שלי',
  /* "לצפייה בשובר" (8.99.485): הכפתור הקבוע בבית ובפופאפ; הפופאפ — בכניסה, עד שנרשמה צפייה. */
  vchSee:    'לצפייה בשובר',
  vchPopH:   'מזל טוב, קיבלת שובר!',
  /* 8.99.568 — חלון בכניסה לזוכה שעוד לא בחר פרס (ריק = לא מוצג). */
  przPopH:   'מזל טוב, זכית בהגרלה! 🎉',
  przPopBtn: 'לבחירת הפרס',
  /* ---- /zochim — הקישור הציבורי לזוכים, לקבוצות וואטסאפ ----
     ההגרלה האחרונה למעלה, הכפתור להצטרפות מיד אחריה, ומתחת
     הזוכים בהגרלות הקודמות. הכותרת — שורת השבוע מהלוח (פרשה, תאריך
     עברי, הדף); zchDay רק כשאין לה שורה. {d} — יום הפרסום ("19.10"). */
  zchAlt:    'יש זוכים בהגרלה!',
  zchDay:    'הגרלת {d}',
  zchJoin:   'להצטרפות לדף השבועי',
  zchPrev:   'ובשבועות הקודמים...',
  zchNone:   'עוד לא פורסמו זוכים.',
  zchErr:    'לא הצלחנו לטעון את רשימת הזוכים. נסו שוב בעוד רגע.',
  zchNoWin:  'לא היו זוכים בהגרלה הזו.',
  zchCh:     'השולחן הזוכה · חבר מביא חבר',
  /* תצוגת הרכז (/zochim?r=1, רק במכשיר עם הסיסמה) — ליד כל זוכה: הפרס, מצב השובר, וואטסאפ. */
  vchStNone: 'אין שובר',
  vchStSet:  'שובר שויך',
  /* 8.99.546 — בחר פרס ואין במלאי; השובר מגיע מהמלאי עם התראה (vchGotT/B, {name} = השם הפרטי). */
  vchWait:   'ההזמנה שלך תטופל בקרוב, נא להתאזר בסבלנות',
  /* 8.99.551 — בחירה אוטומטית אחרי חמישי 19:00: "זכית {p}" ({p} = שם הפרס, {name} = השם הפרטי). */
  vchAutoT:  'זכית {p}! 🎉',
  vchAutoB:  '{name}, השובר שלך מחכה באפליקציה',
  /* 8.99.551 — במסך הזוכים לרכז: ראה שזכה. */
  zchSaw:    'ראה שזכה · {t}',
  zchNotSaw: 'עוד לא ראה שזכה',
  /* 8.99.558 — זוכה בלי מנוי להתראות. */
  zchNoPush: 'לא מחובר להתראות',
  /* 8.99.553 — זוכה שעוד לא בחר פרס (במקום "אין שובר"). */
  zchNoPick: 'עוד לא בחר · עד {t}',
  zchNoPick0: 'עוד לא בחר',
  zchWonDaf: 'זכה בדף {d}',
  vchGotT:   'השובר שלך הגיע! 🎉',
  vchGotB:   '{name}, השובר לפרס שבחרת מחכה לך באפליקציה',
  /* "דחוף" בניהול — שוברים לשליחה, והעתקות (8.99.546). */
  hotVch:    'שוברים לשליחה ({n})',
  hotVchWait: 'ממתינים לשובר - אין במלאי ({n})',
  /* הרצה שנייה של הגרלה באותו שבוע שנחסמה (8.99.683) */
  hotDup: 'הגרלה נחסמה - ניסיון להריץ אותה פעם שנייה באותו שבוע',
  hotDupP: 'לא הוגרל שוב ולא נשלחה הודעה לתלמידים.',
  hotDupLine: '{kind} · {sun} · {at} · {who}',
  hotDupWk: 'שבוע {wk}',
  hotDupGo: 'להגרלות שנערכו',
  hotDupOk: 'ראיתי',
  vchCpPh:   'העתקת הטלפון',
  vchCpTx:   'העתקת ההודעה',
  vchCopied: 'הועתק',
  vchNoPh:   'אין טלפון לזוכה',
  vchStSent: '✓ נשלח · {t}',
  /* HappyGift (8.99.679) — הפקת שוברים בניהול ← ההגרלה. */
  hgH: 'HappyGift - הפקת שוברים',
  /* 8.99.704 — ההזמנה האוטומטית */
  hgAutoP: 'אוטומטי: זוכה שבחר פרס ואין לו שובר במלאי - מקבל שובר חדש מ-HappyGift תוך דקות. ארוחה לארבעה אחת תמיד מוכנה לשולחן הזוכה.',
  hgBud: 'יתרה משוערת: {l} ₪ מתוך {t} ₪ (נוצלו {s} ₪)',
  hgBudUnk: '{n} שוברים בלי מחיר ידוע - לא נכללו',
  hgStopH: 'ההזמנה האוטומטית נעצרה: {w}',
  hgResume: 'המשך',
  hgNoBudH: 'אין תקציב ב-HappyGift - לא מוזמנים שוברים חדשים. {m}',
  hgBudAddL: 'הטענה חדשה (₪)',
  hgBudAdd: 'הוספה ליתרה',
  hgRunNow: 'הפעלה עכשיו',
  hgLast: 'ריצה אחרונה: {t}',
  hgRunOk: 'הופעל. הזמנות: {o} · נכנסו למלאי: {s}',
  hgRunNone: 'הופעל - אין זוכה שממתין לשובר.',
  hgP: 'השובר מופק בלי SMS ונשמר כאן. לזוכה הוא מגיע רק אחרי "הכנסה למלאי".',
  hgCoupons: 'טעינת הקופונים מהחשבון',
  hgBusy: 'רגע…',
  hgBusyS: 'השרת עסוק - נסו שוב בעוד רגע',
  hgNoEnv: 'חסרים משתני סביבה ב-Vercel: {list}',
  hgErr: 'לא הצליח: {m}',
  hgCouponsH: 'הקופונים בחשבון ({n})',
  hgLoaded: 'נטען בסכום',
  hgFixed: 'שובר קבוע',
  hgRange: 'טווח: {a}-{b}',
  hgAmtL: 'סכום לטעינה (₪)',
  hgAmtNeed: 'כתבו סכום לטעינה',
  hgOrder: 'הפקת שובר אחד',
  hgListH: 'שוברים שהופקו',
  hgListLoad: 'רענון הרשימה',
  hgNoList: 'עוד לא הופקו שוברים.',
  hgStSent: 'נשלח - אין תשובה עדיין',
  hgStUnk: 'לא ידוע אם הוזמן - לבדוק מול HappyGift',
  hgStErr: 'שגיאה',
  hgStOk: 'הופק - ממתין להכנסה למלאי',
  hgStIn: 'במלאי',
  hgExp: 'בתוקף עד {x}',
  hgOpen: 'פתיחת השובר',
  hgCopy: 'העתקת הקוד',
  hgPrzL: 'לאיזה פרס?',
  hgStockBtn: 'הכנסה למלאי',
  hgRetry: 'ניסיון חוזר (אותו מזהה)',
  hgRetryOld: 'עברו 3 שעות - ניסיון חוזר עלול להזמין פעמיים. לבירור מול HappyGift.',
  hgDone: 'השובר הופק ונשמר.',
  hgNotSaved: 'השובר הופק אבל לא נשמר בגיליון. הקוד: {c}. לחצו "ניסיון חוזר".',
  hgProc: 'HappyGift עדיין מעבד את ההזמנה. נסו שוב בעוד דקה (אותו מזהה).',
  hgUnknown: 'לא התקבלה תשובה. "ניסיון חוזר" עם אותו מזהה לא יזמין פעמיים.',
  hgStocked: 'נכנס למלאי.',
  hgRaw: 'פרטים טכניים',
  vchStWait: 'ממתין לשובר - אין במלאי',
  rafPrzSwap: 'החלפת הפרס…',
  vchStSeen: 'השובר נצפה · {t}',
  vchStUsedZ: 'השובר מומש',
  vchAttach: 'שיוך שובר',
  vchAttOut: 'אין במלאי שובר מהסוג הזה.',
  /* שובר שנמסר ידנית ועוד לא קושר לזכייה (8.99.486) — {c} הקוד. */
  vchStHeld: 'שובר שנמסר: {c} - עוד לא קושר לזכייה',
  vchLinkBtn: 'קישור השובר לזכייה',
  /* --- /reset — התחלה מחדש במכשיר, ומכשיר בדיקה ---
     עמוד לרכז בלבד, ואינו מקושר משום מקום. */
  rstYear:   'שנת {y}',
  /* ---- /hitraot — איך מחזירים את ההתראות ----
     לתלמיד שחסם בטעות או התחרט. נשלח גם בוואטסאפ מהלוח של הרכז. */
  /* הקישור לעמוד הזה — מכל מקום שאומר "ההתראות חסומות". */
  hitLink:   'איך מקבלים הודעות מהאפליקציה? ←',
  /* 8.99.557 — זוכה בלי התראות. */
  przNoT:    'כדי שנעדכן אותך על הפרס - הפעל התראות',
  przNoBtn:  'להפעלת התראות',
  hitT:      'איך מחזירים את ההתראות',
  hitB:      'ארבעה צעדים בטלפון, ואז בדיקה אחת.',
  hitDroid:  'אנדרואיד',
  hitIos:    'אייפון',
  hitA1:     'לחיצה ארוכה על האייקון "הדף השבועי" במסך הבית',
  hitA2:     'לחצו על העיגול ⓘ שבפינת החלון הקטן',
  hitA3:     'בחרו "התראות"',
  hitA4:     'הדליקו את "אפשר התראות"',
  hitI1:     'פתחו את "הגדרות" בטלפון',
  hitI2:     'גללו למטה ובחרו "הדף השבועי"',
  hitI3:     'בחרו "התראות"',
  hitI4:     'הדליקו את "אפשר התראות"',
  hitTestH:  'עכשיו בודקים',
  hitTestB:  'פתחו את האפליקציה ולחצו כאן - אמורה לקפוץ התראה.',
  hitTestGo: 'שלחו לי התראת בדיקה',
  hitTestOk: 'נשלחה ✓ אם היא הופיעה - הכול עובד.',
  hitTestNo: 'ההתראות עדיין לא מאושרות. פתחו את האפליקציה "הדף השבועי" - ומשם נסו שוב.',
  rstT:      'התחלה מחדש במכשיר הזה',
  rstB:      'מוחק מהמכשיר את כל מה שהאפליקציה זוכרת: ההרשמה, הסימונים, ' +
             'ההתראות וההגדרות. בפתיחה הבאה זה ייראה כמו פעם ראשונה.',
  rstNow:    'המכשיר הזה כרגע:',
  rstNone:   'לא רשום',
  rstAdm:    'מכשיר הניהול',
  rstMe:     'רשום כ{name}',
  rstHead:   'ראש חטיבה / רכז',
  rstTestOn: 'מכשיר בדיקה',
  rstAdmWarn:'זה מכשיר הניהול. הניקוי ימחק גם את כתובת השרת ואת סיסמת ' +
             'הקריאה - תצטרכו להזין אותן מחדש.',
  rstGo:     'התחלה מחדש',
  rstAsk:    'לנקות את המכשיר ולהתחיל מחדש?',
  rstBusy:   'מנקה…',
  rstDone:   'נוקה.',
  rstNext:   'עכשיו פתחו את הקישור של התפקיד שתרצו לבדוק - קישור ' +
             'התלמידים, ההורים או ראש החטיבה - והירשמו כמו משתמש חדש. ' +
             'אם האפליקציה מותקנת במסך הבית, כדאי למחוק את האייקון ' +
             'ולהתקין מחדש.',
  rstTag:    'בדיקה',
  rstPqT:    'כרטיסים שממתינים לשליחה מהמכשיר הזה',
  rstPqB:    'כל פתיחה של האפליקציה שולחת אותם שוב. הסרה מוחקת את הכרטיס מהמכשיר ' +
             'בלבד - אם הוא לא הגיע, צריך לתת אותו שוב.',
  rstPqNone: 'אין כרטיסים שממתינים לשליחה.',
  rstPqRow:  'דף {daf} - {who}',
  rstPqTry:  'ניסיונות: {n}',
  rstPqDel:  'להסיר',

  /* --- החידה בדף האינטראקטיבי: הכיתוב המרחף ליד העיגול ---
     מופיע, עם חץ אל העיגול, עד שהתלמיד פתח דרכו את החידה חמש
     פעמים וענה על חידה שנפתחה דרכו. */
  quizHint: 'זמן לענות על חידה',
  /* שמות שתי הלשוניות האחרות במגירה (8.99.354) */
  chavTab: 'פירוש חברותא',
  ownTab:  'פירוש לנוער',
  /* --- "פירוש לנוער": שלושת כפתורי ההוספה בעורך, ותיבת חלק-איור --- */
  ownAddCont: '+ המשך פירוש',
  ownAddPic: '+ איור',
  ownAddRich: '+ העשרה',
  ownPicPh: 'איור בלבד - בלי טקסט, נשמר כך.',
  ownPicOn: '✓ איור מצורף',
  /* --- העתקה והצעות בעורך (8.99.818) --- */
  ownCopy:     '📋',
  ownCopyTip:  'העתקה',
  ownCopied:   '✓ הועתק',
  ownCopyBad:  'לא הועתק',
  ownIdeaLbl:  'הצעה',
  ownIdeaYes:  '✓',
  ownIdeaNo:   '✗',
  ownCopyIdea: 'העתקה',
  ownIdeaFail: 'ההכרעה על ההצעה לא נשמרה בגיליון. נסו שוב.',
  /* קטע של דף אחר בתוך השבוע (בראש השבוע או בסופו). {daf} הדף שלו */
  ownAway:      'הקטע הזה שייך לדף {daf}. הפירוש נשמר שם, ומופיע גם בשבוע של דף {daf}.',
  ownAwayDraft: 'הקטע הזה שייך לדף {daf}. הפירוש נשמר שם, והתלמידים יראו אותו כשהפירוש של דף {daf} יפורסם.',
  ownAwayOld:   'הקטע הזה שייך לדף {daf}. את הפירוש שלו עורכים בדף {daf}.',
  ownImgPos:    'איור הקטע:',
  ownImgBefore: 'לפני הביאור',
  ownImgAfter:  'אחרי הביאור',
  sugBack: 'סיימתם ללמוד? חוזרים למסך השבוע, פותחים את הדף האינטראקטיבי ועונים על החידון.',

  /* --- "רגע לפני החוברת": החלון שלפני הסוגיה היומית --- */
  sugT:    'רגע לפני החוברת',
  sug1:    'החוברת נפתחת ישר בעמוד של הדף שלכם - אבל היא נפתחת קטנה, וכך קשה לקרוא בטלפון.',
  sug2:    'בסרגל שבתחתית החוברת יש כפתור מסך מלא. הקישו עליו, והדף ימלא את המסך.',
  sugHere: 'זה הכפתור',
  sug3:    'ואם המכשיר מסובב לרוחב - הכתב גדול עוד יותר.',
  sugGo:   'הבנתי - לפתוח את החוברת',
  quizOf: 'שאלה {i} מתוך {n}',
  /* מעל כל חידה בדף, לתלמיד — המספר שלה בחידון כולו, אותו מספר כמו
     בשורת ✓/✗ במסך הסיום (8.99.354) */
  qNum: 'שאלה {i} מתוך {n}',

  /* --- הנצחה — במסך הטעינה של הדף האינטראקטיבי (מתחת ל"מביא את הדף…"),
     ומתחת לבאנר הכחול בכניסה העצמאית. ריק = לא מוצג. --- */
  memT:     'הלימוד לעילוי נשמת',
  memN:     'רס״ן (במיל׳) משה לייטר הי״ד',

  /* --- דף נעול ---
     הרכז פותח דפים בניהול ← מה מוצג ← פתיחת דפים. תלמיד שהגיע
     לדף שעוד לא נפתח רואה את זה, ויכול לבקש התראה. {daf} הדף */
  lockT:    'הדף עוד לא נפתח לשימוש',
  lockS:    'דף {daf} ייפתח בקרוב.',
  lockAsk:  'רוצה לקבל התראה כשהדף ייפתח?',
  /* --- "רוצה התראה?" — בדף הנעול ובמסך הסיום כשהחידון עוד לא עלה ---
     מי שההתראות שלו כבר פועלות — כפתור אחד, והוא נרשם. מי שעוד לא
     חיבר — הכפתור מוביל למדריך החיבור (המסע במסך התלמיד), כי זו
     בדיוק ההזדמנות לגרום לו לרצות. מי שחסם — לעמוד שמסביר איך
     פותחים. */
  ntYes:    'כן, תודיעו לי',
  ntSetup:  'לחיבור ההתראות ←',
  /* --- "כאן נגמר השבוע" — בדף האינטראקטיבי, במצב עריכה בלבד ---
     הכפתור מופיע בכל קטע עד שנבחר אחד; אז רק בקטע המסומן, עם ביטול. */
  /* {wk} שם השבוע (הפרשה) · {prev} השבוע שלפניו */
  weQ:      'סוף שבוע {wk}?',
  weHere:   'כאן נגמר שבוע {wk}',
  weIs:     '✓ כאן נגמר שבוע {wk}',
  weUndo:   'ביטול',
  weDflt:   'כאן נגמר שבוע {wk} (ברירת המחדל)',
  weStart:  'ההתחלה של שבוע {wk} - נקבעת בסוף שבוע {prev}',
  weStartGo:'לשם ←',
  /* "כאן מתחיל השבוע" — בדף מטקסט, במצב עריכה. מה שלפני הקטע עובר לסוף השבוע הקודם. {wk} שם השבוע */
  wsQ:      'תחילת שבוע {wk}?',
  wsHere:   'כאן מתחיל שבוע {wk}',
  wsIs:     '✓ כאן מתחיל שבוע {wk}',
  wsDflt:   'כאן מתחיל שבוע {wk} (ברירת המחדל)',
  /* מספר הקטע בפס הכחול — לרכז בלבד · {n} = מספר הקטע */
  hdSeg:    'קטע {n}',
  wePeek:   'מחוץ לשבוע - רק אתה רואה את הקטע הזה',
  weSaving: 'שומר את סוף השבוע…',
  weSaved:  '✓ נשמר ואומת.',
  weFail:   'לא נשמר - הגיליון לא אישר. רעננו ונסו שוב.',
  weStale:  'הסימונים של הדף השתנו מאז שנפתח. רעננו את הדף ונסו שוב.',
  weNoMerge:'סוף השבוע עובר בין שני הקטעים האלה - אי אפשר לאחד אותם.',
  /* --- שבוע שאינו בדיוק הדף — תווית לתלמיד בראש המסך ---
     מתחיל בזנב של הדף הקודם / גולש אל הדף הבא / נגמר לפני סוף הדף.
     {daf} — הדף (ובהתחלה גם העמוד: ד:) */
  wkStart:  'הלימוד מתחיל כאן, בדף {daf}',
  wkCont:   'הלימוד ממשיך לדף {daf}',
  wkContIn: 'הלימוד ממשיך כאן, בדף {daf}',
  wkDone:   'הלימוד מסתיים כאן',
  /* --- מסך הסיום של הדף --- */
  dnQuiz:   'לחידון - ונכנסים להגרלה',
  soonT:    'החידון יפורסם בקרוב!',
  soonAsk:  'רוצה לקבל הודעה כשהוא יעלה?',
  soonOk:   'נרשמת. נודיע לך ברגע שהחידון יעלה.',
  lockOk:   'נרשמת. נודיע לך ברגע שהדף ייפתח.',
  lockNo:   'במכשיר הזה אי אפשר לקבל התראות. באייפון צריך קודם להוסיף את האפליקציה למסך הבית.',
  lockBack: 'לדף הפתוח ←',
  /* --- בדף האינטראקטיבי: המקום האחרון, ובחירת דף ועמוד ---
     {daf} הדף · {amud} ע״א/ע״ב */
  /* --- נקודות: בלוח (לכל תלמיד, בכל מוסד) ובמסך הבית של התלמיד ---
     {n} נקודות · {mas} המסכת · {daf} הדף · {s} הציון (נכונות/שאלות)
     או הנוכחות · {p} הנקודות של השורה · {k} כמה פעמים נכח */
  ptsN:      '{n} נק׳',
  ptsUnk:    'נק׳: לא ידוע',
  ptsUnkB:   'אין לתלמיד הזה ציון חידון או נוכחות שמורים - הנקודות לא ידועות.',
  ptsNone:   'עוד אין דף שלם עם חידון בציון 80% ומעלה (או טעות אחת), ואין נוכחות בשיעור.',
  ptsRow:    '{mas} {daf} · {s} · ‎+{p}',
  ptsHow:    '10 נקודות לכל דף שנלמד כולו עם חידון בציון 80% ומעלה (או טעות אחת), או שהתלמיד סומן עליו בנוכחות בשיעור.',
  ptsConf:   'נכח בשיעור',
  ptsConfN:  'נכח בשיעור {k} פעמים',
  myPtsN:    '⭐ צברת {n} נקודות',
  myPts0:    '⭐ עוד אין נקודות',
  myPtsHow:  '10 נקודות לכל דף שהשלמת עם חידון, או שנכחת בשיעור עליו.',
  /* הכרטיסים שלי — כרטיס בבית התלמיד (8.99.362): הכרטיסים להגרלה הבאה,
     שלושה כרטיסים קטנים, כמה ימים להגרלה ושני קישורים. בלי מספר גדול. */
  myTkHd:    'הכרטיסים שלך',
  /* תלמיד שעוד לא נרשם — מתחת לכרטיסים בנחיתה (8.99.543, gstDraw ב-join.html). */
  gstTkNote: 'הכרטיסים נכנסים להגרלה כשמצטרפים',
  myTkNone:  'עדיין אין לך כרטיסים!',
  /* תווית קטנה מתחת לכותרת — רק כשהבית קורא מהתמונה השמורה (hsnap בשרת):
     ביום רגיל, ובחלון ההגרלה (מצאת השבת עד ההגרלה). */
  myTkUpD:   'מתעדכן פעם ביום',
  myTkUpH:   'מתעדכן כל שעה',
  myTkDays:  '{n} ימים להגרלה',
  myTkDay1:  'יום להגרלה',
  myTkToday: 'ההגרלה היום',
  myTkWait:  'ממתינים להגרלה',
  myTkWin:   'הזוכים בהגרלה הקודמת',
  myTkRL:    'לימוד הדף',
  myTkRQ:    'החידון',
  myTkRF:    'לימוד עם אבא',
  myTkRG:    'לימוד בחבורה',
  myTkMore:  'עוד אפשר לקבל',
  myTkAsk:   'איך זוכים בכרטיסים?',
  myTkErr:   'לא הצלחנו לטעון את הכרטיסים. ננסה שוב בעוד רגע.',
  /* הדגמה במקרן (/hatzaga, prj.js — בריף 17.11.2026). */
  prjWin:    'הפרסים והזוכים',
  prjQrH:    'סורקים ומצטרפים',
  prjCopy:   'העתקת הקישור',
  prjCopied: 'הקישור הועתק',
  prjReset:  'התחלה מחדש',
  prjWaH:    'כך נראית ההזמנה בוואטסאפ',
  prjWaNote: 'באפליקציה התלמיד בוחר למי לשלוח.',
  prjWaX:    'סגירה',
  /* חוויית המתנה (8.99.478): הודעה מיד, "לוקח יותר זמן" בהמתנה ממושכת, "מנסים שוב" רק כשניסיון נוסף מתחיל.
     netSlow/netRetry — משותפים לכרטיסים, למצב השולחן ול"לשבת אצל". */
  myTkLoad:  'טוענים את הכרטיסים שלך…',
  netSlow:   'זה לוקח קצת יותר זמן, אנחנו עדיין מחכים לתשובה…',
  netRetry:  'החיבור מתעכב, מנסים שוב…',
  myTkDrawn: 'ההגרלה על דף {daf} כבר בוצעה',
  /* ההסבר — מסך נפרד בתוך אזור התלמיד, בלחיצה על "איך זוכים בכרטיסים?" */
  tkhT:      'איך זוכים בכרטיסים?',
  tkhLT:     'לומדים את הדף',
  /* בלי סף הזמן ובלי חריג מוצ"ש — הבדיקה שקטה (8.99.355, rafTk_ `stu`). */
  tkhLB:     'משלימים את שני העמודים ומקבלים כרטיס הגרלה',
  tkhQT:     'עוברים את החידון',
  tkhQB:     'יש לך שני ניסיונות.',
  /* ההזמנה של אבא, לבן — במסך ההסבר בלבד (tkInvHtml). "אבא" מתחלף ב"אמא". */
  tkhInv:    'הזמינו את אבא ללמוד איתכם - ותזכו בכרטיס הגרלה נוסף!',
  tkhInvBtn: 'הזמנת אבא בוואטסאפ',
  tkhInvAgain: 'לשלוח לאבא שוב',
  tkhInvPh:  'הטלפון של אבא',
  tkhFT:     'לומדים עם אבא',
  tkhFB:     'אבא לומד אתכם ונותן לכם את הכרטיס שלו.',
  /* נוכחות בשיעור — כרטיס זהב בולט אחרי השלושה (8.99.330): לימוד וגם
     חידון, בלי חידון באפליקציה (rafCalc_). */
  tkhAT:     'לומדים בשיעור בישיבה?',
  tkhAB:     'כשהרב מסמן לך נוכחות בשיעור - מקבלים שני כרטיסים בבת אחת: לימוד הדף וגם החידון.',
  tkhNote:   'הכרטיסים שייכים להגרלה הזו בלבד.\nיותר כרטיסים מגדילים את הסיכוי.\nזכייה אינה מובטחת.',
  tkhBack:   'חזרה לכרטיסים שלי',
  /* והכרטיסים בלוח הצוות — לכל תלמיד ({n} כמה) */
  tkN:       '🎟 {n}',
  /* זמן יומי — דקות דף הלימוד בחזית היום, ליד התלמיד (8.99.435) */
  dtToday:   'היום: {n} דקות',
  dtToday1:  'היום: דקה אחת',
  tkL:       'לימוד הדף',
  tkQ:       'עבר את החידון',
  tkF:       'הענקה מאבא: {n}',
  tkG:       'לימוד בחבורה: {n}',
  tkNone:    'עוד אין כרטיסים בהגרלה של השבוע.',
  tkHow:     'בכל מסלול: כרטיס על לימוד הדף (לפחות 10 דקות; במוצאי שבת עד ראשון 06:00 - גם בפחות, למי שעבר את החידון), כרטיס על חידון שעבר, וכרטיס מאבא. אבא שאישר לימוד משותף - שלושת הכרטיסים. להגרלה של השבוע בלבד.',
  tkDrawn:   'ההגרלה על הדף הזה כבר בוצעה - זה מספר הכרטיסים שהיו לתלמיד בה.',
  /* --- לוח כל הישיבות (ניהול): הסרה לארכיון ושחזור ---
     {name} השם · {m} הודעת השרת */
  bdArcKid:  'הסרת התלמיד מהרשימה (לארכיון)',
  bdArcPar:  'הסרת ההורה מהרשימה (לארכיון)',
  bdArcAsk:  'להעביר את {name} לארכיון?\nהוא ייעלם מהרשימה ומהמספרים. ההתקדמות, ההורים המקושרים והמנוי להתראות נשארים, ואפשר לשחזר בכל עת מ"ארכיון" בתחתית הלוח.',
  bdArcBusy: 'רגע…',
  bdArcDone: '{name} הועבר לארכיון.',
  bdArcUndo: 'ביטול - להחזיר',
  bdArcBack: '{name} חזר לרשימה.',
  bdArcFail: 'לא בוצע. {m}',
  bdArcNone: 'השורה לא נמצאה.',
  bdArcNoAns: 'אין תשובה מהשרת.',
  bdArcT:    'ארכיון',
  bdArcH:    'מי שהוסר מהרשימה. "שחזור" מחזיר את השורה כמו שהייתה, כולל המכשירים שאוחדו לאותו אדם - וההתקדמות והקישור להורה חוזרים איתה. שום דבר לא נמחק מכאן מעצמו.',
  bdArcEmpty: 'הארכיון ריק.',
  bdArcRestore: 'שחזור',
  /* --- לוח כל הישיבות: סיכום המספרים. {n} כמה רשומות בדיקה (לא נספרות) --- */
  bdTestN:   'ועוד {n} רשומות בדיקה שאינן נספרות',
  /* --- ניהול ← התלמידים: סינון לפי התראות, ומה שמוצג כשלא נבחרה ישיבה --- */
  bdPushH:   'התראות',
  bdPushAll: 'כולם',
  bdPushOn:  'עם',
  bdPushOff: 'בלי',
  bdPickInst: 'בחרו ישיבה ברשימה שלמעלה כדי לראות את התלמידים שלה, או חפשו כאן שם או טלפון.',
  /* --- ניהול ← התלמידים: רשימת הישיבות, והפס של ישיבה אחת.
     {name} שם איש הצוות · {n} כמה אנשי צוות --- */
  stuLsH:     'הישיבות',
  stuLsQ:     'חיפוש ישיבה',
  stuLsNone:  'אין ישיבה שעונה על החיפוש.',
  stuSendI:   '✉ הודעה לתלמידי הישיבה',
  stuStf1:    '💬 לכתוב ל{name}',
  stuStfN:    '💬 לכתוב לצוות ({n})',
  stuApp:     '✉ באפליקציה',
  stuWaHi:    'שלום {name}, ',
  /* --- לוח כל הישיבות: קבוצות מתקפלות. {n} כמה יתווספו · {left} כמה נשארו --- */
  bdMore:     'להציג עוד {n} (נשארו {left})',
  bdOpenAll:  'לפתוח הכול',
  bdJump:     'דילוג לישיבה:',
  bdMine:     'התלמידים שלך',
  /* 8.99.512 — בשורת התלמיד, כשיש כרטיס אבא על השבוע */
  bdDad:      '✓ עם אבא',
  tvTabT: 'טבלת הדפים',
  tvTabR: 'חזרה בחנוכה',
  tvInst: 'ישיבה',
  tvPickInst: 'בחרו ישיבה',
  tvMas: 'מסכת',
  tvUpTo: 'עד דף',
  tvCls: 'כיתה',
  tvAll: 'כל הכיתות',
  tvNoCls: 'בלי כיתה',
  tvOne: 'כל הישיבה ברשימה אחת',
  tvWho: 'להציג',
  tvWhoAll: 'את כל התלמידים',
  tvWhoL: 'רק מי שלמד',
  tvPrint: 'הדפסה',
  tvName: 'שם',
  tvPrH: 'מסכת {mas} - מי למד מה',
  tvPrSub: 'למדת דף? סמן ✓ בעיגול שלו',
  tvKeyApp: 'סומן מהאפליקציה',
  tvRevH: 'חזרה בחנוכה - מסכת {mas}',
  tvRevP: '✓ ירוק = דף שהתלמיד השלים שוב באפליקציה בין {from} ל-{to}.',
  tvRevCnt: 'חזר על',
  tvRevSum: '{n} מתוך {t} חזרו על דף לפחות',
  tvRevHomeT: 'רוצה לעשות חזרה על הדפים בחופשה?',
  tvRevHomeP: 'בוחרים דף שכבר למדנו, ולומדים אותו שוב עד הסוף.',
  tvRevHomeBtn: 'לדפים שלמדנו',
  tvRevOn: 'החזרה בחנוכה פעילה בישיבה הזו.',
  tvRevOff: 'החזרה בחנוכה כבויה בישיבה הזו.',
  tvRevOnBtn: 'הפעלה',
  tvRevOffBtn: 'כיבוי',
  hnkH: 'מבצע חנוכה 🕎',
  hnkSub: 'כל ערב הגרלה!',
  hnkSub2: 'לומדים דף - ונכנסים!',
  hnkTonight: '{nn} - חוזרים על דף {d}\'!',
  hnkOrd: 'נר ראשון,נר שני,נר שלישי,נר רביעי,נר חמישי,נר שישי,נר שביעי,נר שמיני',
  hnkAny: '(אבל אתם יכולים ללמוד איזה דף שאתם רוצים)',
  hnkGo: 'ללמוד דף {d}',
  hnkOther: 'לדף אחר',
  hnkIn: '✓ אתה בהגרלה של היום 🎟',
  hnkWhen: 'ההגרלה ב-{h}',
  hnkEnd: 'המבצע הסתיים - חנוכה שמח!',
  hnkQuizTag: 'בונוס',
  hnkQuiz: 'חידון משפחתי',
  hnkLaunchT: 'מבצע חנוכה 🕎',
  hnkLaunchB: 'כל ערב בחנוכה - הגרלה! לומדים דף, כל דף, ונכנסים.',
  hnkWinT: 'הגרלת חנוכה - נר {n} 🕎',
  hnkWinB: 'זכה הערב: {name}, {inst}! מחר - עוד הגרלה.',
  hnkAdmH: 'מבצע חנוכה - הגרלה כל ערב',
  hnkAdmP: 'אוטומטית, בכל ערב ב-19:00 (שישי - 15:30, לפני שבת; נר שמיני - ראשון ב-7:00 בבוקר). זוכה מחוץ ללפיד - מתפרסם כרגיל. זוכה מלפיד - רק כאן.',
  hnkAdmLaunch: 'שליחת התראת המבצע לכולם',
  hnkAdmLaunched: '✓ התראת המבצע נשלחה',
  hnkAdmPub: 'זוכה',
  hnkAdmLap: 'לפיד',
  hnkAdmNone: 'אין זכאים',
  hnkAdmWait: 'ההגרלה ב-{h}',
  hnkAdmLive: '{n} בהגרלה עד עכשיו',
  hnkAdmOf: 'מתוך {n}',
  hnkAdmAll: 'התראה לכולם: {s}',
  mg9H: 'הגרלה: מגילה ט׳ בחנוכה',
  mg9P: 'בין מי שסיים את דף ט׳ במסכת מגילה מחמישי 3.12 עד ראשון 13.12 בבוקר (דף שלם ועשר דקות, או כרטיס מאבא). מי שכבר זכה על דף ט׳ - בחוץ. זוכה אחד, והפרס הרגיל.',
  mg9N: '{n} בהגרלה · {nx} שכבר זכו על דף ט׳ - בחוץ',
  mg9Draw: 'הגרלה',
  mg9Win: 'הזוכה: {name} · {inst}',
  mg9PubP: 'בפרסום: הזוכה והוריו מקבלים את ההודעה הרגילה לזוכה, ומשתתפי ההגרלה - ההתראה הזו:',
  mg9Pub: 'פרסום ושליחה',
  mg9Done: '✓ פורסם',
  mg9All: 'התראה למשתתפים ({n}): {s}',
  mg9Again: 'שליחה חוזרת למשתתפים',
  mg9T: 'הגרלה על לימוד מסכת מגילה בחנוכה',
  mg9B: 'הזוכה בהגרלה על לימוד מסכת מגילה דף ט׳ בחנוכה: {win} - {inst}. מזל טוב!',
  tvLoad: 'טוען…',
  tvErr: 'לא הצלחנו לטעון את הטבלה.',
  tvRetry: 'נסה שוב',
  tvDenied: 'אין גישה לטבלה מהמכשיר הזה.',
  tvEmpty: 'אין תלמידים להצגה.',
  tvBtn: 'טבלת הדפים להדפסה',
  tvRevBtn: 'חזרה בחנוכה - מי חזר על מה',
  bdOthers:   'שאר תלמידי הישיבה',
  bdCloseAll: 'לסגור הכול',
  /* 8.99.891 — מקרא בראש רשימת התלמידים (במקום מסגרת ההסבר של 8.99.528). הסמל עצמו מצויר בקוד, ולצידו הנוסח. ריק = השורה לא מוצגת. */
  bdLgH:      'מה אומר כל סימן',
  bdLgWa:     'וואטסאפ לתלמיד',
  bdLgWaP:    'וואטסאפ להורה',
  bdLgMail:   'התראה אישית לטלפון (למי שרשום להתראות)',
  bdLgTk:     'כרטיסים בהגרלה של השבוע. לחיצה - הפירוט',
  bdLgPts:    'נקודות. לחיצה - הפירוט',
  bdLgDone:   'סיים את הדף השבוע',
  bdLgBar:    'התחיל את הדף ועוד לא סיים',
  bdLgSelf:   'לימוד עצמי',
  bdLgGrp:    'חבורת לימוד',
  bdLgDad:    'אב ובן',
  bdLgWith:   '*עם …* עם מי הוא לומד. ✓ - שניהם נרשמו והמערכת הצליבה',
  bdLgDadWk:  'למד עם אבא השבוע',
  bdLgDt:     'דקות לימוד היום',
  bdLgNoDev:  'למד בעמדת הלימוד ועוד לא התקין בטלפון',
  /* --- הלוח של ישיבה אחת, עד שהרכז מאשר: במקום "יש לי קוד" --- */
  bdWait:     'אנא המתן, המערכת בודקת את זהותך. רכז התוכנית יאשר אותך בקרוב.',
  /* --- הלוח: פירוט של דרך לימוד אחת — מסך משלו --- */
  bdBack:     'חזרה',
  bdHome:     'מסך הבית',
  /* --- ניהול ← הדף: העברה ושכפול מצגות בין עמודים.
     {daf} הדף · {n} מספר · {am}/{other} העמוד --- */
  dkmLearn:  'פתיחה בדף האינטראקטיבי',
  /* בדף האינטראקטיבי, בשכבת השיוך של הרכז — אל עורך המצגות בניהול */
  sdDecks:   'ניהול המצגות',
  /* השמירה האוטומטית של העוגנים — בזמן השליחה, ואחרי שאומתה מול הגיליון */
  sdSaving:  'שומר…',
  sdSaved:   'נשמר לכולם ✓',
  /* --- הסטודיו: השמירה האוטומטית וחלון הגרסאות --- */
  ssSaving: 'שומר…',
  ssSaved: 'נשמר ✓',
  ssWait: 'ממתין לחיבור',
  ssFail: 'השמירה נכשלה',
  ssConflict: 'שתי גרסאות',
  ssLeft: 'לא נשמר',
  ssChipTip: 'מצב השמירה של העמוד - הקשה פותחת את הגרסאות',
  ssMenu: 'שמירה וגרסאות',
  ssLoading: 'קורא את הגרסאות…',
  ssNoKey: 'לא נשמר בשרת - חסרה סיסמת הסקריפט במכשיר (ניהול ← מערכת). העבודה שמורה במכשיר.',
  ssNoLib: 'קובץ שנפתח ידנית אינו נשמר בשרת - רק ב"שמירת JSON".',
  ssFull: 'אין מקום באחסון של המכשיר. השמירה בשרת ממשיכה - כדאי לא לסגור לפני שמופיע "נשמר".',
  ssFailMsg: 'השרת לא אישר את השמירה. העבודה שמורה במכשיר, וננסה שוב לבד. אם זה חוזר - ייתכן שסיסמת הסקריפט במכשיר שגויה (ניהול ← מערכת).',
  ssWaitMsg: 'אין חיבור. העבודה שמורה במכשיר ותישלח כשהחיבור יחזור.',
  ssPendMsg: 'השינויים האחרונים בדרך לשרת.',
  ssOkMsg: 'העמוד שמור בשרת. כל שינוי נשמר לבד.',
  ssNoRead: 'לא הצלחתי לקרוא את הגיליון כרגע - לא משנים דבר. נסו שוב בעוד רגע.',
  ssConflictMsg: 'בעמוד הזה נשמרה בינתיים גרסה אחרת - ממכשיר אחר או מהדף האינטראקטיבי. לא דרסנו אותה, והעבודה מכאן שמורה בצד. בחרו מאיזו גרסה להמשיך.',
  ssLeftMsg: 'בעמוד הזה יש עבודה מהמכשיר הזה שלא נשמרה בשרת, מפעם קודמת. היא לא תישמר לבד.',
  ssLeftHow: 'הכפתור "לא נשמר" בפס פותח את הגרסאות.',
  ssHere: 'במכשיר הזה',
  ssServer: 'הגרסה השמורה',
  ssDraftHere: 'טיוטה מהמכשיר הזה',
  ssDraftOther: 'טיוטה ממכשיר אחר',
  ssDraftConf: 'לא נשמרה בגלל התנגשות',
  ssAside: 'שמורה בצד',
  ssSameSrv: 'זהה לשמורה',
  ssStepsN: '{n} קטעים',
  ssBtnSaved: 'להמשיך מהגרסה השמורה',
  ssBtnHere: 'להמשיך מזו',
  ssBtnThis: 'להמשיך מזו',
  ssBtnSaveNow: 'לשמור בשרת',
  ssAsk: 'להמשיך מהגרסה הזו?\n\nקודם כל הגרסאות האחרות של העמוד יישמרו בצד - שום דבר לא נמחק.',
  ssAsiding: 'שומר בצד את כל הגרסאות של העמוד, ובודק שהן שם…',
  ssAsideFail: 'השמירה בצד לא אומתה - לא הוחלף דבר. נסו שוב בעוד רגע.',
  ssAsideOk: 'כל הגרסאות של העמוד שמורות בצד ונבדקו ({n} נוספו עכשיו). ממשיכים מהגרסה שנבחרה.',
  ssOther: 'עמודים נוספים עם עבודה שלא נשמרה:',
  ssHelp: 'כל שינוי נשמר לבד בשרת. כאן רואים את גרסאות העמוד ובוחרים מאיזו להמשיך - שום גרסה אינה נמחקת.',
  ssElse: '{st} · {page}',
  /* --- הסטודיו: פירוש שמתנתק מקטע (מזהה יתום) --- */
  ssOrph: 'נעצר - פירוש יתנתק',
  ssOrphMsg: 'השמירה של {page} נעצרה: {what} של {n} קטעים יישארו בגיליון בלי קטע שמציג אותם (הקטע נמחק או סומן מחדש). "חיבור לקטע שבמקומו" - הם יוצגו ברצף עם הקטע שמכסה עכשיו את אותן שורות, כמו באיחוד.',
  ssOrphJoin: 'חיבור לקטע שבמקומו',
  ssOrphDrop: 'לשמור בלי - הפירוש לא יוצג יותר',
  ssOrphJoined: '✓ חובר לקטע שבמקומו. השמירה ממשיכה.',
  ssOrphNoHome: 'אין בעמוד קטע שיקבל אותם. סמנו את הקטע מחדש באותן שורות, או "לשמור בלי".',
  ssOrphOldH: 'תוכן בגיליון בלי קטע (מימים קודמים)',
  ssOrphOldB: 'לדף הזה יש בגיליון {what} שאף קטע אינו מציג. לא נמחק דבר - רק לידיעה.',
  ssKOwn: 'פירוש או הקלטה',
  ssKQ: 'שאלות',
  ssKDeck: 'שקף',
  stDelMoved: '✓ נמחק. {what} שלו עברו לקטע {n}, ומוצגים איתו ברצף - כמו באיחוד. נשמר במכשיר.',
  stDelNoHome: 'לקטע הזה יש {what}, ואין לידו באותו דף קטע שיקבל אותם. אם תמחקו - הם לא יוצגו יותר לאף אחד.',
  stDelDrop: 'למחוק - הפירוש לא יוצג יותר',
  stDelKeep: 'ביטול',
  ssRetry: 'לנסות שוב',
  ssInvNet: 'לא הצלחתי לקרוא מהשרת את כל הגרסאות של העמוד.',
  ssInvBad: 'מה שחזר מהשרת אינו מלאי שלם של הגרסאות.',
  ssInvStop: 'לא מחליפים דבר - מה שעל המסך נשאר כמו שהוא.',
  ssInvChanged: 'הגרסה השמורה של העמוד השתנתה בינתיים - הנה הגרסאות מחדש. בחרו שוב.',
  ssBroken: '{n} שורות בגיליון אינן קריאות כגרסה - הן נשמרות בצד כמו שהן.',
  ssDraftNote: 'יש טיוטה ממכשיר אחר, חדשה מהגרסה השמורה: {pages}. היא בחלון השמירה של העמוד ("שמירה וגרסאות" בתפריט).',
  /* --- העלון השבועי (alon.js): הבחירה בדף האינטראקטיבי, התצוגה המקדימה וה-PDF --- */
  dkmAlon: 'העלון השבועי',
  alBar: 'העלון השבועי',
  alCount: '{n} נבחרו',
  alPrev: 'תצוגה מקדימה ו-PDF',
  alExit: 'יציאה מהעלון',
  alSaving: 'שומר…',
  alSaved: 'הבחירה נשמרה ✓',
  alSaveFail: 'הבחירה לא אומתה בגיליון - היא שמורה במכשיר, וננסה שוב לבד.',
  alNoKey: 'הבחירה שמורה במכשיר בלבד - חסרה סיסמת הסקריפט (ניהול ← מערכת).',
  alSrc: 'דף {daf} {am} · קטע {n}',
  alQ: 'חידות',
  alOwn: 'פירוש לנוער',
  alSl: 'מצגת',
  alAdd: '+ לעלון',
  alIn: 'בעלון ✓',
  alNone: 'אין בקטע הזה חידה, פירוש או שקף.',
  alDraftQ: '{n} שאלות בטיוטה אינן מוצעות - רק שאלות שפורסמו.',
  alSlTwice: 'השקף הזה כבר בעלון ({src}). בעלון הוא יופיע פעם אחת.',
  alBack: '▸ חזרה לדף',
  alBuilding: 'מכין את העמודים…',
  alPaper: 'גודל דף',
  alInk: 'חיסכון בדיו',
  alInkH: 'בחיסכון בדיו, שקף כהה מודפס בהיפוך צבעים - הכתוב נשאר קריא ובאותו מקום.',
  alPrintHow: '"הורדת PDF" פותח את חלון ההדפסה: בוחרים "שמירה כ-PDF" (או מדפסת). העמודים כאן הם העמודים שיודפסו.',
  alPdf: 'הורדת PDF',
  alPages: '{n} עמודים',
  alEmpty: 'עוד לא נבחר דבר. חוזרים לדף ומסמנים חידות, פירוש ושקפים.',
  alMiss: 'לא נכנס לעלון, או השתנה מאז שנבחר:',
  alMissStep: 'פריט שנבחר מקטע שכבר אינו בדף (נמחק או אוחד בסטודיו).',
  alMissQ: 'חידה בקטע {n} כבר אינה מפורסמת - לא נכללה.',
  alChgQ: 'חידה בקטע {n} עודכנה מאז שנבחרה - נכללה בנוסח המפורסם העדכני.',
  alMissOwn: 'חלק פירוש בקטע {n} נמחק - לא נכלל.',
  alChgOwn: 'חלק פירוש בקטע {n} נערך מאז שנבחר - נכלל בנוסח העדכני.',
  alMissSl: 'השקף {f} לא נמצא - לא נכלל, ולא הוחלף בשקף אחר.',
  alBrand1: 'הדף השבועי',
  alBrand2: 'של בני עקיבא',
  alTitle: 'העלון השבועי',
  alSub: 'מסכת {mas} · דף {daf}',
  alQone: 'חידה',
  alCont:    'המשך מהעמוד הקודם',
  alFoot: 'עמוד {i} מתוך {n} · דף {daf}',
  /* ארכיון העלון, הערות, ועריכה לעלון בלבד (בריף 16.10) */
  alFromArch: 'נטען מהארכיון - גרסה מאושרת {v}',
  alEdit: '✎ עריכה לעלון',
  alTitleL: 'כותרת היחידה בעלון',
  alQuoteL: 'ציטוט מהגמרא - מודפס במסגרת, והחידה לצידו',
  alNoteB: 'הערה',
  alNoteL: 'הערה לפריט (לא מודפסת)',
  alSetB: 'הגדרות העלון',
  alArchB: 'ארכיון ({n})',
  alHeadL: 'כותרת עליונה בכל עמוד (למשל פרשת השבוע)',
  alHead: '{head} · מסכת {mas} · דף {daf}',
  alOrderL: 'סדר היחידות בעלון',
  alFixL: 'תיקונים לעלון בלבד - הפירוש, השאלות והשקפים עצמם אינם משתנים',
  alFixA: 'במקום',
  alFixB: 'יבוא',
  alFixAdd: '+ תיקון',
  alFixDel: 'הסרה',
  alFixNone: 'התיקון "{a}" לא נמצא בעלון.',
  alNoteG: 'הערה כללית לעלון (לא מודפסת)',
  alGemara: 'מן הגמרא',
  alLbMast: 'ראש העלון',
  alLbH: 'כותרת יחידה - {x}',
  alLbGq: 'ציטוט גמרא - {x}',
  alLbQ: 'חידה - {x}',
  alLbOwn: 'פירוש - {x}',
  alLbSl: 'שקף {x}',
  alDiffH: 'שונה מהגרסה המאושרת {v}:',
  alDiffAdd: 'נוסף: {x}',
  alDiffDel: 'הוסר או השתנה: {x}',
  alDiffOrd: 'סדר הפריטים שונה.',
  alDiffPages: 'מספר העמודים: {n} (במאושרת: {m}).',
  alDiffPaper: 'גודל הדף או חיסכון הדיו שונים מהגרסה המאושרת.',
  alDiffTpl: 'תבנית העלון עודכנה מאז האישור - הפריסה עשויה להיות שונה.',
  alDiffHead: 'הכותרת העליונה שונה.',
  alSame: 'זהה לגרסה המאושרת {v} ✓',
  alArchH: 'גרסאות מאושרות',
  alArchNone: 'עוד לא אושרה גרסה לדף הזה.',
  alArchBad: 'לא הצלחתי לקרוא את הארכיון מהגיליון. נסו שוב בעוד רגע.',
  alApprove: '✓ אישור ושמירה בארכיון',
  alApproveH: 'שומר את העלון שעל המסך כגרסה חדשה: הבחירה, ההערות והעריכה. גרסאות קודמות נשמרות ואינן נדרסות.',
  alApproveQ: 'לאשר את העלון ולשמור אותו כגרסה {v}?',
  alApproving: 'שומר בארכיון…',
  alApproved: 'נשמרה גרסה {v} ✓ - עכשיו אפשר להעלות אליה את ה-PDF.',
  alApproveFail: 'הגרסה לא אומתה בארכיון. נסו שוב.',
  alVer: 'גרסה {v} · {at} · {n} עמודים · {paper}',
  alPdfLink: 'ה-PDF המאושר ↗',
  alPdfUp: 'העלאת ה-PDF',
  alPdfUping: 'מעלה את ה-PDF…',
  alPdfOk: 'ה-PDF נשמר ב-Drive ✓',
  alPdfFail: 'ה-PDF לא נשמר: {why}',
  alPdfNoAns: 'לא התקבל אישור שה-PDF נשמר. נסו שוב בעוד רגע.',
  alPdfBig: 'הקובץ גדול מדי ({mb}MB). המקסימום {max}MB.',
  alPdfNot: 'זה אינו קובץ PDF.',
  alLoadV: 'טעינה לעריכה',
  alLoadQ: 'לטעון את גרסה {v} לעריכה? מה שעל המסך יוחלף. מה שאושר נשאר בארכיון.',
  /* "שקפים שהוסרו מהמצגת" — מחיקת הקובץ מהאחסון. {f} שם הקובץ · {where} שבועות */
  dkRm:      'מחיקה לצמיתות',
  dkRmQ:     'למחוק את {f} לצמיתות מהאחסון? אי אפשר לשחזר אותו מכאן.',
  dkRmUsed:  'שימו לב: הקובץ משמש גם ב{where}, ושם השקף ייעלם.',
  dkRmBusy:  'מוחק…',
  dkRmWk:    '{mas} שבוע {wk}',
  dkRmOk:    'הקובץ נמחק.',
  dkRmBad:   'לא הצלחתי לאמת שהקובץ נמחק - נסו שוב.',
  /* עוגנים לשקף שאיננו — מחיקה, הוצאה מהמצגת, והכרטיס במערכת.
     {list} דפים וקטעים · {n} מספר */
  anchSeg:    'קטע {n}',
  anchRmQ:    'לשקף הזה יש עוגנים: {list}. הם יימחקו יחד איתו.',
  anchOutQ:   'השקף שהוצאת אינו עוד באף מצגת, ויש לו עוגנים: {list}. הם כבר לא מראים כלום. להסיר אותם?',
  anchBusy:   'בודק את העוגנים…',
  anchDone:   'העוגנים הוסרו ואומתו.',
  anchBad:    'לא הצלחתי לאמת שהעוגנים הוסרו. אפשר לבדוק שוב בכרטיס "עוגנים יתומים" במערכת.',
  anchTitle:  'עוגנים יתומים',
  anchIntro:  'עוגן שהשקף שלו אינו באף מצגת לא מראה כלום. הבדיקה רק קוראת; ההסרה - באישור, והתלמידים לא יראו שינוי.',
  anchChk:    'בדיקה',
  anchFound:  'עוגנים לשקף שאינו באף מצגת:',
  anchDelAll: 'הסרת העוגנים האלה',
  anchDelQ:   'להסיר {n} עוגנים? {list}',
  anchNone:   'אין עוגנים יתומים.',
  anchNums:   'עוגנים שנשמרו לפי מספר שקף ולא לפי שם קובץ: {n}.',
  anchNoRead: 'לא הצלחתי לקרוא את הגיליון. נסו שוב.',
  /* בעורך, במקום תמונת השקף — כשהקובץ שהמצגת מפנה אליו נמחק */
  dkmGone:   'הקובץ נמחק',
  dkmTapH:   'לחיצה על שקף - בחירה להעברה או לשכפול לעמוד אחר.',
  /* השער — השקף שבבאנר בעמוד הראשי. {n} מקומו במצגת */
  dkCovH:    'בעמוד הראשי',
  dkCovFirst: 'השקף הראשון במצגת',
  dkCovN:    'שקף {n} במצגת',
  dkCovOut:  'שקף שאינו במצגת',
  dkCovSet:  'הצגה בעמוד הראשי',
  dkCovReset: 'חזרה לשקף הראשון',
  dkCovTip:  'להחלפת השקף שבעמוד הראשי - לחיצה על שקף, ואז ★ בפס שלמטה. אפשר לבחור גם שקף שהוסר מהמצגת - הוא יופיע רק שם.',
  dkmDrag:   'גרירה לשינוי הסדר',
  dkmPickAll: 'בחירת הכל',
  dkmMv:     'העברה',
  dkmCp:     'שכפול',
  dkmMvT:    'העברה לעמוד אחר',
  dkmCpT:    'שכפול לעמוד אחר',
  dkmSelN:   'נבחרו {n}',
  dkmClear:  'ניקוי',
  dkmPickDaf: 'לאיזה דף?',
  dkmAmA:    'עמוד א׳',
  dkmAmB:    'עמוד ב׳',
  dkmWhole:  'הדף כולו',
  dkmDaf:    'דף {daf}',
  dkmSlides: '{n} שקפים',
  dkmWillMv: 'יוסר מהמקור',
  dkmWillCp: 'המקור נשאר',
  dkmHas:    'ביעד כבר {n} שקפים - החדשים יתווספו אחריהם',
  dkmOk:     'אישור',
  dkmCancel: 'ביטול',
  dkmBack:   'חזרה',
  dkmBusy:   'שומר ומאמת מול הגיליון…',
  dkmDone:   'בוצע.',
  dkmUndo:   '↶ ביטול',
  dkmUndone: 'בוטל - המצב הקודם חזר.',
  dkmFail:   'לא הצלחתי לאמת מול הגיליון. נסו שוב.',
  dkmNoRead: 'לא הצלחתי לקרוא את הגיליון - לא שיניתי דבר.',
  dkmNoKey:  'צריך סיסמת סקריפט במכשיר - ניהול ← מערכת.',
  dkmWhyFold: 'השקפים הועלו ל{daf}',
  dkmWhyHalf: 'רק ב{am} - ב{other} אין מצגת',
  /* --- לוח כל הישיבות: אחרי "שליחה". {who} למי (נבנה בקוד) --- */
  bdSndOk:   '⏳ הועבר לשליחה{who}. כמה התקבלו בשירות ההתראות - ביומן, בניהול ← התראות.',
  spotOther: 'עצרת בדף {daf} {amud}',
  spotGo:    'להמשיך שם ←',
  /* --- הכפתור "הבא" בקטע האחרון, ומסך הסיום. {daf} הדף הבא --- */
  lrnFin:    'סיום ◂',
  lrnNext:   'דף {daf} ◂',
  /* היחידה הבאה היא המשך אותו דף (ב. ← ב:) — הדף כבר מול העיניים */
  lrnNextSame: 'המשך הדף ◂',
  /* על הכפתור שנלחץ, בזמן שהדף הבא נטען */
  lrnBusy:   'טוען…',
  pickT:     'לאיזה דף?',
  /* בחלון: הסימון על השורה שבה הלומד נמצא עכשיו */
  pickHere:  'כאן',
  /* --- המסלול כמסע: מסך המסלול ובחירת הדף. {mas} {n} {year} --- */
  trMas:     'מסכת {mas}',
  trSub:     '{n} דפים · {year}',
  trWeek:    'השבוע',
  trOff:     'חופשה',
  trSiyum:   'סיום',
  pickClose: 'סגירה',
  promoX:    'סגירת הסרטון',
  pickNoAm:  'אין בדף הזה {amud}',
  /* ההתראה שיוצאת למי שביקש, ברגע שהרכז פותח את הדף.
     {mas} המסכת · {daf} הדף */
  openPushT: 'הדף נפתח!',
  openPushB: 'מסכת {mas}, דף {daf} - מחכה לך.',
  openPushAsk: 'הדף נפתח. לשלוח עכשיו התראה לתלמידים שביקשו לדעת עליו?',
  openPushAskAll: 'הדף נפתח. לשלוח עכשיו התראה לכל התלמידים?',
  openPushNo:  'ההתראה לא נשלחה - כך בחרתם.',
  openPushOff: 'לא נשלחה התראה.',
  opNtfQ: 'לשלוח התראה כשהדף ייפתח?',
  opNtfSub: 'כבוי - הדף נפתח בלי התראה. דלוק - אחרי הפתיחה תתבקשו לאשר את השליחה.',
  opAskQuiet: 'לפתוח את דף {daf} במסכת {mas}? הוא ייפתח מיד לכל התלמידים. לא תישלח התראה.',
  opAskNtf: 'לפתוח את דף {daf} במסכת {mas}? הוא ייפתח מיד לכל התלמידים. אחרי הפתיחה תתבקשו לאשר את ההתראה.',

  /* --- החידה: מי שולח אותה ---
     תלמיד שכבר נרשם אינו צריך להקליד את שמו שוב. המערכת יודעת
     מי הוא, ולכן היא אומרת את זה — ומשאירה דלת למקרה הנדיר
     שבו מישהו פותח את המכשיר של חבר.  {name} השם · {inst} הישיבה */
  qAs:      'נשלח בשם {name}',
  qAsSub:   '{inst}',
  qNotYou:  'לא אתה?',
  qManual:  'שליחה בשם מישהו אחר',

  /* --- החידה: התשובה ---
     טעות — מנסים שוב. תשובה נכונה נועלת את השאלה במכשיר. */
  qRight:   'תשובה נכונה!',
  qWrong:   'לא נכון. נסו שוב.',
  qLocked:  'כבר ענית נכון על השאלה הזו.',
  /* --- החידה בדף האינטראקטיבי: בלי "נכון/לא נכון" ---
     בזמן הלימוד התלמיד רק עונה, ליד הקטע, ואפשר לשנות. בסוף הדף אין
     רשימת שאלות — רק כמה נענו ושליחה סופית. אחריה — רק תודה: לא
     כמה נכונות ולא אם נכנס להגרלה (8.99.322). בפועל מספיקות 80% תשובות
     נכונות, או טעות אחת מתוך שלוש ומעלה (qPass_ ב-learn.html). */
  qGot:     'תשובתך התקבלה',
  qPicked:  'תשובתך נשמרה. אפשר לשנות אותה עד השליחה בסוף הדף.',
  /* הניסיון השני (8.99.354): שאלה שנענתה נכון נשארת נעולה עם התשובה שלה,
     ורק השגויות נפתחות לתיקון. */
  qKeptOk:  'ענית נכון, כל הכבוד',
  qRetry:   'לנסות שוב',
  dqLocked: 'החידון נשלח - התשובה כבר לא משתנה.',
  /* מסך הסיום */
  dnHead:   'כל הכבוד!',
  dnQT:     'החידון של הדף',
  dqAllB:   'ענית על כל החידות.',
  /* ענה על חלק.  {m} כמה נשארו (dqSomeB1 — כשנשארה אחת) */
  dqSomeB:  'נשארו בתוך הדף עוד {m} חידות.',
  dqSomeB1: 'נשארה בתוך הדף עוד חידה אחת.',
  dqNoneB:  'לומדים - כרטיס להגרלה.\nעונים על החידון - כרטיס נוסף.',
  dqSend:   'שליחה',
  dqBack:   'חזרה לדף לבדוק את החידות',
  dqBackOpen: 'חזרה לחידות שנשארו',
  dqOk:     'החידון נשלח!',
  /* אחרי השליחה — התלמיד יודע מה מצבו (8.99.324; הבעלים הפכו את 8.99.322).
     תודה — רק כשאין ציון שמור במכשיר (מכשיר ישן). */
  dqThanks:  'תודה ששלחת את החידון!',
  dqThanksB: 'מי שעובר את החידון מקבל כרטיס נוסף בהגרלה.',
  dqPassH:   'עברת את החידון!',
  /* עבר והשרת מצא את השורה — בלי כרטיסים במסך הסיום (בריף 5.11). */
  dqPassB:   'החידון נשמר.',
  /* לא עבר בפעם הראשונה — הזדמנות שנייה, לא יותר */
  dqFail1H:  'הפעם החידון לא עבר.',
  dqFail1B:  'יש לך עוד ניסיון אחד: מתקנים רק את השאלות שסומנו ✗.',
  dqAgain:   'לתקן את הטעויות',
  /* לא עבר גם בשנייה */
  dqFail2H:  'החידון לא עבר הפעם.',
  dqFail2B:  'לומדים עם אבא והוא מאשר מהמכשיר שלו? מקבלים את שלושת הכרטיסים.',
  /* שמירת החידון מאומתת, והכרטיסים מהשרת (8.99.338). */
  /* התוצאה מיד, מהמכשיר (8.99.354): הציון ושורת ✓/✗ לפי סדר השאלות.
     {r} נכונות {n} שאלות · {i} מספר השאלה (לקורא המסך) */
  dqScore:  'ענית נכון על {r} מתוך {n}',
  dqMkOk:   'שאלה {i}: נכון',
  dqMkBad:  'שאלה {i}: לא נכון',
  /* מצב השמירה — שורה קטנה ונפרדת, לא מסך המתנה. "נשמר" רק אחרי אימות. */
  dqSaving: 'מסתנכרן…',
  dqSaveErrH: 'עוד לא נשמר.',
  dqResend: 'לנסות שוב',
  dqSavedS: '✓ נשמר',
  /* עבר, נשמר והכרטיס אומת — רגע לפני המעבר לבית */
  dqGoTk:   'עוברים לכרטיסים שלך…',
  dqTk1: 'יש לך כרטיס אחד בהגרלה על דף {daf}.',
  dqTkN: 'יש לך {n} כרטיסים בהגרלה על דף {daf}.',
  dqTkDrawn: 'ההגרלה על הדף הזה כבר בוצעה.',
  dnTkL: 'כרטיס הלימוד שלך נרשם.',
  /* המשפט הגדול במסך הסיום (8.99.948, אחיאסף). {t} - הזמן, {n} - מספר הדקות.
     dnTmLine0 - כשהלימוד לא נכנס להגרלה (עבר מהר, חזרה, לא רשום). */
  dnTmLine: 'למדת במשך {t} ונכנסת להגרלה.',
  dnTmLine0: 'למדת במשך {t}.',
  dnTime0:  'פחות מדקה',
  dnTm1:    'דקה אחת',
  dnTmN:    '{n} דקות',
  /* מסך הסיום — האם הלימוד נספר (8.99.688). ריק = לא מוצג. */
  segNo:    'עברת מהר, הלימוד לא נכנס להגרלה. אפשר לחזור ולקרוא בנחת',
  segNoH:   'עברת מהר על הדף',
  segNoP:   'הלימוד לא נכנס להגרלה. אפשר לחזור ולקרוא בנחת',
  /* חזרה בחנוכה — מסך הסיום של מי שכבר למד את הדף בעבר (8.99.770). ריק = מסך רגיל. */
  revOkH:   'יישר כוח על החזרה!',
  revOkP:   '',
  revNoH:   'עברת על הדף מהר מדי',
  revNoP:   'כדי שזה ייחשב חזרה על הדף, צריך לקרוא בנחת. אפשר לחזור ולקרוא שוב',
  revSeal:  '🕎',
  /* הכפתור שאחרי התשובות, בשאלה שהרכז הפעיל בה "הפניה לפירוש לנוער". */
  qYrBtn:   'כדאי לעיין בפירוש לנוער',
  /* --- פרסום לכל שאלה בנפרד — בעורך השאלה בדף האינטראקטיבי --- */
  qsDraft:    'טיוטה - התלמידים לא רואים',
  qsPub:      'פורסם',
  qsPend:     'טיוטה ממתינה לפרסום - התלמידים רואים את הגרסה הקודמת',
  qSaveDraft: 'שמירה (טיוטה)',
  qSaveLive:  'שמירה',
  qSavedLive: 'נשמר ואומת - התלמידים כבר רואים את השינוי.',
  qPublish:   'פרסם',
  qUnpub:     'ביטול פרסום',
  qDelSure:   'למחוק את השאלה (גם מהתלמידים)? האם אתה בטוח?',
  qPubOk:     'פורסם ואומת.',
  qUnpubOk:   'הפרסום בוטל ואומת. השאלה נשארה טיוטה.',

  /* --- כתובת שרת ישנה במכשיר ---
     ההגדרה במכשיר שונה מהכתובת שבקוד, ולכן השליחה נעצרת: שרת ישן
     אינו מכיר את הסינונים, ושולח לכולם. */
  apiOld:   'לא נשלח: במכשיר הזה שמורה כתובת שרת ישנה. ניהול ← הגדרות ← "חזרה לכתובת הקבועה".',

  /* --- עמוד השבוע --- */
  weekSoonT: 'חומרי הלימוד לדף זה בהכנה',
  weekSoonP: 'המצגת והחידה יעלו לקראת השבוע הזה.',

  /* --- הדף האינטראקטיבי — העמוד שבין הבאנר לדף (#week=) --- */
  wkInter:   'הדף האינטראקטיבי',
  wkSugAlt:  'הסוגיה היומית',
  wkQuiz:    'לענות על החידון',
  wkYomi:    'לומדים מגילה ביומי',
  /* המתג בתחתית — כבוי עד שמדליקים. דלוק: "פתיחת הדף" שבבאנר
     פותחת ישר את מה שנבחר כאן בפעם הקודמת. */
  wkKeep:    'זכרו את הבחירה',
  wkKeepSub: 'בפעם הבאה "פתיחת הדף" יפתח ישר את מה שבחרתם',
  /* שאר המלל של העמוד — עד 8.99.431 ישב בקוד של העמוד הראשי. */
  wkBack:     '→ חזרה למסלול',
  wkMas:      'מסכת {m}',
  wkDafT:     'דף {d}',
  wkPrint:    'צורת הדף',
  wkPrintSub: 'הדף להדפסה',
  wkChav:     'פירוש חברותא',
  wkChavSub:  'ביאור על הדף',
  wkNotYet:   'הקישור יתווסף בקרוב.',
  /* המדריך ליומי — במסכת מגילה בלבד, ורק כשהמתג בניהול דלוק */
  yomiT:     'לומדים מגילה ביומי',
  yomiNote:  'יומי פתוחה כעת בחינם לילדי החמ"ד. ייתכן וזה ישתנה בהמשך.',
  yomi1T:    'מתחילים ללמוד',
  yomi1:     'לוחצים על הכפתור הירוק "התחל ללמוד".',
  yomi2T:    'מוסיפים מסלול',
  yomi2:     'לוחצים על "הוספת/מחיקת מסלול".',
  yomi3T:    'בוחרים מגילה',
  yomi3:     'ב"מסלולים אישיים" בוחרים "מגילה".',
  yomi4T:    'מגיעים למסלול',
  yomi4:     'מדפדפים בחצים ימינה או שמאלה עד שמופיע "מגילה".',
  yomi4Pic:  'בצילום מופיע מסלול אחר, לדוגמה.',
  yomiGo:    'פתיחת יומי',
  /* קישור הכניסה ליומי, כפי שנמסר — לא לדף מסוים במגילה */
  yomiUrl:   'https://hemed.yomi.org.il/learning/home/main',
  yomiOk:    'הבנתי',
  /* מתג בתחתית המדריך — דלוק: הכרטיס פותח ישר את יומי, במכשיר הזה */
  yomiSkip:  'אני כבר לא צריך הדרכה',
  /* ניהול ← מה מוצג */
  admWkH:    'מה מוצג בדף האינטראקטיבי',
  admWkP:    'העמוד שבין הבאנר לדף עצמו.',
  admMid:    '"פתיחת הדף" עוברת בעמוד הזה',
  admMidSub: 'כבוי: הכפתור בבאנר פותח ישר את הדף. דלוק: נפתח קודם העמוד הזה.',
  admYomi:   'יומי - במסכת מגילה',
  admYomiSub:'כרטיס עם המדריך ללימוד מגילה באפליקציית יומי',

  /* --- ניהול ← מה קורה ← התלמידים שלי ---
     שני המספרים בראש המסך, ובורר ישיבה שמשנה אותם.
     {t} = מתי · {m} = מה השתבש · {n} / {c} / {l} = מספרים */
  mineTab:    'התלמידים שלי',
  mineAll:    'כל הישיבות',
  mineNoInst: 'ללא ישיבה',
  mineKids:   'תלמידים משתתפים',
  minePars:   'הורים נרשמו',
  mineParSub: '{c} מחוברים לתלמיד · {l} עוד לא חוברו',
  mineLoad:   'טוען…',
  mineOld:    'מוצג מה שנשמר במכשיר',
  mineFrom:   'מ-{n} ישיבות',
  mineOpen:   'לרשימת התלמידים בישיבה ←',
  mineFail:   'לא עודכן: {m}',
  mineAt:     'עודכן {t}',
  mineNone:   'עוד לא נקראה הרשימה. "רענון מהגיליון" למטה.',
  mineTest:   'משתמשי בדיקה אינם נספרים. הורה עם שני ילדים נספר פעם אחת; שם שהתלמיד כתב אינו הרשמת הורה.',

  /* --- ניהול: הלשוניות למעלה, ומה שבתוכן --- */
  admTabInst: 'ישיבות וצוות',
  admTabAmda: 'נוכחות בשיעור',
  admTabMore: 'עוד',
  /* --- מסך הניהול: לשוניות, בורר מוסד, התקנה והתראות (adm2) --- */
  admTStu: 'התלמידים',
  /* 8.99.356 — "כפילויות": אותו תלמיד פעמיים (twinRoute_ בשרת) */
  dupTab:   'כפילויות',
  /* 8.99.412 — "הורים": כמה רשומים, למדו ונתנו כרטיס (parStat_ בשרת) */
  parTab:   'הורים',
  parStH:   'הורים',
  parReg:   'הורים רשומים',
  parLink:  'מחוברים לבן',
  parLrn:   'למדו בטלפון שלהם',
  parGave:  'נתנו כרטיס לבן (מתחילת השנה)',
  parKids:  'בנים שקיבלו כרטיס מהורה',
  parWkH:   'לפי שבוע',
  parWk:    'שבוע {w}',
  parWkRow: '{p} הורים נתנו כרטיס ל-{k} בנים',
  parNone:  'עוד אף הורה לא נתן כרטיס.',
  parWait:  'בקשות "למדתי עם אבא" שממתינות לאישור ההורה',
  parWkWait: '{q} בקשות ממתינות לאישור ההורה',
  parInstH: 'לפי ישיבה',
  parInstRow: '{r} הורים רשומים · {p} נתנו כרטיס ל-{k} בנים',
  parNoInst: 'בלי ישיבה',
  /* 8.99.419 — התראה להורים שחסרים להם כרטיסים (parPush_ בשרת) */
  parPushH: 'התראה להורים שחסרים להם כרטיסים',
  parPushN: '{n} הורים - לבן של כל אחד מהם חסר כרטיס על שבוע שעבר',
  parPushT: 'הדף השבועי',
  parPushB: 'יש שבועות שעוד לא נתת עליהם כרטיס לבן שלך. לחיצה אחת - וכולם אצלו.',
  parPushGo: 'שליחה ל-{n} הורים',
  parPushOk: 'ההתראה יצאה ל-{n} הורים.',
  parPushFail: 'השליחה לא יצאה. נסה שוב.',
  parPushTo: 'הורים שחסרים להם כרטיסים',
  /* 8.99.671 — הורים שלא כתבו את שם הבן (parNoKid_ בשרת) */
  parNkH: 'התראה להורים שלא כתבו את שם הבן',
  parNkN: '{n} הורים - בלי שם הבן, ולכן הבן לא בהגרלות',
  parNkT: 'הדף השבועי',
  parNkB: 'כדי שהבן שלך ייכנס להגרלות, חסר לנו השם שלו. לחצו על "שינוי הפרטים" וכתבו את השם של הבן.',
  parNkTo: 'הורים שלא כתבו את שם הבן',
  parFail:  'לא הצלחתי לקרוא מהגיליון. נסה שוב.',
  /* 8.99.741 — הודעות אישיות להורים בוואטסאפ (admPmg) */
  pmgTab:     'הודעות להורים',
  pmgCnt:     'נשלחו {x} מתוך {y}',
  pmgSearch:  'חיפוש הורה',
  pmgFN:      'לא נשלח',
  pmgFS:      'נשלח',
  pmgFX:      'חסר פרט',
  pmgTplL:    'נוסח:',
  pmgTplEd:   'עריכה',
  pmgTplName: 'שם הנוסח',
  pmgTplHelp: '{שם} = שם ההורה, {שם הבן} = שם הבן',
  pmgTplSave: 'שמירה',
  pmgTplUse:  'שימוש',
  pmgTplDef:  'ברירת מחדל',
  pmgTplOk:   'הנוסח נשמר',
  pmgDefName: 'חנוכה',
  pmgTokPar:  '{שם}',
  pmgTokKid:  '{שם הבן}',
  pmgAnd:     'ו',
  pmgNoKidW:  'בנך',
  pmgKid:     'בן: {k}',
  pmgSentAt:  'נשלח {t}',
  pmgLrn:     'למד עם הבן לאחרונה: {d}',
  pmgNoTel:   'אין טלפון',
  pmgBadTel:  'טלפון לא תקין',
  pmgNoPar:   'חסר שם הורה',
  pmgNoKid:   'חסר שם בן',
  pmgWa:      'שליחה בוואטסאפ',
  pmgCopy:    'העתקה',
  pmgCopied:  'ההודעה הועתקה',
  pmgAgain:   'שליחה שוב',
  pmgUndo:    'ביטול סימון',
  pmgKidAdd:  'להשלים שם',
  pmgKidPh:   'שם הבן',
  pmgKidSave: 'שמירה',
  pmgNoKidGo: 'שליחה בנוסח בלי שם בן',
  pmgSaveFail: 'לא נשמר בגיליון - לנסות שוב',
  pmgNone:    'אין הורים ברשימה הזו.',
  /* 8.99.742 — ברירת מחדל: רק הורים בלי התראות; ותצוגה מקדימה של ההתראה עם שם הבן (בלי שליחה) */
  pmgAllOn:   'הצג הכל',
  pmgAllOff:  'רק הורים בלי התראות',
  pmgPushH:   'ההתראה להורים עם התראות - תצוגה מקדימה',
  pmgPushP:   'עוד לא נשלח כלום. כך תיראה ההתראה אצל כל הורה עם התראות פעילות, ומה ייפתח בלחיצה עליה.',
  pmgPushN:   '{n} הורים עם התראות',
  pmgPushAll: 'כל ההתראות',
  pmgPushT:   'משפחת {שם המשפחה} היקרה',
  /* 8.99.743 — ההתראה האישית: תוכן קצר, והנוסח המלא בלחיצה (מילה במילה של אחיאסף) */
  pmgPushB:   'אנחנו מזמינים אתכם להנות מדף גמרא, ביחד, אבא ובן, לאור הנרות. מחכה לכם בונוס בפנים.',
  pmgPushF:   'משפחת {שם המשפחה} היקרה,\n\n*חנוכה שמח!* רצינו להגיד ישר כוח על הלימוד עם {הבן}.\n\nאנחנו מקווים שהייתה לכם חוויה מעשירה ומשמעותית! אנחנו עושים הכל כדי להתאים את הלימוד לבנכם.\n\nאנחנו מזמינים אתכם להנות מדף גמרא, ביחד, אבא ובן, לאור הנרות.\n\n*בכל יום - הגרלה לבנים היקרים.*\n\nובנוסף, מחכה לכם *בונוס*: משחק משפחתי.',
  /* 8.99.744 — שם המשפחה בהתראה האישית; בלעדיו כל הצירוף מתחלף ב"הורים יקרים" */
  pmgTokFam:  '{שם המשפחה}',
  pmgFamPhr:  'משפחת {שם המשפחה} היקרה',
  pmgFamNone: 'הורים יקרים',
  pmgTokKid2: '{הבן}',
  pmgPushFull: 'בלחיצה על ההתראה:',
  pmgPushGo:  'שליחת ההתראה ל-{n} הורים',
  pmgPushOk:  'ההתראה יצאה לשליחה ל-{n} הורים',
  pmgPushFail: 'ההתראה לא יצאה - אפשר לנסות שוב',
  pmgPushSent: 'ההתראה הזו נשלחה {t}.',
  pmgPushTo:  'הורים עם התראות - הודעה אישית ({n})',
  /* 8.99.512 — ההורים בשמות (parList_ בשרת) */
  parLsH:     'ההורים בשמות',
  parLsAll:   'כולם',
  parLsMiss:  'למדו ולא נתנו כרטיס',
  parLsGave:  'נתנו כרטיס השבוע',
  parLsNoKid: 'לא חוברו לבן',
  parLsLrn:   'למד את הדף של השבוע ✓',
  parLsDafs:  '{n} דפים שלמים',
  parLsTk:    '{n} כרטיסים שנתן',
  parLsKidOk: '{k}: קיבל כרטיס השבוע ✓',
  parLsKidWait: '{k}: ביקש כרטיס - ממתין להורה',
  parLsKidNo: '{k}: עוד לא קיבל כרטיס השבוע',
  parLsKidL:  'למד את הדף',
  parLsDecl:  'מילא בטופס את {k} - לא חובר לבן',
  parLsNone:  'אין הורים ברשימה הזו.',
  parLpH:     'התראה למי שלמד ולא נתן כרטיס',
  parLpT:     'הדף השבועי',
  parLpB:     'למדת את הדף של השבוע! נשאר רק לתת לבן שלך את הכרטיס להגרלה.',
  parLpGo:    'שליחה ל-{n} הורים',
  parLpTo:    'הורים שלמדו ולא נתנו כרטיס',
  dupH:     'תלמידים שאולי רשומים פעמיים',
  dupP:     'כששם פרטי ושם משפחה מתאימים, גם חלקית, האיחוד נעשה לבד. כאן מה שצריך הכרעה: כינוי (יוסי/יוסף), אותו טלפון, או רק אותו שם משפחה.',
  dupLoad:  'בודק…',
  dupFail:  'לא הצלחתי לקרוא את הרשימה.',
  dupRetry: 'לנסות שוב',
  dupNone:  'אין כפילויות שמחכות להכרעה.',
  dupAuto:  '✓ אוחדו לבד עכשיו: {n}',
  dupN:     '{n} להכרעה',
  dupMore:  'מוצגים 400 מתוך {n}. אחרי שתטפל בהם יופיעו הבאים.',
  dupWhyPh: 'אותו טלפון',
  dupWhyNm: 'שם דומה',
  dupWhyLn: 'אותו שם משפחה',
  dupApp:   'באפליקציה',
  dupAtt:   'רק בנוכחות',
  dupPh:    'טלפון …{p}',
  dupGo:    'אותו תלמיד - לאחד',
  dupNo:    'לא אותו',
  dupAsk:   'לאחד את "{a}" ואת "{b}" לתלמיד אחד?\nהלימוד, הנוכחות והכרטיסים של שניהם יהיו שלו.',
  dupBad:   'לא נשמר - לנסות שוב',
  dupWa:    'וואטסאפ',
  admTitle: 'ניהול התוכנית',
  admHeroAll: 'מכל הישיבות לומדים את הדף השבועי',
  /* "דווחו" — מי שראש החטיבה דיווח עליו ועוד לא נרשם, נספר כלומד בחבורה. */
  repGrpH:    'מי שדווח ועוד לא נרשם',
  repGrpP:    'ראש חטיבה דיווח על 50 ונרשמו 6 - 44 האחרים נספרים במספר התלמידים בניהול, ' +
              'תחת "לומד בחבורה". הלוח של ראש החטיבה, השליחה וההגרלה נשארים על מי שבאפליקציה.',
  repGrpRow:  'נספרים כלומדים בחבורה',
  repGrpOn:   'דלוק',
  repGrpOff:  'כבוי - נספרים רק מי שנרשמו',
  /* דרכי הלימוד בטופס ההרשמה (waysAll) */
  waysAllH:   'דרכי הלימוד בהרשמה',
  waysAllP:   'כשהמתג כבוי, התלמיד רואה בהרשמה רק "עם אבא". הדלקה מחזירה את שלוש האפשרויות - עם אבא, בחבורה, לבד. מי שכבר נרשם בדרך אחרת לא מושפע.',
  waysAllRow: 'שלוש דרכי הלימוד',
  waysAllOn:  'דלוק - עם אבא, בחבורה, לבד',
  waysAllOff: 'כבוי - רק "עם אבא"',
  /* הסינון לפי מסכת מתחת לפס "סיימו" בלוח הניהול. שמות המסכתות — מ-TRACKS. */
  admMasAll:  'הכל',
  admStudio: 'סטודיו',
  /* קיצור בראש מסך הניהול אל עורך המצגות (עוד ← הדף) */
  admDecks:  'מצגות',
  admToApp: 'לאפליקציה',
  /* 8.99.352 */
  admAsStu: 'המסך שלי כתלמיד',
  admBackAdm: 'חזרה לניהול',
  admVer: 'גרסה',
  admTSetup: 'התקנה',
  admTPush: 'התראות',
  /* --- המבנה של 8.10.2026: ארבעה אזורים, פס "דחוף", כפתורים קבועים --- */
  admTDaf:   'הדף',
  admTTools: 'כלים',
  navCalls:  'שיחות',
  navInst:   'ישיבות',
  stuSubBoard: 'הלוח',
  stuSubSend:  'שליחה והודעות',
  stuSubSetup: 'התקנה',
  puTabSend:   'שליחה',
  puTabLog:    'מה יצא',
  puTabWho:    'מי מקבל',
  puTabTmpl:   'נוסחים לרכזים',
  puLogNone:   'עוד לא יצאו הודעות',
  instChipX: 'חזרה לכל הישיבות',
  hotStrip:  '⚠ דחוף · {n}',
  hotH:      'דחוף',
  hotAcc:    '🔑 ממתינים לאימות',
  hotFail:   '⚠ הודעות שלא יצאו',
  hotNone:   'אין כרגע שום דבר דחוף.',
  hotSub:    'להתרעות על אלה בטלפון הזה ←',
  hotCalls:  '📞 שיחות שהגיע זמנן',
  /* 8.99.443 — יום ראשון: תזכורת להגרלת חבר מביא חבר (בניהול בלבד). */
  hotCh: 'יום ראשון - הגרלת חבר מביא חבר',
  hotChReady: '{n} שולחנות מוכנים להגרלה. ההגרלה נפתחת רק בלחיצה שלך.',
  hotChReady1: 'שולחן אחד מוכן להגרלה. ההגרלה נפתחת רק בלחיצה שלך.',
  hotChBusy: 'יש הגרלה שמחכה לך: בחירת זוכה או אישור.',
  hotChGo: 'לאתגר החברים ←',
  hotCallDone: 'טופל',
  /* מוקד השיחות — שורה פתוחה לכל ישיבה */
  /* כולל מי שנספר מהנוכחות בלי הרשמה אישית — ולכן "משתתפים" (8.99.256). */
  yrGot:     '{n} משתתפים',
  yrCall:    'חיוג',
  yrWa:      'וואטסאפ',
  yrNoNext:  'הצעד הבא: לא ידוע',
  yrGotUnk:  'משתתפים: לא ידוע',
  yrAct:     'רכז פעיל',
  /* הגבלת ר"ם לכיתה שלו (8.99.527) — בשורה שלו ב"בניהול האישי". */
  limGC:     'רואה רק את הכיתה שלו: שכבה {g} · כיתה {c}',
  limNoGC:   'חסרות שכבה וכיתה. צריך להשלים לפני האישור - בלעדיהן הוא לא רואה תלמידים:',
  limG:      'שכבה',
  limC:      'כיתה',
  limSaveOn: 'שמירת הכיתה',
  limOth:    'גם {r} מאושר בישיבה הזו (אותו טלפון) - רואה את כל הישיבה.',
  limNoAcc:  'נרשם כר״ם, עוד לא ביקש גישה',
  limErr:    'לא נשמר: {m}',
  /* סימון רכז בשטח מתוך אנשי הקשר בסקירה (8.99.527). */
  ovMarkPc:  'סמן כרכז',
  ovUnmarkPc:'ביטול סימון כרכז',
  ovSwapPc:  'להחליף את {old} ב{new} כרכז בשטח?',
  ovSwapYes: 'החלפה',
  ovSwapNo:  'ביטול',
  yrNoPpl:   'אין איש קשר ברשימה',
  yrHist:    'היסטוריית שיחות · {n}',
  yshLooseH: 'לא משויכים · {n}',
  yshLooseSub: 'שורות שלא זוהו כמוסד מהרשימה. כפי שהן בגיליון - לבירור. לא נמחקו ולא שויכו.',
  yshLooseC: 'שורה מ"אנשי קשר"',
  yshLooseS: 'שורה מ"מצב ישיבות"',
  yshLooseA: 'שורה מ"הוספות יומן"',
  yshLooseL: 'שורה מ"יומן שיחות" - לבירור',
  yshMaybe:  'אולי אותה ישיבה כמו {t}?',
  ovTitle: 'סקירת הישיבות',
  ovLead: 'לכל ישיבה: כמה לומדים, ומי הרכז בשטח. החץ פותח את הפירוט ואת משפט הסיכום.',
  ovTotReg: 'נרשמו באפליקציה',
  ovTotAct: 'לומדים בפועל',
  ovTotActSub: 'לפי {k} מתוך {n} ישיבות שדיווחו',
  ovTotRegSub: 'ועוד {n} שדווחו בנוכחות בלבד',
  ovAttSmall: '+{n} בנוכחות',
  ovRowN: 'הצטרפו',
  ovRole_pc: 'רכז בשטח',
  ovRole_pr: 'ראש ישיבה',
  ovRole_ph: 'ראש חטיבה',
  ovRoleRam: 'ר״ם',
  ovRoleOther: 'אחר',
  ovAddP: '+ הוספת איש קשר',
  ovPName: 'שם',
  ovPPhone: 'טלפון',
  ovPRole: 'תפקיד',
  ovCall: 'שיחה עם {name}',
  ovWa: 'וואטסאפ ל{name}',
  ovPhoneSug: 'הצעה מאנשי הקשר',
  ovYesh: 'לומדים בישיבה',
  ovYeshPh: 'ריק = {n} (דיווח ראש החטיבה, או נוכחות)',
  ovGoIn: 'מסך הישיבה ←',
  ovActLeft: 'בטבלה נשארה עמודת "לומדים בפועל" ובה ערך שהוקלד. היא לא נמחקה אוטומטית - מחקו את הערכים (או את העמודה) בטבלה.',
  ovTotAll: 'הצטרפו',
  ovTotAllSub: 'בכל הישיבות - באפליקציה ובישיבה',
  ovTotYsh: 'ישיבות עם לומדים',
  ovTotYshSub: 'מתוך {n} ישיבות',
  ovLearn: 'לומדים',
  ovLearnSub: 'סיימו לפחות דף, או סומנו בנוכחות',
  ovSplit: 'באפליקציה {a} · לומדים בישיבה {b}',
  ovReg: 'נרשמו',
  ovAct: 'לומדים בפועל',
  ovActNone: 'לא ידוע',
  ovCoord: 'רכז',
  ovCoordNone: 'לא סומן רכז',
  ovNoteNone: 'אין עדיין משפט סיכום.',
  ovNoteAt: 'עודכן: {t}',
  ovOpen: 'משפט הסיכום',
  ovEdit: 'עדכון',
  ovSave: 'שמירה',
  ovCancel: 'ביטול',
  ovSaving: 'שומר…',
  ovSaved: 'נשמר בטבלה ✓',
  ovSaveFail: 'לא נשמר: {t}',
  ovActPh: 'מספר, או ריק אם לא ידוע',
  ovNotePh: 'משפט אחד - מה המצב בישיבה',
  ovLoading: 'טוען…',
  ovNoKey: 'הקישור הזה חסר את קוד הגישה.',
  ovBad: 'הקישור הזה אינו תקף יותר.',
  ovNet: 'לא הצלחתי להתחבר. נסו לרענן.',
  ovOld: 'השרת עוד לא עודכן לסקירה. נסו שוב בעוד כמה דקות.',
  ovNoSheet: 'טבלת הסקירה לא נמצאה.',
  ovOther: '{n} נרשמו בלי ישיבה מהרשימה - בחרו "מוסד אחר" בהרשמה. הם בסכום, ולא באף שורה.',
  ovSt_ok: 'דווח',
  ovSt_wait: 'טרם דווח',
  ovSt_none: 'אין עדיין נתונים',
  ovUpd: 'עודכן {t}',
  ovRefresh: 'רענון',
  ovAdmLinkH: 'קישור למנהלים והטבלה',
  ovAdmLinkSub: 'מי שמחזיק בקישור רואה רק את הסקירה, ויכול לעדכן לומדים בפועל ומשפט סיכום. אנשי קשר והיסטוריה - רק כאן.',
  ovAdmCopy: 'העתקת הקישור למנהלים',
  ovAdmCopied: 'הועתק ✓',
  ovAdmMake: 'יצירת קישור למנהלים',
  ovAdmNew: 'קישור חדש במקום הקיים',
  ovAdmNewAsk: 'ליצור קישור חדש? הקישור הקודם יפסיק לעבוד אצל כל מי שקיבל אותו.',
  ovLast: '{t}',
  ovLastNone: 'עוד לא היה קשר',
  ovTry: '{b} ליצור קשר: {t}',
  ovTryB: 'ניסיון',
  ovWaSent: 'נשלחה הודעת וואטסאפ: {t}',
  ovTabList: 'רשימה',
  ovTabMap: 'מפה',
  ovMapHome: 'חשמונאים',
  ovMapHaifa: 'חיפה',
  ovMapTA: 'תל אביב',
  ovTrip: 'מחשמונאים: {km} ק״מ · כ-{m} דק׳ · בעומס {t} דק׳',
  ovTripNote: '(הערכה קבועה מ-17.10)',
  moreAlonim: 'עלונים',
  aldlCardH: 'עלונים להורדה',
  aldlH: 'עלונים להורדה',
  aldlBack: 'חזרה',
  aldlSearch: 'חיפוש לפי מסכת או דף',
  aldlAll: 'הכול',
  aldlNew: 'החדש ביותר',
  aldlMeta: '{n} עמודים · פורסם {d}',
  aldlMetaD: 'פורסם {d}',
  aldlDl: '↓ הורדת PDF',
  aldlDling: 'מוריד…',
  aldlDlFail: 'ההורדה לא הצליחה. נסו שוב.',
  aldlClose: 'סגירה',
  aldlEmpty: 'עוד לא פורסמו עלונים - העלון הקרוב יופיע כאן',
  aldlNoHit: 'לא נמצאו עלונים לחיפוש הזה.',
  aldlLoad: 'טוען…',
  aldlFail: 'לא הצלחנו לטעון את העלונים.',
  aldlRetry: 'נסו שוב',
  aldlDenied: 'העלונים פתוחים לתלמידים, להורים ולצוות שרשומים בדף השבועי.',
  aldlFab: '↓ להורדת העלון השבועי',
  /* שני סוגים במאגר (8.99.749) — בריף "הזנה אוטומטית של עלונים לארגז הכלים". */
  aldlTyS: 'עלון לשבת',
  aldlTyB: 'חוברת מלאה של הדף',
  aldlName: '{mas}, דף {daf}, {ty}',
  aldlNameS: '{mas}, דף {daf}',
  aldlCatN: '{n} עלונים',
  aldlCatN1: 'עלון אחד',
  aldlCatNew: 'העדכני: {t}',
  aldlCatEmpty: 'עוד אין עלונים בקטגוריה הזו',
  aldlOther: 'עלונים נוספים',
  /* /alonim (8.99.751) — לשונית לכל מסכת, ושורה לכל דף עם שני כפתורים. */
  aldlMasT: 'מסכת {m}',
  aldlDafT: 'דף {d}',
  aldlBtnS: 'עלון לשבת',
  aldlBtnB: 'חוברת מלאה',
  aldlAllLink: 'כל העלונים',
  /* שיעור חי — live.html, הדף האינטראקטיבי (המארח) וניהול ← עוד (8.99.605). */
  lvTitle: 'שיעור חי',
  lvSub: 'עונים על החידות כאן, תוך כדי השיעור',
  lvHello: 'שלום {name}! עונים על החידות כאן, תוך כדי השיעור',
  lvWait: 'ממתינים לחידה הבאה…',
  lvSent: 'נשלח ✓',
  lvChange: 'אפשר לשנות עד החידה הבאה',
  lvOff: 'השיעור החי הסתיים. תודה שהשתתפת!',
  lvBad: 'הקישור הזה אינו פעיל.',
  lvLoad: 'מתחבר…',
  lvNetErr: 'החיבור מתעכב, מנסים שוב…',
  lvAnsErr: 'לא נשלח. נסו שוב.',
  lvPhH: 'מה מספר הטלפון שנרשמת איתו לדף השבועי?',
  lvPhGo: 'המשך',
  lvPhBad: 'צריך מספר טלפון מלא.',
  lvFirstH: 'יש כמה רשומים עם הטלפון הזה. מה השם הפרטי שלך?',
  lvFirstPh: 'השם הפרטי',
  lvNone: 'לא מצאנו אותך. השיעור החי פתוח לרשומים בדף השבועי.',
  lvJoin: 'להרשמה',
  lvSlow: 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.',
  lvBtn: 'שיעור חי',
  lvQrH: 'סרקו כדי לענות על החידות בטלפון',
  lvQrClose: 'סגירה',
  lvBar: 'שיעור חי · {n} מחוברים',
  lvAns: 'ענו על החידה: {a}',
  lvQr: 'ברקוד',
  lvEnd: 'סיום',
  lvEnded: 'השיעור החי הסתיים · {n} משתתפים',
  lvEndErr: 'הסיום לא נשמר. נסו שוב.',
  lvStartErr: 'לא הצלחנו לפתוח את השיעור החי. נסו שוב.',
  lvSetErr: 'החידה עוד לא הגיעה לטלפונים - מנסים שוב',
  moreLive: 'שיעור חי',
  moreTzura: 'דף מטקסט (ניסוי)',
  tzScanH: 'הדף החדש לתלמידים',
  tzScanP: 'התלמידים רואים את הדף החדש - בנוי מטקסט ומפוסק (היום: מגילה י). אפשר להחזיר את כולם לסריקה הישנה, מהפתיחה הבאה.',
  moreTzNew: 'הדף החדש',
  tzScanTo: 'חזרה לסריקה',
  tzScanBack: 'פתיחת הדף החדש לתלמידים',
  tzScanIsScan: 'התלמידים רואים את הסריקה הישנה.',
  tzScanFail: 'לא נשמר - נסו שוב.',
  tzPis: 'פיסוק',
  /* "התחדשנו" — חלון חד-פעמי בכניסה לדף (8.99.765, wnOpen_ ב-learn.html).
     {btn} = ציור של כפתור הפיסוק. */
  wnT: 'התחדשנו!',
  wnLead: 'הדף השבועי קיבל עיצוב חדש - נקי, ברור ונוח יותר לקריאה.',
  wnPisH: 'פיסוק בגמרא',
  wnPisB: 'הוספנו לגמרא פסיקים, נקודות ומירכאות, כדי שיהיה קל לקרוא. מעדיפים בלי? לחיצה על {btn} מסירה אותו.',
  wnQzH: 'החידה - בתוך הפירוש',
  wnQzB: 'מהיום החידה מופיעה מיד אחרי קריאת הפירוש. פשוט יותר לקרוא את הפירוש - ולענות על החידה.',
  wnGo: 'ללמוד',
  /* בטלפון לאורך, בקטע עם שורות רחבות — פעם אחת בכל דף (rotHint_ ב-learn.html) */
  rotHint: 'כדאי לסובב את המסך לרוחב',
  /* תודה לוגשל — בחלון "התחדשנו" ובתחתית העמוד הראשי (index, join). */
  vgThanks: 'תודה מכל הלב להוצאת וגשל, שעמדה לצידנו בצעדים הראשונים!',
  segMerge: 'איחוד',
  segSplit: 'פיצול',
  segExport: 'יצוא',
  tzdMergeSure: 'לאחד את קטע {a} עם קטע {b}? הפירוש לנוער, השאלות והאיורים של שניהם יוצגו יחד. הדף יתעדכן בעוד כמה דקות.',
  tzdSplitH: 'איפה מתחיל הקטע החדש? לחצו על המילה הראשונה שלו.',
  tzdSplitSure: 'לפצל את קטע {n} - קטע חדש מתחיל ב„{w}”? הדף יתעדכן בעוד כמה דקות.',
  tzdChavEd: '✎ תיקון הביאור',
  tzdChavSave: 'שמירה',
  tzdChavCancel: 'ביטול',
  tzdBusy: 'שומר…',
  tzdSaved: 'נשמר. הדף יתעדכן בעוד כמה דקות.',
  tzdFail: 'לא נשמר - נסו שוב.',
  navPrevT: 'הקטע הקודם',
  tzLabH: 'צורת הדף מטקסט - ניסוי',
  tzLabP: 'מגילה דף י: הדף נבנה מהטקסט, מחולק לקטעים, עם פירוש לנוער. רק במכשיר הזה - התלמידים לא רואים, ושום דבר לא נשמר.',
  tzLabGo: 'פתיחה בגופן OT Vilna (הנבחר)',
  tzLabEd: 'עריכת הפירוש לנוער',
  tzLabPis: 'פתיחה בגרסה המפוסקת',
  tzpBtn: '✎ פיסוק',
  tzpSave: 'שמירה',
  tzpCancel: 'ביטול',
  tzpBack: 'החזרה למה שהיה',
  tzpErrWord: 'אפשר לשנות רק סימנים: „{was}” השתנתה ל„{now}”.',
  tzpErrGone: 'אפשר לשנות רק סימנים: „{was}” נמחקה.',
  tzpErrMore: 'אפשר לשנות רק סימנים: „{now}” נוספה.',
  tzpErrColon: 'הנקודתיים של וילנא אחרי „{w}” צריכים להישאר.',
  tzpSaved: 'נשמר. התמונה של הדף תתעדכן בעוד כמה דקות.',
  tzpFail: 'לא נשמר - נסה שוב.',
  tzpNoKey: 'לא נשמר - חסרה סיסמת הסקריפט במכשיר (ניהול ← מערכת).',
  tzLabRomm: 'פתיחה בגופן Romm Vilna',
  tzLabFont: 'פתיחה בגופן {f}',
  tzLabOff: 'חזרה לדף הרגיל במכשיר הזה',
  lvAdmRow: '{n} משתתפים · {q} חידות',
  lvAdmP: 'ענה על {k} מתוך {q}',
  lvAdmNone: 'עוד לא היו מפגשים.',
  lvAdmFail: 'לא הצלחנו לטעון את המפגשים.',
  /* חלוקת פרסים — prasim.html וניהול ← עוד (8.99.602). */
  /* סקר בית המדרש הנודד - bmn.html (8.99.823; מ-8.99.924 - שם מהרשימה ואז מפה).
     המקומות - שורה לכל מקום. המיקום במפה לפי הסדר: 9 אזורי מודיעין, ואחריהם 3 יישובים. */
  bmnQ: 'איפה היית רוצה שיתקיים בית המדרש הנודד?',
  bmnHoods: 'מכבים\nרעות\nמוריה\nאבני חן\nהנביאים\nהשבטים\nהכרמים\nהציפורים\nמורשת',
  bmnTowns: 'חשמונאים\nגמזו\nבית חורון',
  bmnCity: 'מודיעין',
  bmnMapLbl: 'יער מודיעין\nיער בן שמן\nהגבעות הדרומיות\nהפרחים\nהנחלים\nמשואה',
  bmnPickG: 'באיזו שכבה אתה?',
  bmnPickC: 'באיזו כיתה?',
  bmnPickN: 'לחץ על השם שלך',
  bmnHad: 'כבר ענה',
  bmnNotMe: 'זה לא אני',
  bmnMapQ: 'סמן במפה את כל האזורים שמתאימים לך',
  bmnLoading: 'טוען את רשימת התלמידים...',
  bmnLoadErr: 'לא הצלחנו לטעון את הרשימה.',
  bmnRetry: 'נסה שוב',
  bmnNoKey: 'הקישור הזה לא מלא. פתח את הקישור ששלחו לך.',
  bmnSend: 'שליחה',
  bmnSending: 'שולח...',
  bmnThanks: 'תודה, הבחירה שלך נשמרה',
  bmnAlready: 'השם הזה כבר ענה על הסקר',
  bmnErr: 'השליחה לא הצליחה. אפשר לנסות שוב.',
  bmnResT: 'בית המדרש הנודד - הספירה לפי אזור',
  bmnResTot: 'ענו {n} תלמידים',
  bmnResNone: 'עדיין אין תשובות.',
  bmnResErr: 'לא הצלחנו לטעון את הספירה.',
  bmnResKey: 'סיסמת ניהול',
  bmnResGo: 'הצגת הספירה',
  bmnResDenied: 'הסיסמה לא אושרה.',
  bmnResRe: 'רענון',
  bmnResLink: 'הקישור לתלמידים',
  bmnResCopy: 'העתקה',
  bmnResCopied: 'הועתק ✓',
  prsTitle: 'חלוקת הפרסים',
  prsSub: 'יום שלישי, 1.12',
  prsBy: 'השם שלך',
  prsByPick: 'בחר את השם שלך',
  prsQ: 'אתה מגיע ביום שלישי 1.12 לחלוקת הפרסים?',
  prsY: 'אני מגיע',
  prsN: 'אני לא מגיע',
  prsErr: 'לא נשמר. נסו שוב.',
  prsLoad: 'טוען…',
  prsLoadErr: 'לא הצלחנו לטעון את הרשימה.',
  prsRetry: 'נסו שוב',
  prsDenied: 'הקישור הזה אינו פעיל. בקשו קישור חדש מרכז התוכנית.',
  prsEmpty: 'הרשימה עוד ריקה.',
  morePrs: 'חלוקת פרסים',
  prsAdmY: 'מגיעים',
  prsAdmN: 'לא מגיעים',
  prsAdmQ: 'עוד לא ענו',
  prsAdmH: 'הגיעו בפועל',
  prsStY: 'מגיע',
  prsStN: 'לא מגיע',
  prsStQ: 'לא ענה',
  prsHere: 'הגיע',
  prsSearch: 'חיפוש לפי שם',
  prsAdmLink: 'הקישור לתלמידים',
  prsAdmCopy: 'העתקת הקישור',
  prsAdmCopied: 'הקישור הועתק',
  prsAdmFail: 'לא הצלחנו לטעון. נסו שוב.',
  prsAdmNone: 'הלשונית "חלוקת פרסים" עוד ריקה',
  prsAdmNoHit: 'לא נמצא שם כזה',
  /* חידון חנוכה — chidon.html וניהול ← עוד (8.99.631). */
  hqTitle: 'חידון חנוכה',
  hqSub: 'חג אורים שמח!',
  hqGr: 'באיזו שכבה אתה?',
  hqCls: 'באיזו כיתה?',
  hqName: 'לחץ על השם שלך',
  hqNotMe: 'זה לא אני',
  hqQn: 'שאלה {i} מתוך {n}',
  hqNext: 'הבא',
  hqIntroGo: 'הבנתי',
  hqIntro: 'במבחן יש {n} שאלות.\nעליכם לענות נכון על {k} שאלות כדי לקבל ציון 100.\nמי שיענה נכון על כל {n} השאלות ישיג {max} נקודות.\n\nהחידון נושא פרסים - ולכן כדאי שתשיגו כמה שיותר נקודות!',
  hqPrev: 'הקודם',
  hqMiss1: 'לא ענית על שאלה אחת',
  hqMissN: 'לא ענית על {n} שאלות',
  hqMissP: 'לחץ על מספר השאלה כדי לחזור אליה:',
  hqMissGo: 'שליחה בכל זאת',
  hqSend: 'שליחת התשובות',
  hqSending: 'אנא המתן עד שהמבחן ייקלט',
  hqWaitS: 'זה עשוי לקחת עד {s} שניות',
  hqOff: 'אין קליטה. התשובות שמורות בטלפון ויישלחו לבד כשהקליטה תחזור. השאר את העמוד פתוח.',
  hqSaved: 'התשובות נשמרו',
  hqPend: 'התשובה שלך עדיין לא נקלטה. אנא השאר את האפליקציה פתוחה על המסך, והמתן בבקשה.',
  hqDone: 'כבר ענית',
  hqAgain: 'מבחן חדש - לתלמיד אחר',
  hqJoinH: 'רוצים להצטרף לדף השבועי?',
  hqJoinPc: 'מעולה! נשלח לך קישור להתקנה בוואטסאפ.',
  hqJoinErr: 'לא נשמר. נסו שוב.',
  hqClosed: 'החידון עוד לא פתוח',
  hqDenied: 'הקישור הזה אינו פעיל. בקשו קישור חדש מרכז התוכנית.',
  hqLoad: 'טוען…',
  hqLoadErr: 'לא הצלחנו לטעון את החידון.',
  hqRetry: 'נסו שוב',
  hqRTitle: 'חידון חנוכה - תוצאות',
  hqRUp: 'עודכן לפני {m} דקות',
  hqRUpNow: 'עודכן עכשיו',
  hqRCls: 'כיתה {gc} · {n} מתוך {t} ענו',
  hqRNo: 'לא ענה',
  hqRNone: 'עוד אין תוצאות.',
  moreHq: 'חידון חנוכה',
  hqAOpen: 'החידון פתוח לתלמידים',
  hqAClosed: 'החידון סגור לתלמידים',
  hqAOpenBtn: 'פתיחה לתלמידים',
  hqACloseBtn: 'סגירה לתלמידים',
  hqALinkS: 'הקישור לתלמידים',
  hqALinkR: 'הקישור לרבנים - התוצאות',
  hqACopy: 'העתקת הקישור',
  hqACopied: 'הקישור הועתק',
  hqASnap: 'התוצאות עודכנו {at} · ענו {n}',
  hqASnapNone: 'עוד אין תוצאות',
  hqASnapGo: 'עדכון התוצאות עכשיו',
  hqARows: 'שליחות בגיליון: {n}',
  hqATabMain: 'פתיחה וקישורים',
  hqAJoinH: 'לחצו "אני מצטרף" ({n})',
  hqAJoinP: 'מי לחץ "אני מצטרף" אחרי החידון. ממחשב - הובטח לו קישור להתקנה בוואטסאפ.',
  hqAJoinNone: 'עוד אף אחד.',
  hqAJoinPc: 'ממחשב',
  hqAJoinPh: 'מטלפון',
  hqAJoinWa: 'וואטסאפ',
  hqAJoinWaP: 'וואטסאפ להורה',
  hqAJoinNoPh: 'אין טלפון במאגר',
  hqAQs: 'השאלות',
  hqAResH: 'מי ענה',
  hqADraft: 'טיוטה',
  hqAPub: 'פורסמה',
  hqAPubGo: 'פרסום לתלמידים',
  hqAUnpub: 'החזרה לטיוטה',
  hqAEdit: 'עריכה',
  hqADel: 'מחיקה',
  hqAAdd: 'הוספת שאלה',
  hqAQ: 'השאלה',
  hqAAns: 'תשובה {i}',
  hqARight: 'זו הנכונה',
  hqAImg: 'תמונה (לא חובה)',
  hqAImgDel: 'הסרת התמונה',
  hqASave: 'שמירה',
  hqACancel: 'ביטול',
  hqAErr: 'לא נשמר. נסו שוב.',
  hqAWarn: 'כבר נשלחו {n} תשובות. הן יישמרו כפי שנשלחו, והניקוד יחושב מחדש מול השאלה המעודכנת.',
  hqAFail: 'לא הצלחנו לטעון. נסו שוב.',
  hqANeed: 'חסרים השאלה, ארבע התשובות או סימון הנכונה.',
  hqAImgBig: 'התמונה גדולה מדי.',
  /* משחק חנוכה בכיתה — mishak.html (8.99.648). */
  hgTitle: 'חידון חנוכה',
  hgSetH: 'חידון חנוכה בכיתה',
  hgSetP: 'מקרינים את המסך הזה בכיתה. התלמידים סורקים ומשחקים מהטלפון.',
  hgGr: 'שכבה',
  hgCls: 'כיתה',
  hgCount: 'כמה שאלות?',
  hgAll: '{n} (כולל שאלות קשות)',
  hgSrc: 'השאלות מבוססות על פניני הלכה',
  hgCreate: 'פתיחת משחק',
  hgFrom: 'מבית {link} של ישיבות בני עקיבא',
  hgFromL: 'הדף השבועי',
  hgJoinH: 'סורקים ומצטרפים!',
  hgJoined: '{n} הצטרפו',
  hgNoOne: 'מחכים לשחקנים…',
  hgStart: 'מתחילים!',
  hgBack: 'חזרה',
  hgReady: 'מתכוננים…',
  hgQn: 'שאלה {i} מתוך {n}',
  hgAnsN: 'ענו {n} מתוך {t}',
  hgRevNow: 'לחשוף עכשיו',
  hgLoading: 'טוען...',
  hgToLead: 'לטבלת המובילים',
  hgLead: 'המובילים',
  hgNextQ: 'לשאלה הבאה',
  hgToEnd: 'לזוכים!',
  hgEndH: 'הזוכים',
  hgNew: 'משחק חדש',
  hgEndGame: 'סיום המשחק',
  hgPts: '{p} נקודות',
  hgSong: '',
  hgSong2: '',
  hgMusicOn: '🔊 שיר',
  hgMusicOff: '🔇 שיר',
  hgNet: 'החיבור מתעכב…',
  hgNoQs: 'אין שאלות שפורסמו.',
  hgNoCls: 'אין רשימת תלמידים לכיתה הזו.',
  hgPEnter: 'מקלידים את קוד המשחק שעל הלוח',
  hgPGo: 'כניסה',
  hgPBad: 'אין משחק פתוח עם הקוד הזה',
  hgPName: 'לחץ על השם שלך',
  hgPIn: 'הצטרפת למשחק!',
  hgPWait: 'אנא המתן שהמשחק יתחיל',
  hgPLook: 'תסתכלו על הלוח…',
  hgPSent: 'התשובה נקלטה',
  hgPWaitAll: 'מחכים לשאר הכיתה…',
  hgModeH: 'איך משחקים?',
  hgWaBtn: 'שליחת הקישור בוואטסאפ',
  hgWaTx: 'בואו לשחק איתי בחידון חנוכה! {url}',
  hgMePlay: 'גם אני משחק',
  hgMeHost: 'מסך המפעיל',
  hgMeBack: 'חזרה למשחק שלי',
  hgSetPT: 'המשתתפים סורקים את הברקוד מהטלפון שלך, ומשחקים כל אחד בטלפון שלו.',
  hgModeP: 'על מקרן',
  hgModePD: 'השאלות על מסך גדול - כולם צופים, ועונים מהטלפון.',
  hgModeT: 'בלי מקרן',
  hgModeTD: 'כל אחד רואה את השאלות בטלפון שלו, ועונה שם.',
  hgPWaitT: 'אנא המתן שהמשחק יתחיל',
  hgPRightIs: 'התשובה הנכונה:',
  hgPmTop: 'המובילים',
  hgPmTopEnd: 'הטבלה הסופית',
  hgOSetH: 'חידון חנוכה',
  hgOSetP: 'מקרינים את המסך הזה. המשתתפים סורקים, מקלידים את השם - ומשחקים מהטלפון.',
  hgPType: 'מה השם שלך?',
  hgPTypeGo: 'נכנסים!',
  hgPShort: 'כתבו את השם שלכם',
  hgPDup: 'השם הזה כבר במשחק - הוסיפו משהו (למשל אות משם המשפחה)',
  hgPFull: 'המשחק מלא',
  hgOWaitAll: 'מחכים לשאר המשתתפים…',
  /* ההכרזה על הזוכים (8.99.691): שלישי, שני, ראשון — ואז כל השאר. */
  hgPod3: 'במקום השלישי…',
  hgPod2: 'במקום השני…',
  hgPod1: 'ובמקום הראשון…',
  hgPodWait: 'מכריזים על הזוכים - הסתכלו על הלוח!',
  /* הזמנה לדף האינטראקטיבי — רק בסוף המשחק (8.99.691). ריק = לא מוצג. */
  hgJoinScan: 'סורקים - ומצטרפים',
  hgJoinApp: 'רוצים להצטרף לדף האינטראקטיבי?',
  hgBandH: 'רוצים להצטרף?',
  hgBandP: 'דף גמרא אינטראקטיבי בטלפון - עם חידון, הגרלות ופרסים.',
  hgBandWa: 'להעביר בווצאפ',
  hgBandWaTx: '🕎 חנוכה שמח!\n\nמכירים את הדף השבועי?\n\nלומדים גמרא בדרך חווייתית ואינטראקטיבית - ישירות מהטלפון! 📱\n\nעם חידונים, אתגרים, הגרלות ופרסים שווים 🎁\n\nהצטרפו והתחילו ללמוד!\n\n👉 {link}',
  hgJoinWhat: 'לא יודע מה זה? לחץ',
  hgPRight: 'נכון!',
  hgPWrong: 'לא הפעם',
  hgPNoAns: 'לא הספקת לענות',
  hgPStreak: '🔥 {n} ברצף',
  hgPRank: 'מקום {r} מתוך {of}',
  hgPEnd: 'המשחק נגמר!',
  hgPLate: 'הזמן נגמר',
  hgPKick: 'השם שלך נכנס מטלפון אחר.',
  hgPBack: 'זה אני - להיכנס מכאן',
  hgPOther: 'לא אני',
  hqAGame: 'הקישור למשחק בכיתה - לרבנים (מקרינים)',
  /* המשחק הכללי (8.99.691) — /mishak בלי מפתח: כל משתתף מקליד את השם שלו. */
  hqAGameO: 'קישור כללי למשחק - להפצה (כל משתתף מקליד את השם שלו)',
  /* איורי השאלות (8.99.691) — מתעדכנים מהתיקייה רק בלחיצה. */
  hqAImgH: 'איורים לשאלות המשחק',
  hqAImgSt: '{n} איורים · עודכנו {t}',
  hqAImgNone: 'עוד אין איורים.',
  hqAImgBtn: 'עדכון האיורים מהתיקייה',
  hqAImgGo: 'העדכון התחיל - האיורים יתחלפו בעוד כ-3 דקות.',
  hqAImgErr: 'לא הצלחנו להתחיל את העדכון: {m}',
  /* רישום לאירוע צמאה — tzama.html (8.99.575). */
  tzmTitle: 'רישום לאירוע צמאה',
  tzmSub: 'יום ראשון, 29.11 · סמנו את התלמידים מהשכבה שלכם שנרשמים לאירוע.',
  tzmBy: 'השם שלך',
  tzmByP: 'נא רשמו את שמכם, כדי שנדע מי אישר לתלמידים להגיע.',
  tzmByGo: 'המשך',
  tzmByPick: 'בחרו את השם שלכם',
  tzmByNone: 'השם שלי לא ברשימה',
  tzmRamQ: 'אתה מגיע לצמא"ה?',
  tzmClosed: 'ההרשמה לצמא"ה נסגרה.',
  tzmAllBtn: 'כל התלמידים לפי כיתה - מי רשום',
  tzmAllH: 'מי רשום לצמא"ה - לפי כיתה',
  tzmAllBack: '→ חזרה',
  tzmAllCls: '{cls} · רשומים {n} מתוך {t}',
  tzmAllOn: 'רשום',
  tzmAllLink: 'קישור לצפייה בלבד - לשליחה',
  tzmAllTot: 'רשומים לצמא"ה: {n}',
  busTtlP: 'אישור הורים - צמא"ה',
  busSubP: 'בחר את הכיתה שלך וסמן לכל תלמיד אם יש אישור הורים.',
  busTtlA: 'צמא"ה - מנהל האירוע',
  busTtlB: 'צמא"ה - רבני אוטובוס',
  busTtlAdm: 'צמא"ה - אוטובוסים',
  busSubA: 'סימון הגעה, העברה בין אוטובוסים וחיפוש. מתעדכן לבד.',
  busSubB: 'עומדים בכניסה ומסמנים כל תלמיד שעולה. בלי אישור הורים - לא עולים.',
  busLoad: 'טוען…',
  busErr: 'לא הצלחנו לטעון. מנסים שוב…',
  busDenied: 'הקישור אינו תקין.',
  busFail: 'לא נשמר. נסו שוב.',
  busFlagY: 'יש אישור הורים',
  busFlagN: 'אין אישור הורים',
  busTabP: 'אישור הורים',
  busTabB: 'עלייה לאוטובוס',
  busNoApQ: 'ל{n} אין אישור הורים',
  busNoApYes: 'ההורים אישרו עכשיו - מאשר ומעלה',
  busNoApNo: 'לא עולה עדיין',
  busNoApN: '{n} תלמידים בלי אישור הורים',
  busApAtBus: 'בעלייה לאוטובוס · {n}',
  busPickG: 'שכבה',
  busPickC: 'כיתה',
  busPCount: '{cls} · מאושרים {y} מתוך {t}',
  busApY: 'יש אישור',
  busApN: 'אין אישור',
  busApBy: 'ר"ם {cls}',
  busApAdmSet: 'נקבע בניהול',
  busApAdm: 'אישור הורים:',
  busApRav: 'לפי הר"ם',
  busStaff: 'צוות',
  busMark: 'סימון הגעה',
  busHereOn: '✓ הגיע',
  busMove: 'אוטובוס:',
  busTab: 'אוטובוס {b}',
  busNone: 'לא משובצים',
  busOver: '{n} מעל הקיבולת',
  busCount: 'הגיעו {h} מתוך {t}',
  busMgr: 'מנהל: {n}',
  busSearch: 'חיפוש תלמיד',
  busEmpty: 'אין כאן אף אחד.',
  busPickName: 'לחץ על השם שלך',
  busNoNames: 'עוד לא הוזנו שמות לאוטובוסים.',
  busChgName: 'החלפת שם',
  busReset: 'איפוס הרשימה לסימון מחדש (נסיעה חזרה)',
  busResetQ: 'לאפס את הסימונים של אוטובוס {b}? פעולה זו לא ניתנת לביטול',
  busResetType: 'להמשך - כתוב "{w}"',
  busResetWord: 'אפס',
  busResetNo: 'ביטול',
  busResetYes: 'כן, אפס',
  busResetOk: 'הסימונים של אוטובוס {b} אופסו ({n}).',
  busLast: 'איפוס אחרון: {t} · {by} · {n} סימונים',
  busUndo: 'שחזור הסימונים שאופסו',
  busUndoOk: 'שוחזרו {n} סימונים.',
  busUndoNone: 'אין איפוס לשחזר.',
  busAdmH: 'אוטובוסים',
  busAdmOpen: 'מסך האוטובוסים (שיבוץ, הגעה, אישור הורים)',
  busAdmP: 'קישור לרבנים - אישור הורים ועלייה',
  busAdmA: 'קישור למנהלי האירוע',
  busAdmCap: 'מקומות באוטובוס',
  busAdmCnt: 'מספר אוטובוסים',
  busAdmSave: 'שמירה',
  busAdmSaved: 'נשמר.',
  busAdmRetry: 'נסה שוב',
  busTabLive: 'עלו {h}/{cap}',
  busLive: 'עלו {h} · מתוכנן {n} · פנויים {f}',
  busFull: 'אוטובוס {b} מלא',
  busLeftH: 'נשארו בלי מקום:',
  busMoveTo: 'העברה לאוטובוס {b}',
  busNoRoom: 'אין אוטובוס עם מקום פנוי',
  busMovedTo: 'הועבר לאוטובוס {b}',
  busFullBtn: 'מילאתי את האוטובוס',
  busMgH: 'ניהול האוטובוסים - קיבולת, הוספה והסרה',
  busMgCap: 'מקומות:',
  busMgAdd: 'אוטובוס חדש',
  busMgAddBtn: 'הוספה',
  busMgDel: 'הסרת אוטובוס {b}',
  busMgUsed: 'אי אפשר להסיר - יש באוטובוס תלמידים או רבנים. העבר אותם קודם.',
  busMgLast: 'אפשר להסיר רק את האוטובוס האחרון.',
  busMgBadCap: 'כתוב מספר מקומות (1-199).',
  busFullOn: '✓ האוטובוס מלא',
  busNewIn: 'נוספו עוד תלמידים לאוטובוס שלך',
  busNoCome: 'לא מגיע',
  busInT: 'אתה עומד בכניסה לאוטובוס',
  busIn1: 'עומדים בדלת האוטובוס, הטלפון ביד.',
  busIn2: 'תלמיד עולה - לוחצים "סימון הגעה" ליד השם שלו ✓',
  busIn3: 'עולה רק מי שברשימה ומסומן "יש אישור הורים". בלי אישור הורים - לא עולים.',
  busIn4: '',
  busIn5: 'אם יישארו מקומות, נוסיף לרשימה שלך עוד תלמידים - הם יופיעו אצלך לבד.',
  busInWhy: 'כך העלייה זורמת מהר, בלי ספירות ובלי רשימות נייר, ובכל רגע יודעים מי בפנים, מי חסר וכמה מקומות נשארו.',
  busInNet: 'הסימון נשמר בטלפון גם בלי קליטה.',
  busInGo: 'הבנתי, מתחילים',
  busInAgain: 'איך זה עובד?',
  busAdmTabs: 'שמות המנהלים והרבנים - בגיליון הפרטי, לשונית "צמאה - אוטובוסים".',
  tzmRamY: 'אני מגיע',
  tzmRamN: 'אני לא מגיע',
  tzmRamErr: 'לא נשמר. נסו שוב.',
  tzmAdmRams: 'ר"מים מגיעים: {y} · לא מגיעים: {n} · עוד לא ענו: {q}',
  tzmAdmRamsNone: 'הר"מים - הלשונית "צמאה - ר"מים" עוד ריקה',
  tzmByNeed: 'כתבו את השם שלכם לפני השמירה',
  tzmStepG: 'בחרו שכבה',
  tzmStepC: 'בחרו כיתה',
  tzmClsNum: 'מספר הכיתה',
  tzmClsGo: 'המשך',
  tzmCls: 'כיתה {cls}',
  tzmNoList: 'אין לנו רשימת תלמידים לכיתה הזו - הוסיפו את השמות כאן.',
  tzmAddPh: 'שם תלמיד שלא ברשימה',
  tzmAdd: 'הוספה',
  tzmByLine: 'נרשם ע״י {n}',
  tzmSave: 'שמירה ({n})',
  tzmSaving: 'שומר…',
  tzmSaved: 'נשמר ✓',
  tzmFail: 'לא נשמר. הסימונים נשארו - נסו שוב.',
  tzmLoad: 'טוען…',
  tzmLoadErr: 'לא הצלחנו לטעון את רשימת התלמידים.',
  tzmRetry: 'נסו שוב',
  tzmDenied: 'הקישור הזה אינו פעיל. בקשו קישור חדש מרכז התוכנית.',
  moreTzm: 'אירוע צמאה',
  tzmAdmLink: 'הקישור לרכזי השכבה',
  tzmAdmCopy: 'העתקת הקישור',
  tzmAdmCopied: 'הקישור הועתק',
  tzmAdmTot: 'נרשמו {n} תלמידים',
  tzmAdmNone: 'עוד לא נרשם אף תלמיד.',
  tzmAdmList: 'העתקת הרשימה',
  tzmAdmListOk: 'הרשימה הועתקה',
  tzmAdmFail: 'לא הצלחנו לטעון. נסו שוב.',
  /* שוברי קפיטריה בלפיד (8.99.821) — בית התלמיד, הקופה (kupa.html) והניהול. */
  cafH: 'שוברי קפיטריה',
  cafN: '{n} שיעורי הפסקה',
  cafNext: 'עוד {n} שיעורים לשובר של ₪{a}',
  cafNext1: 'עוד שיעור אחד לשובר של ₪{a}',
  cafV: 'השוברים שצברת: {v}',
  cafBal: 'יתרה פתוחה: ₪{b}',
  cafCode: 'הקוד שלך',
  cafNcT: 'מומלץ להחליף קוד אחרי שימוש',
  cafNcBtn: 'לקוד חדש',
  cafNcNote: 'כסף שנוצל עם הקוד שלך לא ניתן להחזרה.',
  cafNcErr: 'לא הצלחנו להחליף. נסו שוב.',
  kupaTitle: 'קופת הקפיטריה',
  kupaPin: 'קוד כניסה',
  kupaPinGo: 'כניסה',
  kupaPinBad: 'קוד הכניסה שגוי',
  kupaOff: 'הקופה סגורה כרגע',
  kupaName: 'שם התלמיד',
  kupaCode: 'קוד אישי (4 ספרות)',
  kupaFind: 'בדיקת יתרה',
  kupaNone: 'לא נמצא תלמיד עם השם והקוד האלה',
  kupaBal: 'יתרה: ₪{b}',
  kupaOk: 'אישור',
  kupaDone: 'נרשם ₪{a}. יתרה: ₪{b}',
  kupaOver: 'אין מספיק יתרה',
  kupaErr: 'לא נשמר - נסו שוב',
  kupaNext: 'תלמיד הבא',
  moreCaf: 'שוברי קפיטריה',
  cafAdmOn: 'דולק - התלמידים רואים, והקופה פתוחה',
  cafAdmOff: 'כבוי',
  cafAdmTurnOn: 'להדליק',
  cafAdmTurnOff: 'לכבות',
  cafAdmPin: 'קוד הכניסה לקופה',
  cafAdmPinSet: 'נקבע',
  cafAdmPinNone: 'עוד לא נקבע',
  cafAdmPinSave: 'שמירה',
  cafAdmPinBad: '4 עד 8 ספרות',
  cafAdmLink: 'הקישור לקופה',
  cafAdmStu: 'תלמיד',
  cafAdmLs: 'שיעורים',
  cafAdmEr: 'נצבר',
  cafAdmUs: 'מומש',
  cafAdmBal: 'יתרה',
  cafAdmTot: 'סה״כ',
  cafAdmLog: 'יומן הרכישות',
  cafAdmMon: 'סיכום חודשי',
  cafAdmMonRow: '{m}: ₪{s} ({n} רכישות)',
  cafAdmNone: 'אין עדיין שיעורי הפסקה',
  /* כרטיס השיעורים לתלמיד לפיד (אחיאסף, 28.12) — גם כשהשוברים כבויים. */
  cafLsH: 'שיעורי ההפסקה',
  cafLsN: 'נכחת ב-{n} שיעורים',
  /* הקופה הגמישה (אחיאסף, 28.12): לוחצים על הסכומים והם מצטרפים. */
  kupaSum: 'לתשלום: ₪{a}',
  kupaClear: 'ניקוי',
  cafAdmAmts: 'הסכומים בקופה',
  cafAdmAmtsBad: 'מספרים שלמים, מופרדים בפסיק (למשל 5,10)',
  /* תווית "הדף השבועי" והזמנה לבעלי התווית (8.99.578, אחיאסף אישר 23.11). */
  tzmBadge: 'הדף השבועי',
  tzmRqLine: 'ביקש להירשם - מחכה לאישור',
  tzmInvK: 'כל הכבוד על הלימוד בדף השבועי! כבונוס, אפשר להירשם לצמא"ה ביום ראשון 29/11. ההרשמה היא עד הערב, על סמך מקומות פנויים. אחרי שתירשם נבקש אישור סופי מהרב שלך.',
  tzmInvBtn: 'להרשמה',
  tzmInvSent: '✓ נשלח לאישור הרב',
  tzmInvErr: 'לא נשלח. נסו שוב.',
  tzmInvP: 'בנכם למד בדף השבועי, ובזכות זה הוא מוזמן להירשם לצמא"ה ביום ראשון 29/11. ההרשמה היא עד הערב, על סמך מקומות פנויים, ובאישור הרב. כדאי לשאול אותו!',
  tzmPushKB: 'כל הכבוד על הלימוד בדף השבועי! בונוס מיוחד בשבילך: אפשר להירשם לצמא"ה ביום ראשון. נשארה רק הערב להירשם.',
  tzmPushPB: 'בנכם למד בדף השבועי, ובזכות זה הוא מוזמן להירשם לצמא"ה ביום ראשון 29/11. ההרשמה היא עד הערב, על סמך מקומות פנויים, ובאישור הרב. כדאי לשאול אותו!',
  tzmAdmInv: 'ההזמנה לבעלי התווית (בבית התלמיד וההורה)',
  tzmAdmOn: 'מוצגת · להעלמה',
  tzmAdmOff: 'מוסתרת · להצגה',
  tzmAdmRq: 'ביקשו להירשם - מחכים לאישור הרב: {n}',
  tzmAdmLeft: 'נשארו {n} כרטיסים',
  tzmAdmOver: 'חריגה של {n} כרטיסים',
  tzmAdmLeftOf: 'מתוך {t} · נרשמו {n}',
  tzmAdmGr: 'שכבה {g} · נרשמו {n}',
  /* קישור התלמידים (8.99.582). */
  tzmStSub: 'יום ראשון, 29.11 · בחרו שכבה, כיתה ואת השם שלכם.',
  tzmStPick: 'לחצו על השם שלכם',
  tzmStAddPh: 'השם שלי לא ברשימה',
  tzmStGo: 'להרשמה - {n}',
  tzmStOk: '✓ הבקשה של {n} נשלחה',
  tzmStChg: 'ביטול ההרשמה',
  tzmStChgErr: 'לא הצלחנו לבטל. נסו שוב.',
  tzmStPend: 'מחכה לאישור של הרב שלך',
  tzmStBack: 'זה יכול לקחת יומיים, נא להתאזר בסבלנות. אנחנו מאוד רוצים להגיד כן לכל אחד, ואם לא תהיה אפשרות, נכתוב לך שהכרטיסים אזלו.\n\nתוכל להיכנס לכאן ולבדוק אם הבקשה אושרה.',
  tzmStReg: '✓ הבקשה שלך אושרה',
  tzmStNo: 'לצערנו אזלו הכרטיסים.',
  tzmLsBadge: 'לומד תורה לשמה',
  tzmAdmLs: 'תווית "לומד תורה לשמה" לר"מים',
  tzmAdmLsOn: 'מוצגת · להעלמה',
  tzmAdmLsOff: 'מוסתרת · להצגה',
  tzmStRegNow: '✓ הרב שלך כבר אישר אותך. ברוך הבא!',
  tzmAdmSLink: 'הקישור לתלמידים',
  tzmAdmPq: 'בקשות של תלמידים - מחכות לאישור שלך: {n}',
  tzmAdmPqGo: 'אישור הכיתה ({n})',
  tzmAdmPqNone: 'אין בקשות של תלמידים שמחכות לאישור.',
  /* הזמנת חוברות חנוכה — chanuka.html (8.99.530). */
  /* בקשה למחיקת חשבון (mechika.html · 8.99.581) — דרישה של Google Play. */
  /* ערב אבות ובנים (erev.html, 8.99.821) */
  evTitle: 'ערב אבות ובנים',
  evLoad: 'מביא את הדף...',
  evClosed: 'הרישום לערב סגור כרגע.',
  evNoPage: 'הדף לא נטען. אפשר לפנות לצוות.',
  evQzH: 'חידון על עמוד {a}',
  evQzLead: 'עונים על כל השאלות ושולחים.',
  evQzGo: 'שליחת החידון',
  evQzNeed: 'נשארו שאלות בלי תשובה.',
  evHi: 'אתם מוזמנים לחוויה נפלאה של לימוד הורה ובן',
  evOpen: 'פתיחת הדף',
  evFmDad: 'ההורה',
  evFmKid: 'הבן',
  evFmFirst: 'שם פרטי',
  evFmLast: 'שם משפחה',
  evFmKidPhone: 'טלפון של הבן',
  evToPhone: 'לקבלת הכרטיס',
  evBackDaf: 'חזרה לדף',
  evInstPc: 'כדאי להתקין את הלימוד על המחשב - כך הוא נפתח מהר, גם מאייקון בשולחן העבודה.',
  evInstPcGo: 'התקנה',
  evQrWait: 'רגע, הפרטים עוד נשמרים...',
  evFmH: 'לפני שפותחים את הדף',
  evFmLead: 'ההורה מוביל את הלימוד המשפחתי: קודם הפרטים של ההורה, ואחריהם של הבן. בסוף הדף כל אחד סורק קוד בטלפון שלו, וההצטרפות כבר תהיה ממולאת.',
  evFmWho: 'מי ממלא את הפרטים?',
  evFmWhoKid: 'הבן',
  evFmWhoPar: 'ההורה',
  evPhWho: 'מי אתה?',
  evFmPhone: 'טלפון',
  evFmWhy: 'נשתמש בפרטים רק כדי לצרף אתכם ללימוד ולעזור בהתקנה.',
  evFmGo: 'שמירה ופתיחת הדף',
  evFmSending: 'שומר...',
  evFmFail: 'השמירה לא אושרה. בדקו את החיבור ונסו שוב.',
  evFmRetry: 'לנסות שוב',
  evFmNeedName: 'חסרים פרטים בשדות המסומנים.',
  evFmBadPhone: 'מספר הטלפון לא נראה תקין.',
  evQrH: 'ממשיכים ללמוד ביחד מהבית',
  evQrLead: 'סורקים את הקוד במצלמה של הטלפון - גם ההורה וגם הבן. ההצטרפות כבר ממולאת - מתקינים את האפליקציה, וממשיכים ללמוד יחד מהבית.',
  /* 8.99.858 (אחיאסף, 22.12): מסך קצר אחרי הפרטים, ומסך הכרטיס בסוף החידון. */
  evHowH: 'איך זה עובד?',
  /* 8.99.867 (אחיאסף, 22.12: "לא פסקה יבשה, כל שלב בפני עצמו עם איור"): שלושה שלבים. ההגרלה —
     בין המשפחות, והפרס להורה. */
  evHow1T: 'לומדים יחד',
  evHow1B: 'ההורה והבן עוברים יחד על הדף, צעד אחר צעד.',
  evHow2T: 'עונים על חידון קצר',
  evHow2B: 'בסוף העמוד מחכות כמה שאלות. עונים עליהן יחד.',
  evHow3T: 'הגרלה מיוחדת להורים',
  evHow3B: 'תודה שבאתם ללמוד עם הבנים: בסוף הערב מגרילים פיצה משפחתית - שני מגשים ולחם שום - לשולחן של כל הבית.',
  evHowGo: 'מתחילים ללמוד',
  /* 8.99.869 (אחיאסף, 22.12): שלושה כרטיסים להורה - התקנה, סיום עמוד א׳, סיום עמוד ב׳. */
  evHow3C: 'הכרטיס להגרלה מחכה להורה באפליקציה. סורקים את הקוד ומקבלים אותו.',
  evTk3H: 'הכרטיסים שלכם להגרלה',
  evTk3L1: 'הצטרפות',
  evTk3L2: 'סיום עמוד א׳',
  evTk3L3: 'סיום עמוד ב׳',
  evTk3More: 'כל כרטיס מגדיל את הסיכוי לזכות',
  evTkHere: 'לקבלת הכרטיס בטלפון הזה',
  evTkWon: 'זכיתם בכרטיס נוסף!',
  evTkWonGo: 'המשך',
  evPhHaveBtn: 'כבר יש לי את האפליקציה',
  evPhInsOff: 'הערב הסתיים. האפליקציה שלך מחכה לך, עם הדף השבועי.',
  evPhOffGo: 'פתיחת האפליקציה',
  evPhKidH: 'האפליקציה מותקנת ✓',
  evPhKidB: 'הערב כרטיסי ההגרלה מגיעים להורה. עזור לאבא או לאמא לסרוק את הקוד במחשב ולהתקין את האפליקציה, וכל המשפחה בפנים.',
  /* 8.99.870: חלון לתלמידי לפיד בלימוד, בזמן הערב. */
  evKidPopH: 'אתה בערב אבות ובנים?',
  evKidPopB: 'הערב כרטיסי ההגרלה מגיעים להורה. עזור לאבא או לאמא להתקין את האפליקציה, וכל המשפחה בפנים.',
  evKidPopGo: 'הבנתי',
  /* מסך המקרן (8.99.869) */
  evScrHi: 'ערב אבות ובנים',
  evScrSub: 'לומדים יחד את הדף השבועי',
  evScrQr: 'אין מחשב פנוי? סורקים ולומדים בטלפון',
  evScrFam: 'משפחות לומדות',
  evScrA: 'סיימו עמוד א׳',
  evScrB: 'סיימו עמוד ב׳',
  evScrTk: 'כרטיסים בהגרלה',
  evScrDraw: 'להגרלה',
  evScrHome: 'למסך הפתיחה',
  evScrGo: 'מגרילים!',
  evScrOrd: 'ראשון|שני|שלישי|רביעי|חמישי|שישי|שביעי|שמיני|תשיעי|עשירי',
  evScrWinH: 'זוכה {o}',
  evScrNext: 'לזוכה הבא',
  evScrEnd: 'מזל טוב לכל הזוכים!',
  evScrKey: 'סיסמת הניהול',
  evScrKeyGo: 'כניסה',
  evScrNone: 'עוד אין משפחות עם כרטיס',
  evDrGo5: 'להגריל {n} זוכים',
  evDrNextScr: 'לזוכה הבא במקרן',
  evDrShown: 'הוצגו במקרן: {k} מתוך {n}',
  evDrAgain: 'הגרלה מחדש',
  evTkH: 'תודה שלמדתם יחד!',
  evTkN: 'כרטיס מספר {n}',
  evTkWait: 'רושמים את הכרטיס...',
  evTkInst: 'הכרטיסים להגרלה מחכים להורה באפליקציה. סורקים את הקוד בטלפון של ההורה ומקבלים אותם. גם הבן יכול לסרוק ולהתקין, כדי להמשיך ללמוד יחד מהבית.',
  evToB: 'ממשיכים ללמוד את עמוד ב׳',
  evPhInsH: 'הכרטיס שלך בהגרלה ✓',
  evPhInsB: 'עכשיו ממשיכים ללמוד יחד במחשב. מחר האפליקציה תחכה לך כאן, עם הדף השבועי.',
  evQrCode: 'קוד גיבוי: {code}',
  evQrCodeHint: 'אם הטלפון מבקש קוד - מקלידים אותו שם.',
  evHelp: 'אם נתקעתם בהתקנה, אחיאסף כאן לעזור לכם',
  evPhLinking: 'מחבר את הטלפון...',
  evPhInstH: 'עכשיו מתקינים את האפליקציה',
  evPhInstLead: 'מתקינים את האפליקציה בטלפון, וממשיכים ללמוד יחד מהבית.',
  evPhInstBtn: 'התקנת האפליקציה',
  evPhHave: 'האפליקציה כבר מותקנת? פתחו אותה מהאייקון במסך הבית.',
  evPhWait: 'מחכה לאישור ההתקנה...',
  evPhTkH: 'יש לכם כרטיס להגרלה של הערב!',
  evPhTkB: 'מספר הכרטיס: {n}',
  evPhAmudB: 'ממשיכים ללמוד את עמוד ב׳ - כאן או בבית.',
  evPhAmudBGo: 'לעמוד ב׳',
  evPhExp: 'הקוד שסרקתם כבר לא בתוקף. הקלידו את קוד הגיבוי שמופיע במחשב.',
  evPhUsed: 'הקוד הזה כבר שויך. הקלידו את קוד הגיבוי שמופיע במחשב.',
  evPhOther: 'הטלפון הזה כבר משויך לרישום אחר בערב.',
  evPhCodeH: 'מקלידים את הקוד מהמחשב',
  evPhCodeL: 'קוד בן 6 ספרות',
  evPhCodeGo: 'המשך',
  evPhCodeBad: 'הקוד לא נכון. נסו שוב.',
  evPhCodeMany: 'יותר מדי ניסיונות. חכו כמה דקות, או פנו לאחיאסף.',
  evPhNet: 'אין חיבור. נסו שוב.',
  evPhRetry: 'לנסות שוב',
  evJoinCode: 'קיבלתם קוד בערב אבות ובנים? להקלדה',
  evTstBanner: 'מצב בדיקה - רישום כאן לא נכנס להגרלה של הערב',
  evTstSim: 'בדיקה: לדמות התקנה',
  moreErev: 'ערב אבות ובנים',
  evAdmPick: 'מה לומדים בערב',
  evAdmMas: 'מסכת',
  evAdmDaf: 'דף',
  evAdmPrev: 'תצוגה מקדימה',
  evAdmQs: 'החידון של עמוד א׳ ({n} שאלות)',
  evAdmNoQ: 'בעמוד א׳ של הדף הזה אין שאלות שפורסמו, ולכן לא יהיה חידון בערב. אפשר לשמור אותו כך.',
  evAdmNoPage: 'הדף הזה לא נטען בדף האינטראקטיבי.',
  evAdmSave: 'שמירת הבחירה',
  evAdmCur: 'בערב: {mas} דף {daf} עמוד א׳',
  evAdmCurQ: '{n} שאלות בחידון',
  evAdmInst: 'ישיבה',
  evAdmInstNone: 'בלי ישיבה',
  evAdmNeedDaf: 'כדי לפתוח - בוחרים דף, תצוגה מקדימה ושמירה.',
  evAdmKid: 'הבן: {n}',
  evAdmEnd: 'לסיים את הערב',
  evAdmEnded: 'הערב הסתיים - המחשבים עוברים לקוד הסריקה',
  evAdmUnend: 'לבטל את הסיום',
  evAdmNone: 'עוד לא נבחר דף.',
  evAdmOn: 'הרישום פתוח',
  evAdmOff: 'הרישום סגור',
  evAdmOpen: 'לפתוח את הרישום',
  evAdmClose: 'לסגור את הרישום',
  evAdmLink: 'קישור למחשב בישיבה',
  evAdmCopy: 'העתקה',
  evAdmCopied: 'הקישור הועתק',
  evAdmList: 'רישומים',
  evAdmSum: 'כרטיסים: {tk} · ממתינים: {w}',
  evAdmStWait: 'ממתין לטלפון',
  evAdmStLink: 'טלפון שויך - ממתין להתקנה',
  evAdmStTk: 'כרטיס {n}',
  evAdmApprove: 'ראיתי שהתקינו - לסמן',
  /* מסך המצב וההגרלה בניהול (8.99.858). */
  evAdmLive: 'מצב הערב - מתעדכן לבד',
  evAdmLReg: 'נרשמו',
  evAdmLA: 'סיימו את עמוד א׳',
  evAdmLB: 'הגיעו לעמוד ב׳',
  evAdmLIns: 'התקינו',
  evAdmLTk: 'כרטיסים',
  evAdmLTime: 'מהרישום עד סוף עמוד א׳: ממוצע {a} דק׳ · חציון {m} דק׳',
  evAdmIns: 'מותקן',
  evAdmWon: 'זכה',
  evAdmDraw: 'הגרלה על המסך',
  evDrPool: 'מי בהגרלה?',
  evDrIns: 'רק מי שהתקין ({n})',
  evDrAll: 'כל מי שיש לו כרטיס ({n})',
  evDrCnt: 'כמה זוכים?',
  evDrReg: 'כל מי שנרשם ({n})',
  evDrGo: 'להגריל',
  evDrNext: 'הזוכה הבא',
  evDrSpin: 'מגרילים...',
  evDrFam: 'משפחת {ln}',
  evDrOf: 'זוכה {i} מתוך {n}',
  evDrNone: 'אין עוד כרטיסים בהגרלה.',
  evDrEnd: 'זהו, כל הזוכים הוגרלו!',
  evDrClose: 'סגירה',
  /* מדריך ההתקנה לבדו — hatkana.html (8.99.865). */
  hkTitle: 'מדריך התקנה',
  hkLead: 'בוחרים את סוג הטלפון, ועוברים על השלבים אחד אחד.',
  evAdmBy: 'אושר ביד · {at}',
  evAdmContact: 'מותר ליצור קשר',
  evAdmFail: 'לא הצלחתי. נסו שוב.',
  evAdmReload: 'רענון',
  evAdmNoList: 'אין עדיין רישומים.',
  mkTitle: 'בקשה למחיקת חשבון',
  mkLead: 'כאן אפשר לבקש למחוק את החשבון שלך בדף השבועי, ואת כל הפרטים שנשמרו: שם, טלפון, ישיבה, הלימוד והכרטיסים להגרלה. זו זכותך המלאה. הורה יכול לבקש גם בשביל הילד שלו.',
  mkName: 'שם מלא',
  mkPhone: 'הטלפון שאיתו נרשמת',
  mkNote: 'הערה (לא חובה)',
  mkGo: 'שליחת בקשת מחיקה',
  mkSending: 'שולח…',
  mkNeed: 'צריך שם וטלפון.',
  mkOkH: 'הבקשה התקבלה',
  mkOkB: 'רכז התוכנית ימחק את הפרטים תוך שבוע.',
  mkFail: 'הבקשה לא נשמרה. בדקו את החיבור ונסו שוב.',
  mkRetry: 'לנסות שוב',
  chnTitle: 'הזמנת חוברות חנוכה',
  chnSub: 'חוברת 101 חנוכה לכיתה שלך - ואם תרצה, גם חוברות תרגול.',
  chnBookL: 'ספר לימוד',
  chnBookP: 'חוברת תרגול',
  chnClsNum: 'מספר הכיתה',
  chnStepG: 'באיזו שכבה אתה מלמד?',
  chnStepC: 'בחר את הכיתה שלך',
  chnChange: 'שינוי',
  chnClsLine: 'כיתה {cls}',
  chnClsStu: '{n} תלמידים',
  chnSumX: 'יוזמנו: ספרי לימוד · חוברות תרגול',
  chnSumXNo: 'יוזמנו: ספרי לימוד, בלי חוברות תרגול',
  chnOkBX: 'כיתה {cls}: ספרי לימוד · חוברות תרגול',
  chnOkBXNo: 'כיתה {cls}: ספרי לימוד, בלי חוברות תרגול',
  chnAdmRamH: 'הר"מים לפי כיתה',
  chnAdmRamP: 'שורה לכל כיתה, למשל: ז\'1 - הרב פלוני. מה שנשמר כאן מחליף את הרשימה הקודמת.',
  chnAdmRamSave: 'שמירת הרשימה',
  chnAdmRamN: 'נשמרו {n} כיתות',
  chnAdmRamBad: 'לא נשמר. נסה שוב.',
  chnAdmNoQ: '{n} כיתות - הכמות תושלם',
  chnAdmRowX: 'כמות תושלם · {p}',
  chnAdmPrY: 'עם חוברות תרגול',
  chnAdmPrN: 'בלי חוברות תרגול',
  chnBooks: 'ספרי לימוד',
  chnBooksHint: 'לפי רשימת התלמידים בכיתה. אם זה לא נכון - תקן.',
  chnBooksNone: 'אין לנו רשימה של הכיתה הזו - כתוב כמה תלמידים יש בכיתה.',
  chnPrQ: 'אתה מעוניין גם בחוברת התרגול?',
  chnProdName: 'חוברת 101 חנוכה',
  chnPrSame: 'באותה כמות - {n} חוברות',
  chnYes: 'כן',
  chnNo: 'לא',
  chnPrNeed: 'בחר כן או לא',
  chnSum: 'יוזמנו: {b} ספרי לימוד · {p} חוברות תרגול',
  chnSumNo: 'יוזמנו: {b} ספרי לימוד, בלי חוברות תרגול',
  chnDue: 'ההדפסה רק למי שהזמין עד {d}. מי שלא הזמין, או הזמין באיחור, לא יקבל עותקים במסגרת ההזמנה הזו.',
  chnGo: 'הזמנה',
  chnSending: 'שולח…',
  chnOkH: 'ההזמנה נקלטה ✓',
  chnOkB: 'כיתה {cls}: {b} ספרי לימוד · {p} חוברות תרגול',
  chnOkBNo: 'כיתה {cls}: {b} ספרי לימוד, בלי חוברות תרגול',
  chnOkAsk: 'לכיתה הזו כבר יש הזמנה ממישהו אחר. רכז התוכנית יבדוק איזו נכונה.',
  chnFail: 'לא נשמר. הפרטים נשארו - נסה שוב.',
  chnRetry: 'לשלוח שוב',
  chnClosed: 'ההזמנות נסגרו ב-{d}.',
  chnLoad: 'טוען…',
  chnLoadErr: 'לא הצלחנו לטעון את רשימת הכיתות.',
  chnLoadRetry: 'נסה שוב',
  chnTestTag: 'מצב בדיקה - לא נספר בהזמנות',
  moreChn: 'חוברות חנוכה',
  chnAdmCloseH: 'עד מתי מזמינים',
  chnAdmNone: 'פתוח להזמנות, בלי מועד סגירה.',
  chnAdmOpenT: 'פתוח להזמנות עד {d}',
  chnAdmClosedT: 'נסגר ב-{d}',
  chnAdmSet: 'שמירת המועד',
  chnAdmClear: 'ביטול המועד',
  chnAdmLink: 'הקישור לר"מים',
  chnAdmCopy: 'העתקה',
  chnAdmCopied: 'הועתק',
  chnAdmTot: 'סך הכול להדפסה',
  chnAdmTotB: 'ספרי לימוד: {n}',
  chnAdmTotP: 'חוברות תרגול: {n}',
  chnAdmTotC: '{n} כיתות',
  chnAdmRow: '{b} ספרי לימוד · {p} חוברות תרגול',
  chnAdmWho: '{n} · {at}',
  chnAdmRepo: 'ברשימה: {n}',
  chnAdmAskH: 'לבירור - עוד בקשה לאותה כיתה (לא נספרת)',
  chnAdmAct: 'זו ההזמנה הנכונה',
  chnAdmOff: 'לבטל את הבקשה',
  chnAdmEmpty: 'עוד אין הזמנות.',
  chnAdmHist: 'שינויים: {h}',
  chnAdmTst: 'הזמנות בדיקה',
  /* הצהרת התלמיד ליגדיל תורה — hasaa.html (8.99.484). הנוסח מהמסמך המקורי. */
  hsBsd: 'בס"ד',
  hsTitle: 'יגדיל תורה - הצהרת התלמיד',
  hsSub: 'לכנס תשפ"ז',
  hsName: 'שם התלמיד',
  hsInst: 'הישיבה',
  hsInstLapid: 'ישיבת לפיד',
  hsCls: 'הכתה בתשפ"ו',
  hsPhone: 'מספר הנייד',
  hsA: 'א. הנני מאשר כי המסכתות שלמדתי בשנת תשפ"ו מעבר לדפים הנלמדים בתכנית הלימודים של הישיבה, הם כדלהלן:',
  hsB1: 'ב. וכי מסכתות אלו לא נכללו בתכנית הלימודים של הישיבה בכיתה בה למדתי בתש"ו.',
  hsB2: 'ב. וכי למדתי מתוך הגמרא ולא השתמשתי בסיכומים ושאלות במקום השימוש בגמרא.',
  hsC: 'ג. וכי למדתי את כל המסכתות בשלמותן.',
  hsD: 'ד. נבחנתי על המסכתות הנ"ל בגמרא סגורה, ומבקש לקבל את הפרס/ים הבאים:',
  hsMas: 'מסכת',
  hsTwo: 'נא למלא שתי אפשרויות למקרה של חוסר במלאי.',
  hsPrzH: 'רשימת הפרסים',
  hsBook: 'על הספר ↗',
  hsPrzNote: 'הערה:1. רשימת הפרסים אינה סופית ונתונה לשינויים לפי הענין.( במחיר או במלאי)\n2. הזמנת סט צורבא מותנה בעשרה מזמינים לפחות. מי שמזמין צורבא יכניס עוד אפשרות. למקרה שלא יהיו עשרה ותהיה אפשרות שניה או שלישית.',
  hsPrz: 'רשימת הספרים לפרסים בתכנית יגדיל תורה - כנס תשפ"ו\nהערה: חצי פרס נועד לצורך הרכבת שנים מהרשימה לכדי פרס אחד. אין אפשרות לחצי פרס.\nרשימה א - כל ספר שווה חצי פרס. בוחרים שני ספרים מהרשימה, ויחד הם פרס אחד:\n1. רשב"א על הש"ס, גדול.\n2. משנה ברורה עוז והדר פנינים.\n3. ש"ס אור דוד, פורמט קטן, 20 כרכים, כריכה קלה, (או שוה ערך)\n4. שיטה מקובצת גדול, עוז והדר.\n5. מנחת חינוך 3 כרכים\n6. משנה ברורה איש מצליח/ קטן\n7. משנה ברורה ביצחק יקרא/ביאור הרב נבנצאל\nרשימה ב - כל ספר שווה פרס אחד:\n8. ש"ס פנינים 20 כרכים, כריכה קשה.\n9. משניות קהתי + ברטנורא, גדול.\n10. חידושי רמב"ן על הש"ס, גדול.\n11. פני יהושע המאור, גדול\n12. ערוך השלחן עוז והדר, בינוני\n13. רמב"ם יד שבתאי\n14. רמב"ם המאור, קטן\n15. ריטב"א על הש"ס, גדול\n16. המאירי על הש"ס, המאור, 8 כרכים.\n17. כף החיים - הסט המלא\n18. משנה ברורה דירשו\n19. משנה ברורה איש מצליח גדול\n20. פסקי תשובות 7 כרכים (הרב רבינוביץ)\n21. סט צורבא\n22. משנה ברורה מנוקד גדול הוצאת לשם\nרשימה ג - שני פרסים לבחירה אחד מהרשימה או צירוף שנים מרשימה ב:\n23. סט חזון עובדיה השלם\n24. סט פניני הלכה\n25. תלמוד ירושלמי מאורי אור, פנינים.\n26. חידושי הר"ן מוסד הרב קוק 11 כרכים\n27. פניני הלכה מהדורה חדשה 22 כרכים\n28. רמב"ם המאור גדול\nרשימה ד - שלשה פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ג:\n29. דעת מקרא\n30. ש"ס יביע אומר\n31. שו"ע לשם, פנינים\n32. רשב"א מוסד הרב קוק 20 כרכים\nרשימה ה - 4 פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ד:\n33. שו"ע הבהיר, גדול\n34. טור שירת דבורה בינוני\n35. טור המאור 23 כרכים, בינוני\n36. ילקוט יוסף המלא\n37. ריטב"א 21 כרכים, מוסד הרב קוק',
  hsP1: 'עדיפות ראשונה',
  hsP2: 'עדיפות שניה',
  hsNamePick: 'בחר את שמך',
  hsLoading: 'טוען...',
  hsDue: 'מגיע לך: {n}',
  hsDue1: 'פרס אחד',
  hsDue2: 'שני פרסים',
  hsDueN: '{n} פרסים',
  hsPick: 'בחר פרס',
  hsAdd: 'פרט שני לצירוף',
  hsAddNone: 'בלי צירוף',
  hsMark: 'סמן את הפרס שאתה רוצה',
  hsMark2: 'עכשיו סמן עדיפות שניה - למקרה שהראשונה לא תתאפשר',
  hsHalf: 'בחרת פריט בשווי חצי פרס - נשאר להשלים עוד חצי פרס',
  hsOver: 'הפריט הזה מעבר למה שמגיע לך',
  hsChosen: 'בחרת: {n}',
  hsLeft: 'נשאר לך לבחור עוד {n} מרשימה {l}',
  hsPickBtn: 'בחר פרס',
  hsChange: 'שינוי',
  hsBack: 'חזרה',
  hsDueHalf: 'חצי פרס',
  hsLearnH: 'למדת:',
  hsDueH: 'מגיע לך',
  hsPickH: 'לבחירת הפרס',
  hsSig: 'חתימת התלמיד',
  hsSigHelp: 'כתוב את שמך',
  hsSend: 'שליחה',
  hsSending: 'שולח...',
  hsFail: 'לא נשמר, נסה שוב',
  hsRetry: 'נסה שוב',
  hsOk: 'ההצהרה נשלחה בהצלחה ✓',
  aldlUpH: 'הוספת עלון',
  aldlUpOnly: 'רכז התוכנית בלבד',
  aldlMas: 'מסכת',
  aldlDaf: 'דף',
  aldlTitle: 'כותרת',
  aldlTitleTpl: 'עלון למסכת {mas} דף {daf}',
  aldlFile: 'קובץ PDF מוכן',
  aldlPick: 'בחירת קובץ',
  aldlRepick: 'החלפת קובץ',
  aldlOpenChk: 'פתיחת הקובץ לבדיקה ↗',
  aldlPub: 'פרסום במאגר העלונים',
  aldlPubNote: 'רק לאחר שהקובץ נשמר ונבדק בהצלחה',
  aldlPubbing: 'שומר ובודק…',
  aldlPubOk: 'העלון פורסם במאגר העלונים',
  aldlLink: 'או קישור לקובץ בדרייב',
  aldlUpd: 'עדכון',
  aldlUpdH: 'עדכון: {t}',
  aldlUpdNo: 'ביטול',
  aldlUpdOk: 'העלון עודכן. הגרסה הקודמת הוחלפה.',
  aldlPubErr: 'הפרסום לא הצליח: {why}. המאגר לא השתנה.',
  aldlPubUnk: 'לא התקבל אישור מהשרת. המאגר לא השתנה - נסו שוב.',
  aldlNotPdf: 'הקובץ אינו PDF',
  aldlNeed: 'חסרים מסכת, דף, כותרת או קובץ',
  aldlListH: 'עלונים שהועלו',
  aldlStOk: 'פורסם',
  aldlStErr: 'שגיאה',
  aldlStRep: 'הוחלף',
  aldlDrvOk: 'מתעדכן מהדרייב, מתיקיית "לפרסום" · נבדק {d}',
  aldlDrvBad: 'העדכון מהדרייב לא עובד: {why}. העלונים שכבר פורסמו נשארים.',
  aldlNone: 'עוד לא הועלו עלונים.',
  aldlTy: 'סוג',
  aldlTyPick: 'בחירת סוג',
  aldlNeedTy: 'יש לבחור סוג: עלון לשבת או חוברת מלאה',
  aldlLast: 'עלון אחרון שנקלט: {mas}, דף {daf}, {d}',
  aldlLastT: 'עלון אחרון שנקלט: {t}, {d}',
  aldlStPend: 'דורש סיווג',
  aldlStFix: 'דורש טיפול',
  aldlStHid: 'מוסתר',
  aldlHide: 'הסתר',
  aldlUnhide: 'החזרה',
  aldlCls: 'סיווג:',
  aldlActFail: 'הפעולה לא הצליחה: {why}',
  ovAgo0: 'היום',
  ovAgo1: 'אתמול',
  ovAgoN: 'לפני {n} ימים',
  ovLastNote: 'בפעם האחרונה: {t}',
  ovAnsY: 'ענה',
  ovAnsN: 'לא ענה',
  ovNoteL: 'מה נאמר?',
  ovNoteSave: 'שמור',
  ovNoteSkip: 'בלי הערה',
  ovCallFail: 'השיחה לא נרשמה. נסו שוב.',
  ovByH: 'השם שלך',
  ovBySub: 'השם יירשם ליד כל שיחה שתעשה מכאן.',
  ovByGo: 'המשך',
  ovFullH: 'קישור לסקירה המלאה',
  ovFullSub: 'מי שמחזיק בקישור רואה ועושה כאן כל מה שאתה עושה בסקירה: טלפונים, חיוג, יומן הקשר ועריכה. לשמור עליו בזהירות.',
  ovFullMake: 'יצירת הקישור',
  ovFullCopy: 'העתקת הקישור',
  ovFullNew: 'קישור חדש במקום הקיים',
  ovAdmSheet: 'פתיחת הטבלה',
  ovAdmSheetAsk: 'הדביקו את הקישור לטבלת הסקירה:',
  ovAdmSheetBtn: 'חיבור הטבלה',
  ovAdmSheetBusy: 'מחבר את הטבלה…',
  ovDiag: 'אבחון (רק לך): {t}',
  ovRepSug: 'ראש החטיבה דיווח {n}',
  ovRepOk: 'לאשר כלומדים בפועל',
  ovSrc: 'מהגיליון הישן - לבירור: {t}',
  ovMissing: 'ברשימת המוסדות ולא בטבלה: {t}',
  ovMissingAdd: 'הוספה לטבלה',
  ovUnmatched: 'בטבלה, ולא ברשימת המוסדות: {t}',
  /* מי שאושר דרך הקישור, ולא ברור מי מהם מופיע בטבלה (ovFill_). */
  ovAsk: 'לבירור - אושרו כמה לאותו תפקיד, או שבטבלה רשום מישהו אחר. מי מופיע?',
  ovAskRow: '{t} · {r}: {n}',
  ovAskNow: ' (בטבלה עכשיו: {c})',
  ovNav: 'מעבר לישיבה אחרת',
  ovProcH: 'מעקב שיחות',
  /* ניהול ← ישיבות — שתי הכרטיסיות בראש המסך (3.11.2026). */
  yshTabOv:    'סקירת הישיבות',
  yshTabCalls: 'מוקד שיחות',
  yshTabCo:    'רכזים',
  /* פרישת מוקד השיחות (17.11.2026) */
  yshTabMsg:   'מסר לישיבות',
  yshTools:    'כלים ←',
  yshToolsBack:'→ חזרה לסקירת הישיבות',
  /* מוקד רכזים (moked.js, 2.1.2027) */
  kzGw: 'שיעור שבועי',
  kzGc: 'לימוד בכיתות',
  kzGa: 'התקנת האפליקציה',
  kzGd: 'אבות ובנים',
  kzGwS: 'שיעור',
  kzGcS: 'כיתות',
  kzGaS: 'אפליקציה',
  kzGdS: 'אבות ובנים',
  kzStOn: 'פעיל',
  kzStGo: 'בתהליך',
  kzStNo: 'לא עובד',
  kzStNa: 'לא רלוונטי',
  kzStNone: 'טרם הוחלט',
  kzStepsw: 'יש מי שמעביר את השיעור\nנקבע זמן קבוע בשבוע\nהשיעור התחיל\nמסמנים נוכחות בעמדה',
  kzStepsc: 'הר"מים שמעו על התוכנית\nיש כיתות שלומדות\nהלימוד בכיתות קבוע\nמסמנים בעמדה',
  kzStepsa: 'האפליקציה הוצגה לתלמידים\nיש רכז שנפגש איתם כל שבוע-שבועיים\nיש פרסים או עידוד מהמוסד\nתלמידים לומדים באפליקציה',
  kzStepsd: 'נשלח להורים\nהוצג באסיפה או בערב הורים\nיש הורים שנרשמו\nיש הורים שלומדים',
  kzWhy: 'הערה (לא חובה)',
  kzWhyNo: 'למה? (כדי לדעת לשנה הבאה)',
  kzAi: 'מולא לפי הנתונים - לבדוק',
  kzAiOk: 'נכון',
  kzPlay: 'סבב שיחות',
  kzPlayN: '{n} בתור',
  kzSendBtn: 'סבב שליחה',
  kzSum: '{n} מוסדות · {u} יעדים שלא הוחלטו · {d} לחזור היום',
  kzRndFrom: 'הסבב מ-{d}',
  kzNewRnd: 'סבב חדש',
  kzRndNew: 'נפתח סבב חדש. כל המוסדות חזרו לתור.',
  kzRefresh: 'רענון',
  kzLoading: 'טוען את המוקד…',
  kzFiltAll: 'הכול',
  kzFiltNeed: 'צריך החלטה',
  kzFiltDue: 'לחזור אליהם',
  kzNoContact: 'עוד לא נרשם קשר',
  kzLastRow: 'קשר אחרון: {t} · {res} · {name}',
  kzLastNote: 'מה נאמר: {t}',
  kzResYes: 'ענה',
  kzResNo: 'לא ענה',
  kzDialed: 'חיוג',
  kzWa: 'וואטסאפ',
  kzDial: 'חיוג',
  kzBackTag: 'לחזור {d}',
  kzBackH: 'לחזור אליו',
  kzBackSet: 'לקבוע מתי לחזור…',
  kzBackWhy: 'באיזה עניין? (לא חובה)',
  kzBackToday: 'היום',
  kzBackTmrw: 'מחר',
  kzYesterday: 'אתמול',
  kzDayOf: 'ב-{d}',
  kzBack2: 'בעוד יומיים',
  kzBackWeek: 'בעוד שבוע',
  kzBackDate: 'תאריך',
  kzBackTime: 'שעה',
  kzBackCancel: 'ביטול התזכורת',
  kzBackOk: 'נרשם: לחזור {d}',
  kzClose: 'סגירה',
  kzBackList: '→ לכל המוסדות',
  kzPplH: 'אנשי קשר',
  kzNoPpl: 'אין אנשי קשר. אפשר להוסיף בסקירת הישיבות.',
  kzNoPhone: 'אין טלפון',
  kzRolePc: 'רכז',
  kzRolePr: 'ראש ישיבה',
  kzRolePh: 'ראש חטיבה',
  kzPicH: 'תמונת מצב',
  kzPicApp: 'לומדים באפליקציה בכל שבוע',
  kzPicReg: 'נרשמו: {n}',
  kzPicSt: 'סימוני צוות בעמדה בכל שבוע',
  kzPicStN: 'איפה סימנו: {t}',
  kzPicNoSt: 'אין סימוני צוות בעמדה בשישה השבועות האחרונים',
  kzPicNote: 'משפט הסיכום: {t}',
  kzPicNone: 'אין עדיין נתוני לימוד מהמוסד',
  kzPicWeeks: 'כל עמודה היא שבוע (ראשון עד שבת), מהישן לחדש. העמודה האחרונה היא השבוע הנוכחי, שעוד לא נגמר.',
  kzHintSt: 'סימוני צוות ב-{n} מתוך 6 השבועות האחרונים',
  kzHintA: 'לומדים באפליקציה השבוע: {n} · בשבוע שעבר: {p}',
  kzHintD: 'הורים רשומים: {n} · למדו בשבועיים האחרונים: {a}',
  kzGoalsH: 'היעדים',
  kzHistH: 'שיחות אחרונות',
  kzPos: 'שיחה {i} מתוך {n}',
  kzPosDue: 'חזרה לפי תזכורת',
  kzPrev: '→ הקודם',
  kzExit: 'יציאה',
  kzNext: 'סגירת שיחה - למוסד הבא ←',
  kzNextLast: 'סגירת שיחה - סוף הרשימה',
  kzNotePh: 'מה נאמר?',
  kzEmpty: 'אין מוסדות בתור בסבב הזה. אפשר לפתוח סבב חדש.',
  kzDone: 'סיימת את כל התור. כל הכבוד!',
  kzStopMsg: 'בפעם הבאה נמשיך מאותו מקום',
  kzDueFirst: 'קודם: {n} שהתחייבת לחזור אליהם',
  kzDueBox: 'התחייבת לחזור אליו {d}',
  kzDueLate: ' - עוד לא חזרת',
  kzDueWhy: 'בעניין: {t}',
  kzSendH: 'סבב שליחה',
  kzSendMsg: 'שלום {name}, מה שלומך? רציתי לשמוע איך מתקדם הדף השבועי אצלכם ב{inst}, ואם יש משהו שאוכל לעזור בו. אחיאסף',
  kzSendLbl: 'הנוסח (אפשר לשנות לפני הפתיחה)',
  kzSendOpen: 'פתיחה בוואטסאפ',
  kzSendAgain: 'לפתוח שוב',
  kzSendSkip: 'דילוג',
  kzSendNext: 'הבא ←',
  kzSendPos: 'הודעה {i} מתוך {n}',
  kzSendNone: 'אין למי לשלוח בסבב הזה (צריך רכז עם טלפון)',
  kzSendDone: 'סיימת את סבב השליחה',
  kzSaveFail: 'לא נשמר: {t}',
  ovJnlBtn:    'תיעוד שיחה',
  ovJnlPh:     'מה נאמר בשיחה?',
  ovJnlHist:   'היסטוריית תיעוד ({n})',
  ovStgL:      'מצב השתתפות',
  rndH:        'סבבים',
  rndAdd:      '+ סבב',
  rndNamePh:   'שם הסבב',
  rndSave:     'שמירה',
  rndCancel:   'ביטול',
  rndDel:      'הסרת הסבב {t}',
  msgNoList:   'רשימת אנשי הקשר עוד לא נטענה.',
  msgLoad:     'טעינה מהגיליון',
  msgPeek:     'תצוגה מקדימה',
  msgSend:     'שליחה בוואטסאפ',
  msgSent:     '✓ נשלחה',
  coNone:      'עוד אין רכזים מאושרים.',
  ovYshN: '{n} ישיבות ברשימת המוסדות · {c} שורות בלשונית אנשי הקשר',
  admHeroSplit: '{sys} במערכת (נרשמו באפליקציה ודווחו בנוכחות) · {ext} שדיווח ראש החטיבה וטרם נרשמו',
  admHeroOv: '{a} באפליקציה · {b} לומדים בישיבה',
  admBar: '{n} מתוך {all} שבמערכת סימנו את דף {daf}',
  admNoWay: '{n} בלי דרך לימוד מסומנת - לא בשום משבצת',
  yrReg:     'נרשמו באפליקציה',
  yrAccOk:   '🔑 אושר',
  yrAccWait: '🔑 ממתין לאימות',
  yrBoard:   'הלוח שלהם',
  yrRound:   'סבב',
  taskCoord: 'יש רכז לתוכנית',
  taskRm:    'הוצג לר"מים',
  taskKids:  'נשלח לתלמידים',
  tmpH:      'סימונים זמניים:',
  tmpAdd:    '+ סימון',
  tmpAsk:    'שם הסימון (למשל: זום)',
  tmpDropAsk:'למחוק את הסימון "{t}" מכל הישיבות?',
  tmpOptQ:   'עם אפשרויות וצבעים',
  tmpOptSub: 'כבוי = ✓ פשוט. דלוק = למשל "רצה" בירוק ו"לא רצה" באדום',
  tmpOptPh:  'אפשרות',
  tmpOptAdd: '+ אפשרות',
  tmpSave:   'שמירה',
  tmpCancel: 'ביטול',
  yrTasks:   '{n} מתוך {of} משימות',
  yshBigH:   'תמונה כללית',
  callNext:  'הצעד הבא',
  callNextPh:'שורה קצרה - מה עכשיו',
  callDue:   'תזכיר לי ב־',
  callDueTxt:'לחזור אליהם',
  kishBtn:   'שליחת הקישורים לראש ישיבה',
  kishTexts: 'הנוסחים של ההודעות',
  /* הגרלה — התמונה ושורה כפולה */
  /* התקנה ← הורים שלא חוברו לבן. {name} = השם הפרטי של ההורה. */
  parH:      'הורים שלא חוברו לבן · {n}',
  parSub:    'נרשמו כהורים, ועדיין לא נמצא תלמיד שמתאים להם. הודעה אחת לכולם - לצרף את הבן.',
  parLinkMsg:'{name}, ברוך הבא לדף השבועי. מחכה לכם כאן לימוד מתוק של אב ובן. צירפנו לכם כאן הזמנה עבור בנכם.',
  parName:   '{name} = השם הפרטי של ההורה. הנוסח נשמר במכשיר. לחיצה על ההתראה פותחת להורה ישר את מסך ההזמנה של הבן, עם הודעה מוכנה שאפשר לערוך.',
  parGo:     'שליחה ל-{n} הורים עם התראות',
  parBusy:   'שולח…',
  parNoPush: '{n} בלי התראות - 💬 ליד השם פותח וואטסאפ עם אותה הודעה.',
  parHasPush:'מקבל התראות',
  parAsk:    'לשלוח ל-{n} מכשירים של הורים?',
  parOk:     'התקבל לשליחה ל-{n} מכשירים. התוצאה - ב"מה יצא לאחרונה".',
  parBad:    'חלק לא יצא: {m}',
  parNoAns:  'אין תשובה מהסקריפט.',
  pairDup:   'דווח {n} פעמים - מוצג פעם אחת',
  ppRep:     'מה דווח (לימוד משותף שמישהו לחץ עליו "דיווח")',
  ppRows:    'שורות בגיליון → לימודים שונים (תלמיד · שבוע)',
  ppKids:    'תלמידים שונים שדווח עליהם',
  ppOk:      'ההורה אישר · ממתין · אמר שלא',
  ppBy:      'דיווח הבן · דיווח ההורה',
  ppBoard:   'מה רואים בלוח (בלי דיווח)',
  ppWithPar: 'תלמידים שהורה שלהם רשום באפליקציה',
  ppWithParL:'מהם - סימנו לימוד לפחות שבוע אחד',
  ppNotRep:  'מהם - למדו, ההורה רשום, ולא דיווחו על לימוד משותף',
  ppNoRos:   'רשימת התלמידים עוד לא נטענה - רענון (⟳) למעלה.',
  ppSus:     'לבדיקה',
  ppSusPar:  'לימודים שרק ההורה דיווח עליהם - ייתכן שלמדו מהמכשיר של ההורה',
  ppSuk:     'מבצע לפיד · מיום כיפור עד סוף סוכות',
  ppSukN:    'תלמידי לפיד שדווח עליהם לימוד משותף בימים האלה',
  kishWa:    'שלום! כל מה שצריך לדף השבועי בישיבה שלכם - שלושה קישורים, לכל אחד הודעה מוכנה: {url}',
  /* מסך הדף — הכל למעלה, ופתיחת הדף בסוף */
  dkUpImg:   'העלאת תמונה',
  dkUpPdf:   'העלאת PDF',
  dkPdfH:    'השקפים מה-PDF - לחצו כדי לכלול או להוציא',
  dkUpBusy:  'שולח את השקפים… אפשר לחכות כאן',
  dkUpPart:  'נוספו למצגת {n} שקפים. לא הגיעו: {miss} - הם נשארו מסומנים, אפשר ללחוץ שוב.',
  dkUpBlind: 'GitHub לא מאפשר כרגע לבדוק אם השקפים הגיעו (יותר מדי בדיקות בשעה האחרונה). הם כנראה שם - בעוד כמה דקות פתחו שוב את השבוע, והם יופיעו ב"שקפים שהוסרו מהמצגת" עם כפתור להוספת כולם.',
  dkAddRest: 'הוספת כל {n} השקפים למצגת',
  dkOpenH:   'פתיחת הדף לתלמידים',
  dkIsOpen:  'דף {daf} פתוח לתלמידים',
  dkClose:   'סגירת הדף',
  dkNotifyQ: 'כשהדף נפתח - למי לשלוח התראה?',
  dkNotifyW: 'רק למי שביקש',
  dkNotifyA: 'לכל התלמידים',
  dkNotifyW2:'כבוי = התראה רק למי שביקש לדעת על הדף',
  dkLocked:  'נעול - התלמידים רואים "בקרוב"',
  dkOpenGo:  'פתיחת דף {daf}',
  admAll: 'כולם',
  admInstQ: 'חיפוש ישיבה',
  admNoInst: 'ללא ישיבה',
  admRefresh: 'רענון הכול',
  admRefreshing: 'מרענן…',
  admUpd: 'עודכן',
  /* --- "משתתפים" בניהול (8.99.264): נרשם או דווח בנוכחות, כל אדם פעם אחת --- */
  pplGot: '{n} משתתפים',
  pplEst: 'הערכה {n}',
  /* רשימת התלמידים של הישיבה לנוכחות בשיעור ("תלמידי הרשת" ו"תלמידי בית הספר", ז׳–י״ב). */
  pplRos: 'רשימה: {n}',
  pplRosNo: 'אין רשימת תלמידים',
  pplSelf: 'נרשמו בעצמם {n}',
  pplAtt: 'דווחו בנוכחות בלבד {n}',
  pplAmb: '{n} דיווחים לא הוכרעו (שם שמתאים לכמה תלמידים)',
  pplStale: 'הרענון נכשל - המספרים מ{t}',
  admNeedsT: 'דורש טיפול',
  admNeedsNone: 'אין כרגע מה לטפל',
  admAutoN: 'הוסרו אוטומטית: {n} שהשלימו הכול',
  admAutoDef: 'השלים הכול = נרשם · מחובר להורה כשהלימוד עם אבא · מנוי התראות פעיל (לא "פג"). שום נרשם אינו נמחק - רק יורד מהרשימה הזו.',
  /* --- ניהול ← התקנה: המספרים, צריכים עזרה, המשפך, מחקר --- */
  stReg: 'משתתפים',
  stPush: 'אישרו התראות',
  stStuck: 'תקועים עכשיו',
  stToday: 'הצטרפו היום',
  stHelpT: 'צריכים עזרה',
  stNone: 'אין',
  stWait: 'טוען…',
  stWa: 'וואטסאפ',
  stDone: 'טופל',
  stBusy: 'רגע…',
  stNoNum: 'בלי מספר תקין',
  stShowDone: 'גם מי שטופל ({n})',
  stHideDone: 'רק מי שממתין',
  stAnsNo: 'ענה: עדיין לא הסתדר',
  stSaOk: 'התקין',
  funT: 'משפך',
  funAll: 'הכול',
  funNone: 'עוד לא נקרא.',
  funSa: 'ההמרה מחושבת על סשנים בדפדפן בלבד · {n} סשנים מהאפליקציה המותקנת לא נספרו.',
  funOpen: 'נפתחו',
  funGo: 'לחצו "אני מצטרף"',
  funForm: 'טופס',
  funJoin: 'נרשמו',
  funPush: 'התראות',
  stResT: 'מחקר',
  resErr: 'שגיאות בטופס',
  resInst: 'לפי ישיבה',
  resDay: 'לפי יום',
  resRow: '{o} נכנסו · {j} נרשמו',
  resFoot: 'נספר מ-{d} · נקרא {t}',
  whyT: 'למה נופלים',
  whyN: 'לא השלימו',
  whyWa: 'בוואטסאפ',
  whyBip: 'הוצעה התקנה',
  whySec: 'זמן עד היציאה',
  whyLast: 'איפה עצרו',
  whyBr: 'דפדפן וגרסה',
  whyOs: 'מערכת',
  whyPerm: 'בקשת ההתראות',
  whyInst: 'בקשת ההתקנה',
  whyErr: 'שגיאות קוד',
  whyNone: 'עוד אין נתונים - נאספים מהגרסה הזו והלאה.',
  unknown: 'לא ידוע',
  permOk: 'אושרה',
  permNo: 'נדחתה',
  permX: 'נסגרה',
  permUns: 'לא נתמכת',
  permNot: 'לא נשאלו',
  instOk: 'התקינו',
  instNo: 'סירבו',
  st_open: 'נפתח',
  st_app: 'מהאפליקציה',
  st_s1: 'מסך ההתקנה',
  st_s2: 'פרטים',
  st_s3: 'דרך לימוד',
  st_join: 'נרשם',
  st_s4: 'התראות',
  st_push: 'אישר התראות',
  st_help: 'ביקש עזרה',
  /* --- ניהול ← התקנה ← מסלולי כניסה. trs_ מסך · trc_ כפתור/אירוע · trd_ מכשיר · trw_ איפה --- */
  /* --- ניהול ← התקנה ← מחקר ← זמן בכל מסך --- */
  scT: 'זמן בכל מסך',
  scN: '{n} כניסות',
  scTyp: 'בדרך כלל',
  scGot: 'הגיעו {n}',
  scLost: 'נפלו כאן {n}',
  scAfter: 'אחרי {t}',
  scNoLost: 'אף אחד לא נפל כאן',
  scSide: 'מחוץ למסלול',
  scFoot: 'הזמן הוא חציון - מה שרוב האנשים עשו, בלי שמי שהשאיר את הטלפון פתוח ימשוך למעלה. נספר רק כשהמסך היה פתוח מול העיניים. "נפלו כאן" - המסך האחרון של מי שלא נרשם, וכמה זמן היה בו לפני שיצא.',
  trT: 'מסלולי כניסה',
  trN: 'כניסות',
  trJoin: 'לחצו "אני מצטרף"',
  trReg: 'נרשמו',
  trAvg: 'ממוצע עד יציאה',
  trScr: 'הגיעו לכל מסך',
  trExit: 'איפה יצאו',
  trToday: 'היום',
  trAll: '14 ימים',
  trMore: 'עוד',
  trLoad: 'רענון',
  trLast: 'יצא כאן',
  trDad: 'הורה',
  trNone: 'עוד אין כניסות - נאספות מהגרסה הזו והלאה.',
  trFail: 'לא קיבלתי תשובה מהסקריפט.',
  trs_land: 'פתיחה',
  trs_intro: 'הדגמה',
  trs_form: 'טופס',
  trs_pre: 'התקנה (אייפון)',
  trs_w0: 'מסע',
  trs_w1: 'התקנה',
  trs_w2: 'פרטים',
  trs_w3: 'דרך לימוד',
  trs_w4: 'התראות',
  trs_w8: 'עריכה',
  trs_w9: 'בקשת עזרה',
  trs_done: 'נרשם',
  trc_hero_go: 'אני מצטרף',
  trc_wa: 'וואטסאפ',
  trc_chrome: 'פתיחה בכרום',
  trc_wz_skip: 'בקש עזרה',
  trc_wz_hlp_go: 'שלח בקשה',
  trc_wz_hlp_back: 'חזרה',
  trc_wz_inst: 'התקנה',
  trc_wz_gu_again: 'הדגמה שוב',
  trc_wz_next: 'המשך',
  trc_wz_note: 'הפעלת התראות',
  trc_wz_learn: 'ללימוד',
  trc_go: 'שליחת הטופס',
  trc_intro_skip: 'דילוג',
  trc_bip: 'הוצעה התקנה',
  trc_inst_accepted: 'התקין',
  trc_inst_dismissed: 'סירב',
  trc_perm_granted: 'אישר התראות',
  trc_perm_denied: 'חסם התראות',
  trc_perm_dismissed: 'סגר בלי תשובה',
  trc_perm_unsupported: 'אין התראות',
  trc_err: 'שגיאה בטופס',
  trc_jserr: 'שגיאת קוד',
  trc_join: 'נרשם',
  trc_out: 'יצא',
  trc_back: 'חזר',
  trc_tel: 'חיוג',
  trc_btn: 'כפתור',
  trc_link: 'קישור',
  trd_ios: 'אייפון',
  trd_and: 'אנדרואיד',
  trd_pc: 'מחשב',
  trw_app: 'מותקן',
  trw_web: 'דפדפן',
  trw_inapp: 'בתוך וואטסאפ',
  pStateT: 'מצב ההתראות',
  pOn: 'פעיל',
  pGone: 'פג',
  pBlocked: 'חסום',
  pNone: 'לא נרשם',
  pBrT: 'דפדפנים',
  pLastT: 'מה יצא לאחרונה',
  /* "מה יצא לאחרונה" — המצבים כפי שהשרת יודע אותם, ולא יותר.
     "התקבלו" = שירות ההתראות (של גוגל / אפל) אישר שקיבל את ההודעה.
     אין זו ראיה שהיא הוצגה בטלפון, ולכן לא "הגיעו".
     "נפתחו" — מוצג רק כשיש נתון כזה ביומן. {n} מספר */
  pSent: 'נשלחו',
  pRecv: 'התקבלו בשירות ההתראות',
  pOpen: 'נפתחו',
  pRecvH: '"התקבלו" - שירות ההתראות אישר שקיבל את ההודעה. זה עדיין לא אומר שהיא הוצגה בטלפון.',
  pRowSent: 'נשלחה ל-{n}',
  pRowRecv: 'התקבלה בשירות ל-{n}',
  pRowOpen: 'נפתחה ל-{n}',
  pBad: 'תקלה',
  pLive: 'מתעדכן לבד כל 30 שניות',
  /* מתחת לכפתור השליחה — בניהול, אצל הר"מים ובעמוד הצוות. לפי
     יומן ההרצות: חצי מהשליחות תוך חצי דקה, 9 מ-10 תוך 3.5 דקות; כשגוגל
     תקוע, השליחה מנסה שוב עד כ-23 דקות. */
  sayLate: 'ההודעה מגיעה בדרך כלל תוך דקה, אך לעתים מתעכבת עד כחצי שעה.',
  /* שימוש בשירות ההתראות — הכרטיס הראשון בלשונית השליחה. {n} מספר */
  uT: 'שימוש בשירות ההתראות',
  uWeek: 'הודעות השבוע',
  uMonth: 'הודעות ב-30 יום',
  uSenders: 'שולחים פעילים',
  uReach: 'מכשירים שקיבלו',
  uWeeksT: 'הודעות בכל שבוע',
  uWkNow: 'השבוע',
  uInstT: 'לפי ישיבה - 30 הימים האחרונים',
  uColWho: 'שולחים',
  uColWk: 'השבוע',
  uColMo: '30 יום',
  uAll: 'כל הישיבות',
  uRecentT: 'מי שלח מה',
  uTo: 'הגיעה ל-{n} מכשירים',
  uStOk: 'נשלח',
  uStPart: 'חלקי',
  uStBad: 'נכשל',
  uStNone: 'אין נמענים',
  uStWait: 'בשליחה',
  uPriv: 'מהיומן הפרטי. מוצג רק כאן, בניהול.',
  subList:    'רשימה וסיכום',
  subSend:    'שליחה ונוסחים',
  moreBack:   '→ חזרה לכלים',
  moreGDaf:   'הדף השבועי',
  moreGOrd:   'גמרות',
  moreGRaf:   'הגרלה',
  moreGSet:   'קישורים והגדרות',
  moreGAdv:   'מתקדם - נוגעים בו לעתים רחוקות',
  moreGPrz:   'הגרלות ופרסים',
  moreGStu:   'תלמידים ולימוד',
  moreGLap:   'ישיבת לפיד',
  moreGSea:   'אירועים עונתיים - לפיד',
  rafTabRaf:  'הגרלות',
  rafTabHnk:  'חנוכה',
  rafTabX:    'הגרלה מיוחדת',
  rafTabVch:  'שוברים',
  rafTabHg:   'HappyGift',
  rafTabPair: 'אבא ובן',
  przTabW:    'ממתינים לשליחה',
  przTabS:    'תקציב',
  przTabL:    'כל הפרסים',
  pushStatsH: 'נתוני ההתראות - שימוש ומצב',
  moreDaf:    'הדף והמצגת',
  /* --- ניהול ← הדף ← שאלות: מאגר "שאלות לשיבוץ" בכרטיסים, והמילוי
     בדף האינטראקטיבי. ראו qbank.js. --- */
  moreQBank:  'שאלות',
  qbDraft:    'טיוטה',
  qbReady:    'מוכנה',
  qbPlaced:   'שובצה',
  qbAll:      'כל הדפים',
  qbNew:      '+ שאלה חדשה',
  qbEdit:     'עריכה',
  qbPlace:    'שיבוץ בדף',
  qbSave:     'שמירה',
  qbCancel:   'ביטול',
  qbDel:      'מחיקה',
  qbQ:        'נוסח השאלה',
  qbA:        'תשובה {n}',
  qbNote:     'הערה (לא מוצגת לתלמידים)',
  qbNone:     'אין כאן שאלות.',
  qbLoading:  'טוען מהגיליון…',
  qbFail:     'הלשונית "שאלות לשיבוץ" לא נקראה - אולי עוד לא נוצרה. השאלה הראשונה שתישמר כאן תיצור אותה.',
  qbNeedQ:    'צריך לפחות נוסח לשאלה.',
  qbNeedAll:  'שאלה "מוכנה" צריכה נוסח, ארבע תשובות ותשובה נכונה.',
  qbNoKey:    'לא נשמר - חסרה סיסמת הסקריפט במכשיר (ניהול ← מערכת).',
  qbSent:     'נשלח · מאמת מול הגיליון…',
  qbOk:       'נשמר ואומת.',
  qbBad:      'לא אומת - מה שחזר מהגיליון אינו מה שנשלח. אפשר לנסות שוב.',
  qbSure:     'למחוק את השאלה מהמאגר? האם אתה בטוח?',
  qbDelOk:    'נמחקה.',
  /* "הסרה מהדף" — בכרטיס של שאלה ששובצה. */
  qbUnplace:  'הסרה מהדף',
  qbUnSure:   'להסיר את השאלה מהדף? אם פורסמה - היא תרד גם אצל התלמידים. במאגר היא תחזור ל"מוכנה". האם אתה בטוח?',
  qbUnOk:     'הוסרה מהדף. במאגר - "מוכנה".',
  qbUnBad:    'לא אומת שהשאלה ירדה מהדף. נסו שוב.',
  qbPlacedNote:'השאלה כבר בדף. שינוי כאן מתעדכן גם בדף - ואם היא פורסמה, גם אצל התלמידים מיד.',
  qbSeg:      'קטע {n}',
  qbPickSeg:  'דפדפו לקטע ולחצו "שבץ" בסרגל שלמטה.',
  notOpen:    'הדף הזה עוד לא נפתח ללימוד קטע-אחר-קטע',
  lnSlowT:    'הדף לא הגיע',
  lnSlowS:    'החיבור לרשת איטי מדי כרגע. אפשר לחכות עוד רגע, או לנסות שוב.',
  lnRetry:    'לנסות שוב',
  qbMarkOk:   'סומנה במאגר: שובצה.',
  qbMarkBad:  'השאלה נשמרה בדף, אבל העדכון במאגר לא אומת.',
  qbSyncOk:   'עודכן גם במאגר.',
  qbDafOk:    'עודכן גם בדף. אם השאלה פורסמה - התלמידים כבר רואים את השינוי.',
  qbDafBad:   'נשמר במאגר, אבל העדכון בדף לא אומת. נסו לשמור שוב.',
  /* --- העריכה רק בניהול, הדף — שיבוץ בלבד (8.99.340). --- */
  qbReplace:  'שיבוץ מחדש',
  qbPub:      'פרסום',
  qbUnpub:    'ביטול פרסום',
  qbLive:     'מפורסמת',
  qbNotLive:  'לא פורסמה',
  qbPubSure:  'לפרסם את השאלה לתלמידים? האם אתה בטוח?',
  qbUnpubSure:'להוריד את השאלה מהתלמידים? היא תישאר בדף כטיוטה. האם אתה בטוח?',
  qbPubOk:    'פורסמה. התלמידים רואים אותה.',
  qbUnpubOk:  'הפרסום בוטל. השאלה בדף כטיוטה.',
  qbPubBad:   'לא אומת מול הגיליון. נסו שוב.',
  qbLinkedN:  '{n} שאלות מהדף נקשרו למאגר - מעכשיו עורכים אותן כאן.',
  qbsBack:    '▸ חזרה לשאלות',
  qbsPlace:   'שבץ בקטע {n}',
  qbsMove:    'העבר לקטע {n}',
  qbsDrop:    'הסר מהקטע',
  qbsHere:    'משובצת בקטע הזה',
  qbsAt:      'משובצת בקטע {n}',
  qbsNone:    'עוד לא שובצה',
  qbsMiss:    'השאלה לא נמצאה במאגר. חזרו לשאלות ונסו שוב.',
  qbsSent:    'נשלח · מאמת…',
  qbsOk:      'שובצה בקטע {n}.',
  qbsDropOk:  'הוסרה מהקטע. במאגר - "מוכנה".',
  qbsBad:     'לא אומת מול הגיליון. נסו שוב.',
  qbsMoveSure:'השאלה מפורסמת. להעביר אותה לקטע {n}? האם אתה בטוח?',
  qzAdmNone:  'אין שאלה בקטע הזה. שאלות נכתבות ומשובצות בניהול ← הדף ← שאלות.',
  qzAdmGo:    'לשאלות',
  qzMove:     'העברה לקטע אחר',
  qzAdmOld:   'השאלה הזו עוד לא במאגר, ולכן נערכת כאן. בכניסה הבאה לניהול ← שאלות היא תעבור למאגר.',
  /* הפניה לפירוש לנוער — מתג לכל שאלה. כבוי = אין כפתור לתלמיד. */
  qbYr:       'הפניה לפירוש לנוער',
  qbYrSub:    'כשדלוק, התלמיד רואה ליד השאלה כפתור אל הקטע שלה, עם הפירוש לנוער פתוח.',
  qbYrTag:    'הפניה לפירוש',
  qbMas:      'מסכת',
  /* --- ניהול ← הדף ← שאלות: "פרסם הכול" לחידון של מסכת ושבוע, ורק
     ממנו — אם נבחר ואושר — התראה למי שביקש. --- */
  qzrT: 'פרסום החידון של השבוע',
  qzrSub: 'כל השאלות של השבוע בבת אחת, ואפשר לצרף התראה למי שביקש.',
  qzrWeek: 'שבוע {n} · {par} · דף {daf}',
  qzrWeekLbl: 'איזה שבוע',
  qzrLoading: 'בודק מול הגיליון…',
  qzrPub: 'שאלות שכבר פורסמו: {n}',
  qzrTodoN: 'ממתינות לפרסום (טיוטה או עריכה): {n}',
  qzrWait: 'מכשירים שביקשו התראה על החידון: {n}',
  qzrPrev: 'מהם {n} כבר קיבלו התראה בשליחה קודמת, ולא יקבלו שוב.',
  qzrBadSub: 'בקשות בלי מנוי תקף (לא נספרות): {n}',
  qzrAll: 'פרסם הכול',
  qzrAllOf: 'פרסם הכול - מסכת {mas}',
  qzrMasH: 'מסכת {mas}',
  qzrNoQ: 'אין לשבוע הזה שאלות בדף - אין מה לפרסם.',
  qzrListT: 'מה יפורסם · מסכת {mas} · שבוע {n} · דף {daf}',
  qzrItem: 'קטע {n}',
  qzrStDraft: 'טיוטה',
  qzrStPend: 'עריכה שממתינה',
  qzrNothing: 'אין שאלות שממתינות לפרסום - כל {n} השאלות של השבוע כבר מפורסמות.',
  qzrNtfQ: 'לשלוח התראה על החידון?',
  qzrNtfSub: 'כבוי - פרסום בלי התראה. דלוק - לפני השליחה תראו את ההודעה ותתבקשו לאשר.',
  qzrPubGo: 'פרסום (בלי התראה)',
  qzrNext: 'המשך - אישור ההתראה',
  qzrCancel: 'ביטול',
  qzrCanceled: 'בוטל. לא פורסם ולא נשלח דבר.',
  qzrPvT: 'ההתראה שתישלח',
  qzrLink: 'הלחיצה עליה פותחת: {where}',
  qzrWhere: 'הדף האינטראקטיבי · מסכת {mas} · דף {daf} · החידון של שבוע {n}',
  qzrTo: 'תישלח ל-{n} מכשירים תקפים שביקשו התראה על החידון הזה, ורק להם.',
  qzrPubSend: 'אישור - פרסום ושליחת התראה',
  qzrPubOnly: 'ביטול ההתראה - פרסום בלי התראה',
  qzrBusy: 'מפרסם…',
  qzrPubOk: 'פורסמו {n} שאלות ואומתו בגיליון.',
  qzrPubNone: 'לא היו שאלות חדשות לפרסום.',
  qzrQuiet: 'לא נשלחה התראה.',
  qzrQueued: 'ההתראה התקבלה לשליחה; התוצאה תופיע כאן כשההרצה תדווח.',
  qzrNtfNo: 'ההתראה לא נשלחה: {why}',
  qzrNoPub: 'אין שאלה שפורסמה לשבוע הזה.',
  qzrNoWait: 'איש עוד לא ביקש התראה על החידון של השבוע הזה.',
  qzrAllGot: 'כל מי שביקש כבר קיבל התראה.',
  qzrInflight: 'התראה על החידון הזה כבר בשליחה. התוצאה תופיע כאן.',
  qzrChanged: 'מספר הממתינים השתנה מאז שאישרתם. השאלות פורסמו; אפשר ללחוץ שוב "פרסם הכול" ולאשר את המספר החדש.',
  qzrPChanged: 'השאלות של השבוע השתנו מאז שהוצגו. לא פורסם ולא נשלח דבר - בדקו שוב.',
  qzrPubErr: 'הפרסום נכשל: {why}. לא נשלחה התראה.',
  qzrUnknown: 'אין תשובה מהשרת, ולכן לא ידוע אם הפעולה הושלמה. המצב העדכני מהגיליון - למעלה. אפשר לנסות שוב בבטחה: מה שפורסם לא יפורסם שוב, ומי שקיבל התראה לא יקבל שוב.',
  qzrLast: 'ההתראה האחרונה ({when}): {res}',
  qzrNote: '"התקבלה אצל שירות ההתראות" פירושו שההודעה נמסרה לשירות ההתראות של המכשירים - לא אישור שהתלמיד ראה אותה.',
  qzrFail: 'לא הצלחתי לבדוק מול הגיליון, ולכן אי אפשר לפרסם מכאן. נסו שוב בעוד רגע.',
  qzrOld: 'השרת עוד לא עודכן לגרסה הזו. נסו שוב בעוד כמה דקות.',
  qzrNoKey: 'חסרה סיסמת הקריאה בהגדרות - בלעדיה אי אפשר לבדוק ולפרסם.',
  /* ההתראה עצמה, לתלמיד. {mas} {daf} {n} = המסכת, הדף, מספר השבוע. */
  quizReadyT: 'החידון מוכן!',
  quizReadyB: 'החידון על דף {daf} במסכת {mas} מחכה לך.',
  moreOpen:   'פתיחת דפים',
  moreOrders: 'הזמנות גמרות',
  moreAmdaWa: 'וואטסאפ לתלמידים',
  morePrice:  'מחירים ומינימום',
  moreLottery:'הגרלה',
  moreTest:   'מצב בדיקה',
  moreLinks:  'קישורים להפצה',
  showDemoCopy: 'העתקת הקישור להדגמה',
  moreNet:    'מאגר תלמידי הרשת',
  /* --- ניהול ← עוד ← מאגר תלמידי הרשת. הקובץ המלא של משרד החינוך
     נקרא במכשיר, ורק העמודות שבנוסח netLead יוצאות ממנו. --- */
  netLead:    'בוחרים קובץ - של משרד החינוך, או של ישיבה/מזכירות. הוא נקרא כאן, במכשיר שלך, ורק אלה נשלחים לגיליון הפרטי: ' +
              'בית ספר, שכבה, כיתה, שם, טלפון התלמיד וטלפון ההורה - של בני ז׳-י״ב בישיבות בלבד. תעודות זהות, כתובות ותאריכי לידה לא יוצאים מהמכשיר. ' +
              'הקובץ מתמזג עם המאגר: מי שלא בקובץ נשאר, ולפני השמירה רואים בדיוק מה ישתנה. קובץ גדול נקרא מהר יותר מהמחשב.',
  netNone:    'עוד לא הועלה מאגר.',
  netFindH:   'חיפוש תלמיד במאגר',
  netFindWait: 'קורא את המאגר…',
  netFindErr: 'לא הצלחנו לקרוא את המאגר. נסו שוב.',
  netFindNone: 'לא נמצא במאגר.',
  netWaKid:   'וואטסאפ',
  netWaPar:   'וואטסאפ להורה',
  netHave:    'בגיליון: {n} תלמידים מ-{s} בתי ספר · עודכן {t}',
  netPick:    'בחירת קובץ',
  netRead:    'נקראו {n} תלמידים מ-{s} בתי ספר. מתאימים כל בית ספר לישיבה באפליקציה - רק תלמידי בתי ספר מותאמים ייכנסו.',
  netSkip:    '- לא בתוכנית -',
  netLoc:     'מיקום הישיבה: {l}',
  netNoGr:    'בקובץ יש גם ישיבות בלי תלמידי ז׳-י״ב, ולכן אינן ברשימה: {l}',
  netSum:     '{m} בתי ספר מותאמים · {n} תלמידים ייכנסו לגיליון',
  netCancel:  'ביטול',
  netBad:     'לא נמצאו בקובץ העמודות "שכבה", "שם פרטי" ו"סמל מוסד".',
  netNoKey:   'כדי לשמור צריך את סיסמת הסקריפט במכשיר הזה.',
  netReading: 'קורא את הקובץ… בקובץ גדול זה לוקח עד דקה, והמסך עשוי לקפוא בינתיים. לא לסגור.',
  netNoRows:  'בקובץ אין בני ז׳-י״ב בישיבות ("ישיבת" בשם המוסד).',
  /* --- ייבוא שמתמזג: מקור, קדימות, תצוגה לפני שמירה, הכרעות, גיבויים --- */
  netSrcMoe:  'משרד החינוך',
  netBad2:    'לא מצאתי בקובץ שורת כותרות. צריך קובץ עם שורת כותרות (שכבה, שם פרטי, שם משפחה…). לא נשמר דבר.',
  netNoRows2: 'לפי העמודות שנבחרו אין בקובץ בני ז׳-י״ב עם שם מלא וישיבה. לא נשמר דבר.',
  netMapT:    'התאמת עמודות',
  netMapB:    'הקובץ אינו בפורמט של משרד החינוך. בחרו לכל שדה את העמודה שלו בקובץ. שדה עם * - חובה.',
  netNoCol:   '- אין בקובץ -',
  netFG:      'שכבה',
  netFC:      'כיתה',
  netFL:      'שם משפחה',
  netFF:      'שם פרטי',
  netFK:      'טלפון התלמיד',
  netFP:      'טלפון ההורה',
  netFI:      'ישיבה',
  netAllOne:  'או: כל הקובץ הוא ישיבה אחת',
  netNoOne:   '- לפי העמודה -',
  netNeed:    'חסר: {l}. בלי זה אי אפשר להמשיך - לא נשמר דבר.',
  netMapGo:   'המשך',
  netSrc:     'שם המקור',
  netSrcPh:   'למשל: מזכירות הישיבה',
  netNoSrc:   'צריך לתת שם למקור - הוא נשמר עם כל שורה שמתעדכנת.',
  netPref:    'מקור עדיף עבור {i}',
  netPrefB:   'מקור עדיף גובר על מאגר כללי - רק בישיבה שסומנה, וגם בהעלאות הבאות. מאגר כללי שיועלה אחריו ישלים רק מה שחסר.',
  netPrev:    'תצוגה לפני שמירה',
  netReadCur: 'קורא את המאגר הקיים…',
  netNoRead:  'לא הצלחתי לקרוא את המאגר הקיים - לא נשמר דבר. אפשר לנסות שוב.',
  netOldSrv:  'השרת עוד לא עודכן לייבוא החדש - לא נשמר דבר. נסו שוב בעוד כמה דקות.',
  netPlanT:   'מה עומד להשתנות',
  netPAdd:    'תלמידים חדשים',
  netPUpd:    'תלמידים קיימים שיעודכנו',
  netPDup:    'כפילויות בקובץ שאוחדו בוודאות',
  netPSame:   'ללא שינוי',
  netPAsk:    'מחכים להכרעה',
  netPPrio:   'נשארו כמו שהם - ממקור עדיף',
  netPOut:    'לא נכנסים (שכבה, ישיבה לא מותאמת או שם חסר)',
  netAskB:    'מה שלא בטוח שהוא אותו תלמיד - אתה מכריע: אותו תלמיד, תלמיד חדש, או להשאיר בצד. בלי הכרעה בכולם אין שמירה.',
  netFld:     'פרטים סותרים',
  netWhyCls:  'אותו שם, כיתה אחרת',
  netWhySpell:'שם דומה, באיות אחר',
  netWhyMany: 'אותו שם אצל יותר מתלמיד אחד',
  netWhyDup:  'מופיע פעמיים בקובץ, עם טלפונים שונים',
  netWhyNear: 'אותה משפחה ושם קרוב או טלפון משותף - אולי אח',
  netNow:     'במאגר ({s})',
  netNew:     'בקובץ ({s})',
  netSameAs:  'אותו תלמיד כמו {s}',
  netAsNew:   'תלמיד חדש',
  netAside:   'להשאיר בצד',
  netTwice:   'שתי שורות מהקובץ הוכרעו כאותו תלמיד במאגר. צריך לבחור רק אחת.',
  netAskN:    'עוד {n} לא הוכרעו - צריך להכריע בכולם לפני שמירה.',
  netSaveGo:  'שמירה',
  netNothing: 'אין מה לשמור - הכול כבר במאגר.',
  netSaving2: 'שומר: {a} חדשים, {u} עדכונים… גיבוי נעשה לפני השינוי.',
  netSaved2:  'נשמר ונבדק: {a} חדשים, {u} עודכנו, ושאר המאגר לא השתנה. גיבוי מלפני השינוי: {b}',
  netStale:   'המאגר השתנה בזמן שבדקת, ולכן לא נשמר דבר. קראתי אותו מחדש - עברו על התצוגה ושמרו שוב.',
  netBaks:    'גיבויים',
  netBaksNone:'אין עדיין גיבויים.',
  netBakRow:  '{t} · {n} תלמידים',
  netRestore: 'שחזור',
  netRestSure:'לשחזר את המאגר למצב של {t}? המצב הנוכחי יגובה קודם. האם אתה בטוח?',
  netRestIng: 'משחזר…',
  netRestOk:  'שוחזר ונבדק: {n} תלמידים.',
  netUnknown: 'לא ידוע עדיין אם הפעולה האחרונה נשמרה. עד שזה מתברר - אין ייבוא ואין שחזור, ולא שולחים אותה שוב.',
  netCheckGo: 'בדיקה מה נשמר',
  netChecking:'בודק בשרת מה נשמר…',
  netNotSaved:'נבדק: לא נשמר דבר, והמאגר כפי שהיה. אפשר להתחיל מחדש מבחירת הקובץ.',
  netRolled:  'הכתיבה נקטעה באמצע, והמאגר הוחזר לגיבוי ונבדק - לא נשמר דבר. אפשר להתחיל מחדש מבחירת הקובץ.',
  netSavedSrv:'נבדק: הפעולה האחרונה נשמרה במלואה ואומתה בשרת.',
  netSavedLater:'השרת אימת שהפעולה נשמרה במלואה, אבל המאגר השתנה מאז - כדאי לפתוח את התצוגה מחדש לפני ייבוא נוסף.',
  netStale2:  'המאגר השתנה מאז שנפתחה רשימת הגיבויים, ולכן לא שוחזר דבר. פותחים את הגיבויים מחדש ובוחרים שוב.',
  netBroken:  'שמירה נקטעה, וההחזרה האוטומטית לגיבוי "{b}" לא אומתה. המאגר במצב לא ידוע - אין ייבוא ואין שחזור עד שבודקים בגיליון.',
  netAllT:    'כל השינויים, אחד אחד ({n})',
  netChAdd:   'חדש',
  netChUpd:   'עדכון',
  netWhyNew:  'לא נמצא במאגר תלמיד באותה ישיבה ושכבה עם שם זהה או דומה',
  netWhyExact:'אותה ישיבה, שכבה, שם משפחה ושם פרטי',
  netWhyPick: 'לפי הכרעה: {w}',
  netInclude: 'לכלול בייבוא',
  netFromTo:  '{c}: {o} ← {v}',
  netEmpty:   '(ריק)',
  netSrcCol:  'מקור',
  netSrcLine: 'מקור הייבוא: {s}',
  netPrefMark:'יסומן כמקור עדיף: {s}',
  netPOff:    'הוצאו מהייבוא',
  netSkipT:   'שורות שלא נקלטו: {n}',
  netSkName:  'חסר שם פרטי או שם משפחה',
  netSkInst:  'חסרה ישיבה',
  netSkGr:    'שכבה שאינה בתוכנית - {l}',
  netSkGrNone:'בלי שכבה',
  netSkLeft:  'עזבו (סיבת עזיבה או סיום שיבוץ)',
  netSkSex:   'לא בנים',
  netSkKind:  'מוסד שאינו ישיבה',
  netSkTel:   'טלפון שאינו נייד ישראלי ולכן לא נקלט (התלמיד עצמו נקלט)',
  netSheet:   'לשונית בקובץ',
  netHdrRow:  'שורת הכותרות',
  netRowN:    'שורה {n}',
  /* --- ניהול ← הדף ← שאלות: כמה ענו על החידון (8.99.254). {mas} מסכת · {w} שבוע --- */
  qzsT:       'מי ענה על החידון - השבוע',
  qzsDef:     'הספירה: תלמידים בלבד - בלי הורים, חשבונות בדיקה ולפיד. "תלמידים ייחודיים" = כמה תלמידים שונים ענו (תלמיד שענה על 3 שאלות נספר פעם אחת). "הגשות מלאות" = שלחו את החידון בסוף הדף עם תשובה לכל השאלות.',
  qzsMasH:    'מסכת {mas} · שבוע {w}',
  qzsN:       'תלמידים ייחודיים',
  qzsFull:    'הגשות מלאות',
  qzsOut:     'לא נספרו: {p} הורים · {t} בדיקה · {l} לפיד · {u} לא מזוהים',
  qzsBy:      'לפי ישיבה ({n})',
  qzsByRow:   '{n} ענו · {f} מלאות',
  qzsNoInst:  'בלי ישיבה',
  qzsLoad:    'סופר…',
  qzsAgain:   'ספירה מחדש',
  qzsFail:    'לא הצלחתי לקרוא את התשובות - זה לא אפס. אפשר לנסות שוב.',
  qzsNoKey:   'כדי לספור צריך את סיסמת הסקריפט במכשיר הזה.',
  /* --- ייבוא כללי: כל הלשוניות, שכבה משם הלשונית, ומצב החלפה (8.99.254) --- */
  netSheets:  'הלשוניות שנקראות יחד',
  netShGr:    'שכבה {g} - משם הלשונית',
  netShNoGr:  'השכבה - מהעמודה',
  netGrTab:   'השכבה: משם הלשונית',
  netGcT:     'שכבה סותרת: {n} תלמידים',
  netGcB:     'בתא הכיתה כתובה שכבה אחרת משם הלשונית. בוחרים לכל אחד - בלי בחירה אין המשך.',
  netGcS:     'שכבה {g} (הלשונית)',
  netGcC:     'שכבה {g} (תא הכיתה)',
  netRepl:    'הקובץ מחליף את רשימת התלמידים של {i}',
  netReplB:   'מי מהישיבה שבמאגר ולא בקובץ - יוסר מרשימת התלמידים. הלימוד, הנוכחות והחידות שלו נשארים, ואם יחזור באותו שם הם יתחברו אליו שוב.',
  netReplN:   'יוסרו מהרשימה: {n} תלמידים שאינם בקובץ',
  netReplL:   'השמות ({n})',
  netPDel:    'יוסרו מהרשימה (הקובץ מחליף)',
  netDelSure: '{n} תלמידים יוסרו מרשימת הישיבה, כי אינם בקובץ. גיבוי נעשה קודם. האם אתה בטוח?',
  netDelN:    '{n} יוסרו.',
  netSavedDel:'{n} הוסרו מהרשימה ונשמרו בארכיון.',
  moreScreens:'תצוגה - מה מוצג למי',
  moreGuide:  'התקנה ועזרה',
  moreText:   'מלל',
  moreData:   'נתונים',
  moreSys:    'מערכת - שרת, סיסמאות, גיבוי',

  /* --- ניהול ← עוד ← הזמנות גמרות. {n} מספר --- */
  ordBy:      'לפי ישיבה',
  ordNone:    'עוד לא נקראה אף הרשמה מהגיליון.',
  ordN:       '{n} גמרות',

  /* --- ניהול ← ישיבות וצוות: תיק לכל ישיבה. {n} מספר · {t} מתי --- */
  instJoined: '{n} ישיבות אישרו השתתפות',
  instEdit:   'עריכת הרשימה ←',
  instClose:  'סגירת הרשימה',
  callLast:   'תיעוד אחרון {t}',
  callNever:  'עוד לא תועד',
  callOrd:    '{n} גמרות',
  callRound:  'טופל בסבב הנוכחי',
  callTeam:   'פרטי צוות והתקנה',
  callTags:   'תגיות',
  callNote:   'עדכון והערה פרטית',
  /* --- מוקד: איש קשר שנשמר בגיליון אנשי הקשר. {t} סיבה --- */
  callCSaved: 'איש הקשר נשמר בגיליון אנשי הקשר',
  callCFail:  'נשמר במכשיר בלבד - הגיליון לא קיבל: {t}',
  callCOld:   'נשמר במכשיר בלבד - השרת עוד לא מכיר שמירת אנשי קשר',

  /* --- מוקד שיחות: התמונה הגדולה ומסך הישיבה. {n} מספר · {t} מתי --- */
  yshTotal:   'ישיבות',
  yshGrp:     'קבוצה',
  yshTeam:    'דף צוות',
  yshZoom:    'זום',
  yshMaybeN:  'ספק {n}',
  yshUnkN:    'לא ידוע {n}',
  yshR_strong:  'חזק',
  yshR_warm:    'חם',
  yshR_weak:    'חלש',
  yshR_unclear: 'לא ברור',
  yshV_y:     'כן',
  yshV_n:     'לא',
  yshV_m:     'ספק',
  yshV_u:     'לא ידוע',
  yshRate:    'דירוג',
  yshActive:  'רכז פעיל עם שיעורים',
  yshNoSheet: 'עוד אין נתוני מצב. הם יופיעו כאן כשיתמלאו בגיליון.',
  yshShow:    'הצגה',
  yshFAll:    'כל הישיבות',
  yshFLast:   'תשפ״ו',
  yshFNew:    'לא דיברתי',
  yshFWarm:   'מתעניין',
  yshFJoined: 'הצטרפו',
  yshFSigned: 'נרשמו',
  yshSortBy:  'מיון',
  yshSortNeed:   'דורש טיפול קודם',
  yshSortName:   'לפי שם',
  yshSortRecent: 'עדכון אחרון',
  yshShown:   'מוצגות {n} ישיבות',
  yshClear:   'הצגת הכל',
  yshBack:    '→ כל הישיבות',
  yshBoard:   'הלוח של הישיבה',
  yshNoBoard: 'אין לוח מקושר לישיבה הזו',
  yshUpd:     'עודכן {t}',
  yshNoData:  'אין עדיין נתוני מצב לישיבה הזו',
  yshPeople:  'אנשי קשר',
  yshStaff:   'אנשי צוות שנרשמו באפליקציה',
  stfSelf:    'נרשם בעצמו',
  stfWa:      'וואטסאפ',
  stfNoSub:   'עוד לא אישר עדכונים - אפשר בוואטסאפ',
  stfAria:    'הודעה אישית ל{name}',
  stfPh:      'מה לכתוב ל{name}?',
  stfGo:      'שליחה',
  stfBusy:    'שולח…',
  stfCancel:  'ביטול',
  stfAsk:     'לשלוח עכשיו את ההודעה ל{name}?',
  stfOk:      'ההודעה ל{name} התקבלה לשליחה.',
  stfBad:     'ההודעה לא יצאה: {m}',
  stfNoKey:   'חסרה סיסמת הקריאה בהגדרות.',
  yshDup:     '{n} רשומות במוקד לישיבה הזו - מוצגות כאן יחד',
  yshLog:     'יומן שיחות',
  yshLogNone: 'עוד אין רשומות ביומן',

  /* --- ניהול ← שליחה: העורך, וההגרלה השבועית --- */
  sndWho: 'למי',
  sndAll: 'כל מי שנרשם',
  sndNoLapid: 'מוסדות התוכנית ללא לפיד',
  sndLapid: 'לפיד בלבד',
  sndPick: 'בחירת מוסדות',
  sndList: 'רשימת המוסדות - הסרת סימון מחריגה',
  sndIn: 'נכללים: {n} מוסדות',
  sndOut: 'מוחרגים: {list}',
  sndPopH: 'מה רואים בהתראה',
  sndPopNote: 'התצוגה משוערת: המראה משתנה בין אייפון לאנדרואיד ובין מכשירים, וטקסט ארוך עלול להיחתך. המונה הוא המלצת עריכה שלנו, לא מגבלה של הטלפון.',
  sndLen: '{n}/{max}',
  sndOpenH: 'מה רואים אחרי הלחיצה',
  sndOpApp: 'האפליקציה',
  sndOpPromo: 'עמוד ההגרלה (התמונה והפרסים)',
  sndOpOther: 'כתובת אחרת',
  sndOpEmpty: 'נבחרה "כתובת אחרת" ולא נכתבה כתובת.',
  sndCheck: 'בדיקה לפני שליחה',
  sndSumH: 'סיכום לפני שליחה',
  sndSumAud: 'הקהל: {aud}',
  sndSumN: '{ppl} רשומים להתראות · {dev} מכשירים עם מנוי תקין',
  sndSumOpen: 'נפתח: {open}',
  sndSure: 'לשלוח ל{aud}? ({dev} מכשירים)',
  sndChanged: 'משהו השתנה מאז הבדיקה - בדקו שוב לפני השליחה.',
  sndNoInst: 'לא נבחר אף מוסד.',
  sndNoNum: 'לא הצלחתי לספור את הקהל - לא שולחים בלי מספר.',
  rafH: 'ההגרלה השבועית',
  rafRule: 'כרטיסים, על הדף של השבוע שעבר, בכל מסלול לעצמו (עד שלושה במסלול): כרטיס על לימוד הדף (שני העמודים, לפחות 10 דקות כשהזמן ידוע; סיום שני העמודים במוצאי שבת - מצאת השבת עד ראשון 06:00 - עם חידון שעבר: גם בפחות), כרטיס על חידון שעבר (עד שני ניסיונות), וכרטיס אבא. הענקה מאושרת מאבא על דף ההגרלה - שלושת הכרטיסים. מי שלמד בשני המסלולים - כרטיסים בכל אחד. ההגרלה לפי מספר הכרטיסים. לפיד ו"אחר" בחוץ. זוכה אחד לכל מוסד שיש בו זכאים.',
  rafLoad: 'טעינת המצב',
  rafNoKey: 'חסרה סיסמת הקריאה - בהגדרות.',
  /* מצב בדיקה לבעלים (testmode.js · admTest) */
  tmBar: 'מצב בדיקה',
  tmBack: 'חזרה לחשבון שלי',
  tmBackQ: 'לחזור לחשבון שלך? המכשיר יחזור בדיוק למצב שלפני הבדיקה.',
  tmNoSlot: 'עוד לא נבחרה זהות',
  tmSlotA: 'תלמיד בדיקה א׳ - הזוכה',
  tmSlotB: 'תלמיד בדיקה ב׳ - לא זוכה',
  tmSlotP: 'הורה בדיקה',
  tmH: 'מצב בדיקה',
  tmLead: 'עוברים בעצמכם את מסלול התלמיד ואת מסלול ההורה, בזהויות דמה עם שם וטלפון פיקטיביים - בלי לגעת בנתוני אמת ובלי לאבד את החשבון שלכם. שורות הבדיקה אינן נספרות בשום מקום.',
  tmInst: 'באיזה מוסד יירשמו זהויות הדמה?',
  tmOn: 'הדלקת מצב בדיקה',
  tmNewQ: 'להדליק מצב בדיקה? הדפדפן הזה ישמור עותק של החשבון שלך ויעבור לזהות דמה.',
  tmSnapFail: 'לא הצלחתי לשמור עותק של המכשיר - מצב הבדיקה לא הודלק בדפדפן הזה.',
  tmIsOn: 'מצב בדיקה פעיל.',
  tmSess: 'נפתח: {at}',
  tmDev: '{n} מכשירים מאושרים',
  tmNotYet: 'טרם נרשם',
  tmHere: 'להיות הזהות הזו בדפדפן הזה',
  tmCopy: 'העתקת קישור לדפדפן אחר',
  tmCopied: 'הקישור הועתק. פתחו אותו בדפדפן אחר בטלפון.',
  tmStepsH: 'המסלולים לבדיקה',
  tmSteps: 'תלמיד (א׳ וב׳, כל אחד בדפדפן אחר): הרשמה ← הדף השבועי ← סימון לימוד ← חידון ← הכרטיס "המסלול שלך".\nהורה (בדפדפן שלישי): ההזמנה מהתלמיד או קישור האבא ← אישור לימוד משותף.\nאחרי ההרשמה - לאשר התראות בכל דפדפן, ואז "אישור המכשירים" כאן.',
  tmDevsBtn: 'אישור המכשירים ({n} מאושרים)',
  tmRafH: 'הגרלת בדיקה',
  tmRafLead: 'הגרלה נפרדת: א׳ זוכה, ב׳ לא זוכה. ההגרלה השבועית האמיתית אינה משתנה.',
  tmRafGo: 'הגרלת בדיקה',
  tmRafSt: 'הוגרלה ({rid}) - עוד לא פורסמה.',
  tmNotRun: 'השליחה בפועל טרם נבדקה.',
  tmAud: 'יישלח רק אל: הזוכה - {w} מכשירים · הלא־זוכה - {g} מכשירים.',
  tmAudBad: '{n} מכשירים של זהויות הבדיקה לא אושרו - "אישור המכשירים" ואז שוב.',
  tmAudNone: 'לאחד מתלמידי הבדיקה אין מכשיר עם התראות.',
  tmPubBtn: 'שליחה לקהל הבדיקה בלבד',
  tmPubQ: 'לשלוח עכשיו? הזוכה: {w} מכשירים · הלא־זוכה: {g} מכשירים. רק מכשירי הבדיקה שאושרו.',
  tmPubd: 'שתי ההודעות התקבלו לשיגור. המסירה עצמה - ב"בדיקת מסירה" ובהתראות בדפדפנים.',
  tmPubPart: 'לא כל השליחות התקבלו - ראו את המצב של כל אחת למטה. שום דבר לא סומן כפורסם.',
  tmPartW: 'הודעת הזוכה',
  tmPartG: 'ההודעה ללא־זוכה',
  tmSt_none: 'לא התחילה',
  tmSt_pend: 'לא ידוע - נקטעה באמצע',
  tmSt_sent: 'התקבלה לשיגור ב-GitHub (זו עדיין לא מסירה)',
  tmSt_fail: 'נכשלה - לא יצאה',
  tmSt_unk: 'לא ידוע אם יצאה',
  tmRetry: 'שליחה חוזרת - רק למה שלא יצא',
  tmUnkHow: 'שליחה במצב "לא ידוע" לא נשלחת שוב לבד. לחיצה על "שליחה חוזרת" בודקת קודם ביומן; אם עדיין לא ידוע - אפשר לשלוח בכל זאת, באותו מזהה הודעה, כך שמי שכבר קיבל לא יקבל פעמיים.',
  tmForce: 'שליחה בכל זאת (אותו מזהה - בלי כפל)',
  tmForceQ: 'לשלוח את מה שבמצב "לא ידוע"? אותו מזהה הודעה - מכשיר שכבר קיבל לא יקבל שוב. הזוכה: {w} מכשירים · הלא־זוכה: {g}.',
  tmDlvBtn: 'בדיקת מסירה',
  tmDlvRun: 'הריצה: {r}',
  tmDlvNone: 'אין עדיין רישום ביומן',
  tmAccNote: 'שתי הבקשות התקבלו לשיגור. המסירה בפועל - ב"בדיקת מסירה" ובהתראות עצמן.',
  tmRafPubd: 'הגרלת הבדיקה פורסמה.',
  tmRafNext: 'בכל דפדפן: ההתראה, ואז עמוד ההגרלה - א׳ רואה זכייה, ב׳ רואה את הזוכה.',
  tmEndBtnH: 'סיום',
  tmEndBtn: 'מחיקת נתוני הבדיקה שלי',
  tmEndQ: 'למחוק את כל נתוני הבדיקה של הסשן הזה ולסיים? רק זהויות הדמה שלו - לא בודקים אחרים ולא נתוני אמת.',
  tmEndH: 'נתוני הבדיקה נמחקו',
  tmEndNone: 'לא היו שורות למחיקה.',
  tmRealOk: '✓ ההגרלה האמיתית לא השתנתה.',
  tmRealBad: '⚠ מצב ההגרלה האמיתית השתנה בזמן הבדיקה - כדאי לבדוק בלשונית ההגרלה.',
  tmMeBack: '✓ הדפדפן הזה חזר לחשבון שלך.',
  tmStillOn: 'הדפדפן הזה עדיין במצב בדיקה - "חזרה לחשבון שלי".',
  rafNoAns: 'לא קיבלתי תשובה מהסקריפט.',
  rafBusy: 'רגע…',
  rafElig: 'התמונה לפני ההגרלה',
  rafEligNote: 'נכון לרגע הזה בלבד. ברגע ההגרלה הזכאים מחושבים מחדש, ותמונת הזכאות נשמרת עם ההגרלה.',
  rafNames: 'רשימת התלמידים',
  rafEx: 'חריגים',
  rafNone: 'אין זכאים - אין זוכה',
  rafN: '{n} זכאים',
  rafDraw: 'הגרלה',
  rafPicAgain: 'רענון התמונה',
  rafPicLead: 'דף {daf}, בתענית או במגילה · הנתונים נכונים ל-{at}',
  rafPickNote: 'סמנו את המוסדות שייכנסו להגרלה. "למדו" - סיימו את שני העמודים של הדף. "זכאים" - יש להם לפחות כרטיס אחד. ההגרלה לפי מספר הכרטיסים.',
  rafCols: '{n} משתתפים · {f} למדו · {e} זכאים',
  rafHalf: '{h} באמצע הדף',
  rafSrcR: 'נרשם',
  rafSrcD: 'דווח בנוכחות',
  rafSrcRD: 'נרשם ודווח',
  rafLnFull: 'דף שלם',
  rafLnHalf: 'עמוד אחד',
  rafLnNone: 'לא סיים עמוד מדף {daf}',
  rafIn: 'בהגרלה',
  rafZero: 'בלי משתתפים ({n}): {list}',
  rafSum: 'מוסדות שנבחרו: {k} · זכאים בהגרלה: {n}',
  /* הכרטיסים (8.99.324) — למוסד, לתלמיד ולסיכום. {t} כמה · {n} כמה מאבא */
  rafTkCol: '{t} כרטיסים',
  rafTkCol1: 'כרטיס אחד',
  rafTkL: 'לימוד',
  rafTkQ: 'חידון',
  rafTkF: 'אבא ×{n}',
  rafPickNone: 'עוד לא נבחר מוסד.',
  rafSumQ: 'מוסדות שנבחרו: {k} · זכאים: {n} · נכון ל-{at}',
  rafDrawQ: 'להגריל עכשיו?\n\nהזכאים יחושבו מחדש ברגע זה, ייקבע זוכה אחד לכל מוסד, והתוצאה תישמר. רענון או לחיצה נוספת לא יגרילו שוב.\n\nההגרלה אינה פרסום ואינה שליחה.',
  rafRes: 'תוצאת ההגרלה',
  rafMeta: 'מזהה {rid} · חיתוך {cut} · ביצע: {by}',
  rafSt: 'מצב: {st}',
  rafPubd: 'התוצאה פורסמה',
  rafVoid: 'ביטול התוצאה',
  rafVoidQ: 'למה מבטלים? (נשמר עם ההגרלה)',
  rafPrep: 'הכנה לפרסום ולשליחה',
  rafApH: 'אישור סופי',
  rafApNote: 'ההגרלה אינה אישור. כאן רואים את התוצאה, את שתי ההודעות ואת הקהל המדויק - ורק הכפתור למטה מפרסם ושולח את שתיהן יחד.',
  rafDesign: 'הלחיצה על ההודעה פותחת את עמוד ההגרלה: "יש זוכים בהגרלה!", הזוכה מהמוסד של הקורא ראשון, שאר הזוכים ואפשרויות הפרס.',
  rafWinMsg: 'ההודעה לזוכים',
  rafAllMsg: 'ההודעה לשאר התלמידים',
  rafWinAud: '{n} זוכים · {ppl} רשומים להתראות · {dev} מכשירים עם מנוי תקין',
  /* ההורה המחובר לזוכה מקבל גם הוא את ההודעה לזוכים */
  rafWinDad: 'כולל {n} הורים של זוכים - מקבלים את אותה הודעה',
  rafAllAud: 'כל התלמידים - {k} מוסדות, גם אלה שלא היו בהגרלה, בלי הזוכים · {n} תלמידים · {ppl} רשומים להתראות · {dev} מכשירים עם מנוי תקין',
  rafAudNote: 'בלי לפיד, "אחר", הורים וצוות. רק מכשירים עם מנוי תקין מקבלים התראה; השאר יראו את ההודעה כשיפתחו את האפליקציה. אין הבטחה שכל תלמיד יקבל.',
  rafTitle: 'כותרת',
  rafBody: 'הטקסט',
  rafWinT: 'זכית בהגרלה!',
  rafWinB: 'לחץ כדי לבחור את הפרס שלך.',
  rafAllT: 'יש זוכים בהגרלה!',
  rafAllB: 'לחצו כדי לראות מי זכה.',
  rafGo: 'אישור סופי: פרסום ושליחה',
  rafGoQ: 'לפרסם את התוצאה ולשלוח את שתי ההודעות עכשיו?',
  rafBack: 'חזרה',
  rafChanged: 'הקהל השתנה מאז הבדיקה - עברו שוב על המספרים ואשרו מחדש.',
  rafSent: 'פורסם. שתי ההודעות התקבלו לשליחה - המסירה בפועל מופיעה ב"ההודעות האחרונות" בשליחת התראה.',
  /* --- אישור סופי: תצוגה מקדימה, וקהל מפורט (8.99.266) --- */
  rafPvLbl: 'תצוגה מקדימה - לא פורסם ולא נשלח',
  rafPvWin: 'מה נפתח בלחיצה - מבט הזוכה',
  rafPvAll: 'מה נפתח בלחיצה - מבט תלמיד אחר',
  rafPvNote: 'זה המסך האמיתי של תוצאות ההגרלה, עם הנתונים של ההגרלה הזו. הוא מוצג כאן בלבד, ונגלה לתלמידים רק אחרי האישור הסופי.',
  rafPvInst: 'כפי שרואה תלמיד מ:',
  rafNoWin: 'בלי זוכה - לא היו זכאים: {list}. התלמידים שלהם מקבלים את ההודעה הכללית.',
  rafTestX: 'זהויות בדיקה מוחרגות משתי ההודעות ({n} מכשירים).',
  /* --- בדיקה אליך בלבד, לפני האישור הסופי (8.99.268) --- */
  rafSelfH: 'בדיקה אליך בלבד',
  rafSelfDev: 'אליך בלבד · מכשיר זה. ההגרלה לא מתפרסמת ושום תלמיד לא מקבל.',
  rafSelfNoDev: 'לא זוהה מכשיר שלך - הדפדפן הזה אינו רשום להתראות, ולכן השליחה חסומה. מאשרים כאן בניהול ← תזכורות לעצמי ← "אישור התראות", ואז "חזרה" ושוב "הכנה לפרסום".',
  rafSelfW: 'בדיקת זוכה אליי',
  rafSelfG: 'בדיקת לא־זוכה אליי',
  rafSelfWhatW: 'התראת הזוכה',
  rafSelfWhatG: 'ההתראה לשאר התלמידים',
  rafSelfAsk: 'לשלוח את {what} אליך בלבד - למכשיר הזה?\nבלחיצה: המבט של תלמיד מ{inst}. ההגרלה לא תפורסם.',
  rafSelfDone: 'נשלח למכשיר הזה. הלחיצה על ההתראה פותחת את מה שהנמען יראה. ההגרלה לא פורסמה.',
  rafSelfLbl: 'בדיקה אליך בלבד - ההגרלה לא פורסמה',
  /* --- בדיקה אליך בלבד, לפני הגרלה אמיתית — עם תוצאה לדוגמה (8.99.270) --- */
  rafDmDev: 'אליך בלבד · מכשיר זה. אין הגרלה ואין פרסום - הלחיצה על ההתראה פותחת את עמוד ההגרלה עם תוצאה לדוגמה.',
  rafDmNoDev: 'לא זוהה מכשיר שלך - הדפדפן הזה אינו רשום להתראות, ולכן השליחה חסומה. מאשרים כאן בניהול ← תזכורות לעצמי ← "אישור התראות", ואז "רענון התמונה".',
  rafDmAsk: 'לשלוח את {what} אליך בלבד - למכשיר הזה?\nבלחיצה: עמוד ההגרלה עם תוצאה לדוגמה, במבט של תלמיד מ{inst}. אין הגרלה אמיתית.',
  rafDmDone: 'נשלח למכשיר הזה. הלחיצה על ההתראה פותחת את עמוד ההגרלה עם תוצאה לדוגמה. לא הוגרל ולא פורסם דבר.',
  rafDmLbl: 'דוגמה - לא הגרלה אמיתית',
  rafDmName: 'תלמיד לדוגמה',
  rafGoWin: 'כעת המשך ללמוד בכל הכוח!',
  rafGoLose: 'לא זכית? תהיה הגרלה גם השבוע!',
  /* --- אחרי האישור: מצב לכל הודעה --- */
  rafPartW: 'הודעה לזוכים',
  rafPartG: 'הודעה כללית',
  rafS_none: 'לא נשלחה',
  rafS_pend: 'בשליחה - עוד לא ידוע',
  rafS_sent: 'התקבלה לשיגור (זו עוד לא מסירה)',
  rafS_fail: 'לא יצאה',
  rafS_unk: 'לא ידוע אם יצאה',
  rafS_skip: 'אין זוכים - אין מה לשלוח',
  rafPartMsg: 'התוצאות פורסמו, אבל לא כל ההודעות יצאו - המצב של כל הודעה מופיע למטה.',
  rafPstBtn: 'בדיקת מצב השליחה',
  /* הודעה להורי הזוכים — נשלחת יחד עם הפרסום */
  rafDadT: 'הבן שלך זכה בהגרלה!',
  rafDadB: 'לחצו כדי לבחור את הפרס שלו.',
  rafPartD: 'הודעה להורי הזוכים',
  /* פנייה לזוכים בוואטסאפ, ומצב הפרס של כל אחד */
  rafWaH: 'פנייה לזוכים',
  rafWaNote: 'הנוסחים נשמרים במכשיר. {שם} - השם הפרטי של הזוכה.',
  rafWaTx: 'שלום {שם}, מזל טוב! זכית בהגרלה של הדף השבועי 🎉\nבאיזה פרס אתה בוחר? אפשר לבחור גם באפליקציה.',
  rafWaDadTx: 'שלום, מזל טוב! {שם} זכה בהגרלה של הדף השבועי 🎉\nבאיזה פרס הוא בוחר? אפשר לבחור גם באפליקציה.',
  rafWaKid: 'וואטסאפ',
  rafWaDad: 'וואטסאפ להורה',
  rafWaCo: 'רכז · {name}',
  rafWaCoTx: 'שלום {רכז}, {שם} מ{ישיבה} זכה בהגרלה של הדף השבועי 🎉\nהוא נרשם בנוכחות ועוד אין לו את האפליקציה. אפשר למסור לו את הבשורה ולשאול אותו באיזה פרס הוא בוחר?',
  rafWaVchTx: 'שלום {שם}, מזל טוב! הנה השובר שלך ל{פרס} 🎉\n{קוד}\n{קישור}\nבתוקף עד {תוקף}',
  wmTot: 'ממתינים להודעה: {n}',
  wmBySt: 'לבחור פרס: {p} · השובר מוכן: {v} · ממתינים לשובר: {w} · תזכורת: {r}',
  wmStP: 'צריך לבחור פרס',
  wmStV: 'השובר מוכן',
  wmStW: 'בחר - ממתין לשובר',
  wmStR: 'תזכורת: עברו {d} ימים ועוד לא בחר',
  wmSeenAt: 'ראה שזכה {t}',
  wmNoSeen: 'עוד לא נכנס',
  wmFirstAt: 'הודעה ראשונה {t}',
  wmWill: 'ישלח: {s} · {to}',
  wmOkBtn: 'יצאה ✓',
  wmOkAt: 'אושר שיצאה {t}',
  wmVStale: 'השובר או הנמען התחלפו מאז שנפתח המסך - הפתיחה לא נרשמה והמשימה נשארת. המסך מתרענן, בדקו ונסו שוב.',
  wmVWaAt: 'נפתח בוואטסאפ · {t}',
  wmVWaFail: 'הפתיחה בוואטסאפ לא נרשמה - המשימה נשארת. בדקו את החיבור ונסו שוב.',
  wmVWaBlk: 'הדפדפן לא פתח חלון לוואטסאפ - לא נשלח כלום והמשימה נשארת. אפשרו חלונות קופצים ונסו שוב.',
  wmVWaAgain: 'השובר והנמען אומתו - לחצו שוב על וואטסאפ כדי לפתוח את השיחה.',
  wmApDue: 'עברו {d} ימים מהתזכורת ועוד לא בחר - הגיע לבחירה אוטומטית (לא מופעלת)',
  wrepBtn: 'החלפת זוכה…',
  wrepHint: 'הזוכה הנוכחי יוצא, וכל מה שהיה שלו בשורה (ראה, הודעות, פרס) מתנקה. התראה לזוכה החדש - רק בלחיצה נפרדת אחרי ההחלפה.',
  wrepQ: 'שם התלמיד',
  wrepFind: 'חיפוש',
  wrepNone: 'לא נמצא תלמיד בשם הזה',
  wrepPick: 'להחליף ל{n}',
  wrepApp: 'עם אפליקציה',
  wrepNoApp: 'בלי אפליקציה',
  wrepClose: 'סגירה',
  wrepDone: 'הוחלף · {t}',
  wrepPushBtn: 'שליחת התראה לזוכה ({w} מכשירים · להורים {d})',
  wrepNoDev: 'אין לו ולהוריו מכשיר עם התראות - רק וואטסאפ',
  wrepPushed: 'התראה נשלחה · {t}',
  wrepPushNo: 'עוד לא נשלחה התראה',
  wmByTo: 'לתלמיד: {s} · להורה: {d} · לרכז: {c} · אין לאן לשלוח: {n}',
  wmToD: 'להורה',
  wmToS: 'לתלמיד',
  wmToC: 'לרכז · {n}',
  wmSend: 'שלח',
  wmSendCo: 'לרכז במקום · {n}',
  wmNoneH: 'אין לאן לשלוח',
  wmOut: 'כבר לא צריך - ראה, קיבל הודעה או מימש. ירד מהרשימה.',
  wmErr: 'לא נשמר - נסה שוב.',
  wmS1: 'שלום {שם}, זכית בהגרלה של הדף השבועי 🎉\nצריך לבחור פרס - כאן:\n{קישור}',
  wmS2: 'שלום {שם}, השובר שלך ל{פרס} מחכה לך 🎉\n{קישור}',
  wmS3: 'שלום {שם}, הפרס שבחרת ({פרס}) בדרך אליך. נעדכן כשהשובר מגיע.',
  wmD1: 'שלום, {שם} שלך זכה בהגרלה של הדף השבועי 🎉\nאפשר לבחור איתו את הפרס כאן:\n{קישור}',
  wmD2: 'שלום, השובר של {שם} ל{פרס} מחכה לו 🎉\n{קישור}',
  wmD3: 'שלום, {שם} שלך זכה בהגרלה של הדף השבועי, והפרס שבחר ({פרס}) בדרך. נעדכן כשהשובר מגיע.',
  wmFrom: 'מאחיאסף פנש, מהדף השבועי של ישיבות בני עקיבא',
  wmC1: 'שלום {רכז}, {מלא} מ{ישיבה} זכה בהגרלה של הדף השבועי 🎉\nהוא צריך לבחור פרס - הנה הקישור שלו:\n{קישור}\nאפשר להעביר לו? תודה!',
  wmC2: 'שלום {רכז}, השובר של {מלא} מ{ישיבה} ל{פרס} מחכה לו 🎉\n{קישור}\nאפשר להעביר לו? תודה!',
  wmC3: 'שלום {רכז}, {מלא} מ{ישיבה} זכה בהגרלה של הדף השבועי, והפרס שבחר ({פרס}) בדרך. נעדכן כשהשובר מגיע. אפשר לספר לו? תודה!',
  wmS4: 'היי {שם}, רק תזכורת קטנה שבחרו בך בהגרלה של הדף השבועי 🎉\nעוד אפשר לבחור פרס כאן:\n{קישור}',
  wmD4: 'שלום, תזכורת: {שם} שלך זכה בהגרלה של הדף השבועי ועוד לא בחר פרס 🎁\nאפשר לבחור איתו כאן:\n{קישור}',
  wmC4: 'שלום {רכז}, תזכורת: {מלא} מ{ישיבה} זכה בהגרלה של הדף השבועי ועוד לא בחר פרס. הנה הקישור שלו:\n{קישור}\nאפשר להזכיר לו? תודה!',
  rafWaCoVchTx: 'שלום {רכז}, הנה השובר של {שם} מ{ישיבה} ל{פרס} 🎉\n{קוד}\n{קישור}\nבתוקף עד {תוקף}\nאפשר להעביר לו? תודה!',
  zchWaSent: '✓ נשלח · {b}',
  rafWaCoNone: 'אין רכז מזוהה לישיבה',
  rafWaCoNoPh: 'לרכז {name} אין טלפון',
  rafWaCoErr: 'פרטי הרכז לא נקראו - נסה שוב',
  adBtn: 'הפקת מודעה',
  /* 8.99.556 — המודעה והוואטסאפ לרכז, ו"נשלח". */
  adBtnSent: 'המודעה נשלחה · {t}',
  zchCoAd: 'מודעה לרכז',
  zchCoAdSent: 'המודעה נשלחה · {t}',
  zchCoWinTx: 'שלום {רכז}, {שם} מ{ישיבה} זכה בהגרלה של הדף השבועי 🎉',
  /* תצוגת רכז — משימות (8.99.568): כרטיס לכל ישיבה, ההודעה לרכז בכמה זוכים, והספירה למעלה. */
  zchCoWinTxN: 'שלום {רכז}, מ{ישיבה} זכו בהגרלה של הדף השבועי 🎉\n{שמות}',
  zchToDoN:  'נשארו {n} פניות לרכזים',
  zchToDo1:  'נשארה פנייה אחת לרכז',
  zchAllDone: 'הכול טופל ✓',
  zchDoneH:  'הושלמו ({n}) ✓',
  zchMore:   'עוד',
  zchCoOf:   'רכז: {name}',
  zchCoVchBtn: 'שליחת השובר לרכז',
  /* 8.99.572 — זוכה בלי אפליקציה: קישור בחירה לרכז (אייקון וואטסאפ). */
  zchCoPickTx: 'שלום {רכז}, {שם} מ{ישיבה} זכה בהגרלה של הדף השבועי 🎉\nהנה הקישור לבחירת הפרס שלו:\n{קישור}\nאפשר להעביר לו? תודה!',
  zchCoPickLbl: 'קישור בחירת פרס לרכז',
  rafCoT: 'זוכה מהישיבה שלך! 🎉',
  rafCoB: '{name} מ{inst} זכה בהגרלה של הדף השבועי.',
  adBrand1: 'הדף השבועי',
  adBrand2: 'של בני עקיבא',
  adTitle1: 'יש לנו זוכה!',
  adTitleN: 'יש לנו זוכים!',
  adHi: 'כל הכבוד',
  adStu: 'תלמיד {inst}',
  adStuN: 'תלמידי {inst}',
  adWon1: 'זכה בהגרלה השבועית',
  adWonN: 'זכו בהגרלה השבועית',
  adChWon: 'זכו בהגרלת חבר מביא חבר',
  adChPrize: 'ארוחה לארבעה בבורגראנץ׳',
  /* בריף 15.12 — מודעת כל הזוכים, מודעת השולחן במסך ההגרלה, ו"דחוף" לפי סוג ושבוע. */
  adAllBtn: 'מודעת כל הזוכים',
  adTblBtn: 'מודעת השולחן הזוכה',
  /* 23.12 — "דחוף" לפי שבועות: כרטיס לכל שבוע, בכותרת הפרשה והדף; כמה שבועות עברו. */
  hotWkT: 'פרשת {p} · דף {d}',
  hotWkTp: 'פרשת {p}',
  hotWkDay: 'הגרלה שפורסמה {t}',
  hotAgo1: '⏳ נשאר משבוע שעבר',
  hotAgo2: '⏳ נשאר מלפני שבועיים',
  hotAgoN: '⏳ נשאר מלפני {n} שבועות',
  hotAdTaskT: 'הפקת מודעת זוכים · ההגרלה פורסמה {t}',
  hotWait: 'מחכה {n} ימים',
  hotWait1: 'מחכה יום אחד',
  hotWait0: 'מהיום',
  hotWmN: '{n} זוכים ממתינים שתשלח להם הודעה',
  hotWm1: 'זוכה אחד ממתין שתשלח לו הודעה',
  hotWmGo: 'לשליחת ההודעות ←',
  hotSendSub: 'שוברים לשליחה ({n})',
  hotWaitSub: 'ממתינים לשובר ({n})',
  hotAdTask: 'הפקת מודעת זוכים',
  hotTblAdTask: 'הפקת מודעת שולחן',
  hotTaskDone: '✓ בוצע',
  hotTblOf: 'השולחן של {g} · אושר {t}',
  hotTblOpen: 'אושר ועוד לא נמסר - נשאר:',
  hotTblStVch: 'שיוך שובר לראש השולחן',
  hotTblStWa: 'וואטסאפ לארבעה',
  hotTblStCode: 'קוד מסירה',
  hotTblGo: 'למסך חבר מביא חבר ←',
  adSend: 'שליחה',
  adSave: 'שמירת התמונה',
  /* 8.99.571 — המודעה לרכז: העתקה ופתיחת הצ'אט שלו. */
  adWaCo: 'וואטסאפ ל{name} - להדביק את המודעה',
  adWaHint: 'המודעה מועתקת. בצ\'אט: לחיצה ארוכה ← הדבק.',
  adWaFail: 'המודעה לא הועתקה - אפשר "שליחה" ולבחור את הרכז',
  adClose: 'סגירה',
  adFail: 'לא הצלחתי להפיק את התמונה. נסה שוב.',
  rafPrzNone: 'עוד לא בחר',
  rafPrzByMe: 'בחר: {p}',
  /* ---- שוברי זכייה — בניהול ← ההגרלה (8.99.471) ---- */
  vchAdmH:    'שוברי זכייה',
  vchLoad:    'טעינת המלאי',
  vchBusy:    'רגע…',
  vchFail:    'אין תשובה מהשרת. מה שעל המסך נשאר כמו שהיה.',
  vchStockH:  'מלאי',
  vchStockRow: '{a} זמינים · {s} שויכו · {u} מומשו · {x} פגו',
  vchNone:    'אין עדיין שוברים במלאי.',
  vchLow:     '⚠ מלאי נמוך (עד {n}): {list}',
  vchAddH:    'הוספת שוברים למלאי',
  vchAddP:    'קובץ האקסל של הספק, או הדבקת שורות מהאקסל. צריך בכל שורה קוד ותאריך תפוגה; קישור וסוג - אם יש.',
  vchFile:    'בחירת קובץ אקסל',
  vchPasteL:  'או הדבקת שורות',
  vchParse:   'קריאת השורות',
  vchMap:     'איזה פרס הוא "{t}"? ({n})',
  vchMapAll:  'איזה פרס הם השוברים? ({n})',
  vchMapPick: 'בחירת פרס',
  vchNoRows:  'לא נמצאו שורות עם קוד ותאריך תפוגה.',
  vchAddBtn:  'הוספה למלאי ({n})',
  vchAdded:   'נוספו {n} שוברים.',
  vchAddDup:  '{n} כבר היו במלאי ולא נוספו שוב.',
  vchAddBad:  '{n} שורות בלי קוד, פרס או תפוגה - לא נוספו.',
  vchAddFail: 'ההוספה לא אומתה. טענו את המלאי לפני שמנסים שוב.',
  vchListH:   'שוברים שיצאו ({n})',
  vchBackH:   'שוברים שלא חולקו ({n})',
  vchBackVoid: 'בוטל - היה של {name}',
  vchBackSeen: 'נצפה',
  vchBackExp: 'בתוקף עד {x}',
  vchBackBtn: 'החזרה למלאי',
  vchBackOk:  'השובר חזר למלאי',
  vchHowMe:   'בחר באפליקציה',
  vchHowCo:   'דרך הרכז',
  vchHowAuto: 'הוגרל',
  vchStUsed:  'מומש',
  vchStExp:   'פג תוקף',
  vchWaLine:  'שובר נשלח {t}: {c} · בתוקף עד {x}',
  vchCopy:    'העתקת השובר',
  vchCopyTx:  'השובר שלך: {c}\n{u}\nבתוקף עד {x}',
  przVchApp:  'השובר נשלח באפליקציה · {t}',
  rafPrzByAdm: 'בחר: {p} (סומן בניהול)',
  rafPrzByAuto: 'הוגרל: {p} (לא בחר בזמן)',
  rafPrzArr: 'הפרס נמסר',
  rafPrzSet: 'סימון הבחירה שלו…',
  rafPrzSetQ: 'לסמן ש{name} בחר ב{p}?',
  /* הגרלה מחדש במוסד אחד — כשהזוכה אינו תלמיד אמיתי */
  rafRedo: 'הגרלה מחדש במוסד הזה',
  rafRedoQ: 'להגריל מחדש ב{inst}?\n\n{name} יוצא מהזכייה, וזוכה אחר נבחר מתוך אותם זכאים.\nלא תישלח הודעה - עמוד ההגרלה ורשימת הזוכים יתעדכנו מעצמם.',
  rafRedoDone: 'הוגרל מחדש. הזוכה החדש: {name}',
  /* השלמת ההודעה הכללית — למכשירים שבקהל ועוד לא קיבלו */
  rafMoreN: '{n} מכשירים של תלמידים עוד לא קיבלו את ההודעה הכללית - למשל ממוסדות שלא היו בהגרלה.',
  rafMore: 'שליחת ההודעה הכללית גם אליהם',
  rafMoreQ: 'לשלוח את ההודעה הכללית ל־{n} המכשירים שעוד לא קיבלו?\n\nמי שכבר קיבל - לא יקבל שוב.',
  /* הקישור הציבורי לזוכים (/zochim) — קבוע, מתעדכן מעצמו בכל פרסום */
  rafZchBtn: 'העתקת קישור לרשימת הזוכים',
  zchCoBtn:  'רשימת הזוכים - תצוגת רכז',
  rafZchNote: 'קישור קבוע לקבוצות: תמונת "יש זוכים", הזוכים של ההגרלה האחרונה, ומתחת - הזוכים מהשבועות הקודמים. מתעדכן מעצמו בכל פרסום.',
  rafDlv: 'מסירה: {list}',
  rafDlvNone: 'עוד אין דיווח מסירה',
  rafAllOk: 'שתי ההודעות התקבלו לשיגור.',
  rafRetry: 'שליחה חוזרת - רק מה שלא יצא',
  rafRetryQ: 'לשלוח שוב רק את: {list}?\n\nאותו נוסח שאושר, ואותו מזהה הודעה - מכשיר שכבר קיבל לא יקבל שוב.',
  rafUnkHow: 'לא ידוע אם ההודעה יצאה, ואין לה זכר ביומן או במסירות. אפשר לשלוח בכל זאת - באותו מזהה, כך שמי שכבר קיבל לא יקבל שוב.',
  rafForce: 'שליחה בכל זאת',
  rafRetryAud: 'הקהל עכשיו - זוכים: {wd} מכשירים · כללית: {gd} מכשירים',
  /* הגרלה כללית (8.99.492) — בניהול בלבד */
  rafModeI: 'לפי מוסדות',
  rafModeG: 'כללית',
  rafGenRule: 'זוכים מכל הזכאים, בלי חלוקה למוסדות. אותם כרטיסים ואותו משקל כמו בהגרלה לפי מוסדות. מי שכבר זכה השבוע - בחוץ. ההודעה יוצאת לזוכים ולהוריהם בלבד.',
  rafGenN: 'כמה זוכים?',
  rafXH: 'הגרלה מיוחדת',
  rafXP: 'הגרלה נוספת, מתי שרוצים ועל מה שרוצים. מה שלא בוחרים - פתוח לכולם.',
  rafXByL: 'לפי מה שלמדו',
  rafXMas: 'איזו מסכת?',
  rafXMasAll: 'שתיהן',
  rafXMasT: 'תענית',
  rafXMasM: 'מגילה',
  rafXDafs: 'אילו דפים?',
  rafXDafAny: 'כל דף',
  rafXDafSome: 'דפים מסוימים',
  rafXWhen: 'מתי למדו?',
  rafXFrom: 'מתאריך',
  rafXTo: 'עד תאריך (כולל)',
  rafXMore: 'עוד אפשרויות',
  rafXInst: 'רק ממוסדות מסוימים (בלי סימון - כולם)',
  rafXPer: 'זוכה אחד בכל מוסד שסימנתי',
  rafXGr: 'רק משכבות מסוימות (בלי סימון - כולן)',
  rafXMin: 'למד לפחות כמה דפים?',
  rafXW: 'סיכויים',
  rafXWEq: 'שווים לכולם',
  rafXWDaf: 'כרטיס על כל דף',
  rafXDad: 'כרטיס מאבא על הדף נחשב כמו לימוד',
  rafXOut: 'מי בחוץ?',
  rafXXd: 'מי שכבר זכה על הדפים שסימנתי',
  rafXXw: 'מי שזכה השבוע',
  rafXXa: 'מי שזכה אי פעם',
  rafXCnt: 'כמה בהגרלה?',
  rafXCntR: '{n} בהגרלה · {x} בחוץ כי כבר זכו',
  rafXGo: 'הגרלה',
  rafXPendP: 'יש הגרלה שממתינה לפרסום - קודם מסיימים אותה.',
  rafXPendGo: 'להגרלה שממתינה',
  rafXPH: 'התראה למשתתפי ההגרלה',
  rafXPP: 'רק למי שהיה בהגרלה ולא זכה. {win} - שמות הזוכים.',
  rafXPT: 'תוצאות ההגרלה',
  rafXPB: 'ההגרלה הסתיימה! זכו: {win}. מזל טוב, ותודה שלמדתם.',
  rafXPSend: 'שליחה למשתתפים',
  rafXPDone: '✓ ההתראה נשלחה ל-{n} משתתפים',
  rafGenShort: 'ביקשת {n} זוכים - יש רק {e} זכאים, וכולם זכו.',
  rafGenApNote: 'ההגרלה אינה אישור. כאן רואים את התוצאה, את ההודעה לזוכים ואת הקהל המדויק - ורק הכפתור למטה מפרסם ושולח לזוכים ולהוריהם.',
  rafGenAllOk: 'ההודעות לזוכים ולהוריהם התקבלו לשיגור.',
  rafGenRetryAud: 'הקהל עכשיו - זוכים: {wd} מכשירים',
  rafGenMore: 'הגרלה כללית נוספת',
  /* הגרלות השבוע בלחיצה (8.99.565) */
  rafAutoH: 'הגרלות השבוע',
  rafAutoP: 'כפתור אחד מפעיל עכשיו את ההגרלה הכללית ({n} זוכים, מתפרסמת מיד) ואת הגרלת השולחנות. מה שהופעל כאן לא יתקיים שוב אוטומטית ביום ראשון הקרוב.',
  rafAutoBtn: 'הפעלת ההגרלות עכשיו',
  /* 8.99.569 — שורת המצב בראש מסך ההגרלה; הכפתור עבר ל"כלים מתקדמים". */
  rafAutoWhen: 'ההגרלות מתקיימות לבד בכל יום ראשון ב-16:00.',
  rafAutoDone: 'השבוע: {raf} · שולחנות: {ch}',
  rafAutoRafOk: 'ההגרלה הכללית פורסמה ✓',
  rafAutoRaf: 'הגרלה כללית: {s}',
  rafAutoCh: 'שולחנות: {s}',
  rafAutoNo: 'לא בוצע ({s}) - אפשר ללחוץ שוב',
  /* הגרלת בונוס ומסך ההגרלה (8.99.566) */
  rafBnWho: 'על מי?',
  rafBnAll: 'כל התלמידים',
  rafBnInst: 'מוסדות שאבחר',
  rafBnTbl: 'שולחנות',
  rafBnPick: 'מוסדות:',
  rafBnElig: '{n} זכאים',
  rafBnPer: 'זוכה בכל מוסד',
  rafBnN: 'זוכים מכולם יחד',
  rafBnGo: 'הגרלה',
  rafBnTblP: 'שולחן אחד מבין השולחנות שכל הארבעה בהם למדו השבוע. אף אחד לא יוצא מהשולחן. באישור - ראש השולחן מקבל שובר "ארוחה לארבעה" והחברים מקבלים הודעה.',
  rafBnTblWon: 'השולחן שזכה: {names}',
  rafBnTblOk: 'אישור ושליחה',
  rafBnTblDone: 'אושר - השובר אצל ראש השולחן, והחברים קיבלו הודעה.',
  /* הגרלת סכום חיה (8.99.649) */
  sumH: 'הגרלת סכום חיה',
  sumClose: 'סגירה',
  sumCur: '₪',
  sumDraw: 'הגרל',
  sumDry: 'הדגמה - בלי רישום',
  sumDryOn: 'הדגמה - הזוכה לא נרשם',
  sumCnt: '{n} תלמידים למדו {k} דפים',
  sumMinL: 'מינימום דפים',
  sumDafs: '{n} דפים',
  sumWinDafs: 'למד {n} דפים',
  sumVdGot: 'קיבל שובר',
  sumVdNew: 'חלוקה חדשה',
  sumVdNewFail: 'החלוקה החדשה לא נפתחה. בדקו את החיבור ונסו שוב',
  sumVdFail: 'הסימון לא נשמר. בדקו את החיבור ונסו שוב',
  sumSong: 'https://youtu.be/ejoEUpUSIiU',
  sumNone: 'אין תלמידים ברשימה',
  sumWinH: 'הזוכה בהגרלה',
  sumAgain: 'הגרל שוב',
  sumBack: 'חזרה לרשימה',
  /* מי משתתף - שכבות וכיתות (8.99.824) */
  sumGkAll: 'משתתפים: כולם',
  sumGkSome: 'משתתפים: {g}',
  sumGkH: 'מי משתתף בהגרלה?',
  sumGkCls: 'כיתות',
  sumGkClear: 'כולם',
  sumGkDone: 'אישור',
  rafPendH: 'הגרלה שממתינה לפרסום',
  rafLastH: 'ההגרלה האחרונה השבוע',
  rafWinH: 'הזוכים',
  rafAdvH: 'כלים מתקדמים',
  rafAdvOld: 'הגרלה לפי מוסדות (הישנה)',
  rafAdvBack: 'חזרה למסך ההגרלה',
  /* הגרלות שנערכו — ביטול אחרי פרסום והודעת תיקון (8.99.683) */
  rplOpen: 'הגרלות שנערכו - ביטול',
  rplP: 'ששת השבועות האחרונים. ביטול מוציא את הזוכים מהספירה. שוברים שכבר שויכו לזוכים לא מתבטלים.',
  rplLoad: 'טוען…',
  rplNone: 'אין הגרלות בששת השבועות האחרונים',
  rplRow: 'שבוע {wk} · {k} · {n} זוכים · {st}',
  rplKwk: 'ההגרלה השבועית',
  rplKbn: 'בונוס',
  rplKinst: 'לפי מוסדות',
  rplKhnk: 'חנוכה',
  rplDup: 'נחסמה בה הרצה שנייה באותו שבוע',
  rplVoid: 'ביטול ההגרלה…',
  rplWhy: 'למה מבטלים? (נשמר עם ההגרלה)',
  rplVoidGo: 'ביטול ההגרלה',
  rplVoided: 'בוטלה אחרי פרסום · {why}',
  rplVch: '{n} שוברים כבר שויכו לזוכים בהגרלה הזו - הם לא בוטלו.',
  rplFixH: 'הודעת תיקון לזוכים ולהוריהם (לא חובה)',
  rplFixT: 'כותרת',
  rplFixB: 'הנוסח',
  rplFixGo: 'שליחת הודעת התיקון',
  rplFixSent: '✓ הודעת תיקון נשלחה ({n})',
  /* --- ניהול ← שליחה. {w} למי --- */
  sendTo:     'יגיע אל: {w}',
  sendAdv:    'מתקדם - לאן ההתראה פותחת',
  sendTmpl:   'נוסחים',
  logTries:   '{n} ניסיונות',
  logHist:    'כל הניסיונות',

  /* --- ניהול ← עוד ← תצוגה: קבוצות לפי מי רואה --- */
  showGPub:   'מה שכל מי שנכנס רואה',
  showGKid:   'תלמיד והורה',
  showGTeam:  'צוות',
  showGHelp:  'עזרה ובדיקה',
  showWhy:    'הסבר',

  /* --- אתגר "חבר מביא חבר" — מסכי התלמיד (chal.js, chaver.html, join.html) --- */
  chTitle: 'חבר מביא חבר',
  chBack: '← חזרה לדף הבית',
  chInfo: 'פרטים, פרטיות ונגישות',
  chCardH: 'חבר מביא חבר',
  /* השולחן (8.99.325) — ארבעה מקומות, והצלחת היא המקום. */
  chNewChip: 'חדש!',
  chPrize: 'הגרלה על ארוחה לארבעה בבורגראנץ׳',
  chHow1: 'מזמינים\n3 חברים',
  chHow2: 'כל אחד מכם\nלומד דף!',
  chHow3: 'השולחן\nבהגרלה',
  chFillHint: 'הצלחת מתמלאת בזמן שהחבר לומד',
  chSeatFree: 'מקום פנוי',
  chSeatReg: 'הצטרף',
  chSeatPart: 'התחיל',
  chFriend: 'חבר',
  chTblK: '{k} מתוך 4 למדו',
  chTblLeft1: 'עוד אחד - והשולחן בהגרלה',
  chTblLeft: 'עוד {n} - והשולחן בהגרלה',
  chFillBtn: 'להשלים את השולחן',
  chNextH: 'הצעד הבא',
  chRegSub: 'עוד לא התחיל ללמוד',
  chFreeSub: 'חבר שנרשם בקישור שלך',
  chMidWait: 'ממתין\nלאישור',
  chMidWon: 'זכיתם!',
  chGo: 'להזמין חברים',
  chOpenBtn: 'לאתגר החברים',
  chMyGrpH: 'השולחן שלך',
  chGrpN: 'השולחן שלך · {n}',
  chInvGrpH: 'השולחן של {by}',
  chMe: 'אתה',
  chInviterTag: 'מזמין',
  chLearned: 'למד דף',
  chNotYet: 'עוד לא',
  chRemind: 'תזכורת',
  chRemindMsg: 'חסר רק שתלמד דף בדף השבועי - ואז השולחן שלנו בהגרלה על ארוחה לארבעה!',
  chMeLearn: 'גם אתה לומד דף - אתה יושב בשולחן.',
  chInvNotL: 'הצעד שלך: ללמוד דף. כשכל הארבעה לומדים - השולחן בהגרלה.',
  chInvL: 'למדת ✓ עכשיו מחכים לשאר השולחן.',
  chOwnAlso: 'הלימוד שלך נחשב גם כאן וגם בשולחן שלך.',
  chOwnBtn: 'לפתוח שולחן משלי',
  chStMeInv: 'חסר רק אתה! לומדים דף - והשולחן בהגרלה.',
  chStMeFr: 'חסר רק ש{by} ילמד דף - והשולחן בהגרלה.',
  chStWin: 'השולחן מלא! הוא נכנס להגרלה שנפתחה עכשיו.',
  chStQ0: 'כל הארבעה למדו!',
  chStIn: 'אתם בהגרלה! התוצאות יופיעו כאן.',
  chStInDate: 'אתם בהגרלה! היא תתקיים {d}.',
  chStWait: 'ההגרלה בוצעה! מחכים לאישור התוצאות.',
  chStWon: 'זכיתם בארוחה לארבעה! ניצור איתכם קשר.',
  /* 8.99.557 — השובר אצל ראש השולחן. */
  /* 8.99.559 — שולחן שאושר בלי שובר. */
  /* 8.99.559 — זכייה שהפרס שלה נמסר מחוץ למערכת. */
  zchDlvSet: 'נמסר ידנית…',
  zchDlv: 'נמסר ידנית: {p}',
  chaHVch: 'מתן שובר לראש השולחן ({g}) מהמלאי',
  chStWonMe: 'זכיתם בארוחה לארבעה! השובר אצלך 🍔',
  chStWonHd: 'זכיתם בארוחה לארבעה! השובר אצל {name} - תתאמו איתו מתי יוצאים.',
  chStLostMore: 'הפעם לא זכיתם - השולחן שלכם נשאר, ואם ייפתחו הגרלות נוספות הוא בהן.',
  chStLost: 'הפעם לא זכיתם.',
  chStOut: 'השולחן לא אושר להגרלה. לפרטים - מרכז התוכנית.',
  chWeekBtn: 'לדף של השבוע',
  chWeekNote: 'זה לא תנאי להגרלה - פשוט ממשיכים ללמוד.',
  chYayFirst: 'השלמת את הדף הראשון שלך בדף!',
  chYay: 'כל הכבוד על הלימוד!',
  chCount: 'מצטרפים חדשים: {n} · עוד {k} ונפתחת הגרלה',
  chCount0: 'עוד {k} מצטרפים חדשים - ונפתחת ההגרלה הראשונה',
  chCountNote: 'בכל הגרלה זוכה שולחן אחד.',
  chNoMore: 'כרגע אין הגרלות נוספות.',
  chDlv: 'כבר {n} שולחנות זכו בארוחה',
  chDlvOne: 'שולחן אחד כבר זכה בארוחה',
  chMs1: 'הגענו ל-{n} חברים חדשים - נפתחה הגרלה!',
  chMsN: 'כבר {n} חברים חדשים - נפתחה עוד הגרלה!',
  chLastNext: 'ההגרלה הבאה היא האחרונה!',
  chEnded: 'המבצע הסתיים. תודה לכל מי שהזמין, הצטרף ולמד!',
  chTermsH: 'התנאים',
  chTerms: 'פותחים שולחן ומזמינים חברים בוואטסאפ, או מצטרפים דרך קישור מחבר. אתם בוחרים אם להצטרף, ואם יש מקום אתם יושבים מיד. קיבלתם קישורים מכמה חברים? כל הזמנה היא בחירה נפרדת. אפשר להצטרף לשולחנות של כמה חברים, עד 3 שולחנות בסך הכול.\nבכל שולחן יש ארבעה מקומות. רואים את ההתקדמות של החברים ומעודדים זה את זה ללמוד. לא חייבים ללמוד יחד פיזית.\nאפשר להשתתף בעד *3 שולחנות בסך הכול*, כולל שולחנות של חברים. במסך רואים שולחן אחד, ובמספרים שמתחתיו עוברים לאחרים.\nסיימתם דף שלם בשבעת הימים האחרונים? יופיע לידכם ✓. אפשר ללמוד כל דף, לא חייבים דווקא את הדף השבועי.\nשולחן מלא שחבריו עומדים בתנאי הלימוד יכול להשתתף בהגרלת ארוחה לארבעה. ההגרלה נפתחת בידי מנהל התוכנית, לא אוטומטית.',
  /* כלל ההרכב לפי מוסד (8.99.357): 2 — עד שני רשומים · 3 — בלי דרישה לחדשים */
  chCopied: 'הועתק',
  chSpecialChip: 'מבצע מיוחד · חבר מביא חבר',
  chFrBtn: 'להזמין את {name} לשולחן שלך',
  chShareMsg: 'בוא נצטרף ארבע חבר\'ה, נלמד את הדף השבועי, ונכנס יחד להגרלה על ארוחה לארבעתינו בבורגראנץ׳.\n{url}',
  chAllH: 'כל מי שהזמנתי ({n})',
  chLandH: '{name} הזמין אותך לשולחן שלו',
  chLandFull: '{name} הזמין אותך להצטרף למבצע!',
  chLandHx: 'חבר הזמין אותך!',
  chLandOff: 'ללמוד דף גמרא בדף השבועי של בני עקיבא.',
  chLandBtn: 'מצטרפים לשולחן',
  chErr: 'לא הצלחנו לטעון את מצב האתגר. נסו שוב בעוד רגע.',
  chOff: 'המבצע עוד לא התחיל.',
  /* 8.99.350 — ותיק, מצבי הקישור, ההרשמה, ההשקה */
  chSeatInvNo: 'עוד לא למד',
  chFreeMore: 'מזמינים עוד? הם יושבים בשולחן נוסף',
  chLandBadH: 'ההזמנה לא נמצאה',
  /* 8.99.351 */
  chMsrChip: 'תוצאות ההגרלה',
  chMsrWonH: 'זכיתם!',
  chMsrWon: 'השולחן שלכם זכה בהגרלה על ארוחה לארבעה בבורגראנץ׳. ניצור איתכם קשר.',
  chMsrLostH: 'ההגרלה התקיימה',
  chMsrLost: 'הפעם לא זכיתם - השולחן שלכם נשאר, ואם ייפתחו הגרלות נוספות הוא בהן.',
  chMsrNoneH: 'ההגרלה התקיימה',
  chMsrNone: 'שולחן אחד זכה בארוחה לארבעה. עוד אין לך שולחן מלא? מזמינים חברים, ואם תיפתח הגרלה נוספת, נכנסים אליה.',
  chOldLandH: 'קודם נרשמים',
  chOldLandP: 'בניסוי אתה חבר שכבר רשום: נרשמים לדף השבועי כרגיל, ואחרי ההרשמה מחכה לך ההזמנה לשולחן.',
  chOldLandBtn: 'להרשמה',
  chRule: 'מזמינים כל חבר שרוצים.',
  chOldTag: 'כבר איתנו',
  chOldH: 'חבר הזמין אותך!',
  chOldP: 'מצטרפים לשולחן של {by}, כל אחד לומד דף השבוע, ונכנסים יחד להגרלה.',
  chSitWait: 'שומרים לך מקום…',
  chSitErr: 'זה עוד לא נשמר. בדקו חיבור ונסו שוב.',
  chLoad: 'טוענים את השולחן שלך…',
  chSitOk: 'הצטרפת לשולחן של {by}!',
  /* השורה על ההגרלה של השבוע — ריק = לא מוצגת. בלי תזמון: עורכים ומוחקים בניהול. */
  chRefBad: 'לא מצאנו את ההזמנה. בקש מהחבר לשלוח לך שוב את הקישור.',
  chRefSelf: 'זה הקישור שלך - שולחים אותו לחברים.',
  chWeekGo: 'ללמוד את הדף של השבוע',
  chStrip: 'הוזמנת לשולחן של {name}',
  chLandReg: 'להירשם לדף השבועי',
  chPromoP: 'מזמינים 3 חברים. כל אחד מכם לומד דף! ונכנסים יחד להגרלה.',
  chPromoGo: 'למבצע',
  chPromoLater: 'אחר כך',
  /* 8.99.385 — השולחן החדש: כרטיס קומפקטי בבית, מסך השולחן מעל הבית. */
  chSeatRegMe: 'הצטרפת',
  chFaqH: 'שאלות ותשובות',
  chFaq: 'את מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nהאם חייבים ללמוד יחד?\nלא חייבים ללמוד יחד פיזית. זה הכי כיף, אבל לא חובה. העיקר שתעודדו זה את זה ללמוד.\n\nבכמה שולחנות אפשר לשבת?\nכל אחד יכול לשבת בשלושה שולחנות ולא יותר. מה שאומר שאתה יכול להזמין 9 חברים לשולחנות שלך (אתה ועוד 3 בכל שולחן) או להצטרף לחברים שהזמינו אותך.\n\nמתי חבר תופס כיסא בשולחן?\nברגע שהוא בוחר להצטרף לשולחן שלך, אם יש בו מקום.\n\nאפשר להוציא תלמיד מהשולחן?\nלא. כשנפתחת הגרלה, מי שלא למד בשבעת הימים שלפניה מתחיל מחדש, והמקום שלו מתפנה.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.',
  /* 8.99.436 — עיצוב מחודש (הבריף של אחיאסף): וואטסאפ קודם, "בדרך אליך", עד 3 שולחנות, בחירת מארח. */
  chGoWa: 'יאללה, מזמינים חברים',
  chWaMore: 'מזמינים עוד חברים בוואטסאפ',
  chWaAny: 'אפשר להזמין גם חברים שכבר רשומים לאפליקציה',
  chPickH: '{names} מזמינים אותך!',
  chPickAnd: ' ו',
  chPickP: 'בוחרים לאיזה שולחן להצטרף - אפשר להיות בשלושה שולחנות.',
  chPickBtn: 'לשבת אצל {by}',
  chNoRoom: 'מצטערים, הכיסא כבר היה תפוס. מוזמן להזמין חברים לשולחן שלך',
  chOwnOffer: 'כל הכבוד על הדף! אפשר לפתוח גם שולחן משלך ולהזמין חברים',
  chPlusT: 'פתיחת שולחן',
  /* 8.99.451 — הערות אחיאסף. */
  chPlusP: 'אתה יכול לשבת ב-3 שולחנות, וכך זה מעלה את הסיכוי לזכות.\nברגע שכל חברי השולחן למדו את הדף - הם מקבלים כרטיס הגרלה.',
  /* 8.99.454 — אייפון בנחיתה: "יש לך אפליקציה?" */
  chAppQ: 'יש לך כבר את האפליקציה של הדף השבועי?',
  chAppYes: 'כן, יש לי',
  chAppNo: 'לא, אני חדש',
  chAppPh: 'מה מספר הטלפון שלך? (זה שנרשמת איתו)',
  chAppFirst: 'יש כמה תלמידים עם הטלפון הזה - מה השם הפרטי שלך?',
  chAppSend: 'שליחה',
  chAppPhBad: 'צריך מספר טלפון מלא.',
  chAppOk: 'מעולה! עכשיו פתח את האפליקציה של הדף השבועי - ההזמנה של {by} מחכה לך שם.',
  chAppNone: 'לא מצאנו תלמיד רשום עם הטלפון הזה.',
  chAppReg: 'להרשמה',
  chPlusQ: 'רוצה לפתוח שולחן משלך?',
  chPlusQ2: 'רוצה לפתוח שולחן נוסף?',
  /* 8.99.455 — לשוניות השולחנות, פתיחה מיידית, החלון אחריה, וכרטיס ההגרלה במרכז. */
  chTabN: 'שולחן {n}',
  chTabMore: 'שולחן נוסף (עוד {n})',
  chOpening: 'פותח שולחן…',
  chInvPopH: 'הזמן 3 חברים לשולחן',
  chInvPopBtn: 'שליחה בוואטסאפ',
  chTkOff: '{n} מתוך 4 למדו',
  chTkOn: 'הכרטיס בהגרלה!',
  chNoBtn: 'לא, תודה',
  chDrawN: 'ההגרלה בעוד {n} ימים',
  chDraw1: 'ההגרלה מחר',
  chDraw0: 'ההגרלה היום',
  chExitP: 'שבוע חדש, שולחן חדש! מצטרפים מחדש ומזמינים חברים',
  /* 8.99.448 — הערות אחיאסף על המסכים. */
  chAlsoInv: '{by} גם הזמין אותך - רוצה לשבת אצלו?',
  /* 8.99.538 — מצב ההזמנה מהקישור, בראש המסך. */
  chRefIn: 'אתה כבר בשולחן של {by}',
  chRefInBtn: 'פתיחת השולחן',
  chRefFull: 'השולחן של {by} מלא, אז אי אפשר להצטרף אליו כרגע.',
  chRefMax: 'כבר יש לך 3 שולחנות, אז אי אפשר להצטרף לשולחן של {by}.',
  chLandFullP: 'תזמין חבר\'ה לשולחן שלך, תלמדו (ביחד או בנפרד) ותיכנסו להגרלה!',
  /* 8.99.443 — ההזמנות: לכל חבר שהזמין, מה המצב. */

  /* --- אתגר "חבר מביא חבר" — ניהול ← עוד ← אתגר החברים, ועדכון לראש החטיבה --- */
  moreChal: 'אתגר החברים',
  chaH: 'אתגר "חבר מביא חבר"',
  chaReal: 'האתגר האמיתי',
  chaTest: 'בדיקה',
  chaTestNote: 'רק שורות "בדיקה: כן" ממכשירי בדיקה. לא נספרות באתגר האמיתי ולא נכנסות לאף הגרלה אמיתית.',
  chaNoKey: 'צריך את סיסמת הקריאה (ניהול ← מערכת).',
  chaFail: 'הפעולה לא הגיעה לשרת. נסו שוב.',
  chaLoading: 'טוען…',
  chaReload: 'רענון',
  chaOffH: 'האתגר כבוי',
  chaOffP: 'העלאת הקוד אינה השקה. כרטיס האתגר, המונה וההגרלות פעילים רק אחרי ההפעלה כאן. שום הודעה אינה נשלחת בהפעלה.',
  chaMeals: 'ארוחות במאגר (ממומנות)',
  chaTerms: 'וידאתי מול הספק את תנאי השובר (תוקף ותנאים מהותיים) ואת המלאי',
  chaStep: 'בבדיקה: כל כמה מצטרפים נפתחת הגרלה',
  chaWin: 'בבדיקה: חלון ההשלמה בדקות',
  chaGo: 'הפעלת האתגר',
  chaSure: 'האם אתה בטוח?',
  chaAlertH: 'זו ההגרלה האחרונה במאגר. להאריך את האתגר?',
  chaAlertP: 'שום דבר לא משתנה לתלמידים עד שתבחר.',
  chaExtAdd: 'כמה ארוחות נוספו',
  chaExt: 'הארכה',
  chaLast: 'סיום מתוכנן',
  chaLastOn: 'הוחלט: ההגרלה הבאה היא האחרונה. התלמידים רואים את זה.',
  chaN: 'רישומים דרך קישורי האתגר',
  chaNext: 'עוד להגרלה הבאה',
  chaDone: 'קבוצות מושלמות שעוד לא זכו',
  chaProg: 'מזמינים עם קבוצה בתהליך',
  chaWaitInv: 'קבוצות שממתינות למזמין',
  chaLeft: 'הגרלות ממומנות שנותרו',
  chaDlvN: 'ארוחות שנמסרו',
  chaMsH: 'הגרלת סף {th}',
  chaOpened: 'נפתח {t} · החלון נסגר {c}',
  chaFrz: 'הזכאות הוקפאה {t}: {n} קבוצות · {k} מועמדות כשירות עכשיו',
  chaDate: 'מועד ההגרלה',
  chaDateSet: 'שמירת המועד',
  chaDateNote: 'התלמידים יראו את המועד במסך. לא נשלחת שום הודעה.',
  chaDraw: 'להוציא הגרלה',
  chaDrawNote: 'ההגרלה מתבצעת רק בלחיצה שלך, פעם אחת לסף. התוצאה עוברת קודם אליך.',
  chaNone: 'אין מועמדים כשירים להגרלה חוזרת.',
  chaClose: 'סגירה ללא זוכה',
  chaCloseNote: 'הפרס חוזר למאגר. לא מצרפים נרשמים מאוחרים ולא נפתח חלון חדש.',
  chaSteps: 'ממתין לאישור ← אושר ← נמסר',
  chaSelH: 'יש זוכים! השולחן של {g} 🎉 - ממתין לאישור שלך',
  chaSelP: 'עד האישור כל משתתפי ההגרלה רואים "ההגרלה בוצעה". שום הודעה לא נשלחה.',
  chaRowInv: 'מזמין',
  chaRowFr: 'חבר',
  chaRowOld: 'ותיק',
  chaLow: 'למד {m} דק׳ - מתחת לעשר, לא נכנס להגרלה',
  chaLowHalf: 'לא השלים דף שלם - לא נכנס להגרלה',
  chaLowSeg: 'עבר מהר על הדף - הלימוד לא נכנס להגרלה',
  chaGrpH: 'השולחנות',
  chaGrpSum: '{n} שולחנות · {low} תלמידים למדו פחות מעשר דקות',
  chaGrpOpen: 'פתוח · {n} מתוך 3',
  chaGrpNo: 'לא ייכנס להגרלה',
  chaGrpNone: 'עוד אין שולחנות.',
  chaRowAt: 'נרשם דרך הקישור {t}',
  chaRowC: 'השלים לימוד דף {t}',
  chaApprove: 'אישור הזוכים',
  /* 8.99.540 — באישור: ראש השולחן מקבל את השובר, והחברים מקבלים התראה. {name} = השם הפרטי שלו. */
  chHeadVchT: 'השולחן שלכם זכה! 🍔',
  chHeadVchB: '{name} קיבל את השובר לארוחה עבור כל השולחן. תתאמו איתו מתי יוצאים.',
  chaDqWhy: 'סיבת אי-האישור - לפי התנאים שפורסמו',
  chaDq: 'לא אושר - הגרלה חוזרת',
  chaDqNote: 'כשל טכני או מידע חסר אינם פסילה - אפשר להשאיר ממתין ולרשום הערה.',
  chaNote: 'הערה (ממתין לבירור)',
  chaNoteSave: 'שמירת ההערה',
  chaDqList: 'לא אושרו בהגרלה הזו',
  chaOkH: 'אושר - השולחן של {g} זכה 🍔',
  chaWinMsg: '{name}, מזל טוב! הקבוצה שלכם זכתה בהגרלת אתגר החברים של הדף השבועי - ארוחת קומבינה ל-4 בבורגראנץ׳. אחזור אליכם בקרוב עם פרטי השובר.',
  chaCode: 'קוד השובר',
  chaCodeNote: 'הקוד נשמר בגיליון הפרטי בלבד וגלוי רק לך.',
  chaDlv: 'סימון "נמסר"',
  /* 27.12 — פאנל השולחן שאושר: צעדים ממוספרים. */
  chaDlvWaH: 'הודעת השובר בוואטסאפ',
  chaAllMsgH: 'הודעה לכל התלמידים',
  chaDlvMsg: '{name}, הנה השובר לארוחה שזכיתם בה באתגר החברים: {code}. בתיאבון, ותמשיכו ללמוד!',
  chaDlvH: 'נמסר {t} · קוד {code}',
  chaNoneH: 'נסגרה ללא זוכה {t}',
  chaMsgsH: 'הודעות מוכנות - נשלחות רק ממך',
  chaMsgsP: 'פותח וואטסאפ עם הנוסח, ואתה בוחר למי. שינוי במסך התלמידים אינו שולח שום דבר.',
  chaMsgLaunch: 'השקת האתגר',
  chaLaunchMsg: 'חבר מביא חבר בדף השבועי! מזמינים 3 חברים לשולחן שלכם. כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳. הקישור האישי שלכם מחכה באפליקציה: {url}',
  chaMsgMs: 'אבן דרך',
  chaMsgDone: 'ההגרלה התקיימה',
  chaDoneMsg: 'ההגרלה של חבר מביא חבר התקיימה - שולחן אחד זכה בארוחה לארבעה! שולחן מלא שלא זכה נשאר, ואם ייפתחו הגרלות נוספות הוא בהן.',
  chaDoneEnd: 'ההגרלה בסף {th} של אתגר החברים התקיימה ואושרה - קבוצה אחת זכתה בארוחה ל-4! תודה לכל מי שהזמין, הצטרף ולמד.',
  chaMsgLast: 'ההגרלה האחרונה',
  chaLastMsg: 'ההגרלה הבאה של חבר מביא חבר היא האחרונה! מי שעוד משלים שולחן - זה הזמן: {url}',
  chaLastWait: 'זמינה רק אחרי "סיום מתוכנן" בהתראת המאגר.',
  chaWaOpen: 'פתיחה בוואטסאפ',
  chaByH: 'לפי ישיבה',
  chaByRow: '{n} מצטרפים חדשים · {g} קבוצות',
  chaClear: 'מחיקת כל שורות הבדיקה של האתגר',
  /* 8.99.352 */
  chaManH: 'פתיחת הגרלה ידנית',
  chaManP: 'הגרלה עכשיו בין השולחנות שכל הארבעה בהם למדו השבוע ({n} כרגע). בלחיצה: השולחנות האלה נכנסים להגרלה, ומי שלא למד השבוע יוצא מהשולחנות שלו. את הזוכה בוחרים בכפתור "הגרלה", ואחר כך מאשרים. צורכת ארוחה מהמלאי.',
  /* כלל ההרכב לפי מוסד (8.99.357) */
  chaManGo: 'פתיחת הגרלה',
  /* 8.99.394 — המבצע במבט אחד */
  chaHeroP: '{p} תלמידים יושבים ב-{t} שולחנות',
  chaHeroP1: '{p} תלמידים יושבים בשולחן אחד',
  chaWkIn: 'נכנסו להגרלה: {n} שולחנות שכל הארבעה בהם למדו',
  chaDqMore: 'לא לאשר, או להשאיר הערה',
  chaWkIn1: 'נכנס להגרלה שולחן אחד - כל הארבעה בו למדו',
  chaHeroNone: 'עוד אף אחד לא יושב בשולחן. כשהחבר הראשון יתחיל ללמוד מהקישור - תראה אותו כאן.',
  chaHeroNew: '{n} חברים חדשים הצטרפו לדף השבועי דרך קישור של חבר',
  /* 8.99.403 — האם המבצע מניע */
  chaMxH: 'האם המבצע מניע?',
  chaMxNew: '{n} נרשמו דרך קישור הזמנה · {l} מהם כבר השלימו דף',
  chaMxCmpH: 'השלימו דף באותו שבוע',
  chaMxInv: 'מזמינים ({n})',
  chaMxOth: 'שאר התלמידים ({n})',
  chaMxW0: 'השבוע',
  chaMxW1: 'שבוע שעבר',
  chaMxW2: 'לפני שבועיים',
  chaMxNote: 'מזמין - מי שמישהו נרשם או ישב דרך הקישור שלו. שאר התלמידים - בלי מזמינים ומוזמנים. השבוע מתחיל ביום ראשון.',
  chaReady0: 'עוד אין שולחן מוכן להגרלה. שולחן נכנס כשכל הארבעה בו למדו.',
  chaReady1: 'שולחן אחד מוכן להגרלה! 🎉',
  chaReadyN: '{k} שולחנות מוכנים להגרלה! 🎉',
  chaNextDraw: 'ההגרלה הבאה {when}, ביום ראשון בשמונה בבוקר.',
  chaWhenToday: 'היום',
  chaWhenTom: 'מחר',
  chaWhenDays: 'בעוד {k} ימים',
  chaHeroLow: '{n} תלמידים רואים ✓ אבל למדו פחות מעשר דקות - מסומנים באדום בשולחן.',
  chaTbFree1: 'מקום אחד פנוי',
  chaTbFree: '{k} מקומות פנויים',
  chaTbWait: 'מחכים ל{names}',
  chaTbReady: 'מוכן להגרלה ✓',
  chaTbMore: 'פרטים וטלפונים',
  chaTbOut: 'הסרה מהשולחן',
  chaSeatLow: 'פחות מעשר דק׳',
  chaMealsH: 'ארוחות במלאי',
  chaMealsN: 'נשארו {n} ארוחות - {n} הגרלות לפנינו.',
  chaMeals1: 'נשארה ארוחה אחת. אחרי ההגרלה הבאה ההגרלות נעצרות - אפשר להוסיף כאן.',
  chaMeals0: 'המלאי נגמר - אין הגרלות עד שמוסיפים ארוחות.',
  chaDlvLine: '{n} ארוחות כבר נמסרו לזוכים 🍔',
  chaMoreH: 'עוד כלים',
  chaHistH: 'הגרלות קודמות',
  /* 8.99.404 — "עוד כלים" כתפריט */
  chaMnMan: 'הגרלה עכשיו',
  chaMnManP: 'לפתוח הגרלה עכשיו',
  chaMnMsg: 'הודעות לתלמידים',
  chaMnMsgP: 'הודעה לשולחנות, התראת ההשקה ונוסחים להעתקה',
  chaMnInst: 'לפי ישיבה',
  chaMnInstP: 'כמה הצטרפו בכל ישיבה, ועדכון לראש החטיבה',
  chaMnHist: 'הגרלות קודמות',
  chaMnHistP: 'מה הוגרל, מי זכה ומה נמסר',
  chaMnBack: '→ חזרה',
  chaMsHWeek: 'הגרלת יום ראשון · {t}',
  chaManQ: 'לפתוח עכשיו הגרלה על השולחנות שהושלמו? אחר כך - "הגרלה" ואישור, כמו תמיד.',
  chaMsHMan: 'הגרלה {k} · נפתחה ידנית',
  /* --- ניסוי חי (היה "הדגמה משפחתית", בריף 25.10) — המכשירים רואים את הנוסח האמיתי (8.99.350) --- */
  dmH: 'ניסוי חי',
  dmP: 'אתה המזמין, והאנשים ששלחת להם את הקישור מצטרפים בטלפונים שלהם - התקנה, הרשמה ולימוד אמיתיים, עם המסכים, ההודעות וההתראות של התלמידים בדיוק, כולל הפרס. אפשר לבדוק גם חבר שכבר רשום (הקישור השני). הכול בעולם נפרד: אף תלמיד אחר לא רואה ולא נספר, ואת הפרס מוסרים ידנית.',
  dmName: 'השם שלך בניסוי',
  dmInst: 'ישיבה',
  dmStart: 'התחלת ניסוי',
  dmStartQ: 'להתחיל ניסוי? המכשיר הזה ייכנס לניסוי כמזמין, והחשבון שבו יחזור בסיום.',
  dmLinkH: 'הקישור שלך - שלחו אותו בעצמכם לשלושת המשתתפים',
  dmShareMsg: 'בוא נצטרף ארבע חבר\'ה, נלמד את הדף השבועי, ונכנס יחד להגרלה על ארוחה לארבעתינו בבורגראנץ׳.\n{url}',
  dmCopy: 'העתקת הקישור',
  dmWa: 'שליחה בוואטסאפ',
  dmProg: 'הצטרפו {j} · מהם רשומים מקודם {o} · למדו {l}',
  dmOwnL: 'אתה למדת ✓',
  dmOwnNo: 'אתה עוד לא למדת - גם המזמין משלים לימוד דף',
  dmMine: 'המסך שלי בניסוי',
  dmHere: 'כניסה לניסוי במכשיר הזה',
  dmReady: 'מוכן להגרלה',
  dmReadyP: 'השולחן מושלם. "מוכן להגרלה" פותח וסוגר את ההגרלה של הניסוי - גם בלי סף המצטרפים.',
  dmWaitP: 'ממתינים שכל הארבעה ילמדו דף.',
  dmDraw: 'הגרלה',
  dmApprove: 'אישור - "זכיתם" אצל כולם',
  dmPendP: 'השולחן נבחר. עד האישור כולם רואים "ממתין לאישור".',
  dmWonP: 'אושר - כל הארבעה רואים "זכיתם".',
  dmEnd: 'איפוס הניסוי - תצוגה מקדימה',
  dmBar: 'ניסוי חי · רק המשתתפים רואים',
  dmBack: 'יציאה',
  dmBackQ: 'לצאת מהניסוי ולחזור לחשבון שהיה במכשיר?',
  dmEnded: 'הניסוי הסתיים. המכשיר חוזר לחשבון שהיה בו.',
  /* 8.99.351 */
  chaPushLH: 'התראת השקה',
  chaPushMH: 'התראה על תוצאות ההגרלה',
  chaPushLTo: 'לכל התלמידים, פעם אחת. לחיצה פותחת את עמוד המבצע.',
  chaPushMTo: 'לכל התלמידים, פעם אחת. לחיצה פותחת את תוצאות ההגרלה הזו - וכל אחד רואה מה קרה לשולחן שלו.',
  chaPushTestTo: 'בניסוי - רק למכשירים של משתתפי הניסוי ({n}). לחיצה פותחת את תוצאות ההגרלה.',
  chaPushT: 'כותרת',
  chaPushB: 'הטקסט',
  chaPushLT: 'חבר מביא חבר!',
  chaPushLB: 'מזמינים 3 חברים. כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה.',
  chaPushMT: 'ההגרלה של חבר מביא חבר התקיימה!',
  chaPushMB: 'לחצו לראות מה קרה לשולחן שלכם.',
  chaPushGo: 'שליחת ההתראה',
  chaPushRe: 'לשלוח שוב',
  chaPushLAgain: 'לשלוח שוב לכל התלמידים',
  /* 8.99.464 — הודעה לחברי השולחנות */
  chaTmH: 'הודעה לחברי השולחנות',
  chaTmP: 'נשלחת למי שיושב בשולחן ברגע השליחה. לחיצה על ההודעה פותחת את עמוד המבצע.',
  chaTmB: 'נוסח ההודעה',
  chaTmPick: 'שולחן',
  chaTmOpt: 'השולחן של {by}: {names}',
  chaTmOne: 'שליחה לשולחן הזה בלבד ({n})',
  chaTmAll: 'שליחה לכל השולחנות ({k} שולחנות · {n} תלמידים)',
  chaTmTitle: 'חבר מביא חבר',
  chaTmOk: 'ההודעה יצאה לשליחה - {n} תלמידים.',
  chaPromoH: 'המודעה בפתיחת האפליקציה',
  chaPromoP: 'מופיעה פעם אחת בכל מכשיר, למי שעוד אין לו שולחן. סבב {n}.',
  chaPromoGo: 'להציג שוב לכולם',
  chaPromoOk: 'המודעה תופיע שוב פעם אחת בכל מכשיר.',
  chaPushForce: 'לשלוח בכל זאת',
  chaPushLQ: 'לשלוח עכשיו את התראת ההשקה לכל התלמידים? היא נשלחת פעם אחת.',
  chaPushMQ: 'לשלוח עכשיו את ההתראה על תוצאות ההגרלה? היא נשלחת פעם אחת.',
  chaPushNone: 'עוד לא נשלחה.',
  chaPushPend: 'בשליחה…',
  chaPushSent: 'יצאה לשליחה. הדיווח כמה קיבלו יגיע בעוד כמה דקות.',
  chaPushGot: 'נשלחה · קיבלו {n}',
  chaPushFail: 'לא יצאה: {why}',
  chaPushUnk: 'לא ידוע אם יצאה. כדאי לבדוק ביומן ההודעות לפני ששולחים שוב.',
  chaPushOk: 'ההתראה יצאה לשליחה.',
  chaPushAgain: 'ההתראה כבר נשלחה - היא לא נשלחה שוב.',
  chaPushUnkQ: 'לא ידוע אם ההתראה יצאה. אפשר לבדוק ביומן, או לשלוח בכל זאת - מכשיר שכבר קיבל לא יקבל שוב.',
  dmOldLinkH: 'קישור לחבר שכבר רשום',
  dmOldLinkP: 'מי שנכנס בקישור הזה נרשם קודם כרגיל, ואחר כך מקבל את ההזמנה כחבר שכבר רשום.',
  dmResetH: 'איפוס הניסוי',
  dmResetP: 'קודם רואים מה יימחק, בוחרים היקף, ורק אז מאשרים. לפני המחיקה נשמר גיבוי בגיליון הפרטי, והפרס נרשם ב"אתגר-ניסויים". שום דבר מחוץ לניסוי אינו נמחק.',
  dmScAll: 'הכול - חשבונות הניסוי, הלימוד שלהם ונתוני המבצע',
  dmScData: 'רק הלימוד ונתוני המבצע - החשבונות נשארים',
  dmResetN: '{n} שורות',
  dmPrizeH: 'הפרס בניסוי - נשמר בתיעוד',
  dmPrizeRow: 'הגרלה {k} · {st} · {win} · אושר: {ok} · נמסר: {dlv}',
  dmPrizeNone: 'לא בוצעה הגרלה.',
  dmResetGo: 'איפוס',
  dmResetPick: 'בחרו מה לאפס.',
  dmResetQ: 'למחוק {n} שורות של הניסוי ({sc})? לפני המחיקה נשמר גיבוי.',
  dmResetOk: 'האיפוס הושלם: נמחקו {n} שורות, ונבדק שלא נשאר דבר. גיבוי: {bak}.',
  dmResetLeft: 'נמחקו {n} שורות, אבל {left} נשארו. לא להתחיל ניסוי חדש לפני בדיקה.',
  chaClearOk: 'שורות הבדיקה נמחקו.',
  wuBtn: 'עדכון וואטסאפ לראש החטיבה',
  wuAskBtn: 'לשאול את ראש החטיבה של {inst}',
  wuTo: 'למי',
  wuPick: 'בחירה בוואטסאפ (בלי מספר)',
  wuOther: 'מספר אחר…',
  wuNum: 'מספר טלפון',
  wuPrev: 'ההודעה - אפשר לערוך לפני השליחה',
  wuSend: 'פתיחה בוואטסאפ',
  wuNote: 'נפתח בוואטסאפ שלך - אתה שולח. שום דבר לא נשלח אוטומטית.',
  wuUnknown: 'לא ידוע',
  wuTpl: 'שלום {name}, עדכון מהדף השבועי על {inst}:\nנרשמו באפליקציה: {reg}\nלומדים בפועל: {act}\nמצטרפים חדשים דרך אתגר החברים: {new}\nקבוצות באתגר החברים: {grp}\nתודה רבה!',
  wuAskTpl: 'שלום {name}, באתגר החברים של הדף השבועי בנו תלמידים מ{inst} קבוצה ולמדו יחד:\n{list}\nלפני שאני מאשר את הזכייה - הם תלמידים אצלכם? תודה רבה!',
  wuAskRow: '· {name} - {st}',
  morePrz: 'פרסים ותקציב',
  przNoKey: 'חסרה סיסמת הקריאה - מסך "מערכת".',
  przFail: 'לא קיבלתי תשובה מהסקריפט. מה שעל המסך נשאר כמו שהיה.',
  przLoading: 'טוען…',
  przReload: 'רענון',
  przWaitH: 'זוכים בלי אישור שליחה מתועד',
  przWaitN: '{n} פרסים מחכים',
  przWaitN1: 'פרס אחד מחכה',
  przWaitNoDoc: 'אין תיעוד של הודעות שנשלחו',
  przWaitNone: 'לכל הזוכים תועדה שליחה.',
  przEmpty: 'עוד אין פרסים ברישום. זוכה בהגרלה שפורסמה נכנס לכאן לבד.',
  przFAll: 'הכול',
  przNoteU: 'הודעה: לא ידוע',
  przNoteUb: 'לא ידוע',
  przNoteN: 'הודעה: לא שלחתי',
  przNoteY: 'הודעה: שלחתי',
  przSent: 'שלחתי',
  przNotSent: 'לא שלחתי',
  przNoName: '(בלי שם בגיליון)',
  przNoPick: 'פרס טרם נבחר',
  przSumH: 'תקציב',
  przBudget: 'תקציב התוכנית',
  przPaid: 'שולם בפועל',
  przCom: 'התחייבויות (זכו, טרם שולמו)',
  przAlloc: 'הקצאה: חבר מביא חבר',
  przRest: 'יתרה פנויה',
  przChOn: 'האתגר פעיל',
  przChOff: 'האתגר כבוי',
  przNPrz: '{n} פרסים',
  przNPrz1: 'פרס אחד',
  przSumUnk: 'סכום טרם נרשם',
  przPlusUnk: '+ {n} בלי מחיר',
  przNotYet: 'טרם נרשם',
  przNone: 'אין',
  przRestPart: 'חלקית - {n} התחייבויות ללא מחיר',
  przSumNote: 'כל פרס נספר פעם אחת: כשמסמנים "שולם" הוא עובר מההתחייבויות לשולם בפועל. ההקצאה לחבר מביא חבר מוצגת בלבד, ואינה בחישוב.',
  przOutN: '{n} מחוץ לתוכנית - לא נספרים.',
  przAllH: 'כל הפרסים · {n}',
  przAllLead: 'לחיצה על פרס פותחת את הסימונים: תשלום, חלוקה, הודעה ועלות.',
  przSrc: 'הגרלת שבוע {wk}',
  przPayL: 'תשלום',
  przPayN: 'לא שולם',
  przPayYb: 'שולם',
  przPayY: 'שולם {t}',
  przPayNote: 'רק על תשלום מאומת בפועל. התחייבות או "התקבל" אצל הזוכה - אינם תשלום.',
  przDistL: 'חלוקה',
  przDistN: 'לא חולק',
  przDistYb: 'חולק',
  przDistY: 'חולק {t}',
  przDistNote: 'נפרד מהתשלום: אף אחד מהם אינו מוכיח את השני.',
  przNoteL: 'הודעה לזוכה',
  przNoteNote: 'ידני בלבד. פתיחת וואטסאפ אינה ראיה שההודעה נשלחה.',
  przCostL: 'עלות (₪)',
  przCostU: 'עלות: טרם נרשם',
  przCostNote: 'ריק = טרם נרשם. לא 0.',
  przSave: 'שמירה',
  przOut: 'טופל מחוץ לתוכנית',
  przIn: 'החזרה לתוכנית',
  przOutQ: 'לסמן שהפרס טופל מחוץ לתוכנית? הוא יישאר ברישום ולא ייספר בתקציב.',
  przInQ: 'להחזיר את הפרס לתוכנית? הוא ייספר שוב בתקציב.',
  przOutH: 'מחוץ לתוכנית · {n}',
  qdH: 'הרביעייה שלך',
  qdLead: 'ארבעה חברים. כל שבוע שבו כל הארבעה למדו את הדף - כרטיס קבוצתי להגרלה של הרבעון.',
  qdOpen: 'פתיחת רביעייה',
  qdHaveCode: 'יש לך קוד מחבר?',
  qdCodePh: 'קוד בן 6 תווים',
  qdJoin: 'הצטרפות',
  qdSkip: 'לא עכשיו',
  qdInvH: 'הוזמנת לרביעייה',
  qdInvP: 'חבר הזמין אותך לרביעייה שלו. ההצטרפות נכנסת לתוקף מהשבוע הבא.',
  qdMyH: 'הרביעייה שלי',
  qdMe: 'אני',
  qdSeatNo: 'עוד לא השבוע',
  qdSeatNext: 'מהשבוע הבא',
  qdMidTk: '{n} כרטיסים',
  qdMidYes: 'כרטיס השבוע!',
  qdAll: 'כל הארבעה למדו השבוע - יש כרטיס קבוצתי.',
  qdOf4: '{n} מתוך 4 למדו השבוע',
  qdPart: 'הרביעייה נכנסת להגרלה כשהיא מלאה · {n} מתוך 4 מהשבוע הבא',
  qdSoon: 'הרביעייה מתחילה מהשבוע הבא · {n} מתוך 4',
  qdRun: '{n} שבועות ברצף',
  qdNext: '{name} מתחיל מהשבוע הבא',
  qdOutNext: '{name} יוצא מהרביעייה מהשבוע הבא',
  qdLeaving: 'יצאת מהרביעייה - מהשבוע הבא. אפשר לפתוח או להצטרף לאחרת.',
  qdRemindBtn: 'תזכורת לחברים בוואטסאפ',
  qdRemind: 'היי! עוד לא כולנו למדנו את הדף השבוע. כל הארבעה לומדים - כרטיס לרביעייה.',
  qdInvite: 'הזמנת חבר בוואטסאפ',
  qdShare: 'בוא לרביעייה שלי בדף השבועי! כל שבוע שכולנו לומדים - כרטיס להגרלה.\n{url}\nהקוד: {code}',
  qdCodeIs: 'הקוד של הרביעייה: {code}',
  qdKick: '{name} לא למד שבועיים - להוציא מהשבוע הבא',
  qdKickQ: 'להוציא את {name} מהרביעייה, מהשבוע הבא?',
  qdLeave: 'יציאה מהרביעייה',
  qdLeaveQ: 'לצאת מהרביעייה? היציאה מהשבוע הבא.',
  qdWon: 'הרביעייה שלכם זכתה בהגרלה!',
  qdWinsH: 'זכו בהגרלה האחרונה:',
  qdHowQ: 'איך זה עובד?',
  qdHow: '• פותחים רביעייה ומזמינים עד שלושה חברים.\n• בכל שבוע שבו כל הארבעה למדו את הדף - כרטיס קבוצתי אחד.\n• ההרכב קבוע לכל שבוע: הצטרפות ויציאה - מהשבוע הבא.\n• בסוף הרבעון - הגרלה לפי הכרטיסים. הכרטיסים האישיים שלך נשארים בדיוק כמו שהם.',
  qdErr: 'משהו לא הצליח. נסו שוב בעוד רגע.',
  qdErr_has: 'כבר יש לך רביעייה לשבוע הבא. כדי לעבור - קודם יציאה.',
  qdErr_full: 'הרביעייה הזו כבר מלאה.',
  qdErr_nocode: 'הקוד לא נמצא. בדקו שהוא בן 6 תווים.',
  qdErr_off: 'ההגרלה הקבוצתית לא פעילה כרגע.',
  qdErr_active: 'אפשר להוציא רק חבר שלא למד שבועיים.',
  qdErr_busy: 'עומס רגעי - נסו שוב בעוד דקה.',
  moreQuad: 'הגרלת רביעיות',
  przSrcQ: 'הגרלת רביעיות',
  qdaFail: 'לא קיבלתי תשובה מהסקריפט. מה שעל המסך נשאר כמו שהיה.',
  qdaOffH: 'ההגרלה הקבוצתית כבויה',
  qdaOffP: 'התלמידים לא רואים כלום. מכשיר בדיקה (מצב בדיקה) רואה את הכרטיס גם כשהיא כבויה.',
  qdaOn: 'הפעלה',
  qdaOnQ: 'להפעיל את הגרלת הרביעיות? כל התלמידים יראו את הכרטיס "הרביעייה שלי".',
  qdaOnH: 'ההגרלה הקבוצתית פעילה',
  qdaOnP: 'הרבעון נספר משבוע {from}. עכשיו שבוע {wk}.',
  qdaOff: 'כיבוי',
  qdaOffQ: 'לכבות? הכרטיס ייעלם מהתלמידים. הקבוצות והכרטיסים נשמרים.',
  qdaQH: 'הרבעון · שבועות {from}-{wk}',
  qdaTGrp: 'קבוצות',
  qdaTFull: 'מלאות השבוע',
  qdaTEl: 'עם כרטיס',
  qdaTTk: 'כרטיסים',
  qdaPz: 'הפרס',
  qdaPzDef: 'ארוחה לארבעה',
  qdaNoPz: 'חסר הפרס.',
  qdaN: 'כמה קבוצות זוכות',
  qdaDrawP: 'הגרלה לפי הכרטיסים, כל קבוצה פעם אחת. התוצאה לא מתפרסמת עד האישור.',
  qdaDraw: 'הגרלה',
  qdaDrawQ: 'להגריל {n} קבוצות זוכות בפרס "{p}"?',
  qdaNoEl: 'עוד אין קבוצה עם כרטיס ברבעון הזה.',
  qdaPendH: 'תוצאה שממתינה לאישור · {p}',
  qdaPendP: 'אחרי האישור - התלמידים רואים בכרטיס שזכו, והזוכות נכנסות ל"פרסים ותקציב". הרבעון הבא נספר מהשבוע הבא.',
  qdaPub: 'אישור ופרסום',
  qdaPubQ: 'לאשר ולפרסם את הזוכות?',
  qdaVoid: 'ביטול התוצאה',
  qdaVoidQ: 'לבטל את ההגרלה? אפשר להגריל שוב.',
  qdaWinsH: 'הזוכות האחרונות (כפי שהתלמידים רואים)',
  qdaMissH: 'קבוצות שמחכות לחבר · {n}',
  qdaMissP: 'פחות מארבעה לשבוע הבא. אפשר לצרף אליהן תלמיד בלי קבוצה.',
  qdaAloneH: 'תלמידים בלי קבוצה · {n}',
  qdaAloneP: 'יצאו מקבוצה ולא נכנסו לאחרת. רשימה פרטית - לא מוצגת לתלמידים.',
  qdaAllH: 'כל הקבוצות · {n}',
  qdaGrpN: '{n} השבוע · {nn} מהבא',
  qdaGrpTk: '{n} כרטיסים',
  qdaTest: 'בדיקה',
  /* מסלול השלמה (8.99.331) — ניהול ← עוד ← "מסלול השלמה", ושם המסלול. */
  /* קידומת שם המוסד (8.99.336) — במקום "יב״ע", גם בשם שבא מהגיליון. */
  instPre: 'ישיבת',
  hashName: '{mas} · השלמה',
  ntName: '{mas} · נר תמיד',
  moreHash: 'מסלול השלמה',
  moreLtime: 'זמן לימוד',
  /* ניהול ← כלים ← נוכחות: ימים בשבוע (8.99.415) — סף לפי ישיבה. */
  moreAmdaNeed: 'נוכחות: ימים בשבוע',
  amNeedP: 'תלמיד נחשב כמי שלמד את הדף השבועי רק כשסומן בנוכחות בדף לפחות במספר הימים שנבחר באותו שבוע.',
  amNeedAll: 'כל נוכחות',
  amNeed3: '3 מתוך 5',
  amNeed4: '4 מתוך 5',
  amNeedNo: 'לא נשמר. נסו שוב.',
  ltAvg: 'בממוצע {m} דקות לדף',
  ltN: 'לפי {n} לימודים של דף שלם שהזמן שלהם נמדד',
  ltNone: 'עוד אין לימודים שהזמן שלהם נמדד.',
  ltMed: 'חצי מהתלמידים לומדים דף בפחות מ-{m} דקות',
  ltByH: 'לפי דף',
  ltSgH: 'נכנס להגרלה / לא נכנס - לפי שבוע',
  ltSgW: 'שבוע {w}',
  ltSgRow: 'נכנסו להגרלה {y} דפים · לא נכנסו {n}',
  ltRowH: '{mas} · דף {daf}',
  ltRow: 'ממוצע {avg} דק׳ · חציון {med} · {n} לימודים',
  hsaOffH: 'מסלול ההשלמה - עוד לא פתוח לנרשמים',
  hsaOffP: 'נרשם חדש מהישיבות שלמטה, דרך קישור ההצטרפות של הישיבה שלו, יתחיל מדף ב׳ ויסיים עם כולם בא׳ סיוון - בלי מסך בחירה, באותה מסכת. תלמידים שכבר רשומים לא זזים. לפני הפתיחה: לעבור על הישיבות ועל הלוח.',
  hsaOn: 'אישור - פתיחת המסלול לנרשמים',
  hsaOnQ: 'לפתוח את מסלול ההשלמה לנרשמים חדשים? זה ייכנס לתוקף עם הפרסום.',
  hsaOnH: 'מסלול ההשלמה פתוח לנרשמים · מאז {d}',
  hsaOnP: 'נרשם חדש דרך קישור הישיבה שלו משויך אוטומטית. מי שנרשם לפני כן - במסלול הרגיל, עם כל מה שסימן.',
  hsaOff: 'סגירה לנרשמים חדשים',
  hsaOffQ: 'לסגור את המסלול לנרשמים חדשים? מי שכבר בו - נשאר בו.',
  hsaInstH: 'הישיבות במסלול',
  hsaTblH: 'הלוח שבוע-שבוע - תענית',
  hsaTblP: 'צהוב - המסלול הרגיל בחופשה וההשלמה לומדת (לימוד ביתי באפליקציה). ירוק - מכאן הלוחות זהים דף-לדף. מגילה - אותו לוח, ודף ל״ב נלמד בשבוע הסיום בשני המסלולים.',
  hsaColWk: 'שבוע',
  hsaColPar: 'פרשה',
  hsaColDate: 'פתיחה',
  hsaColReg: 'רגיל',
  hsaColHash: 'השלמה',
  hsaVac: 'חופשה',
  hsaStuH: 'העברה ידנית של תלמיד בודד',
  hsaStuP: 'רק כשמחליטים על תלמיד מסוים - אין העברה אוטומטית. מה שסימן במסלול הרגיל נשאר שם. המכשיר שלו מתעדכן בפתיחה הבאה של האפליקציה.',
  hsaGrp: '{inst} · {n} תלמידים · {k} בהשלמה',
  hsaIn: 'בהשלמה',
  hsaMove: 'להשלמה',
  hsaBack: 'לרגיל',
  hsaMoveQ: 'להעביר את התלמיד למסלול ההשלמה?',
  hsaBackQ: 'להחזיר את התלמיד למסלול הרגיל?',
  hsaNone: 'עוד אין תלמידים מהישיבות האלה.',
  hsaFail: 'לא הצלחתי לקרוא מהשרת. נסו שוב.',
  /* העברה מרוכזת (בריף 25.10, חלק 2) — ספירה, אישור, ביצוע. */
  hsbH: 'העברה מרוכזת',
  hsbP: 'כל תלמידי הישיבות שבמסלול שעוד לא בו - בבת אחת. קודם רואים כמה, ורק אחרי אישור משהו זז. לפני ההעברה נשמר גיבוי של הגיליון, ומה שכבר נלמד, נוקד ונצבר - נשאר כמו שהוא.',
  hsbBtn: 'העבר את כל תלמידי גבעת שמואל וראשל״צ',
  hsbCount: 'יעברו {n} תלמידים',
  hsbBy: '{inst}: {n}',
  hsbAlready: '{n} כבר במסלול ההשלמה',
  hsbSkipH: '{n} לא יועברו - צריך החלטה שלך',
  hsbSkipP: 'לתלמידים האלה כרטיסי ההגרלה של השבוע הפתוח היו משתנים אם יעברו עכשיו (המסלול קובע לאיזה דף נספר החידון). השאלה: להעביר אותם בכל זאת ולקבל את השינוי בכרטיסים, או לחכות עד אחרי ההגרלה הקרובה ואז להעביר?',
  hsbGo: 'העברה של {n} תלמידים',
  hsbQ: 'להעביר {n} תלמידים למסלול ההשלמה?',
  hsbNone: 'אין את מי להעביר - כולם כבר במסלול.',
  hsbDone: 'הועברו {n} תלמידים, ונקראו חזרה מהגיליון. המכשירים שלהם יתעדכנו בפתיחה הבאה. גיבוי: {b}',
  hsbChanged: 'המספר השתנה מאז הספירה - זו הספירה החדשה. אשרו שוב.',
  hsbBad: 'לא נקראו חזרה מהגיליון: {names}',
  hsbCancel: 'ביטול'
};

/* ------------------------------------------------------------
   מה ניתן לעריכה ממסך הניהול ← טקסטים.
   `k` הוא נתיב לתוך FIT / UI / SFARIM, ו-`lbl` מה שהרכז רואה.
   `ml` = שדה רב-שורתי.  הוספת שורה כאן מוסיפה שדה במסך.
   ------------------------------------------------------------ */
/* ------------------------------------------------------------
   העמוד שנשלח לבעלי הזכויות — `/rights`.

   כאן ולא בתוך rights.html, כדי שהמלל יהיה ניתן לעריכה מתוך
   ניהול ← טקסטים, בלי לגעת בקוד. `<b>` מדגיש.
   ------------------------------------------------------------ */
/* ------------------------------------------------------------
   מסך ההצטרפות של התלמיד — join.html

   מי שמגיע לכאן קיבל קישור בקבוצת הכיתה או מאבא שלו, ואינו
   יודע מה זה. הטופס הקודם פתח ב"מי אתה?" ובשני שדות שם — כלומר
   ביקש ממנו להתחייב לפני שאמר לו למה.

   הלימוד מתחיל אחרי סוכות, ולכן בין ההצטרפות לבין הדף הראשון
   יש חודש שבו לא קורה דבר. זה מה שהמסך הזה צריך למלא: לומר מה
   מתחיל, מתי, ומה קורה עד אז.
   ------------------------------------------------------------ */
var JOIN = {
  /* --- הראש הכחול של מסך הפתיחה ---
     אותה נראות של עמוד הצוות: פנייה, שורה מתחתיה, ואז ההדגמה.
     לתלמיד ולהורה — כל אחד והפנייה שלו. להורה השורה היא
     `leadDad` שלמטה. */
  topKidH: 'תלמיד אהוב,',
  topKid:  'תראה מה בנינו לך! דרך נפלאה ללמוד גמרא!',
  topDadH: 'הורה יקר,',
  /* השורה האפורה שמעל ההדגמה. ריקה = לא מוצגת. */
  meetKid: 'הגמרא נפתחת לפניך, מוסברת שלב אחר שלב, בליווי ביאור ואיורים.',
  meetDad: 'הגמרא נפתחת לפניכם, מוסברת שלב אחר שלב, בליווי ביאור ואיורים.',
  /* לא תאריך לועזי אלא שורת הסימנייה: הדף, הפרשה, והתאריך
     העברי. יש מסלול שנתי מעוצב והוא אומר את זה טוב יותר. */
  counting:'מתחילים',
  soon:    'עוד {n} ימים',
  today:   'מתחילים היום',

  /* --- מסך הפתיחה ---
     הדבר הראשון שנער רואה לא יכול להיות טופס. הוא קיבל קישור
     בקבוצה, הוא לא יודע מה זה, וחמישה שדות ריקים הם לא תשובה.

     המסך הראשון כולו הוא מה שמחכה לו; הטופס מתחתיו. מלא־גובה
     ולא שער חוסם — אותה תחושה בדיוק, בלי לחיצה שאפשר לנטוש
     בה, ונער בוואטסאפ נוטש בכל הזדמנות.

     כל כרטיס נעלם כשהמתג שלו כבוי או כשהכיתוב שלו ריק. */
  goBtn:     'אני מצטרף',
  /* הכניסה העצמאית לדף האינטראקטיבי (inter.html, ובמצב `ch=inter` של
     join.html). כאן כל מה שמחליף נוסח של בני עקיבא/ישיבות בערוץ הזה. */
  inter: {
    title:  'הדף האינטראקטיבי',
    foot:   'הדף האינטראקטיבי',
    invMsg: 'היי {them}, נרשמתי ללמוד בדף האינטראקטיבי - ' +
            'דף גמרא אחד בשבוע.\n\nבוא נלמד ביחד:\n{url}\n\n{me}',
    wzInstB: 'תוכל לקבל עדכונים!'
  },
  /* --- עמוד ההקרנה להורים (`?for=dad&show=1`) — מה שאיש הצוות
     פותח על המסך באסיפת הורים — וכניסת ההורים מהברקוד שבו
     (`?for=dad&scan=1`, בלי ההדגמה). עמוד ההורים הרגיל אינו
     משתמש באף אחד מאלה. מפתחות חדשים בכוונה: נוסח ישן שכבר נשמר
     בגיליון לא ידרוס את הנוסח הזה. */
  prjBtn:    'להתקנה במכשיר האישי',
  prjQrH:    'להצטרפות: סרקו',
  prjHowH:   'למציג בכיתה: איך מציגים?',
  prjHow1:   'לחצו "פתיחת דף לדוגמה" כדי לפתוח דף אמיתי להדגמה.',
  prjHow2:   'הציגו כמה דקות.',
  prjHow3:   'הזמינו את ההורים לסרוק את הברקוד מהטלפון שלהם.',

  wkTag:     'הגרלה כל שבוע',
  wkBody:    'לומדים את הדף - כרטיס בהגרלה השבועית. עוברים את החידון - עוד כרטיס.',
  /* בקישור ההורים — החידון נפתר ביחד, וההגרלה היא של הבן. */
  wkBodyDad: 'לומדים ביחד את הדף - ואתם נותנים לבן כרטיס נוסף בהגרלה השבועית.',
  jnTag:     'והגרלת הצטרפות',
  jnBody:    'לכל מי שמצטרף עד סוכות, בכל ישיבה בנפרד.',
  dfTag:     'הדף האינטרקטיבי',
  dfBody:    'הדף מחולק לקטעים, וכל קטע מואר עם הביאור שלו לצידו.',

  /* --- כמה כבר הצטרפו בישיבה שלו ---
     המניע החזק ביותר לנער הוא שהחברים שלו כבר בפנים. המספר
     מגיע מלשונית ציבורית שיש בה קוד ישיבה ומספר בלבד — שום שם
     ושום טלפון אינם יוצאים מהגיליון הסגור.

     שלוש צורות, כי בעברית "1 מצטרפים" נשמע כמו תקלה, ו"0
     מצטרפים" הוא נימוק נגד. {n} המספר. ריק = לא מוצג.

     **סך הכל בכל הישיבות יחד, לא ישיבה אחת** — גם בקישור של
     מוסד מסוים. קישור עם שם ישיבה הופץ הלאה בלי שליטה, ומספר
     ששייך אדם לישיבה לפי הקישור שבו נכנס אינו נכון יותר; מספר
     כללי גם גדול יותר וגם אינו טועה באף אחד. */
  /* מתחת לסף לא מציגים מספר: "כבר 2 מצטרפים" חלש יותר מכלום,
     והוא גם נימוק נגד. peersMin נקבע בהגדרות. */
  peersMin: 5,
  peersNone:'תהיו מהראשונים להצטרף',
  peersOne: 'כבר מצטרף אחד',
  peersMany:'כבר {n} הצטרפו',

  /* --- ההגרלה ---
     נדלקת בניהול ← מוסדות, ומתפרסמת לכל מי שנכנס. כבויה עד
     שהפרס מאושר: אין דבר גרוע יותר מהגרלה שהובטחה ובוטלה.

     {inst} שם הישיבה. הפרס עצמו נכתב כאן, וכשיהיה — גם תמונה.
     שדה ריק פשוט אינו מוצג, ולכן אפשר להדליק את ההגרלה כבר
     עכשיו עם משפט כללי, ולמלא את הפרס אחר כך. */
  rfTag:   'הגרלה',
  rfTitle: 'כל מי שמצטרף עד סוכות נכנס להגרלה',
  rfBody:  'ההגרלה נערכת בכל ישיבה בנפרד, כך שהסיכוי שלך תלוי ' +
           'בישיבה שלך בלבד.',
  rfPrize: '',          /* משפט הפרס — למלא כשיאושר */
  rfImg:   '',          /* כתובת תמונת הפרס — ריק = בלי תמונה */

  /* --- מסך הבית של התלמיד ---
     השבוע בלבד. הצגת כל דפי המסכת עם מה שהספיק ומה שלא יוצרת
     עומס ומזכירה לו בכל כניסה מה פספס; ההתקדמות השנתית כבר
     חיה בסימנייה שבאפליקציה, ומי שרוצה לראות אותה הולך לשם. */
  weekTag:  'הדף של השבוע',
  weekGo:   'ללימוד הדף',
  markBtn:  'למדתי את הדף',
  markedOk: 'את הדף הזה למדת! כל הכבוד!',
  /* מי שמשלים דף של שבוע שעבר. {par} — שם השבוע כפי שהוא במסלול */
  markUndo: 'ביטול',
  streak:   '{n} שבועות ברציפות',
  netAll:   '{n} סיימו את הדף השבוע',
  netInst:  '{n} בישיבה שלך',
  trackGo:  'ההתקדמות שלי במסכת ←',
  weekOff:  'השבוע אין דף - חופשה.',
  soonMark: 'מתחילים',

  /* --- מי ממלא את הטופס ---
     השאלה מופיעה **רק בקישור הכללי** — זה שנשלח לכל מקום
     ופונה גם להורים. בקישור של הישיבה אין דו־משמעות: הוא
     נשלח לתלמידים, ולכן הוא אינו שואל דבר.

     "אני תלמיד" ולא "בן": התלמיד מוגדר לפי עצמו ולא לפי אביו,
     והוא ראשון ברשימה ולחוץ מראש. מי שהוא תלמיד — וזה הרוב
     המוחלט — ממשיך הלאה בלי לעצור, ומי שהוא אבא הוא היחיד
     שצריך לעשות משהו. */
  /* השאלה שמעל "בן · אבא". בלעדיה תלמידים קראו את השורה כשני
     חלקים של הטופס — מילאו את עצמם תחת "בן", ואז עברו ל"אבא"
     כדי למלא גם אותו. */
  whoQ:     'מי אתה?',
  whoKid:   'בן',
  whoDad:   'אבא',
  /* כותרת כרטיס הפרטים. מאז שהבורר יצא מהכרטיס והפך לבלוק
     מעליו, "מי אתה?" היה נקרא כשאלה שהבורר עונה עליה — ולכן
     הכותרת מדברת על מה שבאמת מתחתיה. */
  whoH:     'מה השם שלך?',
  /* השורה הפותחת בקישור ההורים. אותה אמירה שבפלייר, כי מי
     שסרק אותו הגיע לכאן ואסור שיפגוש הבטחה אחרת. */
  leadDad:  'יש לך השנה ההזדמנות לסיים מסכת עם הבן שלך. ' +
            'דף אחד בשבוע, ביחד.',
  /* מה שאבא רואה במקום שאלת השכבה ודרך הלימוד — שתיהן אינן
     חלות עליו. ריק = לא מוצג. */
  dadLead:  'ממלאים את הפרטים שלכם, ואחר כך אפשר לצרף את הבן.',
  /* צירוף הבן. **הבן נרשם בעצמו** — מה שנמסר כאן הוא כתובת
     למשלוח ההזמנה בלבד, לא הרשמה עבורו. זה ההבדל בין דלת
     שנפתחת לו לבין עובדה מוגמרת שהוא מגיע אליה. */
  kidAskH:  'לצרף את הבן?',
  kidAskSub:'נשלח לו קישור משלו, והוא יירשם בעצמו. תלמדו את אותו הדף.',
  kidName:  'שם פרטי של הבן',
  kidPhone: 'הטלפון של הבן',
  /* 8.99.671 — שם הבן חובה בהרשמת הורה */
  errKidName: 'צריך את השם הפרטי של הבן.',
  /* ליד "טלפון" בהרשמת תלמיד — קטן ואפור. בלי הסבר, בכוונה. */
  phoneOpt: 'לא חובה',
  /* ============================================================
     הטלפון של אבא — חובה, ולא "אפשר להשלים אחר כך".
     ============================================================
     "אנחנו מאפשרים לא לכתוב את המספר של אבא, ועכשיו אני קולט
     שזה מיותר. הם יכולים למצוא אותו תוך רגע באנשי קשר."

     והמחיר של היעדרו אינו תיאורטי: המספר הוא מה שמחבר בין
     השניים במערכת. בלעדיו האפליקציה אינה יודעת שהם לומדים
     יחד, והזוג אינו נכנס להגרלה — בדיוק מה שהובטח בהודעה
     שנשלחה לבנים.
     ============================================================ */
  dadPhoneL: 'הטלפון של אבא',
  dadPhoneB: 'המספר הזה הוא מה שמחבר ביניכם במערכת - בלעדיו ' +
             'לא נדע שלמדתם יחד.',
  errDadPh:  'צריך את הטלפון של אבא - הוא מה שמחבר ביניכם במערכת.',
  /* מספר שהתחיל להיכתב ואינו בן עשר ספרות. נבדק רק בלחיצה על
     "המשך" / "מצטרף", לא באמצע ההקלדה; שדה ריק אינו נבדק כאן. */
  phShort:   'חסרה ספרה במספר הטלפון - מספר נייד הוא 10 ספרות.',
  phLong:    'יש ספרה מיותרת במספר הטלפון - מספר נייד הוא 10 ספרות.',

  /* ---- עדכון פרטים ----
     "אם הוא לוחץ על שינוי פרטים הוא צריך להתחיל מחדש. תאפשר
     לו רק לעשות שינויים." הכפתור החזיר אותו לעמוד הנחיתה,
     כלומר לתחילת ההרשמה. כאן הוא נכנס ישר לשדות, מלאים. */
  editT:    'עדכון הפרטים',
  editB:    'שנו מה שצריך, ושמרו למטה. השאר נשאר כפי שהוא.',
  editBtn:  'שמירת השינויים',
  kidNote:  'שם המשפחה שלכם ממילא - אין צורך למלא שוב.',

  /* --- ההזמנה. "אבא" ולא "הורה": ככה קוראים לו. --- */
  /* שלוש אפשרויות ולא שתיים. מי שנרשם ראשון הוא לא תמיד הבן:
     אבא ששמע על התוכנית נרשם בעצמו, ורוצה עכשיו לצרף את הבן —
     ועד עכשיו היו לפניו רק "אבא" ו"חבר", ואף אחד מהם לא הוא. */
  invAskDad:     'רוצה להזמין את אבא?',
  invAskKid:     'רוצה להזמין את הבן?',
  invAskFriend:  'רוצה להזמין חבר?',
  invSubDad:     'נשלח לו קישור, והוא ילמד איתך את אותו הדף.',
  invSubKid:     'נשלח לו קישור משלו, ותלמדו את אותו הדף ביחד.',
  invSubFriend:  'נשלח לו קישור להזמנה לאתגר.',
  invSubFriendCh: 'בוא נתחיל לצרף חברים לשולחן שלך!',
  invNameDad:    'שם פרטי של אבא',
  invNameKid:    'שם פרטי של הבן',
  invNameFriend: 'שם פרטי של החבר',
  relDad:        'אבא',
  relKid:        'הבן',
  relFriend:     'חבר',
  invFromFriend: '{me} הזמין אותך ללמוד איתו.',
  soonTag:  'הדף שנפתח בו',
  deckGo:   'המצגת של השבוע',
  /* --- ההזמנה ההדדית ---
     אבא אינו נתון על התלמיד אלא נרשם בפני עצמו: מסך בית משלו,
     הדף שלו, סימון משלו. ולכן ההזמנה אינה דיווח — "סיימתי את
     הדף, אבא" — אלא קריאה: בוא תלמד איתי. ובשני הכיוונים.

     {me} שם השולח · {them} שם המוזמן · {url} הקישור. */
  invTitle: 'שיצטרף גם {them}?',
  invBody:  'ההזמנה תפתח לו הרשמה משלו, עם הדף של השבוע ' +
            'ועם הסימון שלו. אתם תלמדו את אותו הדף.',
  invNeed:  'צריך את הטלפון שלו כדי לשלוח.',
  invPhone: 'הטלפון של {them}',
  invBtn:   'שליחת ההזמנה',
  /* ההזמנה מתוך התראת הרכז (#invite) — גם כשהשם של הבן לא ידוע */
  invTitleAny:'שיצטרף גם הבן?',
  invPhoneAny:'הטלפון של הבן',
  /* קישור עדין בתחתית הבית, אחרי שההזמנה נשלחה — למי שחזר
     מוואטסאפ בלי לשלוח. */
  invAgain: 'ההזמנה לא נשלחה? לשלוח שוב',
  /* עצה חברית, לא הוראה. */
  invTip:   'עצה קטנה מאיתנו: שלחו עכשיו, ואחר כך תגידו לו גם פנים אל פנים שאתם מחכים ללמוד איתו. מילה אישית שווה יותר מכל הודעה 🙂',
  /* {them} בפנייה הוא "אבא" ולא השם הפרטי. הבן מזין את השם
     כדי שנדע מי זה; הוא אינו קורא לאבא שלו "צבי". */
  invMsg:   'היי {them}, נרשמתי ללמוד את הדף השבועי של בני עקיבא - ' +
            'דף אחד בשבוע.\n\nבוא נלמד ביחד:\n{url}\n\n{me}',
  callDad:  'אבא',
  invSent:  'ההזמנה נשלחה. כשהוא נרשם - תראו את שניכם.',
  /* הצד השני כבר נרשם ורשם אותך — זה נאמר בתווית השם שבראש
     המסך, ולא בהודעה בסוף. {name} שמי המלא · {me} שמי הפרטי ·
     {kid} שם הבן · {last} שם המשפחה */
  nameWithDad: '{name} עם אבא',
  nameWithKid: '{me} ו{kid} {last}',
  /* תזכורת עדינה במסך התלמיד למי שנרשם בלי טלפון — לא בהרשמה
     ולא בהתראה. נסגרת, וחוזרת לכל היותר פעם בשלושה ימים. */
  phNagT:  'חסר לנו מספר הטלפון שלך - כדי שנוכל להודיע אם זכית בהגרלה.',
  phNagGo: 'להוסיף',
  phNagX:  'סגירה',
  /* 8.99.375 — אחרי איחוד אוטומטי של נוכחות לחשבון: "זה אתה?". "לא" מבטל
     את האיחוד מיד (twinAns_ בשרת). {who} — השם והכיתה כפי שנרשמו בנוכחות. */
  twQ:   'בשיעור נרשמה נוכחות של {who}. זה אתה?',
  twYes: 'כן, זה אני',
  twNo:  'לא, זה לא אני',
  twBad: 'לא נשמר - נסה שוב',
  /* 8.99.515 — מי שביקש עזרה בהתקנה נשאל פעם אחת בבית: "הסתדרת?" (hlpAsk ב-join.html).
     "לא" — הבקשה חוזרת לראש הרשימה בניהול, ומוצע לכתוב לרכז בוואטסאפ. */
  hlpQ:    'ראינו שביקשת עזרה בהתקנה. הסתדרת?',
  hlpYes:  'כן, הסתדרתי',
  hlpNo:   'לא, עדיין צריך עזרה',
  hlpBad:  'לא נשמר - נסה שוב',
  hlpNoT:  'קיבלנו. נחזור אליך בהקדם - ואפשר גם לכתוב לרכז עכשיו:',
  hlpWa:   'כתיבה לרכז בוואטסאפ',
  hlpClose:'סגירה',
  /* 8.99.515 — כרטיס בתחתית הבית: פנייה לרכז בוואטסאפ (drawTell). ריק = לא מוצג.
     המספר — ניהול ← מערכת ← הוואטסאפ של הרכז; בלעדיו הכרטיס אינו מוצג. */
  tellT:   'יש לך בקשה או תובנה לרכז התוכנית?',
  tellBtn: 'כתוב!',

  /* --- "כבר נרשמתי במכשיר אחר" ---
     מי שנרשם בטלפון ופותח עכשיו את המחשב (או להפך). שם, משפחה
     וטלפון — כמו בהרשמה הראשונה — והכול עובר: הפרטים, החיבור
     לאבא או לבן, והדפים שסימן. */
  backLink:  'כבר הצטרפת? לחץ',
  /* --- הדגמת הפתיחה ---
     הדף האינטראקטיבי מנגן את עצמו כ-12 שניות בכניסה הראשונה,
     ונעלם אל מסך ההצטרפות. ראו intro ב-join.html. */
  introT:    'הכירו את הדף השבועי!',
  introSkip: 'דלג ←',
  backTitle: 'נרשמתי כבר במכשיר אחר',
  backSub:   'אותו שם ואותו טלפון שמילאת שם - והכול יעבור לכאן: הפרטים, ' +
             'החיבור לאבא או לבן, והדפים שכבר סימנת.',
  backFirst: 'שם פרטי',
  backLast:  'שם משפחה',
  backPhone: 'טלפון',
  backBtn:   'העבר את ההרשמה לכאן',
  backWait:  'מחפש…',
  backNone:  'לא מצאנו הרשמה עם הפרטים האלה. כדאי לבדוק שהם כתובים כמו ' +
             'בפעם הראשונה - או פשוט להירשם כאן.',
  backFail:  'אין חיבור כרגע. אפשר לנסות שוב בעוד רגע.',

  /* --- הזמנת הורה נוסף ---
     מי שכבר שלח הזמנה אחת (invSent למעלה) לא יכול לשלוח עוד
     דרך אותו כרטיס — הוא נעלם. זה קישור עדין, נפרד, שפותח טופס
     קטן משלו: שם וטלפון של ההורה השני, ואותה הודעה בוואטסאפ
     (invMsg) עם קישור חדש. לא נוגע ב-me.dadFirst/dadLast/dadPhone
     של ההזמנה הראשונה. */
  inv2Link:  '+ לומד גם עם הורה נוסף?',
  inv2Title: 'הזמנת הורה נוסף',
  inv2Name:  'השם הפרטי שלו/שלה',
  inv2Phone: 'הטלפון שלו/שלה',

  /* --- הוספת בן נוסף ---
     להורה שנרשם וכתב את פרטי בנו — מי שיש לו כמה בנים בתוכנית
     יכול להוסיף עוד, בלי להזין שוב את הפרטים שלו עצמו. כל בן
     נוסף הוא שורת "לומדים" נפרדת. */
  kidAddLink:  '+ הוספת בן נוסף',
  kidAddTitle: 'פרטי הבן הנוסף',
  kidAddFirst: 'שם פרטי',
  kidAddPhone: 'טלפון',
  kidAddBtn:   'הוספה',
  kidAddOk:    '{name} נוסף לרשימה',

  /* --- האפליקציה על מסך הבית ---
     מוצע מיד אחרי ההרשמה, כי זה הרגע שבו הוא כבר בפנים והדבר
     היחיד שנשאר הוא שיצליח לחזור לכאן בשבוע הבא. באנדרואיד
     יש כפתור אמיתי; באייפון הדפדפן אינו מאפשר, ולכן הוראה.
     ריק ב-appTitle = ההצעה כולה אינה מוצגת. */
  appTitle: 'שיהיה לך על מסך הבית',
  appBody:  'הוספה בלחיצה, וכל שבוע הדף מחכה לך שם - ' +
            'בלי לחפש את הקישור בוואטסאפ.',
  appBtn:   'הוספה למסך הבית',

  /* ---------- קבוצת הוואטסאפ של התוכנית ----------
     מוצגת אחרי ההרשמה — לתלמיד ולהורה — כהצעה שקטה, לא חובה
     ולא חסימה: "קבוצה שקטה, בעיקר מידע לקראת שבת" (1.10).

     **הקישור עצמו אינו כאן ובכוונה.** הריפו ציבורי, וקישור
     הצטרפות לקבוצה הוא דלת פתוחה — מי שמוצא אותו נכנס, וקבוצה
     של נוער אינה מקום שנכון להשאיר את דלתו מונחת בגיטהאב.
     הוא נשמר בהגדרות שפורסמו (ניהול ← מערכת ← קבוצת הוואטסאפ),
     וכך גם אפשר להחליף אותו בלי לגעת בקוד — וקישורי קבוצה אכן
     מתחלפים.

     בלי קישור שפורסם — הכרטיס פשוט אינו מוצג. אין כפתור מת.
     ריק ב-waTitle = לא מוצג כלל. */
  waTitle: 'קבוצת הוואטסאפ',
  waBody:  'קבוצה שקטה: בכל יום שישי עולה בה החידון השבועי, ומידע לקראת שבת ' +
           'למי שרוצה ללמוד בשבת.',
  waBtn:   'הצטרפות לקבוצה',
  waSent:  'הקבוצה נפתחה בוואטסאפ.',
  /* אחרי שהקישור נפתח — שאלה, ולא הנחה. רק "כן" מסתיר את הכרטיס. */
  waAsk:   'הצטרפת לקבוצת הוואטסאפ?',
  waYes:   'כן, הצטרפתי',
  waAgain: 'עדיין לא - לפתוח שוב',
  /* פס קטן במסך הבית, בכל פתיחה, עד שהעדכונים פעילים במכשיר.
     ריק ב-noteBarT = לא מוצג. */
  noteBarT:   'עוד לא הפעלת עדכונים',
  noteBarB:   'שנודיע לך כשיש דף חדש ואם זכית בהגרלה.',
  noteBarBtn: 'הפעלת עדכונים',
  /* ---------- המסע ----------
     ארבעה שלבים, וכל נוסח בהם נערך מהניהול. מה שכתוב כאן הוא
     ברירת המחדל שבקוד — ראו "הטמעת המלל בקוד" בניהול. */
  wzInstT:  'שיהיה לך על מסך הבית',
  /* **בלי "נודיע לך כשיש דף חדש".** זה לימוד שבועי, והתלמיד
     כבר יודע מתי הוא. מה שיש כאן הוא מה שהוא מרוויח. */
  wzInstB:  'תוכל לקבל עדכונים, ולדעת אם זכית בהגרלה!',
  /* ולהורה — כלום. ההסבר למה כדאי כבר נאמר בעמוד שלפני, ומי
     שכבר לחץ "מצטרפים" אינו צריך לשמוע אותו שוב. ריק = השורה
     אינה מוצגת כלל. */
  wzInstBDad: 'הדף של כל שבוע יחכה לך כאן, בלי לחפש את הקישור בוואטסאפ.',
  /* מתחת לכפתור ההתקנה בא האייקון עצמו, ומתחתיו השורה הזו בלבד:
     קודם המחשה, אחריה מינימום מלל (בריף 30.9). */
  wzInstNote: 'ואז ייפתח לכם אייקון במסך הבית',
  wzWait: 'אנא המתן רגע…',
  /* דפדפן שאין בו התראות כלל (לא חסימה). */
  wzNoNote: 'בדפדפן הזה אין התראות. פתחו את האפליקציה מהאייקון שבמסך הבית, ומשם אשרו.',
  wzLearn:  'ללימוד הדף ←',
  wzInstS:  'האפליקציה על מסך הבית',
  wzDetT:   'נעים להכיר',
  wzDetB:   'כמה פרטים, ואנחנו בפנים.',
  wzDetS:   'הפרטים שלך',
  wzDetBtn: 'ממשיכים',
  wzWayT:   'איך אתה לומד?',
  wzWayB:   'זו הבחירה היחידה שבאמת משנה כאן. אפשר לשנות בכל שלב.',
  wzWayS:   'דרך הלימוד',
  /* **בלי "דף חדש".** זה לימוד שבועי, והתלמיד יודע מתי הוא.
     מה שההתראה שווה לו הוא מה שנאמר כאן. */
  wzNoteT:  'שנעדכן אותך?',
  wzNoteB:  'כשנפתח דף חדש, כשיש מה לספר - ואם זכית בהגרלה. אפשר לבטל מתי שרוצים.',
  wzNoteBtn:'כן, שיודיעו לי',
  wzNoteNo: 'לא עכשיו',
  wzNoteS:  'ההתראות אושרו',
  wzWaB:    'רוצה לדעת אם זכית? אפשר להצטרף לקבוצת הוואטסאפ השקטה ולקבל שם עדכונים על ההגרלות.',
  wzWaNo:   'ממשיכים בלי להצטרף',
  wzFinT:   'הכול מוכן',
  wzFinB:   'אין עוד מה לעשות - הדף של השבוע מחכה לך למטה.',
  /* התקנה מאדג' (אנדרואיד) — נבדק במכשיר שעובד. */
  edgeT:    'ההתקנה באדג\' - שלושה צעדים:',
  edge1:    'לחצו על ☰ בתחתית המסך',
  edge2:    'החליקו לעמוד השני ובחרו "הוסף לטלפון"',
  edge3:    'בחרו "התקנה" ואשרו',
  edgeHad:  'כבר התקנתם בכרום? האייקון "הדף השבועי" כבר על המסך - פתחו אותו.',
  /* בדיקת ההתראה — מיד אחרי האישור. */
  wzTestN:  'הדף השבועי',
  wzTestNB: 'ככה תיראה הודעה מאיתנו. אפשר לחזור למסך.',
  wzTestT:  'קיבלת התראה?',
  wzTestB:  'שלחנו אחת עכשיו. אם הטלפון על שקט - בדוק במסך הנעילה.',
  wzTestYes:'כן, קיבלתי',
  wzTestNo: 'לא הגיעה',
  wzTestNoT:'לא הגיעה?',
  wzTestNoB:'בדוק שההתראות פתוחות בהגדרות הטלפון - לדפדפן או לאפליקציה "הדף השבועי" - ונסה שוב.',
  wzTestAgain:'לשלוח שוב',
  wzTestSkip: 'להמשיך בכל זאת',
  wzTestGo: 'שלחו לי התראת בדיקה',
  /* הדלת למי שלא מצליח להתקין. היא אומרת את המחיר בפירוש:
     מסלול נוח ששותק על המחיר הוא המסלול שכולם יבחרו. */
  /* תיבת "מה זה מוסיף לטלפון" ירדה מהמסע. היא נכתבה כדי
     להרגיע, ועשתה את ההפך: תלמיד שרואה קיר של מלל בשלב
     הראשון נבהל וסוגר. */
  /* ============================================================
     הדלת למי שלא מצליח להתקין.
     ============================================================
     קודם עמד כאן "להירשם בכל זאת (ההרשמה עלולה להימחק)".
     שתי בעיות: הוא הבטיח מסלול שנשבר בשקט, והוא איים על
     תלמיד שכבר נתקע. עכשיו הדלת מובילה לאדם — משאירים שם
     וטלפון, והרכז חוזר. */
  /* סמסונג: המדריך של סמסונג עצמו, ומתחתיו — למי שנחסם או לא מוצא —
     המעבר לכרום, בשקט. */
  samChrome: 'לא מצליחים? פתיחה בכרום',
  /* הדגמה משפחתית — סוף המסע, בלי בקשת התראות. */
  dmFinB: 'זה ניסוי - בלי התראות. עכשיו לומדים דף, והשולחן מתמלא.',
  wzSkip:   'לא מצליח להתקין? לחצו כאן',
  wzSkipB:  'נשאיר פרטים, ורכז התוכנית יחזור אליכם ויעזור.',
  wzHlpT:   'נעזור לך להתקין',
  wzHlpB:   'תשאיר שם וטלפון, ורכז התוכנית יחזור אליך ויעביר ' +
            'אותך את זה יחד. אין מה להתאמץ לבד.',
  wzHlpWhat:'מה קרה?',
  wzHlpPh:  'למשל: לחצתי והכפתור לא עשה כלום',
  wzHlpGo:  'שליחה',
  wzHlpBack:'חזרה להוראות',
  wzHlpOkT: 'הפרטים הגיעו',
  wzHlpOkB: 'רכז התוכנית יחזור אליך בקרוב ויעזור לך להתקין. ' +
            'בינתיים אפשר לסגור - אנחנו נמצא אותך.',
  wzHlpErr: 'לא הצלחתי לשלוח. נסו שוב עוד רגע.',
  /* כששם וטלפון כבר נמסרו במסע — הם מוצגים בשורה, ולא נשאלים שוב. */
  wzHlpBMe: 'רכז התוכנית יחזור אליך ויעבור איתך על זה יחד. אין מה להתאמץ לבד.',
  wzHlpMe:  'נחזור אליך כאן:',
  wzHlpEdit:'שינוי פרטים',
  /* תלמיד אנדרואיד שנתקע בהתקנה — שולח לרכז וממשיך בדפדפן.
     "נרשמה" ולא "הגיעה": אישור כתיבה בגיליון אינו אישור שהרכז ראה. */
  wzHlpAndB:   'הפרטים יישלחו לרכז התוכנית כדי שיוכל לעזור לך בהתקנה. ' +
               'בינתיים תוכל להמשיך להירשם וללמוד בדפדפן.',
  wzHlpAndGo:  'שליחה לרכז והמשך הרשמה',
  wzHlpAndGoMe:'שליחה לרכז והמשך לימוד',
  wzHlpAndOk:  'הפנייה נרשמה לרכז התוכנית. בינתיים אפשר להמשיך בדפדפן.',
  wzHlpAndCont:'המשך הרשמה',
  wzHlpAndContMe:'המשך לימוד',
  wzHlpAndFail:'לא הצלחנו לשלוח את הפנייה. אפשר לנסות שוב או להמשיך בינתיים בדפדפן.',
  wzHlpAndRetry:'ניסיון חוזר',
  wzHlpAndPend:'הפנייה שמורה בטלפון הזה, ותישלח פעם אחת כשהחיבור יחזור.',
  wzHlpAndNoPend:'לא ניתן לשמור את הפנייה בטלפון הזה, ולכן היא לא תישלח מעצמה. ' +
                 'כדאי לנסות לשלוח שוב כשיש חיבור.',
  wzBrwNoStore:'הדפדפן הזה אינו שומר נתונים. אם תסגור אותו, ייתכן שתצטרך להתחיל מחדש.',
  /* התזכורת הקטנה אחרי ההרשמה — מחזירה למסך ההתקנה הקיים. */
  wzIconGo:    'להוספת אייקון למסך הבית',
  wzNoNoteBrw: 'בדפדפן הזה אין התראות. אפשר להמשיך בלי, או להוסיף אייקון למסך הבית ולנסות משם.',
  /* נפתח מהאייקון ואין בו התראות (8.99.427) — לא לשלוח אותו שוב לאייקון. */
  wzNoNoteApp: 'במצב הזה אין תמיכה בהתראות. אפשר להמשיך בלי התראות.',
  wzNoteDenBrw:'ההתראות חסומות באתר הזה. אפשר לפתוח אותן בהגדרות האתר בדפדפן ' +
               '(הסמל שליד הכתובת ← הרשאות ← התראות), ואפשר גם להמשיך בלי.',

  /* appIos ו-appHow הוסרו. הן היו נוסח כללי אחד לכל
     המכשירים ("תפריט הדפדפן ← הוספה למסך הבית"), והוא נמסר
     לבודקת על שיאומי והיא לא מצאה כלום. תפריט נראה אחרת בכל
     דפדפן, ולכן ההוראות יושבות עכשיו בקוד עצמו — נפרדות
     לאייפון, לכרום ולסמסונג, עם הסמלים מצוירים. טקסט אחד
     שניתן לעריכה אינו יכול להיות נכון לשלושתם. */
  /* מה שהמוזמן רואה בראש המסך. שתי גרסאות, לפי מי הוא —
     בן שקיבל מאביו, ואב שקיבל מבנו. {me} שם השולח. */
  invFromDad: 'אביך הזמין אותך ללמוד איתו',
  invFromKid: '{me} הזמין אותך ללמוד איתו',
  invFrom:    '{me} הזמין אותך ללמוד ביחד',
  /* אבא שפתח את הקישור מבקשת הכרטיס של בנו (pair.js) — לפני ההרשמה. */
  invGift:    'ישר כוח על הלימוד עם {me}! כאן נותנים לו כרטיס נוסף בהגרלה. נרשמים בדקה, ומיד אחר כך זה מופיע.',

  /* --- מי ממלא ---
     שאלה שלא הייתה כאן, ולא בכדי: כל עוד אבא היה שדה בטופס של
     הבן, לא היה מה לשאול. מרגע שהוא נרשם בעצמו — יש. */
  roleAsk:  'אני',
  roleKid:  'תלמיד',
  roleDad:  'הורה',
  kidOfDad: 'שם הבן',
  dadHead:  'הפרטים שלך',

  /* --- אחרי ההצטרפות --- */
  okTitle: 'אתה בפנים, {name}!',
  okBody:  '{inst} רואה כמה לומדים אצלה השבוע.',
  okStart: 'הדף הראשון - {date}. נעדכן אותך.',
  okRaffle:'ואתה בהגרלה של {inst}.'
};

/* ------------------------------------------------------------
   שער הדף — מה שנפתח לפני הלימוד.

   הוצאת ח. וגשל נתנה רשות להשתמש בצורת הדף, וביקשה שיהיה
   קישור לרכישה. השער הזה הוא הקיום של הבקשה — וגם, במקרה,
   דבר שמיטיב עם המוצר: עמוד שפותח בשמות של מי שעומד מאחורי
   הטקסט נראה רציני יותר, לא פחות.

   שער ולא חלון קופץ: בגמרא מודפסת עוברים דרך השער בכל פתיחה,
   ואיש אינו מתלונן. עוברים בו מהר, והוא יפה.

   הכתובות ריקות בקוד ונכתבות בניהול ← טקסטים. שדה ריק פשוט
   אינו מוצג — עדיף בלי קישור מקישור שהומצא.
   ------------------------------------------------------------ */
var GATE = {
  /* לוגו ההוצאה. data:URI או כתובת. ריק = מוצג השם בלבד.
     לוגו עדיף על שורת טקסט: "באדיבות וגשל" עם הסמל שלהם נקרא
     כהוקרה, ואותו תוכן בטקסט בלבד נקרא כמודעה. */
  logo:    '',
  gemara:  'צורת הדף באדיבות וגשל',
  gemBuy:  'מוזמנים לבקר בקטלוג',
  gemUrl:  'https://www.vagshalbooks.co.il/',

  /* חברותא — קרדיט בלבד. אין קישור רכישה, וכך ביקשנו. */
  chavK:   'הביאור',
  chav:    'פירוש חברותא',
  chavBy:  'הרב יעקב שולביץ שליט״א',

  go:      'לדף'
};

/* ------------------------------------------------------------
   מצב הדגמה.
   ------------------------------------------------------------
   הדף האינטראקטיבי נפתח עם `?demo=1` ומנגן את עצמו: קטע, מצגת,
   עוד שני קטעים — ואז עוצר ומזמין את מי שמסתכל לגעת.

   זה לא סרטון על האפליקציה אלא האפליקציה עצמה, ולכן אפשר לעצור
   באמצע ולהמשיך ידנית: כל נגיעה מפסיקה את ההדגמה ומעבירה את
   השליטה. וההזמנה בסוף אינה קישוט — היא כל העניין. דף שרץ לבד
   מראה, ורק אצבע שנוגעת נותנת להרגיש.
   ------------------------------------------------------------ */
var PLAY = {
  /* התגית המרחפת בפינת הדף בזמן שההדגמה רצה */
  tag:  'הדגמה',
  /* כשהתסריט נגמר */
  ask:  'נסו בעצמכם!',
  /* ושלוש שניות אחריו — לאן ממשיכים.
     `fin` לתלמיד · `finTeam` לר"ם שפתח מעמוד הצוות, שאין לו
     למה להצטרף — הוא זה שיפעיל את זה בכיתה. */
  fin:     'להצטרפות!',
  finTeam: 'איך עושים זאת? ←'
};

var RIGHTS = {
  hello:  'שלום, קוראים לי אחיאסף פנש.',
  body:   'אני מרכז תוכנית לימוד גמרא לנוער בישיבות בני עקיבא - ' +
          'דף בשבוע - ובניתי בערבים משהו קטן שיעזור לנערים שקשה להם: ' +
          'הדף מחולק לקטעים, וכל פעם מואר קטע אחד עם הביאור שלו לצידו. ' +
          '<b>אין בזה תשלום ואין בזה מסחר</b>, ולא פתחתי את זה לאף אחד ' +
          'עד שאדע שזה בסדר מבחינתכם.',
  ask:    'רציתי לבקש רשות להשתמש בדפי הגמרא. <b>קל יותר לראות ' +
          'מלהסביר</b> - תסתכלו רגע, ותגידו לי מה דעתכם.',
  btn:    'לצפייה - תענית דף ב׳',
  gem:     'דפי הגמרא',
  gemLine: '© הוצאת ח. וגשל בע"מ (Moznaim)',
  gemNote: 'הדפים מקורם ב-HebrewBooks.org ונושאים את הערת הזכויות של ההוצאה.',
  chav:     'פירוש חברותא',
  chavLine: '© הרב יעקב שולביץ שליט"א',
  chavNote: 'מופץ בכפוף לרישיון CC BY-NC-SA 2.5. השימוש המסחרי אסור.',
  end:    'הקרדיט מופיע גם בתוך המערכת עצמה, וינוסח בדיוק כפי שתבקשו.'
};

/* ------------------------------------------------------------
   הצהרת הנגישות · /accessibility

   תקנה 35 לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות
   נגישות לשירות) מחייבת נותן שירות ציבורי להצהיר במקום בולט
   מה הונגש, מה עדיין לא, ואל מי פונים. ההצהרה יושבת כאן ולא
   בתוך העמוד כדי שתהיה ניתנת לעריכה מהניהול בלי נגיעה בקוד —
   ובעיקר: **פרטי רכז הנגישות אינם נשמרים בריפו**. הריפו
   ציבורי, והם מוזנים מהגיליון.

   סעיף "מה עדיין אינו נגיש" אינו הודאה במחדל אלא דרישה: מי
   שמצהיר חייב לומר גם מה חסר. צורת הדף היא תמונה סרוקה של
   טקסט, ואין דרך להנגיש תמונה כזו — אבל **הביאור הוא טקסט
   אמיתי**, קטע אחר קטע, וזו הדרך הנגישה ללמוד את אותו תוכן.
   ------------------------------------------------------------ */
var A11Y = {
  title:  'הצהרת נגישות',
  lead:   'אנחנו רואים בנגישות חלק מהתוכנית עצמה. תוכנית לימוד ' +
          'שנער אחד אינו יכול להשתתף בה אינה תוכנית שלמה, ולכן ' +
          'האתר נבנה ונבדק כדי שיהיה שמיש גם למי שמנווט במקלדת, ' +
          'למי שמשתמש בקורא מסך, ולמי שמתקשה להבחין בגוונים.',

  stdH:   'התקן שלפיו נבנה האתר',
  std:    'האתר עומד בדרישות תקן ישראלי ת"י 5568 ברמה AA, ' +
          'המבוסס על הנחיות WCAG של ארגון W3C - התקן שאליו ' +
          'מפנות תקנות שוויון זכויות לאנשים עם מוגבלות ' +
          '(התאמות נגישות לשירות), תשע"ג-2013.',

  didH:   'ההתאמות שבוצעו',
  did:    'ניגודיות - כל טקסט באתר נמדד מול הרקע שמתחתיו בפועל, ' +
          'ותוקן עד שהוא עומד בסף הנדרש.\n' +
          'מקלדת - אפשר להגיע לכל פעולה באתר ולהפעיל אותה ב-Tab, ' +
          'ב-Enter וברווח, בלי עכבר.\n' +
          'סימון מיקוד - טבעת ברורה מסמנת היכן נמצא המיקוד, גם ' +
          'על רקע בהיר וגם על רקע כהה.\n' +
          'קורא מסך - לכל שדה בטופס יש תווית מחוברת, לכל כפתור ' +
          'ולכל תמונה יש שם, ומבנה הכותרות תקין.\n' +
          'דילוג לתוכן - קישור בראש כל עמוד מדלג ישירות אל גוף ' +
          'העמוד.\n' +
          'שינוי גודל - אפשר להגדיל את האתר עד 200% בלי לאבד ' +
          'תוכן, ובמסך הלימוד יש כפתורי הגדלה ייעודיים לביאור.',

  gapH:   'מה עדיין אינו נגיש',
  gap:    'צורת הדף היא צילום של דף גמרא מודפס, ולא טקסט. ' +
          'קורא מסך אינו יכול להקריא אותה, ואין דרך טכנית להנגיש ' +
          'תמונה של טקסט.\n' +
          'לעומת זאת, <b>הביאור במסך הלימוד הוא טקסט מלא</b> - ' +
          'הדף מחולק בו לקטעים, וכל קטע מובא עם הפירוש שלו ' +
          'בכתב. זו הדרך הנגישה ללמוד את אותו דף, והיא פתוחה ' +
          'לכולם.\n' +
          'גם המצגות הנלוות לחלק מהדפים בנויות כתמונות. הן כלי ' +
          'עזר ולא התוכן עצמו, <b>והן נבנות מתוך הביאור</b> - ' +
          'ולכן כל מה שהן מראות כתוב במלואו בביאור שלצד הדף. ' +
          'מי שהתצוגה החזותית אינה משרתת אותו אינו מאבד תוכן, ' +
          'אלא רק את הצורה שבה הוא מסודר לעין.',

  callH:  'מצאתם משהו שאינו נגיש?',
  call:   'נשמח לשמוע. כל פנייה נבדקת, ואנחנו מתקנים מה שאפשר ' +
          'לתקן. כשתפנו, ספרו לנו באיזה עמוד מדובר, מה ניסיתם ' +
          'לעשות, ובאיזה מכשיר או תוכנת עזר.',

  /* ריקים בכוונה — הריפו ציבורי. ממלאים אותם בניהול ← טקסטים,
     והם נשמרים בגיליון. עד שימולאו, העמוד אומר זאת במפורש.

     "איש קשר" ולא "רכז נגישות": מינוי רכז נגישות הוא מינוי
     פורמלי שהארגון עושה מקרב עובדיו (סעיף 19לב לחוק), והוא
     שייך לרשת ולא לתוכנית. איש קשר לפניות נגישות אפשר להציב
     כאן מיד, וזה מה שהעמוד באמת צריך. `coordRole` הוא התפקיד
     האמיתי — כך אין הצגת תואר שלא ניתן. */
  coordName: '',
  /* **השם והטלפון של איש הקשר אינם כאן, ולא יהיו** — הריפו
     ציבורי. הם חיים בגיליון בלבד, ומי שמוחק את שכבת המלל חייב
     להקליד אותם מחדש. התפקיד אינו פרט אישי. */
  coordRole: 'רכז התוכנית',
  coordWay:  '',
  coordNone: 'פרטי איש הקשר לנושא נגישות טרם הוזנו. עד שיתעדכנו, ' +
             'אפשר לפנות דרך רכז התוכנית.',

  date:   'עודכן בספטמבר 2026'
};

/* ------------------------------------------------------------
   עמוד הפרטים · /info

   אל תבלבל בינו לבין `RIGHTS` — זה המכתב להוצאה, שנשלח פעם
   אחת. זה עמוד שיושב באתר ומקושר מכל מסך.

   למה עמוד אחד ולא ארבעה: הצהרת הנגישות חייבת קישור משלה
   ("מקום בולט", תקנה 35), וזה מה שיש לה. לשאר — פרטיות,
   גרסה, זכויות — אין דרישת מיקום כלל, ולכן הם יושבים יחד
   במקום שנקרא "פרטים". הודעת זכויות יוצרים אינה חובה חוקית
   בשום צורה: הזכות קמה עם היצירה, בלי רישום ובלי הודעה,
   וערכה ראייתי בלבד — שם על היצירה מקים חזקה שהוא היוצר.

   הסדר אינו מקרי. פרטיות היא מה שהורה בא לחפש, ולכן היא
   ראשונה; הזכויות אחרונות, ובתוכן מי שנתן לנו רשות קודם למי
   שבנה. שורת ה-© האחרונה נקראת כהשלמת רשימה, לא כהכרזה.

   בפסקת הדף האינטראקטיבי כל מילה נשקלה. "ביוזמה אישית"
   ו"בזמנו הפנוי" — הן שנוגעות לשאלה של מי היצירה. "פתוח
   לשימושם של לומדים ומסגרות שונות" — קובע שהתוכנית אינה
   בלעדית, ובא לפני האזכור שלה כדי שייקרא כנתינה ולא
   כהסתייגות. "הועמד לרשות" ולא "נמסר" — רישיון, לא העברת
   בעלות. "ללא תמורה וללא הגבלת זמן" — מה שהופך את זה למתנה
   שלמה ולא לתנאי.

   סעיף הפרטיות אומר גם את מה שפחות נוח: הצוות של כל מוסד
   רואה בלוח שמות מלאים וקצב לימוד, ושמות של זוכים ומצטיינים
   מתפרסמים. הצהרה שמזכירה רק את החלק הנעים גרועה מאין
   הצהרה. אם ישתנה שדה בטופס, או מה שהלוח מציג, או מה
   שמתפרסם — לתקן גם כאן וגם בהודעה שבטופס ההצטרפות.
   ------------------------------------------------------------ */
/* ============================================================
   עמוד הנחיתה לצוות — /tzevet
   ============================================================
   נשלח לר"מים ולראשי חטיבות בלבד, קישור אחד לכל מוסד. הוא
   עונה על שלוש שאלות בסדר הזה: מה זה, מה אני עושה עם זה,
   ולמי זה טוב — ואז נותן את שני הקישורים.

   **הבקשה מופיעה למעלה ולא רק בסוף.** קריאה במסך היא סריקה,
   ובקבוצת ר"מים בשעה עשר בלילה עוד יותר. בקשה יחידה בתחתית
   מפספסת את רוב הקוראים; האמצע הוא המקום שבו דברים מתים.
   לכן: מה זה בשורה אחת, מיד הבקשה, ואז הנימוקים.

   ולמה לא "תעשו מה שאני עשיתי": התהדרות מרחיקה. השאלה
   "מה כדאי לעשות?" מזמינה, והסיפור עושה את העבודה בלי
   שאיש יצטרך להתפעל ממישהו.
   ============================================================ */
var TZEVET = {
  title:   'לצוות',
  /* פנייה, לא הכרזה. העמוד הזה נשלח לאדם אחד ולא מתפרסם
     לקהל, ופנייה אליו קוראת אחרת מכותרת על התוכנית.

     ו"תראה מה בנינו" ולא "יש לך כלי ש...": הצהרה על ערך, לפני
     שאדם ראה משהו, היא מילים בלבד — והדבר עצמו נמצא שתי שורות
     מתחת. מזמינים אותו להסתכל, ונותנים לו להסתכל. */
  h1:      'רב ומחנך אהוב,',
  lead:    'תראה מה בנינו לתלמידים שלך! ' +
           'דרך נפלאה ללמוד גמרא בבקיאות!',

  /* השורה שמעל חלון ההדגמה. היא מכינה את מי שמסתכל להבין מה
     הוא רואה — בלעדיה הוא רואה דף גמרא שמדפדף ולא יודע לקרוא
     בו את המנגנון. ריקה = לא מוצגת. */
  demoNote: 'הגמרא נפתחת לפניהם, מוסברת שלב אחר שלב, ' +
            'בליווי ביאור ומצגת.',

  /* מעל הבאנר. זה מה שהופך את העמוד מדף הסבר לפתיחת שיעור. */
  /* ריק = לא מוצג. הבמה שמתחת מדברת בעצמה. */
  demoH:   '',
  /* ריק = לא מוצגת. הכותרת אומרת את הדבר, והבמה שמתחתיה
     מזמינה ללחוץ בעצמה — שורה שמסבירה כפתור גדול מיותרת. */
  demoSub: '',

  /* קודם היעד ואז השאלה. שלוש פעולות בלי יעד הן רשימה;
     עם יעד הן דרך. */
  goalH:   'ר״מ יקר! בזכותך, כל תלמיד יכול להכיר את הדף האינטראקטיבי!',
  stepsH:  'איך עושים זאת?',
  step1:   'פתח את הדף על המקרן, בכיתה.',
  /* העזרה הטכנית מתחת לשלב 1 — סגורה, ונפתחת בלחיצה.
     כותרת ריקה = לא מוצגת; שורה ריקה = יורדת.
     לא להציע התחברות לוואטסאפ האישי במחשב כיתתי משותף. */
  pcH:     'איך פותחים במחשב הכיתה?',
  pcMail:  'שלח לעצמך את הקישור במייל, ופתח אותו במחשב הכיתה.',
  pcType:  'או הקלד את כתובת העמוד בדפדפן של מחשב הכיתה.',
  pcWeb:   'במחשב האישי שלך, שכבר מחובר ל-WhatsApp Web, אפשר לפתוח את הקישור משם.',
  step2:   'למדו יחד כמה דקות',
  step3:   'הזמן את התלמידים לסרוק ולהצטרף!',
  /* ריקים = יורדים מהרשימה, והמספור נשאר רצוף. */
  /* אחרי הסריקה וההצטרפות — ההורים. הכפתור שמתחת פותח וואטסאפ
     עם ההודעה להורים (ui.dadWa) מוכנה, והר"ם בוחר למי לשלוח.
     ריק = השלב והכפתור יורדים. */
  step4:   'אחרי שהתלמידים סרקו - שלח הודעה להורים.',
  parBtn:  'שליחה להורים בוואטסאפ',
  stepsFoot: '',

  /* הסיפור. מסופר בגוף שלישי ובלי שמות — הוא נועד לומר מה
     קורה בכיתה, לא מי עשה אותו. ריק = לא מוצג. */
  storyH:  'סיפור מהשטח',
  /* המשפטים המודגשים הם שלושת הרגעים שבהם משהו השתנה, ולכן
     הם מודגשים ולא המשפטים שמסביבם. הסיפור נכתב כ-HTML —
     ראו את `draw` ב-tzevet.html. */
  story:   'בחופש הצעתי לתלמיד ללמוד גמרא. הוא הגיב במבט מאוכזב ' +
           'ומיואש ואמר: <b>״בוא נבחר משהו פחות כבד״</b>.<br><br>' +
           'כשניסינו ללמוד באמצעות הדף האינטראקטיבי, הוא נשאר ' +
           'ערני ועקב אחרי הלימוד. ואז, בלי שביקשתי - ' +
           '<b>הוא ביקש לקרוא בעצמו את הגמרא</b>.',

  /* מתחת לקוד הסריקה. ריק = הקוד מוצג בלי כיתוב. */
  qrCap:   'סרקו',
  /* הכפתור שמתחת לקוד: וואטסאפ עם קישור התלמידים (ui.linkWa).
     ריק = הכפתור יורד. */
  kidsWaBtn: 'שליחה לתלמידים בוואטסאפ',

  /* **ריק = הפרק אינו מוצג, וזו ברירת המחדל.** "למי זה טוב"
     הוא מכירה למי שעוד מתלבט אם להיכנס לתוכנית — והר"ם קיבל
     את העמוד מראש החטיבה שלו, כלומר הוא כבר בפנים. שלושת
     הכרטיסים דחפו למטה את הבקשה ואת הלוח, ומי שגלל דרכם
     הגיע אליהם בלי תאוצה. ממלאים כאן כדי להחזיר. */
  whoH:    '',
  ramH:    'למעביר שיעור',
  ramTxt:  'הכל מוכן מראש. התלמידים עוקבים אחרי כל משפט, ' +
           'ויש מצגת שמלווה את השיעור.',
  dadH:    'לאבות ובנים',
  dadTxt:  'האב לא צריך להכין את הדף. הוא פשוט יושב עם בנו, ' +
           'פעם בשבוע.',
  kidH:    'לתלמיד',
  kidTxt:  'האפליקציה זוכרת איפה עצר. היו לו חמש דקות? למד ' +
           'שלושה משפטים? בפעם הבאה הוא ממשיך מאותה נקודה.',

  kidsH:   'הצטרפות התלמידים',
  /* לא "נספר" אלא "יופיע": מספר הוא נתון, ושם בלוח הוא סיבה
     של הר"ם להסתכל שם שוב. */
  kidsTxt: 'כל מי שנרשם - יופיע בלוח הישיבתי',

  /* התגית מעל הלוח כשעוד לא הצטרף אף אחד.

     הלוח מוצג אז כשלד — הצורה האמיתית שלו, עם מקפים במקום
     מספרים — כדי שר"ם יראה מה יופיע לו בלי שנטען שום נתון.
     לוח לדוגמה עם מספרים היה משכנע יותר ליום אחד ועולה
     באמון ביום שהמספר האמיתי מגיע. */
  /* **שאלה ולא תווית.** "לוח הלימוד" היא מילה ריקה — היא
     מתארת רהיט, לא תוכן. הר"ם פותח את העמוד הזה כדי לדעת
     דבר אחד, ועכשיו הכותרת שואלת אותו בדיוק אותו. */
  brdH:    'מי מתלמידי הישיבה הצטרף',
  /* הכותרת של מי שאישר עדכונים. הלוח שלו אישי, ולכן גם
     השאלה. {ram} שמו, {cls} שכבה וכיתה. */
  brdMine: 'מי הצטרף מכיתתך',
  brdWho:  'התלמידים של הרב {ram} · {cls}',
  brdSkel: 'הלוח יציג את התלמידים שיצטרפו',

  /* {n} מספר המצטרפים, {inst} שם הישיבה. ריק = לא מוצג.

     ריק כברירת מחדל: הלוח המקוצר שמתחתיו אומר את אותו מספר
     בגדול ובפירוט, ושתי שורות שאומרות "13" זו אחרי זו נקראות
     כתקלה. השדה נשאר כדי שאפשר יהיה להחזיר אותו. */
  peers:   '',

  /* השורה בתחתית. `foot` הוא מה שלפני הקישור, ו-`footWa`
     הוא הקישור עצמו — הוא נפתח בוואטסאפ של הרכז, ומספרו נקרא
     מההגדרות שפורסמו ואינו יושב בריפו. */
  foot:    'שאלה? תובנה?',
  footWa:  'כתוב לרכז התוכנית',
  /* גיבוי למספר שבהגדרות. ריק = משתמשים במה שפורסם בהגדרות,
     וזה הרגיל. ממלאים כאן רק אם הקישור אינו מופיע. */
  waNum:   '',

  /* ============================================================
     הפנייה האישית לר"ם.
     ============================================================
     היא אינה עוד כרטיס בעמוד אלא **בקשה**, ולכן היא מרחפת
     ונפתחת למסך מלא. מה שנאמר בה אינו "תתקין אפליקציה" אלא
     מי הוא לתלמידים שלו — וההתקנה היא רק מה שמאפשר את זה.

     הכל נערך מהניהול: זה המלל הרגיש ביותר בתוכנית, והוא
     נאמר לאדם אחד שאיננו מכירים. */
  /* השורה שאחרי ההנחיות. "ועוד" מחבר אותה למה שקדם לה, כדי
     שתיקרא כהמשך של רצף ולא כפנייה חדשה. */
  askBar:  'ועוד - בקשה אישית אליך',
  /* **"לחץ" נאמר במפורש.** חץ בעיגול הוא סימן מוסכם למי שגדל
     על מסכים; הר"מים מבוגרים יותר, ומי שאינו בטוח שמשהו לחיץ
     פשוט אינו לוחץ. */
  askBarGo:'לחץ כאן',
  askH:    'רב ומחנך, אתה האבא הרוחני של תלמידיך',
  /* שתי פסקאות, ושורה ריקה ביניהן. הראשונה אומרת **למה** —
     לעודד, לתמוך, לתת מענה — והשנייה אומרת שהשליטה בידיו.
     בלי הראשונה זו בקשה להתקין אפליקציה. */
  askBody: 'אנחנו רוצים לאפשר לך להיות מעודכן בלימוד האישי שלהם, ' +
           'כדי שתוכל לעודד, לתמוך ולתת מענה במקום שבו צריך.\n' +
           'בנינו מערכת חכמה, שבה אתה בוחר מתי נוח לקבל עדכונים, ' +
           'וגם יכול לשלוח מילת עידוד לתלמידיך.',
  askGo:   'אני רוצה לקבל עדכונים',
  askLater:'לא עכשיו',

  /* שלב הפרטים. השאלה על שכבה וכיתה נשמעת כמו טופס, ולכן
     נאמר בפירוש למה שואלים — ובכבוד. */
  askWhoH: 'איך לפנות אליך?',
  askWhoB: '',
  askName: 'שם פרטי',
  askLast: 'שם משפחה',
  askClsH: 'כדי שנדע מי תלמידיך',
  askPhone: 'טלפון',
  askNext: 'ממשיכים',

  /* שלב ההתקנה */
  askInstH:'עכשיו נתקין את האפליקציה',
  /* ריק בכוונה: ההסבר למה כדאי נאמר בעמוד שלפני, ומי שכבר
     בתוך התהליך אינו צריך לשמוע אותו שוב. */
  askInstB:'נלווה אותך שלב אחר שלב.',
  askSkip: 'לא מצליח להתקין - לדווח ולסיים',
  /* למי שפתח את האייקון וחזר לאותו מסך. עד גרסה 8.37 אייקון
     שנוצר באייפון מעמוד הצוות לא נפתח כאפליקציה, ולכן המסך
     הזה חזר לנצח. מי שנתקע כך צריך להסיר ולהוסיף מחדש. */
  askAgain:'פתחתם את האייקון והגעתם שוב לכאן? הסירו אותו ממסך ' +
           'הטלפון והוסיפו שוב - הפעם הוא ייפתח כאפליקציה.',

  /* שלב ההתראות */
  askNoteH:'לאשר את העדכונים',
  askNoteB:'עדכון אחד על הלימוד של תלמידיך. בהמשך תוכל לקבוע ' +
           'בדיוק מתי - ותמיד אפשר לבטל.',
  askNoteGo:'כן, שיעדכנו אותי',

  /* ============================================================
     הפינה שלך — מה שנפתח אחרי שהתהליך הושלם.
     ============================================================
     שני דברים, ושניהם שלו: מתי הוא מקבל, ומה הוא שולח. זו
     הנקודה שבה המערכת מפסיקה להיות "אנחנו מודיעים לכם"
     והופכת לכלי שהצוות מחזיק ביד. */
  myH:      'הפינה שלך',
  myWhenH:  'מתי לעדכן אותך?',
  myWhenB:  'עדכון על הלימוד של תלמידיך. תמיד אפשר לשנות.',
  /* ============================================================
     הוא בונה את התזכורות, ולא בוחר מרשימה.
     ============================================================
     ארבע אפשרויות קבועות היו נוחות לבנייה ושגויות בשטח: ר"ם
     שהשיעור שלו בשמונה, ר"ם שרוצה גם בשישי וגם באמצע השבוע,
     ור"ם שמעדיף בערב — כולם קיבלו את מה שהתאים למישהו אחר. */
  myWhenNew:'תלמידים שלך כבר בפנים. מתי נוח לך לשמוע מה הם לומדים?',
  myWhenGo: 'בחירת מועד',
  myWhenMore:'הוספת מועד',
  myWhenDays:'באילו ימים',
  myWhenTime:'באיזו שעה',
  myWhenSave:'שמירה',
  myWhenCancel:'ביטול',
  myWhenOff:'לא צריך, אל תעדכנו אותי',
  myWhenOffNow:'אין תזכורות. הלוח כאן ממשיך להתעדכן בכל מקרה.',
  myWhenAll: 'כל יום',
  myWhenWeek:'ימי חול',
  myWhenNoDay:'צריך לבחור לפחות יום אחד.',
  myWhenDup: 'המועד הזה כבר קיים.',
  myWhenMax: 'זה כבר הרבה מועדים. אפשר להסיר אחד ולהוסיף אחר.',
  myWhenOk: 'נשמר',

  mySayH:   'מילה לתלמידים שלך',
  mySayB:   'תובנה מהדף, חיזוק לפני שבת, או מילה טובה. ' +
            'ההודעה תגיע אליהם כהתראה בטלפון.',
  mySayPh:  'מה תרצה לומר להם?',
  mySayGo:  'שליחה לתלמידים',
  mySayAsk: 'לשלוח את ההודעה?',
  mySaySent:'ההודעה נשלחה. היא תגיע לכל מי שאישר התראות.',
  mySayErr: 'לא הצלחתי לשלוח.',
  /* **נאמר מראש למי זה הולך.** מי ששולח בלי לדעת למי, שולח
     לחושך — וביום שההודעה תגיע למי שלא ציפה, זו תהיה אשמתנו. */
  mySayTo:  'ההודעה תגיע ל{n} מתלמידיך שהתקינו את האפליקציה.',
  mySayNone:'עוד אף אחד מתלמידיך לא התקין, ולכן אין למי לשלוח ' +
            'בינתיים. שלח להם את הקישור, וכאן זה ייפתח.',

  /* הסיום */
  askFinH: 'תודה רבה',
  askFinB: 'העדכונים יגיעו אליך. אפשר לסגור את המסך.'
};

/* ============================================================
   העדכון המתוזמן — מה שנשלח לר"ם במועד שהוא בחר.
   ============================================================
   הנוסח יושב כאן ולא בתוך השולח, כדי שיהיה ניתן לעריכה כמו
   כל מלל אחר בתוכנית.

   **המספרים הם שלו בלבד.** אין בעדכון השוואה לכיתה אחרת ולא
   ממוצע ישיבתי, וזו אינה השמטה: ר"ם של כיתה קטנה שרואה כיתה
   גדולה לצידו מקבל בעיקר את המסר שהוא נכשל, וזה בדיוק ההפך
   ממה שהעדכון בא לעשות.

   {cls} הכיתה · {n} כמה מתלמידיו באפליקציה · {done} כמה למדו
   את הדף · {daf} שם הדף · {parasha} הפרשה.
   ============================================================ */
/* ההזמנה לפינה האישית — ההתראה שמביאה את הצוות לשם.
   קצרה בכוונה: היא נקראת על מסך נעול, והשורה השנייה כבר
   נחתכת בחלק מהמכשירים. */
var PUSH_INVITE = {
  title: 'הפינה שלך בדף השבועי',
  body:  'נפתחה לך פינה אישית: מתי לקבל עדכון על תלמידיך, ' +
         'ואיך לשלוח להם מילה. לחיצה כאן פותחת אותה.'
};

/* ============================================================
   הבקשה האישית לראש החטיבה.
   ============================================================
   **אותו נוסח בדיוק של הר"ם**, ורק "תלמידיך" הופך ל"תלמידי
   החטיבה" — כי מי שעומד בראש חטיבה אינו מלמד כיתה אחת אלא
   אחראי על כולן. וגם: הוא אינו נשאל שכבה וכיתה, כי לשאלה
   הזו אין אצלו תשובה נכונה.

   כל הנוסח כאן ניתן לעריכה, כמו של הר"ם. `ask.js` מושך את
   המפתחות האלה דרך הפונקציה שהעמוד מוסר לו. */
var HEAD_ASK = {
  askBar:  'ועוד - בקשה אישית אליך',
  askBarGo:'לחץ כאן',
  /* שלושת התפקידים שיכולים למלא את המסך הזה — לא רק ראש
     חטיבה. הבורר שמציג אותם נפתח מעצמו מתחת לכותרת; הראשון
     ברשימה הוא ברירת המחדל, ומה שנבחר נכתב לעמודת "תפקיד"
     בגיליון במקום הקבוע שהיה שם. ראו `roleOptions` ב-index.html
     ו-`roleInit`/`roleNow` ב-ask.js. */
  roleYeshiva: 'ראש ישיבה',
  roleChativa: 'ראש חטיבה',
  roleRachez:  'רכז התוכנית',
  /* רב ומחנך — נשאל גם שכבה וכיתה (רשות), ובפירוט רואה קודם את
     התלמידים שלו. ראו `klassRole` ב-ask.js ו-`bdMine` ב-board.html. */
  roleRam:     'רב ומחנך',
  askPhone:    'טלפון',
  /* אותה פנייה חמה של המחנך, ובראשה שמו.
     ============================================================
     `{name}` הוא שם ראש החטיבה כפי שהוא רשום ברשימת המוסדות.
     כשאין שם — נשאר "ראש החטיבה," לבדו, ולא "הרב ," עם פסיק
     תלוי באוויר. ראו `headName()` ב-index.html. */
  /* בלי תפקיד בכותרת: היא נפתחת לראש ישיבה, לראש חטיבה ולרכז,
     והתפקיד נשאל בשלב הפרטים. */
  askH:    'שלום {name}',
  askBody: 'אנחנו רוצים לאפשר לך להיות מעודכן בלימוד האישי של ' +
           'תלמידי הישיבה, כדי שתוכל לעודד, לתמוך ולתת מענה ' +
           'במקום שבו צריך.\n' +
           'ועוד דבר: *בלחיצה אחת* תוכל לשלוח מילה לתלמידים - ' +
           'וכל אחד מהם יקבל אותה *אישית, עם השם שלו*.',
  askGo:   'אני רוצה לקבל עדכונים',
  askLater:'לא עכשיו',

  askWhoH: 'איך לפנות אליך?',
  askWhoB: '',
  askName: 'שם פרטי',
  askLast: 'שם משפחה',
  askNext: 'ממשיכים',

  askInstH:'עכשיו נתקין את האפליקציה',
  /* ריק בכוונה: ההסבר למה כדאי נאמר בעמוד שלפני, ומי שכבר
     בתוך התהליך אינו צריך לשמוע אותו שוב. */
  askInstB:'נלווה אותך שלב אחר שלב.',
  askSkip: 'לא מצליח להתקין - לדווח ולסיים',
  askAgain:'פתחתם את האייקון והגעתם שוב לכאן? הסירו אותו ממסך ' +
           'הטלפון והוסיפו שוב - הפעם הוא ייפתח כאפליקציה.',

  askNoteH:'לאשר את העדכונים',
  askNoteB:'עדכון על הלימוד בחטיבה. בהמשך תוכל לקבוע בדיוק מתי ' +
           '- ותמיד אפשר לבטל.',
  askNoteGo:'כן, שיעדכנו אותי',

  askFinH: 'תודה רבה',
  askFinB: 'העדכונים יגיעו אליך. אפשר לסגור את המסך.',

  /* ---- מילה לתלמידי הישיבה ----
     אותו מנגנון של הר"ם, והיקף אחר: הר"ם שולח לכיתה שלו,
     וראש החטיבה לכל מי שהצטרף בישיבה. **ההיקף נקבע בשרת**
     לפי קוד הגישה של המוסד ולא לפי מה שהמסך מבקש — ראו
     `fire=say` ב-apps-script.gs. */
  sayH:    'מילה לתלמידי הישיבה',
  sayB:    'אתם לוחצים פעם אחת - וכל תלמיד מקבל הודעה אישית, עם השם שלו.',
  sayPh:   'מה תרצה לומר להם?',
  sayGo:   'שליחה לתלמידים',
  sayAsk:  'לשלוח את ההודעה?',
  saySent: 'ההודעה נשלחה. היא תגיע לכל מי שאישר התראות.',
  sayErr:  'לא הצלחתי לשלוח.',
  sayEmpty:'אין מה לשלוח.',
  sayTo:   'עד {n} תלמידים - כל מי מהם שהתקין את האפליקציה.',
  /* --- למי: הפילוח. {daf} הדף של השבוע --- */
  sayWho:     'למי',
  saySegH:    'מי מהם',
  saySegDoneS:'סיימו',
  sayAudParS: 'הורים',
  sayMoreOn:  'פעיל',
  sayToH:     'נשלח אל:',
  sayToInst:  'רק למי שהתקין את האפליקציה.',
  saySegAll:  'כולם',
  saySegDone: 'סיימו את דף {daf}',
  saySegTodo: 'לא סיימו',
  saySegMid:  'התחילו ולא סיימו',
  saySegNone: 'עוד לא התחילו',
  sayMore:    'סינון נוסף',
  sayAudKids: 'תלמידים',
  /* שליחה לתלמיד ולהורה המחובר שלו — ביחד. */
  sayAudBoth: 'תלמיד + הורה',
  sayParNote: 'להורים שמחוברים לתלמידים בקבוצה הזו.',
  sayAudPar:  'להורים שלומדים עם הבנים',
  sayWayAll:  'כל דרכי הלימוד',
  sayWaySelf: 'לומדים לבד',
  sayWayChav: 'לומדים בחבורה',
  sayWayDad:  'לומדים עם אבא',
  sayGrAll:   'כל השכבות',
  sayGrOne:   'שכבה {g}',
  /* --- הנוסחים שהרכז הכין בניהול, לפי הקבוצה שנבחרה --- */
  sayTmplH:   'נוסחים מוכנים - לחיצה מעתיקה לתיבה',
  /* --- הפנייה, החתימה והתצוגה --- */
  sayPer:     'לפתוח בשם הפרטי של כל תלמיד',
  saySigL:    'חתימה',
  sayPvH:     'כך זה ייראה בטלפון:',
  sayPvName:  'יונתן',
  sayPvNameP: 'דוד',
  sayPvEmpty: 'כאן יופיע מה שתכתבו.',
  /* --- אחרי השליחה --- */
  sayLogH:    'מה ששלחתם מכאן',
  /* --- "ישר כוח" לתלמיד אחד, מתוך הפירוט (board.html) ---
     {first} שמו הפרטי · {inst} הישיבה */
  kudoBtn:   'ישר כוח ✉',
  kudoPh:    'מה תרצו לומר לו?',
  kudoGo:    'שליחה ל{first}',
  /* לא "נשלח": השרת רק קיבל את הבקשה והעביר אותה לשליחה. מה
     שקרה אחר כך — ביומן ההודעות בניהול. */
  kudoQueued: '⏳ הועבר לשליחה',
  kudoWa:     'וואטסאפ',
  kudoWaPar:  'וואטסאפ להורה',
  kudoNote:  'יגיע אליו כהתראה אישית, אם התקין את האפליקציה.',
  kudoErr:   'לא הצלחתי לשלוח.',
  kudoAsk:   'לשלוח עכשיו את ההודעה ל{name}?',
  /* כשיש הורה מחובר — למי מהם. */
  /* וואטסאפ מהלוח של הרכז, למי שאין לו התראות. {name} שם פרטי ·
     {sig} החתימה · {link} העמוד "איך מחזירים את ההתראות". */
  waMsg:     '{name}, שלום! כאן {sig} מהדף השבועי.\n\nכדי לקבל מאיתנו עדכונים ישר לטלפון - ' +
             'כך מאשרים את ההתראות (או משחררים חסימה): {link}',
  /* הלוח של הרכז, בסינון 🔕: כפתור אחד שעובר על הרשימה — כל לחיצה
     פותחת וואטסאפ לתלמיד הבא שעוד לא קיבל תזכורת השבוע.
     {name} שמו · {n} כמה נותרו. */
  remNext:   'תזכורת בוואטסאפ ל{name} · נותרו {n}',
  remDone:   'כולם עם טלפון קיבלו תזכורת השבוע.',
  /* תלמיד שלמד בעמדת הלימוד ועוד לא התקין: התגית בלוח, הסינון,
     והוואטסאפ עם קישור ההצטרפות. {name} {sig} {link} */
  noDevTag:  'לא התקין',
  noDevF:    'לא התקינו',
  waInstall: '{name}, שלום! כאן {sig}.\n\nלמדת איתנו את הדף בשיעור - והוא כבר ' +
             'רשום לך. כדי לראות אותו ולהמשיך מהטלפון, מצטרפים כאן (דקה אחת): {link}',
  /* הלוח של הצוות: הודעה אחת לקבוצת הכיתה, בלי שמות. {link} העמוד
     "איך מפעילים עדכונים". */
  hitGrpH:   'יש תלמידים שעוד לא מקבלים עדכונים?',
  hitGrpBtn: 'הודעה לקבוצת הכיתה: איך מפעילים עדכונים',
  hitGrpMsg: 'מי שעוד לא מקבל עדכונים מהדף השבועי - כך מפעילים (דקה אחת): {link}',
  kudoToK:   'לתלמיד',
  kudoToP:   'להורה',
  kudoToB:   'לשניהם',
  kudoSig:   'צוות {inst}',
  sayNone: 'עוד אף תלמיד בישיבה לא התקין את האפליקציה, ולכן ' +
           'אין למי לשלוח. הקישור שלמעלה הוא מה שמביא אותם.'
};

/* ============================================================
   הבקשה האישית — המלל שאינו תלוי בתפקיד.
   ============================================================
   `TZEVET` ו-`HEAD_ASK` נושאים את הפנייה עצמה: לר"ם בלשון שלו,
   לראש החטיבה בלשון שלו. אבל המסגרת — "שלב 2 מתוך 3", "לא
   עכשיו", "סגירה", הודעות השגיאה — זהה לשניהם, וכפילות שלה
   פירושה לערוך פעמיים ולגלות את ההבדל רק בשטח.

   עד עכשיו כל אלה היו כתובים בתוך `ask.js`, ולכן לא היו קיימים
   בניהול כלל: שינוי מילה חייב מתכנת. כאן הם נוסח ככל נוסח אחר.
   ============================================================ */
var ASK_UI = {
  step:     'שלב {n} מתוך 3',
  doneApp:  'האפליקציה על מסך הבית',
  doneSkip: 'ממשיכים בלי התקנה',

  clsLabel: 'שכבה וכיתה',
  roleLbl:  'התפקיד שלך בישיבה',
  errFirst: 'צריך שם פרטי.',
  errLast:  'צריך שם משפחה.',
  errClass: 'צריך שכבה וכיתה - כדי שנדע מי תלמידיך.',
  /* ראש מוסד ור"ם: בטלפון הרכז מאמת אותו לפני שנפתחים השמות. */
  errPhone: 'צריך מספר טלפון - בו נאמת את זהותך.',
  errSave:  'לא הצלחתי להשלים: {err}. אפשר לנסות שוב.',

  /* "אפליקציה" ולא "וואטסאפ": הזיהוי מוצא סימנים של דפדפן מוטמע
     (גם פייסבוק ואינסטגרם), ולא את וואטסאפ עצמו. */
  inAppH:   'נראה שהקישור פתוח בתוך אפליקציה',
  inAppB:   'מכאן אי אפשר להוסיף למסך הבית.',
  inAppIos: 'לחצו על כפתור השיתוף שלמטה ובחרו "פתיחה בספארי".',
  inAppNot: 'לחצו על שלוש הנקודות שלמעלה ובחרו "פתיחה בדפדפן".',
  /* מסגרת וואטסאפ — בראש מסך ההתקנה, מעל ההוראות. ראו `waBox`
     ב-getapp.js. אנדרואיד בלבד: הכפתור הוא openGo (פותח את
     כרום), ו-waBoxGo הוא קישור ההעתקה הקטן שלידו. */
  /* כשהדף נראה כמו כרום — אולי כרום, אולי החלון של וואטסאפ. */
  waBoxT:    'פתחתם מוואטסאפ?',
  /* "הכי טוב" ו"עלולה להיחסם" — כדי שמי שקופצת לו הודעת חסימה
     יבין מה קרה. */
  waBoxB:    'ההתקנה עובדת הכי טוב בכרום. בדפדפן אחר היא עלולה להיחסם',
  /* כשזוהה דפדפן אחר בוודאות (סמסונג, אדג'...). */
  waBoxOT:   'ההתקנה עובדת הכי טוב בכרום',
  waBoxOB:   'בדפדפן אחר היא עלולה להיחסם',
  /* בדפדפן של סמסונג — למה דווקא כרום. */
  waBoxSamB: 'בדפדפן של סמסונג הטלפון חוסם את ההתקנה. פתחו בכרום - זה לוקח שנייה.',
  waBoxGo:   'העתקת הקישור',
  waBoxOk:   'הועתק ✓ עכשיו פותחים את הדפדפן ומדביקים',
  /* הכפתור שבאמת מעביר — באנדרואיד בלבד. ראו `APPX.toBrowser`. */
  openGo:   'פתיחה בכרום',
  /* אותו כפתור בעמוד ההצטרפות — הנחיה ולא שאלה, ובלי כותרת מעליו.
     הלחיצה מעבירה לכרום, ושם רצה הדגמת ההתקנה. ראו `watchFrame`. */
  watchGo:  'צפו בתהליך ההתקנה',

  /* ---- כרום או פיירפוקס באייפון ----
     הם דפדפנים אמיתיים, ולכן אסור לומר להם "אתם בתוך
     וואטסאפ". הם פשוט אינם יכולים להוסיף למסך הבית: באייפון
     רק ספארי יכול. */
  iosOthH:  'באייפון רק ספארי מוסיף למסך הבית',
  iosOthB:  'פתחו את הכתובת הזו בספארי, ומשם נמשיך.',

  /* ============================================================
     ההתקנה אושרה ולא קרתה.
     ============================================================
     "הכל סומן v — ואז חיפשתי את האייקון ולא מצאתי." בשני
     מכשירי סמסונג בשטח Play Protect חסם את ההתקנה שנוצרה
     מדפדפן סמסונג. החבילה שנחסמת נוצרת על ידי הדפדפן, ולכן
     דפדפן אחר פותר את זה.
     ============================================================ */
  blockH:   'ההתקנה לא הושלמה',
  blockB:   'לא נוצר אייקון על מסך הבית. יש דפדפנים שחוסמים את ' +
            'ההתקנה הזו - בכרום היא עוברת.',
  addedH:   'האפליקציה כבר נוספה. <b>פתחו את האייקון</b> מהמסך של הטלפון, ומשם נמשיך.',
  instBtn:  'התקנת האפליקציה',

  noteOff:  'ההתראות חסומות במכשיר הזה. אפשר לפתוח אותן {how}, ואז לחזור לכאן.',
  helpH:    'נחזור אליך',
  helpB:    'רכז התוכנית יחזור אליך ויעזור לך להשלים את ההתקנה. '
            + 'אין צורך לעשות דבר נוסף.',
  errDenied:'האישור נדחה. בלי אישור אי אפשר לשלוח עדכון.',
  errNoPerm:'לא התקבל אישור. אפשר לנסות שוב.',
  busy:     'רגע…',
  close:    'סגירה',
  title:    'הרב {name}',
  /* אותה שורה, כשהפונה היא אישה. */
  titleF:   '{name}'
};

/* ============================================================
   הפנייה למנהלת חטיבה.
   ============================================================
   **רק מה ששונה.** כל מפתח שאינו כאן נלקח מ-`HEAD_ASK`, ולכן
   שינוי ניסוח שאינו נוגע למין נעשה פעם אחת ומשרת את שניהם.
   עותק מלא היה נפרד מהמקור בשקט ביום שמישהו מתקן אחד מהם.

   מסומן ברשימת המוסדות ב-`fem:true`.
   ============================================================ */
var HEAD_ASK_F = {
  askBarGo:'לחצי כאן',
  askH:    'שלום {name}',
  askBody: 'אנחנו רוצים לאפשר לך להיות מעודכנת בלימוד האישי של ' +
           'תלמידי הישיבה, כדי שתוכלי לעודד, לתמוך ולתת מענה ' +
           'במקום שבו צריך.\n' +
           'ועוד דבר: *בלחיצה אחת* תוכלי לשלוח מילה לתלמידים - ' +
           'וכל אחד מהם יקבל אותה *אישית, עם השם שלו*.',
  askSkip: 'לא מצליחה להתקין - לדווח ולסיים',
  askNoteB:'עדכון על הלימוד בחטיבה. בהמשך תוכלי לקבוע בדיוק מתי ' +
           '- ותמיד אפשר לבטל.',
  sayB:    'את לוחצת פעם אחת - וכל תלמיד מקבל הודעה אישית, עם השם שלו.'
};

/* ============================================================
   מדריך ההתקנה המאויר.
   ============================================================
   "אני חושש שאנשים נבהלים כשהם רואים את כל ההנחיות. המון מלל.
   במקום להגיד תלחץ על זה ואז על זה ואז על זה — מדריך של כל
   שלב."

   שלושה סעיפים במסך אחד הם רשימה שסורקים, ואדם שסרק אותה קלט
   את המילה "שיתוף", עשה צעד אחד, ושלח את הקישור לעצמו
   בוואטסאפ. מסך אחד = פעולה אחת = ציור אחד.

   **ולכל מכשיר מסלול משלו.** אפל הזיזה את כפתור השיתוף
   ב-iOS 26, ולכן יש שני מסלולי אייפון; אנדרואיד הוא סיפור
   אחר לגמרי. הנוסח כאן, והציורים ב-`guide.js`.
   ============================================================ */
var GUIDE = {
  /* השלבים כולם זה מתחת לזה, כל אחד עם מספר בעיגול (ראו draw
     ב-guide.js), וזו השורה שמעליהם. קצרה בכוונה — משפט ארוך
     מדלגים עליו. */
  intro: 'אלו שלבי ההתקנה - צפו עד הסוף, ורק אז פתחו את התפריט:',
  fin:   'סיימתי',
  /* בעמוד ההצטרפות השלבים מתחלפים מעצמם (ראו drawPlay ב-guide.js),
     ובסוף — הכפתור שמריץ אותם מההתחלה. */
  again: 'הצג שוב',
  /* השורה שמעל ההדגמה, ושני החצים של המד (לקוראי מסך). */
  playIntro: 'אלו שלבי ההתקנה - צפו:',
  /* ומי שלחץ "צפו בתהליך ההתקנה" — כבר יודע מה הוא רואה. */
  playGo: 'צפו:',
  /* מסלול הגלילה (בריף 28.10): הכותרת בשתי שורות — {n} הוא מספר
     השלבים במסלול של המכשיר, במילים מתוך trailNum (לפי הסדר: 1,2,3…).
     שורת המשנה היא `intro`, והכפתור בסוף — `fin`. */
  trailT1: '{n} לחיצות',
  trailT2: 'וזה מותקן',
  trailNum: 'אחת,שתיים,שלוש,ארבע,חמש,שש,שבע,שמונה',
  back:  'השלב הקודם',
  fwd:   'השלב הבא',
  /* היציאה למי שנתקע. אותה דלת של שלב ההתקנה. */

  /* ============================================================
     אייפון — מסלול אחד, ומתחיל בשלוש הנקודות.
     ============================================================
     הקישור מגיע בוואטסאפ ונפתח בדפדפן שבתוכו, ושם הסרגל הוא
     של וואטסאפ: שלוש נקודות בצד שמאל, בכל מכשיר ובכל גרסה.
     ראו את ההסבר המלא ב-guide.js.
     ============================================================ */
  n1:    'לחצו על שלוש הנקודות שבסרגל שלמטה',
  n2:    'בחרו "שיתוף" - השורה הראשונה',

  /* ============================================================
     **השלב שדילגנו עליו.**
     ============================================================
     גיליון השיתוף נפתח חלקית. "הוספה למסך הבית" יושבת בתחתית
     הרשימה המלאה, ואי אפשר להגיע אליה לפני שפורסים אותו —
     וזה בדיוק המקום שבו נתקעים בלי לדעת למה.
     ============================================================ */
  s2e:   'לחצו על החץ שפורס את הרשימה',
  s3:    'גללו למטה, ובחרו "הוספה למסך הבית"',
  s4:    'לחצו "הוספה" - הכפתור הכחול',
  s5:    'צאו מהדפדפן ולחצו על האייקון החדש',

  /* ---- אנדרואיד ---- */
  a1:    'לחצו על שלוש הנקודות שבפינת הדפדפן',
  a2:    'בחרו "התקנת אפליקציה"',
  a3:    'אשרו "התקן"',

  /* ---- פיירפוקס (אנדרואיד) ---- */
  f1:    'לחצו על שלוש הנקודות שבפינת הדפדפן',
  f2:    'לחצו על החץ שליד "עוד"',
  f3:    'בחרו "הוספת יישומון למסך הבית"',
  f4:    'לחצו "הוסף"',

  /* ---- סמסונג — "הוסף דף ל-" ← "מסך הבית" (בריף 25.10) ---- */
  sm1:   'פתחו את התפריט של הדפדפן - שלושת הקווים ☰',
  sm2:   'בחרו "הוסף דף ל-"',
  sm3:   'בחרו "מסך הבית"',
  sm4:   'לחצו "הוסף"',
  sm5:   'צאו מהדפדפן ולחצו על האייקון החדש',

  /* ---- אופרה — "הוסף אל…" ← "מסך הבית" ---- */
  op1:   'לחצו על שלוש הנקודות שליד שורת הכתובת',
  op2:   'בחרו "הוסף אל..."',
  op3:   'בחרו "מסך הבית"',
  op4:   'לחצו "הוסף"',
  op5:   'ושוב "הוסף"',
  op6:   'צאו מהדפדפן ולחצו על האייקון החדש',

  /* ---- ומי שלא רואה את מה שמצויר ---- */
  help:  'לא רואה את זה אצלך?',
  helpB: 'אפשר לדלג, ורכז התוכנית יחזור אליך ויעזור.'
};

/* ============================================================
   אזור הניהול האישי.
   ============================================================
   "עד עכשיו ערבבנו את הכל — במסך הראשי יופיע לוח וכל מיני
   דברים כאלה, הכל כאילו מופיע ביחד."

   **שתי חוויות, ולא אחת.** האפליקציה היא מה שכולם רואים:
   לוח התוכנית, מה התלמידים מקבלים, ומי ברשת. הניהול הוא מה
   שיש רק למי שהצטרף — ושלושת הדברים שלו יושבים במקום אחד
   ולא מפוזרים בין מסכים.

   אותו אזור, אותו שם, ואותם שלושה דברים — לראש החטיבה
   בעמוד הראשי, ולר"ם בעמוד הצוות.
   ============================================================ */
/* ============================================================
   שלוש דרכי הלימוד — הכיתוב.
   ============================================================
   המפתחות עצמם ('אבות ובנים' וכו') הם מה שכתוב בגיליון ואינם
   נוסח. מה שכאן הוא מה שרואים על המסך, ולכן הוא נערך.
   ============================================================ */
var WAYS_T = {
  dad:   'אבות ובנים',
  group: 'לומד בחבורה',
  solo:  'לומד לבד',
  none:  'לא צוין'
};

/* ============================================================
   המסע — מלווה בתוך האפליקציה האמיתית.
   ============================================================
   "להעביר אותם מסע בתוך האפליקציה האמיתית, ואז הכי פשוט
   בעולם — מדריך שמסיע אותך ואומר לך למה ללחוץ ברחל בתך
   הקטנה."

   **רצועה שתופסת מקום, ולא באנר מרחף.** פס שמרחף מעל התוכן
   עלול לכסות בדיוק את הכפתור שמדברים עליו. הרצועה כאן דוחפת
   את העמוד למטה, ולכן היא פיזית אינה יכולה להסתיר דבר.

   **ושני סוגי שלבים.** משימה נגמרת כשהיא באמת נעשתה — נרשם,
   שלח, התקין — ולא כשנלחץ כפתור מסוים; כפתור שיזוז מחר לא
   ישבור את המסע. היכרות נגמרת כשהוא אומר שסיים להסתכל.

   `{n}` — השלב הנוכחי · `{all}` — הסך הכול.
   ============================================================ */
var TRIP = {
  /* ---- הרצועה ---- */
  of:      'שלב {n} מתוך {all}',
  next:    'הבא',
  quit:    'סיום המסע',
  quitAsk: 'לסיים את המסע?',

  /* ---- חזרה באמצע ----
     בלי מספרי שלבים: "אדם לא זוכר מספרי שלבים". השאלה היא
     בין להמשיך מהמקום שבו עצר לבין להתחיל מההתחלה. */
  backH:   'חזרתם למסע',
  backB:   'להמשיך מהמקום שעצרתם, או להתחיל מההתחלה?',
  backGo:  'להמשיך מכאן',
  backNew: 'להתחיל מההתחלה',

  /* ============================================================
     שלושת הראשונים — משימות. פרקטי, ובלי הקדמות.
     ============================================================ */
  s1:      'לחצו כאן כדי להצטרף',
  /* בלי שורת הסבר: בשלב הזה עוד לא ממלאים שום פרט — לא שם
     הישיבה ולא כמות תלמידים — זה רק מגיע בשלב הבא (s1f), וזו
     בדיוק הייתה הטעות שהייתה כאן. */
  s1b:     '',

  /* שלב הביניים שנשכח: הטופס עצמו. בלעדיו ההוראה הבאה
     הצביעה על כפתור שעוד לא היה על המסך. */
  s1f:     'מלאו את הפרטים ושלחו',
  s1fb:    'ישיבה, מסכת, וכמה גמרות אם תרצו - ואז הכפתור הירוק.',

  s3:      'ונתקין על הטלפון',
  s3b:     'לחצו על "אני רוצה לקבל עדכונים" - משם נלווה אתכם שלב אחר שלב.',
  /* ברגע שהאשף נפתח, הכפתור שהרצועה הצביעה עליו כבר מאחוריו.
     מכאן ההוראות באות מהאשף עצמו, והרצועה רק מפנה אליו. */
  s3busy:  'עקבו אחרי ההוראות שלמטה',
  s3busyB: 'אנחנו כאן - נחזור לדבר איתכם ברגע שההתקנה תסתיים.',
  /* האשף נסגר והעדכונים כבויים — נשאר כפתור אחד, והרצועה מצביעה עליו. */
  s3off:   'נשאר רק להפעיל עדכונים',
  s3offB:  'לחצו על "הפעלת עדכונים" - משם נלווה אתכם עד הסוף.',
  /* הרגע שבו החלק שדורש ממנו נגמר. */
  s3done:  'הצלחתם!',
  s3doneB: 'האפליקציה על הטלפון שלכם, והעדכונים פעילים. נשארה בדיקה אחת.',

  /* ============================================================
     הבדיקה האחרונה, ובה נגמר המדריך.
     ============================================================
     "ברגע שהוא קיבל עדכונים אין יותר קשב מזה. נעצור בזה."

     ומה שנשאר הוא לוודא שההתראה באמת קופצת אצלו — זה הערוץ
     שכל ההמשך יגיע דרכו, ועדיף לגלות עכשיו שהוא שבור ולא
     בעוד חודש. ההמשך יישלח כהתראה, כשיהיה.
     ============================================================ */
  s4:      'בדיקה אחרונה - התראות',
  s4b:     'לחצו, ותוך רגע תקפוץ לכם התראה. כך נדע שהערוץ פתוח.',
  s4go:    'בדיקת התראות',
  /* אחרי הלחיצה */
  s4ask:   'קיבלתם התראה?',
  s4askB:  'היא אמורה לקפוץ עכשיו. אם הטלפון על שקט - בדקו במסך הנעילה.',
  s4yes:   'כן, קיבלתי',
  s4no:    'לא הגיעה',
  /* מה שנאמר למי שלא קיבל */
  s4bad:   'דיווחנו לרכז',
  s4badB:  'רכז התוכנית יהיה איתך בקשר ויעזור לסדר את זה.',
  /* וכשלא הצלחנו לדווח בעצמנו */
  s4hand:  'לא הצלחנו לדווח',
  s4handB: 'שלחו הודעה לרכז התוכנית, והוא יסדר את זה איתכם.',
  s4wa:    'הודעה לרכז',
  s4err:   'הדפדפן הזה לא הצליח להקפיץ התראה.',
  /* ============================================================
     הסוף — חוויית הצלחה, ואז מה שאפשר לעשות. בלי ציווי.
     ============================================================
     "אל תיתן לו ציווי 'עכשיו שלח'... להגיד לו קודם כל חוויית
     הצלחה, וכעת ניתן לשלוח." הרצועה מצביעה על כרטיס השליחה
     באזור הניהול (`#my-share`). */
  s5:      'הכול מוכן!',
  s5b:     'מכאן אפשר לשלוח את הקישור לר"מים, לתלמידים ולהורים - וכל מי שיצטרף יופיע אצלך בלוח.',
  finGo:   'לסיום'
};

var PANEL = {
  btn:     'אזור הניהול האישי',
  btnSub:  'הלוח, ההודעות והעדכונים שלך',
  title:   'אזור הניהול האישי',
  brdH:    'הלוח',
  brdSub:  'מי הצטרף אצלך, וכמה למדו השבוע.',
  sayH:    'מילה לתלמידים',
  saySub:  'הודעה אישית שתגיע לכל מי שהתקין.',
  noteH:   'עדכונים',
  /* הצנועה מבין השלוש, ולכן אחרונה. */
  noteOn:  'העדכונים פעילים במכשיר הזה.',
  noteOff: 'העדכונים כבויים כרגע.',
  noteSub: 'כך תדע מתי תלמידים מצטרפים ומתי הם לומדים.',
  noteGo:  'הפעלת עדכונים',
  back:    'חזרה',
  /* עד שהרכז מאמת — במקום השמות וההודעה לתלמידים. */
  waitH:   'בקרוב יופיעו כאן כל התלמידים',
  /* --- נוכחות בשיעור (attHtml): הכפתור, וההסבר בפעם הראשונה --- */
  attBtn:   '✓ נוכחות בשיעור',
  attSub:   'פותחים בתחילת השיעור - אתם מסמנים, או שהתלמידים מסמנים את עצמם.',
  attLoad:  'טוען את רשימת התלמידים…',
  attNone:  'עוד לא הועלתה רשימת תלמידים לישיבה שלכם. רכז התוכנית יעלה אותה בקרוב.',
  attFail:  'לא הצלחנו לטעון את הרשימה. בדקו שיש חיבור לרשת ונסו שוב.',
  /* "כתוב יפה שבקרוב הוא יקבל עדכון." המסך בודק בעצמו כל חצי
     דקה, ולכן אין כפתור רענון. */
  waitB:   'ותוכל לשלוח להם הודעות. רכז התוכנית מאשר אותך בקרוב - ' +
           'ברגע שיאשר, המסך יתעדכן כאן מעצמו ותקבל על כך הודעה.',
  waitPh:  'כדי שנאמת - מה מספר הטלפון שלך?',
  waitGo:  'שליחה',
  waitOk:  'תודה. נחזור אליך בוואטסאפ.',
  /* ---- מי שננעל: שתי לחיצות בלבד (lock.js). הפרטים — רק באישור
     שאחרי "תלמיד", כי משם אין חזרה לאזור הצוות. ---- */
  lockQ:     'אתה איש צוות או תלמיד?',
  lockStaff: 'איש צוות',
  lockKid:   'תלמיד',
  lockKidOk: 'לעבור למסך התלמיד?\nהמכשיר הזה יפתח מעכשיו את מסך התלמיד, ולא את אזור הצוות.',
  lockSkip:  'דילוג',
  lockFail:  'לא הצלחנו לשלוח. בדקו שיש חיבור לרשת ונסו שוב.',
  /* ר"ם שהכיתה שלו לא ידועה — בוחר אותה במסך החסימה (LOCK.limHtml). */
  limH:      'באיזו כיתה אתה מלמד?',
  limG:      'שכבה',
  limC:      'כיתה',
  limGo:     'זו הכיתה שלי',
  limNeed:   'בחרו שכבה וכיתה.',
  limFail:   'לא נשמר. בדקו שיש חיבור לרשת ונסו שוב.',
  /* ---- שליחת הקישור — תמיד באזור, והשלב האחרון של המסע ---- */
  shrH:       'שליחת הקישור',
  shrB:       'כל מי שיצטרף יופיע אצלך בלוח.',
  shrKids:    'שליחה לתלמידים',
  shrKidsSub: 'הקישור להצטרפות - לקבוצות הכיתות',
  shrPar:     'שליחה להורים',
  shrParSub:  'הזמנה ללמוד יחד עם הבן',
  shrRam:     'שליחה לר"מים',
  shrRamSub:  'עמוד הצוות והלוח - לא לתלמידים',
  /* ---- ארגז הכלים (8.99.746) — בעמוד הצוות, באזור האישי ---- */
  tbH:        'ארגז כלים',
  tbAlon:     'העלון השבועי',
  tbRaf:      'בצע הגרלה',
  tbRafNote:  'כלי לביצוע הגרלות פנימיות בישיבה - התוכנית לא מחלקת פרסים על הגרלות אלה.',
  tbTav:      'טבלת למידה להדפסה'
};


var DIGEST = {
  title:  '{cls} · הדף השבועי',
  /* באמצע השבוע — כמה למדו עד עכשיו */
  some:   '{done} מתוך {n} מתלמידי {cls} למדו את דף {daf}.',
  /* אף אחד עדיין. נאמר כעובדה ובלי נזיפה — הוא יודע לבד מה
     לעשות עם זה, ומשפט מאשים בשבע בבוקר פשוט נמחק. */
  none:   'עוד אף אחד מתלמידי {cls} לא למד את דף {daf} השבוע.',
  all:    'כל {n} תלמידי {cls} למדו את דף {daf}. ישר כוח.',
  /* מוצאי שבת — שבוע חדש נפתח, ואין עדיין מה לספור */
  fresh:  'שבוע חדש: פרשת {parasha}, דף {daf}. {n} מתלמידי {cls} באפליקציה.',
  /* מי שעוד אין לו תלמידים באפליקציה אינו מקבל מספרים ריקים */
  empty:  'עוד אף אחד מתלמידי {cls} לא הצטרף. שלח להם את הקישור מעמוד הצוות.',

  /* ============================================================
     "כמה מכיתתך הצטרפו" — ההודעה שהרכז שולח ביד.
     ============================================================
     היא יוצאת כשתלמידים כבר מתחילים להיכנס, ולכן היא גם
     הרגע הנכון לשאול את הר"ם מתי נוח לו לקבל עדכונים:
     עכשיו יש לו על מי. `joinedAsk` מתווסף רק למי שעוד לא
     קבע — מי שכבר קבע אינו נשאל שוב. */
  joinedT:   '{n} מתלמידיך כבר בפנים',
  joined:    '{n} מתלמידי {cls} הצטרפו לדף השבועי.',
  joinedAsk: 'לחיצה כאן - ותוכל לקבוע מתי לקבל עדכונים עליהם.'
};

var INFO = {
  title: 'פרטים',
  lead:  '',

  /* --- פרטיות --- */
  privH: 'פרטיות',
  priv:  'בהרשמה נאספים שם פרטי, שם משפחה, ישיבה, שכבה וטלפון - ' +
         'ושל הורה שמצטרף, שמו וטלפונו.\n' +
         'הצוות של כל מוסד רואה בלוח שלו את <b>השמות המלאים של ' +
         'המשתתפים ואת קצב הלימוד שלהם</b>, ורק של המוסד שלו.\n' +
         'בפרסומי התוכנית מתפרסמים שמות של זוכים בהגרלה ושל ' +
         'משתתפים מצטיינים.\n' +
         '<b>מספרי הטלפון אינם מוצגים לאיש</b> מלבד רכז התוכנית, ' +
         'והם משמשים לעדכון ההורים ולהודעה לזוכים.\n' +
         '<b>ההתקדמות בלימוד</b> - איזה דף נלמד, ועד היכן - נשמרת ' +
         'בגיליון התוכנית, והצוות של המוסד רואה אותה בלוח שלו.\n' +
         'הדפים שהורדתם והעדפות התצוגה נשמרים <b>על המכשיר שלכם ' +
         'בלבד</b>, ואינם נשלחים לשום מקום.\n' +
         'הפרטים נשמרים בגיליון Google של התוכנית, ומנוהלים דרך ' +
         'Google Apps Script בחשבון של רכז התוכנית. <b>האפליקציה אינה ' +
         'מבקשת גישה לחשבון Google שלכם</b>, ואינה קוראת ממנו דבר.\n' +
         'אין באפליקציה פרסומות, אין כלי מדידה או מעקב, ואין ' +
         'העברת פרטים לגורם מסחרי כלשהו.\n' +
         'אפשר לבקש מרכז התוכנית לעיין בפרטים, לתקן אותם, להסיר ' +
         'אותם, או לבקש ששם לא יפורסם - וזה ייעשה.',

  /* --- נגישות · תמצית וקישור. ההצהרה המלאה עומדת בפני עצמה --- */
  a11yH: 'נגישות',
  a11y:  'האתר נבנה ונבדק לפי תקן ישראלי ת"י 5568 ברמה AA.',
  a11yGo:'להצהרת הנגישות המלאה',
  /* דרישה של Google Play — קישור לעמוד בקשת המחיקה (8.99.581). */
  delGo: 'בקשה למחיקת החשבון והפרטים',

  /* --- זכויות --- */
  credH: 'זכויות',
  cred:  'התוכנית הזו נשענת על עבודתם של אחרים, וזה המקום לומר תודה.',

  gemH:    'דפי הגמרא',
  gem:     '\u00a9 הוצאת ח. וגשל בע"מ',
  gemNote: 'הדפים בשימוש ברשות ההוצאה, ובתודה.',
  gemBuy:  'לרכישת הגמרא',
  gemUrl:  'https://www.vagshalbooks.co.il/',

  chavH:    'פירוש חברותא',
  chav:     '\u00a9 הרב יעקב שולביץ שליט"א',
  chavNote: 'מופץ ברישיון CC BY-NC-SA 2.5 \u2014 בייחוס, לשימוש שאינו ' +
            'מסחרי, ובשיתוף זהה.',

  /* הביאור של הרכז. ריק = הכרטיס אינו מוצג כלל. ביום שהביאור
     יעלה, ממלאים כאן בניהול ובלי גרסה חדשה. */
  ownH:    '',
  ownLine: '',
  own:     '',

  dafH:    'הדף האינטראקטיבי',
  dafLine: '\u00a9 אחיאסף פנש',
  daf:     'פותח ביוזמה אישית של אחיאסף פנש, בזמנו הפנוי. ' +
           'הפרויקט נועד לזכות את הרבים ולקרב כל יהודי החפץ בכך ' +
           'ללימוד גמרא, ובמסגרת זו הועמד לרשות תוכנית "הדף ' +
           'השבועי" של רשת ישיבות בני עקיבא.',

  /* --- גרסה. הדבר הראשון ששואלים כשמשהו לא עובד --- */
  verH:  'גרסה',
  verBy: ''
};

/* ------------------------------------------------------------
   המדריך — הסיור שנפתח בכניסה הראשונה.

   הוא נכתב לראש חטיבה ולרכז, ולא לתלמיד: תלמיד נכנס דרך קישור
   ההצטרפות, שיש לו מסך פתיחה משלו.

   הטון הוא העיקר כאן. מי שמקבל **כלי** מרגיש מתנה; מי שמקבל
   **תחליף** מרגיש ביקורת. לכן המסך הראשון אומר במפורש שלימוד
   עם גמרות פתוחות ובלי מסך הוא דרך טובה, ורק אחר כך מראים מה
   יש כאן.
   ------------------------------------------------------------ */
var TOUR = {
  open:   'מדריך',
  openSub:'סיור קצר באפליקציה',
  skip:   'לא עכשיו',
  next:   'הלאה',
  start:  'בואו נתחיל',
  done:   'סיימנו',
  where:  'למצוא שוב - הכפתור "מדריך" בתחתית העמוד.',

  /* --- ההזמנה. מרחפת למטה כמה שניות אחרי שנכנסים, ואינה
         חוסמת דבר. מי שלא רוצה — ממשיך לגלול. --- */
  invite:  'רוצים לראות מה יש כאן?',
  inviteGo:'לסיור',

  /* --- 0 · הפתיחה ---
     כלים קודם, ורק אחר כך הענווה. סדר הפוך היה נשמע כהתנצלות
     על עצם הקיום. */
  p0Title: 'האפליקציה הזאת באה לתת לכם כלים',
  p0Body:  'מצגת שבועית שמאירה את הסוגיה · דף אינטראקטיבי שעובר ' +
           'שלב אחר שלב · ומסלול שמראה איפה אתם בשנה.\n\n' +
           'ואם אתם מסתדרים בלי - גמרות פתוחות ובלי מסך - מצוין, ' +
           'זו הדרך. מה שיש כאן נועד לתלמיד שרוצה ללמוד וקשה לו ' +
           'לעקוב, ולאבא שרוצה ללמוד עם הבן.',

  p1Title: 'איפה אנחנו בשנה',
  p1Body:  'התוכנית רצה שנה שלמה - מההרשמה ועד חגיגת הסיום.\n' +
           'הפס מראה באיזה שלב אנחנו עכשיו, ומה עושים בו.',

  p2Title: 'מה שהתלמידים רואים',
  p2Body:  'זה המסך שנפתח אצלם בכל שבוע - הפרשה, הדף, והמצגת.\n\n' +
           'הסוגיה מחולקת, והמקומות המבלבלים מצוירים. דף שלם ' +
           'בעשרים דקות, בלי להכביד באמצע היום.',
  p2Ask:   'לחצו על "הצגה על המסך" - ונמשיך כשתחזרו.',

  p3Title: 'הדף האינטראקטיבי',
  p3Body:  'שורה אחרי שורה, על דף וילנא עצמו. הקטע הנוכחי מואר ' +
           'והשאר מעומעם, והביאור לצידו.\n\n' +
           'התלמיד רואה איפה הסוגיה מתחילה ואיפה היא נגמרת, ' +
           'ומתרגל לשפה של הגמרא.',
  p3Try:   'לפתוח ולנסות',
  p3None:  'השורה הזו מופיעה בדפים שכבר סומנו בסטודיו.',

  p4Title: 'מסכת שלמה, דף בשבוע',
  p4Body:  'אין מה להספיק ואין מה לפספס. מי שמצטרף באמצע השנה ' +
           'ממשיך מכאן, ולא מתחיל מהתחלה.',

  p5Title: 'וזה הכל',
  p5Body:  'אין התחייבות ואין תשלום על האפליקציה.\n\n' +
           'מי שמצטרף מקבל קישור לשלוח לכיתות ולהורים, מסך מעקב ' +
           'לישיבה, וגמרות במחיר מוזל.'
};


/* ============================================================
   ההודעות שהמורה שולח בוואטסאפ — /shlach
   ============================================================
   שלוש הודעות, ושני פליירים. ההודעה להורים אחת לכל השכבות;
   ההודעה לתלמידים משתנה בגיל — ז׳-ט׳ מקבלים גם את ההגרלה
   והקבוצה, י׳-י"ב מקבלים נוסח קצר.

   `{קישור}` מוחלף בקישור ההצטרפות. לתלמידים — הקישור של
   הישיבה שהעמוד נפתח עליה; להורים — `?for=dad`, שבו ההורה
   בוחר בעצמו את הישיבה של בנו. אין לכתוב כתובת ידנית בתוך הנוסח — הקישור
   משתנה בין מוסד למוסד, והוא נבנה מהכתובת שהעמוד נפתח בה.

   הנוסח הוא **בדיוק** מה שאחיאסף כתב, כולל הכוכביות שוואטסאפ
   הופך להדגשה והאימוג׳ים. נגיעה בו כאן מיותרת — הוא נערך
   מהניהול.
   ============================================================ */
/* ============================================================
   הקישורים לישיבה · kishurim.html
   ============================================================
   עמוד אחד שנשלח לראש ישיבה, והוא מעביר הלאה. {קישור} בכל הודעה
   מוחלף בכתובת. */
var KISHURIM = {
  h1:      'הדף השבועי בישיבה שלכם',
  lead:    'שלושה קישורים - כל אחד למי שהוא שלו. לחיצה פותחת וואטסאפ עם הודעה מוכנה.',
  headH:   'לראש החטיבה, לראש הישיבה ולרכז התוכנית',
  headSub: 'מתקינים את האפליקציה, בוחרים ישיבה ותפקיד - ומקבלים את הלוח של הישיבה.',
  headBtn: 'שליחה לראש החטיבה',
  headWa:  'שלום! הדף השבועי של בני עקיבא - האזור שלך כראש ישיבה, ראש חטיבה או רכז: מי מהתלמידים לומד, ושליחת עדכונים. דקה אחת: {קישור}',
  rmH:     'לר״מים',
  rmSub:   'אנא הציגו את זה לתלמידים ועודדו אותם להצטרף.',
  rmBtn:   'שליחה לר״מים',
  rmWa:    'רב ומחנך אהוב, תראה מה בנינו לתלמידים שלך - הדף השבועי של בני עקיבא: {קישור}',
  /* התלמידים וההורים — ההודעות עצמן הן הנוסחים שבקישורים להפצה
     (ui.linkWa, ui.dadWa), כדי שיהיה נוסח אחד בכל מקום. */
  kidsH:   'לתלמידים',
  kidsSub: 'לקבוצות הכיתה. כל תלמיד בוחר את הישיבה שלו ומצטרף.',
  kidsBtn: 'שליחה לתלמידים',
  kidsInst:'הישיבה',
  parH:    'להורים',
  parSub:  'לקבוצות ההורים. ההורה נרשם ומצרף את הבן.',
  parBtn:  'שליחה להורים',
  /* למי שקיבל את העמוד והקישור הוא שלו — נכנס בעצמו בלי לשלוח. */
  open:    'פתיחה אצלי',
  copy:    'העתקת הקישור',
  copied:  'הועתק ✓'
};

var SEND = {
  h1:      'שליחת ההודעות',
  /* מי שפותח קישור שנשלח לו רוצה לדעת שהוא במקום הנכון. */
  inst:    'הקישור שבהודעה מוביל ל{inst}',

  /* השכבות, מופרדות ברווח. מכאן נבנים הכפתורים, ולכן שכבה
     שנוספה כאן מופיעה על המסך בלי גרסה חדשה.
     `young` — אלו שמקבלות את הנוסח של ז׳-ט׳; כל השאר מקבלות
     את הנוסח הקצר. */
  grades:  'ז׳ ח׳ ט׳ י׳ י״א י״ב',
  young:   'ז׳ ח׳ ט׳',

  g1:      'איזו שכבה אתם מלמדים?',
  g1b:     'נזכור את זה - בפעם הבאה תלחצו ישר על הכפתור.',

  g2:      'ולמי שולחים?',
  sons:    'שליחה לתלמידים',
  /* לפני שנבחרה שכבה אין מה למלא ב-{g}, ולכן יש שתי צורות
     ולא אחת עם חור באמצע. */
  sonsAny: 'הפלייר וההודעה, לפי הגיל',
  sonsB:   'הפלייר וההודעה של שכבה {g}',
  par:     'שליחה להורים',
  parB:    'הפלייר וההודעה להורים',
  pick:    'קודם בחרו שכבה למעלה',

  /* השורה היחידה שצריך להגיד מראש: מה קורה ברגע הלחיצה.
     חלון השיתוף של אנדרואיד מציע כמה יעדים, ומורה שלא יודע
     לצפות לו עוצר שם. לצידה סמל וואטסאפ, כדי שהעין תמצא
     אותו בחלון בלי לקרוא. */
  open:    'לאחר הלחיצה ייפתח חלון - בחרו בוואטסאפ',

  /* אחרי הלחיצה. בחלק מהמכשירים וואטסאפ מקבל את
     התמונה ומשמיט את הכיתוב — ולכן ההודעה מועתקת גם
     ללוח ההעתקה, ואפשר פשוט להדביק. */
  okShare: 'אם ההודעה לא הופיעה מתחת לתמונה - הדביקו אותה. ' +
           'העתקנו אותה לכם.',
  okWa:    'וואטסאפ נפתח עם ההודעה. את הפלייר שמרו מכאן וצרפו ' +
           'בעצמכם.',
  save:    'שמירת הפלייר',
  peek:    'לראות מה יישלח',
  peekOff: 'לסגור',

  /* ============================================================
     שלוש ההודעות.
     ============================================================ */
  mPar: 'הורים יקרים,\n' +
    '\n' +
    'מוזמנים להכיר את *הדף השבועי📖* מבית הלפיד🔥 שפיתח הרב אחיאסף\n' +
    '\n' +
    'זוהי דרך חדשה ומהנה ללימוד גמרא עם הבנים!\n' +
    '\n' +
    'אפליקציה שהופכת את לימוד מסכת תענית למשימה שכל אחד יכול לצלוח!\n' +
    '\n' +
    'מתחילים בבראשית ומסיימים בשבועות, וחוגגים🍷 יחד עם הבן🙍‍♂️.\n' +
    '\n' +
    'להצטרפות כנסו\n' +
    '\n' +
    '{קישור}\n' +
    '\n' +
    'למה זה שווה?\n' +
    '\n' +
    'אין  תחליף חינוכי לזמן איכות של לימוד משותף בין דורי -  הורה ובן!\n' +
    'הלימוד יוצר חיבור דרך עולם הרוח.\n' +
    '\n' +
    'האפליקצייה נבנתה כך שהיא נותנת את החוויה של דף הגמרא המקורי, יחד עם האינטרקטיביות הצעירה📱.\n' +
    '\n' +
    'כדי לעודד את הבנים ללמוד אתכם בחול המועד⛩️ ( וגם בהמשך), נקיים הגרלות ופרסים🎉 במהלך החופשה. פרטים על כך שלחנו לבנים.\n' +
    '\n' +
    'כדי לקחת חלק אתם מוזמנים להתקין האפליקציה👆\n' +
    '\n' +
    'גמר חתימה טובה\n' +
    'משפחת הלפיד🔥',
  mSonsA: 'בנים יקרים,\n' +
    '\n' +
    'מוזמנים להכיר את הדף השבועי! מבית הלפיד🔥 שפיתח הרב אחיאסף.\n' +
    '\n' +
    'זוהי דרך חדשה ומהנה ללימוד גמרא בזמנכם הפנוי!\n' +
    '\n' +
    'אפליקציה שהופכת את לימוד מסכת תענית למשימה שכל אחד יכול לצלוח!\n' +
    '\n' +
    'להצטרפות כנסו\n' +
    '\n' +
    '{קישור}\n' +
    'למה זה שווה?\n' +
    '\n' +
    'א. היות ואין תחליף ללימוד תורה לשמה, מחפץ הלב🩷\n' +
    '\n' +
    'ב. לרגל החגים, נקיים מבצע מיוחד:\n' +
    '\n' +
    'למדו יחד עם אבא/אמא במהלך החופשה, את *הדף הראשון* במסכת תענית,\n' +
    'ותכנסו להגרלה שווה, על *תו זהב בסך 100 ש"ח💷,* שתתקיים בעזרת ה\' מיד כשנחזור מהחג!\n' +
    '\n' +
    '(הערה: גם ההורה צריך להתקין את האפליקצייה, וללמוד. האפליקצייה תזהה ששניכם למדתם - ותכניס אתכם להגרלה!)\n' +
    '\n' +
    'ג. בנוסף, תהיה הגרלה יומית על מגש פיצה🍕, בין אלו שיעלו תמונה📸, כשהם לומדים עם מהאפליקציה ביחד עם אחד ההורים.\n' +
    '\n' +
    'לשליחת תמונה📷 כנסו לכאן\n' +
    'https://chat.whatsapp.com/DXtRS9CFXDgD51W0npPvC2?s=cl&p=a&mlu=4&ilr=4\n' +
    '\n' +
    'באהבה🩷\n' +
    'וגמר חתימה טובה\n' +
    'משפחת הלפיד🔥',
  mSonsB: 'תלמיד יקר ו🩷\n' +
    '\n' +
    'מוזמן להכיר את הדף השבועי! מבית הלפיד🔥 שפיתח הרב אחיאסף\n' +
    '\n' +
    'זוהי דרך חדשה ומהנה ללימוד גמרא📖 בזמנכם הפנוי!\n' +
    '\n' +
    'אפליקציה📱 שהופכת את לימוד מסכת תענית למשימה שכל אחד יכול לצלוח!\n' +
    '\n' +
    'להצטרפות כנסו\n' +
    '\n' +
    '{קישור}\n' +
    '\n' +
    'למה זה שווה לי?\n' +
    '\n' +
    'א. אין תחליף רוחני ללימוד תורה לשמה מחפץ הלב🩷\n' +
    '\n' +
    'ב. אנחנו נצ\'פר *כל* מי שילמד.\n' +
    'חזקו ואימצו!!!\n' +
    '\n' +
    'באהבה🩷\n' +
    'וגמר חתימה טובה\n' +
    'צוות הלפיד🔥'
};

/* ============================================================
   הלימוד המשותף — אבא ובן, והכניסה להגרלה.
   ============================================================
   "למדו יחד עם אבא/אמא את הדף הראשון, ותיכנסו להגרלה.
   האפליקציה תזהה ששניכם למדתם."

   **האירוע הוא לימוד אחד משותף, ולא שתי השלמות נפרדות.**
   ההבדל אינו סמנטי: מדידה של "שניהם סימנו, כל אחד אצלו"
   מחייבת שני מכשירים, ונשברת בדיוק במקרה הרצוי ביותר — אבא
   ובן שיושבים מול מסך אחד. מה שקרה באמת נרשם בשורה אחת: אחד
   מהם מסמן, ואומר עם מי. זה עובד מכל מכשיר, ובלי חשבונות.

   ומי שמסמן הוא התלמיד — השאלה מופיעה רק למי שבחר ללמוד עם
   הורה, בהרשמה או בעדכון מאוחר יותר.

   ------------------------------------------------------------
   `{הורה}` — "אבא" או "אמא", לפי מה שהתלמיד סימן.

   הניסוח כאן **אינו נוטה למין ההורה** בכוונה: "שלחנו לאמא
   הודעה שתשמח אותו" הוא בדיוק סוג הפגם שמסגיר שהמילה הוחלפה
   במכונה. משפט שאין בו פועל שמסכים עם ההורה עובד לשניהם.
   ============================================================ */
var PAIR = {
  /* שתי המילים שמתחלפות */
  dad:     'אבא',
  mom:     'אמא',
  /* וכשהמכשיר הוא של ההורה — הצד השני הוא הבן. כשידוע שמו
     הוא מופיע במקום המילה, וזה תמיד חם יותר. */
  kid:     'הבן',
  /* הקישור השקט שמחליף ביניהן — במסך ההזמנה, ולא בבורר
     דרכי הלימוד. "לעשות אמא בבורר זה כבר יותר מדי, ומרגיש
     לילד ילדותי." */
  toMom:   'זו אמא? להחליף',
  toDad:   'זה אבא? להחליף',

  /* ============================================================
     השאלה, מיד אחרי שהדף סומן — ומאיזה מכשיר.
     ============================================================
     "צריך להיות ערוכים גם למקרה שלמדו ביחד מהמכשיר של אבא."

     וזה אותו תהליך בדיוק, רק מהצד השני: במכשיר של הבן שואלים
     על ההורה, ובמכשיר של ההורה שואלים על הבן. מי שמסמן הוא
     מי שמדווח, וההודעה יוצאת לשני.
     ============================================================ */
  /* שורת מבצע קצרה מעל השאלה עצמה — לא חובה, ריקה = לא מוצגת.
     הנוסח מתחלף לבד עם הלוח: זה בדיוק הרעיון של ניהול הטקסטים —
     כשעוברים מ"בין כיפור לסוכות" ל"חול המועד סוכות" עורכים כאן,
     בלי לגעת בקוד. */
  campH:   '',
  askH:    'למדת את זה עם {הורה}?',
  askB:    'לימוד ביחד שווה בונוס בהגרלה.',
  /* ============================================================
     ובמכשיר של ההורה — הפנייה היא אחרת לגמרי.
     ============================================================
     **ההורה אינו בהגרלה. הבן הוא שבהגרלה.** הפרס נועד לעודד
     את הילד להמשיך, ולכן הפנייה אל ההורה אינה "תיכנס" אלא
     "בוא נכניס אותו" — היא מבקשת ממנו לעשות משהו בשביל בנו,
     וזה בדיוק מה שהוא רוצה לעשות.
     ============================================================ */
  askKidH: 'למדת את זה עם {בן}?',
  askKidB: 'בוא נרשום את זה - זה בונוס בשבילו בהגרלה.',
  /* במכשיר של ההורה — לא שאלה אלא ברירת מחדל: למדתם יחד. "למדתי לבד"
     מבטל לפני שהרישום יוצא. ריק (dfltH) = חזרה לשאלה הישנה. */
  dfltH:   'ישר כוח על הלימוד עם {בן}!',
  dfltB:   'רשמנו שלמדתם יחד - בונוס ל{בן} בהגרלה.',
  alone:   'למדתי לבד הפעם',
  yes:     'כן, למדנו ביחד',
  no:      'לא, לבד הפעם',
  /* אחרי "למדנו ביחד" — האם לשלוח לצד השני התראה. ההגרלה נרשמת
     בכל מקרה; רק ההודעה תלויה בתשובה. */
  notifyAsk: '',
  /* שתי התשובות לשאלה — כפתורים בחלון עצמו (8.99.374, במקום חלון קופץ). */
  notifyY: 'כן, לשלוח',
  notifyN: 'בלי התראה',

  /* ---- ומה שנאמר אחרי "כן" ---- */
  /* הבן מסיים — וההורה כבר סימן שלמדו יחד. {הורה} אבא/אמא */
  bothH:   '{הורה} כבר סימן שלמדתם יחד ✓',
  bothB:   'זה בונוס בהגרלה של השבוע. ישר כוח לשניכם!',
  okH:     'רשמנו!',
  /* לא "שלחנו הודעה" — זו הבטחה שאי אפשר לעמוד בה כשההתראה
     תלויה בשירות שלא תמיד עונה. "בשעות הקרובות" נכון תמיד,
     וגם כשההתראה מתעכבת או לא מגיעה — הרשימה שממנה ההגרלה
     נעשית כבר מלאה, וגם המסך היזום של ההורה (pendingFor)
     ימצא את זה בפתיחה הבאה שלו בלי קשר להתראה. */
  okB:     'לימוד עם {הורה} - בונוס בהגרלה.\nבשעות הקרובות {הורה} יקבל על כך הודעה.',
  okKidH:  'רשמנו!',
  okKidB:  'בונוס ל{בן} בהגרלה.\nבשעות הקרובות הוא יקבל על כך הודעה.',
  okGo:    'סגירה',

  /* ============================================================
     בתוך מסך הסיום של הדף — שורה אחת, לא חלון (ראו line ב-pair.js).
     ============================================================
     **בונוס, לא תנאי.** מה שמכניס להגרלה הוא החידון; לימוד עם
     ההורה רק מוסיף. {הורה} — אבא/אמא · {בן} — שם הבן. */
  /* 8.99.324 — לא "אישור" אלא מתן כרטיס. במכשיר של הבן: בקשה. */
  lnAsk:     'למדת עם {הורה}? בקש ממנו לתת לך כרטיס דרך האפליקציה שלו.',
  lnYes:     'בקשה מ{הורה}',
  lnOk:      'הבקשה נשלחה. היא מחכה ל{הורה} באפליקציה - ומשם נותנים לך כרטיס נוסף.',
  lnBoth:    'כבר יש לך כרטיס מ{הורה} על הדף הזה.',
  lnHad:     'ביקשת מ{הורה} כרטיס על הדף הזה.',
  /* לאבא בלי אפליקציה — קישור בוואטסאפ. {url} הקישור להרשמה */
  lnLink:    'אין ל{הורה} את האפליקציה? שלח לו קישור בוואטסאפ',
  linkWa:    'למדנו יחד את הדף השבועי 📖\nבקישור הזה אפשר לתת לי כרטיס נוסף בהגרלה:\n{url}',
  /* במכשיר של אבא: "ישר כוח", ופעולת הענקה לכל בן. {בן} שם הבן */
  lnPar:     'ישר כוח על הלימוד!',
  lnGive:    'מתן כרטיס ל{בן}',
  lnGiveOk:  'נתת כרטיס ל{בן}',
  lnGiveLate:'ההגרלה של השבוע הזה כבר נערכה, ולכן הכרטיס ל{בן} ייכנס להגרלה הקרובה. ישר כוח על הלימוד!',
  lnAloneOk: 'בסדר, לא רשמנו הפעם.',
  lnHit:     '{בן} סימן שלמדתם ביחד. נכון?',
  lnHitYes:  'נכון, למדנו',
  lnHitOk:   'תודה! רשמנו את האישור.',
  lnHadKid:  'הלימוד עם {בן} נרשם - בונוס ל{בן} בהגרלה.',

  /* ============================================================
     בית ההורה — "כרטיסים שהענקת ל…" (8.99.358, join.html parTk*).
     ============================================================
     במקום "הכרטיסים שלך" של הבן: לכל בן מקושר — הדף של השבוע והשבועות
     הקודמים, מה ניתן ומה אפשר עוד לתת. {בן} שם הבן · {daf} הדף. */
  tkParH:    'כרטיסים שהענקת ל{בן}',
  tkParHKid: 'כרטיסים שהענקת לבן שלך',
  tkParNone: 'עוד לא הענקת כרטיסים ל{בן}',
  tkParDaf:  'דף {daf}',
  tkParGive: 'מתן כרטיס',
  tkParOk:   'ניתן ✓',
  tkParQz:   'ממתין לחידון',
  tkParSend: 'בשליחה…',
  tkParWait: 'ממתין לך',
  tkParLate: 'ייכנס להגרלה הקרובה, אם {בן} ילמד את הדף שלה',
  tkParLateKid: 'ייכנס להגרלה הקרובה, אם הבן ילמד את הדף שלה',
  tkParPrev: 'שבועות קודמים',
  tkParOpen: 'פתיחת הרשימה',
  tkParErr:  'לא הצלחנו לטעון.',
  tkParRetry:'לנסות שוב',
  /* הודעה קופצת בפתיחה, כשעוד לא נתן כרטיס על הדף של השבוע (8.99.402). */
  tkParPopH:    'עוד לא נתת ל{בן} את הכרטיס על דף {daf}',
  tkParPopHKid: 'עוד לא נתת לבן שלך את הכרטיס על דף {daf}',
  tkParPopNo:   'אחר כך',
  /* כשחסר יותר מהדף של השבוע — כל הכרטיסים בלחיצה אחת (8.99.416). */
  tkParPopN:    'עוד לא נתת ל{בן} {n} כרטיסים',
  tkParPopNKid: 'עוד לא נתת לבן שלך {n} כרטיסים',
  tkParGiveAll: 'מתן כל הכרטיסים',
  /* כרטיס אוטומטי — ההורה והבן למדו שניהם, והשרת נתן את הכרטיס (8.99.512). */
  tkParAuto:    'זיהינו ששניכם למדתם - {בן} זכה בזכותך בכרטיס הגרלה נוסף!',
  tkParAutoKid: 'זיהינו ששניכם למדתם - הבן שלך זכה בזכותך בכרטיס הגרלה נוסף!',
  tkParAutoOk:  'סגירה',
  /* סימון של אבא נכנס להגרלה רק עם החידון של אותו דף (8.99.715) — מתחת לכל סימון. */
  qzNeed:       'כדי להשלים את הלימוד ולהיכנס להגרלה, ענו על החידון השבועי 🙂',

  /* ============================================================
     האישור — כשהבן דיווח, וההורה מאשר.
     ============================================================
     ההתראה שיוצאת להורה פותחת בדיוק את המסך הזה. הוא אינו
     שער: הבן כבר בהגרלה מרגע שסימן. מה שהאישור נותן הוא אדם
     שני שראה — וזו כל היושרה שנדרשת כאן.
     ============================================================ */
  okAskH:  'למדתם יחד את {daf}?',
  okAskB:  '{name} מבקש ממך כרטיס נוסף בהגרלה, על הלימוד המשותף.',
  okYes:   'מתן כרטיס ל{name}',
  okNo:    'לא למדנו',
  thanksH: 'ישר כוח!',
  thanksB: 'נתת ל{name} כרטיס נוסף בהגרלה.',
  /* ההענקה הגיעה אחרי שההגרלה של אותו שבוע נערכה */
  lateB:   'ההגרלה של השבוע הזה כבר נערכה, ולכן הכרטיס לא ייכנס אליה. ישר כוח על הלימוד המשותף!',
  nopeH:   'רשמנו',
  nopeB:   'רשמנו שלא למדתם. רכז התוכנית יראה את זה.',

  /* מי שכבר דיווח על השבוע הזה */
  hadH:    'כבר רשום',
  hadB:    'הלימוד המשותף של השבוע הזה כבר נרשם. ישר כוח.',

  /* ============================================================
     ההתראה שיוצאת להורה.
     ============================================================
     היא אינה שער ואינה אישור שצריך לתת — ההגרלה נרשמה כבר.
     היא הרגע הנחמד, והיא גם האדם השני בלולאה: ילד שיסמן שקר
     יודע שאבא יראה את זה. זו כל היושרה שנדרשת כאן, והיא
     עולה אפס.

     `{name}` — שם הבן · `{daf}` — הדף.
     ============================================================ */
  pushT:   'ישר כוח!',
  /* להורה, כשהבן דיווח — והיא מזמינה אותו לאשר. */
  pushB:   '{name} מבקש ממך כרטיס על הלימוד המשותף ב{daf}. לחצו כאן כדי לתת לו.',
  /* ולבן, כשההורה הוא שנתן — והיא הבשורה עצמה. */
  pushKidB:'קיבלת כרטיס נוסף בהגרלה, על הלימוד המשותף ב{daf}!'
};

/* ------------------------------------------------------------
   נוסחים שהוחלפו בקוד אחרי שכבר פורסמו לגיליון.

   שכבת הגיליון דורסת את הקוד — וזו הכוונה. אבל כשמשנים נוסח
   *בקוד* אחרי שגרסה קודמת שלו כבר פורסמה, הנוסח הישן שבגיליון
   ממשיך לנצח, והשינוי בקוד אינו נראה לאיש. זה בדיוק מה שקרה
   ל-fit.title.

   הרישום כאן מבטל את הנוסח הישן **הספציפי** בלבד. כל נוסח אחר
   שיפורסם לאותו מפתח עובד כרגיל, ולכן זה אינו נועל את המפתח
   לעריכה — הוא רק מוציא מהמשחק ערך שכבר אינו רלוונטי.
   ------------------------------------------------------------ */
var TEXT_RETIRED = {
  /* הכניסה לניהול - סיסמת הקריאה במקום קוד (אחיאסף 28.12). */
  'ui.gateFldLbl': ['קוד כניסה'],
  /* סקר בית המדרש הנודד - שם מהרשימה ומפה (אחיאסף 27.12). */
  'ui.bmnTowns': ['חשמונאים\nכפר האורנים\nמבוא מודיעים\nלפיד\nכפר רות\nשילת\nנילי\nנעלה\nטלמון\nדולב\nנריה\nנחליאל\nכרם רעים\nבית אריה - עופרים\nבית חורון\nמבוא חורון\nשעלבים\nנוף איילון'],
  'ui.bmnAlready': ['כבר ענית מהדפדפן הזה'],
  'ui.bmnResTot': ['סך הכול {n} קולות'],
  'ui.bmnResT': ['בית המדרש הנודד - הספירה לפי מקום'],
  'ui.bmnResNone': ['עדיין אין קולות.'],
  /* שלוש דקות לפחות - נוסח הכללים וההכרזה הוחלף (אחיאסף 27.12). */
  'ui.tm3AdminInfo': ["סיכום מצטבר בלבד, בלי שמות. ההפעלה בשרת בלבד."],
  'ui.tm3RulesH': ["למה 3 דקות?"],
  'ui.tm3dNext': ['ההגרלה הבאה: {d}, בשעה 21:00', 'ההגרלה הבאה: {d}, בשעה 19:00'],
  'ui.tm3dInfo': ['ראשון עד חמישי ב-19:00, בלי חגים. זוכה אחד מבין מי שלמד 3 דקות מאז ההגרלה הקודמת, ותלמיד זוכה לכל היותר פעם ב-30 יום. אחרי שהמבצע נסגר - עוד הגרלה אחרונה על מי שלמד עד הסגירה.', 'ראשון עד חמישי ב-21:00, בלי חגים. זוכה אחד מבין מי שלמד 3 דקות מאז ההגרלה הקודמת, ותלמיד זוכה לכל היותר פעם ב-30 יום. אחרי שהמבצע נסגר - עוד הגרלה אחרונה על מי שלמד עד הסגירה.', 'ראשון עד חמישי ב-21:00, בלי חגים. זוכה אחד מבין מי שלמד 3 דקות מאז ההגרלה הקודמת, ותלמיד זוכה לכל היותר פעם ב-30 יום. בנוסף להגרלה השבועית ולשולחנות.'],
  'ui.tm3dWinT': ['זכית בהגרלה היומית! 🎉'],
  'ui.tm3dWinB': ['{name}, שלוש הדקות שלך השתלמו! לחץ כדי לבחור פרס 🎁'],
  'ui.tm3RulesP': ["מכירים את זה שאתם רוצים ללמוד את הדף, אבל בסוף זה לא יוצא?\n\n\"מחר אני אלמד\"...\n\"אחרי המבחן אני אלמד\"...\n\"במוצאי שבת אני אלמד\"...\n\nאז בדיוק בשביל זה בנינו לכם מבצע מיוחד!\n\nרק 3 דקות ביום של לימוד, ואתם בדרך לסיים את הדף השבועי!\n\n🎁 כל יום - הגרלה שווה!\n\n🏆 מי שלמד חמישה ימים בשבוע - ייכנס להגרלה נוספת עם פרס שווה במיוחד!", "מכירים את זה שאתם רוצים ללמוד את הדף, ובסוף זה פשוט לא קורה? אומרים לעצמכם \"אלמד בערב פנוי\", \"אלמד אחרי המבחן\", \"אלמד במוצ\"ש\"... ובכל פעם צץ משהו אחר, והדף נשאר לחכות.\nאז בנינו לכם מבצע שהופך את זה לקל. לא מחכים לזמן הגדול, אלא לומדים קצת, וכל יום. שלוש דקות זה כל כך מעט שקשה להגיד לזה לא, ומי שכבר נכנס לשלוש דקות, הרבה פעמים מגלה שהוא בתוך הסוגיה ונשאר עוד קצת.", "הרבה פעמים רוצים ללמוד כל יום, ולא מצליחים. אומרים \"אלמד ביום שלישי\", ואז זה עובר לרביעי, ולחמישי...\n3 דקות זה קטן מספיק כדי שזה באמת יקרה. נכנסים לדף, לומדים, והעיגול בפינה מתמלא."],
  'ui.tm3RulesList': ["יום נספר כשלומדים בו לפחות שלוש דקות בדף.\nהמטרה: חמישה ימים בשבוע.\nואת הדף עצמו מסיימים עד סוף השבוע, אז ביום או יומיים תלמדו קצת יותר.", "יום נחשב כשלומדים בו לפחות 3 דקות בדף.\nהמטרה: 5 ימים בשבוע.\nאת הדף עצמו מסיימים עד סוף השבוע, ולכן ביום-יומיים לומדים קצת יותר."],
  'ui.tm3PopP': ["נכנסים לדף ולומדים. העיגול בפינה מתמלא דקה אחרי דקה, ואחרי שלוש דקות מופיע ✓."],
  'ui.evFmH': ['כמעט סיימנו'],
  'ui.evFmLead': ['ממלאים את הפרטים של שניכם. בסוף הדף כל אחד סורק קוד בטלפון שלו, וההצטרפות ללימוד כבר תהיה ממולאת.', 'כדי לקבל כרטיס להגרלה של הערב משאירים שם, ואז מתקינים את האפליקציה בטלפון.', 'ההורה ממלא את הפרטים שלו ושל הבן. בסוף הדף סורקים קוד בטלפון, וההצטרפות ללימוד כבר תהיה ממולאת.'],
  'ui.evFmPhone': ['טלפון של הורה (לא חובה)'],
  'ui.evFmWhy': ['את המספר נשמור רק כדי לחזור אליכם אם תצטרכו עזרה בהתקנה. לא נשתמש בו לשום דבר אחר. אפשר להשאיר ריק.'],
  'ui.evFmGo': ['שמירה'],
  'ui.evFmNeedName': ['צריך שם.', 'חסר שם.'],
  'ui.evFmBadPhone': ['המספר לא נראה תקין. אפשר גם להשאיר ריק.'],
  'ui.evQrH': ['סורקים בטלפון'],
  'ui.evQzH': ['חידון על עמוד א׳'],
  'ui.evToPhone': ['להמשיך בטלפון', 'התקנה והשתתפות בהגרלה'],
  'ui.evHow3T': ['המשפחה נכנסת להגרלה'],
  'ui.evPhInsH': ['האפליקציה מותקנת!'],
  'ui.evPhInsB': ['הכרטיס להגרלה מגיע כשמסיימים את החידון במחשב.'],
  'ui.evTk3L1': ['התקנת האפליקציה', 'התקנה'],
  'ui.evTk3L2': ['עמוד א׳'],
  'ui.evTk3L3': ['עמוד ב׳'],
  'ui.evDrAll': ['כל המשתתפים ({n})'],
  'ui.evHow3B': ['בסוף הערב מגרילים בין המשפחות. הפרס להורה: פיצה משפחתית, שני מגשים ולחם שום.'],
  'ui.evTkH': ['זכיתם בכרטיס להגרלה!', 'המשפחה שלכם בהגרלה!'],
  'ui.evTkInst': ['כדי להשתתף בהגרלה מתקינים את האפליקציה בטלפון: סורקים את הקוד - גם ההורה וגם הבן. ההצטרפות כבר ממולאת.', 'הפרס להורה: פיצה משפחתית. ועכשיו סורקים את הקוד ומתקינים את האפליקציה - גם ההורה וגם הבן - כדי להמשיך ללמוד יחד מהבית. ההצטרפות כבר ממולאת.'],
  'ui.evFmKidPhone': ['טלפון של הבן (לא חובה)'],
  'ui.evPhInstLead': ['מתקינים את האפליקציה בטלפון, וכך משתתפים בהגרלה של הערב.', 'הכרטיס להגרלה מגיע אחרי שהאפליקציה מותקנת בטלפון.'],
  'ui.evPhInstBtn': ['התקנה והשתתפות בהגרלה'],
  'ui.evAdmApprove': ['ראיתי שפתחו את האייקון - לאשר'],
  'ui.evQrLead': ['סורקים את הקוד במצלמה של הטלפון - גם ההורה וגם הבן. ההצטרפות כבר ממולאת - מתקינים את האפליקציה, וכך משתתפים בהגרלה.', 'סורקים את הקוד במצלמה של הטלפון - גם ההורה וגם הבן. ההצטרפות כבר ממולאת - נשאר רק להתקין את האפליקציה, ואז מגיע הכרטיס להגרלה.', 'סרקו את הקוד במצלמה של הטלפון והתקינו את האפליקציה. הכרטיס להגרלה מגיע כשהאפליקציה מותקנת.', 'סרקו את הקוד במצלמה של הטלפון של ההורה. ההצטרפות כבר ממולאת - נשאר רק להתקין את האפליקציה, ואז מגיע הכרטיס להגרלה.'],
  'ui.evAdmNoQ': ['בעמוד א׳ של הדף הזה אין שאלות שפורסמו, ולכן אי אפשר לבחור אותו. מפרסמים שאלות בקטעי עמוד א׳, או בוחרים דף אחר.'],
  'ui.evAdmCur': ['בערב: {mas} דף {daf} עמוד א׳ · {n} שאלות'],
  'ui.wmVStale': ['השובר התחלף מאז שנפתח המסך - לא אושר. המסך מתרענן, בדקו ונסו שוב.'],
  'ui.wmS4': ['שלום {שם}, תזכורת: זכית בהגרלה של הדף השבועי ועוד לא בחרת פרס 🎁\nאפשר לבחור כאן:\n{קישור}'],
  'ui.wnQzH': ['החידות — מתחת לפירוש', 'החידה — בתוך הפירוש'],
  'ui.wnQzB': ['מהיום החידה מופיעה בסוף הפירוש של הקטע שלה. לומדים את הקטע — והחידה מחכה בסופו.', 'מהיום החידה מופיעה מיד אחרי קריאת הפירוש. פשוט יותר לקרוא את הפירוש — ולענות על החידה.'],
  'ui.rotHint': ['↻ השורות כאן רחבות — סובבו את הטלפון לרוחב, והכתב יגדל'],
  'ui.vgThanks': ['תודה מכל הלב להוצאת ח. וגשל, שבזכותה הדף השבועי יצא לדרך.'],
  'panel.tbAlon': ['מאגר עלונים'],
  'ui.pmgPushT': ['הדף השבועי', 'חנוכה שמח, {שם}!'],
  'ui.pmgPushB': ['מודים לכם שאתם איתנו, ומעודדים להמשיך ללמוד עם {הבן}.'],
  'ui.pmgPushF': ['{שם}, חנוכה שמח!\n\nרצינו להגיד ישר כוח על הלימוד עם {הבן}.\n\nאנחנו מקווים שהייתה לכם חוויה מעשירה ומשמעותית! אנחנו עושים הכל כדי להתאים את הלימוד לבנכם.\n\nמזמינים אתכם לנצל את החג הזה ללימוד נוסף!'],
  'ui.pmgPushP': ['לא נשלח כלום. כך תיראה ההתראה אצל כל הורה עם התראות פעילות.'],
  'ui.tzLabGo': ['פתיחת מגילה דף י'],
  'ui.tzScanH': ['הדף הבנוי מטקסט'],
  'ui.tzScanP': ['הדף הזה מוצג לתלמידים בנוי מטקסט, מפוסק. אפשר להחזיר אותו לסריקה הישנה — לכולם, בפתיחה הבאה.'],
  'ui.tzScanBack': ['חזרה לדף הבנוי מטקסט'],
  'ui.tzScanIsScan': ['עכשיו מוצגת הסריקה הישנה.'],
  'ui.sumVdGot': ['קיבל פרס'],
  'ui.wmBySt': ['לבחור פרס: {p} · השובר מוכן: {v} · ממתינים לשובר: {w}'],
  'ui.moreBack': ['→ חזרה ל"עוד"'],
  'ui.hgTitle': ['משחק חנוכה'],
  'ui.hgSetH': ['משחק חנוכה בכיתה'],
  'ui.hgOSetH': ['משחק חנוכה'],
  'ui.hgWaTx': ['בואו לשחק איתי במשחק חנוכה! {url}'],
  'ui.hgPIn': ['אתה בפנים!'],
  'ui.hgPWait': ['המשחק יתחיל עוד רגע — תסתכלו על הלוח'],
  'ui.hgPWaitT': ['המשחק יתחיל עוד רגע'],
  'ui.segNo': ['עברת מהר, הלימוד לא נספר. אפשר לחזור ולקרוא בנחת'],
  'ui.chaLowSeg': ['עבר מהר על הדף — הלימוד לא נספר, לא נכנס להגרלה'],
  'ui.ltSgH': ['נספר / לא נספר — לפי שבוע'],
  'ui.ltSgRow': ['נספרו {y} דפים · לא נספרו {n}'],
  'ui.hgSong': ['https://youtu.be/YlEAlLIfDRM', 'https://youtu.be/SfxNQPhEnM8', 'https://www.youtube.com/watch?v=SfxNQPhEnM8', 'https://youtu.be/oThFXPEgxPk', 'https://www.youtube.com/watch?v=oThFXPEgxPk'],
  'ui.hgBandWaTx': ['הדף השבועי - דף גמרא אינטראקטיבי בטלפון, עם חידון, הגרלות ופרסים. להצטרפות: {link}'],
  'ui.hgAll': ['כל ה-{n}'],
  'ui.hgSong2': ['https://youtu.be/SfxNQPhEnM8', 'https://www.youtube.com/watch?v=SfxNQPhEnM8', 'https://youtu.be/oThFXPEgxPk', 'https://www.youtube.com/watch?v=oThFXPEgxPk'],
  'ui.hnkAdmP': ['אוטומטית, בכל ערב ב-19:00 (שישי - 15:30, לפני שבת). זוכה מחוץ ללפיד - מתפרסם כרגיל. זוכה מלפיד - רק כאן.', 'אוטומטית, בכל ערב ב-19:00 (שישי — 13:00, לפני שבת). זוכה מחוץ ללפיד — מתפרסם כרגיל. זוכה מלפיד — רק כאן.'],
  'ui.hnkSub': ['כל ערב הגרלה! לומדים דף — ונכנסים.', 'כל ערב הגרלה! לומדים דף - ונכנסים.'],
  'ui.offH': ['שבוע {n} - אין דף חדש'],
  'ui.offH0': ['שבוע חופשי - אין דף חדש'],
  'ui.hnkTonight': ['נר {n} — מציעים לחזור על דף {d}', '{n} נרות - כדאי לחזור על דף {d}'],
  'ui.hnkAny': ['וכל דף אחר — שווה בדיוק אותו דבר!'],
  'ui.hnkGo': ['ללמוד'],
  'ui.hnkEnd': ['המבצע הסתיים — חנוכה שמח!'],
  'ui.hnkLaunchB': ['כל ערב בחנוכה — הגרלה! לומדים דף, כל דף, ונכנסים.'],
  'ui.hnkWinT': ['הגרלת חנוכה — נר {n} 🕎'],
  'ui.hnkWinB': ['זכה הערב: {name}, {inst}! מחר — עוד הגרלה.'],
  'ui.hqIntro': ['במבחן {n} שאלות, ואפשר לקבל ציון עד {max} (במשוב, כמובן, הציון יהיה עד 100).\nמי שעונה נכון על {k} שאלות — מקבל 100.'],
  'ui.hqSending': ['שולח…'],
  'ui.hqPend': ['נשמר בטלפון, ממשיכים לנסות', 'זה לוקח יותר זמן מהרגיל. התשובות שמורות בטלפון, וממשיכים לנסות לשלוח. השאר את העמוד פתוח.'],
  'ui.busIn3': ['עולה רק מי שברשימה ומסומן "מאושר". בלי אישור הורים — לא עולים.'],
  'ui.busIn4': ['התלמידים בסוף הרשימה ("רק אם נשאר מקום") — עולים אחרונים.'],
  'ui.busAdmP': ['קישור לר"מים — אישור הורים'],
  'ui.busFlagY': ['מאושר'],
  'ui.busFlagN': ['אין אישור'],
  'ui.busSubB': ['מסמנים מי עלה. בלי אישור הורים — לא עולים.'],
  'ui.tzmStChg': ['שינוי'],
  'ui.tzmStPend': ['מחכה לאישור'],
  'ui.tzmStBack': ['אפשר להיכנס שוב לקישור הזה ולראות אם אושרת.', 'ההרשמה תלויה באישור של הרב שלך. אפשר להיכנס שוב לקישור הזה ולראות אם אישר.', 'זה יכול לקחת יומיים, נא להתאזר בסבלנות. אנחנו מאוד רוצים להגיד כן לכל אחד, ואם לא תהיה אפשרות, נכתוב לך כאן. אפשר להיכנס שוב לקישור הזה ולראות.'],
  'ui.tzmStReg': ['✓ {n} רשום לצמאה'],
  'ui.tzmStNo': ['הבקשה לא אושרה.'],
  'ui.limGC': ['שכבה {g} · כיתה {c}'],
  'ui.limNoGC': ['אין שכבה וכיתה רשומות, ולכן אי אפשר להגביל. אפשר להשלים כאן:'],
  'ui.limSaveOn': ['שמירה והגבלה'],
  'ui.limOth': ['גם {r} בישיבה הזו. ההגבלה חלה רק על המכשיר שנרשם כר״ם.'],
  'ui.chnPrQ': ['רוצים גם חוברות תרגול?'],
  'ui.chnAdmNone': ['לא נקבע מועד — הקישור עוד סגור לר"מים.'],
  'ui.rafWaCoTx': ['שלום {רכז}, {שם} מ{ישיבה} זכה בהגרלה של הדף השבועי 🎉\nהוא נרשם בנוכחות ועוד אין לו את האפליקציה. אפשר למסור לו את הבשורה, ולשלוח לי את הטלפון שלו כדי שאתאם איתו את הפרס?'],
  'amda.exitO': ['נושא אחר'],
  'amda.exitSwSub': ['כבוי = נושא אחר'],
  'amda.chipO': ['📖 נושא אחר'],
  'amda.admOpenO': ['פתח — שיעור בנושא אחר'],
  'amda.admDafOff': ['לא — נושא אחר'],
  'amda.repCatO': ['נושא אחר'],
  'ui.hsPrz': ['רשימת הספרים לפרסים בתכנית יגדיל תורה – כנס תשפ"ו\nהערה: חצי פרס נועד לצורך הרכבת שנים מהרשימה לכדי פרס אחד. אין אפשרות לחצי פרס.\nרשימה א - 1/2 פרס:\n1. רשב"א על הש"ס, גדול.\n2. משנה ברורה עוז והדר פנינים.\n3. ש"ס אור דוד, פורמט קטן, 20 כרכים, כריכה קלה, (או שוה ערך)\n4. שיטה מקובצת גדול, עוז והדר.\n5. מנחת חינוך 3 כרכים\n6. משנה ברורה איש מצליח/ קטן\n7. משנה ברורה ביצחק יקרא/ביאור הרב נבנצאל\nרשימה ב - פרס אחד לבחירה אחד מהרשימה, או צירוף שני פרטים מרשימה א:\n8. ש"ס פנינים 20 כרכים, כריכה קשה.\n9. משניות קהתי + ברטנורא, גדול.\n10. חידושי רמב"ן על הש"ס, גדול.\n11. פני יהושע המאור, גדול\n12. ערוך השלחן עוז והדר, בינוני\n13. רמב"ם יד שבתאי\n14. רמב"ם המאור, קטן\n15. ריטב"א על הש"ס, גדול\n16. המאירי על הש"ס, המאור, 8 כרכים.\n17. כף החיים – הסט המלא\n18. משנה ברורה דירשו\n19. משנה ברורה איש מצליח גדול\n20. פסקי תשובות 7 כרכים (הרב רבינוביץ)\n21. סט צורבא\n22. משנה ברורה מנוקד גדול הוצאת לשם\nרשימה ג - שני פרסים לבחירה אחד מהרשימה או צירוף שנים מרשימה ב:\n23. סט חזון עובדיה השלם\n24. סט פניני הלכה\n25. תלמוד ירושלמי מאורי אור, פנינים.\n26. חידושי הר"ן מוסד הרב קוק 11 כרכים\n27. פניני הלכה מהדורה חדשה 22 כרכים\n28. רמב"ם המאור גדול\nרשימה ד - שלשה פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ג:\n29. דעת מקרא\n30. ש"ס יביע אומר\n31. שו"ע לשם, פנינים\n32. רשב"א מוסד הרב קוק 20 כרכים\nרשימה ה - 4 פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ד:\n33. שו"ע הבהיר, גדול\n34. טור שירת דבורה בינוני\n35. טור המאור 23 כרכים, בינוני\n36. ילקוט יוסף המלא\n37. ריטב"א 21 כרכים, מוסד הרב קוק', 'רשימת הספרים לפרסים בתכנית יגדיל תורה – כנס תשפ"ו\nהערה: חצי פרס נועד לצורך הרכבת שנים מהרשימה לכדי פרס אחד. אין אפשרות לחצי פרס.\nרשימה א - 1/2 פרס: לבחירה אחד מהרשימה:\n1. רשב"א על הש"ס, גדול.\n2. משנה ברורה עוז והדר פנינים.\n3. ש"ס אור דוד, פורמט קטן, 20 כרכים, כריכה קלה, (או שוה ערך)\n4. שיטה מקובצת גדול, עוז והדר.\n5. מנחת חינוך 3 כרכים\n6. משנה ברורה איש מצליח/ קטן\n7. משנה ברורה ביצחק יקרא/ביאור הרב נבנצאל\nרשימה ב - פרס אחד לבחירה אחד מהרשימה, או צירוף שני פרטים מרשימה א:\n8. ש"ס פנינים 20 כרכים, כריכה קשה.\n9. משניות קהתי + ברטנורא, גדול.\n10. חידושי רמב"ן על הש"ס, גדול.\n11. פני יהושע המאור, גדול\n12. ערוך השלחן עוז והדר, בינוני\n13. רמב"ם יד שבתאי\n14. רמב"ם המאור, קטן\n15. ריטב"א על הש"ס, גדול\n16. המאירי על הש"ס, המאור, 8 כרכים.\n17. כף החיים – הסט המלא\n18. משנה ברורה דירשו\n19. משנה ברורה איש מצליח גדול\n20. פסקי תשובות 7 כרכים (הרב רבינוביץ)\n21. סט צורבא\n22. משנה ברורה מנוקד גדול הוצאת לשם\nרשימה ג - שני פרסים לבחירה אחד מהרשימה או צירוף שנים מרשימה ב:\n23. סט חזון עובדיה השלם\n24. סט פניני הלכה\n25. תלמוד ירושלמי מאורי אור, פנינים.\n26. חידושי הר"ן מוסד הרב קוק 11 כרכים\n27. פניני הלכה מהדורה חדשה 22 כרכים\n28. רמב"ם המאור גדול\nרשימה ד - שלשה פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ג:\n29. דעת מקרא\n30. ש"ס יביע אומר\n31. שו"ע לשם, פנינים\n32. רשב"א מוסד הרב קוק 20 כרכים\nרשימה ה - 4 פרסים לבחירה אחד מהרשימה או צירוף מרשימות א-ד:\n33. שו"ע הבהיר, גדול\n34. טור שירת דבורה בינוני\n35. טור המאור 23 כרכים, בינוני\n36. ילקוט יוסף המלא\n37. ריטב"א 21 כרכים, מוסד הרב קוק'],
  'ui.aldlPub': ['פרסום להורים, תלמידים וצוות'],
  'ui.aldlPubOk': ['העלון פורסם להורים, תלמידים וצוות'],
  'amda.anyTile': ['ז׳–י׳'],
  'amda.admHint': ['גיליון לכל שכבה, ועמודות: שם משפחה, שם פרטי, כיתה, מקבילה. נכנסות שכבות ז׳–י׳. הרשימה נשמרת בגיליון הפרטי ובמכשיר.'],
  'ui.chPlusT': ['פתיחת שולחן נוסף'],
  'ui.ovRowN': ['לומדים'],
  'ui.ovTotAll': ['לומדים'],
  'ui.ovLearn': ['לומדים בפועל'],
  'ui.ovLearnSub': ['סיימו לפחות דף אחד'],
  'ui.ovCoord': ['רכז בשטח'],
  'ui.ovLast': ['קשר אחרון: {t}'],
  'ui.chNoRoom': ['כל הכבוד! פתח שולחן משלך ותזמין חברים'],
  'ui.chStrip': ['מצטרף לשולחן של {name}'],
  'ui.chaMnManP': ['לפתוח הגרלה בלי לחכות ליום ראשון'],
  'ui.chPickP': ['בוחרים לאיזה שולחן להצטרף — אפשר גם ליותר מאחד.', 'כל הזמנה היא בחירה נפרדת: אפשר להצטרף לאחת או לכמה. אם יש מקום — יושבים מיד.', 'בוחרים שולחן אחד, ומצטרפים מיד', 'בוחרים שולחן אחד - והכיסא נתפס כשאתה מסיים דף'],
  'ui.chWayH': ['בדרך אליך (עוד לא תופסים מקום)'],
  'ui.chWayJ': ['הצטרף, עוד לא סיים דף'],
  'ui.chWayL': ['סיים דף'],
  'ui.netLead': ['בוחרים קובץ — של משרד החינוך, או של ישיבה/מזכירות. הוא נקרא כאן, במכשיר שלך, ורק אלה נשלחים לגיליון הפרטי: ' +
                'בית ספר, שכבה, כיתה, שם, טלפון התלמיד וטלפון ההורה — של בני ז׳ וח׳ בישיבות בלבד. תעודות זהות, כתובות ותאריכי לידה לא יוצאים מהמכשיר. ' +
                'הקובץ מתמזג עם המאגר: מי שלא בקובץ נשאר, ולפני השמירה רואים בדיוק מה ישתנה. קובץ גדול נקרא מהר יותר מהמחשב.'],
  'ui.netNoGr': ['בקובץ יש גם ישיבות בלי תלמידי ז׳–ח׳, ולכן אינן ברשימה: {l}'],
  'ui.netNoRows': ['בקובץ אין בני ז׳ או ח׳ בישיבות ("ישיבת" בשם המוסד).'],
  'ui.netNoRows2': ['לפי העמודות שנבחרו אין בקובץ בני ז׳ או ח׳ עם שם מלא וישיבה. לא נשמר דבר.'],
  'ui.chFaq': ['את מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nבכמה שולחנות אפשר לשבת?\nכל אחד יכול לשבת בשלושה שולחנות ולא יותר. מה שאומר שאתה יכול להזמין 9 חברים לשולחנות שלך (אתה ועוד 3 בכל שולחן) או להצטרף לחברים שהזמינו אותך.\n\nמתי חבר תופס כיסא בשולחן?\nברגע שהוא בוחר להצטרף לשולחן שלך, אם יש בו מקום.\n\nאפשר להוציא תלמיד מהשולחן?\nלא. כשנפתחת הגרלה, מי שלא למד בשבעת הימים שלפניה מתחיל מחדש, והמקום שלו מתפנה.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.', 'איך זה עובד?\nפותחים שולחן ומזמינים חברים בוואטסאפ, או מצטרפים דרך קישור מחבר. אתם בוחרים אם להצטרף, ואם יש מקום אתם יושבים מיד. קיבלתם קישורים מכמה חברים? כל הזמנה היא בחירה נפרדת. אפשר להצטרף לשולחנות של כמה חברים, עד 3 שולחנות בסך הכול.\nבכל שולחן יש ארבעה מקומות. רואים את ההתקדמות של החברים ומעודדים זה את זה ללמוד. לא חייבים ללמוד יחד פיזית.\nאפשר להשתתף בעד *3 שולחנות בסך הכול*, כולל שולחנות של חברים. במסך רואים שולחן אחד, ובמספרים שמתחתיו עוברים לאחרים.\nסיימתם דף שלם בשבעת הימים האחרונים? יופיע לידכם ✓. אפשר ללמוד כל דף, לא חייבים דווקא את הדף השבועי.\nשולחן מלא שחבריו עומדים בתנאי הלימוד יכול להשתתף בהגרלת ארוחה לארבעה. ההגרלה נפתחת בידי מנהל התוכנית, לא אוטומטית.\n\nאת מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nמתי חבר תופס כיסא בשולחן?\nברגע שהוא בוחר להצטרף לשולחן שלך, אם יש בו מקום.\n\nאפשר להוציא תלמיד מהשולחן?\nלא. כשנפתחת הגרלה, מי שלא למד בשבעת הימים שלפניה מתחיל מחדש, והמקום שלו מתפנה.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.', 'את מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nמתי חבר תופס כיסא בשולחן?\nברגע שהוא בוחר להצטרף לשולחן שלך.\n\nאפשר להוציא תלמיד מהשולחן?\nלא. בכל הגרלה נכנסים שולחנות שכל הארבעה בהם למדו באותו שבוע. מי שלא למד השבוע מתחיל מחדש, והמקום שלו מתפנה.\n\nכמה שולחנות אפשר?\nעד 3 שולחנות סך הכל, כולל שולחן של חבר שהזמין אותך. כל שולחן מלא — עוד כניסה להגרלה.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.', 'את מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nמתי חבר תופס כיסא בשולחן?\nכשהוא מסיים דף. עד אז הוא בדרך אליך — ואפשר לדחוף אותו.\n\nאפשר להוציא תלמיד מהשולחן?\nלא. שולחן מלא ננעל ונכנס להגרלה, בלי החלפות.\n\nכמה שולחנות אפשר?\nעד 3 שולחנות סך הכל, כולל שולחן של חבר שהזמין אותך. כל שולחן מלא — עוד כניסה להגרלה.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.', 'את מי כדאי לצרף?\nחברים שאתה סומך עליהם שילמדו את הדף. אחרת השולחן שלכם לא יזכה!\n\nמה קורה אם הזמנתי מישהו והוא לא למד?\nבאסה! אבל בשבוע הבא תוכל להזמין חבר אחר במקומו. באמצע השבוע אי אפשר להחליף.\n\nאפשר להוציא תלמיד מהשולחן?\nלא! אבל אם הוא לא למד, הוא יוצא באופן אוטומטי בשבוע הבא.\n\nהשולחן שלנו זכה. מה עכשיו?\nכל הכבוד! אתם חבורה מנצחת, תמשיכו. השולחן נשאר בהגרלות הבאות.'],
  'ui.wkStart': ['הלימוד השבוע מתחיל כאן', 'הלימוד של השבוע מתחיל בדף {daf}'],
  'ui.wkCont': ['הלימוד של השבוע ממשיך לדף {daf}'],
  'ui.wkDone': ['הלימוד של השבוע מסתיים כאן'],
  'ui.chaMoreH': ['עוד כלים — הגרלה עכשיו, הודעות, לפי ישיבה'],
  'ui.chaMnMsgP': ['התראת ההשקה ונוסחים להעתקה'],
  'ui.chSeatPart': ['באמצע הלימוד'],
  'ui.qdShare': ['בוא לרביעייה שלי בהדף השבועי! כל שבוע שכולנו לומדים — כרטיס להגרלה.\n{url}\nהקוד: {code}'],
  'ui.chLandReg': ['להירשם להדף השבועי'],
  'ui.chLandOff': ['ללמוד דף גמרא בהדף השבועי של בני עקיבא.'],
  'ui.chYayFirst': ['השלמת את הדף הראשון שלך בהדף!'],
  'join.invSubFriend': ['נשלח לו קישור, ותלמדו את אותו הדף.'],
  'ui.chRefOther': ['כבר הצטרפת לשולחן של חבר אחר. אפשר לפתוח גם שולחן משלך.'],
  'ui.chOldH': ['איזה כיף שאתה כבר איתנו!'],
  'ui.chRule': ['לפחות 2 חברים חדשים בהדף השבועי. אחד יכול להיות חבר שכבר רשום.', 'מזמינים כל חבר שרוצים — חדש בהדף השבועי או כבר רשום.'],
  'ui.chMsrNone': ['שולחן אחד זכה בארוחה לארבעה. עוד אין לך שולחן מלא? מזמינים חברים, ונכנסים להגרלה הבאה.'],
  'ui.chMsrLost': ['הפעם לא זכיתם — השולחן שלכם נשאר בהגרלה הבאה.'],
  'ui.chaSelH': ['נבחרה קבוצה {g} — ממתינה לאישור שלך'],
  'ui.chaOkH': ['אושר — קבוצה {g}'],
  'ui.chaManP': ['לא רוצים לחכות לראשון? הגרלה עכשיו בין השולחנות המוכנים ({n} כרגע). אותה הגרלה, אותו אישור — וצורכת ארוחה מהמלאי. אף אחד לא יוצא מהשולחן.', 'הגרלה על השולחנות שהושלמו ({n} עכשיו), בלי לחכות ל-50. אותו מסלול: הקפאה, הגרלה, אישור, הודעה ושובר. צורכת ארוחה מהמלאי; הסף של 50 לא זז.', 'הגרלה על השולחנות שהושלמו ({n} עכשיו). אותו מסלול: הקפאה, הגרלה, אישור, הודעה ושובר. צורכת ארוחה מהמלאי. הגרלה נפתחת רק מכאן — אין פתיחה אוטומטית כל 50.'],
  'ui.dmWaitP': ['ממתינים שכל הארבעה ישלימו לימוד דף.'],
  'ui.dmReadyP': ['הרביעייה מושלמת. "מוכן להגרלה" סוגר את תמונת הזכאות — רק אז אפשר להגריל.'],
  'ui.dmProg': ['הצטרפו {j} מתוך 3 · למדו {l} מתוך 3'],
  'ui.chOldP': ['בוא תצטרף לאתגר חבר מביא חבר!', 'בשולחן של {by} יש מקום אחד לחבר שכבר רשום. הלימוד שלך מהשבוע האחרון נחשב.', 'בשולחן של {by} יש מקום לחבר אחד שכבר רשום.'],
  'ui.chPromoP': ['מזמינים 3 חברים, כל אחד לומד דף — ונכנסים יחד להגרלה.'],
  'ui.chHow2': ['כל אחד\nלומד דף', 'מי שמתחיל ללמוד\nראשון — יושב'],
  'ui.chHow1': ['שולחים קישור\nלחברים'],
  'ui.chHow3': ['כל אחד מכם לומד דף!\nוהשולחן בהגרלה'],
  'ui.chaLastMsg': ['ההגרלה הבאה באתגר החברים היא האחרונה! מי שעוד משלים קבוצה — זה הזמן: {url}'],
  'ui.chaDoneMsg': ['ההגרלה בסף {th} של אתגר החברים התקיימה ואושרה — קבוצה אחת זכתה בארוחה ל-4! השלמתם ולא זכיתם? הקבוצה נשארת בהגרלות הבאות. נותרו {left} הגרלות ממומנות.', 'ההגרלה של חבר מביא חבר התקיימה — שולחן אחד זכה בארוחה לארבעה! שולחן מלא שלא זכה נשאר בהגרלות הבאות. נשארו עוד {left} הגרלות.'],
  'ui.chaLaunchMsg': ['אתגר החברים של הדף השבועי יצא לדרך! מזמינים חברים חדשים ללמוד דף איתכם — ואם ארבעתכם משלימים לימוד דף, נכנסים יחד להגרלה על ארוחה ל-4 בבורגראנץ׳. הקישור האישי שלכם מחכה באפליקציה: {url}', 'חבר מביא חבר בהדף השבועי! מזמינים 3 חברים לשולחן שלכם (לפחות 2 חדשים), כל אחד לומד דף — ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳. הקישור האישי שלכם מחכה באפליקציה: {url}', 'חבר מביא חבר בהדף השבועי! מזמינים 3 חברים לשולחן שלכם (לפחות 2 חדשים). כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳. הקישור האישי שלכם מחכה באפליקציה: {url}', 'חבר מביא חבר בהדף השבועי! מזמינים 3 חברים לשולחן שלכם. כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳. הקישור האישי שלכם מחכה באפליקציה: {url}'],
  /* חבר מביא חבר — שולחן, ותיק, נוסח לנוער וניסוי חי (8.99.350). */
  'join.dmFinB': ['זו הדגמה — בלי התראות. עכשיו לומדים דף, והשולחן מתמלא.'],
  'ui.dmEnded': ['ההדגמה הסתיימה. המכשיר חוזר לחשבון שהיה בו.'],
  'ui.dmBackQ': ['לצאת מההדגמה ולחזור לחשבון שהיה במכשיר?'],
  'ui.dmBar': ['הדגמה · שום דבר כאן אינו אמיתי'],
  'ui.dmEndOk': ['ההדגמה הסתיימה — כל הרישומים שלה נמחקו.'],
  'ui.dmEndQ': ['לסיים את ההדגמה? כל הרישומים שלה יימחקו, וכל מכשיר יחזור לחשבון שהיה בו בפתיחה הבאה.'],
  'ui.dmEnd': ['סיום הדגמה', 'סיום הניסוי'],
  'ui.dmDraw': ['הגרלת דמה'],
  'ui.dmHere': ['כניסה להדגמה במכשיר הזה'],
  'ui.dmMine': ['המסך שלי בהדגמה'],
  'ui.dmShareMsg': ['הצטרפו להדגמה של אתגר "חבר מביא חבר" בהדף השבועי:\n{url}', 'בוא לשולחן שלי בהדף השבועי! כל אחד מאיתנו לומד דף אחד, ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳.\n{url}', 'בוא לשולחן שלי בהדף השבועי! כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳.\n{url}'],
  'ui.dmLinkH': ['הקישור שלך — שלחו אותו בעצמכם לבני המשפחה'],
  'ui.dmStartQ': ['להתחיל הדגמה? המכשיר הזה ייכנס להדגמה כמזמין, והחשבון שבו יחזור בסיום.'],
  'ui.dmStart': ['התחל הדגמה'],
  'ui.dmName': ['השם שיופיע בהדגמה'],
  'ui.dmP': ['אתה המזמין, ושלושה בני משפחה מצטרפים בקישור שלך בטלפונים שלהם — התקנה, הרשמה ולימוד אמיתיים, בעולם הבדיקה. אין פרס ואין שובר. בסיום — הכול נמחק, וכל מכשיר חוזר לחשבון שהיה בו.', 'אתה המזמין, ושלושה אנשים שבחרת מצטרפים בקישור שלך בטלפונים שלהם — התקנה, הרשמה ולימוד אמיתיים, עם המסכים וההודעות של התלמידים בדיוק, כולל הפרס. הכול בעולם נפרד: אף אחד אחר לא רואה ולא נספר, ואת הפרס מוסרים ידנית. בסיום — הכול נמחק, וכל מכשיר חוזר לחשבון שהיה בו.'],
  'ui.dmH': ['הדגמה משפחתית'],
  'ui.chOff': ['האתגר עוד לא התחיל.'],
  'ui.chLandBtn': ['נרשמים ולומדים'],
  'ui.chLandP': ['ללמוד דף גמרא בהדף השבועי. נרשמים, משלימים לימוד דף — ואתם בקבוצה שלו להגרלה על ארוחה ל-4.', 'נרשמים להדף השבועי ולומדים דף אחד. שלושת החברים הראשונים שמסיימים יושבים בשולחן של {name} — ונכנסים יחד להגרלה.', 'נרשמים להדף השבועי ומצטרפים לשולחן של {name}. כל אחד מכם לומד דף! ונכנסים יחד להגרלה.'],
  'ui.chLandHx': ['מזמינים אותך', 'מזמינים אותך לשולחן!'],
  'ui.chLandH': ['{name} מזמין אותך', '{name} מזמין אותך לשולחן שלו!', 'חבר הזמין אותך!', '{name} הזמין אותך!'],
  'ui.chShareMsg': ['בוא ללמוד איתי דף גמרא בהדף השבועי של בני עקיבא — נרשמים בדקה, ולומדים דף בשבוע.\nואם נהיה ארבעה שמשלימים לימוד דף, נכנסים יחד להגרלה על ארוחה ל-4 בבורגראנץ׳.\n{url}', 'בוא לשולחן שלי בהדף השבועי! כל אחד מאיתנו לומד דף אחד, ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳.\n{url}', 'בוא לשולחן שלי בהדף השבועי! כל אחד מכם לומד דף! ונכנסים יחד להגרלה על ארוחה לארבעה בבורגראנץ׳.\n{url}'],
  'ui.chTermsH': ['תנאי האתגר'],
  'ui.chStay': ['השלמתם ולא זכיתם? הקבוצה נשארת בהגרלות הבאות עד זכייה או סיום האתגר.'],
  'ui.chEnded': ['האתגר הסתיים. תודה לכל מי שהזמין, הצטרף ולמד!'],
  'ui.chLastNext': ['ההגרלה הבאה היא האחרונה באתגר!'],
  'ui.chWinTill': ['חלון ההשלמה פתוח עד {t}.'],
  'ui.chMsN': ['כבר {n} מצטרפים! נפתחה הגרלה נוספת!'],
  'ui.chMs1': ['הגענו ל-{n} מצטרפים! נפתחה הגרלה. יש לכם 24 שעות להשלים את הקבוצה והלימוד כדי להיכנס אליה!'],
  'ui.chDlvOne': ['כבר נמסרה ארוחה אחת לזוכים'],
  'ui.chDlv': ['כבר נמסרו {n} ארוחות לזוכים'],
  'ui.chNoMore': ['אין כרגע הגרלות נוספות מתוכננות.'],
  'ui.chLeftOne': ['נותרה הגרלה ממומנת אחת'],
  'ui.chLeft': ['נותרו {n} הגרלות ממומנות'],
  'ui.chCountNote': ['פתיחת הגרלה אינה זכייה: בכל הגרלה נבחרת קבוצה אחת.'],
  'ui.chCount': ['{n} מצטרפים חדשים באתגר · עוד {k} ונפתחת הגרלה', '{n} חברים חדשים כבר הצטרפו · עוד {k} ונפתחת הגרלה'],
  'ui.chStOut': ['הקבוצה לא אושרה להגרלה. לפרטים — מרכז התוכנית.'],
  'ui.chStLostMore': ['הפעם לא זכיתם. הקבוצה שלכם ממשיכה להגרלה הבאה.', 'הפעם לא זכיתם — השולחן נשאר בהגרלה הבאה.'],
  'ui.chStWon': ['זכיתם! ארוחת קומבינה ל-4. מרכז התוכנית ייצור איתכם קשר.'],
  'ui.chStWait': ['ההגרלה בוצעה! התוצאות יפורסמו אחרי אישור מרכז התוכנית.'],
  'ui.chStInDate': ['הקבוצה שלכם בהגרלה. ההגרלה תתקיים {d}.'],
  'ui.chStIn': ['החלון נסגר והקבוצה שלכם בהגרלה. מועד ההגרלה יפורסם כאן.'],
  'ui.chStQ0': ['כל הארבעה למדו! אתם בהגרלה ביום ראשון.', 'הקבוצה הושלמה! אתם בתור להגרלה הבאה.', 'השולחן מלא! אתם בהגרלה הבאה.', 'השולחן מלא! אם תיפתח הגרלה, אתם בה.'],
  'ui.chStQ': ['הקבוצה הושלמה! אתם בתור להגרלה הבאה (נפתחת בעוד {n} מצטרפים).'],
  'ui.chStWin': ['הקבוצה הושלמה! היא נכנסת להגרלה שנפתחה עכשיו.'],
  'ui.chStMeFr': ['חסר רק ש{by} ישלים לימוד דף — והקבוצה מושלמת.'],
  'ui.chStMeInv': ['חסר רק שאתה תשלים לימוד דף — והקבוצה מושלמת.'],
  'ui.chInvL': ['השלמת! עכשיו מחכים לעוד חברים חדשים של {by}.', 'למדת ✓ עכשיו מחכים שעוד חברים של {by} ילמדו.'],
  'ui.chInvNotL': ['נרשמת! כדי להיכנס לקבוצה של {by} — משלימים לימוד דף.', 'הצעד שלך: ללמוד דף. שלושת הראשונים שמסיימים יושבים בשולחן של {by}.'],
  'ui.chMeLearn': ['גם אתה צריך להשלים לימוד דף.'],
  'ui.chRemindMsg': ['נשאר לנו להשלים לימוד דף כדי שהקבוצה תיכנס להגרלה. כשתלמד, אל תשכח לדווח בהדף', 'חסר רק שתלמד דף בהדף השבועי — ואז השולחן שלנו בהגרלה על ארוחה לארבעה!'],
  'ui.chMidQ': ['בתור\nלהגרלה', 'בהגרלה\nהבאה'],
  'ui.chFreeSub': ['חבר חדש שנרשם דרך הקישור שלך'],
  'ui.chSeatReg': ['נרשם'],
  'ui.chFillHint': ['כל צלחת מתמלאת תוך כדי הלימוד'],
  'ui.chTblMid': ['ארוחת קומבינה\nל-4'],
  'ui.chPrize': ['ארבעה ליד השולחן — ארוחת קומבינה ל-4'],
  'ui.chNewChip': ['אתגר חדש'],
  'ui.chTitle': ['אתגר החברים'],
  /* העריכה רק בניהול, הדף — שיבוץ בלבד (8.99.340). */
  'ui.qbUnBad': ['לא אומת שהשאלה ירדה מהדף. נסו שוב, או הסירו אותה בדף עצמו.'],
  'ui.qbDafBad': ['נשמר במאגר, אבל העדכון בדף לא אומת. אפשר לערוך את השאלה בדף עצמו.'],
  'ui.qbPickSeg': ['בחרו קטע ופתחו את לשונית השאלה.'],
  /* כללי הכרטיסים החדשים — מוצ"ש ואבא (8.99.338). */
  'ui.tkhLB': ['משלימים את שני העמודים.', 'משלימים את שני העמודים — לפחות 10 דקות לימוד בדף. סיימתם במוצאי שבת (מצאת השבת עד ראשון ב-06:00) ועברתם את החידון? כרטיס הלימוד ניתן גם בפחות זמן.'],
  'ui.tkhFB': ['אבא מעניק לך את הכרטיס מהמכשיר שלו. כרטיס אחד על הדף של ההגרלה.', 'אבא מאשר מהמכשיר שלו שלמדתם יחד את הדף של ההגרלה — ומקבלים את שלושת הכרטיסים: לימוד, חידון ואבא.'],
  'ui.tkhQB': ['יש לך שני ניסיונות. הכרטיס הזה נוסף בנפרד.'],
  'ui.dqPassB': ['קיבלת כרטיס נוסף בהגרלה של השבוע.', 'כרטיס החידון שלך נרשם.'],
  'ui.dqFail2H': ['לא נורא, יש לך כרטיס הגרלה אחד.'],
  'ui.dqFail2B': ['ותזכורת: תמיד אפשר ללמוד עם אבא ולקבל ממנו כרטיס נוסף.'],
  /* כרטיסי ההגרלה — כל מסלול לעצמו, וכרטיס במקום שורה (8.99.326). */
  'ui.myTk0': ['🎟 עוד אין לך כרטיס בהגרלה של השבוע'],
  'ui.myTk1': ['🎟 יש לך כרטיס אחד בהגרלה של השבוע'],
  'ui.myTkN': ['🎟 יש לך {n} כרטיסים בהגרלה של השבוע'],
  'ui.myTkL': ['כרטיס על לימוד הדף'],
  'ui.myTkQ': ['כרטיס על החידון'],
  'ui.myTkF1': ['כרטיס מאבא'],
  'ui.myTkFN': ['{n} כרטיסים מאבא'],
  'ui.myTkHow': ['כרטיס על לימוד הדף, כרטיס על חידון שעבר, וכרטיס מאבא על כל לימוד משותף. הכרטיסים תקפים להגרלה של השבוע בלבד.'],
  'ui.tkHow': ['כרטיס על לימוד הדף (לפחות 10 דקות), כרטיס על חידון שעבר, וכרטיס מאבא על כל לימוד משותף — להגרלה של השבוע בלבד.', 'בכל מסלול: כרטיס על לימוד הדף (לפחות 10 דקות), כרטיס על חידון שעבר, וכרטיס על הענקה מאבא — להגרלה של השבוע בלבד.'],
  'ui.rafRule': ['כרטיסים, על הדף של השבוע שעבר: כרטיס על לימוד הדף (שני העמודים, לפחות 10 דקות כשהזמן ידוע), כרטיס על חידון שעבר (עד שני ניסיונות), וכרטיס על כל הענקה מאבא. מגילה ותענית יחד — כרטיס לימוד אחד וכרטיס חידון אחד. ההגרלה לפי מספר הכרטיסים. לפיד ו"אחר" בחוץ. זוכה אחד לכל מוסד שיש בו זכאים.'],
  /* השולחן של "חבר מביא חבר" (8.99.325) — כותרות, כפתורים והתנאים. */
  'ui.chCardH': ['אתגר החברים'],
  'ui.chMyGrpH': ['הקבוצה שלך'],
  'ui.chGrpN': ['הקבוצה שלך · {n}'],
  'ui.chOpenH': ['הקבוצה הבאה שלך'],
  'ui.chInvGrpH': ['הקבוצה של {by}'],
  'ui.chOwnBtn': ['פתח קבוצה משלך', 'פתח שולחן משלך'],
  'ui.chAlready': ['אתה כבר איתנו! הקישור הזה מיועד לחברים חדשים. רוצה לפתוח קבוצה משלך?'],
  'ui.chOwnAlso': ['בינתיים אפשר לפתוח קבוצה משלך. אותו דיווח לימוד ייחשב גם בקבוצה שהוזמנת אליה וגם בקבוצה שלך.', 'אותו לימוד נחשב גם בשולחן שהוזמנת אליו וגם בשולחן שלך.'],
  'ui.chTerms': ['שולחן = ארבעה חברים. כל מי שיושב בשולחן יכול לשלוח קישור לחברים.\nהמקום בשולחן נשמר כשמתחילים ללמוד. מי שמתחיל ראשון — יושב. השולחן מלא? פותחים שולחן משלך.\nכל אחד מכם לומד דף! דף כלשהו. לחבר חדש נספר לימוד מאז תחילת המבצע.\nבכל יום ראשון בבוקר מגרילים ארוחה לארבעה בבורגראנץ׳ בין השולחנות שכל הארבעה בהם למדו. מי שלא למד — יוצא מהשולחן, והמקום מתפנה. שולחן שזכה ממשיך גם להגרלות הבאות.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.', 'השתתפות בהגרלה: המזמין ו-3 חברים חדשים שנרשמו דרך הקישור שלו והשלימו לימוד דף בתקופת האתגר.\nבכל הגרלה נבחרת קבוצה אחת. קבוצה יכולה לזכות פעם אחת; קבוצה שלא זכתה נשארת בהגרלות הבאות.\nמספר הארוחות מוגבל למלאי שמוצג. כשהמלאי נגמר ולא הוארך — מתקיימת הגרלה אחרונה על הקבוצות שהושלמו.\nמרכז התוכנית מאמת את הקבוצה הזוכה לפני מסירת השובר.\nפרטי מימוש השובר מתואמים אישית עם הזוכים.\nבקבוצה רואים מי כבר למד. נשתף את ראש החטיבה שלכם בקבוצות שבניתם ובלימוד שלכם.', 'השתתפות בהגרלה: המזמין ו-3 חברים חדשים שנרשמו דרך הקישור שלו, וכל אחד מהם השלים לימוד דף — כל דף שהוא. לחברים החדשים נספר לימוד מתקופת האתגר; למזמין נספר גם לימוד מלפניה.\nבכל הגרלה נבחרת קבוצה אחת. קבוצה יכולה לזכות פעם אחת; קבוצה שלא זכתה נשארת בהגרלות הבאות.\nמספר הארוחות מוגבל למלאי שמוצג. כשהמלאי נגמר ולא הוארך — מתקיימת הגרלה אחרונה על הקבוצות שהושלמו.\nמרכז התוכנית מאמת את הקבוצה הזוכה לפני מסירת השובר.\nפרטי מימוש השובר מתואמים אישית עם הזוכים.\nבקבוצה רואים מי כבר למד ומי באמצע הלימוד. נשתף את ראש החטיבה שלכם בקבוצות שבניתם ובלימוד שלכם.', 'שולחן = אתה ו-3 חברים שהזמנת בקישור שלך. לפחות 2 מהם חדשים בהדף השבועי, ואחד יכול להיות חבר שכבר רשום.\nכל אחד מהארבעה משלים לימוד של דף. לחבר חדש נספר לימוד מאז שהצטרף; לחבר שכבר רשום — גם מהשבוע שלפני שהצטרף לשולחן; למזמין — כל לימוד.\nשלושת החברים הראשונים שמסיימים ללמוד יושבים בשולחן. מי שמסיים אחריהם — בשולחן הבא שלך.\nכל 50 חברים חדשים נפתחת הגרלה על ארוחה לארבעה בבורגראנץ׳, וזוכה בה שולחן אחד. שולחן שלא זכה נשאר בהגרלות הבאות; שולחן זוכה פעם אחת.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.', 'שולחן = אתה ועוד 3 חברים שהזמנת בקישור שלך: לפחות 2 חדשים בהדף השבועי, ואפשר חבר אחד שכבר רשום.\nכל אחד מכם לומד דף! דף כלשהו. לחבר חדש נספר לימוד מאז תחילת המבצע.\nכל חבר יושב בשולחן שהצטרף אליו, ולא זז ממנו. הזמנת יותר משלושה? הם יושבים בשולחן הבא שלך.\nכל 50 חברים חדשים נפתחת הגרלה על ארוחה לארבעה בבורגראנץ׳, וזוכה בה שולחן אחד. שולחן שלא זכה נשאר בהגרלות הבאות; שולחן זוכה פעם אחת.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.', 'שולחן = אתה ועוד 3 חברים שהזמנת בקישור שלך: לפחות 2 חדשים בהדף השבועי, ואפשר חבר אחד שכבר רשום.\nכל אחד מכם לומד דף! דף כלשהו. לחבר חדש נספר לימוד מאז תחילת המבצע.\nכל חבר יושב בשולחן שהצטרף אליו, ולא זז ממנו. הזמנת יותר משלושה? הם יושבים בשולחן הבא שלך.\nשולחן מלא נכנס להגרלה על ארוחה לארבעה בבורגראנץ׳, וזוכה בה שולחן אחד.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.', 'שולחן = אתה ועוד 3 חברים שהזמנת בקישור שלך — כל חבר שתרצה, חדש בהדף השבועי או כבר רשום.\nכל אחד מכם לומד דף! דף כלשהו. לחבר חדש נספר לימוד מאז תחילת המבצע.\nכל חבר יושב בשולחן שהצטרף אליו, ולא זז ממנו. הזמנת יותר משלושה? הם יושבים בשולחן הבא שלך.\nשולחן מלא נכנס להגרלה על ארוחה לארבעה בבורגראנץ׳, וזוכה בה שולחן אחד.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.', 'שולחן = אתה ועוד 3 חברים שהזמנת בקישור שלך — כל חבר שתרצה.\nכל אחד מכם לומד דף! דף כלשהו. לחבר חדש נספר לימוד מאז תחילת המבצע.\nכל חבר יושב בשולחן שהצטרף אליו, ולא זז ממנו. הזמנת יותר משלושה? הם יושבים בשולחן הבא שלך.\nשולחן מלא נכנס להגרלה על ארוחה לארבעה בבורגראנץ׳, וזוכה בה שולחן אחד.\nמספר הארוחות מוגבל. מרכז התוכנית מאמת את השולחן הזוכה לפני מסירת השובר, ומתאם את המימוש אישית.\nבשולחן רואים מי כבר למד ומי באמצע. נשתף את ראש החטיבה שלכם בשולחנות ובלימוד.'],
  'ui.chCopied': ['הקישור הועתק'],
  'ui.chLandNote': ['כבר רשום בדף השבועי? נרשמים כאן עם אותו שם ואותו טלפון — ונושיב אותך בשולחן.', 'בקבוצה רואים מי כבר למד.', 'בקבוצה רואים מי כבר למד ומי באמצע הלימוד.', 'כבר רשום בהדף השבועי? נרשמים כאן עם אותו שם ואותו טלפון — ונושיב אותך בשולחן.'],
  /* מסך סוף הדף — פחות מלל (8.99.321) */
  'ui.dqSomeB':  ['החידות נמצאות בתוך הדף, ליד הקטעים. אפשר לחזור ולענות על מה שנשאר — או לשלוח כך.'],
  'ui.dqNoneB':  ['השבוע החידון לא מחכה בסוף — הוא בתוך הדף: ליד הקטעים יש עיגול של חידה. חוזרים, עונים, ובסוף שולחים מכאן.',
                  'החידות מחכות בתוך הדף, ליד הקטעים. עונים נכון — נכנסים להגרלה.',
                  'החידות מחכות בתוך הדף, ליד הקטעים. עוברים את החידון - כרטיס נוסף בהגרלה.'],
  /* כרטיסים במקום נקודות, הזדמנות שנייה בחידון, כרטיס מאבא (8.99.324) */
  'ui.dqThanksB': ['העונים נכונה ייכנסו להגרלה.'],
  'ui.rafRule':   ['השבוע: סיום עמוד א וגם עמוד ב של דף ב, באותה מסכת. מגילה ותענית יחד — כל תלמיד נכנס פעם אחת. בלי תנאי חידון. לפיד ו"אחר" בחוץ. זוכה אחד לכל מוסד שיש בו זכאים.', 'כרטיסים, על הדף של השבוע שעבר, בכל מסלול לעצמו: כרטיס על לימוד הדף (שני העמודים, לפחות 10 דקות כשהזמן ידוע), כרטיס על חידון שעבר (עד שני ניסיונות), וכרטיס על כל הענקה מאבא. מי שלמד בשני המסלולים — כרטיסים בכל אחד. ההגרלה לפי מספר הכרטיסים. לפיד ו"אחר" בחוץ. זוכה אחד לכל מוסד שיש בו זכאים.'],
  'ui.rafPickNote': ['סמנו את המוסדות שייכנסו להגרלה. "למדו" — סיימו את שני העמודים של הדף. "זכאים" — עומדים בכל תנאי ההגרלה.'],
  'join.wkBodyDad': ['עונים ביחד על החידון של הדף — והבן נכנס להגרלה השבועית.'],
  'pair.lnAsk':  ['למדת את הדף עם {הורה}? זה בונוס בהגרלה.'],
  'pair.lnYes':  ['כן, למדנו ביחד'],
  'pair.tkParLate': ['ייכנס להגרלה הקרובה'],
  'pair.lnGiveLate': ['ההגרלה של השבוע הזה כבר נערכה, ולכן הכרטיס ל{בן} לא ייכנס אליה. ישר כוח על הלימוד!'],
  'pair.lnOk':   ['רשמנו! בונוס בהגרלה. {הורה} יקבל על כך הודעה.'],
  'pair.lnBoth': ['{הורה} כבר סימן שלמדתם ביחד — בונוס בהגרלה.'],
  'pair.lnHad':  ['הלימוד עם {הורה} נרשם — בונוס בהגרלה.'],
  'pair.okYes':  ['כן, למדנו'],
  'pair.thanksH': ['תודה'],
  'pair.thanksB': ['רשמנו את האישור שלך.'],
  'pair.lnPar':  ['ישר כוח על הלימוד עם {בן}! רשמנו שלמדתם ביחד — בונוס ל{בן} בהגרלה.',
                  'ישר כוח! רשמנו שלמדת עם {בן} — בונוס לו בהגרלה.'],
  /* נוכחות בשיעור — מסך בחירה בכל פעם (8.99.254). הנוסח הקודם הפנה
     לקישור הקטן "אני מסמן את כל הכיתה". */
  'panel.attIntro': ["פותחים את המסך הזה בתחילת השיעור. הוא נפתח על כל המסך, עם רשימת התלמידים של הישיבה שלכם.\nכל תלמיד לוחץ על השכבה, על הכיתה ועל השם שלו — ונרשם. מסך ירוק לרגע, והמסך חוזר להתחלה לתלמיד הבא.\nההמלצה שלנו: תנו לתלמידים לסמן את עצמם. הניחו את הטלפון או הטאבלט בכניסה, או העבירו אותו בין השולחנות. זה חוסך לכם זמן בשיעור, ומי שנרשם מקבל סימון שלמד את הדף גם באפליקציה שלו.\nמעדיפים לסמן בעצמכם? בתחתית רשימת השמות של כל כיתה — \"אני מסמן את כל הכיתה\": מסמנים את כל מי שנמצא, ושומרים פעם אחת.\nבסוף השיעור — \"יציאה\" בפינה."],
  'panel.attSub':   ['פותחים בתחילת השיעור, וכל תלמיד מסמן את עצמו.'],
  'panel.attGo':    ['הבנתי — לפתוח'],
  /* הודעת הזוכה — בלי "בשבוע הבא" (8.99.254). */
  'ui.rafWinB':     ['ניצור איתך קשר בשבוע הבא.', 'לחץ כדי לבחור את הפרס שלך — יש לבחור תוך יומיים.', 'לחץ כדי לבחור את הפרס שלך — יש לבחור תוך שבועיים.', 'לחץ כדי לבחור את הפרס שלך — יש לבחור עד יום חמישי בשעה 19:00.'],
  /* אין מועד לבחירה (8.99.568). */
  'ui.rafPrzNone':  ['עוד לא בחר · עד {due}'],
  'ui.przDue': ['יש לבחור עד {due}. אחרי זה המערכת תגריל בשבילך אחד מחמשת הפרסים.'],
  'ui.przDueDad': ['יש לבחור עד {due}. אחרי זה המערכת תגריל לו אחד מחמשת הפרסים.'],
  /* כפתור הזוכה — בלי "זכית!!" (8.99.279): התמונה כבר אומרת. */
  'ui.rafGoWin':    ['זכית!! כעת המשך ללמוד בכל הכוח!'],
  /* ההודעות לתלמידים ולהורים — נוסח חדש (8.99.201). נוסח ישן
     שפורסם פעם בגיליון היה גובר עליו לנצח. */
  'ui.linkWa': [
    "בנים יקרים,\n\nמוזמנים להכיר את *הדף האינטראקטיבי* 📱\n\nדרך חדשה ומהנה ללימוד גמרא בזמנכם הפנוי 📖\n\nאפליקציה שהופכת את לימוד מסכתות תענית ומגילה למשימה שכל אחד יכול לצלוח 💪\n\n🎁 בכל שבוע מגרילים פרסים בין המשתתפים!\n\nלהצטרפות כנסו:\n{url}\n\nבאהבה,\n",
    "*השנה אתה מסיים מסכת.*\n\nדף אחד בשבוע. זה הכל.\n\nמתחילים בפרשת בראשית, ומסיימים בחגיגת סיום לפני שבועות.\n\n*ואיך לומדים?*\nאיך שבא לך — בקבוצה, בחברותא, בבית עם אבא או אח גדול, או לבד.\n\nהדף נפתח בטלפון קטע אחר קטע, עם הביאור לצידו:\n{url}\n\nבאהבה,\nצוות {inst}"
  ],
  'ui.dadWa': [
    "הורים יקרים,\n\nמוזמנים להכיר את *הדף השבועי* 📖\n\nדרך חדשה ומהנה ללימוד גמרא בערבים עם הבן 🌙\n\nאנחנו יודעים כמה מחבר ומקרב לימוד של אבא ובן 🤝\n\nהאפליקציה הופכת את לימוד מסכת תענית או מגילה למשימה מהנה שכל אחד יכול לצלוח 💪\n\nמתחילים בבראשית ומסיימים בשבועות, וחוגגים יחד עם הבן 🍷\n\nלהצטרפות כנסו:\n{url}\n\nבאהבה,\n",
    "*יש לך השנה ההזדמנות לסיים מסכת עם הבן שלך.*\n\nדף אחד בשבוע. ביחד.\n\nהגמרא נפתחת לפניכם, מוסברת מתחילתה ועד סופה, שלב אחר שלב. אתם רק צריכים ללמוד בחברותא.\n\nמתחילים בפרשת בראשית, ולקראת שבועות חוגגים סיום — ביחד.\n\nנרשמים כאן, וגם מצרפים את הבן:\n{url}"
  ],
  /* לימוד משותף: בונוס, לא כרטיס להגרלה — הכרטיס הוא החידון.
     ושורת המבצע של "בין כיפור לסוכות" ירדה. */
  'ui.lockAsk':   ['רוצה לקבל התראה כשהדף ייפתח? לחץ כאן'],
  'pair.campH':   ['מבצע בין כיפור לסוכות: לומדים ביחד אבות ובנים ונכנסים להגרלה.'],
  'pair.askB':    ['אם למדתם ביחד — אתה נכנס להגרלה.'],
  'pair.askKidB': ['בוא נכניס אותו להגרלה, כדי לעודד אותו להמשיך!'],
  'pair.dfltB':   ['רשמנו שלמדתם יחד — {בן} נכנס להגרלה.'],
  'pair.notifyAsk': ['לשלוח ל{שותף} התראה שלמדתם יחד?'],
  'pair.bothB':   ['נכנסת להגרלה של השבוע. ישר כוח לשניכם!'],
  'pair.okH':     ['נכנסת להגרלה!'],
  'pair.okB':     ['אתה בהגרלה על תו הזהב.\nבשעות הקרובות {הורה} יקבל על כך הודעה.'],
  'pair.okKidH':  ['הוא בהגרלה!'],
  'pair.okKidB':  ['{בן} נכנס להגרלה על תו הזהב.\nבשעות הקרובות הוא יקבל על כך הודעה.'],
  'pair.okAskB':  ['{name} סימן שלמדתם יחד, והוא נכנס להגרלה.', '{name} סימן שלמדתם יחד.'],
  'pair.pushB':   ['{name} סימן שלמדתם יחד את {daf}, והוא נכנס להגרלה. לחצו כאן לאישור.',
                   '{name} סימן שלמדתם יחד את {daf}. לחצו כאן לאישור.'],
  'pair.pushKidB':['{name} סימן שלמדתם יחד את {daf}. נכנסת להגרלה!',
                   '{name} סימן שלמדתם יחד את {daf} — בונוס בהגרלה!'],
  /* קבוצת הוואטסאפ — נוסח חדש, ומוצעת גם להורה (8.99.93). */
  'join.waBody':      ['"הדף השבועי לנוער" — הקבוצה של התוכנית.',
                       'קבוצה שקטה, בעיקר מידע לקראת שבת למי שרוצה ללמוד בשבת.'],
  /* שלב 4 בעמוד הצוות היה ריק בכוונה, ועכשיו יש בו "רגע ההתראות"
     בכיתה. ריק שפורסם פעם היה גובר עליו לנצח. */
  'tzevet.step4':     ['', 'בסוף השיעור: בקש מכולם לפתוח את האפליקציה וללחוץ "כן, שיודיעו לי" — דקה אחת, יחד.'],
  /* עמוד הצוות — הסריקה במרכז (8.99.225). */
  'tzevet.kidsH':     ['הקישור לתלמידים'],
  'tzevet.qrCap':     ['לסריקה'],
  /* "חידה" ← "חידון" (8.99.92). */
  'join.wkBody':      ['עונים נכון על החידה של הדף — ונכנסים להגרלה השבועית.',
                       'עונים נכון על החידון של הדף — ונכנסים להגרלה השבועית.'],
  /* החידה בדף: בלי "נכון" ובלי "נכנסת להגרלה" — ההגרלה נקבעת
     בשליחת החידון בסוף הדף (8.99.247). */
  'ui.qRight':        ['תשובה נכונה! נכנסת להגרלה השבועית.'],
  'ui.soonAsk':       ['רוצה לקבל התראה כשהוא יעלה?'],
  'ui.hitLink':       ['איך מחזירים את ההתראות ←'],
  'ui.qYrBtn':        ['הפירוש לנוער'],
  /* מסגרת וואטסאפ — עלתה לראש המסך וקוצרה. */
  'guide.intro':      ['אלו שלבי ההתקנה — קראו עד הסוף, ורק אז פתחו את התפריט:', 'אלו שלבי ההתקנה:'],
  'join.wzInstBDad':  [''],
  'head.roleYeshiva': ['ראש הישיבה'],
  'head.roleChativa': ['ראש החטיבה'],
  'head.roleRachez':  ['רכז תורה לשמה'],
  'tzevet.mySaySent': ['ההודעה יצאה. היא תגיע אליהם תוך דקה.'],
  'head.saySent':     ['ההודעה יצאה. היא תגיע אליהם תוך דקה.'],
  /* בריף 30.9 (8.99.81): "הכי טוב בכרום", ואייקון במקום הסבר. */
  'askui.waBoxOT':   ['ההתקנה עובדת רק בכרום'],
  'askui.inAppH':    ['נראה שהדף פתוח בתוך וואטסאפ'],
  'join.wzInstNote': ['ייפתח חלון של הטלפון — לוחצים "התקן", ואז פותחים את האייקון החדש שבמסך הבית.'],
  'askui.waBoxT':    ['פתחתם את הקישור ישר מוואטסאפ?', 'אתם באפליקציה של וואטסאפ או בכרום?'],
  'askui.waBoxB':    ['משם זה לא יעבוד. העתיקו את הקישור והדביקו אותו בכרום.',
                      'ההתקנה עובדת רק בכרום. בכל דפדפן אחר עלולה להופיע ההודעה ' +
                      '"אפליקציה לא בטוחה נחסמה" — בכרום היא לא מופיעה.',
                      'ההתקנה עובדת רק בכרום.'],

  /* הפסקה שהחליפה את כפתור הלוח כשלא היה קוד במכשיר. היא
     הסבירה מנגנון פנימי למי שהלוח שייך לו, והנימוק שמאחוריה
     לא היה נכון — עמוד הלוח נפתח יפה גם בלי קוד. */
  'ui.cbShared': ['הישיבה כבר רשומה, והלוח שלה נפתח בקישור אישי. ' +
                  'רכז התוכנית ישלח לך אותו — ומאז הכול כאן.'],

  /* ארבעת השלבים שאחרי ההתקנה — הלוח, המילה לתלמידים, הדף
     והסיום. "ברגע שהוא קיבל עדכונים אין יותר קשב מזה." ההמשך
     יגיע כהתראה, כשיהיה. המפתחות s4/s4b חזרו בשימוש אחר
     (בדיקת ההתראות), ולכן אינם כאן. */
  'trip.s5':  ['ואפשר לדבר איתם'],
  'trip.s5b': ['כתבו משהו — ההודעה תגיע לכל תלמיד שהתקין.'],
  'trip.s6':  ['וזה מה שהם מקבלים בכל שבוע'],
  'trip.s6b': ['הקישו על הדף ותראו איך זה עובד אצלם.'],
  'trip.s7':  ['זהו, סיימתם'],
  'trip.s7b': ['האפליקציה על הטלפון שלכם, ומכאן זה רץ לבד.'],

  'join.wzNoteT': ['שנודיע לך כשיש דף חדש?'],
  'join.wzNoteB': ['הודעה אחת כשיוצא דף חדש, ואם זכית בהגרלה. לא יותר מזה, ואפשר לבטל מתי שרוצים.',
                  'עדכון אחד בשבוע, ואם זכית בהגרלה. לא יותר מזה, ואפשר לבטל מתי שרוצים.'],

  'join.wzInstB': ['משם נדע להודיע לך כשיש דף חדש — ואם זכית בהגרלה.'],
  'tzevet.askInstB': ['משם יגיעו העדכונים — גם כשהטלפון נעול.'],
  'head.askInstB': ['משם יגיעו העדכונים — גם כשהטלפון נעול.'],

  'ui.thanks1': ['אנא בקש מהר״מים ללמוד עם התלמידים כמה דקות עם האפליקציה, וכך לעודד את התלמידים להצטרף לדף השבועי.'],
  'ui.thanks2': ['הכנו לר״מים קישור בו יוכלו להשתמש בכיתה.'],
  'ui.thanksH': ['תודה על ההצטרפות!'],

  'fit.title': ['עבור מי התוכנית', 'עבור מי התוכנית?', 'למי מתאימה התוכנית'],

  /* הדלת למי שלא מצליח להתקין. הנוסח הישן הבטיח מסלול שנשבר
     בשקט, ואיים על מי שכבר נתקע. הוא יצא מהמשחק כדי שהנוסח
     שבקוד — הדלת שמובילה לאדם — יגיע למסך גם אצל מי שהשכבה
     המפורסמת עדיין יושבת אצלו. */
  /* איש קשר אחד הפך לשניים: ראש החטיבה, ורכז הצוות שמריץ
     ביום-יום. הנוסח הישן יוצא מהמשחק כדי שהתוויות החדשות
     יגיעו למסך גם אצל מי שהשכבה המפורסמת יושבת אצלו. */
  'ui.whoLabel': ['מי מרכז את התוכנית בישיבה'],
  'ui.phoneLabel': ['טלפון לחזרה'],

  'join.wzSkip': ['לא מצליח להתקין — להירשם בכל זאת'],
  'join.wzSkipB': ['ההרשמה עלולה להימחק, ותצטרך להירשם שוב.'],

  /* עמוד הצוות. הנוסחים האלה פורסמו לגיליון בשלב מוקדם, ומאז
     הוחלפו — ופרסום גובר על הקוד, ולכן שינוי הקוד לבדו לא הגיע
     למסך. הרישום כאן מוציא אותם מהמשחק ומחזיר את מה שבקוד.

     "השנה יש לך כלי ש..." הייתה הצהרה על ערך לפני שאדם ראה
     משהו; במקומה פנייה שמזמינה להסתכל. */
  'tzevet.h1': ['ר"מ יקר!', 'להנגיש לכל תלמיד סיום מסכת'],
  'tzevet.lead': [
    'השנה יש לך כלי שיעזור לכל תלמיד בכיתתך לחוות בעצמו את הסיפוק של סיום מסכת.',
    'הגמרא נפתחת לפניהם, מוסברת שלב אחר שלב, בליווי ביאור ומצגת.'
  ],
  /* הסוגריים היו נחוצים כשהקישור ישב רחוק; עכשיו הוא ממש מתחת
     למשפט, והם רק חוזרים על מה שהעין כבר רואה. */
  'tzevet.step3': [
    'שלח את הקישור לקבוצת הכיתה (הקישור נמצא כאן למטה)',
    'שלח את הקישור לקבוצת הכיתה (הקישור נמצא כאן למטה).',
    'לשלוח לקבוצת הכיתה את הקישור להצטרפות.',
    'הזמן את התלמידים להצטרף!'
  ],
  /* "כך זה ייראה" תיאר את הצורה; הנוסח החדש אומר מה יקרה. */
  'tzevet.brdSkel': ['כך זה ייראה'],
  'tzevet.foot': ['שאלה? כתבו לרכז התוכנית.', 'שאלה?'],
  'tzevet.footWa': ['כתבו לרכז התוכנית'],
  /* "לוח הלימוד" הצטרף לרשימה: אם הנוסח הזה פורסם פעם, הוא
     היה ממשיך לדרוס את השאלה החדשה — והר"ם היה ממשיך לראות
     מילה ריקה במקום את מה שהוא בא לדעת. */
  'tzevet.brdH': ['לוח לימוד', 'לוח הלימוד', 'מי מתלמידיך הצטרפו?'],
  /* נקודות — כל נוכחות היא הדף כולו עם החידון (8.99.292). */
  'ui.ptsUnkB': ['אין ציון חידון שמור לתלמיד הזה — הנקודות לא ידועות.'],
  'ui.ptsNone': ['עוד אין דף שלם עם חידון בציון 80% ומעלה או אישור בנוכחות.',
                'עוד אין דף שלם עם חידון בציון 80% ומעלה, ואין נוכחות בשיעור.'],
  'ui.ptsRow': ['{mas} {daf} · {s} · ‎+10'],
  'ui.ptsHow': ['10 נקודות לכל דף שנלמד כולו, עם חידון בציון 80% ומעלה או אישור צוות בנוכחות שענה על החידון. פעם אחת לכל דף.',
               '10 נקודות לכל דף שנלמד כולו עם חידון בציון 80% ומעלה, או שהתלמיד סומן עליו בנוכחות בשיעור.'],
  'ui.ptsConf': ['אושר בנוכחות'],
  'ui.myPtsHow': ['10 נקודות לכל דף שהשלמת עם חידון, או שאושר בנוכחות כולל חידון. כל דף נספר פעם אחת.'],
  /* החידון — שליחה בלי מכשולים, תיקון הטעויות בלבד (8.99.354). */
  'ui.qPicked': ['תשובתך נשמרה. אפשר לשנות אותה עד השליחה הסופית בסוף הדף.'],
  'ui.dqAllB': ['רוצה לבדוק שוב? אפשר לחזור לדף ולעבור על החידות. השליחה סופית — אחריה אי אפשר לשנות.'],
  'ui.dqSend': ['שליחה סופית'],
  'ui.dqFail1B': ['יש לך עוד ניסיון אחד: חוזרים לדף ועונים על החידון מחדש.'],
  'ui.dqAgain': ['להתחיל את החידון מחדש'],
  'ui.dqSaving': ['שומרים את התשובות…'],
  'ui.dqSaveErrH': ['התשובות עוד לא נשמרו.'],
  'ui.dqResend': ['לשלוח שוב']
};

/* ============================================================
   עמדת לימוד — ניהול ← מה קורה ← עמדת לימוד.
   ============================================================
   טלפון או טאבלט שעומד בכניסה. תלמיד ניגש, לוחץ שכבה, כיתה
   ושם — ונרשם. ✓ לרגע, והמסך חוזר להתחלה לתלמיד הבא.
   {w} = מספר השבוע, {n} = מספר, {c} = כיתות, {slot} = המועד.
   שעות המועדים (slot…T) כתובות "08:00-09:30" — לפיהן העמדה בוחרת
   לבד את המועד של עכשיו.
   ============================================================ */
var AMDA = {
  /* מה שהתלמיד רואה */
  brand1:  'הדף השבועי',
  brand2:  'של בני עקיבא',
  title:   'למדתי את הדף השבועי',
  titleO:  'נרשמים לשיעור',
  week:    'שבוע {w}',
  pickG:   'באיזו שכבה אתה?',
  pickC:   'באיזו כיתה?',
  pickN:   'לחץ על השם שלך',
  /* מי מסמן — מתג בראש העמדה (8.99.426) */
  tabSelf: 'אני מסמן',
  tabKiosk:'התלמידים מסמנים',
  /* ההנחיה למורה כשהתלמידים מסמנים — עד הרישום הראשון. ריק = לא מוצגת */
  tipB:    'מניחים את הטלפון בכניסה.',
  tip:     'כל תלמיד לוחץ על השם שלו, ובסוף השיעור לוחצים "שמור".',
  /* "אני מסמן": לחיצה מסמנת, לחיצה נוספת מסירה. {n} {m} מספרים */
  selfCnt: '{n} מתוך {m} נמצאים',
  selfAll: 'סמן את כולם',
  selfNone:'נקה הכל',
  /* "אני מסמן בעצמי" (מאזור הצוות) — אותו סימון, בלשון אל המורה */
  done:    'נרשם. כל הכבוד!',
  doneO:   'נרשמת. תודה שבאת!',
  had:     'נכחת היום',
  exit:    'יציאה',
  exitAsk: 'לסיים את רישום הנוכחות?',
  /* "שמור" בתחתית, הסיכום לפניו, והשמירה המאומתת. {n} מספר */
  save:    'שמור',
  savePend:'{n} רישומים עוד לא אומתו בגיליון',
  finQ:    'לשמור את הנוכחות?',
  finN:    'נרשמו {n} בפתיחה הזו',
  finN0:   'עוד לא נרשם אף אחד בפתיחה הזו',
  finGo:   'שמור',
  finQuit: 'יציאה בלי לשמור',
  saving:  'שומר…',
  saveOk:  'נשמר בהצלחה',
  /* מתחת ל"נשמר בהצלחה", כשנרשמו בדף השבועי. {n} מספר התלמידים.
     savePts — אור עציון: 10 לכל נוכחות; savePtsD — שאר המוסדות:
     10 לדף, פעם אחת לכל דף. */
  savePts: '{n} תלמידים קיבלו 10 נקודות',
  savePtsD:'{n} תלמידים - 10 נקודות על הדף (פעם אחת לכל דף)',
  saveBad: 'השמירה עוד לא הושלמה',
  saveBadN:'{n} רישומים עוד לא הגיעו לגיליון. הם שמורים במכשיר ולא יאבדו.',
  saveBadK:'השינוי בסוג הלימוד לא אומת בגיליון.',
  saveRetry:'נסה שוב',
  /* תיקון סוג הלימוד שאושר ועוד לא אומת בגיליון */
  finFix:  'תיקון סוג הלימוד עוד לא אומת - יישלח ויאומת בשמירה הזו',
  fixPend: 'תיקון סוג הלימוד שאישרת עוד לא אומת בגיליון. הוא שמור במכשיר - פתחו את הנוכחות ולחצו "שמור".',
  /* היציאה שואלת מה למדו, והמתג בראש העמדה */
  exitQ:   'מה למדתם עכשיו?',
  exitD:   'את הדף השבועי',
  exitO:   'לימוד רגיל',
  exitL:   'שיעור כיתה',
  exitStay:'חזרה לרישום',
  exitSwSub:'כבוי = לימוד רגיל',
  exitGo:  'יציאה',
  dafName: 'דף {d}',
  chipD:   '📖 הדף השבועי',
  chipO:   '📖 לימוד רגיל',
  /* החלפת המועד מתוך העמדה, כשהשעה בחרה לא נכון */
  slotChip:'שינוי',
  slotQ:   'באיזה מועד?',
  slotSub: 'מי שכבר נרשם נשאר במועד הקודם.',
  /* בחירת הדף מתוך העמדה — לחיצה על הדף שבשורה העליונה */
  dafQ:    'על איזה דף מסמנים?',
  /* בשיעור כיתה, מתחת לשורת המועד */
  kBoard:  '📋 לוח הכיתה - השתתפות יפה / ביטול תורה',
  kSeatOn: '🪑 בחירת מקום: דלוק',
  kSeatOff:'🪑 בחירת מקום: כבוי',
  kindOk:  'עודכן לכל מי שנרשם: {k}.',
  kindFail:'השינוי לא אומת בגיליון. פתח את הנוכחות שוב ובחר ביציאה.',
  /* השעות שבהן "הדף השבועי" דלוק לבד: יום (א–ש) ושעות, מופרדים בפסיק */
  dafTimes:'ה 14:00-14:45, א 11:30-12:30',
  /* המועדים — שם ושעות */
  slotPray:   'לימוד אחרי התפילה',
  slotPrayT:  '08:00-09:30',
  slotB10:    'הפסקת 10',
  slotB10T:   '10:00-11:00',
  slotB1230:  'הפסקת 12:30',
  slotB1230T: '12:00-13:00',
  slotB1430:  'הפסקת שתיים וחצי',
  slotB1430T: '13:00-14:00',
  slotNoded:  'בית מדרש נודד',
  slotNodedT: '18:00-23:00',
  /* רישום של איש צוות (לא בעמדה — בגיליון ובדוחות של הבעלים) */
  slotGen:    'רישום צוות',
  /* השעה הגדולה באריח (ספרות שעון). ריק = ציור במקום ספרות. */
  slotPrayBig:  '',
  slotB10Big:   '10:00',
  slotB1230Big: '12:30',
  slotB1430Big: '14:30',
  slotNodedBig: '',
  slotNow:      'עכשיו',
  /* המסך בניהול */
  admH:    'נוכחות בשיעור',
  admLead: 'תלמיד ניגש למכשיר, לוחץ שכבה, כיתה ושם - ונרשם. המועד והדף השבועי נבחרים לבד לפי השעה, ואפשר לשנות. מי שנרשם בדף השבועי נספר כמי שלמד את הדף - בלוח, במונים ובאפליקציה שלו, גם אם עוד לא התקין.',
  admWhen: 'מתי?',
  admTrack:'איזו מסכת?',
  admOpen: 'פתח - הדף השבועי',
  admOpenO:'פתח - לימוד רגיל',
  admOne:  'פתח נוכחות',
  admSelf: 'אני מסמן בעצמי',
  admDaf:  'לומדים עכשיו את הדף השבועי?',
  admDafOn:'כן - הדף השבועי',
  admDafOff:'לא - לימוד רגיל',
  admDafAuto:'נקבע לבד לפי השעה. הדף השבועי דלוק ב: {t}',
  admDafHand:'נבחר ידנית. לחיצה נוספת מחזירה לפי השעה ({t}).',
  /* קטגוריה עם כותרת שבוחרים בכל פתיחה (לא נספרת כלימוד הדף, כמו לימוד רגיל) */
  admDafTtl:'כותרת משלי',
  ttlQ:    'מה הכותרת?',
  ttlPh:   'למשל: הכנה לחנוכה',
  ttlNeed: 'כתבו כותרת לפני הפתיחה',
  ttlOld:  'כותרות קודמות',
  ttlDel:  'מחיקת הכותרת מהרשימה',
  /* רישום שלא שויך — שם שמתאים ליותר מנרשם אחד. {n} {m} מספרים */
  ambN:    '{n} רישומי נוכחות לא שויכו לתלמיד - השם מתאים לכמה נרשמים',
  ambHow:  'הם נשארים בנוכחות, אבל לא נספרים כלימוד עד שהכפילות ב"לומדים" תוכרע (שכבה, כיתה או שם שונים).',
  ambM:    '{m} התאמות',
  quick:   'נוכחות בשיעור',
  admInst: 'בית הספר',
  admInstNone:'- בחר -',
  admNoInst:'בלי בית ספר, מי שלמד את הדף נספר כאן - אבל לא יסומן לו באפליקציה.',
  admLoad: 'טען קובץ תלמידים (אקסל)',
  admRe:   'החלף את קובץ התלמידים',
  admPull: 'טען את הרשימה מהגיליון',
  admHint: 'גיליון לכל שכבה, ועמודות: שם משפחה, שם פרטי, כיתה, מקבילה. נכנסות כל השכבות שבקובץ. הרשימה נשמרת בגיליון הפרטי ובמכשיר.',
  admHave: '{n} תלמידים · {c} כיתות',
  admNone: 'עוד לא נטענה רשימת תלמידים.',
  admSess: '{slot} · היום נרשמו {n}',
  admCntH: 'כמה פעמים כל תלמיד היה',
  admCntTot:'הדף השבועי {d} · שיעורים {o} · בית מדרש נודד {n}',
  admCntRow:'דף {d} · שיעורים {o} · ביהמ״ד {n}',
  admCntNone:'עוד אין רישומים.',
  admCntL: 'שיעור כיתה {l}',
  admCntLTot:'שיעור כיתה (חובה, בנפרד) {l}',
  admOpenL:'פתח נוכחות לשיעור',
  admOpenLD:'פתח - לומדים בשיעור את הדף השבועי',
  seatAskQ:'אחרי הרישום - לבחור מקום בכיתה?',
  seatAskOff:'בלי מקומות',
  seatAskOn:'כן, מפת הכיתה',
  seatDone:'המקום נשמר',
  mkUndoP:'↶ ביטול ✓',
  mkUndoD:'↶ ביטול ✗',
  admCntP: 'השתתפות יפה {p}',
  admCntD: 'ביטול תורה {d}',
  /* שיעור כיתה — כיתה אחת, מפת מקומות, לוח סימון */
  lessonsH:   'שיעורי כיתה',
  lessonsLead:'שיעור חובה קבוע לכיתה אחת - נספר בנפרד משיעורי הרשות. ברישום הנוכחות מופיעים רק תלמידי הכיתה, והרישום רגיל. אם תבחר "מפת הכיתה", אחרי ה-✓ כל תלמיד לוחץ איפה הוא יושב, ובלוח הכיתה אתה מסמן ✓ או ✗ לפי המקומות.',
  lessonName: 'שיעור {cls} · יום {day}',
  lessonTag:  'שיעור כיתה',
  /* "כיתה אחרת" — כל כיתה שברשימה, נספרת כשיעור כיתה. {a}–{b} — השכבה
     הראשונה והאחרונה שברשימה (8.99.454). */
  anyTag:     'כיתה אחרת',
  anyTile:    '{a}-{b}',
  anyQ:       'איזו כיתה?',
  anySub:     'רק תלמידי הכיתה יופיעו ברישום, והרישום נספר כשיעור כיתה.',
  days:       'ראשון,שני,שלישי,רביעי,חמישי,שישי,שבת',
  lessonAdd:  'הוסף שיעור',
  lessonG:    'שכבה',
  lessonC:    'כיתה',
  lessonDay:  'יום',
  lessonCols: 'כמה שולחנות בכל טור, מימין לשמאל כפי שהמורה רואה (למשל 3,3,3,4,4)',
  lesBad:     'צריך שכבה, כיתה, ומספרי שולחנות מופרדים בפסיקים.',
  lesDel:     'למחוק את השיעור?',
  lesSaving:  'שומר את השיעורים…',
  lesSaved:   'השיעורים נשמרו בגיליון',
  lesNoSave:  'השיעורים נשמרו במכשיר, הגיליון לא אישר',
  admBoard:   'לוח הכיתה - סימון השתתפות',
  pickSeat:   'איפה אתה יושב?',
  seatSkip:   'דלג',
  seatFree:   'מקום פנוי',
  teacher:    'שולחן המורה',
  bHere:      'נרשמו {n} מתוך {of}',
  bLead:      'לחץ על תלמיד: ✓ השתתפות יפה, ✗ ביטול תורה.',
  bPlace:     'לחץ על מקום פנוי בשביל {n}',
  bNoSeat:    'הגיעו, בלי מקום - לחץ ואז על מקום',
  bAbsent:    'עוד לא נרשמו - לחץ כדי לסמן נוכחות',
  bAskHere:   'לסמן ש{n} נוכח?',
  /* ניהול כיתה לומדת (8.99.807) — המתג "מה מסמנים עכשיו", ברשימה, במפה וכשהתלמידים
     מסמנים. "נוכח" בלבד אינו נרשם כלימוד הדף. {n} {m} {l} {of} מספרים */
  mdh:        'נוכח',
  mdl:        'למד בחוברת',
  mdp:        'השתתפות יפה',
  mdS:        'מקומות',
  selfCntL:   '{n} מתוך {m} נוכחים · {l} למדו',
  allL:       'כל הנוכחים למדו',
  noneL:      'נקה "למד בחוברת"',
  puUndo:     'ביטול השתתפות יפה אחת',
  pickNL:     'למדת בחוברת? לחץ על השם שלך',
  pickNP:     'השתתפת יפה? לחץ על השם שלך',
  hadL:       'למדת בחוברת',
  hadP:       'סימנת השתתפות',
  doneL:      'נרשם שלמדת בחוברת. כל הכבוד!',
  doneP:      'נרשמה השתתפות יפה. כל הכבוד!',
  dupP:       'כבר סימנת השתתפות יפה בשיעור הזה',
  kMap:       '🗺 מפת הכיתה',
  mapHere:    'נוכחים {n} מתוך {of} · למדו בחוברת {l}',
  mapLeadh:   'לחץ על תלמיד כדי לסמן נוכחות. לחיצה נוספת מבטלת.',
  mapLeadl:   'לחץ על תלמיד שלמד בחוברת. לחיצה נוספת מבטלת.',
  mapLeadp:   'לחץ על תלמיד: ⭐ השתתפות יפה.',
  mapLeadS:   'לחץ על תלמיד ואז על מקום פנוי. תלמיד שיושב - ✓ / ✗ ומעבר מקום.',
  mapNoSeat:  'בלי מקום קבוע',
  bMove:      'העבר מקום',
  bClose:     'סגור',
  mkP:        'השתתפות יפה',
  mkD:        'ביטול תורה',
  bToday:     'היום: השתתפות יפה {p} · ביטול תורה {d}',
  bTotal:     'עד היום: נוכחות {a} · השתתפות יפה {p} · ביטול תורה {d}',
  admWait: '{n} סימונים עוד לא אושרו בגיליון',
  /* רשימת נוכחים — לפי כיתות, ושיתוף לוואטסאפ. ראו amdaRep ב-index.html.
     {t} כותרת · {d} תאריך · {i} בית ספר · {n} {k} {m} מספרים · {c} כיתה */
  repGo:   'רשימת נוכחים',
  repBack: '→ חזרה לנוכחות',
  repH:    'רשימת נוכחים',
  repDay:  'תאריך',
  repCat:  'איזה מפגש?',
  /* השיעורים האחרונים — תיקון הסוג של שיעור שעבר (amdaRecHtml, 8.99.454).
     {w} יום בשבוע · {d} תאריך · {s} מועד · {n} כמה נכחו */
  recH:    'השיעורים האחרונים',
  recLead: 'סומן נושא לא נכון? לוחצים בשורה של השיעור על מה שלמדו בו באמת.',
  recRow:  'יום {w} {d} · {s} · {n} נוכחים',
  recWait: 'התיקון נשלח - ממתין לאישור הגיליון',
  repCatD: 'הדף השבועי',
  repCatO: 'לימוד רגיל',
  repCatN: 'בית מדרש נודד',
  repSlot: 'באיזה מועד?',
  repSlotAll:'כל המועדים',
  repBusy: 'טוען מהגיליון…',
  repAt:   'עודכן ב-{t}',
  repStale:'הטעינה נכשלה - מוצגת הרשימה מ-{t}',
  repFail: 'הטעינה מהגיליון נכשלה.',
  repTot:  'סה״כ נוכחים: {n}',
  repPend: '{n} מהם עוד ממתינים במכשיר - לא אומתו בגיליון',
  repPendTag:'(ממתין)',
  repWa:     'וואטסאפ',
  repNone: 'לא נמצאו רישומים במפגש הזה.',
  repNoCls:'בלי כיתה',
  repShare:'שיתוף בוואטסאפ',
  repPrev: 'כך ההודעה תיראה',
  repPendWa:'שימו לב: {n} רישומים עוד לא אומתו בגיליון, והם בכל זאת ברשימה.',
  repWa:   'פתיחה בוואטסאפ',
  repWaN:  'פתיחה בוואטסאפ - חלק {k} מתוך {m}',
  repCopy: 'העתקת הרשימה',
  repCopied:'הרשימה הועתקה',
  repWaHead:'*{t}* · {d}',
  repWaSub:'בית ספר: {i} · סה״כ נוכחים: {n}',
  repWaCls:'*{c}* ({n})',
  repWaMore:'*{c}* (המשך)',
  repWaPart:'(חלק {k} מתוך {m})',
  admNoKey:'אין במכשיר סיסמת סקריפט - הסימונים נשמרים במכשיר בלבד, עד שתוזן.',
  admBad:  'לא נמצאו תלמידים בקובץ. צריך עמודות: שם משפחה, שם פרטי, כיתה, מקבילה.',
  admSaved:'נטענו {n} תלמידים · נשמר בגיליון',
  admSaving:'נטענו {n} תלמידים · שומר בגיליון…',
  admNoSave:'נטענו {n} תלמידים · נשמרו במכשיר, הגיליון לא אישר',
  admNoPull:'לא נמצאה רשימה בגיליון.',
  /* וואטסאפ לתלמידים — מאחורי הקלעים. ראו admAmdaWa ב-index.html. */
  waH: 'וואטסאפ לתלמידים',
  waLead: 'לחיצה על "וואטסאפ" ליד שם פותחת שיחה עם התלמיד. אפשר לחפש לפי שם, או לבחור שכבה וכיתה כמו בעמדה.',
  waHave: 'יש טלפון ל-{p} מתוך {n} תלמידים ברשימת העמדה',
  waNone: 'עוד לא נטענו טלפונים.',
  waNoNum: '{n} תלמידים נמצאו בקובץ בלי מספר',
  waOdd: '{n} מקובץ הטלפונים לא נמצאו ברשימת העמדה - הם בחיפוש ותחת "בלי כיתה"',
  waLoad: 'טעינת קובץ טלפונים',
  waRe: 'החלפת קובץ הטלפונים',
  waPull: 'טעינת הטלפונים מהגיליון',
  waHint: 'קובץ אקסל, גיליון לכל שכבה ("שכבה ז", "שכבה ח"…) עם העמודות שם משפחה, שם פרטי וטלפון. הכיתה נלקחת מרשימת העמדה לפי השם. הטלפונים נשמרים בלשונית פרטית בגיליון.',
  waBad: 'לא נמצאו טלפונים בקובץ. צריך עמודות: שם משפחה, שם פרטי, טלפון - והשכבה בשם הגיליון.',
  waSaving: 'נטענו {n} תלמידים · שומר בגיליון…',
  waSaved: 'נטענו {n} תלמידים · נשמר בגיליון',
  waNoSave: 'נטענו {n} תלמידים · נשמרו במכשיר, הגיליון לא אישר',
  waPulled: 'נטענו {n} תלמידים מהגיליון',
  waNoPull: 'לא נמצאו טלפונים בגיליון.',
  waNoRead: 'הקריאה מהגיליון נכשלה - מה שבמכשיר נשאר.',
  waMsg: 'הודעה שתיפתח מוכנה בוואטסאפ (לא חובה) · {שם} = השם הפרטי',
  waFind: 'חיפוש לפי שם',
  waNoFind: 'לא נמצא תלמיד בשם הזה',
  waPickG: 'או לפי שכבה',
  waPickC: 'כיתה',
  waNoCls: 'בלי כיתה',
  waBtn: 'וואטסאפ',
  waNoTel: 'אין מספר',
  waSelHint: 'רוצים לשלוח לכמה תלמידים? לוחצים על השמות - מכל כיתה או מהחיפוש - והם נאספים לרשימת שליחה.',
  waTabPick: 'בחירת תלמידים',
  waListGo: 'רשימת שליחה · {n}',
  waTabFile: 'קובץ הטלפונים',
  waListH: 'רשימת שליחה · נשלחו {s} מתוך {n}',
  waListLead: 'לוחצים "וואטסאפ" ליד כל שם, שולחים, וחוזרים לכאן - השם מסומן "נשלח", והבא בתור מחכה.',
  waListDone: 'נשלח לכולם ברשימה.',
  waSent: '✓ נשלח',
  waListAdd: 'הוספת תלמידים',
  waListClr: 'ניקוי הרשימה',
  waListClrQ: 'לנקות את רשימת השליחה?'
};

var TEXT_FIELDS = [
  { k:'ui.tm3Title', lbl:'שלוש דקות לפחות - שם המבצע (בניהול)' },
  { k:'ui.tm3Mark', lbl:'שלוש דקות לפחות - שם המבצע בקצרה (לקורא מסך)' },
  { k:'ui.tm3Unit', lbl:'שלוש דקות לפחות - המילה מתחת לספרה בסמל' },
  { k:'ui.tm3WeekK', lbl:'שלוש דקות לפחות - כרטיס הבית: כמה ימים השבוע ({n} = ימים, {g} = היעד)' },
  { k:'ui.tm3WeekDone', lbl:'שלוש דקות לפחות - כרטיס הבית: אחרי שהגיע ליעד' },
  { k:'ui.tm3AriaWeek', lbl:'שלוש דקות לפחות - כרטיס הבית לקורא מסך ({n} = ימים, {g} = היעד)' },
  { k:'ui.tm3DayLetters', lbl:'שלוש דקות לפחות - כרטיס הבית: אותיות הימים, ראשון עד שישי (מופרדים ב-|)' },
  { k:'ui.tm3RulesLink', lbl:'שלוש דקות לפחות - כרטיס הבית: הקישור לכללי המבצע' },
  { k:'ui.tm3RulesTop', lbl:'שלוש דקות לפחות - כללי המבצע: התגית הבולטת למעלה (ריק - בלי)' },
  { k:'ui.tm3RulesH', lbl:'שלוש דקות לפחות - כללי המבצע: כותרת' },
  { k:'ui.tm3RulesP', lbl:'שלוש דקות לפחות - כללי המבצע: הנוסח (שורה ריקה - פסקה חדשה)', ml:1 },
  { k:'ui.tm3RulesList', lbl:'שלוש דקות לפחות - כללי המבצע: רשימת סעיפים אחרי הנוסח (כל שורה - סעיף; ריק - בלי)', ml:1 },
  { k:'ui.tm3RulesOk', lbl:'שלוש דקות לפחות - כללי המבצע: כפתור הסגירה' },
  { k:'ui.tm3SmartRule', lbl:'שלוש דקות לפחות - כללי המבצע: השורה על המערכת שמזהה לימוד', ml:1 },
  { k:'ui.tm3SmartHi', lbl:'שלוש דקות לפחות - בדף: הודעה חד-פעמית שיש מערכת שמזהה לימוד', ml:1 },
  { k:'ui.tm3SmartRun', lbl:'שלוש דקות לפחות - בדף: למי שמדלג מהר (כל שורה - הודעה, מתחלפות)', ml:1 },
  { k:'ui.tm3SmartBack', lbl:'שלוש דקות לפחות - בדף: מי שמיהר וחזר ללמוד' },
  { k:'ui.featTm3Smart', lbl:'פיצ\'רים בבדיקה - שם: המערכת שמזהה לימוד' },
  { k:'ui.featTm3dAd', lbl:'פיצ\'רים בבדיקה - שם: המודעה היומית של הזוכה' },
  { k:'ui.tm3PopChip', lbl:'שלוש דקות לפחות - ההכרזה: התגית למעלה' },
  { k:'ui.tm3PopH', lbl:'שלוש דקות לפחות - ההכרזה: כותרת' },
  { k:'ui.tm3PopP', lbl:'שלוש דקות לפחות - ההכרזה: שורת ההסבר', ml:1 },
  { k:'ui.tm3PopGo', lbl:'שלוש דקות לפחות - ההכרזה: הכפתור' },
  { k:'ui.tm3Days', lbl:'שלוש דקות לפחות - ניהול: שמות ששת הימים, מראשון עד שישי (מופרדים ב-|)' },
  { k:'ui.tm3Sat', lbl:'שלוש דקות לפחות - ניהול: שם המשבצת של הנרות (לקורא מסך)' },
  { k:'ui.tm3AdminInfo', lbl:'שלוש דקות לפחות - ניהול - הסבר', ml:1 },
  { k:'ui.tm3Loading', lbl:'שלוש דקות לפחות - ניהול - טעינה' },
  { k:'ui.tm3ReadError', lbl:'שלוש דקות לפחות - ניהול - כישלון קריאה' },
  { k:'ui.tm3Retry', lbl:'שלוש דקות לפחות - ניהול - לנסות שוב' },
  { k:'ui.tm3Off', lbl:'שלוש דקות לפחות - ניהול - כבוי' },
  { k:'ui.tm3DailyLine', lbl:'שלוש דקות לפחות - הגרלה יומית: השורה בכרטיס הבית' },
  { k:'ui.tm3dAllT', lbl:'שלוש דקות - הזוכה של היום לכולם: כותרת' },
  { k:'ui.tm3dAllB', lbl:'שלוש דקות - הזוכה של היום לכולם: טקסט ({win} = השם הפרטי של הזוכה, {inst} = הישיבה)' },
  { k:'ui.tm3dAllH', lbl:'שלוש דקות - הזוכה של היום לכולם: כותרת בניהול' },
  { k:'ui.tm3dAllMe', lbl:'שלוש דקות - הזוכה של היום לכולם: ניהול - רק אצלך' },
  { k:'ui.tm3dAllOpen', lbl:'שלוש דקות - הזוכה של היום לכולם: ניהול - פתוח לכולם' },
  { k:'ui.tm3dAllN', lbl:'שלוש דקות - הזוכה של היום לכולם: ניהול - כמה מכשירים ({n})' },
  { k:'ui.tm3dAllWin', lbl:'שלוש דקות - הזוכה של היום לכולם: ניהול - במקום השם בתצוגה' },
  { k:'ui.tm3dAllInst', lbl:'שלוש דקות - הזוכה של היום לכולם: ניהול - במקום הישיבה בתצוגה' },
  { k:'ui.tm3AdCamp', lbl:'שלוש דקות - המודעה היומית של הזוכה: שם המבצע (למעלה)' },
  { k:'ui.tm3AdHead', lbl:'שלוש דקות - המודעה היומית של הזוכה: הכותרת ({day} = שם היום)' },
  { k:'ui.tm3AdMin', lbl:'שלוש דקות - המודעה היומית של הזוכה: מתחת למספר הדקות' },
  { k:'ui.tm3AdMinY', lbl:'שלוש דקות - המודעה היומית של הזוכה: מתחת למספר הדקות, כשלמד ביום קודם ({day})' },
  { k:'ui.tm3AdCta', lbl:'שלוש דקות - המודעה היומית של הזוכה: השורה הכתומה למטה' },
  { k:'ui.tm3AdCtaNext', lbl:'שלוש דקות - המודעה היומית של הזוכה: השורה הכתומה, כשההגרלה הבאה אינה מחר' },
  { k:'ui.tm3AdBrand', lbl:'שלוש דקות - המודעה היומית של הזוכה: שם התוכנית בתחתית' },
  { k:'ui.tm3AdBrand2', lbl:'שלוש דקות - המודעה היומית של הזוכה: השורה שמתחת לשם התוכנית' },
  { k:'ui.tm3AdYear', lbl:'שלוש דקות - המודעה היומית של הזוכה: השנה בתחתית ({y} = שנת התוכנית)' },
  { k:'ui.tm3AdAlt', lbl:'שלוש דקות - המודעה היומית של הזוכה: תיאור התמונה (לקורא מסך)' },
  { k:'ui.tm3AdClose', lbl:'שלוש דקות - המודעה היומית של הזוכה: כפתור הסגירה' },
  { k:'ui.tm3AdImg', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול - הכפתור ליד הזוכה' },
  { k:'ui.tm3AdShare', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול - שיתוף' },
  { k:'ui.tm3AdSave', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול - הורדה' },
  { k:'ui.tm3AdErr', lbl:'שלוש דקות - המודעה היומית של הזוכה: שגיאה' },
  { k:'ui.tm3AdPushH', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול ← התראות - כותרת' },
  { k:'ui.tm3AdPushP', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול ← התראות - הסבר' },
  { k:'ui.tm3AdPushGo', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול ← התראות - הכפתור' },
  { k:'ui.tm3AdNone', lbl:'שלוש דקות - המודעה היומית של הזוכה: ניהול - אין זוכה' },
  { k:'ui.featTm3dAll', lbl:'פיצ\'רים בבדיקה - שם: ההתראה לכולם על הזוכה היומי' },
  { k:'ui.tm3dWinT', lbl:'שלוש דקות לפחות - הגרלה יומית: ההתראה לזוכה - כותרת' },
  { k:'ui.tm3dWinB', lbl:'שלוש דקות לפחות - הגרלה יומית: ההתראה לזוכה - טקסט ({name} = השם הפרטי, אם רוצים)' },
  { k:'ui.tm3dH', lbl:'שלוש דקות לפחות - הגרלה יומית: כותרת בניהול' },
  { k:'ui.tm3dInfo', lbl:'שלוש דקות לפחות - הגרלה יומית: הסבר בניהול', ml:1 },
  { k:'ui.tm3dOn', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - דלוקה' },
  { k:'ui.tm3dOff', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - כבויה' },
  { k:'ui.tm3dNext', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - ההגרלה הבאה ({d} = היום)' },
  { k:'ui.tm3dDry', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - כפתור הבדיקה' },
  { k:'ui.tm3dDryRes', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - תוצאת הבדיקה ({n} = כמה)' },
  { k:'ui.tm3dDryPick', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - מי היה זוכה ({w} = שם ומוסד)' },
  { k:'ui.tm3dNone', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - יום בלי משתתפים' },
  { k:'ui.tm3dFail', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - הגרלה שנכשלה ({why} = הסיבה)' },
  { k:'ui.tm3dPushFail', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - ההתראה לזוכה נכשלה' },
  { k:'ui.tm3dNoPrz', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - זוכה שעוד לא בחר' },
  { k:'ui.tm3dEmpty', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - עוד אין הגרלות' },
  { k:'ui.tm3dErr', lbl:'שלוש דקות לפחות - הגרלה יומית: ניהול - שגיאה' },
  { k:'ui.tm3wWinT', lbl:'שלוש דקות לפחות - הגרלה שבועית: ההתראה לזוכה - כותרת' },
  { k:'ui.tm3wWinB', lbl:'שלוש דקות לפחות - הגרלה שבועית: ההתראה לזוכה - טקסט ({name} = השם הפרטי, אם רוצים)' },
  { k:'ui.tm3wH', lbl:'שלוש דקות לפחות - הגרלה שבועית: כותרת בניהול' },
  { k:'ui.tm3wInfo', lbl:'שלוש דקות לפחות - הגרלה שבועית: הסבר בניהול', ml:1 },
  { k:'ui.tm3wDays', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - שמות הימים, ראשון עד מוצאי שבת (מופרדים ב-|)' },
  { k:'ui.tm3wNext', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - ההגרלה הבאה ({d} = היום, {h} = השעה)' },
  { k:'ui.tm3wDry', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - כפתור הבדיקה' },
  { k:'ui.tm3wDryRes', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - תוצאת הבדיקה ({n} = כמה)' },
  { k:'ui.tm3wNone', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - שבוע בלי משתתפים' },
  { k:'ui.tm3wWeek', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - שם השבוע ברשימה ({d} = התאריך של ראשון)' },
  { k:'ui.tm3wEmpty', lbl:'שלוש דקות לפחות - הגרלה שבועית: ניהול - עוד אין הגרלות' },
  { k:'ui.tm3RunH', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: כותרת' },
  { k:'ui.tm3RunInfo', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: הסבר', ml:1 },
  { k:'ui.tm3RunOn', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: פועל ({d} = עד מתי)' },
  { k:'ui.tm3RunOff', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: כבוי' },
  { k:'ui.tm3RunEnded', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: הסתיים ({d} = מתי)' },
  { k:'ui.tm3RunExt', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: כפתור ההארכה' },
  { k:'ui.tm3RunDays', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: כמה ימים להאריך ({n})' },
  { k:'ui.tm3RunDay1', lbl:'שלוש דקות לפחות - ניהול - המתג של המבצע: הארכה ביום אחד' },
  { k:'ui.tm3RunWith', lbl:'שלוש דקות לפחות - ניהול - ההגרלות: נדלקות עם המבצע' },
  { k:'ui.tm3PrzH', lbl:'שלוש דקות לפחות - ניהול - הפרסים: כותרת' },
  { k:'ui.tm3PrzInfo', lbl:'שלוש דקות לפחות - ניהול - הפרסים: הסבר', ml:1 },
  { k:'ui.tm3PrzHg', lbl:'שלוש דקות לפחות - ניהול - הפרסים: זמין בחשבון השוברים' },
  { k:'ui.tm3PrzStock', lbl:'שלוש דקות לפחות - ניהול - הפרסים: זמין במלאי ({n} = כמה)' },
  { k:'ui.tm3PrzMiss', lbl:'שלוש דקות לפחות - ניהול - הפרסים: חסר' },
  { k:'ui.tm3TabSum', lbl:'שלוש דקות לפחות - ניהול - לשונית הסיכום' },
  { k:'ui.tm3TabRaf', lbl:'שלוש דקות לפחות - ניהול - לשונית ההגרלות' },
  { k:'ui.tm3TabTx', lbl:'שלוש דקות לפחות - ניהול - לשונית הנוסחים' },
  { k:'ui.tm3TxInfo', lbl:'שלוש דקות לפחות - ניהול - הסבר בלשונית הנוסחים', ml:1 },
  { k:'ui.tm3TxCard', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת כרטיס הבית' },
  { k:'ui.tm3TxPop', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת ההכרזה' },
  { k:'ui.tm3TxRules', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת הכללים' },
  { k:'ui.tm3TxPush', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת ההתראות' },
  { k:'ui.tm3TxPrz', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת הפרסים' },
  { k:'ui.tm3TxStudy', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת דף הלימוד' },
  { k:'ui.tm3TxAdm', lbl:'שלוש דקות לפחות - ניהול - נוסחים: קבוצת נוסחי הניהול' },
  { k:'ui.tm3LaunchT', lbl:'שלוש דקות לפחות - ההתראה על פתיחת המבצע - כותרת' },
  { k:'ui.tm3LaunchB', lbl:'שלוש דקות לפחות - ההתראה על פתיחת המבצע - טקסט', ml:1 },
  { k:'ui.tm3Active', lbl:'שלוש דקות לפחות - ניהול - פעיל' },
  { k:'ui.tm3Pupils', lbl:'שלוש דקות לפחות - ניהול - תלמידים' },
  { k:'ui.tm3Completions', lbl:'שלוש דקות לפחות - ניהול - ימים שהושלמו' },
  { k:'ui.tm3Weeks', lbl:'שלוש דקות לפחות - ניהול - הגיעו ל-5' },
  { k:'ui.tm3ThisWeek', lbl:'שלוש דקות לפחות - ניהול - השבוע' },
  { k:'ui.tm3SelfActive', lbl:'שלוש דקות לפחות - ניהול - מצב: פתוח רק לתלמיד הבדיקה' },
  { k:'ui.featTitle', lbl:'פיצרים בבדיקה - כותרת (ניהול ומסך תלמיד הבדיקה)' },
  { k:'ui.featInfo', lbl:'פיצרים בבדיקה - הסבר בניהול' },
  { k:'ui.featMineInfo', lbl:'פיצרים בבדיקה - הסבר במסך תלמיד הבדיקה' },
  { k:'ui.featStMe', lbl:'פיצרים בבדיקה - מצב: רק אצלך' },
  { k:'ui.featStAll', lbl:'פיצרים בבדיקה - מצב: פתוח לכולם' },
  { k:'ui.featOpen', lbl:'פיצרים בבדיקה - כפתור: לפתוח לכולם' },
  { k:'ui.featClose', lbl:'פיצרים בבדיקה - כפתור: להחזיר רק אצלי' },
  { k:'ui.featErr', lbl:'פיצרים בבדיקה - הודעה כשהעדכון נכשל' },
  { k:'ui.featTm3', lbl:'פיצרים בבדיקה - שם: שלוש דקות לפחות' },
  { k:'ui.featCafLs', lbl:'פיצרים בבדיקה - שם: שיעורי ההפסקה בלפיד' },
  { k:'ui.hkrTitle', lbl:'מצב הכרעה - כותרת החלונית בדף' },
  { k:'ui.hkrLoading', lbl:'מצב הכרעה - בזמן הטעינה' },
  { k:'ui.hkrPrev', lbl:'מצב הכרעה - כפתור הקודמת (לקורא מסך)' },
  { k:'ui.hkrNext', lbl:'מצב הכרעה - כפתור הבאה (לקורא מסך)' },
  { k:'ui.hkrPos', lbl:'מצב הכרעה - המקום ברשימה ({i}, {n})' },
  { k:'ui.hkrSeg', lbl:'מצב הכרעה - מספר הקטע ({n})' },
  { k:'ui.hkrBackSeg', lbl:'מצב הכרעה - חזרה לקטע (רמז על המקום)' },
  { k:'ui.hkrLeft', lbl:'מצב הכרעה - כמה נשארו פתוחות ({n})' },
  { k:'ui.hkrFlt', lbl:'מצב הכרעה - כפתור הסינון' },
  { k:'ui.hkrOpenP', lbl:'מצב הכרעה - פתיחת החלונית (לקורא מסך)' },
  { k:'ui.hkrMinP', lbl:'מצב הכרעה - כיווץ החלונית (לקורא מסך)' },
  { k:'ui.hkrFltMas', lbl:'מצב הכרעה - סינון - מסכת' },
  { k:'ui.hkrFltDaf', lbl:'מצב הכרעה - סינון - דף' },
  { k:'ui.hkrFltKind', lbl:'מצב הכרעה - סינון - סוג' },
  { k:'ui.hkrFltShow', lbl:'מצב הכרעה - סינון - מה להציג' },
  { k:'ui.hkrFltAll', lbl:'מצב הכרעה - סינון - הכול' },
  { k:'ui.hkrKindOpen', lbl:'מצב הכרעה - סוג: נקודה פתוחה' },
  { k:'ui.hkrKindSoft', lbl:'מצב הכרעה - סוג: מקום שרוכך' },
  { k:'ui.hkrShowOpen', lbl:'מצב הכרעה - להציג: רק הפתוחות' },
  { k:'ui.hkrShowAll', lbl:'מצב הכרעה - להציג: הכול' },
  { k:'ui.hkrNone', lbl:'מצב הכרעה - אין נקודות בסינון' },
  { k:'ui.hkrNoPts', lbl:'מצב הכרעה - אין נקודות בכלל' },
  { k:'ui.hkrByLamdan', lbl:'מצב הכרעה - מי כתב: הלמדן' },
  { k:'ui.hkrByWriter', lbl:'מצב הכרעה - מי כתב: כותב הפירוש' },
  { k:'ui.hkrDoneLbl', lbl:'מצב הכרעה - סימון: הוכרע' },
  { k:'ui.hkrEdLbl', lbl:'מצב הכרעה - סימון: הפירוש נערך מכאן' },
  { k:'ui.hkrRepPh', lbl:'מצב הכרעה - שדה התגובה (טקסט רמז)' },
  { k:'ui.hkrTpLbl', lbl:'מצב הכרעה - הכותרת של מה שטופל' },
  { k:'ui.hkrTpOrig', lbl:'מצב הכרעה - פתיחת ההערה המקורית שטופלה' },
  { k:'ui.hkrSave', lbl:'מצב הכרעה - כפתור שמירת התגובה' },
  { k:'ui.hkrDone', lbl:'מצב הכרעה - כפתור הוכרע' },
  { k:'ui.hkrUndo', lbl:'מצב הכרעה - כפתור ביטול ההכרעה' },
  { k:'ui.hkrEdit', lbl:'מצב הכרעה - כפתור המעבר לעורך הפירוש' },
  { k:'ui.hkrEditDone', lbl:'מצב הכרעה - הכפתור שסוגר את העורך וחוזר לתצוגת הלמידה' },
  { k:'ui.hkrRo', lbl:'מצב הכרעה - תצוגה בלבד (לא במכשיר ניהול)' },
  { k:'ui.hkrSaving', lbl:'מצב הכרעה - בזמן השמירה' },
  { k:'ui.hkrSaved', lbl:'מצב הכרעה - נשמר' },
  { k:'ui.hkrFail', lbl:'מצב הכרעה - לא נשמר' },
  { k:'ui.hkrMoving', lbl:'מצב הכרעה - מעבר לדף אחר' },
  { k:'ui.hkrEntry', lbl:'מצב הכרעה - ניהול ← הדף: כפתור הכניסה' },
  { k:'ui.hkrEntryN', lbl:'מצב הכרעה - ניהול ← הדף: כמה פתוחות ({n})' },
  { k:'ui.hkrEntryDone', lbl:'מצב הכרעה - ניהול ← הדף: כשכל הנקודות בדף הוכרעו' },
  { k:'ui.hkrEntryNone', lbl:'מצב הכרעה - ניהול ← הדף: דף בלי נקודות' },
  { k:'ui.hkrFreePh', lbl:'מצב הכרעה - שדה ההערה בקטע בלי נקודה (טקסט רמז)' },
  { k:'ui.hkrFreeSave', lbl:'מצב הכרעה - כפתור שמירת ההערה בקטע בלי נקודה' },
  { k:'ui.hkrUnsv', lbl:'מצב הכרעה - הפס של מה שעוד לא הועלה ({list} - הקטעים)' },
  { k:'ui.hkrUpAll', lbl:'מצב הכרעה - הכפתור שמעלה את כל ההערות' },
  { k:'ui.featNoMe', lbl:'פיצרים בבדיקה - כשתלמיד הבדיקה לא נמצא ברשימת הלומדים' },
  { g:'שער הדף — נפתח בכניסה הראשונה. כתובת ריקה = הקישור לא מוצג' },
  { k:'gate.logo',    lbl:'לוגו ההוצאה · ריק = השם בלבד', img:1 },
  { k:'gate.gemara',  lbl:'שורת הקרדיט להוצאה' },
  { k:'gate.gemBuy',  lbl:'כיתוב הקישור לקטלוג — גם בתחתית הדף האינטראקטיבי' },
  { k:'gate.gemUrl',  lbl:'כתובת הרכישה' },
  { k:'gate.chavK',   lbl:'התגית מעל הביאור' },
  { k:'gate.chav',    lbl:'שם הביאור' },
  { k:'gate.chavBy',  lbl:'מחבר הביאור' },
  { k:'gate.go',      lbl:'הכפתור שממשיך לדף' },

  { g:'מצב הדגמה — הדף מנגן את עצמו, מזמין לנסות, ואז להצטרף' },
  { k:'sfarim.0.name', lbl:'שם הספר הראשון — כפי שהתלמיד רואה אותו' },
  { k:'sfarim.1.name', lbl:'שם הספר השני — כפי שהתלמיד רואה אותו' },
  { k:'play.tag',     lbl:'התגית המרחפת בפינת הדף' },
  { k:'play.ask',     lbl:'ההזמנה שמופיעה בסוף התסריט' },
  { k:'play.fin',     lbl:'העיגול הירוק — לתלמיד, מוביל להצטרפות' },
  { k:'play.finTeam', lbl:'העיגול הירוק — לר"ם, מוביל להנחיות' },

  { g:'הפנייה להוצאה · /rights — המכתב שנשלח לוגשל. <b>b</b> מדגיש' },
  { k:'rights.hello',    lbl:'שורת הפתיחה — השם' },
  { k:'rights.body',     lbl:'הפסקה הראשונה', ml:1 },
  { k:'rights.ask',      lbl:'הפסקה השנייה — הבקשה', ml:1 },
  { k:'rights.btn',      lbl:'הכיתוב על הכפתור' },
  { k:'rights.gemLine',  lbl:'זכויות — דפי הגמרא' },
  { k:'rights.gem',      lbl:'זכויות — השם של דפי הגמרא' },
  { k:'rights.gemNote',  lbl:'זכויות — דפי הגמרא, ההערה', ml:1 },
  { k:'rights.chavLine', lbl:'זכויות — חברותא' },
  { k:'rights.chav',     lbl:'זכויות — שם הביאור' },
  { k:'rights.chavNote', lbl:'זכויות — חברותא, ההערה', ml:1 },
  { k:'rights.end',      lbl:'השורה האחרונה', ml:1 },

  { g:'הצהרת הנגישות · /accessibility — חובה חוקית. <b>b</b> מדגיש' },
  { k:'a11y.coordName', lbl:'איש הקשר לנושא נגישות — שם · <b>חובה למלא</b>' },
  { k:'a11y.title',     lbl:'הצהרת הנגישות — הכותרת' },
  { k:'a11y.coordNone', lbl:'מה מוצג כשפרטי איש הקשר טרם הוזנו', ml:1 },
  { k:'a11y.coordRole', lbl:'תפקידו · ריק = לא מוצג' },
  { k:'a11y.coordWay',  lbl:'דרך ההתקשרות — טלפון, דוא"ל או שניהם · <b>חובה למלא</b>', ml:1 },
  { k:'a11y.date',      lbl:'מועד העדכון של ההצהרה' },
  { k:'a11y.lead',      lbl:'פסקת הפתיחה', ml:1 },
  { k:'a11y.std',       lbl:'התקן שלפיו נבנה האתר', ml:1 },
  { k:'a11y.stdH',      lbl:'כותרת הסעיף — התקן' },
  { k:'a11y.did',       lbl:'ההתאמות שבוצעו · שורה לכל התאמה', ml:1 },
  { k:'a11y.didH',      lbl:'כותרת הסעיף — ההתאמות' },
  { k:'a11y.gap',       lbl:'מה עדיין אינו נגיש', ml:1 },
  { k:'a11y.gapH',      lbl:'כותרת הסעיף — מה אינו נגיש' },
  { k:'a11y.call',      lbl:'איך פונים אלינו', ml:1 },
  { k:'a11y.callH',     lbl:'כותרת הסעיף — הפנייה אלינו' },

  { g:'עמוד הפרטים \u00b7 /info \u2014 מה שמקושר מכל מסך. <b>b</b> מדגיש' },
  { k:'info.title',  lbl:'עמוד הפרטים — הכותרת' },
  { k:'info.privH',  lbl:'עמוד הפרטים — כותרת הפרטיות' },
  { k:'info.a11yH',  lbl:'עמוד הפרטים — כותרת הנגישות' },
  { k:'info.a11yGo', lbl:'עמוד הפרטים — הקישור להצהרה המלאה' },
  { k:'info.delGo', lbl:'עמוד הפרטים — הקישור לבקשת מחיקה' },
  { k:'info.credH',  lbl:'עמוד הפרטים — כותרת הזכויות' },
  { k:'info.gemH',   lbl:'עמוד הפרטים — זכויות, כותרת דפי הגמרא' },
  { k:'info.chavH',  lbl:'עמוד הפרטים — זכויות, כותרת הביאור' },
  { k:'info.dafH',   lbl:'עמוד הפרטים — זכויות, כותרת הדף האינטראקטיבי' },
  { k:'info.verH',   lbl:'עמוד הפרטים — כותרת הגרסה' },
  { k:'tzevet.h1',      lbl:'עמוד הצוות — הכותרת' },
  { k:'tzevet.title',   lbl:'עמוד הצוות — שם העמוד בלשונית הדפדפן' },
  { k:'tzevet.lead',    lbl:'עמוד הצוות — שורת הפתיחה', ml:1 },
  { k:'tzevet.demoNote',lbl:'עמוד הצוות — השורה שמעל ההדגמה · ריקה = לא מוצגת', ml:1 },
  { k:'tzevet.demoH',   lbl:'עמוד הצוות — הכותרת מעל הדף' },
  { k:'tzevet.demoSub', lbl:'עמוד הצוות — השורה שמזמינה ללחוץ' },
  { k:'tzevet.goalH',   lbl:'עמוד הצוות — שורת היעד · ריק = לא מוצגת' },
  { k:'tzevet.stepsH',  lbl:'עמוד הצוות — השאלה שמעל השלבים' },
  { k:'tzevet.step1',   lbl:'עמוד הצוות — שלב 1' },
  { k:'tzevet.pcH',     lbl:'עמוד הצוות — שלב 1, "איך פותחים במחשב הכיתה" · ריק = לא מוצג' },
  { k:'tzevet.pcMail',  lbl:'עמוד הצוות — שלב 1, עצה ראשונה · ריק = יורדת' },
  { k:'tzevet.pcType',  lbl:'עמוד הצוות — שלב 1, עצה שנייה · ריק = יורדת' },
  { k:'tzevet.pcWeb',   lbl:'עמוד הצוות — שלב 1, עצה שלישית · ריק = יורדת' },
  { k:'tzevet.step2',   lbl:'עמוד הצוות — שלב 2' },
  { k:'tzevet.step3',   lbl:'עמוד הצוות — שלב 3' },
  { k:'tzevet.step4',   lbl:'עמוד הצוות — שלב 4' },
  { k:'tzevet.parBtn',  lbl:'עמוד הצוות — שלב 4, הכפתור (ההודעה: ui.dadWa)' },
  { k:'tzevet.stepsFoot', lbl:'עמוד הצוות — השורה שמתחת לשלבים' },
  { k:'tzevet.storyH',  lbl:'עמוד הצוות — כותרת הסיפור · ריק = לא מוצג' },
  { k:'tzevet.story',   lbl:'עמוד הצוות — הסיפור · אפשר <b>הדגשה</b>', ml:1 },
  { k:'tzevet.whoH',    lbl:'עמוד הצוות — כותרת "למי זה טוב"' },
  { k:'tzevet.ramH',    lbl:'עמוד הצוות — מעביר שיעור, כותרת' },
  { k:'tzevet.ramTxt',  lbl:'עמוד הצוות — מעביר שיעור', ml:1 },
  { k:'tzevet.dadH',    lbl:'עמוד הצוות — אבות ובנים, כותרת' },
  { k:'tzevet.dadTxt',  lbl:'עמוד הצוות — אבות ובנים', ml:1 },
  { k:'tzevet.kidH',    lbl:'עמוד הצוות — תלמיד, כותרת' },
  { k:'tzevet.kidTxt',  lbl:'עמוד הצוות — תלמיד', ml:1 },
  { k:'tzevet.kidsH',   lbl:'עמוד הצוות — הקישור לתלמידים, כותרת' },
  { k:'tzevet.kidsTxt', lbl:'עמוד הצוות — הקישור לתלמידים', ml:1 },
  { k:'tzevet.qrCap',   lbl:'עמוד הצוות — הכיתוב מתחת לקוד הסריקה · ריק = בלי כיתוב' },
  { k:'tzevet.kidsWaBtn', lbl:'עמוד הצוות — הכפתור מתחת לקוד, וואטסאפ לתלמידים (ההודעה: ui.linkWa) · ריק = יורד' },
  { k:'tzevet.footWa',  lbl:'עמוד הצוות — הקישור לוואטסאפ של הרכז' },
  { k:'tzevet.waNum',   lbl:'עמוד הצוות — מספר הוואטסאפ (972…) · ריק = לפי ההגדרות' },
  { k:'tzevet.brdMine',  lbl:'הלוח האישי — הכותרת' },
  { k:'tzevet.brdWho',   lbl:'הלוח — השורה עם שם הר"ם ({ram}, {cls})' },
  { k:'tzevet.askBar',   lbl:'פנייה לר"ם · השורה שאחרי ההנחיות' },
  { k:'tzevet.askBarGo', lbl:'פנייה לר"ם · המילה שליד החץ' },
  { k:'tzevet.askH',     lbl:'פנייה לר"ם · הכותרת' },
  { k:'tzevet.askBody',  lbl:'פנייה לר"ם · הפנייה עצמה', ml:1 },
  { k:'tzevet.askGo',    lbl:'פנייה לר"ם · הכפתור' },
  { k:'tzevet.askLater', lbl:'פנייה לר"ם · הוויתור' },
  { k:'tzevet.askWhoH',  lbl:'פנייה לר"ם · שלב הפרטים — הכותרת' },
  { k:'tzevet.askWhoB',  lbl:'פנייה לר"ם · שלב הפרטים — ההסבר', ml:1 },
  { k:'tzevet.askName',  lbl:'פנייה לר"ם · תווית שם פרטי' },
  { k:'tzevet.askLast',  lbl:'פנייה לר"ם · תווית שם משפחה' },
  { k:'tzevet.askClsH',  lbl:'פנייה לר"ם · למה שואלים שכבה וכיתה' },
  { k:'tzevet.askPhone', lbl:'פנייה לר"ם · תווית הטלפון (חובה)' },
  { k:'tzevet.askNext',  lbl:'פנייה לר"ם · כפתור ההמשך' },
  { k:'tzevet.askInstH', lbl:'פנייה לר"ם · התקנה — הכותרת' },
  { k:'tzevet.askInstB', lbl:'פנייה לר"ם · התקנה — ההסבר', ml:1 },
  { k:'tzevet.askAgain', lbl:'המסע · כשהאייקון נפתח וחוזר לאותו מסך', ml:1 },
  { k:'tzevet.askSkip',  lbl:'פנייה לר"ם · הדלת למי שלא מצליח' },
  { k:'tzevet.askNoteH', lbl:'פנייה לר"ם · עדכונים — הכותרת' },
  { k:'tzevet.askNoteB', lbl:'פנייה לר"ם · עדכונים — ההסבר', ml:1 },
  { k:'tzevet.askNoteGo',lbl:'פנייה לר"ם · עדכונים — הכפתור' },
  { k:'tzevet.myH',      lbl:'הפינה שלך — הכותרת' },
  { k:'tzevet.myWhenH',  lbl:'הפינה · מתי לעדכן — הכותרת' },
  { k:'tzevet.myWhenB',  lbl:'הפינה · מתי לעדכן — ההסבר', ml:1 },
  { k:'tzevet.myWhenNew', lbl:'הפינה · השאלה כשעוד לא נקבע מועד', ml:1 },
  { k:'tzevet.myWhenGo',  lbl:'הפינה · הכפתור שפותח בחירת מועד' },
  { k:'tzevet.myWhenMore',lbl:'הפינה · הכפתור להוספת מועד נוסף' },
  { k:'tzevet.myWhenDays',lbl:'הפינה · תווית "באילו ימים"' },
  { k:'tzevet.myWhenTime',lbl:'הפינה · תווית "באיזו שעה"' },
  { k:'tzevet.myWhenOff', lbl:'הפינה · "אל תעדכנו אותי"' },
  { k:'tzevet.myWhenOffNow', lbl:'הפינה · כשאין תזכורות', ml:1 },
  { k:'tzevet.mySayH',   lbl:'הפינה · מילה לתלמידים — הכותרת' },
  { k:'tzevet.mySayB',   lbl:'הפינה · מילה לתלמידים — ההסבר', ml:1 },
  { k:'tzevet.mySayPh',  lbl:'הפינה · מילה לתלמידים — הכיתוב בשדה' },
  { k:'tzevet.mySayGo',  lbl:'הפינה · מילה לתלמידים — הכפתור' },
  { k:'tzevet.mySayTo',  lbl:'הפינה · למי ההודעה תגיע · {n} מספרם', ml:1 },
  { k:'tzevet.mySayNone',lbl:'הפינה · כשאין למי לשלוח', ml:1 },
  { k:'tzevet.myWhenAll',  lbl:'הפינה · כפתור "כל יום"' },
  { k:'tzevet.myWhenWeek', lbl:'הפינה · כפתור "ימי חול"' },
  { k:'tzevet.myWhenSave', lbl:'הפינה · שמירת המועד' },
  { k:'tzevet.myWhenCancel',lbl:'הפינה · ביטול בחירת המועד' },
  { k:'tzevet.myWhenOk',   lbl:'הפינה · האישור אחרי שמירה' },
  { k:'tzevet.myWhenNoDay',lbl:'הפינה · כשלא נבחר אף יום' },
  { k:'tzevet.myWhenDup',  lbl:'הפינה · כשהמועד כבר קיים' },
  { k:'tzevet.myWhenMax',  lbl:'הפינה · כשיש כבר יותר מדי מועדים', ml:1 },
  { k:'tzevet.mySayAsk',   lbl:'הפינה · השאלה לפני שההודעה יוצאת' },
  { k:'tzevet.mySaySent',  lbl:'הפינה · האישור אחרי השליחה', ml:1 },
  { k:'tzevet.mySayErr',   lbl:'הפינה · כששליחת ההודעה נכשלה' },
  { k:'tzevet.askFinH',  lbl:'פנייה לר"ם · סיום — הכותרת' },
  { k:'tzevet.askFinB',  lbl:'פנייה לר"ם · סיום — ההסבר', ml:1 },
  { k:'tzevet.brdH',    lbl:'עמוד הצוות — כותרת הלוח' },
  { k:'tzevet.brdSkel', lbl:'עמוד הצוות — התגית על הלוח לפני שהצטרפו' },
  { k:'tzevet.peers',   lbl:'עמוד הצוות — כמה הצטרפו · {n}, {inst} · ריק = לא מוצג' },
  { k:'tzevet.foot',    lbl:'עמוד הצוות — שורת הסיום' },
  { k:'info.lead',     lbl:'שורת הפתיחה', ml:1 },
  { k:'info.priv',     lbl:'פרטיות \u2014 מה נאסף ומה נשמר \u00b7 שורה לכל עניין', ml:1 },
  { k:'info.a11y',     lbl:'נגישות \u2014 שורת התמצית', ml:1 },
  { k:'info.cred',     lbl:'זכויות \u2014 שורת הפתיחה', ml:1 },
  { k:'info.gem',      lbl:'דפי הגמרא \u2014 שורת הזכות' },
  { k:'info.gemNote',  lbl:'דפי הגמרא \u2014 ההערה', ml:1 },
  { k:'info.gemBuy',   lbl:'דפי הגמרא \u2014 כיתוב קישור הרכישה \u00b7 ריק = בלי קישור' },
  { k:'info.gemUrl',   lbl:'דפי הגמרא \u2014 כתובת הרכישה' },
  { k:'info.chav',     lbl:'חברותא \u2014 שורת הזכות' },
  { k:'info.chavNote', lbl:'חברותא \u2014 ההערה', ml:1 },
  { k:'info.ownH',     lbl:'הביאור שלך \u2014 שם הסעיף \u00b7 ריק = הסעיף אינו מוצג' },
  { k:'info.ownLine',  lbl:'הביאור שלך \u2014 שורת הזכות' },
  { k:'info.own',      lbl:'הביאור שלך \u2014 ההערה', ml:1 },
  { k:'info.daf',      lbl:'הדף האינטראקטיבי \u2014 הפסקה', ml:1 },
  { k:'info.dafLine',  lbl:'הדף האינטראקטיבי \u2014 שורת הזכות' },
  { k:'info.verBy',    lbl:'גרסה \u2014 השורה שמתחת למספר', ml:1 },

  { g:'מסך ההצטרפות של התלמיד · join.html · {date} התאריך, {inst} הישיבה, {name} שמו' },
  { k:'join.topKidH',  lbl:'הראש הכחול — הפנייה לתלמיד' },
  { k:'join.topKid',   lbl:'הראש הכחול — השורה לתלמיד', ml:1 },
  { k:'join.topDadH',  lbl:'הראש הכחול — הפנייה להורה' },
  { k:'join.meetKid',  lbl:'השורה שמעל ההדגמה — לתלמיד · ריקה = לא מוצגת', ml:1 },
  { k:'join.meetDad',  lbl:'השורה שמעל ההדגמה — להורה · ריקה = לא מוצגת', ml:1 },
  { k:'join.counting', lbl:'שורת המועד · {date}' },
  { k:'join.goBtn',    lbl:'מסך הפתיחה — הכפתור' },
  { g:'הכניסה העצמאית לדף האינטראקטיבי (inter) — במקום הנוסח של בני עקיבא' },
  { k:'join.inter.title',  lbl:'הכותרת — בדף הכניסה, בראש העמוד ובכותרת הלשונית' },
  { k:'join.inter.foot',   lbl:'השורה בתחתית העמוד' },
  { k:'join.inter.invMsg', lbl:'הודעת הוואטסאפ להזמנת אבא/חבר · {them} {me} {url}', ml:1 },
  { k:'join.inter.wzInstB', lbl:'המסע · התקנה — ההסבר (בלי הגרלה)', ml:1 },
  { k:'join.prjBtn',    lbl:'הקרנה להורים — הכפתור הכחול (גם בכניסה מהברקוד)' },
  { k:'join.prjQrH',    lbl:'הקרנה להורים — הכותרת מעל הברקוד' },
  { k:'join.prjHowH',   lbl:'הקרנה להורים — הנחיות למציג, הכותרת (סגורה עד הקשה)' },
  { k:'join.prjHow1',   lbl:'הקרנה להורים — הנחיות למציג, שורה 1', ml:1 },
  { k:'join.prjHow2',   lbl:'הקרנה להורים — הנחיות למציג, שורה 2', ml:1 },
  { k:'join.prjHow3',   lbl:'הקרנה להורים — הנחיות למציג, שורה 3', ml:1 },
  { k:'join.wkTag',    lbl:'הגרלה שבועית — הכותרת · ריק = לא מוצג' },
  { k:'join.wkBody',   lbl:'הגרלה שבועית — ההסבר לתלמיד', ml:1 },
  { k:'join.wkBodyDad',lbl:'הגרלה שבועית — ההסבר להורה', ml:1 },
  { k:'join.jnTag',    lbl:'הגרלת הצטרפות — הכותרת' },
  { k:'join.jnBody',   lbl:'הגרלת הצטרפות — ההסבר', ml:1 },
  { k:'join.dfTag',    lbl:'הדף האינטראקטיבי — הכותרת · ריק = לא מוצג' },
  { k:'join.dfBody',   lbl:'הדף האינטראקטיבי — ההסבר', ml:1 },
  { k:'join.peersNone',lbl:'מצטרפים — כשאין עדיין אף אחד' },
  { k:'join.peersOne', lbl:'מצטרפים — כשיש אחד' },
  { k:'join.peersMany',lbl:'מצטרפים — כשיש כמה · {n}' },
  { k:'join.rfTag',    lbl:'הגרלה — התגית' },
  { k:'join.rfTitle',  lbl:'הגרלה — הכותרת' },
  { k:'join.rfBody',   lbl:'הגרלה — ההסבר', ml:1 },
  { k:'join.rfPrize',  lbl:'הגרלה — הפרס · ריק = לא מוצג', ml:1 },
  { k:'join.rfImg',    lbl:'הגרלה — כתובת תמונת הפרס · ריק = בלי תמונה' },
  { k:'join.whoQ',         lbl:'מי ממלא — השאלה שמעל "בן · אבא"' },
  { k:'join.whoKid',       lbl:'מי ממלא — הכפתור "בן" · ברירת המחדל' },
  { k:'join.whoDad',       lbl:'מי ממלא — הכפתור "אבא"' },
  { k:'join.whoH',         lbl:'כותרת כרטיס הפרטים' },
  { k:'join.leadDad',      lbl:'הראש הכחול — השורה להורה', ml:1 },
  { k:'join.dadLead',      lbl:'אבא — השורה מתחת לשאלה · ריק = לא מוצגת' },
  { k:'join.kidAskH',      lbl:'צירוף הבן — הכותרת' },
  { k:'join.kidAskSub',    lbl:'צירוף הבן — ההסבר', ml:1 },
  { k:'join.kidName',      lbl:'צירוף הבן — הכיתוב על שדה השם' },
  { k:'join.kidPhone',     lbl:'צירוף הבן — הכיתוב על שדה הטלפון' },
  { k:'join.phoneOpt',     lbl:'הרשמת תלמיד — התווית הקטנה ליד "טלפון"' },
  { k:'join.dadPhoneL',    lbl:'לומד עם אבא — הכיתוב על שדה הטלפון' },
  { k:'join.dadPhoneB',    lbl:'לומד עם אבא — למה המספר נדרש', ml:1 },
  { k:'join.errKidName',   lbl:'הרשמת הורה — מה נאמר כששם הבן חסר' },
  { k:'join.errDadPh',     lbl:'לומד עם אבא — מה נאמר כשהמספר חסר' },
  { k:'join.phShort',      lbl:'טלפון בהרשמה — כשחסרה ספרה במספר' },
  { k:'join.phLong',       lbl:'טלפון בהרשמה — כשיש ספרה מיותרת במספר' },
  { k:'join.editT',        lbl:'עדכון פרטים — הכותרת' },
  { k:'join.editB',        lbl:'עדכון פרטים — השורה שמתחתיה', ml:1 },
  { k:'join.editBtn',      lbl:'עדכון פרטים — כפתור השמירה' },
  { k:'join.kidNote',      lbl:'צירוף הבן — ההערה על שם המשפחה' },
  { k:'join.invAskDad',    lbl:'ההזמנה — הכותרת כשמזמינים אבא' },
  { k:'join.invAskKid',    lbl:'ההזמנה — הכותרת כשמזמינים את הבן' },
  { k:'join.invAskFriend', lbl:'ההזמנה — הכותרת כשמזמינים חבר' },
  { k:'join.invSubDad',    lbl:'ההזמנה — ההסבר, אבא', ml:1 },
  { k:'join.invSubKid',    lbl:'ההזמנה — ההסבר, הבן', ml:1 },
  { k:'join.invSubFriend', lbl:'ההזמנה — ההסבר, חבר', ml:1 },
  { k:'join.invSubFriendCh', lbl:'ההזמנה — ההסבר, חבר, כשחבר מביא חבר פעיל (הכפתור בבית נפתח אצל החבר הזה)', ml:1 },
  { k:'join.invNameDad',   lbl:'ההזמנה — תווית השם, אבא' },
  { k:'join.invNameKid',   lbl:'ההזמנה — תווית השם, הבן' },
  { k:'join.invNameFriend',lbl:'ההזמנה — תווית השם, חבר' },
  { k:'join.invPhone',     lbl:'ההזמנה — תווית הטלפון · {them} שם המוזמן' },
  { k:'join.invNeed',      lbl:'ההזמנה — כשחסר הטלפון' },
  { k:'join.invSent',      lbl:'ההזמנה — האישור אחרי השליחה', ml:1 },
  { k:'join.relDad',       lbl:'ההזמנה — הכפתור "אבא"' },
  { k:'join.relKid',       lbl:'ההזמנה — הכפתור "הבן"' },
  { k:'join.relFriend',    lbl:'ההזמנה — הכפתור "חבר"' },
  { k:'join.invFromFriend',lbl:'למי שהוזמן על ידי חבר · {me}' },
  { k:'join.inv2Link',  lbl:'הזמנת הורה נוסף — הקישור העדין' },
  { k:'join.inv2Title', lbl:'הזמנת הורה נוסף — הכותרת בטופס' },
  { k:'join.inv2Name',  lbl:'הזמנת הורה נוסף — תווית השם' },
  { k:'join.inv2Phone', lbl:'הזמנת הורה נוסף — תווית הטלפון' },
  { k:'join.kidAddLink',  lbl:'הוספת בן נוסף — הקישור העדין' },
  { k:'join.kidAddTitle', lbl:'הוספת בן נוסף — הכותרת בטופס' },
  { k:'join.kidAddFirst', lbl:'הוספת בן נוסף — תווית השם' },
  { k:'join.kidAddPhone', lbl:'הוספת בן נוסף — תווית הטלפון' },
  { k:'join.kidAddBtn',   lbl:'הוספת בן נוסף — הכפתור' },
  { k:'join.kidAddOk',    lbl:'הוספת בן נוסף — האישור · {name}' },
  { k:'join.weekTag',  lbl:'בית התלמיד — התגית מעל הדף' },
  { k:'join.soonTag',  lbl:'בית התלמיד — התגית לפני שהשנה מתחילה' },
  { k:'join.soon',     lbl:'בית התלמיד — הספירה לאחור · {n} ימים' },
  { k:'join.today',    lbl:'בית התלמיד — ביום שהשנה מתחילה' },
  { k:'join.soonMark', lbl:'בית התלמיד — כפתור הסימון לפני שהשנה מתחילה' },
  { k:'join.weekOff',  lbl:'בית התלמיד — שבוע שאין בו דף' },
  { k:'join.deckGo',   lbl:'בית התלמיד — הכיתוב על השקף' },
  { k:'join.weekGo',   lbl:'בית התלמיד — כפתור הלימוד' },
  { k:'join.markBtn',  lbl:'בית התלמיד — כפתור "למדתי"' },
  { k:'join.markedOk', lbl:'בית התלמיד — אחרי הסימון' },
  { k:'join.markUndo', lbl:'בית התלמיד — ביטול הסימון' },
  { k:'join.streak',   lbl:'בית התלמיד — רצף · {n}' },
  { k:'join.netAll',   lbl:'בית התלמיד — כמה סיימו ברשת · {n}' },
  { k:'join.netInst',  lbl:'בית התלמיד — כמה בישיבה שלו · {n}' },
  { k:'join.trackGo',  lbl:'בית התלמיד — הקישור לסימנייה' },
  { k:'join.invTitle', lbl:'הזמנה — הכותרת · {them} שם המוזמן' },
  { k:'join.invBody',  lbl:'הזמנה — ההסבר', ml:1 },
  { k:'join.invBtn',   lbl:'הזמנה — הכפתור' },
  { k:'join.invTitleAny', lbl:'הזמנה מהתראת הרכז — הכותרת (כשהבן עוד לא ידוע)' },
  { k:'join.invPhoneAny', lbl:'הזמנה מהתראת הרכז — שדה הטלפון' },
  { k:'join.invAgain', lbl:'הזמנה — "לשלוח שוב", קישור בתחתית הבית' },
  { k:'join.invTip',   lbl:'הזמנה — העצה החברית מתחת להודעה', ml:1 },
  { k:'join.invMsg',   lbl:'הזמנה — ההודעה · {me}, {them}, {url}', ml:1 },
  { k:'join.invFromDad', lbl:'הזמנה — מה שהבן רואה כשאביו הזמין' },
  { k:'join.invFromKid', lbl:'הזמנה — מה שהאב רואה כשבנו הזמין · {me}' },
  { k:'join.invGift',  lbl:'הזמנה — מה שהאב רואה בקישור מבקשת הכרטיס של בנו, לפני ההרשמה · {me}', ml:1 },
  { k:'join.invFrom',    lbl:'הזמנה — נוסח כללי · {me}' },
  { k:'join.callDad',    lbl:'איך פונים לאב בהודעה' },
  { k:'join.appTitle', lbl:'הוספה למסך הבית — הכותרת · ריק = לא מוצג' },
  { k:'join.appBody',  lbl:'הוספה למסך הבית — ההסבר', ml:1 },
  { k:'join.appBtn',   lbl:'הוספה למסך הבית — הכפתור' },
  { k:'join.wzInstT',  lbl:'המסע · התקנה — הכותרת' },
  { k:'join.wzInstB',  lbl:'המסע · התקנה — ההסבר', ml:1 },
  { k:'join.wzInstBDad',lbl:'המסע · התקנה — ההסבר להורה · ריק = לא מוצג', ml:1 },
  { k:'join.wzInstNote',lbl:'המסע · התקנה — השורה מתחת לאייקון (אחרי כפתור ההתקנה)', ml:1 },
  { k:'join.wzWait',lbl:'המסע · התקנה — בזמן שמחכים להצעת ההתקנה של הדפדפן (אנדרואיד, עד 2 שניות)' },
  { k:'join.wzNoNote', lbl:'המסע · התראות — דפדפן בלי התראות', ml:1 },
  { k:'join.wzLearn',  lbl:'המסע · סיום — הכפתור ללימוד' },
  { k:'join.wzInstS',  lbl:'המסע · התקנה — השורה אחרי שנגמר' },
  { k:'join.wzDetT',   lbl:'המסע · פרטים — הכותרת' },
  { k:'join.wzDetB',   lbl:'המסע · פרטים — ההסבר', ml:1 },
  { k:'join.wzDetS',   lbl:'המסע · פרטים — השורה אחרי שנגמר' },
  { k:'join.wzDetBtn', lbl:'המסע · פרטים — כפתור ההמשך' },
  { k:'join.wzWayT',   lbl:'המסע · דרך הלימוד — הכותרת' },
  { k:'join.wzWayB',   lbl:'המסע · דרך הלימוד — ההסבר', ml:1 },
  { k:'join.wzWayS',   lbl:'המסע · דרך הלימוד — השורה אחרי שנגמר' },
  { k:'join.wzNoteT',  lbl:'המסע · התראות — הכותרת' },
  { k:'join.wzNoteB',  lbl:'המסע · התראות — ההסבר', ml:1 },
  { k:'join.wzNoteBtn',lbl:'המסע · התראות — הכפתור' },
  { k:'join.wzNoteNo', lbl:'המסע · התראות — הוויתור' },
  { k:'join.wzNoteS',  lbl:'המסע · התראות — השורה אחרי שנגמר' },
  { k:'join.wzWaB',    lbl:'המסע · התראות לא הופעלו — ההזמנה לקבוצת הוואטסאפ (כותרת וכפתור: קבוצת וואטסאפ)', ml:1 },
  { k:'join.wzWaNo',   lbl:'המסע · התראות לא הופעלו — להמשיך בלי להצטרף לקבוצה' },
  { k:'join.wzFinT',   lbl:'המסע · סיום — הכותרת' },
  { k:'join.wzFinB',   lbl:'המסע · סיום — ההסבר', ml:1 },
  { k:'join.edgeT',    lbl:'התקנה באדג\' — הכותרת' },
  { k:'join.edge1',    lbl:'התקנה באדג\' — צעד 1' },
  { k:'join.edge2',    lbl:'התקנה באדג\' — צעד 2' },
  { k:'join.edge3',    lbl:'התקנה באדג\' — צעד 3' },
  { k:'join.edgeHad',  lbl:'התקנה באדג\' — כבר מותקן בכרום', ml:1 },
  { k:'join.wzTestN',  lbl:'התראת בדיקה — הכותרת בהתראה' },
  { k:'join.wzTestNB', lbl:'התראת בדיקה — הגוף בהתראה' },
  { k:'join.wzTestT',  lbl:'התראת בדיקה — השאלה' },
  { k:'join.wzTestB',  lbl:'התראת בדיקה — ההסבר', ml:1 },
  { k:'join.wzTestYes',lbl:'התראת בדיקה — "קיבלתי"' },
  { k:'join.wzTestNo', lbl:'התראת בדיקה — "לא הגיעה"' },
  { k:'join.wzTestNoT',lbl:'התראת בדיקה — לא הגיעה, הכותרת' },
  { k:'join.wzTestNoB',lbl:'התראת בדיקה — לא הגיעה, ההסבר', ml:1 },
  { k:'join.wzTestAgain',lbl:'התראת בדיקה — לשלוח שוב' },
  { k:'join.wzTestSkip', lbl:'התראת בדיקה — להמשיך בכל זאת' },
  { k:'join.wzTestGo', lbl:'התראת בדיקה — הקישור במסך הסיום' },
  { k:'join.samChrome', lbl:'המסע · סמסונג — הקישור השקט לכרום מתחת למדריך' },
  { k:'join.dmFinB', lbl:'המסע · הדגמה — סוף המסע (בלי התראות)' },
  { k:'join.nameWithDad', lbl:'תווית השם — לבן, כשהוא מחובר לאבא · {name}' },
  { k:'join.phNagT',      lbl:'תזכורת טלפון (תלמיד שנרשם בלי) — השורה', ml:1 },
  { k:'join.phNagGo',     lbl:'תזכורת טלפון — הכפתור' },
  { k:'join.phNagX',      lbl:'תזכורת טלפון — תווית הסגירה (לקורא מסך)' },
  { k:'join.twQ',   lbl:'אחרי איחוד תלמידים — "זה אתה?": השאלה · {who}', ml:1 },
  { k:'join.twYes', lbl:'אחרי איחוד תלמידים — "זה אתה?": כפתור כן' },
  { k:'join.twNo',  lbl:'אחרי איחוד תלמידים — "זה אתה?": כפתור לא (מבטל את האיחוד)' },
  { k:'join.twBad', lbl:'אחרי איחוד תלמידים — "זה אתה?": התשובה לא נשמרה' },
  { k:'join.hlpQ',    lbl:'ביקש עזרה בהתקנה — "הסתדרת?": השאלה', ml:1 },
  { k:'join.hlpYes',  lbl:'ביקש עזרה בהתקנה — כפתור כן' },
  { k:'join.hlpNo',   lbl:'ביקש עזרה בהתקנה — כפתור לא' },
  { k:'join.hlpBad',  lbl:'ביקש עזרה בהתקנה — התשובה לא נשמרה' },
  { k:'join.hlpNoT',  lbl:'ביקש עזרה בהתקנה — אחרי "לא" (מעל כפתור הוואטסאפ)', ml:1 },
  { k:'join.hlpWa',   lbl:'ביקש עזרה בהתקנה — כפתור הוואטסאפ לרכז' },
  { k:'join.hlpClose',lbl:'ביקש עזרה בהתקנה — כפתור הסגירה' },
  { k:'join.tellT',   lbl:'בית — כרטיס הפנייה לרכז: הכותרת · ריק = לא מוצג' },
  { k:'join.tellBtn', lbl:'בית — כרטיס הפנייה לרכז: הכפתור (פותח וואטסאפ)' },
  { k:'join.nameWithKid', lbl:'תווית השם — להורה, כשהוא מחובר לבן · {me} {kid} {last}' },
  { k:'join.backLink',  lbl:'כבר נרשמתי במכשיר אחר — הקישור מעל הטופס' },
  { k:'join.introT',    lbl:'הדגמת הפתיחה — השורה שמעל הדף שמתנגן' },
  { k:'join.introSkip', lbl:'הדגמת הפתיחה — כפתור הדילוג' },
  { k:'join.backTitle', lbl:'כבר נרשמתי במכשיר אחר — הכותרת' },
  { k:'join.backSub',   lbl:'כבר נרשמתי במכשיר אחר — ההסבר', ml:1 },
  { k:'join.backFirst', lbl:'כבר נרשמתי במכשיר אחר — תווית שם פרטי' },
  { k:'join.backLast',  lbl:'כבר נרשמתי במכשיר אחר — תווית שם משפחה' },
  { k:'join.backPhone', lbl:'כבר נרשמתי במכשיר אחר — תווית טלפון' },
  { k:'join.backBtn',   lbl:'כבר נרשמתי במכשיר אחר — הכפתור' },
  { k:'join.backWait',  lbl:'כבר נרשמתי במכשיר אחר — בזמן החיפוש' },
  { k:'join.backNone',  lbl:'כבר נרשמתי במכשיר אחר — לא נמצא', ml:1 },
  { k:'join.backFail',  lbl:'כבר נרשמתי במכשיר אחר — אין חיבור' },
  { k:'join.wzSkip',   lbl:'המסע · הדלת למי שלא מצליח להתקין' },
  { k:'join.wzSkipB',  lbl:'המסע · הדלת — השורה מתחת' },
  { k:'join.wzHlpT',   lbl:'המסע · בקשת עזרה — הכותרת' },
  { k:'join.wzHlpB',   lbl:'המסע · בקשת עזרה — הפתיח', ml:1 },
  { k:'join.wzHlpWhat',lbl:'המסע · בקשת עזרה — תווית "מה קרה"' },
  { k:'join.wzHlpPh',  lbl:'המסע · בקשת עזרה — הדוגמה בתיבה' },
  { k:'join.wzHlpGo',  lbl:'המסע · בקשת עזרה — הכפתור' },
  { k:'join.wzHlpBack',lbl:'המסע · בקשת עזרה — החזרה להוראות' },
  { k:'join.wzHlpOkT', lbl:'המסע · בקשת עזרה — הכותרת אחרי השליחה' },
  { k:'join.wzHlpOkB', lbl:'המסע · בקשת עזרה — ההבטחה אחרי השליחה', ml:1 },
  { k:'join.wzHlpErr', lbl:'המסע · בקשת עזרה — כשהשליחה נכשלה' },
  { k:'join.wzHlpBMe', lbl:'המסע · בקשת עזרה — הפתיח כששם וטלפון כבר נמסרו', ml:1 },
  { k:'join.wzHlpMe',  lbl:'המסע · בקשת עזרה — מעל השם והטלפון שכבר נמסרו' },
  { k:'join.wzHlpEdit',lbl:'המסע · בקשת עזרה — הקישור "שינוי פרטים"' },
  { k:'join.wzHlpAndB', lbl:'אנדרואיד בדפדפן · עזרה — המשפט לפני השליחה', ml:1 },
  { k:'join.wzHlpAndGo', lbl:'אנדרואיד בדפדפן · עזרה — כפתור השליחה (לפני הרשמה)' },
  { k:'join.wzHlpAndGoMe', lbl:'אנדרואיד בדפדפן · עזרה — כפתור השליחה (תלמיד רשום)' },
  { k:'join.wzHlpAndOk', lbl:'אנדרואיד בדפדפן · עזרה — אחרי שהפנייה נרשמה', ml:1 },
  { k:'join.wzHlpAndCont', lbl:'אנדרואיד בדפדפן · עזרה — כפתור ההמשך (לפני הרשמה)' },
  { k:'join.wzHlpAndContMe', lbl:'אנדרואיד בדפדפן · עזרה — כפתור ההמשך (תלמיד רשום)' },
  { k:'join.wzHlpAndFail', lbl:'אנדרואיד בדפדפן · עזרה — כשהשליחה נכשלה', ml:1 },
  { k:'join.wzHlpAndRetry', lbl:'אנדרואיד בדפדפן · עזרה — כפתור הניסיון החוזר' },
  { k:'join.wzHlpAndPend', lbl:'אנדרואיד בדפדפן · עזרה — הפנייה נשמרה לשליחה מאוחרת', ml:1 },
  { k:'join.wzHlpAndNoPend', lbl:'אנדרואיד בדפדפן · עזרה — אי אפשר לשמור את הפנייה', ml:1 },
  { k:'join.wzBrwNoStore', lbl:'אנדרואיד בדפדפן · הדפדפן אינו שומר נתונים', ml:1 },
  { k:'join.wzIconGo', lbl:'אנדרואיד בדפדפן · התזכורת להוספת אייקון' },
  { k:'join.wzNoNoteBrw', lbl:'אנדרואיד בדפדפן · התראות — דפדפן בלי התראות', ml:1 },
  { k:'join.wzNoNoteApp', lbl:'המסע · התראות — נפתח מהאייקון ואין בו התראות', ml:1 },
  { k:'join.wzNoteDenBrw', lbl:'אנדרואיד בדפדפן · התראות — חסומות באתר', ml:1 },
  { k:'join.waTitle',  lbl:'קבוצת וואטסאפ — הכותרת · ריק = לא מוצג' },
  { k:'join.waBody',   lbl:'קבוצת וואטסאפ — ההסבר', ml:1 },
  { k:'join.waBtn',    lbl:'קבוצת וואטסאפ — הכפתור' },
  { k:'join.waSent',   lbl:'קבוצת וואטסאפ — אחרי הלחיצה' },
  { k:'join.waAsk',    lbl:'קבוצת וואטסאפ — השאלה אחרי שהקישור נפתח' },
  { k:'join.waYes',    lbl:'קבוצת וואטסאפ — "כן" (מסתיר את הכרטיס)' },
  { k:'join.waAgain',  lbl:'קבוצת וואטסאפ — "עדיין לא" (פותח שוב את הקבוצה)' },
  { k:'join.noteBarT',   lbl:'מסך הבית — פס העדכונים, הכותרת · ריק = לא מוצג' },
  { k:'join.noteBarB',   lbl:'מסך הבית — פס העדכונים, השורה' },
  { k:'join.noteBarBtn', lbl:'מסך הבית — פס העדכונים, הכפתור' },
  { k:'join.roleKid',  lbl:'מי ממלא — "תלמיד"' },
  { k:'join.roleDad',  lbl:'מי ממלא — "הורה"' },
  { k:'join.roleAsk',  lbl:'מי ממלא — המילה שלפני הבחירה' },
  { k:'join.dadHead',  lbl:'אבא — הכותרת מעל הפרטים שלו' },
  { k:'join.kidOfDad', lbl:'אבא — תווית שם הבן' },
  { k:'join.okTitle',  lbl:'אחרי ההצטרפות — הכותרת · {name}' },
  { k:'join.okBody',   lbl:'אחרי ההצטרפות — השורה · {inst}', ml:1 },
  { k:'join.okStart',  lbl:'אחרי ההצטרפות — מתי מתחילים · {date}' },
  { k:'join.okRaffle', lbl:'אחרי ההצטרפות — שורת ההגרלה · {inst}' },

  { g:'הרצועה בראש ההרשמה — מי יכול להינות' },
  { k:'fit.title',       lbl:'הכותרת' },
  { k:'fit.items.0.icon',lbl:'סמל 1 — הסמל עצמו' },
  { k:'fit.items.0.t',   lbl:'סמל 1 — הכיתוב' },
  { k:'fit.items.1.icon',lbl:'סמל 2 — הסמל עצמו' },
  { k:'fit.items.1.t',   lbl:'סמל 2 — הכיתוב' },
  { k:'fit.items.2.icon',lbl:'סמל 3 — הסמל עצמו' },
  { k:'fit.items.2.t',   lbl:'סמל 3 — הכיתוב' },
  { k:'fit.sub',         lbl:'השורה המסכמת, מתחת לסמלים', ml:1 },

  { g:'העמוד הראשי — העיגולים והרשימה' },
  { k:'ui.inboxOk',      lbl:'ההודעה המלאה שנפתחת באפליקציה — הכפתור שסוגר אותה' },
  { k:'ui.sureUndo',     lbl:'בכל האפליקציה — הכפתור שנלחץ, בארבע השניות שלפני הביצוע · {n} שניות' },
  { k:'ui.stageTag',     lbl:'תווית חלק התלמידים · "מה התלמידים יראו"' },
  { k:'ui.stageSub',     lbl:'המשפט מתחת לתווית חלק התלמידים' },
  { k:'ui.ringStuNow',   lbl:'עיגול התלמידים · {year} שנת התוכנית, <br> לשבירת שורה' },
  { k:'ui.ringInstLast', lbl:'עיגול הישיבות — כשמוצג "מי שהיה בתשפ״ו"' },
  { k:'ui.ringInstNow',  lbl:'עיגול הישיבות — כשמוצג "מי שאישר לתשפ״ז"' },
  { k:'ui.inTitleLast',  lbl:'כותרת הרשימה — במצב תשפ״ו' },
  { k:'ui.inTitleNow',   lbl:'כותרת הרשימה — במצב תשפ״ז' },
  { k:'ui.inOpen',       lbl:'שורת המקומות הפתוחים · {n} המספר' },
  { k:'ui.inNote',       lbl:'ההערה מתחת לרשימה', ml:1 },

  { g:'הערכת מספר התלמידים' },
  { k:'ui.sizeLabel', lbl:'השאלה' },
  { k:'ui.sizeAim',   lbl:'היעד הארצי · ריק = לא מוצג', ml:1 },
  { k:'ui.sizeHint',  lbl:'ההסבר מתחת', ml:1 },
  { k:'ui.masLabel',    lbl:'בחירת המסכת — השאלה' },
  { k:'ui.masHint',     lbl:'בחירת המסכת — ההסבר', ml:1 },
  { k:'ui.sizeUnit',  lbl:'היחידה שליד המספר' },
  { k:'ui.orderNote', lbl:'הערה מעל הגמרות · ריק = לא מוצג', ml:1 },

  { g:'הזמנת גמרות — המתג' },
  { k:'ui.s2',       lbl:'השאלה' },
  { k:'ui.wantSub',  lbl:'השורה שמתחת' },
  { k:'ui.orderBy',  lbl:'המועד האחרון · {date} מההגדרות' },

  { g:'הקישור שראש החטיבה מקבל בסיום ההרשמה · {inst} שם הישיבה, {url} הקישור' },
  { k:'ui.linkTitle', lbl:'הכותרת' },
  { k:'ui.linkNote',  lbl:'ההסבר מתחת', ml:1 },
  { k:'ui.linkWa',    lbl:'הודעת הוואטסאפ לתלמידים · {url} · {inst} — השורה שלו יורדת כשאין ישיבה', ml:1, off:1 },
  { k:'ui.dadWa',     lbl:'הודעת הוואטסאפ בקישור להורים · {url} · {inst} — השורה שלו יורדת כשאין ישיבה', ml:1, off:1 },
  { k:'ui.groupWaPre',lbl:'הודעה לקבוצה — לפני שהלימוד התחיל · {n} {inst} {url}',
    ml:1, off:1 },
  { k:'ui.groupWa',   lbl:'הודעה לקבוצה — במהלך השנה · {daf} {did} {n} {inst} {url}',
    ml:1, off:1 },
  { k:'ui.linkWaBtn', lbl:'כפתור השליחה' },
  { k:'ui.linkCopy',  lbl:'כפתור ההעתקה' },
  { k:'ui.linkCopied',lbl:'האישור שמופיע אחרי העתקה' },
  { k:'ui.updated',   lbl:'השורה הירוקה אחרי שגרסה חדשה נכנסה' },
  { k:'ui.updCrit',   lbl:'השורה בעדכון קריטי (UPD_CRITICAL) — לחיצה מרעננת' },
  { k:'ui.kidsTitle', lbl:'כותרת הכרטיס — הקישור לתלמידים' },
  { k:'ui.kidsWaBtn', lbl:'כפתור השליחה — הקישור לתלמידים' },
  { k:'ui.kidsCopy',  lbl:'כפתור ההעתקה — הקישור לתלמידים' },
  { k:'ui.teamTitle', lbl:'כותרת הכרטיס — הקישור לצוות' },
  { k:'ui.teamWaBtn', lbl:'כפתור השליחה — הקישור לצוות' },
  { k:'ui.teamCopy',  lbl:'כפתור ההעתקה — הקישור לצוות' },
  { k:'ui.groupBtn',  lbl:'כפתור ההודעה לקבוצה' },
  { k:'ui.whoLabel',  lbl:'ההרשמה — תווית שם ראש החטיבה' },
  { k:'ui.phoneLabel',lbl:'ההרשמה — תווית הטלפון שלו' },
  { k:'ui.teamNote',  lbl:'ההסבר על הקישור לצוות', ml:1 },
  { k:'ui.teamWa',    lbl:'הודעת הוואטסאפ שהצוות מקבל', ml:1, off:1 },
  { k:'ui.accWa',     lbl:'וואטסאפ לאיש צוות אחרי אימות · {name} שמו הפרטי, {inst} · נשלח מהניהול', ml:1 },
  { k:'ui.accOkT',    lbl:'התראה לאיש צוות כשאושר — כותרת' },
  { k:'ui.accOkB',    lbl:'התראה לאיש צוות כשאושר — הטקסט · {inst} הישיבה', ml:1 },
  { k:'ui.accIdWa',   lbl:'וואטסאפ לאיש צוות לפני אימות, לזיהוי · {name} שמו הפרטי, {inst}', ml:1 },
  { k:'ui.accPhWa',   lbl:'בקשת טלפון מאיש צוות שנרשם בלי מספר · {inst}, {url} הקישור להשלמה', ml:1 },
  { k:'ui.blastWa',   lbl:'ההודעה האישית לראשי החטיבות · {name} שמו הפרטי, {greet} לפי השעה, {inst}, {url} · נשלחת ממוקד השיחות', ml:1 },
  { g:'הבקשה האישית לראש החטיבה — מה שהוא רואה אחרי שהישיבה הצטרפה' },
  { k:'head.askBar',   lbl:'השורה שמזמינה' },
  { k:'head.askBarGo', lbl:'הכיתוב הלחיץ שבה' },
  { k:'head.askH',     lbl:'הכותרת של הפנייה' },
  { k:'head.roleYeshiva', lbl:'בורר התפקיד — ברירת המחדל' },
  { k:'head.askPhone', lbl:'שלב הפרטים — שדה הטלפון' },
  { k:'head.roleChativa', lbl:'בורר התפקיד — אפשרות שנייה' },
  { k:'head.roleRachez',  lbl:'בורר התפקיד — אפשרות שלישית' },
  { k:'head.roleRam',     lbl:'בורר התפקיד — רב ומחנך (נשאל שכבה וכיתה)' },
  { k:'head.askBody',  lbl:'גוף הפנייה · שורה ריקה = פסקה', ml:1 },
  { k:'head.askGo',    lbl:'הכפתור שפותח את התהליך' },
  { k:'head.askLater', lbl:'הוויתור — "לא עכשיו"' },
  { k:'head.askWhoH',  lbl:'שלב 1 · הפרטים — הכותרת' },
  { k:'head.askWhoB',  lbl:'שלב 1 · הפרטים — ההסבר · ריק = לא מוצג', ml:1 },
  { k:'head.askName',  lbl:'שלב 1 · תווית שם פרטי' },
  { k:'head.askLast',  lbl:'שלב 1 · תווית שם משפחה' },
  { k:'head.askNext',  lbl:'שלב 1 · כפתור ההמשך' },
  { k:'head.askInstH', lbl:'שלב 2 · ההתקנה — הכותרת' },
  { k:'head.askInstB', lbl:'שלב 2 · ההתקנה — ההסבר', ml:1 },
  { k:'head.askSkip',  lbl:'שלב 2 · הדלת למי שלא מצליח להתקין' },
  { k:'head.askAgain', lbl:'שלב 2 · כשהאייקון נפתח וחוזר לאותו מסך', ml:1 },
  { k:'head.askNoteGo',lbl:'שלב 3 · העדכונים — הכפתור' },
  { k:'head.askNoteH', lbl:'שלב העדכונים — הכותרת' },
  { k:'head.askNoteB', lbl:'שלב העדכונים — ההסבר', ml:1 },
  { k:'head.askFinH',  lbl:'הסיום — הכותרת' },
  { k:'head.askFinB',  lbl:'הסיום — השורה', ml:1 },
  { k:'head.sayH',     lbl:'מילה לתלמידים — הכותרת' },
  { k:'head.sayB',     lbl:'מילה לתלמידים — ההסבר', ml:1 },
  { k:'head.sayPh',    lbl:'מילה לתלמידים — הכיתוב בתיבה' },
  { k:'head.sayGo',    lbl:'מילה לתלמידים — הכפתור' },
  { k:'head.sayTo',    lbl:'מילה לתלמידים — למי זה יגיע · {n} מספרם', ml:1 },
  { k:'head.sayWho',     lbl:'מילה לתלמידים — הכותרת "למי?"' },
  { k:'head.saySegH',    lbl:'למי · השורה השנייה ("מי מהם")' },
  { k:'head.saySegDoneS',lbl:'למי · "סיימו" (במתג; בשורת הסיכום — עם הדף)' },
  { k:'head.sayAudParS', lbl:'למי · הורים (במתג)' },
  { k:'head.sayMoreOn',  lbl:'סינון נוסף · כשמשהו בו נבחר' },
  { k:'head.sayToH',     lbl:'שורת הסיכום — "נשלח אל:"' },
  { k:'head.sayToInst',  lbl:'השורה שמתחת לסיכום' },
  { k:'head.saySegAll',  lbl:'למי · כולם' },
  { k:'head.saySegDone', lbl:'למי · סיימו · {daf}' },
  { k:'head.saySegTodo', lbl:'למי · עוד לא סיימו' },
  { k:'head.saySegMid',  lbl:'למי · התחילו ולא סיימו' },
  { k:'head.saySegNone', lbl:'למי · עוד לא התחילו' },
  { k:'head.sayMore',    lbl:'למי · הקישור לאפשרויות נוספות' },
  { k:'head.sayAudKids', lbl:'למי · תלמידים' },
  { k:'head.sayAudBoth', lbl:'למי · תלמיד והורה יחד' },
  { k:'head.sayParNote', lbl:'למי · הסבר כשנבחרו הורים', ml:1 },
  { k:'head.sayAudPar',  lbl:'למי · הורים' },
  { k:'head.sayWayAll',  lbl:'דרך הלימוד · כולן' },
  { k:'head.sayWaySelf', lbl:'דרך הלימוד · לבד' },
  { k:'head.sayWayChav', lbl:'דרך הלימוד · חבורה' },
  { k:'head.sayWayDad',  lbl:'דרך הלימוד · עם אבא' },
  { k:'head.sayGrAll',   lbl:'שכבה · כולן' },
  { k:'head.sayGrOne',   lbl:'שכבה · אחת · {g}' },
  { k:'head.sayTmplH',   lbl:'הכותרת מעל הנוסחים המוכנים' },
  { k:'head.sayPer',     lbl:'המתג של הפנייה בשם' },
  { k:'head.saySigL',    lbl:'חתימה — התווית' },
  { k:'head.sayPvH',     lbl:'התצוגה — הכותרת' },
  { k:'head.sayPvName',  lbl:'התצוגה — שם לדוגמה של תלמיד' },
  { k:'head.sayPvNameP', lbl:'התצוגה — שם לדוגמה של הורה' },
  { k:'head.sayPvEmpty', lbl:'התצוגה — לפני שכתבו' },
  { k:'head.sayLogH',    lbl:'הכותרת מעל מה שכבר נשלח' },
  { k:'head.kudoBtn',  lbl:'בפירוט · הכפתור "ישר כוח" ליד מי שסיים' },
  { k:'head.kudoPh',   lbl:'בפירוט · הכיתוב בתיבה' },
  { k:'head.kudoGo',   lbl:'בפירוט · כפתור השליחה · {first}' },
  { k:'head.kudoQueued', lbl:'בפירוט · אחרי השליחה (השרת קיבל את הבקשה)' },
  { k:'head.kudoWa',     lbl:'לוח התלמידים · כפתור וואטסאפ ליד מי שמקבל התראות' },
  { k:'head.kudoWaPar',  lbl:'לוח התלמידים · כפתור וואטסאפ להורה (סגול)' },
  { k:'head.kudoNote', lbl:'בפירוט · השורה שמתחת' },
  { k:'head.kudoErr',  lbl:'בפירוט · כשהשליחה נכשלה' },
  { k:'head.kudoAsk',  lbl:'בפירוט · השאלה לפני השליחה (כן/לא) · {name}' },
  { k:'head.waMsg',   lbl:'וואטסאפ מהלוח של הרכז · {name} {sig} {link}', ml:1 },
  { k:'head.remNext', lbl:'הלוח של הרכז, בלי התראות — כפתור התזכורת לבא בתור · {name} {n}' },
  { k:'head.remDone', lbl:'אותו כפתור — כשכולם כבר קיבלו תזכורת' },
  { k:'head.noDevTag', lbl:'הלוח — תגית ליד תלמיד שלמד בעמדה ועוד לא התקין' },
  { k:'head.noDevF',   lbl:'הלוח של הרכז — הסינון של מי שלמד בעמדה ועוד לא התקין' },
  { k:'head.waInstall', lbl:'וואטסאפ למי שלמד בעמדה ועוד לא התקין · {name} {sig} {link}', ml:1 },
  { k:'head.hitGrpH',   lbl:'הלוח של הצוות — הכותרת מעל ההודעה לקבוצה על העדכונים' },
  { k:'head.hitGrpBtn', lbl:'הלוח של הצוות — כפתור ההודעה לקבוצה על העדכונים' },
  { k:'head.hitGrpMsg', lbl:'הלוח של הצוות — ההודעה לקבוצה · {link} איך מפעילים', ml:1 },
  { k:'head.kudoToK',  lbl:'בפירוט · למי: לתלמיד' },
  { k:'head.kudoToP',  lbl:'בפירוט · למי: להורה' },
  { k:'head.kudoToB',  lbl:'בפירוט · למי: לשניהם' },
  { k:'head.kudoSig',  lbl:'בפירוט · החתימה כשלא נקבעה אחרת · {inst}' },
  { k:'head.sayNone',  lbl:'מילה לתלמידים — כשאין למי לשלוח', ml:1 },
  { k:'head.sayAsk',   lbl:'מילה לתלמידים — השאלה לפני השליחה' },
  { k:'head.saySent',  lbl:'מילה לתלמידים — האישור אחרי השליחה', ml:1 },
  { k:'head.sayErr',   lbl:'מילה לתלמידים — כשהשליחה נכשלה' },
  { k:'head.sayEmpty', lbl:'מילה לתלמידים — כשהתיבה ריקה' },

  { g:'הפנייה למנהלת חטיבה — רק מה ששונה. כל השאר נלקח מהפנייה שמעל' },
  { k:'headf.askBarGo',lbl:'הכיתוב הלחיץ בשורה שמזמינה' },
  { k:'headf.askH',    lbl:'הכותרת של הפנייה · {name} שמה' },
  { k:'headf.askBody', lbl:'גוף הפנייה · שורה ריקה = פסקה · <b>*כוכביות*</b> מדגישות', ml:1 },
  { k:'headf.askSkip', lbl:'שלב 2 · הדלת למי שלא מצליחה להתקין' },
  { k:'headf.askNoteB',lbl:'שלב 3 · העדכונים — ההסבר', ml:1 },
  { k:'headf.sayB',    lbl:'מילה לתלמידים — ההסבר', ml:1 },

  { g:'הבקשה האישית — המסגרת המשותפת לר"ם ולראש החטיבה. עריכה כאן משנה את שניהם' },
  { k:'askui.step',     lbl:'מד השלבים · {n} מספר השלב' },
  { k:'askui.doneApp',  lbl:'שורת ה-✓ אחרי ההתקנה' },
  { k:'askui.doneSkip', lbl:'שורת ה-✓ למי שדילג על ההתקנה' },
  { k:'askui.title',    lbl:'איך נכתב שמו בשורת ה-✓ · {name} השם שהקליד' },
  { k:'askui.titleF',   lbl:'אותה שורה, כשהפונה היא אישה · {name}' },
  { k:'askui.clsLabel', lbl:'שלב 1 · תווית השכבה והכיתה (לר"ם בלבד)' },
  { k:'askui.roleLbl',   lbl:'שלב 1 · תווית התפקיד (ראש ישיבה / ראש חטיבה / רכז)' },
  { k:'askui.waBoxT',    lbl:'מסגרת וואטסאפ במסך ההתקנה — הכותרת' },
  { k:'askui.waBoxB',    lbl:'מסגרת וואטסאפ — ההסבר' },
  { k:'askui.waBoxOT',   lbl:'מסגרת "הכי טוב בכרום" (סמסונג, אופרה...) — הכותרת' },
  { k:'askui.waBoxOB',   lbl:'מסגרת "הכי טוב בכרום" — השורה מתחת', ml:1 },
  { k:'askui.waBoxSamB', lbl:'מסגרת "הכי טוב בכרום" — השורה מתחת, בדפדפן של סמסונג', ml:1 },
  { k:'askui.waBoxGo',   lbl:'מסגרת וואטסאפ — קישור ההעתקה הקטן' },
  { k:'askui.waBoxOk',   lbl:'מסגרת וואטסאפ — אחרי ההעתקה' },
  { k:'askui.errFirst', lbl:'שגיאה · חסר שם פרטי' },
  { k:'askui.errPhone', lbl:'שגיאה · חסר טלפון (ראש מוסד ור"ם)' },
  { k:'askui.errLast',  lbl:'שגיאה · חסר שם משפחה' },
  { k:'askui.errClass', lbl:'שגיאה · חסרה שכבה או כיתה' },
  { k:'askui.errSave',  lbl:'שגיאה · השמירה נכשלה · {err} מה השרת אמר', ml:1 },
  { k:'askui.inAppH',   lbl:'כשהקישור נפתח בתוך אפליקציה — הכותרת (גם במסגרת של /join)' },
  { k:'askui.inAppB',   lbl:'כשהקישור נפתח בתוך אפליקציה — ההסבר' },
  { k:'askui.inAppIos', lbl:'שלב 2 · מה לעשות באייפון', ml:1 },
  { k:'askui.inAppNot', lbl:'שלב 2 · מה לעשות באנדרואיד', ml:1 },
  { k:'askui.openGo',   lbl:'שלב 2 · הכפתור שמעביר לכרום' },
  { k:'askui.watchGo',  lbl:'עמוד ההצטרפות · הכפתור שמעביר לכרום ומראה את ההתקנה' },
  { k:'askui.iosOthH',  lbl:'שלב 2 · כרום/פיירפוקס באייפון — הכותרת' },
  { k:'askui.iosOthB',  lbl:'שלב 2 · כרום/פיירפוקס באייפון — ההסבר', ml:1 },
  { k:'askui.blockH',   lbl:'שלב 2 · ההתקנה אושרה ולא קרתה — הכותרת' },
  { k:'askui.blockB',   lbl:'שלב 2 · ההתקנה אושרה ולא קרתה — ההסבר', ml:1 },
  { k:'askui.addedH',   lbl:'שלב 2 · כשהאפליקציה כבר נוספה · <b>b</b> מדגיש', ml:1 },
  { k:'askui.instBtn',  lbl:'שלב 2 · כפתור ההתקנה' },
  { k:'askui.noteOff',  lbl:'שלב 3 · כשההתראות חסומות · {how} דרך הפתיחה', ml:1 },
  { k:'askui.helpH',    lbl:'כשלא הצליח להתקין — הכותרת' },
  { k:'askui.helpB',    lbl:'כשלא הצליח להתקין — מה שנאמר לו', ml:1 },

  { g:'מדריך ההתקנה המאויר — מסך אחד לכל פעולה, עם ציור' },
  { k:'guide.intro', lbl:'השורה שמעל השלבים' },
  { k:'guide.fin',   lbl:'הכפתור בשלב האחרון' },
  { k:'guide.again', lbl:'מדריך ההתקנה · הכפתור שמריץ את ההדגמה מההתחלה (⟲)' },
  { k:'guide.playIntro', lbl:'השורה שמעל ההדגמה (עמוד ההצטרפות)' },
  { k:'guide.playGo', lbl:'השורה שמעל ההדגמה — אחרי "צפו בתהליך ההתקנה"' },
  { k:'guide.trailT1', lbl:'מסלול הגלילה · הכותרת, שורה ראשונה · {n} מספר השלבים במילים' },
  { k:'guide.trailT2', lbl:'מסלול הגלילה · הכותרת, שורה שנייה (בזהב)' },
  { k:'guide.trailNum', lbl:'מסלול הגלילה · המספרים במילים, מופרדים בפסיק (אחת,שתיים,…)' },
  { k:'guide.back',  lbl:'מדריך ההתקנה · הכפתור לשלב הקודם (→)' },
  { k:'guide.fwd',   lbl:'מדריך ההתקנה · הכפתור לשלב הבא (←)' },
  { k:'guide.n1',    lbl:'אייפון · שלב 1 — שלוש הנקודות' },
  { k:'guide.n2',    lbl:'אייפון · שלב 2 — שיתוף' },
  { k:'guide.s2e',   lbl:'אייפון · פריסת גיליון השיתוף' },
  { k:'guide.s3',    lbl:'אייפון · הוספה למסך הבית' },
  { k:'guide.s4',    lbl:'אייפון · אישור ההוספה' },
  { k:'guide.s5',    lbl:'אייפון · פתיחת האייקון' },
  { k:'guide.a1',    lbl:'אנדרואיד · שלב 1' },
  { k:'guide.a2',    lbl:'אנדרואיד · שלב 2' },
  { k:'guide.a3',    lbl:'אנדרואיד · שלב 3' },
  { k:'guide.f1',    lbl:'פיירפוקס · שלב 1' },
  { k:'guide.f2',    lbl:'פיירפוקס · שלב 2' },
  { k:'guide.f3',    lbl:'פיירפוקס · שלב 3' },
  { k:'guide.f4',    lbl:'פיירפוקס · שלב 4' },
  { k:'guide.sm1',   lbl:'סמסונג · שלב 1 — התפריט' },
  { k:'guide.sm2',   lbl:'סמסונג · שלב 2 — "הוסף דף ל-"' },
  { k:'guide.sm3',   lbl:'סמסונג · שלב 3 — "מסך הבית"' },
  { k:'guide.sm4',   lbl:'סמסונג · שלב 4 — אישור' },
  { k:'guide.sm5',   lbl:'סמסונג · שלב 5 — פתיחת האייקון' },
  { k:'guide.op1',   lbl:'אופרה · שלב 1 — שלוש הנקודות' },
  { k:'guide.op2',   lbl:'אופרה · שלב 2 — "הוסף אל..."' },
  { k:'guide.op3',   lbl:'אופרה · שלב 3 — "מסך הבית"' },
  { k:'guide.op4',   lbl:'אופרה · שלב 4 — "הוסף" בחלון השם' },
  { k:'guide.op5',   lbl:'אופרה · שלב 5 — "הוסף" בחלון של הטלפון' },
  { k:'guide.op6',   lbl:'אופרה · שלב 6 — פתיחת האייקון' },
  { k:'guide.help',  lbl:'השורה למי שלא רואה את מה שמצויר' },
  { k:'guide.helpB', lbl:'ומה שנאמר לו אחריה', ml:1 },

  { g:'שלוש דרכי הלימוד — המשבצות הצבעוניות בלוח ובתקציר' },
  { k:'ways.dad',   lbl:'אבות ובנים' },
  { k:'ways.group', lbl:'לימוד בחבורה' },
  { k:'ways.solo',  lbl:'לימוד עצמי' },
  { k:'ways.none',  lbl:'מי שלא ציין דרך' },

  { g:'ניהול ← התלמידים שלי — המספרים בראש המסך. {t} מתי · {m} מה השתבש · {n}/{c}/{l} מספרים' },
  { k:'ui.mineTab',    lbl:'שם הלשונית' },
  { k:'ui.mineAll',    lbl:'בבורר — כל הישיבות' },
  { k:'ui.mineNoInst', lbl:'בבורר — מי שלא שויך לישיבה' },
  { k:'ui.mineKids',   lbl:'מתחת למספר התלמידים' },
  { k:'ui.minePars',   lbl:'מתחת למספר ההורים' },
  { k:'ui.mineParSub', lbl:'פירוט ההורים' },
  { k:'ui.mineLoad',   lbl:'בזמן הטעינה' },
  { k:'ui.mineOld',    lbl:'כשמוצג מה שנשמר במכשיר' },
  { k:'ui.mineFrom',   lbl:'מתחת למספר התלמידים — מכמה ישיבות' },
  { k:'ui.mineOpen',   lbl:'הכפתור כשנבחרה ישיבה אחת' },
  { k:'ui.mineFail',   lbl:'כשהקריאה נכשלה' },
  { k:'ui.mineAt',     lbl:'מתי עודכן' },
  { k:'ui.mineNone',   lbl:'כשעוד לא נקרא כלום', ml:1 },
  { k:'ui.mineTest',   lbl:'ההערה הקטנה מתחת למספרים', ml:1 },

  { g:'ניהול — הלשוניות ומה שבתוכן. {n} מספר · {t} מתי · {w} למי' },
  { k:'ui.admTabInst', lbl:'לשונית — ישיבות וצוות' },
  { k:'ui.admTabAmda', lbl:'לשונית — נוכחות' },
  { k:'ui.admTabMore', lbl:'לשונית — עוד' },
  { k:'ui.admTDaf',    lbl:'ניהול — לשונית: הדף' },
  { k:'ui.admTTools',  lbl:'ניהול — לשונית: כלים' },
  { k:'ui.navCalls',   lbl:'ניהול — הכפתור הקבוע למעלה: שיחות' },
  { k:'ui.navInst',    lbl:'ניהול — הסרגל התחתון: ישיבות' },
  { k:'ui.stuSubBoard',lbl:'ניהול ← התלמידים — לשונית משנה: הלוח' },
  { k:'ui.puTabSend', lbl:'ניהול ← שליחה והודעות — לשונית: שליחה' },
  { k:'ui.puTabLog', lbl:'ניהול ← שליחה והודעות — לשונית: מה יצא' },
  { k:'ui.puTabWho', lbl:'ניהול ← שליחה והודעות — לשונית: מי מקבל' },
  { k:'ui.puTabTmpl', lbl:'ניהול ← שליחה והודעות — לשונית: נוסחים לרכזים' },
  { k:'ui.puLogNone', lbl:'ניהול ← שליחה והודעות — מה יצא: אין עדיין הודעות' },
  { k:'ui.stuSubSend', lbl:'ניהול ← התלמידים — לשונית משנה: שליחה והודעות' },
  { k:'ui.stuSubSetup',lbl:'ניהול ← התלמידים — לשונית משנה: התקנה' },
  { k:'ui.instChipX',  lbl:'ניהול — השבב של ישיבה שנבחרה (קורא מסך)' },
  { k:'ui.hotStrip',   lbl:'ניהול — הפס האדום · {n} כמה' },
  { k:'ui.hotH',       lbl:'ניהול — כותרת מסך "דחוף"' },
  { k:'ui.hotAcc',     lbl:'ניהול ← דחוף — ממתינים לאימות' },
  { k:'ui.hotFail',    lbl:'ניהול ← דחוף — הודעות שלא יצאו' },
  { k:'ui.hotNone',    lbl:'ניהול ← דחוף — כשאין כלום' },
  { k:'ui.hotSub',     lbl:'ניהול ← דחוף — הרשמה להתרעות במכשיר' },
  { k:'ui.hotCalls',   lbl:'ניהול ← דחוף — שיחות שהגיע זמנן' },
  { k:'ui.hotCh',   lbl:'ניהול ← דחוף / אתגר — יום ראשון: כותרת התזכורת' },
  { k:'ui.hotChReady', lbl:'יום ראשון — כמה שולחנות מוכנים · {n}' },
  { k:'ui.hotChReady1', lbl:'יום ראשון — שולחן אחד מוכן' },
  { k:'ui.hotChBusy', lbl:'יום ראשון — הגרלה שמחכה להחלטה' },
  { k:'ui.hotChGo', lbl:'יום ראשון — הכפתור לאתגר החברים' },
  { k:'ui.hotCallDone',lbl:'ניהול ← דחוף — כפתור "טופל" ליד שיחה' },
  { k:'ui.yrGot',      lbl:'מוקד שיחות — כמה משתתפים בישיבה (כולל נוכחות בלי הרשמה) · {n}' },
  { k:'ui.yrCall',     lbl:'מוקד שיחות — חיוג (קורא מסך)' },
  { k:'ui.yrWa',       lbl:'מוקד שיחות — וואטסאפ (קורא מסך)' },
  { k:'ui.yrNoNext',   lbl:'מוקד שיחות — כשאין צעד הבא' },
  { k:'ui.yrGotUnk',   lbl:'מוקד שיחות — כשמספר המשתתפים עוד לא נטען' },
  { k:'ui.yrAct',      lbl:'רכז פעיל — תגית בסקירה ובמוקד, ושורה בכרטיס' },
  { k:'ui.limGC',      lbl:'בניהול האישי — השכבה והכיתה של הר"ם · {g} {c}' },
  { k:'ui.limNoGC',    lbl:'בניהול האישי — ר"ם בלי שכבה וכיתה (הסבר)' },
  { k:'ui.limG',       lbl:'בניהול האישי — שדה שכבה להשלמה' },
  { k:'ui.limC',       lbl:'בניהול האישי — שדה כיתה להשלמה' },
  { k:'ui.limSaveOn',  lbl:'בניהול האישי — שמירת שכבה וכיתה של ר"ם' },
  { k:'ui.limOth',     lbl:'בניהול האישי — לר"ם יש תפקיד מאושר שגובר (רואה הכול) · {r}' },
  { k:'ui.limNoAcc',   lbl:'בניהול האישי — ר"ם שנרשם ולא ביקש גישה' },
  { k:'ui.limErr',     lbl:'בניהול האישי — הגבלה לא נשמרה · {m}' },
  { k:'ui.ovMarkPc',   lbl:'סקירה — עריכה: כפתור "סמן כרכז" ליד איש קשר' },
  { k:'ui.ovUnmarkPc', lbl:'סקירה — עריכה: ביטול סימון הרכז' },
  { k:'ui.ovSwapPc',   lbl:'סקירה — עריכה: שאלת החלפת רכז · {old} {new}' },
  { k:'ui.ovSwapYes',  lbl:'סקירה — עריכה: אישור החלפת רכז' },
  { k:'ui.ovSwapNo',   lbl:'סקירה — עריכה: ביטול החלפת רכז' },
  { k:'ui.yrNoPpl',    lbl:'מוקד שיחות — מוסד בלי איש קשר' },
  { k:'ui.yrHist',     lbl:'מוקד שיחות — היסטוריית שיחות בכרטיס · {n}' },
  { k:'ui.yshLooseH',  lbl:'מוקד שיחות — כותרת "לא משויכים" · {n}' },
  { k:'ui.yshLooseSub',lbl:'מוקד שיחות — הסבר "לא משויכים"' },
  { k:'ui.yshLooseC',  lbl:'מוקד שיחות — לא משויך: מאנשי קשר' },
  { k:'ui.yshLooseS',  lbl:'מוקד שיחות — לא משויך: ממצב ישיבות' },
  { k:'ui.yshLooseA',  lbl:'מוקד שיחות — לא משויך: מהוספות יומן' },
  { k:'ui.yshLooseL',  lbl:'מוקד שיחות — לא משויך: מיומן שיחות' },
  { k:'ui.yshMaybe',   lbl:'מוקד שיחות — רמז לאיחוד · {t}' },
  { k:'ui.ovTitle', lbl:'סקירה — הכותרת' },
  { k:'ui.ovLead', lbl:'סקירה — השורה שמתחת לכותרת' },
  { k:'ui.ovTotReg', lbl:'סקירה — הסכום: נרשמו באפליקציה' },
  { k:'ui.ovTotAct', lbl:'סקירה — הסכום: לומדים בפועל' },
  { k:'ui.ovTotActSub', lbl:'סקירה — מתחת לסכום לומדים בפועל · {k} {n}' },
  { k:'ui.ovTotRegSub', lbl:'סקירה — מתחת לסכום הנרשמים · {n}' },
  { k:'ui.ovAttSmall', lbl:'סקירה — בשורה: דווחו בנוכחות בלבד · {n}' },
  { k:'ui.ovRowN', lbl:'סקירה — בשורה: מספר הלומדים בישיבה' },
  { k:'ui.ovRole_pc', lbl:'סקירה — תפקיד: רכז בשטח' },
  { k:'ui.ovRole_pr', lbl:'סקירה — תפקיד: ראש ישיבה' },
  { k:'ui.ovRole_ph', lbl:'סקירה — תפקיד: ראש חטיבה' },
  { k:'ui.ovRoleRam', lbl:'סקירה — תפקיד: ר״ם' },
  { k:'ui.ovRoleOther', lbl:'סקירה — תפקיד: אחר (תפקיד חופשי)' },
  { k:'ui.ovAddP', lbl:'סקירה — עריכה: הוספת איש קשר' },
  { k:'ui.ovPName', lbl:'סקירה — עריכה: שדה השם של איש קשר' },
  { k:'ui.ovPPhone', lbl:'סקירה — עריכה: שדה הטלפון של איש קשר' },
  { k:'ui.ovPRole', lbl:'סקירה — עריכה: שדה התפקיד החופשי' },
  { k:'ui.ovCall', lbl:'סקירה — כפתור שיחה (לקוראי מסך) · {name}' },
  { k:'ui.ovWa', lbl:'סקירה — כפתור וואטסאפ (לקוראי מסך) · {name}' },
  { k:'ui.ovPhoneSug', lbl:'ניהול ← ישיבה — טלפון שהוצע מאנשי הקשר' },
  { k:'ui.ovYesh', lbl:'ניהול ← ישיבה — שדה לומדים בישיבה' },
  { k:'ui.ovYeshPh', lbl:'ניהול ← ישיבה — רמז בשדה לומדים בישיבה · {n}' },
  { k:'ui.ovGoIn', lbl:'ניהול ← ישיבות — כפתור הכניסה למסך הישיבה' },
  { k:'ui.ovActLeft', lbl:'ניהול ← ישיבות — אזהרה: עמודת לומדים בפועל לא נמחקה' },
  { k:'ui.ovTotAll', lbl:'סקירה — הסכום: כל הלומדים' },
  { k:'ui.ovTotAllSub', lbl:'סקירה — מתחת לסכום הלומדים' },
  { k:'ui.ovTotYsh', lbl:'סקירה (מנהלים) — כמה ישיבות כבר עם לומדים' },
  { k:'ui.ovTotYshSub', lbl:'סקירה (מנהלים) — מתחת למספר הישיבות · {n}' },
  { k:'ui.ovLearn', lbl:'ניהול ← ישיבות — לומדים בפועל (רק אצל הבעלים)' },
  { k:'ui.ovLearnSub', lbl:'ניהול ← ישיבות — הסבר לומדים בפועל' },
  { k:'ui.ovSplit', lbl:'סקירה — הפירוט אחרי החץ: באפליקציה / בישיבה · {a} {b}' },
  { k:'ui.ovReg', lbl:'סקירה — בשורה: נרשמו' },
  { k:'ui.ovAct', lbl:'סקירה — בשורה: לומדים בפועל' },
  { k:'ui.ovActNone', lbl:'סקירה — לומדים בפועל שלא דווח' },
  { k:'ui.ovCoord', lbl:'סקירה — רכז בשטח' },
  { k:'ui.ovCoordNone', lbl:'סקירה — אין רכז מסומן' },
  { k:'ui.ovNoteNone', lbl:'סקירה — אין משפט סיכום' },
  { k:'ui.ovNoteAt', lbl:'סקירה — מתי עודכן משפט הסיכום · {t} מתי ומי' },
  { k:'ui.ovOpen', lbl:'סקירה — תווית החץ (לקוראי מסך)' },
  { k:'ui.ovEdit', lbl:'סקירה — כפתור עדכון' },
  { k:'ui.ovSave', lbl:'סקירה — שמירה' },
  { k:'ui.ovCancel', lbl:'סקירה — ביטול' },
  { k:'ui.ovSaving', lbl:'סקירה — בזמן שמירה' },
  { k:'ui.ovSaved', lbl:'סקירה — נשמר' },
  { k:'ui.ovSaveFail', lbl:'סקירה — שמירה נכשלה · {t}' },
  { k:'ui.ovActPh', lbl:'סקירה — רמז בשדה לומדים בפועל' },
  { k:'ui.ovNotePh', lbl:'סקירה — רמז בשדה משפט הסיכום' },
  { k:'ui.ovLoading', lbl:'סקירה — טוען' },
  { k:'ui.ovNoKey', lbl:'סקירה — קישור בלי קוד' },
  { k:'ui.ovBad', lbl:'סקירה — קישור שאינו תקף' },
  { k:'ui.ovNet', lbl:'סקירה — אין חיבור' },
  { k:'ui.ovOld', lbl:'סקירה — שרת ישן' },
  { k:'ui.ovNoSheet', lbl:'סקירה — הטבלה לא נמצאה' },
  { k:'ui.ovOther', lbl:'סקירה — התאמת ספירה: מוסד אחר · {n}' },
  { k:'ui.ovSt_ok', lbl:'סקירה — מצב: דווח מספר לומדים' },
  { k:'ui.ovSt_wait', lbl:'סקירה — מצב: יש נרשמים, לומדים בפועל לא דווח' },
  { k:'ui.ovSt_none', lbl:'סקירה — מצב: אין נרשמים ואין דיווח' },
  { k:'ui.ovUpd', lbl:'סקירה — מתי נקרא · {t}' },
  { k:'ui.ovRefresh', lbl:'סקירה — רענון' },
  { k:'ui.ovAdmLinkH', lbl:'ניהול ← ישיבות — כותרת הקישור והטבלה' },
  { k:'ui.ovAdmLinkSub', lbl:'ניהול ← ישיבות — הסבר הקישור למנהלים' },
  { k:'ui.ovAdmCopy', lbl:'ניהול ← ישיבות — העתקת הקישור' },
  { k:'ui.ovAdmCopied', lbl:'ניהול ← ישיבות — הועתק' },
  { k:'ui.ovAdmMake', lbl:'ניהול ← ישיבות — יצירת הקישור' },
  { k:'ui.ovAdmNew', lbl:'ניהול ← ישיבות — החלפת הקישור' },
  { k:'ui.ovAdmNewAsk', lbl:'ניהול ← ישיבות — אישור החלפת הקישור' },
  { k:'ui.ovLast', lbl:'ישיבות — סקירה — הקשר האחרון · {t}' },
  { k:'ui.ovLastNone', lbl:'ישיבות — סקירה — אין קשר רשום' },
  { k:'ui.ovTry', lbl:'ישיבות — סקירה — לא ענה: ניסיון ליצור קשר · {b} המילה המודגשת · {t} מתי' },
  { k:'ui.ovTryB', lbl:'ישיבות — סקירה — המילה המודגשת בניסיון' },
  { k:'ui.ovWaSent', lbl:'ישיבות — סקירה — הקשר האחרון בוואטסאפ · {t} מתי ולמי' },
  { k:'ui.ovTabList', lbl:'סקירה — לשונית הרשימה (בעלים)' },
  { k:'ui.ovTabMap', lbl:'סקירה — לשונית המפה (בעלים)' },
  { k:'ui.ovMapHome', lbl:'סקירה — מפה: הבית' },
  { k:'ui.ovMapHaifa', lbl:'סקירה — מפה: עוגן חיפה' },
  { k:'ui.ovMapTA', lbl:'סקירה — מפה: עוגן תל אביב' },
  { k:'ui.ovTrip', lbl:'סקירה — שורת הנסיעה · {km} {m} {t}' },
  { k:'ui.ovTripNote', lbl:'סקירה — הערה ליד הנסיעה' },
  { k:'ui.moreAlonim', lbl:'ניהול ← הדף — שם הלשונית של העלונים להורדה' },
  { k:'ui.aldlCardH', lbl:'בית התלמיד וההורה (שישי) — כותרת הכרטיס' },
  { k:'ui.aldlH', lbl:'מאגר העלונים — כותרת העמוד' },
  { k:'ui.aldlBack', lbl:'מאגר העלונים — כפתור החזרה' },
  { k:'ui.aldlSearch', lbl:'מאגר העלונים — שדה החיפוש' },
  { k:'ui.aldlAll', lbl:'מאגר העלונים — סינון: הכול' },
  { k:'ui.aldlNew', lbl:'מאגר העלונים — תווית העלון החדש' },
  { k:'ui.aldlMeta', lbl:'מאגר העלונים — שורת הפרטים · {n} עמודים · {d} תאריך' },
  { k:'ui.aldlMetaD', lbl:'מאגר העלונים — שורת הפרטים כשמספר העמודים לא ידוע · {d} תאריך' },
  { k:'ui.aldlDl', lbl:'מאגר העלונים — כפתור ההורדה' },
  { k:'ui.aldlDling', lbl:'מאגר העלונים — בזמן ההורדה' },
  { k:'ui.aldlDlFail', lbl:'מאגר העלונים — ההורדה נכשלה' },
  { k:'ui.aldlClose', lbl:'עלונים — חלון הצפייה: כפתור הסגירה' },
  { k:'ui.aldlEmpty', lbl:'מאגר העלונים — אין עלונים' },
  { k:'ui.aldlNoHit', lbl:'מאגר העלונים — אין תוצאות לחיפוש' },
  { k:'ui.aldlLoad', lbl:'מאגר העלונים — טעינה' },
  { k:'ui.aldlFail', lbl:'מאגר העלונים — הטעינה נכשלה' },
  { k:'ui.aldlRetry', lbl:'מאגר העלונים — ניסיון חוזר' },
  { k:'ui.aldlDenied', lbl:'מאגר העלונים — מכשיר שאינו רשום' },
  { k:'ui.aldlFab', lbl:'אזור הניהול האישי — הכפתור המרחף להורדת העלון האחרון' },
  { k:'ui.aldlTyS', lbl:'עלונים — שם הסוג: עלון לשבת' },
  { k:'ui.aldlTyB', lbl:'עלונים — שם הסוג: חוברת מלאה של הדף' },
  { k:'ui.aldlName', lbl:'עלונים — שם העלון ברשימה · {mas} {daf} {ty}' },
  { k:'ui.aldlNameS', lbl:'עלונים — שם קצר (העדכני) · {mas} {daf}' },
  { k:'ui.aldlCatN', lbl:'מאגר העלונים — מספר העלונים בקטגוריה · {n}' },
  { k:'ui.aldlCatN1', lbl:'מאגר העלונים — עלון אחד בקטגוריה' },
  { k:'ui.aldlCatNew', lbl:'מאגר העלונים — העדכני בקטגוריה · {t}' },
  { k:'ui.aldlCatEmpty', lbl:'מאגר העלונים — קטגוריה ריקה' },
  { k:'ui.aldlOther', lbl:'מאגר העלונים — כותרת לעלונים בלי מסכת ודף' },
  { k:'ui.aldlAllLink', lbl:'בית התלמיד וההורה — כרטיס העלון: הקישור לכל העלונים' },
  { k:'ui.aldlMasT', lbl:'מאגר העלונים — הלשונית של מסכת · {m}' },
  { k:'ui.aldlDafT', lbl:'מאגר העלונים — שם הדף בשורה · {d}' },
  { k:'ui.aldlBtnS', lbl:'מאגר העלונים — הכפתור "עלון לשבת" ליד הדף' },
  { k:'ui.aldlBtnB', lbl:'מאגר העלונים — הכפתור "חוברת מלאה" ליד הדף' },
  { k:'ui.lvTitle', lbl:'שיעור חי — הכותרת בטלפון של המשתתף' },
  { k:'ui.lvSub', lbl:'שיעור חי — השורה מתחת לכותרת' },
  { k:'ui.lvHello', lbl:'שיעור חי — השורה מתחת לכותרת אחרי זיהוי · {name}' },
  { k:'ui.lvWait', lbl:'שיעור חי — אין חידה פתוחה' },
  { k:'ui.lvSent', lbl:'שיעור חי — התשובה נשמרה' },
  { k:'ui.lvChange', lbl:'שיעור חי — מתחת ל"נשלח"' },
  { k:'ui.lvOff', lbl:'שיעור חי — המפגש נסגר' },
  { k:'ui.lvBad', lbl:'שיעור חי — קישור לא תקין' },
  { k:'ui.lvLoad', lbl:'שיעור חי — טעינה' },
  { k:'ui.lvNetErr', lbl:'שיעור חי — תקלת רשת' },
  { k:'ui.lvAnsErr', lbl:'שיעור חי — התשובה לא נשמרה' },
  { k:'ui.lvPhH', lbl:'שיעור חי — זיהוי לפי טלפון' },
  { k:'ui.lvPhGo', lbl:'שיעור חי — כפתור אחרי הטלפון' },
  { k:'ui.lvPhBad', lbl:'שיעור חי — טלפון קצר מדי' },
  { k:'ui.lvFirstH', lbl:'שיעור חי — כמה רשומים באותו טלפון' },
  { k:'ui.lvFirstPh', lbl:'שיעור חי — שדה השם הפרטי' },
  { k:'ui.lvNone', lbl:'שיעור חי — לא נמצא ברשומים' },
  { k:'ui.lvJoin', lbl:'שיעור חי — כפתור הרשמה' },
  { k:'ui.lvSlow', lbl:'שיעור חי — הגבלת ניסיונות' },
  { k:'ui.lvBtn', lbl:'הדף האינטראקטיבי — כפתור "שיעור חי" (למארח)' },
  { k:'ui.lvQrH', lbl:'שיעור חי — מעל הברקוד' },
  { k:'ui.lvQrClose', lbl:'שיעור חי — סגירת הברקוד' },
  { k:'ui.lvBar', lbl:'שיעור חי — הפס של המארח · {n}' },
  { k:'ui.lvAns', lbl:'שיעור חי — הפס של המארח, כמה ענו · {a}' },
  { k:'ui.lvQr', lbl:'שיעור חי — הפס של המארח: הצגת הברקוד' },
  { k:'ui.lvEnd', lbl:'שיעור חי — הפס של המארח: סיום המפגש' },
  { k:'ui.lvEnded', lbl:'שיעור חי — אחרי הסיום · {n}' },
  { k:'ui.lvEndErr', lbl:'שיעור חי — הסיום נכשל' },
  { k:'ui.lvStartErr', lbl:'שיעור חי — הפתיחה נכשלה' },
  { k:'ui.lvSetErr', lbl:'שיעור חי — שליחת החידה מתעכבת' },
  { k:'ui.moreLive', lbl:'ניהול ← עוד — שיעור חי' },
  { k:'ui.moreTzura', lbl:'ניהול ← עוד — דף מטקסט (ניסוי)' },
  { k:'ui.tzScanH', lbl:'ניהול ← דף ← הדף החדש: כותרת' },
  { k:'ui.moreTzNew', lbl:'ניהול ← דף — הלשונית "הדף החדש"' },
  { k:'ui.tzScanP', lbl:'ניהול ← דף ← הדף החדש: הסבר' },
  { k:'ui.tzScanTo', lbl:'ניהול ← דף ← הדף החדש: כפתור חזרה לסריקה' },
  { k:'ui.tzScanBack', lbl:'ניהול ← דף ← הדף החדש: כפתור חזרה לדף הבנוי' },
  { k:'ui.tzScanIsScan', lbl:'ניהול ← דף ← הדף החדש: כשמוצגת הסריקה' },
  { k:'ui.tzScanFail', lbl:'ניהול ← דף ← הדף החדש: לא נשמר' },
  { k:'ui.navPrevT', lbl:'הדף האינטראקטיבי — החץ "הקודם" (שם לקורא מסך)' },
  { k:'ui.segMerge', lbl:'פירוש לנוער, ניהול — כפתור איחוד הקטע עם הבא' },
  { k:'ui.segSplit', lbl:'פירוש לנוער, ניהול — כפתור פיצול הקטע' },
  { k:'ui.segExport', lbl:'פירוש לנוער, ניהול — כפתור יצוא טקסט' },
  { k:'ui.tzdMergeSure', lbl:'דף מטקסט, ניהול — אישור איחוד ({a} · {b})' },
  { k:'ui.tzdSplitH', lbl:'דף מטקסט, ניהול — הסבר בחירת המילה לפיצול' },
  { k:'ui.tzdSplitSure', lbl:'דף מטקסט, ניהול — אישור פיצול ({n} · {w})' },
  { k:'ui.tzdChavEd', lbl:'דף מטקסט, ניהול — כפתור תיקון הביאור' },
  { k:'ui.tzdChavSave', lbl:'דף מטקסט, ניהול — תיקון הביאור: שמירה' },
  { k:'ui.tzdChavCancel', lbl:'דף מטקסט, ניהול — תיקון הביאור: ביטול' },
  { k:'ui.tzdBusy', lbl:'דף מטקסט, ניהול — שומר' },
  { k:'ui.tzdSaved', lbl:'דף מטקסט, ניהול — נשמר' },
  { k:'ui.tzdFail', lbl:'דף מטקסט, ניהול — לא נשמר' },
  { k:'ui.tzPis', lbl:'הדף האינטראקטיבי — כפתור הפיסוק ליד גודל הטקסט (שם לקורא מסך)' },
  { k:'ui.wnT', lbl:'הדף האינטראקטיבי — חלון "התחדשנו" (פעם אחת): כותרת' },
  { k:'ui.wnLead', lbl:'חלון "התחדשנו" — השורה שמתחת לכותרת', ml:1 },
  { k:'ui.wnPisH', lbl:'חלון "התחדשנו" — הפיסוק: כותרת' },
  { k:'ui.wnPisB', lbl:'חלון "התחדשנו" — הפיסוק: הסבר · {btn} = ציור הכפתור', ml:1 },
  { k:'ui.wnQzH', lbl:'חלון "התחדשנו" — החידות: כותרת' },
  { k:'ui.wnQzB', lbl:'חלון "התחדשנו" — החידות: הסבר', ml:1 },
  { k:'ui.wnGo', lbl:'חלון "התחדשנו" — הכפתור שסוגר' },
  { k:'ui.rotHint', lbl:'הדף האינטראקטיבי — ההמלצה לסובב לרוחב (טלפון לאורך, קטע עם שורות רחבות, פעם אחת בכל דף) · ריק = לא מוצג' },
  { k:'ui.vgThanks', lbl:'תודה להוצאת וגשל — בתחתית חלון "התחדשנו" ובתחתית העמוד הראשי · ריק = לא מוצג', ml:1 },
  { k:'ui.tzLabH', lbl:'דף מטקסט (ניסוי) — כותרת' },
  { k:'ui.tzLabP', lbl:'דף מטקסט (ניסוי) — הסבר' },
  { k:'ui.tzLabGo', lbl:'דף מטקסט (ניסוי) — כפתור פתיחה בגופן הנבחר (OT Vilna)' },
  { k:'ui.tzLabEd', lbl:'דף מטקסט (ניסוי) — כפתור עריכת הפירוש' },
  { k:'ui.tzLabPis', lbl:'דף מטקסט (ניסוי) — כפתור פתיחה בגמרא מפוסקת' },
  { k:'ui.tzpBtn', lbl:'דף מטקסט — עריכה: הכפתור על הגמרא לתיקון הפיסוק' },
  { k:'ui.tzpSave', lbl:'דף מטקסט — עריכת פיסוק: שמירה' },
  { k:'ui.tzpCancel', lbl:'דף מטקסט — עריכת פיסוק: ביטול' },
  { k:'ui.tzpBack', lbl:'דף מטקסט — עריכת פיסוק: החזרה למה שהיה (אחרי מילה שהשתנתה)' },
  { k:'ui.tzpErrWord', lbl:'דף מטקסט — עריכת פיסוק: מילה השתנתה ({was} · {now})' },
  { k:'ui.tzpErrGone', lbl:'דף מטקסט — עריכת פיסוק: מילה נמחקה ({was})' },
  { k:'ui.tzpErrMore', lbl:'דף מטקסט — עריכת פיסוק: מילה נוספה ({now})' },
  { k:'ui.tzpErrColon', lbl:'דף מטקסט — עריכת פיסוק: הנקודתיים של וילנא ירדו ({w})' },
  { k:'ui.tzpSaved', lbl:'דף מטקסט — עריכת פיסוק: נשמר' },
  { k:'ui.tzpFail', lbl:'דף מטקסט — עריכת פיסוק: לא נשמר' },
  { k:'ui.tzpNoKey', lbl:'דף מטקסט — עריכת פיסוק: חסרה סיסמת הסקריפט' },
  { k:'ui.tzLabRomm', lbl:'דף מטקסט (ניסוי) — כפתור פתיחה בגופן Romm Vilna' },
  { k:'ui.tzLabFont', lbl:'דף מטקסט (ניסוי) — כפתור פתיחה בגופן להשוואה ({f} = שם הגופן)' },
  { k:'ui.tzLabOff', lbl:'דף מטקסט (ניסוי) — כיבוי במכשיר' },
  { k:'ui.lvAdmRow', lbl:'ניהול ← שיעור חי — שורת מפגש · {n} {q}' },
  { k:'ui.lvAdmP', lbl:'ניהול ← שיעור חי — משתתף · {k} {q}' },
  { k:'ui.lvAdmNone', lbl:'ניהול ← שיעור חי — אין מפגשים' },
  { k:'ui.lvAdmFail', lbl:'ניהול ← שיעור חי — הטעינה נכשלה' },
  { g:'סקר בית המדרש הנודד - הקישור לתלמידים בעמוד הספירה (/bmn?r=1, בסיסמת הניהול)' },
  { k:'ui.bmnQ', lbl:'סקר ביהמ"ד הנודד - השאלה' },
  { k:'ui.bmnHoods', lbl:'סקר ביהמ"ד הנודד - אזורי מודיעין, שורה לכל אזור. המקום במפה לפי הסדר (9 שורות)', ml:1 },
  { k:'ui.bmnTowns', lbl:'סקר ביהמ"ד הנודד - היישובים מסביב, שורה לכל יישוב. המקום במפה לפי הסדר: מזרח-צפון, מערב, מזרח (3 שורות)', ml:1 },
  { k:'ui.bmnCity', lbl:'סקר ביהמ"ד הנודד - שם העיר במפה' },
  { k:'ui.bmnMapLbl', lbl:'סקר ביהמ"ד הנודד - שמות נוספים במפה (לא לבחירה), לפי הסדר: יער מודיעין, יער בן שמן, הגבעות הדרומיות, הפרחים, הנחלים, משואה', ml:1 },
  { k:'ui.bmnPickG', lbl:'סקר ביהמ"ד הנודד - בחירת השם: שכבה' },
  { k:'ui.bmnPickC', lbl:'סקר ביהמ"ד הנודד - בחירת השם: כיתה' },
  { k:'ui.bmnPickN', lbl:'סקר ביהמ"ד הנודד - בחירת השם: השם' },
  { k:'ui.bmnHad', lbl:'סקר ביהמ"ד הנודד - ליד שם שכבר ענה' },
  { k:'ui.bmnNotMe', lbl:'סקר ביהמ"ד הנודד - כפתור חזרה לרשימת השמות' },
  { k:'ui.bmnMapQ', lbl:'סקר ביהמ"ד הנודד - ההנחיה מעל המפה' },
  { k:'ui.bmnLoading', lbl:'סקר ביהמ"ד הנודד - טעינת הרשימה' },
  { k:'ui.bmnLoadErr', lbl:'סקר ביהמ"ד הנודד - הרשימה לא נטענה' },
  { k:'ui.bmnRetry', lbl:'סקר ביהמ"ד הנודד - כפתור ניסיון חוזר' },
  { k:'ui.bmnNoKey', lbl:'סקר ביהמ"ד הנודד - קישור בלי המפתח' },
  { k:'ui.bmnSend', lbl:'סקר ביהמ"ד הנודד - כפתור השליחה' },
  { k:'ui.bmnSending', lbl:'סקר ביהמ"ד הנודד - הכפתור בזמן השליחה' },
  { k:'ui.bmnThanks', lbl:'סקר ביהמ"ד הנודד - אחרי שמירה' },
  { k:'ui.bmnAlready', lbl:'סקר ביהמ"ד הנודד - השם כבר ענה' },
  { k:'ui.bmnErr', lbl:'סקר ביהמ"ד הנודד - השליחה נכשלה' },
  { k:'ui.bmnResT', lbl:'סקר ביהמ"ד הנודד - ספירה: כותרת' },
  { k:'ui.bmnResTot', lbl:'סקר ביהמ"ד הנודד - ספירה: כמה ענו ({n})' },
  { k:'ui.bmnResNone', lbl:'סקר ביהמ"ד הנודד - ספירה: אין תשובות' },
  { k:'ui.bmnResErr', lbl:'סקר ביהמ"ד הנודד - ספירה: הטעינה נכשלה' },
  { k:'ui.bmnResKey', lbl:'סקר ביהמ"ד הנודד - ספירה: שדה הסיסמה (מכשיר בלי סיסמה)' },
  { k:'ui.bmnResGo', lbl:'סקר ביהמ"ד הנודד - ספירה: כפתור הצגה' },
  { k:'ui.bmnResDenied', lbl:'סקר ביהמ"ד הנודד - ספירה: סיסמה שגויה' },
  { k:'ui.bmnResRe', lbl:'סקר ביהמ"ד הנודד - ספירה: רענון' },
  { k:'ui.bmnResLink', lbl:'סקר ביהמ"ד הנודד - ספירה: הקישור לתלמידים' },
  { k:'ui.bmnResCopy', lbl:'סקר ביהמ"ד הנודד - ספירה: כפתור העתקת הקישור' },
  { k:'ui.bmnResCopied', lbl:'סקר ביהמ"ד הנודד - ספירה: אחרי העתקה' },

  { k:'ui.prsTitle', lbl:'חלוקת פרסים — הכותרת בעמוד התלמיד' },
  { k:'ui.prsSub', lbl:'חלוקת פרסים — השורה מתחת לכותרת' },
  { k:'ui.prsBy', lbl:'חלוקת פרסים — כותרת בחירת השם' },
  { k:'ui.prsByPick', lbl:'חלוקת פרסים — רשימת השמות: השורה הראשונה' },
  { k:'ui.prsQ', lbl:'חלוקת פרסים — השאלה לתלמיד' },
  { k:'ui.prsY', lbl:'חלוקת פרסים — כפתור "מגיע"' },
  { k:'ui.prsN', lbl:'חלוקת פרסים — כפתור "לא מגיע"' },
  { k:'ui.prsErr', lbl:'חלוקת פרסים — הסימון לא נשמר' },
  { k:'ui.prsLoad', lbl:'חלוקת פרסים — טעינה' },
  { k:'ui.prsLoadErr', lbl:'חלוקת פרסים — הטעינה נכשלה' },
  { k:'ui.prsRetry', lbl:'חלוקת פרסים — ניסיון חוזר' },
  { k:'ui.prsDenied', lbl:'חלוקת פרסים — קישור בלי מפתח תקף' },
  { k:'ui.prsEmpty', lbl:'חלוקת פרסים — אין שמות ברשימה' },
  { k:'ui.morePrs', lbl:'ניהול ← עוד — חלוקת פרסים' },
  { k:'ui.prsAdmY', lbl:'ניהול ← חלוקת פרסים — סיכום: מגיעים' },
  { k:'ui.prsAdmN', lbl:'ניהול ← חלוקת פרסים — סיכום: לא מגיעים' },
  { k:'ui.prsAdmQ', lbl:'ניהול ← חלוקת פרסים — סיכום: עוד לא ענו' },
  { k:'ui.prsAdmH', lbl:'ניהול ← חלוקת פרסים — סיכום: הגיעו בפועל' },
  { k:'ui.prsStY', lbl:'ניהול ← חלוקת פרסים — כפתור מצב: מגיע' },
  { k:'ui.prsStN', lbl:'ניהול ← חלוקת פרסים — כפתור מצב: לא מגיע' },
  { k:'ui.prsStQ', lbl:'ניהול ← חלוקת פרסים — כפתור מצב: לא ענה' },
  { k:'ui.prsHere', lbl:'ניהול ← חלוקת פרסים — כפתור סימון נוכחות' },
  { k:'ui.prsSearch', lbl:'ניהול ← חלוקת פרסים — שדה החיפוש' },
  { k:'ui.prsAdmLink', lbl:'ניהול ← חלוקת פרסים — כותרת הקישור' },
  { k:'ui.prsAdmCopy', lbl:'ניהול ← חלוקת פרסים — כפתור העתקת הקישור' },
  { k:'ui.prsAdmCopied', lbl:'ניהול ← חלוקת פרסים — הקישור הועתק' },
  { k:'ui.prsAdmFail', lbl:'ניהול ← חלוקת פרסים — הטעינה נכשלה' },
  { k:'ui.prsAdmNone', lbl:'ניהול ← חלוקת פרסים — אין שמות' },
  { k:'ui.prsAdmNoHit', lbl:'ניהול ← חלוקת פרסים — החיפוש לא מצא' },
  { k:'ui.hqTitle', lbl:'חידון חנוכה — הכותרת בעמוד התלמיד' },
  { k:'ui.hqSub', lbl:'חידון חנוכה — השורה מתחת לכותרת' },
  { k:'ui.hqGr', lbl:'חידון חנוכה — בחירת שכבה' },
  { k:'ui.hqCls', lbl:'חידון חנוכה — בחירת כיתה' },
  { k:'ui.hqName', lbl:'חידון חנוכה — בחירת השם' },
  { k:'ui.hqNotMe', lbl:'חידון חנוכה — בשאלות: חזרה לבחירת השם' },
  { k:'ui.hqQn', lbl:'חידון חנוכה — ההתקדמות · {i} {n}' },
  { k:'ui.hqIntro', lbl:'חידון חנוכה — לפני השאלה הראשונה · {n} שאלות · {max} ציון מרבי · {k} שאלות ל-100 · מסך נפרד לפני השאלה הראשונה · שורה ריקה = פסקה מודגשת (ריק = אין מסך)' },
  { k:'ui.hqIntroGo', lbl:'חידון חנוכה — הכפתור במסך הפתיחה' },
  { k:'ui.hqNext', lbl:'חידון חנוכה — לשאלה הבאה (גם בלי לענות)' },
  { k:'ui.hqPrev', lbl:'חידון חנוכה — לשאלה הקודמת' },
  { k:'ui.hqMiss1', lbl:'חידון חנוכה — לפני השליחה: שאלה אחת בלי תשובה' },
  { k:'ui.hqMissN', lbl:'חידון חנוכה — לפני השליחה: כמה שאלות בלי תשובה · {n}' },
  { k:'ui.hqMissP', lbl:'חידון חנוכה — לפני השליחה: הנחיה מעל המספרים (ריק = לא מוצג)' },
  { k:'ui.hqMissGo', lbl:'חידון חנוכה — לפני השליחה: שליחה עם שאלות פתוחות' },
  { k:'ui.hqSend', lbl:'חידון חנוכה — שליחה בשאלה האחרונה' },
  { k:'ui.hqSending', lbl:'חידון חנוכה — מעל הספירה לאחור' },
  { k:'ui.hqSaved', lbl:'חידון חנוכה — השרת אישר' },
  { k:'ui.hqPend', lbl:'חידון חנוכה — הספירה לאחור נגמרה ועוד אין אישור' },
  { k:'ui.hqWaitS', lbl:'חידון חנוכה — מתחת לספירה לאחור · {s}' },
  { k:'ui.hqOff', lbl:'חידון חנוכה — אין קליטה בזמן השליחה' },
  { k:'ui.hqDone', lbl:'חידון חנוכה — תלמיד שכבר ענה' },
  { k:'ui.hqJoinH', lbl:'חידון חנוכה — אחרי השליחה: הזמנה לדף השבועי (ריק = לא מוצג)' },
  { k:'ui.hqJoinPc', lbl:'חידון חנוכה — "אני מצטרף" ממחשב: אחרי שנרשם' },
  { k:'ui.hqJoinErr', lbl:'חידון חנוכה — "אני מצטרף" ממחשב: הרישום לא נקלט' },
  { k:'ui.hqAJoinH', lbl:'ניהול ← חידון חנוכה — לשונית מי לחץ "אני מצטרף" ({n})' },
  { k:'ui.hqAJoinP', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": הסבר' },
  { k:'ui.hqAJoinNone', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": אין עדיין' },
  { k:'ui.hqAJoinPc', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": ממחשב' },
  { k:'ui.hqAJoinPh', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": מטלפון' },
  { k:'ui.hqAJoinWa', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": וואטסאפ לתלמיד' },
  { k:'ui.hqAJoinWaP', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": וואטסאפ להורה' },
  { k:'ui.hqAJoinNoPh', lbl:'ניהול ← חידון חנוכה — "אני מצטרף": אין טלפון' },
  { k:'ui.hqAgain', lbl:'חידון חנוכה — אחרי השליחה: כפתור להתחלה מחדש לתלמיד אחר (ריק = לא מוצג)' },
  { k:'ui.hqClosed', lbl:'חידון חנוכה — החידון סגור' },
  { k:'ui.hqDenied', lbl:'חידון חנוכה — קישור בלי מפתח תקף' },
  { k:'ui.hqLoad', lbl:'חידון חנוכה — טעינה' },
  { k:'ui.hqLoadErr', lbl:'חידון חנוכה — הטעינה נכשלה' },
  { k:'ui.hqRetry', lbl:'חידון חנוכה — ניסיון חוזר' },
  { k:'ui.hqRTitle', lbl:'חידון חנוכה — כותרת דף הרבנים' },
  { k:'ui.hqRUp', lbl:'דף הרבנים — מתי עודכן · {m}' },
  { k:'ui.hqRUpNow', lbl:'דף הרבנים — עודכן לפני פחות מדקה' },
  { k:'ui.hqRCls', lbl:'דף הרבנים — כותרת כיתה · {gc} {n} {t}' },
  { k:'ui.hqRNo', lbl:'דף הרבנים — תלמיד שלא ענה' },
  { k:'ui.hqRNone', lbl:'דף הרבנים — אין תוצאות' },
  { k:'ui.moreHq', lbl:'ניהול ← עוד — חידון חנוכה' },
  { k:'ui.hqAOpen', lbl:'ניהול ← חידון חנוכה — המצב: פתוח' },
  { k:'ui.hqAClosed', lbl:'ניהול ← חידון חנוכה — המצב: סגור' },
  { k:'ui.hqAOpenBtn', lbl:'ניהול ← חידון חנוכה — כפתור פתיחה' },
  { k:'ui.hqACloseBtn', lbl:'ניהול ← חידון חנוכה — כפתור סגירה' },
  { k:'ui.hqALinkS', lbl:'ניהול ← חידון חנוכה — הקישור לתלמידים' },
  { k:'ui.hqALinkR', lbl:'ניהול ← חידון חנוכה — הקישור לרבנים' },
  { k:'ui.hqACopy', lbl:'ניהול ← חידון חנוכה — העתקה' },
  { k:'ui.hqACopied', lbl:'ניהול ← חידון חנוכה — הועתק' },
  { k:'ui.hqASnap', lbl:'ניהול ← חידון חנוכה — מצב התמונה · {at} {n}' },
  { k:'ui.hqASnapNone', lbl:'ניהול ← חידון חנוכה — אין תמונה' },
  { k:'ui.hqASnapGo', lbl:'ניהול ← חידון חנוכה — בניית התמונה' },
  { k:'ui.hqARows', lbl:'ניהול ← חידון חנוכה — מספר השורות · {n}' },
  { k:'ui.hqATabMain', lbl:'ניהול ← חידון חנוכה — לשונית הפתיחה והקישורים' },
  { k:'ui.hqAQs', lbl:'ניהול ← חידון חנוכה — כותרת השאלות' },
  { k:'ui.hqAResH', lbl:'ניהול ← חידון חנוכה — כותרת "מי ענה" לפי כיתה' },
  { k:'ui.hqADraft', lbl:'ניהול ← חידון חנוכה — שאלה בטיוטה' },
  { k:'ui.hqAPub', lbl:'ניהול ← חידון חנוכה — שאלה שפורסמה' },
  { k:'ui.hqAPubGo', lbl:'ניהול ← חידון חנוכה — פרסום שאלה' },
  { k:'ui.hqAUnpub', lbl:'ניהול ← חידון חנוכה — ביטול פרסום' },
  { k:'ui.hqAEdit', lbl:'ניהול ← חידון חנוכה — עריכת שאלה' },
  { k:'ui.hqADel', lbl:'ניהול ← חידון חנוכה — מחיקת שאלה' },
  { k:'ui.hqAAdd', lbl:'ניהול ← חידון חנוכה — שאלה חדשה' },
  { k:'ui.hqAQ', lbl:'ניהול ← חידון חנוכה — שדה השאלה' },
  { k:'ui.hqAAns', lbl:'ניהול ← חידון חנוכה — שדה תשובה · {i}' },
  { k:'ui.hqARight', lbl:'ניהול ← חידון חנוכה — סימון התשובה הנכונה' },
  { k:'ui.hqAImg', lbl:'ניהול ← חידון חנוכה — תמונה לשאלה' },
  { k:'ui.hqAImgDel', lbl:'ניהול ← חידון חנוכה — הסרת התמונה' },
  { k:'ui.hqASave', lbl:'ניהול ← חידון חנוכה — שמירת שאלה' },
  { k:'ui.hqACancel', lbl:'ניהול ← חידון חנוכה — ביטול העריכה' },
  { k:'ui.hqAErr', lbl:'ניהול ← חידון חנוכה — השמירה נכשלה' },
  { k:'ui.hqAWarn', lbl:'ניהול ← חידון חנוכה — אזהרה לפני שינוי שאלה · {n}' },
  { k:'ui.hqAFail', lbl:'ניהול ← חידון חנוכה — הטעינה נכשלה' },
  { k:'ui.hqANeed', lbl:'ניהול ← חידון חנוכה — שאלה חסרה' },
  { k:'ui.hqAImgBig', lbl:'ניהול ← חידון חנוכה — תמונה גדולה מדי' },
  { k:'ui.hgTitle', lbl:'משחק חנוכה — הכותרת' },
  { k:'ui.hgSetH', lbl:'משחק חנוכה — המארח: כותרת מסך הפתיחה' },
  { k:'ui.hgSetP', lbl:'משחק חנוכה — המארח: הסבר קצר' },
  { k:'ui.hgGr', lbl:'משחק חנוכה — המארח: בחירת שכבה' },
  { k:'ui.hgCls', lbl:'משחק חנוכה — המארח: בחירת כיתה' },
  { k:'ui.hgCount', lbl:'משחק חנוכה — המארח: מספר השאלות' },
  { k:'ui.hgAll', lbl:'משחק חנוכה — המארח: כל השאלות · {n}' },
  { k:'ui.hgSrc', lbl:'משחק חנוכה — בהתחלה: מקור השאלות (ריק = לא מוצג)' },
  { k:'ui.hgCreate', lbl:'משחק חנוכה — המארח: כפתור פתיחת משחק' },
  { k:'ui.hgFrom', lbl:'חידון חנוכה — שורה מתחת לכפתור הפתיחה ({link} = הקישור להצטרפות; ריק = לא מוצג)' },
  { k:'ui.hgFromL', lbl:'חידון חנוכה — מילות הקישור להצטרפות בשורה שמתחת לכפתור' },
  { k:'ui.hgJoinH', lbl:'משחק חנוכה — הלובי: כותרת' },
  { k:'ui.hgJoined', lbl:'משחק חנוכה — הלובי: כמה הצטרפו · {n}' },
  { k:'ui.hgNoOne', lbl:'משחק חנוכה — הלובי: עוד אף אחד' },
  { k:'ui.hgStart', lbl:'משחק חנוכה — הלובי: כפתור התחלה' },
  { k:'ui.hgBack', lbl:'משחק חנוכה — הלובי: חזרה לבחירה לפני שהמשחק התחיל (ריק = לא מוצג)' },
  { k:'ui.hgReady', lbl:'משחק חנוכה — לפני שהתשובות נפתחות' },
  { k:'ui.hgQn', lbl:'משחק חנוכה — מספר השאלה · {i} {n}' },
  { k:'ui.hgAnsN', lbl:'משחק חנוכה — כמה ענו · {n} {t}' },
  { k:'ui.hgRevNow', lbl:'משחק חנוכה — המארח: חשיפה לפני שהזמן נגמר' },
  { k:'ui.hgLoading', lbl:'משחק חנוכה — המארח: על הכפתור אחרי לחיצה, עד שהמסך הבא מגיע' },
  { k:'ui.hgToLead', lbl:'משחק חנוכה — המארח: אחרי החשיפה' },
  { k:'ui.hgLead', lbl:'משחק חנוכה — טבלת המובילים' },
  { k:'ui.hgNextQ', lbl:'משחק חנוכה — המארח: שאלה הבאה' },
  { k:'ui.hgToEnd', lbl:'משחק חנוכה — המארח: אחרי השאלה האחרונה' },
  { k:'ui.hgEndH', lbl:'משחק חנוכה — מסך הסיום' },
  { k:'ui.hgNew', lbl:'משחק חנוכה — המארח: משחק חדש' },
  { k:'ui.hgEndGame', lbl:'משחק חנוכה — המארח: סיום באמצע' },
  { k:'ui.hgPts', lbl:'משחק חנוכה — נקודות · {p}' },
  { k:'ui.hgSong', lbl:'משחק חנוכה — השיר ברקע (קישור יוטיוב; ריק = בלי שיר)' },
  { k:'ui.hgSong2', lbl:'משחק חנוכה — השיר שאחריו (קישור יוטיוב; ריק = רק הראשון, שחוזר)' },
  { k:'ui.hgMusicOn', lbl:'משחק חנוכה — המארח: השיר פועל' },
  { k:'ui.hgMusicOff', lbl:'משחק חנוכה — המארח: השיר כבוי' },
  { k:'ui.hgNet', lbl:'משחק חנוכה — החיבור מתעכב' },
  { k:'ui.hgNoQs', lbl:'משחק חנוכה — אין שאלות' },
  { k:'ui.hgNoCls', lbl:'משחק חנוכה — אין רשימה לכיתה' },
  { k:'ui.hgPEnter', lbl:'משחק חנוכה — התלמיד: הקלדת קוד' },
  { k:'ui.hgPGo', lbl:'משחק חנוכה — התלמיד: כניסה עם הקוד' },
  { k:'ui.hgPBad', lbl:'משחק חנוכה — התלמיד: קוד שגוי' },
  { k:'ui.hgPName', lbl:'משחק חנוכה — התלמיד: בחירת השם' },
  { k:'ui.hgPIn', lbl:'משחק חנוכה — התלמיד: הצטרף' },
  { k:'ui.hgPWait', lbl:'משחק חנוכה — התלמיד: מחכים להתחלה' },
  { k:'ui.hgPLook', lbl:'משחק חנוכה — התלמיד: לפני שהתשובות נפתחות' },
  { k:'ui.hgPSent', lbl:'משחק חנוכה — התלמיד: התשובה התקבלה' },
  { k:'ui.hgPWaitAll', lbl:'משחק חנוכה — התלמיד: אחרי שענה' },
  { k:'ui.hgSetPT', lbl:'משחק חנוכה — המפעיל: הסבר בראש המסך כשנבחר "בלי מקרן"' },
  { k:'ui.hgWaBtn', lbl:'משחק חנוכה — המפעיל: כפתור שליחת הקישור בוואטסאפ (ריק = בלי)' },
  { k:'ui.hgWaTx', lbl:'משחק חנוכה — נוסח ההודעה בוואטסאפ ({url} = הקישור)' },
  { k:'ui.hgMePlay', lbl:'משחק חנוכה — בלי מקרן: כפתור "גם אני משחק"' },
  { k:'ui.hgMeHost', lbl:'משחק חנוכה — בלי מקרן: מעבר למסך המפעיל' },
  { k:'ui.hgMeBack', lbl:'משחק חנוכה — בלי מקרן: חזרה למשחק של המפעיל' },
  { k:'ui.hgModeH', lbl:'משחק חנוכה — המפעיל: כותרת "איך משחקים?"' },
  { k:'ui.hgModeP', lbl:'משחק חנוכה — המפעיל: אפשרות מקרן' },
  { k:'ui.hgModePD', lbl:'משחק חנוכה — המפעיל: הסבר אפשרות מקרן' },
  { k:'ui.hgModeT', lbl:'משחק חנוכה — המפעיל: אפשרות בלי מקרן' },
  { k:'ui.hgModeTD', lbl:'משחק חנוכה — המפעיל: הסבר אפשרות בלי מקרן' },
  { k:'ui.hgPWaitT', lbl:'משחק חנוכה — בלי מקרן: התלמיד מחכה להתחלה' },
  { k:'ui.hgPRightIs', lbl:'משחק חנוכה — בלי מקרן: לפני התשובה הנכונה' },
  { k:'ui.hgPmTop', lbl:'משחק חנוכה — בלי מקרן: כותרת המובילים אחרי שאלה' },
  { k:'ui.hgPmTopEnd', lbl:'משחק חנוכה — בלי מקרן: כותרת הטבלה בסוף' },
  { k:'ui.hgOSetH', lbl:'משחק חנוכה הכללי — כותרת מסך הפתיחה' },
  { k:'ui.hgOSetP', lbl:'משחק חנוכה הכללי — הסבר במסך הפתיחה' },
  { k:'ui.hgPType', lbl:'משחק חנוכה הכללי — המשתתף: הקלדת השם' },
  { k:'ui.hgPTypeGo', lbl:'משחק חנוכה הכללי — המשתתף: כפתור הכניסה' },
  { k:'ui.hgPShort', lbl:'משחק חנוכה הכללי — המשתתף: לא נכתב שם' },
  { k:'ui.hgPDup', lbl:'משחק חנוכה הכללי — המשתתף: השם תפוס' },
  { k:'ui.hgPFull', lbl:'משחק חנוכה הכללי — המשתתף: המשחק מלא' },
  { k:'ui.hgOWaitAll', lbl:'משחק חנוכה הכללי — המשתתף: אחרי שענה' },
  { k:'ui.hgPod3', lbl:'משחק חנוכה — ההכרזה: מקום שלישי' },
  { k:'ui.hgPod2', lbl:'משחק חנוכה — ההכרזה: מקום שני' },
  { k:'ui.hgPod1', lbl:'משחק חנוכה — ההכרזה: מקום ראשון' },
  { k:'ui.hgPodWait', lbl:'משחק חנוכה — הטלפון בזמן ההכרזה על הזוכים' },
  { k:'ui.hgJoinScan', lbl:'משחק חנוכה — מסך הזוכים: מתחת לברקוד ההצטרפות' },
  { k:'ui.hgJoinApp', lbl:'משחק חנוכה — הזמנה לדף האינטראקטיבי בסוף המשחק (ריק = לא מוצג)' },
  { k:'ui.hgBandH', lbl:'משחק חנוכה — מסך הפתיחה: הכותרת ברצועת הדף השבועי (ריק = אין רצועה)' },
  { k:'ui.hgBandP', lbl:'משחק חנוכה — מסך הפתיחה: המשפט שמתחת לכותרת ברצועת הדף השבועי (ריק = לא מוצג)' },
  { k:'ui.hgBandWa', lbl:'משחק חנוכה — מסך הפתיחה: כפתור הוואטסאפ ברצועת הדף השבועי (ריק = לא מוצג)' },
  { k:'ui.hgBandWaTx', lbl:'משחק חנוכה — מסך הפתיחה: ההודעה בוואטסאפ ({link} = הקישור להצטרפות)' },
  { k:'ui.hgJoinWhat', lbl:'משחק חנוכה — מתחת ל"אני מצטרף": קישור להדגמה' },
  { k:'ui.hgPRight', lbl:'משחק חנוכה — התלמיד: תשובה נכונה' },
  { k:'ui.hgPWrong', lbl:'משחק חנוכה — התלמיד: תשובה שגויה' },
  { k:'ui.hgPNoAns', lbl:'משחק חנוכה — התלמיד: לא ענה' },
  { k:'ui.hgPStreak', lbl:'משחק חנוכה — התלמיד: רצף · {n}' },
  { k:'ui.hgPRank', lbl:'משחק חנוכה — התלמיד: המקום · {r} {of}' },
  { k:'ui.hgPEnd', lbl:'משחק חנוכה — התלמיד: סוף המשחק' },
  { k:'ui.hgPLate', lbl:'משחק חנוכה — התלמיד: התשובה הגיעה מאוחר' },
  { k:'ui.hgPKick', lbl:'משחק חנוכה — התלמיד: נכנס מטלפון אחר' },
  { k:'ui.hgPBack', lbl:'משחק חנוכה — התלמיד: להיכנס שוב' },
  { k:'ui.hgPOther', lbl:'משחק חנוכה — התלמיד: לבחור שם אחר' },
  { k:'ui.hqAGame', lbl:'ניהול ← חידון חנוכה — קישור המשחק' },
  { k:'ui.hqAGameO', lbl:'ניהול ← חידון חנוכה — הקישור הכללי למשחק' },
  { k:'ui.hqAImgH', lbl:'ניהול ← חידון חנוכה — איורי השאלות: כותרת' },
  { k:'ui.hqAImgSt', lbl:'ניהול ← חידון חנוכה — איורי השאלות: כמה ומתי · {n} {t}' },
  { k:'ui.hqAImgNone', lbl:'ניהול ← חידון חנוכה — איורי השאלות: אין עדיין' },
  { k:'ui.hqAImgBtn', lbl:'ניהול ← חידון חנוכה — איורי השאלות: כפתור העדכון' },
  { k:'ui.hqAImgGo', lbl:'ניהול ← חידון חנוכה — איורי השאלות: העדכון התחיל' },
  { k:'ui.hqAImgErr', lbl:'ניהול ← חידון חנוכה — איורי השאלות: לא התחיל · {m}' },
  { k:'ui.tzmTitle', lbl:'אירוע צמאה — הכותרת' },
  { k:'ui.tzmSub', lbl:'אירוע צמאה — השורה מתחת לכותרת' },
  { k:'ui.tzmBy', lbl:'אירוע צמאה — שדה: שם הרכז' },
  { k:'ui.tzmByPick', lbl:'אירוע צמאה — רשימת הר"מים: השורה הראשונה' },
  { k:'ui.tzmByNone', lbl:'אירוע צמאה — רשימת הר"מים: השם לא ברשימה' },
  { k:'ui.tzmRamQ', lbl:'אירוע צמאה — הר"ם: השאלה אם הוא מגיע' },
  { k:'ui.tzmClosed', lbl:'אירוע צמאה — ההרשמה נסגרה (תלמידים ור"מים)' },
  { k:'ui.tzmAllBtn', lbl:'ניהול צמאה — כפתור "מי רשום" לפי כיתה' },
  { k:'ui.tzmAllH', lbl:'ניהול צמאה — כותרת "מי רשום"' },
  { k:'ui.tzmAllBack', lbl:'ניהול צמאה — "מי רשום": חזרה' },
  { k:'ui.tzmAllCls', lbl:'ניהול צמאה — "מי רשום": כותרת כיתה ({cls} {n} {t})' },
  { k:'ui.tzmAllOn', lbl:'ניהול צמאה — "מי רשום": סימון רשום' },
  { k:'ui.tzmAllLink', lbl:'ניהול צמאה — "מי רשום": הקישור לצפייה בלבד' },
  { k:'ui.tzmAllTot', lbl:'צמאה — קישור לצפייה: כמה רשומים ({n})' },
  { k:'ui.busTtlP', lbl:'צמאה אוטובוסים — כותרת קישור אישור ההורים (ר"מים)' },
  { k:'ui.busSubP', lbl:'צמאה אוטובוסים — שורת הסבר בקישור אישור ההורים' },
  { k:'ui.busTtlA', lbl:'צמאה אוטובוסים — כותרת קישור מנהל האירוע' },
  { k:'ui.busTtlB', lbl:'צמאה אוטובוסים — כותרת קישור רבני האוטובוס' },
  { k:'ui.busTtlAdm', lbl:'צמאה אוטובוסים — כותרת מסך הניהול' },
  { k:'ui.busSubA', lbl:'צמאה אוטובוסים — שורת הסבר למנהל האירוע ולניהול' },
  { k:'ui.busSubB', lbl:'צמאה אוטובוסים — שורת הסבר לרבני האוטובוס' },
  { k:'ui.busLoad', lbl:'צמאה אוטובוסים — בטעינה' },
  { k:'ui.busErr', lbl:'צמאה אוטובוסים — הטעינה נכשלה' },
  { k:'ui.busDenied', lbl:'צמאה אוטובוסים — קישור לא תקין' },
  { k:'ui.busFail', lbl:'צמאה אוטובוסים — שמירה נכשלה' },
  { k:'ui.busFlagY', lbl:'צמאה אוטובוסים — דגל: יש אישור הורים' },
  { k:'ui.busFlagN', lbl:'צמאה אוטובוסים — דגל: אין אישור הורים' },
  { k:'ui.busTabP', lbl:'צמאה אוטובוסים — רבנים: לשונית אישור הורים' },
  { k:'ui.busTabB', lbl:'צמאה אוטובוסים — רבנים: לשונית עלייה לאוטובוס' },
  { k:'ui.busNoApQ', lbl:'צמאה אוטובוסים — עלייה: חלון "אין אישור הורים" ({n} = שם)' },
  { k:'ui.busNoApYes', lbl:'צמאה אוטובוסים — עלייה: כפתור "ההורים אישרו עכשיו"' },
  { k:'ui.busNoApNo', lbl:'צמאה אוטובוסים — עלייה: כפתור "לא עולה עדיין"' },
  { k:'ui.busNoApN', lbl:'צמאה אוטובוסים — עלייה: שורת "N תלמידים בלי אישור הורים"' },
  { k:'ui.busApAtBus', lbl:'צמאה אוטובוסים — בגיליון: מי אישר בעלייה ({n} = הרב)' },
  { k:'ui.busPickG', lbl:'צמאה אוטובוסים — אישור הורים: בחירת שכבה' },
  { k:'ui.busPickC', lbl:'צמאה אוטובוסים — אישור הורים: בחירת כיתה' },
  { k:'ui.busPCount', lbl:'צמאה אוטובוסים — אישור הורים: ספירה בכיתה' },
  { k:'ui.busApY', lbl:'צמאה אוטובוסים — כפתור: יש אישור הורים' },
  { k:'ui.busApN', lbl:'צמאה אוטובוסים — כפתור: אין אישור הורים' },
  { k:'ui.busApBy', lbl:'צמאה אוטובוסים — מי אישר (נשמר בגיליון)' },
  { k:'ui.busApAdmSet', lbl:'צמאה אוטובוסים — אישור הורים שנקבע בניהול וגובר' },
  { k:'ui.busApAdm', lbl:'צמאה אוטובוסים — ניהול: שורת אישור ההורים' },
  { k:'ui.busApRav', lbl:'צמאה אוטובוסים — ניהול: בלי קביעה, לפי סימון הר"ם' },
  { k:'ui.busStaff', lbl:'צמאה אוטובוסים — תווית לר"ם/צוות ברשימה' },
  { k:'ui.busMark', lbl:'צמאה אוטובוסים — כפתור: סימון הגעה' },
  { k:'ui.busHereOn', lbl:'צמאה אוטובוסים — כפתור: הגיע (מסומן)' },
  { k:'ui.busMove', lbl:'צמאה אוטובוסים — שורת העברה בין אוטובוסים' },
  { k:'ui.busTab', lbl:'צמאה אוטובוסים — שם אוטובוס' },
  { k:'ui.busNone', lbl:'צמאה אוטובוסים — לשונית: לא משובצים' },
  { k:'ui.busOver', lbl:'צמאה אוטובוסים — חריגה מהקיבולת' },
  { k:'ui.busCount', lbl:'צמאה אוטובוסים — ספירת הגעה' },
  { k:'ui.busMgr', lbl:'צמאה אוטובוסים — מנהל האוטובוס' },
  { k:'ui.busSearch', lbl:'צמאה אוטובוסים — שדה חיפוש' },
  { k:'ui.busEmpty', lbl:'צמאה אוטובוסים — רשימה ריקה' },
  { k:'ui.busPickName', lbl:'צמאה אוטובוסים — רבני אוטובוס: בחירת שם' },
  { k:'ui.busNoNames', lbl:'צמאה אוטובוסים — אין שמות בלשונית האוטובוסים' },
  { k:'ui.busChgName', lbl:'צמאה אוטובוסים — רבני אוטובוס: החלפת שם' },
  { k:'ui.busReset', lbl:'צמאה אוטובוסים — כפתור האיפוס' },
  { k:'ui.busResetQ', lbl:'צמאה אוטובוסים — חלון האיפוס: השאלה' },
  { k:'ui.busResetType', lbl:'צמאה אוטובוסים — חלון האיפוס: הקלדה' },
  { k:'ui.busResetWord', lbl:'צמאה אוטובוסים — חלון האיפוס: המילה להקלדה' },
  { k:'ui.busResetNo', lbl:'צמאה אוטובוסים — חלון האיפוס: ביטול' },
  { k:'ui.busResetYes', lbl:'צמאה אוטובוסים — חלון האיפוס: אישור' },
  { k:'ui.busResetOk', lbl:'צמאה אוטובוסים — אחרי איפוס' },
  { k:'ui.busLast', lbl:'צמאה אוטובוסים — יומן: האיפוס האחרון' },
  { k:'ui.busUndo', lbl:'צמאה אוטובוסים — כפתור שחזור' },
  { k:'ui.busUndoOk', lbl:'צמאה אוטובוסים — אחרי שחזור' },
  { k:'ui.busUndoNone', lbl:'צמאה אוטובוסים — אין מה לשחזר' },
  { k:'ui.busAdmH', lbl:'ניהול צמאה — כותרת האוטובוסים' },
  { k:'ui.busAdmOpen', lbl:'ניהול צמאה — כפתור מסך האוטובוסים' },
  { k:'ui.busAdmP', lbl:'ניהול צמאה — קישור לרבנים (אישור הורים ועלייה)' },
  { k:'ui.busAdmA', lbl:'ניהול צמאה — קישור מנהל האירוע' },
  { k:'ui.busAdmCap', lbl:'ניהול צמאה — קיבולת אוטובוס' },
  { k:'ui.busAdmCnt', lbl:'ניהול צמאה — מספר אוטובוסים' },
  { k:'ui.busAdmSave', lbl:'ניהול צמאה — שמירת הגדרות האוטובוסים' },
  { k:'ui.busAdmSaved', lbl:'ניהול צמאה — הגדרות האוטובוסים נשמרו' },
  { k:'ui.busAdmRetry', lbl:'ניהול צמאה — אוטובוסים: נסה שוב אחרי כישלון' },
  { k:'ui.busTabLive', lbl:'צמאה אוטובוסים — מנהל: מונה על לשונית האוטובוס' },
  { k:'ui.busLive', lbl:'צמאה אוטובוסים — מנהל: מונה מלאות חי' },
  { k:'ui.busFull', lbl:'צמאה אוטובוסים — מנהל: התראת אוטובוס מלא' },
  { k:'ui.busLeftH', lbl:'צמאה אוטובוסים — מנהל: מי מהאוטובוס המלא עוד לא עלה' },
  { k:'ui.busMoveTo', lbl:'צמאה אוטובוסים — מנהל: העברה בלחיצה מאוטובוס מלא' },
  { k:'ui.busNoRoom', lbl:'צמאה אוטובוסים — מנהל: אין לאן להעביר' },
  { k:'ui.busMovedTo', lbl:'צמאה אוטובוסים — רב: תלמיד שהועבר לאוטובוס אחר' },
  { k:'ui.busMgH', lbl:'צמאה אוטובוסים — מנהל: כותרת ניהול האוטובוסים' },
  { k:'ui.busMgCap', lbl:'צמאה אוטובוסים — מנהל: שדה הקיבולת' },
  { k:'ui.busMgAdd', lbl:'צמאה אוטובוסים — מנהל: שורת אוטובוס חדש' },
  { k:'ui.busMgAddBtn', lbl:'צמאה אוטובוסים — מנהל: כפתור הוספת אוטובוס' },
  { k:'ui.busMgDel', lbl:'צמאה אוטובוסים — מנהל: כפתור הסרת האוטובוס האחרון' },
  { k:'ui.busMgUsed', lbl:'צמאה אוטובוסים — מנהל: אי אפשר להסיר אוטובוס תפוס' },
  { k:'ui.busMgLast', lbl:'צמאה אוטובוסים — מנהל: מסירים רק את האחרון' },
  { k:'ui.busMgBadCap', lbl:'צמאה אוטובוסים — מנהל: קיבולת לא תקינה' },
  { k:'ui.busNewIn', lbl:'צמאה אוטובוסים — רב: הודעה כשנוספו תלמידים לאוטובוס (עד שעלו)' },
  { k:'ui.busNoCome', lbl:'צמאה אוטובוסים — אישור הורים: הכפתור ✕ "לא מגיע" (תיאור לקורא מסך)' },
  { k:'ui.busFullBtn', lbl:'צמאה אוטובוסים — רב: כפתור "מילאתי את האוטובוס"' },
  { k:'ui.busFullOn', lbl:'צמאה אוטובוסים — רב: הכפתור כשהאוטובוס מלא' },
  { k:'ui.busInT', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — כותרת' },
  { k:'ui.busIn1', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — שורה 1' },
  { k:'ui.busIn2', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — שורה 2' },
  { k:'ui.busIn3', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — שורה 3' },
  { k:'ui.busIn4', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — שורה 4 (ריק = לא מוצגת)' },
  { k:'ui.busIn5', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — שורה 5 (ריק = לא מוצגת)' },
  { k:'ui.busInWhy', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — למה' },
  { k:'ui.busInNet', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — בלי קליטה (ריק = לא מוצג)' },
  { k:'ui.busInGo', lbl:'צמאה אוטובוסים — רב: מסך ההסבר — הכפתור' },
  { k:'ui.busInAgain', lbl:'צמאה אוטובוסים — רב: קישור לפתיחת ההסבר שוב' },
  { k:'ui.busAdmTabs', lbl:'ניהול צמאה — הסבר על לשונית האוטובוסים' },
  { k:'ui.tzmRamY', lbl:'אירוע צמאה — הר"ם: כפתור "מגיע"' },
  { k:'ui.tzmRamN', lbl:'אירוע צמאה — הר"ם: כפתור "לא מגיע"' },
  { k:'ui.tzmRamErr', lbl:'אירוע צמאה — הר"ם: הסימון לא נשמר' },
  { k:'ui.tzmAdmRams', lbl:'ניהול צמאה — סיכום הגעת הר"מים ({y} {n} {q})' },
  { k:'ui.tzmAdmRamsNone', lbl:'ניהול צמאה — אין עדיין ר"מים בלשונית' },
  { k:'ui.tzmByP', lbl:'אירוע צמאה — ההסבר מתחת לשדה השם' },
  { k:'ui.tzmByGo', lbl:'אירוע צמאה — כפתור ההמשך אחרי השם' },
  { k:'ui.tzmByNeed', lbl:'אירוע צמאה — חסר שם הרכז' },
  { k:'ui.tzmStepG', lbl:'אירוע צמאה — בחירת שכבה' },
  { k:'ui.tzmStepC', lbl:'אירוע צמאה — בחירת כיתה' },
  { k:'ui.tzmClsNum', lbl:'אירוע צמאה — שדה: מספר כיתה (שכבה בלי רשימה)' },
  { k:'ui.tzmClsGo', lbl:'אירוע צמאה — כפתור אחרי מספר הכיתה' },
  { k:'ui.tzmCls', lbl:'אירוע צמאה — כותרת הכיתה שנבחרה' },
  { k:'ui.tzmNoList', lbl:'אירוע צמאה — כיתה בלי רשימת תלמידים' },
  { k:'ui.tzmAddPh', lbl:'אירוע צמאה — שדה הוספת תלמיד' },
  { k:'ui.tzmAdd', lbl:'אירוע צמאה — כפתור הוספת תלמיד' },
  { k:'ui.tzmByLine', lbl:'אירוע צמאה — מי רשם את התלמיד' },
  { k:'ui.tzmSave', lbl:'אירוע צמאה — כפתור השמירה ({n} = מספר השינויים)' },
  { k:'ui.tzmSaving', lbl:'אירוע צמאה — בזמן השמירה' },
  { k:'ui.tzmSaved', lbl:'אירוע צמאה — השמירה אומתה' },
  { k:'ui.tzmFail', lbl:'אירוע צמאה — השמירה נכשלה' },
  { k:'ui.tzmLoad', lbl:'אירוע צמאה — טעינה' },
  { k:'ui.tzmLoadErr', lbl:'אירוע צמאה — הטעינה נכשלה' },
  { k:'ui.tzmRetry', lbl:'אירוע צמאה — ניסיון חוזר' },
  { k:'ui.tzmDenied', lbl:'אירוע צמאה — קישור בלי מפתח תקף' },
  { k:'ui.moreTzm', lbl:'ניהול ← עוד — אירוע צמאה' },
  { k:'ui.tzmAdmLink', lbl:'ניהול ← אירוע צמאה — כותרת הקישור' },
  { k:'ui.tzmAdmCopy', lbl:'ניהול ← אירוע צמאה — העתקת הקישור' },
  { k:'ui.tzmAdmCopied', lbl:'ניהול ← אירוע צמאה — הקישור הועתק' },
  { k:'ui.tzmAdmTot', lbl:'ניהול ← אירוע צמאה — סך הרשומים' },
  { k:'ui.tzmAdmNone', lbl:'ניהול ← אירוע צמאה — אין רשומים' },
  { k:'ui.tzmAdmList', lbl:'ניהול ← אירוע צמאה — העתקת רשימת הרשומים' },
  { k:'ui.tzmAdmListOk', lbl:'ניהול ← אירוע צמאה — הרשימה הועתקה' },
  { k:'ui.tzmAdmFail', lbl:'ניהול ← אירוע צמאה — הטעינה נכשלה' },
  { k:'ui.tzmBadge', lbl:'אירוע צמאה — התווית ליד תלמיד שסומן 3 פעמים בדף' },
  { k:'ui.tzmRqLine', lbl:'אירוע צמאה — תלמיד שביקש להירשם מהאפליקציה' },
  { k:'ui.tzmInvK', lbl:'הזמנה לצמאה — הכרטיס בבית התלמיד' },
  { k:'ui.tzmInvBtn', lbl:'הזמנה לצמאה — כפתור ההרשמה' },
  { k:'ui.tzmInvSent', lbl:'הזמנה לצמאה — הבקשה נשלחה' },
  { k:'ui.tzmInvErr', lbl:'הזמנה לצמאה — הבקשה לא נשלחה' },
  { k:'ui.tzmInvP', lbl:'הזמנה לצמאה — הכרטיס בבית ההורה' },
  { k:'ui.tzmPushKB', lbl:'הזמנה לצמאה — ההתראה לתלמיד' },
  { k:'ui.tzmPushPB', lbl:'הזמנה לצמאה — ההתראה להורה' },
  { k:'ui.tzmAdmInv', lbl:'ניהול ← אירוע צמאה — מתג ההזמנה' },
  { k:'ui.tzmAdmOn', lbl:'ניהול ← אירוע צמאה — ההזמנה מוצגת' },
  { k:'ui.tzmAdmOff', lbl:'ניהול ← אירוע צמאה — ההזמנה מוסתרת' },
  { k:'ui.tzmAdmRq', lbl:'ניהול ← אירוע צמאה — בקשות שמחכות לאישור' },
  { k:'ui.tzmAdmLeft', lbl:'ניהול ← אירוע צמאה — כמה כרטיסים נשארו ({n})' },
  { k:'ui.tzmAdmOver', lbl:'ניהול ← אירוע צמאה — נרשמו יותר מהכרטיסים ({n})' },
  { k:'ui.tzmAdmLeftOf', lbl:'ניהול ← אירוע צמאה — מתוך כמה ({t}), וכמה נרשמו ({n})' },
  { k:'ui.tzmAdmGr', lbl:'ניהול ← אירוע צמאה — כותרת שכבה עם מספר הרשומים' },
  { k:'ui.tzmStSub', lbl:'צמאה — קישור התלמידים — השורה מתחת לכותרת' },
  { k:'ui.tzmStPick', lbl:'צמאה — קישור התלמידים — "לחצו על השם"' },
  { k:'ui.tzmStAddPh', lbl:'צמאה — קישור התלמידים — שדה לשם שאינו ברשימה' },
  { k:'ui.tzmStGo', lbl:'צמאה — קישור התלמידים — כפתור ההרשמה ({n} = השם)' },
  { k:'ui.tzmStOk', lbl:'צמאה — קישור התלמידים — הבקשה נשלחה ({n} = השם)' },
  { k:'ui.tzmStChg', lbl:'צמאה — קישור התלמידים — כפתור ביטול ההרשמה' },
  { k:'ui.tzmStChgErr', lbl:'צמאה — קישור התלמידים — הביטול נכשל' },
  { k:'ui.tzmStPend', lbl:'צמאה — קישור התלמידים — הבקשה מחכה לאישור' },
  { k:'ui.tzmStBack', lbl:'צמאה — קישור התלמידים — "אפשר להיכנס שוב ולראות" (ריק = לא מוצג)' },
  { k:'ui.tzmStReg', lbl:'צמאה — קישור התלמידים — הרב אישר ({n} = השם)' },
  { k:'ui.tzmLsBadge', lbl:'צמאה — תווית "לומד תורה לשמה" (ר"ם וניהול)' },
  { k:'ui.tzmAdmLs', lbl:'צמאה בניהול — כותרת מתג התווית "לומד תורה לשמה"' },
  { k:'ui.tzmAdmLsOn', lbl:'צמאה בניהול — מתג התווית דלוק' },
  { k:'ui.tzmAdmLsOff', lbl:'צמאה בניהול — מתג התווית כבוי' },
  { k:'ui.tzmStRegNow', lbl:'צמאה — קישור התלמידים — לחץ על שמו והרב כבר אישר אותו' },
  { k:'ui.tzmStNo', lbl:'צמאה — קישור התלמידים — הבקשה לא אושרה' },
  { k:'ui.tzmAdmSLink', lbl:'ניהול ← אירוע צמאה — כותרת הקישור לתלמידים' },
  { k:'ui.tzmAdmPq', lbl:'ניהול ← אירוע צמאה — בקשות תלמידים שמחכות לאישור' },
  { k:'ui.tzmAdmPqGo', lbl:'ניהול ← אירוע צמאה — כפתור אישור כיתה ({n})' },
  { k:'ui.tzmAdmPqNone', lbl:'ניהול ← אירוע צמאה — אין בקשות תלמידים' },
  { k:'ui.evTitle', lbl:'ערב אבות ובנים — הכותרת בעמוד הערב' },
  { k:'ui.evLoad', lbl:'ערב אבות ובנים — טעינה' },
  { k:'ui.evClosed', lbl:'ערב אבות ובנים — הרישום סגור או שלא נבחר דף' },
  { k:'ui.evNoPage', lbl:'ערב אבות ובנים — הדף לא נטען' },
  { k:'ui.evQzH', lbl:'ערב אבות ובנים — כותרת החידון ({a} = א׳ או ב׳, העמוד שנלמד)' },
  { k:'ui.evQzLead', lbl:'ערב אבות ובנים — הסבר החידון' },
  { k:'ui.evQzGo', lbl:'ערב אבות ובנים — כפתור שליחת החידון' },
  { k:'ui.evQzNeed', lbl:'ערב אבות ובנים — חסרות תשובות' },
  { k:'ui.evHi', lbl:'ערב אבות ובנים — הפנייה בראש עמוד הפתיחה' },
  { k:'ui.evOpen', lbl:'ערב אבות ובנים — הכפתור בבאנר של עמוד הפתיחה' },
  { k:'ui.evFmDad', lbl:'ערב אבות ובנים — כותרת הפרטים של ההורה' },
  { k:'ui.evFmKid', lbl:'ערב אבות ובנים — כותרת הפרטים של הבן' },
  { k:'ui.evFmFirst', lbl:'ערב אבות ובנים — שדה שם פרטי' },
  { k:'ui.evFmLast', lbl:'ערב אבות ובנים — שדה שם משפחה' },
  { k:'ui.evFmKidPhone', lbl:'ערב אבות ובנים — שדה הטלפון של הבן' },
  { k:'ui.evToPhone', lbl:'ערב אבות ובנים — הכפתור בראש העמוד בזמן הלימוד' },
  { k:'ui.evBackDaf', lbl:'ערב אבות ובנים — חזרה מקוד הסריקה לדף' },
  { k:'ui.evInstPc', lbl:'ערב אבות ובנים — הזמנה להתקין במחשב (עמוד הפתיחה)' },
  { k:'ui.evInstPcGo', lbl:'ערב אבות ובנים — כפתור ההתקנה במחשב' },
  { k:'ui.evQrWait', lbl:'ערב אבות ובנים — כשהקוד מחכה לשמירת הפרטים' },
  { k:'ui.evFmH', lbl:'ערב אבות ובנים — כותרת הטופס' },
  { k:'ui.evFmLead', lbl:'ערב אבות ובנים — הסבר הטופס' },
  { k:'ui.evFmWho', lbl:'ערב אבות ובנים — השאלה מי ממלא את הפרטים' },
  { k:'ui.evFmWhoKid', lbl:'ערב אבות ובנים — הבחירה "הבן" (במחשב ובטלפון)' },
  { k:'ui.evFmWhoPar', lbl:'ערב אבות ובנים — הבחירה "ההורה" (במחשב ובטלפון)' },
  { k:'ui.evPhWho', lbl:'ערב אבות ובנים — בטלפון אחרי הסריקה: מי סורק' },
  { k:'ui.evFmPhone', lbl:'ערב אבות ובנים — שדה הטלפון' },
  { k:'ui.evFmWhy', lbl:'ערב אבות ובנים — לשם מה שומרים את הטלפון' },
  { k:'ui.evFmGo', lbl:'ערב אבות ובנים — כפתור השמירה' },
  { k:'ui.evFmSending', lbl:'ערב אבות ובנים — בזמן השמירה' },
  { k:'ui.evFmFail', lbl:'ערב אבות ובנים — השמירה לא אושרה' },
  { k:'ui.evFmRetry', lbl:'ערב אבות ובנים — ניסיון חוזר בטופס' },
  { k:'ui.evFmNeedName', lbl:'ערב אבות ובנים — חסר שם' },
  { k:'ui.evFmBadPhone', lbl:'ערב אבות ובנים — טלפון לא תקין' },
  { k:'ui.evQrH', lbl:'ערב אבות ובנים — כותרת מסך ה-QR' },
  { k:'ui.evQrLead', lbl:'ערב אבות ובנים — הסבר מסך ה-QR' },
  { k:'ui.evHowH', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: כותרת' },
  { k:'ui.evHow1T', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 1, כותרת' },
  { k:'ui.evHow1B', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 1, הסבר', ml:1 },
  { k:'ui.evHow2T', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 2, כותרת' },
  { k:'ui.evHow2B', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 2, הסבר', ml:1 },
  { k:'ui.evHow3T', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 3, כותרת' },
  { k:'ui.evHow3B', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 3, הסבר', ml:1 },
  { k:'ui.evHowGo', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: הכפתור' },
  { k:'ui.evHow3C', lbl:'ערב אבות ובנים — המסך אחרי הפרטים: שלב 3, שורת הכרטיס' },
  { k:'ui.evTk3H', lbl:'ערב אבות ובנים — שלושת הכרטיסים: כותרת' },
  { k:'ui.evTk3L1', lbl:'ערב אבות ובנים — כרטיס 1 (התקנה)' },
  { k:'ui.evTk3L2', lbl:'ערב אבות ובנים — כרטיס 2 (עמוד א׳)' },
  { k:'ui.evTk3L3', lbl:'ערב אבות ובנים — כרטיס 3 (עמוד ב׳)' },
  { k:'ui.evTk3More', lbl:'ערב אבות ובנים — שלושת הכרטיסים: שורה מתחת' },
  { k:'ui.evTkWon', lbl:'ערב אבות ובנים — חלון אחרי החידון: כותרת' },
  { k:'ui.evTkWonGo', lbl:'ערב אבות ובנים — חלון אחרי החידון: כפתור' },
  { k:'ui.evTkHere', lbl:'ערב אבות ובנים — בטלפון בלי מחשב: קבלת הכרטיס באותו טלפון' },
  { k:'ui.evPhHaveBtn', lbl:'ערב אבות ובנים (טלפון) — כבר יש אפליקציה' },
  { k:'ui.evPhInsOff', lbl:'ערב אבות ובנים (טלפון) — אחרי שהערב נסגר' },
  { k:'ui.evPhOffGo', lbl:'ערב אבות ובנים (טלפון) — אחרי שהערב נסגר: כפתור' },
  { k:'ui.evPhKidH', lbl:'ערב אבות ובנים (טלפון של הבן) — אחרי ההתקנה: כותרת' },
  { k:'ui.evPhKidB', lbl:'ערב אבות ובנים (טלפון של הבן) — אחרי ההתקנה: הסבר', ml:1 },
  { k:'ui.evKidPopH', lbl:'ערב אבות ובנים — חלון לתלמידי לפיד בלימוד: כותרת' },
  { k:'ui.evKidPopB', lbl:'ערב אבות ובנים — חלון לתלמידי לפיד בלימוד: הסבר', ml:1 },
  { k:'ui.evKidPopGo', lbl:'ערב אבות ובנים — חלון לתלמידי לפיד בלימוד: כפתור' },
  { k:'ui.evScrHi', lbl:'מקרן הערב — כותרת' },
  { k:'ui.evScrSub', lbl:'מקרן הערב — שורה מתחת לכותרת' },
  { k:'ui.evScrQr', lbl:'מקרן הערב — ליד הקוד לטלפון' },
  { k:'ui.evScrFam', lbl:'מקרן הערב — משפחות' },
  { k:'ui.evScrA', lbl:'מקרן הערב — סיימו עמוד א׳' },
  { k:'ui.evScrB', lbl:'מקרן הערב — סיימו עמוד ב׳' },
  { k:'ui.evScrTk', lbl:'מקרן הערב — כרטיסים' },
  { k:'ui.evScrDraw', lbl:'מקרן הערב — כפתור להגרלה' },
  { k:'ui.evScrHome', lbl:'מקרן הערב — חזרה למסך הפתיחה' },
  { k:'ui.evScrGo', lbl:'מקרן הערב — כפתור ההגרלה' },
  { k:'ui.evScrOrd', lbl:'מקרן הערב — מספרים סודרים (מופרדים ב-|)' },
  { k:'ui.evScrWinH', lbl:'מקרן הערב — כותרת הזוכה ({o})' },
  { k:'ui.evScrNext', lbl:'מקרן הערב — לזוכה הבא' },
  { k:'ui.evScrEnd', lbl:'מקרן הערב — אחרי הזוכה האחרון' },
  { k:'ui.evScrKey', lbl:'מקרן הערב — סיסמה' },
  { k:'ui.evScrKeyGo', lbl:'מקרן הערב — כניסה' },
  { k:'ui.evScrNone', lbl:'מקרן הערב — אין משפחות עם כרטיס' },
  { k:'ui.evDrGo5', lbl:'ההגרלה בניהול — להגריל ({n})' },
  { k:'ui.evDrNextScr', lbl:'ההגרלה בניהול — לזוכה הבא במקרן' },
  { k:'ui.evDrShown', lbl:'ההגרלה בניהול — כמה הוצגו ({k}, {n})' },
  { k:'ui.evDrAgain', lbl:'ההגרלה בניהול — הגרלה מחדש' },
  { k:'ui.evTkH', lbl:'ערב אבות ובנים — מסך הכרטיס (אחרי החידון): כותרת' },
  { k:'ui.evTkN', lbl:'ערב אבות ובנים — מסך הכרטיס: מספר הכרטיס ({n})' },
  { k:'ui.evTkWait', lbl:'ערב אבות ובנים — מסך הכרטיס: עד שהכרטיס נרשם' },
  { k:'ui.evTkInst', lbl:'ערב אבות ובנים — מסך הכרטיס: ההזמנה להתקין', ml:1 },
  { k:'ui.evToB', lbl:'ערב אבות ובנים — מסך הכרטיס: המשך לעמוד ב׳' },
  { k:'ui.evPhInsH', lbl:'ערב אבות ובנים (טלפון) — מותקן, עוד בלי כרטיס: כותרת' },
  { k:'ui.evPhInsB', lbl:'ערב אבות ובנים (טלפון) — מותקן, עוד בלי כרטיס: הסבר' },
  { k:'ui.evQrCode', lbl:'ערב אבות ובנים — קוד הגיבוי במחשב' },
  { k:'ui.evQrCodeHint', lbl:'ערב אבות ובנים — מתי צריך את קוד הגיבוי' },
  { k:'ui.evHelp', lbl:'ערב אבות ובנים — עזרה בהתקנה' },
  { k:'ui.evPhLinking', lbl:'ערב אבות ובנים (טלפון) — שיוך' },
  { k:'ui.evPhInstH', lbl:'ערב אבות ובנים (טלפון) — כותרת ההתקנה' },
  { k:'ui.evPhInstLead', lbl:'ערב אבות ובנים (טלפון) — הסבר ההתקנה' },
  { k:'ui.evPhInstBtn', lbl:'ערב אבות ובנים (טלפון) — כפתור ההתקנה' },
  { k:'ui.evPhHave', lbl:'ערב אבות ובנים (טלפון) — כבר מותקנת' },
  { k:'ui.evPhWait', lbl:'ערב אבות ובנים (טלפון) — ממתין לאות התקנה' },
  { k:'ui.evPhTkH', lbl:'ערב אבות ובנים (טלפון) — כותרת הכרטיס' },
  { k:'ui.evPhTkB', lbl:'ערב אבות ובנים (טלפון) — מספר הכרטיס' },
  { k:'ui.evPhAmudB', lbl:'ערב אבות ובנים (טלפון) — הזמנה לעמוד ב׳' },
  { k:'ui.evPhAmudBGo', lbl:'ערב אבות ובנים (טלפון) — כפתור לעמוד ב׳' },
  { k:'ui.evPhExp', lbl:'ערב אבות ובנים (טלפון) — ה-QR פג' },
  { k:'ui.evPhUsed', lbl:'ערב אבות ובנים (טלפון) — ה-QR כבר שימש' },
  { k:'ui.evPhOther', lbl:'ערב אבות ובנים (טלפון) — מכשיר של רישום אחר' },
  { k:'ui.evPhCodeH', lbl:'ערב אבות ובנים (טלפון) — כותרת קוד הגיבוי' },
  { k:'ui.evPhCodeL', lbl:'ערב אבות ובנים (טלפון) — שדה הקוד' },
  { k:'ui.evPhCodeGo', lbl:'ערב אבות ובנים (טלפון) — כפתור הקוד' },
  { k:'ui.evPhCodeBad', lbl:'ערב אבות ובנים (טלפון) — קוד שגוי' },
  { k:'ui.evPhCodeMany', lbl:'ערב אבות ובנים (טלפון) — יותר מדי ניסיונות' },
  { k:'ui.evPhNet', lbl:'ערב אבות ובנים (טלפון) — אין חיבור' },
  { k:'ui.evPhRetry', lbl:'ערב אבות ובנים (טלפון) — ניסיון חוזר' },
  { k:'ui.evJoinCode', lbl:'ערב אבות ובנים — באפליקציה באייפון, כשהרישום פתוח' },
  { k:'ui.evTstBanner', lbl:'ערב אבות ובנים — הפס הצהוב בעמוד הבדיקה (w=tst)' },
  { k:'ui.evTstSim', lbl:'ערב אבות ובנים — כפתור הבדיקה שמדמה התקנה (רק בבדיקה)' },
  { k:'ui.moreErev', lbl:'ניהול ← עוד — ערב אבות ובנים' },
  { k:'ui.evAdmPick', lbl:'ניהול ← ערב אבות ובנים — בחירת הדף' },
  { k:'ui.evAdmMas', lbl:'ניהול ← ערב אבות ובנים — מסכת' },
  { k:'ui.evAdmDaf', lbl:'ניהול ← ערב אבות ובנים — דף' },
  { k:'ui.evAdmPrev', lbl:'ניהול ← ערב אבות ובנים — כפתור תצוגה מקדימה' },
  { k:'ui.evAdmQs', lbl:'ניהול ← ערב אבות ובנים — כותרת החידון בתצוגה' },
  { k:'ui.evAdmNoQ', lbl:'ניהול ← ערב אבות ובנים — אין חידון לעמוד' },
  { k:'ui.evAdmNoPage', lbl:'ניהול ← ערב אבות ובנים — הדף לא קיים' },
  { k:'ui.evAdmSave', lbl:'ניהול ← ערב אבות ובנים — שמירה' },
  { k:'ui.evAdmCur', lbl:'ניהול ← ערב אבות ובנים — מה נבחר' },
  { k:'ui.evAdmCurQ', lbl:'ניהול ← ערב אבות ובנים — מספר השאלות בחידון' },
  { k:'ui.evAdmInst', lbl:'ניהול ← ערב אבות ובנים — בחירת הישיבה' },
  { k:'ui.evAdmInstNone', lbl:'ניהול ← ערב אבות ובנים — בלי ישיבה' },
  { k:'ui.evAdmNeedDaf', lbl:'ניהול ← ערב אבות ובנים — למה הפתיחה כבויה' },
  { k:'ui.evAdmKid', lbl:'ניהול ← ערב אבות ובנים — שם הבן ברשימה' },
  { k:'ui.evAdmEnd', lbl:'ניהול ← ערב אבות ובנים — כפתור סיום הערב' },
  { k:'ui.evAdmEnded', lbl:'ניהול ← ערב אבות ובנים — הערב הסתיים' },
  { k:'ui.evAdmUnend', lbl:'ניהול ← ערב אבות ובנים — ביטול הסיום' },
  { k:'ui.evAdmNone', lbl:'ניהול ← ערב אבות ובנים — לא נבחר דף' },
  { k:'ui.evAdmOn', lbl:'ניהול ← ערב אבות ובנים — מצב: פתוח' },
  { k:'ui.evAdmOff', lbl:'ניהול ← ערב אבות ובנים — מצב: סגור' },
  { k:'ui.evAdmOpen', lbl:'ניהול ← ערב אבות ובנים — כפתור פתיחה' },
  { k:'ui.evAdmClose', lbl:'ניהול ← ערב אבות ובנים — כפתור סגירה' },
  { k:'ui.evAdmLink', lbl:'ניהול ← ערב אבות ובנים — הקישור' },
  { k:'ui.evAdmCopy', lbl:'ניהול ← ערב אבות ובנים — העתקת הקישור' },
  { k:'ui.evAdmCopied', lbl:'ניהול ← ערב אבות ובנים — הועתק' },
  { k:'ui.evAdmList', lbl:'ניהול ← ערב אבות ובנים — כותרת הרשימה' },
  { k:'ui.evAdmSum', lbl:'ניהול ← ערב אבות ובנים — סיכום' },
  { k:'ui.evAdmStWait', lbl:'ניהול ← ערב אבות ובנים — מצב: ממתין לטלפון' },
  { k:'ui.evAdmStLink', lbl:'ניהול ← ערב אבות ובנים — מצב: שויך' },
  { k:'ui.evAdmStTk', lbl:'ניהול ← ערב אבות ובנים — מצב: כרטיס' },
  { k:'ui.evAdmApprove', lbl:'ניהול ← ערב אבות ובנים — אישור התקנה ידני' },
  { k:'ui.evAdmBy', lbl:'ניהול ← ערב אבות ובנים — אושר ידנית' },
  { k:'ui.evAdmContact', lbl:'ניהול ← ערב אבות ובנים — מותר ליצור קשר' },
  { k:'ui.evAdmFail', lbl:'ניהול ← ערב אבות ובנים — כישלון' },
  { k:'ui.evAdmReload', lbl:'ניהול ← ערב אבות ובנים — רענון' },
  { k:'ui.evAdmNoList', lbl:'ניהול ← ערב אבות ובנים — אין רישומים' },
  { k:'ui.evAdmLive', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: כותרת' },
  { k:'ui.evAdmLReg', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: נרשמו' },
  { k:'ui.evAdmLA', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: סיימו את עמוד א׳' },
  { k:'ui.evAdmLB', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: הגיעו לעמוד ב׳' },
  { k:'ui.evAdmLIns', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: התקינו' },
  { k:'ui.evAdmLTk', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: כרטיסים' },
  { k:'ui.evAdmLTime', lbl:'ניהול ← ערב אבות ובנים — מסך המצב: הזמן ({a} ממוצע, {m} חציון, בדקות)' },
  { k:'ui.evAdmIns', lbl:'ניהול ← ערב אבות ובנים — ברשימה: מותקן' },
  { k:'ui.evAdmWon', lbl:'ניהול ← ערב אבות ובנים — ברשימה: זכה' },
  { k:'ui.evAdmDraw', lbl:'ניהול ← ערב אבות ובנים — כפתור ההגרלה' },
  { k:'ui.evDrPool', lbl:'ההגרלה על המסך — מי בהגרלה' },
  { k:'ui.evDrReg', lbl:'ההגרלה על המסך — כל מי שנרשם, גם בלי כרטיס ({n} משפחות)' },
  { k:'ui.evDrIns', lbl:'ההגרלה על המסך — רק מי שהתקין ({n} כרטיסים)' },
  { k:'ui.evDrAll', lbl:'ההגרלה על המסך — כל המשתתפים ({n} כרטיסים)' },
  { k:'ui.evDrCnt', lbl:'ההגרלה על המסך — כמה זוכים' },
  { k:'ui.evDrGo', lbl:'ההגרלה על המסך — הכפתור הראשון' },
  { k:'ui.evDrNext', lbl:'ההגרלה על המסך — הזוכה הבא' },
  { k:'ui.evDrSpin', lbl:'ההגרלה על המסך — בזמן ההגרלה' },
  { k:'ui.evDrFam', lbl:'ההגרלה על המסך — שם הזוכה ({ln} = שם המשפחה)' },
  { k:'ui.evDrOf', lbl:'ההגרלה על המסך — זוכה כמה מתוך כמה ({i}, {n})' },
  { k:'ui.evDrNone', lbl:'ההגרלה על המסך — נגמרו הכרטיסים' },
  { k:'ui.evDrEnd', lbl:'ההגרלה על המסך — כל הזוכים הוגרלו' },
  { k:'ui.evDrClose', lbl:'ההגרלה על המסך — סגירה' },
  { k:'ui.hkTitle', lbl:'מדריך ההתקנה לבדו (hatkana) — כותרת' },
  { k:'ui.hkLead', lbl:'מדריך ההתקנה לבדו (hatkana) — השורה שמתחת' },
  { k:'ui.mkTitle', lbl:'מחיקת חשבון — הכותרת' },
  { k:'ui.mkLead', lbl:'מחיקת חשבון — ההסבר' },
  { k:'ui.mkName', lbl:'מחיקת חשבון — שדה השם' },
  { k:'ui.mkPhone', lbl:'מחיקת חשבון — שדה הטלפון' },
  { k:'ui.mkNote', lbl:'מחיקת חשבון — שדה ההערה' },
  { k:'ui.mkGo', lbl:'מחיקת חשבון — הכפתור' },
  { k:'ui.mkSending', lbl:'מחיקת חשבון — בזמן השליחה' },
  { k:'ui.mkNeed', lbl:'מחיקת חשבון — חסר שם/טלפון' },
  { k:'ui.mkOkH', lbl:'מחיקת חשבון — אחרי שליחה, כותרת' },
  { k:'ui.mkOkB', lbl:'מחיקת חשבון — אחרי שליחה' },
  { k:'ui.mkFail', lbl:'מחיקת חשבון — לא נשמר' },
  { k:'ui.mkRetry', lbl:'מחיקת חשבון — ניסיון חוזר' },
  { k:'ui.chnTitle', lbl:'חוברות חנוכה — הכותרת' },
  { k:'ui.chnSub', lbl:'חוברות חנוכה — השורה מתחת לכותרת' },
  { k:'ui.chnBookL', lbl:'חוברות חנוכה — הכיתוב מתחת לכריכת ספר הלימוד' },
  { k:'ui.chnBookP', lbl:'חוברות חנוכה — הכיתוב מתחת לכריכת חוברת התרגול' },
  { k:'ui.chnClsNum', lbl:'חוברות חנוכה — שדה: מספר הכיתה (כיתה שלא ברשימה)' },
  { k:'ui.chnStepG', lbl:'חוברות חנוכה — שלב 1: בחירת השכבה' },
  { k:'ui.chnStepC', lbl:'חוברות חנוכה — שלב 2: רשימת הכיתות והר"מים' },
  { k:'ui.chnChange', lbl:'חוברות חנוכה — חזרה לרשימת הכיתות אחרי בחירה' },
  { k:'ui.chnClsLine', lbl:'חוברות חנוכה — הכיתה מתחת לשם הרב ({cls})' },
  { k:'ui.chnClsStu', lbl:'חוברות חנוכה — מספר התלמידים בשורת הכיתה ({n})' },
  { k:'ui.chnSumX', lbl:'חוברות חנוכה — סיכום, כיתה בלי מספר תלמידים' },
  { k:'ui.chnSumXNo', lbl:'חוברות חנוכה — סיכום בלי תרגול, כיתה בלי מספר תלמידים' },
  { k:'ui.chnOkBX', lbl:'חוברות חנוכה — מה נשמר, כיתה בלי מספר תלמידים ({cls})' },
  { k:'ui.chnOkBXNo', lbl:'חוברות חנוכה — מה נשמר בלי תרגול, כיתה בלי מספר תלמידים ({cls})' },
  { k:'ui.chnAdmRamH', lbl:'ניהול ← חוברות חנוכה — כותרת רשימת הר"מים' },
  { k:'ui.chnAdmRamP', lbl:'ניהול ← חוברות חנוכה — הסבר להדבקת הר"מים' },
  { k:'ui.chnAdmRamSave', lbl:'ניהול ← חוברות חנוכה — שמירת רשימת הר"מים' },
  { k:'ui.chnAdmRamN', lbl:'ניהול ← חוברות חנוכה — אחרי שמירת הר"מים ({n})' },
  { k:'ui.chnAdmRamBad', lbl:'ניהול ← חוברות חנוכה — שמירת הר"מים נכשלה' },
  { k:'ui.chnAdmNoQ', lbl:'ניהול ← חוברות חנוכה — כיתות שהוזמנו בלי מספר תלמידים ({n})' },
  { k:'ui.chnAdmRowX', lbl:'ניהול ← חוברות חנוכה — שורת כיתה בלי כמות ({p})' },
  { k:'ui.chnAdmPrY', lbl:'ניהול ← חוברות חנוכה — עם תרגול' },
  { k:'ui.chnAdmPrN', lbl:'ניהול ← חוברות חנוכה — בלי תרגול' },
  { k:'ui.chnBooks', lbl:'חוברות חנוכה — שדה: כמות ספרי הלימוד' },
  { k:'ui.chnBooksHint', lbl:'חוברות חנוכה — מתחת לכמות, כשיש רשימה' },
  { k:'ui.chnBooksNone', lbl:'חוברות חנוכה — מתחת לכמות, כשאין רשימה' },
  { k:'ui.chnPrQ', lbl:'חוברות חנוכה — השאלה על חוברות התרגול' },
  { k:'ui.chnProdName', lbl:'חוברות חנוכה — שם החוברת בכרטיסי ההזמנה' },
  { k:'ui.chnPrSame', lbl:'חוברות חנוכה — מתחת ל"כן" לתרגול ({n})' },
  { k:'ui.chnYes', lbl:'חוברות חנוכה — כן' },
  { k:'ui.chnNo', lbl:'חוברות חנוכה — לא' },
  { k:'ui.chnPrNeed', lbl:'חוברות חנוכה — לא נבחר כן/לא' },
  { k:'ui.chnSum', lbl:'חוברות חנוכה — סיכום לפני השליחה ({b} {p})' },
  { k:'ui.chnSumNo', lbl:'חוברות חנוכה — סיכום לפני השליחה, בלי תרגול ({b})' },
  { k:'ui.chnDue', lbl:'חוברות חנוכה — אחריות להזמנה בזמן ({d})' },
  { k:'ui.chnGo', lbl:'חוברות חנוכה — כפתור השליחה' },
  { k:'ui.chnSending', lbl:'חוברות חנוכה — בזמן השליחה' },
  { k:'ui.chnOkH', lbl:'חוברות חנוכה — אישור הקליטה' },
  { k:'ui.chnOkB', lbl:'חוברות חנוכה — מה נשמר ({cls} {b} {p})' },
  { k:'ui.chnOkBNo', lbl:'חוברות חנוכה — מה נשמר, בלי תרגול ({cls} {b})' },
  { k:'ui.chnOkAsk', lbl:'חוברות חנוכה — אחרי שליחה לכיתה שכבר הוזמנה' },
  { k:'ui.chnFail', lbl:'חוברות חנוכה — השמירה לא אומתה' },
  { k:'ui.chnRetry', lbl:'חוברות חנוכה — ניסיון חוזר' },
  { k:'ui.chnClosed', lbl:'חוברות חנוכה — אחרי מועד הסגירה ({d})' },
  { k:'ui.chnLoad', lbl:'חוברות חנוכה — טעינת הכיתות' },
  { k:'ui.chnLoadErr', lbl:'חוברות חנוכה — הטעינה נכשלה' },
  { k:'ui.chnLoadRetry', lbl:'חוברות חנוכה — טעינה חוזרת' },
  { k:'ui.chnTestTag', lbl:'חוברות חנוכה — פס בקישור הבדיקה (tst=1)' },
  { k:'ui.moreChn', lbl:'ניהול ← עוד — חוברות חנוכה' },
  { k:'ui.chnAdmCloseH', lbl:'ניהול ← חוברות חנוכה — כותרת מועד הסגירה' },
  { k:'ui.chnAdmNone', lbl:'ניהול ← חוברות חנוכה — אין מועד (פתוח)' },
  { k:'ui.chnAdmOpenT', lbl:'ניהול ← חוברות חנוכה — פתוח ({d})' },
  { k:'ui.chnAdmClosedT', lbl:'ניהול ← חוברות חנוכה — נסגר ({d})' },
  { k:'ui.chnAdmSet', lbl:'ניהול ← חוברות חנוכה — כפתור שמירת המועד' },
  { k:'ui.chnAdmClear', lbl:'ניהול ← חוברות חנוכה — כפתור ביטול המועד' },
  { k:'ui.chnAdmLink', lbl:'ניהול ← חוברות חנוכה — הקישור לשליחה' },
  { k:'ui.chnAdmCopy', lbl:'ניהול ← חוברות חנוכה — העתקת הקישור' },
  { k:'ui.chnAdmCopied', lbl:'ניהול ← חוברות חנוכה — אחרי העתקה' },
  { k:'ui.chnAdmTot', lbl:'ניהול ← חוברות חנוכה — כותרת הסיכום' },
  { k:'ui.chnAdmTotB', lbl:'ניהול ← חוברות חנוכה — סך ספרי הלימוד' },
  { k:'ui.chnAdmTotP', lbl:'ניהול ← חוברות חנוכה — סך חוברות התרגול' },
  { k:'ui.chnAdmTotC', lbl:'ניהול ← חוברות חנוכה — מספר הכיתות שהזמינו' },
  { k:'ui.chnAdmRow', lbl:'ניהול ← חוברות חנוכה — הכמויות בשורה' },
  { k:'ui.chnAdmWho', lbl:'ניהול ← חוברות חנוכה — מבקש ומועד' },
  { k:'ui.chnAdmRepo', lbl:'ניהול ← חוברות חנוכה — המספר מהמאגר' },
  { k:'ui.chnAdmAskH', lbl:'ניהול ← חוברות חנוכה — כותרת הבקשות לבירור' },
  { k:'ui.chnAdmAct', lbl:'ניהול ← חוברות חנוכה — הבקשה לבירור תחליף את הפעילה' },
  { k:'ui.chnAdmOff', lbl:'ניהול ← חוברות חנוכה — ביטול הבקשה לבירור' },
  { k:'ui.chnAdmEmpty', lbl:'ניהול ← חוברות חנוכה — אין הזמנות' },
  { k:'ui.chnAdmHist', lbl:'ניהול ← חוברות חנוכה — היסטוריית הכמויות' },
  { k:'ui.chnAdmTst', lbl:'ניהול ← חוברות חנוכה — מתג הזמנות הבדיקה' },
  { k:'ui.hsBsd', lbl:'הצהרת יגדיל תורה — בס"ד בראש העמוד' },
  { k:'ui.hsTitle', lbl:'הצהרת יגדיל תורה — הכותרת' },
  { k:'ui.hsSub', lbl:'הצהרת יגדיל תורה — שורה מתחת לכותרת' },
  { k:'ui.hsName', lbl:'הצהרת יגדיל תורה — שדה: שם התלמיד' },
  { k:'ui.hsInst', lbl:'הצהרת יגדיל תורה — שדה: הישיבה' },
  { k:'ui.hsInstLapid', lbl:'הצהרת יגדיל תורה — הישיבה שמתמלאת כשנבחר שם' },
  { k:'ui.hsCls', lbl:'הצהרת יגדיל תורה — שדה: הכתה' },
  { k:'ui.hsPhone', lbl:'הצהרת יגדיל תורה — שדה: מספר הנייד' },
  { k:'ui.hsA', lbl:'הצהרת יגדיל תורה — סעיף א' },
  { k:'ui.hsB1', lbl:'הצהרת יגדיל תורה — סעיף ב (הראשון)' },
  { k:'ui.hsB2', lbl:'הצהרת יגדיל תורה — סעיף ב (השני)' },
  { k:'ui.hsC', lbl:'הצהרת יגדיל תורה — סעיף ג' },
  { k:'ui.hsD', lbl:'הצהרת יגדיל תורה — סעיף ד' },
  { k:'ui.hsMas', lbl:'הצהרת יגדיל תורה — שדות המסכתות (שישה)' },
  { k:'ui.hsTwo', lbl:'הצהרת יגדיל תורה — ההערה לפני רשימת הפרסים' },
  { k:'ui.hsPrzH', lbl:'הצהרת יגדיל תורה — שם האזור הנפתח' },
  { k:'ui.hsBook', lbl:'הצהרת יגדיל תורה — קישור לעמוד הספר ליד כל פרס' },
  { k:'ui.hsPrzNote', lbl:'הצהרת יגדיל תורה — ההערות בראש רשימת הפרסים (שורה לכל הערה)' },
  { k:'ui.hsPrz', lbl:'הצהרת יגדיל תורה — רשימת הפרסים (שורה לכל פריט; שורה שמתחילה ב"רשימה" — כותרת)' },
  { k:'ui.hsP1', lbl:'הצהרת יגדיל תורה — שדה: עדיפות ראשונה' },
  { k:'ui.hsP2', lbl:'הצהרת יגדיל תורה — שדה: עדיפות שניה' },
  { k:'ui.hsNamePick', lbl:'הצהרת יגדיל תורה — תפריט השמות: השורה הראשונה' },
  { k:'ui.hsLoading', lbl:'הצהרת יגדיל תורה — תפריט השמות בזמן הטעינה' },
  { k:'ui.hsDue', lbl:'הצהרת יגדיל תורה — בראש מסך בחירת הפרס: כמה פרסים מגיעים · {n}' },
  { k:'ui.hsDue1', lbl:'הצהרת יגדיל תורה — {n} כשמגיע פרס אחד' },
  { k:'ui.hsDue2', lbl:'הצהרת יגדיל תורה — {n} כשמגיעים שני פרסים' },
  { k:'ui.hsDueN', lbl:'הצהרת יגדיל תורה — {n} כשמגיעים יותר · {n}' },
  { k:'ui.hsPick', lbl:'הצהרת יגדיל תורה — תפריט הפרס: השורה הראשונה' },
  { k:'ui.hsAdd', lbl:'הצהרת יגדיל תורה — תפריט הפרט השני (צירוף)' },
  { k:'ui.hsAddNone', lbl:'הצהרת יגדיל תורה — בתפריט הפרט השני: בלי צירוף' },
  { k:'ui.hsMark', lbl:'הצהרת יגדיל תורה — מעל רשימת הפרסים: סימון העדיפות הראשונה' },
  { k:'ui.hsMark2', lbl:'הצהרת יגדיל תורה — מעל רשימת הפרסים: סימון העדיפות השניה' },
  { k:'ui.hsHalf', lbl:'הצהרת יגדיל תורה — נבחר חצי פרס, צריך להשלים' },
  { k:'ui.hsOver', lbl:'הצהרת יגדיל תורה — לחיצה על פריט שאינו מתאים לזכאות' },
  { k:'ui.hsChosen', lbl:'הצהרת יגדיל תורה — הפרס שנבחר · {n}' },
  { k:'ui.hsLeft', lbl:'הצהרת יגדיל תורה — מה נשאר לבחור · {n} כמה · {l} מאיזו רשימה' },
  { k:'ui.hsPickBtn', lbl:'הצהרת יגדיל תורה — הכפתור במקום הריק של העדיפות' },
  { k:'ui.hsChange', lbl:'הצהרת יגדיל תורה — שינוי פרס שנבחר' },
  { k:'ui.hsBack', lbl:'הצהרת יגדיל תורה — חזרה ממסך הבחירה' },
  { k:'ui.hsDueHalf', lbl:'הצהרת יגדיל תורה — {n} כשנשאר חצי פרס' },
  { k:'ui.hsLearnH', lbl:'הצהרת יגדיל תורה — בתיבה שלפני הפרסים: הכותרת מעל המסכתות שלמד' },
  { k:'ui.hsDueH', lbl:'הצהרת יגדיל תורה — בתיבה שלפני הפרסים: הכותרת מעל מספר הפרסים' },
  { k:'ui.hsPickH', lbl:'הצהרת יגדיל תורה — הכותרת מעל שני מקומות הבחירה' },
  { k:'ui.hsSig', lbl:'הצהרת יגדיל תורה — שדה: חתימת התלמיד' },
  { k:'ui.hsSigHelp', lbl:'הצהרת יגדיל תורה — שורת העזרה מתחת לחתימה' },
  { k:'ui.hsSend', lbl:'הצהרת יגדיל תורה — כפתור השליחה' },
  { k:'ui.hsSending', lbl:'הצהרת יגדיל תורה — הכפתור בזמן השליחה' },
  { k:'ui.hsFail', lbl:'הצהרת יגדיל תורה — השמירה לא אומתה' },
  { k:'ui.hsRetry', lbl:'הצהרת יגדיל תורה — כפתור הניסיון החוזר' },
  { k:'ui.hsOk', lbl:'הצהרת יגדיל תורה — מסך ההצלחה' },
  { k:'ui.aldlUpH', lbl:'ניהול ← הדף ← עלונים — כותרת הטופס' },
  { k:'ui.aldlUpOnly', lbl:'ניהול ← הדף ← עלונים — הערה ליד הכותרת' },
  { k:'ui.aldlMas', lbl:'ניהול ← עלונים — שדה המסכת' },
  { k:'ui.aldlDaf', lbl:'ניהול ← עלונים — שדה הדף' },
  { k:'ui.aldlTitle', lbl:'ניהול ← עלונים — שדה הכותרת' },
  { k:'ui.aldlTitleTpl', lbl:'ניהול ← עלונים — כותרת ברירת מחדל · {mas} {daf}' },
  { k:'ui.aldlFile', lbl:'ניהול ← עלונים — שדה הקובץ' },
  { k:'ui.aldlPick', lbl:'ניהול ← עלונים — בחירת קובץ' },
  { k:'ui.aldlRepick', lbl:'ניהול ← עלונים — החלפת הקובץ שנבחר' },
  { k:'ui.aldlOpenChk', lbl:'ניהול ← עלונים — פתיחת הקובץ מהמכשיר' },
  { k:'ui.aldlPub', lbl:'ניהול ← עלונים — כפתור הפרסום' },
  { k:'ui.aldlPubNote', lbl:'ניהול ← עלונים — מתחת לכפתור הפרסום' },
  { k:'ui.aldlPubbing', lbl:'ניהול ← עלונים — בזמן השמירה' },
  { k:'ui.aldlPubOk', lbl:'ניהול ← עלונים — הפרסום הצליח' },
  { k:'ui.aldlLink', lbl:'ניהול ← עלונים — שדה קישור לקובץ בדרייב' },
  { k:'ui.aldlUpd', lbl:'ניהול ← עלונים — כפתור עדכון ליד עלון שפורסם' },
  { k:'ui.aldlUpdH', lbl:'ניהול ← עלונים — כותרת הטופס בעדכון · {t} הכותרת' },
  { k:'ui.aldlUpdNo', lbl:'ניהול ← עלונים — ביטול העדכון' },
  { k:'ui.aldlUpdOk', lbl:'ניהול ← עלונים — העדכון הצליח' },
  { k:'ui.aldlPubErr', lbl:'ניהול ← עלונים — הפרסום נכשל · {why} הסיבה' },
  { k:'ui.aldlPubUnk', lbl:'ניהול ← עלונים — אין אישור מהשרת' },
  { k:'ui.aldlNotPdf', lbl:'ניהול ← עלונים — הקובץ שנבחר אינו PDF' },
  { k:'ui.aldlNeed', lbl:'ניהול ← עלונים — שדה חסר' },
  { k:'ui.aldlListH', lbl:'ניהול ← עלונים — כותרת הרשימה' },
  { k:'ui.aldlStOk', lbl:'ניהול ← עלונים — מצב: פורסם' },
  { k:'ui.aldlStErr', lbl:'ניהול ← עלונים — מצב: שגיאה' },
  { k:'ui.aldlStRep', lbl:'ניהול ← עלונים — מצב: גרסה שהוחלפה מהדרייב' },
  { k:'ui.aldlDrvOk', lbl:'ניהול ← עלונים — שורת החיבור לדרייב ({d} = מועד הבדיקה)' },
  { k:'ui.aldlDrvBad', lbl:'ניהול ← עלונים — החיבור לדרייב נכשל ({why} = הסיבה)' },
  { k:'ui.aldlNone', lbl:'ניהול ← עלונים — הרשימה ריקה' },
  { k:'ui.aldlTy', lbl:'ניהול ← עלונים — שדה הסוג' },
  { k:'ui.aldlTyPick', lbl:'ניהול ← עלונים — הסוג לפני בחירה' },
  { k:'ui.aldlNeedTy', lbl:'ניהול ← עלונים — לא נבחר סוג' },
  { k:'ui.aldlLast', lbl:'ניהול ← עלונים — עלון אחרון שנקלט · {mas} {daf} {d}' },
  { k:'ui.aldlLastT', lbl:'ניהול ← עלונים — עלון אחרון שנקלט, בלי מסכת ודף · {t} {d}' },
  { k:'ui.aldlStPend', lbl:'ניהול ← עלונים — מצב: דורש סיווג' },
  { k:'ui.aldlStFix', lbl:'ניהול ← עלונים — מצב: שם הקובץ לא זוהה' },
  { k:'ui.aldlStHid', lbl:'ניהול ← עלונים — מצב: מוסתר' },
  { k:'ui.aldlHide', lbl:'ניהול ← עלונים — כפתור הסתרה' },
  { k:'ui.aldlUnhide', lbl:'ניהול ← עלונים — כפתור החזרה' },
  { k:'ui.aldlCls', lbl:'ניהול ← עלונים — לפני כפתורי הסיווג' },
  { k:'ui.aldlActFail', lbl:'ניהול ← עלונים — פעולה שנכשלה · {why}' },
  { k:'ui.ovAgo0', lbl:'ישיבות — סקירה — היום' },
  { k:'ui.ovAgo1', lbl:'ישיבות — סקירה — אתמול' },
  { k:'ui.ovAgoN', lbl:'ישיבות — סקירה — לפני כמה ימים · {n}' },
  { k:'ui.ovLastNote', lbl:'ישיבות — סקירה — מה נאמר בפעם האחרונה · {t}' },
  { k:'ui.ovAnsY', lbl:'ישיבות — סקירה — כפתור אחרי שיחה: ענה' },
  { k:'ui.ovAnsN', lbl:'ישיבות — סקירה — כפתור אחרי שיחה: לא ענה' },
  { k:'ui.ovNoteL', lbl:'ישיבות — סקירה — שדה מה נאמר' },
  { k:'ui.ovNoteSave', lbl:'ישיבות — סקירה — שמירת מה נאמר' },
  { k:'ui.ovNoteSkip', lbl:'ישיבות — סקירה — סגירה בלי הערה' },
  { k:'ui.ovCallFail', lbl:'ישיבות — סקירה — רישום שיחה נכשל' },
  { k:'ui.ovByH', lbl:'ישיבות — קישור מלא — שאלת השם' },
  { k:'ui.ovBySub', lbl:'ישיבות — קישור מלא — הסבר השם' },
  { k:'ui.ovByGo', lbl:'ישיבות — קישור מלא — אישור השם' },
  { k:'ui.ovFullH', lbl:'ניהול ← ישיבות — כותרת הקישור המלא' },
  { k:'ui.ovFullSub', lbl:'ניהול ← ישיבות — הסבר הקישור המלא' },
  { k:'ui.ovFullMake', lbl:'ניהול ← ישיבות — יצירת הקישור המלא' },
  { k:'ui.ovFullCopy', lbl:'ניהול ← ישיבות — העתקת הקישור המלא' },
  { k:'ui.ovFullNew', lbl:'ניהול ← ישיבות — החלפת הקישור המלא' },
  { k:'ui.ovAdmSheet', lbl:'ניהול ← ישיבות — פתיחת טבלת הסקירה' },
  { k:'ui.ovAdmSheetAsk', lbl:'ניהול ← ישיבות — הדבקת קישור לטבלה' },
  { k:'ui.ovAdmSheetBtn', lbl:'ניהול ← ישיבות — כפתור חיבור הטבלה' },
  { k:'ui.ovAdmSheetBusy', lbl:'ניהול ← ישיבות — חיבור הטבלה בתהליך' },
  { k:'ui.ovDiag', lbl:'ניהול ← ישיבות — אבחון חיבור שנכשל · {t}' },
  { k:'ui.ovRepSug', lbl:'ניהול ← ישיבות — הצעה מדיווח ראש החטיבה · {n}' },
  { k:'ui.ovRepOk', lbl:'ניהול ← ישיבות — אישור ההצעה' },
  { k:'ui.ovSrc', lbl:'ניהול ← ישיבות — הערת מקור · {t}' },
  { k:'ui.ovMissing', lbl:'ניהול ← ישיבות — מוסד שחסר בטבלה · {t}' },
  { k:'ui.ovMissingAdd', lbl:'ניהול ← ישיבות — הוספת מוסד לטבלה' },
  { k:'ui.ovUnmatched', lbl:'ניהול ← ישיבות — שורה בטבלה בלי מוסד · {t}' },
  { k:'ui.ovAsk', lbl:'ניהול ← ישיבות — לבירור: כמה מאושרים לאותו תפקיד' },
  { k:'ui.ovAskRow', lbl:'ניהול ← ישיבות — לבירור, שורה · {t} ישיבה {r} תפקיד {n} שמות' },
  { k:'ui.ovAskNow', lbl:'ניהול ← ישיבות — לבירור, מי בטבלה עכשיו · {c}' },
  { k:'ui.ovNav', lbl:'ניהול ← ישיבה — הכרטיסיות למעלה' },
  { k:'ui.ovProcH', lbl:'ניהול ← ישיבות — מוקד השיחות המקופל' },
  { k:'ui.yshTabOv',    lbl:'ניהול ← ישיבות — כרטיסייה: הסקירה' },
  { k:'ui.yshTabCalls', lbl:'ניהול ← ישיבות — כרטיסייה: מוקד השיחות' },
  { k:'ui.yshTabCo',    lbl:'ניהול ← ישיבות — כרטיסייה: הרכזים' },
  { k:'ui.yshTabMsg',   lbl:'ניהול ← ישיבות — כרטיסייה: מסר לישיבות' },
  { k:'ui.yshTools',    lbl:'ניהול ← ישיבות — סקירה — כניסה לכלים (המוקד הישן)' },
  { k:'ui.yshToolsBack',lbl:'ניהול ← ישיבות — כלים — חזרה לסקירה' },
  { k:'ui.kzGw', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: שיעור שבועי - השם המלא' },
  { k:'ui.kzGc', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: לימוד בכיתות - השם המלא' },
  { k:'ui.kzGa', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: התקנת האפליקציה - השם המלא' },
  { k:'ui.kzGd', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: אבות ובנים - השם המלא' },
  { k:'ui.kzGwS', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: שיעור שבועי - בקיצור ברשימה' },
  { k:'ui.kzGcS', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: לימוד בכיתות - בקיצור ברשימה' },
  { k:'ui.kzGaS', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: התקנת האפליקציה - בקיצור ברשימה' },
  { k:'ui.kzGdS', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד: אבות ובנים - בקיצור ברשימה' },
  { k:'ui.kzStOn', lbl:'ניהול ← ישיבות ← מוקד שיחות — מצב יעד: פעיל' },
  { k:'ui.kzStGo', lbl:'ניהול ← ישיבות ← מוקד שיחות — מצב יעד: בתהליך' },
  { k:'ui.kzStNo', lbl:'ניהול ← ישיבות ← מוקד שיחות — מצב יעד: לא עובד' },
  { k:'ui.kzStNa', lbl:'ניהול ← ישיבות ← מוקד שיחות — מצב יעד: לא רלוונטי' },
  { k:'ui.kzStNone', lbl:'ניהול ← ישיבות ← מוקד שיחות — מצב יעד: עוד לא הוחלט' },
  { k:'ui.kzStepsw', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד שיעור שבועי - הצעדים (כל שורה צעד)', ml:1 },
  { k:'ui.kzStepsc', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד לימוד בכיתות - הצעדים (כל שורה צעד)', ml:1 },
  { k:'ui.kzStepsa', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד התקנת האפליקציה - הצעדים (כל שורה צעד)', ml:1 },
  { k:'ui.kzStepsd', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד אבות ובנים - הצעדים (כל שורה צעד)', ml:1 },
  { k:'ui.kzWhy', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד - שדה ההערה' },
  { k:'ui.kzWhyNo', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד - שדה הנימוק כשסומן "לא עובד" או "לא רלוונטי"' },
  { k:'ui.kzAi', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד שמולא מהנתונים ועוד לא אושר' },
  { k:'ui.kzAiOk', lbl:'ניהול ← ישיבות ← מוקד שיחות — יעד שמולא מהנתונים - כפתור האישור' },
  { k:'ui.kzPlay', lbl:'ניהול ← ישיבות ← מוקד שיחות — הכפתור שפותח את סבב השיחות' },
  { k:'ui.kzPlayN', lbl:'ניהול ← ישיבות ← מוקד שיחות — כמה מוסדות בתור · {n}' },
  { k:'ui.kzSendBtn', lbl:'ניהול ← ישיבות ← מוקד שיחות — הכפתור שפותח את סבב השליחה לרכזים' },
  { k:'ui.kzSum', lbl:'ניהול ← ישיבות ← מוקד שיחות — שורת הסיכום · {n} מוסדות {u} יעדים {d} לחזור' },
  { k:'ui.kzRndFrom', lbl:'ניהול ← ישיבות ← מוקד שיחות — מתי התחיל הסבב · {d}' },
  { k:'ui.kzNewRnd', lbl:'ניהול ← ישיבות ← מוקד שיחות — פתיחת סבב חדש (כולם חוזרים לתור)' },
  { k:'ui.kzRndNew', lbl:'ניהול ← ישיבות ← מוקד שיחות — הודעה אחרי פתיחת סבב חדש' },
  { k:'ui.kzRefresh', lbl:'ניהול ← ישיבות ← מוקד שיחות — רענון הנתונים' },
  { k:'ui.kzLoading', lbl:'ניהול ← ישיבות ← מוקד שיחות — בזמן הטעינה' },
  { k:'ui.kzFiltAll', lbl:'ניהול ← ישיבות ← מוקד שיחות — סינון: הכול' },
  { k:'ui.kzFiltNeed', lbl:'ניהול ← ישיבות ← מוקד שיחות — סינון: יש יעד שלא הוחלט' },
  { k:'ui.kzFiltDue', lbl:'ניהול ← ישיבות ← מוקד שיחות — סינון: מי שנקבע לחזור אליו' },
  { k:'ui.kzNoContact', lbl:'ניהול ← ישיבות ← מוקד שיחות — אין קשר רשום' },
  { k:'ui.kzLastRow', lbl:'ניהול ← ישיבות ← מוקד שיחות — קשר אחרון · {t} מתי {res} תוצאה {name} עם מי' },
  { k:'ui.kzLastNote', lbl:'ניהול ← ישיבות ← מוקד שיחות — מה נאמר בפעם האחרונה · {t}' },
  { k:'ui.kzResYes', lbl:'ניהול ← ישיבות ← מוקד שיחות — תוצאת שיחה: ענה' },
  { k:'ui.kzResNo', lbl:'ניהול ← ישיבות ← מוקד שיחות — תוצאת שיחה: לא ענה' },
  { k:'ui.kzDialed', lbl:'ניהול ← ישיבות ← מוקד שיחות — קשר בלי תוצאה רשומה' },
  { k:'ui.kzWa', lbl:'ניהול ← ישיבות ← מוקד שיחות — כפתור וואטסאפ / קשר בוואטסאפ' },
  { k:'ui.kzDial', lbl:'ניהול ← ישיבות ← מוקד שיחות — כפתור חיוג' },
  { k:'ui.kzBackTag', lbl:'ניהול ← ישיבות ← מוקד שיחות — תגית לחזור · {d}' },
  { k:'ui.kzBackH', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - כותרת "לחזור אליו"' },
  { k:'ui.kzBackSet', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - פתיחת קביעת תזכורת' },
  { k:'ui.kzBackWhy', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - בעניין' },
  { k:'ui.kzBackToday', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - היום' },
  { k:'ui.kzBackTmrw', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - מחר' },
  { k:'ui.kzYesterday', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - אתמול' },
  { k:'ui.kzDayOf', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - תאריך · {d}' },
  { k:'ui.kzBack2', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - בעוד יומיים' },
  { k:'ui.kzBackWeek', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - בעוד שבוע' },
  { k:'ui.kzBackDate', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - בחירת תאריך' },
  { k:'ui.kzBackTime', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - שעה (לבחור לפני היום)' },
  { k:'ui.kzBackCancel', lbl:'ניהול ← ישיבות ← מוקד שיחות — תזכורת - ביטול' },
  { k:'ui.kzBackOk', lbl:'ניהול ← ישיבות ← מוקד שיחות — הודעה אחרי קביעת תזכורת · {d}' },
  { k:'ui.kzClose', lbl:'ניהול ← ישיבות ← מוקד שיחות — סגירה' },
  { k:'ui.kzBackList', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - חזרה לרשימה' },
  { k:'ui.kzPplH', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - כותרת אנשי הקשר' },
  { k:'ui.kzNoPpl', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - אין אנשי קשר' },
  { k:'ui.kzNoPhone', lbl:'ניהול ← ישיבות ← מוקד שיחות — איש קשר בלי טלפון' },
  { k:'ui.kzRolePc', lbl:'ניהול ← ישיבות ← מוקד שיחות — תפקיד: רכז' },
  { k:'ui.kzRolePr', lbl:'ניהול ← ישיבות ← מוקד שיחות — תפקיד: ראש ישיבה' },
  { k:'ui.kzRolePh', lbl:'ניהול ← ישיבות ← מוקד שיחות — תפקיד: ראש חטיבה' },
  { k:'ui.kzPicH', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - כותרת תמונת המצב' },
  { k:'ui.kzPicApp', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - לומדים באפליקציה' },
  { k:'ui.kzPicReg', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - כמה נרשמו · {n}' },
  { k:'ui.kzPicSt', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - סימוני הצוות' },
  { k:'ui.kzPicStN', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - שמות העמדות · {t}' },
  { k:'ui.kzPicNoSt', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - אין סימוני צוות' },
  { k:'ui.kzPicNote', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - משפט הסיכום מהסקירה · {t}' },
  { k:'ui.kzPicNone', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - אין נתונים' },
  { k:'ui.kzPicWeeks', lbl:'ניהול ← ישיבות ← מוקד שיחות — תמונת מצב - הסבר העמודות' },
  { k:'ui.kzHintSt', lbl:'ניהול ← ישיבות ← מוקד שיחות — רמז ליעדי שיעור וכיתות · {n}' },
  { k:'ui.kzHintA', lbl:'ניהול ← ישיבות ← מוקד שיחות — רמז ליעד האפליקציה · {n} {p}' },
  { k:'ui.kzHintD', lbl:'ניהול ← ישיבות ← מוקד שיחות — רמז ליעד אבות ובנים · {n} {a}' },
  { k:'ui.kzGoalsH', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - כותרת היעדים' },
  { k:'ui.kzHistH', lbl:'ניהול ← ישיבות ← מוקד שיחות — כרטיס מוסד - כותרת השיחות האחרונות' },
  { k:'ui.kzPos', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - מיקום · {i} {n}' },
  { k:'ui.kzPosDue', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - זו חזרה לפי תזכורת' },
  { k:'ui.kzPrev', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - למוסד הקודם' },
  { k:'ui.kzExit', lbl:'ניהול ← ישיבות ← מוקד שיחות — יציאה מהסבב' },
  { k:'ui.kzNext', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - סגירה ומעבר' },
  { k:'ui.kzNextLast', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - סגירה במוסד האחרון' },
  { k:'ui.kzNotePh', lbl:'ניהול ← ישיבות ← מוקד שיחות — פס השיחה - שדה מה נאמר' },
  { k:'ui.kzEmpty', lbl:'ניהול ← ישיבות ← מוקד שיחות — אין מוסדות בתור' },
  { k:'ui.kzDone', lbl:'ניהול ← ישיבות ← מוקד שיחות — סוף הסבב' },
  { k:'ui.kzStopMsg', lbl:'ניהול ← ישיבות ← מוקד שיחות — יציאה באמצע הסבב' },
  { k:'ui.kzDueFirst', lbl:'ניהול ← ישיבות ← מוקד שיחות — בפתיחת הסבב כשיש תזכורות · {n}' },
  { k:'ui.kzDueBox', lbl:'ניהול ← ישיבות ← מוקד שיחות — בכרטיס של חזרה לפי תזכורת · {d}' },
  { k:'ui.kzDueLate', lbl:'ניהול ← ישיבות ← מוקד שיחות — כשהתזכורת כבר עברה' },
  { k:'ui.kzDueWhy', lbl:'ניהול ← ישיבות ← מוקד שיחות — בעניין · {t}' },
  { k:'ui.kzSendH', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - כותרת' },
  { k:'ui.kzSendMsg', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - הנוסח · {name} הרכז {inst} המוסד', ml:1 },
  { k:'ui.kzSendLbl', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - מעל הנוסח' },
  { k:'ui.kzSendOpen', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - פתיחת וואטסאפ' },
  { k:'ui.kzSendAgain', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - פתיחה חוזרת' },
  { k:'ui.kzSendSkip', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - דילוג' },
  { k:'ui.kzSendNext', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - לבא' },
  { k:'ui.kzSendPos', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - מיקום · {i} {n}' },
  { k:'ui.kzSendNone', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - אין למי' },
  { k:'ui.kzSendDone', lbl:'ניהול ← ישיבות ← מוקד שיחות — סבב השליחה - סוף' },
  { k:'ui.kzSaveFail', lbl:'ניהול ← ישיבות ← מוקד שיחות — שמירה שנכשלה · {t}' },
  { k:'ui.ovJnlBtn',    lbl:'סקירה — כפתור תיעוד שיחה' },
  { k:'ui.ovJnlPh',     lbl:'סקירה — תיעוד שיחה — רמז בשדה' },
  { k:'ui.ovJnlHist',   lbl:'סקירה — היסטוריית התיעוד · {n}' },
  { k:'ui.ovStgL',      lbl:'סקירה — מצב השתתפות (בכרטיס ובעדכון)' },
  { k:'ui.rndH',        lbl:'סקירה — סבבים: כותרת' },
  { k:'ui.rndAdd',      lbl:'סקירה — סבבים: יצירת סבב' },
  { k:'ui.rndNamePh',   lbl:'סקירה — סבבים: רמז בשם' },
  { k:'ui.rndSave',     lbl:'סקירה — סבבים: שמירה' },
  { k:'ui.rndCancel',   lbl:'סקירה — סבבים: ביטול' },
  { k:'ui.rndDel',      lbl:'סקירה — סבבים: הסרה (קורא מסך) · {t}' },
  { k:'ui.msgNoList',   lbl:'מסר לישיבות — כשהרשימה לא נטענה' },
  { k:'ui.msgLoad',     lbl:'מסר לישיבות — טעינה מהגיליון' },
  { k:'ui.msgPeek',     lbl:'מסר לישיבות — תצוגה מקדימה לישיבה' },
  { k:'ui.msgSend',     lbl:'מסר לישיבות — כפתור שליחה' },
  { k:'ui.msgSent',     lbl:'מסר לישיבות — אחרי שליחה' },
  { k:'ui.coNone',      lbl:'ניהול ← ישיבות ← רכזים — כשאין רכז מאושר' },
  { k:'ui.ovYshN', lbl:'ניהול ← ישיבות — שורת הסנכרון · {n} {c}' },
  { k:'ui.admHeroSplit', lbl:'מסך הניהול — מה המספר הגדול סופר · {sys} {ext}' },
  { k:'ui.admHeroOv', lbl:'מסך הניהול — מה המספר הגדול סופר (כמו בסקירה) · {a} {b}' },
  { k:'ui.admBar', lbl:'מסך הניהול — הפס "סימנו" · {n} {all} {daf}' },
  { k:'ui.admNoWay', lbl:'מסך הניהול — מתחת למשבצות · {n}' },
  { k:'ui.yrReg',      lbl:'מוקד שיחות — תגית: נרשמו באפליקציה' },
  { k:'ui.yrAccOk',    lbl:'מוקד שיחות — תגית: אזור אישי אושר' },
  { k:'ui.yrAccWait',  lbl:'מוקד שיחות — תגית: ממתין לאימות' },
  { k:'ui.yrBoard',    lbl:'מוקד שיחות — כפתור הלוח של הישיבה' },
  { k:'ui.yrRound',    lbl:'מוקד שיחות — סימון הסבב' },
  { k:'ui.taskCoord',  lbl:'מוקד שיחות — משימה: יש רכז לתוכנית' },
  { k:'ui.taskRm',     lbl:'מוקד שיחות — משימה: הוצג לר"מים' },
  { k:'ui.taskKids',   lbl:'מוקד שיחות — משימה: נשלח לתלמידים' },
  { k:'ui.tmpH',       lbl:'מוקד שיחות — כותרת הסימונים הזמניים' },
  { k:'ui.tmpAdd',     lbl:'מוקד שיחות — הוספת סימון זמני' },
  { k:'ui.tmpAsk',     lbl:'מוקד שיחות — השאלה בהוספת סימון' },
  { k:'ui.tmpDropAsk', lbl:'מוקד שיחות — מחיקת סימון · {t}' },
  { k:'ui.tmpOptQ',    lbl:'מוקד שיחות — סימון חדש: מתג אפשרויות' },
  { k:'ui.tmpOptSub',  lbl:'מוקד שיחות — סימון חדש: מתחת למתג' },
  { k:'ui.tmpOptPh',   lbl:'מוקד שיחות — סימון חדש: רמז בשדה אפשרות' },
  { k:'ui.tmpOptAdd',  lbl:'מוקד שיחות — סימון חדש: הוספת אפשרות' },
  { k:'ui.tmpSave',    lbl:'מוקד שיחות — סימון חדש: שמירה' },
  { k:'ui.tmpCancel',  lbl:'מוקד שיחות — סימון חדש: ביטול' },
  { k:'ui.yrTasks',    lbl:'מוקד שיחות — נקודות המשימות (קורא מסך) · {n} {of}' },
  { k:'ui.yshBigH',    lbl:'מוקד שיחות — התמונה הכללית המקופלת' },
  { k:'ui.callNext',   lbl:'תיק ישיבה — הצעד הבא' },
  { k:'ui.callNextPh', lbl:'תיק ישיבה — רמז בשדה הצעד הבא' },
  { k:'ui.callDue',    lbl:'תיק ישיבה — תזכיר לי ב' },
  { k:'ui.callDueTxt', lbl:'תזכורת לשיחה בלי צעד הבא' },
  { k:'ui.kishBtn',    lbl:'מוקד שיחות — הכפתור לשליחת דף הקישורים' },
  { k:'ui.kishTexts',  lbl:'מוקד שיחות — המעבר לנוסחים' },
  { k:'ui.parH',       lbl:'התקנה ← הורים שלא חוברו — כותרת · {n}' },
  { k:'ui.parSub',     lbl:'התקנה ← הורים שלא חוברו — הסבר' },
  { k:'ui.parLinkMsg', lbl:'התקנה ← הורים שלא חוברו — ההודעה (ברירת מחדל) · {name}', ml:1 },
  { k:'ui.parName',    lbl:'התקנה ← הורים שלא חוברו — מתחת להודעה' },
  { k:'ui.parGo',      lbl:'התקנה ← הורים שלא חוברו — כפתור השליחה · {n}' },
  { k:'ui.parBusy',    lbl:'התקנה ← הורים שלא חוברו — בזמן שליחה' },
  { k:'ui.parNoPush',  lbl:'התקנה ← הורים שלא חוברו — בלי התראות · {n}' },
  { k:'ui.parHasPush', lbl:'התקנה ← הורים שלא חוברו — ✉ (קורא מסך)' },
  { k:'ui.parAsk',     lbl:'התקנה ← הורים שלא חוברו — השאלה לפני שליחה · {n}' },
  { k:'ui.parOk',      lbl:'התקנה ← הורים שלא חוברו — אחרי שליחה · {n}' },
  { k:'ui.parBad',     lbl:'התקנה ← הורים שלא חוברו — כשחלק לא יצא · {m}' },
  { k:'ui.parNoAns',   lbl:'התקנה ← הורים שלא חוברו — אין תשובה' },
  { k:'ui.pairDup',    lbl:'הגרלה — לימוד שדווח כמה פעמים · {n}' },
  { k:'ui.ppRep',      lbl:'הגרלה ← התמונה — כותרת: מה דווח' },
  { k:'ui.ppRows',     lbl:'הגרלה ← התמונה — שורות מול לימודים שונים' },
  { k:'ui.ppKids',     lbl:'הגרלה ← התמונה — תלמידים שונים' },
  { k:'ui.ppOk',       lbl:'הגרלה ← התמונה — אישור ההורה' },
  { k:'ui.ppBy',       lbl:'הגרלה ← התמונה — מי דיווח' },
  { k:'ui.ppBoard',    lbl:'הגרלה ← התמונה — כותרת: מה רואים בלוח' },
  { k:'ui.ppWithPar',  lbl:'הגרלה ← התמונה — תלמידים עם הורה רשום' },
  { k:'ui.ppWithParL', lbl:'הגרלה ← התמונה — מהם סימנו לימוד' },
  { k:'ui.ppNotRep',   lbl:'הגרלה ← התמונה — למדו ולא דיווחו' },
  { k:'ui.ppNoRos',    lbl:'הגרלה ← התמונה — כשהרשימה לא נטענה' },
  { k:'ui.ppSus',      lbl:'הגרלה ← התמונה — כותרת: לבדיקה' },
  { k:'ui.ppSusPar',   lbl:'הגרלה ← התמונה — רק ההורה דיווח' },
  { k:'ui.ppSuk',      lbl:'הגרלה ← התמונה — כותרת: מבצע לפיד' },
  { k:'ui.ppSukN',     lbl:'הגרלה ← התמונה — תלמידי לפיד במבצע' },
  { k:'ui.kishWa',     lbl:'מוקד שיחות — ההודעה עם דף הקישורים · {url}', ml:1 },
  { k:'ui.dkUpImg',    lbl:'מסך הדף — כפתור העלאת תמונה' },
  { k:'ui.dkUpPdf',    lbl:'מסך הדף — כפתור העלאת PDF' },
  { k:'ui.dkPdfH',     lbl:'מסך הדף — כותרת השקפים שנחתכו מ-PDF' },
  { k:'ui.dkUpBusy',   lbl:'מסך הדף — הכפתור הצהוב בזמן השליחה' },
  { k:'ui.dkUpPart',   lbl:'מסך הדף — חלק מהשקפים לא הגיעו · {n} {miss}', ml:1 },
  { k:'ui.dkUpBlind',  lbl:'מסך הדף — אי אפשר לבדוק מול GitHub כרגע', ml:1 },
  { k:'ui.dkAddRest',  lbl:'מסך הדף — הוספת כל השקפים שבתיקייה · {n}' },
  { k:'ui.dkOpenH',    lbl:'מסך הדף — כותרת פתיחת הדף' },
  { k:'ui.dkIsOpen',   lbl:'מסך הדף — כשהדף כבר פתוח · {daf}' },
  { k:'ui.dkClose',    lbl:'מסך הדף — סגירת הדף' },
  { k:'ui.dkNotifyQ',  lbl:'מסך הדף — למי ההתראה' },
  { k:'ui.dkNotifyW',  lbl:'מסך הדף — רק למי שביקש' },
  { k:'ui.dkNotifyA',  lbl:'מסך הדף — לכל התלמידים' },
  { k:'ui.dkNotifyW2', lbl:'מסך הדף — מתחת למתג "לכל התלמידים"' },
  { k:'ui.dkLocked',   lbl:'מסך הדף — מתחת למתג, כשהדף נעול' },
  { k:'ui.dkOpenGo',   lbl:'מסך הדף — כפתור הפתיחה · {daf}' },
  { g:'מסך הניהול — לשוניות, מוסד, התקנה והתראות' },
  { k:'ui.admTStu', lbl:'לשונית — התלמידים' },
  { k:'ui.dupTab', lbl:'התלמידים — לשונית הכפילויות' },
  { k:'ui.parTab', lbl:'התלמידים — לשונית ההורים' },
  { k:'ui.parStH', lbl:'הורים — כותרת' },
  { k:'ui.parReg', lbl:'הורים — רשומים' },
  { k:'ui.parLink', lbl:'הורים — מחוברים לבן' },
  { k:'ui.parLrn', lbl:'הורים — למדו בטלפון שלהם' },
  { k:'ui.parGave', lbl:'הורים — נתנו כרטיס' },
  { k:'ui.parKids', lbl:'הורים — בנים שקיבלו כרטיס' },
  { k:'ui.parWkH', lbl:'הורים — כותרת "לפי שבוע"' },
  { k:'ui.parWk', lbl:'הורים — שם השבוע · {w}' },
  { k:'ui.parWkRow', lbl:'הורים — שורת שבוע · {p} {k}' },
  { k:'ui.parNone', lbl:'הורים — אין עדיין כרטיסים' },
  { k:'ui.parWait', lbl:'הורים — בקשות שממתינות לאישור' },
  { k:'ui.parWkWait', lbl:'הורים — ממתינות בשבוע/בישיבה · {q}' },
  { k:'ui.parInstH', lbl:'הורים — כותרת "לפי ישיבה"' },
  { k:'ui.parInstRow', lbl:'הורים — שורת ישיבה · {r} {p} {k}' },
  { k:'ui.parNoInst', lbl:'הורים — הורה בלי ישיבה' },
  { k:'ui.parPushH', lbl:'הורים — כותרת ההתראה להורים שחסרים להם כרטיסים' },
  { k:'ui.parPushN', lbl:'הורים — כמה יקבלו · {n}' },
  { k:'ui.parPushT', lbl:'ההתראה להורים — הכותרת' },
  { k:'ui.parPushB', lbl:'ההתראה להורים — הטקסט', ml:1 },
  { k:'ui.parPushGo', lbl:'הורים — כפתור השליחה · {n}' },
  { k:'ui.parPushOk', lbl:'הורים — נשלח · {n}' },
  { k:'ui.parPushFail', lbl:'הורים — השליחה נכשלה' },
  { k:'ui.parPushTo', lbl:'ההתראה להורים — "למי" ביומן ההודעות' },
  { k:'ui.parNkH', lbl:'הורים — כותרת ההתראה להורים שלא כתבו את שם הבן' },
  { k:'ui.parNkN', lbl:'הורים בלי שם הבן — כמה יקבלו · {n}' },
  { k:'ui.parNkT', lbl:'ההתראה להורים בלי שם הבן — הכותרת' },
  { k:'ui.parNkB', lbl:'ההתראה להורים בלי שם הבן — הטקסט', ml:1 },
  { k:'ui.parNkTo', lbl:'ההתראה להורים בלי שם הבן — "למי" ביומן ההודעות' },
  { k:'ui.parFail', lbl:'הורים — קריאה נכשלה' },
  { k:'ui.pmgTab', lbl:'הודעות להורים — שם הלשונית וכותרת המסך' },
  { k:'ui.pmgCnt', lbl:'הודעות להורים — המונה · {x} {y}' },
  { k:'ui.pmgSearch', lbl:'הודעות להורים — חיפוש' },
  { k:'ui.pmgFN', lbl:'הודעות להורים — סינון "לא נשלח"' },
  { k:'ui.pmgFS', lbl:'הודעות להורים — סינון "נשלח"' },
  { k:'ui.pmgFX', lbl:'הודעות להורים — סינון "חסר פרט"' },
  { k:'ui.pmgTplL', lbl:'הודעות להורים — "נוסח:" לפני השורה הראשונה' },
  { k:'ui.pmgTplEd', lbl:'הודעות להורים — קישור "עריכה" לנוסח' },
  { k:'ui.pmgTplName', lbl:'הודעות להורים — עריכה: שם הנוסח' },
  { k:'ui.pmgTplHelp', lbl:'הודעות להורים — עריכה: הסבר הסימנים' },
  { k:'ui.pmgTplSave', lbl:'הודעות להורים — עריכה: שמירה' },
  { k:'ui.pmgTplUse', lbl:'הודעות להורים — נוסח שמור: כפתור "שימוש"' },
  { k:'ui.pmgTplDef', lbl:'הודעות להורים — סימון "ברירת מחדל" ליד הנוסח הקבוע' },
  { k:'ui.pmgTplOk', lbl:'הודעות להורים — הנוסח נשמר' },
  { k:'ui.pmgDefName', lbl:'הודעות להורים — שם נוסח ברירת המחדל' },
  { k:'ui.pmgTokPar', lbl:'הודעות להורים — הסימן בנוסח שמוחלף בשם ההורה' },
  { k:'ui.pmgTokKid', lbl:'הודעות להורים — הסימן בנוסח שמוחלף בשם הבן' },
  { k:'ui.pmgAnd', lbl:'הודעות להורים — מחבר בין שמות בנים ("ו")' },
  { k:'ui.pmgNoKidW', lbl:'הודעות להורים — במקום שם הבן, כשחסר (שליחה בנוסח בלי שם בן)' },
  { k:'ui.pmgKid', lbl:'הודעות להורים — שם הבן בשורה · {k}' },
  { k:'ui.pmgSentAt', lbl:'הודעות להורים — נשלח מתי · {t}' },
  { k:'ui.pmgLrn', lbl:'הודעות להורים — פרטים: מתי למד עם הבן · {d}' },
  { k:'ui.pmgNoTel', lbl:'הודעות להורים — אין טלפון' },
  { k:'ui.pmgBadTel', lbl:'הודעות להורים — טלפון לא תקין' },
  { k:'ui.pmgNoPar', lbl:'הודעות להורים — חסר שם הורה' },
  { k:'ui.pmgNoKid', lbl:'הודעות להורים — חסר שם בן' },
  { k:'ui.pmgWa', lbl:'הודעות להורים — כפתור "שליחה בוואטסאפ"' },
  { k:'ui.pmgCopy', lbl:'הודעות להורים — כפתור "העתקה"' },
  { k:'ui.pmgCopied', lbl:'הודעות להורים — הועתק' },
  { k:'ui.pmgAgain', lbl:'הודעות להורים — כפתור "שליחה שוב"' },
  { k:'ui.pmgUndo', lbl:'הודעות להורים — כפתור "ביטול סימון"' },
  { k:'ui.pmgKidAdd', lbl:'הודעות להורים — כפתור "להשלים שם"' },
  { k:'ui.pmgKidPh', lbl:'הודעות להורים — השלמת שם: רמז בשדה' },
  { k:'ui.pmgKidSave', lbl:'הודעות להורים — השלמת שם: שמירה' },
  { k:'ui.pmgNoKidGo', lbl:'הודעות להורים — כפתור "שליחה בנוסח בלי שם בן"' },
  { k:'ui.pmgSaveFail', lbl:'הודעות להורים — השמירה בגיליון נכשלה' },
  { k:'ui.pmgNone', lbl:'הודעות להורים — אין ברשימה' },
  { k:'ui.pmgAllOn', lbl:'הודעות להורים — "הצג הכל" (גם הורים עם התראות)' },
  { k:'ui.pmgAllOff', lbl:'הודעות להורים — חזרה לרק הורים בלי התראות' },
  { k:'ui.pmgPushH', lbl:'הודעות להורים — תצוגה מקדימה של ההתראה: כותרת' },
  { k:'ui.pmgPushP', lbl:'הודעות להורים — תצוגה מקדימה של ההתראה: הסבר' },
  { k:'ui.pmgPushN', lbl:'הודעות להורים — תצוגה מקדימה: כמה הורים · {n}' },
  { k:'ui.pmgPushAll', lbl:'הודעות להורים — תצוגה מקדימה: פתיחת כל ההתראות' },
  { k:'ui.pmgPushT', lbl:'ההתראה האישית להורים — הכותרת ({שם המשפחה}; {שם} = שם ההורה)' },
  { k:'ui.pmgTokFam', lbl:'ההתראה האישית — הסימן שמוחלף בשם המשפחה' },
  { k:'ui.pmgFamPhr', lbl:'ההתראה האישית — הצירוף שמתחלף כשאין שם משפחה' },
  { k:'ui.pmgFamNone', lbl:'ההתראה האישית — במקומו, כשאין שם משפחה' },
  { k:'ui.pmgPushB', lbl:'ההתראה האישית להורים — התוכן הקצר ({הבן} = שם הבן)', ml:1 },
  { k:'ui.pmgPushF', lbl:'ההודעה להורים — הנוסח המלא: נפתח בלחיצה על ההתראה, וגם הנוסח לוואטסאפ', ml:1 },
  { k:'ui.pmgTokKid2', lbl:'ההתראה האישית להורים — הסימן שמוחלף בשם הבן ({הבן})' },
  { k:'ui.pmgPushFull', lbl:'ההתראה האישית — תצוגה מקדימה: "בלחיצה על ההתראה:"' },
  { k:'ui.pmgPushGo', lbl:'ההתראה האישית — כפתור השליחה · {n}' },
  { k:'ui.pmgPushOk', lbl:'ההתראה האישית — יצאה לשליחה · {n}' },
  { k:'ui.pmgPushFail', lbl:'ההתראה האישית — לא יצאה' },
  { k:'ui.pmgPushSent', lbl:'ההתראה האישית — הנוסח הזה כבר נשלח · {t}' },
  { k:'ui.pmgPushTo', lbl:'ההתראה האישית — "למי" ביומן ההודעות · {n}' },
  { k:'ui.parLsH', lbl:'הורים בשמות — כותרת' },
  { k:'ui.parLsAll', lbl:'הורים בשמות — סינון "כולם"' },
  { k:'ui.parLsMiss', lbl:'הורים בשמות — סינון "למדו ולא נתנו"' },
  { k:'ui.parLsGave', lbl:'הורים בשמות — סינון "נתנו השבוע"' },
  { k:'ui.parLsNoKid', lbl:'הורים בשמות — "לא חוברו לבן"' },
  { k:'ui.parLsLrn', lbl:'הורים בשמות — למד את הדף של השבוע' },
  { k:'ui.parLsDafs', lbl:'הורים בשמות — כמה דפים · {n}' },
  { k:'ui.parLsTk', lbl:'הורים בשמות — כמה כרטיסים נתן · {n}' },
  { k:'ui.parLsKidOk', lbl:'הורים בשמות — הבן קיבל כרטיס · {k}' },
  { k:'ui.parLsKidWait', lbl:'הורים בשמות — הבן ביקש וממתין · {k}' },
  { k:'ui.parLsKidNo', lbl:'הורים בשמות — הבן עוד לא קיבל · {k}' },
  { k:'ui.parLsKidL', lbl:'הורים בשמות — הבן למד את הדף' },
  { k:'ui.parLsDecl', lbl:'הורים בשמות — שם מהטופס, לא חובר · {k}' },
  { k:'ui.parLsNone', lbl:'הורים בשמות — אין ברשימה' },
  { k:'ui.parLpH', lbl:'התראה למי שלמד ולא נתן — כותרת' },
  { k:'ui.parLpT', lbl:'התראה למי שלמד ולא נתן — כותרת ההתראה' },
  { k:'ui.parLpB', lbl:'התראה למי שלמד ולא נתן — הטקסט', ml:1 },
  { k:'ui.parLpGo', lbl:'התראה למי שלמד ולא נתן — כפתור · {n}' },
  { k:'ui.parLpTo', lbl:'התראה למי שלמד ולא נתן — "למי" ביומן ההודעות' },
  { k:'ui.dupH', lbl:'כפילויות — כותרת' },
  { k:'ui.dupP', lbl:'כפילויות — הסבר מתחת לכותרת' },
  { k:'ui.dupLoad', lbl:'כפילויות — בזמן הבדיקה' },
  { k:'ui.dupFail', lbl:'כפילויות — הקריאה נכשלה' },
  { k:'ui.dupRetry', lbl:'כפילויות — כפתור "לנסות שוב"' },
  { k:'ui.dupNone', lbl:'כפילויות — אין מה להכריע' },
  { k:'ui.dupAuto', lbl:'כפילויות — כמה אוחדו לבד · {n}' },
  { k:'ui.dupN', lbl:'כפילויות — כמה זוגות להכרעה · {n}' },
  { k:'ui.dupMore', lbl:'כפילויות — יותר מ-400 · {n}' },
  { k:'ui.dupWhyPh', lbl:'כפילויות — הסיבה: אותו טלפון' },
  { k:'ui.dupWhyNm', lbl:'כפילויות — הסיבה: שם דומה' },
  { k:'ui.dupWhyLn', lbl:'כפילויות — הסיבה: רק שם המשפחה' },
  { k:'ui.dupApp', lbl:'כפילויות — תלמיד שנרשם באפליקציה' },
  { k:'ui.dupAtt', lbl:'כפילויות — תלמיד שמופיע רק בנוכחות' },
  { k:'ui.dupPh', lbl:'כפילויות — ארבע ספרות הטלפון · {p}' },
  { k:'ui.dupGo', lbl:'כפילויות — כפתור האיחוד' },
  { k:'ui.dupNo', lbl:'כפילויות — כפתור "לא אותו"' },
  { k:'ui.dupAsk', lbl:'כפילויות — שאלת האישור · {a} {b}' },
  { k:'ui.dupBad', lbl:'כפילויות — האיחוד לא נשמר' },
  { k:'ui.dupWa', lbl:'ניהול — כפתור וואטסאפ לתלמיד (כפילויות, השולחנות של חבר מביא חבר, פרסים)' },
  { k:'ui.admTitle', lbl:'מסך הניהול — הכותרת' },
  { k:'ui.admHeroAll', lbl:'מסך הניהול — השורה מתחת למספר, כשנבחרו כל המוסדות' },
  { k:'ui.repGrpH',    lbl:'הגדרות — "דווחו" כלומדים בחבורה: כותרת' },
  { k:'ui.repGrpP',    lbl:'הגדרות — "דווחו" כלומדים בחבורה: הסבר', ml:1 },
  { k:'ui.repGrpRow',  lbl:'הגדרות — "דווחו" כלומדים בחבורה: שם המתג' },
  { k:'ui.repGrpOn',   lbl:'הגדרות — "דווחו" כלומדים בחבורה: דלוק' },
  { k:'ui.repGrpOff',  lbl:'הגדרות — "דווחו" כלומדים בחבורה: כבוי' },
  { k:'ui.waysAllH',   lbl:'הגדרות — דרכי הלימוד בהרשמה: כותרת' },
  { k:'ui.waysAllP',   lbl:'הגדרות — דרכי הלימוד בהרשמה: הסבר', ml:1 },
  { k:'ui.waysAllRow', lbl:'הגדרות — דרכי הלימוד בהרשמה: שם המתג' },
  { k:'ui.waysAllOn',  lbl:'הגדרות — דרכי הלימוד בהרשמה: דלוק' },
  { k:'ui.waysAllOff', lbl:'הגדרות — דרכי הלימוד בהרשמה: כבוי' },
  { k:'ui.admMasAll',  lbl:'מסך הניהול — הסינון לפי מסכת: "הכל"' },
  { k:'ui.admStudio', lbl:'מסך הניהול — הקישור לסטודיו' },
  { k:'ui.admDecks',  lbl:'מסך הניהול — הקיצור לעורך המצגות' },
  { k:'ui.admToApp', lbl:'מסך הניהול — חזרה לאפליקציה' },
  { k:'ui.admAsStu', lbl:'ניהול — הכפתור לבית שלי כתלמיד' },
  { k:'ui.admBackAdm', lbl:'בית התלמיד — חזרה לניהול (רק למי שהגיע משם)' },
  { k:'ui.admVer', lbl:'מסך הניהול — "גרסה" לפני המספר' },
  { k:'ui.admTSetup', lbl:'לשונית — התקנה' },
  { k:'ui.admTPush', lbl:'לשונית — התראות' },
  { k:'ui.admAll', lbl:'בורר המוסד — כל המוסדות' },
  { k:'ui.admInstQ', lbl:'בורר המוסד — שדה החיפוש' },
  { k:'ui.admNoInst', lbl:'בורר המוסד — מי שלא שויך' },
  { k:'ui.admRefresh', lbl:'כפתור הרענון (לקורא מסך)' },
  { k:'ui.admRefreshing', lbl:'כפתור הרענון בזמן טעינה' },
  { k:'ui.admUpd', lbl:'"עודכן" לפני הזמן' },
  { k:'ui.pplGot', lbl:'ניהול ← ישיבה — תגית המשתתפים (נרשם או דווח בנוכחות) · {n}' },
  { k:'ui.pplEst', lbl:'ניהול ← ישיבה — תגית ההערכה של ראש החטיבה · {n}' },
  { k:'ui.pplRos', lbl:'ניהול ← ישיבות — תגית: יש רשימת תלמידים לנוכחות · {n}' },
  { k:'ui.pplRosNo', lbl:'ניהול ← ישיבות — תגית: אין רשימת תלמידים לנוכחות' },
  { k:'ui.pplSelf', lbl:'ניהול ← פירוק המשתתפים — נרשמו בעצמם · {n}' },
  { k:'ui.pplAtt', lbl:'ניהול ← פירוק המשתתפים — דווחו בנוכחות ולא נרשמו · {n}' },
  { k:'ui.pplAmb', lbl:'ניהול ← פירוק המשתתפים — דיווחים שלא הוכרעו · {n}' },
  { k:'ui.pplStale', lbl:'ניהול ← המשתתפים — הרענון נכשל · {t} מתי חושב' },
  { k:'ui.admNeedsT', lbl:'התקנה — כותרת "דורש טיפול"' },
  { k:'ui.admNeedsNone', lbl:'התקנה — כשאין מה לטפל' },
  { k:'ui.admAutoN', lbl:'התקנה — כמה הוסרו אוטומטית · {n}' },
  { k:'ui.admAutoDef', lbl:'התקנה — ההגדרה של "השלים הכול"' },
  { k:'ui.stReg', lbl:'התקנה — אריח המשתתפים (כולל נוכחות בלי הרשמה)' },
  { k:'ui.stPush', lbl:'התקנה — אריח "אישרו התראות"' },
  { k:'ui.stStuck', lbl:'התקנה — אריח "תקועים עכשיו" (לחיץ)' },
  { k:'ui.stToday', lbl:'התקנה — אריח "הצטרפו היום"' },
  { k:'ui.stHelpT', lbl:'התקנה — כותרת רשימת העזרה' },
  { k:'ui.stNone', lbl:'התקנה — כשאין מי שצריך עזרה (אחרי ✓)' },
  { k:'ui.stWait', lbl:'התקנה — רשימת העזרה בזמן טעינה' },
  { k:'ui.stWa', lbl:'התקנה — כפתור וואטסאפ ברשימת העזרה' },
  { k:'ui.stAnsNo', lbl:'התקנה — רשימת העזרה: התלמיד ענה שעדיין לא הסתדר' },
  { k:'ui.stSaOk', lbl:'התקנה — רשימת העזרה: נפתח מהאפליקציה המותקנת' },
  { k:'ui.stDone', lbl:'התקנה — כפתור "טופל"' },
  { k:'ui.stBusy', lbl:'התקנה — "טופל" בזמן שמירה' },
  { k:'ui.stNoNum', lbl:'התקנה — כשאין מספר טלפון תקין' },
  { k:'ui.stShowDone', lbl:'התקנה — להראות גם את מי שטופל · {n}' },
  { k:'ui.stHideDone', lbl:'התקנה — חזרה לממתינים בלבד' },
  { k:'ui.funT', lbl:'התקנה — כותרת המשפך' },
  { k:'ui.funAll', lbl:'משפך — מסנן "הכול"' },
  { k:'ui.funNone', lbl:'משפך — כשעוד לא נקרא' },
  { k:'ui.funSa', lbl:'משפך — הערה: ההמרה רק על סשנים בדפדפן · {n}' },
  { k:'ui.funOpen', lbl:'משפך — שלב "נפתחו"' },
  { k:'ui.funGo', lbl:'משפך — שלב "אני מצטרף"' },
  { k:'ui.funForm', lbl:'משפך — שלב "טופס"' },
  { k:'ui.funJoin', lbl:'משפך — שלב "נרשמו"' },
  { k:'ui.funPush', lbl:'משפך — שלב "התראות"' },
  { k:'ui.stResT', lbl:'התקנה — כותרת "מחקר" (מקופל)' },
  { k:'ui.resErr', lbl:'מחקר — שגיאות בטופס' },
  { k:'ui.resInst', lbl:'מחקר — לפי ישיבה' },
  { k:'ui.resDay', lbl:'מחקר — לפי יום' },
  { k:'ui.resRow', lbl:'מחקר — שורה: נכנסו ונרשמו · {o} {j}' },
  { k:'ui.resFoot', lbl:'מחקר — מאיזה תאריך נספר ומתי נקרא · {d} {t}' },
  { k:'ui.whyT', lbl:'התקנה — כותרת "למה נופלים"' },
  { k:'ui.whyN', lbl:'למה נופלים — מספר מי שלא השלים' },
  { k:'ui.whyWa', lbl:'למה נופלים — אחוז בדפדפן של וואטסאפ' },
  { k:'ui.whyBip', lbl:'למה נופלים — אחוז שהוצעה להם התקנה' },
  { k:'ui.whySec', lbl:'למה נופלים — זמן חציוני בשלב האחרון' },
  { k:'ui.whyLast', lbl:'למה נופלים — השלב האחרון' },
  { k:'ui.whyBr', lbl:'למה נופלים — דפדפן' },
  { k:'ui.whyOs', lbl:'למה נופלים — מערכת הפעלה' },
  { k:'ui.whyPerm', lbl:'למה נופלים — תשובה לבקשת ההתראות' },
  { k:'ui.whyInst', lbl:'למה נופלים — תשובה להצעת ההתקנה' },
  { k:'ui.whyErr', lbl:'למה נופלים — שגיאות' },
  { k:'ui.whyNone', lbl:'כשאין עדיין נתונים' },
  { k:'ui.unknown', lbl:'"לא ידוע"' },
  { k:'ui.permOk', lbl:'בקשת התראות — אושרה' },
  { k:'ui.permNo', lbl:'בקשת התראות — נדחתה' },
  { k:'ui.permX', lbl:'בקשת התראות — נסגרה בלי תשובה' },
  { k:'ui.permUns', lbl:'בקשת התראות — לא נתמכת במכשיר' },
  { k:'ui.permNot', lbl:'בקשת התראות — לא נשאלו' },
  { k:'ui.instOk', lbl:'הצעת התקנה — אושרה' },
  { k:'ui.instNo', lbl:'הצעת התקנה — נדחתה' },
  { k:'ui.st_open', lbl:'שלב — נפתח' },
  { k:'ui.st_app', lbl:'שלב — נפתח מהאפליקציה' },
  { k:'ui.st_s1', lbl:'שלב — לחץ "אני מצטרף"' },
  { k:'ui.st_s2', lbl:'שלב — פרטים' },
  { k:'ui.st_s3', lbl:'שלב — דרך לימוד' },
  { k:'ui.st_join', lbl:'שלב — נרשם' },
  { k:'ui.st_s4', lbl:'שלב — מסך ההתראות' },
  { k:'ui.st_push', lbl:'שלב — אישר התראות' },
  { k:'ui.st_help', lbl:'שלב — ביקש עזרה' },
  { k:'ui.scT', lbl:'זמן בכל מסך — כותרת' },
  { k:'ui.scN', lbl:'זמן בכל מסך — כמה כניסות נספרו · {n}' },
  { k:'ui.scTyp', lbl:'זמן בכל מסך — מתחת לזמן (חציון)' },
  { k:'ui.scGot', lbl:'זמן בכל מסך — כמה הגיעו למסך · {n}' },
  { k:'ui.scLost', lbl:'זמן בכל מסך — כמה נפלו במסך · {n}' },
  { k:'ui.scAfter', lbl:'זמן בכל מסך — אחרי כמה זמן נפלו · {t}' },
  { k:'ui.scNoLost', lbl:'זמן בכל מסך — אף אחד לא נפל במסך' },
  { k:'ui.scSide', lbl:'זמן בכל מסך — כותרת המסכים שמחוץ למסלול' },
  { k:'ui.scFoot', lbl:'זמן בכל מסך — הסבר בתחתית' },
  { k:'ui.trT', lbl:'מסלולי כניסה — כותרת' },
  { k:'ui.trN', lbl:'מסלולי כניסה — מספר הכניסות' },
  { k:'ui.trJoin', lbl:'מסלולי כניסה — לחצו "אני מצטרף"' },
  { k:'ui.trReg', lbl:'מסלולי כניסה — נרשמו' },
  { k:'ui.trAvg', lbl:'מסלולי כניסה — זמן ממוצע עד יציאה (של מי שלא נרשם)' },
  { k:'ui.trScr', lbl:'מסלולי כניסה — כמה הגיעו לכל מסך' },
  { k:'ui.trExit', lbl:'מסלולי כניסה — המסך האחרון של מי שלא נרשם' },
  { k:'ui.trToday', lbl:'מסלולי כניסה — סינון "היום"' },
  { k:'ui.trAll', lbl:'מסלולי כניסה — סינון "כל התקופה"' },
  { k:'ui.trMore', lbl:'מסלולי כניסה — כפתור "עוד"' },
  { k:'ui.trLoad', lbl:'מסלולי כניסה — כפתור טעינה' },
  { k:'ui.trLast', lbl:'מסלולי כניסה — סימון המסך האחרון' },
  { k:'ui.trDad', lbl:'מסלולי כניסה — הורה' },
  { k:'ui.trNone', lbl:'מסלולי כניסה — כשאין נתונים' },
  { k:'ui.trFail', lbl:'מסלולי כניסה — כשהקריאה נכשלה' },
  { k:'ui.trs_land', lbl:'מסך — עמוד הפתיחה' },
  { k:'ui.trs_intro', lbl:'מסך — ההדגמה המתנגנת' },
  { k:'ui.trs_form', lbl:'מסך — הטופס הרציף' },
  { k:'ui.trs_pre', lbl:'מסך — מסך ההתקנה הישן של אייפון' },
  { k:'ui.trs_w0', lbl:'מסך — מסע בלי שלב' },
  { k:'ui.trs_w1', lbl:'מסך — שלב 1 התקנה' },
  { k:'ui.trs_w2', lbl:'מסך — שלב 2 פרטים' },
  { k:'ui.trs_w3', lbl:'מסך — שלב 3 דרך לימוד' },
  { k:'ui.trs_w4', lbl:'מסך — שלב 4 התראות' },
  { k:'ui.trs_w8', lbl:'מסך — עריכת פרטים' },
  { k:'ui.trs_w9', lbl:'מסך — בקשת עזרה' },
  { k:'ui.trs_done', lbl:'מסך — מסך הסיום' },
  { k:'ui.trc_hero_go', lbl:'כפתור — אני מצטרף' },
  { k:'ui.trc_wa', lbl:'כפתור — קישור וואטסאפ' },
  { k:'ui.trc_chrome', lbl:'כפתור — מעבר לכרום / ספארי' },
  { k:'ui.trc_wz_skip', lbl:'כפתור — "לא מצליח להתקין"' },
  { k:'ui.trc_wz_hlp_go', lbl:'כפתור — שליחת בקשת עזרה' },
  { k:'ui.trc_wz_hlp_back', lbl:'כפתור — חזרה מבקשת עזרה' },
  { k:'ui.trc_wz_inst', lbl:'כפתור — התקנה' },
  { k:'ui.trc_wz_gu_again', lbl:'כפתור — הדגמת ההתקנה שוב' },
  { k:'ui.trc_wz_next', lbl:'כפתור — המשך' },
  { k:'ui.trc_wz_note', lbl:'כפתור — הפעלת התראות' },
  { k:'ui.trc_wz_learn', lbl:'כפתור — ללימוד' },
  { k:'ui.trc_go', lbl:'כפתור — שליחת הטופס' },
  { k:'ui.trc_intro_skip', lbl:'כפתור — דילוג על ההדגמה' },
  { k:'ui.trc_bip', lbl:'אירוע — הדפדפן הציע התקנה' },
  { k:'ui.trc_inst_accepted', lbl:'אירוע — אישר התקנה' },
  { k:'ui.trc_inst_dismissed', lbl:'אירוע — סירב להתקנה' },
  { k:'ui.trc_perm_granted', lbl:'אירוע — אישר התראות' },
  { k:'ui.trc_perm_denied', lbl:'אירוע — חסם התראות' },
  { k:'ui.trc_perm_dismissed', lbl:'אירוע — סגר את בקשת ההתראות' },
  { k:'ui.trc_perm_unsupported', lbl:'אירוע — המכשיר אינו תומך בהתראות' },
  { k:'ui.trc_err', lbl:'אירוע — שגיאה בטופס' },
  { k:'ui.trc_jserr', lbl:'אירוע — שגיאת קוד' },
  { k:'ui.trc_join', lbl:'אירוע — נרשם' },
  { k:'ui.trc_out', lbl:'אירוע — הדף הוסתר (עבר לאפליקציה אחרת)' },
  { k:'ui.trc_back', lbl:'אירוע — חזר לדף' },
  { k:'ui.trc_tel', lbl:'כפתור — חיוג' },
  { k:'ui.trc_btn', lbl:'כפתור אחר' },
  { k:'ui.trc_link', lbl:'קישור אחר' },
  { k:'ui.trd_ios', lbl:'מכשיר — אייפון' },
  { k:'ui.trd_and', lbl:'מכשיר — אנדרואיד' },
  { k:'ui.trd_pc', lbl:'מכשיר — מחשב' },
  { k:'ui.trw_app', lbl:'איפה — האפליקציה המותקנת' },
  { k:'ui.trw_web', lbl:'איפה — דפדפן' },
  { k:'ui.trw_inapp', lbl:'איפה — בתוך וואטסאפ או אפליקציה אחרת' },
  { k:'ui.pStateT', lbl:'התראות — כותרת מצב המנויים' },
  { k:'ui.pOn', lbl:'התראות — מנוי פעיל' },
  { k:'ui.pGone', lbl:'התראות — מנוי שפג' },
  { k:'ui.pBlocked', lbl:'התראות — חסם התראות' },
  { k:'ui.pNone', lbl:'התראות — לא נרשם להתראות' },
  { k:'ui.pBrT', lbl:'התראות — כותרת הדפדפנים' },
  { k:'ui.pLastT', lbl:'התראות — כותרת ההודעות האחרונות' },
  { k:'ui.pSent', lbl:'התראות — נשלחו (משבצת)' },
  { k:'ui.pRecv', lbl:'התראות — התקבלו בשירות ההתראות (משבצת)' },
  { k:'ui.pOpen', lbl:'התראות — נפתחו (משבצת, רק כשיש נתון)' },
  { k:'ui.pRecvH', lbl:'התראות — ההסבר מה "התקבלו" אומר', ml:1 },
  { k:'ui.pRowSent', lbl:'התראות — בשורת הודעה: נשלחה · {n}' },
  { k:'ui.pRowRecv', lbl:'התראות — בשורת הודעה: התקבלה בשירות · {n}' },
  { k:'ui.pRowOpen', lbl:'התראות — בשורת הודעה: נפתחה · {n}' },
  { k:'ui.pBad', lbl:'התראות — תקלה' },
  { k:'ui.pLive', lbl:'התראות — שורת "זמן אמת"' },
  { k:'ui.sayLate', lbl:'מתחת לכפתור השליחה — כמה זמן לוקח להודעה להגיע' },
  { k:'ui.uT', lbl:'שימוש בשירות — כותרת הכרטיס' },
  { k:'ui.uWeek', lbl:'שימוש בשירות — משבצת: הודעות השבוע' },
  { k:'ui.uMonth', lbl:'שימוש בשירות — משבצת: הודעות ב-30 יום' },
  { k:'ui.uSenders', lbl:'שימוש בשירות — משבצת: שולחים פעילים' },
  { k:'ui.uReach', lbl:'שימוש בשירות — משבצת: מכשירים שקיבלו' },
  { k:'ui.uWeeksT', lbl:'שימוש בשירות — כותרת הגרף לפי שבוע' },
  { k:'ui.uWkNow', lbl:'שימוש בשירות — עמודת השבוע הנוכחי' },
  { k:'ui.uInstT', lbl:'שימוש בשירות — כותרת "לפי ישיבה"' },
  { k:'ui.uColWho', lbl:'שימוש בשירות — טבלת הישיבות: עמודת שולחים' },
  { k:'ui.uColWk', lbl:'שימוש בשירות — טבלת הישיבות: עמודת השבוע' },
  { k:'ui.uColMo', lbl:'שימוש בשירות — טבלת הישיבות: עמודת 30 יום' },
  { k:'ui.uAll', lbl:'שימוש בשירות — הודעה לכל הישיבות' },
  { k:'ui.uRecentT', lbl:'שימוש בשירות — כותרת "מי שלח מה"' },
  { k:'ui.uTo', lbl:'שימוש בשירות — לכמה מכשירים הגיעה · {n}' },
  { k:'ui.uStOk', lbl:'שימוש בשירות — סטטוס: נשלח' },
  { k:'ui.uStPart', lbl:'שימוש בשירות — סטטוס: חלקי' },
  { k:'ui.uStBad', lbl:'שימוש בשירות — סטטוס: נכשל' },
  { k:'ui.uStNone', lbl:'שימוש בשירות — סטטוס: אין נמענים' },
  { k:'ui.uStWait', lbl:'שימוש בשירות — סטטוס: בשליחה' },
  { k:'ui.uPriv', lbl:'שימוש בשירות — שורת הפרטיות בתחתית' },
  { k:'ui.subList',    lbl:'התלמידים שלי — רשימה' },
  { k:'ui.subSend',    lbl:'התלמידים שלי — שליחה' },
  { k:'ui.moreBack',   lbl:'חזרה לרשימת "עוד"' },
  { k:'ui.moreGDaf',   lbl:'עוד — קבוצה: הדף' },
  { k:'ui.moreGOrd',   lbl:'עוד — קבוצה: גמרות' },
  { k:'ui.moreGRaf',   lbl:'עוד — קבוצה: הגרלה' },
  { k:'ui.moreGSet',   lbl:'עוד — קבוצה: קישורים והגדרות' },
  { k:'ui.moreGAdv',   lbl:'עוד — קבוצה: מתקדם (סגורה)' },
  { k:'ui.moreGPrz',   lbl:'כלים — קבוצה: הגרלות ופרסים' },
  { k:'ui.moreGStu',   lbl:'כלים — קבוצה: תלמידים ולימוד' },
  { k:'ui.moreGLap',   lbl:'כלים — קבוצה: ישיבת לפיד' },
  { k:'ui.moreGSea',   lbl:'כלים — קבוצה: אירועים עונתיים (נפתחת בלחיצה)' },
  { k:'ui.rafTabRaf',  lbl:'ניהול ← הגרלה — לשונית: הגרלות' },
  { k:'ui.rafTabHnk',  lbl:'ניהול ← הגרלה — לשונית: מבצע חנוכה (רק בזמן המבצע)' },
  { k:'ui.rafTabX',  lbl:'ניהול ← הגרלה — לשונית: הגרלה מיוחדת (אחרונה, בצבע משלה)' },
  { k:'ui.rafXH', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כותרת' },
  { k:'ui.rafXP', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: הסבר' },
  { k:'ui.rafXByL', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: על מי: לפי מה שלמדו' },
  { k:'ui.rafXMas', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: איזו מסכת' },
  { k:'ui.rafXMasAll', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: שתי המסכתות' },
  { k:'ui.rafXMasT', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: תענית' },
  { k:'ui.rafXMasM', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מגילה' },
  { k:'ui.rafXDafs', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: אילו דפים' },
  { k:'ui.rafXDafAny', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כל דף' },
  { k:'ui.rafXDafSome', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: דפים מסוימים' },
  { k:'ui.rafXWhen', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מתי למדו' },
  { k:'ui.rafXFrom', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מתאריך' },
  { k:'ui.rafXTo', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: עד תאריך' },
  { k:'ui.rafXMore', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: עוד אפשרויות (מקופל)' },
  { k:'ui.rafXInst', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מוסדות' },
  { k:'ui.rafXPer', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: זוכה בכל מוסד' },
  { k:'ui.rafXGr', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: שכבות' },
  { k:'ui.rafXMin', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מינימום דפים' },
  { k:'ui.rafXW', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: סיכויים' },
  { k:'ui.rafXWEq', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: סיכויים שווים' },
  { k:'ui.rafXWDaf', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כרטיס לכל דף' },
  { k:'ui.rafXDad', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כרטיס אבא' },
  { k:'ui.rafXOut', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: מי בחוץ' },
  { k:'ui.rafXXd', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: בחוץ: זכו על הדפים' },
  { k:'ui.rafXXw', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: בחוץ: זכו השבוע' },
  { k:'ui.rafXXa', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: בחוץ: זכו אי פעם' },
  { k:'ui.rafXCnt', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כפתור הספירה' },
  { k:'ui.rafXCntR', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: תוצאת הספירה · {n} {x}' },
  { k:'ui.rafXGo', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כפתור ההגרלה' },
  { k:'ui.rafXPendP', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: יש הגרלה שממתינה' },
  { k:'ui.rafXPendGo', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כפתור להגרלה שממתינה' },
  { k:'ui.rafXPH', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: אחרי הפרסום: התראה למשתתפים — כותרת' },
  { k:'ui.rafXPP', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: אחרי הפרסום: התראה למשתתפים — הסבר' },
  { k:'ui.rafXPT', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: התראה למשתתפים — כותרת ברירת מחדל' },
  { k:'ui.rafXPB', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: התראה למשתתפים — טקסט ברירת מחדל · {win}' },
  { k:'ui.rafXPSend', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: כפתור השליחה למשתתפים' },
  { k:'ui.rafXPDone', lbl:'ניהול ← ההגרלה — הגרלה מיוחדת: ההתראה נשלחה · {n}' },
  { k:'ui.rafTabVch',  lbl:'ניהול ← הגרלה — לשונית: שוברים' },
  { k:'ui.rafTabHg',   lbl:'ניהול ← הגרלה — לשונית: HappyGift' },
  { k:'ui.rafTabPair', lbl:'ניהול ← הגרלה — לשונית: אבא ובן' },
  { k:'ui.przTabW',    lbl:'פרסים ותקציב — לשונית: ממתינים לשליחה' },
  { k:'ui.przTabS',    lbl:'פרסים ותקציב — לשונית: תקציב' },
  { k:'ui.przTabL',    lbl:'פרסים ותקציב — לשונית: כל הפרסים' },
  { k:'ui.pushStatsH', lbl:'התלמידים ← שליחה — המגירה של נתוני ההתראות' },
  { k:'ui.moreDaf',    lbl:'עוד — הדף והמצגת' },

  { g:'שאלות לשיבוץ — ניהול ← הדף ← שאלות, והמילוי בדף האינטראקטיבי' },
  { k:'ui.moreQBank',  lbl:'שם הלשונית בניהול ← הדף' },
  { k:'ui.qbDraft',    lbl:'סטטוס: טיוטה' },
  { k:'ui.qbReady',    lbl:'סטטוס: מוכנה' },
  { k:'ui.qbPlaced',   lbl:'סטטוס: שובצה' },
  { k:'ui.qbAll',      lbl:'המסנן — כל הדפים' },
  { k:'ui.qbNew',      lbl:'כפתור שאלה חדשה' },
  { k:'ui.qbEdit',     lbl:'כפתור עריכה בכרטיס' },
  { k:'ui.qbPlace',    lbl:'כפתור שיבוץ בדף — פותח את הדף האינטראקטיבי' },
  { k:'ui.qbSave',     lbl:'כפתור שמירה בכרטיס' },
  { k:'ui.qbCancel',   lbl:'כפתור ביטול בכרטיס' },
  { k:'ui.qbDel',      lbl:'כפתור מחיקה בכרטיס' },
  { k:'ui.qbQ',        lbl:'שדה נוסח השאלה' },
  { k:'ui.qbA',        lbl:'שדה תשובה · {n} = מספר התשובה' },
  { k:'ui.qbNote',     lbl:'שדה ההערה' },
  { k:'ui.qbNone',     lbl:'כשאין שאלות במסנן' },
  { k:'ui.qbLoading',  lbl:'בזמן הטעינה' },
  { k:'ui.qbFail',     lbl:'כשהלשונית לא נקראה' },
  { k:'ui.qbNeedQ',    lbl:'שמירה בלי נוסח' },
  { k:'ui.qbNeedAll',  lbl:'שמירה של שאלה מוכנה שחסר בה משהו' },
  { k:'ui.qbNoKey',    lbl:'אין סיסמת סקריפט במכשיר' },
  { k:'ui.qbSent',     lbl:'אחרי שליחה, בזמן האימות' },
  { k:'ui.qbOk',       lbl:'שמירה שאומתה' },
  { k:'ui.qbBad',      lbl:'שמירה שלא אומתה' },
  { k:'ui.qbSure',     lbl:'אישור לפני מחיקה' },
  { k:'ui.qbDelOk',    lbl:'מחיקה שאומתה' },
  { k:'ui.qbUnplace',  lbl:'כפתור "הסרה מהדף" בכרטיס של שאלה ששובצה' },
  { k:'ui.qbUnSure',   lbl:'אישור לפני הסרה מהדף' },
  { k:'ui.qbUnOk',     lbl:'הסרה מהדף שאומתה' },
  { k:'ui.qbUnBad',    lbl:'הסרה מהדף שלא אומתה' },
  { k:'ui.qbPlacedNote', lbl:'בעריכת שאלה ששובצה כבר' },
  { k:'ui.qbSeg',      lbl:'בכרטיס של שאלה ששובצה · {n} = הקטע' },
  { k:'ui.qbPickSeg',  lbl:'בדף האינטראקטיבי — כשמגיעים משיבוץ בדף' },
  { k:'ui.notOpen',    lbl:'בדף האינטראקטיבי — דף שעוד לא נפתח' },
  { k:'ui.lnSlowT',    lbl:'בדף האינטראקטיבי — הדף לא נטען אחרי חצי דקה (כותרת)' },
  { k:'ui.lnSlowS',    lbl:'בדף האינטראקטיבי — הדף לא נטען אחרי חצי דקה (הסבר)' },
  { k:'ui.lnRetry',    lbl:'בדף האינטראקטיבי — כפתור "לנסות שוב" כשהדף לא נטען' },
  { k:'ui.qbMarkOk',   lbl:'בדף האינטראקטיבי — הסימון שובצה אומת' },
  { k:'ui.qbMarkBad',  lbl:'בדף האינטראקטיבי — העדכון במאגר לא אומת' },
  { k:'ui.qbSyncOk',   lbl:'בדף האינטראקטיבי — שאלה מהמאגר נערכה בדף, והמאגר עודכן' },
  { k:'ui.qbDafOk',    lbl:'בניהול — שאלה ששובצה נערכה, והדף עודכן' },
  { k:'ui.qbDafBad',   lbl:'בניהול — שאלה ששובצה נערכה, והעדכון בדף לא אומת' },
  { k:'ui.qbReplace',  lbl:'כפתור "שיבוץ מחדש" בכרטיס של שאלה ששובצה' },
  { k:'ui.qbPub',      lbl:'כפתור פרסום בכרטיס של שאלה ששובצה' },
  { k:'ui.qbUnpub',    lbl:'כפתור ביטול פרסום בכרטיס' },
  { k:'ui.qbLive',     lbl:'תג בכרטיס: השאלה מפורסמת לתלמידים' },
  { k:'ui.qbNotLive',  lbl:'תג בכרטיס: שובצה ועוד לא פורסמה' },
  { k:'ui.qbPubSure',  lbl:'אישור לפני פרסום מהכרטיס' },
  { k:'ui.qbUnpubSure',lbl:'אישור לפני ביטול פרסום מהכרטיס' },
  { k:'ui.qbPubOk',    lbl:'פרסום שאומת' },
  { k:'ui.qbUnpubOk',  lbl:'ביטול פרסום שאומת' },
  { k:'ui.qbPubBad',   lbl:'פרסום או ביטול שלא אומתו' },
  { k:'ui.qbLinkedN',  lbl:'שאלות מהדף שנקשרו למאגר בפתיחה · {n} = כמה' },
  { k:'ui.qbsBack',    lbl:'בדף האינטראקטיבי, בשיבוץ — כפתור החזרה' },
  { k:'ui.qbsPlace',   lbl:'סרגל השיבוץ — שיבוץ בקטע · {n} = הקטע' },
  { k:'ui.qbsMove',    lbl:'סרגל השיבוץ — העברה מקטע אחר · {n} = הקטע' },
  { k:'ui.qbsDrop',    lbl:'סרגל השיבוץ — הסרה מהקטע' },
  { k:'ui.qbsHere',    lbl:'סרגל השיבוץ — השאלה בקטע שעל המסך' },
  { k:'ui.qbsAt',      lbl:'סרגל השיבוץ — השאלה בקטע אחר · {n} = הקטע' },
  { k:'ui.qbsNone',    lbl:'סרגל השיבוץ — השאלה עוד לא בדף' },
  { k:'ui.qbsMiss',    lbl:'סרגל השיבוץ — השאלה לא נמצאה במאגר' },
  { k:'ui.qbsSent',    lbl:'סרגל השיבוץ — בזמן האימות' },
  { k:'ui.qbsOk',      lbl:'סרגל השיבוץ — שיבוץ שאומת · {n} = הקטע' },
  { k:'ui.qbsDropOk',  lbl:'סרגל השיבוץ — הסרה שאומתה' },
  { k:'ui.qbsBad',     lbl:'סרגל השיבוץ — לא אומת' },
  { k:'ui.qbsMoveSure',lbl:'סרגל השיבוץ — אישור לפני העברת שאלה מפורסמת · {n} = הקטע' },
  { k:'ui.qzAdmNone',  lbl:'בדף, לרכז — קטע בלי שאלה' },
  { k:'ui.qzAdmGo',    lbl:'בדף, לרכז — כפתור אל השאלות בניהול' },
  { k:'ui.qzMove',     lbl:'בדף, לרכז — כפתור העברת השאלה לקטע אחר (מדליק את סרגל השיבוץ)' },
  { k:'ui.qzAdmOld',   lbl:'בדף, לרכז — שאלה ישנה שעוד לא במאגר' },
  { k:'ui.qbYr',       lbl:'המתג "הפניה לפירוש לנוער" — בכרטיס השאלה ובעורך שבדף' },
  { k:'ui.qbYrSub',    lbl:'ההסבר הקטן מתחת למתג' },
  { k:'ui.qbYrTag',    lbl:'תג בכרטיס של שאלה שהמתג שלה דלוק' },
  { k:'ui.qbMas',      lbl:'בחירת המסכת בראש המאגר (לקורא מסך)' },
  { k:'ui.qzrT', lbl:'"פרסם הכול" · כותרת הכרטיס' },
  { k:'ui.qzrSub', lbl:'"פרסם הכול" · ההסבר בכרטיס' },
  { k:'ui.qzrWeek', lbl:'"פרסם הכול" · שורת שבוע בבורר · {n} {par} {daf}' },
  { k:'ui.qzrWeekLbl', lbl:'"פרסם הכול" · תווית הבורר' },
  { k:'ui.qzrLoading', lbl:'"פרסם הכול" · בזמן הבדיקה' },
  { k:'ui.qzrPub', lbl:'"פרסם הכול" · כמה פורסמו · {n}' },
  { k:'ui.qzrTodoN', lbl:'"פרסם הכול" · כמה ממתינות · {n}' },
  { k:'ui.qzrWait', lbl:'"פרסם הכול" · כמה מכשירים ביקשו · {n}' },
  { k:'ui.qzrPrev', lbl:'"פרסם הכול" · כבר קיבלו קודם · {n}' },
  { k:'ui.qzrBadSub', lbl:'"פרסם הכול" · בקשות בלי מנוי תקף · {n}' },
  { k:'ui.qzrAll', lbl:'"פרסם הכול" · הכפתור (כללי)' },
  { k:'ui.qzrAllOf', lbl:'"פרסם הכול" · הכפתור של כל מסכת · {mas}' },
  { k:'ui.qzrMasH', lbl:'"פרסם הכול" · כותרת החלק של כל מסכת · {mas}' },
  { k:'ui.qzrNoQ', lbl:'"פרסם הכול" · אין שאלות לשבוע' },
  { k:'ui.qzrListT', lbl:'"פרסם הכול" · כותרת הרשימה · {mas} {n} {daf}' },
  { k:'ui.qzrItem', lbl:'"פרסם הכול" · שורה ברשימה · {n} = הקטע' },
  { k:'ui.qzrStDraft', lbl:'"פרסם הכול" · תג טיוטה' },
  { k:'ui.qzrStPend', lbl:'"פרסם הכול" · תג עריכה מעל גרסה חיה' },
  { k:'ui.qzrNothing', lbl:'"פרסם הכול" · אין מה לפרסם · {n}' },
  { k:'ui.qzrNtfQ', lbl:'"פרסם הכול" · המתג' },
  { k:'ui.qzrNtfSub', lbl:'"פרסם הכול" · ההסבר מתחת למתג' },
  { k:'ui.qzrPubGo', lbl:'"פרסם הכול" · כפתור הפרסום כשהמתג כבוי' },
  { k:'ui.qzrNext', lbl:'"פרסם הכול" · כפתור כשהמתג דלוק' },
  { k:'ui.qzrCancel', lbl:'"פרסם הכול" · כפתור הביטול' },
  { k:'ui.qzrCanceled', lbl:'"פרסם הכול" · אחרי ביטול' },
  { k:'ui.qzrPvT', lbl:'"פרסם הכול" · כותרת התצוגה של ההתראה' },
  { k:'ui.qzrLink', lbl:'"פרסם הכול" · לאן הלחיצה מובילה · {where}' },
  { k:'ui.qzrWhere', lbl:'"פרסם הכול" · תיאור היעד · {mas} {daf} {n}' },
  { k:'ui.qzrTo', lbl:'"פרסם הכול" · למי תישלח · {n}' },
  { k:'ui.qzrPubSend', lbl:'"פרסם הכול" · אישור מפורש לשליחה' },
  { k:'ui.qzrPubOnly', lbl:'"פרסם הכול" · ביטול ההתראה (הפרסום נשאר)' },
  { k:'ui.qzrBusy', lbl:'"פרסם הכול" · בזמן הפעולה' },
  { k:'ui.qzrPubOk', lbl:'"פרסם הכול" · אחרי פרסום · {n}' },
  { k:'ui.qzrPubNone', lbl:'"פרסם הכול" · כשלא היה מה לפרסם' },
  { k:'ui.qzrQuiet', lbl:'"פרסם הכול" · פרסום בלי התראה' },
  { k:'ui.qzrQueued', lbl:'"פרסם הכול" · ההתראה הוצתה' },
  { k:'ui.qzrNtfNo', lbl:'"פרסם הכול" · ההתראה לא נשלחה · {why}' },
  { k:'ui.qzrNoPub', lbl:'"פרסם הכול" · סיבה: אין שאלה שפורסמה' },
  { k:'ui.qzrNoWait', lbl:'"פרסם הכול" · סיבה: אין ממתינים' },
  { k:'ui.qzrAllGot', lbl:'"פרסם הכול" · סיבה: כולם קיבלו' },
  { k:'ui.qzrInflight', lbl:'"פרסם הכול" · סיבה: כבר בשליחה' },
  { k:'ui.qzrChanged', lbl:'"פרסם הכול" · סיבה: הקהל השתנה' },
  { k:'ui.qzrPChanged', lbl:'"פרסם הכול" · השאלות השתנו' },
  { k:'ui.qzrPubErr', lbl:'"פרסם הכול" · הפרסום נכשל · {why}' },
  { k:'ui.qzrUnknown', lbl:'"פרסם הכול" · אין תשובה מהשרת' },
  { k:'ui.qzrLast', lbl:'"פרסם הכול" · ההתראה האחרונה · {when} {res}' },
  { k:'ui.qzrNote', lbl:'"פרסם הכול" · מה פירוש "התקבלה"' },
  { k:'ui.qzrFail', lbl:'"פרסם הכול" · הבדיקה מול הגיליון נכשלה' },
  { k:'ui.qzrOld', lbl:'"פרסם הכול" · השרת בגרסה ישנה' },
  { k:'ui.qzrNoKey', lbl:'"פרסם הכול" · חסרה סיסמה' },
  { k:'ui.quizReadyT', lbl:'ההתראה "החידון מוכן" — כותרת' },
  { k:'ui.quizReadyB', lbl:'ההתראה "החידון מוכן" — טקסט · {mas} {daf} {n}' },
  { k:'ui.moreOpen',   lbl:'עוד — פתיחת דפים' },
  { k:'ui.moreOrders', lbl:'עוד — הזמנות גמרות' },
  { k:'ui.moreAmdaWa', lbl:'עוד — וואטסאפ לתלמידים' },
  { k:'ui.morePrice',  lbl:'עוד — מחירים' },
  { k:'ui.moreLottery',lbl:'עוד — הגרלה' },
  { k:'ui.moreTest',   lbl:'עוד — מצב בדיקה (לבעלים)' },
  { k:'ui.moreLinks',  lbl:'עוד — קישורים' },
  { k:'ui.showDemoCopy', lbl:'קישורים להפצה ← להציג — העתקת הקישור להדגמה' },
  { k:'ui.moreNet',    lbl:'עוד — מאגר תלמידי הרשת' },
  { k:'ui.netLead',    lbl:'מאגר הרשת — ההסבר מה נשלח ומה לא', ml:1 },
  { k:'ui.netNone',    lbl:'מאגר הרשת — עוד לא הועלה' },
  { k:'ui.netFindH',   lbl:'מאגר הרשת — כותרת החיפוש' },
  { k:'ui.netFindWait', lbl:'מאגר הרשת — חיפוש: קורא' },
  { k:'ui.netFindErr', lbl:'מאגר הרשת — חיפוש: קריאה נכשלה' },
  { k:'ui.netFindNone', lbl:'מאגר הרשת — חיפוש: לא נמצא' },
  { k:'ui.netWaKid',   lbl:'מאגר הרשת — חיפוש: וואטסאפ לתלמיד' },
  { k:'ui.netWaPar',   lbl:'מאגר הרשת — חיפוש: וואטסאפ להורה (כחול)' },
  { k:'ui.netHave',    lbl:'מאגר הרשת — מה בגיליון · {n} תלמידים, {s} בתי ספר, {t} מתי' },
  { k:'ui.netPick',    lbl:'מאגר הרשת — כפתור בחירת הקובץ' },
  { k:'ui.netRead',    lbl:'מאגר הרשת — אחרי הקריאה · {n}, {s}', ml:1 },
  { k:'ui.netSkip',    lbl:'מאגר הרשת — בית ספר שלא בתוכנית' },
  { k:'ui.netLoc',     lbl:'מאגר הרשת — מיקום הישיבה (שם רשות חינוך) · {l}' },
  { k:'ui.netNoGr',    lbl:'מאגר הרשת — ישיבות בקובץ בלי ז׳–י״ב · {l}', ml:1 },
  { k:'ui.netSum',     lbl:'מאגר הרשת — סיכום לפני שמירה · {m} בתי ספר, {n} תלמידים' },
  { k:'ui.netCancel',  lbl:'מאגר הרשת — ביטול' },
  { k:'ui.netBad',     lbl:'מאגר הרשת — קובץ לא מתאים' },
  { k:'ui.netNoKey',   lbl:'מאגר הרשת — אין סיסמה במכשיר' },
  { k:'ui.netReading', lbl:'מאגר הרשת — בזמן קריאת הקובץ', ml:1 },
  { k:'ui.netNoRows',  lbl:'מאגר הרשת — אין בקובץ תלמידי ז׳–י״ב' },
  { k:'ui.netSrcMoe',  lbl:'מאגר הרשת — שם המקור של קובץ משרד החינוך' },
  { k:'ui.netBad2',    lbl:'מאגר הרשת — קובץ בלי שורת כותרות', ml:1 },
  { k:'ui.netNoRows2', lbl:'מאגר הרשת — קובץ כללי בלי תלמידי ז׳–י״ב', ml:1 },
  { k:'ui.netMapT',    lbl:'מאגר הרשת — כותרת התאמת העמודות' },
  { k:'ui.netMapB',    lbl:'מאגר הרשת — הסבר התאמת העמודות', ml:1 },
  { k:'ui.netNoCol',   lbl:'מאגר הרשת — עמודה שאין בקובץ' },
  { k:'ui.netFG',      lbl:'מאגר הרשת — שדה: שכבה' },
  { k:'ui.netFC',      lbl:'מאגר הרשת — שדה: כיתה' },
  { k:'ui.netFL',      lbl:'מאגר הרשת — שדה: שם משפחה' },
  { k:'ui.netFF',      lbl:'מאגר הרשת — שדה: שם פרטי' },
  { k:'ui.netFK',      lbl:'מאגר הרשת — שדה: טלפון התלמיד' },
  { k:'ui.netFP',      lbl:'מאגר הרשת — שדה: טלפון ההורה' },
  { k:'ui.netFI',      lbl:'מאגר הרשת — שדה: ישיבה' },
  { k:'ui.netAllOne',  lbl:'מאגר הרשת — כל הקובץ ישיבה אחת' },
  { k:'ui.netNoOne',   lbl:'מאגר הרשת — הישיבה לפי העמודה' },
  { k:'ui.netNeed',    lbl:'מאגר הרשת — חסרה עמודת חובה · {l}' },
  { k:'ui.netMapGo',   lbl:'מאגר הרשת — המשך אחרי התאמת העמודות' },
  { k:'ui.netSrc',     lbl:'מאגר הרשת — שם המקור' },
  { k:'ui.netSrcPh',   lbl:'מאגר הרשת — דוגמה בשדה שם המקור' },
  { k:'ui.netNoSrc',   lbl:'מאגר הרשת — חסר שם מקור' },
  { k:'ui.netPref',    lbl:'מאגר הרשת — סימון מקור עדיף · {i} ישיבה' },
  { k:'ui.netPrefB',   lbl:'מאגר הרשת — הסבר מקור עדיף', ml:1 },
  { k:'ui.netPrev',    lbl:'מאגר הרשת — כפתור תצוגה לפני שמירה' },
  { k:'ui.netReadCur', lbl:'מאגר הרשת — קורא את המאגר הקיים' },
  { k:'ui.netNoRead',  lbl:'מאגר הרשת — קריאת המאגר נכשלה' },
  { k:'ui.netOldSrv',  lbl:'מאגר הרשת — השרת לא עודכן' },
  { k:'ui.netPlanT',   lbl:'מאגר הרשת — כותרת התצוגה' },
  { k:'ui.netPAdd',    lbl:'מאגר הרשת — תצוגה: חדשים' },
  { k:'ui.netPUpd',    lbl:'מאגר הרשת — תצוגה: יעודכנו' },
  { k:'ui.netPDup',    lbl:'מאגר הרשת — תצוגה: כפילויות שאוחדו' },
  { k:'ui.netPSame',   lbl:'מאגר הרשת — תצוגה: ללא שינוי' },
  { k:'ui.netPAsk',    lbl:'מאגר הרשת — תצוגה: להכרעה' },
  { k:'ui.netPPrio',   lbl:'מאגר הרשת — תצוגה: נשמר לפי מקור עדיף' },
  { k:'ui.netPOut',    lbl:'מאגר הרשת — תצוגה: לא נכנסים' },
  { k:'ui.netAskB',    lbl:'מאגר הרשת — הסבר ההכרעות', ml:1 },
  { k:'ui.netFld',     lbl:'מאגר הרשת — הכרעה: פרטים סותרים' },
  { k:'ui.netWhyCls',  lbl:'מאגר הרשת — הכרעה: כיתה אחרת' },
  { k:'ui.netWhySpell',lbl:'מאגר הרשת — הכרעה: איות אחר' },
  { k:'ui.netWhyMany', lbl:'מאגר הרשת — הכרעה: שם כפול' },
  { k:'ui.netWhyDup',  lbl:'מאגר הרשת — הכרעה: פעמיים בקובץ' },
  { k:'ui.netWhyNear', lbl:'מאגר הרשת — הכרעה: אולי אח (שם קרוב או טלפון משותף)' },
  { k:'ui.netNow',     lbl:'מאגר הרשת — הערך במאגר · {s} מקור' },
  { k:'ui.netNew',     lbl:'מאגר הרשת — הערך בקובץ · {s} מקור' },
  { k:'ui.netSameAs',  lbl:'מאגר הרשת — אותו תלמיד כמו · {s}' },
  { k:'ui.netAsNew',   lbl:'מאגר הרשת — הכרעה: תלמיד חדש' },
  { k:'ui.netAside',   lbl:'מאגר הרשת — הכרעה: להשאיר בצד' },
  { k:'ui.netTwice',   lbl:'מאגר הרשת — שתי הכרעות לאותו תלמיד' },
  { k:'ui.netAskN',    lbl:'מאגר הרשת — כמה לא הוכרעו · {n}' },
  { k:'ui.netSaveGo',  lbl:'מאגר הרשת — כפתור השמירה' },
  { k:'ui.netNothing', lbl:'מאגר הרשת — אין מה לשמור' },
  { k:'ui.netSaving2', lbl:'מאגר הרשת — בשמירה · {a} חדשים, {u} עדכונים' },
  { k:'ui.netSaved2',  lbl:'מאגר הרשת — נשמר ואומת · {a}, {u}, {b} גיבוי', ml:1 },
  { k:'ui.netStale',   lbl:'מאגר הרשת — המאגר השתנה בזמן הבדיקה', ml:1 },
  { k:'ui.netBaks',    lbl:'מאגר הרשת — כפתור הגיבויים' },
  { k:'ui.netBaksNone',lbl:'מאגר הרשת — אין גיבויים' },
  { k:'ui.netBakRow',  lbl:'מאגר הרשת — שורת גיבוי · {t} מתי, {n} תלמידים' },
  { k:'ui.netRestore', lbl:'מאגר הרשת — כפתור שחזור' },
  { k:'ui.netRestSure',lbl:'מאגר הרשת — אישור לפני שחזור · {t}' },
  { k:'ui.netRestIng', lbl:'מאגר הרשת — בזמן השחזור' },
  { k:'ui.netRestOk',  lbl:'מאגר הרשת — שחזור שאומת · {n}' },
  { k:'ui.netUnknown', lbl:'מאגר הרשת — לא ידוע אם נשמר', ml:1 },
  { k:'ui.netCheckGo', lbl:'מאגר הרשת — כפתור בדיקה מה נשמר' },
  { k:'ui.netChecking',lbl:'מאגר הרשת — בזמן הבדיקה מה נשמר' },
  { k:'ui.netNotSaved',lbl:'מאגר הרשת — נבדק: לא נשמר דבר', ml:1 },
  { k:'ui.netRolled',  lbl:'מאגר הרשת — נקטע והוחזר לגיבוי', ml:1 },
  { k:'ui.netSavedSrv',lbl:'מאגר הרשת — נבדק: נשמר (אחרי רענון)', ml:1 },
  { k:'ui.netSavedLater',lbl:'מאגר הרשת — נשמר, אבל המאגר השתנה מאז', ml:1 },
  { k:'ui.netStale2',  lbl:'מאגר הרשת — שחזור: המאגר השתנה בינתיים', ml:1 },
  { k:'ui.netBroken',  lbl:'מאגר הרשת — מצב לא ידוע אחרי שמירה שנקטעה · {b} גיבוי', ml:1 },
  { k:'ui.netAllT',    lbl:'מאגר הרשת — כל השינויים · {n}' },
  { k:'ui.netChAdd',   lbl:'מאגר הרשת — שינוי: חדש' },
  { k:'ui.netChUpd',   lbl:'מאגר הרשת — שינוי: עדכון' },
  { k:'ui.netWhyNew',  lbl:'מאגר הרשת — סיבה: חדש' },
  { k:'ui.netWhyExact',lbl:'מאגר הרשת — סיבה: התאמה ודאית' },
  { k:'ui.netWhyPick', lbl:'מאגר הרשת — סיבה: לפי הכרעה · {w}' },
  { k:'ui.netInclude', lbl:'מאגר הרשת — לכלול בייבוא' },
  { k:'ui.netFromTo',  lbl:'מאגר הרשת — ערך קודם וחדש · {c} שדה, {o} קודם, {v} חדש' },
  { k:'ui.netEmpty',   lbl:'מאגר הרשת — ערך ריק' },
  { k:'ui.netSrcCol',  lbl:'מאגר הרשת — שם השדה מקור' },
  { k:'ui.netSrcLine', lbl:'מאגר הרשת — מקור הייבוא · {s}' },
  { k:'ui.netPrefMark',lbl:'מאגר הרשת — יסומן כמקור עדיף · {s}' },
  { k:'ui.netPOff',    lbl:'מאגר הרשת — תצוגה: הוצאו מהייבוא' },
  { k:'ui.netSkipT',   lbl:'מאגר הרשת — שורות שלא נקלטו · {n}' },
  { k:'ui.netSkName',  lbl:'מאגר הרשת — לא נקלט: חסר שם' },
  { k:'ui.netSkInst',  lbl:'מאגר הרשת — לא נקלט: חסרה ישיבה' },
  { k:'ui.netSkGr',    lbl:'מאגר הרשת — לא נקלט: שכבה · {l}' },
  { k:'ui.netSkGrNone',lbl:'מאגר הרשת — לא נקלט: בלי שכבה' },
  { k:'ui.netSkLeft',  lbl:'מאגר הרשת — לא נקלט: עזבו' },
  { k:'ui.netSkSex',   lbl:'מאגר הרשת — לא נקלט: לא בנים' },
  { k:'ui.netSkKind',  lbl:'מאגר הרשת — לא נקלט: לא ישיבה' },
  { k:'ui.netSkTel',   lbl:'מאגר הרשת — טלפון שלא נקלט', ml:1 },
  { k:'ui.netSheet',   lbl:'מאגר הרשת — בחירת לשונית' },
  { k:'ui.netHdrRow',  lbl:'מאגר הרשת — בחירת שורת הכותרות' },
  { k:'ui.netRowN',    lbl:'מאגר הרשת — שורה · {n}' },
  { k:'ui.qzsT',       lbl:'סיכום החידונים — כותרת הכרטיס' },
  { k:'ui.qzsDef',     lbl:'סיכום החידונים — הגדרות הספירה (על המסך)', ml:1 },
  { k:'ui.qzsMasH',    lbl:'סיכום החידונים — כותרת מסכת · {mas} {w}' },
  { k:'ui.qzsN',       lbl:'סיכום החידונים — "תלמידים ייחודיים"' },
  { k:'ui.qzsFull',    lbl:'סיכום החידונים — "הגשות מלאות"' },
  { k:'ui.qzsOut',     lbl:'סיכום החידונים — מי לא נספר · {p} {t} {l} {u}' },
  { k:'ui.qzsBy',      lbl:'סיכום החידונים — פירוט לפי ישיבה · {n}' },
  { k:'ui.qzsByRow',   lbl:'סיכום החידונים — שורת ישיבה · {n} {f}' },
  { k:'ui.qzsNoInst',  lbl:'סיכום החידונים — תלמיד בלי ישיבה' },
  { k:'ui.qzsLoad',    lbl:'סיכום החידונים — בזמן הספירה' },
  { k:'ui.qzsAgain',   lbl:'סיכום החידונים — כפתור ספירה מחדש' },
  { k:'ui.qzsFail',    lbl:'סיכום החידונים — הקריאה נכשלה', ml:1 },
  { k:'ui.qzsNoKey',   lbl:'סיכום החידונים — חסרה סיסמה' },
  { k:'ui.netSheets',  lbl:'מאגר הרשת — הלשוניות שנקראות' },
  { k:'ui.netShGr',    lbl:'מאגר הרשת — לשונית ששמה אומר שכבה · {g}' },
  { k:'ui.netShNoGr',  lbl:'מאגר הרשת — לשונית בלי שכבה בשם' },
  { k:'ui.netGrTab',   lbl:'מאגר הרשת — שדה השכבה כשהיא משם הלשונית' },
  { k:'ui.netGcT',     lbl:'מאגר הרשת — סתירת שכבה, כותרת · {n}' },
  { k:'ui.netGcB',     lbl:'מאגר הרשת — סתירת שכבה, הסבר', ml:1 },
  { k:'ui.netGcS',     lbl:'מאגר הרשת — סתירת שכבה: לפי הלשונית · {g}' },
  { k:'ui.netGcC',     lbl:'מאגר הרשת — סתירת שכבה: לפי התא · {g}' },
  { k:'ui.netRepl',    lbl:'מאגר הרשת — מצב החלפה, הסימון · {i}' },
  { k:'ui.netReplB',   lbl:'מאגר הרשת — מצב החלפה, ההסבר', ml:1 },
  { k:'ui.netReplN',   lbl:'מאגר הרשת — מצב החלפה, כמה יוסרו · {n}' },
  { k:'ui.netReplL',   lbl:'מאגר הרשת — מצב החלפה, רשימת השמות · {n}' },
  { k:'ui.netPDel',    lbl:'מאגר הרשת — שורת הסיכום: יוסרו' },
  { k:'ui.netDelSure', lbl:'מאגר הרשת — אישור לפני הסרה · {n}', ml:1 },
  { k:'ui.netDelN',    lbl:'מאגר הרשת — בזמן השמירה: יוסרו · {n}' },
  { k:'ui.netSavedDel',lbl:'מאגר הרשת — אחרי השמירה: הוסרו · {n}' },
  { k:'ui.moreScreens',lbl:'עוד — תצוגה' },
  { k:'ui.moreGuide',  lbl:'עוד — התקנה' },
  { k:'ui.moreText',   lbl:'עוד — מלל' },
  { k:'ui.moreData',   lbl:'עוד — נתונים' },
  { k:'ui.moreSys',    lbl:'עוד — מערכת' },
  { k:'ui.ordBy',      lbl:'הזמנות — כותרת הרשימה לפי ישיבה' },
  { k:'ui.ordNone',    lbl:'הזמנות — כשאין עדיין' },
  { k:'ui.ordN',       lbl:'הזמנות — מספר גמרות' },
  { k:'ui.instJoined', lbl:'ישיבות וצוות — כמה אישרו' },
  { k:'ui.instEdit',   lbl:'ישיבות וצוות — קישור לעריכת הרשימה' },
  { k:'ui.instClose',  lbl:'ישיבות וצוות — סגירת הרשימה' },
  { k:'ui.callLast',   lbl:'כרטיס ישיבה — תיעוד אחרון' },
  { k:'ui.callNever',  lbl:'כרטיס ישיבה — עוד לא תועד' },
  { k:'ui.callOrd',    lbl:'כרטיס ישיבה — גמרות' },
  { k:'ui.callRound',  lbl:'כרטיס ישיבה — סימון הסבב' },
  { k:'ui.callTeam',   lbl:'כרטיס ישיבה — פרטי צוות (נפתח)' },
  { k:'ui.callTags',   lbl:'כרטיס ישיבה — תגיות (נפתח)' },
  { k:'ui.callNote',   lbl:'כרטיס ישיבה — עדכון והערה (נפתח)' },
  { k:'ui.callCSaved', lbl:'מוקד — איש קשר נשמר בגיליון' },
  { k:'ui.callCFail',  lbl:'מוקד — איש קשר לא נשמר בגיליון' },
  { k:'ui.callCOld',   lbl:'מוקד — השרת ישן לשמירת אנשי קשר' },
  { k:'ui.yshTotal',     lbl:'מוקד — כרטיס סך הישיבות' },
  { k:'ui.yshGrp',       lbl:'מוקד — בקבוצת הנציגים' },
  { k:'ui.yshTeam',      lbl:'מוקד — רשומים בדף הצוות' },
  { k:'ui.yshZoom',      lbl:'מוקד — הגיעו לזום' },
  { k:'ui.yshMaybeN',    lbl:'מוקד — כמה בספק (אפור)' },
  { k:'ui.yshUnkN',      lbl:'מוקד — כמה לא ידוע (אפור)' },
  { k:'ui.yshR_strong',  lbl:'מוקד — דירוג חזק' },
  { k:'ui.yshR_warm',    lbl:'מוקד — דירוג חם' },
  { k:'ui.yshR_weak',    lbl:'מוקד — דירוג חלש' },
  { k:'ui.yshR_unclear',  lbl:'מוקד — דירוג לא ברור' },
  { k:'ui.yshV_y',       lbl:'מוקד — ערך כן' },
  { k:'ui.yshV_n',       lbl:'מוקד — ערך לא' },
  { k:'ui.yshV_m',       lbl:'מוקד — ערך ספק' },
  { k:'ui.yshV_u',       lbl:'מוקד — ערך לא ידוע' },
  { k:'ui.yshRate',      lbl:'מוקד — המילה דירוג' },
  { k:'ui.yshActive',    lbl:'מוקד — רכז פעיל עם שיעורים' },
  { k:'ui.yshNoSheet',   lbl:'מוקד — כשאין עדיין נתוני מצב' },
  { k:'ui.yshShow',      lbl:'מוקד — תיבת ההצגה (לקורא מסך)' },
  { k:'ui.yshFAll',      lbl:'מוקד — הצגה: כל הישיבות' },
  { k:'ui.yshFLast',     lbl:'מוקד — הצגה: תשפ״ו' },
  { k:'ui.yshFNew',      lbl:'מוקד — הצגה: לא דיברתי' },
  { k:'ui.yshFWarm',     lbl:'מוקד — הצגה: מתעניין' },
  { k:'ui.yshFJoined',   lbl:'מוקד — הצגה: הצטרפו' },
  { k:'ui.yshFSigned',   lbl:'מוקד — הצגה: נרשמו' },
  { k:'ui.yshSortBy',    lbl:'מוקד — תיבת המיון (לקורא מסך)' },
  { k:'ui.yshSortNeed',  lbl:'מוקד — מיון: דורש טיפול' },
  { k:'ui.yshSortName',  lbl:'מוקד — מיון: לפי שם' },
  { k:'ui.yshSortRecent',  lbl:'מוקד — מיון: עדכון אחרון' },
  { k:'ui.yshShown',     lbl:'מוקד — כמה מוצגות כשיש סינון' },
  { k:'ui.yshClear',     lbl:'מוקד — ביטול הסינון' },
  { k:'ui.yshBack',      lbl:'מסך ישיבה — חזרה' },
  { k:'ui.yshBoard',     lbl:'מסך ישיבה — כפתור הלוח' },
  { k:'ui.yshNoBoard',   lbl:'מסך ישיבה — כשאין לוח' },
  { k:'ui.yshUpd',       lbl:'מסך ישיבה — מתי עודכן' },
  { k:'ui.yshNoData',    lbl:'מסך ישיבה — אין נתוני מצב' },
  { k:'ui.yshPeople',    lbl:'מסך ישיבה — כותרת אנשי הקשר' },
  { k:'ui.yshStaff',     lbl:'מסך ישיבה — כותרת אנשי הצוות שנרשמו בעצמם' },
  { k:'ui.stfSelf',      lbl:'מסך ישיבה — תווית ליד איש צוות שנרשם בעצמו' },
  { k:'ui.stfWa',        lbl:'מסך ישיבה — כפתור וואטסאפ לאיש צוות שנרשם' },
  { k:'ui.stfNoSub',     lbl:'מסך ישיבה — איש צוות שלא אישר עדכונים (אין ✉)' },
  { k:'ui.stfAria',      lbl:'מסך ישיבה — ✉ לקורא מסך · {name}' },
  { k:'ui.stfPh',        lbl:'מסך ישיבה — ✉ · רמז בתיבת ההודעה · {name}' },
  { k:'ui.stfGo',        lbl:'מסך ישיבה — ✉ · כפתור השליחה' },
  { k:'ui.stfBusy',      lbl:'מסך ישיבה — ✉ · בזמן השליחה' },
  { k:'ui.stfCancel',    lbl:'מסך ישיבה — ✉ · ביטול' },
  { k:'ui.stfAsk',       lbl:'מסך ישיבה — ✉ · השאלה לפני השליחה · {name}' },
  { k:'ui.stfOk',        lbl:'מסך ישיבה — ✉ · נשלח · {name}' },
  { k:'ui.stfBad',       lbl:'מסך ישיבה — ✉ · לא נשלח · {m}' },
  { k:'ui.stfNoKey',     lbl:'מסך ישיבה — ✉ · חסרה סיסמת הקריאה' },
  { k:'ui.yshDup',       lbl:'מסך ישיבה — כמה רשומות כפולות' },
  { k:'ui.yshLog',       lbl:'מסך ישיבה — כותרת היומן' },
  { k:'ui.yshLogNone',   lbl:'מסך ישיבה — יומן ריק' },
  { k:'ui.sendTo',     lbl:'שליחה — למי זה יגיע' },
  { k:'ui.sendAdv',    lbl:'שליחה — האפשרות המתקדמת (נפתחת)' },
  { k:'ui.sendTmpl',   lbl:'שליחה — כותרת הנוסחים' },
  { k:'ui.logTries',   lbl:'יומן — כמה ניסיונות' },
  { k:'ui.logHist',    lbl:'יומן — פתיחת כל הניסיונות' },
  { k:'ui.showGPub',   lbl:'תצוגה — קבוצה: כולם' },
  { k:'ui.showGKid',   lbl:'תצוגה — קבוצה: תלמיד והורה' },
  { k:'ui.showGTeam',  lbl:'תצוגה — קבוצה: צוות' },
  { k:'ui.showGHelp',  lbl:'תצוגה — קבוצה: עזרה ובדיקה' },
  { k:'ui.showWhy',    lbl:'תצוגה — פתיחת ההסבר' },

  { g:'ניהול ← שליחה — העורך וההגרלה השבועית' },
  { k:'ui.sndWho', lbl:'עורך · למי' },
  { k:'ui.sndAll', lbl:'עורך · כל מי שנרשם' },
  { k:'ui.sndNoLapid', lbl:'עורך · מוסדות התוכנית ללא לפיד' },
  { k:'ui.sndLapid', lbl:'עורך · לפיד בלבד' },
  { k:'ui.sndPick', lbl:'עורך · בחירת מוסדות' },
  { k:'ui.sndList', lbl:'עורך · פתיחת רשימת המוסדות' },
  { k:'ui.sndIn', lbl:'עורך · כמה מוסדות נכללים · {n}' },
  { k:'ui.sndOut', lbl:'עורך · מי מוחרג · {list}' },
  { k:'ui.sndPopH', lbl:'עורך · כותרת: מה רואים בהתראה' },
  { k:'ui.sndPopNote', lbl:'עורך · הסבר מתחת לתצוגה', ml:1 },
  { k:'ui.sndLen', lbl:'עורך · מונה תווים · {n} {max}' },
  { k:'ui.sndOpenH', lbl:'עורך · כותרת: מה נפתח' },
  { k:'ui.sndOpApp', lbl:'עורך · נפתח: האפליקציה' },
  { k:'ui.sndOpPromo', lbl:'עורך · נפתח: עמוד ההגרלה' },
  { k:'ui.sndOpOther', lbl:'עורך · נפתח: כתובת אחרת' },
  { k:'ui.sndOpEmpty', lbl:'עורך · כתובת ריקה' },
  { k:'ui.sndCheck', lbl:'עורך · כפתור הבדיקה' },
  { k:'ui.sndSumH', lbl:'עורך · כותרת הסיכום' },
  { k:'ui.sndSumAud', lbl:'עורך · סיכום · הקהל · {aud}' },
  { k:'ui.sndSumN', lbl:'עורך · סיכום · מספרים · {ppl} {dev}' },
  { k:'ui.sndSumOpen', lbl:'עורך · סיכום · מה נפתח · {open}' },
  { k:'ui.sndSure', lbl:'עורך · האם אתה בטוח · {aud} {dev}' },
  { k:'ui.sndChanged', lbl:'עורך · השתנה מאז הבדיקה' },
  { k:'ui.sndNoInst', lbl:'עורך · לא נבחר מוסד' },
  { k:'ui.sndNoNum', lbl:'עורך · הספירה נכשלה' },
  { k:'ui.rafH', lbl:'הגרלה · כותרת' },
  { k:'ui.rafRule', lbl:'הגרלה · הכללים', ml:1 },
  { k:'ui.rafLoad', lbl:'הגרלה · טעינה' },
  { k:'ui.rafNoKey', lbl:'הגרלה · חסרה סיסמה' },
  { g:'מצב בדיקה לבעלים — הבאנר, זהויות הדמה והגרלת הבדיקה' },
  { k:'ui.tmBar', lbl:'הבאנר בראש כל מסך במצב בדיקה' },
  { k:'ui.tmBack', lbl:'הכפתור בבאנר ובניהול — שחזור המכשיר' },
  { k:'ui.tmBackQ', lbl:'האישור לפני החזרה לחשבון' },
  { k:'ui.tmNoSlot', lbl:'בבאנר — לפני שנבחרה זהות דמה' },
  { k:'ui.tmSlotA', lbl:'זהות הדמה א (תלמיד, הזוכה בהגרלת הבדיקה)' },
  { k:'ui.tmSlotB', lbl:'זהות הדמה ב (תלמיד, לא זוכה)' },
  { k:'ui.tmSlotP', lbl:'זהות הדמה של ההורה' },
  { k:'ui.tmH', lbl:'ניהול ← מצב בדיקה · הכותרת' },
  { k:'ui.tmLead', lbl:'ניהול ← מצב בדיקה · ההסבר' },
  { k:'ui.tmInst', lbl:'ניהול ← מצב בדיקה · בחירת המוסד' },
  { k:'ui.tmOn', lbl:'ניהול ← מצב בדיקה · הכפתור' },
  { k:'ui.tmNewQ', lbl:'ניהול ← מצב בדיקה · האישור לפני ההדלקה' },
  { k:'ui.tmSnapFail', lbl:'ניהול ← מצב בדיקה · עותק שלא נשמר' },
  { k:'ui.tmIsOn', lbl:'ניהול ← מצב בדיקה · פעיל' },
  { k:'ui.tmSess', lbl:'ניהול ← מצב בדיקה · מתי נפתח · {at}' },
  { k:'ui.tmDev', lbl:'זהות דמה · מכשירים מאושרים · {n}' },
  { k:'ui.tmNotYet', lbl:'זהות דמה · לפני ההרשמה' },
  { k:'ui.tmHere', lbl:'זהות דמה · מעבר בדפדפן הזה' },
  { k:'ui.tmCopy', lbl:'זהות דמה · קישור לדפדפן אחר' },
  { k:'ui.tmCopied', lbl:'זהות דמה · אחרי ההעתקה' },
  { k:'ui.tmStepsH', lbl:'ניהול ← מצב בדיקה · כותרת המסלולים' },
  { k:'ui.tmSteps', lbl:'ניהול ← מצב בדיקה · המסלולים' },
  { k:'ui.tmDevsBtn', lbl:'ניהול ← מצב בדיקה · אישור המכשירים · {n}' },
  { k:'ui.tmRafH', lbl:'ניהול ← מצב בדיקה · כותרת ההגרלה' },
  { k:'ui.tmRafLead', lbl:'הגרלת בדיקה · ההסבר' },
  { k:'ui.tmRafGo', lbl:'הגרלת בדיקה · הכפתור' },
  { k:'ui.tmRafSt', lbl:'הגרלת בדיקה · הוגרלה · {rid}' },
  { k:'ui.tmNotRun', lbl:'הגרלת בדיקה · לפני הפרסום' },
  { k:'ui.tmAud', lbl:'הגרלת בדיקה · הקהל · {w} {g}' },
  { k:'ui.tmAudBad', lbl:'הגרלת בדיקה · מכשיר שלא אושר · {n}' },
  { k:'ui.tmAudNone', lbl:'הגרלת בדיקה · אין מכשיר' },
  { k:'ui.tmPubBtn', lbl:'הגרלת בדיקה · כפתור השליחה' },
  { k:'ui.tmPubQ', lbl:'הגרלת בדיקה · האישור · {w} {g}' },
  { k:'ui.tmPubd', lbl:'הגרלת בדיקה · אחרי השליחה' },
  { k:'ui.tmPubPart', lbl:'הגרלת בדיקה · אחרי שליחה חלקית או שנכשלה' },
  { k:'ui.tmPartW', lbl:'הגרלת בדיקה · שם השליחה לזוכה' },
  { k:'ui.tmPartG', lbl:'הגרלת בדיקה · שם השליחה ללא־זוכה' },
  { k:'ui.tmSt_none', lbl:'מצב שליחה · לא התחילה' },
  { k:'ui.tmSt_pend', lbl:'מצב שליחה · בדרך / נקטעה' },
  { k:'ui.tmSt_sent', lbl:'מצב שליחה · התקבלה לשיגור' },
  { k:'ui.tmSt_fail', lbl:'מצב שליחה · נכשלה' },
  { k:'ui.tmSt_unk', lbl:'מצב שליחה · לא ידוע' },
  { k:'ui.tmRetry', lbl:'הגרלת בדיקה · ניסיון חוזר' },
  { k:'ui.tmUnkHow', lbl:'הגרלת בדיקה · הסבר על "לא ידוע"' },
  { k:'ui.tmForce', lbl:'הגרלת בדיקה · שליחה במצב לא ידוע' },
  { k:'ui.tmForceQ', lbl:'הגרלת בדיקה · אישור שליחה במצב לא ידוע · {w} {g}' },
  { k:'ui.tmDlvBtn', lbl:'הגרלת בדיקה · כפתור בדיקת המסירה' },
  { k:'ui.tmDlvRun', lbl:'בדיקת מסירה · תוצאת הריצה · {r}' },
  { k:'ui.tmDlvNone', lbl:'בדיקת מסירה · אין רישום' },
  { k:'ui.tmAccNote', lbl:'הגרלת בדיקה · אחרי פרסום' },
  { k:'ui.tmRafPubd', lbl:'הגרלת בדיקה · פורסמה' },
  { k:'ui.tmRafNext', lbl:'הגרלת בדיקה · מה בודקים' },
  { k:'ui.tmEndBtnH', lbl:'ניהול ← מצב בדיקה · כותרת הסיום' },
  { k:'ui.tmEndBtn', lbl:'ניהול ← מצב בדיקה · כפתור המחיקה' },
  { k:'ui.tmEndQ', lbl:'ניהול ← מצב בדיקה · האישור לפני המחיקה' },
  { k:'ui.tmEndH', lbl:'אחרי המחיקה · הכותרת' },
  { k:'ui.tmEndNone', lbl:'אחרי המחיקה · כשלא היה מה למחוק' },
  { k:'ui.tmRealOk', lbl:'אחרי המחיקה · ההגרלה האמיתית זהה' },
  { k:'ui.tmRealBad', lbl:'אחרי המחיקה · ההגרלה האמיתית השתנתה' },
  { k:'ui.tmMeBack', lbl:'אחרי המחיקה · המכשיר שוחזר' },
  { k:'ui.tmStillOn', lbl:'אחרי המחיקה · המכשיר עוד במצב בדיקה' },
  { k:'ui.rafNoAns', lbl:'הגרלה · אין תשובה' },
  { k:'ui.rafBusy', lbl:'הגרלה · ממתין' },
  { k:'ui.rafElig', lbl:'הגרלה · כפתור התמונה' },
  { k:'ui.rafEligNote', lbl:'הגרלה · הסבר הזכאים', ml:1 },
  { k:'ui.rafNames', lbl:'הגרלה · פתיחת רשימת התלמידים' },
  { k:'ui.rafEx', lbl:'הגרלה · כותרת החריגים' },
  { k:'ui.rafNone', lbl:'הגרלה · מוסד בלי זכאים' },
  { k:'ui.rafN', lbl:'הגרלה · זכאים במוסד · {n}' },
  { k:'ui.rafDraw', lbl:'הגרלה · כפתור ההגרלה' },
  { k:'ui.rafPicAgain', lbl:'הגרלה · רענון התמונה' },
  { k:'ui.rafPicLead', lbl:'הגרלה · התמונה · {daf} {at}' },
  { k:'ui.rafPickNote', lbl:'הגרלה · הסבר הסימון', ml:1 },
  { k:'ui.rafTkCol', lbl:'הגרלה · כמה כרטיסים (למוסד, לתלמיד ובסיכום) · {t}' },
  { k:'ui.rafTkCol1', lbl:'הגרלה · כרטיס אחד' },
  { k:'ui.rafTkL',   lbl:'הגרלה · תלמיד · מקור כרטיס: לימוד' },
  { k:'ui.rafTkQ',   lbl:'הגרלה · תלמיד · מקור כרטיס: חידון' },
  { k:'ui.rafTkF',   lbl:'הגרלה · תלמיד · מקור כרטיס: אבא · {n}' },
  { k:'ui.rafCols', lbl:'הגרלה · שורת מוסד · {n} {f} {e}' },
  { k:'ui.rafHalf', lbl:'הגרלה · באמצע הדף · {h}' },
  { k:'ui.rafSrcR', lbl:'הגרלה · תלמיד · נרשם' },
  { k:'ui.rafSrcD', lbl:'הגרלה · תלמיד · דווח בנוכחות' },
  { k:'ui.rafSrcRD', lbl:'הגרלה · תלמיד · נרשם ודווח' },
  { k:'ui.rafLnFull', lbl:'הגרלה · תלמיד · דף שלם' },
  { k:'ui.rafLnHalf', lbl:'הגרלה · תלמיד · עמוד אחד' },
  { k:'ui.rafLnNone', lbl:'הגרלה · תלמיד · לא למד · {daf}' },
  { k:'ui.rafIn', lbl:'הגרלה · תלמיד · בהגרלה' },
  { k:'ui.rafZero', lbl:'הגרלה · מוסדות בלי משתתפים · {n} {list}' },
  { k:'ui.rafSum', lbl:'הגרלה · סיכום הבחירה · {k} {n}' },
  { k:'ui.rafPickNone', lbl:'הגרלה · עוד לא נבחר מוסד' },
  { k:'ui.rafSumQ', lbl:'הגרלה · הסיכום באישור · {k} {n} {at}' },
  { k:'ui.rafDrawQ', lbl:'הגרלה · האם אתה בטוח', ml:1 },
  { k:'ui.rafRes', lbl:'הגרלה · כותרת התוצאה' },
  { k:'ui.rafMeta', lbl:'הגרלה · פרטי ההגרלה · {rid} {cut} {by}' },
  { k:'ui.rafSt', lbl:'הגרלה · מצב · {st}' },
  { k:'ui.rafPubd', lbl:'הגרלה · פורסם' },
  { k:'ui.rafVoid', lbl:'הגרלה · כפתור הביטול' },
  { k:'ui.rafVoidQ', lbl:'הגרלה · סיבת הביטול' },
  { k:'ui.rafPrep', lbl:'הגרלה · כפתור ההכנה' },
  { k:'ui.rafApH', lbl:'הגרלה · כותרת האישור' },
  { k:'ui.rafApNote', lbl:'הגרלה · הסבר האישור', ml:1 },
  { k:'ui.rafDesign', lbl:'הגרלה · מה נפתח', ml:1 },
  { k:'ui.rafWinMsg', lbl:'הגרלה · כותרת: לזוכים' },
  { k:'ui.rafAllMsg', lbl:'הגרלה · כותרת: לכללי' },
  { k:'ui.rafWinAud', lbl:'הגרלה · קהל הזוכים · {n} {ppl} {dev}' },
  { k:'ui.rafWinDad', lbl:'הגרלה · קהל הזוכים · הורים מחוברים · {n}' },
  { k:'ui.rafAllAud', lbl:'הגרלה · הקהל הכללי · {k} {n} {ppl} {dev}', ml:1 },
  { k:'ui.rafAudNote', lbl:'הגרלה · הסבר הקהל', ml:1 },
  { k:'ui.rafTitle', lbl:'הגרלה · שדה כותרת' },
  { k:'ui.rafBody', lbl:'הגרלה · שדה טקסט' },
  { k:'ui.rafWinT', lbl:'הגרלה · לזוכה · כותרת' },
  { k:'ui.rafWinB', lbl:'הגרלה · לזוכה · טקסט' },
  { k:'ui.rafAllT', lbl:'הגרלה · לכללי · כותרת' },
  { k:'ui.rafAllB', lbl:'הגרלה · לכללי · טקסט' },
  { k:'ui.rafGo', lbl:'הגרלה · כפתור האישור הסופי' },
  { k:'ui.rafGoQ', lbl:'הגרלה · האם אתה בטוח (פרסום)' },
  { k:'ui.rafBack', lbl:'הגרלה · חזרה' },
  { k:'ui.rafChanged', lbl:'הגרלה · הקהל השתנה' },
  { k:'ui.rafSent', lbl:'הגרלה · פורסם ונשלח', ml:1 },
  { k:'ui.rafPvLbl', lbl:'הגרלה · תווית התצוגה המקדימה' },
  { k:'ui.rafPvWin', lbl:'הגרלה · תצוגה · מבט הזוכה' },
  { k:'ui.rafPvAll', lbl:'הגרלה · תצוגה · מבט תלמיד אחר' },
  { k:'ui.rafPvNote', lbl:'הגרלה · תצוגה · הסבר', ml:1 },
  { k:'ui.rafPvInst', lbl:'הגרלה · תצוגה · בחירת המוסד' },
  { k:'ui.rafNoWin', lbl:'הגרלה · מוסדות בלי זוכה · {list}', ml:1 },
  { k:'ui.rafTestX', lbl:'הגרלה · זהויות בדיקה מוחרגות · {n}' },
  { k:'ui.rafSelfH', lbl:'הגרלה · בדיקה אליי · כותרת' },
  { k:'ui.rafSelfDev', lbl:'הגרלה · בדיקה אליי · הקהל (מכשיר זה)', ml:1 },
  { k:'ui.rafSelfNoDev', lbl:'הגרלה · בדיקה אליי · לא זוהה מכשיר', ml:1 },
  { k:'ui.rafSelfW', lbl:'הגרלה · בדיקה אליי · כפתור זוכה' },
  { k:'ui.rafSelfG', lbl:'הגרלה · בדיקה אליי · כפתור לא־זוכה' },
  { k:'ui.rafSelfWhatW', lbl:'הגרלה · בדיקה אליי · שם ההודעה לזוכה' },
  { k:'ui.rafSelfWhatG', lbl:'הגרלה · בדיקה אליי · שם ההודעה הכללית' },
  { k:'ui.rafSelfAsk', lbl:'הגרלה · בדיקה אליי · האם אתה בטוח · {what} {inst}', ml:1 },
  { k:'ui.rafSelfDone', lbl:'הגרלה · בדיקה אליי · נשלח', ml:1 },
  { k:'ui.rafSelfLbl', lbl:'הגרלה · בדיקה אליי · תווית בעמוד' },
  { k:'ui.rafDmDev', lbl:'הגרלה · בדיקה לפני הגרלה · הקהל (מכשיר זה)', ml:1 },
  { k:'ui.rafDmNoDev', lbl:'הגרלה · בדיקה לפני הגרלה · לא זוהה מכשיר', ml:1 },
  { k:'ui.rafDmAsk', lbl:'הגרלה · בדיקה לפני הגרלה · האם אתה בטוח · {what} {inst}', ml:1 },
  { k:'ui.rafDmDone', lbl:'הגרלה · בדיקה לפני הגרלה · נשלח', ml:1 },
  { k:'ui.rafDmLbl', lbl:'הגרלה · בדיקה לפני הגרלה · תווית "דוגמה" בעמוד' },
  { k:'ui.rafDmName', lbl:'הגרלה · בדיקה לפני הגרלה · שם התלמיד לדוגמה' },
  { k:'ui.rafGoWin', lbl:'תוצאות · כפתור ללימוד השבוע — לזוכה' },
  { k:'ui.rafGoLose', lbl:'תוצאות · למי שלא זכה — השורה מעל הכפתור' },
  { k:'ui.hagGoWeek', lbl:'תוצאות · כפתור ללימוד השבוע — למי שלא זכה' },
  { k:'ui.hagMeCall', lbl:'תוצאות · לזוכה — מתחת לכפתור' },
  { k:'ui.rafPartW', lbl:'הגרלה · מצב · הודעה לזוכים' },
  { k:'ui.rafPartG', lbl:'הגרלה · מצב · הודעה כללית' },
  { k:'ui.rafS_none', lbl:'הגרלה · מצב · לא נשלחה' },
  { k:'ui.rafS_pend', lbl:'הגרלה · מצב · בשליחה' },
  { k:'ui.rafS_sent', lbl:'הגרלה · מצב · התקבלה לשיגור' },
  { k:'ui.rafS_fail', lbl:'הגרלה · מצב · לא יצאה' },
  { k:'ui.rafS_unk', lbl:'הגרלה · מצב · לא ידוע' },
  { k:'ui.rafS_skip', lbl:'הגרלה · מצב · אין זוכים' },
  { k:'ui.rafPartMsg', lbl:'הגרלה · פורסם, לא הכול יצא', ml:1 },
  { k:'ui.rafPstBtn', lbl:'הגרלה · כפתור בדיקת מצב' },
  { k:'ui.rafDadT', lbl:'הגרלה · הודעה להורי הזוכים · כותרת' },
  { k:'ui.rafDadB', lbl:'הגרלה · הודעה להורי הזוכים · נוסח', ml:1 },
  { k:'ui.rafPartD', lbl:'הגרלה · מצב · הודעה להורים' },
  { k:'ui.rafWaH', lbl:'הגרלה · פנייה לזוכים · כותרת' },
  { k:'ui.rafWaNote', lbl:'הגרלה · פנייה לזוכים · הסבר', ml:1 },
  { k:'ui.rafWaTx', lbl:'הגרלה · פנייה לזוכים · נוסח ברירת מחדל · {שם}', ml:1 },
  { k:'ui.rafWaDadTx', lbl:'הגרלה · פנייה לזוכים · נוסח להורה · {שם}', ml:1 },
  { k:'ui.rafWaKid', lbl:'הגרלה · פנייה לזוכים · כפתור לזוכה' },
  { k:'ui.rafWaDad', lbl:'הגרלה · פנייה לזוכים · כפתור להורה' },
  { k:'ui.adBtnSent', lbl:'הגרלה · פנייה לזוכים · המודעה נשלחה ({t})' },
  { k:'ui.zchCoAd', lbl:'תצוגת רכז · מודעה לרכז' },
  { k:'ui.zchCoAdSent', lbl:'תצוגת רכז · המודעה נשלחה ({t})' },
  { k:'ui.zchCoWinTx', lbl:'תצוגת רכז · וואטסאפ לרכז בלי שובר · {רכז} {שם} {ישיבה}', ml:1 },
  { k:'ui.zchCoWinTxN', lbl:'תצוגת רכז · וואטסאפ לרכז — כמה זוכים מאותה ישיבה · {רכז} {ישיבה} {שמות}', ml:1 },
  { k:'ui.zchToDoN', lbl:'תצוגת רכז · כמה פניות לרכזים נשארו ({n})' },
  { k:'ui.zchToDo1', lbl:'תצוגת רכז · נשארה פנייה אחת' },
  { k:'ui.zchAllDone', lbl:'תצוגת רכז · אין משימות פתוחות' },
  { k:'ui.zchDoneH', lbl:'תצוגת רכז · כותרת הכרטיסים שהושלמו ({n})' },
  { k:'ui.zchMore', lbl:'תצוגת רכז · "עוד" — פעולות נדירות לזוכה' },
  { k:'ui.zchCoOf', lbl:'תצוגת רכז · שם הרכז בכרטיס הישיבה ({name})' },
  { k:'ui.zchCoVchBtn', lbl:'תצוגת רכז · זוכה בלי אפליקציה — שליחת השובר לרכז' },
  { k:'ui.zchCoPickTx', lbl:'תצוגת רכז · זוכה בלי אפליקציה — וואטסאפ לרכז עם קישור הבחירה · {רכז} {שם} {ישיבה} {קישור}', ml:1 },
  { k:'ui.zchCoPickLbl', lbl:'תצוגת רכז · תיאור אייקון קישור הבחירה' },
  { k:'ui.rafCoT', lbl:'הגרלה · התראה לרכז שמישהו מהישיבה זכה — כותרת ({name} {inst})' },
  { k:'ui.rafCoB', lbl:'הגרלה · התראה לרכז שמישהו מהישיבה זכה — גוף ({name} {inst})' },
  { k:'ui.rafWaCo', lbl:'הגרלה · פנייה לזוכים · כפתור לרכז (זוכה מהנוכחות בלי אפליקציה) · {name}' },
  { k:'ui.rafWaCoTx', lbl:'הגרלה · פנייה לזוכים · נוסח לרכז · {רכז} {שם} {ישיבה}', ml:1 },
  { k:'ui.rafWaVchTx', lbl:'תצוגת רכז · וואטסאפ לזוכה עם השובר · {שם} {פרס} {קוד} {קישור} {תוקף}', ml:1 },
 
  { k:'ui.wmTot', lbl:'הודעות זכייה · סך הכול {n}' },
  { k:'ui.wmBySt', lbl:'הודעות זכייה · לפי מצב {p} {v} {w} {r}' },
  { k:'ui.wmStP', lbl:'הודעות זכייה · מצב: לבחור פרס' }, { k:'ui.wmStV', lbl:'הודעות זכייה · מצב: השובר מוכן' },
  { k:'ui.wmStW', lbl:'הודעות זכייה · מצב: ממתין לשובר' }, { k:'ui.wmStR', lbl:'הודעות זכייה · מצב: תזכורת {d}' },
  { k:'ui.wmSeenAt', lbl:'הודעות זכייה · ראה שזכה {t}' }, { k:'ui.wmNoSeen', lbl:'הודעות זכייה · עוד לא נכנס' },
  { k:'ui.wmFirstAt', lbl:'הודעות זכייה · הודעה ראשונה {t}' }, { k:'ui.wmWill', lbl:'הודעות זכייה · ישלח {s} {to}' },
  { k:'ui.wmOkBtn', lbl:'הודעות זכייה · זוכה בלי אפליקציה · כפתור "ההודעה יצאה" (מכאן נספר השבוע)' },
  { k:'ui.wmOkAt', lbl:'הודעות זכייה · אושר שיצאה {t}' },
  { k:'ui.wmVStale', lbl:'הודעות זכייה · שובר מוכן: השובר או הנמען התחלפו בינתיים (המסך מתרענן)' },
  { k:'ui.wmVWaAt', lbl:'הודעות זכייה · שובר מוכן שנפתח בוואטסאפ ({t})' },
  { k:'ui.wmVWaFail', lbl:'הודעות זכייה · שובר מוכן: הפתיחה בוואטסאפ לא נרשמה' },
  { k:'ui.wmVWaBlk', lbl:'הודעות זכייה · שובר מוכן: הדפדפן חסם את חלון הוואטסאפ' },
  { k:'ui.wmVWaAgain', lbl:'הודעות זכייה · שובר מוכן: האימות לקח זמן - לחצו שוב לפתיחת וואטסאפ' },
  { k:'ui.wmApDue', lbl:'הודעות זכייה · שבוע אחרי התזכורת בלי בחירה · {d} ימים (תצוגה בלבד)' },
  { k:'ui.wrepBtn', lbl:'החלפת זוכה · כפתור' }, { k:'ui.wrepHint', lbl:'החלפת זוכה · הסבר', ml:1 },
  { k:'ui.wrepQ', lbl:'החלפת זוכה · שדה השם' }, { k:'ui.wrepFind', lbl:'החלפת זוכה · חיפוש' },
  { k:'ui.wrepNone', lbl:'החלפת זוכה · לא נמצא' }, { k:'ui.wrepPick', lbl:'החלפת זוכה · כפתור בחירה {n}' },
  { k:'ui.wrepApp', lbl:'החלפת זוכה · עם אפליקציה' }, { k:'ui.wrepNoApp', lbl:'החלפת זוכה · בלי אפליקציה' },
  { k:'ui.wrepClose', lbl:'החלפת זוכה · סגירה' }, { k:'ui.wrepDone', lbl:'החלפת זוכה · הוחלף {t}' },
  { k:'ui.wrepPushBtn', lbl:'החלפת זוכה · כפתור התראה {w} {d}' }, { k:'ui.wrepNoDev', lbl:'החלפת זוכה · אין מכשיר עם התראות' },
  { k:'ui.wrepPushed', lbl:'החלפת זוכה · התראה נשלחה {t}' }, { k:'ui.wrepPushNo', lbl:'החלפת זוכה · עוד לא נשלחה התראה' }, { k:'ui.wmByTo', lbl:'הודעות זכייה · לפי נמען {s} {d} {c} {n}' },
  { k:'ui.wmToD', lbl:'הודעות זכייה · אל ההורה' },
 
  { k:'ui.wmToS', lbl:'הודעות זכייה · אל התלמיד' },
  { k:'ui.wmToC', lbl:'הודעות זכייה · אל הרכז {n}' },
  { k:'ui.wmSend', lbl:'הודעות זכייה · כפתור שלח' }, { k:'ui.wmSendCo', lbl:'הודעות זכייה · לרכז במקום {n}' },
  { k:'ui.wmNoneH', lbl:'הודעות זכייה · אין לאן לשלוח' },
  { k:'ui.wmOut', lbl:'הודעות זכייה · כבר לא צריך', ml:1 },
  { k:'ui.wmErr', lbl:'הודעות זכייה · לא נשמר' },
  { k:'ui.wmS1', lbl:'הודעת זכייה לתלמיד · לבחור פרס · {שם} {מלא} {ישיבה} {קישור}', ml:1 },
  { k:'ui.wmS2', lbl:'הודעת זכייה לתלמיד · השובר מוכן · {שם} {פרס} {קישור}', ml:1 },
  { k:'ui.wmS3', lbl:'הודעת זכייה לתלמיד · ממתין לשובר · {שם} {פרס}', ml:1 },
  { k:'ui.wmD1', lbl:'הודעת זכייה להורה (הבן בלי אפליקציה) · לבחור פרס · {שם} {קישור}', ml:1 },
  { k:'ui.wmD2', lbl:'הודעת זכייה להורה · השובר מוכן · {שם} {פרס} {קישור}', ml:1 },
  { k:'ui.wmD3', lbl:'הודעת זכייה להורה · ממתין לשובר · {שם} {פרס}', ml:1 },
  { k:'ui.wmFrom', lbl:'הודעת זכייה · שורת השולח (בסוף ההודעה, לתלמיד, להורה ולרכז; ריק = בלי)' },
  { k:'ui.wmC1', lbl:'הודעת זכייה לרכז · לבחור פרס · {רכז} {מלא} {ישיבה} {קישור}', ml:1 },
  { k:'ui.wmC2', lbl:'הודעת זכייה לרכז · השובר מוכן · {רכז} {מלא} {ישיבה} {פרס} {קישור}', ml:1 },
  { k:'ui.wmC3', lbl:'הודעת זכייה לרכז · ממתין לשובר · {רכז} {מלא} {ישיבה} {פרס}', ml:1 },
  { k:'ui.wmS4', lbl:'תזכורת (שבוע אחרי הודעה שיצאה, בלי בחירה) לתלמיד · {שם} {קישור}', ml:1 },
  { k:'ui.wmD4', lbl:'תזכורת (שבוע אחרי הודעה שיצאה, בלי בחירה) להורה · {שם} {קישור}', ml:1 },
  { k:'ui.wmC4', lbl:'תזכורת (שבוע אחרי הודעה שיצאה, בלי בחירה) לרכז · {רכז} {מלא} {ישיבה} {קישור}', ml:1 },
  { k:'ui.rafWaCoVchTx', lbl:'תצוגת רכז · וואטסאפ לרכז עם השובר · {רכז} {שם} {ישיבה} {פרס} {קוד} {קישור} {תוקף}', ml:1 },
  { k:'ui.zchWaSent', lbl:'תצוגת רכז · כפתור וואטסאפ שכבר נלחץ · {b}' },
  { k:'ui.rafWaCoNone', lbl:'הגרלה · פנייה לזוכים · אין רכז מזוהה' },
  { k:'ui.rafWaCoNoPh', lbl:'הגרלה · פנייה לזוכים · לרכז אין טלפון · {name}' },
  { k:'ui.rafWaCoErr', lbl:'הגרלה · פנייה לזוכים · פרטי הרכז לא נקראו' },
  { k:'ui.adBtn', lbl:'מודעת זוכה · כפתור' },
  { k:'ui.adBrand1', lbl:'מודעת זוכה · שם התוכנית (שורה 1)' },
  { k:'ui.adBrand2', lbl:'מודעת זוכה · שם התוכנית (שורה 2, לפני השנה)' },
  { k:'ui.adTitle1', lbl:'מודעת זוכה · כותרת · זוכה אחד' },
  { k:'ui.adTitleN', lbl:'מודעת זוכה · כותרת · כמה זוכים' },
  { k:'ui.adHi', lbl:'מודעת זוכה · מעל השם' },
  { k:'ui.adStu', lbl:'מודעת זוכה · מתחת לשם · זוכה אחד · {inst}' },
  { k:'ui.adStuN', lbl:'מודעת זוכה · מתחת לשמות · כמה זוכים · {inst}' },
  { k:'ui.adWon1', lbl:'מודעת זוכה · הגרלה שבועית · זוכה אחד' },
  { k:'ui.adWonN', lbl:'מודעת זוכה · הגרלה שבועית · כמה זוכים' },
  { k:'ui.adChWon', lbl:'מודעת זוכה · חבר מביא חבר' },
  { k:'ui.adChPrize', lbl:'מודעת זוכה · חבר מביא חבר · הפרס' },
  { k:'ui.adAllBtn', lbl:'הגרלה · פנייה לזוכים · כפתור מודעת כל הזוכים' },
  { k:'ui.adTblBtn', lbl:'הגרלה · פנייה לזוכים · כפתור מודעת השולחן הזוכה' },
  { k:'ui.hotWkT', lbl:'דחוף · כותרת שבוע · {p} הפרשה {d} הדף' },
  { k:'ui.hotWkTp', lbl:'דחוף · כותרת שבוע בלי דף (חופשה) · {p} הפרשה' },
  { k:'ui.hotWkDay', lbl:'דחוף · כותרת שבוע שאינו בלוח · {t} תאריך הפרסום' },
  { k:'ui.hotAgo1', lbl:'דחוף · פתוח משבוע שעבר' },
  { k:'ui.hotAgo2', lbl:'דחוף · פתוח מלפני שבועיים' },
  { k:'ui.hotAgoN', lbl:'דחוף · פתוח מלפני כמה שבועות · {n}' },
  { k:'ui.hotAdTaskT', lbl:'דחוף · משימה · הפקת מודעת זוכים · {t} תאריך פרסום ההגרלה' },
  { k:'ui.hotWait', lbl:'דחוף · מחכה כמה ימים · {n}' },
  { k:'ui.hotWait1', lbl:'דחוף · מחכה יום אחד' },
  { k:'ui.hotWait0', lbl:'דחוף · מחכה מהיום' },
  { k:'ui.hotWmN', lbl:'דחוף · בתוך שבוע · זוכים שממתינים להודעה ({n})' },
  { k:'ui.hotWm1', lbl:'דחוף · בתוך שבוע · זוכה אחד שממתין להודעה' },
  { k:'ui.hotWmGo', lbl:'דחוף · בתוך שבוע · כפתור לרשימת הזוכים' },
  { k:'ui.hotSendSub', lbl:'דחוף · בתוך שבוע · שוברים לשליחה ({n})' },
  { k:'ui.hotWaitSub', lbl:'דחוף · בתוך שבוע · ממתינים לשובר ({n})' },
  { k:'ui.hotAdTask', lbl:'דחוף · משימה · הפקת מודעת זוכים' },
  { k:'ui.hotTblAdTask', lbl:'דחוף · משימה · הפקת מודעת שולחן' },
  { k:'ui.hotTaskDone', lbl:'דחוף · משימה · כפתור בוצע' },
  { k:'ui.hotTblOf', lbl:'דחוף · שולחן · כותרת · {g} ראש השולחן {t} תאריך האישור' },
  { k:'ui.hotTblOpen', lbl:'דחוף · שולחן שלא נמסר · לפני הצעדים' },
  { k:'ui.hotTblStVch', lbl:'דחוף · שולחן · צעד שובר' },
  { k:'ui.hotTblStWa', lbl:'דחוף · שולחן · צעד וואטסאפ' },
  { k:'ui.hotTblStCode', lbl:'דחוף · שולחן · צעד קוד מסירה' },
  { k:'ui.hotTblGo', lbl:'דחוף · שולחן · כפתור למסך חבר מביא חבר' },
  { k:'ui.adSend', lbl:'מודעת זוכה · כפתור שליחה' },
  { k:'ui.adSave', lbl:'מודעת זוכה · כפתור שמירה' },
  { k:'ui.adWaCo', lbl:'מודעת זוכה · העתקה ופתיחת וואטסאפ של הרכז ({name})' },
  { k:'ui.adWaHint', lbl:'מודעת זוכה · הסבר מתחת לכפתור הרכז' },
  { k:'ui.adWaFail', lbl:'מודעת זוכה · ההעתקה נכשלה' },
  { k:'ui.adClose', lbl:'מודעת זוכה · סגירה' },
  { k:'ui.adFail', lbl:'מודעת זוכה · כישלון' },
  { k:'ui.rafPrzNone', lbl:'הגרלה · פרס · עוד לא בחר' },
  { k:'ui.rafPrzByMe', lbl:'הגרלה · פרס · בחר בעצמו · {p}' },
  { k:'ui.vchWait', lbl:'שוברים · אחרי בחירה כשאין במלאי (לזוכה)' },
  { k:'ui.vchAutoT', lbl:'שוברים · התראה כשהפרס נבחר אוטומטית — כותרת ({p} {name})' },
  { k:'ui.vchAutoB', lbl:'שוברים · התראה כשהפרס נבחר אוטומטית — גוף ({p} {name})' },
  { k:'ui.zchSaw', lbl:'מסך הזוכים לרכז · ראה שזכה ({t})' },
  { k:'ui.zchNotSaw', lbl:'מסך הזוכים לרכז · עוד לא ראה שזכה' },
  { k:'ui.zchNoPush', lbl:'מסך הזוכים לרכז · לא מחובר להתראות' },
  { k:'ui.zchNoPick', lbl:'מסך הזוכים לרכז · עוד לא בחר ({t})' },
  { k:'ui.zchNoPick0', lbl:'מסך הזוכים לרכז · עוד לא בחר (בלי מועד)' },
  { k:'ui.zchWonDaf', lbl:'מסך הזוכים לרכז · ליד כל זוכה — על איזה דף זכה ({d} = הדף)' },
  { k:'ui.vchGotT', lbl:'שוברים · התראה כשהשובר הגיע מהמלאי — כותרת ({name})' },
  { k:'ui.vchGotB', lbl:'שוברים · התראה כשהשובר הגיע מהמלאי — גוף ({name})' },
  { k:'ui.hotVch', lbl:'דחוף · שוברים לשליחה ({n})' },
  { k:'ui.hotVchWait', lbl:'דחוף · ממתינים לשובר — אין במלאי ({n})' },
  { k:'ui.hotDup', lbl:'דחוף · הגרלה שנחסמה (הרצה שנייה) — כותרת' },
  { k:'ui.hotDupP', lbl:'דחוף · הגרלה שנחסמה — הסבר' },
  { k:'ui.hotDupLine', lbl:'דחוף · הגרלה שנחסמה — שורה · {kind} {sun} {at} {who}' },
  { k:'ui.hotDupWk', lbl:'דחוף · הגרלה שנחסמה — שבוע {wk}' },
  { k:'ui.hotDupGo', lbl:'דחוף · הגרלה שנחסמה — כפתור להגרלות שנערכו' },
  { k:'ui.hotDupOk', lbl:'דחוף · הגרלה שנחסמה — ראיתי' },
  { k:'ui.vchCpPh', lbl:'שוברים · כפתור העתקת הטלפון' },
  { k:'ui.vchCpTx', lbl:'שוברים · כפתור העתקת ההודעה' },
  { k:'ui.vchCopied', lbl:'שוברים · "הועתק"' },
  { k:'ui.vchNoPh', lbl:'שוברים · אין טלפון לזוכה' },
  { k:'ui.vchStSent', lbl:'תצוגת רכז · שובר שנשלח ({t})' },
  { k:'ui.hgH', lbl:'HappyGift · HappyGift — הפקת שוברים' },
  { k:'ui.hgAutoP', lbl:'HappyGift · הסבר האוטומטי', ml:1 },
  { k:'ui.hgBud', lbl:'HappyGift · יתרה · {l} {t} {s}' },
  { k:'ui.hgBudUnk', lbl:'HappyGift · שוברים בלי מחיר · {n}' },
  { k:'ui.hgStopH', lbl:'HappyGift · נעצר · {w}' },
  { k:'ui.hgResume', lbl:'HappyGift · כפתור המשך' },
  { k:'ui.hgNoBudH', lbl:'HappyGift · אין תקציב · {m}' },
  { k:'ui.hgBudAddL', lbl:'HappyGift · שדה הטענה' },
  { k:'ui.hgBudAdd', lbl:'HappyGift · כפתור הטענה' },
  { k:'ui.hgRunNow', lbl:'HappyGift · הפעלה עכשיו' },
  { k:'ui.hgLast', lbl:'HappyGift · ריצה אחרונה · {t}' },
  { k:'ui.hgRunOk', lbl:'HappyGift · הופעל · {o} {s}' },
  { k:'ui.hgRunNone', lbl:'HappyGift · הופעל, אין ממתינים' },
  { k:'ui.hgP', lbl:'HappyGift · השובר מופק בלי SMS ונשמר כאן. לזוכה הוא מגיע רק אחרי "הכנסה ' },
  { k:'ui.hgCoupons', lbl:'HappyGift · טעינת הקופונים מהחשבון' },
  { k:'ui.hgBusy', lbl:'HappyGift · רגע…' },
  { k:'ui.hgBusyS', lbl:'HappyGift · השרת עסוק — נסו שוב בעוד רגע' },
  { k:'ui.hgNoEnv', lbl:'HappyGift · חסרים משתני סביבה ב-Vercel: {list}' },
  { k:'ui.hgErr', lbl:'HappyGift · לא הצליח: {m}' },
  { k:'ui.hgCouponsH', lbl:'HappyGift · הקופונים בחשבון ({n})' },
  { k:'ui.hgLoaded', lbl:'HappyGift · נטען בסכום' },
  { k:'ui.hgFixed', lbl:'HappyGift · שובר קבוע' },
  { k:'ui.hgRange', lbl:'HappyGift · טווח: {a}–{b}' },
  { k:'ui.hgAmtL', lbl:'HappyGift · סכום לטעינה (₪)' },
  { k:'ui.hgAmtNeed', lbl:'HappyGift · כתבו סכום לטעינה' },
  { k:'ui.hgOrder', lbl:'HappyGift · הפקת שובר אחד' },
  { k:'ui.hgListH', lbl:'HappyGift · שוברים שהופקו' },
  { k:'ui.hgListLoad', lbl:'HappyGift · רענון הרשימה' },
  { k:'ui.hgNoList', lbl:'HappyGift · עוד לא הופקו שוברים.' },
  { k:'ui.hgStSent', lbl:'HappyGift · נשלח — אין תשובה עדיין' },
  { k:'ui.hgStUnk', lbl:'HappyGift · לא ידוע אם הוזמן' },
  { k:'ui.hgStErr', lbl:'HappyGift · שגיאה' },
  { k:'ui.hgStOk', lbl:'HappyGift · הופק — ממתין להכנסה למלאי' },
  { k:'ui.hgStIn', lbl:'HappyGift · במלאי' },
  { k:'ui.hgExp', lbl:'HappyGift · בתוקף עד {x}' },
  { k:'ui.hgOpen', lbl:'HappyGift · פתיחת השובר' },
  { k:'ui.hgCopy', lbl:'HappyGift · העתקת הקוד' },
  { k:'ui.hgPrzL', lbl:'HappyGift · לאיזה פרס?' },
  { k:'ui.hgStockBtn', lbl:'HappyGift · הכנסה למלאי' },
  { k:'ui.hgRetry', lbl:'HappyGift · ניסיון חוזר (אותו מזהה)' },
  { k:'ui.hgRetryOld', lbl:'HappyGift · עברו 3 שעות — ניסיון חוזר עלול להזמין פעמיים. לבירור מול Hap' },
  { k:'ui.hgDone', lbl:'HappyGift · השובר הופק ונשמר.' },
  { k:'ui.hgNotSaved', lbl:'HappyGift · השובר הופק אבל לא נשמר בגיליון. הקוד: {c}. לחצו "ניסיון חוזר' },
  { k:'ui.hgProc', lbl:'HappyGift · HappyGift עדיין מעבד את ההזמנה. נסו שוב בעוד דקה (אותו מזהה)' },
  { k:'ui.hgUnknown', lbl:'HappyGift · לא התקבלה תשובה. "ניסיון חוזר" עם אותו מזהה לא יזמין פעמיים.' },
  { k:'ui.hgStocked', lbl:'HappyGift · נכנס למלאי.' },
  { k:'ui.hgRaw', lbl:'HappyGift · פרטים טכניים' },
  { k:'ui.vchStWait', lbl:'תצוגת רכז · בחר ואין במלאי' },
  { k:'ui.rafPrzSwap', lbl:'תצוגת רכז · בחירה להחלפת הפרס של זוכה' },
  { k:'ui.vchAdmH', lbl:'שוברים בניהול · כותרת' },
  { k:'ui.vchLoad', lbl:'שוברים בניהול · טעינה' },
  { k:'ui.vchBusy', lbl:'שוברים בניהול · בטעינה' },
  { k:'ui.vchFail', lbl:'שוברים בניהול · אין תשובה', ml:1 },
  { k:'ui.vchStockH', lbl:'שוברים בניהול · מלאי' },
  { k:'ui.vchStockRow', lbl:'שוברים בניהול · שורת מלאי · {a} {s} {u} {x}' },
  { k:'ui.vchNone', lbl:'שוברים בניהול · אין מלאי' },
  { k:'ui.vchLow', lbl:'שוברים בניהול · מלאי נמוך · {n} {list}' },
  { k:'ui.vchAddH', lbl:'שוברים בניהול · הוספה — כותרת' },
  { k:'ui.vchAddP', lbl:'שוברים בניהול · הוספה — הסבר', ml:1 },
  { k:'ui.vchFile', lbl:'שוברים בניהול · בחירת קובץ' },
  { k:'ui.vchPasteL', lbl:'שוברים בניהול · הדבקה' },
  { k:'ui.vchParse', lbl:'שוברים בניהול · קריאת השורות' },
  { k:'ui.vchMap', lbl:'שוברים בניהול · איזה פרס · {t} {n}' },
  { k:'ui.vchMapAll', lbl:'שוברים בניהול · איזה פרס (בלי סוג) · {n}' },
  { k:'ui.vchMapPick', lbl:'שוברים בניהול · בחירת פרס' },
  { k:'ui.vchNoRows', lbl:'שוברים בניהול · אין שורות' },
  { k:'ui.vchAddBtn', lbl:'שוברים בניהול · הוספה · {n}' },
  { k:'ui.vchAdded', lbl:'שוברים בניהול · נוספו · {n}' },
  { k:'ui.vchAddDup', lbl:'שוברים בניהול · כבר במלאי · {n}' },
  { k:'ui.vchAddBad', lbl:'שוברים בניהול · שורות שנדחו · {n}' },
  { k:'ui.vchAddFail', lbl:'שוברים בניהול · לא אומת', ml:1 },
  { k:'ui.vchListH', lbl:'שוברים בניהול · שיצאו · {n}' },
  { k:'ui.vchBackH', lbl:'שוברים בניהול · שלא חולקו · {n}' },
  { k:'ui.vchBackVoid', lbl:'שוברים בניהול · שלא חולקו · בוטל · {name}' },
  { k:'ui.vchBackSeen', lbl:'שוברים בניהול · שלא חולקו · נצפה' },
  { k:'ui.vchBackExp', lbl:'שוברים בניהול · שלא חולקו · תוקף · {x}' },
  { k:'ui.vchBackBtn', lbl:'שוברים בניהול · החזרה למלאי' },
  { k:'ui.vchBackOk', lbl:'שוברים בניהול · חזר למלאי' },
  { k:'ui.vchHowMe', lbl:'שוברים בניהול · בחר באפליקציה' },
  { k:'ui.vchHowCo', lbl:'שוברים בניהול · דרך הרכז' },
  { k:'ui.vchHowAuto', lbl:'שוברים בניהול · הוגרל' },
  { k:'ui.vchStUsed', lbl:'שוברים בניהול · מומש' },
  { k:'ui.vchStExp', lbl:'שוברים בניהול · פג תוקף' },
  { k:'ui.vchWaLine', lbl:'פנייה לזוכים · השובר · {t} {c} {x}' },
  { k:'ui.vchCopy', lbl:'פנייה לזוכים · העתקת השובר' },
  { k:'ui.vchCopyTx', lbl:'פנייה לזוכים · הנוסח המועתק · {c} {u} {x}', ml:1 },
  { k:'ui.przVchApp', lbl:'פרסים ותקציב · השובר נשלח באפליקציה · {t}' },
  { k:'ui.rafPrzByAdm', lbl:'הגרלה · פרס · סומן בניהול · {p}' },
  { k:'ui.rafPrzByAuto', lbl:'הגרלה · פרס · הוגרל · {p}' },
  { k:'ui.rafPrzArr', lbl:'הגרלה · פרס · נמסר' },
  { k:'ui.rafPrzSet', lbl:'הגרלה · פרס · בורר הסימון' },
  { k:'ui.rafPrzSetQ', lbl:'הגרלה · פרס · האם אתה בטוח · {name} {p}' },
  { k:'ui.rafRedo', lbl:'הגרלה · הגרלה מחדש במוסד · כפתור' },
  { k:'ui.rafRedoQ', lbl:'הגרלה · הגרלה מחדש במוסד · האם אתה בטוח · {inst} {name}', ml:1 },
  { k:'ui.rafRedoDone', lbl:'הגרלה · הגרלה מחדש במוסד · בוצע · {name}', ml:1 },
  { k:'ui.rafMoreN', lbl:'הגרלה · השלמת ההודעה הכללית · {n} מכשירים', ml:1 },
  { k:'ui.rafMore', lbl:'הגרלה · השלמת ההודעה הכללית · כפתור' },
  { k:'ui.rafMoreQ', lbl:'הגרלה · השלמת ההודעה הכללית · האם אתה בטוח · {n}', ml:1 },
  { k:'ui.rafZchBtn', lbl:'הגרלה · כפתור העתקת הקישור לזוכים' },
  { k:'ui.zchCoBtn', lbl:'הגרלה · כפתור רשימת הזוכים בתצוגת רכז' },
  { k:'ui.rafZchNote', lbl:'הגרלה · הסבר מתחת לקישור לזוכים', ml:1 },
  { k:'ui.rafDlv', lbl:'הגרלה · מסירה · {list}' },
  { k:'ui.rafDlvNone', lbl:'הגרלה · אין דיווח מסירה' },
  { k:'ui.rafAllOk', lbl:'הגרלה · שתי ההודעות יצאו' },
  { k:'ui.rafRetry', lbl:'הגרלה · כפתור שליחה חוזרת' },
  { k:'ui.rafRetryQ', lbl:'הגרלה · אישור שליחה חוזרת · {list}', ml:1 },
  { k:'ui.rafUnkHow', lbl:'הגרלה · הסבר "לא ידוע"', ml:1 },
  { k:'ui.rafForce', lbl:'הגרלה · שליחה בכל זאת' },
  { k:'ui.rafRetryAud', lbl:'הגרלה · הקהל לשליחה חוזרת · {wd} {gd}' },
  { k:'ui.rafModeI', lbl:'הגרלה · לשונית לפי מוסדות' },
  { k:'ui.rafModeG', lbl:'הגרלה · לשונית הגרלה כללית' },
  { k:'ui.rafGenRule', lbl:'הגרלה כללית · הסבר', ml:1 },
  { k:'ui.rafGenN', lbl:'הגרלה כללית · כמה זוכים' },
  { k:'ui.rafGenShort', lbl:'הגרלה כללית · ביקשו יותר מהזכאים · {n} {e}' },
  { k:'ui.rafAutoH', lbl:'הגרלות השבוע בלחיצה · כותרת' },
  { k:'ui.rafAutoP', lbl:'הגרלות השבוע בלחיצה · הסבר · {n}', ml:1 },
  { k:'ui.rafAutoBtn', lbl:'הגרלות השבוע בלחיצה · כפתור' },
  { k:'ui.rafAutoWhen', lbl:'מסך ההגרלה · שורת מצב — לפני ההגרלות של השבוע' },
  { k:'ui.rafAutoDone', lbl:'מסך ההגרלה · שורת מצב — אחרי ההגרלות ({raf} {ch})' },
  { k:'ui.rafAutoRafOk', lbl:'מסך ההגרלה · שורת מצב — ההגרלה הכללית פורסמה' },
  { k:'ui.rafAutoRaf', lbl:'הגרלות השבוע · תוצאה כללית · {s}' },
  { k:'ui.rafAutoCh', lbl:'הגרלות השבוע · תוצאה שולחנות · {s}' },
  { k:'ui.rafAutoNo', lbl:'הגרלות השבוע · לא בוצע · {s}' },
  { k:'ui.rafBnWho', lbl:'בונוס · על מי' },
  { k:'ui.rafBnAll', lbl:'בונוס · כל התלמידים' },
  { k:'ui.rafBnInst', lbl:'בונוס · מוסדות' },
  { k:'ui.rafBnTbl', lbl:'בונוס · שולחנות' },
  { k:'ui.rafBnPick', lbl:'בונוס · בחירת מוסדות' },
  { k:'ui.rafBnElig', lbl:'בונוס · זכאים במוסד · {n}' },
  { k:'ui.rafBnPer', lbl:'בונוס · זוכה בכל מוסד' },
  { k:'ui.rafBnN', lbl:'בונוס · זוכים מכולם' },
  { k:'ui.rafBnGo', lbl:'בונוס · כפתור הגרלה' },
  { k:'ui.rafBnTblP', lbl:'בונוס · שולחנות · הסבר', ml:1 },
  { k:'ui.rafBnTblWon', lbl:'בונוס · השולחן שזכה · {names}' },
  { k:'ui.rafBnTblOk', lbl:'בונוס · אישור השולחן' },
  { k:'ui.rafBnTblDone', lbl:'בונוס · השולחן אושר' },
  { k:'ui.rafPendH', lbl:'מסך ההגרלה · ממתינה לפרסום' },
  { k:'ui.sumH', lbl:'הגרלת סכום · כותרת' },
  { k:'ui.sumClose', lbl:'הגרלת סכום · סגירה' },
  { k:'ui.sumCur', lbl:'הגרלת סכום · סימן המטבע' },
  { k:'ui.sumDraw', lbl:'הגרלת סכום · כפתור הגרל' },
  { k:'ui.sumDry', lbl:'הגרלת סכום · הדגמה בלי רישום' },
  { k:'ui.sumDryOn', lbl:'הגרלת סכום · מסך הזוכה בהדגמה' },
  { k:'ui.sumCnt', lbl:'הגרלת סכום · כמה ברשימה · {n} {k}' },
  { k:'ui.sumMinL', lbl:'הגרלת סכום · מינימום דפים (ליד הגלגלת)' },
  { k:'ui.sumDafs', lbl:'הגרלת סכום · מספר דפים · {n}' },
  { k:'ui.sumWinDafs', lbl:'הגרלת סכום · מסך הזוכה · מספר הדפים · {n}' },
  { k:'ui.sumVdGot', lbl:'הגרלת סכום · רשימת החלוקה · ליד שם מי שסומן שקיבל שובר' },
  { k:'ui.sumVdFail', lbl:'הגרלת סכום · רשימת החלוקה · סימון "קיבל שובר" לא נשמר' },
  { k:'ui.sumVdNew', lbl:'הגרלת סכום · רשימת החלוקה · כפתור חלוקה חדשה (ניהול בלבד)' },
  { k:'ui.sumVdNewFail', lbl:'הגרלת סכום · רשימת החלוקה · חלוקה חדשה לא נפתחה' },
  { k:'ui.sumSong', lbl:'הגרלת סכום — מנגינה בזמן ההגרלה (קישור יוטיוב; ריק = בלי)' },
  { k:'ui.sumNone', lbl:'הגרלת סכום · רשימה ריקה' },
  { k:'ui.sumWinH', lbl:'הגרלת סכום · כותרת מסך הזוכה' },
  { k:'ui.sumAgain', lbl:'הגרלת סכום · הגרל שוב' },
  { k:'ui.sumBack', lbl:'הגרלת סכום · חזרה לרשימה' },
  { k:'ui.sumGkAll', lbl:'הגרלת סכום · כפתור מי משתתף · כשלא נבחרו שכבות' },
  { k:'ui.sumGkSome', lbl:'הגרלת סכום · כפתור מי משתתף · השכבות שנבחרו · {g}' },
  { k:'ui.sumGkH', lbl:'הגרלת סכום · מי משתתף · כותרת' },
  { k:'ui.sumGkCls', lbl:'הגרלת סכום · מי משתתף · פתיחת הכיתות בשכבה' },
  { k:'ui.sumGkClear', lbl:'הגרלת סכום · מי משתתף · כולם (ניקוי הבחירה)' },
  { k:'ui.sumGkDone', lbl:'הגרלת סכום · מי משתתף · סגירת החלון' },
  { k:'ui.rafLastH', lbl:'מסך ההגרלה · האחרונה השבוע' },
  { k:'ui.rafWinH', lbl:'מסך ההגרלה · הזוכים' },
  { k:'ui.rafAdvH', lbl:'מסך ההגרלה · כלים מתקדמים' },
  { k:'ui.rafAdvOld', lbl:'מסך ההגרלה · ההגרלה הישנה לפי מוסדות' },
  { k:'ui.rplOpen', lbl:'הגרלות שנערכו · הכפתור' },
  { k:'ui.rplP', lbl:'הגרלות שנערכו · הסבר' },
  { k:'ui.rplLoad', lbl:'הגרלות שנערכו · טוען' },
  { k:'ui.rplNone', lbl:'הגרלות שנערכו · אין' },
  { k:'ui.rplRow', lbl:'הגרלות שנערכו · שורה · {wk} {k} {n} {st}' },
  { k:'ui.rplKwk', lbl:'הגרלות שנערכו · סוג: השבועית' },
  { k:'ui.rplKbn', lbl:'הגרלות שנערכו · סוג: בונוס' },
  { k:'ui.rplKinst', lbl:'הגרלות שנערכו · סוג: לפי מוסדות' },
  { k:'ui.rplKhnk', lbl:'הגרלות שנערכו · סוג: חנוכה' },
  { k:'ui.rplDup', lbl:'הגרלות שנערכו · נחסמה בה הרצה שנייה' },
  { k:'ui.rplVoid', lbl:'הגרלות שנערכו · ביטול…' },
  { k:'ui.rplWhy', lbl:'הגרלות שנערכו · סיבת הביטול' },
  { k:'ui.rplVoidGo', lbl:'הגרלות שנערכו · כפתור הביטול' },
  { k:'ui.rplVoided', lbl:'הגרלות שנערכו · בוטלה אחרי פרסום · {why}' },
  { k:'ui.rplVch', lbl:'הגרלות שנערכו · שוברים ששויכו · {n}' },
  { k:'ui.rplFixH', lbl:'הגרלות שנערכו · הודעת תיקון — כותרת המקטע' },
  { k:'ui.rplFixT', lbl:'הגרלות שנערכו · הודעת תיקון — שדה כותרת' },
  { k:'ui.rplFixB', lbl:'הגרלות שנערכו · הודעת תיקון — שדה נוסח' },
  { k:'ui.rplFixGo', lbl:'הגרלות שנערכו · הודעת תיקון — שליחה' },
  { k:'ui.rplFixSent', lbl:'הגרלות שנערכו · הודעת תיקון נשלחה · {n}' },
  { k:'ui.rafAdvBack', lbl:'מסך ההגרלה · חזרה' },
  { k:'ui.rafGenApNote', lbl:'הגרלה כללית · לפני הפרסום', ml:1 },
  { k:'ui.rafGenAllOk', lbl:'הגרלה כללית · ההודעות יצאו' },
  { k:'ui.rafGenRetryAud', lbl:'הגרלה כללית · הקהל לשליחה חוזרת · {wd}' },
  { k:'ui.rafGenMore', lbl:'הגרלה כללית · הגרלה נוספת' },

  { g:'נוכחות — תלמיד לוחץ שכבה, כיתה ושם, ונרשם. {w} שבוע · {n} מספר · {c} כיתות · {slot} מועד. שעות: "08:00-09:30"' },
  { k:'amda.brand1',  lbl:'שם התוכנית — השורה הראשונה ליד הלוגו' },
  { k:'amda.brand2',  lbl:'שם התוכנית — השורה השנייה' },
  { k:'amda.title',   lbl:'הכותרת הגדולה בעמדה — בדף השבועי' },
  { k:'amda.titleO',  lbl:'הכותרת הגדולה בעמדה — בלימוד רגיל ובכותרת משלך' },
  { k:'amda.week',    lbl:'השורה שמתחת — מספר השבוע' },
  { k:'amda.pickG',   lbl:'השאלה מעל השכבות' },
  { k:'amda.pickC',   lbl:'השאלה מעל הכיתות' },
  { k:'amda.pickN',   lbl:'ההנחיה מעל השמות' },
  { k:'amda.done',    lbl:'מה שמופיע עם ה-✓ אחרי הלחיצה — בדף השבועי' },
  { k:'amda.doneO',   lbl:'מה שמופיע עם ה-✓ אחרי הלחיצה — בלימוד רגיל ובכותרת משלך' },
  { k:'amda.had',     lbl:'ליד שם של מי שכבר נרשם במועד הזה (היום, באותו מועד)' },
  { k:'amda.slotPray',   lbl:'מועד 1 — השם' },
  { k:'amda.slotPrayT',  lbl:'מועד 1 — השעות' },
  { k:'amda.slotB10',    lbl:'מועד 2 — השם' },
  { k:'amda.slotB10T',   lbl:'מועד 2 — השעות' },
  { k:'amda.slotB1230',  lbl:'מועד 3 — השם' },
  { k:'amda.slotB1230T', lbl:'מועד 3 — השעות' },
  { k:'amda.slotB1430',  lbl:'מועד 4 — השם' },
  { k:'amda.slotB1430T', lbl:'מועד 4 — השעות' },
  { k:'amda.slotNoded',  lbl:'בית המדרש הנודד — השם (נספר בנפרד)' },
  { k:'amda.slotNodedT', lbl:'בית המדרש הנודד — השעות' },
  { k:'amda.slotGen',    lbl:'רישום של איש צוות (רכז) — השם בגיליון ובדוחות' },
  { k:'amda.slotPrayBig',  lbl:'מועד 1 — השעה הגדולה באריח (ריק = שמש)' },
  { k:'amda.slotB10Big',   lbl:'מועד 2 — השעה הגדולה באריח' },
  { k:'amda.slotB1230Big', lbl:'מועד 3 — השעה הגדולה באריח' },
  { k:'amda.slotB1430Big', lbl:'מועד 4 — השעה הגדולה באריח' },
  { k:'amda.slotNodedBig', lbl:'בית המדרש הנודד — השעה הגדולה (ריק = ירח)' },
  { k:'amda.slotNow',      lbl:'התגית על המועד של עכשיו' },
  { k:'amda.exit',    lbl:'כפתור היציאה מהעמדה' },
  { k:'amda.exitAsk', lbl:'השאלה לפני היציאה' },
  { k:'amda.save',     lbl:'נוכחות — הכפתור הקבוע בתחתית' },
  { k:'amda.savePend', lbl:'נוכחות — מתחת ל"שמור", כשיש רישומים שלא אומתו · {n}' },
  { k:'amda.finQ',     lbl:'סיכום לפני השמירה — הכותרת' },
  { k:'amda.finN',     lbl:'סיכום — כמה נרשמו · {n}' },
  { k:'amda.finN0',    lbl:'סיכום — כשלא נרשם אף אחד' },
  { k:'amda.finGo',    lbl:'סיכום — כפתור השמירה' },
  { k:'amda.finQuit',  lbl:'סיכום — יציאה בלי לשמור' },
  { k:'amda.saving',   lbl:'בזמן השמירה — הכותרת' },
  { k:'amda.saveOk',   lbl:'אחרי אימות בגיליון' },
  { k:'amda.savePts',  lbl:'מתחת ל"נשמר בהצלחה" — אור עציון, נקודות לכל נוכחות · {n}' },
  { k:'amda.savePtsD', lbl:'מתחת ל"נשמר בהצלחה" — שאר המוסדות, נקודות על הדף · {n}' },
  { k:'amda.saveBad',  lbl:'שמירה שלא אומתה — הכותרת' },
  { k:'amda.saveBadN', lbl:'שמירה שלא אומתה — כמה חסרים · {n}' },
  { k:'amda.saveBadK', lbl:'שמירה שלא אומתה — כשהשינוי בסוג לא אומת' },
  { k:'amda.saveRetry',lbl:'שמירה שלא אומתה — "נסה שוב"' },
  { k:'amda.finFix',   lbl:'סיכום — כשיש תיקון סוג שעוד לא אומת' },
  { k:'amda.fixPend',  lbl:'ניהול ← נוכחות — תיקון סוג שעוד לא אומת' },
  { k:'amda.admH',    lbl:'ניהול — כותרת הכרטיס' },
  { k:'amda.admLead', lbl:'ניהול — ההסבר בראש המסך', ml:1 },
  { k:'amda.admWhen', lbl:'ניהול — השאלה מעל המועדים' },
  { k:'amda.admTrack',lbl:'ניהול — השאלה מעל המסכתות (כשיש שתיים)' },
  { k:'amda.admOpen', lbl:'ניהול — פתיחת העמדה לדף השבועי' },
  { k:'amda.admOpenO',lbl:'ניהול — פתיחת העמדה ללימוד רגיל' },
  { k:'amda.admOne',  lbl:'ניהול — כפתור פתיחת העמדה' },
  { k:'amda.admSelf', lbl:'ניהול — כפתור "אני מסמן בעצמי"' },
  { k:'amda.admDaf',  lbl:'ניהול — השאלה מעל מתג הדף השבועי' },
  { k:'amda.admDafOn',lbl:'ניהול — מתג: הדף השבועי' },
  { k:'amda.admDafOff',lbl:'ניהול — מתג: לימוד רגיל' },
  { k:'amda.admDafAuto',lbl:'ניהול — מתחת למתג, כשנקבע לפי השעה · {t} השעות' },
  { k:'amda.admDafHand',lbl:'ניהול — מתחת למתג, כשנבחר ידנית · {t} השעות' },
  { k:'amda.admDafTtl',lbl:'ניהול — מתג: כותרת משלי' },
  { k:'amda.ttlQ',     lbl:'ניהול — כותרת משלי: מעל השדה' },
  { k:'amda.ttlPh',    lbl:'ניהול — כותרת משלי: דוגמה בתוך השדה' },
  { k:'amda.ttlNeed',  lbl:'ניהול — כותרת משלי: הודעה כשפותחים בלי כותרת' },
  { k:'amda.ttlOld',   lbl:'ניהול — כותרת משלי: מעל הכותרות הקודמות' },
  { k:'amda.ttlDel',   lbl:'ניהול — כותרת משלי: תיאור כפתור המחיקה (קורא מסך)' },
  { k:'amda.dafTimes', lbl:'השעות שבהן הדף השבועי דלוק לבד — יום ושעות, בפסיקים (ה 14:00-14:45, א 11:30-12:30)' },
  { k:'amda.ambN',     lbl:'ניהול — רישומים שלא שויכו (שם כפול) · {n}' },
  { k:'amda.ambHow',   lbl:'ניהול — רישומים שלא שויכו: ההסבר' },
  { k:'amda.ambM',     lbl:'ניהול — רישומים שלא שויכו: כמה התאמות · {m}' },
  { k:'amda.quick',   lbl:'ניהול — הכפתור הקבוע למעלה: נוכחות' },
  { k:'amda.exitQ',   lbl:'עמדה — שאלת היציאה' },
  { k:'amda.exitD',   lbl:'עמדה — ביציאה: הדף השבועי' },
  { k:'amda.exitO',   lbl:'עמדה — ביציאה: לימוד רגיל' },
  { k:'amda.exitL',   lbl:'עמדה — ביציאה משיעור כיתה: שיעור כיתה' },
  { k:'amda.exitStay',lbl:'עמדה — ביציאה: חזרה' },
  { k:'amda.exitSwSub',lbl:'עמדה — ביציאה: מתחת למתג הדף השבועי' },
  { k:'amda.exitGo',  lbl:'עמדה — ביציאה: כפתור היציאה' },
  { k:'amda.dafName', lbl:'עמדה — הדף בשורה העליונה · {d}' },
  { k:'amda.chipD',   lbl:'עמדה — המתג למעלה כשהדף השבועי' },
  { k:'amda.chipO',   lbl:'עמדה — המתג למעלה בלימוד רגיל' },
  { k:'amda.slotChip',lbl:'עמדה — הכפתור שליד המועד (החלפת מועד)' },
  { k:'amda.slotQ',   lbl:'עמדה — החלפת מועד: הכותרת' },
  { k:'amda.slotSub', lbl:'עמדה — החלפת מועד: ההסבר' },
  { k:'amda.dafQ',    lbl:'עמדה — בחירת דף: הכותרת' },
  { k:'amda.kBoard',  lbl:'עמדה בשיעור כיתה — כפתור לוח הכיתה' },
  { k:'amda.kSeatOn', lbl:'עמדה בשיעור כיתה — בחירת מקום דלוקה' },
  { k:'amda.kSeatOff',lbl:'עמדה בשיעור כיתה — בחירת מקום כבויה' },
  { k:'amda.kindOk',  lbl:'ניהול — אחרי שינוי הסוג · {k}' },
  { k:'amda.kindFail',lbl:'ניהול — שינוי הסוג לא אומת' },
  { k:'amda.admInst', lbl:'ניהול — בורר בית הספר' },
  { k:'amda.admInstNone',lbl:'ניהול — בית ספר לא נבחר' },
  { k:'amda.admNoInst',lbl:'ניהול — אזהרה כשאין בית ספר', ml:1 },
  { k:'amda.admLoad', lbl:'ניהול — טעינת קובץ, כשאין עדיין רשימה' },
  { k:'amda.admRe',   lbl:'ניהול — החלפת הקובץ' },
  { k:'amda.admPull', lbl:'ניהול — טעינת הרשימה מהגיליון' },
  { k:'amda.admHint', lbl:'ניהול — איך הקובץ צריך להיראות', ml:1 },
  { k:'amda.admHave', lbl:'ניהול — מה נטען' },
  { k:'amda.admNone', lbl:'ניהול — אין רשימה' },
  { k:'amda.admSess', lbl:'ניהול — כמה נרשמו היום במועד שנבחר' },
  { k:'amda.admCntH', lbl:'ניהול — כותרת הספירה לכל תלמיד' },
  { k:'amda.admCntTot',lbl:'ניהול — סך הספירות' },
  { k:'amda.admCntRow',lbl:'ניהול — הספירה ליד כל תלמיד' },
  { k:'amda.admCntNone',lbl:'ניהול — אין עדיין רישומים' },
  { k:'amda.admCntL', lbl:'ניהול — שיעור כיתה ליד תלמיד' },
  { k:'amda.admCntLTot',lbl:'ניהול — סך שיעור כיתה' },
  { k:'amda.admOpenL',lbl:'ניהול — פתיחת העמדה לשיעור כיתה' },
  { k:'amda.admOpenLD',lbl:'ניהול — שיעור כיתה שלומדים בו את הדף' },
  { k:'amda.seatAskQ',lbl:'ניהול — השאלה על מפת המקומות' },
  { k:'amda.seatAskOff',lbl:'ניהול — בלי מקומות' },
  { k:'amda.seatAskOn',lbl:'ניהול — עם מפת הכיתה' },
  { k:'amda.seatDone',lbl:'עמדה — אחרי בחירת מקום' },
  { k:'amda.mkUndoP', lbl:'לוח — ביטול ✓' },
  { k:'amda.mkUndoD', lbl:'לוח — ביטול ✗' },
  { k:'amda.admCntP', lbl:'ניהול — השתתפות יפה ליד תלמיד' },
  { k:'amda.admCntD', lbl:'ניהול — ביטול תורה ליד תלמיד (באדום)' },
  { g:'נוכחות · רשימת נוכחים — לפי כיתות, ושיתוף לוואטסאפ. {t} כותרת · {d} תאריך · {i} בית ספר · {c} כיתה · {n} {k} {m} מספרים' },
  { k:'amda.repGo',    lbl:'ניהול ← נוכחות — הכפתור לרשימה' },
  { k:'amda.repBack',  lbl:'רשימה — חזרה' },
  { k:'amda.repH',     lbl:'רשימה — הכותרת' },
  { k:'amda.repDay',   lbl:'רשימה — מעל התאריך' },
  { k:'amda.repCat',   lbl:'רשימה — מעל הקטגוריות' },
  { k:'amda.repCatD',  lbl:'רשימה — קטגוריה: הדף השבועי (גם כותרת ההודעה)' },
  { k:'amda.repCatO',  lbl:'רשימה — קטגוריה: לימוד רגיל (גם כותרת ההודעה)' },
  { k:'amda.repCatN',  lbl:'רשימה — קטגוריה: בית מדרש נודד (גם כותרת ההודעה)' },
  { k:'amda.repSlot',  lbl:'רשימה — מעל המועדים (כשהיו כמה באותו יום)' },
  { k:'amda.repSlotAll',lbl:'רשימה — כל המועדים' },
  { k:'amda.repBusy',  lbl:'רשימה — בזמן הטעינה' },
  { k:'amda.repAt',    lbl:'רשימה — מתי עודכנה · {t}' },
  { k:'amda.repStale', lbl:'רשימה — טעינה שנכשלה, ויש רשימה קודמת · {t}' },
  { k:'amda.repFail',  lbl:'רשימה — טעינה שנכשלה, אין רשימה קודמת' },
  { k:'amda.repTot',   lbl:'רשימה — סך הנוכחים · {n}' },
  { k:'amda.repPend',  lbl:'רשימה — כמה ממתינים במכשיר · {n}' },
  { k:'amda.repPendTag',lbl:'רשימה — ליד שם שממתין' },
  { k:'amda.repWa',     lbl:'רשימה — כפתור וואטסאפ ליד תלמיד (כשיש טלפון בקובץ בית הספר)' },
  { k:'amda.repNone',  lbl:'רשימה — אין רישומים' },
  { k:'amda.repNoCls', lbl:'רשימה — הקבוצה של מי שאין לו כיתה' },
  { k:'amda.recH',    lbl:'ניהול ← נוכחות — השיעורים האחרונים: כותרת' },
  { k:'amda.recLead', lbl:'ניהול ← נוכחות — השיעורים האחרונים: הסבר', ml:1 },
  { k:'amda.recRow',  lbl:'ניהול ← נוכחות — השיעורים האחרונים: שורה · {w} {d} {s} {n}' },
  { k:'amda.recWait', lbl:'ניהול ← נוכחות — השיעורים האחרונים: תיקון שממתין' },
  { k:'amda.repShare', lbl:'רשימה — כפתור השיתוף' },
  { k:'amda.repPrev',  lbl:'רשימה — מעל התצוגה המקדימה' },
  { k:'amda.repPendWa',lbl:'רשימה — אזהרה בשיתוף כשיש ממתינים · {n}' },
  { k:'amda.repWa',    lbl:'רשימה — פתיחה בוואטסאפ' },
  { k:'amda.repWaN',   lbl:'רשימה — פתיחה בוואטסאפ, כשההודעה בכמה חלקים · {k} {m}' },
  { k:'amda.repCopy',  lbl:'רשימה — העתקה' },
  { k:'amda.repCopied',lbl:'רשימה — אחרי ההעתקה' },
  { k:'amda.repWaHead',lbl:'ההודעה — השורה הראשונה · {t} {d}' },
  { k:'amda.repWaSub', lbl:'ההודעה — בית הספר והסך · {i} {n}' },
  { k:'amda.repWaCls', lbl:'ההודעה — כותרת כיתה · {c} {n}' },
  { k:'amda.repWaMore',lbl:'ההודעה — כיתה שנמשכת בחלק הבא · {c}' },
  { k:'amda.repWaPart',lbl:'ההודעה — מספר החלק · {k} {m}' },
  { g:'נוכחות · שיעור כיתה — מפת מקומות ולוח סימון. {cls} כיתה · {day} יום · {n} שם · {p} {d} {a} מספרים' },
  { k:'amda.lessonsH',   lbl:'ניהול — כותרת שיעורי הכיתה' },
  { k:'amda.lessonsLead',lbl:'ניהול — ההסבר', ml:1 },
  { k:'amda.lessonName', lbl:'שם השיעור' },
  { k:'amda.lessonTag',  lbl:'התגית מתחת לשיעור בבורר המועדים' },
  { k:'amda.anyTag',     lbl:'בורר המועדים — האריח "כיתה אחרת"' },
  { k:'amda.anyTile',    lbl:'בורר המועדים — מתחת ל"כיתה אחרת" · {a} {b} השכבה הראשונה והאחרונה' },
  { k:'amda.anyQ',       lbl:'"כיתה אחרת" — הכותרת בחלון' },
  { k:'amda.anySub',     lbl:'"כיתה אחרת" — ההסבר בחלון' },
  { k:'amda.days',       lbl:'שמות הימים, מופרדים בפסיקים, מראשון' },
  { k:'amda.lessonAdd',  lbl:'ניהול — הוספת שיעור' },
  { k:'amda.lessonG',    lbl:'ניהול — שכבה' },
  { k:'amda.lessonC',    lbl:'ניהול — כיתה' },
  { k:'amda.lessonDay',  lbl:'ניהול — יום' },
  { k:'amda.lessonCols', lbl:'ניהול — הסבר על הטורים' },
  { k:'amda.lesBad',     lbl:'ניהול — שיעור שלא מולא נכון' },
  { k:'amda.lesDel',     lbl:'ניהול — השאלה לפני מחיקה' },
  { k:'amda.lesSaving',  lbl:'ניהול — שומר' },
  { k:'amda.lesSaved',   lbl:'ניהול — נשמר' },
  { k:'amda.lesNoSave',  lbl:'ניהול — לא אושר' },
  { k:'amda.admBoard',   lbl:'ניהול — הכפתור שפותח את לוח הכיתה' },
  { k:'amda.pickSeat',   lbl:'עמדה — השאלה מעל המפה' },
  { k:'amda.seatSkip',   lbl:'עמדה — דילוג על המקום' },
  { k:'amda.seatFree',   lbl:'קורא מסך — מקום פנוי' },
  { k:'amda.teacher',    lbl:'המפה — שולחן המורה' },
  { k:'amda.bHere',      lbl:'לוח — כמה נרשמו' },
  { k:'amda.bLead',      lbl:'לוח — ההנחיה' },
  { k:'amda.bPlace',     lbl:'לוח — בחירת מקום לתלמיד' },
  { k:'amda.bNoSeat',    lbl:'לוח — הגיעו בלי מקום' },
  { k:'amda.bAbsent',    lbl:'לוח — לא נרשמו' },
  { k:'amda.bAskHere',   lbl:'לוח — סימון נוכחות ידני' },
  { k:'amda.mdh',        lbl:'ניהול כיתה — המתג: נוכח' },
  { k:'amda.mdl',        lbl:'ניהול כיתה — המתג: למד בחוברת' },
  { k:'amda.mdp',        lbl:'ניהול כיתה — המתג: השתתפות יפה' },
  { k:'amda.mdS',        lbl:'ניהול כיתה — המתג במפה: מקומות' },
  { k:'amda.selfCntL',   lbl:'ניהול כיתה — הספירה ברשימה · {n} {m} {l}' },
  { k:'amda.allL',       lbl:'ניהול כיתה — כל הנוכחים למדו בחוברת' },
  { k:'amda.noneL',      lbl:'ניהול כיתה — ניקוי "למד בחוברת" (אחרי "ביטול · 4")' },
  { k:'amda.puUndo',     lbl:'ניהול כיתה — ↶ ביטול השתתפות (לקורא מסך)' },
  { k:'amda.pickNL',     lbl:'התלמידים מסמנים — השאלה במצב "למד בחוברת"' },
  { k:'amda.pickNP',     lbl:'התלמידים מסמנים — השאלה במצב "השתתפות יפה"' },
  { k:'amda.hadL',       lbl:'התלמידים מסמנים — ליד מי שכבר סימן שלמד' },
  { k:'amda.hadP',       lbl:'התלמידים מסמנים — ליד מי שכבר סימן השתתפות' },
  { k:'amda.doneL',      lbl:'התלמידים מסמנים — אחרי "למד בחוברת"' },
  { k:'amda.doneP',      lbl:'התלמידים מסמנים — אחרי "השתתפות יפה"' },
  { k:'amda.dupP',       lbl:'התלמידים מסמנים — השתתפות יפה פעם שנייה באותו שיעור' },
  { k:'amda.kMap',       lbl:'ניהול כיתה — הכפתור למפת הכיתה' },
  { k:'amda.mapHere',    lbl:'מפת הכיתה — הספירה · {n} {of} {l}' },
  { k:'amda.mapLeadh',   lbl:'מפת הכיתה — ההנחיה במצב נוכח' },
  { k:'amda.mapLeadl',   lbl:'מפת הכיתה — ההנחיה במצב למד בחוברת' },
  { k:'amda.mapLeadp',   lbl:'מפת הכיתה — ההנחיה במצב השתתפות יפה' },
  { k:'amda.mapLeadS',   lbl:'מפת הכיתה — ההנחיה במצב מקומות' },
  { k:'amda.mapNoSeat',  lbl:'מפת הכיתה — מי שאין לו מקום קבוע' },
  { k:'amda.bMove',      lbl:'לוח — העברת מקום' },
  { k:'amda.bClose',     lbl:'לוח — סגירה' },
  { k:'amda.mkP',        lbl:'לוח — כפתור השתתפות יפה (ירוק)' },
  { k:'amda.mkD',        lbl:'לוח — כפתור ביטול תורה (אדום)' },
  { k:'amda.bToday',     lbl:'לוח — הספירה של היום' },
  { k:'amda.bTotal',     lbl:'לוח — הספירה המצטברת' },
  { k:'amda.admWait', lbl:'ניהול — סימונים שעוד לא אושרו' },
  { k:'amda.admNoKey',lbl:'ניהול — אין סיסמה במכשיר' },
  { k:'amda.tabSelf', lbl:'נוכחות — המתג למעלה: "אני מסמן"' },
  { k:'amda.tabKiosk',lbl:'נוכחות — המתג למעלה: "התלמידים מסמנים"' },
  { k:'amda.tipB',    lbl:'נוכחות — ההנחיה למורה כשהתלמידים מסמנים: החלק המודגש (ריק = בלי הנחיה)' },
  { k:'amda.tip',     lbl:'נוכחות — ההנחיה למורה כשהתלמידים מסמנים: ההמשך' },
  { k:'amda.selfCnt', lbl:'נוכחות — "אני מסמן": כמה נמצאים · {n} {m} מספרים' },
  { k:'amda.selfAll', lbl:'נוכחות — "אני מסמן": סמן את כולם' },
  { k:'amda.selfNone',lbl:'נוכחות — "אני מסמן": נקה הכל (מתבצע אחרי "ביטול · 4")' },
  { k:'amda.admBad',  lbl:'ניהול — קובץ שלא נקרא' },
  { k:'amda.admSaved',lbl:'ניהול — נטען ונשמר' },
  { k:'amda.admSaving',lbl:'ניהול — נטען, שומר' },
  { k:'amda.admNoSave',lbl:'ניהול — נטען, הגיליון לא אישר' },
  { k:'amda.admNoPull',lbl:'ניהול — אין רשימה בגיליון' },
  { k:'amda.waH', lbl:'וואטסאפ — כותרת הכרטיס' },
  { k:'amda.waLead', lbl:'וואטסאפ — ההסבר בראש המסך' },
  { k:'amda.waHave', lbl:'וואטסאפ — כמה תלמידים הוצלבו' },
  { k:'amda.waNone', lbl:'וואטסאפ — אין טלפונים' },
  { k:'amda.waNoNum', lbl:'וואטסאפ — תלמידים בלי מספר' },
  { k:'amda.waOdd', lbl:'וואטסאפ — מי לא הוצלב' },
  { k:'amda.waLoad', lbl:'וואטסאפ — טעינת קובץ' },
  { k:'amda.waRe', lbl:'וואטסאפ — החלפת הקובץ' },
  { k:'amda.waPull', lbl:'וואטסאפ — טעינה מהגיליון' },
  { k:'amda.waHint', lbl:'וואטסאפ — איך הקובץ צריך להיראות' },
  { k:'amda.waBad', lbl:'וואטסאפ — קובץ שלא נקרא' },
  { k:'amda.waSaving', lbl:'וואטסאפ — נטען, שומר' },
  { k:'amda.waSaved', lbl:'וואטסאפ — נטען ונשמר' },
  { k:'amda.waNoSave', lbl:'וואטסאפ — נטען, הגיליון לא אישר' },
  { k:'amda.waPulled', lbl:'וואטסאפ — נטען מהגיליון' },
  { k:'amda.waNoPull', lbl:'וואטסאפ — אין טלפונים בגיליון' },
  { k:'amda.waNoRead', lbl:'וואטסאפ — קריאה שנכשלה' },
  { k:'amda.waMsg', lbl:'וואטסאפ — מעל תיבת ההודעה' },
  { k:'amda.waFind', lbl:'וואטסאפ — מעל החיפוש' },
  { k:'amda.waNoFind', lbl:'וואטסאפ — חיפוש בלי תוצאות' },
  { k:'amda.waPickG', lbl:'וואטסאפ — מעל השכבות' },
  { k:'amda.waPickC', lbl:'וואטסאפ — מעל הכיתות' },
  { k:'amda.waNoCls', lbl:'וואטסאפ — מי שלא נמצא ברשימת העמדה' },
  { k:'amda.waBtn', lbl:'וואטסאפ — הכפתור ליד השם' },
  { k:'amda.waNoTel', lbl:'וואטסאפ — ליד שם בלי טלפון' },
  { k:'amda.waSelHint', lbl:'וואטסאפ — ההסבר על רשימת השליחה' },
  { k:'amda.waTabPick', lbl:'וואטסאפ — הלשונית של בחירת התלמידים' },
  { k:'amda.waListGo', lbl:'וואטסאפ — הלשונית של רשימת השליחה · {n} כמה' },
  { k:'amda.waTabFile', lbl:'וואטסאפ — הלשונית של קובץ הטלפונים' },
  { k:'amda.waListH', lbl:'רשימת שליחה — הכותרת · {s} נשלחו, {n} ברשימה' },
  { k:'amda.waListLead', lbl:'רשימת שליחה — ההסבר' },
  { k:'amda.waListDone', lbl:'רשימת שליחה — כשנשלח לכולם' },
  { k:'amda.waSent', lbl:'רשימת שליחה — הכפתור אחרי שנשלח' },
  { k:'amda.waListAdd', lbl:'רשימת שליחה — חזרה להוספת תלמידים' },
  { k:'amda.waListClr', lbl:'רשימת שליחה — ניקוי' },
  { k:'amda.waListClrQ', lbl:'רשימת שליחה — השאלה לפני ניקוי' },

  { g:'המסע — הרצועה שמלווה ראש חטיבה בתוך האפליקציה' },
  { k:'trip.of',      lbl:'מונה השלבים · {n} הנוכחי, {all} הסך הכול' },
  { k:'trip.next',    lbl:'הכפתור שממשיך' },
  { k:'trip.quit',    lbl:'הכפתור שמסיים את המסע' },
  { k:'trip.quitAsk', lbl:'השאלה לפני היציאה' },
  { k:'trip.backH',   lbl:'חזרה באמצע — הכותרת' },
  { k:'trip.backB',   lbl:'חזרה באמצע — השאלה', ml:1 },
  { k:'trip.backGo',  lbl:'חזרה באמצע — להמשיך מהמקום שעצר' },
  { k:'trip.backNew', lbl:'חזרה באמצע — להתחיל מההתחלה' },
  { k:'trip.s1',      lbl:'1 · הצטרפות — ההוראה' },
  { k:'trip.s1b',     lbl:'1 · הצטרפות — ההסבר', ml:1 },
  { k:'trip.s1f',     lbl:'2 · מילוי הטופס — ההוראה' },
  { k:'trip.s1fb',    lbl:'2 · מילוי הטופס — ההסבר', ml:1 },
  { k:'trip.s3',      lbl:'3 · התקנה — ההוראה' },
  { k:'trip.s3b',     lbl:'3 · התקנה — ההסבר', ml:1 },
  { k:'trip.s3busy',  lbl:'3 · בזמן האשף — ההוראה' },
  { k:'trip.s3busyB', lbl:'3 · בזמן האשף — ההסבר', ml:1 },
  { k:'trip.s3off',   lbl:'3 · האשף נסגר והעדכונים כבויים — ההוראה' },
  { k:'trip.s3offB',  lbl:'3 · האשף נסגר והעדכונים כבויים — ההסבר', ml:1 },
  { k:'trip.s3done',  lbl:'3 · הברכה כשההתקנה הצליחה' },
  { k:'trip.s3doneB', lbl:'3 · ומה שנאמר אחריה', ml:1 },
  { k:'trip.s4',      lbl:'4 · בדיקת התראות — הכותרת' },
  { k:'trip.s4b',     lbl:'4 · בדיקת התראות — ההסבר', ml:1 },
  { k:'trip.s4go',    lbl:'4 · הכפתור שמקפיץ את ההתראה' },
  { k:'trip.s4ask',   lbl:'4 · השאלה אחרי ההתראה' },
  { k:'trip.s4askB',  lbl:'4 · ומה שנאמר לצידה', ml:1 },
  { k:'trip.s4yes',   lbl:'4 · כן, קיבלתי' },
  { k:'trip.s4no',    lbl:'4 · לא הגיעה' },
  { k:'trip.s4bad',   lbl:'4 · דווח לרכז — הכותרת' },
  { k:'trip.s4badB',  lbl:'4 · דווח לרכז — ההסבר', ml:1 },
  { k:'trip.s4hand',  lbl:'4 · כשלא הצלחנו לדווח — הכותרת' },
  { k:'trip.s4handB', lbl:'4 · כשלא הצלחנו לדווח — ההסבר', ml:1 },
  { k:'trip.s4wa',    lbl:'4 · הכפתור ששולח לרכז בוואטסאפ' },
  { k:'trip.s4err',   lbl:'4 · כשהדפדפן לא הצליח להקפיץ התראה', ml:1 },
  { k:'trip.s5',      lbl:'5 · הסוף — הכותרת (חוויית ההצלחה)' },
  { k:'trip.s5b',     lbl:'5 · הסוף — מה אפשר לעשות עכשיו', ml:1 },
  { k:'trip.finGo',   lbl:'הכפתור שסוגר את המסע בסופו' },

  { g:'אזור הניהול האישי — לראש החטיבה בעמוד הראשי, ולר"ם בעמוד הצוות' },
  { k:'panel.btn',     lbl:'הכפתור שפותח אותו' },
  { k:'panel.btnSub',  lbl:'והשורה שמתחתיו' },
  { k:'panel.title',   lbl:'כותרת האזור' },
  { k:'panel.brdH',    lbl:'הלוח — הכותרת' },
  { k:'panel.brdSub',  lbl:'הלוח — ומה שמסביר אותה', ml:1 },
  { k:'panel.sayH',    lbl:'ההודעה לתלמידים — הכותרת' },
  { k:'panel.saySub',  lbl:'ההודעה לתלמידים — ומה שמסביר אותה', ml:1 },
  { k:'panel.noteH',   lbl:'העדכונים — הכותרת' },
  { k:'panel.noteOn',  lbl:'כשהם פעילים' },
  { k:'panel.noteOff', lbl:'כשהם כבויים' },
  { k:'panel.noteSub', lbl:'ומה הם נותנים', ml:1 },
  { k:'panel.noteGo',  lbl:'הכפתור שמפעיל אותם' },
  { k:'panel.back',    lbl:'הכפתור שחוזר לאפליקציה' },
  { k:'panel.waitH',   lbl:'עד האימות — הכותרת' },
  { k:'panel.attBtn',   lbl:'נוכחות בשיעור — הכפתור באזור האישי' },
  { k:'panel.attSub',   lbl:'נוכחות בשיעור — השורה מתחת לכפתור' },
  { k:'panel.attLoad',  lbl:'נוכחות בשיעור — בטעינת הרשימה' },
  { k:'panel.attNone',  lbl:'נוכחות בשיעור — אין רשימה לישיבה', ml:1 },
  { k:'panel.attFail',  lbl:'נוכחות בשיעור — הטעינה נכשלה', ml:1 },
  { k:'panel.waitB',   lbl:'עד האימות — ההסבר', ml:1 },
  { k:'panel.waitPh',  lbl:'עד האימות — כשחסר טלפון' },
  { k:'panel.waitGo',  lbl:'עד האימות — כפתור שליחת הטלפון' },
  { k:'panel.waitOk',  lbl:'עד האימות — אחרי ששלח טלפון' },
  { k:'panel.lockQ',     lbl:'מי שננעל — השאלה' },
  { k:'panel.lockStaff', lbl:'מי שננעל — כפתור "איש צוות"' },
  { k:'panel.lockKid',   lbl:'מי שננעל — כפתור "תלמיד"' },
  { k:'panel.lockKidOk', lbl:'מי שננעל — האישור אחרי "תלמיד"', ml:1 },
  { k:'panel.lockSkip',  lbl:'מי שננעל — דילוג על הטלפון' },
  { k:'panel.lockFail',  lbl:'מי שננעל — כשהשליחה נכשלה', ml:1 },
  { k:'panel.limH',      lbl:'ר"ם בלי כיתה ידועה — השאלה' },
  { k:'panel.limG',      lbl:'ר"ם בלי כיתה ידועה — בורר השכבה' },
  { k:'panel.limC',      lbl:'ר"ם בלי כיתה ידועה — בורר הכיתה' },
  { k:'panel.limGo',     lbl:'ר"ם בלי כיתה ידועה — הכפתור' },
  { k:'panel.limNeed',   lbl:'ר"ם בלי כיתה ידועה — לא נבחרו שכבה וכיתה' },
  { k:'panel.limFail',   lbl:'ר"ם בלי כיתה ידועה — השמירה נכשלה' },
  { k:'panel.shrH',       lbl:'שליחת הקישור — הכותרת' },
  { k:'panel.shrB',       lbl:'שליחת הקישור — השורה שמתחתיה', ml:1 },
  { k:'panel.shrKids',    lbl:'שליחת הקישור — לתלמידים (ההודעה: ui.linkWa)' },
  { k:'panel.shrKidsSub', lbl:'שליחת הקישור — לתלמידים, השורה הקטנה' },
  { k:'panel.shrPar',     lbl:'שליחת הקישור — להורים (ההודעה: ui.dadWa)' },
  { k:'panel.shrParSub',  lbl:'שליחת הקישור — להורים, השורה הקטנה' },
  { k:'panel.shrRam',     lbl:'שליחת הקישור — לר"מים (ההודעה: ui.teamWa)' },
  { k:'panel.shrRamSub',  lbl:'שליחת הקישור — לר"מים, השורה הקטנה' },
  { k:'panel.tbH',        lbl:'ארגז כלים (עמוד הצוות) — הכותרת' },
  { k:'panel.tbAlon',     lbl:'ארגז כלים — הכפתור לעלונים' },
  { k:'panel.tbRaf',      lbl:'ארגז כלים — הכפתור להגרלה' },
  { k:'panel.tbRafNote',  lbl:'ארגז כלים — ההסבר הבולט מתחת להגרלה', ml:1 },
  { k:'panel.tbTav',      lbl:'ארגז כלים — הכפתור לטבלת הלמידה להדפסה' },

  { g:'אזור הניהול האישי — לראש החטיבה בעמוד הראשי, ולר"ם בעמוד הצוות' },
  { k:'panel.btn',     lbl:'הכפתור שפותח אותו' },
  { k:'panel.btnSub',  lbl:'והשורה שמתחתיו' },
  { k:'panel.title',   lbl:'כותרת האזור' },
  { k:'panel.brdH',    lbl:'הלוח — הכותרת' },
  { k:'panel.brdSub',  lbl:'הלוח — ומה שמסביר אותה', ml:1 },
  { k:'panel.sayH',    lbl:'ההודעה לתלמידים — הכותרת' },
  { k:'panel.saySub',  lbl:'ההודעה לתלמידים — ומה שמסביר אותה', ml:1 },
  { k:'panel.noteH',   lbl:'העדכונים — הכותרת' },
  { k:'panel.noteOn',  lbl:'כשהם פעילים' },
  { k:'panel.noteOff', lbl:'כשהם כבויים' },
  { k:'panel.noteSub', lbl:'ומה הם נותנים', ml:1 },
  { k:'panel.noteGo',  lbl:'הכפתור שמפעיל אותם' },
  { k:'panel.back',    lbl:'הכפתור שחוזר לאפליקציה' },

  { k:'askui.errDenied',lbl:'שלב 3 · כשהאישור נדחה', ml:1 },
  { k:'askui.errNoPerm',lbl:'שלב 3 · כשלא התקבל אישור', ml:1 },
  { k:'askui.busy',     lbl:'שלב 3 · מה כתוב על הכפתור בזמן ההמתנה' },
  { k:'askui.close',    lbl:'הסגירה — הכפתור ו-איקס הסגירה' },

  { k:'ui.waHow',     lbl:'מה קורה אחרי לחיצה על שליחה בוואטסאפ', ml:1 },
  { k:'ui.waHowKids', lbl:'אותו הסבר, כשהיעד הוא קבוצת כיתה', ml:1 },
  { k:'ui.linkStep3', lbl:'אחרי ההרשמה · כותרת שלב 3' },
  { k:'ui.linkAgain', lbl:'הכותרת כשחוזרים להרשמה שכבר נשלחה' },
  { k:'ui.linkStep1', lbl:'כותרת השלב הראשון — הקישור לתלמידים' },
  { k:'ui.linkStep2', lbl:'כותרת השלב השני — הלוח' },
  { k:'ui.boardBtn',  lbl:'כפתור הלוח' },
  { k:'ui.boardNote', lbl:'ההסבר על הלוח', ml:1 },

  { g:'העמוד הראשי — כפתורים ושורות' },
  { k:'ui.zoneTag',     lbl:'התגית של אזור ראשי החטיבות' },
  { k:'ui.coordTag',    lbl:'התגית של מסך הלימוד' },
  { k:'ui.hailTitle',   lbl:'הרגע שאחרי ההרשמה · {inst} שם הישיבה' },
  { k:'ui.hailSub',     lbl:'הרגע שאחרי ההרשמה — השורה שמתחת' },
  { k:'ui.coordSub',    lbl:'השורה שלצידה' },
  { k:'ui.stageSoon',   lbl:'הבאנר — השורה שלפני תחילת השנה' },
  { k:'ui.cbHero',      lbl:'הלוח — המספר הגדול · {n}' },
  { k:'ui.cbHeroSub',   lbl:'הלוח — השורה שמתחתיו' },
  { k:'ui.cbBar',       lbl:'הלוח — שורת הפס · {n}, {all}, {daf}' },
  { k:'ui.cbEmpty',     lbl:'הלוח כשעוד ריק — הכותרת' },
  { k:'ui.cbEmptySub',  lbl:'הלוח כשעוד ריק — ההסבר', ml:1 },
  { k:'ui.cbSoon',      lbl:'הלוח לפני שהלימוד התחיל · {date}' },
  { k:'ui.cbSend',      lbl:'כפתור שליחת ההזמנה' },
  { k:'ui.cbBoard',     lbl:'כפתור הלוח המלא' },
  { k:'ui.cbDads',      lbl:'הלוח — התווית של אבות ובנים' },
  { k:'ui.teamAlso',    lbl:'הקישור לצוות — הכותרת' },
  { k:'ui.teamAlsoSub', lbl:'הקישור לצוות — ההסבר', ml:1 },
  { k:'ui.cbNote',      lbl:'השורה שמזכירה איפה הלוח' },
  { k:'ui.cbBack',      lbl:'שחזור הלוח במכשיר חדש' },
  { k:'ui.zoneSub',     lbl:'השורה שלצידה' },
  { k:'ui.ctaBtn',      lbl:'כפתור ההרשמה' },
  { k:'ui.stuHint',     lbl:'מתחת לכפתור ההרשמה, במכשיר בלי סימן של צוות · ריק = לא מוצג' },
  { k:'ui.stuHintGo',   lbl:'אותה שורה — הקישור להצטרפות התלמידים' },
  { k:'ui.ctaSub',      lbl:'השורה מתחתיו · {offer} ההצעה' },
  { k:'ui.ctaSubAgain', lbl:'אותה שורה, למי שכבר נרשם' },
  { k:'ui.trackCap',    lbl:'כותרת המסלול השנתי · {mas} המסכת' },
  { k:'ui.trackNote',   lbl:'השורה מתחת לפס ההתקדמות' },
  { k:'ui.myCap',       lbl:'"המסלול שלך" — כותרת הכרטיס כשהתלמיד התחיל את הדף · {mas} המסכת' },
  { k:'ui.myWeek',      lbl:'"המסלול שלך" — שורת הדף של השבוע · {d} הדף' },
  { k:'ui.myRaf',       lbl:'"המסלול שלך" — התג כשהתלמיד בתוך ההגרלה (לפי השרת)' },
  { k:'ui.deckGo',      lbl:'הבאנר — הכפתור הלבן, מוביל לדף' },
  { k:'ui.deckAlt',     lbl:'הבאנר — הכפתור הקטן, מוביל למצגת' },
  { k:'ui.weekGo',      lbl:'כפתור לדף — כשאין מצגת' },
  { k:'ui.trackBtn',    lbl:'כפתור המסלול' },
  { k:'ui.offH',        lbl:'שבוע בלי דף — כותרת הבאנר · {n} = חנוכה / פסח' },
  { k:'ui.offH0',       lbl:'שבוע בלי דף — כותרת הבאנר כשאין שם לשבוע' },
  { k:'ui.offArtHnk',    lbl:'שבוע בלי דף — הכיתוב בציור הסביבון (חנוכה; ריק = בלי כיתוב)' },
  { k:'ui.offP',        lbl:'שבוע בלי דף — השורה מתחת לכותרת' },
  { k:'ui.offFill',     lbl:'שבוע בלי דף — הכפתור כשחסר דף · {d}' },
  { k:'ui.offRev',      lbl:'שבוע בלי דף — הכפתור כשלא חסר דף · {d}' },
  { k:'ui.offRest1',    lbl:'שבוע בלי דף — שורת ההפוגה, הדף בשבוע הבא · {d} {p}' },
  { k:'ui.offRestL',    lbl:'שבוע בלי דף — שורת ההפוגה, הדף אחרי כמה שבועות · {d} {p}' },
  { k:'ui.offGuestH',   lbl:'שבוע בלי דף — כותרת למי שעוד לא נרשם · {n}' },
  { k:'ui.offGuestH0',  lbl:'שבוע בלי דף — כותרת למי שעוד לא נרשם, בלי שם לשבוע' },
  { k:'ui.offGuestP',   lbl:'שבוע בלי דף — למי שעוד לא נרשם · {d}' },
  { k:'ui.offGuestGo',  lbl:'שבוע בלי דף — הכפתור למי שעוד לא נרשם' },
  { k:'ui.deckSoon',    lbl:'"המצגת בהכנה"' },
  { k:'ui.interSoon',   lbl:'"הדף האינטראקטיבי ייפתח בהמשך"' },
  { k:'ui.stuckWa',     lbl:'ההודעה לתלמיד שנתקע · {name} שם פרטי · ' +
                             '{link} קישור ההצטרפות · {dev} סוג המכשיר', ml:1 },

  { g:'הנצחה — במסך הטעינה של הדף ומתחת לבאנר בכניסה העצמאית' },
  { k:'ui.memT',     lbl:'השורה הראשונה · ריקה = ההנצחה לא מוצגת' },
  { k:'ui.memN',     lbl:'השם' },

  { g:'דף נעול — מה שהתלמיד רואה בדף שעוד לא נפתח' },
  { k:'ui.lockT',    lbl:'הכותרת' },
  { k:'ui.lockS',    lbl:'השורה שמתחת · {daf}' },
  { k:'ui.lockAsk',  lbl:'השאלה "רוצה התראה?"' },
  { k:'ui.lockOk',   lbl:'אחרי שביקש' },
  { k:'ui.lockNo',   lbl:'כשאי אפשר לקבל התראות במכשיר' },
  { k:'ui.lockBack', lbl:'הקישור לדף הפתוח' },
  { k:'ui.ntYes',    lbl:'"רוצה התראה?" — הכפתור, כשההתראות כבר פועלות במכשיר' },
  { k:'ui.ntSetup',  lbl:'"רוצה התראה?" — הכפתור למדריך החיבור, כשעוד לא חוברו' },
  { g:'"כאן נגמר השבוע" — בדף האינטראקטיבי, במצב עריכה' },
  { k:'ui.weQ',      lbl:'ליד הכפתור, כל עוד לא נבחר סוף · {wk} = שם השבוע' },
  { k:'ui.weHere',   lbl:'הכפתור · {wk} = שם השבוע' },
  { k:'ui.weIs',     lbl:'בקטע המסומן · {wk} = שם השבוע' },
  { k:'ui.weUndo',   lbl:'ביטול' },
  { k:'ui.weDflt',   lbl:'בקטע האחרון של השבוע, כשלא נבחר סוף אחר · {wk} = שם השבוע' },
  { k:'ui.weStart',  lbl:'בקטע הראשון — מאיפה משנים את ההתחלה · {wk} = השבוע, {prev} = השבוע שלפניו' },
  { k:'ui.weStartGo',lbl:'הכפתור שמוביל לסוף השבוע הקודם' },
  { k:'ui.wsQ',      lbl:'"כאן מתחיל השבוע" (דף מטקסט) — ליד הכפתור, כל עוד לא נבחרה התחלה · {wk} = שם השבוע' },
  { k:'ui.wsHere',   lbl:'"כאן מתחיל השבוע" — הכפתור · {wk} = שם השבוע' },
  { k:'ui.wsIs',     lbl:'"כאן מתחיל השבוע" — בקטע המסומן · {wk} = שם השבוע' },
  { k:'ui.wsDflt',   lbl:'"כאן מתחיל השבוע" — בקטע הראשון, כשלא נבחרה התחלה אחרת · {wk} = שם השבוע' },
  { k:'ui.hdSeg',    lbl:'מספר הקטע בפס הכחול למעלה — רק לרכז · {n} = מספר הקטע' },
  { k:'ui.wePeek',   lbl:'התווית על קטע שמחוץ לשבוע' },
  { k:'ui.weSaving', lbl:'בזמן השמירה' },
  { k:'ui.weSaved',  lbl:'אחרי שנשמר ואומת' },
  { k:'ui.weFail',   lbl:'כשלא נשמר' },
  { k:'ui.weStale',  lbl:'כשהסימונים השתנו בינתיים' },
  { k:'ui.weNoMerge',lbl:'ניסיון לאחד קטעים משני צדי סוף השבוע' },
  { g:'שבוע שאינו בדיוק הדף — התווית לתלמיד בראש המסך' },
  { k:'ui.wkStart',  lbl:'בקטע הראשון, כשהשבוע מתחיל באמצע הדף הקודם · {daf} = הדף והעמוד' },
  { k:'ui.wkCont',   lbl:'בקטע האחרון של הדף, כשהשבוע גולש לדף הבא · {daf} = הדף הבא' },
  { k:'ui.wkContIn', lbl:'בקטע הראשון של הדף הבא, כשהשבוע גולש אליו · {daf} = הדף הבא' },
  { k:'ui.wkDone',   lbl:'בקטע האחרון של השבוע, כשהוא לא בסוף הדף' },
  { g:'מסך הסיום של הדף האינטראקטיבי — החידון' },
  { k:'ui.dnQuiz',   lbl:'הכפתור הראשי — לחידון' },
  { k:'ui.soonT',    lbl:'כשהחידון של השבוע עוד לא עלה — הכותרת' },
  { k:'ui.soonAsk',  lbl:'כשהחידון עוד לא עלה — "רוצה התראה?"' },
  { k:'ui.soonOk',   lbl:'כשהחידון עוד לא עלה — אחרי שביקש' },

  { g:'נקודות — בלוח ובמסך הבית של התלמיד' },
  { k:'ui.ptsN',    lbl:'הכפתור ליד התלמיד · {n}' },
  { k:'ui.ptsUnk',  lbl:'הכפתור כשאין היסטוריה' },
  { k:'ui.ptsUnkB', lbl:'הפירוט כשאין היסטוריה' },
  { k:'ui.ptsNone', lbl:'הפירוט כשעוד אין נקודות' },
  { k:'ui.ptsRow',  lbl:'שורה בפירוט · {mas} {daf} {s} {p}' },
  { k:'ui.ptsHow',  lbl:'הכלל, בתחתית הפירוט' },
  { k:'ui.ptsConf', lbl:'בפירוט — במקום ציון, כשהתלמיד סומן בנוכחות בשיעור' },
  { k:'ui.ptsConfN',lbl:'בפירוט — נוכחות כמה פעמים באותו דף (אור עציון) · {k}' },
  { k:'ui.myPtsN',  lbl:'מסך הבית של התלמיד — כמה נקודות צבר · {n}' },
  { k:'ui.myPts0',  lbl:'מסך הבית של התלמיד — כשעוד אין נקודות' },
  { k:'ui.myPtsHow',lbl:'מסך הבית של התלמיד — הכלל, בתחתית הפירוט' },
  { g:'הכרטיסים להגרלה של השבוע — בית התלמיד ולוח הצוות (הנקודות שלמעלה — אור עציון בלבד)' },
  { k:'ui.myTkHd',    lbl:'בית התלמיד · כרטיס הכרטיסים — כותרת (יש לפחות כרטיס אחד)' },
  { k:'ui.gstTkNote', lbl:'מסך הפתיחה · תלמיד שעוד לא נרשם — מתחת לכרטיסים' },
  { k:'ui.myTkNone',  lbl:'בית התלמיד · כרטיס הכרטיסים — כותרת כשעוד אין אף כרטיס' },
  { k:'ui.myTkUpD',   lbl:'בית התלמיד · כרטיס הכרטיסים — תווית "מתעדכן פעם ביום" (רק כשהתמונה השמורה פעילה)' },
  { k:'ui.myTkUpH',   lbl:'בית התלמיד · כרטיס הכרטיסים — תווית בחלון ההגרלה, "מתעדכן כל שעה"' },
  { k:'ui.myTkDays',  lbl:'בית התלמיד · כרטיס הכרטיסים — כמה ימים להגרלה · {n}' },
  { k:'ui.myTkDay1',  lbl:'בית התלמיד · כרטיס הכרטיסים — יום אחד להגרלה' },
  { k:'ui.myTkToday', lbl:'בית התלמיד · כרטיס הכרטיסים — ביום ראשון, לפני ההגרלה' },
  { k:'ui.myTkWait',  lbl:'בית התלמיד · כרטיס הכרטיסים — יום ראשון עבר וההגרלה עוד לא בוצעה' },
  { k:'ui.myTkWin',   lbl:'בית התלמיד · כרטיס הכרטיסים — הקישור לזוכים בהגרלה הקודמת' },
  { k:'ui.myTkRL',    lbl:'בית התלמיד · כרטיס הכרטיסים — שורת הלימוד' },
  { k:'ui.myTkRQ',    lbl:'בית התלמיד · כרטיס הכרטיסים — שורת החידון' },
  { k:'ui.myTkRF',    lbl:'בית התלמיד · כרטיס הכרטיסים — שורת אבא' },
  { k:'ui.myTkRG',    lbl:'בית התלמיד · כרטיס הכרטיסים — שורת אבא כשהכרטיס מנוכחות בלבד' },
  { k:'ui.myTkMore',  lbl:'בית התלמיד · כרטיס הכרטיסים — סוג שעוד לא התקבל' },
  { k:'ui.myTkAsk',   lbl:'בית התלמיד · כרטיס הכרטיסים — הקישור להסבר' },
  { k:'ui.myTkErr',   lbl:'בית התלמיד · כרטיס הכרטיסים — הטעינה נכשלה' },
  { k:'ui.prjWin',    lbl:'הדגמה במקרן — הקישור לעמוד הפרסים והזוכים (מתחת לשולחן)' },
  { k:'ui.prjQrH',    lbl:'הדגמה במקרן — הכותרת מעל הברקוד' },
  { k:'ui.prjCopy',   lbl:'הדגמה במקרן — כפתור העתקת הקישור להצטרפות' },
  { k:'ui.prjCopied', lbl:'הדגמה במקרן — אחרי העתקת הקישור' },
  { k:'ui.prjReset',  lbl:'הדגמה במקרן — כפתור "התחלה מחדש"' },
  { k:'ui.prjWaH',    lbl:'הדגמה במקרן — כותרת התצוגה המקדימה של הודעת הוואטסאפ' },
  { k:'ui.prjWaNote', lbl:'הדגמה במקרן — השורה מתחת להודעה בתצוגה המקדימה' },
  { k:'ui.prjWaX',    lbl:'הדגמה במקרן — סגירת התצוגה המקדימה' },
  { k:'ui.myTkLoad',  lbl:'בית התלמיד · כרטיס הכרטיסים — בזמן הטעינה (לפני שהתקבלו כרטיסים)' },
  { k:'ui.netSlow',   lbl:'המתנה ממושכת לשרת — כרטיסים, מצב השולחן, "לשבת אצל"' },
  { k:'ui.netRetry',  lbl:'ניסיון נוסף להתחבר — כרטיסים, מצב השולחן, "לשבת אצל"' },
  { k:'ui.myTkDrawn', lbl:'בית התלמיד · כרטיס הכרטיסים — ההגרלה על הדף כבר בוצעה · {daf}' },
  { k:'ui.tkhT',      lbl:'איך זוכים בכרטיסים — כותרת המסך' },
  { k:'ui.tkhLT',     lbl:'איך זוכים בכרטיסים — לימוד: כותרת' },
  { k:'ui.tkhLB',     lbl:'איך זוכים בכרטיסים — לימוד: הסבר', ml:1 },
  { k:'ui.tkhQT',     lbl:'איך זוכים בכרטיסים — חידון: כותרת' },
  { k:'ui.tkhQB',     lbl:'איך זוכים בכרטיסים — חידון: הסבר', ml:1 },
  { k:'ui.tkhInv', lbl:'איך זוכים — ההזמנה לאבא (לבן)', ml:1 },
  { k:'ui.tkhInvBtn', lbl:'איך זוכים — כפתור ההזמנה' },
  { k:'ui.tkhInvAgain', lbl:'איך זוכים — כפתור אחרי ששלח' },
  { k:'ui.tkhInvPh', lbl:'איך זוכים — שדה הטלפון של אבא' },
  { k:'ui.tkhFT',     lbl:'איך זוכים בכרטיסים — אבא: כותרת' },
  { k:'ui.tkhFB',     lbl:'איך זוכים בכרטיסים — אבא: הסבר', ml:1 },
  { k:'ui.tkhAT',     lbl:'איך זוכים בכרטיסים — נוכחות בשיעור: כותרת' },
  { k:'ui.tkhAB',     lbl:'איך זוכים בכרטיסים — נוכחות בשיעור: הסבר', ml:1 },
  { k:'ui.tkhNote',   lbl:'איך זוכים בכרטיסים — הערה בתחתית', ml:1 },
  { k:'ui.tkhBack',   lbl:'איך זוכים בכרטיסים — כפתור החזרה' },
  { k:'ui.tkN',     lbl:'לוח הצוות — הכפתור ליד התלמיד · {n}' },
  { k:'ui.dtToday', lbl:'לוח הצוות — דקות הלימוד של היום · {n}' },
  { k:'ui.dtToday1', lbl:'לוח הצוות — דקת לימוד אחת היום' },
  { k:'ui.tkL',     lbl:'לוח הצוות, בפירוט — לימוד הדף' },
  { k:'ui.tkQ',     lbl:'לוח הצוות, בפירוט — עבר את החידון' },
  { k:'ui.tkF',     lbl:'לוח הצוות, בפירוט — הענקות מאבא · {n}' },
  { k:'ui.tkG',     lbl:'לוח הצוות, בפירוט — כרטיס אבא שניתן מנוכחות בלבד · {n}' },
  { k:'ui.tkNone',  lbl:'לוח הצוות, בפירוט — אין כרטיסים' },
  { k:'ui.tkHow',   lbl:'לוח הצוות — הכלל, בתחתית הפירוט', ml:1 },
  { k:'ui.tkDrawn', lbl:'לוח הצוות · כרטיסים אחרי שההגרלה על הדף בוצעה' },

  { g:'לוח כל הישיבות בניהול — הסרה לארכיון ושחזור' },
  { k:'ui.bdArcKid', lbl:'כפתור הסרת תלמיד' },
  { k:'ui.bdArcPar', lbl:'כפתור הסרת הורה' },
  { k:'ui.bdArcAsk', lbl:'השאלה לפני ההסרה · {name}', ml:1 },
  { k:'ui.bdArcBusy', lbl:'בזמן שהשרת עובד' },
  { k:'ui.bdArcDone', lbl:'אחרי הסרה · {name}' },
  { k:'ui.bdArcUndo', lbl:'כפתור הביטול שבהודעה' },
  { k:'ui.bdArcBack', lbl:'אחרי שחזור · {name}' },
  { k:'ui.bdArcFail', lbl:'כשלא בוצע · {m}' },
  { k:'ui.bdArcNone', lbl:'כשהשורה לא נמצאה' },
  { k:'ui.bdArcNoAns', lbl:'כשאין תשובה מהשרת' },
  { k:'ui.bdArcT', lbl:'כותרת כרטיס הארכיון' },
  { k:'ui.bdArcH', lbl:'ההסבר בכרטיס הארכיון', ml:1 },
  { k:'ui.bdArcEmpty', lbl:'כשהארכיון ריק' },
  { k:'ui.bdArcRestore', lbl:'כפתור השחזור' },
  { k:'ui.bdTestN',  lbl:'בסיכום המספרים: רשומות בדיקה שאינן נספרות · {n}' },
  { k:'ui.bdPushH',   lbl:'ניהול ← התלמידים: כותרת מתג ההתראות' },
  { k:'ui.bdPushAll', lbl:'מתג ההתראות: כולם' },
  { k:'ui.bdPushOn',  lbl:'מתג ההתראות: עם התראות' },
  { k:'ui.bdPushOff', lbl:'מתג ההתראות: בלי התראות' },
  { k:'ui.bdPickInst', lbl:'ניהול ← התלמידים: במקום הרשימה, כשלא נבחרה ישיבה', ml:1 },
  { k:'ui.stuLsH',    lbl:'ניהול ← התלמידים: כותרת רשימת הישיבות' },
  { k:'ui.stuLsQ',    lbl:'רשימת הישיבות: רמז בתיבת החיפוש' },
  { k:'ui.stuLsNone', lbl:'רשימת הישיבות: כשהחיפוש לא מצא' },
  { k:'ui.stuSendI',  lbl:'הפס של ישיבה אחת: הודעה לתלמידי הישיבה' },
  { k:'ui.stuStf1',   lbl:'הפס של ישיבה אחת: כתיבה לאיש הצוות · {name}' },
  { k:'ui.stuStfN',   lbl:'הפס של ישיבה אחת: כתיבה לכמה אנשי צוות · {n}' },
  { k:'ui.stuApp',    lbl:'הפס של ישיבה אחת: הודעה באפליקציה לאיש הצוות' },
  { k:'ui.stuWaHi',   lbl:'הפס של ישיבה אחת: פתיחת הוואטסאפ לאיש הצוות · {name} שמו הפרטי' },
  { k:'ui.bdMore',     lbl:'ברשימה: הכפתור להצגת עוד שורות · {n} {left}' },
  { k:'ui.bdOpenAll',  lbl:'ברשימה: פתיחת כל הקבוצות' },
  { k:'ui.bdJump',     lbl:'ברשימה: לפני שבבי הדילוג לישיבה' },
  { k:'ui.bdMine',     lbl:'פירוט — רב ומחנך: כותרת הכיתה שלו' },
  { k:'ui.bdDad',      lbl:'הלוח — ליד תלמיד שלמד עם אבא השבוע (ריק = לא מוצג)' },
  { k:'ui.tvTabT', lbl:'טבלת הדפים — כותרת הלשונית והעמוד' },
  { k:'ui.tvTabR', lbl:'טבלת הדפים — הלשונית של החזרה בחנוכה' },
  { k:'ui.tvInst', lbl:'טבלת הדפים — בחירת ישיבה (בעלים)' },
  { k:'ui.tvPickInst', lbl:'טבלת הדפים — לפני שנבחרה ישיבה' },
  { k:'ui.tvMas', lbl:'טבלת הדפים — בחירת מסכת' },
  { k:'ui.tvUpTo', lbl:'טבלת הדפים — עד איזה דף מוצגות העמודות' },
  { k:'ui.tvCls', lbl:'טבלת הדפים — בחירת כיתה, ובראש כל דף מודפס' },
  { k:'ui.tvAll', lbl:'טבלת הדפים — כל הכיתות (דף לכל כיתה בהדפסה)' },
  { k:'ui.tvOne', lbl:'טבלת הדפים — כל הישיבה ברשימה אחת, בלי חלוקה לכיתות' },
  { k:'ui.tvWho', lbl:'טבלת הדפים — כותרת הבחירה מי מופיע' },
  { k:'ui.tvWhoAll', lbl:'טבלת הדפים — כל התלמידים' },
  { k:'ui.tvWhoL', lbl:'טבלת הדפים — רק מי שלמד לפחות דף אחד עד הדף שנבחר' },
  { k:'ui.tvNoCls', lbl:'טבלת הדפים — תלמידים שהכיתה שלהם לא ידועה' },
  { k:'ui.tvPrint', lbl:'טבלת הדפים — כפתור ההדפסה' },
  { k:'ui.tvName', lbl:'טבלת הדפים — כותרת עמודת השמות' },
  { k:'ui.tvPrH', lbl:'טבלת הדפים — הכותרת בדף המודפס · {mas}' },
  { k:'ui.tvPrSub', lbl:'טבלת הדפים — שורת ההנחיה בתחתית הדף המודפס' },
  { k:'ui.tvKeyApp', lbl:'טבלת הדפים — מקרא לעיגול הזהוב' },
  { k:'ui.tvRevH', lbl:'החזרה בחנוכה — הכותרת · {mas}' },
  { k:'ui.tvRevP', lbl:'החזרה בחנוכה — ההסבר מעל הטבלה · {from} {to}' },
  { k:'ui.tvRevCnt', lbl:'החזרה בחנוכה — כותרת העמודה: כמה דפים חזר' },
  { k:'ui.tvRevSum', lbl:'החזרה בחנוכה — סיכום לכיתה · {n} {t}' },
  { k:'ui.tvRevHomeT', lbl:'החזרה בחנוכה — כרטיס בבית התלמיד: הכותרת (ריק = לא מוצג)' },
  { k:'ui.tvRevHomeP', lbl:'החזרה בחנוכה — כרטיס בבית התלמיד: שורת המשנה' },
  { k:'ui.tvRevHomeBtn', lbl:'החזרה בחנוכה — כרטיס בבית התלמיד: הכפתור' },
  { k:'ui.tvRevOn', lbl:'טבלת הדפים (בעלים) — החזרה פעילה' },
  { k:'ui.tvRevOff', lbl:'טבלת הדפים (בעלים) — החזרה כבויה' },
  { k:'ui.tvRevOnBtn', lbl:'טבלת הדפים (בעלים) — הפעלת החזרה לישיבה' },
  { k:'ui.tvRevOffBtn', lbl:'טבלת הדפים (בעלים) — כיבוי החזרה לישיבה' },
  { k:'ui.hnkH', lbl:'מבצע חנוכה — בבית התלמיד: הכותרת (ריק = הבאנר לא מוצג)' },
  { k:'ui.hnkSub', lbl:'מבצע חנוכה — בבית: שורת המשנה' },
  { k:'ui.hnkSub2', lbl:'מבצע חנוכה — בבית: שורה שנייה מתחת לשורת המשנה (ריק = לא מוצגת)' },
  { k:'ui.hnkTonight', lbl:'מבצע חנוכה — בבית: הדף שמציעים · {nn} שם הנר (מהשורה הבאה) · {n} מספר הנר · {d} דף' },
  { k:'ui.hnkOrd', lbl:'מבצע חנוכה — שמות הנרות, מופרדים בפסיק (ראשון עד שמיני)' },
  { k:'ui.hnkAny', lbl:'מבצע חנוכה — בבית: כל דף נחשב (מודגש)' },
  { k:'ui.hnkGo', lbl:'מבצע חנוכה — בבית: הכפתור · {d} = הדף המוצע' },
  { k:'ui.hnkOther', lbl:'מבצע חנוכה — בבית: קישור לבחירת דף אחר' },
  { k:'ui.hnkIn', lbl:'מבצע חנוכה — בבית: כבר בהגרלה של היום' },
  { k:'ui.hnkQuizTag', lbl:'מבצע חנוכה — בבית ההורה: באנר החידון, התווית הקטנה (ריק = לא מוצגת)' },
  { k:'ui.hnkQuiz', lbl:'מבצע חנוכה — בבית ההורה: באנר החידון, הכותרת' },
  { k:'ui.hnkWhen', lbl:'מבצע חנוכה — בבית: מתי ההגרלה · {h}' },
  { k:'ui.hnkEnd', lbl:'מבצע חנוכה — בבית: אחרי ההגרלה האחרונה' },
  { k:'ui.hnkLaunchT', lbl:'מבצע חנוכה — התראת הפתיחה לכולם: כותרת' },
  { k:'ui.hnkLaunchB', lbl:'מבצע חנוכה — התראת הפתיחה לכולם: טקסט' },
  { k:'ui.hnkWinT', lbl:'מבצע חנוכה — התראה לכולם על הזוכה: כותרת · {n}' },
  { k:'ui.hnkWinB', lbl:'מבצע חנוכה — התראה לכולם על הזוכה: טקסט · {name} {inst}' },
  { k:'ui.hnkAdmH', lbl:'ניהול ← ההגרלה — מבצע חנוכה: כותרת' },
  { k:'ui.hnkAdmP', lbl:'ניהול ← ההגרלה — מבצע חנוכה: הסבר' },
  { k:'ui.hnkAdmLaunch', lbl:'ניהול ← ההגרלה — מבצע חנוכה: כפתור התראת הפתיחה' },
  { k:'ui.hnkAdmLaunched', lbl:'ניהול ← ההגרלה — מבצע חנוכה: התראת הפתיחה נשלחה' },
  { k:'ui.hnkAdmPub', lbl:'ניהול ← ההגרלה — מבצע חנוכה: הזוכה הציבורי' },
  { k:'ui.hnkAdmLap', lbl:'ניהול ← ההגרלה — מבצע חנוכה: הזוכה מלפיד' },
  { k:'ui.hnkAdmNone', lbl:'ניהול ← ההגרלה — מבצע חנוכה: אין זכאים' },
  { k:'ui.hnkAdmWait', lbl:'ניהול ← ההגרלה — מבצע חנוכה: עוד לא הוגרל · {h}' },
  { k:'ui.hnkAdmLive', lbl:'ניהול ← ההגרלה — מבצע חנוכה: כמה בהגרלה עכשיו · {n}' },
  { k:'ui.hnkAdmOf', lbl:'ניהול ← ההגרלה — מבצע חנוכה: מתוך כמה זכאים · {n}' },
  { k:'ui.hnkAdmAll', lbl:'ניהול ← ההגרלה — מבצע חנוכה: מצב ההתראה לכולם · {s}' },
  { k:'ui.mg9H', lbl:'ניהול ← ההגרלה ← הגרלה מיוחדת — מגילה ט׳ בחנוכה: כותרת (מוצג רק אם ההגרלה התחילה ולא הסתיימה)' },
  { k:'ui.mg9P', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: הסבר' },
  { k:'ui.mg9N', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: כמה בהגרלה · {n} {nx}' },
  { k:'ui.mg9Draw', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: כפתור ההגרלה' },
  { k:'ui.mg9Win', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: הזוכה · {name} {inst}' },
  { k:'ui.mg9PubP', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: מה יוצא בפרסום' },
  { k:'ui.mg9Pub', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: כפתור הפרסום' },
  { k:'ui.mg9Done', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: פורסם' },
  { k:'ui.mg9All', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: מצב ההתראה למשתתפים · {n} {s}' },
  { k:'ui.mg9Again', lbl:'ניהול ← ההגרלה — מגילה ט׳ בחנוכה: שליחה חוזרת אחרי כישלון' },
  { k:'ui.mg9T', lbl:'הגרלת מגילה ט׳ בחנוכה — התראה למשתתפים: כותרת · {win} {inst}' },
  { k:'ui.mg9B', lbl:'הגרלת מגילה ט׳ בחנוכה — התראה למשתתפים: טקסט · {win} = הזוכה, {inst} = הישיבה' },
  { k:'ui.tvLoad', lbl:'טבלת הדפים — בטעינה' },
  { k:'ui.tvErr', lbl:'טבלת הדפים — הטעינה נכשלה' },
  { k:'ui.tvRetry', lbl:'טבלת הדפים — ניסיון חוזר' },
  { k:'ui.tvDenied', lbl:'טבלת הדפים — אין גישה' },
  { k:'ui.tvEmpty', lbl:'טבלת הדפים — אין תלמידים' },
  { k:'ui.tvBtn', lbl:'הלוח — הכניסה לטבלת הדפים' },
  { k:'ui.tvRevBtn', lbl:'הלוח — הכניסה לחזרה בחנוכה (רק בזמן החופשה, בישיבה שהיא פעילה בה)' },
  { k:'ui.bdOthers',   lbl:'פירוט — רב ומחנך: כותרת שאר התלמידים' },
  { k:'ui.bdCloseAll', lbl:'ברשימה: סגירת כל הקבוצות' },
  { k:'ui.bdLgH', lbl:'הלוח — מקרא בראש הרשימה: הכותרת' },
  { k:'ui.bdLgWa', lbl:'הלוח — מקרא בראש הרשימה: אייקון וואטסאפ ירוק' },
  { k:'ui.bdLgWaP', lbl:'הלוח — מקרא בראש הרשימה: אייקון וואטסאפ סגול' },
  { k:'ui.bdLgMail', lbl:'הלוח — מקרא בראש הרשימה: ✉ (כל הישיבות)' },
  { k:'ui.bdLgTk', lbl:'הלוח — מקרא בראש הרשימה: 🎟 כרטיסים' },
  { k:'ui.bdLgPts', lbl:'הלוח — מקרא בראש הרשימה: נקודות (רק כשמוצגות)' },
  { k:'ui.bdLgDone', lbl:'הלוח — מקרא בראש הרשימה: עיגול ירוק עם ✓' },
  { k:'ui.bdLgBar', lbl:'הלוח — מקרא בראש הרשימה: פס התקדמות' },
  { k:'ui.bdLgSelf', lbl:'הלוח — מקרא בראש הרשימה: נקודה כחולה' },
  { k:'ui.bdLgGrp', lbl:'הלוח — מקרא בראש הרשימה: נקודה ירוקה' },
  { k:'ui.bdLgDad', lbl:'הלוח — מקרא בראש הרשימה: נקודה זהובה' },
  { k:'ui.bdLgWith', lbl:'הלוח — מקרא בראש הרשימה: "עם ..." (*מודגש* בהתחלה = הסמל)' },
  { k:'ui.bdLgDadWk', lbl:'הלוח — מקרא בראש הרשימה: "✓ עם אבא" (רק כשמוצג)' },
  { k:'ui.bdLgDt', lbl:'הלוח — מקרא בראש הרשימה: דקות היום (רק כשמוצגות)' },
  { k:'ui.bdLgNoDev', lbl:'הלוח — מקרא בראש הרשימה: 📵 לא התקין (רק כשמוצג)' },
  { k:'ui.bdWait',     lbl:'לוח הישיבה, עד שהרכז מאשר — במקום השמות', ml:1 },
  { k:'ui.bdBack',     lbl:'לוח הישיבה: פירוט דרך לימוד — כפתור החזרה' },
  { k:'ui.bdHome',     lbl:'לוח הישיבה: הכפתור הקבוע אל מסך הבית' },
  { k:'ui.bdSndOk',  lbl:'אחרי שליחת הודעה מהלוח · {who}', ml:1 },

  { g:'הסטודיו — השמירה האוטומטית וחלון הגרסאות' },
  { k:'ui.ssSaving', lbl:'סטודיו — בפס — בזמן שמירה' },
  { k:'ui.ssSaved', lbl:'סטודיו — בפס — אחרי שהשרת אישר' },
  { k:'ui.ssWait', lbl:'סטודיו — בפס — אין רשת' },
  { k:'ui.ssFail', lbl:'סטודיו — בפס — השרת לא אישר' },
  { k:'ui.ssConflict', lbl:'סטודיו — בפס — התנגשות בין מכשירים' },
  { k:'ui.ssLeft', lbl:'סטודיו — בפס — עבודה מפעם קודמת שאינה נשמרת לבד' },
  { k:'ui.ssChipTip', lbl:'סטודיו — הסבר כשמרחפים על הכפתור', ml:1 },
  { k:'ui.ssMenu', lbl:'סטודיו — התפריט — הכפתור שפותח את חלון השמירה' },
  { k:'ui.ssLoading', lbl:'סטודיו — חלון השמירה — בזמן הקריאה' },
  { k:'ui.ssNoKey', lbl:'סטודיו — אין סיסמה במכשיר', ml:1 },
  { k:'ui.ssNoLib', lbl:'סטודיו — עמוד מקובץ ידני', ml:1 },
  { k:'ui.ssFull', lbl:'סטודיו — אין מקום במכשיר', ml:1 },
  { k:'ui.ssFailMsg', lbl:'סטודיו — השמירה נכשלה — ההסבר', ml:1 },
  { k:'ui.ssWaitMsg', lbl:'סטודיו — אין רשת — ההסבר', ml:1 },
  { k:'ui.ssPendMsg', lbl:'סטודיו — שמירה בדרך' },
  { k:'ui.ssOkMsg', lbl:'סטודיו — הכול שמור' },
  { k:'ui.ssNoRead', lbl:'סטודיו — קריאת הגיליון נכשלה', ml:1 },
  { k:'ui.ssConflictMsg', lbl:'סטודיו — התנגשות — ההסבר', ml:1 },
  { k:'ui.ssLeftMsg', lbl:'סטודיו — עבודה מפעם קודמת — ההסבר', ml:1 },
  { k:'ui.ssLeftHow', lbl:'סטודיו — עבודה מפעם קודמת — איפה בוחרים' },
  { k:'ui.ssHere', lbl:'סטודיו — חלון השמירה — העותק שבמכשיר' },
  { k:'ui.ssServer', lbl:'סטודיו — חלון השמירה — מה שבשרת' },
  { k:'ui.ssDraftHere', lbl:'סטודיו — חלון השמירה — טיוטה בענן מהמכשיר הזה' },
  { k:'ui.ssDraftOther', lbl:'סטודיו — חלון השמירה — טיוטה בענן ממכשיר אחר' },
  { k:'ui.ssDraftConf', lbl:'סטודיו — חלון השמירה — טיוטה שהשרת שמר בצד' },
  { k:'ui.ssAside', lbl:'סטודיו — חלון השמירה — גרסה מ"גרסאות בצד"' },
  { k:'ui.ssSameSrv', lbl:'סטודיו — חלון השמירה — גרסה שזהה לשמורה' },
  { k:'ui.ssStepsN', lbl:'סטודיו — חלון השמירה — מספר הקטעים · {n}' },
  { k:'ui.ssBtnSaved', lbl:'סטודיו — חלון השמירה — הכפתור הראשי' },
  { k:'ui.ssBtnHere', lbl:'סטודיו — חלון השמירה — להמשיך מהעותק שבמכשיר' },
  { k:'ui.ssBtnThis', lbl:'סטודיו — חלון השמירה — להמשיך מטיוטה או מגרסה בצד' },
  { k:'ui.ssBtnSaveNow', lbl:'סטודיו — חלון השמירה — עמוד שאין לו גרסה שמורה' },
  { k:'ui.ssAsk', lbl:'סטודיו — חלון השמירה — אישור לפני שממשיכים מגרסה', ml:1 },
  { k:'ui.ssAsiding', lbl:'סטודיו — חלון השמירה — בזמן השמירה בצד', ml:1 },
  { k:'ui.ssAsideFail', lbl:'סטודיו — חלון השמירה — השמירה בצד נכשלה', ml:1 },
  { k:'ui.ssAsideOk', lbl:'סטודיו — חלון השמירה — אחרי ההחלפה · {n}', ml:1 },
  { k:'ui.ssOther', lbl:'סטודיו — חלון השמירה — עמודים אחרים' },
  { k:'ui.ssHelp', lbl:'סטודיו — חלון השמירה — שורת ההסבר בתחתית', ml:1 },
  { k:'ui.ssElse', lbl:'סטודיו — בפס — מצב של עמוד אחר · {st} {page}' },
  { k:'ui.ssOrph', lbl:'סטודיו — בפס — שמירה שנעצרה כי פירוש יתנתק' },
  { k:'ui.ssOrphMsg', lbl:'סטודיו — שמירה שנעצרה (מזהה יתום) · {page} {what} {n}', ml:1 },
  { k:'ui.ssOrphJoin', lbl:'סטודיו — שמירה שנעצרה — כפתור החיבור' },
  { k:'ui.ssOrphDrop', lbl:'סטודיו — שמירה שנעצרה — כפתור "לשמור בלי"' },
  { k:'ui.ssOrphJoined', lbl:'סטודיו — שמירה שנעצרה — אחרי החיבור' },
  { k:'ui.ssOrphNoHome', lbl:'סטודיו — שמירה שנעצרה — אין קטע לחבר אליו', ml:1 },
  { k:'ui.ssOrphOldH', lbl:'סטודיו — רשימת הקטעים — כותרת התוכן היתום הקיים' },
  { k:'ui.ssOrphOldB', lbl:'סטודיו — רשימת הקטעים — התוכן היתום הקיים · {what}', ml:1 },
  { k:'ui.ssKOwn', lbl:'סטודיו — סוג תוכן — פירוש' },
  { k:'ui.ssKQ', lbl:'סטודיו — סוג תוכן — שאלות' },
  { k:'ui.ssKDeck', lbl:'סטודיו — סוג תוכן — שקף' },
  { k:'ui.stDelMoved', lbl:'סטודיו — אחרי מחיקה שהעבירה את התוכן · {what} {n}', ml:1 },
  { k:'ui.stDelNoHome', lbl:'סטודיו — מחיקה בלי קטע שיקבל את התוכן · {what}', ml:1 },
  { k:'ui.stDelDrop', lbl:'סטודיו — מחיקה — "למחוק, הפירוש לא יוצג"' },
  { k:'ui.stDelKeep', lbl:'סטודיו — מחיקה — ביטול' },
  { k:'ui.ssRetry', lbl:'סטודיו — חלון השמירה — ניסיון חוזר אחרי כשל' },
  { k:'ui.ssInvNet', lbl:'סטודיו — חלון השמירה — קריאת המלאי נכשלה', ml:1 },
  { k:'ui.ssInvBad', lbl:'סטודיו — חלון השמירה — המלאי לא תקין (או סקריפט ישן)' },
  { k:'ui.ssInvStop', lbl:'סטודיו — חלון השמירה — אחרי כשל, מה קורה', ml:1 },
  { k:'ui.ssInvChanged', lbl:'סטודיו — חלון השמירה — הגרסה בשרת התחלפה בזמן הבחירה', ml:1 },
  { k:'ui.ssBroken', lbl:'סטודיו — חלון השמירה — שורות פגומות · {n}', ml:1 },
  { k:'ui.ssDraftNote', lbl:'סטודיו — בפתיחה — טיוטה ממכשיר אחר · {pages}', ml:1 },

  { g:'העלון השבועי — בחירה בדף האינטראקטיבי ותצוגה מקדימה' },
  { k:'ui.dkmAlon', lbl:'ניהול ← הדף — הכניסה לבחירה לעלון בתוך הדף האינטראקטיבי' },
  { k:'ui.alBar', lbl:'הפס העליון — השם' },
  { k:'ui.alCount', lbl:'הפס העליון — כמה פריטים נבחרו · {n}' },
  { k:'ui.alPrev', lbl:'הפס העליון — הכפתור לתצוגה המקדימה' },
  { k:'ui.alExit', lbl:'הפס העליון — חזרה לדף הרגיל' },
  { k:'ui.alSaving', lbl:'הפס העליון — הבחירה בדרך לגיליון' },
  { k:'ui.alSaved', lbl:'הפס העליון — הבחירה אומתה בגיליון' },
  { k:'ui.alSaveFail', lbl:'הפס העליון — השמירה לא אומתה', ml:1 },
  { k:'ui.alNoKey', lbl:'הפס העליון — אין סיסמה במכשיר', ml:1 },
  { k:'ui.alSrc', lbl:'מקור הפריט — בחלונית ובעלון · {daf} {am} {n}' },
  { k:'ui.alQ', lbl:'החלונית — כותרת החידות' },
  { k:'ui.alOwn', lbl:'החלונית — כותרת הפירוש' },
  { k:'ui.alSl', lbl:'החלונית — כותרת השקפים' },
  { k:'ui.alAdd', lbl:'החלונית — הוספה לעלון' },
  { k:'ui.alIn', lbl:'החלונית — פריט שכבר בעלון (הקשה מוציאה)' },
  { k:'ui.alNone', lbl:'החלונית — קטע בלי מה לבחור' },
  { k:'ui.alDraftQ', lbl:'החלונית — שאלות שלא פורסמו · {n}', ml:1 },
  { k:'ui.alSlTwice', lbl:'החלונית — שקף שנבחר גם בקטע אחר · {src}', ml:1 },
  { k:'ui.alBack', lbl:'התצוגה המקדימה — חזרה לבחירה' },
  { k:'ui.alBuilding', lbl:'התצוגה המקדימה — בזמן הבנייה' },
  { k:'ui.alPaper', lbl:'התצוגה המקדימה — בחירת גודל הנייר' },
  { k:'ui.alInk', lbl:'התצוגה המקדימה — מתג חיסכון בדיו' },
  { k:'ui.alInkH', lbl:'התצוגה המקדימה — הסבר חיסכון בדיו', ml:1 },
  { k:'ui.alPrintHow', lbl:'התצוגה המקדימה — איך מורידים PDF', ml:1 },
  { k:'ui.alPdf', lbl:'התצוגה המקדימה — הכפתור' },
  { k:'ui.alPages', lbl:'התצוגה המקדימה — מספר העמודים · {n}' },
  { k:'ui.alEmpty', lbl:'התצוגה המקדימה — אין בחירה', ml:1 },
  { k:'ui.alMiss', lbl:'התצוגה המקדימה — כותרת האזהרות (אינה מודפסת)' },
  { k:'ui.alMissStep', lbl:'אזהרה — הקטע נמחק', ml:1 },
  { k:'ui.alMissQ', lbl:'אזהרה — חידה שהורדה מפרסום · {n}', ml:1 },
  { k:'ui.alChgQ', lbl:'אזהרה — חידה שעודכנה · {n}', ml:1 },
  { k:'ui.alMissOwn', lbl:'אזהרה — פירוש שנמחק · {n}' },
  { k:'ui.alChgOwn', lbl:'אזהרה — פירוש שנערך · {n}', ml:1 },
  { k:'ui.alMissSl', lbl:'אזהרה — שקף חסר · {f}', ml:1 },
  { k:'ui.alBrand1', lbl:'העלון — שורת הלוגו הראשונה' },
  { k:'ui.alBrand2', lbl:'העלון — שורת הלוגו השנייה' },
  { k:'ui.alTitle', lbl:'העלון — הכותרת בעמוד הראשון' },
  { k:'ui.alSub', lbl:'העלון — שורת המשנה · {mas} {daf}' },
  { k:'ui.alQone', lbl:'העלון — התווית על כל חידה' },
  { k:'ui.alCont', lbl:'העלון — מעל חלק שממשיך מהעמוד הקודם' },
  { k:'ui.alFoot', lbl:'העלון — שורת התחתית · {i} {n} {daf}' },
  { k:'ui.alFromArch', lbl:'הפס העליון — הטיוטה נטענה מגרסה מאושרת · {v}' },
  { k:'ui.alEdit', lbl:'החלונית — פתיחת העריכה של היחידה' },
  { k:'ui.alTitleL', lbl:'החלונית — שדה הכותרת התיאורית' },
  { k:'ui.alQuoteL', lbl:'החלונית — שדה ציטוט הגמרא', ml:1 },
  { k:'ui.alNoteB', lbl:'החלונית — פתיחת הערה לפריט' },
  { k:'ui.alNoteL', lbl:'החלונית — שדה ההערה לפריט' },
  { k:'ui.alSetB', lbl:'התצוגה המקדימה — הכפתור להגדרות' },
  { k:'ui.alArchB', lbl:'התצוגה המקדימה — הכפתור לארכיון · {n}' },
  { k:'ui.alHeadL', lbl:'הגדרות — שדה הכותרת העליונה' },
  { k:'ui.alHead', lbl:'העלון — הכותרת העליונה בכל עמוד · {head} {mas} {daf}' },
  { k:'ui.alOrderL', lbl:'הגדרות — כותרת סדר היחידות' },
  { k:'ui.alFixL', lbl:'הגדרות — כותרת התיקונים', ml:1 },
  { k:'ui.alFixA', lbl:'הגדרות — התיקון: הנוסח הקיים' },
  { k:'ui.alFixB', lbl:'הגדרות — התיקון: הנוסח בעלון' },
  { k:'ui.alFixAdd', lbl:'הגדרות — הוספת תיקון' },
  { k:'ui.alFixDel', lbl:'הגדרות — הסרת תיקון' },
  { k:'ui.alFixNone', lbl:'אזהרה — תיקון שלא חל · {a}', ml:1 },
  { k:'ui.alNoteG', lbl:'הגדרות — הערה כללית' },
  { k:'ui.alGemara', lbl:'העלון — התווית מעל ציטוט הגמרא' },
  { k:'ui.alLbMast', lbl:'רשימת ההבדלים — ראש העלון' },
  { k:'ui.alLbH', lbl:'רשימת ההבדלים — כותרת יחידה · {x}' },
  { k:'ui.alLbGq', lbl:'רשימת ההבדלים — ציטוט · {x}' },
  { k:'ui.alLbQ', lbl:'רשימת ההבדלים — חידה · {x}' },
  { k:'ui.alLbOwn', lbl:'רשימת ההבדלים — פירוש · {x}' },
  { k:'ui.alLbSl', lbl:'רשימת ההבדלים — שקף · {x}' },
  { k:'ui.alDiffH', lbl:'רשימת ההבדלים — כותרת (אינה מודפסת) · {v}' },
  { k:'ui.alDiffAdd', lbl:'רשימת ההבדלים — נוסף · {x}' },
  { k:'ui.alDiffDel', lbl:'רשימת ההבדלים — הוסר · {x}' },
  { k:'ui.alDiffOrd', lbl:'רשימת ההבדלים — סדר' },
  { k:'ui.alDiffPages', lbl:'רשימת ההבדלים — עמודים · {n} {m}' },
  { k:'ui.alDiffPaper', lbl:'רשימת ההבדלים — נייר', ml:1 },
  { k:'ui.alDiffTpl', lbl:'רשימת ההבדלים — תבנית', ml:1 },
  { k:'ui.alDiffHead', lbl:'רשימת ההבדלים — כותרת עליונה' },
  { k:'ui.alSame', lbl:'התצוגה המקדימה — זהה לגרסה המאושרת · {v}' },
  { k:'ui.alArchH', lbl:'הארכיון — הכותרת' },
  { k:'ui.alArchNone', lbl:'הארכיון — אין גרסאות' },
  { k:'ui.alArchBad', lbl:'הארכיון — הקריאה נכשלה', ml:1 },
  { k:'ui.alApprove', lbl:'הארכיון — כפתור האישור' },
  { k:'ui.alApproveH', lbl:'הארכיון — הסבר האישור', ml:1 },
  { k:'ui.alApproveQ', lbl:'הארכיון — האם אתה בטוח · {v}', ml:1 },
  { k:'ui.alApproving', lbl:'הארכיון — בזמן השמירה' },
  { k:'ui.alApproved', lbl:'הארכיון — נשמר · {v}', ml:1 },
  { k:'ui.alApproveFail', lbl:'הארכיון — האישור לא אומת', ml:1 },
  { k:'ui.alVer', lbl:'הארכיון — שורת גרסה · {v} {at} {n} {paper}' },
  { k:'ui.alPdfLink', lbl:'הארכיון — קישור ל-PDF' },
  { k:'ui.alPdfUp', lbl:'הארכיון — העלאת PDF לגרסה' },
  { k:'ui.alPdfUping', lbl:'הארכיון — בזמן ההעלאה' },
  { k:'ui.alPdfOk', lbl:'הארכיון — ההעלאה אומתה' },
  { k:'ui.alPdfFail', lbl:'הארכיון — ההעלאה נכשלה · {why}', ml:1 },
  { k:'ui.alPdfNoAns', lbl:'הארכיון — אין אישור מהשרת', ml:1 },
  { k:'ui.alPdfBig', lbl:'הארכיון — קובץ גדול · {mb} {max}', ml:1 },
  { k:'ui.alPdfNot', lbl:'הארכיון — לא PDF' },
  { k:'ui.alLoadV', lbl:'הארכיון — טעינת גרסה לעריכה' },
  { k:'ui.alLoadQ', lbl:'הארכיון — האם אתה בטוח · {v}', ml:1 },

  { g:'ניהול ← הדף — העברה ושכפול מצגות בין עמודים' },
  { k:'ui.dkmLearn',  lbl:'כפתור פתיחת העמוד בדף האינטראקטיבי' },
  { k:'ui.sdDecks',   lbl:'הדף האינטראקטיבי (רכז) — הכפתור אל ניהול המצגות' },
  { k:'ui.sdSaving',  lbl:'הדף האינטראקטיבי (רכז) — בזמן שמירת העוגנים' },
  { k:'ui.sdSaved',   lbl:'הדף האינטראקטיבי (רכז) — אחרי שהעוגנים נשמרו ואומתו' },

  { k:'ui.dkRm',      lbl:'מצגות — כפתור "מחיקה לצמיתות" של קובץ שאינו במצגת' },
  { k:'ui.dkRmQ',     lbl:'מצגות — שאלת האישור למחיקה · {f}', ml:1 },
  { k:'ui.dkRmUsed',  lbl:'מצגות — אזהרה כשהקובץ משמש בשבוע אחר · {where}', ml:1 },
  { k:'ui.dkRmBusy',  lbl:'מצגות — בזמן המחיקה' },
  { k:'ui.dkRmWk',    lbl:'מצגות — שם שבוע באזהרת המחיקה · {mas} {wk}' },
  { k:'ui.dkRmOk',    lbl:'מצגות — אחרי מחיקה מוצלחת' },
  { k:'ui.dkRmBad',   lbl:'מצגות — כשהמחיקה לא אומתה' },
  { k:'ui.anchSeg',    lbl:'עוגנים יתומים — "קטע" ברשימה · {n}' },
  { k:'ui.anchRmQ',    lbl:'מצגות — תוספת לשאלת המחיקה כשיש לשקף עוגנים · {list}', ml:1 },
  { k:'ui.anchOutQ',   lbl:'מצגות — שאלה אחרי הוצאת שקף שיש לו עוגנים · {list}', ml:1 },
  { k:'ui.anchBusy',   lbl:'עוגנים יתומים — בזמן הבדיקה או ההסרה' },
  { k:'ui.anchDone',   lbl:'עוגנים יתומים — אחרי הסרה מאומתת' },
  { k:'ui.anchBad',    lbl:'עוגנים יתומים — כשההסרה לא אומתה', ml:1 },
  { k:'ui.anchTitle',  lbl:'עוגנים יתומים — כותרת הכרטיס במערכת' },
  { k:'ui.anchIntro',  lbl:'עוגנים יתומים — ההסבר בכרטיס', ml:1 },
  { k:'ui.anchChk',    lbl:'עוגנים יתומים — כפתור הבדיקה' },
  { k:'ui.anchFound',  lbl:'עוגנים יתומים — כותרת הרשימה' },
  { k:'ui.anchDelAll', lbl:'עוגנים יתומים — כפתור ההסרה' },
  { k:'ui.anchDelQ',   lbl:'עוגנים יתומים — שאלת האישור · {n} {list}', ml:1 },
  { k:'ui.anchNone',   lbl:'עוגנים יתומים — כשאין' },
  { k:'ui.anchNums',   lbl:'עוגנים יתומים — כמה עוגנים לפי מספר · {n}' },
  { k:'ui.anchNoRead', lbl:'עוגנים יתומים — כשהקריאה נכשלה' },
  { k:'ui.dkmGone',   lbl:'מצגות — במקום שקף שהקובץ שלו נמחק' },
  { k:'ui.dkmTapH',   lbl:'ההסבר מעל השקפים בעורך' },
  { k:'ui.dkCovH',    lbl:'מצגות — כותרת שורת השקף שבעמוד הראשי' },
  { k:'ui.dkCovFirst', lbl:'מצגות — כשלא נבחר שקף לעמוד הראשי' },
  { k:'ui.dkCovN',    lbl:'מצגות — השקף שנבחר לעמוד הראשי · {n} מקומו' },
  { k:'ui.dkCovOut',  lbl:'מצגות — כשהשקף שבעמוד הראשי אינו במצגת' },
  { k:'ui.dkCovSet',  lbl:'מצגות — הכוכב ליד שקף (לקורא מסך)' },
  { k:'ui.dkCovReset', lbl:'מצגות — חזרה לשקף הראשון בעמוד הראשי' },
  { k:'ui.dkCovTip',  lbl:'מצגות — ההסבר על הכוכב', ml:1 },
  { k:'ui.dkmDrag',   lbl:'ידית הגרירה ליד כל שקף במצגת (לקורא מסך)' },
  { k:'ui.dkmPickAll', lbl:'בחירת כל השקפים' },
  { k:'ui.dkmMv',     lbl:'כפתור העברה (בפס הבחירה)' },
  { k:'ui.dkmCp',     lbl:'כפתור שכפול (בפס הבחירה)' },
  { k:'ui.dkmMvT',    lbl:'כותרת חלון ההעברה' },
  { k:'ui.dkmCpT',    lbl:'כותרת חלון השכפול' },
  { k:'ui.dkmSelN',   lbl:'פס הבחירה · {n} כמה נבחרו' },
  { k:'ui.dkmClear',  lbl:'ביטול הבחירה' },
  { k:'ui.dkmPickDaf', lbl:'מעל בורר הדף והעמוד' },
  { k:'ui.dkmAmA',    lbl:'עמוד א' },
  { k:'ui.dkmAmB',    lbl:'עמוד ב' },
  { k:'ui.dkmWhole',  lbl:'דף שלא התחלק לעמודים' },
  { k:'ui.dkmDaf',    lbl:'שם הדף · {daf}' },
  { k:'ui.dkmSlides', lbl:'מספר השקפים · {n}' },
  { k:'ui.dkmWillMv', lbl:'באישור — מה קורה בהעברה' },
  { k:'ui.dkmWillCp', lbl:'באישור — מה קורה בשכפול' },
  { k:'ui.dkmHas',    lbl:'באישור — כשביעד כבר יש שקפים · {n}' },
  { k:'ui.dkmOk',     lbl:'כפתור האישור' },
  { k:'ui.dkmCancel', lbl:'כפתור הביטול' },
  { k:'ui.dkmBack',   lbl:'כפתור החזרה לשלב הקודם' },
  { k:'ui.dkmBusy',   lbl:'בזמן השמירה' },
  { k:'ui.dkmDone',   lbl:'אחרי שבוצע' },
  { k:'ui.dkmUndo',   lbl:'כפתור הביטול אחרי הביצוע' },
  { k:'ui.dkmUndone', lbl:'אחרי ביטול' },
  { k:'ui.dkmFail',   lbl:'כשהאימות מול הגיליון נכשל' },
  { k:'ui.dkmNoRead', lbl:'כשאי אפשר לקרוא את הגיליון' },
  { k:'ui.dkmNoKey',  lbl:'כשאין סיסמת סקריפט במכשיר' },
  { k:'ui.dkmWhyFold', lbl:'סיבה: השקפים הועלו לדף אחר · {daf}' },
  { k:'ui.dkmWhyHalf', lbl:'סיבה: מצגת רק בעמוד אחד · {am} {other}' },

  { g:'הדף האינטראקטיבי — המקום האחרון ובחירת דף' },
  { k:'ui.spotOther', lbl:'השורה כשעצר בדף אחר · {daf} {amud}' },
  { k:'ui.spotGo',    lbl:'הכפתור שבשורה' },
  { k:'ui.lrnFin',    lbl:'דף אינטראקטיבי · הכפתור בקטע האחרון' },
  { k:'ui.lrnNext',   lbl:'דף אינטראקטיבי · הכפתור אחרי הסיום, אל הדף הבא · {daf}' },
  { k:'ui.lrnNextSame', lbl:'דף אינטראקטיבי · הכפתור אחרי הסיום, כשהלימוד הבא בהמשך אותו דף' },
  { k:'ui.lrnBusy',   lbl:'דף אינטראקטיבי · על הכפתור בזמן שהדף הבא נטען' },
  { k:'ui.pickT',     lbl:'כותרת חלון בחירת הדף' },
  { k:'ui.pickHere',  lbl:'הסימון על השורה שבה הלומד נמצא' },
  { k:'ui.trMas',     lbl:'המסלול: כותרת הכרטיס · {mas}' },
  { k:'ui.trSub',     lbl:'המסלול: השורה שמתחת לכותרת · {n} {year}' },
  { k:'ui.trWeek',    lbl:'המסלול: התג על השבוע הנוכחי' },
  { k:'ui.trOff',     lbl:'המסלול: עיגול של שבוע חופשה' },
  { k:'ui.trSiyum',   lbl:'המסלול: עיגול הסיום' },
  { k:'ui.pickClose', lbl:'סגירת החלון (לקורא מסך)' },
  { k:'ui.promoX',    lbl:'סרטון התדמית (נפתח בלחיצה על הלוגו בבית) — סגירה, לקורא מסך' },
  { k:'ui.pickNoAm',  lbl:'כשאין עמוד כזה בדף · {amud}' },
  { k:'ui.openPushT', lbl:'ההתראה כשהדף נפתח — כותרת' },
  { k:'ui.openPushB', lbl:'ההתראה כשהדף נפתח — טקסט · {mas} {daf}' },
  { k:'ui.openPushAsk', lbl:'פתיחת דף · השאלה לפני שליחת ההתראה (כן/לא)' },
  { k:'ui.openPushAskAll', lbl:'פתיחת דף · השאלה לפני התראה לכל התלמידים (כן/לא)' },
  { k:'ui.openPushNo',  lbl:'פתיחת דף · כשבחרו לא לשלוח התראה' },
  { k:'ui.openPushOff', lbl:'פתיחת דף · כשהמתג "לשלוח התראה" היה כבוי' },
  { k:'ui.opNtfQ', lbl:'פתיחת דף · המתג (כבוי בכל פתיחה)' },
  { k:'ui.opNtfSub', lbl:'פתיחת דף · ההסבר מתחת למתג' },
  { k:'ui.opAskQuiet', lbl:'פתיחת דף · השאלה כשהמתג כבוי · {daf} {mas}' },
  { k:'ui.opAskNtf', lbl:'פתיחת דף · השאלה כשהמתג דלוק · {daf} {mas}' },

  { g:'/hagrala — עמוד הקידום של ההגרלה' },
  { k:'ui.hagAlt',   lbl:'תיאור התמונה לקוראי מסך', ml:1 },
  { k:'ui.hagNote',  lbl:'הסתייגות — שינויים בפרסים', ml:1 },
  { k:'ui.hagIllus', lbl:'הסתייגות — התמונות להמחשה' },
  { k:'ui.hagWinH', lbl:'תוצאות · הכותרת' },
  { k:'ui.hagMine', lbl:'תוצאות · הזוכה מהמוסד שלי · {inst}' },
  { k:'ui.hagOthers', lbl:'תוצאות · שאר הזוכים' },
  { k:'ui.hagAllWin', lbl:'תוצאות · רשימת הזוכים (אין זוכה מהמוסד)' },
  { k:'ui.hagHidden', lbl:'העמוד לא זמין (לפיד / "אחר")' },

  { g:'בחירת הפרס — לזוכה ולהורה' },
  { k:'ui.przH', lbl:'כותרת — לזוכה' },
  { k:'ui.przHDad', lbl:'כותרת — להורה · {name}' },
  { k:'ui.przKidH', lbl:'להורה — במקום "זכית!" · {name}' },
  { k:'ui.przDue', lbl:'עד מתי — לזוכה · {due}', ml:1 },
  { k:'ui.przDueDad', lbl:'עד מתי — להורה · {due}', ml:1 },
  { k:'ui.przAsk', lbl:'האם אתה בטוח · {p}', ml:1 },
  { k:'ui.przFail', lbl:'הבחירה לא נשמרה', ml:1 },
  { k:'ui.przMine', lbl:'אחרי הבחירה — כותרת' },
  { k:'ui.przMineDad', lbl:'אחרי הבחירה — להורה · {name}' },
  { k:'ui.przSoon', lbl:'אחרי הבחירה — "יגיע בקרוב"' },
  { k:'ui.przSoonDad', lbl:'אחרי הבחירה — להורה · {name}' },
  { k:'ui.przAuto', lbl:'כשהמערכת הגרילה פרס', ml:1 },
  { k:'ui.przArr', lbl:'כשהפרס נמסר' },
  { k:'ui.przNote', lbl:'הסתייגות התמונות', ml:1 },
  { k:'ui.przN_burger', lbl:'פרס 1 · שם' }, { k:'ui.przS_burger', lbl:'פרס 1 · רשת' },
  { k:'ui.przN_maafe', lbl:'פרס 2 · שם' }, { k:'ui.przS_maafe', lbl:'פרס 2 · רשת' },
  { k:'ui.przN_pretzel', lbl:'פרס 3 · שם' }, { k:'ui.przS_pretzel', lbl:'פרס 3 · רשת' },
  { k:'ui.przN_pizza', lbl:'פרס 4 · שם' }, { k:'ui.przS_pizza', lbl:'פרס 4 · רשת' },
  { k:'ui.przN_book', lbl:'פרס 5 · שם' }, { k:'ui.przS_book', lbl:'פרס 5 · רשת' },
  { k:'ui.przN_meal4', lbl:'שובר השולחן הזוכה (חבר מביא חבר) · שם' }, { k:'ui.przS_meal4', lbl:'שובר השולחן הזוכה · רשת' },
  { k:'ui.przS_jetlak', lbl:'שלוש דקות לפחות - פרס 1 (ג׳טלק): הרשת' }, { k:'ui.przN_jetlak', lbl:'שלוש דקות לפחות - פרס 1 (ג׳טלק): השם' },
  { k:'ui.przS_golda', lbl:'שלוש דקות לפחות - פרס 2 (גולדה): הרשת' }, { k:'ui.przN_golda', lbl:'שלוש דקות לפחות - פרס 2 (גולדה): השם' },
  { k:'ui.przS_pikabook', lbl:'שלוש דקות לפחות - פרס 3 (פיקאבוק): הרשת' }, { k:'ui.przN_pikabook', lbl:'שלוש דקות לפחות - פרס 3 (פיקאבוק): השם' },
  { k:'ui.przS_shemesh', lbl:'שלוש דקות לפחות - פרס 4 (פיצה שמש): הרשת' }, { k:'ui.przN_shemesh', lbl:'שלוש דקות לפחות - פרס 4 (פיצה שמש): השם' },
  { k:'ui.przS_stbook', lbl:'שלוש דקות לפחות - פרס 5 (סטימצקי): הרשת' }, { k:'ui.przN_stbook', lbl:'שלוש דקות לפחות - פרס 5 (סטימצקי): השם' },
  { k:'ui.przX_golda', lbl:'שלוש דקות לפחות - פרס 2 (גולדה): שורה נוספת בכרטיס' },
  { k:'ui.przBooks', lbl:'שלוש דקות לפחות - פרס 5 (סטימצקי): הכפתור לרשימת הספרים' },
  { k:'ui.przBooksUrl', lbl:'שלוש דקות לפחות - פרס 5 (סטימצקי): הכתובת של רשימת הספרים' },
  { k:'ui.przNoteTm3', lbl:'שלוש דקות לפחות - בחירת הפרס: השורה הקטנה מתחת לפרסים', ml:1 },
  { k:'ui.przNoneTm3', lbl:'שלוש דקות לפחות - בחירת הפרס: כשעוד אין אף פרס זמין' },
  { k:'ui.przBanWin', lbl:'באנר בבית — זוכה שעוד לא בחר' },
  { k:'ui.przBanDad', lbl:'באנר בבית — להורה · {name}' },
  { k:'ui.przBanSoon', lbl:'באנר בבית — אחרי הבחירה' },
  { k:'ui.przBanSoonDad', lbl:'באנר בבית — אחרי הבחירה, להורה · {name}' },
  { k:'ui.przBanArr', lbl:'באנר בבית — הפרס הגיע' },

  { g:'שוברי זכייה — לזוכה ולהורה' },
  { k:'ui.vchSoldOut', lbl:'על פרס שאזל' },
  { k:'ui.vchAskH', lbl:'אישור סופי — כותרת · {p}' },
  { k:'ui.vchAskP', lbl:'אישור סופי — ההסבר' },
  { k:'ui.vchYes', lbl:'אישור סופי — כפתור האישור' },
  { k:'ui.vchNo', lbl:'אישור סופי — כפתור החזרה' },
  { k:'ui.vchOut', lbl:'הפרס אזל באמצע הבחירה', ml:1 },
  { k:'ui.vchH', lbl:'מסך השובר — כותרת' },
  { k:'ui.vchHDad', lbl:'מסך השובר — להורה · {name}' },
  { k:'ui.vchGo', lbl:'כפתור קישור המימוש' },
  { k:'ui.vchDays', lbl:'ספירת ימים · {n}' },
  { k:'ui.vchDays1', lbl:'ספירת ימים — יום אחד' },
  { k:'ui.vchDays0', lbl:'ספירת ימים — היום האחרון' },
  { k:'ui.vchExp', lbl:'שובר שפג תוקפו' },
  { k:'ui.vchUsedL', lbl:'שובר שמומש' },
  { k:'ui.vchUsedBtn', lbl:'כפתור "מימשתי"' },
  { k:'ui.vchCodeL', lbl:'מסך השובר — מעל הקוד' },
  { k:'ui.vchUntil', lbl:'מסך השובר — תאריך התוקף · {d}' },
  { k:'ui.vchMore', lbl:'מסך השובר — "פרטים נוספים"' },
  { k:'ui.vchAbout', lbl:'פרטים נוספים — על השובר' },
  { k:'ui.vchHowL', lbl:'פרטים נוספים — איך מממשים' },
  { k:'ui.vchWhereL', lbl:'פרטים נוספים — איפה מממשים' },
  { k:'ui.vchSmallL', lbl:'פרטים נוספים — תנאים' },
  { k:'ui.vchMineH', lbl:'"השוברים שלי" — כותרת' },
  { k:'ui.vchSee', lbl:'כפתור "לצפייה בשובר" (בבית ובפופאפ)' },
  { k:'ui.vchPopH', lbl:'פופאפ השובר בכניסה — כותרת (ריק = לא מוצג)' },
  { k:'ui.przPopH', lbl:'פופאפ בכניסה — זוכה שעוד לא בחר פרס · כותרת (ריק = לא מוצג)' },
  { k:'ui.przPopBtn', lbl:'פופאפ בכניסה — זוכה שעוד לא בחר · הכפתור' },

  { g:'/zochim — הקישור הציבורי לרשימת הזוכים' },
  { k:'ui.zchAlt',  lbl:'תיאור התמונה לקוראי מסך' },
  { k:'ui.zchDay',  lbl:'כותרת ההגרלה כשאין שבוע בלוח · {d} יום הפרסום' },
  { k:'ui.zchJoin', lbl:'כפתור ההצטרפות (מתחת לזוכים של השבוע)' },
  { k:'ui.zchPrev', lbl:'כותרת — הזוכים בשבועות הקודמים' },
  { k:'ui.zchNone', lbl:'עוד אין הגרלה שפורסמה' },
  { k:'ui.zchErr',  lbl:'הטעינה נכשלה', ml:1 },
  { k:'ui.zchNoWin', lbl:'הגרלה בלי זוכים' },
  { k:'ui.zchCh', lbl:'עמוד הזוכים — הכותרת מעל השולחן שזכה בחבר מביא חבר' },
  { k:'ui.vchStNone', lbl:'תצוגת רכז · אין שובר' },
  { k:'ui.vchStSet', lbl:'תצוגת רכז · שובר שויך' },
  { k:'ui.vchStSeen', lbl:'תצוגת רכז · השובר נצפה · {t}' },
  { k:'ui.vchStUsedZ', lbl:'תצוגת רכז · השובר מומש' },
  { k:'ui.vchAttach', lbl:'תצוגת רכז · כפתור שיוך שובר' },
  { k:'ui.vchAttOut', lbl:'תצוגת רכז · אין שובר במלאי', ml:1 },
  { k:'ui.vchStHeld', lbl:'תצוגת רכז · שובר שנמסר ולא קושר · {c}' },
  { k:'ui.vchLinkBtn', lbl:'תצוגת רכז · כפתור קישור השובר' },

  { g:'/hitraot — איך מחזירים את ההתראות' },
  { k:'ui.hitLink', lbl:'הקישור לעמוד (ממסכים שבהם ההתראות חסומות)' },
  { k:'ui.przNoT', lbl:'בית התלמיד · זוכה בלי התראות — שורה' },
  { k:'ui.przNoBtn', lbl:'בית התלמיד · זוכה בלי התראות — כפתור' },
  { k:'ui.hitT',   lbl:'הכותרת' },
  { k:'ui.hitB',   lbl:'שורת ההסבר' },
  { k:'ui.hitDroid', lbl:'לשונית אנדרואיד' },
  { k:'ui.hitIos', lbl:'לשונית אייפון' },
  { k:'ui.hitA1',  lbl:'אנדרואיד · צעד 1' },
  { k:'ui.hitA2',  lbl:'אנדרואיד · צעד 2' },
  { k:'ui.hitA3',  lbl:'אנדרואיד · צעד 3' },
  { k:'ui.hitA4',  lbl:'אנדרואיד · צעד 4' },
  { k:'ui.hitI1',  lbl:'אייפון · צעד 1' },
  { k:'ui.hitI2',  lbl:'אייפון · צעד 2' },
  { k:'ui.hitI3',  lbl:'אייפון · צעד 3' },
  { k:'ui.hitI4',  lbl:'אייפון · צעד 4' },
  { k:'ui.hitTestH', lbl:'הבדיקה — הכותרת' },
  { k:'ui.hitTestB', lbl:'הבדיקה — ההסבר', ml:1 },
  { k:'ui.hitTestGo', lbl:'הבדיקה — הכפתור' },
  { k:'ui.hitTestOk', lbl:'הבדיקה — כשנשלחה' },
  { k:'ui.hitTestNo', lbl:'הבדיקה — כשעדיין חסום', ml:1 },

  { g:'/reset — התחלה מחדש ומכשיר בדיקה (לרכז בלבד)' },
  { k:'ui.rstYear',    lbl:'השנה בכותרת · {y}' },
  { k:'ui.rstT',       lbl:'הכותרת' },
  { k:'ui.rstB',       lbl:'ההסבר', ml:1 },
  { k:'ui.rstNow',     lbl:'"המכשיר הזה כרגע"' },
  { k:'ui.rstNone',    lbl:'מצב · לא רשום' },
  { k:'ui.rstAdm',     lbl:'מצב · מכשיר הניהול' },
  { k:'ui.rstMe',      lbl:'מצב · רשום · {name}' },
  { k:'ui.rstHead',    lbl:'מצב · ראש חטיבה' },
  { k:'ui.rstTestOn',  lbl:'מצב · מכשיר בדיקה' },
  { k:'ui.rstAdmWarn', lbl:'אזהרה במכשיר הניהול', ml:1 },
  { k:'ui.rstGo',      lbl:'הכפתור' },
  { k:'ui.rstAsk',     lbl:'השאלה לפני הניקוי' },
  { k:'ui.rstBusy',    lbl:'בזמן הניקוי' },
  { k:'ui.rstDone',    lbl:'אחרי הניקוי' },
  { k:'ui.rstNext',    lbl:'מה עושים עכשיו', ml:1 },
  { k:'ui.rstTag',     lbl:'התגית ליד משתמש בדיקה בלוח' },
  { k:'ui.rstPqT',     lbl:'כרטיסים שממתינים לשליחה · הכותרת (גם ב-/reset?pq=1)' },
  { k:'ui.rstPqB',     lbl:'כרטיסים שממתינים לשליחה · ההסבר', ml:1 },
  { k:'ui.rstPqNone',  lbl:'כרטיסים שממתינים לשליחה · כשאין' },
  { k:'ui.rstPqRow',   lbl:'כרטיסים שממתינים לשליחה · שורה · {daf} {who}' },
  { k:'ui.rstPqTry',   lbl:'כרטיסים שממתינים לשליחה · מספר הניסיונות · {n}' },
  { k:'ui.rstPqDel',   lbl:'כרטיסים שממתינים לשליחה · כפתור ההסרה' },

  { g:'החידה בדף האינטראקטיבי' },
  { k:'ui.quizHint', lbl:'הכיתוב המרחף ליד עיגול החידה · עד שהתלמיד פתח דרכו את החידה 5 פעמים וענה דרכו' },
  { k:'ui.sugBack', lbl:'"רגע לפני החוברת" (הסוגיה היומית) · ההנחיה לחזור לחידון. שינוי הנוסח אינו מציג אותו שוב — זה דורש העלאת SUG_TIP_V בקוד' },
  { k:'ui.sugT',    lbl:'"רגע לפני החוברת" · הכותרת' },
  { k:'ui.sug1',    lbl:'"רגע לפני החוברת" · הפתיחה: החוברת נפתחת קטנה' },
  { k:'ui.sug2',    lbl:'"רגע לפני החוברת" · ההסבר על כפתור מסך מלא, צמוד לסרגל המצויר' },
  { k:'ui.sugHere', lbl:'"רגע לפני החוברת" · הכיתוב מתחת לכפתור המודגש בסרגל' },
  { k:'ui.sug3',    lbl:'"רגע לפני החוברת" · השורה על סיבוב המכשיר, מתחת לסרגל' },
  { k:'ui.sugGo',   lbl:'"רגע לפני החוברת" · הכפתור שפותח את החוברת' },
  { k:'ui.ownAddCont', lbl:'עורך הפירוש לנוער · כפתור שמוסיף חלק פירוש רציף (המשך באותו זרם)' },
  { k:'ui.ownAddPic',  lbl:'עורך הפירוש לנוער · כפתור שמוסיף איור בתוך הפירוש (פותח את בחירת השקף)' },
  { k:'ui.ownAddRich', lbl:'עורך הפירוש לנוער · כפתור שמוסיף חלק "העשרה" במסגרת זהב' },
  { k:'ui.ownPicPh',   lbl:'עורך הפירוש לנוער · הטקסט האפור בתיבה של חלק שיש בו איור ועוד אין בו טקסט' },
  { k:'ui.ownPicOn',   lbl:'עורך הפירוש לנוער · מעל התצוגה המקדימה של איור שמצורף לחלק' },
  { k:'ui.ownCopy',     lbl:'עורך הפירוש לנוער · כפתור ההעתקה בשורת הכלים של כל חלק' },
  { k:'ui.ownCopyTip',  lbl:'עורך הפירוש לנוער · תיאור כפתור ההעתקה (במעבר עכבר)' },
  { k:'ui.ownCopied',   lbl:'עורך הפירוש לנוער · על כפתור ההעתקה, רגע אחרי שהועתק' },
  { k:'ui.ownCopyBad',  lbl:'עורך הפירוש לנוער · על כפתור ההעתקה, כשההעתקה נכשלה' },
  { k:'ui.ownIdeaLbl',  lbl:'עורך הפירוש לנוער · כותרת של הצעה לקטע' },
  { k:'ui.ownIdeaYes',  lbl:'עורך הפירוש לנוער · הצעה: כפתור קבלה' },
  { k:'ui.ownIdeaNo',   lbl:'עורך הפירוש לנוער · הצעה: כפתור דחייה' },
  { k:'ui.ownCopyIdea', lbl:'עורך הפירוש לנוער · הצעה: כפתור העתקה' },
  { k:'ui.ownIdeaFail', lbl:'עורך הפירוש לנוער · הצעה: ההכרעה לא נשמרה' },
  { k:'ui.ownAway',      lbl:'עורך הפירוש לנוער · בקטע של דף אחר בתוך השבוע (הדף שלו מפורסם) · {daf} = הדף שלו' },
  { k:'ui.ownAwayDraft', lbl:'עורך הפירוש לנוער · בקטע של דף אחר בתוך השבוע (הדף שלו עוד טיוטה) · {daf} = הדף שלו' },
  { k:'ui.ownAwayOld',   lbl:'עורך הפירוש לנוער · קטע של דף אחר שאי אפשר לערוך כאן · {daf} = הדף שלו' },
  { k:'ui.ownImgPos',    lbl:'עורך הפירוש לנוער · בראש העורך: הכותרת של בחירת מקום האיור של הקטע (בטלפון)' },
  { k:'ui.ownImgBefore', lbl:'עורך הפירוש לנוער · כפתור: איור הקטע בראש הפירוש' },
  { k:'ui.ownImgAfter',  lbl:'עורך הפירוש לנוער · כפתור: איור הקטע אחרי הביאור ולפני ההעשרה (ברירת המחדל)' },
  { k:'ui.chavTab', lbl:'שם הלשונית של החברותא במגירה' },
  { k:'ui.ownTab',  lbl:'שם הלשונית של הפירוש לנוער במגירה' },
  { k:'ui.quizOf', lbl:'מעל החידה (אצל הרכז), כשבקטע יש יותר משאלה אחת (אחרי איחוד קטעים) · {i} = השאלה, {n} = כמה יש' },
  { k:'ui.qNum', lbl:'מעל כל חידה בדף, לתלמיד: מספר השאלה בחידון כולו · {i} = השאלה, {n} = כמה יש' },

  { g:'החידה — מי שולח' },
  { k:'ui.qAs',     lbl:'השורה שמעל השליחה · {name}' },
  { k:'ui.qAsSub',  lbl:'השורה שמתחתיה · {inst}' },
  { k:'ui.qNotYou', lbl:'הקישור "לא אתה?"' },
  { k:'ui.qManual', lbl:'כותרת השדות הידניים' },

  { g:'החידה — אחרי התשובה' },
  { k:'ui.qRight',  lbl:'תשובה נכונה (השאלה ננעלת) — בלי "נכנסת להגרלה": שאלה אחת אינה מכניסה' },
  { k:'ui.qWrong',  lbl:'תשובה לא נכונה — אפשר לנסות שוב' },
  { k:'ui.qLocked', lbl:'מי שחוזר לשאלה שכבר ענה עליה נכון' },
  { k:'ui.qGot',    lbl:'החידה בדף: אחרי שעונים (בלי לומר אם נכון)' },
  { k:'ui.qPicked', lbl:'החידה בדף: מתחת לשאלה שכבר נענתה' },
  { k:'ui.qKeptOk', lbl:'החידה בדף, בניסיון השני: שאלה שנענתה נכון בניסיון הראשון (נעולה)' },
  { k:'ui.qRetry',  lbl:'החידה בדף, בניסיון השני: תג מעל שאלה שנפתחה לתיקון' },
  { k:'ui.dqLocked', lbl:'החידה בדף: מתחת לשאלה, אחרי שהחידון נשלח (נעול)' },
  { k:'ui.dnHead',  lbl:'מסך הסיום: הכותרת הגדולה' },
  { k:'ui.dnQT',    lbl:'מסך הסיום: כותרת החידון של הדף' },
  { k:'ui.dqAllB',  lbl:'מסך הסיום: ענה על הכול' },
  { k:'ui.dqSomeB', lbl:'מסך הסיום: ענה על חלק — כמה נשארו · {m}' },
  { k:'ui.dqSomeB1', lbl:'מסך הסיום: ענה על הכול חוץ מאחת' },
  { k:'ui.dqNoneB', lbl:'מסך הסיום: שורת הסיסמה מעל החידון (לא ענה על אף חידה)', ml:1 },
  { k:'ui.dqSend',  lbl:'מסך הסיום: כפתור השליחה' },
  { k:'ui.dqBack',  lbl:'מסך הסיום: חזרה לדף (ענה על הכול)' },
  { k:'ui.dqBackOpen', lbl:'מסך הסיום: חזרה לחידות שלא נענו' },
  { k:'ui.dqOk',    lbl:'אחרי השליחה: הודעה חולפת' },
  { k:'ui.dqThanks',  lbl:'אחרי השליחה: תודה (בלי ציון)' },
  { k:'ui.dqThanksB', lbl:'אחרי השליחה, במכשיר בלי ציון שמור: מתחת לתודה' },
  { k:'ui.dqPassH', lbl:'אחרי השליחה: עבר — הכותרת' },
  { k:'ui.dqPassB', lbl:'אחרי השליחה: עבר — מתחת לכותרת' },
  { k:'ui.dqFail1H', lbl:'אחרי השליחה: לא עבר בפעם הראשונה — הכותרת' },
  { k:'ui.dqFail1B', lbl:'אחרי השליחה: לא עבר בפעם הראשונה — מתחת לכותרת', ml:1 },
  { k:'ui.dqAgain', lbl:'אחרי השליחה: לא עבר בפעם הראשונה — הכפתור לתיקון הטעויות' },
  { k:'ui.dqFail2H', lbl:'אחרי השליחה: לא עבר גם בפעם השנייה — הכותרת' },
  { k:'ui.dqFail2B', lbl:'אחרי השליחה: לא עבר גם בפעם השנייה — התזכורת', ml:1 },
  { k:'ui.dqScore', lbl:'אחרי השליחה: התוצאה מיד · {r} נכונות {n} שאלות' },
  { k:'ui.dqMkOk',  lbl:'אחרי השליחה: סימון ✓ לקורא המסך · {i} מספר השאלה' },
  { k:'ui.dqMkBad', lbl:'אחרי השליחה: סימון ✗ לקורא המסך · {i} מספר השאלה' },
  { k:'ui.dqSaving', lbl:'אחרי השליחה: מצב השמירה — עוד לא אומת' },
  { k:'ui.dqSaveErrH', lbl:'אחרי השליחה: מצב השמירה — השרת לא אישר' },
  { k:'ui.dqResend', lbl:'אחרי השליחה: כפתור השליחה החוזרת' },
  { k:'ui.dqSavedS', lbl:'אחרי השליחה: מצב השמירה — אומת בשרת' },
  { k:'ui.dqGoTk',  lbl:'אחרי השליחה: עבר ונשמר — רגע לפני המעבר לכרטיסים בבית' },
  { k:'ui.dqTk1', lbl:'אחרי השליחה: כרטיס אחד · {daf}' },
  { k:'ui.dqTkN', lbl:'אחרי השליחה: כמה כרטיסים · {n} {daf}' },
  { k:'ui.dqTkDrawn', lbl:'אחרי השליחה: ההגרלה על הדף כבר בוצעה' },
  { k:'ui.dnTkL', lbl:'מסך הסיום: כרטיס הלימוד נרשם' },
  { k:'ui.dnTime0', lbl:'מסך הסיום, הזמן: פחות מדקה (במקום המספר)' },
  { k:'ui.dnTm1',   lbl:'מסך הסיום, הזמן: דקה אחת' },
  { k:'ui.dnTmN',   lbl:'מסך הסיום, הזמן: כמה דקות ({n} = המספר)' },
  { k:'ui.dnTmLine', lbl:'מסך הסיום: המשפט הגדול, כשנכנס להגרלה ({t} = הזמן)' },
  { k:'ui.dnTmLine0', lbl:'מסך הסיום: המשפט הגדול, כשלא נכנס להגרלה ({t} = הזמן)' },
  { k:'ui.segNo', lbl:'עבר מהר — ההודעה הקצרה (בלי מסך סיום)' },
  { k:'ui.segNoH', lbl:'עבר מהר — כותרת מסך הסיום' },
  { k:'ui.segNoP', lbl:'עבר מהר — השורה במסך הסיום' },
  { k:'ui.revOkH', lbl:'חזרה בחנוכה (מי שכבר למד את הדף) — כותרת מסך הסיום' },
  { k:'ui.revOkP', lbl:'חזרה בחנוכה — שורה מתחת לכותרת (ריק = בלי)' },
  { k:'ui.revNoH', lbl:'חזרה בחנוכה, עבר מהר — כותרת מסך הסיום' },
  { k:'ui.revNoP', lbl:'חזרה בחנוכה, עבר מהר — השורה במסך הסיום' },
  { k:'ui.revSeal', lbl:'חזרה בחנוכה — הסמל בראש מסך הסיום' },
  { k:'ui.qYrBtn',  lbl:'הכפתור שאחרי התשובות, בשאלה עם הפניה לפירוש לנוער — פותח את הקטע עם הפירוש' },

  { g:'החידה — פרסום לכל שאלה בנפרד (עורך השאלה, רכז בלבד)' },
  { k:'ui.qsDraft',    lbl:'תג: שאלה שמעולם לא פורסמה' },
  { k:'ui.qsPub',      lbl:'תג: שאלה שפורסמה' },
  { k:'ui.qsPend',     lbl:'תג: עריכה מעל גרסה שפורסמה' },
  { k:'ui.qSaveDraft', lbl:'כפתור השמירה — בשאלה שלא פורסמה (טיוטה)' },
  { k:'ui.qSaveLive',  lbl:'כפתור השמירה — בשאלה שפורסמה (מגיע לתלמידים מיד)' },
  { k:'ui.qSavedLive', lbl:'אחרי שמירה שאומתה של שאלה שפורסמה' },
  { k:'ui.qPublish',   lbl:'כפתור פרסום השאלה' },
  { k:'ui.qUnpub',     lbl:'כפתור ביטול הפרסום' },
  { k:'ui.qDelSure',   lbl:'אישור לפני מחיקת שאלה' },
  { k:'ui.qPubOk',     lbl:'אחרי פרסום שאומת' },
  { k:'ui.qUnpubOk',   lbl:'אחרי ביטול פרסום שאומת' },

  { g:'כתובת שרת ישנה במכשיר' },
  { k:'ui.apiOld',  lbl:'כששליחה נעצרת כי במכשיר שמורה כתובת שרת אחרת מזו שבקוד' },

  { g:'ההצעה שבשורת ההרשמה' },
  { k:'ui.offerAll',  lbl:'מחיר אחיד · {p} מוזל, {list} רגיל' },
  { k:'ui.offerFrom', lbl:'טווח מחירים · {p} הזול ביותר' },
  { k:'ui.offerOne',  lbl:'מהדורה אחת מוזלת · {name} שמה' },
  { k:'ui.offerNone', lbl:'בלי הנחה כלל' },

  { g:'הדף האינטראקטיבי — העמוד שבין הבאנר לדף. הקרדיט בתחתיתו נלקח משער הדף' },
  { k:'ui.weekSoonT', lbl:'"החומרים בהכנה" — הכותרת (אינו מוצג כרגע)' },
  { k:'ui.weekSoonP', lbl:'ומתחתיה (אינו מוצג כרגע)', ml:1 },
  { k:'ui.wkInter',   lbl:'הכרטיס שמוביל לדף' },
  { k:'ui.wkSugAlt',  lbl:'הכרטיס של הסוגיה היומית — תיאור הלוגו לקורא מסך' },
  { k:'ui.wkQuiz',    lbl:'הכפתור הירוק — לחידה' },
  { k:'ui.wkYomi',    lbl:'הכרטיס של יומי — תיאור הלוגו לקורא מסך' },
  { k:'ui.wkKeep',    lbl:'המתג בתחתית — "זכרו את הבחירה"' },
  { k:'ui.wkKeepSub', lbl:'השורה הקטנה מתחת למתג' },
  { k:'ui.wkBack',     lbl:'החזרה בראש העמוד — למסלול השנתי' },
  { k:'ui.wkMas',      lbl:'השורה הקטנה בראש — שם המסכת ({m})' },
  { k:'ui.wkDafT',     lbl:'הכותרת — כשאין לשבוע שם משלו ({d} = הדף)' },
  { k:'ui.wkPrint',    lbl:'הכרטיס "צורת הדף" (כבוי כברירת מחדל)' },
  { k:'ui.wkPrintSub', lbl:'ומתחתיו' },
  { k:'ui.wkChav',     lbl:'הכרטיס "פירוש חברותא" (כבוי כברירת מחדל)' },
  { k:'ui.wkChavSub',  lbl:'ומתחתיו' },
  { k:'ui.wkNotYet',   lbl:'הודעה בלחיצה על כרטיס שעוד אין לו קישור' },
  { k:'ui.yomiT',     lbl:'המדריך ליומי — הכותרת' },
  { k:'ui.yomiNote',  lbl:'המדריך ליומי — ההודעה שבראשו', ml:1 },
  { k:'ui.yomi1T',    lbl:'שלב 1 — הכותרת' },
  { k:'ui.yomi1',     lbl:'שלב 1 — ההוראה' },
  { k:'ui.yomi2T',    lbl:'שלב 2 — הכותרת' },
  { k:'ui.yomi2',     lbl:'שלב 2 — ההוראה' },
  { k:'ui.yomi3T',    lbl:'שלב 3 — הכותרת' },
  { k:'ui.yomi3',     lbl:'שלב 3 — ההוראה' },
  { k:'ui.yomi4T',    lbl:'שלב 4 — הכותרת' },
  { k:'ui.yomi4',     lbl:'שלב 4 — ההוראה' },
  { k:'ui.yomi4Pic',  lbl:'שלב 4 — מתחת לצילום · ריק = לא מוצג' },
  { k:'ui.yomiGo',    lbl:'המדריך ליומי — הכפתור שפותח את יומי' },
  { k:'ui.yomiUrl',   lbl:'המדריך ליומי — הכתובת שהכפתור פותח · ריק = אין כפתור' },
  { k:'ui.yomiOk',    lbl:'המדריך ליומי — כפתור הסגירה' },
  { k:'ui.yomiSkip',  lbl:'המדריך ליומי — המתג בתחתית (דלוק: הכרטיס פותח ישר את יומי)' },
  { k:'ui.admWkH',    lbl:'ניהול ← מה מוצג — כותרת הכרטיס' },
  { k:'ui.admWkP',    lbl:'ניהול ← מה מוצג — השורה שמתחתיה' },
  { k:'ui.admMid',    lbl:'ניהול — המתג של "פתיחת הדף"' },
  { k:'ui.admMidSub', lbl:'ניהול — ההסבר שמתחתיו' },
  { k:'ui.admYomi',   lbl:'ניהול — המתג של יומי' },
  { k:'ui.admYomiSub',lbl:'ניהול — ההסבר שמתחתיו' },

  /* כותרת הסעיף הזה היא `ui.s2` — אותו שדה בדיוק ששולט בשאלה
     "רוצים להזמין גמרות?" למעלה. הוא הופיע כאן פעם שנייה, ולכן
     נראה כשני נוסחים שאפשר לערוך בנפרד: מי שערך אחד גילה
     שהשני השתנה מאליו. שורה אחת לשדה אחד. */
  { g:'סעיף 1 — מה כדאי לרכוש · הכותרת היא "השאלה" שלמעלה' },
  { k:'sfarim.0.rec',     lbl:'ושננתם — ההמלצה (מותר <b>)', ml:1 },
  { k:'sfarim.1.rec',     lbl:'הסוגיה היומית — ההמלצה', ml:1 },
  { k:'ui.cond',          lbl:'תנאי ההנחה · {n} כמות, {name} שם', ml:1 },

  { g:'סעיף 2 — כמה זה עולה' },
  { k:'ui.s3',     lbl:'כותרת הסעיף' },
  { k:'ui.hint',   lbl:'משפט ההערכה', ml:1 },
  { k:'ui.twoM',   lbl:'שורת שתי המסכתות' },
  { k:'ui.saving', lbl:'שורת החיסכון · {sum} הסכום' },

  { g:'סעיף 3 — מי אתם' },
  { k:'ui.s4',         lbl:'כותרת הסעיף' },
  { k:'ui.instLabel',  lbl:'בחירת הישיבה' },
  { k:'ui.otherWho',   lbl:'ישיבה אחרת · שדה השם' },
  { k:'ui.otherPh',    lbl:'ישיבה אחרת · שדה הטלפון' },
  { k:'ui.otherNeed',  lbl:'ישיבה אחרת · כששם או טלפון חסרים' },
  { k:'ui.qtyMax',     lbl:'כמות מעל התקרה · {n} התקרה' },

  { k:'ui.send',       lbl:'כפתור שליחה' },
  { k:'ui.update',     lbl:'כפתור עדכון' },
  { k:'ui.sent',       lbl:'הכפתור אחרי שההרשמה נשלחה' },
  { k:'ui.preSkip',    lbl:'אייפון · להירשם בדפדפן בכל זאת' },
  { k:'ui.preSkipSub', lbl:'אייפון · השורה הקטנה מתחת לזה' },
  { k:'ui.preCopy',    lbl:'אייפון · העתקת הקישור מתוך וואטסאפ' },
  { k:'ui.regDup',     lbl:'הרשמה כשהישיבה כבר רשומה', ml:1 },
  { k:'ui.done',       lbl:'הודעה אחרי שליחה', ml:1 },

  { g:'הצעת התקנה במחשב (העמוד הראשי ועמוד ההצטרפות) — בכניסה הראשונה, ואחר כך כפתור מרחף' },
  { k:'ui.deskInstQ',   lbl:'הכותרת' },
  { k:'ui.deskInstTxt', lbl:'השורה שמתחתיה' },
  { k:'ui.deskInstGo',  lbl:'כפתור ההתקנה' },
  { k:'ui.deskInstNo',  lbl:'כפתור הדחייה' },
  { k:'ui.deskInstFab', lbl:'הכפתור המרחף למי שחוזר ועוד לא התקין' },
  { k:'ui.deskInstX',   lbl:'סגירת הכפתור המרחף (לקורא מסך)' },
  { k:'ui.deskInstMac', lbl:'ספארי במק — איך מתקינים מהתפריט' },
  { k:'ui.deskInstOk',  lbl:'ספארי במק — הכפתור שסוגר את ההסבר' },
  { g:'כניסת צוות — סיסמת הקריאה' },
  { k:'ui.gateFldLbl', lbl:'התווית מעל השדה' },
  { k:'ui.gateFldGo',  lbl:'כפתור הכניסה' },
  { k:'ui.gateWait',   lbl:'בזמן הבדיקה' },
  { k:'ui.gateBad',    lbl:'סיסמה שגויה' },
  { k:'ui.gateMany',   lbl:'אחרי חמש סיסמאות שגויות' },
  { k:'ui.gateFail',   lbl:'אין תשובה מהשרת' },

  { g:'המדריך — כללי' },
  { k:'tour.invite',  lbl:'ההזמנה שמרחפת למטה בכניסה' },
  { k:'tour.inviteGo',lbl:'הכפתור שבהזמנה' },
  { k:'tour.open',    lbl:'שם הכפתור שפותח את המדריך' },
  { k:'tour.openSub', lbl:'השורה שמתחתיו' },
  { k:'tour.where',   lbl:'איפה למצוא אותו שוב — בעצירה האחרונה' },
  { k:'tour.skip',    lbl:'כפתור היציאה' },
  { k:'tour.start',   lbl:'כפתור הפתיחה' },
  { k:'tour.next',    lbl:'כפתור "הלאה"' },
  { k:'tour.done',    lbl:'כפתור הסיום' },

  { g:'המדריך · פתיחה — הכלים' },
  { k:'tour.p0Title', lbl:'הכותרת' },
  { k:'tour.p0Body',  lbl:'הטקסט · שורה ריקה = פסקה חדשה', ml:1 },

  { g:'המדריך · עצירה 1 — לוח התוכנית' },
  { k:'tour.p1Title', lbl:'הכותרת' },
  { k:'tour.p1Body',  lbl:'הטקסט', ml:1 },

  { g:'המדריך · עצירה 2 — המצגת · כאן מבקשים ללחוץ' },
  { k:'tour.p2Title', lbl:'הכותרת' },
  { k:'tour.p2Body',  lbl:'הטקסט', ml:1 },
  { k:'tour.p2Ask',   lbl:'שורת הבקשה ללחוץ' },

  { g:'המדריך · עצירה 3 — הדף האינטראקטיבי' },
  { k:'tour.p3Title', lbl:'הכותרת' },
  { k:'tour.p3Body',  lbl:'הטקסט', ml:1 },
  { k:'tour.p3Try',   lbl:'כפתור הניסיון' },
  { k:'tour.p3None',  lbl:'מה נאמר כשהשורה אינה קיימת בדף הזה' },

  { g:'המדריך · עצירה 4 — המסלול השנתי' },
  { k:'tour.p4Title', lbl:'הכותרת' },
  { k:'tour.p4Body',  lbl:'הטקסט', ml:1 },

  { g:'המדריך · עצירה 5 — ההצטרפות' },
  { k:'tour.p5Title', lbl:'הכותרת' },
  { k:'tour.p5Body',  lbl:'הטקסט', ml:1 },

  { g:'הרשמה שכבר קיימת במכשיר' },
  { k:'ui.savedNote', lbl:'ההסבר למעלה' },
  { k:'ui.savedGo',   lbl:'קישור לעדכון' },
  { k:'ui.savedNew',  lbl:'קישור להתחלה מחדש' },

  { g:'לימוד משותף · אבא ובן — השאלה, ההגרלה וההתראה' },
  { k:'pair.dad',     lbl:'המילה כשההורה הוא אבא' },
  { k:'pair.mom',     lbl:'והמילה כשזו אמא' },
  { k:'pair.toMom',   lbl:'הקישור שמחליף לאמא' },
  { k:'pair.toDad',   lbl:'והקישור שמחליף חזרה לאבא' },
  { k:'pair.kid',     lbl:'המילה לבן, כשהמכשיר של ההורה' },
  { k:'pair.campH',   lbl:'שורת מבצע מעל השאלה · ריקה = לא מוצגת' },
  { k:'pair.askH',    lbl:'השאלה במכשיר של הבן · {הורה}' },
  { k:'pair.askKidH', lbl:'והשאלה במכשיר של ההורה · {בן}' },
  { k:'pair.askKidB', lbl:'והשורה שמתחתיה, במכשיר של ההורה', ml:1 },
  { k:'pair.dfltH',   lbl:'במכשיר של ההורה — "ישר כוח" כברירת מחדל · {בן} (ריק = השאלה הישנה)' },
  { k:'pair.dfltB',   lbl:'והשורה שמתחתיו · {בן}', ml:1 },
  { k:'pair.alone',   lbl:'הכפתור הקטן "למדתי לבד"' },
  { k:'pair.askB',    lbl:'והשורה שמתחתיה', ml:1 },
  { k:'pair.yes',     lbl:'הכפתור "למדנו ביחד"' },
  { k:'pair.no',      lbl:'והכפתור "לבד הפעם"' },
  { k:'pair.notifyAsk', lbl:'שאלה לפני שליחת ההתראה לצד השני (כן/לא) · {שותף} · ריק = בלי שאלה, ההתראה יוצאת תמיד' },
  { k:'pair.notifyY',  lbl:'השאלה שמעל — הכפתור "לשלוח"' },
  { k:'pair.notifyN',  lbl:'השאלה שמעל — הכפתור "בלי התראה"' },
  { k:'pair.bothH',   lbl:'לבן, כשההורה כבר סימן שלמדו יחד — הכותרת · {הורה}' },
  { k:'pair.bothB',   lbl:'לבן, כשההורה כבר סימן שלמדו יחד — השורה שמתחת' },
  { k:'pair.okH',     lbl:'מסך ההגרלה — הכותרת' },
  { k:'pair.okB',     lbl:'מסך ההגרלה — הטקסט לבן · {הורה}', ml:1 },
  { k:'pair.okKidH',  lbl:'מסך ההגרלה — הכותרת להורה' },
  { k:'pair.okKidB',  lbl:'מסך ההגרלה — הטקסט להורה · {בן}', ml:1 },
  { k:'pair.okAskH',  lbl:'אישור ההורה — הכותרת · {daf}' },
  { k:'pair.okAskB',  lbl:'אישור ההורה — הטקסט · {name} שם הבן', ml:1 },
  { k:'pair.okYes',   lbl:'בקשת הכרטיס אצל ההורה — כפתור ההענקה · {name}' },
  { k:'pair.okNo',    lbl:'אישור ההורה — הכפתור "לא"' },
  { k:'pair.thanksH', lbl:'אחרי אישור — הכותרת' },
  { k:'pair.thanksB', lbl:'אחרי ההענקה — הטקסט · {name}', ml:1 },
  { k:'pair.lateB',   lbl:'אחרי ההענקה, כשההגרלה של השבוע כבר נערכה', ml:1 },
  { k:'pair.nopeH',   lbl:'אחרי "לא למדנו" — הכותרת' },
  { k:'pair.nopeB',   lbl:'אחרי "לא למדנו" — הטקסט', ml:1 },
  { k:'pair.okGo',    lbl:'מסך ההגרלה — הכפתור' },
  { g:'לימוד משותף · השורה בתוך מסך הסיום של הדף · {הורה} אבא/אמא · {בן} שם הבן' },
  { k:'pair.lnAsk',    lbl:'במכשיר של הבן — בקשת הכרטיס · {הורה}', ml:1 },
  { k:'pair.lnYes',    lbl:'במכשיר של הבן — הכפתור · {הורה}' },
  { k:'pair.lnOk',     lbl:'במכשיר של הבן — אחרי הבקשה · {הורה}', ml:1 },
  { k:'pair.lnBoth',   lbl:'במכשיר של הבן — כשההורה כבר נתן כרטיס · {הורה}' },
  { k:'pair.lnHad',    lbl:'במכשיר של הבן — כשכבר ביקש השבוע · {הורה}' },
  { k:'pair.lnLink',   lbl:'במכשיר של הבן — הקישור לוואטסאפ, להורה בלי אפליקציה · {הורה}' },
  { k:'pair.linkWa',   lbl:'ההודעה בוואטסאפ להורה בלי אפליקציה · {url} הקישור', ml:1 },
  { k:'pair.lnPar',    lbl:'במכשיר של ההורה — "ישר כוח", מעל כפתורי ההענקה', ml:1 },
  { k:'pair.lnGive',   lbl:'במכשיר של ההורה — כפתור ההענקה, לכל בן · {בן}' },
  { k:'pair.lnGiveOk', lbl:'במכשיר של ההורה — אחרי ההענקה · {בן}' },
  { k:'pair.lnGiveLate', lbl:'במכשיר של ההורה — ההענקה אחרי שההגרלה של השבוע נערכה · {בן}', ml:1 },
  { k:'pair.lnAloneOk',lbl:'במכשיר של ההורה — אחרי "למדתי לבד"' },
  { k:'pair.lnHit',    lbl:'במכשיר של ההורה — כשהבן כבר סימן · {בן}' },
  { k:'pair.lnHitYes', lbl:'במכשיר של ההורה — כפתור האישור' },
  { k:'pair.lnHitOk',  lbl:'במכשיר של ההורה — אחרי האישור' },
  { k:'pair.lnHadKid', lbl:'במכשיר של ההורה — כשכבר נרשם השבוע · {בן}' },
  { g:'בית ההורה · "כרטיסים שהענקת ל…" · {בן} שם הבן · {daf} הדף' },
  { k:'pair.tkParH',    lbl:'הכותרת, לכל בן · {בן}' },
  { k:'pair.tkParHKid', lbl:'הכותרת, כשאין שם לבן' },
  { k:'pair.tkParNone', lbl:'מתחת לכותרת, כשעוד לא נתן · {בן}' },
  { k:'pair.tkParDaf',  lbl:'שם הדף בשורה · {daf}' },
  { k:'pair.tkParGive', lbl:'הכפתור "מתן כרטיס"' },
  { k:'pair.tkParOk',   lbl:'שבוע שכבר ניתן (אחרי אימות בשרת)' },
  { k:'pair.tkParQz',   lbl:'שבוע שאבא סימן, והבן לא למד ואף אחד לא ענה על החידון (ריק = "ניתן ✓")' },
  { k:'pair.tkParSend', lbl:'בזמן השליחה, עד האימות' },
  { k:'pair.tkParWait', lbl:'בקשה של הבן שממתינה להורה' },
  { k:'pair.tkParLate', lbl:'מתחת לכפתור, בשבוע שההגרלה שלו כבר נערכה · {בן}' },
  { k:'pair.tkParLateKid', lbl:'אותו משפט, כשאין שם לבן' },
  { k:'pair.tkParPrev', lbl:'"שבועות קודמים"' },
  { k:'pair.tkParOpen', lbl:'הכפתור שפותח את השבועות הקודמים' },
  { k:'pair.tkParErr',  lbl:'כשהרשימה לא נטענה' },
  { k:'pair.tkParRetry',lbl:'הכפתור "לנסות שוב"' },
  { k:'pair.tkParPopH',    lbl:'הודעה קופצת בפתיחה, כשעוד לא נתן כרטיס על הדף של השבוע · {בן} · {daf} (ריק = לא מוצגת)' },
  { k:'pair.tkParPopHKid', lbl:'אותה הודעה, כשאין שם לבן · {daf}' },
  { k:'pair.tkParPopNo',   lbl:'ההודעה הקופצת — כפתור הסגירה' },
  { k:'pair.tkParPopN',    lbl:'ההודעה הקופצת, כשחסר יותר מהדף של השבוע · {בן} · {n} (ריק = רק הדף של השבוע)' },
  { k:'pair.tkParPopNKid', lbl:'אותה הודעה, כשאין שם לבן · {n}' },
  { k:'pair.tkParGiveAll', lbl:'ההודעה הקופצת — הכפתור "מתן כל הכרטיסים"' },
  { k:'pair.tkParAuto',    lbl:'הודעה להורה כשהכרטיס ניתן לבד — שניהם למדו · {בן} (ריק = לא מוצגת)' },
  { k:'pair.tkParAutoKid', lbl:'אותה הודעה, כשאין שם לבן' },
  { k:'pair.tkParAutoOk',  lbl:'אותה הודעה — כפתור הסגירה' },
  { k:'pair.qzNeed',       lbl:'אחרי שההורה סימן את הבן, כשהבן לא למד את הדף — תזכורת לענות על החידון (ריק = לא מוצגת)', ml:1 },
  { k:'pair.hadH',    lbl:'כשהשבוע הזה כבר נרשם — הכותרת' },
  { k:'pair.hadB',    lbl:'כשהשבוע הזה כבר נרשם — הטקסט', ml:1 },
  { k:'pair.pushT',   lbl:'ההתראה להורה — הכותרת' },
  { k:'pair.pushB',   lbl:'ההתראה להורה — בקשת הכרטיס · {name} שם הבן · {daf} הדף', ml:1 },
  { k:'pair.pushKidB',lbl:'וההתראה לבן, כשההורה נתן כרטיס · {daf} הדף · {name} שם ההורה', ml:1 },

  { g:'הקישורים לישיבה · /kishurim — נשלח לראשי ישיבות · {קישור} = הכתובת' },
  { k:'kish.h1',      lbl:'הכותרת' },
  { k:'kish.lead',    lbl:'השורה מתחת לכותרת' },
  { k:'kish.headH',   lbl:'ראש חטיבה ורכז — כותרת' },
  { k:'kish.headSub', lbl:'ראש חטיבה ורכז — הסבר' },
  { k:'kish.headBtn', lbl:'ראש חטיבה ורכז — הכפתור' },
  { k:'kish.headWa',  lbl:'ראש חטיבה ורכז — ההודעה בוואטסאפ', ml:1 },
  { k:'kish.rmH',     lbl:'ר"מים — כותרת' },
  { k:'kish.rmSub',   lbl:'ר"מים — הסבר' },
  { k:'kish.rmBtn',   lbl:'ר"מים — הכפתור' },
  { k:'kish.rmWa',    lbl:'ר"מים — ההודעה בוואטסאפ', ml:1 },
  { k:'kish.kidsH',   lbl:'תלמידים — כותרת (ההודעה: ui.linkWa)' },
  { k:'kish.kidsSub', lbl:'תלמידים — הסבר' },
  { k:'kish.kidsBtn', lbl:'תלמידים — הכפתור' },
  { k:'kish.kidsInst',lbl:'תלמידים — במקום שם הישיבה בחתימה' },
  { k:'kish.parH',    lbl:'הורים — כותרת (ההודעה: ui.dadWa)' },
  { k:'kish.parSub',  lbl:'הורים — הסבר' },
  { k:'kish.parBtn',  lbl:'הורים — הכפתור' },
  { k:'kish.open',    lbl:'כפתור הפתיחה אצלי (בלי לשלוח)' },
  { k:'kish.copy',    lbl:'כפתור העתקת הקישור' },
  { k:'kish.copied',  lbl:'אחרי העתקה' },
  { g:'שליחת ההודעות בוואטסאפ · /shlach — המסך' },
  { k:'send.h1',      lbl:'הכותרת' },
  { k:'send.inst',    lbl:'לאן מוביל הקישור · {inst} שם הישיבה' },
  { k:'send.grades',  lbl:'השכבות, מופרדות ברווח' },
  { k:'send.young',   lbl:'אילו שכבות מקבלות את הנוסח של ז׳-ט׳' },
  { k:'send.g1',      lbl:'שלב 1 — הכותרת' },
  { k:'send.g1b',     lbl:'שלב 1 — השורה הקטנה' },
  { k:'send.g2',      lbl:'שלב 2 — הכותרת' },
  { k:'send.sons',    lbl:'הכפתור לתלמידים' },
  { k:'send.sonsAny', lbl:'ומה כתוב מתחתיו לפני שנבחרה שכבה' },
  { k:'send.sonsB',   lbl:'ומה כתוב מתחתיו · {g} השכבה' },
  { k:'send.par',     lbl:'הכפתור להורים' },
  { k:'send.parB',    lbl:'ומה כתוב מתחתיו' },
  { k:'send.pick',    lbl:'מה נאמר כשעוד לא נבחרה שכבה' },
  { k:'send.open',    lbl:'מה יקרה אחרי הלחיצה' },
  { k:'send.okShare', lbl:'אחרי הלחיצה — כשהפלייר יצא' },
  { k:'send.okWa',    lbl:'אחרי הלחיצה — כשהמכשיר אינו יודע לשלוח תמונה' },
  { k:'send.save',    lbl:'כפתור שמירת הפלייר' },
  { k:'send.peek',    lbl:'כפתור ההצצה בהודעה' },
  { k:'send.peekOff', lbl:'ואותו כפתור כשההודעה פתוחה' },

  { g:'שליחת ההודעות · הנוסח שנשלח · {קישור} = קישור ההצטרפות' },
  { k:'send.mPar',    lbl:'ההודעה להורים · לכל השכבות', ml:1 },
  { k:'send.mSonsA',  lbl:'ההודעה לתלמידי ז׳-ט׳', ml:1 },
  { k:'send.mSonsB',  lbl:'ההודעה לתלמידי י׳-י״ב', ml:1 },

  { g:'אתגר "חבר מביא חבר" — מה שהתלמיד רואה (הכרטיס בבית ועמוד האתגר)' },
  { k:'ui.chTitle', lbl:'עמוד האתגר — שם העמוד בלשונית' },
  { k:'ui.chBack', lbl:'עמוד האתגר — הקישור חזרה' },
  { k:'ui.chInfo', lbl:'עמוד האתגר — הקישור בתחתית' },
  { k:'ui.chCardH', lbl:'הכותרת של הכרטיס' },
  { k:'ui.chNewChip', lbl:'בבית — התגית מעל הכותרת, לפני שהזמין' },
  { k:'ui.chPrize', lbl:'בבית — השורה מתחת לכותרת, לפני שהזמין' },
  { k:'ui.chHow1', lbl:'איך זה עובד — תחנה 1', ml:1 },
  { k:'ui.chHow2', lbl:'איך זה עובד — תחנה 2', ml:1 },
  { k:'ui.chHow3', lbl:'איך זה עובד — תחנה 3', ml:1 },
  { k:'ui.chFillHint', lbl:'עמוד האתגר — השורה מתחת לכותרת השולחן' },
  { k:'ui.chSeatFree', lbl:'השולחן — מקום פנוי' },
  { k:'ui.chSeatReg', lbl:'השולחן — נרשם ועוד לא התחיל' },
  { k:'ui.chSeatPart', lbl:'השולחן — התחיל ללמוד (עוד לא סיים)' },
  { k:'ui.chFriend', lbl:'השולחן — חבר שהשם שלו לא מוצג לך' },
  { k:'ui.chTblK', lbl:'מתחת לשולחן — כמה למדו · {k}' },
  { k:'ui.chTblLeft1', lbl:'מתחת לשולחן — חסר אחד' },
  { k:'ui.chTblLeft', lbl:'מתחת לשולחן — חסרים כמה · {n}' },
  { k:'ui.chFillBtn', lbl:'בבית — הכפתור כשהשולחן עוד לא מלא' },
  { k:'ui.chNextH', lbl:'עמוד האתגר — כותרת "הצעד הבא"' },
  { k:'ui.chRegSub', lbl:'הצעד הבא — חבר שנרשם ועוד לא התחיל' },
  { k:'ui.chFreeSub', lbl:'הצעד הבא — השורה מתחת למקום הפנוי' },
  { k:'ui.chMidWait', lbl:'מרכז השולחן — ממתין לאישור', ml:1 },
  { k:'ui.chMidWon', lbl:'מרכז השולחן — זכיתם', ml:1 },
  { k:'ui.chGo', lbl:'הכפתור כשעוד אין מוזמנים' },
  { k:'ui.chOpenBtn', lbl:'הכפתור כשיש כבר קבוצה' },
  { k:'ui.chMyGrpH', lbl:'כותרת הקבוצה של המזמין' },
  { k:'ui.chGrpN', lbl:'כותרת כשיש כמה קבוצות · {n} המספר' },
  { k:'ui.chInvGrpH', lbl:'כותרת הקבוצה שהוזמנתי אליה · {by} המזמין' },
  { k:'ui.chMe', lbl:'השם שלי ברשימת הקבוצה' },
  { k:'ui.chInviterTag', lbl:'התגית ליד המזמין' },
  { k:'ui.chLearned', lbl:'מצב — השלים לימוד דף' },
  { k:'ui.chNotYet', lbl:'מצב — עוד לא השלים' },
  { k:'ui.chRemind', lbl:'כפתור התזכורת בוואטסאפ' },
  { k:'ui.chRemindMsg', lbl:'נוסח התזכורת בוואטסאפ', ml:1 },
  { k:'ui.chMeLearn', lbl:'המזמין עוד לא למד' },
  { k:'ui.chInvNotL', lbl:'מוזמן שעוד לא למד · {by}', ml:1 },
  { k:'ui.chInvL', lbl:'מוזמן שלמד ומחכה לשיבוץ · {by}', ml:1 },
  { k:'ui.chOwnAlso', lbl:'למוזמן — גם הוא יכול להזמין', ml:1 },
  { k:'ui.chOwnBtn', lbl:'הכפתור "פתח קבוצה משלך"' },
  { k:'ui.chStMeInv', lbl:'קבוצה: שלושה השלימו, המזמין (אני) עוד לא', ml:1 },
  { k:'ui.chStMeFr', lbl:'קבוצה: שלושה השלימו, המזמין עוד לא · {by}', ml:1 },
  { k:'ui.chStWin', lbl:'מושלמת, וחלון ההשלמה פתוח', ml:1 },
  { k:'ui.chStQ0', lbl:'שולחן מלא — אם תיפתח הגרלה', ml:1 },
  { k:'ui.chStIn', lbl:'בהגרלה — לפני שנקבע מועד', ml:1 },
  { k:'ui.chStInDate', lbl:'בהגרלה — המועד נקבע · {d}', ml:1 },
  { k:'ui.chStWait', lbl:'ההגרלה בוצעה וממתינה לאישור (לכל המשתתפים)', ml:1 },
  { k:'ui.chStWon', lbl:'זכיתם (אחרי אישור)', ml:1 },
  { k:'ui.zchDlvSet', lbl:'תצוגת רכז · סימון "נמסר ידנית" (בחירת הפרס)' },
  { k:'ui.zchDlv', lbl:'תצוגת רכז · נמסר ידנית ({p})' },
  { k:'ui.chaHVch', lbl:'אתגר בניהול — שובר לראש השולחן לזכייה ישנה ({g})' },
  { k:'ui.chStWonMe', lbl:'זכיתם — השובר אצלי (ראש השולחן)', ml:1 },
  { k:'ui.chStWonHd', lbl:'זכיתם — השובר אצל ראש השולחן ({name})', ml:1 },
  { k:'ui.chStLostMore', lbl:'לא זכיתם — השולחן נשאר (בלי הבטחה להגרלה)', ml:1 },
  { k:'ui.chStLost', lbl:'לא זכיתם — ואין עוד הגרלה' },
  { k:'ui.chStOut', lbl:'קבוצה שלא אושרה', ml:1 },
  { k:'ui.chWeekBtn', lbl:'הכפתור לדף השבועי בקבוצה שהושלמה' },
  { k:'ui.chWeekNote', lbl:'השורה מתחת לכפתור הדף השבועי' },
  { k:'ui.chYayFirst', lbl:'פעם אחת — ההשלמה הראשונה בתוכנית' },
  { k:'ui.chYay', lbl:'פעם אחת — תלמיד ותיק, או כשההיסטוריה לא ידועה' },
  { k:'ui.chCount', lbl:'המונה הכללי · {n} מצטרפים, {k} עד ההגרלה' },
  { k:'ui.chCountNote', lbl:'ההבהרה מתחת למונה', ml:1 },
  { k:'ui.chNoMore', lbl:'אין עוד הגרלות (בלי הכרזה על סיום)' },
  { k:'ui.chDlv', lbl:'ארוחות שנמסרו בפועל · {n} (מוצג מהמסירה הראשונה)' },
  { k:'ui.chDlvOne', lbl:'נמסרה ארוחה אחת' },
  { k:'ui.chMs1', lbl:'אבן הדרך הראשונה · {n}', ml:1 },
  { k:'ui.chMsN', lbl:'כל אבן דרך אחריה · {n}', ml:1 },
  { k:'ui.chLastNext', lbl:'"הגרלה אחרונה" — רק אחרי שהחלטת' },
  { k:'ui.chEnded', lbl:'האתגר הסתיים', ml:1 },
  { k:'ui.chTermsH', lbl:'כותרת התנאים' },
  { k:'ui.chTerms', lbl:'תנאי האתגר — שורה לכל תנאי', ml:1 },
  { k:'ui.chCopied', lbl:'אחרי ההעתקה' },
  { k:'ui.chShareMsg', lbl:'נוסח השיתוף — הלימוד קודם, הפרס אחריו · {url} הקישור', ml:1 },
  { k:'ui.chAllH', lbl:'רשימת המוזמנים · {n}' },
  { k:'ui.chSpecialChip', lbl:'הבית — התווית של כרטיס המבצע' },
  { k:'ui.chFrBtn', lbl:'הבית — להזמין את החבר שנבחר בהרשמה · {name}' },
  { k:'ui.chLandH', lbl:'הנחיתה מקישור · {name} המזמין' },
  { k:'ui.chLandHx', lbl:'הנחיתה — כשהשם לא ידוע' },
  { k:'ui.chLandOff', lbl:'הנחיתה — כשהאתגר כבוי', ml:1 },
  { k:'ui.chLandBtn', lbl:'הנחיתה — הכפתור' },
  { k:'ui.chErr', lbl:'שגיאה בטעינה', ml:1 },
  { k:'ui.chOff', lbl:'העמוד כשהאתגר כבוי' },
  { k:'ui.chCount0', lbl:'המונה לפני המצטרף הראשון · {k}' },
  { k:'ui.chSeatInvNo', lbl:'בשולחן — מתחת למזמין שעוד לא למד' },
  { k:'ui.chFreeMore', lbl:'הצעד הבא — כשכל המקומות תפוסים' },
  { k:'ui.chLandBadH', lbl:'הנחיתה מקישור שלא נמצא — הכותרת' },
  { k:'ui.chMsrChip', lbl:'תוצאות הגרלה (מההתראה) — התגית' },
  { k:'ui.chMsrWonH', lbl:'תוצאות הגרלה — השולחן שלי זכה · כותרת' },
  { k:'ui.chMsrWon', lbl:'תוצאות הגרלה — השולחן שלי זכה' },
  { k:'ui.chMsrLostH', lbl:'תוצאות הגרלה — השולחן שלי היה בה ולא זכה · כותרת' },
  { k:'ui.chMsrLost', lbl:'תוצאות הגרלה — השולחן שלי היה בה ולא זכה' },
  { k:'ui.chMsrNoneH', lbl:'תוצאות הגרלה — לא היה לי שולחן בה · כותרת' },
  { k:'ui.chMsrNone', lbl:'תוצאות הגרלה — לא היה לי שולחן בה' },
  { k:'ui.chOldLandH', lbl:'ניסוי — הקישור לחבר שכבר רשום · כותרת' },
  { k:'ui.chOldLandP', lbl:'ניסוי — הקישור לחבר שכבר רשום · הסבר' },
  { k:'ui.chOldLandBtn', lbl:'ניסוי — הקישור לחבר שכבר רשום · כפתור' },
  { k:'ui.chRule', lbl:'הכלל מתחת ל"איך זה עובד"' },
  { k:'ui.chOldTag', lbl:'התגית ליד השם של חבר שכבר היה רשום' },
  { k:'ui.chOldH', lbl:'רשום שהגיע מקישור — הכותרת' },
  { k:'ui.chOldP', lbl:'רשום שהגיע מקישור — ההסבר · {by}' },
  { k:'ui.chSitWait', lbl:'רשום שהגיע מקישור — בזמן השמירה' },
  { k:'ui.chSitErr', lbl:'רשום שהגיע מקישור — השמירה לא אומתה' },
  { k:'ui.chLoad', lbl:'עמוד האתגר — בזמן טעינת השולחן (לפני שהתקבל מצב)' },
  { k:'ui.chSitOk', lbl:'רשום שהגיע מקישור — אחרי שהשרת אישר · {by}' },
  { k:'ui.chRefBad', lbl:'קישור שלא נמצא' },
  { k:'ui.chRefSelf', lbl:'מי שפתח את הקישור של עצמו' },
  { k:'ui.chWeekGo', lbl:'בבית — הכפתור לחבר שעוד לא למד' },
  { k:'ui.chStrip', lbl:'בטופס ההרשמה — מי שהגיע מקישור · {name}' },
  { k:'ui.chLandReg', lbl:'הנחיתה מקישור שלא נמצא — הכפתור' },
  { k:'ui.chPromoP', lbl:'ההשקה — החלון שנפתח פעם אחת בבית' },
  { k:'ui.chPromoGo', lbl:'ההשקה — הכפתור' },
  { k:'ui.chPromoLater', lbl:'ההשקה — סגירה' },
  { k:'ui.chSeatRegMe', lbl:'כיסא — אני, הצטרפתי ועוד לא התחלתי' },
  { k:'ui.chLandFull', lbl:'הנחיתה מקישור כשהשולחן מלא · {name} המזמין' },
  { k:'ui.chFaqH', lbl:'שאלות ותשובות — כותרת' },
  { k:'ui.chFaq', lbl:'שאלות ותשובות — שורה ראשונה שאלה, אחריה התשובה; שורה ריקה בין שאלה לשאלה', ml:1 },
  { k:'ui.chGoWa', lbl:'הכרטיס בבית — כפתור הוואטסאפ הירוק' },
  { k:'ui.chWaMore', lbl:'מסך השולחן — כפתור הוואטסאפ הירוק' },
  { k:'ui.chWaAny', lbl:'מסך השולחן — ההבהרה מתחת לכפתור הוואטסאפ' },
  { k:'ui.chPickH', lbl:'הוזמן מכמה חברים — כותרת · {names}' },
  { k:'ui.chPickAnd', lbl:'הוזמן מכמה חברים — המילה לפני השם האחרון (" ו")' },
  { k:'ui.chPickP', lbl:'הוזמן מכמה חברים — הסבר' },
  { k:'ui.chPickBtn', lbl:'הוזמן מכמה חברים — הכפתור · {by}' },
  { k:'ui.chNoRoom', lbl:'סיים דף ולא היה מקום אצל החבר' },
  { k:'ui.chOwnOffer', lbl:'יושב אצל חבר וסיים דף — הצעה לפתוח שולחן משלו' },
  { k:'ui.chPlusT', lbl:'"+" מתחת לשולחן — פתיחת שולחן נוסף (עד 3)' },
  { k:'ui.chPlusP', lbl:'כרטיס "פתיחת שולחן נוסף" — ההסבר מעל הכפתור', ml:1 },
  { k:'ui.chAppQ', lbl:'נחיתה מקישור באייפון — השאלה אחרי "מצטרפים לשולחן"' },
  { k:'ui.chAppYes', lbl:'נחיתה באייפון — כן, יש לי אפליקציה' },
  { k:'ui.chAppNo', lbl:'נחיתה באייפון — לא (להרשמה ולהתקנה)' },
  { k:'ui.chAppPh', lbl:'נחיתה באייפון — שדה הטלפון' },
  { k:'ui.chAppFirst', lbl:'נחיתה באייפון — כמה תלמידים באותו טלפון: השם הפרטי' },
  { k:'ui.chAppSend', lbl:'נחיתה באייפון — כפתור השליחה' },
  { k:'ui.chAppPhBad', lbl:'נחיתה באייפון — טלפון חסר/קצר' },
  { k:'ui.chAppOk', lbl:'נחיתה באייפון — נמצא: לפתוח את האפליקציה · {by}' },
  { k:'ui.chAppNone', lbl:'נחיתה באייפון — לא נמצא תלמיד עם הטלפון' },
  { k:'ui.chAppReg', lbl:'נחיתה באייפון — כפתור להרשמה אחרי "לא נמצא"' },
  { k:'ui.chPlusQ', lbl:'כרטיס פתיחת שולחן — הכותרת, למי שאין לו שולחן משלו' },
  { k:'ui.chPlusQ2', lbl:'כרטיס פתיחת שולחן — הכותרת, למי שכבר יש לו שולחן משלו' },
  { k:'ui.chTabN', lbl:'לשונית שולחן מעל השולחן ({n} = מספר)' },
  { k:'ui.chTabMore', lbl:'ליד ה"＋" כשיש שולחן אחד ({n} = כמה עוד אפשר)' },
  { k:'ui.chOpening', lbl:'בזמן פתיחת שולחן — ליד סמל הטעינה' },
  { k:'ui.chInvPopH', lbl:'החלון אחרי פתיחת שולחן — כותרת' },
  { k:'ui.chInvPopBtn', lbl:'החלון אחרי פתיחת שולחן — כפתור הוואטסאפ' },
  { k:'ui.chTkOff', lbl:'כרטיס ההגרלה במרכז השולחן — לא פעיל ({n} = כמה למדו)' },
  { k:'ui.chTkOn', lbl:'כרטיס ההגרלה במרכז השולחן — כל הארבעה למדו' },
  { k:'ui.chNoBtn', lbl:'הזמנה לשולחן של חבר — הכפתור "לא" (ההזמנה נמחקת)' },
  { k:'ui.chDrawN', lbl:'בתחתית כרטיס האתגר — כמה ימים עד ההגרלה (יום ראשון) · {n}' },
  { k:'ui.chDraw1', lbl:'בתחתית כרטיס האתגר — ההגרלה מחר' },
  { k:'ui.chDraw0', lbl:'בתחתית כרטיס האתגר — ההגרלה היום (יום ראשון)' },
  { k:'ui.chExitP', lbl:'מי שלא למד בשבוע ההגרלה ויצא — ההזמנה להצטרף מחדש (בתוך הדף)' },
  { k:'ui.chAlsoInv', lbl:'יושב כבר, וחבר נוסף הזמין אותו — הכרטיס מתחת לשולחן · {by}' },
  { k:'ui.chRefIn', lbl:'רשום שפתח קישור של חבר שכבר יושב איתו — בראש המסך · {by}' },
  { k:'ui.chRefInBtn', lbl:'רשום שפתח קישור של חבר שכבר יושב איתו — הכפתור לפתיחת השולחן' },
  { k:'ui.chRefFull', lbl:'רשום שפתח קישור של חבר, ואצל החבר אין מקום — בראש המסך · {by}' },
  { k:'ui.chRefMax', lbl:'רשום שפתח קישור של חבר, וכבר יש לו 3 שולחנות — בראש המסך · {by}' },
  { k:'ui.chLandFullP', lbl:'הנחיתה מקישור כשאצל המזמין אין מקום — מה עושים עכשיו' },

  { g:'אתגר "חבר מביא חבר" — ניהול, הודעות מוכנות, ועדכון לראש החטיבה' },
  { k:'ui.moreChal', lbl:'ניהול ← עוד — שם המסך' },
  { k:'ui.chaH', lbl:'כותרת' },
  { k:'ui.chaReal', lbl:'לשונית — האמיתי' },
  { k:'ui.chaTest', lbl:'לשונית — עולם הבדיקה' },
  { k:'ui.chaTestNote', lbl:'הסבר עולם הבדיקה', ml:1 },
  { k:'ui.chaNoKey', lbl:'חסרה סיסמה' },
  { k:'ui.chaFail', lbl:'כישלון' },
  { k:'ui.chaLoading', lbl:'בזמן טעינה' },
  { k:'ui.chaReload', lbl:'כפתור רענון' },
  { k:'ui.chaOffH', lbl:'כבוי — כותרת' },
  { k:'ui.chaOffP', lbl:'כבוי — הסבר', ml:1 },
  { k:'ui.chaMeals', lbl:'שדה — כמה ארוחות' },
  { k:'ui.chaTerms', lbl:'אישור התנאים לפני הפעלה', ml:1 },
  { k:'ui.chaStep', lbl:'שדה בדיקה — צעד' },
  { k:'ui.chaWin', lbl:'שדה בדיקה — חלון' },
  { k:'ui.chaGo', lbl:'כפתור ההפעלה' },
  { k:'ui.chaSure', lbl:'שאלת האישור' },
  { k:'ui.chaAlertH', lbl:'התראת המאגר — כותרת', ml:1 },
  { k:'ui.chaAlertP', lbl:'התראת המאגר — הסבר', ml:1 },
  { k:'ui.chaExtAdd', lbl:'שדה ההארכה' },
  { k:'ui.chaExt', lbl:'כפתור הארכה' },
  { k:'ui.chaLast', lbl:'כפתור סיום מתוכנן' },
  { k:'ui.chaLastOn', lbl:'אחרי "סיום מתוכנן"', ml:1 },
  { k:'ui.chaN', lbl:'אריח — מצטרפים' },
  { k:'ui.chaNext', lbl:'אריח — עד הסף' },
  { k:'ui.chaDone', lbl:'אריח — מושלמות' },
  { k:'ui.chaProg', lbl:'אריח — בתהליך' },
  { k:'ui.chaWaitInv', lbl:'אריח — ממתינות למזמין' },
  { k:'ui.chaLeft', lbl:'אריח — נותרו' },
  { k:'ui.chaDlvN', lbl:'אריח — נמסרו' },
  { k:'ui.chaMsH', lbl:'כותרת לכל סף · {th}' },
  { k:'ui.chaOpened', lbl:'זמני החלון · {t} {c}' },
  { k:'ui.chaFrz', lbl:'תמונת הזכאות · {t} {n} {k}', ml:1 },
  { k:'ui.chaDate', lbl:'שדה המועד' },
  { k:'ui.chaDateSet', lbl:'כפתור שמירת המועד' },
  { k:'ui.chaDateNote', lbl:'מתחת לשדה המועד', ml:1 },
  { k:'ui.chaDraw', lbl:'כפתור ההגרלה' },
  { k:'ui.chaDrawNote', lbl:'מתחת לכפתור ההגרלה', ml:1 },
  { k:'ui.chaNone', lbl:'אין מועמדים' },
  { k:'ui.chaClose', lbl:'כפתור סגירה ללא זוכה' },
  { k:'ui.chaCloseNote', lbl:'מתחת לסגירה', ml:1 },
  { k:'ui.chaSteps', lbl:'שלבי הזוכה' },
  { k:'ui.chaSelH', lbl:'הקבוצה שנבחרה · {g}' },
  { k:'ui.chaSelP', lbl:'הסבר מצב ההמתנה', ml:1 },
  { k:'ui.chaRowInv', lbl:'תפקיד — מזמין' },
  { k:'ui.chaRowFr', lbl:'תפקיד — חבר' },
  { k:'ui.chaRowOld', lbl:'תפקיד — ותיק' },
  { k:'ui.chaLow', lbl:'למד מתחת לעשר דקות · {m}' },
  { k:'ui.chaLowHalf', lbl:'השלים רק עמוד' },
  { k:'ui.chaLowSeg', lbl:'עבר מהר על הדף — לא נכנס להגרלה' },
  { k:'ui.chaGrpH', lbl:'השולחנות — כותרת' },
  { k:'ui.chaGrpSum', lbl:'השולחנות — שורת הסיכום · {n} {low}' },
  { k:'ui.chaGrpOpen', lbl:'שולחן פתוח · {n}' },
  { k:'ui.chaGrpNo', lbl:'שולחן שלא ייכנס להגרלה' },
  { k:'ui.chaGrpNone', lbl:'אין שולחנות' },
  { k:'ui.chaRowAt', lbl:'מתי נרשם · {t}' },
  { k:'ui.chaRowC', lbl:'מתי השלים · {t}' },
  { k:'ui.chaApprove', lbl:'כפתור אישור' },
  { k:'ui.chHeadVchT', lbl:'התראה לחברי השולחן הזוכה — כותרת' },
  { k:'ui.chHeadVchB', lbl:'התראה לחברי השולחן הזוכה — ראש השולחן קיבל את השובר · {name}', ml:1 },
  { k:'ui.chaDqWhy', lbl:'שדה סיבת הפסילה', ml:1 },
  { k:'ui.chaDq', lbl:'כפתור פסילה' },
  { k:'ui.chaDqNote', lbl:'מתחת לפסילה', ml:1 },
  { k:'ui.chaNote', lbl:'שדה הערה' },
  { k:'ui.chaNoteSave', lbl:'כפתור הערה' },
  { k:'ui.chaDqList', lbl:'רשימת הפסילות' },
  { k:'ui.chaOkH', lbl:'אחרי אישור · {g}' },
  { k:'ui.chaWinMsg', lbl:'נוסח הודעת הזכייה · {name}', ml:1 },
  { k:'ui.chaCode', lbl:'שדה קוד השובר' },
  { k:'ui.chaCodeNote', lbl:'מתחת לקוד', ml:1 },
  { k:'ui.chaDlv', lbl:'כפתור מסירה' },
  { k:'ui.chaDlvMsg', lbl:'נוסח הודעת השובר · {name} {code}', ml:1 },
  { k:'ui.chaDlvWaH', lbl:'חבר מביא חבר · שולחן שנמסר · צעד הודעת השובר' },
  { k:'ui.chaAllMsgH', lbl:'חבר מביא חבר · שולחן שאושר · בלחיצה: הודעה לכל התלמידים' },
  { k:'ui.chaDlvH', lbl:'אחרי מסירה · {t} {code}' },
  { k:'ui.chaNoneH', lbl:'סף שנסגר ללא זוכה · {t}' },
  { k:'ui.chaMsgsH', lbl:'כותרת ההודעות המוכנות' },
  { k:'ui.chaMsgsP', lbl:'הסבר ההודעות', ml:1 },
  { k:'ui.chaMsgLaunch', lbl:'הודעה — השקה' },
  { k:'ui.chaLaunchMsg', lbl:'נוסח ההשקה · {url}', ml:1 },
  { k:'ui.chaMsgMs', lbl:'הודעה — אבן דרך' },
  { k:'ui.chaMsgDone', lbl:'הודעה — ההגרלה התקיימה' },
  { k:'ui.chaDoneMsg', lbl:'נוסח "ההגרלה התקיימה"', ml:1 },
  { k:'ui.chaDoneEnd', lbl:'"ההגרלה התקיימה" — כשאין עוד הגרלות · {th}', ml:1 },
  { k:'ui.chaMsgLast', lbl:'הודעה — ההגרלה האחרונה' },
  { k:'ui.chaLastMsg', lbl:'נוסח "ההגרלה האחרונה" · {url}', ml:1 },
  { k:'ui.chaLastWait', lbl:'כשההודעה האחרונה עוד לא זמינה', ml:1 },
  { k:'ui.chaWaOpen', lbl:'כפתור פתיחת וואטסאפ' },
  { k:'ui.chaByH', lbl:'כותרת הפירוט לפי ישיבה' },
  { k:'ui.chaByRow', lbl:'שורה לכל ישיבה · {n} {g}' },
  { k:'ui.chaClear', lbl:'כפתור ניקוי הבדיקה' },
  { k:'ui.chaManH', lbl:'ניהול · אתגר — כותרת ההגרלה הידנית' },
  { k:'ui.chaManP', lbl:'ניהול · אתגר — הסבר · {n}' },
  { k:'ui.chaManGo', lbl:'ניהול · אתגר — כפתור ההגרלה הידנית' },
  { k:'ui.chaHeroP1', lbl:'המבצע במבט אחד — שולחן אחד · {p} תלמידים' },
  { k:'ui.chaWkIn', lbl:'הגרלה שבועית — כמה שולחנות נכנסו · {n}' },
  { k:'ui.chaWkIn1', lbl:'הגרלה שבועית — נכנס שולחן אחד' },
  { k:'ui.chaDqMore', lbl:'זוכים ממתינים — אי-אישור והערה (בלחיצה)' },
  { k:'ui.chaHeroP', lbl:'המבצע במבט אחד — כמה יושבים · {p} תלמידים, {t} שולחנות' },
  { k:'ui.chaHeroNone', lbl:'המבצע במבט אחד — עוד אין שולחנות' },
  { k:'ui.chaHeroNew', lbl:'המבצע במבט אחד — כמה הצטרפו מקישור · {n}' },
  { k:'ui.chaMxH', lbl:'אתגר בניהול — מדידה: כותרת' },
  { k:'ui.chaMxNew', lbl:'אתגר בניהול — מדידה: נרשמו מקישור · {n} נרשמו, {l} השלימו דף' },
  { k:'ui.chaMxCmpH', lbl:'אתגר בניהול — מדידה: כותרת ההשוואה' },
  { k:'ui.chaMxInv', lbl:'אתגר בניהול — מדידה: עמודת המזמינים · {n}' },
  { k:'ui.chaMxOth', lbl:'אתגר בניהול — מדידה: עמודת שאר התלמידים · {n}' },
  { k:'ui.chaMxW0', lbl:'אתגר בניהול — מדידה: השבוע' },
  { k:'ui.chaMxW1', lbl:'אתגר בניהול — מדידה: שבוע שעבר' },
  { k:'ui.chaMxW2', lbl:'אתגר בניהול — מדידה: לפני שבועיים' },
  { k:'ui.chaMxNote', lbl:'אתגר בניהול — מדידה: הסבר קצר' },
  { k:'ui.chaReady0', lbl:'המבצע במבט אחד — אין שולחן מוכן' },
  { k:'ui.chaReady1', lbl:'המבצע במבט אחד — שולחן אחד מוכן' },
  { k:'ui.chaReadyN', lbl:'המבצע במבט אחד — כמה שולחנות מוכנים · {k}' },
  { k:'ui.chaNextDraw', lbl:'המבצע במבט אחד — מתי ההגרלה · {when} היום/מחר/בעוד N ימים' },
  { k:'ui.chaWhenToday', lbl:'מתי ההגרלה — היום' },
  { k:'ui.chaWhenTom', lbl:'מתי ההגרלה — מחר' },
  { k:'ui.chaWhenDays', lbl:'מתי ההגרלה — בעוד {k} ימים' },
  { k:'ui.chaHeroLow', lbl:'המבצע במבט אחד — למדו פחות מעשר דקות · {n}' },
  { k:'ui.chaTbFree1', lbl:'שולחן בניהול — מקום אחד פנוי' },
  { k:'ui.chaTbFree', lbl:'שולחן בניהול — כמה מקומות פנויים · {k}' },
  { k:'ui.chaTbWait', lbl:'שולחן מלא בניהול — מי עוד לא למד · {names}' },
  { k:'ui.chaTbReady', lbl:'שולחן בניהול — כל הארבעה למדו' },
  { k:'ui.chaTbMore', lbl:'שולחן בניהול — הפרטים בלחיצה' },
  { k:'ui.chaTbOut', lbl:'שולחן בניהול — כפתור הסרת תלמיד מהשולחן' },
  { k:'ui.chaSeatLow', lbl:'כיסא בניהול — ✓ מתחת לעשר דקות' },
  { k:'ui.chaMealsH', lbl:'המלאי — כותרת' },
  { k:'ui.chaMealsN', lbl:'המלאי — כמה ארוחות נשארו · {n}' },
  { k:'ui.chaMeals1', lbl:'המלאי — נשארה אחת' },
  { k:'ui.chaMeals0', lbl:'המלאי — נגמר' },
  { k:'ui.chaDlvLine', lbl:'המלאי — כמה נמסרו · {n}' },
  { k:'ui.chaMoreH', lbl:'אתגר החברים — הכלים הנוספים (בלחיצה)' },
  { k:'ui.chaHistH', lbl:'אתגר החברים — הגרלות קודמות' },
  { k:'ui.chaMnMan', lbl:'אתגר · עוד כלים — שורה: הגרלה עכשיו' },
  { k:'ui.chaMnManP', lbl:'אתגר · עוד כלים — הסבר: הגרלה עכשיו' },
  { k:'ui.chaMnMsg', lbl:'אתגר · עוד כלים — שורה: הודעות' },
  { k:'ui.chaMnMsgP', lbl:'אתגר · עוד כלים — הסבר: הודעות' },
  { k:'ui.chaMnInst', lbl:'אתגר · עוד כלים — שורה: לפי ישיבה' },
  { k:'ui.chaMnInstP', lbl:'אתגר · עוד כלים — הסבר: לפי ישיבה' },
  { k:'ui.chaMnHist', lbl:'אתגר · עוד כלים — שורה: הגרלות קודמות' },
  { k:'ui.chaMnHistP', lbl:'אתגר · עוד כלים — הסבר: הגרלות קודמות' },
  { k:'ui.chaMnBack', lbl:'אתגר · עוד כלים — כפתור חזרה לתפריט' },
  { k:'ui.chaMsHWeek', lbl:'הגרלה שבועית — כותרת · {t} המועד' },
  { k:'ui.chaManQ', lbl:'ניהול · אתגר — אישור ההגרלה הידנית' },
  { k:'ui.chaMsHMan', lbl:'ניהול · אתגר — כותרת הגרלה ידנית · {k}' },
  { k:'ui.dmH', lbl:'הדגמה · כותרת בניהול' },
  { k:'ui.dmP', lbl:'הדגמה · הסבר לפני ההתחלה', ml:1 },
  { k:'ui.dmName', lbl:'הדגמה · שדה השם' },
  { k:'ui.dmInst', lbl:'הדגמה · בחירת ישיבה' },
  { k:'ui.dmStart', lbl:'הדגמה · כפתור ההתחלה' },
  { k:'ui.dmStartQ', lbl:'הדגמה · שאלת ההתחלה' },
  { k:'ui.dmLinkH', lbl:'הדגמה · כותרת הקישור' },
  { k:'ui.dmShareMsg', lbl:'הדגמה · הודעת וואטסאפ מהניהול · {url}' },
  { k:'ui.dmCopy', lbl:'הדגמה · כפתור העתקה' },
  { k:'ui.dmWa', lbl:'הדגמה · כפתור וואטסאפ' },
  { k:'ui.dmProg', lbl:'הדגמה · ההתקדמות · {j} {l}' },
  { k:'ui.dmOwnL', lbl:'הדגמה · המזמין למד' },
  { k:'ui.dmOwnNo', lbl:'הדגמה · המזמין עוד לא למד' },
  { k:'ui.dmMine', lbl:'הדגמה · כפתור המסך של המזמין' },
  { k:'ui.dmHere', lbl:'הדגמה · כפתור כניסה כשהמכשיר לא בהדגמה' },
  { k:'ui.dmReady', lbl:'הדגמה · כפתור "מוכן להגרלה"' },
  { k:'ui.dmReadyP', lbl:'הדגמה · הסבר לפני "מוכן להגרלה"', ml:1 },
  { k:'ui.dmWaitP', lbl:'הדגמה · עוד לא מושלמת' },
  { k:'ui.dmDraw', lbl:'הדגמה · כפתור ההגרלה' },
  { k:'ui.dmApprove', lbl:'הדגמה · כפתור האישור' },
  { k:'ui.dmPendP', lbl:'הדגמה · אחרי ההגרלה' },
  { k:'ui.dmWonP', lbl:'הדגמה · אחרי האישור' },
  { k:'ui.dmEnd', lbl:'הדגמה · כפתור הסיום' },
  { k:'ui.dmBar', lbl:'הדגמה · הבאנר הקבוע בראש המסך' },
  { k:'ui.dmBack', lbl:'הדגמה · כפתור היציאה בבאנר' },
  { k:'ui.dmBackQ', lbl:'הדגמה · שאלת היציאה' },
  { k:'ui.dmEnded', lbl:'הדגמה · כשההרצה נגמרה' },
  { k:'ui.chaPushLH', lbl:'ניהול · התראות — כותרת ההשקה' },
  { k:'ui.chaPushMH', lbl:'ניהול · התראות — כותרת התוצאות' },
  { k:'ui.chaPushLTo', lbl:'ניהול · התראות — למי ולאן (השקה)' },
  { k:'ui.chaPushMTo', lbl:'ניהול · התראות — למי ולאן (תוצאות)' },
  { k:'ui.chaPushTestTo', lbl:'ניהול · התראות — בניסוי · {n}' },
  { k:'ui.chaPushT', lbl:'ניהול · התראות — שדה הכותרת' },
  { k:'ui.chaPushB', lbl:'ניהול · התראות — שדה הטקסט' },
  { k:'ui.chaPushLT', lbl:'התראת ההשקה — הכותרת' },
  { k:'ui.chaPushLB', lbl:'התראת ההשקה — הטקסט' },
  { k:'ui.chaPushMT', lbl:'התראת התוצאות — הכותרת' },
  { k:'ui.chaPushMB', lbl:'התראת התוצאות — הטקסט' },
  { k:'ui.chaPushGo', lbl:'ניהול · התראות — כפתור' },
  { k:'ui.chaPushRe', lbl:'ניהול · התראות — אחרי כישלון' },
  { k:'ui.chaPushLAgain', lbl:'ניהול · התראת ההשקה — שליחה חוזרת אחרי שנשלחה' },
  { k:'ui.chaTmH', lbl:'ניהול · הודעה לחברי השולחנות — כותרת' },
  { k:'ui.chaTmP', lbl:'ניהול · הודעה לחברי השולחנות — הסבר' },
  { k:'ui.chaTmB', lbl:'ניהול · הודעה לחברי השולחנות — שדה הנוסח' },
  { k:'ui.chaTmPick', lbl:'ניהול · הודעה לחברי השולחנות — בחירת שולחן' },
  { k:'ui.chaTmOpt', lbl:'ניהול · הודעה לחברי השולחנות — שולחן ברשימה · {by} {names}' },
  { k:'ui.chaTmOne', lbl:'ניהול · הודעה לחברי השולחנות — כפתור: שולחן אחד · {n}' },
  { k:'ui.chaTmAll', lbl:'ניהול · הודעה לחברי השולחנות — כפתור: כל השולחנות · {k} {n}' },
  { k:'ui.chaTmTitle', lbl:'הודעה לחברי השולחנות — כותרת ההתראה אצל התלמיד' },
  { k:'ui.chaTmOk', lbl:'ניהול · הודעה לחברי השולחנות — אחרי השליחה · {n}' },
  { k:'ui.chaPromoH', lbl:'ניהול · המודעה בפתיחת האפליקציה — כותרת' },
  { k:'ui.chaPromoP', lbl:'ניהול · המודעה בפתיחת האפליקציה — הסבר · {n} = הסבב' },
  { k:'ui.chaPromoGo', lbl:'ניהול · המודעה בפתיחת האפליקציה — כפתור' },
  { k:'ui.chaPromoOk', lbl:'ניהול · המודעה בפתיחת האפליקציה — אחרי הלחיצה' },
  { k:'ui.chaPushForce', lbl:'ניהול · התראות — כשלא ידוע אם יצאה' },
  { k:'ui.chaPushLQ', lbl:'ניהול · התראות — אישור (השקה)' },
  { k:'ui.chaPushMQ', lbl:'ניהול · התראות — אישור (תוצאות)' },
  { k:'ui.chaPushNone', lbl:'ניהול · התראות — מצב: לא נשלחה' },
  { k:'ui.chaPushPend', lbl:'ניהול · התראות — מצב: בשליחה' },
  { k:'ui.chaPushSent', lbl:'ניהול · התראות — מצב: יצאה' },
  { k:'ui.chaPushGot', lbl:'ניהול · התראות — מצב: כמה קיבלו · {n}' },
  { k:'ui.chaPushFail', lbl:'ניהול · התראות — מצב: נכשלה · {why}' },
  { k:'ui.chaPushUnk', lbl:'ניהול · התראות — מצב: לא ידוע' },
  { k:'ui.chaPushOk', lbl:'ניהול · התראות — אחרי שליחה' },
  { k:'ui.chaPushAgain', lbl:'ניהול · התראות — לחיצה חוזרת' },
  { k:'ui.chaPushUnkQ', lbl:'ניהול · התראות — כשלא ידוע' },
  { k:'ui.dmOldLinkH', lbl:'ניסוי — כותרת הקישור השני' },
  { k:'ui.dmOldLinkP', lbl:'ניסוי — הסבר הקישור השני' },
  { k:'ui.dmResetH', lbl:'ניסוי · איפוס — כותרת' },
  { k:'ui.dmResetP', lbl:'ניסוי · איפוס — הסבר' },
  { k:'ui.dmScAll', lbl:'ניסוי · איפוס — היקף מלא' },
  { k:'ui.dmScData', lbl:'ניסוי · איפוס — היקף בלי חשבונות' },
  { k:'ui.dmResetN', lbl:'ניסוי · איפוס — מספר שורות · {n}' },
  { k:'ui.dmPrizeH', lbl:'ניסוי · איפוס — כותרת הפרס' },
  { k:'ui.dmPrizeRow', lbl:'ניסוי · איפוס — שורת פרס' },
  { k:'ui.dmPrizeNone', lbl:'ניסוי · איפוס — אין פרס' },
  { k:'ui.dmResetGo', lbl:'ניסוי · איפוס — כפתור' },
  { k:'ui.dmResetPick', lbl:'ניסוי · איפוס — לפני בחירה' },
  { k:'ui.dmResetQ', lbl:'ניסוי · איפוס — אישור · {n} {sc}' },
  { k:'ui.dmResetOk', lbl:'ניסוי · איפוס — הצלחה · {n} {bak}' },
  { k:'ui.dmResetLeft', lbl:'ניסוי · איפוס — נשארו שורות · {n} {left}' },
  { k:'ui.chaClearOk', lbl:'אחרי הניקוי' },
  { k:'ui.wuBtn', lbl:'הכפתור במסך הישיבה' },
  { k:'ui.wuAskBtn', lbl:'ליד הקבוצה שנבחרה · {inst}' },
  { k:'ui.wuTo', lbl:'בורר הנמען' },
  { k:'ui.wuPick', lbl:'בלי נמען — בוחרים בוואטסאפ' },
  { k:'ui.wuOther', lbl:'הקלדת מספר' },
  { k:'ui.wuNum', lbl:'שדה המספר' },
  { k:'ui.wuPrev', lbl:'כותרת התצוגה המקדימה' },
  { k:'ui.wuSend', lbl:'כפתור הפתיחה' },
  { k:'ui.wuNote', lbl:'מתחת לכפתור', ml:1 },
  { k:'ui.wuUnknown', lbl:'ערך שלא ניתן לקרוא' },
  { k:'ui.wuTpl', lbl:'נוסח העדכון לראש החטיבה · {name} {inst} {reg} {act} {new} {grp}', ml:1 },
  { k:'ui.wuAskTpl', lbl:'נוסח השאלה לראש החטיבה על הקבוצה · {name} {inst} {list}', ml:1 },
  { k:'ui.wuAskRow', lbl:'שורה לכל תלמיד בשאלה · {name} {st}' },

  { g:'ניהול ← עוד ← פרסים ותקציב — רישום, תקציב ומעקב הודעות לזוכים' },
  { k:'ui.morePrz', lbl:'ניהול ← עוד — שם המסך' },
  { k:'ui.przNoKey', lbl:'חסרה סיסמה' },
  { k:'ui.przFail', lbl:'כישלון' },
  { k:'ui.przLoading', lbl:'בזמן טעינה' },
  { k:'ui.przReload', lbl:'כפתור רענון' },
  { k:'ui.przWaitH', lbl:'למעלה — כותרת' },
  { k:'ui.przWaitN', lbl:'למעלה — כמה מחכים · {n}' },
  { k:'ui.przWaitN1', lbl:'למעלה — כשמחכה פרס אחד' },
  { k:'ui.przWaitNoDoc', lbl:'למעלה — כשאף שליחה לא תועדה' },
  { k:'ui.przWaitNone', lbl:'למעלה — כשאין מי שמחכה' },
  { k:'ui.przEmpty', lbl:'רישום ריק', ml:1 },
  { k:'ui.przFAll', lbl:'סינון — הכול' },
  { k:'ui.przNoteU', lbl:'הודעה — לא ידוע' },
  { k:'ui.przNoteUb', lbl:'הודעה — כפתור לא ידוע' },
  { k:'ui.przNoteN', lbl:'הודעה — לא שלחתי' },
  { k:'ui.przNoteY', lbl:'הודעה — שלחתי' },
  { k:'ui.przSent', lbl:'כפתור — שלחתי' },
  { k:'ui.przNotSent', lbl:'כפתור — לא שלחתי' },
  { k:'ui.przNoName', lbl:'זוכה בלי שם' },
  { k:'ui.przNoPick', lbl:'פרס שעוד לא נבחר' },
  { k:'ui.przSumH', lbl:'התקציב — כותרת' },
  { k:'ui.przBudget', lbl:'התקציב — שורה' },
  { k:'ui.przPaid', lbl:'שולם — שורה' },
  { k:'ui.przCom', lbl:'התחייבויות — שורה' },
  { k:'ui.przAlloc', lbl:'הקצאה — שורה' },
  { k:'ui.przRest', lbl:'יתרה — שורה' },
  { k:'ui.przChOn', lbl:'הקצאה — כשהאתגר פעיל' },
  { k:'ui.przChOff', lbl:'הקצאה — כשהאתגר כבוי' },
  { k:'ui.przNPrz', lbl:'מספר פרסים · {n}' },
  { k:'ui.przNPrz1', lbl:'מספר פרסים — אחד' },
  { k:'ui.przSumUnk', lbl:'סכום שלא ידוע' },
  { k:'ui.przPlusUnk', lbl:'תוספת — פרסים בלי מחיר · {n}' },
  { k:'ui.przNotYet', lbl:'שולם — כשלא נרשם תשלום' },
  { k:'ui.przNone', lbl:'התחייבויות — כשאין' },
  { k:'ui.przRestPart', lbl:'יתרה חלקית · {n}' },
  { k:'ui.przSumNote', lbl:'התקציב — הסבר', ml:1 },
  { k:'ui.przOutN', lbl:'התקציב — מחוץ לתוכנית · {n}' },
  { k:'ui.przAllH', lbl:'הרישום — כותרת · {n}' },
  { k:'ui.przAllLead', lbl:'הרישום — הסבר', ml:1 },
  { k:'ui.przSrc', lbl:'מקור הפרס · {wk}' },
  { k:'ui.przPayL', lbl:'שדה — תשלום' },
  { k:'ui.przPayN', lbl:'תשלום — לא שולם' },
  { k:'ui.przPayYb', lbl:'תשלום — כפתור שולם' },
  { k:'ui.przPayY', lbl:'תשלום — שולם · {t}' },
  { k:'ui.przPayNote', lbl:'תשלום — הסבר', ml:1 },
  { k:'ui.przDistL', lbl:'שדה — חלוקה' },
  { k:'ui.przDistN', lbl:'חלוקה — לא חולק' },
  { k:'ui.przDistYb', lbl:'חלוקה — כפתור חולק' },
  { k:'ui.przDistY', lbl:'חלוקה — חולק · {t}' },
  { k:'ui.przDistNote', lbl:'חלוקה — הסבר', ml:1 },
  { k:'ui.przNoteL', lbl:'שדה — הודעה' },
  { k:'ui.przNoteNote', lbl:'הודעה — הסבר', ml:1 },
  { k:'ui.przCostL', lbl:'שדה — עלות' },
  { k:'ui.przCostU', lbl:'עלות שלא נרשמה' },
  { k:'ui.przCostNote', lbl:'עלות — הסבר' },
  { k:'ui.przSave', lbl:'כפתור שמירה' },
  { k:'ui.przOut', lbl:'כפתור — מחוץ לתוכנית' },
  { k:'ui.przIn', lbl:'כפתור — החזרה לתוכנית' },
  { k:'ui.przOutQ', lbl:'שאלת אישור — מחוץ לתוכנית', ml:1 },
  { k:'ui.przInQ', lbl:'שאלת אישור — החזרה', ml:1 },
  { k:'ui.przOutH', lbl:'מחוץ לתוכנית — כותרת · {n}' },

  { g:'הגרלת רביעיות — הכרטיס "הרביעייה שלי" בבית התלמיד' },
  { k:'ui.qdH', lbl:'כותרת — בלי קבוצה' },
  { k:'ui.qdLead', lbl:'הסבר קצר — בלי קבוצה', ml:1 },
  { k:'ui.qdOpen', lbl:'כפתור פתיחה' },
  { k:'ui.qdHaveCode', lbl:'מעל שדה הקוד' },
  { k:'ui.qdCodePh', lbl:'שדה הקוד — רמז' },
  { k:'ui.qdJoin', lbl:'כפתור הצטרפות' },
  { k:'ui.qdSkip', lbl:'כפתור — לא עכשיו' },
  { k:'ui.qdInvH', lbl:'הזמנה — כותרת' },
  { k:'ui.qdInvP', lbl:'הזמנה — הסבר', ml:1 },
  { k:'ui.qdMyH', lbl:'כותרת — עם קבוצה' },
  { k:'ui.qdMe', lbl:'השם שלי בשולחן' },
  { k:'ui.qdSeatNo', lbl:'מקום בשולחן — עוד לא למד' },
  { k:'ui.qdSeatNext', lbl:'מקום בשולחן — מתחיל בשבוע הבא' },
  { k:'ui.qdMidTk', lbl:'מרכז השולחן — כרטיסים ברבעון · {n}' },
  { k:'ui.qdMidYes', lbl:'מרכז השולחן — כולם למדו' },
  { k:'ui.qdAll', lbl:'שורה — כולם למדו' },
  { k:'ui.qdOf4', lbl:'שורה — כמה למדו · {n}' },
  { k:'ui.qdPart', lbl:'קבוצה חסרה · {n}' },
  { k:'ui.qdSoon', lbl:'קבוצה שמתחילה בשבוע הבא · {n}' },
  { k:'ui.qdRun', lbl:'רצף שבועות · {n}' },
  { k:'ui.qdNext', lbl:'חבר שמתחיל בשבוע הבא · {name}' },
  { k:'ui.qdOutNext', lbl:'חבר שיוצא · {name}' },
  { k:'ui.qdLeaving', lbl:'אני יוצא', ml:1 },
  { k:'ui.qdRemindBtn', lbl:'כפתור תזכורת' },
  { k:'ui.qdRemind', lbl:'נוסח התזכורת', ml:1 },
  { k:'ui.qdInvite', lbl:'כפתור הזמנה' },
  { k:'ui.qdShare', lbl:'נוסח ההזמנה · {url} {code}', ml:1 },
  { k:'ui.qdCodeIs', lbl:'שורת הקוד · {code}' },
  { k:'ui.qdKick', lbl:'כפתור הוצאה · {name}' },
  { k:'ui.qdKickQ', lbl:'שאלת אישור — הוצאה · {name}' },
  { k:'ui.qdLeave', lbl:'כפתור יציאה' },
  { k:'ui.qdLeaveQ', lbl:'שאלת אישור — יציאה' },
  { k:'ui.qdWon', lbl:'זכייה' },
  { k:'ui.qdWinsH', lbl:'הזוכות — כותרת' },
  { k:'ui.qdHowQ', lbl:'ההסבר — הקישור' },
  { k:'ui.qdHow', lbl:'ההסבר המלא', ml:1 },
  { k:'ui.qdErr', lbl:'שגיאה כללית' },
  { k:'ui.qdErr_has', lbl:'שגיאה — כבר בקבוצה', ml:1 },
  { k:'ui.qdErr_full', lbl:'שגיאה — מלאה' },
  { k:'ui.qdErr_nocode', lbl:'שגיאה — קוד' },
  { k:'ui.qdErr_off', lbl:'שגיאה — כבוי' },
  { k:'ui.qdErr_active', lbl:'שגיאה — חבר פעיל' },
  { k:'ui.qdErr_busy', lbl:'שגיאה — עומס' },

  { g:'ניהול ← עוד ← הגרלת רביעיות' },
  { k:'ui.moreQuad', lbl:'ניהול ← עוד — שם המסך' },
  { k:'ui.przSrcQ', lbl:'פרסים — מקור: רביעיות' },
  { k:'ui.qdaFail', lbl:'כישלון' },
  { k:'ui.qdaOffH', lbl:'כבוי — כותרת' },
  { k:'ui.qdaOffP', lbl:'כבוי — הסבר', ml:1 },
  { k:'ui.qdaOn', lbl:'כפתור הפעלה' },
  { k:'ui.qdaOnQ', lbl:'שאלת אישור — הפעלה', ml:1 },
  { k:'ui.qdaOnH', lbl:'פעיל — כותרת' },
  { k:'ui.qdaOnP', lbl:'פעיל — הסבר · {from} {wk}' },
  { k:'ui.qdaOff', lbl:'כפתור כיבוי' },
  { k:'ui.qdaOffQ', lbl:'שאלת אישור — כיבוי', ml:1 },
  { k:'ui.qdaQH', lbl:'הרבעון — כותרת · {from} {wk}' },
  { k:'ui.qdaTGrp', lbl:'משבצת — קבוצות' },
  { k:'ui.qdaTFull', lbl:'משבצת — מלאות' },
  { k:'ui.qdaTEl', lbl:'משבצת — זכאיות' },
  { k:'ui.qdaTTk', lbl:'משבצת — כרטיסים' },
  { k:'ui.qdaPz', lbl:'שדה הפרס' },
  { k:'ui.qdaPzDef', lbl:'הפרס — ברירת מחדל' },
  { k:'ui.qdaNoPz', lbl:'שגיאה — חסר פרס' },
  { k:'ui.qdaN', lbl:'שדה מספר הזוכות' },
  { k:'ui.qdaDrawP', lbl:'הגרלה — הסבר', ml:1 },
  { k:'ui.qdaDraw', lbl:'כפתור הגרלה' },
  { k:'ui.qdaDrawQ', lbl:'שאלת אישור — הגרלה · {n} {p}' },
  { k:'ui.qdaNoEl', lbl:'אין זכאיות' },
  { k:'ui.qdaPendH', lbl:'ממתין — כותרת · {p}' },
  { k:'ui.qdaPendP', lbl:'ממתין — הסבר', ml:1 },
  { k:'ui.qdaPub', lbl:'כפתור אישור' },
  { k:'ui.qdaPubQ', lbl:'שאלת אישור — פרסום' },
  { k:'ui.qdaVoid', lbl:'כפתור ביטול' },
  { k:'ui.qdaVoidQ', lbl:'שאלת אישור — ביטול' },
  { k:'ui.qdaWinsH', lbl:'הזוכות — כותרת' },
  { k:'ui.qdaMissH', lbl:'חסרות — כותרת · {n}' },
  { k:'ui.qdaMissP', lbl:'חסרות — הסבר', ml:1 },
  { k:'ui.qdaAloneH', lbl:'בלי קבוצה — כותרת · {n}' },
  { k:'ui.qdaAloneP', lbl:'בלי קבוצה — הסבר', ml:1 },
  { k:'ui.qdaAllH', lbl:'כל הקבוצות — כותרת · {n}' },
  { k:'ui.qdaGrpN', lbl:'שורת קבוצה — כמה · {n} {nn}' },
  { k:'ui.qdaGrpTk', lbl:'שורת קבוצה — כרטיסים · {n}' },
  { k:'ui.qdaTest', lbl:'שורת קבוצה — בדיקה' },

  { g:'מסלול השלמה — לנרשמים חדשים מראשון לציון וגבעת שמואל (ניהול ← עוד)' },
  { k:'ui.instPre', lbl:'קידומת שם הישיבה — במקום יב"ע (ניהול, ממה שבגיליון)' },
  { k:'ui.hashName', lbl:'שם המסלול בניהול ובהגרלה · {mas} המסכת' },
  { k:'ui.ntName', lbl:'מסלול נר תמיד (ט׳ ומעלה) — שם המסלול בניהול · {mas} המסכת' },
  { k:'ui.moreHash', lbl:'ניהול ← עוד — שם המסך' },
  { k:'ui.moreLtime', lbl:'ניהול ← עוד — זמן לימוד' },
  { k:'ui.moreAmdaNeed', lbl:'ניהול ← כלים — נוכחות: ימים בשבוע (שם המסך)' },
  { k:'ui.amNeedP', lbl:'נוכחות: ימים בשבוע — ההסבר בראש המסך', ml:1 },
  { k:'ui.amNeedAll', lbl:'נוכחות: ימים בשבוע — "כל נוכחות"' },
  { k:'ui.amNeed3', lbl:'נוכחות: ימים בשבוע — "3 מתוך 5"' },
  { k:'ui.amNeed4', lbl:'נוכחות: ימים בשבוע — "4 מתוך 5"' },
  { k:'ui.amNeedNo', lbl:'נוכחות: ימים בשבוע — לא נשמר' },
  { k:'ui.ltAvg', lbl:'זמן לימוד — הממוצע · {m}' },
  { k:'ui.ltN', lbl:'זמן לימוד — על כמה לימודים · {n}' },
  { k:'ui.ltNone', lbl:'זמן לימוד — אין נתונים' },
  { k:'ui.ltMed', lbl:'זמן לימוד — החציון · {m}' },
  { k:'ui.ltByH', lbl:'זמן לימוד — כפתור הפירוט לפי דף' },
  { k:'ui.ltSgH', lbl:'זמן לימוד — כותרת נכנס/לא נכנס להגרלה לפי שבוע' },
  { k:'ui.ltSgW', lbl:'זמן לימוד — שבוע ({w})' },
  { k:'ui.ltSgRow', lbl:'זמן לימוד — נכנסו/לא נכנסו ({y} {n})' },
  { k:'ui.ltRowH', lbl:'זמן לימוד — שורת דף · {mas} {daf}' },
  { k:'ui.ltRow', lbl:'זמן לימוד — נתוני הדף · {avg} {med} {n}' },
  { k:'ui.hsaOffH', lbl:'סגור — כותרת' },
  { k:'ui.hsaOffP', lbl:'סגור — הסבר', ml:1 },
  { k:'ui.hsaOn', lbl:'כפתור האישור והפתיחה' },
  { k:'ui.hsaOnQ', lbl:'אישור הפתיחה — שאלה' },
  { k:'ui.hsaOnH', lbl:'פתוח — כותרת · {d} התאריך' },
  { k:'ui.hsaOnP', lbl:'פתוח — הסבר', ml:1 },
  { k:'ui.hsaOff', lbl:'כפתור הסגירה' },
  { k:'ui.hsaOffQ', lbl:'סגירה — שאלה' },
  { k:'ui.hsaInstH', lbl:'הישיבות — כותרת' },
  { k:'ui.hsaTblH', lbl:'הלוח — כותרת' },
  { k:'ui.hsaTblP', lbl:'הלוח — מקרא', ml:1 },
  { k:'ui.hsaColWk', lbl:'הלוח — עמודת שבוע' },
  { k:'ui.hsaColPar', lbl:'הלוח — עמודת פרשה' },
  { k:'ui.hsaColDate', lbl:'הלוח — עמודת פתיחת השבוע' },
  { k:'ui.hsaColReg', lbl:'הלוח — עמודת המסלול הרגיל' },
  { k:'ui.hsaColHash', lbl:'הלוח — עמודת מסלול ההשלמה' },
  { k:'ui.hsaVac', lbl:'הלוח — שבוע חופשה' },
  { k:'ui.hsaStuH', lbl:'העברה ידנית — כותרת' },
  { k:'ui.hsaStuP', lbl:'העברה ידנית — הסבר', ml:1 },
  { k:'ui.hsaGrp', lbl:'העברה ידנית — ישיבה · {inst} {n} {k}' },
  { k:'ui.hsaIn', lbl:'העברה ידנית — תלמיד שבהשלמה' },
  { k:'ui.hsaMove', lbl:'כפתור — העברה להשלמה' },
  { k:'ui.hsaBack', lbl:'כפתור — החזרה לרגיל' },
  { k:'ui.hsaMoveQ', lbl:'העברה להשלמה — שאלה' },
  { k:'ui.hsaBackQ', lbl:'החזרה לרגיל — שאלה' },
  { k:'ui.hsaNone', lbl:'העברה ידנית — אין תלמידים' },
  { k:'ui.hsaFail', lbl:'שגיאת קריאה מהשרת' },
  { k:'ui.hsbH', lbl:'העברה מרוכזת — כותרת' },
  { k:'ui.hsbP', lbl:'העברה מרוכזת — הסבר', ml:1 },
  { k:'ui.hsbBtn', lbl:'העברה מרוכזת — הכפתור (ספירה)' },
  { k:'ui.hsbCount', lbl:'העברה מרוכזת — כמה יעברו · {n}' },
  { k:'ui.hsbBy', lbl:'העברה מרוכזת — שורה לישיבה · {inst} {n}' },
  { k:'ui.hsbAlready', lbl:'העברה מרוכזת — כבר במסלול · {n}' },
  { k:'ui.hsbSkipH', lbl:'העברה מרוכזת — מי שלא יועבר · {n}' },
  { k:'ui.hsbSkipP', lbl:'העברה מרוכזת — השאלה לבעלים', ml:1 },
  { k:'ui.hsbGo', lbl:'העברה מרוכזת — כפתור הביצוע · {n}' },
  { k:'ui.hsbQ', lbl:'העברה מרוכזת — שאלת האישור · {n}' },
  { k:'ui.hsbNone', lbl:'העברה מרוכזת — אין את מי' },
  { k:'ui.hsbDone', lbl:'העברה מרוכזת — בוצע · {n} {b}', ml:1 },
  { k:'ui.hsbChanged', lbl:'העברה מרוכזת — המספר השתנה' },
  { k:'ui.hsbBad', lbl:'העברה מרוכזת — לא נקרא חזרה · {names}' },
  { k:'ui.hsbCancel', lbl:'העברה מרוכזת — ביטול' },
  { g:'שוברי קפיטריה בלפיד — בית התלמיד, הקופה והניהול' },
  { k:'ui.cafH', lbl:'בית התלמיד (לפיד) — כותרת הכרטיס' },
  { k:'ui.cafN', lbl:'בית התלמיד — כמה שיעורי הפסקה · {n}' },
  { k:'ui.cafNext', lbl:'בית התלמיד — כמה נשאר למדרגה הבאה · {n} {a}' },
  { k:'ui.cafNext1', lbl:'בית התלמיד — נשאר שיעור אחד · {a}' },
  { k:'ui.cafV', lbl:'בית התלמיד — השוברים שנצברו · {v}' },
  { k:'ui.cafBal', lbl:'בית התלמיד — היתרה הפתוחה · {b}' },
  { k:'ui.cafCode', lbl:'בית התלמיד — מעל הקוד האישי' },
  { k:'ui.cafNcT', lbl:'בית התלמיד — הצעה לקוד חדש' },
  { k:'ui.cafNcBtn', lbl:'בית התלמיד — כפתור הקוד החדש' },
  { k:'ui.cafNcNote', lbl:'בית התלמיד — השורה העדינה ליד הקוד החדש' },
  { k:'ui.cafNcErr', lbl:'בית התלמיד — החלפת הקוד נכשלה' },
  { k:'ui.kupaTitle', lbl:'הקופה — הכותרת' },
  { k:'ui.kupaPin', lbl:'הקופה — שדה קוד הכניסה' },
  { k:'ui.kupaPinGo', lbl:'הקופה — כפתור הכניסה' },
  { k:'ui.kupaPinBad', lbl:'הקופה — קוד כניסה שגוי' },
  { k:'ui.kupaOff', lbl:'הקופה — המתג כבוי' },
  { k:'ui.kupaName', lbl:'הקופה — שדה השם' },
  { k:'ui.kupaCode', lbl:'הקופה — שדה הקוד האישי' },
  { k:'ui.kupaFind', lbl:'הקופה — כפתור החיפוש' },
  { k:'ui.kupaNone', lbl:'הקופה — לא נמצא' },
  { k:'ui.kupaBal', lbl:'הקופה — היתרה · {b}' },
  { k:'ui.kupaOk', lbl:'הקופה — כפתור האישור' },
  { k:'ui.kupaDone', lbl:'הקופה — נרשם · {a} {b}' },
  { k:'ui.kupaOver', lbl:'הקופה — חריגה מהיתרה' },
  { k:'ui.kupaErr', lbl:'הקופה — תקלה ברישום' },
  { k:'ui.kupaNext', lbl:'הקופה — חזרה לחיפוש' },
  { k:'ui.moreCaf', lbl:'ניהול ← עוד — שוברי קפיטריה' },
  { k:'ui.cafAdmOn', lbl:'ניהול ← שוברי קפיטריה — מצב דולק' },
  { k:'ui.cafAdmOff', lbl:'ניהול ← שוברי קפיטריה — מצב כבוי' },
  { k:'ui.cafAdmTurnOn', lbl:'ניהול ← שוברי קפיטריה — כפתור הדלקה' },
  { k:'ui.cafAdmTurnOff', lbl:'ניהול ← שוברי קפיטריה — כפתור כיבוי' },
  { k:'ui.cafAdmPin', lbl:'ניהול ← שוברי קפיטריה — קוד הכניסה' },
  { k:'ui.cafAdmPinSet', lbl:'ניהול ← שוברי קפיטריה — קוד נקבע' },
  { k:'ui.cafAdmPinNone', lbl:'ניהול ← שוברי קפיטריה — קוד לא נקבע' },
  { k:'ui.cafAdmPinSave', lbl:'ניהול ← שוברי קפיטריה — שמירת הקוד' },
  { k:'ui.cafAdmPinBad', lbl:'ניהול ← שוברי קפיטריה — קוד לא תקין' },
  { k:'ui.cafAdmLink', lbl:'ניהול ← שוברי קפיטריה — הקישור לבעל הקפיטריה' },
  { k:'ui.cafAdmStu', lbl:'ניהול ← שוברי קפיטריה — עמודה: תלמיד' },
  { k:'ui.cafAdmLs', lbl:'ניהול ← שוברי קפיטריה — עמודה: שיעורים' },
  { k:'ui.cafAdmEr', lbl:'ניהול ← שוברי קפיטריה — עמודה: נצבר' },
  { k:'ui.cafAdmUs', lbl:'ניהול ← שוברי קפיטריה — עמודה: מומש' },
  { k:'ui.cafAdmBal', lbl:'ניהול ← שוברי קפיטריה — עמודה: יתרה' },
  { k:'ui.cafAdmTot', lbl:'ניהול ← שוברי קפיטריה — שורת הסיכום' },
  { k:'ui.cafAdmLog', lbl:'ניהול ← שוברי קפיטריה — יומן הרכישות' },
  { k:'ui.cafAdmMon', lbl:'ניהול ← שוברי קפיטריה — סיכום חודשי' },
  { k:'ui.cafAdmMonRow', lbl:'ניהול ← שוברי קפיטריה — שורה בסיכום החודשי · {m} {s} {n}' },
  { k:'ui.cafAdmNone', lbl:'ניהול ← שוברי קפיטריה — אין נתונים' },
  { k:'ui.cafLsH', lbl:'בית התלמיד (לפיד) — כרטיס השיעורים: כותרת' },
  { k:'ui.cafLsN', lbl:'בית התלמיד (לפיד) — כרטיס השיעורים: כמה נכח · {n}' },
  { k:'ui.kupaSum', lbl:'הקופה — הסכום שנצבר ללחיצות · {a}' },
  { k:'ui.kupaClear', lbl:'הקופה — ניקוי הסכום' },
  { k:'ui.cafAdmAmts', lbl:'ניהול ← שוברי קפיטריה — הסכומים בקופה' },
  { k:'ui.cafAdmAmtsBad', lbl:'ניהול ← שוברי קפיטריה — סכומים לא תקינים' }
];

/* ------------------------------------------------------------
   הגמרות לרכישה מרוכזת
   ------------------------------------------------------------ */
/* התמונות הן ההסבר: הספר סגור והספר פתוח, וזהו.
   `rec` — ההמלצה כפי שהיא נאמרת בטלפון, בגוף שני. מותר בה <b>.
   `fit` — אותה המלצה בשתי מילים, לשורת ההזמנה. */
var SFARIM = [
  { id:'veshinantam', name:'ושננתם', tone:'blue',
    rec:'לתלמידים שמעדיפים ללמוד פעמיים בשבוע, בכל פעם עמוד שלם - ' +
        'אנחנו ממליצים על מהדורת <b>ושננתם</b>.',
    /* small — הכריכה, רק לזיהוי. הפריסה הפתוחה ברוחב מלא.
       hi — גרסה חדה שנטענת רק בהגדלה, כדי שהכרטיס יישאר קל. */
    pics:[{ src:'sfarim/veshinantam-cover.jpg', small:true },
          { src:'sfarim/veshinantam-page.jpg',
            hi:'sfarim/veshinantam-page-hi.jpg' }] },
  { id:'sugya', name:'הסוגיה היומית', tone:'green',
    rec:'לתלמידים שמעדיפים לימוד יומי, כחמש עד עשר דקות בכל יום - ' +
        'אנחנו ממליצים על <b>הסוגיה היומית</b>.',
    pics:[{ src:'sfarim/sugya-cover.jpg', small:true },
          { src:'sfarim/sugya-page.jpg',
            hi:'sfarim/sugya-page-hi.jpg' }] }
];

/* מחיר לחוברת, לכל מהדורה בנפרד.
   price = המחיר בהזמנה מרוכזת · list = המחיר הרגיל ·
   min   = כמה עותקים צריך כדי שהמחיר המוזל בכלל יינתן.

   שתי ההוצאות התנו את ההנחה בכמות מינימלית, ולכן `min` מוצג בכל
   מקום שבו מופיע המחיר המוזל — אחרת מבטיחים לראשי החטיבות מחיר
   שעדיין לא מובטח. min:0 מבטל את ההערה.

   הערכים כאן הם ברירת מחדל; מסך הניהול ← מחירים דורס אותם. */
var SFARIM_PRICE = { normal: 25, group: 15 };
var PRICES = {
  veshinantam: { price: 15, list: 25, min: 400 },
  sugya:       { price: 22, list: 25, min: 300 }
};

/* ------------------------------------------------------------
   תוכן שבועי.
   מפתח: '<track>-<שבוע>'.  עשרה שקפים לכל דף, לפי השלד הקבוע.
   שדה ריק = השקף פשוט לא מוצג.
   ------------------------------------------------------------ */
var CONTENT = {

  'taanit-1': {
    title: 'מאימתי מזכירין גבורות גשמים',
    deck: { dir:'slides/taanit-1', n:10 },
    slides: [
      { k:'שער',      h:'מסכת תענית · דף ב',       t:'פרק ראשון - מאימתי' },
      { k:'איפה אנחנו',h:'פותחים את המסכת',        t:'מסכת תענית נפתחת בשאלה מתי מתחילים להזכיר את הגשם בתפילה - ומשם היא תיקח אותנו אל כל עולם התענית והתפילה על הגשמים.' },
      { k:'המשנה',    h:'מאימתי מזכירין גבורות גשמים?',
        t:'רבי אליעזר אומר: מיום טוב הראשון של חג.\nרבי יהושע אומר: מיום טוב האחרון של חג.' },
      { k:'השאלה',    h:'למה דווקא "גבורות"?',
        t:'הגמרא עוצרת על הלשון. למה המשנה קוראת לגשם "גבורות" ולא פשוט "גשמים"?' },
      { k:'תשובה',    h:'אמר רבי יוחנן: מפני שיורדין בגבורה',
        t:'הגשם אינו אירוע טבעי שגרתי. הוא ירידה של כוח מלמעלה - ולכן הלשון היא לשון גבורה.' },
      { k:'איפה בתפילה',h:'בברכת תחיית המתים',
        t:'הזכרת הגשם נקבעה דווקא בברכה השנייה של שמונה עשרה - ברכת תחיית המתים.' },
      { k:'למה שם',   h:'שלושה מפתחות',
        t:'הגמרא מלמדת ששלושה מפתחות לא נמסרו לשליח: מפתח של גשמים, מפתח של חיה, ומפתח של תחיית המתים.\nהגשם שייך לאותה משפחה - הוא החזרת החיים אל האדמה.' },
      { k:'לחשוב',    h:'הגשם כתחייה',
        t:'שדה יבש שנראה מת - ואחרי הגשם הוא ירוק. לכן הזכרת הגשם יושבת בדיוק בברכה שמדברת על החזרת החיים.' },
      { k:'',         h:'', t:'' },
      { k:'',         h:'', t:'' }
    ]
  },

  // מצגת מבוססת תמונות: מיוצאת מהמצגת המקורית. dir = תיקייה, n = מספר שקפים,
  // הקבצים ממוספרים 01.jpg, 02.jpg… כשיש deck, שדה slides לא בשימוש.
  'megila-1': {
    title: 'מתי קוראים את המגילה - ולמה?',
    deck: { dir:'slides/megila-1', n:12 },
    slides: [
      { k:'שער',      h:'מסכת מגילה · דף ב',       t:'פרק ראשון - מגילה נקראת' },
      { k:'איפה אנחנו',h:'פותחים את המסכת',        t:'המסכת נפתחת בשאלה שנראית טכנית - באיזה יום קוראים את המגילה - ומגלה מאחוריה תקנה שלמה של אנשי כנסת הגדולה.' },
      { k:'המשנה',    h:'מגילה נקראת באחד עשר, בשנים עשר, בשלושה עשר, בארבעה עשר, בחמישה עשר',
        t:'לא פחות ולא יותר. חמישה תאריכים אפשריים - וכל מקום לפי מה שהוא.' },
      { k:'השאלה',    h:'למה לא תאריך אחד לכולם?',
        t:'אם זה חג אחד, מדוע יש חמישה ימים שונים שבהם אפשר לקרוא?' },
      { k:'החלוקה',   h:'מוקפות חומה מול שאר המקומות',
        t:'כרכים המוקפין חומה מימות יהושע בן נון - קוראים בחמישה עשר.\nכפרים ועיירות גדולות - קוראים בארבעה עשר.' },
      { k:'החידוש',   h:'הכפרים מקדימין ליום הכניסה',
        t:'בני הכפרים הורשו להקדים ליום שני או חמישי - ימי הכניסה, שבהם היו מתאספים בעיר.' },
      { k:'למה',      h:'כדי שאיש לא יישאר בחוץ',
        t:'התקנה נבנתה סביב מי שקשה לו להגיע. במקום לדרוש מהכפרי לעזוב הכול ולבוא - הביאו את המגילה אל היום שבו הוא כבר נמצא בעיר.' },
      { k:'לחשוב',    h:'תקנה שמתכופפת אל האדם',
        t:'חז"ל לא ויתרו על קריאת המגילה, ולא ויתרו על בני הכפרים. הם שינו את התאריך כדי שכולם יהיו בפנים.' },
      { k:'',         h:'', t:'' },
      { k:'',         h:'', t:'' }
    ]
  }

};

/* ------------------------------------------------------------
   החידות — רב־ברירה, נבדקות לבד.
   ------------------------------------------------------------
   כל שבוע מחזיק **רשימה** של חידות, לא חידה בודדת: זה מה
   שמאפשר שהחידה השבועית הרגילה תהיה פריט ראשון, ולצידה עוד
   שאלות על אותו דף — בלי לשנות את מבנה הנתונים שוב. לרוב
   השבועות יש עדיין פריט אחד בלבד, ואז המסך מתנהג בדיוק כמו
   קודם: קפיצה ישירה לשאלה, בלי מסך בחירה מיותר.

   הפניה לפירוש לנוער (רשות): `seg` — מזהה הקטע בדף (או מספרו),
   ו-`yr: 1` — מציג לתלמיד כפתור אל הקטע הזה עם הפירוש לנוער פתוח.
   בלי `seg` מפורש אין כפתור — לא מנחשים קטע מנוסח השאלה. */
/* ריק מ-8.99.323: החידון הישן (תענית ומגילה, דף ב) הראה לתלמיד
   "לא נכון" על כל שאלה. החידון היחיד הוא זה שבתוך הדף. בלי
   רשומה כאן — אין כפתור חידון בשבוע ואין כפתור בסוף הדף. */
var QUIZ = {};

/* ============================================================
   שדה טקסט שנשאר בפוקוס גם כשהמסך מצטייר מחדש (8.99.615).
   ============================================================
   אחיאסף: "אני נכנס לתיבת טקסט, ופתאום זה מתאפס והסמן נעלם". הסיבה —
   נתונים שמגיעים ברקע מציירים את המסך מחדש (innerHTML), והשדה שהוקלד בו
   מוחלף בשדה חדש. כאן: כל שדה עם id שהיה בפוקוס והוחלף — השדה החדש באותו
   id מקבל את הפוקוס, ואם הוקלד בו — גם את מה שהוקלד ואת מקום הסמן.
   ============================================================ */
(function () {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  var F = null;
  function ok(el) {
    if (!el || !el.id || el.readOnly || el.disabled) return false;
    var t = (el.tagName || '').toLowerCase();
    if (t === 'textarea') return true;
    if (t !== 'input') return false;
    var ty = (el.type || 'text').toLowerCase();
    return ['text', 'search', 'number', 'tel', 'email', 'url', 'password', ''].indexOf(ty) >= 0;
  }
  document.addEventListener('focusin', function (e) {
    var el = e.target;
    F = ok(el) ? { el: el, id: el.id, dirty: false } : null;
  }, true);
  document.addEventListener('input', function (e) { if (F && e.target === F.el) F.dirty = true; }, true);
  var mo = new MutationObserver(function () {
    if (!F || document.contains(F.el)) return;
    var old = F.el, nu = document.getElementById(F.id);
    if (!nu || !ok(nu) || (nu.tagName !== old.tagName)) { F = null; return; }
    if (F.dirty) { try { nu.value = old.value; } catch (x) {} }
    var s = null;
    try { s = old.selectionStart; } catch (x) {}
    F.el = nu;
    try { nu.focus({ preventScroll: true }); } catch (x) { try { nu.focus(); } catch (y) {} }
    if (s != null) { try { nu.setSelectionRange(s, s); } catch (x) {} }
    else { try { var v = nu.value; nu.value = ''; nu.value = v; } catch (x) {} }  /* שדה מספר — הסמן לסוף */
  });
  function go() { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (x) {} }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

/* ============================================================
   תפריט נפתח (select) שנסגר מיד אחרי שנפתח (8.99.834, 20.12.2026)
   ============================================================
   אחיאסף: "אני לוחץ על השבוע 12 כדי שיפתח לי התפריט, הוא נפתח ומיד
   נסגר … רק בפעם הרביעית והחמישית הוא נפתח ולא נסגר. זה קורה בכל רחבי
   האפליקציה". אותה סיבה כמו השדה שלמעלה: נתונים שמגיעים ברקע מציירים
   את המסך מחדש (innerHTML), ה-select שהחלון שלו פתוח מוחלף ב-select
   חדש — והדפדפן סוגר את החלון של הישן. בכניסה למסך מגיעות כמה טעינות
   בזו אחר זו, ולכן כמה לחיצות נסגרות, עד שהטעינות נגמרות.
   שתי שכבות:
   1. `SelHold(el, fn, key)` — מסך שמצייר את עצמו מחדש שואל קודם אם יש
      בתוכו תפריט פתוח. אם כן — הציור ממתין, ורץ ברגע שהתפריט נסגר
      (בחירה, יציאה ממנו, או נגיעה במקום אחר). כך בניהול (admPane,
      renderAdmin, pplSet).
   2. רשת ביטחון לכל שאר המסכים: תפריט פתוח שהוחלף בכל זאת — אותו תפריט
      במסך החדש מקבל את הפוקוס ונפתח שוב (`showPicker`), אם זה קרה סמוך
      ללחיצה (הדפדפן מרשה לפתוח חלון רק סמוך לנגיעה של המשתמש).
   ============================================================ */
var SelHold = function () { return false; };
(function () {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  var S = null, Q = [], REOPEN_MS = 3000, HOLD_MS = 60000;
  function on(el) { return !!(el && document.documentElement.contains(el)); }
  function isSel(el) { return !!(el && el.tagName === 'SELECT' && !el.disabled && !el.multiple); }
  function sig(el) { try { return el.cloneNode(false).outerHTML; } catch (x) { return ''; } }
  function same(el) {
    var g = sig(el), all = document.getElementsByTagName('select'), out = [], i;
    for (i = 0; i < all.length; i++) if (sig(all[i]) === g) out.push(all[i]);
    return out;
  }
  function open(el) {
    var L = same(el);
    S = { el: el, at: Date.now(), id: el.id || '', sig: sig(el), idx: L.indexOf(el) };
  }
  function flush() {
    if (!Q.length) return;
    var q = Q; Q = [];
    setTimeout(function () {
      q.forEach(function (it) { try { it.fn(); } catch (x) { if (window.console) console.error(x); } });
    }, 0);
  }
  function close() { S = null; flush(); }
  /* נגיעה בכל מקום אחר — מה שהיה פתוח נסגר. נגיעה בתפריט — הוא נפתח כשהוא
     מקבל פוקוס (focusin), ולא בנגיעה עצמה: אצבע שנגעה בו בדרך לגלילה אינה
     פותחת אותו. נגיעה חוזרת בתפריט שכבר בפוקוס — פתיחה מחדש. */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target, s = t && t.closest ? t.closest('select') : null;
    if (isSel(s)) {
      if (S && S.el === s) S.at = Date.now();
      else if (document.activeElement === s) open(s);
      return;
    }
    if (S) close();
  }, true);
  document.addEventListener('focusin', function (e) {
    if (isSel(e.target) && (!S || S.el !== e.target)) open(e.target);
  }, true);
  /* פתיחה מהמקלדת (מחשב) — כמו נגיעה חוזרת. */
  document.addEventListener('keydown', function (e) { if (S && e.target === S.el) S.at = Date.now(); }, true);
  /* בחירה — לפני ה-onchange של התפריט עצמו (שלב הלכידה), כדי שהציור
     שהבחירה מבקשת לא ימתין לעצמו. */
  document.addEventListener('change', function (e) { if (S && e.target === S.el) close(); }, true);
  document.addEventListener('cancel', function (e) { if (S && e.target === S.el) close(); }, true);
  /* יציאה מהתפריט. תפריט שהוסר מהמסך אינו "יציאה" — בזה מטפל המשגיח. */
  document.addEventListener('focusout', function (e) {
    if (!S || e.target !== S.el) return;
    var el = S.el;
    setTimeout(function () { if (S && S.el === el && on(el) && document.activeElement !== el) close(); }, 0);
  }, true);
  SelHold = function (el, fn, key) {
    if (!S || !el || !fn || !on(S.el) || !el.contains(S.el)) return false;
    if (Date.now() - S.at > HOLD_MS) return false;
    key = key || fn;
    for (var i = 0; i < Q.length; i++) if (Q[i].key === key) { Q[i].fn = fn; return true; }
    Q.push({ key: key, fn: fn });
    return true;
  };
  var mo = new MutationObserver(function () {
    if (!S || on(S.el)) return;
    var nu = null;
    if (S.id) { nu = document.getElementById(S.id); if (nu && nu.tagName !== 'SELECT') nu = null; }
    if (!nu) {
      var L = [], all = document.getElementsByTagName('select'), i;
      for (i = 0; i < all.length; i++) if (sig(all[i]) === S.sig) L.push(all[i]);
      nu = L.length === 1 ? L[0] : (S.idx >= 0 && L[S.idx]) || null;
    }
    if (!isSel(nu)) { close(); return; }
    var fresh = Date.now() - S.at < REOPEN_MS;
    S.el = nu;
    try { nu.focus({ preventScroll: true }); } catch (x) { try { nu.focus(); } catch (y) {} }
    if (fresh && typeof nu.showPicker === 'function') { try { nu.showPicker(); } catch (x) {} }
  });
  function go() { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (x) {} }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

/* הודעת זכייה (8.99.710): הנוסח לפי המצב שהשרת החזיר בלחיצה (st: p/v/w) ולמי (to: s/c).
   הקישור — hagrala?ct= (נפתח בכל דפדפן). בלי קוד השובר בגוף ההודעה. */
function WmText(o, base) {
  var k = ({ c: 'wmC', d: 'wmD' }[o.to] || 'wmS') + ({ p: 1, v: 2, w: 3, r: 4 }[o.st] || 1);
  var v = { 'שם': o.first || String(o.name || '').split(/\s+/)[0], 'מלא': o.name || '', 'ישיבה': o.inst || '',
            'רכז': (o.co && o.co.n) || '', 'פרס': UI['przN_' + o.p] || o.p || '',
            'קישור': o.st === 'w' ? '' : String(base || '') + 'hagrala?ct=' + o.ct };
  var t = String(UI[k] || '');
  for (var x in v) t = t.split('{' + x + '}').join(v[x]);
  var f = String(UI.wmFrom || '').trim();  /* שורת השולח (8.99.712) */
  return f && t ? t + '\n\n' + f : t;
}
