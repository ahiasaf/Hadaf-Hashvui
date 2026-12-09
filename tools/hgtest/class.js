// משחק חנוכה — תנאי כיתה (8.99.660): 30 טלפונים של תלמידים אמיתיים (נכנסים מהברקוד ובוחרים שם),
// מארח מוקרן, ושרת אחד (apps-script.gs ב-vm). הרשת לגוגל איטית (0.4–2.5 שנ'), ו-12% מהבקשות של
// הטלפונים נתקעות 25 שניות. /api/hqg מדומה כמו באתר: שמירה לשנייה, "ישן" בזמן רענון.
// טלפון אחד "נרדם" (מסך כבוי — Page.setWebLifecycleState frozen) וטלפון אחד מאבד רשת.
// NODE_PATH=$(npm root -g) node tools/hgtest/class.js [תיקייה של גרסה אחרת של mishak.html]
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), ALT = process.argv[2] || '', N = +(process.env.PHONES || 30);
var n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', label, x === undefined ? '' : JSON.stringify(x)); }
var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ALT && p === '/mishak.html' ? ALT : ROOT, ALT && p === '/mishak.html' ? 'mishak.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.HQG_READ_ = 5000; c.HQG_DUR_ = 15000;
  var net = c.sheet_('תלמידי הרשת'), rows = [['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי', 'טלפון']];
  for (var i = 0; i < N; i++) rows.push(['lapid', 'ח', '3', 'משפחה' + i, 'תלמיד' + i, '']);
  net.getRange(1, 1, rows.length, 6).setValues(rows);
  var VK = JSON.parse(c.doGet({ parameter: { hq: 'adm', key: 'k' } }).t).vk;
  var qs = c.hqQSheet_();
  qs.getRange(2, 1, 3, 11).setValues([1, 2, 3].map(function (i) {
    return ['q' + i, i, 'שאלה ' + i + '?', 'א' + i, 'ב' + i, 'ג' + i, 'ד' + i, 2, '', 'פורסם', ''];
  }));
  var REAL = process.env.NET === 'real';
  var GO = {}, CALLS = { st: 0, ps: 0, origin: 0, hung: 0 };
  function run(Q) { return W.ctx.doGet({ parameter: Q }).t; }
  /* /api/hqg כמו באתר: שמירה לשנייה, stale-while-revalidate. */
  var CDN = { body: null, at: 0, busy: false };
  function origin(code) {
    CALLS.origin++;
    return wait(400 + rnd() * 1200).then(function () { CDN.body = run({ hqg: 'st', g: code }); CDN.at = Date.now(); });
  }
  async function ctxOf(b, dev, phone) {
    var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, dev));
    await ctx.route(/script\.google\.com/, async function (rt) {
      var u = new URL(rt.request().url()), Q = {};
      u.searchParams.forEach(function (v, k) { Q[k] = v; });
      if (Q.hqg === 'st') CALLS.st++;
      if (Q.hqg === 'ps') CALLS.ps++;
      var slow = 400 + rnd() * 2100;
      if (phone && Q.hqg !== 'pj' && Q.hqg !== 'join' && rnd() < 0.12) { CALLS.hung++; slow = 25000; }
      /* NET=real (8.99.740) — כפי שנמדד מול גוגל: 1.5–3 שנ', ו-6% 5–8 שנ'. */
      if (REAL) { slow = 1500 + rnd() * 1500; if (rnd() < 0.06) slow = 5000 + rnd() * 3000; }
      await wait(slow);
      var body = run(Q);
      if (Q.hqg === 'ans' && process.env.DBG) console.log('ans', Q.i, 'q', Q.q, Math.round(slow), body);
      if (Q.hqg === 'go') { var d = JSON.parse(body); if (d.status === 'ok' && !(d.qi in GO)) GO[d.qi] = Date.now(); }
      try { await rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: body }); } catch (e) {}
    });
    await ctx.route(/\/api\/hqg/, async function (rt) {
      var code = new URL(rt.request().url()).searchParams.get('g'), age = Date.now() - CDN.at, h = 'HIT';
      /* NET=real — דרך האתר: 6% מתעכבות 4.5–8 שנ', 1% נתקעות. */
      if (REAL && phone) { var rr = rnd(); if (rr < 0.01) { await wait(30000); } else if (rr < 0.07) { await wait(4500 + rnd() * 3500); } else await wait(80 + rnd() * 150); }
      if (!CDN.body) { await origin(code); h = 'MISS'; }
      else if (age > 1000) { h = 'STALE'; if (!CDN.busy) { CDN.busy = true; origin(code).then(function () { CDN.busy = false; }); } }
      try {
        await rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'x-vercel-cache': h, age: String(Math.floor((Date.now() - CDN.at) / 1000)) }, body: CDN.body });
      } catch (e) {}
    });
    await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
    await ctx.route(/youtube\.com/, function (rt) { rt.abort(); });
    return ctx;
  }
  var s = await srv(), base = 'http://localhost:' + s.address().port;
  var b = await pw.chromium.launch(), errs = 0;
  var hc = await ctxOf(b, { viewport: { width: 1280, height: 720 } }, false), hp = await hc.newPage();
  hp.on('pageerror', function (e) { errs++; console.log('HOSTERR', e.message); });
  await hp.goto(base + '/mishak.html?v=' + VK);
  await hp.waitForSelector('[data-g]', { timeout: 20000 });
  await hp.click('[data-g="ח"]'); await hp.click('[data-c="3"]');
  await hp.click('#mk');
  await hp.waitForSelector('.qrb svg', { timeout: 20000 });
  var code = await hp.evaluate(function () { return JSON.parse(sessionStorage.getItem('df:hgHost')).code; });
  /* כל טלפון רושם מתי ראה כל שאלה ומתי נפתחו לו התשובות. */
  var SEEN = 'window.__seen={};window.__btn={};document.addEventListener("DOMContentLoaded",function(){new MutationObserver(function(){var e=document.querySelector(".ptm span");' +
    'if(e&&!(e.textContent in __seen))__seen[e.textContent]=Date.now();if(e&&document.querySelector("[data-o]")&&!(e.textContent in __btn))__btn[e.textContent]=Date.now();})' +
    '.observe(document.body,{childList:true,subtree:true,characterData:true});});';
  var phones = [];
  for (i = 0; i < N; i++) {
    var pc = await ctxOf(b, pw.devices['iPhone 13'], true);
    await pc.addInitScript(SEEN);
    var pp = await pc.newPage();
    pp.on('pageerror', function (e) { errs++; console.log('PHONEERR', e.message); });
    phones.push(pp);
  }
  await Promise.all(phones.map(async function (p, i) {
    await p.goto(base + '/mishak.html?g=' + code);
    await p.waitForSelector('[data-i="' + i + '"]', { timeout: 30000 });
    await p.click('[data-i="' + i + '"]');
    await p.waitForSelector('.me-h', { timeout: 60000 });
  }));
  await hp.waitForFunction(function (k) { return document.querySelectorAll('.ppl span').length === k; }, N, { timeout: 30000 });
  ok(true, 'all phones joined', N);
  var SLEEP = phones[N - 1], OFF = phones[N - 2];
  var late = {};
  for (var qi = 0; qi < 3; qi++) {
    var lbl = 'שאלה ' + (qi + 1) + ' מתוך 3';
    if (qi === 1) {
      /* שאלה 2: טלפון אחד נרדם וטלפון אחד בלי רשת עוד לפני שהשאלה עולה — מתעוררים אחרי שהתשובות נפתחו. */
      /* "נרדם": המסך כבוי — הבקשות לא חוזרות. "בלי רשת": כל בקשה נכשלת. */
      await SLEEP.evaluate(function () {
        window.__f = window.fetch; window.fetch = function () { return new Promise(function () {}); };
        Object.defineProperty(document, 'hidden', { configurable: true, get: function () { return true; } });
      });
      await OFF.evaluate(function () { window.__f = window.fetch; window.fetch = function () { return Promise.reject(new TypeError('offline')); }; });
    }
    if (qi === 0) await hp.click('#go'); else await hp.click('#nx');
    await hp.waitForSelector('.ready', { timeout: 20000 });
    var ansP = phones.map(async function (p, i) {
      if (qi === 1 && (p === SLEEP || p === OFF)) return;
      try { await p.waitForSelector('[data-o]', { timeout: 30000 }); await wait(rnd() * 3000); await p.click('[data-o="' + (i % 4) + '"]', { timeout: 5000 }); } catch (e) { console.log('click fail', i, e.message.split('\n')[0]); }
    });
    if (qi === 1) {
      await wait(9000);
      var tw = Date.now();
      ok(!(await SLEEP.$('[data-o]')) && !(await OFF.$('[data-o]')), 'asleep/offline phones did not get the question meanwhile');
      await OFF.evaluate(function () { window.fetch = window.__f; window.dispatchEvent(new Event('online')); });
      await SLEEP.evaluate(function () { window.fetch = window.__f; delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      var wk = await Promise.all([SLEEP, OFF].map(async function (p) {
        try { await p.waitForSelector('[data-o]', { timeout: 15000 }); return Date.now() - tw; } catch (e) { return -1; }
      }));
      ok(wk[0] >= 0 && wk[0] < 3500 && wk[1] >= 0 && wk[1] < 3500, 'asleep/offline phones catch up after waking (ms)', wk);
      var lefts = await Promise.all([SLEEP, OFF].map(function (p) { return p.evaluate(function () { return +(document.getElementById('pt') || {}).textContent; }); }));
      var Gq = JSON.parse(W.cache.m['hqg:' + code]), real = (Gq.t0 + c.HQG_DUR_ - Date.now()) / 1000;
      ok(lefts.every(function (x) { return Math.abs(x - real) <= 1.6; }), 'woken phone shows the true remaining time (s, phones vs server)', [lefts, Math.round(real * 10) / 10]);
      await SLEEP.click('[data-o="0"]'); await OFF.click('[data-o="0"]');
    }
    await Promise.all(ansP);
    await hp.waitForSelector('.op.win', { timeout: 40000 });
    var go = GO[qi];
    var seen = await Promise.all(phones.map(function (p) { return p.evaluate(function (l) { return [__seen[l], __btn[l]]; }, lbl); }));
    var d = [], miss = 0, bad = 0;
    seen.forEach(function (x, i) {
      if (qi === 1 && (phones[i] === SLEEP || phones[i] === OFF)) return;
      if (!x[0]) miss++; else d.push(x[0] - go);
      if (!x[1]) bad++;
    });
    d.sort(function (a, b) { return a - b; });
    var p50 = d[Math.floor(d.length / 2)], mx = d[d.length - 1];
    ok(!miss && !bad && mx < 4000, 'q' + (qi + 1) + ': every phone saw the question before answers opened (ms after "go": median/max)', [p50, mx, 'missing', miss, 'no buttons', bad]);
    var G = JSON.parse(W.cache.m['hqg:' + code]), A = c.hqgAns_(code, qi, c.hqgJoined_(G, code));
    ok(Object.keys(A).length === N, 'q' + (qi + 1) + ': answers on the server', [Object.keys(A).length, Array.from({ length: N }, function (_, i) { return i; }).filter(function (i) { return !A[i]; })]);
    await hp.click('#nx'); await hp.waitForSelector('.lr', { timeout: 10000 });
  }
  var res = await Promise.all(phones.map(function (p) { return p.waitForSelector('.res', { timeout: 8000 }).then(function () { return true; }, function () { return false; }); }));
  ok(res.every(Boolean), 'every phone shows its result', res.map(function (x, i) { return x ? '' : i; }).filter(String));
  ok(CALLS.st < 120, 'server load: shared-state calls from all phones (via site cache → origin)', { origin: CALLS.origin, direct: CALLS.st, personal: CALLS.ps, hungRequests: CALLS.hung });
  ok(errs === 0, 'no page errors', errs);
  await b.close(); s.close();
  console.log(fails ? 'FAILED ' + fails + '/' + n : 'OK ' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
