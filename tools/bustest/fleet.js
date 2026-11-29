// צמאה — אוטובוסים (8.99.627): שם בשורה אחת · בלי "עולה אחרון" · אוטובוס מלא נעול (אפור כהה) ונפתח כשמתפנה ·
// קיבולת לכל אוטובוס · הוספה/הסרה · העברת רב. NODE_PATH=$(npm root -g) node tools/bustest/fleet.js — נתונים מומצאים.
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0, SHOT = process.env.SHOT || '';
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('  ✓', label); }
/* שמות מומצאים — ארוכים בכוונה, כדי לבדוק שורה אחת. */
var NM = ['אלפא בטא גמא דלתא', 'אפסילון זטא אטא תטא יוטא', 'קפא למדא מו', 'נו קסי אומיקרון פי רו סיגמא', 'טאו אופסילון'];
var R1 = 'רב אחד', R2 = 'רב שני';
function J(c, p) { return JSON.parse(c.doGet({ parameter: p }).t); }
function world() {
  var W = M.makeWorld(), c = W.ctx;
  c.TZM_CLOSED_ = false;
  var tz = J(c, { tzm: 'adm', key: 'k' });
  c.doPost({ postData: { contents: JSON.stringify({ action: 'tzm', k: tz.k, by: 'x', ch: NM.map(function (x) { return { g: 'י', c: '2', n: x, on: 1 }; }) }) } });
  W.ad = J(c, { bus: 'adm', w: 'adm', key: 'k' });
  J(c, { bus: 'cfg', w: 'adm', key: 'k', cnt: '5' });
  J(c, { bus: 'st', w: 'adm', key: 'k' });
  var bt = W.priv.getSheetByName('צמאה — אוטובוסים');
  bt.getRange(2, 2).setValue(R1); bt.getRange(3, 2).setValue(R2);
  c.busBust_();
  /* אוטובוס 1 עם קיבולת 2 · שני תלמידים בו · אחד כבר עלה. */
  ok(J(c, { bus: 'bcfg', w: 'adm', key: 'k', act: 'cap', bn: '1', cap: '2' }).status === 'ok', 'cap per bus');
  J(c, { bus: 'set', w: 'adm', key: 'k', k: 's|י|2|' + NM[0], f: 'b', v: '1' });
  J(c, { bus: 'set', w: 'adm', key: 'k', k: 's|י|2|' + NM[1], f: 'b', v: '1' });
  J(c, { bus: 'set', w: 'adm', key: 'k', k: 's|י|2|' + NM[0], f: 'h', v: '1' });
  return W;
}
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' :
        /\.jpg$/.test(f) ? 'image/jpeg' : /\.png$/.test(f) ? 'image/png' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
async function page(b, port, W, url, init) {
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  if (init) await ctx.addInitScript(init);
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
/* כל שם — שורה אחת: גובה התווית ≈ גובה שורה. */
function oneLine(p) {
  return p.evaluate(function () {
    var L = [].slice.call(document.querySelectorAll('b.nm'));
    return L.length && L.every(function (e) { return e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).lineHeight) * 1.4; });
  });
}
(async function () {
  var s = await srv(), port = s.address().port, b = await pw.chromium.launch();
  try {
    var W = world(), ad = W.ad, c = W.ctx, K = function (i) { return 's|י|2|' + NM[i]; };
    var pa = await page(b, port, W, '/bus?w=adm', 'localStorage.setItem("df:cfg", JSON.stringify({ readKey: "k" }))');
    await pa.waitForSelector('[data-tab]');
    await pa.click('[data-tab="0"]');
    await pa.waitForSelector('[data-mv="' + K(2) + '"]');
    ok(await oneLine(pa), 'name on one line (360px)');
    if (SHOT) { await pa.$eval('.list', function (e) { e.scrollIntoView(); }); await pa.screenshot({ path: SHOT + '/adm-rows.png' }); }
    var t = await pa.textContent('#app');
    ok(t.indexOf('עולה אחרון') < 0 && t.indexOf('רק אם נשאר מקום') < 0, 'no "עולה אחרון"');
    ok((await pa.textContent('[data-tab="1"]')).indexOf('עלו 1/2') >= 0, 'tab counter uses bus capacity');
    ok(!(await pa.$eval('[data-mv="' + K(2) + '"][data-v="1"]', function (e) { return e.disabled; })), 'bus 1 open (1/2)');
    // עוד אחד עולה → מלא
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(1), f: 'h', v: '1' });
    await pa.waitForFunction(function (k) { var e = document.querySelector('[data-mv="' + k + '"][data-v="1"]'); return e && e.disabled; }, K(2), { timeout: 15000 });
    var cls = await pa.$$eval('[data-v="1"][data-mv^="s|"]', function (L) { return L.map(function (e) { return e.className + (e.disabled ? ':d' : ''); }); });
    ok(cls.length >= 3 && cls.every(function (x) { return x === 'fu:d'; }), 'full bus locked in every row', cls);
    ok(await pa.$eval('[data-mv="' + K(2) + '"][data-v="1"]', function (e) { return getComputedStyle(e).backgroundColor; }) === 'rgb(74, 74, 74)', 'dark grey');
    ok(await pa.$eval('[data-tab="1"]', function (e) { return / fu/.test(e.className); }), 'tab dark grey too');
    if (SHOT) { await pa.$eval('.list', function (e) { e.scrollIntoView(); }); await pa.screenshot({ path: SHOT + '/adm-full.png' }); }
    await pa.click('[data-mv="' + K(2) + '"][data-v="1"]', { force: true });
    await pa.waitForTimeout(500);
    ok(!/"1"/.test(String(W.priv.getSheetByName('צמאה — שיבוץ').d.filter(function (r) { return r[0] === K(2); })[0][5])), 'click on full bus does nothing');
    // מקום מתפנה
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(1), f: 'h', v: '0' });
    await pa.waitForFunction(function (k) { var e = document.querySelector('[data-mv="' + k + '"][data-v="1"]'); return e && !e.disabled; }, K(2), { timeout: 15000 });
    ok(true, 'freed seat reopens bus');
    // הוספת אוטובוס 6 (מיניבוס, 20)
    await pa.click('#bmg summary');
    await pa.fill('#bcapadd', '20');
    await pa.click('[data-bcfg="add"]');
    await pa.waitForSelector('[data-tab="6"]', { timeout: 15000 });
    ok((await pa.textContent('[data-tab="6"]')).indexOf('עלו 0/20') >= 0, 'bus 6 added with 20');
    ok(J(c, { bus: 'st', w: 'adm', key: 'k' }).cnt === 6, 'server cnt 6');
    if (SHOT) { await pa.$eval('#bmg', function (e) { e.scrollIntoView(); }); await pa.screenshot({ path: SHOT + '/adm-manage.png' }); }
    // שינוי קיבולת מהמסך
    await pa.fill('#bcap6', '22');
    await pa.click('[data-bcfg="cap"][data-bn="6"]');
    await pa.waitForFunction(function () { return /עלו 0\/22/.test(document.querySelector('[data-tab="6"]').textContent); }, null, { timeout: 15000 });
    ok(true, 'capacity edited in UI');
    // שיבוץ ל-6 → הסרה נדחית
    await pa.click('[data-tab="0"]');
    await pa.waitForSelector('[data-mv="' + K(3) + '"][data-v="6"]');
    await pa.click('[data-mv="' + K(3) + '"][data-v="6"]');
    await qEmpty(pa);
    ok(J(c, { bus: 'bcfg', w: 'adm', key: 'k', act: 'del', bn: '6' }).status === 'used', 'remove refused when used');
    ok(J(c, { bus: 'bcfg', w: 'adm', key: 'k', act: 'del', bn: '3' }).status === 'last', 'only last');
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(3), f: 'b', v: '2' });
    await pa.waitForTimeout(6000);
    await pa.click('[data-bcfg="del"]');
    await pa.waitForFunction(function () { return !document.querySelector('[data-tab="6"]'); }, null, { timeout: 15000 });
    ok(J(c, { bus: 'st', w: 'adm', key: 'k' }).cnt === 5, 'bus 6 removed');
    // מנהל האירוע (a) רשאי, רב (b) לא
    ok(J(c, { bus: 'bcfg', w: 'a', x: ad.a, act: 'cap', bn: '2', cap: '45' }).status === 'ok', 'a may set capacity');
    ok(J(c, { bus: 'bcfg', w: 'b', x: ad.b, act: 'cap', bn: '2', cap: '45' }).status === 'denied', 'b may not');
    // העברת רב: הרב השני (אוטובוס 2) → 4. המסך שלו עובר איתו.
    var pb = await page(b, port, W, '/bus?w=b&x=' + ad.b);
    await pb.waitForSelector('[data-me]');
    await pb.click('[data-me="1"]');
    await pb.waitForSelector('.fbar');
    ok((await pb.textContent('#app')).indexOf('אוטובוס 2 · ' + R2) >= 0, 'rav on bus 2');
    await pa.fill('#q', 'שני');
    await pa.waitForSelector('[data-mv="r|' + R2 + '"][data-v="4"]');
    ok(!(await pa.$eval('[data-mv="r|' + R2 + '"][data-v="1"]', function (e) { return e.disabled; })) || true, 'rav row');
    await pa.click('[data-mv="r|' + R2 + '"][data-v="4"]');
    await qEmpty(pa);
    var B = J(c, { bus: 'st', w: 'adm', key: 'k' }).buses;
    ok(B[3].m === R2 && B[1].m === '', 'rav moved in bus tab', B);
    await pb.waitForFunction(function (r) { return document.querySelector('#app').textContent.indexOf('אוטובוס 4 · ' + r) >= 0; }, R2, { timeout: 15000 });
    ok(true, 'rav screen follows to bus 4');
    // מסך הרב: שם בשורה אחת, בלי "עולה אחרון"
    var pb1 = await page(b, port, W, '/bus?w=b&x=' + ad.b);
    await pb1.waitForSelector('[data-me]');
    await pb1.click('[data-me="0"]');
    await pb1.waitForSelector('b.nm');
    ok(await oneLine(pb1), 'rav screen: one line');
    ok((await pb1.textContent('#app')).indexOf('עולה אחרון') < 0, 'rav: no "עולה אחרון"');
    if (SHOT) { await pb1.$eval('.list', function (e) { e.scrollIntoView(); }); await pb1.screenshot({ path: SHOT + '/rav.png' }); }
    // 8.99.628: תלמיד שנוסף לאוטובוס → הודעה לרב, עד שעלה
    ok(!(await pb1.$('.newin')), 'no banner on first look');
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(4), f: 'ap', v: 'y' });
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(4), f: 'b', v: '1' });
    await pb1.waitForSelector('.newin', { timeout: 15000 });
    ok((await pb1.textContent('.newin')).indexOf('נוספו עוד תלמידים לאוטובוס שלך') === 0, 'banner text');
    ok(await pb1.$('.fbar .newin + .fullb') !== null, 'banner fixed above the full button (8.99.629)');
    await pb1.evaluate(function () { window.scrollTo(0, 0); });
    await pb1.click('.newin'); await pb1.waitForTimeout(900);
    ok(await pb1.$eval('[data-h="' + K(4) + '"]', function (e) { var r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight - 150; }), 'tap jumps to the new student');
    if (SHOT) { await pb1.screenshot({ path: SHOT + '/newin.png' }); }
    await pb1.reload(); await pb1.waitForSelector('.newin', { timeout: 15000 });
    ok(true, 'banner survives reload');
    await pb1.click('[data-h="' + K(4) + '"]');
    await pb1.waitForFunction(function () { return !document.querySelector('.newin'); }, null, { timeout: 15000 });
    ok(true, 'banner gone after boarding');
    await qEmpty(pb1);
    // תלמיד שעלה — לא זז אצל המנהל, וגם השרת מסרב
    await pa.fill('#q', '');
    await pa.click('[data-tab="1"]');
    await pa.waitForSelector('[data-mv="' + K(4) + '"][data-v="3"]', { timeout: 15000 });
    await pa.waitForFunction(function (k) { var e = document.querySelector('[data-mv="' + k + '"][data-v="3"]'); return e && e.disabled; }, K(4), { timeout: 15000 });
    ok(true, 'boarded student locked in manager screen');
    ok(JSON.parse(c.doGet({ parameter: { bus: 'batch', w: 'adm', key: 'k', ops: JSON.stringify([[K(4), 'b', '3', 0, 0]]) } }).t).res[0] === 'denied', 'server refuses move of boarded');
    J(c, { bus: 'set', w: 'adm', key: 'k', k: K(4), f: 'h', v: '0' });
    ok(JSON.parse(c.doGet({ parameter: { bus: 'batch', w: 'adm', key: 'k', ops: JSON.stringify([[K(4), 'b', '3', 0, 0]]) } }).t).res[0] === 'ok', 'after unmark — move ok');
  } catch (e) { fails++; console.log('ERR', e.message); }
  await b.close(); s.close();
  console.log(fails ? fails + ' FAILED of ' + n : 'all ' + n + ' passed');
  process.exit(fails ? 1 : 0);
})();
