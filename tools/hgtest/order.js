// משחק חנוכה (8.99.701): השאלות במשחק לפי הסדר בניהול, N הראשונות; האפשרויות 8 / 16 / 24 (כולל שאלות קשות); מקור השאלות בהתחלה.
// NODE_PATH=$(npm root -g) node tools/hgtest/order.js
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', label); }
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
  var qs = c.hqQSheet_(), L = [];
  // שורות בגיליון בסדר הפוך — הסדר בניהול (עמודת הסדר) הוא הקובע
  for (var i = 24; i >= 1; i--) L.push(['q' + i, i, 'שאלה ' + i + '?', 'א', 'ב', 'ג', 'ד', 1, '', 'פורסם', '']);
  qs.getRange(2, 1, 24, 11).setValues(L);
  function run(Q) { return c.doGet({ parameter: Q }).t; }
  [8, 16, 24].forEach(function (k) {
    var G = JSON.parse(run({ hqg: 'onew', n: String(k) }));
    var g = c.hqgGet_('hqg:' + G.code), got = g.qs.map(function (q) { return q.n; });
    var want = []; for (var j = 1; j <= k; j++) want.push(j);
    ok(JSON.stringify(got) === JSON.stringify(want), k + ' questions in admin order', got);
  });
  var s = await srv(), port = s.address().port, b = await pw.chromium.launch();
  var ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  await ctx.route(/script\.google\.com/, function (rt) {
    var u = new URL(rt.request().url()), P = {}; u.searchParams.forEach(function (v, k) { P[k] = v; });
    var cb = P.callback; delete P.callback;
    var t = c.doGet({ parameter: P }).t;
    rt.fulfill({ status: 200, contentType: 'application/javascript', body: cb ? cb + '(' + t + ')' : t });
  });
  var p = await ctx.newPage();
  await p.goto('http://localhost:' + port + '/mishak.html');
  await p.waitForSelector('[data-n]', { timeout: 15000 });
  var bt = await p.$$eval('[data-n]', function (L) { return L.map(function (x) { return x.textContent; }); });
  ok(JSON.stringify(bt) === JSON.stringify(['8', '16', '24 (כולל שאלות קשות)']), 'options 8 / 16 / 24 (hard)', bt);
  ok(/פניני הלכה/.test(await p.textContent('.hsrc')), 'source line on setup');
  await p.screenshot({ path: process.env.SHOT || '/tmp/hg-order-setup.png' });
  await p.click('#mk');
  await p.waitForSelector('#go', { timeout: 15000 });
  ok(/פניני הלכה/.test(await p.textContent('.hsrc')), 'source line on lobby');
  await b.close(); s.close();
  console.log(n - fails + '/' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
