// חידון חנוכה — שורה לכל משחק (8.99.739): כמה הצטרפו, ענו, הפסיקו, נתקעו וחזרו, לחיצות.
// והטלפון שלא קיבל את מצב המשחק 20 שנ' — מדווח מיד (`?hqg=stk`). apps-script.gs ב-vm.
// NODE_PATH=$(npm root -g) node tools/hgtest/games.js
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', label); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  c.HQG_READ_ = 0; c.HQG_DUR_ = 60000;
  c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
  var qs = c.hqQSheet_();
  qs.getRange(2, 1, 4, 11).setValues([1, 2, 3, 4].map(function (i) {
    return ['q' + i, i, 'שאלה ' + i + '?', 'א' + i, 'ב' + i, 'ג' + i, 'ד' + i, 2, '', 'פורסם', ''];
  }));
  function run(Q) { return JSON.parse(c.doGet({ parameter: Q }).t); }
  var KEY = c.READ_KEY;
  function rows() { var r = run({ hqg: 'games', key: KEY }); return r; }

  ok(run({ hqg: 'games' }).status === 'denied', 'games: needs key');
  // משחק שנפתח ולא התחיל — לא נרשם
  var G9 = run({ hqg: 'onew', n: '4' });
  ok(rows().rows.length === 0 && rows().live.length === 0, 'game never started → nothing');

  var G = run({ hqg: 'onew', n: '4' }), g = G.code, ht = G.ht, tk = ['a', 'b', 'c', 'd', 'e'];
  ['אבי', 'בני', 'גדי', 'דני', 'הדס'].forEach(function (nm, i) { run({ hqg: 'join', g: g, nm: nm, tk: tk[i] }); });
  // לחיצה מתוך המשחק, ולחיצה בלי משחק
  run({ hqg: 'cej', g: g }); run({ hqg: 'cw', g: g }); run({ hqg: 'cj' });
  // אבי — עונה הכול · בני — עונה 0 ואז נתקע ב-1 ונעלם · גדי — לא עונה · דני — נתקע בלובי, עונה 1–3 · הדס — עונה 0–1 ונעלם בלי היתקעות
  var plan = { 0: [0, 1, 2, 3], 1: [0], 3: [1, 2, 3], 4: [0, 1] };
  run({ hqg: 'stk', g: g, i: 3, tk: 'd', q: -1, s: 25 });
  run({ hqg: 'stk', g: g, i: 3, tk: 'd', q: -1, s: 40 });
  ok(run({ hqg: 'stk', g: g, i: 3, tk: 'zz', q: -1, s: 25 }).status === 'kick', 'stk: foreign token refused');
  for (var q = 0; q < 4; q++) {
    run({ hqg: 'go', g: g, ht: ht, qi: q - 1 });
    if (q === 1) run({ hqg: 'stk', g: g, i: 1, tk: 'b', q: 1, s: 22 });
    for (var i in plan) if (plan[i].indexOf(q) >= 0) run({ hqg: 'ans', g: g, i: i, tk: tk[i], q: q, o: 1 });
    run({ hqg: 'rev', g: g, ht: ht });
    if (q === 1) {
      var L = rows();
      ok(L.rows.length === 0 && L.live.length === 1 && L.live[0][6] === 'לא', 'mid-game: shown as still open, not written', L);
    }
  }
  run({ hqg: 'end', g: g, ht: ht });
  var R = rows();
  ok(R.rows.length === 1 && R.live.length === 0, 'ended game written once', R);
  var r = {}; R.cols.forEach(function (k, j) { r[k] = R.rows[0] && R.rows[0][j]; });
  console.log(JSON.stringify(r));
  ok(r['סוג'] === 'כללי' && r['מקרן'] === 'כן' && +r['שאלות במשחק'] === 4 && +r['הגיעו עד שאלה'] === 4 && r['הסתיים'] === 'כן', 'game facts', r);
  ok(+r['הצטרפו'] === 5 && +r['לא ענו אף פעם'] === 1 && +r['הפסיקו באמצע'] === 2 && +r['נשארו עד הסוף'] === 2, 'players: 5 · never 1 · left 2 · stayed 2', r);
  ok(+r['נתקעו (20+ שנ\')'] === 2 && +r['נתקעו וחזרו'] === 1 && +r['נתקעו ואז נעלמו'] === 1, 'stuck 2 · back 1 · gone 1', r);
  ok(+r['לחיצות על הדף השבועי'] === 2, 'clicks from this game only', r);
  ok(r['ענו בכל שאלה'] === '3 · 3 · 2 · 2', 'answers per question', r);
  ok(!JSON.stringify(R).match(/אבי|בני|גדי|דני|הדס/) && JSON.stringify(R.rows).indexOf(g) < 0, 'no names, no code');
  ok(rows().rows.length === 1, 'not written twice');
  ok(c.PRIVATE_TABS.indexOf(c.HQG_GT_) >= 0, 'tab is private');

  // משחק שנעזב באמצע — נרשם אחרי 30 דק' בלי פעולה (בטריגר השעתי)
  var G2 = run({ hqg: 'onew', n: '4' });
  run({ hqg: 'join', g: G2.code, nm: 'זיו', tk: 'z' });
  run({ hqg: 'go', g: G2.code, ht: G2.ht, qi: -1 });
  run({ hqg: 'ans', g: G2.code, i: 0, tk: 'z', q: 0, o: 0 });
  run({ hqg: 'rev', g: G2.code, ht: G2.ht });
  c.autoRecount && (function () { try { c.hqgSweep_(false); } catch (e) { console.log(e); } })();
  ok(rows().rows.length === 1, 'abandoned game: not yet (under 30 min)');
  var now0 = Date.now, Dt = c.Date;
  var GG = c.hqgGet_('hqg:' + G2.code); GG.lt -= 31 * 60000; c.hqgPut_('hqg:' + G2.code, GG);
  c.hqgSweep_(false);
  var R2 = rows();
  ok(R2.rows.length === 2 && R2.rows[1][6] === 'לא' && +R2.rows[1][5] === 1, 'abandoned game written after 30 min', R2.rows[1]);

  // ---------- הטלפון: 20 שנ' בלי מצב המשחק → דיווח אחד מיד ----------
  var pw = require('playwright');
  var s = await new Promise(function (res) {
    var sv = http.createServer(function (q, rr) {
      var p = decodeURIComponent(q.url.split('?')[0]);
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { rr.statusCode = 404; return rr.end(); }
      rr.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' : 'application/octet-stream');
      rr.end(fs.readFileSync(f));
    }).listen(0, function () { res(sv); });
  });
  var base = 'http://localhost:' + s.address().port, b = await pw.chromium.launch(), errs = 0;
  var G3 = run({ hqg: 'onew', n: '4' }), down = false, stk = [];
  var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, pw.devices['iPhone 13']));
  await ctx.route(/script\.google\.com/, async function (rt) {
    var u = new URL(rt.request().url()), Q = {};
    u.searchParams.forEach(function (v, k) { Q[k] = v; });
    if (Q.hqg === 'stk') stk.push(Q);
    if (down && Q.hqg === 'st') return rt.abort();
    try { await rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: c.doGet({ parameter: Q }).t }); } catch (e) {}
  });
  await ctx.route(/\/api\/hqg/, async function (rt) {
    if (down) return rt.abort();
    var code = new URL(rt.request().url()).searchParams.get('g');
    try { await rt.fulfill({ status: 200, contentType: 'application/json', body: c.doGet({ parameter: { hqg: 'st', g: code } }).t }); } catch (e) {}
  });
  await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
  await ctx.route(/youtube\.com|hq-imgs/, function (rt) { rt.abort(); });
  var pp = await ctx.newPage();
  pp.on('pageerror', function (e) { errs++; console.log('PHONEERR', e.message); });
  await pp.goto(base + '/mishak.html?g=' + G3.code);
  await pp.waitForSelector('#nm', { timeout: 15000 });
  await pp.fill('#nm', 'חן'); await pp.click('#ng');
  await pp.waitForSelector('.me-h', { timeout: 15000 });
  await wait(4000);
  ok(stk.length === 0, 'phone: no report while fine');
  down = true;
  await wait(17000);
  ok(stk.length === 0, 'phone: no report before 20 s', stk);
  await wait(9000);
  ok(stk.length === 1 && +stk[0].s >= 20 && stk[0].q === '-1', 'phone: one report after 20 s, while still stuck', stk);
  await wait(6000);
  ok(stk.length === 1, 'phone: still one report for the same episode');
  down = false;
  await wait(4000);
  var S3 = run({ hqg: 'games', key: KEY });
  ok(JSON.parse(c.hqgC_().get('hqg:' + G3.code + ':k:0') || 'null')[2] === 1, 'server kept the stuck mark');
  await pp.click('body').catch(function () {});
  ok(errs === 0, 'no page errors', errs);
  await b.close(); s.close();
  console.log(n - fails + '/' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('CRASH', e); process.exit(1); });
