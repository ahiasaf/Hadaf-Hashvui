// צמאה — ✕ "לא מגיע" באישור ההורים (8.99.630): השורה נשארת ואפורה, לחיצה נוספת מבטלת, ואפורה גם ברשימת הרב.
// NODE_PATH=$(npm root -g) node tools/bustest/nocome.js — נתונים מומצאים.
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0, SHOT = process.env.SHOT || '';
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('  ✓', label); }
var NM = ['אלפא בטא', 'גמא דלתא', 'זטא אטא'], R1 = 'רב אחד';
function J(c, p) { return JSON.parse(c.doGet({ parameter: p }).t); }
function K(i) { return 's|ח|4|' + NM[i]; }
function world() {
  var W = M.makeWorld(), c = W.ctx;
  c.TZM_CLOSED_ = false;
  var tz = J(c, { tzm: 'adm', key: 'k' });
  c.doPost({ postData: { contents: JSON.stringify({ action: 'tzm', k: tz.k, by: 'x', ch: NM.map(function (x) { return { g: 'ח', c: '4', n: x, on: 1 }; }) }) } });
  W.ad = J(c, { bus: 'adm', w: 'adm', key: 'k' });
  J(c, { bus: 'st', w: 'adm', key: 'k' });
  W.priv.getSheetByName('צמאה — אוטובוסים').getRange(2, 2).setValue(R1);
  c.busBust_();
  NM.forEach(function (x, i) { J(c, { bus: 'set', w: 'adm', key: 'k', k: K(i), f: 'b', v: '1' }); });
  return W;
}
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' : /\.jpg$/.test(f) ? 'image/jpeg' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
async function page(b, port, W, url) {
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(function () { try { localStorage.setItem('df:busIntro:' + new URLSearchParams(location.search).get('x'), '1'); } catch (e) {} });
  await ctx.route(/script\.google\.com/, async function (rt) {
    var u = new URL(rt.request().url()), P = {};
    u.searchParams.forEach(function (v, k) { P[k] = v; });
    rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: W.ctx.doGet({ parameter: P }).t });
  });
  await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { console.log('PAGEERR', e.message); fails++; });
  await p.goto('http://localhost:' + port + url);
  return p;
}
function qEmpty(p) {
  return p.waitForFunction(function () {
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('df:busQ:') === 0 && localStorage.getItem(k) !== '[]') return false; }
    return true;
  }, null, { timeout: 15000 });
}
(async function () {
  var s = await srv(), port = s.address().port, b = await pw.chromium.launch();
  try {
    var W = world(), ad = W.ad, row = function (i) { return W.priv.getSheetByName('צמאה — שיבוץ').d.filter(function (r) { return r[0] === K(i); })[0]; };
    var hd = W.priv.getSheetByName('צמאה — שיבוץ').d[0];
    ok(hd.indexOf('לא מגיע') === 13, 'new column', hd);
    var pp = await page(b, port, W, '/bus?w=p&x=' + ad.p);
    await pp.waitForSelector('[data-g]'); await pp.click('[data-g="ח"]'); await pp.click('[data-c="4"]');
    await pp.waitForSelector('[data-nx]');
    ok((await pp.$$('[data-nx]')).length === 3, 'an x beside every student');
    ok(await pp.$eval('[data-nx="' + K(1) + '"]', function (e) { var r = e.getBoundingClientRect(), t = e.closest('.row').getBoundingClientRect(); return r.left - t.left < 60; }), 'x on the left');
    await pp.click('[data-nx="' + K(1) + '"]');
    await pp.waitForSelector('.row.nc');
    ok(await pp.$eval('.row.nc', function (e) { return e.textContent.indexOf('גמא דלתא') >= 0; }), 'greyed at once');
    var order = await pp.$$eval('.list .row b', function (L) { return L.map(function (e) { return e.textContent; }); });
    ok(order[1] === 'גמא דלתא', 'stays in place', order);
    ok((await pp.textContent('.cnt')).indexOf('מתוך 2') >= 0, 'count without him', await pp.textContent('.cnt'));
    await qEmpty(pp);
    ok(String(row(1)[13]).indexOf('ר"ם ח׳4') >= 0, 'sheet: not coming + by', row(1));
    if (SHOT) await pp.screenshot({ path: SHOT + '/nocome-p.png' });
    var pb = await page(b, port, W, '/bus?w=b&x=' + ad.b);
    await pb.waitForSelector('[data-me]'); await pb.click('[data-me="0"]');
    await pb.waitForSelector('.row.nc', { timeout: 15000 });
    ok(await pb.$eval('.row.nc', function (e) { return e.textContent.indexOf('גמא דלתא') >= 0; }), 'grey in the bus list');
    ok((await pb.textContent('#app')).indexOf('הגיעו 0 מתוך 3') >= 0, 'rav total without him (3 = rav + 2)', await pb.textContent('.cnt'));
    if (SHOT) { await pb.$eval('.row.nc', function (e) { e.scrollIntoView({ block: 'center' }); }); await pb.screenshot({ path: SHOT + '/nocome-b.png' }); }
    await pp.click('[data-nx="' + K(1) + '"]');
    await pp.waitForFunction(function () { return !document.querySelector('.row.nc'); });
    await qEmpty(pp);
    ok(row(1)[13] === '', 'undo clears', row(1));
    await pb.waitForFunction(function () { return !document.querySelector('.row.nc'); }, null, { timeout: 15000 });
    ok(true, 'rav sees it back');
  } catch (e) { fails++; console.log('ERR', e.message); }
  await b.close(); s.close();
  console.log(fails ? fails + ' FAILED of ' + n : 'all ' + n + ' passed');
  process.exit(fails ? 1 : 0);
})();
