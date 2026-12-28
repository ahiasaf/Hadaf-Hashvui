/* הכניסה לניהול בסיסמת הקריאה (8.99.937) — הדף האמיתי מול apps-script.gs עצמו בזיכרון (הסיסמה במדמה: k).
   NODE_PATH=$(npm root -g) node tools/navtest/gate.js   — קוד 1 אם משהו נכשל. בלי רשת. */
var http = require('http'), fs = require('fs'), path = require('path');
var chromium = require('playwright').chromium, M = require('../snaptest/mock.js');
var ROOT = path.resolve(__dirname, '..', '..'), c = M.makeWorld().ctx, n = 0, bad = 0, mode = 'on', asks = 0;
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
function ok(x, l, v) { n++; if (!x) { bad++; console.log('FAIL', l, v === undefined ? '' : JSON.stringify(v)); } }
var srv = http.createServer(function (q, r) {
  var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  var f = path.join(ROOT, p);
  if (f.indexOf(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', async function () {
  var B = 'http://127.0.0.1:' + srv.address().port, br = await chromium.launch(), errs = [];
  async function dev(ls) {
    var x = await br.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    await x.route(function (u) { return u.origin !== B; }, function (rt) {
      var u = new URL(rt.request().url()), P = {};
      if (u.host !== 'script.google.com') return rt.abort();
      u.searchParams.forEach(function (v, k) { P[k] = v; });
      if (P.gate) asks++;
      if (mode === 'off' || !P.gate && mode !== 'old') return rt.abort();
      if (mode === 'old') return rt.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"status":"ok","version":398}' });
      rt.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: c.doGet({ parameter: P }).t });
    });
    var p = await x.newPage();
    p.on('pageerror', function (e) { errs.push(String(e)); });
    await p.goto(B + '/index.html?a=1');
    await p.evaluate(function (o) { localStorage.clear(); for (var k in o) localStorage.setItem(k, o[k]); }, ls || {});
    await p.goto(B + '/index.html#admin'); await p.waitForTimeout(900);
    p.is = function (v) { return p.evaluate(function (z) { return !!document.querySelector('#v-' + z + '.on'); }, v); };
    p.go = async function (v) { await p.fill('#gate-code', v); await p.click('#gate-fld button'); await p.waitForTimeout(500); };
    p.msg = function () { return p.evaluate(function () { return document.getElementById('gate-msg').textContent; }); };
    return p;
  }
  var p = await dev();
  ok(await p.is('gate'), 'new device: gate');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.go('1603'); ok(await p.is('gate') && (await p.msg()) === 'סיסמה שגויה', 'old code refused', await p.msg());
  mode = 'old'; await p.go('zzz'); ok(await p.is('gate') && /אין חיבור/.test(await p.msg()), 'old server "ok" is not a yes', await p.msg());
  mode = 'off'; await p.go('k'); ok(await p.is('gate') && /אין חיבור/.test(await p.msg()), 'offline: message');
  mode = 'on'; await p.go('k'); ok(await p.is('admin'), 'right password opens');
  ok(await p.evaluate(function () { return JSON.parse(localStorage.getItem('df:cfg')).readKey === 'k' && localStorage.getItem('df:admOk') === '1'; }), 'saved once');
  var a0 = asks; await p.reload(); await p.waitForTimeout(900); ok(await p.is('admin') && asks === a0, 'reload: in, without asking again');
  p = await dev({ 'df:admOk': '1' });
  ok(await p.is('gate') && await p.evaluate(function () { return !localStorage.getItem('df:admOk'); }), 'device that only had the code: gate');
  p = await dev({ 'df:admOk': '1', 'df:cfg': '{"readKey":"k","pin":"1603"}' }); ok(await p.is('admin'), 'device with the password: in');
  p = await dev({ 'df:admOk': '1', 'df:cfg': '{"readKey":"old"}' }); ok(await p.is('gate'), 'replaced password: back to gate');
  mode = 'off'; p = await dev({ 'df:admOk': '1', 'df:cfg': '{"readKey":"k"}' }); ok(await p.is('admin'), 'known device offline: stays in'); mode = 'on';
  p = await dev(); for (var i = 0; i < 5; i++) await p.go('x' + i);
  a0 = asks; await p.go('k'); ok(await p.is('gate') && asks === a0 && /יותר מדי/.test(await p.msg()), 'five wrong: wait');
  await p.evaluate(function () { var b = JSON.parse(localStorage.getItem('df:gateBad')); b.at -= 61000; localStorage.setItem('df:gateBad', JSON.stringify(b)); });
  await p.go('k'); ok(await p.is('admin'), 'after a minute: open');
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
  await br.close(); srv.close(); console.log((n - bad) + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
});
