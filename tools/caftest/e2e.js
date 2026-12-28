// שוברי קפיטריה (8.99.821) — כל המעגל בדפדפן מול apps-script.gs בזיכרון, על נתונים בדויים:
// סימון בעמדה (הקוד האמיתי) → כרטיס התלמיד (join) → הקופה (kupa) → הנהלת החשבונות (ניהול).
// NODE_PATH=$(npm root -g) SHOT=<תיקייה> node tools/caftest/e2e.js → קוד 1 אם נכשל. שמות מומצאים, בלי טלפונים.
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0, SHOT = process.env.SHOT || '';
function ok(cond, label, x) { n++; console.log((cond ? 'ok   ' : 'FAIL ') + label + (cond || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!cond) fails++; }
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' :
        /\.jpg$/.test(f) ? 'image/jpeg' : /\.png$/.test(f) ? 'image/png' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
var W = M.makeWorld(), c = W.ctx, GETS = [];
async function page(b, port, url, opt) {
  opt = opt || {};
  var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, pw.devices['iPhone 13']));
  await ctx.route(/script\.google\.com/, async function (rt) {
    var rq = rt.request(), u = new URL(rq.url()), out;
    if (rq.method() === 'POST') out = c.doPost({ postData: { contents: rq.postData() }, parameter: {} }).t;
    else {
      var P = {}; u.searchParams.forEach(function (v, k) { P[k] = v; });
      if (P.caf) GETS.push(P.caf);
      /* רשת איטית בקופה: הרכישה נרשמת, אבל התשובה לא מגיעה (opt.dropBuy) — הדפדפן מנסה שוב. */
      out = c.doGet({ parameter: P }).t;
      if (P.caf === 'buy' && opt.dropBuy && opt.dropBuy-- > 0) return rt.abort();
    }
    rt.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: out });
  });
  await ctx.route(/\/api\/|fonts\.googleapis|gstatic|docs\.google/, function (rt) { rt.abort(); });
  if (opt.me) await ctx.addInitScript('localStorage.setItem("df:me", ' + JSON.stringify(JSON.stringify(opt.me)) + ')');
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { console.log('PAGEERR', e.message); fails++; });
  await p.goto('http://localhost:' + port + url);
  return p;
}
function shot(p, name, full) { return SHOT ? p.screenshot({ path: SHOT + '/' + name + '.png', fullPage: !!full }) : null; }
function join(id, first, last, inst, g, k) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', last], ['קוד ישיבה', inst], ['ישיבה', inst === 'lapid' ? 'לפיד' : 'אחרת'],
    ['תפקיד', 'תלמיד'], ['שכבה', g], ['כיתה', k]]);
}
var seq = 0;
function mark(name, day) {
  c.appendCols_('עמדת לימוד', [['מזהה', 'f' + (++seq)], ['שבוע', '5'], ['יום', day], ['קוד עמדה', 'B10'], ['סוג', 'שיעור'],
    ['שכבה', 'ז'], ['כיתה', '2'], ['שם', name], ['קוד ישיבה', 'lapid']]);
}
function me(id, inst) { return { id: id, first: 'x', last: 'y', inst: inst || 'lapid', instName: 'לפיד', role: 'kid', grade: 'ז', klass: '2' }; }
(async function () {
  var s = await srv(), port = s.address().port, b = await pw.chromium.launch();
  try {
    // הנתונים הבדויים: 9 שיעורי הפסקה קודמים ל"אלף בית", 2 ל"גימל דלת".
    for (var i = 1; i <= 9; i++) mark('אלף בית', '2026-11-0' + i);
    mark('גימל דלת', '2026-11-01'); mark('גימל דלת', '2026-11-02');
    join('KA', 'בית', 'אלף', 'lapid', 'ז', '2'); join('KB', 'דלת', 'גימל', 'lapid', 'ז', '2'); join('KO', 'זין', 'חית', 'other', 'ז', '1');
    c.cafRoute_({ caf: 'set', key: 'k', on: '1' }); c.cafRoute_({ caf: 'pin', key: 'k', v: '4321' });

    // 1. העמדה — הפסקת 10, נושא אחר; מסמנים את שני התלמידים ושומרים.
    var st = await page(b, port, '/');
    await st.waitForTimeout(1200);
    await st.evaluate(function () {
      CFG.readKey = 'k';
      Store.set('amdaRoster', { inst: 'lapid', g: { 'ז': { '2': ['אלף בית', 'גימל דלת', 'הא וו'] } } });
      amdaSt.slot = 'B10'; amdaOpen('o', '');
    });
    await st.click('#amda [data-g="ז"]'); await st.click('#amda [data-c="2"]');
    await st.click('#amda .am-nm[data-n="0"]'); await st.waitForTimeout(900);
    await st.click('#amda [data-g="ז"]').catch(function () {}); await st.click('#amda [data-c="2"]').catch(function () {});
    await st.click('#amda .am-nm[data-n="1"]'); await st.waitForTimeout(900);
    await st.click('#amda [data-g="ז"]').catch(function () {}); await st.click('#amda [data-c="2"]').catch(function () {});
    await shot(st, '1-station');
    await st.click('#amda .am-fin');
    await st.waitForTimeout(500);
    await shot(st, '1b-station-save');
    await st.click('#am-ex [data-ek="x"]');
    for (var w = 0; w < 30 && c.cafCnt_(c.cafMarks_()['ז|2|אלף בית']) < 10; w++) await st.waitForTimeout(500);
    ok(c.cafCnt_(c.cafMarks_()['ז|2|אלף בית']) === 10 && c.cafCnt_(c.cafMarks_()['ז|2|גימל דלת']) === 3, 'station: marks reached the sheet (10 / 3)',
       [c.cafCnt_(c.cafMarks_()['ז|2|אלף בית']), c.cafCnt_(c.cafMarks_()['ז|2|גימל דלת'])]);
    await shot(st, '1c-station-saved');

    // 2. כרטיס התלמיד.
    var ka = await page(b, port, '/join', { me: me('KA') });
    await ka.waitForSelector('#cafc:not([hidden])', { timeout: 20000 });
    var ta = await ka.textContent('#cafc');
    var code = (await ka.textContent('#cafc .cf-code b')).trim();
    ok(/10 שיעורי הפסקה/.test(ta) && /₪10/.test(ta) && /יתרה פתוחה: ₪10/.test(ta) && /^\d{4}$/.test(code), 'student with 10: voucher ₪10 + code', ta);
    await ka.$eval('#cafc', function (e) { e.scrollIntoView({ block: 'center' }); });
    await shot(ka, '2-student-10');
    var kb = await page(b, port, '/join', { me: me('KB') });
    await kb.waitForSelector('#cafc:not([hidden])', { timeout: 20000 });
    var tb = await kb.textContent('#cafc');
    ok(/3 שיעורי הפסקה/.test(tb) && /עוד 7 שיעורים לשובר של ₪10/.test(tb) && !/יתרה/.test(tb), 'student with 3: 7 more', tb);
    await kb.$eval('#cafc', function (e) { e.scrollIntoView({ block: 'center' }); });
    await shot(kb, '2b-student-3');
    var ko = await page(b, port, '/join', { me: me('KO', 'other') });
    await ko.waitForTimeout(3000);
    ok(await ko.isHidden('#cafc'), 'other yeshiva: no card');

    // 3. הקופה — רשת איטית בפעם הראשונה + לחיצה כפולה: רישום אחד.
    var kp = await page(b, port, '/kupa', { dropBuy: 1 });
    await kp.fill('#k-pv', '0000'); await kp.click('#k-pg');
    await kp.waitForFunction(function () { return document.getElementById('k-pm').textContent; });
    ok(/שגוי/.test(await kp.textContent('#k-pm')), 'wrong pin refused');
    await kp.fill('#k-pv', '4321'); await kp.click('#k-pg');
    await kp.waitForSelector('#k-find:not([hidden])');
    await kp.fill('#k-nv', 'אלף בית'); await kp.fill('#k-cv', code);
    await shot(kp, '3-kupa-find');
    await kp.click('#k-fg');
    await kp.waitForSelector('#k-buy:not([hidden])');
    ok(/יתרה: ₪10/.test(await kp.textContent('#k-bal')) && !(await kp.isDisabled('#k-amts [data-a="5"]')) && !(await kp.isDisabled('#k-amts [data-a="10"]')),
       'balance 10: ₪5 and ₪10 open');
    // הקופה הגמישה (28.12): 10, ניקוי, ואז 5 + 5.
    await kp.click('#k-amts [data-a="10"]');
    ok(/₪10/.test(await kp.textContent('#k-sum')) && await kp.isDisabled('#k-amts [data-a="5"]'), 'sum 10, nothing more fits');
    await kp.click('#k-clr');
    await kp.click('#k-amts [data-a="5"]'); await kp.click('#k-amts [data-a="5"]');
    ok(/לתשלום: ₪10/.test(await kp.textContent('#k-sum')) && await kp.isDisabled('#k-amts [data-a="10"]'), '5 + 5 = 10', await kp.textContent('#k-sum'));
    await shot(kp, '3b-kupa-pick');
    await kp.dblclick('#k-ok');
    await kp.waitForFunction(function () { return document.getElementById('k-bm').textContent; });
    ok(/לא נשמר/.test(await kp.textContent('#k-bm')), 'slow network: error shown', await kp.textContent('#k-bm'));
    await kp.click('#k-ok');
    await kp.waitForFunction(function () { return /נרשם/.test(document.getElementById('k-bm').textContent); });
    var buys = W.priv.getSheetByName('קפיטריה — רכישות').d.slice(1);
    ok(buys.length === 1 && buys[0][5] === '10', 'exactly one purchase row', buys.length);
    ok(/נרשם ₪10. יתרה: ₪0/.test(await kp.textContent('#k-bm')), 'done message', await kp.textContent('#k-bm'));
    await shot(kp, '3c-kupa-done');
    var over = c.cafRoute_({ caf: 'buy', pin: '4321', k: 'ז|2|אלף בית', code: code, amt: 10, op: 'opover01' });
    ok(over.status === 'over', 'server refuses over balance');

    // 4. הנהלת החשבונות בניהול.
    await st.evaluate(function () { var a = document.getElementById('amda'); if (a) a.parentNode.removeChild(a); Store.set('amdaOn', 0); show('admin'); admGo('more'); admSubGo('caf'); });
    await st.waitForFunction(function () { var e = document.getElementById('cafa'); return e && /יומן הרכישות/.test(e.textContent); }, null, { timeout: 20000 });
    var ad = await st.textContent('#cafa');
    ok(/דולק/.test(ad) && /אלף בית/.test(ad) && /סיכום חודשי/.test(ad) && /₪10 \(1 רכישות\)/.test(ad), 'admin: table, log, monthly', ad.slice(0, 400));
    await shot(st, '4-admin', true);
    // המתג כבוי — הקופה סגורה והכרטיס נעלם.
    c.cafRoute_({ caf: 'set', key: 'k', on: '0' });
    var kp2 = await page(b, port, '/kupa');
    await kp2.fill('#k-pv', '4321'); await kp2.click('#k-pg');
    await kp2.waitForSelector('#k-off:not([hidden])');
    ok(true, 'toggle off: kupa closed');
    var ka2 = await page(b, port, '/join', { me: me('KB') });
    await ka2.waitForTimeout(3000);
    ok(await ka2.isHidden('#cafc'), 'toggle off: no student card');
  } catch (e) { fails++; console.log('ERR', e && e.stack); }
  await b.close(); s.close();
  console.log((n - fails) + '/' + n + ' passed');
  process.exit(fails ? 1 : 0);
})();
