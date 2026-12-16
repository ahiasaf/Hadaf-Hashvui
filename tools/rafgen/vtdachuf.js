// "דחוף" · שוברים לשליחה לזוכה בלי אפליקציה (המשך 15.12 · 8.99.815) — rafWadm_ מול apps-script.gs בזיכרון.
// node tools/rafgen/vtdachuf.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות, טלפונים ושוברים — מומצאים (נתוני דמה).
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
c.rafCoords_ = function () { return { m: { givat: { n: 'רכז', ph: F(8) } } }; };
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
function kid(id, ph) { c.appendCols_('לומדים', [['מזהה', id], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', ph || '']]); }
['AmN1', 'AmN2', 'AmN3', 'AmO1'].forEach(function (id, i) { kid(id, F(i + 1)); });
kid('DAPP1', F(9));
function win(rid, wk, pub, key, id, extra) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', rid], ['שבוע', wk], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', key],
    ['ישיבה', 'givat'], ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', 'א ב'], ['פורסם', pub]].concat(extra || []));
}
var pub = ago(21);
win('R1', '9', pub, 'n1', 'AmN1', [['הודעת זכייה', ago(10) + ' · רכז · p']]);
win('R1', '9', pub, 'n2', 'AmN2');
win('R1', '9', pub, 'n3', 'AmN3');
win('R1', '9', pub, 'a1', 'DAPP1');
win('R0', '5', '2026-11-01T10:00:00Z', 'o1', 'AmO1');   // לפני WM_FROM_ — הכלל הקודם
var codes = { n1: 'BK-1', n2: 'BK-2', n3: 'BK-3', a1: 'BK-4', o1: 'BK-5' };
post({ action: 'vchadd', key: 'k', rows: Object.keys(codes).map(function (k) { return { t: 'ספר', p: 'book', c: codes[k], u: 'https://x.example/' + k, x: '2099-03-31' }; }) });
function wadm() { var L = raf({ raffle: 'wadm', key: 'k' }), by = {}; (L.list || []).forEach(function (e) { e.w.forEach(function (x) { by[x.code] = x; }); }); return by; }
var B0 = wadm();
['n1', 'n2', 'n3', 'a1'].forEach(function (k) { ok(raf({ raffle: 'vpick', id: 'co', ct: B0[k].ct || c.rafCoTok_('R1', B0[k].code === 'a1' ? 'DAPP1' : 'AmN' + k.slice(1)), rid: 'R1', p: 'book' }).v, 'pick → voucher ' + k); });
ok(raf({ raffle: 'vpick', id: 'co', ct: c.rafCoTok_('R0', 'AmO1'), rid: 'R0', p: 'book' }).v, 'old raffle pick → voucher');
function V(code, col, val) { var Vt = c.vchTbl_(true); for (var q = 1; q < Vt.rows.length; q++) if (Vt.c(q, 'קוד') === code) { if (val !== undefined) { c.vchPut_(Vt, q, col, val); c.SpreadsheetApp.flush(); } return Vt.c(q, col); } }
// הכלל הקודם בלקוח: v.st==='in' && v.c && !v.sn && !v.snt; החדש: vq כשקיים.
function inSend(x) { var v = x && x.v; return !!(v && v.st === 'in' && v.c && (x.vq !== undefined ? x.vq : !v.sn && !v.snt)); }
var B = wadm();
ok(B.n1.vq === 1 && inSend(B.n1), 'no-app voucher ready (after win message) → open', B.n1.vq);
ok(B.a1.vq === undefined && inSend(B.a1), 'app winner → no vq, old rule', B.a1.vq);
ok(B.o1.vq === undefined && inSend(B.o1), 'raffle before WM_FROM_ → old rule', B.o1.vq);

/* "נצפה" מקישור משותף — לא סוגר */
V('BK-2', 'נצפה', ago(1));
B = wadm();
ok(B.n2.v.sn && B.n2.vq === 1 && inSend(B.n2), 'no-app: viewed via shared link → stays', [B.n2.v.sn, B.n2.vq]);
V('BK-4', 'נצפה', ago(1));
ok(!inSend(wadm().a1), 'app: viewed → leaves (as before)');

/* וואטסאפ / העתקה = vsent (סימון "נשלח" של השובר) — לא סוגר */
var vid1 = B.n1.v.id, s1 = raf({ raffle: 'vsent', key: 'k', vid: vid1 });
B = wadm();
ok(s1.status === 'ok' && s1.snt && B.n1.v.snt && B.n1.vq === 1 && inSend(B.n1), 'no-app: WhatsApp/copy (vsent) without confirm → stays', [s1, B.n1.vq]);
ok(!inSend((function () { raf({ raffle: 'vsent', key: 'k', vid: wadm().o1.v.id }); return wadm().o1; })()), 'old raffle: vsent → leaves (as before)');

/* "יצאה ✓" בוטל (המשך 15.12 ב'): k=3 נדחה. הסגירה — פתיחה בוואטסאפ שנרשמה (?raffle=vwa) לשובר ולנמען */
ok(raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n1', k: '3', vid: vid1 }).status === 'error' && wadm().n1.vq === 1, 'k=3 confirm refused → still open');
var w1 = wadm().n1.vw2, K1 = raf({ raffle: 'vwa', key: 'k', s: 'rec', rid: 'R1', code: 'n1', vid: vid1, to: w1.to, h: w1.h, ct: w1.ct });
B = wadm();
ok(K1.status === 'ok' && K1.at && B.n1.vq === 0 && B.n1.vw2.vwa === K1.at && !inSend(B.n1), 'WhatsApp open recorded → closed', [K1, B.n1.vq]);
var T = c.rafRead_(), ln1 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n1'), col1 = T.c(ln1, c.WM_VWA_COL_);
ok(col1.split(' · ')[1] === vid1, 'stored with this voucher id', col1);
var K2 = raf({ raffle: 'vwa', key: 'k', s: 'rec', rid: 'R1', code: 'n1', vid: vid1, to: w1.to, h: w1.h, ct: w1.ct });
ok(K2.at === K1.at && c.rafRead_().c(ln1, c.WM_VWA_COL_) === col1, 'second open → same answer, nothing rewritten', K2);
ok(wadm().n3.vq === 1, 'other winner → still open');
/* רישום של שובר אחר אינו ראיה */
T = c.rafRead_(); var ln3 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n3'), w3 = wadm().n3.vw2;
c.rafSet_(T, { lines: [ln3] }, [[c.WM_VWA_COL_, ago(1) + ' · other-voucher · ' + w3.to + ' · ' + w3.h]]);
ok(wadm().n3.vq === 1, 'open record for another voucher id → still open');

/* מימוש / מסירה מוכחים — סוגרים */
V('BK-2', 'סטטוס', 'מומש');
ok(!inSend(wadm().n2), 'redeemed → closed');
T = c.rafRead_(); c.rafSet_(T, { lines: [ln3] }, [['מצב פרס', c.RAF_DLV_]]);
B = wadm();
ok(B.n3.vq === 0 && !inSend(B.n3), 'delivered (prize state) → closed', B.n3.vq);

console.log(fails ? fails + '/' + n + ' failed' : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
