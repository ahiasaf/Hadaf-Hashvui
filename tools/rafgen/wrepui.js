/* החלפת זוכה ותזכורת במסך הרכז (8.99.720) — NODE_PATH=$(npm root -g) node tools/rafgen/wrepui.js */
var http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var C = { console: console }; C.window = C; vm.createContext(C);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), C);
var UI = C.UI;
var TYPES = { '.html':'text/html', '.js':'application/javascript', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg' };
function serve() {
  return new Promise(function (ok) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      var f = path.join(ROOT, p === '/' ? '/index.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { ok(srv); });
  });
}
var fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
var CO = { n: 'רכז', ph: '0501234567' };
function W(rid, key, name, ex) { var o = { rid: rid, code: key, key: key, ic: 'givat', inst: 'גבעת', name: name, p: '', st: 'pick', co: CO, cad: 'x' }; for (var k in ex || {}) o[k] = ex[k]; return o; }
var WADM = { status: 'ok', vs: {}, list: [
  { day: '6.12', wk: '10', rid: 'R2', w: [W('R2', 'g1', 'נתן חדש', { rp: '2026-12-07T10:00:00Z', rpu: '', rpn: { w: 2, d: 1 } })] },
  { day: '22.11', wk: '8', rid: 'R1', w: [W('R1', 'g1', 'אבי כהן')] }] };
var WM = { status: 'ok', none: [], list: [
  { rid: 'R2', code: 'g1', name: 'נתן חדש', inst: 'גבעת', st: 'p', to: 's', ph: '0500000000', ct: 'c' + '0'.repeat(24) },
  { rid: 'R1', code: 'g1', name: 'אבי כהן', inst: 'גבעת', st: 'r', days: 15, seen: '2026-11-23T08:00:00Z', msg: '2026-11-22T20:00:00Z', to: 's', ph: '0500000000', ct: 'c' + '1'.repeat(24) }] };
var CALLS = [];
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) d = WADM; else if (/raffle=wmsg&/.test(u)) d = WM;
    else if (/raffle=wfind/.test(u)) { CALLS.push('wfind'); d = { status: 'ok', list: [{ id: 'DX1', n: 'משה לוי', inst: 'גבעת', gc: 'ט 2', app: 1 }] }; }
    else if (/raffle=wrep/.test(u)) { CALLS.push('wrep:' + /[?&]id=(\w+)/.exec(u)[1]); d = { status: 'ok' }; }
    else if (/raffle=wpush/.test(u)) { CALLS.push('wpush'); d = { status: 'ok' }; }
    return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {});
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); });
  var p = await ctx.newPage();
  await p.goto(base + '/zochim?r=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  var txt = await p.evaluate(function () { return document.getElementById('res').innerText; });
  ok(txt.indexOf(UI.wmStR.replace('{d}', '15')) >= 0 || txt.indexOf('15') >= 0 && txt.indexOf('תזכורת') >= 0, 'reminder state visible', txt);
  ok(txt.indexOf('ישלח') >= 0, 'what will be sent visible');
  ok(txt.indexOf(UI.wrepPushNo) >= 0, 'replaced: push not sent yet');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/wrep1.png', fullPage: true });
  /* החלפה */
  await p.evaluate(function () { var d = [].filter.call(document.querySelectorAll('li'), function (l) { return l.innerText.indexOf('אבי כהן') >= 0; })[0]; d.querySelector('details').open = true; });
  await p.click('button[onclick="rpOpen(\'R1|g1\')"]');
  await p.fill('input[id^=rpq-]', 'משה');
  await p.click('text=' + UI.wrepFind); await p.waitForTimeout(500);
  ok(CALLS.indexOf('wfind') >= 0, 'search called');
  await p.click('text=' + UI.wrepPick.replace('{n}', 'משה לוי')); await p.waitForTimeout(800);
  ok(CALLS.filter(function (c) { return /^wrep/.test(c); }).length === 0, 'not replaced before 4 seconds');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/wrep2.png', fullPage: true });
  await p.waitForTimeout(4500);
  ok(CALLS.indexOf('wrep:DX1') >= 0, 'replaced after 4 seconds', CALLS);
  ok(CALLS.indexOf('wpush') < 0, 'no push with replace');
  await p.click('button.pu'); await p.waitForTimeout(4800);
  ok(CALLS.indexOf('wpush') >= 0, 'push only after its own press', CALLS);
  await b.close(); srv.close();
  console.log(fails ? 'FAILED ' + fails : 'all passed');
  process.exit(fails ? 1 : 0);
})();
