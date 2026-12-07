/* וואטסאפ של הודעת הזכייה נפתח מיד (8.99.716) — NODE_PATH=$(npm root -g) node tools/rafgen/wmfast.js
   קישור wa.me כבר על הכפתור; הסימון יוצא ברקע; נכשל — נשמר במכשיר ויוצא שוב בטעינה.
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
var WM = { status: 'ok', none: [], list: [M('R2', 'g1', 'יהודה כהן', ''), M('R2', 'g2', 'אחיה דב גלאם', '2026-12-06T17:30:00Z'),
  M('R1', 'g3', 'אחיה דב גלאם', '2026-12-06T18:53:00Z'), M('R1', 'g4', 'יוסף יגל איזנטל', '2026-12-06T18:55:00Z'), M('R1', 'g5', 'איתמר אושרי', '2026-12-06T18:56:00Z')] };
var FAIL_GO = true, GO = 0;
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) d = WADM; else if (/raffle=wmsg&/.test(u)) d = WM; else if (/raffle=all/.test(u)) d = { status: 'ok', list: [] };
    else if (/raffle=wmsgo/.test(u)) { GO++; d = FAIL_GO ? { status: 'busy' } : { status: 'ok', w: { sent: '2026-12-07T19:00:00Z' } }; }
    return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {});
  });
  await ctx.route(/wa\.me|whatsapp/, function (r) { return r.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa</p>' }); });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); });
  var p = await ctx.newPage();
  await p.goto(base + '/zochim?r=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  var a = await p.evaluate(function () {
    var e = [].filter.call(document.querySelectorAll('a.wa.ic'), function (x) { return !/sent/.test(x.className); })[0];
    return e ? { href: e.getAttribute('href'), tag: e.tagName } : null;
  });
  ok(a && /^https:\/\/wa\.me\/972500000000\?text=/.test(a.href), 'הכפתור הוא קישור wa.me מוכן', a);
  ok(a && decodeURIComponent(a.href).indexOf(UI.wmFrom) > 0, 'שורת השולח בהודעה', a);
  var t0 = Date.now();
  var pop = await Promise.all([ctx.waitForEvent('page'), p.click('a.wa.ic:not(.sent)')]).then(function (x) { return x[0]; });
  await pop.waitForLoadState('domcontentloaded');
  ok(/wa\.me/.test(pop.url()), 'נפתח ישר לוואטסאפ, בלי about:blank', pop.url());
  ok(Date.now() - t0 < 1500, 'מיד', Date.now() - t0);
  await p.waitForTimeout(1200);
  ok(GO === 1, 'הסימון יצא ברקע', GO);
  var q = await p.evaluate(function () { return localStorage.getItem('df:wmQ'); });
  ok(q && q.indexOf('g1') > 0, 'השרת עסוק — נשמר במכשיר', q);
  ok(await p.evaluate(function () { return document.querySelectorAll('a.wa.ic:not(.sent)').length; }) === 0, 'הכפתור מסומן "נשלח"');
  FAIL_GO = false;
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  q = await p.evaluate(function () { return localStorage.getItem('df:wmQ'); });
  ok(GO >= 2 && q === '{}', 'בטעינה — יצא שוב ונמחק מהמכשיר', { GO: GO, q: q });
  ok(await p.evaluate(function () { return document.querySelectorAll('a.wa.ic:not(.sent)').length; }) === 0, 'אחרי טעינה — עדיין "נשלח"');
  await b.close(); srv.close();
  console.log(fails ? fails + ' נכשלו' : 'הכול עבר'); process.exit(fails ? 1 : 0);
})();
