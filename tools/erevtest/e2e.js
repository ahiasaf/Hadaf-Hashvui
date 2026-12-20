/* ערב אבות ובנים (8.99.821) — מקצה לקצה: הדפים האמיתיים (erev.html · learn.html?erev=1 ·
   join.html · ניהול ב-index.html) מול apps-script.gs שרץ ב-vm (גיליון בזיכרון). כמה "מכשירים"
   (הקשרים נפרדים) מדברים עם אותו שרת: מחשב משותף, אנדרואיד, אייפון בספארי, אייפון באפליקציה.
   הגיליון של הדף (docs.google — חסום מכאן) מדומה: 10 קטעים לעמוד, ושאלות בדף לקטעים.
   הרצה: node tools/erevtest/e2e.js  (קוד 1 בכישלון) · SHOTS=<תיקייה> — צילומים. נתוני דמה בלבד. */
var http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var W = require('../snaptest/mock.js').makeWorld();
var SHOTS = process.env.SHOTS || '';
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.css': 'text/css' };
var C = { console: console }; C.window = C; vm.createContext(C);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), C);
var UI = C.UI, T = C.TRACKS[0], TR = T.id, DAF = 'ג', DAF0 = 'ד';

/* כמו Vercel עם cleanUrls: /erev מגיש את erev.html. */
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
var fail = 0, N = 0;
function ok(c, what, x) { N++; if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + what + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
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
  T.cal.forEach(function (r) { if (r && r[2] && r[2] !== 'סיום') out.push([TR, r[2], '2026-10-01']); });
  return csv(out);
})();
/* השאלות בדף ג: שתיים שפורסמו בעמוד א׳, טיוטה אחת בעמוד א׳, ואחת שפורסמה בעמוד ב׳.
   המפתחות — מספרי הקטעים (נקבעים אחרי בדיקה של FLAT). בדף ד — אין שאלות. */
var QREC = null;
function q(t, c) { return { q: 'שאלת דמה ' + t, a: ['תשובה 1 ' + t, 'תשובה 2 ' + t, 'תשובה 3 ' + t, 'תשובה 4 ' + t], correct: c }; }
function sheetRoute(route) {
  var u = new URL(route.request().url()), tab = u.searchParams.get('sheet') || '';
  var body = tab === 'סימוני הדף' ? MARKS : tab === 'דפים פתוחים' ? OPENS :
    tab === 'שאלות בדף' && QREC ? csv([['מסכת', 'דף', 'נתונים'], [TR, DAF, JSON.stringify(QREC)]]) : '';
  return body ? route.fulfill({ status: 200, contentType: 'text/csv', body: body }) : route.fulfill({ status: 404, body: '' });
}
var POST_DOWN = false, POSTS = 0;
function bridge(route) {
  var req = route.request(), u = new URL(req.url()), out;
  try {
    if (req.method() === 'POST') {
      POSTS++;
      if (POST_DOWN) return route.abort();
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
function sh() { return W.priv.getSheetByName('ערב אבות ובנים'); }
function rows(name) {
  var s = W.priv.getSheetByName(name || 'ערב אבות ובנים') || W.pub.getSheetByName(name || 'ערב אבות ובנים');
  if (!s || !s.d.length) return [];
  var h = s.d[0];
  return s.d.slice(1).map(function (r) { var o = {}; h.forEach(function (k, i) { o[String(k).trim()] = r[i] === undefined ? '' : String(r[i]); }); return o; });
}
function memo(o) { var v = W.cache.m['erev:o:' + o]; return v ? JSON.parse(v.v || v) : null; }
function shot(p, name) { return SHOTS ? p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: false }) : Promise.resolve(); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function until(p, fn, arg, ms) { return p.waitForFunction(fn, arg, { timeout: ms || 20000 }); }
async function txt(p) { return p.evaluate(function () { return document.body.innerText; }); }

async function mkCtx(b, opt) {
  var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } }, opt.ctx || {}));
  await ctx.route(/script\.google(usercontent)?\.com/, bridge);
  await ctx.route(/\/api\/gs/, bridge);
  await ctx.route(/gstatic|googleapis|fonts\.g|github|_vercel/, function (r) { return r.abort(); });
  await ctx.route(/docs\.google\.com/, sheetRoute);
  if (opt.init) await ctx.addInitScript(opt.init, opt.arg || null);
  return ctx;
}
/* standalone מדומה (אפליקציה מותקנת): display-mode, ובאייפון navigator.standalone. */
function saInit(a) {
  var mm = window.matchMedia;
  window.matchMedia = function (q) {
    if (/display-mode:\s*standalone/.test(q)) return { matches: !!a.sa, media: q, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} };
    return mm.call(window, q);
  };
  if (a.ios) try { Object.defineProperty(navigator, 'standalone', { get: function () { return !!a.sa; } }); } catch (e) {}
}
var IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
var AND_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';

(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var errs = [];
  function watch(p, tag) { p.on('pageerror', function (e) { errs.push(tag + ': ' + e.message + (process.env.STK ? ' ' + e.stack : '')); }); return p; }
  try {
    /* ---- 0. מספרי הקטעים של דף ג (עמוד א׳ / ב׳) ---- */
    var c0 = await mkCtx(b, {}), p0 = watch(await c0.newPage(), 'probe');
    await p0.goto(base + '/learn?mas=' + TR + '&daf=' + encodeURIComponent(DAF) + '&erev=1&amud=1');
    await until(p0, function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && PAGE_READY; });
    var segs = await p0.evaluate(function () { return FLAT.map(function (s, i) { return { n: s.n, am: erevAm_(i) }; }); });
    var A1 = segs.filter(function (s) { return s.am === 1; }), B1 = segs.filter(function (s) { return s.am === 2; });
    ok(A1.length === 10 && B1.length === 10, 'דף ג: 10 קטעים בכל עמוד', { a: A1.length, b: B1.length });
    QREC = {};
    QREC[A1[1].n] = [{ pub: q('א1', 1), draft: null }];
    QREC[A1[4].n] = [{ pub: q('א2', 0), draft: null }, { pub: null, draft: q('טיוטה', 2) }];
    QREC[B1[2].n] = [{ pub: q('ב1', 3), draft: null }];
    await c0.close();

    /* ---- 1. ניהול: בחירה, תצוגה מקדימה, חידון, שמירה, פתיחה ---- */
    var ca = await mkCtx(b, { ctx: { viewport: { width: 1100, height: 900 } }, init: function () {
      try { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k', api: 'https://script.google.com/macros/s/X/exec' })); localStorage.setItem('df:admOk', '1'); } catch (e) {}
    } });
    var pa = watch(await ca.newPage(), 'admin');
    await pa.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await pa.waitForTimeout(2000);
    await pa.evaluate(function () {
      var d = document.createElement('div'); d.id = 'eva-body'; d.style.cssText = 'padding:12px;background:#fff;max-width:760px';
      var tour = document.getElementById('tour'); if (tour) document.body.replaceChildren(d, tour); else document.body.replaceChildren(d); admErev(d);
    });
    await until(pa, function () { return EVA.d; });
    var t1 = await txt(pa);
    ok(t1.indexOf(UI.evAdmNone) >= 0 && t1.indexOf(UI.evAdmOff) >= 0 && t1.indexOf(UI.evAdmOpen) < 0, 'ניהול: בהתחלה — לא נבחר דף, סגור, ואין כפתור פתיחה');
    /* דף בלי שאלות — אין שמירה, ומוצגת הסיבה */
    await pa.selectOption('#eva-mas', TR); await pa.selectOption('#eva-daf', DAF0);
    await pa.click('text=' + UI.evAdmPrev);
    await until(pa, function () { return EVA.pv && !EVA.pv.wait; }, null, 40000);
    t1 = await txt(pa);
    ok(t1.indexOf(UI.evAdmNoQ) >= 0 && t1.indexOf(UI.evAdmSave) < 0, 'ניהול: דף בלי חידון לעמוד א׳ — סיבה ברורה ובלי שמירה');
    await pa.selectOption('#eva-daf', DAF);
    await pa.click('text=' + UI.evAdmPrev);
    await until(pa, function () { return EVA.pv && !EVA.pv.wait; }, null, 40000);
    var pv = await pa.evaluate(function () { return EVA.pv; });
    ok(pv.ok && pv.qs.length === 2 && pv.qs[0].q.indexOf('א1') >= 0 && pv.qs[1].q.indexOf('א2') >= 0, 'ניהול: החידון = 2 השאלות שפורסמו בעמוד א׳ (בלי טיוטה ובלי עמוד ב׳)', pv.qs);
    await pa.waitForTimeout(1500);
    await shot(pa, '4-admin-preview');
    await pa.click('text=' + UI.evAdmSave);
    await until(pa, function () { return EVA.d.cfg.qs && EVA.d.cfg.qs.length === 2; });
    ok(JSON.parse(W.props.EREV_CFG).daf === DAF && !JSON.parse(W.props.EREV_CFG).on, 'השרת: נשמר דף ג, והרישום עדיין סגור');

    /* ---- 2. כבוי: אין רישום ---- */
    var cpc = await mkCtx(b, { ctx: { viewport: { width: 1280, height: 860 } } });
    var pc = watch(await cpc.newPage(), 'pc');
    await pc.goto(base + '/erev');
    await until(pc, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evClosed);
    ok(true, 'מחשב: כשהרישום סגור — הודעה, בלי דף ובלי טופס');
    await pa.click('text=' + UI.evAdmOpen);
    await until(pa, function () { return EVA.d.cfg.on === 1; });
    ok(JSON.parse(W.props.EREV_CFG).on === 1, 'ניהול: הרישום נפתח');

    /* ---- 3. מחשב: עמוד א׳ בלבד → חידון ---- */
    await pc.goto(base + '/erev');
    await until(pc, function () { var f = document.getElementById('lf'); return f && f.contentWindow.PAGE_READY && f.contentWindow.FLAT.length; }, null, 30000);
    var fr = pc.frame({ url: /learn/ });
    await pc.waitForTimeout(1200);
    await shot(pc, '0-pc-learning-amud-a');
    var st = await fr.evaluate(function () { return { idx: IDX, am: erevAm_(IDX), q: quiet(), back: getComputedStyle(document.getElementById('back')).visibility }; });
    ok(st.am === 1 && st.q && st.back === 'hidden', 'מחשב: הדף נפתח בעמוד א׳, בלי עקבות ובלי יציאה', st);
    await fr.evaluate(function () { goBack(); pickOpen(); });
    ok(pc.url().indexOf('/erev') >= 0 && (await fr.evaluate(function () { return location.search; })).indexOf('erev=1') >= 0, 'מחשב: "הקודם" בקטע הראשון ובורר הדפים — לא יוצאים מהדף');
    for (var k = 0; k < 14; k++) {
      if (await pc.evaluate(function () { return !document.body.classList.contains('lrn'); })) break;
      await pc.waitForTimeout(480);
      await fr.click('#next', { force: true }).catch(function () {});
    }
    var am2 = rows('לימוד').length + rows('חידות').length;
    t1 = await txt(pc);
    ok(t1.indexOf(UI.evQzH) >= 0 && t1.indexOf('שאלת דמה א1') >= 0 && t1.indexOf('שאלת דמה ב1') < 0 && t1.indexOf('טיוטה') < 0, 'מחשב: בסוף עמוד א׳ — החידון של עמוד א׳ (בלי עמוד ב׳)');
    ok(am2 === 0, 'מחשב: הלימוד בערב לא נרשם ב"לימוד"/"חידות"');
    await shot(pc, '1-pc-after-amud-a');
    await pc.click('text=' + UI.evQzGo);
    ok((await txt(pc)).indexOf(UI.evQzNeed) >= 0, 'מחשב: חידון חלקי — לא ממשיכים');
    await pc.click('.ev-q:nth-of-type(1) .ev-a >> nth=1');
    await pc.click('.ev-q >> nth=1 >> .ev-a >> nth=2');
    await pc.click('text=' + UI.evQzGo);
    await until(pc, function () { return !!document.getElementById('f-n'); });
    ok(true, 'מחשב: אחרי הגשת החידון — הטופס (בלי סף ציון)');

    /* ---- 4. טופס: רשת נופלת → נשאר בטופס; ניסיון חוזר → שורה אחת ---- */
    await pc.fill('#f-n', 'משפחת דמה א');
    await pc.fill('#f-p', '0500000000');
    POST_DOWN = true;
    await pc.click('#go');
    await until(pc, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evFmFail, 40000);
    ok(rows().length === 0 && !!(await pc.$('#f-n')), 'מחשב: השמירה לא אושרה — נשארים בטופס, אין QR, אין שורה');
    POST_DOWN = false;
    await pc.click('#go');
    await until(pc, function () { return !!document.querySelector('.ev-qr svg'); }, null, 30000);
    var R = rows();
    ok(R.length === 1 && R[0]['שם'] === 'משפחת דמה א' && R[0]['מצב'] === 'ממתין לשיוך' && R[0]['חידון'] === 'הוגש · 1/2', 'השרת: שורה אחת אחרי הניסיון החוזר', R);
    t1 = await txt(pc);
    ok(t1.indexOf('משפחת דמה א') < 0 && t1.indexOf('0500000000') < 0 && t1.indexOf(UI.evHelp) >= 0, 'מחשב: ה-QR בלי שם ובלי טלפון, עם "אחיאסף כאן לעזור"');
    var opA = await pc.evaluate(function () { return sessionStorage.getItem('df:erevOp'); });
    var MA = memo(opA);
    ok(MA && /^[0-9a-f]{12}$/.test(MA.t) && /^\d{6}$/.test(MA.code) && t1.indexOf(MA.code) >= 0, 'מחשב: הקוד שעל המסך = הקוד של הרישום');
    var qrHtml = await pc.evaluate(function () { return document.querySelector('.ev-qr').innerHTML; });
    var qrWant = await pc.evaluate(function (t) { var d = document.createElement('div'); d.innerHTML = QR.svg(location.origin + '/erev?t=' + t, {}); return d.innerHTML; }, MA.t);
    ok(qrHtml === qrWant, 'מחשב: ה-QR מקודד /erev?t=<אסימון> (כתובת נקייה)');
    var store = await pc.evaluate(function () { var o = {}; for (var i = 0; i < localStorage.length; i++) o[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); for (var j = 0; j < sessionStorage.length; j++) o['s:' + sessionStorage.key(j)] = sessionStorage.getItem(sessionStorage.key(j)); return JSON.stringify(o); });
    ok(store.indexOf('משפחת דמה') < 0 && store.indexOf('0500000000') < 0 && store.indexOf(MA.code) < 0, 'מחשב: אין שם/טלפון/קוד באחסון המקומי');
    await shot(pc, '2-pc-qr-after-save');
    await pc.reload();
    await until(pc, function () { return !!document.querySelector('.ev-qr svg'); }, null, 20000);
    ok((await txt(pc)).indexOf(MA.code) >= 0 && rows().length === 1, 'מחשב: רענון — אותו QR ואותו קוד, בלי רישום נוסף');

    /* ---- 5. אנדרואיד: סריקה = שיוך בלבד; appinstalled = כרטיס אחד ---- */
    var cA = await mkCtx(b, { ctx: { userAgent: AND_UA, isMobile: true, hasTouch: true }, init: saInit, arg: { sa: false } });
    var pA = watch(await cA.newPage(), 'android');
    await pA.goto(base + '/erev?t=' + MA.t);
    await until(pA, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhInstH, 20000);
    ok(new URL(pA.url()).search === '?ph=1', 'אנדרואיד: האסימון ירד מהכתובת', pA.url());
    R = rows();
    ok(R[0]['מצב'] === 'טלפון שויך' && !R[0]['כרטיס'], 'אנדרואיד: סריקה ופתיחה בדפדפן — שיוך, בלי כרטיס');
    t1 = await txt(pA);
    ok(t1.indexOf('משפחת דמה') < 0 && t1.indexOf('0500000000') < 0 && t1.indexOf(UI.evHelp) >= 0, 'אנדרואיד: בלי פרטי המשפחה בטלפון, עם שורת העזרה');
    await pA.evaluate(function () { window.dispatchEvent(new Event('appinstalled')); });
    await until(pA, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhTkH, 20000);
    R = rows();
    ok(R[0]['כרטיס'] === '1' && R[0]['אות התקנה'] === 'appinstalled', 'אנדרואיד: appinstalled → כרטיס 1');
    var amB = await pA.evaluate(function () { var a = document.querySelector('a.go'); return a ? a.getAttribute('href') : ''; });
    ok(/amud=2/.test(amB) && amB.indexOf('erev=1') < 0, 'אנדרואיד: הזמנה לעמוד ב׳', amB);
    await shot(pA, '3-phone-ticket');
    /* פתיחה חוזרת כאפליקציה (join → erev) — אותו כרטיס, לא שני */
    var cA2 = cA; await pA.evaluate(function () { var v = JSON.parse(localStorage.getItem('df:erevPh')); v.done = 0; localStorage.setItem('df:erevPh', JSON.stringify(v)); });
    var pA2 = watch(await cA2.newPage(), 'android2');
    await pA2.addInitScript(saInit, { sa: true });
    await pA2.goto(base + '/join?app=1');
    await until(pA2, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhTkH, 20000);
    ok(/\/erev\?ph=1/.test(pA2.url()) && rows()[0]['כרטיס'] === '1' && rows().filter(function (r) { return r['כרטיס']; }).length === 1, 'אנדרואיד: נפתח מהאייקון → הוחזר לערב, אותו כרטיס (בלי שני)');

    /* ---- 6. משפחה שנייה באותו מחשב ---- */
    await pc.click('text=' + UI.evNext);
    await until(pc, function () { var f = document.getElementById('lf'); return f && f.contentWindow.PAGE_READY; }, null, 30000);
    ok(!(await pc.evaluate(function () { return sessionStorage.getItem('df:erevOp'); })) && (await txt(pc)).indexOf(MA.code) < 0, 'מחשב: "למשפחה הבאה" — ניקה הכול והתחיל מעמוד א׳');
    fr = pc.frame({ url: /learn/ });
    for (k = 0; k < 14; k++) {
      if (await pc.evaluate(function () { return !document.body.classList.contains('lrn'); })) break;
      await pc.waitForTimeout(480);
      await fr.click('#next', { force: true }).catch(function () {});
    }
    var ansSel = await pc.evaluate(function () { return document.querySelectorAll('.ev-a.on').length; });
    ok(ansSel === 0, 'מחשב: החידון של המשפחה הקודמת לא נשאר');
    await pc.click('.ev-q >> nth=0 >> .ev-a >> nth=0'); await pc.click('.ev-q >> nth=1 >> .ev-a >> nth=0');
    await pc.click('text=' + UI.evQzGo);
    await pc.fill('#f-n', 'משפחת דמה ב');
    await pc.click('#go');
    await until(pc, function () { return !!document.querySelector('.ev-qr svg'); }, null, 30000);
    var MB = memo(await pc.evaluate(function () { return sessionStorage.getItem('df:erevOp'); }));
    R = rows();
    ok(R.length === 2 && R[1]['מותר ליצור קשר'] === 'לא' && R[1]['טלפון'] === '', 'משפחה ב: בלי טלפון → לא מסומן שמותר ליצור קשר');

    /* ---- 7. אייפון: ספארי (שיוך) → אפליקציה מותקנת בלי ההקשר → קוד → כרטיס ---- */
    var cI = await mkCtx(b, { ctx: { userAgent: IOS_UA, isMobile: true, hasTouch: true }, init: saInit, arg: { sa: false, ios: true } });
    var pI = watch(await cI.newPage(), 'ios-safari');
    await pI.goto(base + '/erev?t=' + MB.t);
    await until(pI, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhInstH, 20000);
    ok(rows()[1]['מצב'] === 'טלפון שויך' && !rows()[1]['כרטיס'], 'אייפון: הסריקה בספארי — שיוך בלבד');
    var cI2 = await mkCtx(b, { ctx: { userAgent: IOS_UA, isMobile: true, hasTouch: true }, init: saInit, arg: { sa: true, ios: true } });
    var pI2 = watch(await cI2.newPage(), 'ios-app');
    await pI2.goto(base + '/join?app=1');
    await until(pI2, function () { return !!document.getElementById('erev-jc'); }, null, 20000);
    ok(true, 'אייפון: באפליקציה (בלי ההקשר מספארי) — קישור להקלדת הקוד, כי הרישום פתוח');
    await pI2.click('#erev-jc');
    await until(pI2, function () { return !!document.getElementById('c-in'); }, null, 20000);
    await pI2.fill('#c-in', MB.code === '000000' ? '111111' : '000000');
    await pI2.click('#go');
    await until(pI2, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhCodeBad, 20000);
    ok(!rows()[1]['כרטיס'], 'אייפון: קוד שגוי — אין שיוך ואין כרטיס');
    await pI2.fill('#c-in', MB.code);
    await pI2.click('#go');
    await until(pI2, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhTkH, 20000);
    R = rows();
    ok(R[1]['כרטיס'] === '2' && R[1]['אות התקנה'] === 'פתיחה כאפליקציה', 'אייפון: קוד באפליקציה המותקנת → כרטיס 2', R[1]);
    ok((await txt(pI2)).indexOf('משפחת דמה') < 0, 'אייפון: בלי שם המשפחה בטלפון');
    await pI.reload();
    await until(pI, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhCodeH, 20000);
    ok(true, 'אייפון: ספארי הישן כבר אינו משויך (אין כרטיס שני משם)');

    /* ---- 8. אסימון שפג → קוד גיבוי בדפדפן; מכשיר שכבר משויך לרישום אחר ---- */
    await pc.click('text=' + UI.evNext);
    await until(pc, function () { var f = document.getElementById('lf'); return f && f.contentWindow.PAGE_READY; }, null, 30000);
    fr = pc.frame({ url: /learn/ });
    for (k = 0; k < 14; k++) {
      if (await pc.evaluate(function () { return !document.body.classList.contains('lrn'); })) break;
      await pc.waitForTimeout(480);
      await fr.click('#next', { force: true }).catch(function () {});
    }
    await pc.click('.ev-q >> nth=0 >> .ev-a >> nth=0'); await pc.click('.ev-q >> nth=1 >> .ev-a >> nth=0');
    await pc.click('text=' + UI.evQzGo);
    await pc.fill('#f-n', 'משפחת דמה ג');
    await pc.click('#go');
    await until(pc, function () { return !!document.querySelector('.ev-qr svg'); }, null, 30000);
    var MC = memo(await pc.evaluate(function () { return sessionStorage.getItem('df:erevOp'); }));
    var s = sh(), ci = s.d[0].indexOf('אסימון עד'); s.d[3][ci] = String(Date.now() - 1000);
    var pA3 = watch(await cA.newPage(), 'android-other');
    await pA3.goto(base + '/erev?t=' + MC.t);
    await until(pA3, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhExp, 20000);
    ok(true, 'אסימון שפג — הודעה והקלדת קוד');
    var cX = await mkCtx(b, { ctx: { userAgent: AND_UA, isMobile: true }, init: saInit, arg: { sa: false } });
    var pX = watch(await cX.newPage(), 'android-x');
    await pX.goto(base + '/erev?t=' + MC.t);
    await until(pX, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhExp, 20000);
    await pX.fill('#c-in', MC.code); await pX.click('#go');
    await until(pX, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhInstH, 20000);
    ok(rows()[2]['מצב'] === 'טלפון שויך' && !rows()[2]['כרטיס'], 'קוד בדפדפן רגיל — שיוך, בלי כרטיס');
    /* "סיימתי" / ביקור — אין. אישור ידני בניהול */
    await pa.evaluate(function () { evaLoad(); });
    await until(pa, function () { return EVA.d.list.length === 3 && !EVA.busy; });
    var btns = await pa.$$('text=' + UI.evAdmApprove);
    ok(btns.length === 1, 'ניהול: "לאשר" רק לרישום שכבר שויך וממתין', btns.length);
    await btns[0].click();
    await pa.waitForTimeout(300);
    await pa.click('text=' + UI.evAdmApprove).catch(function () {});
    await until(pa, function () { return EVA.d.list.filter(function (r) { return r.st === 'tk'; }).length === 3; }, null, 20000);
    R = rows();
    ok(R[2]['כרטיס'] === '3' && R[2]['אות התקנה'] === 'אישור ידני' && R[2]['אושר ע"י'] && R[2]['אושר ב'], 'ניהול: אישור ידני → כרטיס 3, נרשם מי ומתי', R[2]);
    await until(pX, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evPhTkH, 30000).catch(function () {});
    ok((await txt(pX)).indexOf(UI.evPhTkH) >= 0, 'הטלפון רואה את הכרטיס שאושר');
    t1 = await txt(pa);
    ok(t1.indexOf(C.fill ? '' : '') >= 0 && t1.indexOf('0500000000') >= 0 && t1.indexOf(UI.evAdmContact) >= 0, 'ניהול: הרשימה — טלפון ו"מותר ליצור קשר" רק למי שהשאיר');
    await shot(pa, '5-admin-list');

    /* ---- 9. סגירה: אין כתיבה; והמסלולים הרגילים כמו קודם ---- */
    await pa.evaluate(function () { evaOn(0); });
    await until(pa, function () { return EVA.d.cfg.on === 0; });
    var before = JSON.stringify(sh().d);
    var pA4 = watch(await cA.newPage(), 'android-closed');
    await pA4.goto(base + '/erev?ph=1');
    await until(pA4, function (t) { return document.body.innerText.indexOf(t) >= 0; }, UI.evClosed, 20000);
    ok(JSON.stringify(sh().d) === before, 'סגור: שום כתיבה');
    ok(['לימוד', 'חידות', 'הגרלות', 'זכאויות', 'לומדים'].every(function (t) { return !rows(t).length; }), 'לא נגענו בלימוד/חידות/הגרלות/זכאויות/לומדים');
    /* learn.html רגיל — החידה בקטע עדיין שם */
    var cn = await mkCtx(b, {}), pn = watch(await cn.newPage(), 'learn-normal');
    await pn.goto(base + '/learn?mas=' + TR + '&daf=' + encodeURIComponent(DAF) + '&hop=1');
    await until(pn, function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && Q_READY && PAGE_READY; }, null, 30000);
    var nq = await pn.evaluate(function (n) { return { q: qVisible_(n).length, quiet: quiet(), cls: document.documentElement.className.indexOf('erev') >= 0 }; }, A1[1].n);
    ok(nq.q === 1 && !nq.quiet && !nq.cls, 'learn.html רגיל: החידה בקטע כמו קודם, לא שקט', nq);
    /* join רגיל — בלי הפניה ובלי קישור */
    var cj = await mkCtx(b, { ctx: { userAgent: IOS_UA, isMobile: true }, init: saInit, arg: { sa: true, ios: true } });
    var pj = watch(await cj.newPage(), 'join-normal');
    await pj.goto(base + '/join?app=1'); await pj.waitForTimeout(2500);
    ok(/\/join/.test(pj.url()) && !(await pj.$('#erev-jc')), 'join: כשהרישום סגור — בלי הפניה ובלי קישור קוד');
  } catch (e) { console.log(e && e.stack || e); fail++; }
  var bad = errs.filter(function (x) { return !/insights|Failed to fetch|NetworkError|Load failed/.test(x); });
  ok(!bad.length, 'בלי שגיאות JS', bad);
  await b.close(); srv.close();
  console.log(N - fail + '/' + N + (fail ? ' — ' + fail + ' נכשלו' : ' — הכל עבר'));
  process.exit(fail ? 1 : 0);
})();
