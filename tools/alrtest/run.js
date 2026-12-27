// התראות לאחיאסף על תקלות בשוברים ובאוטומציות (8.99.917) — alrSweep_ / autoTry_ מול apps-script.gs בזיכרון.
// node tools/alrtest/run.js → קוד 1 אם בדיקה נכשלה. מזהים וקודים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var PING = [], PUSH = [];
c.ghFire_ = function (t, b, o, g, k, who, link, role, wait, flt, quiet) {
  if (quiet && role === 'רכז') PING.push({ t: t, b: b, link: link }); else PUSH.push({ t: t, b: b });
  return { status: 'ok' };
};
function sweep() { PING = []; c.alrSweep_(); return PING; }
var exp = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
function addD(p, k) { var rows = []; for (var i = 0; i < k; i++) rows.push({ c: 'C-' + p + '-' + n + '-' + i, p: p, x: exp }); return c.vchAdd_({ rows: rows }); }

// 1. הרצה ראשונה, בלי כלום — בלי התראות
ok(sweep().length === 0, 'first run, nothing → no ping', PING);

// 2. מלאי: 5 פיצות → אין התראה; יורד ל-3 → "נמוך" פעם אחת; ל-0 → "נגמר" פעם אחת
ok(addD('pizza', 5).status === 'ok', 'add 5 pizza');
ok(sweep().length === 0, 'stock 5 → no ping', PING);
function take(p, k) { var V = c.vchTbl_(true); for (var r = 1; r < V.rows.length && k; r++) if (V.c(r, 'פרס') === p && V.c(r, 'סטטוס') === 'זמין') { c.vchPut_(V, r, 'סטטוס', 'שויך'); k--; } }
take('pizza', 2);
var P = sweep();
ok(P.length === 1 && /נמוך/.test(P[0].t) && /נשארו 3/.test(P[0].b), 'stock 3 → low ping', P);
ok(sweep().length === 0, 'again → no ping', PING);
take('pizza', 1);
ok(sweep().length === 0, 'stock 2 (still low) → no ping', PING);
take('pizza', 2);
P = sweep();
ok(P.length === 1 && /נגמר/.test(P[0].t) && /נגמר/.test(P[0].b), 'stock 0 → out ping', P);
ok(sweep().length === 0, 'out again → no ping', PING);
addD('pizza', 1);
ok(sweep().length === 0, 'out → 1 → no ping', PING);
take('pizza', 1);
ok(sweep().length === 0, 'back to 0 (same event) → no ping', PING);
addD('pizza', 4);
ok(sweep().length === 0, 'refilled to 4 → no ping (re-armed)', PING);
take('pizza', 1);
P = sweep();
ok(P.length === 1 && /נשארו 3/.test(P[0].b), 'after refill, low again → ping', P);
// שני פרסים באותה הרצה → הודעה אחת
addD('book', 1); addD('burger', 2);
P = sweep();
ok(P.length === 1 && /נגמר|נשאר/.test(P[0].b) && P[0].b.split('\n').length >= 2, 'two prizes → one ping', P);

// 3. עצירה של HappyGift → פעם אחת; עצירה חדשה → שוב; ידנית → בלי
c.hgProp_('HG_STOP', { at: '2026-12-27T10:00:00.000Z', why: 'שלוש הזמנות אוטומטיות נכשלו ברצף: x' });
P = sweep();
ok(P.length === 1 && /נעצרה/.test(P[0].t) && /שלוש/.test(P[0].b), 'stop → ping', P);
ok(sweep().length === 0, 'same stop → no ping', PING);
c.hgProp_('HG_STOP', null);
ok(sweep().length === 0, 'resumed → no ping', PING);
c.hgProp_('HG_STOP', { at: '2026-12-27T12:00:00.000Z', why: 'לא ידוע אם הזמנה עברה' });
ok(sweep().length === 1, 'new stop → ping', PING);
c.hgProp_('HG_STOP', { at: '2026-12-27T13:00:00.000Z', why: 'נעצר בניהול' });
ok(sweep().length === 0, 'manual stop → no ping', PING);
c.hgProp_('HG_STOP', null);

// 4. אין תקציב → פעם אחת, גם כשמתחדש אחרי 6 שעות; אחרי הטענה → שוב
c.hgProp_('HG_NOBUD', { at: new Date().toISOString(), m: 'HappyGift: אין מספיק תקציב' });
P = sweep();
ok(P.length === 1 && /תקציב/.test(P[0].t), 'nobud → ping', P);
c.hgProp_('HG_NOBUD', { at: new Date(Date.now() + 1000).toISOString(), m: 'HappyGift: אין מספיק תקציב' });
ok(sweep().length === 0, 'nobud renewed (no top-up) → no ping', PING);
post({ action: 'hg', key: 'k', op: 'bud', add: 100 });
ok(!c.hgProp_('HG_NOBUD'), 'top-up clears nobud');
ok(sweep().length === 0, 'after top-up → no ping');
c.hgProp_('HG_NOBUD', { at: new Date(Date.now() + 2000).toISOString(), m: 'x' });
ok(sweep().length === 1, 'nobud after top-up → ping again', PING);
c.hgProp_('HG_NOBUD', null); sweep();

// 5. הזמנה אוטומטית שנכשלה (לא תקציב) → פעם; שנייה תוך 12 שעות → בלי; תקציב → לא כאן
function hgRow(st, m, how) {
  var u = require('crypto').randomUUID();
  post({ action: 'hg', key: 'k', op: 'pre', u: u, cid: 4426, cn: 'פיצה', amt: '1', p: 'pizza', how: 'ידני' });
  var T = c.hgTbl_(), r = c.hgFind_(T, u);
  T.sh.getRange(r + 1, T.ix['סטטוס'] + 1).setValue(st); c.hgPut_(T, r, 'מצב תשובה', m); c.hgPut_(T, r, 'אופן', how || 'אוטומטי');
  return u;
}
hgRow('שגיאה', 'amount_exceeded');
ok(sweep().length === 0, 'budget error row → not a failure ping', PING);
hgRow('שגיאה', 'invalid_request');
P = sweep();
ok(P.length === 1 && /נכשלה/.test(P[0].t) && /invalid_request/.test(P[0].b), 'auto failure → ping', P);
ok(sweep().length === 0, 'same failure → no ping', PING);
hgRow('שגיאה', 'invalid_request 2');
ok(sweep().length === 0, 'second failure within 12h → no ping', PING);
hgRow('שגיאה', 'manual', 'ידני');
ok(sweep().length === 0, 'manual failure → no ping', PING);

// 6. הריצה של HappyGift נכשלה → פעם לרצף
c.hgProp_('HG_AUTO_ST', { at: 'a1', st: 'error', m: 'net' });
P = sweep();
ok(P.length === 1 && /הריצה/.test(P[0].t), 'hg run error → ping', P);
c.hgProp_('HG_AUTO_ST', { at: 'a2', st: 'error', m: 'net' });
ok(sweep().length === 0, 'still failing → no ping', PING);
c.hgProp_('HG_AUTO_ST', { at: 'a3', st: 'ok' }); sweep();
c.hgProp_('HG_AUTO_ST', { at: 'a4', st: 'noenv' });
ok(sweep().length === 1, 'after ok, fails again → ping', PING);

// 7. ההתראה לזוכה שהשובר הגיע נכשלה → פעם לכל שובר
var V = c.vchTbl_(true);
for (var r = 1; r < V.rows.length; r++) if (V.c(r, 'סטטוס') === 'שויך') { c.vchPut_(V, r, 'שם', 'דני כהן'); c.vchPut_(V, r, 'התראה', 'נכשל: GitHub 500'); break; }
P = sweep();
ok(P.length === 1 && /דני/.test(P[0].b) && /GitHub 500/.test(P[0].b), 'winner push failed → ping', P);
ok(sweep().length === 0, 'same voucher → no ping', PING);

// 8. autoTry_: שלב שנופל → פעם; שוב נופל → בלי; עבר ונופל אחרי פחות מ-12 שעות → בלי
PING = [];
var boom = function () { throw new Error('בום'); }, fine = function () {};
c.autoTry_('vfill', boom);
ok(PING.length === 1 && /חלוקת שוברים/.test(PING[0].t) && /בום/.test(PING[0].b), 'step throws → ping', PING);
c.autoTry_('vfill', boom);
ok(PING.length === 1, 'throws again → no second ping', PING);
c.autoTry_('vfill', fine); c.autoTry_('vfill', boom);
ok(PING.length === 1, 'ok then throws within 12h → no ping', PING);
var R = c.hgProp_('ALR_RUN'); R.vfill.al = new Date(Date.now() - 13 * 3600000).toISOString(); R.vfill.ok = new Date(Date.now() - 3600000).toISOString(); c.hgProp_('ALR_RUN', R);
c.autoTry_('vfill', boom);
ok(PING.length === 2, 'ok then throws after 12h → ping', PING);
var ran = 0; c.autoTry_('tm', function () { ran++; });
ok(ran === 1 && PING.length === 2, 'healthy step runs, no ping');

// 9. הרצה ראשונה בעולם שכבר יש בו כישלונות ישנים → בלי התראה עליהם (רק מצב נוכחי)
var W2 = M.makeWorld(), c2 = W2.ctx, PG2 = [];
c2.ghFire_ = function (t, b, o, g, k, who, link, role, wait, flt, quiet) { if (quiet) PG2.push(t); return { status: 'ok' }; };
c = c2; hgRow('שגיאה', 'old failure'); c2.alrSweep_();
ok(PG2.length === 0, 'first run ignores old failures', PG2);

// 10. ?alr=st / test
var S = JSON.parse(W.ctx.doGetMain_({ parameter: { alr: 'st', key: 'k' } }).t);
ok(S.status === 'ok' && S.init === 1 && S.ver === W.ctx.SCRIPT_VERSION, 'st', S);
ok(JSON.parse(W.ctx.doGetMain_({ parameter: { alr: 'st', key: 'x' } }).t).status === 'denied', 'st needs key');
PING = []; W.ctx.doGetMain_({ parameter: { alr: 'test', key: 'k' } });
ok(PING.length === 1 && /בדיקת/.test(PING[0].t), 'test ping', PING);

console.log(n - fails + '/' + n);
process.exit(fails ? 1 : 0);
