/* הגרלה שנחסמה ב"דחוף" · ביטול אחרי פרסום · הודעת תיקון (8.99.683) — העמוד הראשי האמיתי מול apps-script.gs בזיכרון.
   NODE_PATH=$(npm root -g) node tools/rafgen/onceui.js   (מזהים ושמות מומצאים) */
var http = require('http'), fs = require('fs'), path = require('path');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..'), M = require('../snaptest/mock.js');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
var vm = require('vm'), CX = { console: console }; CX.window = CX; vm.createContext(CX);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), CX);
var UI = CX.UI, fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
function serve() {
  return new Promise(function (res0) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(ROOT, p === '/' ? '/index.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { res0(srv); });
  });
}
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
  var fired = [];
  c.ghFire_ = function (t, b, a1, a2, a3, a4, url, role, a5, flt) { fired.push({ t: t, b: b, flt: JSON.parse(flt) }); return { status: 'ok' }; };
  var ppl = {}, done = {};
  for (var i = 1; i <= 30; i++) {
    var id = 'S' + i, code = ['givat', 'rishon', 'nertamid'][i % 3];
    ppl[id] = { id: id, ids: [id], name: 'פ' + id, last: 'מ', inst: '', code: code, role: 'תלמיד', test: false, grade: 'ז', klass: '1' };
    done[id] = { t: 1, l: 1, q: 0, f: 0 };
    c.appendCols_('לומדים', [['מזהה', id], ['שם', 'פ' + id], ['משפחה', 'מ'], ['קוד ישיבה', code], ['תפקיד', 'תלמיד']]);
  }
  c.rafCalc_ = function () { return { ppl: ppl, done: done, noId: {}, daf: 'ה', dafs: {}, alias: {}, target: {}, side: {} }; };
  c.chAct_ = function (U, P, op) { return op === 'open' ? { status: 'ok', ms: 3 } : op === 'draw' ? { status: 'ok', sel: 'G7' } : { status: 'ok' }; };
  var props = c.PropertiesService.getScriptProperties();
  props.setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית!', wb: 'לבחור', dt: '', db: '' }));
  c.rafAutoSun_(true);
  props.deleteProperty('RAF_AUTO_ST'); props.deleteProperty('RAF_MANUAL');
  c.rafAutoSun_(true);   /* הרצה שנייה — נחסמת ונרשמת */
  var rid = c.rafPList_().list[0].rid;
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = new URL(r.request().url()), q = {};
    u.searchParams.forEach(function (v, k) { q[k] = v; });
    var o = c.doGet({ parameter: q });
    return r.fulfill({ status: 200, contentType: q.callback ? 'application/javascript' : 'application/json', body: o.t });
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google/, function (r) { return r.abort(); });
  var p = await ctx.newPage(), errs = [];
  p.on('pageerror', function (e) { errs.push(String(e)); });
  await p.goto(base + '/'); await p.waitForTimeout(1200);
  await p.evaluate(function () { CFG.readKey = 'k'; show('admin'); vtLoad(); });
  await p.waitForTimeout(1500);
  await p.evaluate(function () { admGo('hot'); });
  await p.waitForTimeout(800);
  var hot = await p.evaluate(function () { var e = document.getElementById('hot-dup'); return e ? e.innerText : ''; });
  ok(hot.indexOf(UI.hotDup) >= 0 && hot.indexOf(UI.hotDupOk) >= 0, 'דחוף · הגרלה שנחסמה', hot.slice(0, 200));
  var bell = await p.evaluate(function () { var e = document.getElementById('adm-bell-n'); return e ? e.textContent : ''; });
  ok(+bell >= 1, 'פעמון סופר אותה', bell);
  await p.evaluate(function () { rplDupGo(); });
  await p.waitForTimeout(1500);
  var lst = await p.evaluate(function () { return document.body.innerText; });
  ok(lst.indexOf(UI.rplDup) >= 0 && lst.indexOf(UI.rplVoid) >= 0, 'הגרלות שנערכו · השורה עם ביטול', '');
  await p.evaluate(function (r) { rplVo(r); }, rid);
  await p.waitForTimeout(300);
  var cnt = await p.evaluate(function () { return new Promise(function (ok) { var n = 0, o = admPane; window.admPane = function () { n++; return o.apply(this, arguments); }; setTimeout(function () { window.admPane = o; ok(n); }, 3000); }); });
  ok(cnt < 10, 'מסך ההגרלה לא מצטייר בלולאה (/api/hg לא עונה)', cnt);
  await p.fill('#rpl-why', 'הרצה כפולה');
  await p.click('#rpl-vg');
  await p.waitForTimeout(5500);
  ok(c.rafById_(c.rafRead_(), rid).st === 'בוטל', 'בוטלה בשרת');
  var t2 = await p.evaluate(function () { return document.body.innerText; });
  ok(t2.indexOf(UI.rplFixH) >= 0, 'טופס הודעת תיקון מופיע');
  var nf = fired.length;
  await p.fill('#rpl-fb-' + rid, 'ההגרלה בוטלה — טעות שלנו');
  await p.click('#rpl-fg-' + rid);
  await p.waitForTimeout(5500);
  ok(fired.length === nf + 1 && fired[fired.length - 1].b === 'ההגרלה בוטלה — טעות שלנו', 'הודעת התיקון נשלחה פעם אחת', fired.length - nf);
  var t3 = await p.evaluate(function () { return document.body.innerText; });
  ok(t3.indexOf('✓') >= 0 && t3.indexOf(UI.rplFixGo) < 0, 'אחרי השליחה — אין כפתור שני');
  await p.evaluate(function () { admGo('hot'); });
  await p.waitForTimeout(500);
  await p.evaluate(function () { var b = document.querySelector('#hot-dup .yr-c:not(.on)'); if (b) b.click(); });
  await p.waitForTimeout(800);
  ok(!(c.rafDupOpen_() || []).length, '"ראיתי" — נרשם בשרת');
  ok(!errs.length, 'בלי שגיאות בדף', errs);
  await b.close(); srv.close();
  console.log(fails ? 'נכשל: ' + fails : 'הכול עבר');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log(e); process.exit(1); });
