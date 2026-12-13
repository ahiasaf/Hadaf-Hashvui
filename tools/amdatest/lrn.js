/* ניהול כיתה לומדת (8.99.802) — העמוד האמיתי בטלפון מול apps-script.gs בזיכרון.
   NODE_PATH=$(npm root -g) node tools/amdatest/lrn.js
   א. מתג "נוכח" — בלי "למד".  ב. "למד בחוברת" — 📖, ומי שלא היה נוכח נעשה נוכח; בגיליון ובשיוך רק הלומדים.
   ג. אחרי רענון — נשמר.  ד. "כל הנוכחים למדו" והחלפה חזרה — בלי לגעת בנוכחות.  ה. ⭐ ו-↶.
   ו. התלמידים מסמנים — השתתפות פעם אחת בשיעור, ולמד בחוברת.  ז. המפה — מקומות, סימון מהכיסא, נעדר אפור.
   ח. מועד רגיל — בלי שינוי. */
var http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright'), chromium = pw.chromium;
var ROOT = path.resolve(__dirname, '..', '..'), M = require('../snaptest/mock.js');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
var SHOT = process.env.SHOT || '';
var fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
function serve() {
  return new Promise(function (res0) {
    var srv = http.createServer(function (req, res) {
      var p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(ROOT, p === '/' ? '/index.html' : p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', function () { res0(srv); });
  });
}
var NAMES = ['אבי כהן', 'בני לוי', 'גדי מור', 'דני שור'];
async function open(p) {
  await p.evaluate(function (NAMES) {
    CFG.readKey = 'k';
    Store.set('amdaRoster', { at: Date.now(), inst: 'givat', g: { 'ז': { '5': NAMES } } });
    if (!Store.get('amdaSess', null) || Store.get('amdaSess', {}).slot !== 'Lז5-0') {
      Store.set('amdaSess', { slot: 'Lז5-0', kind: 'd', track: amdaTrack(), lv: '', oid: 'o1', n: 0, ttl: '' });
    }
    amdaSt.self = true; amdaSt.all = true; amdaSt.sel = {};
    amdaOpen();
  }, NAMES);
  await p.waitForTimeout(2500);
}
async function state(p) {
  return p.evaluate(function () {
    var out = [];
    [].forEach.call(document.querySelectorAll('#am-in .am-names.ck .am-nm'), function (b) {
      var t = '';
      [].forEach.call(b.querySelectorAll('.am-tg'), function (e) { t += e.textContent; });
      out.push((b.getAttribute('aria-checked') === 'true' ? '✓' : '·') + t);
    });
    var c = [].map.call(document.querySelectorAll('#am-nq b'), function (e) { return e.textContent; }).join('|');
    return { rows: out, cnt: c, mode: Store.get('amdaLMd', ''), q: amdaQ().length, lq: amdaLq().length, pend: amdaPendN() };
  });
}
async function save(p) {
  await p.evaluate(function () { amdaBg('', null); });
  for (var i = 0; i < 60; i++) {
    var cls = await p.evaluate(function () { var e = document.getElementById('amda-sv'); return e ? e.className : ''; });
    if (/\b(ok|bad)\b/.test(cls)) return cls;
    await p.waitForTimeout(500);
  }
  return 'timeout';
}
function sheetLrn(c) {
  var t = c.amdaTable_('עמדת לימוד'), o = {};
  for (var r = 1; r < t.rows.length; r++) o[t.c(t.rows[r], 'שם')] = (o[t.c(t.rows[r], 'שם')] || '') + (t.c(t.rows[r], 'לומד') || '∅') + '/' + t.c(t.rows[r], 'סוג');
  return { n: t.rows.length - 1, v: o };
}
function linked(c) {
  var t = c.amdaTable_('עמדה — שיוך'), o = [];
  for (var r = 1; r < t.rows.length; r++) o.push(t.c(t.rows[r], 'מפתח').split('|')[3]);
  return o.sort();
}
(async function () {
  var srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  var W = M.makeWorld(), c = W.ctx;
  c.amdaSyncLocked_ = function () { return 0; };
  /* במדמה אין base64EncodeWebSafe — מזהה קבוע לפי השם. */
  c.amdaId_ = function (w) { return 'Am' + require('crypto').createHash('md5').update([w.inst, w.g, w.c, w.n].join('|')).digest('hex').slice(0, 12); };
  var ctx = await b.newContext(Object.assign({}, pw.devices['iPhone 13'], { serviceWorkers: 'block' }));
  await ctx.addInitScript(function () { try { localStorage.setItem('df:admOk', '1'); } catch (e) {} });
  var errs = [];
  await ctx.route(/script\.google(usercontent)?\.com/, function (r) {
    var rq = r.request(), u = new URL(rq.url()), q = {};
    u.searchParams.forEach(function (v, k) { q[k] = v; });
    if (rq.method() === 'POST') {
      var out = c.doPost({ postData: { contents: rq.postData() || '' }, parameter: {} });
      return r.fulfill({ status: 200, contentType: 'application/json', body: out.t });
    }
    var o = c.doGet({ parameter: q });
    return r.fulfill({ status: 200, contentType: q.callback ? 'application/javascript' : 'application/json', body: o.t });
  });
  await ctx.route(/fonts\.googleapis|gstatic|docs\.google/, function (r) { return r.abort(); });
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { errs.push(String(e)); });
  var md = function (m) { return p.click('#am-in [data-md="' + m + '"]'); };
  var row = function (i) { return p.click('#am-in .am-nm[data-n="' + i + '"]'); };
  await p.goto(base + '/'); await p.waitForTimeout(1500);
  await open(p);
  // א: נוכח — בלי "למד"
  await md('h'); await row(0); await row(1); await row(2);
  var s1 = await state(p);
  ok(s1.rows.join(' ') === '✓ ✓ ✓ ·' && s1.cnt === '3|0', 'א: נוכח — שלושה, אף אחד לא "למד"', s1);
  // ב: למד בחוברת — בני (נוכח) ודני (עוד לא) — דני נעשה נוכח
  await md('l'); await row(1); await row(3);
  var s2 = await state(p);
  ok(s2.rows.join(' ') === '✓ ✓📖 ✓ ✓📖' && s2.cnt === '4|2', 'ב: למד בחוברת — 📖, ומי שלא היה נוכח נעשה נוכח', s2);
  if (SHOT) await p.screenshot({ path: SHOT + '-1.png' });
  var cls = await save(p), sh = sheetLrn(c);
  ok(/ok/.test(cls) && sh.n === 4 && sh.v['אבי כהן'] === 'לא/דף' && sh.v['בני לוי'] === 'כן/דף' && sh.v['גדי מור'] === 'לא/דף' && sh.v['דני שור'] === 'כן/דף',
     'ב: בגיליון — ארבע שורות, למד: לא/כן/לא/כן, הסוג לא השתנה', [cls, sh]);
  try { c.amdaSync_(); } catch (e) { console.log('     amdaSync_: ' + e); }
  ok(linked(c).join() === 'בני לוי,דני שור', 'ב: רק מי שלמד בחוברת נרשם כלימוד הדף', linked(c));
  // ג: רענון
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(function () { Store.set('amdaHad2', {}); Store.set('amdaLrnMap', {}); });   /* רק מה שבגיליון */
  await open(p);
  var s3 = await state(p);
  ok(s3.rows.join(' ') === '✓ ✓📖 ✓ ✓📖' && s3.cnt === '4|2' && s3.mode === 'l', 'ג: אחרי רענון — הכול נשמר, וגם המתג', s3);
  // ד: "כל הנוכחים למדו", ואז החלפה חזרה — אותה ספירת נוכחות
  await p.click('#am-ta');
  var s4 = await state(p);
  ok(s4.rows.join(' ') === '✓📖 ✓📖 ✓📖 ✓📖' && s4.cnt === '4|4' && s4.q === 0, 'ד: כל הנוכחים למדו — בלי רישום חדש', s4);
  await row(0);
  var s4b = await state(p);
  ok(s4b.cnt === '4|3' && s4b.rows[0] === '✓', 'ד: לחיצה נוספת — חזרה ל"לא למד", הנוכחות נשארת', s4b);
  cls = await save(p); sh = sheetLrn(c);
  ok(/ok/.test(cls) && sh.n === 4 && sh.v['אבי כהן'] === 'לא/דף' && sh.v['גדי מור'] === 'כן/דף', 'ד: בגיליון — אותן ארבע שורות', [cls, sh]);
  try { c.amdaSync_(); } catch (e) { console.log('     amdaSync_: ' + e); }
  ok(linked(c).join() === 'בני לוי,גדי מור,דני שור', 'ד: השיוך התעדכן', linked(c));
  // ה: השתתפות יפה — ⭐ ו-↶
  await md('p'); await row(0); await row(0);
  var s5 = await state(p);
  ok(s5.rows[0] === '✓⭐2' && s5.cnt === '4|3', 'ה: ⭐ פעמיים', s5);
  await p.click('#am-in [data-pu="0"]');
  ok((await state(p)).rows[0] === '✓⭐', 'ה: ↶ מבטל אחת');
  // ו: התלמידים מסמנים — במצב "השתתפות יפה" פעם אחת, במצב "למד בחוברת"
  await p.click('#am-in [data-tb="0"]');
  var q0 = await p.$eval('#am-nq', function (e) { return e.textContent; });
  await p.click('#am-in .am-nm[data-n="2"]');
  await p.waitForTimeout(400);
  var ok1 = await p.$eval('#am-okt', function (e) { return e.textContent; });
  if (SHOT) await p.screenshot({ path: SHOT + '-2.png' });
  await p.waitForTimeout(2500);
  await p.click('#am-in .am-nm[data-n="2"]');
  await p.waitForTimeout(400);
  var ok2 = await p.$eval('#am-okt', function (e) { return e.textContent; });
  await p.waitForTimeout(2500);
  var st6 = await p.evaluate(function () { return amdaMkOf(amdaKey('ז', '5', 'גדי מור'), amdaDay() + '|Lז5-0')[0]; });
  ok(/השתתפת/.test(q0) && /השתתפות יפה/.test(ok1) && /כבר/.test(ok2) && st6 === 1, 'ו: תלמיד — השתתפות יפה פעם אחת בשיעור', [q0, ok1, ok2, st6]);
  await p.evaluate(function () { Store.set('amdaLMd', 'l'); amdaPaint(); });
  await p.click('#am-in .am-nm[data-n="0"]');
  await p.waitForTimeout(400);
  var ok3 = await p.$eval('#am-okt', function (e) { return e.textContent; });
  await p.waitForTimeout(2500);
  var l0 = await p.evaluate(function () { return amdaLrnOf(amdaSessNow(), amdaKey('ז', '5', 'אבי כהן')); });
  ok(/למדת בחוברת/.test(ok3) && l0 === 'y', 'ו: תלמיד — למד בחוברת', [ok3, l0]);
  await p.evaluate(function () { amdaSt.all = true; amdaSt.self = true; amdaSt.g = 'ז'; amdaSt.c = '5'; amdaPaint(); });
  // ז: המפה — מקומות קבועים, סימון מהכיסא, נעדר אפור
  await p.evaluate(function () { amdaBoard('Lז5-0'); });
  await p.waitForTimeout(1200);
  await p.click('#amcb [data-md="S"]');
  await p.click('#amcb .am-chip[data-k$="אבי כהן"]');
  await p.click('#amcb [data-s="1-1-1"]');
  await p.click('#amcb .am-chip[data-k$="בני לוי"]');
  await p.click('#amcb [data-s="1-1-2"]');
  var seated = await p.$$eval('#amcb .am-seat.taken', function (a) { return a.length; });
  ok(seated === 2, 'ז: מקומות — שניים הושבו', seated);
  await p.click('#amcb [data-md="h"]');
  await p.click('#amcb [data-s="1-1-2"]');           /* בני — ביטול נוכחות מהכיסא */
  var away = await p.$eval('#amcb [data-s="1-1-2"]', function (e) { return e.className; });
  ok(/away/.test(away), 'ז: מי שלא נוכח — אפור במקומו', away);
  await p.click('#amcb [data-md="l"]');
  await p.click('#amcb [data-s="1-1-2"]');           /* בני — למד בחוברת מהכיסא, ונוכח שוב */
  var mapSt = await p.evaluate(function () {
    var sk = amdaKey('ז', '5', 'בני לוי'), s = amdaLsess('Lז5-0');
    return { here: !!amdaHadNow(s)[sk], l: amdaLrnOf(s, sk), lbl: document.querySelector('#amcb [data-s="1-1-2"]').innerHTML.indexOf('📖') >= 0 };
  });
  ok(mapSt.here && mapSt.l === 'y' && mapSt.lbl, 'ז: מהכיסא — למד בחוברת', mapSt);
  if (SHOT) await p.screenshot({ path: SHOT + '-3.png' });
  cls = await save(p);
  await p.waitForTimeout(1000);
  var seatsSheet = c.amdaTable_('עמדה — סימונים').rows.filter(function (r) { return r.join('|').indexOf('1-1-1') >= 0; }).length;
  ok(/ok/.test(cls) && seatsSheet >= 1, 'ז: נשמר, והמקום בגיליון', [cls, seatsSheet]);
  await p.evaluate(function () { document.getElementById('amcb').className = 'amda'; });
  // ט: סימון במצב אחר הוא גם נוכחות — אין צורך לסמן שוב ב"נוכח"
  await p.evaluate(function () { amdaSt.all = true; amdaSt.self = true; amdaSt.g = 'ז'; amdaSt.c = '5'; Store.set('amdaLMd', 'h'); amdaPaint(); });
  await row(0); await row(3);                        /* אבי ודני — ביטול נוכחות */
  var s9a = await state(p);
  ok(s9a.rows[0].charAt(0) === '·' && s9a.rows[3].charAt(0) === '·', 'ט: אבי ודני לא נוכחים', s9a);
  await md('p'); await row(0);                       /* אבי — השתתפות יפה */
  await p.click('#am-in [data-tb="0"]');             /* דני מסמן לעצמו השתתפות */
  await p.click('#am-in .am-nm[data-n="3"]');
  await p.waitForTimeout(2800);
  await p.evaluate(function () { amdaSt.all = true; amdaSt.self = true; amdaSt.g = 'ז'; amdaSt.c = '5'; Store.set('amdaLMd', 'h'); amdaPaint(); });
  var s9 = await state(p);
  ok(s9.rows[0].charAt(0) === '✓' && s9.rows[3].charAt(0) === '✓', 'ט: השתתפות יפה (מהמורה ומהתלמיד) — נוכח ב"נוכח" בלי לסמן שוב', s9);
  // ח: מועד רגיל
  await p.evaluate(function () {
    Store.set('amdaSess', { slot: 'B10', kind: 'd', track: amdaTrack(), lv: '', oid: 'o2', n: 0, ttl: '' });
    amdaSt.self = true; amdaSt.all = true; amdaOpen(); amdaSt.g = 'ז'; amdaSt.c = '5'; amdaPaint();
  });
  await p.waitForTimeout(800);
  var plain = await p.evaluate(function () { return { md: document.querySelectorAll('#am-in [data-md]').length, tg: document.querySelectorAll('#am-in .am-tg').length }; });
  ok(plain.md === 0 && plain.tg === 0, 'ח: מועד רגיל — בלי ניהול כיתה', plain);
  ok(!errs.length, 'בלי שגיאות בדף', errs);
  await b.close(); srv.close();
  console.log(fails ? fails + ' FAIL' : 'all ok');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
