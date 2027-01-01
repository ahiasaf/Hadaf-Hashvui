/* "דחוף" - זוכים שממתינים להודעה, לפי שבוע (8.99.964, בריף 31.12) — index.html האמיתי מול שרת מדומה.
   NODE_PATH=$(npm root -g) node tools/rafgen/wmwaitui.js · נתוני דמה בלבד. SHOT=<קובץ> — צילום. */
var http = require('http'), fs = require('fs'), path = require('path');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var TYPES = { '.html':'text/html', '.js':'application/javascript', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg' };
var srv = http.createServer(function (req, res) {
  var p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(ROOT, p === '/' ? '/index.html' : p);
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
var fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
var T0 = '2026-12-28T10:00:00Z';
function O(rid, wk, day, code, name, ex) { var o = { rid: rid, wk: wk, day: day, code: code, name: name, inst: 'גבעת', to: 's', st: 'p', ph: '0500000000', ct: 'x' }; for (var k in ex || {}) o[k] = ex[k]; return o; }
var WM = { status: 'ok', list: [
  O('R11', '11', '13.12', 'n1', 'דמה אחד'), O('R11', '11', '13.12', 'n2', 'דמה שניים', { st: 'w' }),
  O('R11', '11', '13.12', 'n3', 'דמה נשלח', { sent: T0 }), O('R11', '11', '13.12', 'n4', 'דמה שובר', { st: 'v' }),
  O('R11', '11', '13.12', 'n5', 'דמה נפתח', { vt: 1, vwa: T0, st: 'v' }), O('R10', '10', '6.12', 'n6', 'דמה קודם', { late: 8 }),
  O('R11', '11', '13.12', 'n9', 'דמה בשבוע הראשון', { hold: 1 }),
  O('R10', '10', '6.12', 'n8', 'דמה מהמכשיר') ], none: [O('R10', '10', '6.12', 'n7', 'דמה בלי נמען', { to: 'n' })] };
var WADM = { status: 'ok', vg: 1, dup: [], hg: {}, list: [{ day: '13.12', wk: '11', rid: 'R11', w: [
  { rid: 'R11', code: 'n4', key: 'n4', name: 'דמה שובר', inst: 'גבעת', p: 'book', ph: '0500000000', first: 'א', v: { id: 'V4', p: 'book', c: 'C4', st: 'in', sn: '', snt: '' } }] }] };
var FAIL = false;
(async function () {
  await new Promise(function (r) { srv.listen(0, '127.0.0.1', r); });
  var base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) d = WADM; else if (/raffle=wmsg(&|$)/.test(u)) d = FAIL ? { status: 'error' } : WM;
    return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {});
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube|wa\.me/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k', api: 'https://script.google.com/macros/s/X/exec' })); localStorage.setItem('df:admOk', '1');
    localStorage.setItem('df:wmQ', JSON.stringify({ 'R10|n8': { rid: 'R10', code: 'n8' } })); });
  var p = await ctx.newPage(), errs = []; p.on('pageerror', function (e) { errs.push(String(e.stack || e)); });
  await p.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
  await p.evaluate(function () {
    document.body.innerHTML = '<span id="adm-bell-n"></span><div id="hot-body" style="padding:12px;background:#fff"></div>';
    pplLast = {}; admTab = 'hot'; CHA.test = false; vtLoad();
  });
  await p.waitForTimeout(1200);
  var R = function () { return p.evaluate(function () { return { bell: +document.getElementById('adm-bell-n').textContent || 0, n: wmwItems().length,
    wk: [].map.call(document.querySelectorAll('#hot-wks .adm-card'), function (c) { var w = c.querySelector('[data-wmw]'); return { wk: c.dataset.wk, n: w ? +w.dataset.wmw : 0, t: w ? w.innerText : '', all: c.innerText, h: w ? w.querySelector('a').getAttribute('href') : '' }; }) }; }); };
  var r = await R();
  ok(r.wk.length === 2 && r.wk[0].wk === '11' && r.wk[1].wk === '10', 'one card per week, newest first', r);
  ok(r.wk[0].n === 2 && r.wk[0].t.indexOf('דמה אחד') >= 0 && r.wk[0].t.indexOf('דמה שניים') >= 0, 'week 11: two waiting', r.wk[0]);
  ok(r.wk[0].all.indexOf('דמה בשבוע הראשון') < 0 && r.wk[1].t.indexOf('דמה קודם') >= 0, 'app winner: first week hidden, unseen after a week shown');
  ok(r.wk[0].t.indexOf('דמה נשלח') < 0 && r.wk[0].t.indexOf('דמה נפתח') < 0, 'sent / opened voucher → not waiting');
  ok(r.wk[0].t.indexOf('דמה שובר') < 0 && r.wk[0].all.split('דמה שובר').length === 2, 'winner already in "vouchers to send" → shown once');
  ok(r.wk[1].n === 2 && r.wk[1].t.indexOf('דמה בלי נמען') >= 0 && r.wk[1].t.indexOf('דמה מהמכשיר') < 0, 'week 10: with no-recipient winner, without one sent from this device', r.wk[1]);
  ok(/^zochim(\.html)?\?r=1$/.test(r.wk[0].h), 'button → winners list, manager view', r.wk[0].h);
  ok(r.n === 4 && r.bell === 4 + 1 + 1, 'bell = 4 waiting + 1 voucher + 1 poster task', [r.n, r.bell]);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: true });
  FAIL = true; await p.evaluate(function () { wmwLoad(); }); await p.waitForTimeout(500);
  ok((await R()).n === 4, 'failed read → list stays');
  FAIL = false; WM = { status: 'ok', list: [], none: [] }; await p.evaluate(function () { wmwLoad(); }); await p.waitForTimeout(500);
  r = await R(); ok(r.n === 0 && r.bell === 2, 'all messaged → gone from the bell', [r.n, r.bell]);
  ok(!errs.length, 'no page errors', errs);
  await b.close(); srv.close();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
