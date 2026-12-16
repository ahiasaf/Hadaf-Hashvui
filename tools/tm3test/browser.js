/* שלוש דקות לפחות - המסכים האמיתיים (join, learn, ניהול) מול Apps Script האמיתי ב-VM.
   נתוני בדיקה בלבד, בלי רשת חיצונית.
   NODE_PATH=$(npm root -g) TM3_CHROME=/opt/pw-browsers/chromium node tools/tm3test/browser.js [תיקיית צילומים] */
var assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path'), vm = require('vm');
var browserLib;
try { browserLib = require('playwright'); } catch (e) { browserLib = require('playwright-core'); }
var W = require('../snaptest/mock.js').makeWorld(), S = W.ctx, ROOT = path.resolve(__dirname, '..', '..');
var HOME = '/join?inst=nertamid', now = Date.parse('2026-12-22T15:00:00+02:00');
var cfg = { on:true, id:'tm3-preview', insts:['nertamid'], from:'2026-12-20', to:'2027-01-02' };
var person = { id:'STHREEMIN001', first:'תלמיד', last:'בדיקה', role:'kid', inst:'nertamid', instName:'ישיבת הדגמה', way:'solo', grade:'ז׳', klass:'1' };
var outDir = process.argv[2], count = 0, tm3Posts = 0, missReply = false;
if (outDir) fs.mkdirSync(outDir, { recursive:true });
var C = { console:console }; C.window = C; vm.createContext(C); vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), C);
var tr = C.TrackById('taanit');
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; S.Date = Clock;
function ok(v, label) { assert.ok(v, label); count++; console.log('ok ' + label); }
function csv(rows) { return rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); }
var open = [['מסכת','דף','נפתח']], marks = [['מסכת','דף','מקור','נתונים']], seen = {};
tr.cal.forEach(function (r) {
  if (!r[2] || r[2] === 'סיום') return;
  open.push(['taanit', r[2] + (r[3] === 'א' ? '.' : r[3] === 'ב' ? ':' : ''), '2026-10-01']);
  if (seen[r[2]]) return; seen[r[2]] = true;
  [1, 2].forEach(function (pg) {
    var lines = [], steps = [];
    for (var i = 0; i < 10; i++) {
      lines.push([0.08 + i * 0.08, 0.13 + i * 0.08]);
      steps.push({ id:'S' + pg + i, g:{ from:{ line:i, x:0 }, to:{ line:i, x:1 } }, c:{ from:null } });
    }
    marks.push(['taanit', r[2], '0|' + pg, JSON.stringify({ zones:[{ a:0.1, b:0.9, lines:lines }], steps:steps })]);
  });
});
function routeQs(u) { var q = {}; u.searchParams.forEach(function (v, k) { q[k] = v; }); return q; }
function bridge(route) {
  var r = route.request(), q = routeQs(new URL(r.url())), result;
  try {
    if (r.method() === 'POST') {
      var body = r.postData() || '', p = JSON.parse(body);
      result = S.doPost({ postData:{ contents:body }, parameter:q });
      if (p.action === 'threemin') {
        tm3Posts++;
        if (missReply) { missReply = false; return route.abort(); }
      }
    } else result = S.doGet({ parameter:q });
    return route.fulfill({ status:200, contentType:q.callback ? 'application/javascript' : 'application/json', body:result.t });
  } catch (e) { console.log('mock server error:', String(e)); return route.fulfill({ status:500, body:'' }); }
}
function publicSheet(route) {
  var q = routeQs(new URL(route.request().url())), rows = q.sheet === 'סימוני הדף' ? marks : q.sheet === 'דפים פתוחים' ? open : null;
  return route.fulfill(rows ? { status:200, contentType:'text/csv', body:csv(rows) } : { status:404, body:'' });
}
function serve() {
  var types = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.woff2':'font/woff2', '.webp':'image/webp',
    '.png':'image/png', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.json':'application/json' };
  var server = http.createServer(function (req, res) {
    /* כמו cleanUrls ב-Vercel: /join מגיש את join.html. */
    var p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p);
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (f.indexOf(ROOT + path.sep) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type':types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise(function (done) { server.listen(0, '127.0.0.1', function () { done(server); }); });
}
function seed(p) {
  if (sessionStorage.getItem('tm3-test-seed')) return;
  sessionStorage.setItem('tm3-test-seed', '1');
  if (p) {
    localStorage.setItem('df:me', JSON.stringify(p)); localStorage.setItem('df:who-id', JSON.stringify(p.id));
    localStorage.setItem('df:id-ok', JSON.stringify({ id:p.id, at:Date.now() }));
    localStorage.setItem('df:wz-fin', '""');
  }
  localStorage.setItem('df:gate', '1');
}
function roster() {
  var sh = W.priv.insertSheet('לומדים');
  sh.appendRow(['מזהה','שם','משפחה','קוד ישיבה','תפקיד','בדיקה','ערוץ']);
  sh.appendRow([person.id, person.first, person.last, person.inst, 'תלמיד', '', '']);
}
var shots = [];
async function capture(p, loc, file) {
  if (!outDir) return;
  shots.push(file);
  if (loc) await loc.screenshot({ path:path.join(outDir, file), animations:'disabled' });
  else await p.screenshot({ path:path.join(outDir, file), animations:'disabled' });
}
async function make(browser, p, width) {
  var ctx = await browser.newContext({ serviceWorkers:'block', timezoneId:'Asia/Jerusalem', viewport:{ width:width || 390, height:844 },
    isMobile:true, hasTouch:true, deviceScaleFactor:2 });
  await ctx.route('**/*', function (r) {
    var u = new URL(r.request().url());
    if (u.hostname === '127.0.0.1') return u.pathname === '/api/gs' ? bridge(r) : r.continue();
    if (u.hostname === 'script.google.com' || u.hostname === 'script.googleusercontent.com') return bridge(r);
    if (u.hostname === 'docs.google.com') return publicSheet(r);
    return r.abort();
  });
  await ctx.addInitScript(seed, p);
  return ctx;
}
var D = ['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
function k(d) { return 'tm3:' + cfg.id + ':' + person.id + ':' + d; }
/* ימים שהושלמו (ונשלחו) - ישירות במכשיר. */
async function have(p, days) {
  await p.evaluate(function (a) { a.ks.forEach(function (x) { LSet(x, { ms:180000, end:0, sent:true }); }); }, { ks:days.map(k) });
}
async function dafDone(p, on) {
  await p.evaluate(function (on) {
    var l = LGet('learned', {}) || {}, key = LKey(myTrack(), LWeek());
    if (on) l[key] = new Date().toISOString(); else delete l[key];
    LSet('learned', l);
  }, on);
}
/* שעון הדף ושעון השרת זזים יחד, בצעדים של 5 שניות. */
async function tick(p, ms) {
  while (ms > 0) { var s = Math.min(5000, ms); now += s; await p.clock.runFor(s); ms -= s; }
}
async function home(p, base, t) {
  now = t; await p.clock.setSystemTime(new Date(t));
  await p.goto(base + HOME);
}
async function main() {
  roster();
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  var browser = await browserLib.chromium.launch({ executablePath:process.env.TM3_CHROME || '/opt/pw-browsers/chromium', headless:true, args:['--no-sandbox'] });
  try {
    /* ---- כבוי ---- */
    var off = await make(browser, person), po = await off.newPage();
    await po.clock.install({ time:new Date(now) }); await po.goto(base + HOME);
    await po.waitForFunction(function () { var c = LGet('tm3-cfg', null); return c && c.off === true; });
    ok(!await po.locator('#tm3-home').isVisible() && tm3Posts === 0, 'כבוי: אין כרטיס בבית התלמיד ואין כתיבה');
    await capture(po, null, '06-off-student-home.png');
    await off.close();

    var owner = await make(browser, null), pa = await owner.newPage();
    await pa.clock.install({ time:new Date(now) }); await pa.goto(base + '/');
    await pa.evaluate(function () { CFG.readKey = 'k'; show('admin'); admGo('more'); admSubGo('threemin'); });
    var summary = pa.locator('.tm3-admin'); await summary.locator('.tm3-totals').waitFor();
    ok((await summary.locator('.tm3-state').innerText()).trim() === 'כבוי', 'כבוי: הניהול מציג "כבוי" וסיכום');
    await capture(pa, summary, '07-off-admin.png');

    /* ---- דולק (בעולם הבדיקה בלבד) ---- */
    W.props.TM3_CAMPAIGN = JSON.stringify(cfg);
    var act = await make(browser, person), p = await act.newPage(), errors = [];
    p.on('pageerror', function (e) { errors.push(e.message); });
    await p.clock.install({ time:new Date(now) }); await p.goto(base + HOME);
    var card = p.locator('#tm3-home .tm3-card');
    await card.waitFor();
    ok(await card.locator('.tm3-days li').count() === 7, 'שבע משבצות');
    ok((await card.locator('.tm3-days li').allInnerTexts()).slice(0, 6).join('|') === 'ראשון|שני|שלישי|רביעי|חמישי|שישי', 'שמות הימים בלבד, בלי תאריכים');
    ok(await card.locator('.tm3-days li.tm3-sat svg').count() === 1 && await card.locator('.tm3-days li.tm3-sat').getAttribute('aria-label') === 'מוצאי שבת',
      'השביעית: איור נרות עם תווית נגישה, בלי טקסט גלוי');
    ok((await card.locator('.tm3-days li.tm3-sat').innerText()).trim() === '', 'אין טקסט גלוי במשבצת השביעית');

    /* לימוד אמיתי בדף האינטראקטיבי */
    await Promise.all([p.waitForURL(/\/learn(?:\.html)?\?/), card.locator('button').click()]);
    await p.waitForFunction(function () { return READY_AT > 0 && FLAT.length && document.querySelector('#veil.off'); }, {}, { timeout:25000 });
    var local = function (d) { return p.evaluate(function (x) { return LGet(x, { ms:0, sent:false }); }, k(d || D[2])); };
    await tick(p, 80000);
    var a = await local();
    ok(a.ms >= 78000 && a.ms <= 82000, 'לימוד בדף האינטראקטיבי נמדד (' + a.ms + 'ms)');
    await p.evaluate(function () { QUIZ_OPEN = true; });
    await tick(p, 30000);
    var b = await local(); ok(b.ms - a.ms < 2000, 'חידון אינו מוסיף זמן');
    await p.evaluate(function () { QUIZ_OPEN = false; $('done').classList.add('on'); });
    await tick(p, 20000);
    var c2 = await local(); ok(c2.ms - b.ms < 2000, 'מסך סיום אינו מוסיף זמן');
    await p.evaluate(function () { $('done').classList.remove('on'); Object.defineProperty(document, 'hidden', { configurable:true, value:true }); document.dispatchEvent(new Event('visibilitychange')); });
    await tick(p, 30000);
    var h = await local(); ok(h.ms - c2.ms < 2000, 'ברקע אינו נספר');
    await p.evaluate(function () { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await Promise.all([p.waitForURL(/\/join(?:\.html)?\?/), p.locator('#back').click()]); await card.waitFor();
    ok(/1:2\d \/ 3:00/.test(await card.innerText()), 'הזמן החלקי נשמר בבית');

    /* לפני היעד: שני + היום חלקי */
    await have(p, [D[0]]);
    await p.reload(); await card.waitFor();
    ok((await card.innerText()).indexOf('1/5') >= 0 && (await card.innerText()).indexOf('4 ימים') >= 0, 'לפני היעד: 1/5, נשארו 4');
    await capture(p, card, '01-before-goal.png');

    /* חזרה ללימוד, בלי קליטה: היעד נשמר במכשיר */
    await Promise.all([p.waitForURL(/\/learn(?:\.html)?\?/), card.locator('button').click()]);
    await p.waitForFunction(function () { return READY_AT > 0 && FLAT.length && document.querySelector('#veil.off'); }, {}, { timeout:25000 });
    await act.setOffline(true);
    await tick(p, 110000);
    var full = await local();
    ok(full.ms === 180000 && !full.sent && !W.priv.getSheetByName(S.TM3_TAB_), 'בלי חיבור: שלוש דקות נשמרות במכשיר, בלי כתיבה');
    missReply = true; await act.setOffline(false);
    await p.evaluate(function () { window.dispatchEvent(new Event('online')); });
    for (var j = 0; j < 30 && tm3Posts < 1; j++) await new Promise(function (r) { setTimeout(r, 100); });
    ok(tm3Posts === 1 && W.priv.getSheetByName(S.TM3_TAB_).getLastRow() === 2, 'חזר החיבור: שורה אחת נכתבה גם כשהתשובה אבדה');
    await tick(p, 50000);
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, k(D[2]));
    ok(tm3Posts >= 2 && W.priv.getSheetByName(S.TM3_TAB_).getLastRow() === 2, 'ניסיון חוזר אושר בלי כפל');
    await tick(p, 70000);
    var more = await local(); ok(more.ms === 180000, 'מעל שלוש דקות ביום - עדיין יום אחד');
    await p.reload(); await p.waitForFunction(function () { return READY_AT > 0; }, {}, { timeout:25000 });
    await tick(p, 20000);
    ok(W.priv.getSheetByName(S.TM3_TAB_).getLastRow() === 2, 'רענון אינו שולח שוב');

    /* 4/7 */
    await have(p, [D[0], D[3]]);
    await home(p, base, Date.parse('2026-12-24T18:00:00+02:00')); await card.waitFor();
    ok((await card.innerText()).indexOf('3/5') >= 0, 'שלושה ימים (ראשון, שלישי, רביעי)');
    await have(p, [D[4]]);
    await home(p, base, Date.parse('2026-12-25T10:00:00+02:00')); await card.waitFor();
    ok((await card.innerText()).indexOf('4/5') >= 0 && !await card.locator('.tm3-mk').count(), '4/7 - עוד לא יעד, בלי סימון');
    /* סיום הדף לפני היום החמישי */
    await dafDone(p, true); await p.reload(); await card.waitFor();
    ok(await card.locator('.tm3-mk').count() === 1 && (await card.innerText()).indexOf('הדף השבועי הושלם') >= 0 &&
      (await card.innerText()).indexOf('כל היעדים') < 0, 'סיום הדף לפני היום החמישי: רק "הדף השבועי הושלם", ולא מחליף יום');
    await capture(p, card, '02b-daf-before-day5.png');
    await dafDone(p, false);

    /* שבת לפני צאתה */
    await home(p, base, Date.parse('2026-12-26T12:00:00+02:00')); await card.waitFor();
    ok(await card.locator('.tm3-sat.tm3-wait').count() === 1 && await card.locator('.tm3-now').count() === 0 && !await card.locator('button').count(),
      'שבת לפני צאתה: הנרות עוד לא זמינים, אין "היום" ואין כפתור ללימוד');
    await capture(p, card, '04-shabbat-before-tzeit.png');

    /* מוצאי שבת: לימוד אמיתי שנספר למשבצת השביעית */
    var tz = S.rafTzeit_(2026, 12, 26);
    await home(p, base, tz + 60000); await card.waitFor();
    ok(await card.locator('.tm3-sat.tm3-now').count() === 1, 'אחרי צאת השבת: משבצת הנרות היא "היום"');
    await capture(p, card, '05-shabbat-after-tzeit.png');
    await Promise.all([p.waitForURL(/\/learn(?:\.html)?\?/), card.locator('button').click()]);
    await p.waitForFunction(function () { return READY_AT > 0 && FLAT.length && document.querySelector('#veil.off'); }, {}, { timeout:25000 });
    await tick(p, 190000);
    var sat = await local(D[6]);
    ok(sat.ms === 180000, 'מוצ"ש: שלוש דקות נמדדו למשבצת השביעית');
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, k(D[6]), { timeout:15000 });
    ok(W.priv.getSheetByName(S.TM3_TAB_).getLastRow() === 3, 'מוצ"ש נכתב לשרת (סה"כ 2 שורות של התלמיד)');
    await Promise.all([p.waitForURL(/\/join(?:\.html)?\?/), p.locator('#back').click()]); await card.waitFor();
    ok((await card.innerText()).indexOf('5/5') >= 0 && (await card.innerText()).indexOf('יעד הימים הושלם') >= 0 &&
      (await card.innerText()).indexOf('הדף השבועי הושלם') < 0, '5/7 עם הפסקות, הדף עוד פתוח');
    await capture(p, card, '02-five-of-seven-daf-open.png');
    /* שניהם */
    await dafDone(p, true); await p.reload(); await card.waitFor();
    ok((await card.innerText()).indexOf('כל היעדים הושלמו') >= 0, 'שניהם הושלמו: "כל היעדים הושלמו"');
    await capture(p, card, '03-all-goals.png');
    await capture(p, null, '03b-all-goals-full-screen.png');

    /* חצות: 23:59 ביום שבת → ראשון חדש */
    await home(p, base, Date.parse('2026-12-26T23:58:00+02:00')); await card.waitFor();
    await Promise.all([p.waitForURL(/\/learn(?:\.html)?\?/), card.locator('button').click()]);
    await p.waitForFunction(function () { return READY_AT > 0 && FLAT.length && document.querySelector('#veil.off'); }, {}, { timeout:25000 });
    await p.evaluate(function (x) { LSet(x, { ms:0, end:0, sent:false }); }, k('2026-12-27'));
    var satBefore = (await local(D[6])).ms;
    await tick(p, 150000);
    await tick(p, 330000);
    var sun = await local('2026-12-27');
    ok(sun.ms > 0 && sun.ms < 180000 + 1, 'אחרי חצות: הזמן נספר לראשון הבא (' + sun.ms + 'ms)');
    await Promise.all([p.waitForURL(/\/join(?:\.html)?\?/), p.locator('#back').click()]); await card.waitFor();
    ok((await card.innerText()).indexOf('0/5') >= 0, 'שבוע חדש מתחיל מאפס');
    ok(errors.length === 0, 'בלי שגיאות דפדפן: ' + errors.join('; '));
    await act.close();

    /* טלפון קטן */
    var small = await make(browser, person, 320), ps = await small.newPage();
    now = Date.parse('2026-12-23T19:00:00+02:00');
    await ps.clock.install({ time:new Date(now) }); await ps.goto(base + HOME);
    var sc = ps.locator('#tm3-home .tm3-card'); await sc.waitFor();
    await ps.evaluate(function (a) { a.forEach(function (x) { LSet(x, { ms:180000, end:0, sent:true }); }); },
      ['2026-12-20','2026-12-22'].map(function (d) { return 'tm3:' + cfg.id + ':' + person.id + ':' + d; }));
    await ps.reload(); await sc.waitFor();
    var over = await ps.evaluate(function () {
      var bad = []; document.querySelectorAll('#tm3-home .tm3-d span, #tm3-home .tm3-g b, #tm3-home .tm3-g span').forEach(function (e) {
        if (e.scrollWidth > e.parentNode.clientWidth + 1) bad.push(e.textContent);
      });
      return { bad:bad, page:document.documentElement.scrollWidth };
    });
    ok(!over.bad.length && over.page <= 320, 'רוחב 320: שלישי/שישי ושאר הימים נכנסים, בלי גלילה לרוחב ' + JSON.stringify(over));
    await capture(ps, sc, '08-small-phone-320.png');
    await small.close();

    /* הורה - אין כרטיס */
    var par = await make(browser, Object.assign({}, person, { role:'dad' })), pp = await par.newPage();
    await pp.clock.install({ time:new Date(now) }); await pp.goto(base + HOME + '&for=dad');
    await pp.waitForTimeout(1500);
    ok(!await pp.locator('#tm3-home .tm3-card').count(), 'חשבון הורה - אין כרטיס'); await par.close();

    /* ניהול דולק, ואז כבוי */
    await pa.evaluate(function () { admPane(); });
    await pa.locator('.tm3-st-on').waitFor();
    var tot = (await summary.locator('.tm3-totals b').allInnerTexts()).join(',');
    ok(tot === '1,2,0', 'ניהול: תלמיד אחד, 2 ימים שנקלטו בשרת (שלישי ומוצ"ש; השאר נזרעו במכשיר בלבד) (' + tot.replace(/\s+/g, ' ') + ')');
    ok((await summary.innerText()).indexOf(person.id) < 0, 'ניהול בלי מזהים');
    await capture(pa, summary, '09-admin-on-test-world.png');
    W.props.TM3_CAMPAIGN = JSON.stringify(Object.assign({}, cfg, { on:false }));
    await pa.evaluate(function () { admPane(); });
    await pa.locator('.tm3-st-off').waitFor();
    ok(true, 'כיבוי: הניהול חוזר ל"כבוי"');
    await owner.close();
    /* כיבוי אצל התלמיד */
    var after = await make(browser, person), pf = await after.newPage();
    await pf.clock.install({ time:new Date(now) }); await pf.goto(base + HOME);
    await pf.waitForFunction(function () { var c = LGet('tm3-cfg', null); return c && c.off === true; });
    ok(!await pf.locator('#tm3-home .tm3-card').count(), 'אחרי כיבוי - הכרטיס יורד');
    await after.close();
    console.log(count + ' browser checks passed');
    if (outDir) console.log('screenshots: ' + shots.join(', '));
  } finally { await browser.close(); srv.close(); }
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
