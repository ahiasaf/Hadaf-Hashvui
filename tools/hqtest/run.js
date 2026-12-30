// חידון חנוכה (8.99.631) — השרת (hqRoute_ ב-vm), עמוד התלמיד, דף הרבנים ומסך הניהול מול אותו שרת.
// NODE_PATH=$(npm root -g) node tools/hqtest/run.js → קוד 1 אם בדיקה נכשלה. שמות מומצאים.
var M = require('../snaptest/mock.js'), http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright');
var ROOT = path.join(__dirname, '..', '..'), n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function G(W, P) { return JSON.parse(W.ctx.doGet({ parameter: P }).t); }
function P(W, o) { return JSON.parse(W.ctx.doPost({ postData: { contents: JSON.stringify(o) } }).t); }
function srv() {
  return new Promise(function (res) {
    var s = http.createServer(function (q, r) {
      var p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(ROOT, p);
      if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
      r.setHeader('content-type', /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript' :
        /\.png$/.test(f) ? 'image/png' : 'application/octet-stream');
      r.end(fs.readFileSync(f));
    }).listen(0, function () { res(s); });
  });
}
async function ctxOf(b, W, opt) {
  opt = opt || {};
  var ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, pw.devices['iPhone 13']));
  await ctx.route(/script\.google\.com/, async function (rt) {
    var u = new URL(rt.request().url()), Q = {};
    u.searchParams.forEach(function (v, k) { Q[k] = v; });
    if (Q.c != null || Q.sid != null) return rt.fulfill({ status: 200, contentType: 'text/html', body: '<html>err</html>' });
    if (opt.fail && Q.hq === 'put') { opt.fail--; return rt.abort(); }
    var out = W.ctx.doGet({ parameter: Q }).t;
    rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: out });
  });
  await ctx.route(/\/api\/gs/, function (rt) { rt.abort(); });
  return ctx;
}
(async function () {
  var W = M.makeWorld(), c = W.ctx;
  /* השבוע שבו המבחן נפתח שוב (15.12.2026): בלי "פתוח" בניהול — פתוח; "סגור" בניהול — סגור. */
  c.HQ_AGAIN_TO_ = Date.now() + 864e5; c.HQ_SHUT_TO_ = Date.now() + 864e5;
  ok(G(W, { hq: 'bdn' }).open === 1, 'again: open without admin');
  G(W, { hq: 'open', key: 'k', v: '0' });
  ok(G(W, { hq: 'bdn' }).open === 0, 'again: admin close wins');
  c.HQ_AGAIN_TO_ = 0;
  /* 30.12.2026 — המבחן פתוח כל השנה, גם בזמן הסגירה של המשחק (hqShut_). */
  G(W, { hq: 'open', key: 'k', v: '1' });
  ok(G(W, { hq: 'bdn' }).open === 1, 'year: open while game shut');
  ok(G(W, { hqg: 'onew', n: 3 }).status === 'shut', 'year: game still shut');
  G(W, { hq: 'open', key: 'k', v: '0' });
  c.HQ_SHUT_TO_ = 0; W.cache.m = {};
  var net = c.sheet_('תלמידי הרשת');
  net.getRange(1, 1, 6, 6).setValues([['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי', 'טלפון'],
    ['lapid', 'ט', '1', 'כהן', 'אבי', ''], ['lapid', 'ט', '1', 'לוי', 'בני', ''], ['lapid', 'ט', '2', 'מזרחי', 'גדי', ''],
    ['lapid', 'יא', '3', 'פרץ', 'דני', '05' + '00000001'], ['other', 'ט', '1', 'זר', 'זאב', '']]);
  ok(G(W, { hq: 'qs' }).status === 'denied', 'no key');
  var adm = G(W, { hq: 'adm', key: 'k' });
  ok(adm.status === 'ok' && adm.k && adm.qs.length === 3 && adm.qs.every(function (q) { return !q.pub; }), 'seed drafts', adm);
  ok(!W.pub.getSheetByName('חידון חנוכה — שאלות'), 'questions private');
  var K = adm.k;
  var q0 = G(W, { hq: 'qs', k: K });
  ok(q0.status === 'ok' && !q0.open && !q0.qs.length && !Object.keys(q0.cls).length, 'closed: no names, no drafts', q0);
  // שאלה חדשה (POST) + פרסום
  var sv = P(W, { action: 'hqq', key: 'k', q: { q: 'מה מדליקים?', a: ['נר', 'אש', 'מים', 'רוח'], k: 0 } });
  ok(sv.status === 'ok', 'save new', sv);
  ok(P(W, { action: 'hqq', key: 'x', q: { q: 'z', a: ['1', '2', '3', '4'], k: 0 } }).status === 'denied', 'save needs key');
  adm = G(W, { hq: 'adm', key: 'k' });
  var ids = adm.qs.map(function (q) { return q.id; });
  ok(ids.length === 4 && adm.qs[3].q === 'מה מדליקים?' && adm.qs[3].k === 0, 'saved row', adm.qs[3]);
  ok(G(W, { hq: 'qpub', key: 'k', id: ids[3], v: '1' }).status === 'ok', 'pub');
  ok(G(W, { hq: 'qpub', key: 'k', id: ids[0], v: '1' }).status === 'ok', 'pub2');
  ok(G(W, { hq: 'qpub', k: K, id: ids[1], v: '1' }).status === 'denied', 'student cannot pub');
  ok(G(W, { hq: 'qord', key: 'k', ids: [ids[3], ids[0], ids[1], ids[2]].join(',') }).status === 'ok', 'order');
  ok(G(W, { hq: 'open', key: 'k', v: '1' }).open === 1, 'open');
  var q1 = G(W, { hq: 'qs', k: K });
  ok(q1.open === 1 && q1.qs.length === 2 && q1.qs[0].id === ids[3] && q1.qs[0].k === undefined, 'published only, no key, ordered', q1.qs);
  ok(q1.cls['ט|1'] && q1.cls['ט|1'].length === 2 && q1.cls['יא|3'] && !JSON.stringify(q1.cls).match(/זאב/), 'roster lapid only', q1.cls);
  // תשובות
  var A = function (o) { return JSON.stringify(o); };
  var p1 = G(W, { hq: 'put', k: K, u: 'uAAAAAAAA1', g: 'ט', cl: '1', n: 'כהן אבי', a: A(Object.fromEntries([[ids[3], 0], [ids[0], 2]])) });
  ok(p1.status === 'ok' && !p1.dup, 'put', p1);
  ok(G(W, { hq: 'put', k: K, u: 'uAAAAAAAA1', g: 'ט', cl: '1', n: 'כהן אבי', a: A({}) }).status === 'ok', 'resend same u ok');
  ok(G(W, { hq: 'put', k: K, u: 'uBBBBBBBB1', g: 'ט', cl: '1', n: 'כהן אבי', a: A({}) }).dup === 1, 'second submission dup');
  ok(G(W, { hq: 'put', k: 'bad', u: 'uCCCCCCCC1', g: 'ט', cl: '1', n: 'לוי בני', a: A({}) }).status === 'denied', 'put bad key');
  ok(G(W, { hq: 'put', k: K, u: 'x', g: 'ט', cl: '1', n: 'לוי בני', a: A({}) }).status === 'error', 'put bad u');
  var ans = W.priv.getSheetByName('חידון חנוכה — תשובות');
  ok(ans && ans.d.length === 2, 'one row', ans && ans.d.length);
  ok(G(W, { hq: 'me', k: K, g: 'ט', cl: '1', n: 'כהן אבי' }).done === 1, 'me done');
  ok(G(W, { hq: 'me', k: K, g: 'ט', cl: '1', n: 'לוי בני' }).done === 0, 'me not done');
  // כפילות שנכנסה לגיליון (מטמון אבד) — רק הראשונה נספרת
  ans.appendRow(['2026-12-03 10:50:00', 'uDDDDDDDD1', 'ט|1|כהן אבי', 'lapid', 'ט', '1', 'כהן אבי', A(Object.fromEntries([[ids[3], 1], [ids[0], 1]]))]);
  ans.appendRow(['2026-12-03 10:51:00', 'uEEEEEEEE1', 'ט|2|מזרחי גדי', 'lapid', 'ט', '2', 'מזרחי גדי', A(Object.fromEntries([[ids[3], 0]]))]);
  ans.appendRow(['2026-12-03 10:52:00', 'uEEEEEEEE1', 'ט|2|מזרחי גדי', 'lapid', 'ט', '2', 'מזרחי גדי', A(Object.fromEntries([[ids[3], 0]]))]);
  var r = G(W, { hq: 'res', key: 'k' });
  ok(r.status === 'ok' && r.nq === 2, 'res', r);
  var t91 = r.cls.filter(function (x) { return x.g === 'ט' && x.c === '1'; })[0];
  ok(t91 && t91.n === 1 && t91.tot === 2, 'class counts', t91);
  var avi = t91 && t91.st.filter(function (s) { return s.n === 'כהן אבי'; })[0];
  ok(avi && avi.s === 1 && avi.m === '10', 'score first submission (q order)', avi);
  var beni = t91 && t91.st.filter(function (s) { return s.n === 'לוי בני'; })[0];
  ok(beni && beni.m == null, 'not answered', beni);
  var t92 = r.cls.filter(function (x) { return x.g === 'ט' && x.c === '2'; })[0];
  ok(t92 && t92.n === 1 && t92.st[0].s === 1 && t92.st[0].m === '1-', 'dup u once, missing answer', t92);
  ok(r.cls.map(function (x) { return x.g + x.c; }).join(',') === 'ט1,ט2,יא3', 'sorted', r.cls.map(function (x) { return x.g + x.c; }));
  ok(G(W, { hq: 'res' }).status !== 'ok', 'res needs access');
  ok(G(W, { hq: 'res', v: 'bad' }).status === 'denied', 'bad view key');
  ok(G(W, { hq: 'res', v: adm.vk }).status === 'ok', 'view key ok');
  // שינוי מפתח → הניקוד הבא מחושב מחדש
  P(W, { action: 'hqq', key: 'k', q: { id: ids[3], q: 'מה מדליקים?', a: ['נר', 'אש', 'מים', 'רוח'], k: 1 } });
  W.cache.m = {}; W.props.HQ_SNAP = (W.props.HQ_SNAP || '').replace(/\|[^|]*$/, '|2000-01-01T00:00:00Z');
  var snapAt = W.props.HQ_SNAP;
  var r2 = G(W, { hq: 'snap', key: 'k' });
  r = G(W, { hq: 'res', key: 'k' });
  avi = r.cls[0].st.filter(function (s) { return s.n === 'כהן אבי'; })[0];
  ok(avi.s === 0 && avi.m === '00', 'rescored', avi);
  ok(G(W, { hq: 'me', k: K, g: 'ט', cl: '1', n: 'כהן אבי' }).done === 1, 'me from snapshot');
  // מצב בדיקה + ניקוי
  ok(G(W, { hq: 'put', k: K, tst: '1', u: 'tTTTTTTTT1', g: 'ט', cl: '1', n: 'כהן אבי', a: A({}) }).status === 'ok', 'test put');
  ok(ans.d.length === 5, 'test not in real tab');
  var tc = G(W, { hq: 'tchk', key: 'k' });
  ok(tc.rows === 1 && tc.dupU === 0, 'tchk', tc);
  ok(G(W, { hq: 'tclean', key: 'k' }).gone === 1 && !W.priv.getSheetByName('חידון חנוכה — בדיקה'), 'tclean');
  ok(G(W, { hq: 'bdn' }).np === 2, 'bdn');
  // חריג לכיתה (8.99.666): ט׳1 בלי השאלה השנייה — לפי MD5 של הנוסח
  var hx = function (t) { return require('crypto').createHash('md5').update(String(t).trim()).digest('hex').slice(0, 12); };
  var Q2 = G(W, { hq: 'adm', key: 'k' }).qs.filter(function (q) { return q.id === ids[0]; })[0];
  ok(G(W, { hq: 'hide', k: K, g: 'ט', cl: '1', h: hx(Q2.q) }).status === 'denied', 'hide needs key');
  ok(G(W, { hq: 'hide', key: 'k', g: 'ט', cl: '1', h: 'ffffffffffff' }).status === 'error', 'hide unknown hash');
  var hd = G(W, { hq: 'hide', key: 'k', g: 'ט', cl: '1', h: hx(Q2.q) });
  ok(hd.status === 'ok' && hd.hid.join() === '2' && hd.see === 1, 'hide set', hd);
  ok(!W.pub.getSheetByName('חידון חנוכה — חריגים') && W.priv.getSheetByName('חידון חנוכה — חריגים'), 'hide tab private');
  var qh = G(W, { hq: 'qs', k: K });
  ok(qh.hide['ט|1'] && qh.hide['ט|1'].join() === ids[0] && qh.qs.length === 2, 'qs carries hide', qh.hide);
  r = G(W, { hq: 'res', key: 'k' });
  t91 = r.cls.filter(function (x) { return x.g === 'ט' && x.c === '1'; })[0];
  t92 = r.cls.filter(function (x) { return x.g === 'ט' && x.c === '2'; })[0];
  avi = t91.st.filter(function (s) { return s.n === 'כהן אבי'; })[0];
  ok(r.nq === 2 && t91.nq === 1 && avi.m === '0' && t92.nq === undefined && t92.st[0].m.length === 2, 'hidden class scored on its questions', t91);
  ok(G(W, { hq: 'bdn' }).hd === 1, 'bdn hd');
  ok(G(W, { hq: 'bonus', k: K, g: 'ט', cl: '1', b: '4' }).status === 'denied', 'bonus needs key');
  var bo = G(W, { hq: 'bonus', key: 'k', g: 'ט', cl: '1', b: '4' });
  ok(bo.status === 'ok' && bo.b === 4 && G(W, { hq: 'qs', k: K }).bonus['ט|1'] === 4, 'bonus set', bo);
  r = G(W, { hq: 'res', key: 'k' });
  ok(r.cls.filter(function (x) { return x.g === 'ט' && x.c === '1'; })[0].b === 4 && !r.cls.filter(function (x) { return x.c === '2'; })[0].b, 'bonus in snapshot');
  G(W, { hq: 'bonus', key: 'k', g: 'ט', cl: '1', b: '0' });
  // נעילה תפוסה → busy, הלקוח ינסה שוב
  W.busy = { doc: 1, user: 1 };
  ok(G(W, { hq: 'put', k: K, u: 'uFFFFFFFF1', g: 'יא', cl: '3', n: 'פרץ דני', a: A({}) }).status === 'busy', 'busy');
  W.busy = null;

  var s = await srv(), port = s.address().port, b = await pw.chromium.launch();
  try {
    // תלמיד: פרץ דני — השליחה הראשונה נכשלת, ממשיכים לנסות, ואז נשמר
    var opt = { fail: 99 }, ctx = await ctxOf(b, W, opt), p = await ctx.newPage();
    p.on('pageerror', function (e) { fails++; console.log('PAGEERR', e.message); });
    await p.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p.waitForSelector('[data-g]');
    var gr = await p.$$eval('[data-g]', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(gr.join(',') === 'ט׳,י״א', 'grades', gr);
    await p.click('[data-g="יא"]'); await p.click('[data-c="3"]');
    await p.click('[data-i="0"]');
    await p.waitForSelector('.intro');
    ok((await p.textContent('.intro')).replace(/\s+/g, ' ').indexOf('במבחן יש 2 שאלות.') >= 0 && (await p.textContent('.intro .in-hl')).indexOf('פרסים') >= 0 && !(await p.$('.opt')) && (await p.textContent('#go')) === 'הבנתי' && await p.$eval('#bk', function (e) { return e.hidden; }), 'intro screen', await p.textContent('.intro'));
    await p.click('#go');
    await p.waitForSelector('.opt');
    ok(!(await p.$('.intro')), 'after הבנתי — q1');
    ok((await p.textContent('.who')).indexOf('פרץ דני') >= 0, 'name on quiz');
    ok(!(await p.$eval('#go', function (e) { return e.disabled; })) && await p.$eval('#bk', function (e) { return e.hidden; }), 'next open, no back on q1');
    // דילוג: "הבא" בלי תשובה → שאלה 2; "הקודם" → חזרה לשאלה 1
    await p.click('#go');
    ok(!(await p.$('.intro')), 'no intro on q2');
    ok((await p.textContent('.pn')).indexOf('2') >= 0 && !(await p.$('.opt.on')) && (await p.textContent('#go')) === 'שליחת התשובות', 'skip to q2');
    // שליחה כששתי השאלות פתוחות → תזכורת עם המספרים 1 ו-2
    await p.click('#go');
    await p.waitForSelector('.miss');
    var nums = await p.$$eval('[data-qi]:not(.ok)', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(nums.join() === '1,2' && (await p.textContent('.miss h3')) === 'לא ענית על 2 שאלות' && await p.$eval('#bar', function (e) { return e.hidden; }), 'missing reminder', nums);
    ok(!ans.d.some(function (r) { return r[6] === 'פרץ דני'; }), 'reminder did not send');
    await p.click('[data-qi="1"]');
    ok((await p.textContent('.pn')).indexOf('2') >= 0, 'jump to q2');
    await p.click('#bk');
    ok((await p.textContent('.pn')).indexOf('1') >= 0 && !(await p.$eval('#bk', function (e) { return e.hidden; })) === false, 'back to q1');
    var opts = await p.$$eval('.opt .t b', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(opts.length === 4 && opts.slice().sort().join() === ['נר', 'אש', 'מים', 'רוח'].sort().join(), '4 answers', opts);
    // בוחרים "אש" (מקור 1) — לא משנה איפה הוא על המסך
    var ix = opts.indexOf('אש');
    await p.click('.opt >> nth=' + ix);
    ok(await p.$eval('.opt.on .t b', function (e) { return e.textContent; }) === 'אש', 'highlight');
    await p.reload(); await p.waitForSelector('.opt');
    ok(await p.$eval('.opt.on .t b', function (e) { return e.textContent; }) === 'אש', 'progress kept after reload');
    var opts2 = await p.$$eval('.opt .t b', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(opts2.join() === opts.join(), 'same order after reload');
    await p.click('#go');
    ok((await p.textContent('.pn')).indexOf('2') >= 0, 'q2');
    await p.click('.opt >> nth=0');
    ok((await p.textContent('#go')) === 'שליחת התשובות', 'send label');
    await p.click('#go');
    await p.waitForSelector('.wt-n');
    var n1 = +(await p.textContent('.wt-n'));
    ok(n1 >= 28 && n1 <= 30 && (await p.textContent('.wt')).indexOf('אנא המתן עד שהמבחן ייקלט') >= 0 && (await p.textContent('.wt')).indexOf('עד 30 שניות') >= 0, 'countdown shown', n1);
    await p.waitForTimeout(2200);
    ok(+(await p.textContent('.wt-n')) < n1, 'countdown ticks');
    await ctx.setOffline(true);
    await p.waitForFunction(function () { return (document.querySelector('.wt') || {}).textContent.indexOf('אין קליטה') >= 0; });
    ok(true, 'no reception msg');
    await ctx.setOffline(false);
    await p.evaluate(function () { var q = JSON.parse(localStorage.getItem('df:hqQ')); q.dl = Date.now() - 1000; localStorage.setItem('df:hqQ', JSON.stringify(q)); });
    await p.waitForFunction(function () { var e = document.querySelector('.wt'); return e && !document.querySelector('.wt-n') && e.textContent.indexOf('עדיין לא נקלטה') >= 0; });
    ok(true, 'countdown over, still trying');
    ok(ans.d.filter(function (r) { return r[6] === 'פרץ דני'; }).length === 0, 'not yet');
    // פתיחה מחדש — השליחה ממשיכה
    opt.fail = 0;
    await p.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p.waitForFunction(function () { var e = document.querySelector('.sok'); return e && e.textContent.indexOf('התשובות נשמרו') >= 0; });
    var row = ans.d.filter(function (r) { return r[6] === 'פרץ דני'; });
    ok(row.length === 1 && JSON.parse(row[0][7])[ids[3]] === 1, 'saved raw original index', row);
    await p.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p.waitForFunction(function () { var e = document.querySelector('.sok'); return e && e.textContent.indexOf('כבר ענית') >= 0; });
    ok(true, 'already answered');
    // מחשב משותף: "מבחן חדש — לתלמיד אחר" → בחירת שם, ושם אחר מתחיל מבחן
    ok(await p.isVisible('.hj img') && (await p.getAttribute('.hj a', 'href')).indexOf('join') >= 0 && (await p.getAttribute('.hj a', 'href')).indexOf('inst=lapid') > 0, 'join card');
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/hq-join.png' });
    // "אני מצטרף" מטלפון — ההרשמה נפתחת, והלחיצה נרשמת
    var pop = await Promise.all([ctx.waitForEvent('page'), p.click('#hjGo')]);
    ok(pop[0].url().indexOf('inst=lapid') > 0, 'phone opens join', pop[0].url());
    await pop[0].close();
    var jsh = W.priv.getSheetByName('חידון חנוכה — הצטרפות');
    for (var w8 = 0; w8 < 40 && !(jsh && jsh.getLastRow() > 1); w8++) { await p.waitForTimeout(100); jsh = W.priv.getSheetByName('חידון חנוכה — הצטרפות'); }
    var jr = jsh ? jsh.getDataRange().getValues() : [];
    ok(jr.length === 2 && jr[1][3] === 'פרץ דני' && jr[1][4] === 'טלפון' && String(jr[1][5]).indexOf('05' + '00000001') >= 0, 'phone join row', jr);
    ok(!W.pub.getSheetByName('חידון חנוכה — הצטרפות'), 'join tab private');
    // ממחשב — לא נפתח דבר; "נשלח לך קישור" רק אחרי שנרשם
    var ctxD = await b.newContext({ serviceWorkers: 'block' });
    await ctxD.route(/script\.google\.com/, function (rt) {
      var u = new URL(rt.request().url()), Q = {}; u.searchParams.forEach(function (v, k) { Q[k] = v; });
      rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: W.ctx.doGet({ parameter: Q }).t });
    });
    await ctxD.route(/\/api\/gs/, function (rt) { rt.abort(); });
    var pd = await ctxD.newPage(), popN = 0;
    ctxD.on('page', function () { popN++; });
    await pd.goto('http://localhost:' + port + '/chidon?k=' + K);
    await pd.evaluate(function () { localStorage.setItem('df:hqMine', JSON.stringify({ g: 'יא', c: '3', n: 'פרץ דני' })); });
    await pd.goto('http://localhost:' + port + '/chidon?k=' + K);
    await pd.waitForSelector('#hjGo');
    await pd.click('#hjGo');
    await pd.waitForFunction(function () { var e = document.getElementById('hjM'); return e && e.className.indexOf('ok') > 0; });
    ok(popN === 0 && (await pd.textContent('#hjM')).indexOf('וואטסאפ') >= 0 && !(await pd.isVisible('#hjGo')), 'pc message, no tab');
    jr = W.priv.getSheetByName('חידון חנוכה — הצטרפות').getDataRange().getValues();
    ok(jr.length === 3 && jr[2][4] === 'מחשב', 'pc join row', jr);
    var jn = G(W, { hq: 'adm', key: 'k' }).jn;
    ok(jn.length === 2 && jn[0][4] === 1 && jn[1][4] === 0, 'admin list', jn);
    ok(G(W, { hq: 'join', g: 'יא', cl: '3', n: 'x' }).status === 'denied', 'join needs key');
    if (process.env.SHOT) await pd.screenshot({ path: process.env.SHOT + '/hq-join-pc.png' });
    await ctxD.close();
    ok(await p.isVisible('#go') && (await p.textContent('#go')).indexOf('תלמיד אחר') >= 0 && !(await p.isVisible('#bk')), 'again button');
    await p.click('#go');
    await p.waitForSelector('[data-g]');
    ok(!(await p.evaluate(function () { return localStorage.getItem('df:hqMine'); })), 'mine cleared');
    await p.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p.waitForSelector('[data-g]');
    ok(true, 'reload stays on pick');
    // טלפון אחר, אותו שם — "כבר ענית" מהשרת
    var ctx2 = await ctxOf(b, W), p2 = await ctx2.newPage();
    await p2.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p2.click('[data-g="יא"]'); await p2.click('[data-c="3"]'); await p2.click('[data-i="0"]');
    await p2.waitForFunction(function () { var e = document.querySelector('.sok'); return e && e.textContent.indexOf('כבר ענית') >= 0; });
    ok(true, 'other phone already answered');
    // קישור בלי מפתח
    var ctx5 = await ctxOf(b, W), p5 = await ctx5.newPage();
    await p5.goto('http://localhost:' + port + '/chidon');
    ok((await p5.textContent('#msg')).indexOf('אינו פעיל') >= 0, 'no key msg');
    // סגור
    G(W, { hq: 'open', key: 'k', v: '0' });
    var ctx3 = await ctxOf(b, W), p3 = await ctx3.newPage();
    await p3.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p3.waitForFunction(function () { var e = document.getElementById('msg'); return e && !e.hidden && e.textContent === 'החידון עוד לא פתוח'; });
    ok(true, 'closed');
    // רבנים — קישור עם מפתח, בלי שום הרשמה
    var ctx4 = await ctxOf(b, W), p4 = await ctx4.newPage();
    p4.on('pageerror', function (e) { fails++; console.log('PAGEERR4', e.message); });
    await p4.goto('http://localhost:' + port + '/chidon?v=' + adm.vk);
    await p4.waitForSelector('[data-c]');
    ok(await p4.$$eval('[data-c]', function (x) { return x.length; }) === 2 && !(await p4.$('.grp')), 'rabbi: grade then class chips, nothing before class');
    await p4.click('[data-c="1"]');
    var hs = await p4.$$eval('.grp', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(hs.length === 1 && hs[0] === 'כיתה ט׳1 · 1 מתוך 2 ענו', 'rabbi one class (ט׳1)', hs);
    ok((await p4.textContent('.row.no')).indexOf('לא ענה') >= 0, 'rabbi not answered');
    ok(/^\d+\/(\d+)$/.test(await p4.textContent('.row.ch .sc')) && +(await p4.textContent('.row.ch .sc')).split('/')[1] % 5 === 0, 'rabbi score in points (x5)', await p4.textContent('.row.ch .sc'));
    ok((await p4.textContent('.up')).indexOf('עודכן') >= 0, 'updated label');
    await p4.click('[data-g="יא"]');
    ok(!(await p4.$('.grp')), 'grade switch clears class');
    await p4.click('[data-c="3"]');
    var hs2 = await p4.$$eval('.grp', function (x) { return x.map(function (e) { return e.textContent; }); });
    ok(hs2.length === 1 && hs2[0].indexOf('י״א 3') >= 0, 'grade switch', hs2);
    await p4.goto('http://localhost:' + port + '/chidon?v=bad');
    await p4.waitForFunction(function () { var e = document.getElementById('msg'); return e && !e.hidden && e.textContent.indexOf('אינו פעיל') >= 0; });
    ok(true, 'bad view key');
    await p3.evaluate(function () { localStorage.setItem('df:cfg', JSON.stringify({ readKey: 'k' })); });
    // ניהול
    await p3.goto('http://localhost:' + port + '/#admin');
    await p3.evaluate(function () { if (window.admGo) admGo('hq'); });
    await p3.waitForSelector('#hqa .hq-tabs', { timeout: 15000, state: 'attached' });
    ok(!(await p3.$('#hqa .hq-q')), 'tab main: no questions');
    ok((await p3.inputValue('.hq-lnk >> nth=1')).indexOf('/chidon?v=' + adm.vk) >= 0, 'admin rabbi link');
    await p3.evaluate(function () { hqaTab('r'); });
    await p3.waitForFunction(function () { return (document.getElementById('hqa').textContent || '').indexOf('מתוך 2 ענו') >= 0; }, null, { timeout: 15000 }).catch(function () {});
    ok((await p3.textContent('#hqa')).indexOf('כיתה ט׳1 · 1 מתוך 2 ענו') >= 0 && !(await p3.$('#hqa .hq-lnk')), 'tab who answered');
    await p3.evaluate(function () { hqaTab('q'); });
    ok((await p3.$$('#hqa .hq-q')).length === 4 && !(await p3.$('#hqa .hq-lnk')), 'tab questions');
    // חריג בעמוד: ט׳1 רואה שאלה אחת, המקסימום כמו לכולם (2 × 5)
    G(W, { hq: 'open', key: 'k', v: '1' }); W.cache.m = {};
    G(W, { hq: 'bonus', key: 'k', g: 'ט', cl: '1', b: '4' });
    var ctx5 = await ctxOf(b, W, {}), p5 = await ctx5.newPage();
    p5.on('pageerror', function (e) { fails++; console.log('PAGEERR', e.message); });
    await p5.goto('http://localhost:' + port + '/chidon?k=' + K);
    await p5.waitForSelector('[data-g]');
    await p5.click('[data-g="ט"]'); await p5.click('[data-c="1"]');
    await p5.click('[data-i="1"]');
    await p5.waitForSelector('.intro');
    var it5 = (await p5.textContent('.intro')).replace(/\s+/g, ' ');
    ok(it5.indexOf('במבחן יש 1 שאלות') >= 0 && it5.indexOf('14 נקודות') >= 0 && it5.indexOf('נכון על 10 שאלות') >= 0, 'hidden class intro (+bonus 4)', it5);
    await p5.click('#go'); await p5.waitForSelector('.opt');
    ok((await p5.textContent('#go')) === 'שליחת התשובות' && (await p5.textContent('.qt')) === 'מה מדליקים?', 'hidden class: one question');
    await ctx5.close();
    // ביטול החריג
    ok(G(W, { hq: 'bonus', key: 'k', g: 'ט', cl: '1', b: '0' }).status === 'ok' && !G(W, { hq: 'qs', k: K }).bonus['ט|1'], 'bonus cleared');
    var hc = G(W, { hq: 'hide', key: 'k', g: 'ט', cl: '1', h: '' });
    ok(hc.status === 'ok' && !G(W, { hq: 'qs', k: K }).hide['ט|1'], 'hide cleared', hc);
  } finally { await b.close(); s.close(); }
  console.log(fails ? 'FAILED ' + fails + '/' + n : 'OK ' + n);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log('ERR', e); process.exit(1); });
