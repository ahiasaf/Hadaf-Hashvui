// HappyGift — ההזמנה האוטומטית (8.99.704): api/hg.js op=auto מול apps-script.gs בזיכרון ו-HappyGift מדומה.
// node tools/hgtest/auto.js → קוד 1 אם בדיקה נכשלה. מזהים, קודים וסיסמה — מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
process.env.HAPPYGIFT_USER = 'u@example.com';
process.env.HAPPYGIFT_APP_PASSWORD = 'pw-test';
process.env.HAPPYGIFT_PURCHASE_ORDER = '13992';
var PUSH = [], TRG = [];
c.ghFire_ = function (t, b, o, g, k, who, link, role, wait, flt) { PUSH.push({ b: b, flt: flt }); return { status: 'ok' }; };
c.ScriptApp.newTrigger = function (fn) { var o = { timeBased: function () { return o; }, after: function () { return o; }, create: function () { TRG.push(fn); } }; return o; };
c.PropertiesService.getScriptProperties().setProperty('VCH_PUSH_B', '{name}, השובר הגיע');
var BASE = 'https://apidev.happygift4u.co/wp-json/api/v1';
var HG = { orders: {}, nOrd: 0, mode: [], seq: 0, tok: 0 };
var CAT = [
  { id: 3213, name: 'קפה ומאפה', price: 20, isLoaded: false, picture: 'https://s3.example/m.png', shortDescription: 'קפה <b>ומאפה</b>',
    methodOfRealization: '<p>מציגים את הקוד</p><p>בקופה</p>', smallPrint: 'לא כפל מבצעים', description: '<ul><li>שתייה חמה</li></ul>',
    suppliers: [{ companyName: 'מאפה נאמן', Phone: '03-1234567', siteAddress: 'https://x.example' }] },
  { id: 4426, name: 'פיצה', price: 38, isLoaded: false, picture: 'http://insecure.example/p.png', suppliers: [] },
  { id: 4606, name: 'קומבינה ל-4', price: 190, isLoaded: false, suppliers: [] },
  { id: 4607, name: 'ארוחת ילדים', price: 29, isLoaded: false, suppliers: [] }];
function resp(status, j) { return Promise.resolve({ status: status, text: function () { return Promise.resolve(JSON.stringify(j)); } }); }
global.fetch = function (u, opt) {
  if (/script\.google\.com/.test(u)) {
    var t = c.doPost({ postData: { contents: opt.body } }).t;
    return Promise.resolve({ status: 200, text: function () { return Promise.resolve(t); } });
  }
  var path = u.replace(BASE, ''), h = opt.headers || {};
  if (path === '/login') return resp(200, { token: 'TOK' + (++HG.tok) });
  if (path === '/login_and_get_coupons') return resp(200, { code: 'success', data: { coupons: CAT } });
  if (path === '/create_order_without_sms') {
    var id = h['External-Transaction-Id'], md = HG.mode.shift(), tk = h['X-Portal-Token'];
    /* כמו ב-HappyGift האמיתית (7.12): אותו מזהה עם טוקן אחר — נדחה. */
    if (HG.orders[id] && HG.orders[id].tk !== tk) return resp(400, { code: 'transaction_token_mismatch', message: 'This External-Transaction-Id was already used with a different portal token.' });
    if (md === 'net') { if (!HG.orders[id]) { HG.orders[id] = { code: 'C-' + (++HG.seq), tk: tk }; HG.nOrd++; } return Promise.reject(new Error('net')); }
    if (md === 'budget') return resp(400, { code: 'amount_exceeded', message: 'The total price of the requested coupons exceeds the available budget.' });
    if (md === 'bad') return resp(400, { code: 'invalid_request', message: 'x' });
    if (!HG.orders[id]) { HG.orders[id] = { code: 'C-' + (++HG.seq), tk: tk }; HG.nOrd++; }
    return resp(200, { code: 'success', data: { codes: [{ code: HG.orders[id].code, validity: '2026-12-30', link: 'https://x.example/r?c=' + HG.orders[id].code }] } });
  }
  return resp(404, {});
};
var fn = require('../../api/hg.js');
function call(o) {
  return new Promise(function (done) {
    var res = { setHeader: function () {}, end: function (b) { done(JSON.parse(b || '{}')); } };
    fn({ method: 'POST', body: o }, res);
  });
}
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
function vrows() { var V = c.vchTbl_(false), o = []; if (V) for (var r = 1; r < V.rows.length; r++) o.push({ p: V.c(r, 'פרס'), st: V.c(r, 'סטטוס'), w: V.c(r, 'שויך לתלמיד'), c: V.c(r, 'קוד'), how: V.c(r, 'אופן') }); return o; }
function hrows() { var T = c.hgTbl_(), o = []; for (var r = 1; r < T.rows.length; r++) o.push({ u: T.c(r, 'מזהה עסקה'), st: T.c(r, 'סטטוס'), p: T.c(r, 'פרס'), pr: T.c(r, 'מחיר'), how: T.c(r, 'אופן'), c: T.c(r, 'קוד') }); return o; }
var now = new Date().toISOString();
var IDS = ['DWA00001', 'DWB00002', 'DWC00003', 'DWD00004', 'DWE00005'];
IDS.forEach(function (id, i) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', 'ש' + i], ['משפחה', 'מ'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד']]);
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'g' + (i + 1)],
    ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', 'ש' + i + ' מ'], ['פורסם', now], ['סוג', 'כללית']]);
});
(async function () {
  // שני זוכים בחרו פיצה, אחד ארוחת ילדים — אין מלאי
  [['DWA00001', 'pizza'], ['DWB00002', 'pizza'], ['DWC00003', 'burger']].forEach(function (x) {
    var K = raf({ raffle: 'vpick', id: x[0], rid: 'R1', p: x[1] });
    ok(K.status === 'ok' && K.wait === 1, 'pick without stock → wait', K);
  });
  ok(TRG.length === 1 && TRG[0] === 'hgAutoTick', 'pick without stock → one soon-trigger', TRG);
  var Nd = post({ action: 'hg', key: 'k', op: 'need' });
  ok(Nd.need.pizza === 2 && Nd.need.burger === 1 && Nd.need.meal4 === 1 && !Nd.need.maafe, 'need', Nd.need);
  ok(post({ action: 'hg', key: 'x', op: 'need' }).status === 'denied', 'need needs key');
  ok((await call({ op: 'auto', key: 'x' })).status === 'denied', 'auto needs key');

  var D = await call({ op: 'auto', key: 'k' });
  ok(D.status === 'ok' && HG.nOrd === 4, 'auto: 4 orders', [D, HG.nOrd]);
  var V = vrows();
  ok(V.filter(function (v) { return v.w === 'DWA00001' && v.p === 'pizza' && v.st === 'שויך'; }).length === 1 &&
     V.filter(function (v) { return v.w === 'DWB00002' && v.p === 'pizza' && v.st === 'שויך'; }).length === 1 &&
     V.filter(function (v) { return v.w === 'DWC00003' && v.p === 'burger' && v.st === 'שויך'; }).length === 1, 'each waiting winner got the voucher', V);
  ok(V.filter(function (v) { return v.p === 'meal4' && v.st === 'זמין'; }).length === 1, 'one meal4 ready in stock', V);
  ok(PUSH.length === 3, 'three winners notified', PUSH);
  var H = hrows();
  ok(H.length === 4 && H.every(function (r) { return r.st === 'נכנס למלאי' && r.how === 'אוטומטי'; }), 'hg rows stocked, auto', H);
  var B = post({ action: 'hg', key: 'k', op: 'list' }).auto.bud;
  ok(B.total === 4000 && B.spent === 38 * 2 + 29 + 190 && B.left === 4000 - 295 && B.unk === 0, 'budget', B);

  // שוב — אין מה להזמין
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 4 && !D.log.length, 'second run: nothing', D);
  // pre אוטומטי כשלא חסר → נדחה, בלי שורה
  var P = post({ action: 'hg', key: 'k', op: 'pre', u: '11111111-1111-4111-8111-111111111111', cid: 4426, p: 'pizza', how: 'אוטומטי' });
  ok(P.status === 'noneed' && hrows().length === 4, 'pre when nothing missing → refused, no row', P);
  P = post({ action: 'hg', key: 'k', op: 'pre', u: '11111111-1111-4111-8111-111111111112', cid: 4607, p: 'pizza', how: 'אוטומטי' });
  ok(P.status !== 'ok', 'coupon not matching prize → refused', P);

  // רשת נפלה פעם אחת → ניסיון חוזר מיד, אותו טוקן ואותו מזהה → הזמנה אחת, הזוכה קיבל
  raf({ raffle: 'vpick', id: 'DWD00004', rid: 'R1', p: 'pizza' });
  HG.mode = ['net'];
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 5 && vrows().some(function (v) { return v.w === 'DWD00004' && v.st === 'שויך'; }), 'net once → same token retry → one order, winner got it', [D, hrows()]);
  ok(!post({ action: 'hg', key: 'k', op: 'list' }).auto.stop, 'no stop after recovered retry');
  // יתרה לא מספיקה (משוערת) → לא מזמינים
  c.hgProp_('HG_BUDGET', { total: 295 + 38 + 1 });  // נשאר 1 ₪
  raf({ raffle: 'vpick', id: 'DWE00005', rid: 'R1', p: 'pizza' });
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 5 && post({ action: 'hg', key: 'k', op: 'list' }).auto.nobud, 'estimated budget short → no order, nobud', D);
  // הטענה → ממשיכים
  ok(post({ action: 'hg', key: 'k', op: 'bud', add: 1000 }).status === 'ok', 'top-up');
  // HappyGift: אין תקציב → nobud, לא עצירה
  HG.mode = ['budget'];
  D = await call({ op: 'auto', key: 'k' });
  var L = post({ action: 'hg', key: 'k', op: 'list' }).auto;
  ok(L.nobud && !L.stop && HG.nOrd === 5, 'amount_exceeded → nobud, not stop', L);
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 5, 'while nobud — no orders');
  post({ action: 'hg', key: 'k', op: 'bud', add: 10 });
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 6 && vrows().some(function (v) { return v.w === 'DWE00005' && v.st === 'שויך'; }), 'after top-up → ordered', D);

  // שלוש שגיאות ברצף → עצירה; "המשך" מנקה
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R2'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'g1'],
    ['זוכה', 'DWA00001'], ['מזהי הזוכה', 'DWA00001'], ['שם הזוכה', 'ש0 מ'], ['פורסם', now], ['סוג', 'כללית']]);
  raf({ raffle: 'vpick', id: 'DWA00001', rid: 'R2', p: 'pizza' });
  HG.mode = ['bad']; await call({ op: 'auto', key: 'k' });
  HG.mode = ['bad']; await call({ op: 'auto', key: 'k' });
  HG.mode = ['bad']; await call({ op: 'auto', key: 'k' });
  L = post({ action: 'hg', key: 'k', op: 'list' }).auto;
  ok(L.stop && /שלוש/.test(L.stop.why), '3 errors → stop', L);
  D = await call({ op: 'auto', key: 'k' });
  ok(D.stop && HG.nOrd === 6, 'stopped → no orders', D);
  var W2 = c.raffleRoute_({ parameter: { raffle: 'wadm', key: 'k' } });
  ok(JSON.parse(W2.t).hg.stop, 'stop shown in wadm (urgent)');
  post({ action: 'hg', key: 'k', op: 'resume' });
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 7 && vrows().some(function (v) { return v.w === 'DWA00001' && v.st === 'שויך' && v.p === 'pizza'; }), 'resume → ordered', D);

  // שובר שהופק ידנית ולא נכנס למלאי → נכנס לזוכה שממתין, בלי הזמנה חדשה
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R3'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'g1'],
    ['זוכה', 'DWB00002'], ['מזהי הזוכה', 'DWB00002'], ['שם הזוכה', 'ש1 מ'], ['פורסם', now], ['סוג', 'כללית']]);
  var um = '22222222-2222-4222-8222-222222222222';
  post({ action: 'hg', key: 'k', op: 'pre', u: um, cid: 3213, cn: 'קפה ומאפה' });
  post({ action: 'hg', key: 'k', op: 'save', u: um, codes: [{ code: 'MAN-1', validity: '2026-12-30', link: '' }] });
  raf({ raffle: 'vpick', id: 'DWB00002', rid: 'R3', p: 'maafe' });
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === 7 && vrows().some(function (v) { return v.w === 'DWB00002' && v.c === 'MAN-1'; }), 'manual unstocked code → waiting winner, no new order', [D, vrows()]);
  ok(hrows().filter(function (r) { return r.u === um; })[0].pr === '20', 'price filled from catalog for manual row', hrows());

  // מקביליות: שתי ריצות יחד → הזמנה אחת
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R4'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'g1'],
    ['זוכה', 'DWC00003'], ['מזהי הזוכה', 'DWC00003'], ['שם הזוכה', 'ש2 מ'], ['פורסם', now], ['סוג', 'כללית']]);
  raf({ raffle: 'vpick', id: 'DWC00003', rid: 'R4', p: 'burger' });
  await Promise.all([call({ op: 'auto', key: 'k' }), call({ op: 'auto', key: 'k' })]);
  ok(HG.nOrd === 8, 'two runs at once → one order', HG.nOrd);

  // HappyGift לא עונה בכלל → "לא ידוע", עצירה עם מזהה העסקה, בלי הזמנה נוספת גם בריצה הבאה
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R5'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'g1'],
    ['זוכה', 'DWD00004'], ['מזהי הזוכה', 'DWD00004'], ['שם הזוכה', 'ש3 מ'], ['פורסם', now], ['סוג', 'כללית']]);
  raf({ raffle: 'vpick', id: 'DWD00004', rid: 'R5', p: 'pizza' });
  var n0 = HG.nOrd, sp0 = post({ action: 'hg', key: 'k', op: 'list' }).auto.bud.spent;
  HG.mode = ['net', 'net', 'net', 'net'];
  D = await call({ op: 'auto', key: 'k' });
  L = post({ action: 'hg', key: 'k', op: 'list' }).auto;
  var unk = hrows().filter(function (r) { return r.st === 'לא ידוע'; });
  ok(unk.length === 1 && L.stop && L.stop.why.indexOf(unk[0].u) >= 0, 'no answer → unknown + stop with transaction id', [L.stop, unk]);
  ok(L.bud.spent === sp0 + 38, 'unknown order counted in spent (careful)', L.bud);
  D = await call({ op: 'auto', key: 'k' });
  ok(D.stop && HG.nOrd === n0 + 1 && !hrows().some(function (r) { return r.st === 'נשלח'; }), 'next run: stopped, no reorder', [D, HG.nOrd]);
  post({ action: 'hg', key: 'k', op: 'resume' });
  D = await call({ op: 'auto', key: 'k' });
  ok(HG.nOrd === n0 + 2 && vrows().some(function (v) { return v.w === 'DWD00004' && v.st === 'שויך' && v.p === 'pizza'; }), 'after resume (checked) → winner gets a voucher', D);

  // מה שהתלמיד רואה
  var I = raf({ raffle: 'vinfo' });
  ok(I.status === 'ok' && I.i.maafe && I.i.maafe.pic === 'https://s3.example/m.png' && I.i.maafe.sd === 'קפה ומאפה' &&
     /מציגים את הקוד\nבקופה/.test(I.i.maafe.m) && I.i.maafe.sup[0].ph === '03-1234567' && I.i.maafe.price === undefined, 'vinfo', I.i.maafe);
  ok(I.i.pizza && I.i.pizza.pic === '', 'vinfo: http picture dropped', I.i.pizza);
  ok(JSON.stringify(I).indexOf('C-') < 0 && JSON.stringify(I).indexOf('MAN-1') < 0, 'vinfo has no codes');
  // הסקריפט מפעיל רק כשיש מה לעשות
  var hits = 0; c.UrlFetchApp.fetch = function () { hits++; return { getContentText: function () { return '{"status":"ok","log":[]}'; } }; };
  ok(c.hgAuto_() === 'idle' && hits === 0, 'nothing to do → no call', hits);
  c.hgProp_('HG_CAT_AT', '2000-01-01T00:00:00Z');
  ok(c.hgAuto_() === 'ok' && hits === 1, 'catalog old → one call');
  console.log(fails ? fails + '/' + n + ' FAILED' : 'OK ' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e && e.stack); process.exit(1); });
