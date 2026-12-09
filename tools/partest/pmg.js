// הודעות אישיות להורים (8.99.741) — pmgList_/pmgWrite_ מול apps-script.gs בזיכרון.
// node tools/partest/pmg.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים מומצאים (קידומת 000).
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function () { return { status: 'ok' }; };
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; }
function join(id, role, first, last, ph, other, otherName, extra) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', last], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'],
    ['תפקיד', role], ['טלפון', ph], ['טלפון ההורה', other], ['שם ההורה', otherName]].concat(extra || []));
}
function pair(id, who, ph, nm, extra) {
  c.appendCols_('זוגות', [['מתי', new Date().toISOString()], ['מזהה', id], ['מסלול', 'taanit'], ['שבוע', '2'], ['דף', 'ב'],
    ['דיווח', who], ['טלפון השותף', ph], ['שם השותף', nm]].concat(extra || []));
}
var W0 = c.progWeek_();
// א — הורה רשום, סימן עם בן אחד
join('KA', 'תלמיד', 'אבי', 'כהן', '0001000001', '0002000001', 'משה');
join('DA', 'הורה', 'משה', 'כהן', '0002000001', '0001000001', 'אבי');
pair('DA', 'ההורה', '0001000001', 'אבי', [['אושר', 'כן']]);
// ב — הורה רשום עם שני בנים; כל בן סימן "למדנו יחד" (בקשה, בלי תשובה)
join('KB1', 'תלמיד', 'רון', 'לוי', '0001000002', '0002000002', 'יוסף');
join('KB2', 'תלמיד', 'גיל', 'לוי', '0001000022', '0002000002', 'יוסף');
join('DB', 'הורה', 'יוסף', 'לוי', '0002000002', '0001000002', 'רון');
pair('KB1', 'הבן', '0002000002', 'יוסף');
pair('KB2', 'הבן', '0002000002', 'יוסף');
// ג — הורה שלא נרשם: הבן סימן, והטלפון והשם מהבן
join('KC', 'תלמיד', 'נתן', 'מזרחי', '0001000003', '0002000003', 'דוד');
pair('KC', 'הבן', '0002000003', 'דוד');
// ד — ההורה דחה ("אושר" = לא) — לא ברשימה
join('KD', 'תלמיד', 'עמית', 'דהן', '0001000004', '0002000004', 'אלי');
join('DD', 'הורה', 'אלי', 'דהן', '0002000004', '0001000004', 'עמית');
pair('KD', 'הבן', '0002000004', 'אלי', [['אושר', 'לא']]);
// ה — שורת בדיקה — לא ברשימה
join('KE', 'תלמיד', 'שי', 'פרץ', '0001000005', '0002000005', 'חיים');
pair('KE', 'הבן', '0002000005', 'חיים', [['בדיקה', 'כן']]);
// ו — הורה רשום ולא למד עם אף אחד — לא ברשימה
join('DF', 'הורה', 'שמעון', 'גל', '0002000006', '0001000006', 'טל');

exec();
var r = c.pmgList_(), by = {};
ok(r.status === 'ok', 'status ok', r);
(r.L || []).forEach(function (x) { by[x[0]] = x; });
ok(r.L.length === 3, 'three parents', r.L);
var A = by['ph:002000001'], B = by['ph:002000002'], C = by['ph:002000003'];
ok(A && A[1] === 'משה' && A[2] === 'משה כהן' && A[6].join() === 'אבי', 'A — registered, one kid', A);
ok(B && B[1] === 'יוסף' && B[6].length === 2 && B[6].indexOf('רון') >= 0 && B[6].indexOf('גיל') >= 0, 'B — two kids', B);
ok(C && C[1] === 'דוד' && C[3] === '002000003' && C[6].join() === 'נתן', 'C — unregistered, from kid row', C);
ok(!by['ph:002000004'] && !by['ph:002000005'] && !by['ph:002000006'], 'declined/test/no-pair excluded');
ok(A[7] > 0, 'learn time', A[7]);
ok(JSON.stringify(r.S) === '{}' && r.T.length === 0, 'empty log');

// סימון "נשלח", ביטול, ושוב
ok(A[8] === 0 && B[8] === 0 && C[8] === 0, 'no subscriptions yet', [A[8], B[8], C[8]]);
// מנוי להתראות — להורה הרשום (DA), לא לבן
c.appendCols_('התראות', [['מזהה', 'DA'], ['מנוי', '{"endpoint":"https://push.example/000000000000000000"}']]);
c.appendCols_('התראות', [['מזהה', 'KB1'], ['מנוי', '{"endpoint":"https://push.example/000000000000000001"}']]);
exec();
r = c.pmgList_(); by = {};
r.L.forEach(function (x) { by[x[0]] = x; });
ok(by['ph:002000001'][8] === 1 && by['ph:002000002'][8] === 0 && by['ph:002000003'][8] === 0, 'parent subscription only', r.L.map(function (x) { return x[8]; }));
var w = c.pmgWrite_({ a: 'sent', k: 'ph:002000001', n: 'משה כהן', tn: 'חנוכה', v: '8.99.741' });
ok(w.status === 'ok' && w.S['ph:002000001'] && w.S['ph:002000001'][0] > 0, 'sent recorded', w);
w = c.pmgWrite_({ a: 'undo', k: 'ph:002000001' });
ok(w.S['ph:002000001'][0] === 0, 'undo', w.S);
w = c.pmgWrite_({ a: 'sent', k: 'ph:002000001' });
ok(w.S['ph:002000001'][0] > 0, 'sent again', w.S);
// שם בן שהושלם ביד
w = c.pmgWrite_({ a: 'kid', k: 'ph:002000003', t: 'נתנאל' });
ok(w.S['ph:002000003'][1] === 'נתנאל' && !w.S['ph:002000003'][0], 'kid name kept, not sent', w.S);
// נוסחים — האחרון לכל שם, בסדר השמירה
c.pmgWrite_({ a: 'tpl', tn: 'פורים', t: 'א\nב' });
c.pmgWrite_({ a: 'tpl', tn: 'פסח', t: 'ג' });
w = c.pmgWrite_({ a: 'tpl', tn: 'פורים', t: 'ד' });
ok(w.T.length === 2 && w.T[0][0] === 'פסח' && w.T[1][0] === 'פורים' && w.T[1][1] === 'ד', 'templates', w.T);
ok(c.pmgWrite_({ a: 'x', k: 'ph:1' }).status === 'error', 'bad action');
ok(c.pmgWrite_({ a: 'sent', k: '<script>' }).status === 'error', 'bad key');
ok(c.pmgWrite_({ a: 'tpl', tn: '' }).status === 'error', 'template needs a name');
// היומן בגיליון הפרטי, והקריאה המלאה רואה אותו
ok(c.PRIVATE_TABS.indexOf(c.PMG_TAB_) >= 0, 'log tab is private');
exec();
r = c.pmgList_();
ok(r.S['ph:002000001'][0] > 0 && r.S['ph:002000003'][1] === 'נתנאל' && r.T.length === 2, 'list sees the log', r.S);

// ההתראה האישית (8.99.743) — תצוגה מקדימה, ושליחה דרך מסלול נפרד
var TP = { t: 'חנוכה שמח, {שם}!', b: 'מודים לכם, ומעודדים להמשיך ללמוד עם {הבן}.',
           f: '{שם}, חנוכה שמח!\n\nישר כוח על הלימוד עם {הבן}.', tp: '{שם}', tk: '{שם הבן}|{הבן}', kw: 'בנך', and: 'ו', to: 'הורים ({n})' };
function Q(x) { var o = {}; for (var k in TP) o[k] = TP[k]; for (var k2 in (x || {})) o[k2] = x[k2]; return o; }
// הורה עם שני בנים ומנוי; הורה בלי שם עם מנוי; הורה בלי שם בן עם מנוי
c.appendCols_('התראות', [['מזהה', 'DB'], ['מנוי', '{"endpoint":"https://push.example/000000000000000002"}']]);
join('DN', 'הורה', '', '', '0002000007', '0001000007', 'עוז');
join('KN', 'תלמיד', 'עוז', 'בר', '0001000007', '0002000007', '');
pair('DN', 'ההורה', '0001000007', 'עוז', [['אושר', 'כן']]);
c.appendCols_('התראות', [['מזהה', 'DN'], ['מנוי', '{"endpoint":"https://push.example/000000000000000003"}']]);
join('KQ', 'תלמיד', '', 'בר', '0001000008', '0002000008', 'רפי');
join('DQ', 'הורה', 'רפי', 'בר', '0002000008', '0001000008', '');
pair('DQ', 'ההורה', '0001000008', '', [['אושר', 'כן']]);
c.appendCols_('התראות', [['מזהה', 'DQ'], ['מנוי', '{"endpoint":"https://push.example/000000000000000004"}']]);
exec();
var d = c.pmgPushOnce_(Q({ dry: '1' })), dm = {};
d.M.forEach(function (m) { dm[m[0]] = m; });
ok(d.status === 'ok' && d.n === 4 && d.sent === 0, 'dry: four parents with subscriptions', d);
ok(dm['משה כהן'] && dm['משה כהן'][1] === 'חנוכה שמח, משה!' && dm['משה כהן'][2] === 'מודים לכם, ומעודדים להמשיך ללמוד עם אבי.', 'one kid', dm['משה כהן']);
ok(dm['יוסף לוי'] && /עם רון וגיל\.|עם גיל ורון\./.test(dm['יוסף לוי'][2]), 'two kids joined', dm['יוסף לוי']);
ok(dm['רפי בר'] && /עם בנך\./.test(dm['רפי בר'][2]) && /עם בנך\./.test(dm['רפי בר'][3]), 'no kid name → בנך', dm['רפי בר']);
var noPar = d.M.filter(function (m) { return /עוז/.test(m[2]); })[0];
ok(noPar && noPar[1] === 'חנוכה שמח!' && noPar[3].indexOf('חנוכה שמח!\n\n') === 0, 'no parent name — greeting without name', noPar);
ok(!c.sheet_(c.PMG_JOB_).getLastRow() || c.sheet_(c.PMG_JOB_).getLastRow() < 2, 'dry wrote nothing');
// שליחה: GitHub מקבל
var fired = [];
c.prop_ = function (n0) { return n0 === 'GH_TOKEN' ? 'x' : n0 === 'GH_REPO' ? 'o/r' : ''; };
c.UrlFetchApp.fetch = function (u, o) { fired.push(JSON.parse(o.payload)); return { getResponseCode: function () { return 204; } }; };
var s1 = c.pmgPushOnce_(Q({ rq: 'abcdef1' }));
ok(s1.status === 'ok' && s1.n === 4 && fired.length === 1 && fired[0].event_type === 'pmg-push' && fired[0].client_payload.mid === s1.mid, 'sent once via pmg-push', [s1, fired]);
var jr = c.sheet_(c.PMG_JOB_).getDataRange().getValues(), jh = jr[0];
ok(jr.length === 5 && jr[1][jh.indexOf('מזהה הודעה')] === s1.mid, 'job rows', jr.length);
var DAj = jr.filter(function (r) { return r[jh.indexOf('הורה')] === 'ph:002000001'; })[0];
ok(DAj && String(DAj[jh.indexOf('מזהים')]).split(',').indexOf('DA') >= 0, 'job row has parent ids', DAj);
var ib = c.sheet_('תיבה').getDataRange().getValues(), ih = ib[0];
ok(ib.length === 5 && ib.some(function (r) { return r[ih.indexOf('כותרת')] === 'חנוכה שמח, משה!' && /^משה, חנוכה שמח!/.test(r[ih.indexOf('הטקסט')]); }), 'inbox rows with full text', ib.length);
ok(c.inbox_('DA').length === 1 && c.inbox_('DA')[0].title === 'חנוכה שמח, משה!', 'parent sees it in the app');
// אותה לחיצה שוב (ניסיון חוזר) — לא נשלח שוב
var s2 = c.pmgPushOnce_(Q({ rq: 'abcdef1' }));
ok(s2.dup === 1 && fired.length === 1, 'same click — no second send', s2);
// לחיצה חדשה, אותו נוסח — נדחה
var s3 = c.pmgPushOnce_(Q({ rq: 'abcdef2' }));
ok(s3.status === 'error' && s3.sent > 0 && fired.length === 1, 'same text — refused', s3);
ok(c.pmgPushOnce_(Q({ dry: '1' })).sent > 0, 'dry shows sent');
// GitHub סירב — לא נחשב נשלח, ואין שורות בתיבה
c.UrlFetchApp.fetch = function () { return { getResponseCode: function () { return 401; } }; };
var ib0 = c.sheet_('תיבה').getLastRow();
var s4 = c.pmgPushOnce_(Q({ rq: 'abcdef3', t: 'פורים שמח, {שם}!' }));
ok(s4.status === 'error' && c.sheet_('תיבה').getLastRow() === ib0 && c.pmgPushOnce_(Q({ dry: '1', t: 'פורים שמח, {שם}!' })).sent === 0, 'github refused — not marked', s4);

// שם המשפחה (8.99.744) — "משפחת {שם המשפחה} היקרה", ובלעדיו "הורים יקרים"
c.UrlFetchApp.fetch = function () { return { getResponseCode: function () { return 204; } }; };
join('KZ', 'תלמיד', 'דן', '', '0001000009', '0002000009', 'צבי');
join('DZ', 'הורה', 'צבי', '', '0002000009', '0001000009', 'דן');
pair('DZ', 'ההורה', '0001000009', 'דן', [['אושר', 'כן']]);
c.appendCols_('התראות', [['מזהה', 'DZ'], ['מנוי', '{"endpoint":"https://push.example/000000000000000009"}']]);
exec();
var FQ = Q({ dry: '1', t: 'משפחת {שם המשפחה} היקרה', b: 'בכל יום - הגרלה.', f: 'משפחת {שם המשפחה} היקרה,\n\nחנוכה שמח! ישר כוח על הלימוד עם {הבן}.',
             tf: '{שם המשפחה}', ff: 'משפחת {שם המשפחה} היקרה', fb: 'הורים יקרים' });
var fd = c.pmgPushOnce_(FQ), fm = {};
fd.M.forEach(function (m) { fm[m[0]] = m; });
ok(fm['משה כהן'][1] === 'משפחת כהן היקרה' && fm['משה כהן'][3] === 'משפחת כהן היקרה,\n\nחנוכה שמח! ישר כוח על הלימוד עם אבי.', 'family name', fm['משה כהן']);
ok(fm['יוסף לוי'][3].indexOf('עם רון וגיל.') > 0 || fm['יוסף לוי'][3].indexOf('עם גיל ורון.') > 0, 'family — kids joined', fm['יוסף לוי']);
ok(fm['צבי'] && fm['צבי'][1] === 'הורים יקרים' && fm['צבי'][3].indexOf('הורים יקרים,\n\n') === 0, 'no family name → הורים יקרים', fm['צבי']);
var noParF = fd.M.filter(function (m) { return /עוז/.test(m[3]); })[0];
ok(noParF && noParF[1] === 'משפחת בר היקרה', 'unregistered-name parent — family from kid', noParF);

// כפתור לחידון בחלון ההודעה המלאה (8.99.744)
var BQ = Q({ dry: '1', t: 'משפחת {שם המשפחה} היקרה', b: 'בונוס.', f: 'חידון!', tf: '{שם המשפחה}', ff: 'משפחת {שם המשפחה} היקרה', fb: 'הורים יקרים', qb: 'לחידון', qu: 'mishak' });
ok(c.pmgPushOnce_(BQ).btn === 'לחידון', 'dry shows button');
BQ.qu = 'https://evil.example'; ok(!c.pmgPushOnce_(BQ).btn, 'absolute url refused');
BQ.qu = 'mishak'; delete BQ.dry; BQ.rq = 'btnbtn1';
var bs = c.pmgPushOnce_(BQ);
ok(bs.status === 'ok', 'sent with button', bs);
c.CacheService.getScriptCache().remove('inbox:rows');
var bi = c.inbox_('DA').filter(function (m) { return m.mid.indexOf(bs.mid) === 0; })[0];
ok(bi && bi.btn === 'לחידון|mishak', 'inbox carries the button', bi);
console.log(n - fails + '/' + n);
if (fails) process.exit(1);
