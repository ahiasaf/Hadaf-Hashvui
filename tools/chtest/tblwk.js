// "דחוף" · הגרלת שולחנות לפי שבוע ההגרלה (המשך 15.12 ב' · 8.99.816): wk/day ב-chAdm_ — מרגע הבחירה בפועל, לא מהתכנון ולא מהאישור.
// (היום עצמו — rafDay_, אותה פונקציה של ההגרלה השבועית; המדמה של Utilities לא מעצב d.M.)
// node tools/chtest/tblwk.js → קוד 1 אם בדיקה נכשלה. העולם המומצא של tables.js.
var T = require('./tables.js'), c = T.c;
var fails = 0, n = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
var U = { test: false };
T.exec();
var MT = c.chTab_(c.CH_MS_, c.CH_MS_COLS_), rows = MT.rows.filter(function (r) { return r['בדיקה'] !== 'כן'; });
ok(rows.length >= 1 && rows[0]['נבחרה'], 'world has a draw with a table', rows.length);
// עוד שלוש הגרלות דמה — אותו שולחן, מספר הגרלה אחר
[1, 2, 3].forEach(function (i) { var o = {}; for (var q in rows[0]) if (q !== '_r') o[q] = rows[0][q]; o['הגרלה'] = String(900 + i); c.chPut_(MT, o); rows.push(o); });
function set(r, o) { for (var k in o) r[k] = o[k]; c.chPut_(MT, r); }
// שבוע 10 = 6.12–12.12.2026, שבוע 11 = 13.12–19.12, שבוע 12 = 20.12 (PROG_START 4.10)
// א. תוכנן בשבוע 10, נבחר בשבוע 11, אושר בשבוע 12
set(rows[0], { 'מועד הגרלה': '2026-12-06T18:00:00Z', 'נבחרה ב': '2026-12-13T18:05:00Z', 'אושר ב': '2026-12-21T09:00:00Z' });
// ב. המועד המתוכנן נערך אחרי הבחירה (לשבוע 12)
set(rows[1], { 'מועד הגרלה': '2026-12-20T18:00:00Z', 'נבחרה ב': '2026-12-13T18:05:00Z', 'אושר ב': '2026-12-14T09:00:00Z' });
// ג. רגע הבחירה בפועל ידוע, בלי מועד מתוכנן
set(rows[2], { 'מועד הגרלה': '', 'נבחרה ב': '2026-12-06T18:05:00Z', 'אושר ב': '2026-12-07T09:00:00Z' });
// ד. אין רגע בחירה מהימן — רק תכנון ואישור
set(rows[3], { 'מועד הגרלה': '2026-12-13T18:00:00Z', 'נבחרה ב': '', 'אושר ב': '2026-12-14T09:00:00Z' });
T.exec();
var AD = c.chAdm_(c.chSync_(U), U), by = {};
AD.ms.forEach(function (x) { by[String(x.k)] = x; });
var R = rows.map(function (r) { return by[String(r['הגרלה'])]; }), d13 = c.rafDay_(new Date('2026-12-13T18:05:00Z'));
R.forEach(function (x, i) { console.log('  ' + 'אבגד'[i] + '. wk=' + JSON.stringify(x && x.wk) + ' day=' + JSON.stringify(x && x.day)); });
ok(R[0] && R[0].wk === 11 && R[0].day === d13, 'planned wk10, picked wk11, approved wk12 → 11 (pick)', R[0] && [R[0].wk, R[0].day]);
ok(R[1] && R[1].wk === 11 && R[1].day === d13, 'planned date edited after pick (to wk12) → still 11', R[1] && [R[1].wk, R[1].day]);
ok(R[2] && R[2].wk === 10 && R[2].day === c.rafDay_(new Date('2026-12-06T18:05:00Z')), 'actual pick known, no plan → 10', R[2] && [R[2].wk, R[2].day]);
ok(R[3] && R[3].wk === '' && R[3].day === '', 'no reliable pick → no week (old display), not the planned date', R[3] && [R[3].wk, R[3].day]);
ok(R[0] && +R[0].okAt === Date.parse('2026-12-21T09:00:00Z') && R[3].date === '2026-12-13T18:00:00Z', 'approval and planned date kept as is', R[0] && R[0].okAt);
console.log(fails ? fails + '/' + n + ' failed' : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
