// הגרלת סכום חיה (8.99.649 · 8.99.650) — sum4List_/sumDraw_ מול apps-script.gs בזיכרון.
// node tools/sumtest/run.js → קוד 1 אם בדיקה נכשלה. מזהים ושמות מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
var fired = 0; c.ghFire_ = function () { fired++; return { status: 'ok' }; };
function stu(id, code, nm, extra) {
  var cols = [['מזהה', id], ['שם', nm], ['משפחה', 'מ'], ['קוד ישיבה', code], ['ישיבה', 'י' + code], ['תפקיד', 'תלמיד'], ['טלפון', '05' + (10000000 + id.length * 7 + nm.length)]];
  (extra || []).forEach(function (x) { cols.push(x); });
  c.appendCols_('לומדים', cols);
}
function learn(id, mas, dafs, extra) {
  dafs.forEach(function (d) { [d + '.', d + ':'].forEach(function (x) { c.appendCols_('לימוד', [['מזהה', id], ['מסלול', mas], ['דף', x]].concat(extra || [])); }); });
}
stu('A1', 'givat', 'אבי'); learn('A1', 'taanit', ['ב', 'ג', 'ד', 'ה']);           // 4 — בפנים
stu('B1', 'rishon', 'בני'); learn('B1', 'taanit', ['ב', 'ג', 'ד']);              // 3 — בחוץ
stu('C1', 'rishon', 'כרמי'); learn('C1', 'taanit', ['ב', 'ג']); learn('C1', 'megila', ['ב', 'ג']); // 4 משתי מסכתות
stu('D1', 'givat', 'דני'); learn('D1', 'taanit', ['ב', 'ב', 'ג', 'ד']);            // אותו דף פעמיים — 3
c.appendCols_('לימוד', [['מזהה', 'D1'], ['מסלול', 'taanit'], ['דף', 'ה.']]);          // חצי דף — לא נספר
stu('E1', 'lapid', 'אלי'); learn('E1', 'taanit', ['ב', 'ג', 'ד', 'ה']);            // לפיד — בחוץ
stu('F1', 'other', 'פני'); learn('F1', 'taanit', ['ב', 'ג', 'ד', 'ה']);            // אחר — בחוץ
stu('G1', 'givat', 'גדי', [['תפקיד', 'הורה']]); learn('G1', 'taanit', ['ב', 'ג', 'ד', 'ה']); // הורה — בחוץ
stu('T1', 'givat', 'טל', [['בדיקה', 'כן']]); learn('T1', 'taanit', ['ב', 'ג', 'ד', 'ה'], [['בדיקה', 'כן']]); // בדיקה
stu('H1', 'nertamid', 'הלל'); learn('H1', 'taanit', ['ב', 'ג', 'ד', 'ה', 'ו', 'ז']); // 6
// כל מי שלמד מהמוסד שנבחר — כאן לפיד; שאר המוסדות, הורה ובדיקה בחוץ.
stu('L2', 'lapid', 'לביא'); learn('L2', 'taanit', ['ב', 'ג']);                   // 2
stu('L3', 'lapid', 'יואב'); learn('L3', 'taanit', ['ב', 'ג', 'ד']); learn('L3', 'megila', ['ב', 'ג']); // 5
stu('LP', 'lapid', 'אבא', [['תפקיד', 'הורה']]); learn('LP', 'taanit', ['ב', 'ג', 'ד', 'ה']);
stu('LT', 'lapid', 'בודק', [['בדיקה', 'כן']]); learn('LT', 'taanit', ['ב', 'ג', 'ד', 'ה'], [['בדיקה', 'כן']]);
function q(p) { p.key = 'k'; return raf(p); }
ok(raf({ raffle: 'sum4', inst: 'lapid' }).status === 'denied', 'sum4 without key denied');
ok(q({ raffle: 'sum4' }).status === 'error', 'no inst → error');
ok(q({ raffle: 'sum4', inst: 'other' }).status === 'error', 'inst other → error');
var S = q({ raffle: 'sum4', inst: 'lapid', f: '1' });
var ids = S.L.map(function (x) { return x[0]; }).sort();
ok(S.status === 'ok' && S.min === 4 && S.inst === 'lapid', 'list ok', S);
ok(JSON.stringify(ids) === JSON.stringify(['E1', 'L2', 'L3']), 'only lapid students (no parent/test/other inst)', ids);
var nOf = function (id) { return S.L.filter(function (x) { return x[0] === id; })[0][4]; };
ok(nOf('E1') === 4 && nOf('L2') === 2 && nOf('L3') === 5, 'daf counts', S.L);
var nm = S.L.map(function (x) { return x[1]; });
ok(JSON.stringify(nm) === JSON.stringify(nm.slice().sort()), 'sorted by name', nm);
// מוסד אחר — אותה תשתית
var G = q({ raffle: 'sum4', inst: 'givat', f: '1' });
ok(JSON.stringify(G.L.map(function (x) { return x[0]; }).sort()) === JSON.stringify(['A1', 'D1']), 'givat works too (infra)', G.L);
var C = q({ raffle: 'sum4', inst: 'rishon', f: '1' });
ok(C.L.filter(function (x) { return x[0] === 'C1'; })[0][4] === 4 && C.L.filter(function (x) { return x[0] === 'B1'; })[0][4] === 3, 'counts across masechtot / distinct', C.L);
ok(G.L.filter(function (x) { return x[0] === 'D1'; })[0][4] === 3, 'repeat daf + half daf not counted', G.L);
// הגרלה
ok(q({ raffle: 'sumdraw', inst: 'lapid' }).status === 'error', 'no amount → error');
ok(q({ raffle: 'sumdraw', inst: 'lapid', amt: '0' }).status === 'error', 'amount 0 → error');
var raf0 = c.sheet_('הגרלות').getLastRow();
// מינימום 4 → E1 או L3 בלבד
var D = q({ raffle: 'sumdraw', inst: 'lapid', amt: '250', min: '4', ses: 'x1' });
ok(D.status === 'ok' && D.amt === 250 && D.min === 4 && ['E1', 'L3'].indexOf(D.w[0]) >= 0 && D.rid && D.n === 2, 'draw ok min 4', D);
var sh = c.sheet_('הגרלת סכום'), v = sh.getDataRange().getValues(), hd = v[0];
ok(v.length === 2 && v[1][hd.indexOf('סכום')] == 250 && v[1][hd.indexOf('מינימום דפים')] == 4 && v[1][hd.indexOf('זוכה')] === D.w[0] && v[1][hd.indexOf('מוסדות')] === 'lapid', 'recorded winner + amount + min', v);
var D2 = q({ raffle: 'sumdraw', inst: 'lapid', amt: '250', min: '4', ses: 'x1' });
ok(D2.status === 'ok' && D2.w[0] !== D.w[0], 'no repeat in session', [D.w[0], D2.w[0]]);
ok(q({ raffle: 'sumdraw', inst: 'lapid', amt: '250', min: '4', ses: 'x1' }).status === 'error', 'pool empty in session');
// מינימום 2 באותו סשן — רק L2 נשאר
var D3 = q({ raffle: 'sumdraw', inst: 'lapid', amt: '250', min: '2', ses: 'x1' });
ok(D3.status === 'ok' && D3.w[0] === 'L2', 'min 2 adds L2', D3);
// מינימום 5 → רק L3
for (var k = 0; k < 15; k++) { var D5 = q({ raffle: 'sumdraw', inst: 'lapid', amt: '9', min: '5', dry: '1' }); if (D5.w[0] !== 'L3') { ok(false, 'min 5', D5); break; } }
ok(q({ raffle: 'sumdraw', inst: 'lapid', amt: '9', min: '6', dry: '1' }).status === 'error', 'min 6 → nobody');
// ברירת מחדל — 4
ok(q({ raffle: 'sumdraw', inst: 'lapid', amt: '9', dry: '1' }).min === 4, 'default min 4');
// הדגמה — בלי רישום
var rows0 = sh.getLastRow();
var DR = q({ raffle: 'sumdraw', inst: 'lapid', amt: '50', min: '2', ses: 'x3', dry: '1' });
ok(DR.status === 'ok' && DR.dry === 1 && !DR.rid && sh.getLastRow() === rows0, 'dry: not recorded', DR);
ok(q({ raffle: 'sumdraw', inst: 'lapid', amt: '5', min: '4', ex: 'E1,L3', dry: '1' }).status === 'error', 'ex excludes');
// אחידות: 3000 הגרלות בהדגמה, מינימום 2 (שלושה)
var cnt = {}; for (var j = 0; j < 3000; j++) { var x = q({ raffle: 'sumdraw', inst: 'lapid', amt: '5', min: '2', dry: '1' }).w[0]; cnt[x] = (cnt[x] || 0) + 1; }
ok(Object.keys(cnt).length === 3 && Object.keys(cnt).every(function (z) { return cnt[z] > 850 && cnt[z] < 1150; }), 'uniform', cnt);
ok(c.sheet_('הגרלות').getLastRow() === raf0, 'weekly raffles tab untouched');
ok(fired === 0, 'no pushes');
console.log(fails ? fails + ' / ' + n + ' FAILED' : 'OK ' + n);
process.exit(fails ? 1 : 0);
