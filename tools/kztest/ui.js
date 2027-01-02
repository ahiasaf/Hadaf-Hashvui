/* מוקד רכזים (8.99.974) — העמוד הראשי האמיתי מול apps-script.gs בזיכרון.
   NODE_PATH=$(npm root -g) node tools/kztest/ui.js [תיקייה לצילומים]   (נכתב 2.1.2027 בסביבה בלי דפדפן — עוד לא הורץ)
   רשימה · כרטיס · יעד/נימוק/צעד נשמרים · לחזור אליו · סבב שיחות (תזכורת קודם, ענה, מה נאמר,
   סגירת התזכורת) · סבב שליחה. שמות ומספרים מומצאים. */
var http = require('http'), fs = require('fs'), path = require('path');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..'), M = require('../snaptest/mock.js');
var SHOT = process.argv[2] || '';
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
var fails = 0;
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
  W.props.OV_ID = 'PUB'; W.props.OV_SHAPE = '1';
  var I = c.OV_INST_;
  var T0 = W.pub.insertSheet(c.OV_TAB_);
  T0.appendRow(['מוסד', 'קוד', 'רכז בשטח', 'ראש ישיבה', 'ראש חטיבה', 'נרשמו באפליקציה', 'הערות']);
  T0.appendRow([I[4][1], I[4][0], '', '', '', '', '']);
  T0.appendRow([I[0][1], I[0][0], '', '', '', '', '']);
  var K = W.priv.insertSheet('אנשי קשר');
  K.appendRow(['ישיבה', 'איש קשר', 'טלפון']);
  K.appendRow([I[4][1], 'הרב פלוני', '0501234567']);
  K.appendRow([I[0][1], 'הרב אלמוני', '0521234567']);
  var J = W.priv.insertSheet('יומן שיחות');
  J.appendRow(['ישיבה', 'סטטוס', 'הערה', 'מתי', 'איש קשר', 'עריכה', 'סבב', 'תגיות', 'עדכון', 'צוות']);
  J.appendRow([I[4][1], 'joined', 'הערה ישנה', '2026-10-01T10:00:00.000Z', 'הרב פלוני', '', '', '{}', '', '']);

  /* מוקד רכזים */
  var now = new Date();
  var Z = W.priv.insertSheet('מוקד רכזים');
  Z.appendRow(['קוד', 'יעדים', 'לחזור', 'בעניין', 'עודכן']);
  Z.appendRow([I[0][0], JSON.stringify({ w:{ st:'on', why:'סימונים כל שבוע', s:[], src:'ai' } }), '', '', '']);
  var y = new Date(now.getTime() - 864e5), ys = y.getFullYear() + '-' + ('0' + (y.getMonth() + 1)).slice(-2) + '-' + ('0' + y.getDate()).slice(-2);
  Z.appendRow([I[4][0], '{}', ys, 'לשאול על השיעור', '']);
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var rq = r.request(), u = new URL(rq.url()), q = {};
    u.searchParams.forEach(function (v, k) { q[k] = v; });
    c.OVX_MEMO_ = null; c.SS_OPEN_ = {};
    var o = c.doGet({ parameter: q });
    return r.fulfill({ status: 200, contentType: q.callback ? 'application/javascript' : 'application/json', body: o.t });
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google/, function (r) { return r.abort(); });
  await ctx.route(/^tel:|wa\.me/, function (r) { return r.abort(); });
  var p = await ctx.newPage(), errs = [];
  p.on('pageerror', function (e) { errs.push(String(e)); });
  await p.goto(base + '/'); await p.waitForTimeout(1200);
  await p.evaluate(function () { CFG.readKey = 'k'; show('admin'); admGo('inst'); admSubGo('calls'); yshTabGo('kz'); });
  await p.waitForTimeout(3000);
  var tabs = await p.$$eval('#calls-body .tabs.sub button', function (L) { return L.map(function (x) { return x.textContent; }); });
  ok(tabs[0] === 'מוקד שיחות', '1: הכרטיסייה "מוקד שיחות" ראשונה', tabs);
  var L = await p.evaluate(function () { var el = document.getElementById('kz-root'); return { n:el.querySelectorAll('.kz-row').length, t:el.textContent }; });
  ok(L.n === 2, '1: שני מוסדות ברשימה', L.n);
  ok(/סבב שיחות · 2 בתור/.test(L.t) && /לחזור אתמול/.test(L.t), '1: התור והתזכורת', L.t.slice(0, 200));
  if (SHOT) await p.screenshot({ path: SHOT + '/1-list.png', fullPage: true });
  // כרטיס
  await p.click('.kz-row'); await p.waitForTimeout(300);
  var C = await p.evaluate(function () { return document.getElementById('kz-root').textContent; });
  ok(/מולא לפי הנתונים/.test(C) && /אנשי קשר/.test(C) && /תמונת מצב/.test(C), '2: כרטיס המוסד', C.slice(0, 160));
  if (SHOT) await p.screenshot({ path: SHOT + '/2-card.png', fullPage: true });
  await p.click('.kz-g:nth-of-type(2) .kz-s.go'); await p.waitForTimeout(800);
  var row = Z.getDataRange().getValues().filter(function (r) { return r[0] === I[0][0]; })[0];
  var G = JSON.parse(row[1]);
  ok(G.c && G.c.st === 'go' && G.w && G.w.st === 'on' && !G.w.src === false, '3: יעד נשמר בגיליון', row[1]);
  await p.fill('#kz-why-' + I[0][0] + '-c', 'מחכים לר"מים'); await p.press('#kz-why-' + I[0][0] + '-c', 'Tab'); await p.waitForTimeout(800);
  row = Z.getDataRange().getValues().filter(function (r) { return r[0] === I[0][0]; })[0];
  ok(JSON.parse(row[1]).c.why === 'מחכים לר"מים', '3: נימוק נשמר', row[1]);
  await p.click('.kz-step input'); await p.waitForTimeout(800);
  row = Z.getDataRange().getValues().filter(function (r) { return r[0] === I[0][0]; })[0];
  ok((JSON.parse(row[1]).w.s || []).indexOf(0) >= 0 && !JSON.parse(row[1]).w.src, '3: צעד נשמר, "מולא לפי הנתונים" ירד', row[1]);
  // לחזור אליו
  await p.evaluate(function (c) { kzBackTog(c); }, I[0][0]); await p.waitForTimeout(200);
  await p.fill('#kz-bkw-' + I[0][0], 'לבדוק'); await p.click('text=בעוד שבוע'); await p.waitForTimeout(800);
  row = Z.getDataRange().getValues().filter(function (r) { return r[0] === I[0][0]; })[0];
  ok(/^'?\d{4}-\d\d-\d\d$/.test(String(row[2])) && row[3] === 'לבדוק', '4: לחזור אליו נשמר', [row[2], row[3]]);
  await p.click('text=→ לכל המוסדות'); await p.waitForTimeout(300);
  // סבב שיחות
  await p.click('text=סבב שיחות'); await p.waitForTimeout(500);
  var B = await p.evaluate(function () { var b = document.querySelector('.kz-bar'); return b ? b.textContent : ''; });
  ok(/שיחה 1 מתוך 1/.test(B) && /חזרה לפי תזכורת/.test(B), '5: סבב — קודם התזכורת (השני נקבע לשבוע הבא)', B.slice(0, 120));
  if (SHOT) await p.screenshot({ path: SHOT + '/3-call.png', fullPage: false });
  await p.evaluate(function () { document.querySelector('.kz-bar .kz-ic').addEventListener('click', function (e) { e.preventDefault(); }, true); });
  await p.click('.kz-bar .kz-ic'); await p.waitForTimeout(600);
  await p.click('.kz-bar >> text=ענה'); await p.waitForTimeout(600);
  await p.fill('#kz-note', 'השיעור מתחיל ביום ראשון');
  await p.click('.kz-bar .btn.p'); await p.waitForTimeout(1200);
  var K2 = W.priv.tabs['סקירה — קשר'].getDataRange().getValues();
  var last = K2[K2.length - 1];
  ok(K2.length >= 2 && last.indexOf('ענה') >= 0 && last.indexOf('השיעור מתחיל ביום ראשון') >= 0, '5: השיחה נרשמה ב"סקירה — קשר"', last);
  row = Z.getDataRange().getValues().filter(function (r) { return r[0] === I[4][0]; })[0];
  ok(!row[2], '5: התזכורת שנענתה נסגרה', row[2]);
  var Lt = await p.evaluate(function () { return document.getElementById('kz-root').textContent; });
  ok(/\d+ מוסדות/.test(Lt), '5: בסוף הסבב — חזרה לרשימה');
  // סבב שליחה
  await p.click('text=סבב שליחה'); await p.waitForTimeout(400);
  var S = await p.evaluate(function () { var t = document.getElementById('kz-send-t'); return t ? t.value : ''; });
  ok(S && !/\{name\}|\{inst\}/.test(S), '6: סבב שליחה — נוסח ממולא', S);
  if (SHOT) await p.screenshot({ path: SHOT + '/4-send.png', fullPage: true });
  ok(!errs.length, 'אין שגיאות בדף', errs);
  await b.close(); srv.close();
  console.log(fails ? fails + ' נכשלו' : 'הכול עבר');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log(e); process.exit(1); });
