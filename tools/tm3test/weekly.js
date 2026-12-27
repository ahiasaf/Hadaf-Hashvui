/* שלוש דקות לפחות - ההגרלה השבועית (27.12): מי שלמד 5 ימים. Apps Script האמיתי ב-VM מול גיליונות בזיכרון.
   node tools/tm3test/weekly.js */
var assert = require('assert'), fs = require('fs'), path = require('path');
var W = require('../snaptest/mock.js').makeWorld(), C = W.ctx;
var now = Date.parse('2026-12-27T10:00:00+02:00'), count = 0, PUSH = [], FAIL = null;
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; C.Date = Clock;
function at(s) { now = Date.parse(s); }
function get(q) { return JSON.parse(C.doGet({ parameter:q }).t); }
function post(p) { return JSON.parse(C.doPost({ postData:{ contents:JSON.stringify(p) }, parameter:{} }).t); }
function ok(a, b, label) { assert.deepStrictEqual(JSON.parse(JSON.stringify(a === undefined ? null : a)), JSON.parse(JSON.stringify(b === undefined ? null : b)), label); count++; console.log('ok ' + label); }
C.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var DATA = fs.readFileSync(path.join(__dirname, '..', '..', 'data.js'), 'utf8');
C.UrlFetchApp.fetch = function () { return { getResponseCode: function () { return 200; }, getContentText: function () { return DATA; } }; };
C.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt) {
  PUSH.push({ t:t, b:b, who:who, link:link, role:role, flt:flt });
  return FAIL && FAIL(who) ? { status:'error', code:500, message:'boom' } : { status:'ok' };
};
function learner(id, inst) {
  return post({ action:'row', tab:'לומדים', cols:JSON.stringify([['מזהה',id], ['שם','בדיקה'], ['משפחה',id],
    ['קוד ישיבה',inst], ['ישיבה','ישיבת ' + inst], ['תפקיד','תלמיד']]) });
}
function learn(id, day) { at(day + 'T16:00:00+02:00'); return post({ action:'threemin', camp:'tm3-open', day:day, id:id, dev:id }).status; }
function learnDays(id, days) { return days.map(function (d) { return learn(id, d); }); }
function weeklies() {
  var T = C.rafRead_(), out = [];
  for (var r = 1; r < T.rows.length; r++) if (C.tm3wRow_(T, r)) out.push({ rid:T.c(r, 'מזהה הגרלה'), win:T.c(r, 'זוכה'), st:T.c(r, 'סטטוס'), n:T.c(r, 'זכאים') });
  return out;
}
function due() { return C.tm3wDue_(); }
var wins = function () { return PUSH.filter(function (p) { return p.who === 'הגרלה'; }); };
var alerts = function () { return PUSH.filter(function (p) { return p.role === 'רכז'; }); };

W.props.FEAT_OPEN = JSON.stringify({ tm3:'all' });
['STESTAAA','STESTBBB','STESTCCC'].forEach(function (id) { learner(id, 'nertamid'); });

/* המועד */
ok(C.tm3wCfg_(), { dow:0, h:20 }, 'ברירת מחדל: ראשון 20:00');
ok(C.tm3wNext_(Date.parse('2026-12-29T12:00:00+02:00')), '2027-01-03', 'ההגרלה הבאה - ביום ראשון');
ok(C.tm3wAt_('2027-01-03'), Date.parse('2027-01-03T20:00:00+02:00'), '20:00 שעון ישראל');
var wk = C.tm3wWeek_(Date.parse('2027-01-03T20:00:00+02:00'));
ok([wk[0].d, wk[6].d], ['2026-12-27', '2027-01-02'], 'ראשון בערב - מגרילים על השבוע שנגמר');
ok(C.tm3wWeek_(Date.parse('2027-01-02T21:30:00+02:00'))[0].d, '2026-12-27', 'מוצאי שבת - על השבוע שנגמר עכשיו');
ok(C.tm3wWeek_(Date.parse('2027-01-01T10:00:00+02:00'))[0].d, '2026-12-20', 'שישי בבוקר - השבוע הקודם');

/* שבוע 27.12-2.1: א׳ חמישה ימים, ב׳ ארבעה, ג׳ חמישה כולל מוצאי שבת */
ok(learnDays('STESTAAA', ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31']), ['ok','ok','ok','ok','ok'], 'א׳ למד 5 ימים');
learnDays('STESTBBB', ['2026-12-27','2026-12-28','2026-12-29','2026-12-30']);
learnDays('STESTCCC', ['2026-12-28','2026-12-29','2026-12-30','2026-12-31']);
at('2027-01-02T21:00:00+02:00'); post({ action:'threemin', camp:'tm3-open', day:'2027-01-02', id:'STESTCCC', dev:'STESTCCC' });

/* כבוי */
at('2027-01-02T22:00:00+02:00');
var dry = get({ threemin:'weekly', key:'k', op:'dry' });
ok([dry.status, dry.n, dry.n5], ['ok', 2, 2], 'בדיקה בלי הגרלה: שניים הגיעו ל-5 (ב׳ עם 4 - בחוץ)');
at('2027-01-03T20:05:00+02:00');
ok(due(), null, 'כבוי - אין הגרלה');
ok(get({ threemin:'weekly', key:'k' }).on, 0, 'הניהול: כבויה');
ok(get({ threemin:'weekly', key:'nope', op:'set', on:'1' }).status, 'denied', 'רק עם מפתח הניהול');
ok([weeklies().length, PUSH.length], [0, 0], 'לא נכתב ולא נשלח');

/* הגדרת מועד */
ok(get({ threemin:'weekly', key:'k', op:'cfg', dow:'5', h:'14' }).status, 'error', 'שישי אחרי 12:00 - לא');
ok(get({ threemin:'weekly', key:'k', op:'cfg', dow:'6', h:'19' }).status, 'error', 'שבת לפני 21:00 - לא');
var cf = get({ threemin:'weekly', key:'k', op:'cfg', dow:'0', h:'21' });
ok([cf.status, cf.dow, cf.h], ['ok', 0, 21], 'ראשון 21:00');
ok(get({ threemin:'weekly', key:'k', op:'cfg', dow:'0', h:'20' }).h, 20, 'וחזרה ל-20:00');

/* דולקת */
ok(get({ threemin:'weekly', key:'k', op:'set', on:'1' }).on, 1, 'הדלקה מהניהול');
at('2027-01-03T19:59:00+02:00'); ok(due(), null, 'לפני המועד - לא');
at('2027-01-03T20:00:40+02:00');
var r1 = due();
ok([r1.status, r1.st], ['ok', 'won'], 'ראשון 20:00 - הוגרל');
var w1 = weeklies()[0];
ok([w1.st, w1.n, /^W20261227-/.test(w1.rid), ['STESTAAA','STESTCCC'].indexOf(w1.win) >= 0], ['פורסם', '2', true, true], 'זוכה מבין השניים, שורה שפורסמה');
ok([wins().length, wins()[0].t, wins()[0].b, wins()[0].link, JSON.parse(wins()[0].flt).ids], [1, 'זכית בהגרלה השבועית!', 'לחץ כאן לבחירת פרס', 'hagrala', [w1.win]], 'התראה לזוכה בלבד, בנוסח השבועי');
at('2027-01-03T21:00:00+02:00'); ok(due(), null, 'פעם אחת בשבוע');
ok(C.tm3dElig_(Date.parse('2027-01-03T00:00:00+02:00'), Date.parse('2027-01-03T23:00:00+02:00'), false).L.length >= 0, true, 'ההגרלה היומית לא נשברת');
ok(Object.keys(C.rafGenWon_(C.rafRead_(), String(C.progWeek_()))), [], 'ההגרלה הכללית לא רואה את הזוכה השבועי');

/* השבוע הבא: שני הזוכים הפוטנציאליים שוב 5, הזוכה מוחרג (30 יום) */
var other = w1.win === 'STESTAAA' ? 'STESTCCC' : 'STESTAAA';
learnDays('STESTAAA', ['2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07']);
learnDays('STESTCCC', ['2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07']);
at('2027-01-10T20:01:00+02:00'); ok(due().st, 'won', 'שבוע שני - הוגרל');
ok(weeklies()[1].win, other, 'מי שזכה בשבוע שעבר בחוץ - השני זכה');

/* שבוע שלישי: רק הזוכה הראשון - אין משתתפים */
learnDays(w1.win, ['2027-01-10','2027-01-11','2027-01-12','2027-01-13','2027-01-14']);
at('2027-01-17T20:01:00+02:00'); ok(due().st, 'none', 'רק מי שזכה ב-30 יום - לא הוגרל');
ok(weeklies().length, 2, 'בלי שורה בשבוע בלי משתתפים');

/* התראה לזוכה שנכשלה - התראה לאחיאסף */
learnDays('STESTBBB', ['2027-01-17','2027-01-18','2027-01-19','2027-01-20','2027-01-21']);
var a0 = alerts().length;
FAIL = function (who) { return who === 'הגרלה'; };
at('2027-01-24T20:01:00+02:00'); ok(due().status, 'pushfail', 'ההתראה לזוכה נכשלה');
ok([alerts().length - a0, /הגרלה שבועית: ההתראה לזוכה לא נשלחה/.test(alerts()[alerts().length - 1].t)], [1, true], 'אחיאסף קיבל התראה');
at('2027-01-24T20:40:00+02:00'); ok(due(), null, 'לא מגרילים שוב');
FAIL = null;

/* הגרלה שנכשלה - התראה ונסיון חוזר */
learnDays('STESTBBB', ['2027-01-24','2027-01-25','2027-01-26','2027-01-27','2027-01-28']);
var keep = C.rafPpl_; C.rafPpl_ = function () { throw new Error('sheet down'); };
at('2027-01-31T20:01:00+02:00'); ok(due().status, 'error', 'ההגרלה נכשלה');
ok(/ההגרלה השבועית נכשלה/.test(alerts()[alerts().length - 1].t), true, 'התראה על הכישלון');
var na = alerts().length;
at('2027-01-31T20:30:00+02:00'); ok(due().status, 'error', 'נסיון שני נכשל');
ok(alerts().length, na, 'בלי התראה כפולה');
C.rafPpl_ = keep;
at('2027-01-31T21:00:00+02:00'); ok(due().st, 'none', 'בנסיון הבא - רץ (ב׳ זכה לפני שבוע - בחוץ)');

/* בחירת פרס - כמו בהגרלה היומית */
var rid = weeklies()[0].rid;
var vp = get({ raffle:'vpick', id:w1.win, rid:rid, p:C.RAF_PRIZES[0] });
ok(vp.status, 'ok', 'הזוכה השבועי בוחר פרס');

/* הניהול */
var st = get({ threemin:'weekly', key:'k' });
ok([st.on, st.dow, st.h, st.weeks[st.weeks.length - 1].w, st.weeks[st.weeks.length - 1].win.name.indexOf('בדיקה') === 0], [1, 0, 20, '2026-12-27', true], 'הניהול: השבועות, הראשון למטה');
ok(get({ threemin:'weekly', key:'k', op:'set', on:'0' }).on, 0, 'כיבוי');
console.log(count + ' weekly checks passed');
