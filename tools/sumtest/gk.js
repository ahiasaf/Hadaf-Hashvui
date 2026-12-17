// הגרלת סכום · מי משתתף - שכבות וכיתות (8.99.824) — sum4List_/sumDraw_ עם gk.
// node tools/sumtest/gk.js → קוד 1 אם בדיקה נכשלה. מזהים ושמות מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function q(p) { p.key = 'k'; return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function stu(id, nm, g, k) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', nm], ['משפחה', 'מ'], ['קוד ישיבה', 'lapid'], ['ישיבה', 'לפיד'], ['תפקיד', 'תלמיד'],
    ['שכבה', g], ['כיתה', k], ['טלפון', '05' + (10000000 + id.length * 7 + nm.length)]]);
  ['ב', 'ג', 'ד', 'ה'].forEach(function (d) { [d + '.', d + ':'].forEach(function (x) { c.appendCols_('לימוד', [['מזהה', id], ['מסלול', 'taanit'], ['דף', x]]); }); });
}
stu('Z1', 'אבי', 'ז', '1'); stu('Z2', 'בני', "ז'", '2');
stu('T1', 'גדי', 'ט', '1'); stu('T2', 'דני', 'ט׳', '2'); stu('T3', 'הלל', 'ט', '');
stu('Y1', 'ויקי', 'י״א', '3'); stu('N1', 'זאב', '', '');
var S = q({ raffle: 'sum4', inst: 'lapid', f: '1' }), by = {};
S.L.forEach(function (x) { by[x[0]] = x; });
ok(S.status === 'ok' && S.L.length === 7, 'list', S);
ok(by.Z2[5] === 'ז' && by.T2[5] === 'ט' && by.Y1[5] === 'יא' && by.Y1[6] === '3' && by.T3[6] === '' && by.N1[5] === '', 'grade/class normalized in list', S.L);
function pool(gk, k) {
  var seen = {};
  for (var i = 0; i < (k || 60); i++) {
    var D = q({ raffle: 'sumdraw', inst: 'lapid', amt: '10', min: '4', dry: '1', gk: gk });
    if (D.status !== 'ok') return D;
    seen[D.w[0]] = 1;
    if (gk && D.gk !== 1) return 'nogk';
  }
  return Object.keys(seen).sort().join(',');
}
ok(pool('') === 'N1,T1,T2,T3,Y1,Z1,Z2', 'no gk = everyone', pool(''));
ok(pool('ט') === 'T1,T2,T3', 'grade ט = whole grade incl. no class', pool('ט'));
ok(pool('ט|2,יא') === 'T2,Y1', 'class + grade', pool('ט|2,יא'));
ok(pool("ז'|1") === 'Z1', 'quotes in token normalized', pool("ז'|1"));
ok(pool('יב').message === 'אין מי להגריל', 'empty selection → error', pool('יב'));
var D = q({ raffle: 'sumdraw', inst: 'lapid', amt: '50', min: '4', ses: 's1', gk: 'ז' });
var sh = c.sheet_('הגרלת סכום'), v = sh.getDataRange().getValues(), hd = v[0];
ok(D.status === 'ok' && D.n === 2 && v[v.length - 1][hd.indexOf('שכבות')] === 'ז', 'recorded grades column', v);
var D2 = q({ raffle: 'sumdraw', inst: 'lapid', amt: '50', min: '4', ses: 's2' });
v = sh.getDataRange().getValues();
ok(D2.gk === 0 && v[v.length - 1][hd.indexOf('שכבות')] === 'כולם', 'no gk recorded as everyone', v);
console.log(fails ? 'FAILED ' + fails + '/' + n : 'OK ' + n);
process.exit(fails ? 1 : 0);
