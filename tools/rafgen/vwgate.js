/* שובר מוכן בלי אפליקציה — אימות בשרת לפני פתיחת וואטסאפ (המשך 15.12, אימות נמען ושובר).
   הקוד האמיתי משני הצדדים: index.html ("דחוף") ו-zochim.html (תצוגת הרכז) מול apps-script.gs שרץ בזיכרון (snaptest/mock.js).
   כל בקשה של הדפדפן נרשמת; וואטסאפ מדומה (לא יוצא החוצה). נתוני דמה בלבד: מזהים, טלפונים, שוברים וקישורים מומצאים.
     NODE_PATH=$(npm root -g) node tools/rafgen/vwgate.js                 — פרונט חדש + סקריפט חדש (כל התרחישים)
     FRONT=<תיקיית פרונט> GS=<apps-script.gs> MODE=newold|oldnew|oldold    — שילובי המעבר / main נקי
   קוד 1 אם בדיקה נכשלה. */
var http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
var chromium = require('playwright').chromium;
var MODE = process.env.MODE || 'newnew';
var FRONT = path.resolve(process.env.FRONT || path.join(__dirname, '..', '..'));
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
c.ghFire_ = function () { return { status: 'ok' }; };
c.UrlFetchApp.fetch = function () { throw new Error('אסור לפנות החוצה בבדיקה'); };
c.hgSoon_ = function () {};
var UIc = { console: console }; UIc.window = UIc; vm.createContext(UIc);
vm.runInContext(fs.readFileSync(path.join(FRONT, 'data.js'), 'utf8'), UIc);
var UI = UIc.UI;
var n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) fails++; console.log((cond ? 'ok   ' : 'FAIL ') + label + (cond || x === undefined ? '' : ' ' + JSON.stringify(x))); }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
function F(d) { return '050' + new Array(8).join(String(d)); }
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
var CO = { m: { givat: { n: 'רכז דמה', ph: '0508888888' } } };
c.rafCoords_ = function () { return CO; };
/* זוכים בלי אפליקציה, לכל אחד שובר מוכן. x1-x6 תלמיד (מספר משלו), x7 אבא (ההורה רשם, אותו מספר), x8 רכז (אין מספרים). */
var KIDS = [['AmX1', F(1), '', ''], ['AmX2', F(2), '', ''], ['AmX3', F(3), '', ''], ['AmX4', F(4), '', ''],
            ['AmX5', F(5), '', ''], ['AmX6', F(6), '', ''], ['AmX7', F(7), F(7), '1'], ['AmX8', '12', '', '']];
KIDS.forEach(function (k) {
  c.appendCols_('לומדים', [['מזהה', k[0]], ['שם', 'אלמוני'], ['משפחה', k[0]], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'],
    ['טלפון', k[1]], ['טלפון ההורה', k[2]], [c.PKID_COL_, k[3]]]);
});
KIDS.forEach(function (k, i) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', 'x' + (i + 1)],
    ['ישיבה', 'givat'], ['זוכה', k[0]], ['מזהי הזוכה', k[0]], ['שם הזוכה', 'דמה ' + (i + 1)], ['פורסם', ago(21)]]);
});
var rows = [];
KIDS.forEach(function (k, i) { rows.push({ t: 'ספר', p: 'book', c: 'BKCODE' + i, u: 'https://x.example/b' + i, x: '2099-03-31' }); });
['PZCODE1', 'PZCODE2'].forEach(function (cd) { rows.push({ t: 'פיצה', p: 'pizza', c: cd, u: 'https://x.example/' + cd, x: '2099-03-31' }); });
post({ action: 'vchadd', key: 'k', rows: rows });
KIDS.forEach(function (k, i) { raf({ raffle: 'vpick', id: 'co', ct: c.rafCoTok_('R1', k[0]), rid: 'R1', p: 'book' }); });

/* מזהים אישיים — אסור שיופיעו בשום בקשה חיצונית לפני התאמה */
function waN(p) { var d = String(p || '').replace(/\D/g, ''); return d.charAt(0) === '0' ? '972' + d.slice(1) : d; }
var CT = {}, PH = {};
KIDS.forEach(function (k, i) { CT['x' + (i + 1)] = c.rafCoTok_('R1', k[0]); });
function personal() {
  var L = [];
  for (var k in CT) L.push(CT[k]);
  KIDS.forEach(function (k) { if (k[1].length > 5) L.push(waN(k[1])); if (k[2]) L.push(waN(k[2])); });
  L.push(waN(CO.m.givat.ph)); L.push(waN(F(9))); L.push(waN(F(0)));
  rows.forEach(function (r) { L.push(r.c); });
  return L;
}
/* כל הגיליונות (ציבורי ופרטי), כל התאים */
function snap() {
  var out = {};
  [W.pub, W.priv].forEach(function (ss) { ss.getSheets().forEach(function (s) { out[ss.id + ':' + s.getName()] = s.d; }); });
  return JSON.stringify(out);
}
function col(code, name) { var T = c.rafRead_(); var d = c.rafById_(T, 'R1'); return T.c(c.rafLn_(T, d, code), name); }
var VWA = c.WM_VWA_COL_;
function setPh(id, ph, dad) {
  var L = c.sheet_('לומדים'), lv = L.getDataRange().getValues(), hd = lv[0];
  for (var r = 1; r < lv.length; r++) if (lv[r][hd.indexOf('מזהה')] === id) {
    if (ph !== null) L.getRange(r + 1, hd.indexOf('טלפון') + 1).setValue(ph);
    if (dad !== undefined) L.getRange(r + 1, hd.indexOf('טלפון ההורה') + 1).setValue(dad);
  }
  c.SpreadsheetApp.flush();
}
function serve() {
  var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
  return new Promise(function (okk) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      var f = path.join(FRONT, p === '/' ? '/index.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(FRONT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { okk(srv); });
  });
}
/* מה הדפדפן ביקש: כל בקשה, וכל ניווט של חלון שנפתח */
var EXT = [], CALLS = [], NET = 'ok', HOLD = null, BETWEEN = null;
function ext() { return EXT; }
function isExt(u) { return !/^http:\/\/127\.0\.0\.1|script\.google|fonts\.g|gstatic/.test(u) && u !== 'about:blank'; }
function leaks(from) { var P = personal(); return ext().slice(from).filter(function (u) { var d = decodeURIComponent(u); return P.some(function (x) { return d.indexOf(x) >= 0; }); }); }
function waReq(from) { return ext().slice(from).filter(function (u) { return /^https?:\/\/[^/]*(wa\.me|whatsapp)/.test(u); }); }
function nv(name) { return CALLS.filter(function (x) { return x === name; }).length; }

(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  async function mkCtx(init) {
    var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    ctx.on('request', function (r) { if (isExt(r.url())) EXT.push(r.url()); });
    ctx.on('page', function (pg) { pg.on('framenavigated', function (fr) { if (fr === pg.mainFrame() && isExt(fr.url())) EXT.push('nav:' + fr.url()); }); });
    await ctx.route(/script\.google(usercontent)?\.com/, async function (r) {
      var u = new URL(r.request().url()), P = {};
      u.searchParams.forEach(function (v, k) { P[k] = v; });
      if (P.raffle === 'vwa') CALLS.push('vwa:' + (P.s || '-') + ':' + P.code);
      if (NET === 'down') return r.abort('internetdisconnected');
      if (NET === 'fail' && P.raffle === 'vwa') return r.fulfill({ status: 500, body: 'x' });
      if (NET === 'err' && P.raffle === 'vwa') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'error', message: 'x' }) });
      if (HOLD && P.raffle === 'vwa') await HOLD;
      if (BETWEEN && P.raffle === 'vwa' && P.s === 'rec') { BETWEEN(); BETWEEN = null; }
      var out;
      try { out = c.doGet({ parameter: P }).t; } catch (e) { out = JSON.stringify({ status: 'error', message: String(e) }); }
      return r.fulfill({ status: 200, contentType: P.callback ? 'application/javascript' : 'application/json', body: out }).catch(function () {});
    });
    await ctx.route(/wa\.me|whatsapp/, function (r) { return r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>wa</body></html>' }); });
    await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube/, function (r) { return r.abort(); });
    await ctx.addInitScript(init);
    return ctx;
  }
  var errs = [];
  /* ---------- "דחוף" (index.html) ---------- */
  var cx1 = await mkCtx(function () { try { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k', api: 'https://script.google.com/macros/s/X/exec' })); localStorage.setItem('df:admOk', '1'); } catch (e) {} });
  var p = await cx1.newPage();
  p.on('pageerror', function (e) { errs.push('hot: ' + String(e)); });
  await p.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
  async function hotLoad() {
    await p.evaluate(function () {
      if (!document.getElementById('hot-body')) { var d = document.createElement('div'); d.id = 'hot-body'; document.body.replaceChildren(d); }
      admTab = 'hot'; vtLoad();
    });
    await p.waitForTimeout(900);
    await p.evaluate(function () { pplSet('hot-body', admHotHtml()); });
  }
  function hotRow(nm) {
    return p.evaluate(function (nm) {
      var r = [].filter.call(document.querySelectorAll('#hot-raf .need'), function (x) { return x.querySelector('b') && x.querySelector('b').innerText === nm; })[0];
      return r ? { a: [].map.call(r.querySelectorAll('a,button'), function (x) { return { t: x.innerText.trim(), h: x.getAttribute('href') || '', tg: x.getAttribute('target') || '' }; }) } : null;
    }, nm);
  }
  async function hotClick(nm, twice) {
    var loc = p.locator('#hot-raf .need').filter({ has: p.locator('b', { hasText: new RegExp('^' + nm + '$') }) }).locator('a').first();
    if (twice) await loc.dblclick(); else await loc.click();
  }
  async function said(pg) { return pg.evaluate(function () { var e = document.querySelector('[role=status]'); var t = e ? e.innerText : ''; if (typeof SAYMSG !== 'undefined' && SAYMSG && SAYMSG.el) SAYMSG.el.click(); return t; }); }
  await hotLoad();
  var allHref = await p.evaluate(function () { return [].map.call(document.querySelectorAll('#hot-body a'), function (a) { return a.getAttribute('href') || ''; }); });
  var P0 = personal(), hrefLeak = allHref.filter(function (h) { var d = decodeURIComponent(h); return P0.some(function (x) { return d.indexOf(x) >= 0; }); });

  if (MODE === 'newnew') {
    var r1 = await hotRow('דמה 1');
    ok(r1 && r1.a.length === 1 && r1.a[0].h === '#' && !r1.a[0].tg, 'hot: one button, no external href / target before verification', r1);
    ok(hrefLeak.length === 0, 'hot: no href on the screen carries a personal number, link or code', hrefLeak);
    /* 1. תקין: אימות → ניווט אחד → רישום אחד → הכרטיס יורד */
    var e0 = ext().length, s0 = snap(), k0 = CALLS.length;
    var pop = cx1.waitForEvent('page');
    await hotClick('דמה 1'); var pg1 = await pop; await p.waitForTimeout(1200);
    var w1 = waReq(e0);
    console.log('     פתיחה תקינה → קריאות: ' + CALLS.slice(k0).join(', ') + ' · ניווט: ' + w1.map(function (u) { return u.replace(/\d{6,}/, '<מספר>').replace(/ct%3D\w+|ct=\w+/, 'ct=<קישור>').slice(0, 60); }).join(' | '));
    ok(CALLS.slice(k0).join(',') === 'vwa:chk:x1,vwa:rec:x1', 'hot valid: verify first, then record — one each', CALLS.slice(k0));
    ok(w1.length === 1 && w1[0].indexOf('wa.me/' + waN(F(1)) + '?text=') >= 0 && decodeURIComponent(w1[0]).indexOf(CT.x1) >= 0 && decodeURIComponent(w1[0]).indexOf('BKCODE') < 0,
       'hot valid: exactly one WhatsApp navigation, to the verified student, choice link, no voucher code', w1);
    ok(String(col('x1', VWA)).split(' · ')[2] === 's' && !(await hotRow('דמה 1')), 'hot valid: open recorded (student), card gone after the record', col('x1', VWA));
    await pg1.close();
    /* 2. לחיצה כפולה מהירה — ניסיון אחד */
    e0 = ext().length; k0 = CALLS.length;
    pop = cx1.waitForEvent('page');
    await hotClick('דמה 2', true); await pop; await p.waitForTimeout(1500);
    ok(nv('vwa:chk:x2') === 1 && nv('vwa:rec:x2') === 1 && waReq(e0).length === 1, 'hot double click → one verify, one navigation, one record', [CALLS.slice(k0), waReq(e0).length]);
    var pages = cx1.pages(); for (var i = 1; i < pages.length; i++) await pages[i].close();
    /* 3. כשלים — אין ניווט חיצוני, לא נכתב דבר, המשימה נשארת */
    async function hotBad(label, prep, after, nm, expectMsg) {
      nm = nm || 'דמה 3';
      if (prep) await prep();
      var e1 = ext().length, s1 = snap(), k1 = CALLS.length, popped = null;
      var h = function (pg) { popped = pg; }; cx1.on('page', h);
      await hotClick(nm); await p.waitForTimeout(1300);
      if (after) await after();
      cx1.off('page', h);
      var msg = await said(p);
      var stillOpen = popped ? !popped.isClosed() : false;
      var wa = waReq(e1), lk = leaks(e1);
      console.log('     ' + label + ' → קריאות: ' + (CALLS.slice(k1).join(', ') || 'אין') + ' · ניווט לוואטסאפ: ' + wa.length + ' · דליפה: ' + lk.length + ' · חלון נשאר פתוח: ' + stillOpen + ' · הודעה: "' + msg + '"');
      ok(wa.length === 0 && lk.length === 0, label + ': no WhatsApp/personal navigation', [wa, lk]);
      ok(snap() === s1, label + ': nothing written');
      ok(!stillOpen, label + ': the empty window does not stay open');
      if (expectMsg) ok(msg === expectMsg, label + ': message', msg);
    }
    await hotBad('hot: number replaced, same role', function () { setPh('AmX3', F(9)); }, null, null, UI.wmVStale);
    await hotLoad();
    ok((await hotRow('דמה 3')) && col('x3', VWA) === '', 'hot: task still there after the stale attempt');
    await hotBad('hot: recipient role replaced (student → father)', function () { setPh('AmX3', '', F(0)); }, null, null, UI.wmVStale);
    setPh('AmX3', F(3), ''); await hotLoad();
    /* שובר הוחלף: מסמנים את השובר הנוכחי כמושך מהזוכה ומשייכים חדש (vswap של השרת) */
    var sw = raf({ raffle: 'vswap', key: 'k', rid: 'R1', code: 'x3', p: 'pizza' });
    console.log('     החלפת שובר (vswap) → ' + JSON.stringify({ status: sw.status, out: sw.out, message: sw.message }));
    await hotBad('hot: voucher replaced', null, null, null, sw.status === 'ok' ? UI.wmVStale : undefined);
    await hotLoad();
    await hotBad('hot: no permission (wrong key)', function () { return p.evaluate(function () { CFG.readKey = 'bad'; }); }, function () { return p.evaluate(function () { CFG.readKey = 'k'; }); }, null, UI.wmVWaFail);
    await hotBad('hot: popup blocked', function () { return p.evaluate(function () { window.__wo = window.open; window.open = function () { return null; }; }); },
      function () { return p.evaluate(function () { window.open = window.__wo; }); }, null, UI.wmVWaBlk);
    ok(nv('vwa:chk:x3') >= 1 && CALLS.slice(-1)[0] !== 'vwa:rec:x3', 'hot: popup blocked → not even a server call');
    NET = 'down'; await hotBad('hot: offline', null, null, null, UI.wmVWaFail); NET = 'ok';
    NET = 'fail'; await hotBad('hot: server failure (500)', null, null, null, UI.wmVWaFail); NET = 'ok';
    NET = 'err'; await hotBad('hot: server error reply', null, null, null, UI.wmVWaFail); NET = 'ok';
    var rel; HOLD = new Promise(function (r) { rel = r; });
    await hotBad('hot: window closed before the match', null, async function () { var ps = cx1.pages(); for (var j = 1; j < ps.length; j++) await ps[j].close(); rel(); HOLD = null; await p.waitForTimeout(1200); });
    /* החלפה בין האימות לרישום — ניווט אחד לנמען המאומת, אבל לא נרשם, והמשימה נשארת */
    var e2 = ext().length, s2 = snap();
    BETWEEN = function () { setPh('AmX4', F(9)); };
    pop = cx1.waitForEvent('page');
    await hotClick('דמה 4'); await pop; await p.waitForTimeout(1500);
    var m4 = await said(p);
    ok(waReq(e2).length === 1 && waReq(e2)[0].indexOf(waN(F(4))) >= 0 && col('x4', VWA) === '' && m4 === UI.wmVStale,
       'hot: replaced between verify and record → navigation only to the verified number, nothing recorded', [waReq(e2), col('x4', VWA), m4]);
    setPh('AmX4', F(4)); await hotLoad();
    ok(!!(await hotRow('דמה 4')), 'hot: that task stays');
    pages = cx1.pages(); for (i = 1; i < pages.length; i++) await pages[i].close();
    /* אבא ורכז — הנמען הנכון */
    e2 = ext().length; pop = cx1.waitForEvent('page'); await hotClick('דמה 7'); await pop; await p.waitForTimeout(1300);
    ok(waReq(e2).length === 1 && waReq(e2)[0].indexOf('wa.me/' + waN(F(7))) >= 0 && String(col('x7', VWA)).split(' · ')[2] === 'd', 'hot: father (parent-registered, same number)', waReq(e2));
    e2 = ext().length; pop = cx1.waitForEvent('page'); await hotClick('דמה 8'); await pop; await p.waitForTimeout(1300);
    ok(waReq(e2).length === 1 && waReq(e2)[0].indexOf('wa.me/' + waN(CO.m.givat.ph)) >= 0 && String(col('x8', VWA)).split(' · ')[2] === 'c', 'hot: coordinator (no numbers)', waReq(e2));
    pages = cx1.pages(); for (i = 1; i < pages.length; i++) await pages[i].close();
  } else if (MODE === 'newold') {
    var bt = await p.evaluate(function () { return [].map.call(document.querySelectorAll('#hot-raf .need'), function (r) { return r.querySelector('b').innerText + ':' + r.querySelectorAll('a,button').length; }).filter(function (t) { return /^דמה \d/.test(t); }); });
    console.log('     פרונט חדש + סקריפט ישן · "דחוף": ' + bt.join(' ') + ' · קישורים עם מזהה אישי: ' + hrefLeak.length);
    ok(hrefLeak.length === 0, 'new front + old script (hot): no href with a personal number, link or code', hrefLeak);
    ok(bt.every(function (x) { return /:0$/.test(x); }), 'new front + old script (hot): no-app voucher cards without a WhatsApp link', bt);
  } else {
    console.log('     ' + MODE + ' · "דחוף": קישורים עם מזהה אישי על המסך: ' + hrefLeak.length);
    if (MODE === 'oldnew') {
      var s3 = snap(), as = await p.locator('#hot-raf .need a').count();
      for (var q = 0; q < as; q++) { try { await p.locator('#hot-raf .need a').nth(q).click({ timeout: 1500 }); } catch (e) {} await p.waitForTimeout(400); }
      await p.waitForTimeout(800);
      ok(CALLS.filter(function (x) { return /^vwa/.test(x); }).length === 0 && KIDS.every(function (k, j) { return col('x' + (j + 1), VWA) === ''; }),
         'old front + new script (hot): every button clicked — no open recorded on the server', CALLS);
      var wm = raf({ raffle: 'wmsg', key: 'k' });
      ok(wm.n.v === KIDS.length, 'old front + new script (hot): all ready-voucher tasks still open on the server', wm.n);
      pages = cx1.pages(); for (i = 1; i < pages.length; i++) await pages[i].close();
    }
  }
  await cx1.close();

  /* ---------- מסך הזוכים, תצוגת הרכז (zochim.html) ---------- */
  var cx2 = await mkCtx(function () { try { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); } catch (e) {} });
  var z = await cx2.newPage();
  z.on('pageerror', function (e) { errs.push('zochim: ' + String(e)); });
  async function zLoad() { await z.goto(base + '/zochim?r=1', { waitUntil: 'domcontentloaded' }); await z.waitForTimeout(2500); }
  await zLoad();
  function zA(code) { return z.locator('a[onclick*="R1|' + code + '\'"]').filter({ has: z.locator('svg') }).first(); }
  function zLi(code) { return z.evaluate(function (code) { var a = document.querySelector('a[onclick*="R1|' + code + '\'"]'); var l = a && a.closest('li'); return l ? l.innerText : ''; }, code); }
  var zh = await z.evaluate(function () { return [].map.call(document.querySelectorAll('a'), function (a) { return a.getAttribute('href') || ''; }); });
  var P1 = personal(), zLeak = zh.filter(function (h) { var d = decodeURIComponent(h); return P1.some(function (x) { return d.indexOf(x) >= 0; }); });
  if (MODE === 'newnew') {
    /* כאן x5, x6 פתוחים; x3 עם שובר שהוחלף; x4 פתוח */
    var a5 = await z.evaluate(function () { var a = document.querySelector('a[onclick*="wmVGo(\'R1|x5\')"]'); return a ? { h: a.getAttribute('href'), tg: a.getAttribute('target') || '' } : null; });
    ok(a5 && a5.h === '#' && !a5.tg, 'zochim: WhatsApp icon without external href / target before verification', a5);
    ok(zLeak.length === 0, 'zochim: no href on the screen carries a ready-voucher personal number, link or code', zLeak);
    var f0 = ext().length, c0 = CALLS.length, pop2 = cx2.waitForEvent('page');
    await zA('x5').click(); await pop2; await z.waitForTimeout(1500);
    var w5 = waReq(f0);
    ok(CALLS.slice(c0).join(',') === 'vwa:chk:x5,vwa:rec:x5' && w5.length === 1 && w5[0].indexOf('wa.me/' + waN(F(5))) >= 0 && decodeURIComponent(w5[0]).indexOf(CT.x5) >= 0,
       'zochim valid: verify → one navigation to the verified student → one record', [CALLS.slice(c0), w5]);
    var t5 = await zLi('x5'), at5 = String(col('x5', VWA));
    ok(t5.indexOf(UI.wmVWaAt.split('{t}')[0]) >= 0 && at5.split(' · ')[2] === 's', 'zochim valid: "opened in WhatsApp" shown after the record', t5);
    var pz = cx2.pages(); for (var j2 = 1; j2 < pz.length; j2++) await pz[j2].close();
    /* פתיחה חוזרת אחרי רענון — אימות עדכני, אותו רישום */
    await zLoad();
    ok((await zLi('x5')).indexOf(UI.wmVWaAt.split('{t}')[0]) >= 0, 'zochim: after reload still "opened in WhatsApp"');
    f0 = ext().length; c0 = CALLS.length; pop2 = cx2.waitForEvent('page');
    await zA('x5').click(); await pop2; await z.waitForTimeout(1500);
    ok(CALLS.slice(c0).join(',') === 'vwa:chk:x5,vwa:rec:x5' && waReq(f0).length === 1 && String(col('x5', VWA)) === at5, 'zochim reopen after reload → verified again, no second record', [CALLS.slice(c0), col('x5', VWA)]);
    pz = cx2.pages(); for (j2 = 1; j2 < pz.length; j2++) await pz[j2].close();
    /* פתיחה חוזרת אחרי שהמספר התחלף — לא נפתח */
    setPh('AmX5', F(0));
    var s5 = snap(); f0 = ext().length;
    await zA('x5').click(); await z.waitForTimeout(1500);
    ok(waReq(f0).length === 0 && leaks(f0).length === 0 && snap() === s5, 'zochim reopen after the number changed → no navigation, nothing written', waReq(f0));
    setPh('AmX5', F(5)); await zLoad();
    /* לחיצה כפולה */
    f0 = ext().length; c0 = CALLS.length; pop2 = cx2.waitForEvent('page');
    await zA('x6').dblclick(); await pop2; await z.waitForTimeout(1500);
    ok(nv('vwa:chk:x6') === 1 && nv('vwa:rec:x6') === 1 && waReq(f0).length === 1, 'zochim double click → one verify, one navigation, one record', CALLS.slice(c0));
    pz = cx2.pages(); for (j2 = 1; j2 < pz.length; j2++) await pz[j2].close();
    async function zBad(label, prep, after, expectMsg) {
      if (prep) await prep();
      var e1 = ext().length, s1 = snap(), popped = null, h = function (pg) { popped = pg; };
      cx2.on('page', h);
      await zA('x4').click(); await z.waitForTimeout(1300);
      if (after) await after();
      cx2.off('page', h);
      var msg = await said(z), wa = waReq(e1), lk = leaks(e1);
      console.log('     zochim · ' + label + ' → ניווט לוואטסאפ: ' + wa.length + ' · דליפה: ' + lk.length + ' · הודעה: "' + msg + '"');
      ok(wa.length === 0 && lk.length === 0 && snap() === s1 && !(popped && !popped.isClosed()), 'zochim ' + label + ': no navigation, nothing written, window not left open', [wa, lk]);
      if (expectMsg) ok(msg === expectMsg, 'zochim ' + label + ': message', msg);
    }
    await zBad('number replaced, same role', function () { setPh('AmX4', F(9)); }, null, UI.wmVStale);
    setPh('AmX4', F(4)); await zLoad();
    await zBad('role replaced', function () { setPh('AmX4', '', F(0)); }, null, UI.wmVStale);
    setPh('AmX4', F(4), ''); await zLoad();
    await zBad('no permission', function () { return z.evaluate(function () { KEY = 'bad'; }); }, function () { return z.evaluate(function () { KEY = 'k'; }); }, UI.wmVWaFail);
    await zBad('popup blocked', function () { return z.evaluate(function () { window.__wo = window.open; window.open = function () { return null; }; }); },
      function () { return z.evaluate(function () { window.open = window.__wo; }); }, UI.wmVWaBlk);
    NET = 'down'; await zBad('offline', null, null, UI.wmVWaFail); NET = 'ok';
    NET = 'fail'; await zBad('server failure (500)', null, null, UI.wmVWaFail); NET = 'ok';
    NET = 'err'; await zBad('server error reply', null, null, UI.wmVWaFail); NET = 'ok';
    var rel2; HOLD = new Promise(function (r) { rel2 = r; });
    await zBad('window closed before the match', null, async function () { var ps = cx2.pages(); for (var j = 1; j < ps.length; j++) await ps[j].close(); rel2(); HOLD = null; await z.waitForTimeout(1200); });
    ok(col('x4', VWA) === '' && raf({ raffle: 'wmsg', key: 'k' }).list.filter(function (o) { return o.code === 'x4' && o.vt && !o.vwa; }).length === 1,
       'zochim: after all failures the x4 task is still open and unrecorded');
  } else if (MODE === 'newold') {
    var zb = await z.evaluate(function () { return [].map.call(document.querySelectorAll('li'), function (l) { var nm = l.querySelector('.nm'); return nm ? nm.innerText + ':' + l.querySelectorAll('a.wa.ic').length : ''; }).filter(Boolean); });
    console.log('     פרונט חדש + סקריפט ישן · זוכים: ' + zb.join(' ') + ' · קישורים עם מזהה אישי: ' + zLeak.length);
    ok(zLeak.length === 0, 'new front + old script (zochim): no href with a personal number, link or code', zLeak);
    ok(CALLS.filter(function (x) { return /^vwa/.test(x); }).length === 0, 'new front + old script: no open call at all');
  } else {
    console.log('     ' + MODE + ' · זוכים: קישורים עם מזהה אישי על המסך: ' + zLeak.length);
    if (MODE === 'oldnew') {
      var as2 = await z.locator('li a.wa').count();
      for (var q2 = 0; q2 < as2; q2++) { try { await z.locator('li a.wa').nth(q2).click({ timeout: 1500 }); } catch (e) {} await z.waitForTimeout(400); }
      await z.waitForTimeout(1500);
      ok(KIDS.every(function (k, j) { return col('x' + (j + 1), VWA) === ''; }), 'old front + new script (zochim): every icon clicked — no open recorded');
      var wm2 = raf({ raffle: 'wmsg', key: 'k' });
      ok(wm2.n.v === KIDS.length, 'old front + new script (zochim): all ready-voucher tasks still open', wm2.n);
    }
  }
  ok(!errs.length, 'no page errors', errs);
  await b.close(); srv.close();
  console.log(MODE + ': ' + (fails ? fails + '/' + n + ' FAILED' : 'all ' + n + ' passed'));
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
