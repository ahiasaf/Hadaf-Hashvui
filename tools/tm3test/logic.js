/* שלוש דקות לפחות - שיוך בהחלפת חשבון, בלי דפדפן.
   learned.js ו-three-min.js האמיתיים רצים ב-VM (חלון, אחסון מקומי, רשת ושעון מדומים)
   מול apps-script.gs האמיתי ב-VM ומול גיליון בזיכרון. כל "עמוד" הוא הקשר חדש
   שחולק את אותו אחסון מקומי - כמו מעבר בין עמוד הבית לדף האינטראקטיבי באותו דפדפן.
   משלים את switch.js (שדורש כרום) ובודק את אותם תרחישים, ועוד: מבצע כבוי, מכשיר
   שאינו תלמיד, חידון פתוח וחלון ברקע.
   node tools/tm3test/logic.js */
var assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
var W = require('../snaptest/mock.js').makeWorld(), S = W.ctx, ROOT = path.resolve(__dirname, '..', '..');
var now = Date.parse('2026-12-22T15:00:00+02:00'), count = 0;
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; S.Date = Clock;
function ok(v, label) { assert.ok(v, label); count++; console.log('ok ' + label); }

var cfg = { on:true, id:'tm3-preview', insts:['nertamid'], from:'2026-12-20', to:'2027-01-02' };
var person = { id:'STHREEMIN001', first:'תלמיד', last:'בדיקה', role:'kid', inst:'nertamid', instName:'ישיבת הדגמה', way:'solo', grade:'ז׳', klass:'1' };
var A = Object.assign({}, person, { id:'STHREEMINA01', first:'פלוני' }), B = Object.assign({}, person, { id:'STHREEMINB01', first:'אלמוני' });
var D = ['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
var SRC = ['data.js', 'learned.js', 'three-min.js'].map(function (f) { return [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]; });

/* ---------- השרת ---------- */
var down = false, hold = false, holdStatus = false, held = [], missReply = false, posts = [], gets = [], writes = 0;
function roster() {
  var sh = W.priv.insertSheet('לומדים');
  sh.appendRow(['מזהה','שם','משפחה','קוד ישיבה','תפקיד','בדיקה','ערוץ', S.ALIAS_COL]);
  /* לא' יש מזהה ישן שאוחד לשורה שלו (נבדק בסוף). */
  sh.appendRow([A.id, A.first, A.last, A.inst, 'תלמיד', '', '', 'STHREEMINA00']);
  sh.appendRow([B.id, B.first, B.last, B.inst, 'תלמיד', '', '', '']);
}
function rowsOf() {
  var sh = W.priv.getSheetByName(S.TM3_TAB_);
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().map(function (r) { return r[2] + '|' + r[1]; }).sort() : [];
}
function qs(u) { var q = {}; new URL(u, 'http://localhost').searchParams.forEach(function (v, k) { q[k] = v; }); return q; }

/* ---------- הדפדפן המדומה ---------- */
var store = {};
var localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem: function (k, v) { store[k] = String(v); },
  removeItem: function (k) { delete store[k]; },
  key: function (i) { return Object.keys(store)[i] || null; },
  get length() { return Object.keys(store).length; }
};
var timers = [], tid = 0, later = [];
function tick1() { return new Promise(function (r) { setImmediate(r); }); }
async function flush() {
  for (var i = 0; i < 30; i++) {
    var l = later; later = [];
    l.forEach(function (f) { f(); });
    await tick1();
  }
}
function page(kind, gate, eligible) {
  var listeners = {}, docL = {}, mine = [];
  var C = { console:console, Date:Clock, JSON:JSON, Math:Math, URL:URL, localStorage:localStorage,
    sessionStorage:{ getItem:function () { return null; }, setItem:function () {}, removeItem:function () {} } };
  C.window = C; C.self = C;
  C.navigator = { get onLine() { return !down; }, userAgent:'node' };
  C.location = { href:'http://localhost/join?inst=nertamid', search:'?inst=nertamid', pathname:'/join', hostname:'localhost' };
  function add(fn, ms, every) { var t = { id:++tid, at:now + ms, fn:fn, every:every ? ms : 0, page:mine }; timers.push(t); mine.push(t.id); return t.id; }
  function clear(id) { timers = timers.filter(function (t) { return t.id !== id; }); }
  C.setTimeout = function (fn, ms) { return add(fn, ms || 0, false); };
  C.setInterval = function (fn, ms) { return add(fn, ms, true); };
  C.clearTimeout = clear; C.clearInterval = clear;
  C.addEventListener = function (k, f) { (listeners[k] = listeners[k] || []).push(f); };
  C.removeEventListener = function () {};
  C.dispatch = function (k) { (listeners[k] || []).forEach(function (f) { f({ type:k }); }); };
  var head = { appendChild: function (sc) {
    sc.parentNode = head;
    later.push(function () {
      if (down) { sc.onerror && sc.onerror(); return; }
      var q = qs(sc.src), res = S.doGet({ parameter:q });
      gets.push(q);
      var run = function () { try { vm.runInContext(res.t, C); } catch (e) { sc.onerror && sc.onerror(); } };
      if ((hold && q.idFor) || (holdStatus && q.threemin === 'status')) held.push(run); else run();
    });
  }, removeChild: function () {} };
  C.document = { hidden:false, hasFocus:function () { return true; }, head:head,
    createElement: function () { return {}; },
    addEventListener: function (k, f) { (docL[k] = docL[k] || []).push(f); },
    querySelector: function () { return null; }, getElementById: function () { return null; } };
  C.fetch = function (url, o) {
    return new C.Promise(function (res, rej) {
      later.push(function () {
        if (down) { rej(new Error('offline')); return; }
        var body = o && o.body || '', p = JSON.parse(body), r = S.doPost({ postData:{ contents:body }, parameter:qs(url) });
        if (p.action === 'threemin') posts.push(p.id + '|' + p.day);
        else writes++;
        if (p.action === 'threemin' && missReply) { missReply = false; rej(new Error('lost')); return; }
        var reply = function () { res({ ok:true, json:function () { return C.Promise.resolve(JSON.parse(r.t)); } }); };
        if (hold) held.push(reply); else reply();
      });
    });
  };
  vm.createContext(C);
  C.Promise = vm.runInContext('Promise', C);
  SRC.forEach(function (s) { vm.runInContext(s[1], C, { filename:s[0] }); });
  /* חלון ההכרזה דורש DOM אמיתי - נבדק בדפדפן, לא כאן. */
  C.UI.tm3PopH = '';
  var host = { hidden:true, innerHTML:'', querySelector:function () { return {}; } };
  if (kind === 'home') C.TM3.home(host, gate || function () { return true; }, function () {}, function () { return { has:false, done:false }; });
  else if (kind === 'study') C.TM3.study(gate || function () { return true; }, eligible || function () { return true; });
  return { C:C, host:host, close:function () { timers = timers.filter(function (t) { return t.page !== mine; }); } };
}
async function advance(ms) {
  var end = now + ms;
  while (now < end) {
    now = Math.min(end, now + 1000);
    var due = timers.filter(function (t) { return t.at <= now; });
    due.forEach(function (t) {
      if (t.every) t.at = now + t.every; else timers = timers.filter(function (x) { return x !== t; });
      t.fn();
    });
    await flush();
  }
}
async function release() { var h = held; held = []; hold = false; h.forEach(function (f) { f(); }); await flush(); }
function as(p) {
  store['df:me'] = JSON.stringify(p); store['df:who-id'] = JSON.stringify(p.id);
  store['df:id-ok'] = JSON.stringify({ id:p.id, at:now });
}
function LGet(k, d) { var v = localStorage.getItem('df:' + k); return v === null ? d : JSON.parse(v); }
function kk(id, d) { return 'tm3:' + cfg.id + ':' + id + ':' + d; }
function ent(id, d) { return LGet(kk(id, d), { ms:0, sent:false }); }
function pend() { return LGet('tm3-pend', []); }
var cur = null;
async function home() { if (cur) cur.close(); cur = page('home'); await flush(); await advance(1000); return cur; }
async function learn3() {
  await home(); ok(!cur.host.hidden && /tm3-card/.test(cur.host.innerHTML), '  (כרטיס מוצג לפני הלימוד)');
  cur.close(); cur = page('study'); await flush();
  await advance(190000);
  cur.close(); cur = null;
}
function card() { return cur ? cur.host.innerHTML : ''; }

async function main() {
  roster();

  /* 0. כבוי: אין כרטיס, אין מדידה ואין כתיבה */
  as(A);
  await home();
  ok(cur.host.hidden && !cur.host.innerHTML, 'כבוי (אין הגדרה בשרת): אין כרטיס');
  cur.close(); cur = page('study'); await flush(); await advance(240000); cur.close(); cur = null;
  ok(!Object.keys(store).some(function (k) { return /^df:tm3:/.test(k); }) && !pend().length, 'כבוי: ארבע דקות בדף - אין רשומת זמן ואין תור');
  ok(posts.length === 0 && !W.priv.getSheetByName(S.TM3_TAB_), 'כבוי: אין שליחה ואין לשונית בגיליון');
  W.props.TM3_CAMPAIGN = JSON.stringify(Object.assign({}, cfg, { on:false }));
  await home(); ok(cur.host.hidden, 'on:false - אין כרטיס');
  W.props.TM3_CAMPAIGN = JSON.stringify(Object.assign({}, cfg, { insts:['givat'] }));
  store['df:tm3-cfg'] = 'null';
  await home(); ok(cur.host.hidden, 'מבצע פעיל בישיבה אחרת - אין כרטיס לתלמיד מנר תמיד');
  cur.close(); cur = page('study'); await flush(); await advance(200000); cur.close(); cur = null;
  ok(!Object.keys(store).some(function (k) { return /^df:tm3:/.test(k); }) && posts.length === 0, 'ישיבה שאינה ברשימה - אין מדידה ואין שליחה');

  /* מכאן - פעיל */
  W.props.TM3_CAMPAIGN = JSON.stringify(cfg); store['df:tm3-cfg'] = 'null';
  await home();
  ok(!cur.host.hidden && (/tm3-home/.test(card()) && !/tm3-full[^"]*tm3-now/.test(card())), 'פעיל: הכרטיס מוצג, היום עוד לא הושלם');

  /* לא נספר: הורה/צוות (gate), חידון פתוח (eligible), חלון ברקע */
  cur.close(); cur = page('study', function () { return false; }); await flush(); await advance(200000); cur.close(); cur = null;
  ok(ent(A.id, D[2]).ms === 0, 'מכשיר שאינו תלמיד (הורה/צוות/הדגמה) - לא נמדד');
  cur = page('study', null, function () { return false; }); await flush(); await advance(200000); cur.close(); cur = null;
  ok(ent(A.id, D[2]).ms === 0, 'חידון או מסך סיום פתוחים - לא נמדד');
  cur = page('study'); cur.C.document.hidden = true; await flush(); await advance(200000); cur.close(); cur = null;
  ok(ent(A.id, D[2]).ms === 0, 'הדף ברקע - לא נמדד');
  var open = false;
  cur = page('study', null, function () { return open; }); await flush(); await advance(301000);
  open = true; await advance(200000); cur.close(); cur = null;
  ok(ent(A.id, D[2]).ms === 0, 'אחרי 5 דקות בלי שום נגיעה - לא נמדד');

  /* 1. א' משלים בלי רשת; עוברים לב' וחוזרים לרשת */
  down = true;
  await learn3();
  ok(ent(A.id, D[2]).ms === 180000 && !rowsOf().length, "א' השלים בלי רשת - נשמר במכשיר בלבד");
  var q = pend();
  ok(q.length === 1 && q[0].o === A.id, "הרשומה בתור שייכת לא'");
  as(B); down = false;
  await home(); await advance(60000);
  ok(!rowsOf().length && posts.length === 0, "ב' מחובר עם רשת: שום דבר לא נשלח ולא נרשם");
  ok((/tm3-home/.test(card()) && !/tm3-full[^"]*tm3-now/.test(card())), "הכרטיס של ב' בלי היום של א' (0/5)");
  ok(ent(B.id, D[2]).ms === 0 && pend().length === 1, "אין לב' זמן או השלמה של א', והרשומה של א' עדיין ממתינה");

  /* 2. חוזרים לא': נקלט פעם אחת, גם כשהתשובה אבדה ואחרי ניסיון חוזר */
  as(A); missReply = true;
  await home();
  ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2]]), "חזרה לא': נכתב לגיליון הפרטי על שם א' (התשובה אבדה)");
  await home(); await advance(60000);
  ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2]]) && !pend().length && ent(A.id, D[2]).sent === true,
    'אחרי ניסיון חוזר - שורה אחת בלבד, התור ריק והיום מסומן כנשלח');
  ok(/tm3-full[^"]*tm3-now/.test(card()), "הכרטיס של א': 1/5");

  /* 3. בכיוון ההפוך: ב' משלים בלי רשת, עוברים לא' */
  down = true; as(B);
  await learn3();
  as(A); down = false; posts = [];
  await home(); await advance(60000);
  ok(posts.length === 0 && rowsOf().length === 1, "א' מחובר: ההשלמה של ב' לא נשלחה ולא נרשמה על שם א'");
  ok(/tm3-full[^"]*tm3-now/.test(card()), "הכרטיס של א' נשאר 1/5 (רק היום שלו)");
  as(B);
  await home(); await advance(60000);
  ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2], B.id + '|' + D[2]].sort()) && ent(B.id, D[2]).sent === true,
    "חזרה לב': נכתב על שם ב' בלבד");

  /* 4. שניהם ממתינים באותו יום, ותשובה שמגיעה אחרי החלפת חשבון */
  now = Date.parse('2026-12-23T16:00:00+02:00');
  down = true;
  as(B); await learn3();
  as(A); await learn3();
  q = pend();
  ok(q.length === 2 && q.map(function (x) { return x.o; }).sort().join() === [A.id, B.id].sort().join() && q.every(function (x) { return x.d === D[3]; }),
    'שתי השלמות באותו יום ממתינות במקביל, כל אחת עם הבעלים שלה');
  await home();
  hold = true; posts = []; down = false;
  cur.C.dispatch('online'); await flush();
  ok(posts.join() === A.id + '|' + D[3], "חזרה לרשת: יצאה בקשה אחת, על שם א' (" + posts.join() + ')');
  as(B); await release();
  ok(ent(A.id, D[3]).sent === true && ent(B.id, D[3]).ms === 180000 && posts[1] !== A.id + '|' + D[3],
    "התשובה הגיעה אחרי המעבר לב': סימנה את א' בלבד, והזמן של ב' לא נגע (" + posts.join() + ')');
  await home(); await advance(60000);
  ok(posts.join() === [A.id + '|' + D[3], B.id + '|' + D[3]].join() && !pend().length,
    "אחר כך ב' (המחובר) שלח רק את שלו, והתור ריק (" + posts.join() + ')');
  ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2], A.id + '|' + D[3], B.id + '|' + D[2], B.id + '|' + D[3]].sort()),
    'בגיליון הפרטי: בדיוק יום אחד לכל תלמיד בכל יום, כל אחד על שמו');

  /* 5. תור ישן בלי בעלים */
  posts = [];
  store['df:tm3-pend'] = JSON.stringify([{ c:cfg.id, d:D[3], b:Date.parse('2026-12-24T00:00:00+02:00') }]);
  await home(); await advance(60000);
  ok(posts.length === 0 && !pend().length, 'רשומה ישנה בלי בעלים נמחקת ואינה נשלחת');

  /* 6. מזהה שאוחד - רק דרך idFor של השרת, ותשובה שמגיעה אחרי החלפה */
  var OLD = 'STHREEMINA00', A0 = Object.assign({}, A, { id:OLD });
  now = Date.parse('2026-12-24T16:00:00+02:00');
  down = true; as(A0); await learn3();
  q = pend(); ok(q.length === 1 && q[0].o === OLD, 'השלמה בלי רשת תחת המזהה הישן');
  /* עמוד בלי המבצע (למשל מסך אחר) - רק learned.js, כדי שהתור לא יישלח באמצע. */
  down = false; hold = true; posts = [];
  if (cur) cur.close(); cur = page('none');
  store['df:id-ok'] = 'null'; cur.C.LSyncId(true); await flush();
  ok(held.length >= 1, 'בקשת האיחוד יצאה ומחכה לתשובה');
  as(B); await release(); await advance(5000);
  ok(LGet('me').id === B.id && pend()[0].o === OLD && ent(B.id, D[4]).ms === 0,
    "תשובת האיחוד הגיעה אחרי המעבר לב': ב' לא הוחלף ולא קיבל את התור או את הזמן");
  as(A0);
  cur.close(); cur = page('none');
  var after = 0;
  store['df:id-ok'] = 'null'; cur.C.LSyncId(true, function () { after++; }); await flush(); await advance(3000);
  q = pend();
  ok(LGet('me').id === A.id && after === 1, 'החלפה רגילה (בלי מעבר באמצע): המזהה שהשרת החזיר נקלט והמשך הפעולה רץ');
  ok(q.length === 1 && q[0].o === A.id && ent(A.id, D[4]).ms === 180000 && ent(OLD, D[4]).ms === 0,
    "השרת אישר את האיחוד: הזמן והתור עברו למזהה של א'");
  await home(); await advance(60000);
  var rs = rowsOf();
  ok(rs.indexOf(A.id + '|' + D[4]) >= 0 && rs.length === 5 && rs.every(function (r) { return r.indexOf(OLD) < 0; }), "נקלט פעם אחת על שם א'");

  /* 7. כיבוי באמצע: השרת עונה "כבוי" - התור נמחק, הכרטיס יורד, אין עוד כתיבה */
  now = Date.parse('2026-12-25T10:00:00+02:00');
  down = true; as(A); await learn3(); down = false;
  delete W.props.TM3_CAMPAIGN; posts = [];
  await home(); await advance(60000);
  ok(rowsOf().length === 5 && !pend().length, 'כובה באמצע: ההשלמה הממתינה לא נרשמה והתור נמחק');
  await advance(3700000);
  ok(cur.host.hidden, 'כובה באמצע: הכרטיס יורד');
  cur.close(); cur = page('study'); await flush(); await advance(200000); cur.close(); cur = null;
  ok(!pend().length && posts.length <= 1 && rowsOf().length === 5, 'כובה באמצע: אין מדידה חדשה ואין כתיבה');

  /* 8. פיצ'רים בבדיקה (feat.js, 21.12): פתוח רק לתלמיד הבדיקה, ואז לכולם */
  function G(q) { return JSON.parse(S.doGet({ parameter:q }).t); }
  function rowsCamp(c) { return rowsOf().length ? W.priv.getSheetByName(S.TM3_TAB_).getRange(2, 1, W.priv.getSheetByName(S.TM3_TAB_).getLastRow() - 1, 3).getDisplayValues().filter(function (r) { return r[0] === c; }).map(function (r) { return r[2] + '|' + r[1]; }) : []; }
  now = Date.parse('2026-12-27T10:00:00+02:00'); posts = [];
  ok(G({ feat:'list', me:A.id }).me === false && G({ feat:'tester', id:A.id, on:'1' }).status === 'denied' &&
    G({ feat:'set', f:'tm3', to:'all' }).status === 'denied', 'פיצרים: בלי מפתח הניהול אין שינוי');
  ok(G({ feat:'tester', key:'k', id:'SNOSUCHKID01', on:'1' }).status === 'notfound', 'פיצרים: תלמיד שאינו ברשימה לא נרשם כבודק');
  ok(G({ feat:'tester', key:'k', id:A.id, on:'1' }).me === true && G({ feat:'list', me:A.id }).me === true &&
    G({ feat:'list', me:'STHREEMINA00' }).me === true && G({ feat:'list', me:B.id }).me === false, "א' נרשם כתלמיד בדיקה (גם במזהה שאוחד); ב' לא");
  ok(G({ threemin:'status', me:A.id }).only === A.id && G({ threemin:'status', me:B.id }).off === true, 'רק אצלי: השרת פותח רק לא\'');
  as(B); await home();
  ok(cur.host.hidden, "ב' באותו מכשיר: אין כרטיס");
  cur.close(); cur = page('study'); await flush(); await advance(200000); cur.close(); cur = null;
  ok(ent(B.id, '2026-12-27').ms === 0 && posts.length === 0, "ב': אין מדידה ואין שליחה");
  ok(JSON.parse(S.doPost({ postData:{ contents:JSON.stringify({ action:'threemin', camp:'tm3-self', day:'2026-12-27', id:B.id, dev:B.id }) }, parameter:{} }).t).status === 'off',
    "ב' ששולח בעצמו בשם המבצע של הבדיקה - נדחה");
  as(A); await home();
  ok(!cur.host.hidden && (/tm3-home/.test(card()) && !/tm3-full[^"]*tm3-now/.test(card())), "א' (תלמיד הבדיקה) באותו מכשיר: הכרטיס מופיע מיד אחרי ההחלפה");
  cur.close(); cur = page('study'); await flush(); await advance(190000); cur.close(); cur = null;
  await home(); await advance(30000);
  ok(JSON.stringify(rowsCamp('tm3-self')) === JSON.stringify([A.id + '|2026-12-27']) && /tm3-full[^"]*tm3-now/.test(card()),
    "א' השלים: נרשם פעם אחת, בשם הבדיקה, והכרטיס 1/5");
  var ad = G({ threemin:'admin', key:'k', me:A.id });
  ok(ad.state === 'self' && ad.total === 1 && G({ threemin:'admin', key:'k', me:B.id }).state === 'off', 'ניהול: "פעיל רק אצלך" ומספר אחד; ממכשיר אחר - כבוי');
  /* פתיחה לכולם */
  ok(G({ feat:'set', key:'k', f:'tm3', to:'all' }).to === 'all' && G({ feat:'list' }).all.join() === 'tm3', 'פתיחה לכולם נשמרה ונקראת חזרה');
  as(B); store['df:tm3-cfg'] = 'null'; await home();
  ok(!cur.host.hidden, "אחרי הפתיחה לכולם: ב' רואה את הכרטיס");
  cur.close(); cur = page('study'); await flush(); await advance(190000); cur.close(); cur = null;
  await home(); await advance(30000);
  ok(JSON.stringify(rowsCamp('tm3-open')) === JSON.stringify([B.id + '|2026-12-27']), "ב' השלים: נרשם בשם 'פתוח לכולם'");
  ok(G({ threemin:'admin', key:'k', me:B.id }).state === 'open', 'ניהול: פתוח לכולם');
  /* הדקות של היום (29.12, המודעה היומית): אחרי ההשלמה - כל חמש דקות, וביציאה מהדף - כל עלייה. */
  var minRows = function () {
    var sh = W.priv.getSheetByName(S.TM3M_TAB_);
    return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().map(function (r) { return r[2] + '|' + r[1].replace(/^'/, '') + '|' + r[3]; }) : [];
  };
  cur.close(); cur = page('study'); await flush(); await advance(130000);
  ok(minRows().length === 1 && minRows()[0] === B.id + '|2026-12-27|5', "ב' הגיע ל-5 דקות היום: שורה אחת עם 5");
  await advance(60000); cur.C.dispatch('pagehide'); await flush();
  ok(minRows().length === 2 && minRows()[1] === B.id + '|2026-12-27|6', 'ביציאה מהדף - 6');
  cur.C.dispatch('pagehide'); await flush();
  ok(minRows().length === 2, 'בלי עלייה - בלי שליחה');
  cur.close(); cur = null;
  /* החזרה רק אצלי, וכיבוי הבודק */
  ok(G({ feat:'set', key:'k', f:'tm3', to:'me' }).to === 'me' && G({ threemin:'status', me:B.id }).off === true &&
    G({ threemin:'status', me:A.id }).only === A.id, 'החזרה רק אצלי: לב\' כבוי, לא\' פתוח');
  store['df:tm3-cfg'] = 'null'; await home(); ok(cur.host.hidden, "ב' אחרי ההחזרה: הכרטיס יורד");
  ok(G({ feat:'tester', key:'k', id:A.id, on:'0' }).me === false && G({ threemin:'status', me:A.id }).off === true, 'הסרת תלמיד הבדיקה: כבוי גם לו');
  /* מרוץ (21.12, אצל אחיאסף): הבית שאל "כבוי" לפני שהרישום הגיע. אחרי refresh התשובה הישנה נזרקת. */
  as(A); store['df:tm3-cfg'] = 'null'; holdStatus = true;
  if (cur) cur.close(); cur = page('home'); await flush();
  var stale = held; held = [];
  G({ feat:'tester', key:'k', id:A.id, on:'1' });
  holdStatus = false; cur.C.TM3.refresh(); await flush();
  stale.forEach(function (f) { f(); }); await flush(); await advance(2000);
  ok(!cur.host.hidden && LGet('tm3-cfg').only === A.id, 'תשובת "כבוי" שיצאה לפני הרישום נזרקת, והכרטיס מופיע');
  G({ feat:'tester', key:'k', id:A.id, on:'0' });

  console.log(count + ' logic checks passed');
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
