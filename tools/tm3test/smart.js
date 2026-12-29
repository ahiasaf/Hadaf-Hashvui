/* זיהוי לימוד במבצע "שלוש דקות", זום חופשי ומסך הסיום (8.99.948).
   learn.html האמיתי בדפדפן מול apps-script.gs ב-vm; השעון מדומה (page.clock), ולכן הכול רץ מהר.
   NODE_PATH=$(npm root -g) node tools/tm3test/smart.js [תיקיית צילומים] */
var http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var W = require('../snaptest/mock.js').makeWorld();
var TYPES = { '.html':'text/html', '.js':'application/javascript', '.json':'application/json',
              '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.jpg':'image/jpeg',
              '.woff2':'font/woff2', '.css':'text/css' };

var C = { console: console }; C.window = C; vm.createContext(C);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), C);
var T = C.TRACKS[0], TR = T.id;
/* השבוע הנוכחי — לפי התאריך האמיתי (`asof` עובד רק במצב ניהול). */
var NOWWK = Math.floor((Date.now() - Date.parse(C.PROGRAM.startDate + 'T00:00:00+02:00')) / 864e5 / 7);
var ASOF = new Date().toISOString().slice(0, 10);
function rowOf(w) { return T.cal[w]; }
function dafOk(w) { var r = rowOf(w); return r && r[2] && r[2] !== 'סיום'; }
var OLD = -1, FUT = -1, I = 0;
for (var w = 1; w < NOWWK; w++) if (dafOk(w)) { OLD = w; break; }
for (var w2 = NOWWK + 1; w2 < T.cal.length; w2++) if (dafOk(w2)) { FUT = w2; break; }

function serve() {
  return new Promise(function (ok) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { ok(srv); });
  });
}
var fail = 0;
function ok(c, what) { if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + what); }
/* הגיליון של הדף (docs.google — חסום מכאן): סימוני הדף מדומים — 10 קטעים
   לכל עמוד, שורה לכל קטע — וכל הדפים פתוחים. הקוד שבונה מהם את הלימוד
   (SidFlat, amudCut) הוא האמיתי. */
function csv(rows) {
  return rows.map(function (r) { return r.map(function (f) { return '"' + String(f).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
}
var MARKS = (function () {
  var out = [['מסכת', 'דף', 'מקור', 'נתונים']], seen = {};
  T.cal.forEach(function (r) {
    if (!r || !r[2] || r[2] === 'סיום' || seen[r[2]]) return;
    seen[r[2]] = 1;
    [1, 2].forEach(function (pg) {
      var lines = [], steps = [];
      for (var i = 0; i < 10; i++) {
        lines.push([0.08 + i * 0.08, 0.08 + i * 0.08 + 0.05]);
        steps.push({ id: 'S' + pg + i, g: { from: { line: i, x: 0 }, to: { line: i, x: 1 } }, c: { from: null } });
      }
      out.push([TR, r[2], '0|' + pg, JSON.stringify({ zones: [{ a: 0.1, b: 0.9, lines: lines }], steps: steps })]);
    });
  });
  return csv(out);
})();
var OPENS = (function () {
  var out = [['מסכת', 'דף', 'נפתח']];
  T.cal.forEach(function (r) {
    if (r && r[2] && r[2] !== 'סיום') out.push([TR, r[2] + (r[3] === 'א' ? '.' : r[3] === 'ב' ? ':' : ''), '2026-10-01']);
  });
  return csv(out);
})();
function sheetRoute(route) {
  var u = new URL(route.request().url()), tab = u.searchParams.get('sheet') || '';
  var body = tab === 'סימוני הדף' ? MARKS : tab === 'דפים פתוחים' ? OPENS : '';
  return body ? route.fulfill({ status: 200, contentType: 'text/csv', body: body }) : route.fulfill({ status: 404, body: '' });
}
function rows(name) {
  var sh = W.priv.getSheetByName(name) || W.pub.getSheetByName(name);
  if (!sh || !sh.d.length) return [];
  var h = sh.d[0];
  return sh.d.slice(1).map(function (r) { var o = {}; h.forEach(function (k, i) { o[String(k).trim()] = r[i] === undefined ? '' : String(r[i]); }); return o; });
}
function bridge(route) {
  var req = route.request(), u = new URL(req.url()), out;
  try {
    if (req.method() === 'POST') {
      out = W.ctx.doPost({ postData: { contents: req.postData() || '' }, parameter: {} });
      return route.fulfill({ status: 200, contentType: 'text/plain', body: (out && out.t) || '' });
    }
    var P = {}, cb = '';
    u.searchParams.forEach(function (v, k) { if (k === 'callback') cb = v; else P[k] = v; });
    var Ps = {}; for (var k in P) Ps[k] = [P[k]];
    out = W.ctx.doGet({ parameter: P, parameters: Ps });
    var t = (out && out.t) || '{}';
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: cb ? cb + '(' + t + ');' : t });
  } catch (e) {
    console.log('server error', e && e.stack);
    return route.fulfill({ status: 500, body: '' });
  }
}

var ME = { id: 'KIDSMART001', first: 'פלוני', last: 'אלמוני', inst: 'nertamid', grade: 'ח׳', klass: '2', role: 'kid', way: 'solo' };
var OUT = process.argv[2] || '';
W.ctx.doPost({ postData: { contents: JSON.stringify({ action: 'row', tab: 'לומדים', cols: JSON.stringify([
  ['מזהה', ME.id], ['שם פרטי', ME.first], ['שם משפחה', ME.last], ['קוד ישיבה', ME.inst],
  ['שכבה', ME.grade], ['כיתה', ME.klass], ['תפקיד', 'תלמיד']]) }) }, parameter: {} });
var PR = W.ctx.PropertiesService.getScriptProperties();
function feats(o) { PR.setProperty('FEAT_OPEN', JSON.stringify(o)); W.ctx.tm3RunOn_(); }
var wk = NOWWK; while (wk > 0 && !dafOk(wk)) wk--;
var rr = rowOf(wk), URLQ = '/learn.html?mas=' + encodeURIComponent(C.TrackBase(TR)) + '&daf=' + encodeURIComponent(rr[2]) +
  (rr[3] === 'א' ? '&amud=1' : rr[3] === 'ב' ? '&amud=2' : '') + '&hop=1&at=start';
async function open(b, base, vp) {
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: vp || { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: OUT ? 2 : 1 });
  await ctx.route(/script\.google(usercontent)?\.com|\/api\/gs/, bridge);
  await ctx.route(/gstatic|googleapis|fonts\.g|github/, function (r) { return r.abort(); });
  await ctx.route(/docs\.google\.com/, sheetRoute);
  await ctx.addInitScript(function (me) {
    localStorage.setItem('df:me', JSON.stringify(me)); localStorage.setItem('df:who-id', JSON.stringify(me.id));
    localStorage.setItem('df:gate', '1');
    /* חלון "מה חדש" - לא חלק מהבדיקה */
    new MutationObserver(function () { var w = document.getElementById('wn'); if (w && w.parentNode) w.parentNode.removeChild(w); }).observe(document, { childList: true, subtree: true });
  }, ME);
  var p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', function (e) { p.errs.push(e.message); });
  p.setDefaultTimeout(6000);
  await p.clock.install({ time: new Date() });
  await p.goto(base + URLQ);
  for (var i = 0; i < 60; i++) {
    if (await p.evaluate(function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && READY_AT > 0 && !!document.querySelector('.tm3-ring'); })) break;
    await p.clock.runFor(300); await p.waitForTimeout(60);
  }
  await p.clock.runFor(1500);
  return p;
}
function st(p) {
  return p.evaluate(function () {
    var e = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^df:tm3:/.test(k)) e = JSON.parse(localStorage.getItem(k)); }
    var t = document.querySelector('.tm3-tip'), r = document.querySelector('.tm3-ring');
    return { ms: e.ms || 0, idx: IDX, n: FLAT.length, tip: t && / tm3-tip-on/.test(t.className) ? t.textContent : '', ring: r ? r.querySelector('b').textContent : '', ok: r ? / tm3-ok/.test(r.className) : false };
  });
}
async function next(p, ms) { await p.evaluate(function () { document.dispatchEvent(new Event('scroll')); }); await p.clock.runFor(ms); await p.evaluate(function () { go(IDX + 1); }); await p.waitForTimeout(25); }
async function shot(p, n) { if (OUT) { await p.clock.runFor(700); await p.screenshot({ path: OUT + '/' + n + '.png' }); } }
async function smartT(b, base) {
  feats({ tm3: 'all', tm3smart: 'all' });
  var p = await open(b, base), s = await st(p);
  ok(s.tip === C.UI.tm3SmartHi, 'פתיחה: התלמיד יודע שיש מערכת חכמה');
  await shot(p, 'smart-hi');
  await p.clock.runFor(10000);
  /* הקטע הראשון כבר נלמד. מכאן ריצה: 2.5 שניות לקטע, הלוך. */
  var m0 = (await st(p)).ms, said = '', n = s.n;
  ok(m0 > 5000, 'קטע שנלמד - כל הזמן שלו נכנס (' + m0 + ')');
  for (var i = 0; i < 6; i++) { await next(p, 2500); s = await st(p); if (s.tip && !said) { said = s.tip; await shot(p, 'smart-run'); } }
  var m1 = (await st(p)).ms;
  ok(m1 - m0 < 3600 + 2500, 'ריצה: הדקות לא נספרות (' + (m1 - m0) + ')');
  ok(C.UI.tm3SmartRun.split('\n').indexOf(said) >= 0, 'ריצה: הודעה ידידותית - ' + said);
  await p.clock.runFor(21000); s = await st(p);
  ok(s.ms - m1 >= 20000, 'חזר ללמוד: הזמן נספר מתחילת הקטע (' + (s.ms - m1) + ')');
  ok(s.tip === '' || s.tip === C.UI.tm3SmartBack, 'מילה טובה ונעלמת');
  /* עמידה ארוכה על קטע אחד - שקט, והכול נספר. */
  var tips = {};
  for (i = 0; i < 9 && !(s = await st(p)).ok; i++) { await p.clock.runFor(20000); s = await st(p); if (s.tip) tips[s.tip] = 1; }
  ok(s.ms === 180000 && s.ok, 'עמידה על קטע אחד: שלוש דקות הושלמו');
  ok(!Object.keys(tips).length, 'עמידה על קטע אחד: שום הודעה');
  await p.waitForTimeout(300);
  ok(rows('שלוש דקות לפחות').length === 1, 'ההשלמה נקלטה בשרת');
  ok(!p.errs.length, 'בלי שגיאות ' + p.errs.join('|'));
  await p.context().close();

  /* מי שרק רץ, הלוך ושוב, חמש דקות - לא משלים. והמונה לא חוזר אחורה ולא מראה ✓. */
  p = await open(b, base); var back = false, last = 0; said = 0; var prev = '';
  for (i = 0; i < 110; i++) {
    await p.clock.runFor(2700);
    await p.evaluate(function (k) { go(k % 2 && IDX > 0 && k % 7 === 0 ? IDX - 1 : IDX >= FLAT.length - 2 ? 0 : IDX + 1); }, i);
    await p.waitForTimeout(8); s = await st(p);
    if (+s.ring < last) back = true; last = +s.ring;
    if (s.tip && s.tip !== prev) said++; prev = s.tip;
  }
  ok(s.ms < 20000 && !s.ok, 'חמש דקות של ריצה: ' + Math.round(s.ms / 1000) + ' שניות בלבד');
  ok(!back, 'המונה לא חוזר אחורה');
  ok(said >= 1 && said <= 3, 'לא מציקים: ' + said + ' הודעות');
  await p.context().close();

  /* לומד רגיל: 12 שניות לקטע - הכול נספר, בלי הודעה. */
  p = await open(b, base); await p.clock.runFor(11000); tips = {};
  var a0 = (await st(p)).ms;
  for (i = 0; i < 7; i++) { await next(p, 12000); s = await st(p); if (s.tip) tips[s.tip] = 1; }
  ok(s.ms - a0 > 80000 && !Object.keys(tips).length, 'לומד רגיל: הכול נספר ובלי הודעה (' + (s.ms - a0) + ')');
  await p.context().close();

  /* סגור לכולם (רק אצל אחיאסף) - כמו קודם. */
  feats({ tm3: 'all' });
  p = await open(b, base); a0 = (await st(p)).ms;
  for (i = 0; i < 6; i++) await next(p, 2500);
  s = await st(p);
  ok(s.ms - a0 > 13000 && !s.tip, 'לפני הפתיחה לכולם: השעון כמו קודם (' + (s.ms - a0) + ')');
  ok(!p.errs.length, 'בלי שגיאות ' + p.errs.join('|'));
  await p.context().close();
}
function box(p) {
  return p.evaluate(function () {
    var h = document.getElementById('holder'), m = h.style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\) scale\(([-\d.]+)\)/);
    var s = document.getElementById('stage'); return { x: +m[1], y: +m[2], z: +m[3], w: s.clientWidth, h: s.clientHeight, R: R, dim: DIM };
  });
}
function pinch(p, k, mx, my) {
  return p.evaluate(function (a) {
    var s = document.getElementById('stage'), r = s.getBoundingClientRect(), x = r.left + a.mx, y = r.top + a.my, d0 = 100;
    function ev(t, id, px) { s.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: px, clientY: y, bubbles: true, cancelable: true })); }
    ev('pointerdown', 1, x - d0 / 2); ev('pointerdown', 2, x + d0 / 2);
    for (var i = 1; i <= 10; i++) { var d = d0 * Math.pow(a.k, i / 10); ev('pointermove', 1, x - d / 2); ev('pointermove', 2, x + d / 2); }
    ev('pointerup', 1, x); ev('pointerup', 2, x);
  }, { k: k, mx: mx, my: my });
}
async function zoomT(b, base) {
  var p = await open(b, base), a = await box(p), c, d;
  await p.click('#whole'); await p.clock.runFor(300); c = await box(p);
  ok(!c.dim && Math.abs(c.z - a.z) < .01 && Math.abs(c.x - a.x) < 2 && Math.abs(c.y - a.y) < 2, '"כל הדף": הדף לא קופץ');
  await pinch(p, 0.05, 100, 200); c = await box(p);
  ok(c.z * c.w * c.R < c.h && c.z < 1, 'מתרחק: כל הדף נכנס למסך (' + c.z + ')'); await shot(p, 'zoom-out');
  await pinch(p, 100, 150, 200); c = await box(p); ok(Math.abs(c.z - 8) < .01, 'מתקרב עד הסוף (' + c.z + ')');
  await pinch(p, 0.35, 150, 200); c = await box(p);
  await p.evaluate(function () { go(IDX + 1); }); await p.clock.runFor(300); d = await box(p);
  ok(Math.abs(d.z - c.z) < .001, 'מעבר קטע: הזום נשאר (' + d.z + ')');
  c = await box(p); await p.setViewportSize({ width: 844, height: 390 }); await p.clock.runFor(600); await p.waitForTimeout(100); await p.clock.runFor(600); d = await box(p);
  ok(!d.dim && Math.abs(d.z - c.z) < .001 && d.w !== c.w, 'סיבוב לרוחב: הזום נשאר (' + d.z + ')');
  var cy = function (q) { return (q.h / 2 - q.y) / (q.w * q.z * q.R); };
  ok(Math.abs(cy(c) - cy(d)) < .06, 'סיבוב: אותו מקום בדף'); await shot(p, 'zoom-land');
  await p.setViewportSize({ width: 390, height: 844 }); await p.clock.runFor(600); await p.waitForTimeout(100); await p.clock.runFor(600);
  await p.mouse.move(200, 300); await p.mouse.wheel(0, -200); await p.waitForTimeout(150); c = await box(p);
  ok(c.z > d.z * 1.2, 'גלגלת במחשב: זום');
  await p.click('#whole'); await p.clock.runFor(300); c = await box(p);
  await pinch(p, 10, 150, 200); d = await box(p);
  ok(c.dim && Math.abs(d.z / c.z - 2) < .02, 'חזרה למיקוד: כמו קודם, עד פי 2');
  ok(!p.errs.length, 'בלי שגיאות ' + p.errs.join('|')); await p.context().close();
}
async function doneT(b, base) {
  async function end(ms, guest) {
    var p = await open(b, base);
    await p.evaluate(function (g) {
      window.qPend_ = function () { return false; };
      window.pageQs_ = function () { return [{ n: 1, q: { q: 'a', correct: 0, a: ['1', '2'] } }, { n: 2, q: { q: 'b', correct: 0, a: ['1', '2'] } }]; };
      if (g) { localStorage.removeItem('df:me'); window.LMe = function () { return null; }; }
    }, guest);
    for (var i = 0; i < 60; i++) {
      if (await p.evaluate(function () { return DONE_SEEN; })) break;
      await next(p, ms);
    }
    await p.clock.runFor(500);
    var r = await p.evaluate(function () { function t(i) { var e = document.getElementById(i); return e && getComputedStyle(e).display !== 'none' ? e.innerText.trim() : ''; }
      return { on: /on/.test(document.getElementById('done').className), h: t('done-h'), tm: t('done-tm'), sg: t('done-sg'), q: t('done-q'), all: document.getElementById('done').innerText }; });
    await shot(p, 'done-' + Math.round(ms / 1000) + (guest ? '-guest' : '')); r.errs = p.errs; await p.context().close(); return r;
  }
  var R3 = await Promise.all([end(95000), end(500), end(95000, true)]), r = R3[0];
  ok(r.on && r.h === 'כל הכבוד!' && /^למדת במשך \d+ דקות ונכנסת להגרלה\.$/.test(r.tm.replace(/\s+/g, ' ')), 'סיום: ' + r.h + ' ' + r.tm);
  ok(r.q.indexOf(C.UI.dqNoneB) >= 0, 'סיום: שורת הסיסמה'); ok(!/סיימת את|מחכות/.test(r.all), 'סיום: השורות הישנות ירדו');
  ok(R3[1].h === C.UI.segNoH && !/ונכנסת/.test(R3[1].all), 'עבר מהר: לא אומרים "נכנסת להגרלה" (' + R3[1].tm + ')');
  ok(!/ונכנסת/.test(R3[2].all) && /למדת במשך/.test(R3[2].tm), 'לא רשום: בלי "נכנסת להגרלה" (' + R3[2].tm + ')');
  ok(!r.errs.length, 'בלי שגיאות ' + r.errs.join('|'));
}
serve().then(async function (srv) {
  var base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try { await smartT(b, base); await Promise.all([zoomT(b, base), doneT(b, base)]); } catch (e) { fail++; console.log(e); }
  await b.close(); srv.close(); console.log(fail ? fail + ' נכשלו' : 'הכל עבר'); process.exit(fail ? 1 : 0);
});
