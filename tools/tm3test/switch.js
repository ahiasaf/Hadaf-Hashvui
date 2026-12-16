/* שלוש דקות לפחות - החלפת חשבון באותו דפדפן (בריף 16.12, תיקון שיוך).
   שני תלמידי דמה, join/learn האמיתיים מול Apps Script האמיתי ב-VM; בלי רשת חיצונית.
   NODE_PATH=$(npm root -g) TM3_CHROME=/opt/pw-browsers/chromium node tools/tm3test/switch.js */
var assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path'), vm = require('vm');
var browserLib;
try { browserLib = require('playwright'); } catch (e) { browserLib = require('playwright-core'); }
var W = require('../snaptest/mock.js').makeWorld(), S = W.ctx, ROOT = path.resolve(__dirname, '..', '..');
var HOME = '/join?inst=nertamid', now = Date.parse('2026-12-22T15:00:00+02:00'), hold = false, held = [], posts = [], down = false;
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
  /* בלי קליטה: השרת לא נגיש (הדפים עצמם נטענים מהמטמון בטלפון). */
  if (down) return route.abort('internetdisconnected');
  try {
    if (r.method() === 'POST') {
      var body = r.postData() || '', p = JSON.parse(body);
      result = S.doPost({ postData:{ contents:body }, parameter:q });
      if (p.action === 'threemin') {
        tm3Posts++; posts.push(p.id + '|' + p.day);
        if (missReply) { missReply = false; return route.abort(); }
      }
    } else result = S.doGet({ parameter:q });
    /* תשובה שעוד בדרך: השרת כבר כתב, והתשובה מתעכבת עד release(). */
    if (hold && (r.method() === 'POST' || q.idFor)) { held.push(function () { return route.fulfill({ status:200, contentType:q.callback ? 'application/javascript' : 'application/json', body:result.t }); }); return; }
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
var A = Object.assign({}, person, { id:'STHREEMINA01', first:'פלוני' }), B = Object.assign({}, person, { id:'STHREEMINB01', first:'אלמוני' });
function roster() {
  var sh = W.priv.insertSheet('לומדים');
  sh.appendRow(['מזהה','שם','משפחה','קוד ישיבה','תפקיד','בדיקה','ערוץ', S.ALIAS_COL]);
  /* לא' יש מזהה ישן שאוחד לשורה שלו (נבדק בסוף). */
  sh.appendRow([A.id, A.first, A.last, A.inst, 'תלמיד', '', '', 'STHREEMINA00']);
  sh.appendRow([B.id, B.first, B.last, B.inst, 'תלמיד', '', '', '']);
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
function rowsOf() {
  var sh = W.priv.getSheetByName(S.TM3_TAB_);
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().map(function (r) { return r[2] + '|' + r[1]; }).sort() : [];
}
function kk(id, d) { return 'tm3:' + cfg.id + ':' + id + ':' + d; }
/* החלפת חשבון באותו דפדפן - כמו "יש לי כבר חשבון" ב-join (me, who-id, id-ok). */
async function as(p, who) {
  await p.evaluate(function (m) {
    localStorage.setItem('df:me', JSON.stringify(m)); localStorage.setItem('df:who-id', JSON.stringify(m.id));
    localStorage.setItem('df:id-ok', JSON.stringify({ id:m.id, at:Date.now() }));
  }, who);
}
async function learn3(p, base) {
  var card = p.locator('#tm3-home .tm3-card');
  await p.goto(base + HOME); await card.waitFor();
  await Promise.all([p.waitForURL(/\/learn(?:\.html)?\?/), card.locator('button').click()]);
  await p.waitForFunction(function () { return READY_AT > 0 && FLAT.length && document.querySelector('#veil.off'); }, {}, { timeout:25000 });
  await tick(p, 190000);
}
function pendOf(p) { return p.evaluate(function () { return LGet('tm3-pend', []); }); }
function ent(p, id, d) { return p.evaluate(function (x) { return LGet(x, { ms:0, sent:false }); }, kk(id, d)); }
async function settle(p, ms) { await tick(p, ms || 60000); for (var i = 0; i < 10; i++) await new Promise(function (r) { setTimeout(r, 50); }); }
async function release() { var h = held; held = []; hold = false; for (var i = 0; i < h.length; i++) await h[i](); }
async function main() {
  roster();
  W.props.TM3_CAMPAIGN = JSON.stringify(cfg);
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port;
  var browser = await browserLib.chromium.launch({ executablePath:process.env.TM3_CHROME || '/opt/pw-browsers/chromium', headless:true, args:['--no-sandbox'] });
  try {
    var ctx = await make(browser, A), p = await ctx.newPage(), errors = [];
    p.on('pageerror', function (e) { errors.push(e.message); });
    await p.clock.install({ time:new Date(now) });
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor();

    /* 1. א' משלים שלישי בלי רשת; עוברים לב' וחוזרים לרשת */
    down = true;
    await learn3(p, base);
    ok((await ent(p, A.id, D[2])).ms === 180000 && !rowsOf().length, "א' השלים בלי רשת - נשמר במכשיר בלבד");
    var q = await pendOf(p);
    ok(q.length === 1 && q[0].o === A.id, "הרשומה בתור שייכת לא' (" + JSON.stringify(q) + ')');
    await as(p, B); down = false;
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor();
    await settle(p);
    ok(!rowsOf().length && posts.length === 0, "ב' מחובר עם רשת: שום דבר לא נשלח ולא נרשם (" + JSON.stringify(posts) + ')');
    ok((await p.locator('#tm3-home .tm3-card').innerText()).indexOf('0/5') >= 0, "הכרטיס של ב' בלי היום של א' (0/5)");
    ok((await ent(p, B.id, D[2])).ms === 0 && (await pendOf(p)).length === 1, "אין לב' זמן או השלמה של א', והרשומה של א' עדיין ממתינה");

    /* 2. חוזרים לא': ההשלמה נקלטת פעם אחת גם כשהתשובה אבדה ואחרי רענון */
    await as(p, A); missReply = true;
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor();
    for (var j = 0; j < 40 && !posts.length; j++) await new Promise(function (r) { setTimeout(r, 100); });
    ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2]]), "חזרה לא': נכתב לגיליון הפרטי על שם א' (התשובה אבדה)");
    await p.reload(); await settle(p);
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, kk(A.id, D[2]));
    ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2]]) && !(await pendOf(p)).length, "אחרי רענון וניסיון חוזר - שורה אחת בלבד, והתור ריק");

    /* 3. בכיוון ההפוך: ב' משלים בלי רשת, עוברים לא' */
    down = true; await as(p, B);
    await learn3(p, base);
    await as(p, A); down = false; posts = [];
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor(); await settle(p);
    ok(posts.length === 0 && rowsOf().length === 1, "א' מחובר: ההשלמה של ב' לא נשלחה ולא נרשמה על שם א'");
    ok((await p.locator('#tm3-home .tm3-card').innerText()).indexOf('1/5') >= 0, "הכרטיס של א' נשאר 1/5 (רק היום שלו)");
    await as(p, B);
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor(); await settle(p);
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, kk(B.id, D[2]));
    ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2], B.id + '|' + D[2]].sort()), "חזרה לב': נכתב על שם ב' בלבד");

    /* 4. שניהם ממתינים במקביל (רביעי), והחלפת חשבון כשהתשובה עוד בדרך */
    now = Date.parse('2026-12-23T16:00:00+02:00'); await p.clock.setSystemTime(new Date(now));
    down = true;
    await as(p, B); await learn3(p, base);
    await as(p, A); await learn3(p, base);
    q = await pendOf(p);
    ok(q.length === 2 && q.map(function (x) { return x.o; }).sort().join() === [A.id, B.id].sort().join() && q.every(function (x) { return x.d === D[3]; }),
      'שתי השלמות באותו יום ממתינות במקביל, כל אחת עם הבעלים שלה');
    hold = true; posts = [];
    down = false;
    await p.evaluate(function () { window.dispatchEvent(new Event('online')); });
    for (j = 0; j < 40 && !held.length; j++) await new Promise(function (r) { setTimeout(r, 100); });
    ok(held.length === 1 && posts.join() === A.id + '|' + D[3], "יצאה בקשה אחת, על שם א' (" + posts.join() + ')');
    await as(p, B); await release();
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, kk(A.id, D[3]));
    ok((await ent(p, B.id, D[3])).ms === 180000 && (await ent(p, A.id, D[3])).sent === true,
      "התשובה הגיעה אחרי המעבר לב': סימנה את א' בלבד, והזמן של ב' לא נגע");
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor(); await settle(p);
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, kk(B.id, D[3]));
    ok(posts.join() === [A.id + '|' + D[3], B.id + '|' + D[3]].join() && !(await pendOf(p)).length,
      "אחר כך ב' (המחובר) שלח רק את שלו, והתור ריק (" + posts.join() + ')');
    ok(JSON.stringify(rowsOf()) === JSON.stringify([A.id + '|' + D[2], A.id + '|' + D[3], B.id + '|' + D[2], B.id + '|' + D[3]].sort()),
      'בגיליון הפרטי: בדיוק יום אחד לכל תלמיד בכל יום, כל אחד על שמו ' + JSON.stringify(rowsOf()));

    /* 5. תור ישן בלי בעלים - לא נשלח לעולם על שם החשבון הנוכחי */
    posts = [];
    await p.evaluate(function (a) { LSet('tm3-pend', [{ c:a.c, d:a.d, b:a.b }]); }, { c:cfg.id, d:D[3], b:Date.parse('2026-12-24T00:00:00+02:00') });
    await p.reload(); await settle(p);
    ok(posts.length === 0 && !(await pendOf(p)).length, 'רשומה ישנה בלי בעלים נמחקת ואינה נשלחת');

    /* 6. מזהה שאוחד - רק דרך idFor של השרת. קודם: החלפה כשהתשובה בדרך. */
    var OLD = 'STHREEMINA00', A0 = Object.assign({}, A, { id:OLD });
    now = Date.parse('2026-12-24T16:00:00+02:00'); await p.clock.setSystemTime(new Date(now));
    down = true; await as(p, A0); await learn3(p, base);
    q = await pendOf(p); ok(q.length === 1 && q[0].o === OLD, 'השלמה בלי רשת תחת המזהה הישן');
    down = false; hold = true; posts = [];
    await p.evaluate(function () { LSet('id-ok', null); LSyncId(true); });
    for (j = 0; j < 40 && !held.length; j++) await new Promise(function (r) { setTimeout(r, 100); });
    await as(p, B); await release(); await settle(p, 5000);
    var me = await p.evaluate(function () { return LMe().id; });
    ok(me === B.id && (await pendOf(p))[0].o === OLD, "תשובת האיחוד הגיעה אחרי המעבר לב': ב' לא הוחלף ולא קיבל את התור");
    await as(p, A0);
    await p.evaluate(function () { LSet('id-ok', null); LSyncId(true); });
    await p.waitForFunction(function (id) { return LMe().id === id; }, A.id);
    q = await pendOf(p);
    var moved = await ent(p, A.id, D[4]);
    ok(q.length === 1 && q[0].o === A.id && moved.ms === 180000 && (await ent(p, OLD, D[4])).ms === 0,
      'השרת אישר את האיחוד: הזמן והתור עברו למזהה של א\'');
    await p.goto(base + HOME); await p.locator('#tm3-home .tm3-card').waitFor(); await settle(p);
    await p.waitForFunction(function (x) { return LGet(x, {}).sent === true; }, kk(A.id, D[4]));
    var rs = rowsOf();
    ok(rs.indexOf(A.id + '|' + D[4]) >= 0 && rs.length === 5 && rs.every(function (r) { return r.indexOf(OLD) < 0; }), 'נקלט פעם אחת על שם א\' ' + JSON.stringify(rs));

    ok(errors.length === 0, 'בלי שגיאות דפדפן: ' + errors.join('; '));
    console.log(count + ' account-switch checks passed');
  } finally { await browser.close(); srv.close(); }
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
