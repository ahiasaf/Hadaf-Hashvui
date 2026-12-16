// שובר מוכן בלי אפליקציה — פתיחה בוואטסאפ שנרשמת לשובר ולנמען המדויקים (המשך 15.12 ב' · 8.99.817 · SCRIPT_VERSION 368),
// במקום "יצאה ✓". ?raffle=vwa מול apps-script.gs בזיכרון.
// node tools/rafgen/vtexact.js → קוד 1 אם בדיקה נכשלה. מזהים, טלפונים ושוברים — מומצאים (נתוני דמה). לא נשלח דבר.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
c.ghFire_ = function () { return { status: 'ok' }; };
c.UrlFetchApp.fetch = function () { throw new Error('אסור לפנות החוצה בבדיקה'); };
c.hgSoon_ = function () {};
function F(d) { return '050' + new Array(8).join(String(d)); }
var CO = { m: { givat: { n: 'רכז', ph: F(8) } } };
c.rafCoords_ = function () { return CO; };
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
/* צירופי נמען: x1 תלמיד תקין · x2 תלמיד והורה תקינים (שניים) · x3 אין לתלמיד, יש להורה · x4 אין לשניהם → רכז ·
   x5 אותו מספר, ההורה רשם → אבא · x6 אותו מספר, לא ההורה רשם → תלמיד · x7 תלמיד לא תקין, אין הורה, אין רכז → אין נמען */
var KIDS = [['AmX1', F(1), '', ''], ['AmX2', F(2), F(5), ''], ['AmX3', '', F(6), ''], ['AmX4', '12', '', ''],
            ['AmX5', F(7), F(7), '1'], ['AmX6', F(9), F(9), ''], ['AmX7', '123', '', '']];
KIDS.forEach(function (k) {
  c.appendCols_('לומדים', [['מזהה', k[0]], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', k[0] === 'AmX7' ? 'nowhere' : 'givat'], ['תפקיד', 'תלמיד'],
    ['טלפון', k[1]], ['טלפון ההורה', k[2]], [c.PKID_COL_, k[3]]]);
});
function win(key, id) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', id === 'AmX7' ? 'nowhere' : 'givat'], ['מקום', key],
    ['ישיבה', 'givat'], ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', 'א ב'], ['פורסם', ago(21)]]);
}
var CODES = KIDS.map(function (k, i) { win('x' + (i + 1), k[0]); return 'x' + (i + 1); });
var rows = [];
CODES.forEach(function (k, i) { rows.push({ t: 'ספר', p: 'book', c: 'BK-' + i, u: 'https://x.example/b' + i, x: '2099-03-31' }); });
['P-1', 'P-2'].forEach(function (cd) { rows.push({ t: 'פיצה', p: 'pizza', c: cd, u: 'https://x.example/' + cd, x: '2099-03-31' }); });
post({ action: 'vchadd', key: 'k', rows: rows });
CODES.forEach(function (k, i) { ok(raf({ raffle: 'vpick', id: 'co', ct: c.rafCoTok_('R1', KIDS[i][0]), rid: 'R1', p: 'book' }).v, 'pick → voucher ' + k); });
function wadm() { var L = raf({ raffle: 'wadm', key: 'k' }), by = {}; (L.list || []).forEach(function (e) { e.w.forEach(function (x) { by[x.code] = x; }); }); return by; }
function wmsg() { var L = raf({ raffle: 'wmsg', key: 'k' }), by = {}; L.list.concat(L.none).forEach(function (o) { by[o.code] = o; }); return by; }
function col(code, name) { var T = c.rafRead_(); return T.c(c.rafLn_(T, c.rafById_(T, 'R1'), code), name); }
function vwa(code, o, st) { return raf({ raffle: 'vwa', key: 'k', s: st || 'rec', rid: 'R1', code: code, vid: o.vid, to: o.to, h: o.h, ct: o.ct }); }
/* כל מה שאסור שישתנה מהפתיחה: כל עמודות ההגרלה מלבד הרישום החדש, וכל טבלת השוברים (נשלח, נצפה, מומש, מלאי). */
function snap() {
  var T = c.rafRead_(), V = c.vchTbl_(false), i = T.ix[c.WM_VWA_COL_];
  return JSON.stringify(T.rows.map(function (r) { return r.filter(function (_, j) { return j !== i; }); })) + '|' + JSON.stringify(V.rows);
}

var B = wadm(), G = wmsg();
var EXP = { x1: ['s', F(1)], x2: ['s', F(2)], x3: ['d', F(6)], x4: ['c', F(8)], x5: ['d', F(7)], x6: ['s', F(9)], x7: ['n', ''] };
Object.keys(EXP).forEach(function (k) {
  var w = B[k] && B[k].vw2;
  console.log('  ' + k + ' → ' + (w && w.to) + ' · ' + (w && (w.to === 'c' ? w.co.ph : w.ph)));
  ok(B[k].vq === 1 && w && w.to === EXP[k][0] && (w.to === 'c' ? w.co.ph : w.ph || '') === EXP[k][1], 'recipient rule ' + k, w);
  ok(G[k] && G[k].to === EXP[k][0] && G[k].vid === B[k].v.id && G[k].h === w.h, 'same recipient in the winners list ' + k, G[k]);
});
/* הודעת זכייה קודמת לרכז — אינה מחליפה נמען לשובר */
var T0 = c.rafRead_(); c.rafSet_(T0, { lines: [c.rafLn_(T0, c.rafById_(T0, 'R1'), 'x1')] }, [[c.WM_COL_, ago(9) + ' · רכז · p']]); c.SpreadsheetApp.flush();
ok(wadm().x1.vw2.to === 's' && wmsg().x1.to === 's', 'old winning message to the coordinator does not switch the voucher recipient');

/* אין כפתור אישור: k=3 נדחה, בלי כתיבה */
var s0 = snap();
var K3 = raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'x1', k: '3', vid: B.x1.v.id });
ok(K3.status === 'error' && snap() === s0 && col('x1', c.WM_VOK_COL_) === '', 'k=3 confirm refused, nothing written', K3);

/* פתיחה — נרשמת לשובר ולנמען, בלי לשנות שום עמודה אחרת */
var o1 = wmsg().x1, s1 = snap(), R1 = vwa('x1', o1);
var rec = String(col('x1', c.WM_VWA_COL_)).split(' · ');
console.log('  פתיחה x1 →', JSON.stringify(R1), '· רישום: [מועד, ' + rec.slice(1).join(', ') + ']');
ok(R1.status === 'ok' && R1.at && R1.vid === o1.vid && rec[1] === o1.vid && rec[2] === 's' && rec[3] === o1.h, 'open → recorded for this voucher + recipient', R1);
ok(snap() === s1, 'open → no other raffle column and nothing in the voucher table changed (sent/seen/used/stock)');
ok(wadm().x1.vq === 0 && wadm().x1.vw2.vwa === R1.at, 'open → task leaves "urgent"', wadm().x1);
var g1 = wmsg().x1;
ok(g1 && g1.vwa === R1.at && g1.vt, 'winners list keeps it, with the opened-in-WhatsApp time (after reload)', g1);
/* פתיחה חוזרת — אידמפוטנטית */
var s2 = snap(), c2 = col('x1', c.WM_VWA_COL_), R1b = vwa('x1', g1);
ok(R1b.at === R1.at && R1b.again && col('x1', c.WM_VWA_COL_) === c2 && snap() === s2, 'reopen same match → same answer, no rewrite', R1b);

/* כרטיס מיושן: שובר שהוחלף — לא נרשם, והחלופי נשאר בדחוף */
var o2 = wmsg().x2, SW = raf({ raffle: 'vswap', key: 'k', rid: 'R1', code: 'x2', p: 'pizza' }), n2 = wadm().x2;
ok(SW.status === 'ok' && n2.v.id !== o2.vid && n2.vq === 1, 'swap → replacement voucher, open task', [SW.status, n2.v.id]);
var s3 = snap(), R2 = vwa('x2', o2);
ok(R2.out === 'stale' && !R2.at && col('x2', c.WM_VWA_COL_) === '' && snap() === s3 && wadm().x2.vq === 1, 'old card → stale, nothing written, replacement stays', R2);
/* החלופי עם הכרטיס החדש — נרשם רק לו */
var R2b = vwa('x2', wmsg().x2);
ok(R2b.at && String(col('x2', c.WM_VWA_COL_)).split(' · ')[1] === n2.v.id && wadm().x2.vq === 0, 'new card → only the replacement', R2b);
ok(vwa('x2', o2).out === 'stale', 'old card after the new one opened → still stale');

/* נמען שהוחלף — לא נרשם; רישום ישן לנמען אחר לא מסתיר את המשימה */
var o3 = wmsg().x3;
ok(vwa('x3', o3).at, 'x3 opened to the father');
var L = c.sheet_('לומדים'), lv = L.getDataRange().getValues(), hd = lv[0];
for (var r = 1; r < lv.length; r++) if (lv[r][hd.indexOf('מזהה')] === 'AmX3') L.getRange(r + 1, hd.indexOf('טלפון') + 1).setValue(F(3));
c.SpreadsheetApp.flush();
var n3 = wadm().x3;
ok(n3.vq === 1 && n3.vw2.to === 's' && !n3.vw2.vwa, 'recipient changed → old record no longer hides the task', n3.vw2);
var s4 = snap(), R3 = vwa('x3', o3);
ok(R3.out === 'stale' && snap() === s4 && wadm().x3.vq === 1, 'opening with the old recipient → stale, task stays', R3);
/* חותם/מזהה/נמען חסרים או שגויים */
var o4 = wmsg().x4;
[{ vid: '' }, { to: '' }, { h: '' }, { h: 'zzz' }, { to: 's' }, { ct: '' }, { ct: 'cffff' }].forEach(function (bad) {
  var p = { vid: o4.vid, to: o4.to, h: o4.h, ct: o4.ct }; for (var k in bad) p[k] = bad[k];
  var R = vwa('x4', p);
  ok(R.out === 'stale' && !R.at && col('x4', c.WM_VWA_COL_) === '', 'bad match ' + JSON.stringify(bad) + ' → stale, nothing written', R);
});
/* אין נמען — אין פתיחה */
var o7 = wmsg().x7;
ok(o7 && o7.to === 'n' && vwa('x7', { vid: o7.vid, to: 'n', h: o7.h, ct: o7.ct }).out === 'stale' && col('x7', c.WM_VWA_COL_) === '', 'no recipient → nothing recorded', o7);
/* לא נשלח דבר דרך wmsgo/vsent לפני הפתיחה — ובכל זאת נפתח: "נשלח" נשאר ריק */
var V = c.vchTbl_(false), snt = '';
for (var q = 1; q < V.rows.length; q++) if (V.c(q, 'מזהה') === wadm().x1.v.id) snt = V.c(q, 'נשלח');
ok(snt === '', '"sent" column untouched by the open', snt);
/* מימוש — אין משימה ואין רישום */
var o6 = wmsg().x6, Vt = c.vchTbl_(true);
for (q = 1; q < Vt.rows.length; q++) if (Vt.c(q, 'מזהה') === o6.vid) { c.vchPut_(Vt, q, 'סטטוס', 'מומש'); c.SpreadsheetApp.flush(); }
var U = vwa('x6', o6);
ok(U.out && !U.at && col('x6', c.WM_VWA_COL_) === '' && !wadm().x6.vq, 'redeemed → no task, nothing written', U);
/* החלפת זוכה מנקה את הרישום */
ok(c.WREP_CLR_.indexOf(c.WM_VWA_COL_) >= 0, 'winner replacement clears the open record');
/* בלי מפתח — נדחה */
ok(raf({ raffle: 'vwa', rid: 'R1', code: 'x5', vid: 'a', to: 'd', h: 'b' }).status === 'denied', 'vwa needs key');

/* המשך 15.12 (אימות לפני וואטסאפ): s=chk קורא בלבד; בלי s — נדחה; כל אי-התאמה בבדיקה — stale בלי כתיבה */
var o5 = wmsg().x5, s5 = snap(), C5 = vwa('x5', o5, 'chk');
ok(C5.status === 'ok' && C5.ok === 1 && C5.vid === o5.vid && C5.to === o5.to && C5.h === o5.h && snap() === s5 &&
   col('x5', c.WM_VWA_COL_) === '', 'chk → explicit match, nothing written', C5);
[{ vid: 'Vzzz' }, { to: 's' }, { h: 'zzz' }, { ct: 'cffff' }, { ct: '' }].forEach(function (bad) {
  var p = { vid: o5.vid, to: o5.to, h: o5.h, ct: o5.ct }; for (var k in bad) p[k] = bad[k];
  var R = vwa('x5', p, 'chk');
  ok(R.out === 'stale' && R.ok !== 1 && snap() === s5, 'chk mismatch ' + JSON.stringify(bad) + ' → stale, nothing written', R);
});
var N5 = raf({ raffle: 'vwa', key: 'k', rid: 'R1', code: 'x5', vid: o5.vid, to: o5.to, h: o5.h, ct: o5.ct });
ok(N5.status === 'error' && !N5.at && snap() === s5, 'vwa without stage (unreleased button) → refused, nothing written', N5);
ok(vwa('x7', { vid: o7.vid, to: 'n', h: o7.h, ct: o7.ct }, 'chk').ok !== 1, 'chk with no recipient → no match');
var R5 = vwa('x5', o5), R5b = vwa('x5', o5);
ok(R5.at && R5b.at === R5.at && R5b.again === 1, 'record twice → one record', [R5, R5b]);
var C5b = vwa('x5', wmsg().x5, 'chk');
ok(C5b.ok === 1, 'reopen after record → verified again', C5b);

console.log(fails ? fails + '/' + n + ' failed' : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
