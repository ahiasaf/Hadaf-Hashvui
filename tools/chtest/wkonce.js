// הגרלת השולחנות השבועית — אחת ליום ראשון, לפי "אתגר-הגרלות" (8.99.683). מזהים מומצאים.
// node tools/chtest/wkonce.js → קוד 1 אם בדיקה נכשלה.
var T = require('./tables.js'), c = T.c, fails = 0, n = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
var U = { test: false };
function msRows() { return c.chTab_(c.CH_MS_, c.CH_MS_COLS_).rows.filter(function (r) { return r['בדיקה'] !== 'כן'; }); }
function outs() { return c.chTab_(c.CH_SEAT_, c.CH_SEAT_COLS_).rows.filter(function (r) { return r['סיבה'] === c.CH_WK_OUT_; }).length; }
function dups() { return c.chTab_(c.RAF_DUP_TAB_, c.RAF_DUP_COLS_).rows.length; }
// סוגרים הגרלות פתוחות מהעולם של tables.js
var M0 = T.sync(T.D1 + 9);
M0.ms.filter(function (m) { return [c.CH_M_.open, c.CH_M_.zero, c.CH_M_.ready, c.CH_M_.pend].indexOf(m.st) >= 0; }).forEach(function (m) {
  var MT = c.chTab_(c.CH_MS_, c.CH_MS_COLS_);
  MT.rows.forEach(function (r) { if (String(r['הגרלה']) === String(m.k) && r['בדיקה'] !== 'כן') { r['מצב'] = c.CH_M_.none; c.chPut_(MT, r); } });
});
var M1 = T.sync(T.D1 + 10);
var tb = Object.keys(M1.tb).filter(function (t) { return M1.tb[t].length === 4; })[0];
M1.tb[tb].forEach(function (id, i) { T.learn(id, T.D1 + 10 + i * 0.01); });
T.at(T.D1 + 10.2); T.exec();
var SUN = '2026-12-06';
var n0 = msRows().length;
var o1 = c.chAct_(U, { sun: SUN }, 'open');
ok(o1.status === 'ok' && msRows().length === n0 + 1, 'weekly open', o1);
var row = msRows()[msRows().length - 1];
ok(c.rafDayOf_(row['יום ההגרלה']) === SUN, 'row carries the Sunday', row['יום ההגרלה']);
var out1 = outs();
// ההרצה "נעצרה" אחרי הפתיחה — ההרצה הבאה ממשיכה את אותה הגרלה, בלי הקפאה/יציאות נוספות ובלי רישום
var o2 = c.chAct_(U, { sun: SUN }, 'open');
ok(o2.status === 'dup' && !o2.done && o2.ms === o1.ms, 'undecided → resume same', o2);
ok(msRows().length === n0 + 1 && outs() === out1 && dups() === 0, 'no new row, no exits, no log', [msRows().length, outs(), dups()]);
var d1 = c.chAct_(U, { ms: String(o1.ms), rq: 'auto20261206' }, 'draw');
ok(d1.status === 'ok' && d1.sel, 'draw', d1);
var o3 = c.chAct_(U, { sun: SUN }, 'open');
ok(o3.status === 'dup' && !o3.done && o3.sel === d1.sel, 'pending approval → resume with the selection', o3);
// הוכרעה (אושרה) — פתיחה נוספת לאותו יום ראשון נחסמת ונרשמת
var MT = c.chTab_(c.CH_MS_, c.CH_MS_COLS_);
MT.rows.forEach(function (r) { if (String(r['הגרלה']) === String(o1.ms) && r['בדיקה'] !== 'כן') { r['מצב'] = c.CH_M_.ok; c.chPut_(MT, r); } });
var o4 = c.chAct_(U, { sun: SUN, via: 'יום ראשון' }, 'open');
ok(o4.status === 'dup' && o4.done === 1, 'decided → blocked', o4);
ok(msRows().length === n0 + 1 && outs() === out1 && dups() === 1, 'no second raffle, no exits, logged once', [msRows().length, outs(), dups()]);
// דרך chAutoSun_ (המסלול של יום ראשון)
var st = { day: SUN };
var r5 = c.chAutoSun_(c.PropertiesService.getScriptProperties(), st, SUN, 'יום ראשון');
ok(/^כבר הוגרלה/.test(r5) && msRows().length === n0 + 1, 'chAutoSun_ blocked', r5);
// "הגרלה עכשיו" ידנית ובונוס (בלי sun) — לא מושפעים מהשבועית
var o6 = c.chAct_(U, {}, 'open');
ok(o6.status !== 'dup', 'manual open without sun is not the weekly', o6);
console.log('checks', n, 'fails', fails);
process.exit(fails ? 1 : 0);
