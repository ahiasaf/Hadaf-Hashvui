// בן שרק ההורה רשם (8.99.670) — מול apps-script.gs עצמו בזיכרון.
// node tools/partest/kidless.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים מומצאים (קידומת 000).
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function () { return { status: 'ok' }; };
var W0 = c.progWeek_(), DAF = c.rafDafOfW_('taanit', W0);
function join(id, role, first, ph, other, otherName, last) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', last || 'כהן'], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'],
    ['תפקיד', role], ['טלפון', ph], ['טלפון ההורה', other], ['שם ההורה', otherName], ['משפחת ההורה', last || 'כהן']]);
}
function give(pid, kidPh, kidName) {
  return c.pairHome_([['מזהה', pid], ['מסלול', 'taanit'], ['שבוע', W0], ['דף', DAF], ['דיווח', 'ההורה'], ['השלמה', 'כן'],
    ['אושר', 'כן'], ['טלפון השותף', kidPh], ['שם השותף', kidName]]);
}
function rows(tab) { var sh = c.sheet_(tab); return sh.getLastRow() > 1 ? sh.getDataRange().getDisplayValues() : []; }
function stu() { var v = rows('לומדים'), ti = v[0].indexOf('תפקיד'); return v.slice(1).filter(function (r) { return r[ti] === 'תלמיד'; }); }
function kp() { var v = rows('לומדים'), ii = v[0].indexOf('מזהה'); return v.slice(1).map(function (r) { return r[ii]; }).filter(function (x) { return /^KP/.test(x); }); }
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; }
function calc() { exec(); return c.rafCalcW_(W0).done; }
function hist(id, k) { c.CacheService.getScriptCache().remove('pau:' + id); return c.pairHist_({ pairHist: id, k: JSON.stringify(k) }); }

ok(!!DAF, 'week daf', DAF);
// א — הקיים: בן רשום עם טלפון. לא נוצר בן נוסף, והכרטיס כמו קודם.
join('KA', 'תלמיד', 'אבי', '0001000001', '0002000001', 'משה');
join('DA', 'הורה', 'משה', '0002000001', '0001000001', 'אבי');
give('DA', '0001000001', 'אבי');
// ב — הבן לא נרשם, יש לו טלפון. ג — הבן בלי טלפון: אבא כתב את הטלפון של עצמו.
join('DB', 'הורה', 'יוסף', '0002000002', '0001000002', 'רון', 'לוי');
give('DB', '0001000002', 'רון');
join('DC', 'הורה', 'דוד', '0002000003', '0002000003', 'נתן', 'מזרחי');
give('DC', '0002000003', 'נתן');
// ד — הבן נרשם במחשב בלי טלפון, וכתב את הטלפון של אבא ("עם אבא").
join('KD', 'תלמיד', 'גיל', '', '0002000004', 'חיים', 'פרץ');
join('DD', 'הורה', 'חיים', '0002000004', '0001000004', 'גיל', 'פרץ');
give('DD', '0001000004', 'גיל');
// ה — אבא ואמא, אותו בן לא רשום, אותו טלפון של הבן.
join('DE', 'הורה', 'אלי', '0002000005', '0001000005', 'עמית', 'דהן');
join('ME', 'הורה', 'רחל', '0002000055', '0001000005', 'עמית', 'דהן');

var nStu0 = stu().length, d0 = calc();
ok(d0.KA && d0.KA.l === 1 && d0.KA.q === 1 && d0.KA.f === 1, 'A before: 3 tickets', d0.KA);
ok(d0.KD && d0.KD.l === 1 && d0.KD.f === 1, 'D: kid without phone found by dad phone + name', d0.KD);

// הסנכרון השעתי
var made = c.parKidSync_();
ok(made === 3, 'created 3 kids (B, C, E once)', made);
ok(kp().length === 3, 'three KP rows', kp());
ok(stu().length === nStu0 + 3, 'counted as students', stu().length);
ok(c.parKidSync_() === 0 && kp().length === 3, 'idempotent');
var d1 = calc(), P = c.rafPpl_();
var byName = function (nm) { return Object.keys(P.ppl).filter(function (id) { return /^KP/.test(id) && P.ppl[id].name === nm; })[0]; };
var B = byName('רון'), C = byName('נתן'), E = byName('עמית');
ok(B && P.ppl[B].last === 'לוי' && P.ppl[B].code === 'givat' && P.ppl[B].phone === '0001000002' && P.ppl[B].parPhone === '0002000002', 'B row fields', P.ppl[B]);
ok(d1[B] && d1[B].l === 1 && d1[B].q === 1 && d1[B].f === 1, 'B: grant given before creation now counts — 3 tickets', d1[B]);
ok(d1[C] && d1[C].t === 3, 'C (no phone): 3 tickets', d1[C]);
ok(!d1[E], 'E: no grant yet — no tickets', d1[E]);
ok(c.rafWhy_(P.ppl[B]) === '', 'B eligible for raffle');
ok(d1.KA.t === 3 && d1.KD.t === 3, 'A and D unchanged', [d1.KA, d1.KD]);
// אמא נותנת — אותו בן, כרטיס אחד
give('ME', '0001000005', 'עמית'); give('DE', '0001000005', 'עמית');
var d2 = calc();
ok(d2[E] && d2[E].f === 1 && d2[E].t === 3, 'E: mom+dad → one father ticket', d2[E]);
// הבית של אבא — הבן מוכר ("ניתן ✓" אמיתי)
var H = hist('DB', [['0001000002', 'רון']]);
ok(H.kids[0].ok === 1 && H.kids[0].g.some(function (x) { return x[0] === 'taanit|' + W0 && x[1] === 1; }), 'dad home: kid known, given', H.kids[0]);
// אבא חדש נרשם — נוצר בבית שלו בפתיחה
join('DF', 'הורה', 'שמעון', '0002000006', '0001000006', 'יונתן', 'ביטון');
H = hist('DF', [['0001000006', 'יונתן']]);
ok(H.kids[0].ok === 1 && kp().length === 4, 'created on dad home open', [H.kids[0], kp().length]);
// זכייה — אבא רואה אותה, והטלפון לפנייה הוא של אבא
c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['סטטוס', 'פורסם'], ['שבוע', W0], ['זוכה', B], ['מזהי הזוכה', B], ['שם הזוכה', 'רון לוי'],
  ['קוד ישיבה', 'givat']]);
var wins = c.rafWinsOf_({ id: 'DB', role: 'dad' }, c.rafRead_());
ok(wins.length === 1 && wins[0].kid === 'רון', 'dad sees the win', wins);
var t = c.joinTable_(), kr = c.rowOfId_(t, B);
ok(t.c(t.rows[kr], c.PKID_COL_) === 'DB' && t.c(t.rows[kr], 'טלפון ההורה') === '0002000002', 'winner phone → dad', t.rows[kr]);
// הבן נרשם בעצמו אחר כך, אותו טלפון ושם מלא — אדם אחד
join('KB2', 'תלמיד', 'רון', '0001000002', '0002000002', 'יוסף', 'לוי');
var P2 = c.rafPpl_();
ok(P2.target[B] === 'KB2' && P2.target.KB2 === 'KB2', 'kid registers himself → merged (same phone+name)', [P2.target[B], P2.target.KB2]);
var d3 = calc();
ok(d3.KB2 && d3.KB2.t === 3 && !d3[B], 'tickets on one person', [d3.KB2, d3[B]]);
ok(c.parKidSync_() === 0, 'no new rows after kid registered');
console.log(n - fails + '/' + n);
if (fails) process.exit(1);
