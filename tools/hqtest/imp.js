// חידון חנוכה — ייבוא שאלות כשיש כבר תשובת בדיקה (clr=1, SCRIPT_VERSION 302). שמות מומצאים.
// node tools/hqtest/imp.js → קוד 1 אם בדיקה נכשלה.
var M = require('../snaptest/mock.js'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function G(W, P) { return JSON.parse(W.ctx.doGet({ parameter: P }).t); }
var W = M.makeWorld(), c = W.ctx;
c.sheet_('תלמידי הרשת').getRange(1, 1, 3, 6).setValues([['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי', 'טלפון'],
  ['lapid', 'ט', '1', 'כהן', 'אבי', ''], ['lapid', 'ט', '1', 'לוי', 'בני', '']]);
// גיליון הייבוא — "ספר" נפרד בדרייב
var src = c.sheet_('מקור-ייבוא');
src.getRange(1, 1, 3, 6).setValues([['שאלה', 'א', 'ב', 'ג', 'ד', 'נכונה'],
  ['ש1', 'א1', 'ב1', 'ג1', 'ד1', '2'], ['ש2', 'א2', 'ב2', 'ג2', 'ד2', '4']]);
var open0 = c.SpreadsheetApp.openById;
c.SpreadsheetApp.openById = function (id) { return id === 'SRC_SHEET_ID_0123456789ab' ? { getSheets: function () { return [src]; } } : open0(id); };
var adm = G(W, { hq: 'adm', key: 'k' }), K = adm.k;
adm.qs.forEach(function (q) { G(W, { hq: 'qpub', key: 'k', id: q.id, v: '1' }); });
G(W, { hq: 'open', key: 'k', v: '1' });
var ids = G(W, { hq: 'qs', k: K }).qs.map(function (q) { return q.id; }), a = {}; ids.forEach(function (i) { a[i] = 0; });
ok(G(W, { hq: 'put', k: K, u: 'testu00001', g: 'ט', cl: '1', n: 'כהן אבי', a: JSON.stringify(a) }).status === 'ok', 'test answer');
ok(G(W, { hq: 'me', k: K, g: 'ט', cl: '1', n: 'כהן אבי' }).done === 1, 'blocked before');
var r = G(W, { hq: 'imp', key: 'k', ss: 'SRC_SHEET_ID_0123456789ab' });
ok(r.status === 'error' && /1 תשובות/.test(r.message), 'refuses without force', r);
r = G(W, { hq: 'imp', key: 'k', ss: 'SRC_SHEET_ID_0123456789ab', force: '1', clr: '1' });
ok(r.status === 'ok' && r.n === 2 && r.moved === 1 && r.left === 0, 'imported + moved', r);
ok(W.priv.getSheetByName('חידון חנוכה — לפני הייבוא') && W.priv.getSheetByName('חידון חנוכה — לפני הייבוא').getLastRow() === 2, 'backup tab private, 1 row');
ok(!W.pub.getSheetByName('חידון חנוכה — לפני הייבוא'), 'not public');
ok(!G(W, { hq: 'me', k: K, g: 'ט', cl: '1', n: 'כהן אבי' }).done, 'name free again');
var q = G(W, { hq: 'qs', k: K });
ok(q.qs.length === 2 && q.qs[0].q === 'ש1' && JSON.stringify(q).indexOf('"k"') < 0, 'new questions, no key', q.qs);
var res = G(W, { hq: 'res', key: 'k' });
ok(res.nq === 2 && !res.cls.some(function (x) { return x.st.some(function (s) { return s.n === 'כהן אבי' && s.m; }); }), 'results clean', res);
ok(G(W, { hq: 'imp', key: 'k', ss: 'SRC_SHEET_ID_0123456789ab', force: '1' }).status === 'ok', 'force without answers ok');
console.log(fails ? 'FAILED ' + fails + '/' + n : 'OK ' + n);
process.exit(fails ? 1 : 0);
