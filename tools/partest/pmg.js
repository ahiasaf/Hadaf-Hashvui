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
console.log(n - fails + '/' + n);
if (fails) process.exit(1);
