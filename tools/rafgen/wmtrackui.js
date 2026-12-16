/* מעקב זכייה בלי אפליקציה במסך הרכז (בריף 15.12 · 8.99.813) — zochim.html האמיתי מול שרת מדומה.
   NODE_PATH=$(npm root -g) node tools/rafgen/wmtrackui.js · נתוני דמה בלבד, בלי רשת חיצונית. */
var http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
var chromium = require('playwright').chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var C = { console: console }; C.window = C; vm.createContext(C);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), C);
var UI = C.UI;
var TYPES = { '.html':'text/html', '.js':'application/javascript', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg' };
function serve() {
  return new Promise(function (ok) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      var f = path.join(ROOT, p === '/' ? '/index.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { ok(srv); });
  });
}
var fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
var CO = { n: 'רכז', ph: '0500000000' }, T0 = '2026-12-01T10:00:00Z';
function Wx(key, name, ex) { var o = { rid: 'R1', code: key, key: key, ic: 'givat', inst: 'גבעת', name: name, p: '', st: 'pick', co: CO, cad: 'x' }; for (var k in ex || {}) o[k] = ex[k]; return o; }
var WADM = { status: 'ok', vs: {}, list: [{ day: '30.11', wk: '9', rid: 'R1', w: [
  Wx('n1', 'פלוני א', { na: 1 }), Wx('n2', 'פלוני ב', { na: 1 }), Wx('n3', 'פלוני ג', { na: 1 }),
  Wx('n4', 'פלוני ד', { na: 1 }), Wx('n5', 'פלוני ו', { na: 1 }), Wx('n6', 'פלוני ז', { na: 1 }), Wx('n7', 'פלוני ח', { na: 1 }), Wx('a1', 'אלמוני ה')] }] };
function M(key, name, ex) { var o = { rid: 'R1', code: key, name: name, inst: 'גבעת', to: 's', ph: '0500000000', ct: 'c' + '0'.repeat(24) }; for (var k in ex || {}) o[k] = ex[k]; return o; }
var WM = { status: 'ok', none: [], list: [
  M('n1', 'פלוני א', { na: 1, st: 'p', sent: T0 }),                                  // נשלח, לא אושר → כפתור
  M('n2', 'פלוני ב', { na: 1, st: 'r', days: 7, msg: T0, ok: T0, sent: T0 }),       // תזכורת נשלחה, לא אושרה → כפתור
  M('n3', 'פלוני ג', { na: 1, st: 'r', days: 16, msg: T0, ok: T0, sent: T0, rok: T0, ap: 8 }),   // נקודת בחירה
  M('n4', 'פלוני ד', { na: 1, st: 'p' }),                                            // לא נשלח → אין כפתור
  M('n5', 'פלוני ו', { na: 1, st: 'v', vt: 1, vid: 'V5', h: 'h5', to: 'd', sent: T0 }),  // שובר מוכן, "נשלח" ישן, לא נפתח (המשך 15.12 ב')
  M('n6', 'פלוני ז', { na: 1, st: 'v', vt: 1, vid: 'V6old', h: 'h6' }),                // כרטיס ישן: בשרת כבר V6new
  M('n7', 'פלוני ח', { na: 1, st: 'v', vt: 1, vid: 'V7', h: 'h7', vwa: T0 }),          // כבר נפתח בוואטסאפ (אחרי רענון)
  M('a1', 'אלמוני ה', { st: 'p', sent: T0 })] };                                    // עם אפליקציה → אין כפתור
var CALLS = [], VIDS = [], NW = 0;
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) d = WADM; else if (/raffle=wmsg&/.test(u)) { NW++; d = WM; }
    else if (/raffle=wmok/.test(u)) {
      var kk = /[?&]k=(\d)/.exec(u)[1], vd = (/[?&]vid=([^&]*)/.exec(u) || [])[1];
      CALLS.push('wmok:' + /[?&]code=(\w+)/.exec(u)[1] + ':' + kk); VIDS.push(vd === undefined ? '-' : vd);
      d = kk === '3' ? { status: 'error' } : { status: 'ok', at: '2026-12-15T09:00:00Z' };
      var cc = /[?&]code=(\w+)/.exec(u)[1];   // השרת זוכר את האישור (לרענון)
      if (d.at) WM.list.forEach(function (o) { if (o.code === cc) o[kk === '2' ? 'rok' : 'ok'] = d.at; });
    }
    else if (/raffle=vwa/.test(u)) {
      var vv = (/[?&]vid=([^&]*)/.exec(u) || [])[1];
      CALLS.push('vwa:' + /[?&]code=(\w+)/.exec(u)[1] + ':' + (/[?&]to=(\w)/.exec(u) || [])[1] + ':' + (/[?&]h=(\w+)/.exec(u) || [])[1]); VIDS.push(vv);
      if (/[?&]s=chk/.test(u)) { CALLS[CALLS.length - 1] += ':chk'; VIDS.pop(); }
      if (!vv || vv === 'V6old') { d = { status: 'ok', out: 'stale' }; WM.list[5].vid = 'V6new'; }
      /* המשך 15.12: אימות לפני וואטסאפ — התאמה מפורשת, ורק אז הרישום */
      else if (/[?&]s=chk/.test(u)) d = { status: 'ok', ok: 1, vid: vv, to: (/[?&]to=(\w)/.exec(u) || [])[1], h: (/[?&]h=(\w+)/.exec(u) || [])[1] };
      else { d = { status: 'ok', at: '2026-12-15T09:00:00Z', vid: vv }; WM.list.forEach(function (o) { if (o.vid === vv) o.vwa = d.at; }); }
    }
    else if (/raffle=wmsgo/.test(u)) CALLS.push('wmsgo');
    return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {});
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube|wa\.me|whatsapp/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); });
  var p = await ctx.newPage();
  await p.goto(base + '/zochim?r=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  function li(nm) { return p.evaluate(function (nm) { var l = [].filter.call(document.querySelectorAll('li'), function (x) { return x.querySelector('.nm') && x.querySelector('.nm').innerText.indexOf(nm) >= 0; })[0]; return l ? { t: l.innerText, b: [].map.call(l.querySelectorAll(':scope > .cob button'), function (x) { return x.innerText; }) } : null; }, nm); }
  var L1 = await li('פלוני א'), L2 = await li('פלוני ב'), L3 = await li('פלוני ג'), L4 = await li('פלוני ד'), A1 = await li('אלמוני ה');
  ok(L1 && L1.b.indexOf(UI.wmOkBtn) >= 0, 'sent, not confirmed → confirm button', L1);
  ok(L2 && L2.b.indexOf(UI.wmOkBtn) >= 0, 'reminder sent, not confirmed → confirm button', L2);
  ok(L3 && L3.b.indexOf(UI.wmOkBtn) < 0 && L3.t.indexOf(UI.wmApDue.replace('{d}', '8')) >= 0, 'auto-pick point shown, no button', L3);
  ok(L4 && L4.b.indexOf(UI.wmOkBtn) < 0, 'not sent yet → no confirm button', L4);
  ok(A1 && A1.b.indexOf(UI.wmOkBtn) < 0 && A1.t.indexOf(UI.wmApDue.split('{d}')[0]) < 0, 'app winner → nothing new', A1);
  var L5 = await li('פלוני ו'), L7 = await li('פלוני ח'), n0 = await p.evaluate(function () { return WMN && WMN.v; });
  ok(L5 && L5.b.indexOf(UI.wmOkBtn) < 0 && n0 === 2, 'ready voucher, not opened → open task, no confirm button', [L5, n0]);
  ok(L5 && L5.t.indexOf(UI.wmToD) >= 0, 'recipient from the server (father)', L5 && L5.t);
  ok(L7 && L7.t.indexOf(UI.wmVWaAt.split('{t}')[0]) >= 0 && L7.b.length === 0, 'already opened (after reload) → "opened in WhatsApp" line, no confirm button', L7);
  ok(await p.evaluate(function () { return !!document.querySelector('a.wa.sent[onclick="return wmVGo(\'R1|n7\')"]'); }), 'opened → WhatsApp icon still there to reopen');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/wmtrack1.png', fullPage: true });
  await p.click('button[onclick="wmOk(\'R1|n1\')"]'); await p.waitForTimeout(800);
  await p.click('button[onclick="wmOk(\'R1|n2\')"]'); await p.waitForTimeout(800);
  ok(CALLS.indexOf('wmok:n1:1') >= 0 && CALLS.indexOf('wmok:n2:2') >= 0, 'confirm calls: first send / reminder (unchanged)', CALLS);
  ok(VIDS[0] === '-' && VIDS[1] === '-', 'k=1/2 without vid', VIDS);
  await p.click('a[onclick="return wmVGo(\'R1|n5\')"]'); await p.waitForTimeout(900);
  ok(CALLS.indexOf('vwa:n5:d:h5') >= 0 && VIDS[2] === 'V5', 'open → vwa with the shown voucher + recipient', [CALLS, VIDS]);
  ok(CALLS.indexOf('wmsgo') < 0 && CALLS.filter(function (x) { return /:3$/.test(x); }).length === 0, 'open → no message mark, no confirm call', CALLS);
  L5 = await li('פלוני ו');
  ok(L5 && L5.t.indexOf(UI.wmVWaAt.split('{t}')[0]) >= 0 && await p.evaluate(function () { return WMN.v; }) === 1, 'opened → "opened in WhatsApp", task closed', L5);
  /* רענון — נשאר עם החיווי */
  await p.evaluate(function () { wmLoad(); }); await p.waitForTimeout(900);
  L5 = await li('פלוני ו');
  ok(L5 && L5.t.indexOf(UI.wmVWaAt.split('{t}')[0]) >= 0 && await p.evaluate(function () { return WMN.v; }) === 1, 'after reload → still "opened in WhatsApp"', L5);
  /* פתיחה חוזרת — עוד קריאה, אותה תוצאה */
  await p.click('a[onclick="return wmVGo(\'R1|n5\')"]'); await p.waitForTimeout(900);
  ok(CALLS.filter(function (x) { return x === 'vwa:n5:d:h5'; }).length === 2 && await p.evaluate(function () { return WMN.v; }) === 1, 'reopen → same state', CALLS);
  L1 = await li('פלוני א'); L2 = await li('פלוני ב');
  ok(L1.b.indexOf(UI.wmOkBtn) < 0 && L1.t.indexOf(UI.wmOkAt.split('{t}')[0]) >= 0, 'after confirm: button gone, "confirmed" line', L1);
  ok(L2.b.indexOf(UI.wmOkBtn) < 0 && L2.t.indexOf(UI.wmOkAt.split('{t}')[0]) >= 0, 'reminder confirmed', L2);
  var nw0 = NW;
  await p.click('a[onclick="return wmVGo(\'R1|n6\')"]'); await p.waitForTimeout(1200);
  var say = await p.evaluate(function () { var e = document.querySelector('[role=status]'); return e ? e.innerText : ''; });
  var L6 = await li('פלוני ז'), v6 = await p.evaluate(function () { return WMM['R1|n6'].vid; });
  console.log('     כרטיס ישן → vwa vid=' + VIDS[VIDS.length - 1] + ' · הודעה: "' + say + '" · נטען מחדש: ' + (NW > nw0) + ' · שובר: ' + v6);
  ok(/^vwa:n6:.*:chk$/.test(CALLS[CALLS.length - 1]) && say === UI.wmVStale && NW > nw0, 'stale card → stopped at verification (no record call), refresh message + reload', [CALLS.slice(-2), say]);
  ok(L6 && L6.t.indexOf(UI.wmVWaAt.split('{t}')[0]) < 0 && v6 === 'V6new' && await p.evaluate(function () { return WMN.v; }) === 1, 'not recorded; task stays with the replacement voucher', [L6, v6]);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/wmtrack2.png', fullPage: true });
  await b.close(); srv.close();
  console.log(fails ? fails + ' FAILED' : 'הכול עבר');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
