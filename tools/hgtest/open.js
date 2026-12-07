// משחק חנוכה — המשחק הכללי (8.99.691): /mishak בלי מפתח, כל משתתף מקליד שם; איורים לפי מספר השאלה;
// ההכרזה 3→2→1; ההזמנה לדף האינטראקטיבי רק בסוף. apps-script.gs ב-vm, רשת מהירה.
// NODE_PATH=$(npm root -g) node tools/hgtest/open.js
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', label); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var JPG = require('fs').readFileSync(require('path').join(__dirname, '../../hq-imgs/01.jpg'));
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
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.HQG_READ_ = 1500; c.HQG_DUR_ = 6000;
  c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
  var qs = c.hqQSheet_();
  qs.getRange(2, 1, 3, 11).setValues([1, 2, 3].map(function (i) {
    return ['q' + i, i, 'שאלה ' + i + '?', 'א' + i, 'ב' + i, 'ג' + i, 'ד' + i, 2, '', 'פורסם', ''];
  }));
  function run(Q) { return c.doGet({ parameter: Q }).t; }
  // השרת לבד: בלי מפתח — לא פותחים משחק של כיתה, כן פותחים כללי; אסימון זר לא מתקדם
  ok(JSON.parse(run({ hqg: 'new', gr: 'ח', cl: '3' })).status === 'denied', 'class game needs key');
  var G0 = JSON.parse(run({ hqg: 'onew', n: '2' }));
  ok(G0.status === 'ok' && G0.code && G0.ht, 'open game created', G0);
  ok(JSON.parse(run({ hqg: 'go', g: G0.code })).status === 'denied', 'no host token → denied');
  ok(JSON.parse(run({ hqg: 'go', g: G0.code, ht: 'x' })).status === 'denied', 'wrong host token → denied');
  ok(JSON.parse(run({ hqg: 'pj', g: G0.code })).op === 1, 'pj says open');
  var J1 = JSON.parse(run({ hqg: 'join', g: G0.code, nm: 'דני כהן', tk: 'a1' }));
  ok(J1.status === 'ok' && J1.i === 0, 'join by name', J1);
  ok(JSON.parse(run({ hqg: 'join', g: G0.code, nm: 'דני  כהן', tk: 'b2' })).status === 'dup', 'same name other phone → dup');
  ok(JSON.parse(run({ hqg: 'join', g: G0.code, nm: 'דני כהן', tk: 'a1' })).i === 0, 'same phone rejoin → same slot');
  ok(JSON.parse(run({ hqg: 'join', g: G0.code, nm: 'א', tk: 'c3' })).status === 'short', 'short name');
  var H0 = JSON.parse(run({ hqg: 'hst', g: G0.code, ht: G0.ht }));
  ok(H0.status === 'ok' && H0.t === 1 && H0.names[0] === 'דני כהן', 'host sees typed name', H0);
  var Q0 = JSON.parse(run({ hqg: 'go', g: G0.code, ht: G0.ht, qi: 0 }));
  ok(Q0.status === 'ok' && Q0.q.n >= 1 && Q0.q.n <= 3, 'question carries its number', Q0.q);

  var s = await srv(), base = 'http://localhost:' + s.address().port, b = await pw.chromium.launch(), errs = 0;
  async function ctxOf(dev) {
    var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, dev));
    await ctx.route(/script\.google\.com/, async function (rt) {
      var u = new URL(rt.request().url()), Q = {};
      u.searchParams.forEach(function (v, k) { Q[k] = v; });
      await wait(80);
      try { await rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: run(Q) }); } catch (e) {}
    });
    await ctx.route(/\/api\/hqg/, async function (rt) {
      var code = new URL(rt.request().url()).searchParams.get('g');
      try { await rt.fulfill({ status: 200, contentType: 'application/json', body: run({ hqg: 'st', g: code }) }); } catch (e) {}
    });
    await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
    await ctx.route(/youtube\.com/, function (rt) { rt.abort(); });
    await ctx.route(/\/hq-imgs\/v\.json/, function (rt) { rt.fulfill({ status: 200, contentType: 'application/json', body: '{"at":5,"n":[1,2,3]}' }); });
    await ctx.route(/\/hq-imgs\/\d+\.jpg/, function (rt) { rt.fulfill({ status: 200, contentType: 'image/jpeg', body: JPG }); });
    return ctx;
  }
  var hc = await ctxOf({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 720) } }), hp = await hc.newPage();
  hp.on('pageerror', function (e) { errs++; console.log('HOSTERR', e.message); });
  await hp.goto(base + '/mishak.html');
  await hp.waitForSelector('[data-n]', { timeout: 15000 });
  ok(!(await hp.$('[data-g]')) && !(await hp.$('.hband.end')), 'open setup: no grades, no promo');
  await hp.click('#mk');
  await hp.waitForSelector('.qrb svg', { timeout: 15000 });
  // 8.99.726 — "חזרה" מהלובי לפני ההתחלה: חוזרים לבחירה, משנים מצב, ופותחים שוב.
  var c1 = await hp.evaluate(function () { return JSON.parse(sessionStorage.getItem('df:hgHostO')).code; });
  await hp.click('#bk');
  await hp.waitForSelector('[data-pm]', { timeout: 5000 });
  ok(!(await hp.$('.qrb')) && !(await hp.evaluate(function () { return sessionStorage.getItem('df:hgHostO'); })), 'back: setup again, game forgotten');
  await hp.click('[data-pm="1"]'); await hp.click('[data-pm="0"]');
  await hp.click('#mk');
  await hp.waitForSelector('.qrb svg', { timeout: 15000 });
  ok(await hp.evaluate(function (a) { return JSON.parse(sessionStorage.getItem('df:hgHostO')).code !== a; }, c1), 'back: new game after reopening');
  var code = await hp.evaluate(function () { return JSON.parse(sessionStorage.getItem('df:hgHostO')).code; });
  var NM = ['יוסי', 'מיכל', 'אבי', 'נועה'], P = [];
  for (var i = 0; i < NM.length; i++) {
    var pc = await ctxOf(pw.devices['iPhone 13']), pp = await pc.newPage();
    pp.on('pageerror', function (e) { errs++; console.log('PHONEERR', e.message); });
    await pp.goto(base + '/mishak.html?g=' + code);
    await pp.waitForSelector('#nm', { timeout: 15000 });
    ok(!(await pp.$('.hband.end')), 'phone ' + i + ': no promo before end');
    await pp.fill('#nm', i === 3 ? 'יוסי' : NM[i]);
    await pp.click('#ng');
    if (i === 3) {
      await pp.waitForSelector('.err', { timeout: 10000 });
      ok(/תפוס|כבר/.test(await pp.textContent('.err')), 'dup name shown on phone');
      await pp.fill('#nm', 'נועה'); await pp.click('#ng');
    }
    await pp.waitForSelector('.me-h', { timeout: 15000 });
    P.push(pp);
  }
  await hp.waitForFunction(function () { return document.querySelectorAll('#lp span').length === 4; }, null, { timeout: 15000 });
  ok(true, 'host lobby shows 4 typed names');
  await hp.click('#go');
  for (var q = 0; q < 3; q++) {
    await hp.waitForSelector('#qim', { timeout: 15000 });
    ok(/hq-imgs\/0\d\.jpg\?v=5/.test(await hp.getAttribute('#qim', 'src')), 'host q' + q + ' image');
    var bx = function (sel) { return hp.evaluate(function (s) { var e = document.querySelector(s); if (!e) return null; var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); }, sel); };
    if (q === 0) {
      await hp.waitForFunction(function () { var i = document.getElementById('qim'); return i && i.complete; }, null, { timeout: 10000 });
      var im0 = await bx('#qim'), rv0 = await bx('#rv');
      await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-read.png' });
    }
    for (var k = 0; k < P.length; k++) {
      await P[k].waitForSelector('[data-o]', { timeout: 15000 });
      if (k === 0) {
        /* מקרן — כמו קהוט: בטלפון רק האותיות, בלי השאלה ובלי התמונה. */
        ok(!(await P[k].$('.pimg')) && !(await P[k].$('.pq')), 'projector: no question/image on phone q' + q);
        ok((await P[k].$$('.pbtn.kh [data-o]')).length === 4, 'projector: 4 letter buttons q' + q);
        if (q === 0) await P[k].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/kh-phone.png' });
      }
      await P[k].click('[data-o="' + (k % 4) + '"]');
      if (q === 0 && k === 0) {
        await P[0].waitForSelector('#pt', { timeout: 8000 });
        await wait(600);
        ok(/^\d+$/.test((await P[0].textContent('#pt')) || ''), 'phone: timer still runs after answering', await P[0].textContent('#pt'));
        await P[0].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/phone-sent.png' });
      }
    }
    if (q === 0) {
      ok(await bx('#qim') === im0, 'host: image same size reading→answers', [im0, await bx('#qim')]);
      await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-ans.png' });
    }
    await hp.waitForSelector('#nx', { timeout: 20000 });
    if (q === 0) { ok(await bx('#nx') === rv0, 'host: reveal button where reveal-now was', [rv0, await bx('#nx')]); await wait(300); ok(await bx('.himg') === im0, 'host: image same size at reveal', [im0, await bx('.himg')]); await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-rev.png' }); }
    await hp.click('#nx');
    await hp.waitForSelector('.lead h2', { timeout: 10000 });
    if (q === 0) { await wait(400); ok(await bx('#nx') === rv0, 'host: lead button same place', [rv0, await bx('#nx')]); await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-lead.png' }); }
    await hp.click('#nx');
  }
  await hp.waitForSelector('.pod', { timeout: 15000 });
  var t0 = Date.now();
  await P[0].waitForSelector('.me-h .spin', { timeout: 8000 });
  ok(true, 'phone waits for announcement');
  async function till(ms) { var d = t0 + ms - Date.now(); if (d > 0) await wait(d); }
  await till(1600);
  var st = await hp.evaluate(function () { return ['pd3', 'pd2', 'pd1'].map(function (x) { var e = document.getElementById(x); return e ? /\bin\b/.test(e.className) : null; }); });
  ok(st[0] === true && st[1] === false && st[2] === false, '3rd first', st);
  await till(3300);
  st = await hp.evaluate(function () { return ['pd3', 'pd2', 'pd1'].map(function (x) { var e = document.getElementById(x); return e ? /\bin\b/.test(e.className) : null; }); });
  ok(st[1] === true && st[2] === false, '2nd before 1st', st);
  await till(5600);
  st = await hp.evaluate(function () { return [/\bin\b/.test(document.getElementById('pd1').className), !!document.querySelector('.cf')]; });
  ok(st[0] && st[1], '1st with confetti', st);
  await P[0].waitForSelector('.hband.end', { timeout: 8000 });
  ok(Date.now() - t0 > 4500, 'phone rank only after 1st revealed', Date.now() - t0);
  ok(/join(\.html)?\?go=1&src=hge$/.test(await P[0].getAttribute('.hband.end .hb-go', 'href')), 'open game: join without lapid', await P[0].getAttribute('.hband.end .hb-go', 'href'));
  await till(8000);
  ok(await hp.evaluate(function () { return document.getElementById('scr').className !== 'pr'; }), 'winners alone first');
  await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-win.png' });
  await till(11800);
  ok(await hp.evaluate(function () { return document.getElementById('scr').className === 'pr' && !document.querySelector('.hband.end'); }), 'projector: winners shrink, big QR (no band)');
  await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/host-end.png' });
  ok(await hp.evaluate(function () { var e = document.getElementById('he'); return !!e && /\bin\b/.test(e.className) && !!e.querySelector('svg'); }), 'host: join QR at the end');
  ok(errs === 0, 'no page errors', errs);
  await hp.screenshot({ path: process.env.SHOT || '/tmp/claude-0/s/343886924369/scratchpad/hg-end.png' });
  await b.close(); s.close();
  console.log(n - fails + '/' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
