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

W.props.FEAT_OPEN = JSON.stringify({});
['STESTAAA','STESTBBB','STESTCCC','STESTDDD','STESTEEE'].forEach(function (id) { learner(id, 'nertamid'); });

/* המועד: ראשון 21:00, ובחג - יום ההגרלה הבא */
ok(C.tm3wCfg_(), { dow:0, h:21 }, 'ראשון 21:00');
ok(C.tm3wNext_(Date.parse('2026-12-29T12:00:00+02:00')), '2027-01-03', 'ההגרלה הבאה - ביום ראשון');
ok(C.tm3wAt_('2027-01-03'), Date.parse('2027-01-03T21:00:00+02:00'), '21:00 שעון ישראל');
ok(C.tm3wDrawDay_('2027-04-25'), '2027-04-25', 'ראשון של חול המועד פסח - כרגיל');
ok(C.tm3wDrawDay_('2027-10-03'), '2027-10-04', 'ראשון שהוא ראש השנה - ביום החול הבא');
ok(C.tm3wDrawDay_('2027-10-10'), '2027-10-12', 'ערב יום כיפור ויום כיפור - ביום שאחריהם');
var wk = C.tm3wWeek_(Date.parse('2027-01-03T21:00:00+02:00'));
ok([wk[0].d, wk[6].d], ['2026-12-27', '2027-01-02'], 'ראשון בערב - מגרילים על השבוע שנגמר');
ok(C.tm3wWeek_(Date.parse('2027-01-04T21:00:00+02:00'))[0].d, '2026-12-27', 'הוזז לשני - עדיין השבוע שנגמר');

/* המבצע כבוי - אין לימוד ואין הגרלה */
ok(learn('STESTAAA', '2026-12-27'), 'off', 'המבצע כבוי - הלימוד לא נרשם');
ok(get({ threemin:'run', key:'k' }).on, 0, 'הניהול: כבוי');
ok(get({ threemin:'weekly', key:'k', op:'set', on:'1' }).status, 'error', 'אין מתג נפרד להגרלה השבועית');

/* הדלקה ביום ראשון 27.12 בבוקר - חודש */
at('2026-12-27T09:00:00+02:00');
var on = get({ threemin:'run', key:'k', op:'on' });
ok([on.on, on.until - on.from], [1, 30 * 864e5], 'הדלקה: חודש מעכשיו');
ok(get({ feat:'list' }).all.indexOf('tm3') >= 0, true, 'המבצע פתוח לכולם (מתג אחד)');
ok(get({ threemin:'weekly', key:'k' }).on, 1, 'ההגרלה השבועית דלוקה איתו');

/* שבוע 27.12-2.1: א׳ חמישה ימים, ב׳ ארבעה, ג׳ חמישה כולל מוצאי שבת */
ok(learnDays('STESTAAA', ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31']), ['ok','ok','ok','ok','ok'], 'א׳ למד 5 ימים');
learnDays('STESTBBB', ['2026-12-27','2026-12-28','2026-12-29','2026-12-30']);
learnDays('STESTCCC', ['2026-12-28','2026-12-29','2026-12-30','2026-12-31']);
at('2027-01-02T21:00:00+02:00'); post({ action:'threemin', camp:'tm3-open', day:'2027-01-02', id:'STESTCCC', dev:'STESTCCC' });
at('2027-01-02T22:00:00+02:00');
var dry = get({ threemin:'weekly', key:'k', op:'dry' });
ok([dry.status, dry.n, dry.n5], ['ok', 2, 2], 'בדיקה בלי הגרלה: שניים הגיעו ל-5 (ב׳ עם 4 - בחוץ)');
ok([weeklies().length, PUSH.length], [0, 0], 'הבדיקה לא כתבה ולא שלחה');

at('2027-01-03T20:59:00+02:00'); ok(due(), null, 'לפני 21:00 - לא');
at('2027-01-03T21:00:40+02:00');
var r1 = due();
ok([r1.status, r1.st], ['ok', 'won'], 'ראשון 21:00 - הוגרל');
var w1 = weeklies()[0];
ok([w1.st, w1.n, /^W20261227-/.test(w1.rid), ['STESTAAA','STESTCCC'].indexOf(w1.win) >= 0], ['פורסם', '2', true, true], 'זוכה מבין השניים, שורה שפורסמה');
ok([wins().length, wins()[0].t, wins()[0].b, wins()[0].link, JSON.parse(wins()[0].flt).ids], [1, 'זכית בהגרלה השבועית!', 'לחץ כאן לבחירת פרס', 'hagrala', [w1.win]], 'התראה לזוכה בלבד, בנוסח השבועי');
at('2027-01-03T22:00:00+02:00'); ok(due(), null, 'פעם אחת בשבוע');
ok(Object.keys(C.rafGenWon_(C.rafRead_(), String(C.progWeek_()))), [], 'ההגרלה הכללית לא רואה את הזוכה השבועי');

/* בחירת פרס: רק מה שאפשר להנפיק עכשיו (ספר דיגיטלי) */
C.hgCatPut_({ '3234': { n:'ספר דיגיטלי בסטימצקי', sup:[{ n:'רשת סטימצקי' }] } }, C.hgTbl_());
var a0 = alerts().length;
ok(get({ raffle:'vpick', id:w1.win, rid:w1.rid, p:'pizza' }).status, 'error', 'פרס רגיל - לא');
ok(get({ raffle:'vpick', id:w1.win, rid:w1.rid, p:'stbook' }).status, 'error', 'פרס שאין בחשבון השוברים - לא');
var vp = get({ raffle:'vpick', id:w1.win, rid:w1.rid, p:'book' });
ok([vp.status, vp.wait], ['ok', 1], 'בחר ספר דיגיטלי - ממתין לשובר');
ok([alerts().length - a0, /הגרלה שבועית: אין שובר זמין/.test(alerts()[alerts().length - 1].t)], [1, true], 'אחיאסף קיבל התראה שהשובר עוד לא הונפק');

/* השבוע השני: שניהם 5, הזוכה מוחרג (30 יום) */
var other = w1.win === 'STESTAAA' ? 'STESTCCC' : 'STESTAAA';
learnDays('STESTAAA', ['2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07']);
learnDays('STESTCCC', ['2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07']);
at('2027-01-10T21:01:00+02:00'); ok(due().st, 'won', 'שבוע שני - הוגרל');
ok(weeklies()[1].win, other, 'מי שזכה בשבוע שעבר בחוץ - השני זכה');

/* התראה לזוכה שנכשלה */
learnDays('STESTBBB', ['2027-01-10','2027-01-11','2027-01-12','2027-01-13','2027-01-14']);
var a1 = alerts().length;
FAIL = function (who) { return who === 'הגרלה'; };
at('2027-01-17T21:01:00+02:00'); ok(due().status, 'pushfail', 'ההתראה לזוכה נכשלה');
ok([alerts().length - a1, /הגרלה שבועית: ההתראה לזוכה לא נשלחה/.test(alerts()[alerts().length - 1].t)], [1, true], 'אחיאסף קיבל התראה');
at('2027-01-17T21:40:00+02:00'); ok(due(), null, 'לא מגרילים שוב');
FAIL = null;

/* הגרלה שנכשלה - התראה וניסיון חוזר */
learnDays('STESTDDD', ['2027-01-17','2027-01-18','2027-01-19','2027-01-20','2027-01-21']);
var keep = C.rafPpl_; C.rafPpl_ = function () { throw new Error('sheet down'); };
at('2027-01-24T21:01:00+02:00'); ok(due().status, 'error', 'ההגרלה נכשלה');
ok(/ההגרלה השבועית נכשלה/.test(alerts()[alerts().length - 1].t), true, 'התראה על הכישלון');
var na = alerts().length;
at('2027-01-24T21:30:00+02:00'); ok(due().status, 'error', 'ניסיון שני נכשל');
ok(alerts().length, na, 'בלי התראה כפולה');
C.rafPpl_ = keep;
at('2027-01-24T22:00:00+02:00'); ok(due().st, 'won', 'בניסיון הבא - הוגרל');

/* הסגירה: 26.1 ב-09:00 (חודש). השבוע האחרון (24-30.1) עוד מוגרל */
ok(learn('STESTEEE', '2027-01-24'), 'ok', 'לימוד לפני הסגירה');
learnDays('STESTEEE', ['2027-01-25']);
at('2027-01-26T08:00:00+02:00'); post({ action:'threemin', camp:'tm3-open', day:'2027-01-26', id:'STESTEEE', dev:'STESTEEE' });
at('2027-01-26T09:30:00+02:00');
ok(C.tm3RunTick_(), 'closed', 'אחרי חודש - נסגר לבד');
ok(get({ feat:'list' }).all.indexOf('tm3') < 0, true, 'המבצע כבר לא פתוח לכולם');
ok(learn('STESTEEE', '2027-01-27'), 'off', 'אחרי הסגירה - הלימוד לא נרשם');
var nw = weeklies().length;
at('2027-01-31T21:01:00+02:00'); ok(due().st, 'none', 'השבוע האחרון מוגרל (ה׳ למד רק 3 ימים - אין משתתפים)');
at('2027-02-07T21:01:00+02:00'); ok(due(), null, 'אחרי השבוע האחרון - אין הגרלה');
ok(weeklies().length, nw, 'בלי שורות חדשות');

/* הארכה */
ok(get({ threemin:'run', key:'k', op:'ext', days:'7' }).status, 'error', 'אחרי הסגירה אין מה להאריך');
at('2027-02-08T10:00:00+02:00');
var on2 = get({ threemin:'run', key:'k', op:'on' });
ok([on2.on, on2.until - on2.from], [1, 30 * 864e5], 'הדלקה מחדש - חודש חדש');
var ex = get({ threemin:'run', key:'k', op:'ext', days:'7' });
ok(ex.until - ex.from, 37 * 864e5, 'הארכה בשבוע');
ok(get({ threemin:'run', key:'k', op:'off' }).on, 0, 'כיבוי');

/* הניהול */
var st = get({ threemin:'weekly', key:'k' });
ok([st.dow, st.h, st.weeks[st.weeks.length - 1].w], [0, 21, '2026-12-27'], 'הניהול: השבועות, הראשון למטה');
console.log(count + ' weekly checks passed');
