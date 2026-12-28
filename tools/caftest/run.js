// שוברי קפיטריה (8.99.821) — מול apps-script.gs בזיכרון. node tools/caftest/run.js → קוד 1 אם נכשל.
// שמות מומצאים (אותיות), בלי טלפונים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function G(p) { return JSON.parse(c.doGet({ parameter: p }).t); }
var seq = 0;
function mark(inst, g, k, name, day, slot, kind, title) {
  c.appendCols_('עמדת לימוד', [['מזהה', 'm' + (++seq)], ['שבוע', '5'], ['יום', day], ['קוד עמדה', slot], ['סוג', kind || 'שיעור'],
    ['שכבה', g], ['כיתה', k], ['שם', name], ['קוד ישיבה', inst], ['כותרת', title || '']]);
}
function join(id, first, last, inst, g, k, role) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', last], ['קוד ישיבה', inst || 'lapid'], ['ישיבה', 'לפיד'],
    ['תפקיד', role || 'תלמיד'], ['שכבה', g], ['כיתה', k]]);
}
function days(k) { var o = []; for (var i = 1; i <= k; i++) o.push('2026-11-' + ('0' + i).slice(-2)); return o; }
// א — 10 שיעורי הפסקה (B10), וגם כפילות באותו יום+עמדה, שיעורי כיתה, נודד, תפילה ותורנות → בדיוק 10.
days(10).forEach(function (d) { mark('lapid', 'ז', '2', 'אלף בית', d, 'B10'); });
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-01', 'B10');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-01', 'L3');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-02', 'Noded');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-03', 'Pray');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-11', 'B1230', 'שיעור', 'תורנות ז4');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-12', 'B1430', 'שיעור', 'לקחו גמרות');
mark('lapid', 'ז', '2', 'אלף בית', '2026-11-13', 'B1230', 'דף');
// ב — 3 שיעורים (B1230 ו-B1430 באותו יום = שניים).
mark('lapid', 'ח', '1', 'גימל דלת', '2026-11-01', 'B1230'); mark('lapid', 'ח', '1', 'גימל דלת', '2026-11-01', 'B1430');
mark('lapid', 'ח', '1', 'גימל דלת', '2026-11-02', 'B10');
// ג — ישיבה אחרת, 12 שיעורים → לא נספר.
days(12).forEach(function (d) { mark('other', 'ז', '1', 'הא וו', d, 'B10'); });
// ד — 52 שיעורים → מחזור שלם (75) ועוד 10.
days(26).forEach(function (d) { mark('lapid', 'ט', '3', 'זין חית', d, 'B10'); mark('lapid', 'ט', '3', 'זין חית', d, 'B1230'); });
join('dev-a', 'בית', 'אלף', 'lapid', 'ז', '2');
join('dev-b', 'גימל', 'דלת', 'lapid', 'ח', '1');
join('dev-c', 'וו', 'הא', 'other', 'ז', '1');

var Mk = c.cafMarks_();
ok(c.cafCnt_(Mk['ז|2|אלף בית']) === 10, 'count א = 10', c.cafCnt_(Mk['ז|2|אלף בית']));
ok(c.cafCnt_(Mk['ח|1|גימל דלת']) === 3, 'count ב = 3');
ok(!Object.keys(Mk).some(function (k) { return /הא וו/.test(k); }), 'other yeshiva not counted');
ok(c.cafCnt_(Mk['ט|3|זין חית']) === 52, 'count ד = 52');
ok(JSON.stringify(c.cafEarn_(9)) === '[]' && JSON.stringify(c.cafEarn_(10)) === '[10]' && JSON.stringify(c.cafEarn_(30)) === '[10,25]' &&
   JSON.stringify(c.cafEarn_(50)) === '[10,25,40]' && JSON.stringify(c.cafEarn_(60)) === '[10,25,40,10]', 'tiers');
ok(JSON.stringify(c.cafNext_(3)) === '{"need":7,"amt":10}' && JSON.stringify(c.cafNext_(10)) === '{"need":20,"amt":25}' &&
   JSON.stringify(c.cafNext_(50)) === '{"need":10,"amt":10}', 'next tier');

// המתג כבוי — הכול חסום, ואין כתיבה.
ok(G({ caf: 'me', id: 'dev-a' }).on === false, 'off: no card');
W.props.CAF_PIN = '4321';
ok(G({ caf: 'pos', pin: '4321' }).status === 'off', 'off: pos closed');
ok(G({ caf: 'buy', pin: '4321', k: 'ז|2|אלף בית', code: '1111', amt: 10, op: 'opxxxxxx1' }).status === 'off', 'off: buy blocked');
ok(G({ caf: 'nc', id: 'dev-a' }).status === 'off', 'off: new code blocked');
var A0 = G({ caf: 'adm', key: 'k' });
ok(A0.status === 'ok' && A0.on === false && !W.priv.getSheetByName('קפיטריה — יתרות').d.length, 'off: admin reads, no issuance', A0);
// כרטיס השיעורים (28.12): כבוי ופיצ'ר סגור — כלום; פתוח לכולם — רק הספירה, בלי כתיבה.
ok(!G({ caf: 'me', id: 'dev-a' }).ls, 'ls closed: nothing');
W.props.FEAT_OPEN = JSON.stringify({ cafls: 'all' });
var la = G({ caf: 'me', id: 'dev-a' }), lb = G({ caf: 'me', id: 'dev-b' }), lc = G({ caf: 'me', id: 'dev-c' });
ok(la.ls && la.on === false && la.n === 10 && !la.code && lb.n === 3 && !lc.ls, 'ls open: count only', [la, lb, lc]);
ok(!W.priv.getSheetByName('קפיטריה — יתרות').d.length, 'ls: no writes');
delete W.props.FEAT_OPEN;
ok(c.cafAmtOk_(15, [5, 10]) && c.cafAmtOk_(5, [5, 10]) && !c.cafAmtOk_(7, [5, 10]) && !c.cafAmtOk_(0, [5, 10]), 'amount combos');
ok(G({ caf: 'set', on: '1' }).status === 'denied', 'toggle needs key');
ok(G({ caf: 'set', key: 'k', on: '1' }).on === true, 'toggle on');

// כרטיס התלמיד.
var a = G({ caf: 'me', id: 'dev-a' });
ok(a.on && a.n === 10 && a.bal === 10 && JSON.stringify(a.v) === '[10]' && /^\d{4}$/.test(a.code) && a.nx.need === 20 && a.nx.amt === 25, 'card א', a);
var b = G({ caf: 'me', id: 'dev-b' });
ok(b.n === 3 && b.bal === 0 && b.nx.need === 7 && b.nx.amt === 10, 'card ב: 7 more', b);
ok(G({ caf: 'me', id: 'dev-c' }).none === 1, 'other yeshiva: no card');
ok(G({ caf: 'me', id: 'nobody' }).none === 1, 'unknown device: no card');
ok(G({ caf: 'me', id: 'dev-a' }).code === a.code, 'code is stable');
ok(!!W.priv.getSheetByName('קפיטריה — יתרות') && !W.pub.getSheetByName('קפיטריה — יתרות'), 'tabs are private');

// הקופה.
ok(G({ caf: 'pos', pin: '0000' }).status === 'denied', 'wrong pin');
ok(G({ caf: 'pos', pin: '4321' }).status === 'ok', 'pin ok');
ok(G({ caf: 'find', pin: '4321', q: 'אלף בית', code: a.code === '1234' ? '1235' : '1234' }).status === 'none', 'wrong code → none');
var f = G({ caf: 'find', pin: '4321', q: 'בית אלף', code: a.code });
ok(f.status === 'ok' && f.bal === 10 && f.k === 'ז|2|אלף בית', 'find by name + code', f);
ok(G({ caf: 'buy', pin: '4321', k: f.k, code: a.code, amt: 7, op: 'opxxxxxx1' }).status === 'bad', 'free amount refused');
ok(G({ caf: 'buy', pin: '4321', k: f.k, code: a.code, amt: 15, op: 'opxxxxxx1' }).status === 'over', 'over balance refused');
var by = G({ caf: 'buy', pin: '4321', k: f.k, code: a.code, amt: 10, op: 'opxxxxxx2' });
ok(by.status === 'ok' && by.bal === 0, 'buy 10', by);
var by2 = G({ caf: 'buy', pin: '4321', k: f.k, code: a.code, amt: 10, op: 'opxxxxxx2' });
ok(by2.status === 'ok' && by2.dup === 1 && by2.bal === 0, 'double click → one row', by2);
ok(W.priv.getSheetByName('קפיטריה — רכישות').d.length === 2, 'exactly one purchase row');
ok(G({ caf: 'buy', pin: '4321', k: f.k, code: a.code, amt: 10, op: 'opxxxxxx3' }).status === 'over', 'no balance left');

// קוד חדש — לא באותו יום.
var a2 = G({ caf: 'me', id: 'dev-a' });
ok(a2.nc === 0 && a2.us === 10 && a2.bal === 0, 'no new-code offer on purchase day', a2);
// "מחר": הקוד והרכישה זזים אחורה ביום.
var sh = W.priv.getSheetByName('קפיטריה — רכישות'); sh.d[1][0] = '2026-11-20 10:00:00';
var bs = W.priv.getSheetByName('קפיטריה — יתרות'); bs.d.forEach(function (r, i) { if (i && r[0] === 'ז|2|אלף בית') r[5] = '2026-11-19 09:00:00'; });
var a3 = G({ caf: 'me', id: 'dev-a' });
ok(a3.nc === 1, 'offer after the purchase day', a3);
var a4 = G({ caf: 'nc', id: 'dev-a' });
ok(a4.code && a4.code !== a.code && a4.nc === 0, 'new code', [a.code, a4.code]);
ok(G({ caf: 'find', pin: '4321', q: 'אלף', code: a.code }).status === 'none', 'old code no longer works');

// הנהלת החשבונות.
var A = G({ caf: 'adm', key: 'k' });
ok(A.on && A.pin && A.tot.er === 10 + 75 && A.tot.us === 10 && A.tot.bal === 75, 'admin totals', A.tot);
ok(A.ctl.marks === 65 && A.ctl.stu === 3 && A.ctl.ten === 2, 'control numbers', A.ctl);
ok(A.log.length === 1 && A.log[0].amt === 10 && A.mon.length === 1 && A.mon[0].sum === 10, 'log + monthly', [A.log, A.mon]);
ok(G({ caf: 'pin', key: 'k', v: '12' }).status === 'bad', 'pin too short');
ok(G({ caf: 'set', key: 'k', on: '0' }).on === false && G({ caf: 'me', id: 'dev-a' }).on === false, 'toggle off again');
console.log((n - fails) + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
