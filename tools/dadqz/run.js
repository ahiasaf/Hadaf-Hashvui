// סימון של אבא דורש את החידון של אותו דף (8.99.712; הבן למד — בלי חידון, 8.99.718) — מול apps-script.gs בזיכרון.
// node tools/dadqz/run.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function () { return { status: 'ok' }; };
// הדף של ההגרלה הקרובה, והשבוע שלו (בחנוכה — אחורה).
var DAF = c.rafDafOf_('taanit'), W0 = c.progWeek_();
while (W0 > 1 && c.rafDafOfW_('taanit', W0) !== DAF) W0--;
var BASE = String(DAF).replace(/[.:]$/, '');
function join(id, role, first, ph, other, otherName) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', 'כהן'], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'],
    ['תפקיד', role], ['טלפון', ph], ['טלפון ההורה', other], ['שם ההורה', otherName]]);
}
function give(pid, kidPh, kidName) {
  c.appendCols_('זוגות', [['מתי', new Date().toISOString()], ['מזהה', pid], ['מסלול', 'taanit'], ['שבוע', W0], ['דף', DAF],
    ['דיווח', 'ההורה'], ['אושר', 'כן'], ['טלפון השותף', kidPh], ['שם השותף', kidName]]);
}
function quiz(id, daf, sc) {
  c.appendCols_('חידות', [['מזהה', id], ['דף', 'taanit|' + daf], ['קטע', 'החידון כולו'], ['ציון', sc], ['ניסיון', '1'], ['מכשיר', id]]);
}
function calc() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.CacheService.getScriptCache().removeAll(['pts:all']); return c.rafCalcW_(W0).done; }
ok(!!DAF, 'week daf', DAF);

// א — "סימון קיים": לפני הכלל — שלושה כרטיסים בלי חידון, כמו קודם.
c.DADQZ_FROM_ = Date.now() + 3600e3;
join('KA', 'תלמיד', 'אבי', '0001000001', '0002000001', 'משה');
join('DA', 'הורה', 'משה', '0002000001', '0001000001', 'אבי');
give('DA', '0001000001', 'אבי');
var d = calc();
ok(d.KA && d.KA.t === 3, 'old mark: 3 tickets, no quiz', d.KA);
var cnt = c.dadQzCnt_();
ok(cnt.kids === 1 && cnt.now === 1 && cnt.all === 1, 'count: one kid without quiz', cnt);

// מכאן — הכלל חל.
function wait(ms) { var t = Date.now(); while (Date.now() < t + ms); }
wait(1100); c.DADQZ_FROM_ = Date.now(); wait(1100);
d = calc();
ok(d.KA && d.KA.t === 3, 'old mark unchanged after rule', d.KA);
ok(c.dadQzCnt_().kids === 1, 'count stays (old rows only)');

// ב — סימון חדש בלי חידון: כלום.
join('KB', 'תלמיד', 'רון', '0001000002', '0002000002', 'יוסף');
join('DB', 'הורה', 'יוסף', '0002000002', '0001000002', 'רון');
give('DB', '0001000002', 'רון');
d = calc();
ok(!d.KB, 'new mark without quiz: no tickets', d.KB);
ok(c.dadQzCnt_().kids === 1, 'new rows not counted as old');
// הבן ענה (גם בלי לעבור) — שלושה.
quiz('KB', BASE, '1/5');
d = calc();
ok(d.KB && d.KB.l === 1 && d.KB.q === 1 && d.KB.f === 1, 'kid answered (failed) → 3 tickets', d.KB);

// ג — האבא ענה בטלפון שלו — נספר לבן.
join('KC', 'תלמיד', 'נתן', '0001000003', '0002000003', 'דוד');
join('DC', 'הורה', 'דוד', '0002000003', '0001000003', 'נתן');
give('DC', '0001000003', 'נתן');
ok(!calc().KC, 'C: none before quiz');
quiz('DC', BASE, '4/5');
d = calc();
ok(d.KC && d.KC.t === 3, 'dad answered on his phone → 3 tickets', d.KC);

// ד — חידון על דף אחר אינו מספיק.
join('KD', 'תלמיד', 'גיל', '0001000004', '0002000004', 'חיים');
join('DD', 'הורה', 'חיים', '0002000004', '0001000004', 'גיל');
give('DD', '0001000004', 'גיל');
quiz('KD', BASE === 'ב' ? 'ג' : 'ב', '5/5');
d = calc();
ok(!d.KD || !d.KD.f, 'quiz of another daf does not unlock', d.KD);

// ה — שורה אוטומטית (השרת) — לא דורשת חידון (ממתין להחלטה).
join('KE', 'תלמיד', 'עמית', '0001000005', '0002000005', 'אלי');
join('DE', 'הורה', 'אלי', '0002000005', '0001000005', 'עמית');
c.appendCols_('זוגות', [['מתי', new Date().toISOString()], ['מזהה', 'DE'], ['מסלול', 'taanit'], ['שבוע', W0], ['דף', DAF],
  ['דיווח', 'ההורה'], ['אושר', 'כן'], ['טלפון השותף', '0001000005'], ['שם השותף', 'עמית'], ['בלי התראה', 'כן'], [c.PAUTO_COL_, 'כן']]);
d = calc();
ok(d.KE && d.KE.f === 1, 'auto row unchanged', d.KE);

// ו — בקשת הבן שאבא אישר: גם היא סימון של אבא.
join('KF', 'תלמיד', 'שי', '0001000006', '0002000006', 'בני');
c.appendCols_('זוגות', [['מתי', new Date().toISOString()], ['מזהה', 'KF'], ['מסלול', 'taanit'], ['שבוע', W0], ['דף', DAF],
  ['דיווח', 'הבן'], ['אושר', 'כן'], ['טלפון השותף', '0002000006']]);
ok(!calc().KF, 'approved kid request without quiz: none');
quiz('KF', BASE, '3/5');
ok((calc().KF || {}).f === 1, 'approved kid request + quiz: father ticket');

// ז — הבן עצמו למד את הדף (גם בלי חידון) — סימון של אבא נספר (8.99.718).
function learn(id, sv) {
  c.appendCols_('לימוד', [['מזהה', id], ['מסלול', 'taanit'], ['שבוע', W0], ['דף', DAF], ['מכשיר', 'dv' + id],
    ['זמן בדף (דקות)', '12'], ['נספר', sv || '']]);
}
join('KG', 'תלמיד', 'טל', '0001000007', '0002000007', 'אשר');
join('DG', 'הורה', 'אשר', '0002000007', '0001000007', 'טל');
give('DG', '0001000007', 'טל');
ok(!calc().KG, 'G: none before kid learned');
learn('KG');
d = calc();
ok(d.KG && d.KG.f === 1 && d.KG.l === 1, 'kid learned, no quiz → dad ticket counts', d.KG);
// הבן "למד" אבל המכשיר הכריע "לא נספר" — כמו שלא למד: צריך חידון.
join('KH', 'תלמיד', 'אור', '0001000008', '0002000008', 'נחום');
join('DH', 'הורה', 'נחום', '0002000008', '0001000008', 'אור');
give('DH', '0001000008', 'אור');
learn('KH', 'לא');
d = calc();
ok(!d.KH || !d.KH.f, 'kid rushed (not counted) → dad mark needs quiz', d.KH);
quiz('DH', BASE, '2/5');
ok((calc().KH || {}).f === 1, 'then dad quiz → counts');
ok(c.dadQzCnt_().kids === 1, 'count unchanged');

// ט — בית ההורה (?pairHist): "ממתין לחידון" עד שעונים, ואז ✓ (8.99.719).
join('KI', 'תלמיד', 'יאיר', '0001000009', '0002000009', 'צבי');
join('DI', 'הורה', 'צבי', '0002000009', '0001000009', 'יאיר');
give('DI', '0001000009', 'יאיר');
var tag = 'taanit|' + W0;
function hist(pid, ph) { c.CacheService.getScriptCache().removeAll(['pau:' + pid]); return c.pairHist_({ pairHist: pid, k: JSON.stringify([[ph, '']]) }).kids[0]; }
var h1 = hist('DI', '0001000009');
ok(h1 && h1.g.some(function (x) { return x[0] === tag; }) && h1.z.indexOf(tag) >= 0, 'parent home: given, waiting for quiz', h1);
quiz('DI', BASE, '3/5');
var h2 = hist('DI', '0001000009');
ok(h2 && h2.z.indexOf(tag) < 0, 'parent home: after quiz → ✓', h2);
var h3 = hist('DG', '0001000007');
ok(h3 && h3.z.indexOf(tag) < 0, 'parent home: kid learned → ✓ without quiz', h3);
var h4 = hist('DA', '0001000001');
ok(h4 && h4.z.indexOf(tag) < 0, 'parent home: old mark → ✓', h4);

// י — ?pair= מחזיר `qz` רק כשהסימון ממתין לחידון (8.99.722): התזכורת לאבא רק אז.
function pq(pid, ph) {
  var out = null;
  c.reply_ = function (e, o) { out = o; return o; };
  c.doGetMain_({ parameter: { pair: pid, wk: tag, ph: ph } });
  return out;
}
join('KJ', 'תלמיד', 'גיל', '0001000010', '0002000010', 'רון');
join('DJ', 'הורה', 'רון', '0002000010', '0001000010', 'גיל');
give('DJ', '0001000010', 'גיל');
var q1 = pq('DJ', '0001000010');
ok(q1 && q1.has && q1.qz === 1, '?pair: kid did not learn, no quiz → qz', q1);
var q2 = pq('DG', '0001000007');
ok(q2 && q2.has && q2.qz === 0, '?pair: kid learned → no qz', q2);
var q3 = pq('DI', '0001000009');
ok(q3 && q3.has && q3.qz === 0, '?pair: quiz answered → no qz', q3);
var q4 = pq('DA', '0001000001');
ok(q4 && q4.has && q4.qz === 0, '?pair: old mark → no qz', q4);

// ח — בן שלומד לבד לא נוגע (כרטיס על הלימוד, בלי אבא): אין שורת זוגות.
console.log(n + ' בדיקות, ' + fails + ' נכשלו');
process.exit(fails ? 1 : 0);
