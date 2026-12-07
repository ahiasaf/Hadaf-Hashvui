// משחק חנוכה — "בלי מקרן" (8.99.692): כל אחד רואה את השאלות בטלפון; אחרי כל שאלה התשובה הנכונה
// והמובילים בטלפון; בסוף בלי המתנה להכרזה. apps-script.gs ב-vm.
// NODE_PATH=$(npm root -g) node tools/hgtest/pm.js
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', label); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
/* נגן יוטיוב מדומה: שיר של 12 שניות שעובר פי 10 מהר; כל קריאה נרשמת ב-window.__yt. */
var FAKEYT = "window.__yt=[];window.YT={Player:function(el,o){var me=this,id=o.videoId,t=0,st=-1,last=Date.now();" +
  "function tick(){var n=Date.now();if(st===1){t+=(n-last)/100;if(t>=12){t=12;st=0;o.events.onStateChange&&o.events.onStateChange({data:0});}}last=n;}" +
  "setInterval(tick,50);" +
  "me.playVideo=function(){tick();if(st!==1)__yt.push('play:'+id);st=1;};me.pauseVideo=function(){tick();if(st===1)__yt.push('pause:'+id);st=2;};" +
  "me.loadVideoById=function(v){id=v;t=0;st=1;__yt.push('load:'+v);};me.seekTo=function(x){t=x;};" +
  "me.getDuration=function(){return 12;};me.getCurrentTime=function(){tick();return t;};" +
  "me.setVolume=function(v){me.vol=v;__yt.push('vol:'+v);};" +
  "setTimeout(function(){o.events.onReady();},30);}};setTimeout(function(){window.onYouTubeIframeAPIReady&&onYouTubeIframeAPIReady();},10);";
var JPG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');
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
  c.HQG_READ_ = 4000; c.HQG_DUR_ = 6000;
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
    await ctx.route(/youtube\.com\/iframe_api/, function (rt) { rt.fulfill({ status: 200, contentType: 'text/javascript', body: FAKEYT }); });
    await ctx.route(/\/hq-imgs\/v\.json/, function (rt) { rt.fulfill({ status: 200, contentType: 'application/json', body: '{"at":5,"n":[1,2,3]}' }); });
    await ctx.route(/\/hq-imgs\/\d+\.jpg/, function (rt) { rt.fulfill({ status: 200, contentType: 'image/jpeg', body: require('fs').readFileSync(__dirname + '/../../hq-imgs/01.jpg') }); });
    return ctx;
  }

  // השרת: pm נשמר רק כשביקשו; st מחזיר pm ו-top רק אז
  ok(!JSON.parse(run({ hqg: 'st', g: G0.code })).pm, 'default game: no pm');
  var G1 = JSON.parse(run({ hqg: 'onew', n: '2', pm: '1' }));
  ok(JSON.parse(run({ hqg: 'st', g: G1.code })).pm === 1, 'pm game: st says pm');

  var hc = await ctxOf(pw.devices['iPhone 13']), hp = await hc.newPage();
  hp.on('pageerror', function (e) { errs++; console.log('HOSTERR', e.message); });
  await hp.goto(base + '/mishak.html');
  await hp.waitForSelector('[data-pm]', { timeout: 15000 });
  ok(await hp.evaluate(function () { return document.querySelector('[data-pm="0"]').className === 'on'; }), 'projector is default');
  ok((await hp.textContent('[data-pm="1"]')).indexOf('בטלפון') > 0, 'phones option explained');
  await hp.click('[data-pm="1"]');
  ok(await hp.evaluate(function () { return document.querySelector('[data-pm="1"]').className === 'on'; }), 'phones selected');
  await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-setup.png' });
  await hp.click('#mk');
  await hp.waitForSelector('.qrb svg', { timeout: 15000 });
  var code = await hp.evaluate(function () { return JSON.parse(sessionStorage.getItem('df:hgHostO')).code; });
  var wa = await hp.getAttribute('#wab', 'href');
  ok(/^https:\/\/wa\.me\/\?text=/.test(wa) && decodeURIComponent(wa).indexOf('?g=' + code) > 0, 'whatsapp link carries game link', wa);
  // "גם אני משחק" — המפעיל מצטרף מאותו טלפון
  await hp.click('#mep');
  var fr = hp.frameLocator('#mex iframe');
  await fr.locator('#nm').fill('המפעיל');
  await fr.locator('#ng').click();
  await fr.locator('.me-h').waitFor({ timeout: 15000 });
  ok(true, 'operator joined from same phone');
  var NM = ['יוסי', 'מיכל', 'אבי'], P = [];
  for (var i = 0; i < NM.length; i++) {
    var pc = await ctxOf(pw.devices[i === 0 ? 'iPhone SE' : 'iPhone 13']), pp = await pc.newPage();
    pp.on('pageerror', function (e) { errs++; console.log('PHONEERR', e.message); });
    await pp.goto(base + '/mishak.html?g=' + code);
    await pp.waitForSelector('#nm', { timeout: 15000 });
    await pp.fill('#nm', NM[i]); await pp.click('#ng');
    await pp.waitForSelector('.me-h', { timeout: 15000 });
    P.push(pp);
  }
  ok((await P[0].textContent('.me-h')).indexOf('הלוח') < 0, 'lobby: no "look at the board"');
  await hp.waitForFunction(function () { return document.querySelectorAll('#lp span').length === 4; }, null, { timeout: 15000 });
  await hp.waitForSelector('#men:not([hidden]):not([disabled])', { timeout: 5000 });
  await hp.screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-me.png' });
  await hp.click('#men');
  for (var q = 0; q < 3; q++) {
    await P[0].waitForSelector('.pq', { timeout: 15000 });
    var rd = await P[0].textContent('#pb');
    if (q === 0) ok(rd.indexOf('הלוח') < 0, 'reading: no "look at the board"', rd);
    ok((await P[0].textContent('.pq')).indexOf('שאלה') === 0, 'phone shows question text q' + q);
    function lay() {
      var im = document.getElementById('pim'), bs = document.querySelectorAll('[data-o]');
      return { h: im ? Math.round(im.getBoundingClientRect().height) : -1, n: bs.length, dis: bs.length ? bs[0].disabled : null,
        bot: bs.length ? Math.round(bs[bs.length - 1].getBoundingClientRect().bottom) : 0, vh: innerHeight };
    }
    var L1 = await P[0].evaluate(lay);
    if (L1.dis === true) {
      await P[0].waitForSelector('[data-o]:not([disabled])', { timeout: 15000 });
      var L2 = await P[0].evaluate(lay);
      ok(L1.h === L2.h && L1.n === 4, 'image same size reading→answers q' + q, [L1, L2]);
    }
    var L3 = await P[0].evaluate(lay);
    if (q === 0) { await P[0].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-q-se.png' }); await P[1].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-q-13.png' }); }
    ok(L3.h >= 110 && L3.bot <= L3.vh, 'image + all answers fit the screen q' + q, L3);
    for (var k = 0; k < P.length; k++) {
      await P[k].waitForSelector('[data-o]', { timeout: 15000 });
      await P[k].click('[data-o="' + k + '"]');
    }
    if (q === 2) {
      await hp.waitForFunction(function () { var b = document.getElementById('men'); return b && b.textContent.indexOf('לחשוף') >= 0; }, null, { timeout: 5000 });
      await hp.click('#men');
      ok(true, 'operator reveals early from me-play bar');
    } else await fr.locator('[data-o="3"]').click({ timeout: 15000 });
    await P[0].waitForSelector('.pmk', { timeout: 20000 });
    ok(true, 'phone shows right answer q' + q);
    var tp = await P[0].$$eval('.pmr', function (a) { return a.length; });
    ok(tp === 4, 'phone shows leaders q' + q, tp);
    if (q === 0) await P[0].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-rev.png' });
    if (q === 0) { await fr.locator('.pmk').waitFor({ timeout: 20000 }); ok(true, 'operator sees answer in own game'); }
    await hp.waitForSelector('#nx', { state: 'attached', timeout: 20000 });
    await hp.waitForSelector('#men:not([hidden])', { timeout: 5000 });
    await hp.click('#men');
    await hp.waitForSelector('.lead h2', { state: 'attached', timeout: 10000 });
    await wait(400);
    await hp.click('#men');
  }
  var YL = await hp.evaluate(function () { return window.__yt || []; });
  var ev = YL.filter(function (x) { return x.indexOf('vol:') !== 0; });
  ok(ev.indexOf('pause:oThFXPEgxPk') < 0 && ev.indexOf('pause:SfxNQPhEnM8') < 0, 'music never paused during the game', ev.slice(0, 12));
  var ld = ev.filter(function (x) { return x.indexOf('load:') === 0; });
  ok(ld[0] === 'load:oThFXPEgxPk' && ld[1] === 'load:SfxNQPhEnM8', 'second song after first, then back to first', ld);
  var vs = YL.filter(function (x) { return x.indexOf('vol:') === 0; }).map(function (x) { return +x.slice(4); });
  ok(vs.some(function (v) { return v > 0 && v < 100; }), 'volume fades between songs');
  var t0 = Date.now();
  await P[1].waitForSelector('.hband.end', { timeout: 8000 });
  ok(Date.now() - t0 < 6000, 'end: no announcement wait on phones', Date.now() - t0);
  ok(!!(await P[1].$('.pmt')) && (await P[1].textContent('.pmt')).indexOf('הסופית') > 0, 'end: final table on phone');
  await P[1].screenshot({ path: '/tmp/claude-0/s/343886924369/scratchpad/pm-end.png', fullPage: true });
  ok(errs === 0, 'no page errors', errs);
  await b.close(); s.close();
  console.log(n - fails + '/' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
