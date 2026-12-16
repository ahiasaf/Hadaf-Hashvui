/* שלוש דקות לפחות - 5 מתוך 7. Apps Script האמיתי ב-VM מול גיליונות בזיכרון; בלי נתוני ייצור.
   node tools/tm3test/server.js */
var assert = require('assert'), W = require('../snaptest/mock.js').makeWorld(), C = W.ctx;
var now = Date.parse('2026-12-22T15:00:00+02:00'), count = 0;
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; C.Date = Clock;
function at(s) { now = Date.parse(s); }
function get(q) { return JSON.parse(C.doGet({ parameter:q }).t); }
function post(p) { return JSON.parse(C.doPost({ postData:{ contents:JSON.stringify(p) }, parameter:{} }).t); }
function ok(a, b, label) { assert.deepStrictEqual(a, b, label); count++; console.log('ok ' + label); }
var cfg = { on:true, id:'tm3-test', insts:['nertamid'], from:'2026-12-20', to:'2027-01-02' }, TAB = C.TM3_TAB_;
function set(p) { W.props.TM3_CAMPAIGN = JSON.stringify(Object.assign({}, cfg, p)); }
function submit(p) { return post(Object.assign({ action:'threemin', camp:cfg.id, day:'2026-12-22', id:'STESTONE', dev:'STESTOLD' }, p)).status; }
function learner(id, inst, role, extra) {
  return post({ action:'row', tab:'לומדים', cols:JSON.stringify([['מזהה',id], ['שם פרטי','בדיקה'], ['שם משפחה',id],
    ['קוד ישיבה',inst], ['תפקיד',role || 'תלמיד']].concat(extra || [])) });
}
function il(ms) { return new Date(ms).toLocaleString('en-GB', { timeZone:'Asia/Jerusalem', hour12:false }); }
var admin = function () { return get({ threemin:'admin', key:'k' }); };
var rows = function () { var s = W.priv.getSheetByName(TAB); return s ? s.getLastRow() - 1 : 0; };

/* כבוי */
ok(get({ threemin:'status' }), { status:'ok', off:true }, 'בלי הגדרה - כבוי');
ok(submit(), 'off', 'כתיבה ישירה אינה מדליקה');
ok(admin().state, 'off', 'הניהול רואה "כבוי"');
ok(W.priv.getSheetByName(TAB), null, 'כבוי - אין לשונית ואין כתיבה');
ok(get({ threemin:'admin', key:'wrong' }).status, 'denied', 'סיכום רק עם מפתח הניהול');
W.props.TM3_CAMPAIGN = '{invalid'; ok(get({ threemin:'status' }).off, true, 'הגדרה שבורה - כבוי');
set({ insts:[] }); ok(get({ threemin:'status' }).off, true, 'בלי רשימת מוסדות מפורשת - כבוי');
set({ on:false }); ok(get({ threemin:'status' }).off, true, 'on:false - כבוי');
/* חלון תאריכים - חובה, בשבועות שלמים */
set({ from:undefined, to:undefined }); ok(get({ threemin:'status' }).off, true, 'בלי חלון תאריכים - כבוי');
set({ to:undefined }); ok(get({ threemin:'status' }).off, true, 'בלי תאריך סיום - כבוי');
set({ from:'2026-12-21' }); ok(get({ threemin:'status' }).off, true, 'חלון שלא מתחיל בראשון - כבוי');
set({ to:'2027-01-01' }); ok(get({ threemin:'status' }).off, true, 'חלון שלא נגמר בשבת - כבוי');
set({ from:'2027-01-03', to:'2026-12-26' }); ok(get({ threemin:'status' }).off, true, 'חלון הפוך - כבוי');
set({ from:'2026-12-27', to:'2027-01-02' }); ok(get({ threemin:'status' }).off, true, 'לפני תחילת החלון - כבוי');
ok(admin().state, 'off', 'לפני החלון - הניהול רואה "כבוי"');

learner('STESTONE','nertamid'); learner('STESTTWO','nertamid'); learner('STESTOTHER','givat');
learner('STESTDAD','nertamid','הורה'); learner('STESTDEMO','nertamid','תלמיד',[['בדיקה','כן']]);
learner('STESTINT','nertamid','תלמיד',[['ערוץ','inter']]);
var t = C.joinTable_(), idx = t.ix[C.ALIAS_COL];
if (idx === undefined) idx = C.idx_(t.sh, C.headers_(t.sh), C.ALIAS_COL);
t.sh.getRange(2, idx + 1).setValue('STESTOLD');

/* המשבצות */
set(); var st = get({ threemin:'status' });
ok(st.days.map(function (d) { return d.d; }), ['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'], 'שבע משבצות: ראשון עד שבת');
ok(st.days[0].a, Date.parse('2026-12-20T00:00:00+02:00'), 'ראשון נפתח בחצות ישראל');
ok(st.days[4].b, Date.parse('2026-12-25T00:00:00+02:00'), 'חמישי נסגר בחצות');
ok(st.days[6].b, Date.parse('2026-12-27T00:00:00+02:00'), 'משבצת מוצ"ש נסגרת בחצות');
ok(st.days[6].a, C.rafTzeit_(2026, 12, 26), 'משבצת מוצ"ש נפתחת בצאת השבת של האפליקציה (rafTzeit_)');
console.log('   שישי נסגר ב-' + il(st.days[5].b) + ' · צאת השבת ' + il(st.days[6].a));
ok(st.days[5].b < Date.parse('2026-12-25T17:00:00+02:00') && st.days[5].b > Date.parse('2026-12-25T16:00:00+02:00'), true, 'שישי נסגר בשקיעה, לא בחצות');
ok(st.goal, 5, 'היעד: 5');
at('2026-12-26T12:00:00+02:00');
ok(get({ threemin:'status' }).days[0].d, '2026-12-20', 'בשבת עצמה - עדיין אותו שבוע');
at('2026-12-27T00:00:30+02:00');
ok(get({ threemin:'status' }).days[0].d, '2026-12-27', 'מחצות מוצ"ש - השבוע הבא');

/* כתיבה */
at('2026-12-22T15:00:00+02:00');
ok(submit({ day:'2026-12-24' }), 'closed', 'יום עתידי נדחה');
ok(submit({ camp:'old' }), 'off', 'מבצע אחר נדחה');
ok(submit({ dev:'STESTTWO' }), 'denied', 'מכשיר שאינו של התלמיד נדחה');
['STESTOTHER','STESTDAD','STESTDEMO','STESTINT','SHADOWID'].forEach(function (id) {
  ok(submit({ id:id, dev:id }), 'denied', 'מוסד/תפקיד/ערוץ/לא רשום נדחה: ' + id);
});
W.busy = { script:true }; ok(submit(), 'busy', 'נעילה תפוסה - "נסה שוב", לא הצלחה'); W.busy = null;
at('2026-12-22T00:02:00+02:00'); ok(submit(), 'closed', 'פחות משלוש דקות מתחילת היום - נדחה');
at('2026-12-22T15:00:00+02:00');
ok(submit(), 'ok', 'השלמת יום נקלטה');
ok(submit(), 'ok', 'ניסיון חוזר (רענון/שגיאת רשת) - מאושר');
ok(submit({ id:'STESTOLD', dev:'STESTONE' }), 'ok', 'מזהה שאוחד - מאושר');
ok(rows(), 1, 'שורה אחת בלבד - חסימת כפל');
ok(W.pub.getSheetByName(TAB), null, 'שום דבר בגיליון הציבורי');

/* 4/7 ו-5/7 עם הפסקות: ראשון, שלישי, חמישי, שישי ... ומוצ"ש */
at('2026-12-26T12:00:00+02:00');
ok(submit({ day:'2026-12-20' }), 'closed', 'ראשון - יותר מ-48 שעות אחרי - נדחה');
at('2026-12-21T09:00:00+02:00'); ok(submit({ day:'2026-12-20' }), 'ok', 'השלמה של אתמול (בלי קליטה) בתוך 48 שעות');
at('2026-12-24T20:00:00+02:00'); ok(submit({ day:'2026-12-24' }), 'ok', 'חמישי');
at('2026-12-25T11:00:00+02:00'); ok(submit({ day:'2026-12-25' }), 'ok', 'שישי');
var r = admin();
ok([r.unique, r.total, r.weeks], [1, 4, 0], '4/7 - עוד לא יעד');
at('2026-12-26T13:00:00+02:00'); ok(submit({ day:'2026-12-26' }), 'closed', 'בשבת לפני צאתה - אין ספירה');
at('2026-12-26T16:40:00+02:00'); ok(submit({ day:'2026-12-26' }), 'closed', 'דקות לפני צאת השבת - עדיין סגור');
now = C.rafTzeit_(2026, 12, 26) + 179000; ok(submit({ day:'2026-12-26' }), 'closed', 'צאת השבת + פחות משלוש דקות - סגור');
now = C.rafTzeit_(2026, 12, 26) + 181000; ok(submit({ day:'2026-12-26' }), 'ok', 'מוצ"ש אחרי צאת השבת - נספר למשבצת השביעית');
r = admin();
ok([r.unique, r.total, r.weeks], [1, 5, 1], '5/7 עם הפסקות - יעד הימים');
ok(r.days.map(function (d) { return d.n; }), [1,0,1,0,1,1,1], 'פירוק השבוע לפי משבצת');
ok(JSON.stringify(r).indexOf('STEST'), -1, 'הסיכום בלי מזהים');

/* חצות מוצ"ש */
at('2026-12-27T00:01:00+02:00'); ok(submit({ day:'2026-12-27' }), 'closed', 'דקה אחרי חצות - ראשון הבא, עוד לא שלוש דקות');
at('2026-12-27T00:04:00+02:00'); ok(submit({ day:'2026-12-27' }), 'ok', 'ראשון הבא - שבוע חדש');
r = admin();
ok([r.total, r.weeks, r.days.map(function (d) { return d.n; })], [6, 1, [1,0,0,0,0,0,0]], 'השבוע החדש מתחיל מאפס; המצטבר נשמר');

/* תלמיד נוסף, כיבוי */
at('2026-12-28T15:00:00+02:00'); ok(submit({ id:'STESTTWO', dev:'STESTTWO', day:'2026-12-28' }), 'ok', 'תלמיד שני נספר בנפרד');
ok(admin().unique, 2, 'שני תלמידים');
/* סוף החלון: היום האחרון עוד נקלט 48 שעות, יום שמחוץ לחלון - לא */
set({ from:'2026-12-20', to:'2026-12-26' });
at('2026-12-27T10:00:00+02:00'); ok(get({ threemin:'status' }).off, true, 'אחרי סוף החלון - כבוי, אין כרטיס');
ok(submit({ id:'STESTTWO', dev:'STESTTWO', day:'2026-12-26' }), 'ok', 'השלמה של היום האחרון בחלון (בלי קליטה) - עדיין נקלטת');
ok(submit({ id:'STESTTWO', dev:'STESTTWO', day:'2026-12-27' }), 'closed', 'יום אחרי החלון - נדחה');
ok(admin().state, 'off', 'אחרי החלון - הניהול רואה "כבוי"');
set(); at('2026-12-28T15:00:00+02:00');
set({ on:false }); ok(submit({ day:'2026-12-28' }), 'off', 'כיבוי חוסם כתיבה מיד');
ok([admin().state, admin().total], ['off', 8], 'כבוי - הסיכום ההיסטורי נשמר');
C.PRIVATE_ID = ''; set(); ok(get({ threemin:'status' }).off, true, 'בלי גיליון פרטי - כבוי');
console.log(count + ' checks passed');
