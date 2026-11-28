// מפות נפרדות למפת בית המדרש (SCRIPT_VERSION 294) — `m` ריק = המפה הקיימת, `m=s` = לשונית השיבוץ.
// node tools/lapidtest/maps.js → קוד 1 אם בדיקה נכשלה.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var A = JSON.stringify({ items: [{ id: 'a' }] }), B = JSON.stringify({ items: [{ id: 'b' }] });
ok(post({ action: 'lapidput', map: A, rev: 'rev1', base: '', dev: 'd' }).status === 'ok', 'main put');
ok(get({ lapid: 'get' }).map === A, 'main get');
ok(get({ lapid: 'get', m: 's' }).rev === '', 'tab s empty');
ok(post({ action: 'lapidput', m: 's', map: B, rev: 'rev2', base: '', dev: 'd' }).status === 'ok', 's put');
ok(get({ lapid: 'get', m: 's' }).map === B && get({ lapid: 'get', m: 's' }).m === 's', 's get');
ok(get({ lapid: 'get' }).map === A && get({ lapid: 'get' }).rev === 'rev1', 'main untouched');
ok(W.priv.getSheetByName('מפת בית המדרש').d.length === 2, 'main rows');
ok(W.priv.getSheetByName('מפת בית המדרש — שיבוץ').d.length === 2, 's rows in private');
ok(!W.pub.getSheetByName('מפת בית המדרש — שיבוץ'), 'not public');
ok(get({ lapid: 'get', m: 'zz' }).status === 'error', 'unknown map');
ok(post({ action: 'lapidput', m: 's', map: B, rev: 'rev3', base: 'old', dev: 'd' }).status === 'conflict', 's conflict');
console.log(n + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
