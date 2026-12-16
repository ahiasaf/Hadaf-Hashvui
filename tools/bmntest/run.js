// סקר בית המדרש הנודד (8.99.823) - ?bmn=vote / ?bmn=res מול apps-script.gs בזיכרון.
// node tools/bmntest/run.js → קוד 1 אם בדיקה נכשלה. נתוני דמה בלבד.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
function keys() { var s = W.priv.getSheetByName('בית מדרש נודד - מפתחות'); return s ? s.d : []; }
var A = 'a1'.repeat(16), B = 'b2'.repeat(16);
ok(get({ bmn: 'res' }).status === 'denied', 'res without key denied');
ok(get({ bmn: 'res', key: 'wrong' }).status === 'denied', 'res wrong key denied');
ok(get({ bmn: 'vote', bk: 'zz', pl: 'מכבים' }).status === 'error', 'bad key');
ok(get({ bmn: 'vote', bk: A, pl: '' }).status === 'error', 'no place');
var r = get({ bmn: 'vote', bk: A, pl: 'מכבים' });
ok(r.status === 'ok' && r.saved, 'first vote saved', r);
r = get({ bmn: 'vote', bk: A, pl: 'מכבים' });
ok(r.status === 'ok' && r.dup && !r.saved, 'same key again → dup', r);
r = get({ bmn: 'vote', bk: A, pl: 'רעות' });
ok(r.dup, 'same key other place → dup', r);
ok(get({ bmn: 'vote', bk: B, pl: 'רעות' }).saved, 'second browser saved');
var R = get({ bmn: 'res', key: 'k' });
ok(R.status === 'ok' && R.total === 2, 'res total 2', R);
var m = {}; (R.list || []).forEach(function (x) { m[x.p] = x.n; });
ok(m['מכבים'] === 1 && m['רעות'] === 1, 'counts per place', R.list);
var K = keys();
ok(K.length === 3, 'header + 2 hashed keys', K);
var flat = JSON.stringify(K);
ok(flat.indexOf(A) < 0 && flat.indexOf(B) < 0, 'raw keys not stored');
ok(flat.indexOf('מכבים') < 0 && flat.indexOf('רעות') < 0, 'no place in keys tab');
ok(!W.pub.getSheetByName('בית מדרש נודד - מפתחות'), 'keys tab not in public sheet');
var allPub = JSON.stringify(W.pub.tabs) + JSON.stringify(W.priv.tabs, function (k, v) { return k === 'ss' ? undefined : v; });
ok(allPub.indexOf('מכבים') < 0, 'no place names in any sheet');
console.log(n - fails + '/' + n);
process.exit(fails ? 1 : 0);
