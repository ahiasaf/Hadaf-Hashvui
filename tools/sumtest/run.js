// הגרלת סכום חיה (8.99.649) — sum4List_/sumDraw_ מול apps-script.gs בזיכרון.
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
var before = JSON.stringify(W.dump ? W.dump() : '');
ok(raf({ raffle: 'sum4' }).status === 'denied', 'sum4 without key denied');
var S = raf({ raffle: 'sum4', key: 'k', f: '1' });
var ids = S.L.map(function (x) { return x[0]; });
ok(S.status === 'ok' && S.min === 4, 'list ok', S);
ok(JSON.stringify(ids.slice().sort()) === JSON.stringify(['A1', 'C1', 'H1']), 'exactly A1 C1 H1', ids);
ok(S.L.filter(function (x) { return x[0] === 'H1'; })[0][4] === 6, 'H1 counted 6', S.L);
ok(S.L.filter(function (x) { return x[0] === 'C1'; })[0][4] === 4, 'C1 counted 4 across masechtot', S.L);
var nm = S.L.map(function (x) { return x[1]; });
ok(JSON.stringify(nm) === JSON.stringify(nm.slice().sort()), 'sorted by name', nm);
ok(S.cs.length === 3, 'institutions list', S.cs);
// הגרלה
ok(raf({ raffle: 'sumdraw', key: 'k' }).status === 'error', 'no amount → error');
ok(raf({ raffle: 'sumdraw', key: 'k', amt: '0' }).status === 'error', 'amount 0 → error');
var raf0 = c.sheet_('הגרלות').getLastRow();
var D = raf({ raffle: 'sumdraw', key: 'k', amt: '250', ses: 'x1' });
ok(D.status === 'ok' && D.amt === 250 && ids.indexOf(D.w[0]) >= 0 && D.rid && !D.dry, 'draw ok', D);
var sh = c.sheet_('הגרלת סכום'), v = sh.getDataRange().getValues(), hd = v[0];
ok(v.length === 2 && v[1][hd.indexOf('סכום')] == 250 && v[1][hd.indexOf('זוכה')] === D.w[0], 'recorded winner + amount', v);
var D2 = raf({ raffle: 'sumdraw', key: 'k', amt: '250', ses: 'x1' });
var D3 = raf({ raffle: 'sumdraw', key: 'k', amt: '250', ses: 'x1' });
var three = [D.w[0], D2.w[0], D3.w[0]];
ok(three.filter(function (x, i) { return three.indexOf(x) === i; }).length === 3, 'no repeat in session', three);
ok(raf({ raffle: 'sumdraw', key: 'k', amt: '250', ses: 'x1' }).status === 'error', 'pool empty in session');
ok(raf({ raffle: 'sumdraw', key: 'k', amt: '100', ses: 'x2' }).status === 'ok', 'new session — all back');
// הדגמה — בלי רישום
var rows0 = sh.getLastRow();
var DR = raf({ raffle: 'sumdraw', key: 'k', amt: '50', ses: 'x3', dry: '1' });
ok(DR.status === 'ok' && DR.dry === 1 && !DR.rid && sh.getLastRow() === rows0, 'dry: not recorded', DR);
// סינון מוסדות + ex
for (var k = 0; k < 20; k++) {
  var Di = raf({ raffle: 'sumdraw', key: 'k', amt: '5', insts: 'givat', dry: '1' });
  if (Di.w[0] !== 'A1') { ok(false, 'insts filter', Di.w); break; }
}
ok(raf({ raffle: 'sumdraw', key: 'k', amt: '5', insts: 'givat', ex: 'A1', dry: '1' }).status === 'error', 'ex excludes');
// אחידות: 3000 הגרלות בהדגמה
var cnt = {}; for (var j = 0; j < 3000; j++) { var x = raf({ raffle: 'sumdraw', key: 'k', amt: '5', dry: '1' }).w[0]; cnt[x] = (cnt[x] || 0) + 1; }
ok(Object.keys(cnt).every(function (q) { return cnt[q] > 850 && cnt[q] < 1150; }), 'uniform', cnt);
ok(c.sheet_('הגרלות').getLastRow() === raf0, 'weekly raffles tab untouched');
ok(fired === 0, 'no pushes');
console.log(fails ? fails + ' / ' + n + ' FAILED' : 'OK ' + n);
process.exit(fails ? 1 : 0);
