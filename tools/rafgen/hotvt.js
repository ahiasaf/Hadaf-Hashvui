/* "דחוף" (המשך 15.12 · 8.99.817 — שובר מוכן: כפתור וואטסאפ אחד במקום "יצאה ✓") — index.html האמיתי מול שרת מדומה: שוברים לשליחה בלי אפליקציה, הגרלת שולחנות לפי שבוע.
   NODE_PATH=$(npm root -g) node tools/rafgen/hotvt.js · נתוני דמה בלבד, בלי רשת חיצונית. SHOT=<קובץ> — צילום. */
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
var CO = { n: 'רכז', ph: '0500000000' };
function Wx(key, name, ex) { var o = { rid: 'R11', code: key, key: key, ic: 'givat', inst: 'גבעת', name: name, p: 'book', st: 'soon', co: CO, ph: CO.ph, first: 'א' }; for (var k in ex || {}) o[k] = ex[k]; return o; }
function Q(to, ph, h) { return { to: to, ph: ph, h: h, ct: 'CT' + h, first: 'א', co: CO, vwa: '' }; }
function Vx(id, ex) { var v = { id: id, p: 'book', c: 'BK-' + id, u: 'https://x.example/' + id, x: '2099-03-31', st: 'in', sn: '', snt: '' }; for (var k in ex || {}) v[k] = ex[k]; return v; }
var WADM = { status: 'ok', vs: {}, dup: [], hg: {}, list: [
  { day: '13.12', wk: '11', rid: 'R11', w: [
    Wx('n1', 'דמה נצפה', { na: 1, vq: 1, vw2: Q('s', '0501111111', 'h1'), v: Vx('V1', { sn: '2026-12-14T10:00:00Z' }) }),   // נצפה מקישור → נשאר
    Wx('n2', 'דמה הועתק', { na: 1, vq: 1, vw2: Q('d', '0502222222', 'h2'), v: Vx('V2', { snt: '2026-12-14T10:00:00Z' }) }), // "נשלח" ישן → נשאר
    Wx('n3', 'דמה נפתח', { na: 1, vq: 0, vw2: Q('s', '0503333333', 'h3'), v: Vx('V3') }),                                    // נפתח בוואטסאפ → יורד
    Wx('n4', 'דמה נמסר', { na: 1, vq: 0, st: 'dlv', v: Vx('V4') }),                               // נמסר → יורד
    Wx('n5', 'דמה הוחלף', { na: 1, vq: 1, vw2: Q('c', '', 'h5'), v: Vx('V5old', { snt: '2026-12-14T10:00:00Z' }) }),       // כרטיס ישן: בשרת כבר V5new
    Wx('n6', 'דמה נכשל', { na: 1, vq: 1, vw2: Q('s', '0506666666', 'h6'), v: Vx('V6') }),          // הרישום נכשל / סקריפט ישן
    Wx('n7', 'דמה אין נמען', { na: 1, vq: 1, vw2: Q('n', '', 'h7'), v: Vx('V7') }),               // אין נמען
    Wx('a1', 'דמה אפליקציה', { v: Vx('A1') })] },                                                // עם אפליקציה — כמו קודם
  { day: '6.12', wk: '10', rid: 'R10', w: [
    Wx('a2', 'דמה שבוע קודם', { rid: 'R10', v: Vx('A2') })] }] };
var OK11 = Date.parse('2026-12-21T09:00:00Z'), OK10 = Date.parse('2026-12-08T09:00:00Z');
function P(f) { return { f: f, l: 'דמה', i: 'givat', n: 'גבעת', id: 'D' + f }; }
function Tb(k, f, ex) { var m = { k: k, st: 'אושר', sel: { by: P(f), f: [P('ב' + k), P('ג' + k), P('ד' + k)] }, okAt: OK10, wk: '', day: '', code: '' }; for (var q in ex || {}) m[q] = ex[q]; return m; }
var CHA_D = { status: 'ok', ms: [
  Tb(1, 'שולחןא', { okAt: OK11, wk: 11, day: '13.12' }),     // הגרלה 13.12, אושר 21.12 (שבוע 12) — נשאר בשבוע 11
  Tb(2, 'שולחןב', { okAt: OK10 + 3600e3, wk: 11, day: '13.12' }),
  Tb(3, 'שולחןג', { okAt: OK10, wk: 10, day: '6.12', st: 'נמסר' }),
  Tb(4, 'שולחןד', { okAt: OK10 })] };                         // אין שבוע — התצוגה הקודמת
var CALLS = [], VIDS = [], NW = 0, OKAT = '2026-12-15T09:00:00Z';
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var u = r.request().url(), m = /[?&](?:callback|cb)=(\w+)/.exec(u), d = { status: 'ok' };
    if (/raffle=wadm/.test(u)) { NW++; d = WADM; }
    else if (/challenge=adm/.test(u)) d = CHA_D;
    else if (/raffle=vsent/.test(u)) { CALLS.push('vsent:' + /[?&]vid=(\w+)/.exec(u)[1]); d = { status: 'ok', snt: '2026-12-15T08:00:00Z' }; }
    else if (/raffle=wmok/.test(u)) CALLS.push('wmok');
    else if (/raffle=vwa/.test(u)) {
      var vd = (/[?&]vid=([^&]*)/.exec(u) || [])[1] || '', cd = /[?&]code=(\w+)/.exec(u)[1];
      CALLS.push('vwa:' + cd + ':' + (/[?&]to=(\w)/.exec(u) || [])[1] + ':' + (/[?&]h=(\w+)/.exec(u) || [])[1]); if (!/[?&]s=chk/.test(u)) VIDS.push(vd);
      /* השרת רושם רק את השובר והנמען הנוכחיים: n5 הוחלף ל-V5new · n6 — סקריפט ישן (בלי מועד), ואז שגיאה */
      var st = (/[?&]s=(\w+)/.exec(u) || [])[1] || '';
      CALLS[CALLS.length - 1] += st === 'chk' ? ':chk' : '';
      if (!vd || vd === 'V5old') { d = { status: 'ok', out: 'stale' }; WADM.list[0].w[4].v = Vx('V5new', { snt: '2026-12-15T08:00:00Z' }); }
      /* המשך 15.12: אימות לפני וואטסאפ — התאמה מפורשת, ורק אז הרישום */
      else if (st === 'chk') d = { status: 'ok', ok: 1, vid: vd, to: (/[?&]to=(\w)/.exec(u) || [])[1], h: (/[?&]h=(\w+)/.exec(u) || [])[1] };
      else if (cd === 'n6') d = VIDS.filter(function (x) { return x === 'V6'; }).length === 1 ? { status: 'ok' } : { status: 'error', message: 'x' };
      else d = { status: 'ok', at: OKAT, vid: vd };
    }
    var go = function () { return r.fulfill({ status: 200, contentType: m ? 'application/javascript' : 'application/json', body: m ? m[1] + '(' + JSON.stringify(d) + ')' : JSON.stringify(d) }).catch(function () {}); };
    /* הרישום מתעכב מעט — כדי לראות שהכרטיס לא יורד לפני תשובת השרת */
    if (/raffle=vwa/.test(u)) return new Promise(function (ok) { setTimeout(function () { ok(go()); }, 400); });
    return go();
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google|youtube|wa\.me|whatsapp/, function (r) { return r.abort(); });
  await ctx.addInitScript(function () { try { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k', api: 'https://script.google.com/macros/s/X/exec' })); localStorage.setItem('df:admOk', '1'); } catch (e) {} });
  var p = await ctx.newPage();
  var errs = []; p.on('pageerror', function (e) { errs.push(String(e.stack || e)); });
  await p.goto(base + '/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
  await p.evaluate(function () {
    var d = document.createElement('div'); d.id = 'hot-body'; d.style.cssText = 'padding:12px;background:#fff';
    var tour = document.getElementById('tour');
    document.body.replaceChildren(d, tour);
    admTab = 'hot'; CHA.test = false; vtLoad(); chaHotLoad();
  });
  await p.waitForTimeout(1500);
  await p.evaluate(function () { pplSet('hot-body', admHotHtml()); });
  function cards(sel) { return p.evaluate(function (sel) { var r = document.querySelector(sel); return r ? [].map.call(r.querySelectorAll('.adm-card'), function (c) { return { h: (c.querySelector('h4') || {}).innerText || '', t: c.innerText, b: [].map.call(c.querySelectorAll('button,a'), function (x) { return x.innerText.trim(); }) }; }) : null; }, sel); }
  var R = await cards('#hot-wks'), raf = (R || []).map(function (c) { return c.t; }).join('\n');
  var H11 = await p.evaluate(function () { return hotWkTtl(11, '13.12'); }), H10 = await p.evaluate(function () { return hotWkTtl(10, '6.12'); });
  /* 23.12: לפי שבועות ולא לפי מבצע — כרטיס לשבוע 10, לשבוע 11, ולשולחן בלי שבוע */
  ok(R && R.length === 3 && R[0].h === H10 && R[1].h === H11, 'one card per week, oldest first, no campaign split', R && R.map(function (c) { return c.h; }));
  ok(H10 === UI.hotWkT.replace('{p}', 'וישב').replace('{d}', "ט'") && H11 === UI.hotWkT.replace('{p}', 'מקץ · חנוכה').replace(' · דף {d}', '').replace('{d}', '') || H11 === UI.hotWkTp.replace('{p}', 'מקץ · חנוכה'), 'heading = parsha and daf of the learning week', [H10, H11]);
  ok(!(await p.evaluate(function () { return document.querySelector('#hot-raf,#hot-tbl') ? 1 : 0; })) && raf.indexOf('הגרלת שולחנות') < 0 && raf.indexOf('הגרלה רגילה') < 0, 'no campaign headers');
  ok(R && R[0].t.indexOf(UI.hotAgo2) >= 0 && R[0].t.indexOf('דמה שבוע קודם') >= 0 && R[0].t.indexOf('שולחןג') >= 0, 'week 10: two weeks ago, its voucher and its table together');
  ok(R && R[1].t.indexOf(UI.hotAgo1) >= 0 && R[1].t.indexOf('שולחןא') >= 0 && R[1].t.indexOf('שולחןב') >= 0, 'week 11: last week, both tables inside (incl. one approved 21.12)');
  ok(R && R[0].t.indexOf(UI.hotAdTaskT.replace('{t}', '6.12')) >= 0 && R[1].t.indexOf(UI.hotAdTaskT.replace('{t}', '13.12')) >= 0, 'both published weeks still have poster tasks, with publication date');
  ok(await p.evaluate(function () { return hotAgoTx(4, 12) === fill(UI.hotAgoN, { n: 8 }) && hotAgoTx(12, 12) === '' && hotAgoTx(11, 12) === UI.hotAgo1; }), 'age: 8 weeks, this week, last week');
  ok(raf.indexOf('דמה נצפה') >= 0, 'no-app: viewed from shared link → card stays');
  ok(raf.indexOf('דמה הועתק') >= 0, 'no-app: old "sent" mark without an open → card stays');
  ok(raf.indexOf('דמה נפתח') < 0 && raf.indexOf('דמה נמסר') < 0, 'opened in WhatsApp / delivered → not shown');
  ok(raf.indexOf('דמה אפליקציה') >= 0, 'app winner card as before');
  var row = function (nm) { return p.evaluate(function (nm) { var r = [].filter.call(document.querySelectorAll('#hot-wks .need'), function (x) { return x.innerText.indexOf(nm) >= 0; })[0]; return r ? { t: r.innerText, b: [].map.call(r.querySelectorAll('button,a'), function (x) { return x.innerText.trim(); }), h: [].map.call(r.querySelectorAll('a'), function (x) { return x.getAttribute('href'); }) } : null; }, nm); };
  var r1 = await row('דמה נצפה'), r2 = await row('דמה הועתק'), r5 = await row('דמה הוחלף'), r7 = await row('דמה אין נמען'), ra = await row('דמה אפליקציה');
  ok(r1 && r1.b.length === 1 && r1.b.indexOf(UI.wmOkBtn) < 0 && r1.b[0].indexOf(UI.wmToS) >= 0, 'no-app: exactly one button (WhatsApp, to the student), no confirm button', r1);
  ok(r1 && r1.h[0] === '#', 'no number / text in the href before verification', r1 && r1.h);
  var u1 = await p.evaluate(function () { return vtWqUrl(vtFind('V1')); });
  ok(u1.indexOf('wa.me/972501111111?') >= 0, 'student number (after verification)', u1);
  var tx1 = decodeURIComponent(u1.split('text=')[1] || '');
  ok(tx1.indexOf('hagrala?ct=CTh1') >= 0 && tx1.indexOf('BK-V1') < 0, 'message = the verified choice link, no voucher code', tx1);
  ok(r2 && r2.b.length === 1 && r2.b[0].indexOf(UI.wmToD) >= 0 && r2.h[0] === '#' &&
     (await p.evaluate(function () { return vtWqUrl(vtFind('V2')); })).indexOf('wa.me/972502222222?') >= 0, 'to the father', r2);
  ok(r5 && r5.b[0].indexOf(CO.n) >= 0 && r5.h[0] === '#', 'to the coordinator', r5);
  ok(r7 && r7.b.length === 0 && r7.t.indexOf(UI.wmNoneH) >= 0, 'no recipient → no button, explained', r7);
  ok(ra && ra.b.indexOf(UI.wmOkBtn) < 0, 'app winner → no new button', ra);
  var n0 = await p.evaluate(function () { return VT.send.length; });
  /* העתקה / צפייה — אינן פתיחה: אין קריאת vwa ואין vsent לשובר בלי אפליקציה */
  await p.evaluate(function () { vtCpTx('V1'); vtCpPh('V1'); });
  await p.waitForTimeout(500);
  ok(await row('דמה נצפה') && CALLS.filter(function (x) { return /^vwa|^vsent:V1/.test(x); }).length === 0, 'copy → still there, nothing recorded', CALLS);
  /* פתיחה — הכרטיס יורד רק אחרי שהשרת החזיר מועד לאותו שובר */
  await p.evaluate(function () { window.__pend = null; });
  await p.click('#hot-wks .need:has-text("דמה נצפה") a');
  ok(await row('דמה נצפה'), 'right after the click (before the server answered) → still there');
  await p.waitForTimeout(900);
  ok(!(await row('דמה נצפה')) && CALLS.indexOf('vwa:n1:s:h1:chk') >= 0 && CALLS.indexOf('vwa:n1:s:h1') > CALLS.indexOf('vwa:n1:s:h1:chk') && VIDS[0] === 'V1', 'open → verify, then vwa for this voucher + recipient, card gone', CALLS);
  ok(await p.evaluate(function () { return VT.send.length; }) === n0 - 1, 'counter -1');
  ok(CALLS.filter(function (x) { return /^vsent|^wmok/.test(x); }).length === 0, 'open → no "sent", no confirmation call', CALLS);
  /* לחיצה כפולה מהירה — קריאה אחת */
  await p.locator('#hot-wks .need:has-text("דמה הועתק") a').dblclick();
  await p.waitForTimeout(900);
  ok(!(await row('דמה הועתק')) && CALLS.filter(function (x) { return x === 'vwa:n2:d:h2'; }).length === 1, 'double click → one call, gone', CALLS);
  /* סקריפט ישן (תשובה בלי מועד) ואז כשל — נשאר, עם הודעה מדויקת */
  await p.click('#hot-wks .need:has-text("דמה נכשל") a');
  await p.waitForTimeout(900);
  var sayF = await p.evaluate(function () { var e = document.querySelector('[role=status]'); return e ? e.innerText : ''; });
  ok(await row('דמה נכשל') && sayF === UI.wmVWaFail, 'old script (no time) → stays, "not recorded" message', sayF);
  await p.click('#hot-wks .need:has-text("דמה נכשל") a');
  await p.waitForTimeout(900);
  ok(await row('דמה נכשל'), 'server error → stays');
  /* כרטיס ישן — השובר הוחלף בשרת: לא נרשם, הודעת רענון, טעינה מחדש, הכרטיס (עם השובר החדש) נשאר */
  var nw0 = NW;
  await p.click('#hot-wks .need:has-text("דמה הוחלף") a');
  await p.waitForTimeout(1500);
  var say = await p.evaluate(function () { var e = document.querySelector('[role=status]'); return e ? e.innerText : ''; });
  await p.evaluate(function () { pplSet('hot-body', admHotHtml()); });
  r5 = await row('דמה הוחלף'); var v5 = await p.evaluate(function () { var x = vtFind('V5new'); return x ? x.v.id : ''; });
  console.log('     כרטיס ישן → vwa vid=' + VIDS[VIDS.length - 1] + ' · הודעה: "' + say + '" · נטען מחדש: ' + (NW > nw0) + ' · שובר בכרטיס: ' + v5);
  ok(/^vwa:n5:c:h5:chk$/.test(CALLS[CALLS.length - 1]) && say === UI.wmVStale && NW > nw0, 'stale card → stopped at verification (no record call), refresh message + reload', [CALLS.slice(-2), say, NW]);
  ok(r5 && v5 === 'V5new' && r5.b.length === 1, 'task stays, now with the replacement voucher', [r5, v5]);
  /* עם אפליקציה — וואטסאפ מוריד, כמו קודם */
  await p.evaluate(function () { vtWa('A1'); });
  await p.waitForTimeout(700);
  ok(!(await row('דמה אפליקציה')) && CALLS.indexOf('vsent:A1') >= 0, 'app: WhatsApp → leaves (as before)');

  /* הגרלת שולחנות — בתוך השבוע */
  var TB = await cards('#hot-wks');
  ok(TB && TB[1].t.indexOf(UI.hotTblAdTask) >= 0 && TB[0].t.indexOf(UI.hotTblAdTask) >= 0, 'older delivered table keeps its unfinished poster in its draw week');
  var of4 = UI.hotTblOf.replace('{g}', 'שולחןד').replace('{t}', new Date(OK10).getDate() + '.' + (new Date(OK10).getMonth() + 1));
  ok(TB && TB[2].t.indexOf(of4) >= 0, 'no week → its own card at the end', TB && TB[2].t);
  var of1 = UI.hotTblOf.replace('{g}', 'שולחןא').replace('{t}', '21.12');
  ok(TB && TB[1].t.indexOf(of1) >= 0, 'later approval date still shown on the table line', of1);
  ok(!errs.length, 'no page errors', errs);
  await p.evaluate(function () { if (SAYMSG) SAYMSG.el.click(); pplSet('hot-body', admHotHtml()); window.scrollTo(0, 0); });
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: true });

  const week10 = p.locator('#hot-wks button.on[data-week="10"]');
  const week11 = p.locator('#hot-wks button.on[data-week="11"]');
  const table3 = p.locator('#hot-wks button.on[data-table="3"]');
  const table2 = p.locator('#hot-wks button.on[data-table="2"]');
  const preview = p.locator('#adv');
  const close = preview.locator('button.adv-x');
  await table3.click();
  await preview.waitFor({ state: 'visible' });
  ok(await p.evaluate(function () { return AD_CUR.name === 'chaver-3.png' && !hotIsDone('tb3'); }), 'opening the older table poster does not mark it done');
  if (process.env.POSTER_SHOT) await preview.screenshot({ path: process.env.POSTER_SHOT });
  await close.click();
  ok(await table3.count() === 1, 'closing preview keeps the table poster task');

  await p.evaluate(function () {
    window.origDrawForTest = adDraw;
    adDraw = function () { throw new Error('synthetic canvas failure'); };
  });
  await table3.click();
  await p.getByRole('status').filter({ hasText: UI.adFail }).waitFor({ state: 'visible' });
  ok(await table3.count() === 1 && !await preview.isVisible(), 'poster generation failure keeps the table poster task');
  await p.evaluate(function () {
    adDraw = window.origDrawForTest;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return true; } });
    Object.defineProperty(navigator, 'share', { configurable: true, value: function () { return Promise.reject(new DOMException('cancel', 'AbortError')); } });
  });
  await table3.click();
  await preview.waitFor({ state: 'visible' });
  await p.waitForFunction(function () { return AD_CUR && AD_CUR.blob; });
  await preview.getByRole('button', { name: UI.adSend, exact: true }).click();
  ok(await table3.count() === 1, 'canceling native sharing keeps the task');
  const saving = p.waitForEvent('download');
  await preview.getByRole('button', { name: UI.adSave, exact: true }).click();
  const image = await saving;
  const download = await image.path();
  ok(image.suggestedFilename() === 'chaver-3.png' && fs.readFileSync(download).subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), 'save exports the correct older table as a PNG');
  await table3.waitFor({ state:'detached' });
  ok(await table2.count() === 1 && await p.evaluate(function () { return hotIsDone('tb3') && !hotIsDone('tb2'); }), 'save clears only this table poster, not another table');
  await close.click();

  await week10.click();
  await preview.waitFor({ state: 'visible' });
  ok(await p.evaluate(function () { return AD_CUR.name === 'zochim-10.png' && !hotIsDone('ad10'); }), 'older week opens its own aggregate poster without completing it');
  await close.click();
  ok(await week10.count() === 1 && await week11.count() === 1, 'close keeps both week tasks');
  await p.locator('#hot-wks button:not(.on)[data-week="10"]').click();
  ok(await week10.count() === 0 && await week11.count() === 1, 'explicit done clears only the selected week');
  await p.evaluate(function () { LNow_ = function () { return new Date('2026-12-20T12:00:00'); }; pplSet('hot-body', admHotHtml()); });
  await p.evaluate(function () { LNow_ = function () { return new Date('2026-12-27T12:00:00'); }; pplSet('hot-body', admHotHtml()); });
  ok((await week11.locator('xpath=ancestor::div[contains(@class,"adm-card")]').innerText()).includes(UI.hotAgo2), 'calendar rollover: a week later the same week reads two weeks');
  ok(await p.evaluate(function () { return JSON.parse(localStorage.getItem('df:hotDone')).sort().join(',') === 'ad10,tb3'; }), 'completion is stored only for the two completed tasks on this device');
  ok(!errs.length, 'no poster-flow page errors', errs);
  await b.close(); srv.close();
  console.log(fails ? 'נכשלו ' + fails : 'הכול עבר');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
