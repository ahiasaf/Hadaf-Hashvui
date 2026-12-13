/* "לומד" / "לא לומד" בשיעור כיתה (8.99.801) — העמוד האמיתי בטלפון מול apps-script.gs בזיכרון.
   NODE_PATH=$(npm root -g) node tools/amdatest/lrn.js
   א. "אני מסמן" בשיעור כיתה שנפתח על דף: לא לומד / לומד / לחיצה על השם → שלוש שורות, עמודת `לומד`.
   ב. השיוך (amdaSync_): רק מי שלומד מקבל את הדף.  ג. אחרי רענון — המצבים מוצגים.
   ד. החלפה בין המצבים: אותן שלוש שורות, אותה ספירה, השיוך מתהפך.  ה. אחרי רענון — נשמר.
   ו. לוח הכיתה: חלון הסימון עם שני המצבים.  ז. מועד רגיל — בלי הכפתורים. */
var http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright'), chromium = pw.chromium;
var ROOT = path.resolve(__dirname, '..', '..'), M = require('../snaptest/mock.js');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
var SHOT = process.env.SHOT || '';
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
var NAMES = ['אבי כהן', 'בני לוי', 'גדי מור', 'דני שור'];
async function open(p) {
  await p.evaluate(function (NAMES) {
    CFG.readKey = 'k';
    Store.set('amdaRoster', { at: Date.now(), inst: 'givat', g: { 'ז': { '5': NAMES } } });
    if (!Store.get('amdaSess', null) || Store.get('amdaSess', {}).slot !== 'Lז5-0') {
      Store.set('amdaSess', { slot: 'Lז5-0', kind: 'd', track: amdaTrack(), lv: '', oid: 'o1', n: 0, ttl: '' });
    }
    amdaSt.self = true; amdaSt.all = true; amdaSt.sel = {};
    amdaOpen();
  }, NAMES);
  await p.waitForTimeout(2500);
}
async function state(p) {
  return p.evaluate(function () {
    var out = [];
    [].forEach.call(document.querySelectorAll('#am-in .am-lrw'), function (r) {
      var on = r.querySelector('.am-lrs button.on');
      out.push((r.querySelector('.am-nm').getAttribute('aria-checked') === 'true' ? '✓' : '·') +
               (on ? on.getAttribute('data-lr').split('|')[1] : '-'));
    });
    var c = document.querySelector('#am-nq b');
    return { rows: out, cnt: c ? c.textContent : '', q: amdaQ().length, lq: amdaLq().length, pend: amdaPendN() };
  });
}
async function save(p) {
  await p.evaluate(function () { amdaBg('', null); });
  for (var i = 0; i < 60; i++) {
    var cls = await p.evaluate(function () { var e = document.getElementById('amda-sv'); return e ? e.className : ''; });
    if (/\b(ok|bad)\b/.test(cls)) return cls;
    await p.waitForTimeout(500);
  }
  return 'timeout';
}
function sheetLrn(c) {
  var t = c.amdaTable_('עמדת לימוד'), o = {};
  for (var r = 1; r < t.rows.length; r++) o[t.c(t.rows[r], 'שם')] = (o[t.c(t.rows[r], 'שם')] || '') + (t.c(t.rows[r], 'לומד') || '∅') + '/' + t.c(t.rows[r], 'סוג');
  return { n: t.rows.length - 1, v: o };
}
function linked(c) {
  var t = c.amdaTable_('עמדה — שיוך'), o = [];
  for (var r = 1; r < t.rows.length; r++) o.push(t.c(t.rows[r], 'מפתח').split('|')[3]);
  return o.sort();
}
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var W = M.makeWorld(), c = W.ctx;
  c.amdaSyncLocked_ = function () { return 0; };
  /* במדמה אין base64EncodeWebSafe — מזהה קבוע לפי השם. */
  c.amdaId_ = function (w) { return 'Am' + require('crypto').createHash('md5').update([w.inst, w.g, w.c, w.n].join('|')).digest('hex').slice(0, 12); };
  var ctx = await b.newContext(Object.assign({}, pw.devices['iPhone 13'], { serviceWorkers: 'block' }));
  await ctx.addInitScript(function () { try { localStorage.setItem('df:admOk', '1'); } catch (e) {} });
  var errs = [];
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var rq = r.request(), u = new URL(rq.url()), q = {};
    u.searchParams.forEach(function (v, k) { q[k] = v; });
    if (rq.method() === 'POST') {
      var out = c.doPost({ postData: { contents: rq.postData() || '' }, parameter: {} });
      return r.fulfill({ status: 200, contentType: 'application/json', body: out.t });
    }
    var o = c.doGet({ parameter: q });
    return r.fulfill({ status: 200, contentType: q.callback ? 'application/javascript' : 'application/json', body: o.t });
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google/, function (r) { return r.abort(); });
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { errs.push(String(e)); });
  await p.goto(base + '/'); await p.waitForTimeout(1500);
  await open(p);
  // א
  await p.click('[data-lr="0|n"]'); await p.click('[data-lr="1|y"]');
  await p.click('#am-in .am-nm[data-n="2"]');
  var s1 = await state(p);
  ok(s1.rows.join(' ') === '✓n ✓y ✓y ·-' && s1.cnt === '3', 'א: שלושה נוכחים, המצב ליד כל שם', s1);
  if (SHOT) await p.screenshot({ path: SHOT + '-1.png' });
  var cls = await save(p);
  var sh = sheetLrn(c);
  ok(/ok/.test(cls) && sh.n === 3 && sh.v['אבי כהן'] === 'לא/דף' && sh.v['בני לוי'] === 'כן/דף' && sh.v['גדי מור'] === 'כן/דף',
     'א: נשמר — שלוש שורות, לומד: לא/כן/כן, הסוג "דף" לא השתנה', [cls, sh]);
  // ב
  try { c.amdaSync_(); } catch (e) { console.log('     amdaSync_: ' + (e.stack || e).split('\n').slice(0, 4).join(' / ')); }
  var L1 = linked(c);
  ok(L1.indexOf('אבי כהן') < 0 && L1.indexOf('בני לוי') >= 0 && L1.indexOf('גדי מור') >= 0, 'ב: "לא לומד" לא נרשם כלימוד הדף', L1);
  // ג
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(function () { Store.set('amdaHad2', {}); Store.set('amdaLrnMap', {}); });   /* רק מה שבגיליון */
  await open(p);
  var s2 = await state(p);
  ok(s2.rows.join(' ') === '✓n ✓y ✓y ·-' && s2.cnt === '3', 'ג: אחרי רענון — המצבים מהגיליון', s2);
  // ד
  await p.click('[data-lr="0|y"]'); await p.click('[data-lr="1|n"]');
  var s3 = await state(p);
  ok(s3.rows.join(' ') === '✓y ✓n ✓y ·-' && s3.cnt === '3' && s3.q === 0 && s3.lq === 2, 'ד: החלפה — אותה ספירה, בלי רישום חדש', s3);
  if (SHOT) await p.screenshot({ path: SHOT + '-2.png' });
  cls = await save(p);
  sh = sheetLrn(c);
  ok(/ok/.test(cls) && sh.n === 3 && sh.v['אבי כהן'] === 'כן/דף' && sh.v['בני לוי'] === 'לא/דף', 'ד: אותן שלוש שורות, הערך הוחלף', [cls, sh]);
  var L2a = linked(c);
  ok(L2a.indexOf('בני לוי') < 0, 'ד: "לא לומד" — השיוך של הדף ירד מיד', L2a);
  try { c.amdaSync_(); } catch (e) { console.log('     amdaSync_: ' + (e.stack || e).split('\n').slice(0, 4).join(' / ')); }
  var L2 = linked(c);
  ok(L2.indexOf('אבי כהן') >= 0 && L2.indexOf('בני לוי') < 0 && L2.indexOf('גדי מור') >= 0, 'ד: "לומד" — נרשם בסבב השיוך', L2);
  var s3b = await state(p);
  ok(s3b.pend === 0, 'ד: אין ממתינים', s3b);
  // ה
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(function () { Store.set('amdaHad2', {}); Store.set('amdaLrnMap', {}); });
  await open(p);
  var s4 = await state(p);
  ok(s4.rows.join(' ') === '✓y ✓n ✓y ·-' && s4.cnt === '3', 'ה: אחרי רענון — ההחלפה נשמרה', s4);
  // ביטול נוכחות — כמו היום
  await p.click('#am-in .am-nm[data-n="2"]');
  var s5 = await state(p);
  ok(s5.rows.join(' ') === '✓y ✓n ·- ·-' && s5.cnt === '2', 'ביטול נוכחות — כמו קודם', s5);
  cls = await save(p);
  ok(/ok/.test(cls) && sheetLrn(c).n === 2, 'ביטול נוכחות — נמחק מהגיליון', [cls, sheetLrn(c)]);
  // ו: לוח הכיתה
  await p.evaluate(function () { amdaClose(true); amdaBoard('Lז5-0'); });
  await p.waitForTimeout(1500);
  var chip = await p.$$('#amcb .am-chip.away');
  ok(chip.length === 2, 'ו: בלוח — שניים שלא נרשמו', chip.length);
  await p.click('#amcb .am-chip.away[data-k$="דני שור"]');
  var sheetOn = await p.$('#amcb [data-m="an"]');
  ok(!!sheetOn, 'ו: חלון הסימון עם "לא לומד"');
  if (SHOT) await p.screenshot({ path: SHOT + '-3.png' });
  await p.click('#amcb [data-m="an"]');
  var bq = await p.evaluate(function () { return amdaQ().map(function (m) { return m.n + ':' + m.lrn; }); });
  ok(bq.join() === 'דני שור:n', 'ו: נרשם "לא לומד"', bq);
  cls = await save(p);
  sh = sheetLrn(c);
  ok(/ok/.test(cls) && sh.v['דני שור'] === 'לא/דף', 'ו: בגיליון', [cls, sh]);
  await p.evaluate(function () { document.getElementById('amcb').className = 'amda'; });
  // ז: מועד רגיל
  await p.evaluate(function () {
    Store.set('amdaSess', { slot: 'B10', kind: 'd', track: amdaTrack(), lv: '', oid: 'o2', n: 0, ttl: '' });
    amdaSt.self = true; amdaSt.all = true; amdaOpen(); amdaSt.g = 'ז'; amdaSt.c = '5'; amdaPaint();
  });
  await p.waitForTimeout(800);
  var plain = await p.evaluate(function () { return { lr: document.querySelectorAll('#am-in .am-lrs').length, nm: document.querySelectorAll('#am-in .am-nm').length }; });
  ok(plain.lr === 0 && plain.nm === 4, 'ז: מועד רגיל — בלי "לומד"', plain);
  ok(!errs.length, 'בלי שגיאות בדף', errs);
  await b.close(); srv.close();
  console.log(fails ? fails + ' FAIL' : 'all ok');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
