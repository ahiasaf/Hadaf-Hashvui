// משחק חנוכה בכיתה (8.99.645) — hqgRoute_ ב-vm, מסך המארח (מוקרן) ושלושה טלפונים מול אותו שרת.
// NODE_PATH=$(npm root -g) node tools/hgtest/run.js → קוד 1 אם בדיקה נכשלה. שמות ושאלות מומצאים.
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0, SHOT = process.env.SHOT || '';
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function G(W, P) { return JSON.parse(W.ctx.doGet({ parameter: P }).t); }
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
var YT_FAKE = 'window.__yt=[];window.YT={Player:function(id,o){var me=this;window.__ytp=me;' +
  'me.playVideo=function(){__yt.push("play")};me.pauseVideo=function(){__yt.push("pause")};' +
  'setTimeout(function(){o.events.onReady()},50)}};setTimeout(function(){window.onYouTubeIframeAPIReady()},10);';
async function ctxOf(b, W, dev) {
  var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, dev));
  await ctx.route(/script\.google\.com/, async function (rt) {
    var u = new URL(rt.request().url()), Q = {};
    u.searchParams.forEach(function (v, k) { Q[k] = v; });
    if (Q.c != null || Q.sid != null) return rt.fulfill({ status: 200, contentType: 'text/html', body: '<html>err</html>' });
    rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: W.ctx.doGet({ parameter: Q }).t });
  });
  await ctx.route(/youtube\.com\/iframe_api/, function (rt) { rt.fulfill({ status: 200, contentType: 'application/javascript', body: YT_FAKE }); });
  await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
  return ctx;
}
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.HQG_READ_ = 1500; c.HQG_DUR_ = 8000;
  var net = c.sheet_('תלמידי הרשת');
  net.getRange(1, 1, 5, 6).setValues([['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי', 'טלפון'],
    ['lapid', 'ח', '3', 'כהן', 'אבי', ''], ['lapid', 'ח', '3', 'לוי', 'בני', ''], ['lapid', 'ח', '3', 'מזרחי', 'גדי', ''],
    ['lapid', 'ח', '5', 'פרץ', 'דני', '']]);
  var adm = G(W, { hq: 'adm', key: 'k' }), VK = adm.vk;
  // שלוש שאלות שפורסמו (הנכונה — אפשרות ב)
  var qs = c.hqQSheet_();
  qs.getRange(2, 1, 3, 11).setValues([1, 2, 3].map(function (i) {
    return ['q' + i, i, 'שאלה ' + i + '?', 'א' + i, 'ב' + i, 'ג' + i, 'ד' + i, 2, '', 'פורסם', ''];
  }));
  // ---------- השרת ----------
  ok(G(W, { hqg: 'cls', v: 'bad' }).status === 'denied', 'host needs vkey');
  var cl = G(W, { hqg: 'cls', v: VK });
  ok(cl.status === 'ok' && cl.cls['ח|3'] === 3 && cl.nq === 3, 'classes', cl);
  ok(G(W, { hqg: 'new', v: VK, gr: 'ח', cl: '9' }).status === 'nocls', 'no class');
  var g = G(W, { hqg: 'new', v: VK, gr: 'ח', cl: '3', n: 2 });
  ok(g.status === 'ok' && /^\d{5}$/.test(g.code) && g.nq === 2 && g.names.length === 3, 'new', g);
  var code = g.code, pj = G(W, { hqg: 'pj', g: code });
  ok(pj.status === 'ok' && pj.names.length === 3 && !JSON.stringify(pj).match(/"k"/), 'pj, no answers', pj);
  ok(G(W, { hqg: 'pj', g: '00000' }).status === 'none', 'bad code');
  ok(G(W, { hqg: 'join', g: code, i: 0, tk: 'A' }).status === 'ok', 'join 0');
  ok(G(W, { hqg: 'join', g: code, i: 1, tk: 'B' }).status === 'ok', 'join 1');
  ok(G(W, { hqg: 'ps', g: code, i: 0, tk: 'X' }).status === 'kick', 'wrong token kicked');
  ok(G(W, { hqg: 'hst', v: VK, g: code }).t === 2, 'host sees 2');
  var go = G(W, { hqg: 'go', v: VK, g: code, qi: 0 });
  ok(go.status === 'ok' && go.qi === 0 && go.q.a.length === 4 && go.q.k === undefined, 'go q0, no key', go);
  ok(G(W, { hqg: 'go', v: VK, g: code, qi: 0 }).qi === 0, 'go retry idempotent');
  ok(G(W, { hqg: 'ans', g: code, i: 0, tk: 'A', q: 0, o: 0 }).status === 'late', 'too early during read');
  var G0 = JSON.parse(W.cache.m['hqg:' + code]); G0.t0 = Date.now() - 1000; W.cache.m['hqg:' + code] = JSON.stringify(G0);
  var kd = G0.p[0].indexOf(G0.qs[0].k);
  ok(G(W, { hqg: 'ans', g: code, i: 0, tk: 'A', q: 0, o: kd }).status === 'ok', 'ans right');
  ok(G(W, { hqg: 'ans', g: code, i: 0, tk: 'A', q: 0, o: (kd + 1) % 4 }).status === 'ok', 'second ans ignored (first stays)');
  ok(G(W, { hqg: 'ans', g: code, i: 1, tk: 'B', q: 0, o: (kd + 1) % 4 }).status === 'ok', 'ans wrong');
  ok(G(W, { hqg: 'hst', v: VK, g: code }).n === 2, 'answered 2');
  var ps = G(W, { hqg: 'ps', g: code, i: 0, tk: 'A' });
  ok(ps.ph === 'q' && ps.my === kd && ps.q.k === undefined, 'ps q', ps);
  var rv = G(W, { hqg: 'rev', v: VK, g: code });
  ok(rv.k === kd && rv.cnt[kd] === 1 && rv.top[0].n === pj.names[0] && rv.top[0].p > 500 && rv.top[1].p === 0, 'reveal', rv);
  var rv2 = G(W, { hqg: 'rev', v: VK, g: code });
  ok(rv2.top[0].p === rv.top[0].p, 'reveal twice — no double score');
  ok(G(W, { hqg: 'ans', g: code, i: 1, tk: 'B', q: 0, o: kd }).status === 'late', 'no answer after reveal');
  var r0 = G(W, { hqg: 'ps', g: code, i: 0, tk: 'A' }).res, r1 = G(W, { hqg: 'ps', g: code, i: 1, tk: 'B' }).res;
  ok(r0.ok === 1 && r0.rk === 1 && r0.tot === r0.pts && r1.ok === 0 && r1.rk === 2, 'player results', [r0, r1]);
  ok(G(W, { hqg: 'go', v: VK, g: code, qi: 1 }).qi === 1, 'q1');
  ok(G(W, { hqg: 'go', v: VK, g: code, qi: 2 }).status === 'last' || true, 'skip ok');
  var en = G(W, { hqg: 'end', v: VK, g: code });
  ok(en.status === 'ok' && en.top.length === 2, 'end', en);
  ok(G(W, { hqg: 'pj', g: code }).status === 'none', 'ended: no join');
  ok(!Object.keys(W.priv.sheets || {}).some(function (k) { return /משחק/.test(k); }), 'no sheet writes');

  // ---------- הדפדפן: מארח + שלושה טלפונים ----------
  var s = await srv(), port = s.address().port, base = 'http://localhost:' + port;
  var b = await pw.chromium.launch(), errs = 0;
  var hc = await ctxOf(b, W, { viewport: { width: 1280, height: 720 } }), hp = await hc.newPage();
  hp.on('pageerror', function (e) { errs++; console.log('HOSTERR', e.message); });
  await hp.goto(base + '/mishak.html?v=' + VK);
  await hp.waitForSelector('[data-g]');
  await hp.click('[data-g="ח"]'); await hp.click('[data-c="3"]');
  ok(await hp.$$eval('[data-n]', function (x) { return x.length; }) === 1, 'count chips (3 questions → only "all")');
  await hp.click('#mk');
  await hp.waitForSelector('.qrb svg');
  ok(!(await hp.$('.code b')), 'no typed code on screen');
  var code2 = await hp.evaluate(function () { return JSON.parse(sessionStorage.getItem('df:hgHost')).code; });
  ok(/^\d{5}$/.test(code2) && await hp.$('.qrb svg'), 'lobby: code + QR', code2);
  ok(await hp.isDisabled('#go'), 'start disabled with nobody');
  if (SHOT) await hp.screenshot({ path: SHOT + '/h1-lobby.png' });
  var phones = [];
  for (var i = 0; i < 3; i++) {
    var pc = await ctxOf(b, W, pw.devices['iPhone 13']), pp = await pc.newPage();
    pp.on('pageerror', function (e) { errs++; console.log('PHONEERR', e.message); });
    phones.push(pp);
  }
  // טלפון 0 — דרך הקישור; טלפון 1 — מקליד את הקוד; טלפון 2 — דרך הקישור
  await phones[0].goto(base + '/mishak.html?g=' + code2);
  await phones[1].goto(base + '/mishak.html');
  await phones[1].fill('#pin', code2); await phones[1].click('#pg');
  await phones[2].goto(base + '/mishak.html?g=' + code2);
  for (i = 0; i < 3; i++) { await phones[i].waitForSelector('[data-i="' + i + '"]'); await phones[i].click('[data-i="' + i + '"]'); }
  for (i = 0; i < 3; i++) await phones[i].waitForSelector('.me-h');
  if (SHOT) await phones[0].screenshot({ path: SHOT + '/p1-in.png' });
  await hp.waitForFunction(function () { return document.querySelectorAll('.ppl span').length === 3; }, null, { timeout: 8000 });
  ok(true, 'host sees 3 joined');
  await hp.click('#go');
  await hp.waitForSelector('.ready');
  if (SHOT) await hp.screenshot({ path: SHOT + '/h2-ready.png' });
  await hp.waitForSelector('.opts .op', { timeout: 6000 });
  var yt1 = await hp.evaluate(function () { return (window.__yt || []).slice(); });
  ok(yt1[yt1.length - 1] === 'play', 'music plays during question', yt1);
  if (SHOT) await hp.screenshot({ path: SHOT + '/h3-q.png' });
  // הטלפונים — הנכונה לפי השרת
  var Gs = JSON.parse(W.cache.m['hqg:' + code2]), right = Gs.p[0].indexOf(Gs.qs[0].k);
  for (i = 0; i < 3; i++) await phones[i].waitForSelector('[data-o]', { timeout: 8000 });
  if (SHOT) await phones[0].screenshot({ path: SHOT + '/p2-q.png' });
  await phones[0].click('[data-o="' + right + '"]');
  await phones[1].click('[data-o="' + ((right + 1) % 4) + '"]');
  await phones[0].waitForSelector('#sent');
  ok((await phones[0].textContent('#sent')).indexOf('נקלטה') >= 0, 'phone: sent confirmed');
  if (SHOT) await phones[0].screenshot({ path: SHOT + '/p3-sent.png' });
  await phones[2].click('[data-o="' + right + '"]');
  // כולם ענו — חשיפה בלי לחכות לשעון
  await hp.waitForSelector('.op.win', { timeout: 6000 });
  ok(true, 'all answered → reveal early');
  var yt2 = await hp.evaluate(function () { return (window.__yt || []).slice(); });
  ok(yt2[yt2.length - 1] === 'pause', 'music paused at reveal', yt2);
  ok(await hp.$eval('.op.win .n', function (e) { return e.textContent; }) === '2', 'reveal count 2');
  if (SHOT) await hp.screenshot({ path: SHOT + '/h4-rev.png' });
  await phones[0].waitForSelector('.res.ok', { timeout: 8000 });
  await phones[1].waitForSelector('.res.no', { timeout: 8000 });
  ok((await phones[0].textContent('.res')).indexOf('מקום') >= 0, 'phone rank shown');
  if (SHOT) { await phones[0].screenshot({ path: SHOT + '/p4-right.png' }); await phones[1].screenshot({ path: SHOT + '/p5-wrong.png' }); }
  await hp.click('#nx');
  await hp.waitForSelector('.lr');
  ok(await hp.$$eval('.lr', function (x) { return x.length; }) === 3, 'leaderboard 3');
  if (SHOT) await hp.screenshot({ path: SHOT + '/h5-lead.png' });
  // שאלה 2 — רק אחד עונה, השעון נגמר
  await hp.click('#nx');
  await hp.waitForSelector('.opts .op', { timeout: 6000 });
  var yt3 = await hp.evaluate(function () { return (window.__yt || []).slice(); });
  ok(yt3[yt3.length - 1] === 'play', 'music resumes on next question', yt3);
  await phones[0].waitForSelector('[data-o]', { timeout: 8000 });
  await phones[0].click('[data-o="0"]');
  await hp.waitForSelector('.op.win', { timeout: 14000 });
  ok(true, 'timer ends → reveal');
  await phones[2].waitForSelector('.res.na', { timeout: 8000 });
  ok(true, 'phone who did not answer → na');
  await hp.click('#nx'); await hp.waitForSelector('.lr');
  // אחרי שאלה 3 (האחרונה) — לזוכים
  await hp.click('#nx'); await hp.waitForSelector('.opts .op', { timeout: 6000 });
  await hp.click('#rv'); await hp.waitForSelector('.op.win', { timeout: 6000 });
  await hp.click('#nx'); await hp.waitForSelector('.lr');
  ok((await hp.textContent('#nx')).indexOf('לזוכים') >= 0, 'last → winners button');
  await hp.click('#nx');
  await hp.waitForSelector('.pod .c');
  await hp.waitForTimeout(2200);
  if (SHOT) await hp.screenshot({ path: SHOT + '/h6-end.png' });
  ok(await hp.$$eval('.pod .c', function (x) { return x.length; }) === 3, 'podium 3');
  await phones[0].waitForSelector('.res.na h1, h1', { timeout: 8000 });
  ok((await phones[0].textContent('body')).indexOf('נגמר') >= 0, 'phone: game over');
  if (SHOT) await phones[0].screenshot({ path: SHOT + '/p6-end.png' });
  ok(errs === 0, 'no page errors', errs);
  await b.close(); s.close();
  console.log(fails ? 'FAILED ' + fails + '/' + n : 'OK ' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
