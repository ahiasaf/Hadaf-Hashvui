/* בדיקה: מבצע חנוכה — דף ב בלי מסך סיום באמצע (8.99.687).
   learn.html האמיתי מול apps-script.gs ב-vm (התשתית של olddaf.js). בזמן המבצע (HnkOn):
   פותחים את דף ב (ע״א, כמו הכפתור בבית), לוחצים "הבא" עד הסוף. בודקים: אין מסך סיום
   אחרי ע״א, ממשיכים ל-ע״ב בלי טעינה, מסך הסיום בסוף ע״ב עם "סיימת את דף ב", החידון
   (qFlat_) של שני העמודים, ושני השבועות (ב. ו-ב:) מסומנים במכשיר ובשרת.
   מחוץ לזמן המבצע — הבדיקה מדלגת. הרצה: node tools/learntest/hnkjoin.js
   ---- (הכותרת המקורית של olddaf.js:) */
/* בדיקה: השלמה של דף ישן נספרת ונשמרת (8.99.579).
   ============================================================
   learn.html האמיתי בדפדפן, מול apps-script.gs שרץ ב-vm (גיליון בזיכרון).
   תלמיד רשום (שורה ב"לומדים" דרך השרת עצמו) פותח דף של שבוע שעבר, מתקדם
   בלחיצות "הבא" עד הסוף, ויוצא. בודקים:
   א. במכשיר — `df:learned` עם השבוע של הדף, ו-`df:pos` נשמר.
   ב. בשרת — שורות התקדמות ושורת סיום ב"לימוד" עם השבוע והדף של הדף עצמו.
   ג. התור במכשיר התרוקן (השורה אומתה).
   ד. לא נשאלה שאלת "עם מי למדת" בדף ישן.
   ה. אותו דבר בדף של השבוע (שלא נשבר).
   ו. דף של שבוע שעוד לא הגיע — לא מסומן ולא נשלח.
   הרצה:  node tools/learntest/olddaf.js   (קוד 1 בכישלון) */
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

var ME = { id: 'Dtsthnk1', first: 'בדיקה', last: 'Tst', inst: (C.INSTITUTIONS[0] || {}).code || 'x',
           grade: 'ח׳', klass: '2', phone: '0000000001', role: 'stu' };

/* ההרשמה — דרך השרת עצמו, כמו ש-join.html שולח. */
W.ctx.doPost({ postData: { contents: JSON.stringify({ action: 'row', tab: 'לומדים', cols: JSON.stringify([
  ['מזהה', ME.id], ['שם פרטי', ME.first], ['שם משפחה', ME.last], ['קוד ישיבה', ME.inst],
  ['שכבה', ME.grade], ['כיתה', ME.klass], ['טלפון', ME.phone], ['תפקיד', 'תלמיד']
]) }) }, parameter: {} });

function unitQ(w) {
  var r = rowOf(w), am = r[3] === 'א' ? 1 : r[3] === 'ב' ? 2 : 0;
  return 'daf=' + encodeURIComponent(r[2]) + (am ? '&amud=' + am : '');
}
function dafName(w) { var r = rowOf(w); return r[2] + (r[3] === 'א' ? '.' : r[3] === 'ב' ? ':' : ''); }


var W1 = -1, W2 = -1;
T.cal.forEach(function (r, i) { if (r[2] === 'ב' && r[3] === 'א') W1 = i; if (r[2] === 'ב' && r[3] === 'ב') W2 = i; });
if (!C.HnkOn()) { console.log('לא בזמן המבצע — דילוג'); process.exit(0); }

serve().then(function (srv) {
  var base = 'http://127.0.0.1:' + srv.address().port;
  return chromium.launch().then(function (b) {
    return b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } }).then(function (ctx) {
      return ctx.route(/script\.google(usercontent)?\.com/, bridge)
        .then(function () { return ctx.route(/gstatic|googleapis|fonts\.g|github/, function (r) { return r.abort(); }); })
        .then(function () { return ctx.route(/docs\.google\.com/, sheetRoute); })
        .then(function () {
          return ctx.addInitScript(function (me) {
            if (sessionStorage.getItem('seed')) return;
            sessionStorage.setItem('seed', '1');
            localStorage.setItem('df:me', JSON.stringify(me));
            localStorage.setItem('df:dev-id', JSON.stringify('Dtsthnkdev'));
            localStorage.setItem('df:gate', '1');
          }, ME);
        })
        .then(function () { return ctx.newPage(); })
        .then(function (p) {
          var errs = [], sheetAm1 = false, loads = 0, n1 = 0, clicks = 0;
          p.on('pageerror', function (e) { errs.push(e.message); });
          p.on('load', function () { loads++; });
          var url = base + '/learn.html?mas=' + encodeURIComponent(C.TrackBase(TR)) + '&' + unitQ(W1);
          return p.goto(url, { waitUntil: 'load' })
            .then(function () { return p.waitForFunction(function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && READY_AT > 0; }, null, { timeout: 30000 }); })
            .then(function () { return p.waitForTimeout(600); })
            .then(function () { return p.evaluate(function () {
              /* שאלה אחת בכל עמוד (החידות מגיעות מהפירוש — כאן מדומות). */
              var c1 = amudCut(BUILT, 1).flat, c2 = amudCut(BUILT, 2).flat, QS = {};
              QS[c1[2].n] = 1; QS[c2[3].n] = 1; window.__QA = c1[2].n;
              qVisible_ = function (n) { return QS[n] ? [{ q: 'שאלה ' + n, a: ['כן', 'לא'], correct: 0 }] : []; };
              return { am: S.am, n: FLAT.length, q: qFlat_().length, pq: pageQs_().length }; }); })
            .then(function (s0) {
              ok(s0.am === 1, 'נפתח ע״א');
              ok(s0.q === 20, 'החידון בע״א — של שני העמודים (' + s0.q + ' קטעים)');
              ok(s0.pq === 2, 'שאלות החידון בע״א — של שני העמודים (' + s0.pq + ')');
              n1 = s0.n;
              function step() {
                return p.evaluate(function () { return { am: S.am, idx: IDX, n: FLAT.length, sheet: document.getElementById('done').className.indexOf('on') >= 0,
                  lbl: document.getElementById('next').textContent }; }).then(function (s) {
                  if (s.am === 1 && s.sheet) sheetAm1 = true;
                  if (s.am === 1 && s.idx === s.n - 1) console.log('     הכפתור בקטע האחרון של ע״א: ' + s.lbl);
                  if (s.sheet || clicks > 60) return s;
                  clicks++;
                  return p.waitForTimeout(470).then(function () { return p.click('#next', { force: true }); })
                    .then(function () { return p.waitForTimeout(60); }).then(step);
                });
              }
              return step();
            })
            .then(function (s) {
              ok(!sheetAm1, 'אין מסך סיום אחרי ע״א');
              ok(s.am === 2 && s.sheet, 'מסך הסיום — בסוף ע״ב (' + clicks + ' לחיצות)');
              ok(loads === 1, 'המעבר ל-ע״ב בלי טעינת עמוד (' + loads + ')');
              return p.evaluate(function () { return { sub: document.getElementById('done-sub').textContent, q: qFlat_().length, pre: QF_PRE,
                dots: document.querySelectorAll('#done-q .dq-dots i').length, l: JSON.parse(localStorage.getItem('df:learned') || '{}') }; });
            })
            .then(function (r) {
              console.log('     "' + r.sub + '"');
              ok(r.sub === C.JOIN.weekDoneDaf.replace('{daf}', 'ב'), 'הכותרת: סיימת את דף ב');
              ok(r.q === 20 && r.pre === n1, 'החידון בע״ב — של שני העמודים');
              ok(r.dots === 2, 'במסך הסיום — שתי השאלות, משני העמודים (' + r.dots + ')');
              return p.click('#dq-back').then(function () { return p.waitForTimeout(800); })
                .then(function () { return p.evaluate(function () { return { am: S.am, n: FLAT[IDX].n, a: window.__QA }; }); })
                .then(function (g) { ok(g.am === 1 && g.n === g.a, '"חזרה לדף" — לשאלה שלא נענתה בע״א ' + JSON.stringify(g)); return r; });
            })
            .then(function (r) {
              ok(!!r.l[TR + '|' + (W1 + 1)] && !!r.l[TR + '|' + (W2 + 1)], 'במכשיר — ב. ו-ב: מסומנים');
              return p.waitForTimeout(6000);
            })
            .then(function () {
              var D = rows('לימוד').filter(function (r) { return r['מזהה'] === ME.id && (r['קטע'] === '' || r['קטע'] === r['מתוך']); });
              var wks = {}; D.forEach(function (r) { wks[r['שבוע']] = 1; });
              ok(wks[String(W1 + 1)] && wks[String(W2 + 1)], 'בשרת — שורות סיום לשבוע ' + (W1 + 1) + ' ול-' + (W2 + 1) + ' (' + Object.keys(wks).join(',') + ')');
              ok(!errs.length, 'בלי שגיאות' + (errs.length ? ' — ' + errs.join(' | ') : ''));
            });
        });
    }).then(function () { return b.close(); }, function (e) { console.log(e); fail++; return b.close(); });
  }).then(function () { srv.close(); console.log(fail ? '\n' + fail + ' נכשלו' : '\nהכל עבר'); process.exit(fail ? 1 : 0); });
});
