/* המודעה לרכז = הזוכים שבכרטיס (8.99.712) — NODE_PATH=$(npm root -g) node tools/rafgen/admatch.js
   המקרה של חדרה: השבוע שני זוכים, ומשבועות קודמים שלושה עם הודעת זכייה (אחד מהם זכה גם השבוע).
   הכרטיס מראה את כולם; המודעה — אותם תלמידים, תלמיד שזכה פעמיים פעם אחת. */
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
function W(rid, key, name, cad) { return { rid: rid, code: key, ic: 'hadera', inst: 'חדרה', name: name, p: 'pizza', st: 'soon', co: CO, cad: cad || '' }; }
var WADM = { status: 'ok', vs: {}, list: [
  { day: '6.12', wk: '10', rid: 'R2', w: [W('R2', 'g1', 'יהודה כהן'), W('R2', 'g2', 'אחיה דב גלאם')] },
  { day: '29.11', wk: '9', rid: 'R1', w: [W('R1', 'g3', 'אחיה דב גלאם', 'x'), W('R1', 'g4', 'יוסף יגל איזנטל', 'x'), W('R1', 'g5', 'איתמר אושרי', 'x'), W('R1', 'g6', 'בלי הודעה', 'x')] }] };
function M(rid, code, name, sent) { return { rid: rid, code: code, name: name, inst: 'חדרה', st: 'p', to: 's', ph: '0500000000', sent: sent }; }
var WM = { status: 'ok', none: [], list: [M('R2', 'g1', 'יהודה כהן', '2026-12-06T17:30:00Z'), M('R2', 'g2', 'אחיה דב גלאם', '2026-12-06T17:30:00Z'),
  M('R1', 'g3', 'אחיה דב גלאם', '2026-12-06T18:53:00Z'), M('R1', 'g4', 'יוסף יגל איזנטל', '2026-12-06T18:55:00Z'), M('R1', 'g5', 'איתמר אושרי', '2026-12-06T18:56:00Z')] };
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) d = WADM; else if (/raffle=wmsg&/.test(u)) d = WM; else if (/raffle=all/.test(u)) d = { status: 'ok', list: [] };
    return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {});
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); });
  var p = await ctx.newPage();
  await p.goto(base + '/zochim?r=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  var t = await p.evaluate(function () {
    var cg = [].filter.call(document.querySelectorAll('#res .cg'), function (e) { return e.innerText.indexOf('חדרה') >= 0; })[0];
    if (!cg) return null;
    var names = [].map.call(cg.querySelectorAll('.cgw .nm'), function (e) { return e.innerText; });
    var lines = [].map.call(cg.querySelectorAll('.cgw > li'), function (e) { return e.innerText; });
    var got = null; window.adMake = function (o) { got = o.ppl.map(function (q) { return q.name; }); };
    var bt = [].filter.call(cg.querySelectorAll('button'), function (e) { return e.innerText === UI.zchCoAd; })[0];
    if (bt) bt.click();
    return { names: names, ad: got, btn: !!bt, lines: lines };
  });
  ok(t && t.names.length === 5, 'הכרטיס — חמש שורות (שתי זכיות של אחיה)', t);
  ok(t && t.btn, 'יש כפתור "מודעה לרכז"', t);
  var u = t ? t.names.filter(function (n, i, a) { return a.indexOf(n) === i; }).sort() : [];
  ok(t && t.ad && JSON.stringify(t.ad.slice().sort()) === JSON.stringify(u), 'המודעה — אותם תלמידים כמו בכרטיס, כל אחד פעם אחת', t);
  ok(t && t.ad && t.ad.indexOf('בלי הודעה') < 0, 'זוכה ישן בלי הודעה — לא בכרטיס ולא במודעה', t);
  var P = function (wk) { return 'זכה בדף ' + C.TRACKS[0].cal[wk - 2][2]; };
  var ln = t ? t.lines : [];
  ok(ln.length === 5 && ln.every(function (l) { return l.indexOf('זכה בדף') >= 0; }), 'ליד כל זוכה — על איזה דף זכה', ln);
  ok(ln.filter(function (l) { return l.indexOf('אחיה') >= 0 && l.indexOf(P(10)) >= 0; }).length === 1 &&
     ln.filter(function (l) { return l.indexOf('אחיה') >= 0 && l.indexOf(P(9)) >= 0; }).length === 1, 'אחיה — שתי שורות, שני דפים', ln);
  await b.close(); srv.close();
  console.log(fails ? fails + ' נכשלו' : 'הכול עבר'); process.exit(fails ? 1 : 0);
})();
