// HappyGift (8.99.679) — api/hg.js מול apps-script.gs בזיכרון ו-HappyGift מדומה.
// node tools/hgtest/run.js → קוד 1 אם בדיקה נכשלה. קודים, מזהים וסיסמה — מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
process.env.HAPPYGIFT_USER = 'u@example.com';
process.env.HAPPYGIFT_APP_PASSWORD = 'pw-test';
process.env.HAPPYGIFT_PURCHASE_ORDER = '13992';
var BASE = 'https://apidev.happygift4u.co/wp-json/api/v1';
var HG = { orders: {}, calls: [], mode: 'ok', seq: 0, gsDown: false, rowsAtSend: -1 };
function tab() { var V = c.hgTbl_(); var o = []; for (var r = 1; r < V.rows.length; r++) o.push({ u: V.c(r, 'מזהה עסקה'), st: V.c(r, 'סטטוס'), code: V.c(r, 'קוד'), x: V.c(r, 'תוקף'), l: V.c(r, 'קישור'), vid: V.c(r, 'שובר במלאי') }); return o; }
function resp(status, j) { return Promise.resolve({ status: status, text: function () { return Promise.resolve(JSON.stringify(j)); } }); }
global.fetch = function (u, opt) {
  if (/script\.google\.com/.test(u)) {
    if (HG.gsDown && JSON.parse(opt.body).op === 'save') return resp(500, {});
    var t = c.doPost({ postData: { contents: opt.body } }).t;
    return Promise.resolve({ status: 200, text: function () { return Promise.resolve(t); } });
  }
  var path = u.replace(BASE, ''), h = opt.headers || {};
  HG.calls.push({ path: path, h: h, b: opt.body });
  if (h.Authorization !== 'Basic ' + Buffer.from('u@example.com:pw-test').toString('base64')) return resp(401, { code: 'unauth' });
  if (path === '/login') return resp(200, { token: 'TOK' });
  if (path === '/login_and_get_coupons') return resp(200, { token: 'TOK', coupons: [
    { id: 5678, name: 'שובר נטען', makat: 'A1', isLoaded: true, price: 0, voucherValueFromAmount: 50, voucherValueUntilAmount: 500 },
    { id: 9, name: 'קבוע', isLoaded: false, price: 40 }] });
  if (path === '/create_order_without_sms') {
    if (h['X-Portal-Token'] !== 'TOK') return resp(401, {});
    var id = h['External-Transaction-Id'];
    HG.rowsAtSend = tab().filter(function (r) { return r.u === id; }).length;
    if (HG.mode === 'net') { HG.mode = 'ok'; HG.orders[id] = HG.orders[id] || { code: 'C-' + (++HG.seq) }; return Promise.reject(new Error('net')); }
    if (HG.mode === 'busy') { HG.mode = 'ok'; return resp(409, { code: 'processing_transaction' }); }
    if (HG.mode === 'bad') { HG.mode = 'ok'; return resp(400, { code: 'invalid_amount', message: 'range' }); }
    if (!HG.orders[id]) HG.orders[id] = { code: 'C-' + (++HG.seq) };
    return resp(200, { code: 'success', data: { codes: [{ code: HG.orders[id].code, validity: '2026-12-30', link: 'https://x.example/redeem?codeId=' + HG.orders[id].code }] } });
  }
  return resp(404, {});
};
var fn = require('../../api/hg.js');
function call(o) {
  return new Promise(function (done) {
    var res = { h: {}, setHeader: function (k, v) { this.h[k] = v; }, end: function (b) { done(JSON.parse(b || '{}')); } };
    fn({ method: 'POST', body: o }, res);
  });
}
(async function () {
  var D = await call({ op: 'coupons', key: 'bad' });
  ok(D.status === 'denied' && !HG.calls.length, 'wrong key → no HappyGift call', D);
  D = await call({ op: 'coupons', key: 'k' });
  ok(D.status === 'ok' && D.coupons.length === 2 && D.coupons[0].id === 5678 && D.coupons[0].isLoaded === true && D.coupons[0].from === 50, 'coupons', D);
  ok(JSON.stringify(D).indexOf('TOK') < 0 && JSON.stringify(D).indexOf('pw-test') < 0, 'no token/password in reply');
  // הזמנה: המזהה בגיליון לפני השליחה
  D = await call({ op: 'order', key: 'k', cid: 5678, cn: 'שובר נטען', amt: 50 });
  ok(D.status === 'ok' && D.saved && D.codes[0].code === 'C-1', 'order ok + saved', D);
  ok(HG.rowsAtSend === 1, 'transaction id saved before request');
  var cr = HG.calls.filter(function (x) { return x.path === '/create_order_without_sms'; })[0];
  var b = JSON.parse(cr.b);
  ok(b.PurchaseOrder === 13992 && b.coupons[0].couponId === 5678 && b.coupons[0].amount === 1 && b.coupons[0].chargeAmount === 50 && cr.h['External-Transaction-Id'] === D.u, 'request body/headers', b);
  var T = tab();
  ok(T.length === 1 && T[0].st === 'הופק' && T[0].code === 'C-1' && T[0].x === '2026-12-30' && /redeem/.test(T[0].l), 'row saved', T);
  // שובר קבוע — בלי chargeAmount
  D = await call({ op: 'order', key: 'k', cid: 9, cn: 'קבוע' });
  cr = HG.calls.filter(function (x) { return x.path === '/create_order_without_sms'; }).pop();
  ok(D.status === 'ok' && JSON.parse(cr.b).coupons[0].chargeAmount === undefined, 'fixed coupon: no chargeAmount', JSON.parse(cr.b));
  // רשת נפלה → unknown; ניסיון חוזר באותו מזהה → אותו קוד, בלי הזמנה כפולה
  HG.mode = 'net';
  D = await call({ op: 'order', key: 'k', cid: 9, cn: 'קבוע' });
  ok(D.status === 'unknown' && D.u, 'net → unknown', D);
  var u = D.u, nOrd = Object.keys(HG.orders).length;
  ok(tab().filter(function (r) { return r.u === u; })[0].st === 'נשלח', 'row stays "sent"');
  D = await call({ op: 'order', key: 'k', u: u, cid: 9, cn: 'קבוע' });
  ok(D.status === 'ok' && D.saved && Object.keys(HG.orders).length === nOrd, 'retry same id → same order', D);
  ok(tab().filter(function (r) { return r.u === u; }).length === 1, 'one row after retry');
  // כבר הופק → ניסיון חוזר לא פונה ל-HappyGift
  var before = HG.calls.length;
  D = await call({ op: 'order', key: 'k', u: u, cid: 9 });
  ok(D.status === 'ok' && D.had === 1 && HG.calls.length === before, 'already produced → no call', D);
  // 409 → processing
  HG.mode = 'busy';
  D = await call({ op: 'order', key: 'k', cid: 9 });
  ok(D.status === 'processing' && D.u, '409 → processing', D);
  // שגיאה → "שגיאה" בגיליון, בלי קוד
  HG.mode = 'bad';
  D = await call({ op: 'order', key: 'k', cid: 5678, amt: 5000 });
  var er = tab().filter(function (r) { return r.u === D.u; })[0];
  ok(D.status === 'error' && er.st === 'שגיאה' && !er.code, 'error recorded', [D, er]);
  // השמירה אחרי ההזמנה נכשלה → הקוד חוזר למסך; ניסיון חוזר שומר
  HG.gsDown = true;
  D = await call({ op: 'order', key: 'k', cid: 9 });
  ok(D.status === 'ok' && !D.saved && D.codes[0].code, 'save failed → codes returned', D);
  HG.gsDown = false;
  var u2 = D.u, code2 = D.codes[0].code;
  D = await call({ op: 'order', key: 'k', u: u2, cid: 9 });
  ok(D.saved && tab().filter(function (r) { return r.u === u2; })[0].code === code2, 'retry saved same code', D);
  // הרשימה
  D = await call({ op: 'list', key: 'k' });
  ok(D.status === 'ok' && D.list.length === tab().length, 'list', D);
  ok((await call({ op: 'list', key: 'x' })).status === 'denied', 'list needs key');
  // הכנסה למלאי
  var T1 = tab()[0];
  D = await call({ op: 'stock', key: 'k', u: T1.u, p: 'pizza' });
  var V = c.vchTbl_(false), vr = -1;
  for (var r = 1; r < V.rows.length; r++) if (V.c(r, 'קוד') === T1.code) vr = r;
  ok(D.status === 'ok' && vr > 0 && V.c(vr, 'סטטוס') === 'זמין' && V.c(vr, 'פרס') === 'pizza' && V.c(vr, 'תפוגה') === '2026-12-30', 'stock → voucher row', D);
  ok(tab()[0].st === 'נכנס למלאי' && tab()[0].vid === V.c(vr, 'מזהה'), 'hg row marked', tab()[0]);
  D = await call({ op: 'stock', key: 'k', u: T1.u, p: 'pizza' });
  var cnt = 0; V = c.vchTbl_(false); for (r = 1; r < V.rows.length; r++) if (V.c(r, 'קוד') === T1.code) cnt++;
  ok(D.status === 'ok' && D.same && cnt === 1, 'stock twice → once', D);
  ok((await call({ op: 'stock', key: 'k', u: er.u, p: 'pizza' })).status === 'error', 'no stock for failed order');
  // בלי משתני סביבה
  delete process.env.HAPPYGIFT_APP_PASSWORD;
  D = await call({ op: 'order', key: 'k', cid: 9 });
  ok(D.status === 'noenv' && D.miss.indexOf('HAPPYGIFT_APP_PASSWORD') >= 0, 'missing env', D);
  console.log(fails ? fails + '/' + n + ' FAILED' : 'OK ' + n);
  process.exit(fails ? 1 : 0);
})();
