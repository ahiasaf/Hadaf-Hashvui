/* בדיקה: לימוד לפי קטעים — "נספר" (8.99.688).
   (התשתית — העתק של olddaf.js.)
   learn.html האמיתי בדפדפן, מול apps-script.gs ב-vm. השעון בדף מוזז (Date.now)
   כדי לדמות זמן קריאה בלי לחכות. לכל קטע — "קריאה" של 30 שנ' או מעבר מיידי.
   א. קריאה רצינית — "כן" בשורת הסיום, השרת סופר את הדף, ההודעה "נספר".
   ב. מעבר מהיר — "לא", השרת אינו סופר, ההודעה "לא נספר", בלי ✓ לתלמיד.
   ג. 20% מהירים — "כן". ד. 25% מהירים — "לא".
   ה. קריאה חוזרת בנחת אחרי "לא" — שורה חדשה "כן", ונספר.
   ו. שורה ישנה בלי "נספר" — עשר הדקות כמו קודם. ז. בלי שגיאות בדף.
   הרצה:  NODE_PATH=$(npm root -g) node tools/learntest/seg.js
--- (מכאן: הערת הקובץ המקורי) ---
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


var ME = { id: 'Dtstseg1', first: 'בדיקה', last: 'Tst', inst: (C.INSTITUTIONS[0] || {}).code || 'x',
           grade: 'ח׳', klass: '2', phone: '0000000002', role: 'stu' };
W.ctx.doPost({ postData: { contents: JSON.stringify({ action: 'row', tab: 'לומדים', cols: JSON.stringify([
  ['מזהה', ME.id], ['שם פרטי', ME.first], ['שם משפחה', ME.last], ['קוד ישיבה', ME.inst],
  ['שכבה', ME.grade], ['כיתה', ME.klass], ['טלפון', ME.phone], ['תפקיד', 'תלמיד']
]) }) }, parameter: {} });
function unitQ(w) {
  var r = rowOf(w), am = r[3] === 'א' ? 1 : r[3] === 'ב' ? 2 : 0;
  return 'daf=' + encodeURIComponent(r[2]) + (am ? '&amud=' + am : '');
}
function srvOk(w) {
  var K = W.ctx.lrnKeys_(false, function (x) { return x; }), k = ME.id + '|' + W.ctx.rafKey_(TR) + '|' + rowOf(w)[2];
  return K[k] ? { ok: !!K[k].ok, whole: !!K[k].whole, sg: K[k].sg } : null;
}
function finRows(w) {
  return rows('לימוד').filter(function (r) { return r['מזהה'] === ME.id && r['שבוע'] === String(w + 1) && r['קטע'] !== '' && r['קטע'] === r['מתוך']; });
}
/* fast(i) — האם הקטע i עובר מהר. */
function read(ctx, base, w, fast) {
  return ctx.newPage().then(function (p) {
    var errs = [];
    p.on('pageerror', function (e) { errs.push(e.message); });
    var url = base + '/learn.html?mas=' + encodeURIComponent(C.TrackBase(TR)) + '&' + unitQ(w) + '&hop=1&at=start';
    return p.goto(url, { waitUntil: 'load' })
      .then(function () { return p.waitForFunction(function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && READY_AT > 0; }, null, { timeout: 30000 }); })
      .then(function () { return p.waitForTimeout(600); })
      .then(function () { return p.evaluate(function () { if (IDX !== 0) go(0); return FLAT.length; }); })
      .then(function (n) {
        var i = 0;
        function step() {
          return p.evaluate(function () { return { idx: IDX, n: FLAT.length, done: DONE_SEEN }; }).then(function (s) {
            if (s.done || i > s.n + 5) return s;
            var dwell = fast(s.idx, s.n) ? 0 : 30000;
            i++;
            return p.evaluate(function (d) { window.__sk += d; }, dwell)
              .then(function () { return p.waitForTimeout(470); })
              .then(function () { return p.click('#next', { force: true }); })
              .then(function () { return p.waitForTimeout(60); }).then(step);
          });
        }
        return step();
      })
      .then(function () { return p.waitForTimeout(300); })
      .then(function () {
        return p.evaluate(function () {
          var dn = document.getElementById('done'), sg = document.getElementById('done-sg'), t = document.getElementById('toast');
          return { sheet: dn.className.indexOf('on') >= 0, sg: sg && sg.style.display !== 'none' ? sg.textContent : '',
                   toast: t ? t.textContent : '', last: SG_LAST, rev: REV_LAST,
                   h: document.getElementById('done-h').textContent, seal: document.querySelector('#done .seal').textContent };
        });
      })
      .then(function (r) {
        return p.evaluate(function () {
          Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
          document.dispatchEvent(new Event('visibilitychange'));
        }).then(function () { return p.waitForTimeout(7000); })
          .then(function () { return p.evaluate(function () { try { return JSON.parse(localStorage.getItem('df:learn-q') || '[]').length; } catch (e) { return -1; } }); })
          .then(function (ql) { r.q = ql; r.errs = errs; return p.close().then(function () { return r; }); });
      });
  });
}
function check(label, r, want) {
  var shown = r.sheet ? r.sg : r.toast;
  ok(r.last === want, label + ': ההכרעה במכשיר "' + r.last + '" (צפוי "' + want + '")');
  ok(shown === (want === 'כן' ? (r.sheet ? '' : C.JOIN.markedOk) : (r.sheet ? C.UI.segNoP : C.UI.segNo)),
     label + ': מה שהתלמיד רואה — "' + shown + '"');
  ok(r.q === 0, label + ': התור התרוקן (' + r.q + ')');
  ok(!r.errs.length, label + ': בלי שגיאות' + (r.errs.length ? ' — ' + r.errs.join(' | ') : ''));
}
var WS = [];
for (var w = 2; w < NOWWK && WS.length < 4; w++) if (dafOk(w) && !rowOf(w)[3]) WS.push(w);

serve().then(function (srv) {
  var base = 'http://127.0.0.1:' + srv.address().port;
  console.log('מסלול ' + TR + ' · שבועות ' + WS.map(function (x) { return x + 1; }).join(','));
  return chromium.launch().then(function (b) {
    return b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } }).then(function (ctx) {
      return ctx.route(/script\.google(usercontent)?\.com/, bridge)
        .then(function () { return ctx.route(/gstatic|googleapis|fonts\.g|github/, function (r) { return r.abort(); }); })
        .then(function () { return ctx.route(/docs\.google\.com/, sheetRoute); })
        .then(function () {
          return ctx.addInitScript(function (me) {
            var real = Date.now.bind(Date);
            window.__sk = +sessionStorage.getItem('sk') || 0;
            Date.now = function () { return real() + window.__sk; };
            window.addEventListener('pagehide', function () { sessionStorage.setItem('sk', String(window.__sk)); });
            if (sessionStorage.getItem('seed')) return;
            sessionStorage.setItem('seed', '1');
            localStorage.setItem('df:me', JSON.stringify(me));
            localStorage.setItem('df:dev-id', JSON.stringify('Dtstsegdev'));
            localStorage.setItem('df:gate', '1');
          }, ME);
        })
        .then(function () { return read(ctx, base, WS[0], function () { return false; }); })
        .then(function (r) {
          console.log('\n— א. קריאה רצינית (שבוע ' + (WS[0] + 1) + ')');
          check('א', r, 'כן');
          var f = finRows(WS[0]), s = srvOk(WS[0]);
          ok(f.length && f[f.length - 1]['נספר'] === 'כן', 'א: בשרת — "נספר: כן" בשורת הסיום');
          ok(s && s.ok, 'א: השרת סופר את הדף (' + JSON.stringify(s) + ')');
          return read(ctx, base, WS[1], function () { return true; });
        })
        .then(function (r) {
          console.log('\n— ב. מעבר מהיר (שבוע ' + (WS[1] + 1) + ')');
          check('ב', r, 'לא');
          var f = finRows(WS[1]), s = srvOk(WS[1]);
          ok(f.length && f[f.length - 1]['נספר'] === 'לא', 'ב: בשרת — "נספר: לא"');
          ok(s && s.whole && !s.ok && s.sg === 0, 'ב: השרת אינו סופר (' + JSON.stringify(s) + ')');
          var mins = +f[f.length - 1]['זמן בדף (דקות)'];
          console.log('     הזמן בשורה: ' + mins + ' דק׳ (ההכרעה גוברת על עשר הדקות)');
          return read(ctx, base, WS[2], function (i, n) { return i < Math.floor(n * 0.2); });
        })
        .then(function (r) {
          console.log('\n— ג. 20% מהירים (שבוע ' + (WS[2] + 1) + ')');
          check('ג', r, 'כן');
          var s = srvOk(WS[2]);
          ok(s && s.ok, 'ג: השרת סופר (' + JSON.stringify(s) + ')');
          return read(ctx, base, WS[3], function (i, n) { return i < Math.floor(n * 0.2) + 1; });
        })
        .then(function (r) {
          console.log('\n— ד. יותר מ-20% מהירים (שבוע ' + (WS[3] + 1) + ')');
          check('ד', r, 'לא');
          var s = srvOk(WS[3]);
          ok(s && !s.ok, 'ד: השרת אינו סופר (' + JSON.stringify(s) + ')');
          /* השולחן (chReal_): "לא נספר" אינו ✓ שנראה (8.99.689). */
          var R = W.ctx.chReal_({ test: false }, function (x) { return x; }, 0)[ME.id] || {};
          ok((R.v || []).length === 2 && (R.w || []).length === 2 && R.sn === 1,
             'שולחן: ✓ רק על שני הדפים שנספרו (v=' + (R.v || []).length + ' w=' + (R.w || []).length + ')');
          /* הניהול (lrnTime_): נספרו 2 · לא נספרו 2. */
          var LT = W.ctx.lrnTime_(), sy = 0, sn = 0;
          (LT.sg || []).forEach(function (x) { sy += x.y; sn += x.n; });
          ok(sy === 2 && sn === 2, 'ניהול: נספרו ' + sy + ' · לא נספרו ' + sn);
          return read(ctx, base, WS[1], function () { return false; });
        })
        .then(function (r) {
          console.log('\n— ה. קריאה חוזרת בנחת על הדף של ב׳');
          check('ה', r, 'כן');
          var f = finRows(WS[1]), s = srvOk(WS[1]);
          ok(f.length >= 2 && f[f.length - 1]['נספר'] === 'כן', 'ה: שורה חדשה "נספר: כן" (' + f.length + ' שורות סיום)');
          ok(s && s.ok, 'ה: עכשיו השרת סופר');
          /* כמו דף שנלמד לפני העלייה: אין מדידת קטעים ואין הכרעה שמורה במכשיר. */
          return ctx.newPage().then(function (p) {
            return p.goto(base + '/data.js').then(function () {
              return p.evaluate(function () {
                for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (/^df:sg:/.test(k)) localStorage.removeItem(k); }
                localStorage.removeItem('df:sg-sent');
              });
            }).then(function () { return p.close(); });
          }).then(function () { return read(ctx, base, WS[0], function () { return true; }); });
        })
        .then(function (r) {
          console.log('\n— ז. חזרה מהירה על דף של א׳ (שכבר נלמד כראוי)');
          ok(r.last === '', 'ז: אין "עברת מהר" במכשיר ("' + r.last + '")');
          ok((r.sheet ? r.sg : r.toast) === (r.sheet ? '' : C.JOIN.markedOk), 'ז: מסך רגיל');
          ok(!r.errs.length, 'ז: בלי שגיאות');
          var s = srvOk(WS[0]);
          ok(s && s.ok, 'ז: השרת עדיין סופר את הדף (' + JSON.stringify(s) + ')');
          /* ח. חזרה בחנוכה: הישיבה בחזרה. */
          function prep(yday) {
            return ctx.newPage().then(function (p) {
              return p.goto(base + '/data.js').then(function () {
                return p.evaluate(function (a) {
                  localStorage.setItem('df:tvRev', JSON.stringify({ inst: a.inst, at: 9e15, on: 1, to: 9e15 }));
                  if (a.yday) {
                    var L = JSON.parse(localStorage.getItem('df:learned') || '{}');
                    Object.keys(L).forEach(function (k) { if (k === a.k) L[k] = new Date(Date.now() - 2 * 864e5).toISOString(); });
                    localStorage.setItem('df:learned', JSON.stringify(L));
                  }
                }, { inst: ME.inst, yday: yday, k: TR + '|' + (WS[0] + 1) });
              }).then(function () { return p.close(); });
            });
          }
          return prep(false).then(function () { return read(ctx, base, WS[0], function () { return true; }); })
            .then(function (r) {
              console.log('\n— ח. חזרה בחנוכה');
              ok(r.rev === '', 'ח: נלמד היום — לא חזרה ("' + r.rev + '")');
              return prep(true).then(function () { return read(ctx, base, WS[0], function () { return true; }); });
            })
            .then(function (r) {
              ok(r.rev === 'n' && (r.sheet ? r.h === C.UI.revNoH && r.sg === C.UI.revNoP && r.seal === C.UI.revSeal : r.toast === C.UI.revNoH),
                 'ח: חזרה מהירה — "' + r.h + '" · "' + r.sg + '" · ' + r.seal);
              ok(!r.errs.length, 'ח: בלי שגיאות' + (r.errs.length ? ' — ' + r.errs.join(' | ') : ''));
              var f = finRows(WS[0]);
              ok(f[f.length - 1]['נספר'] === 'לא', 'ח: לשרת — "לא" (לא נספר כחזרה)');
              ok(srvOk(WS[0]).ok, 'ח: הלימוד הקודם עדיין נספר');
              return read(ctx, base, WS[0], function () { return false; });
            })
            .then(function (r) {
              ok(r.rev === 'y' && (r.sheet ? r.h === C.UI.revOkH && r.seal === C.UI.revSeal : r.toast === C.UI.revOkH),
                 'ח: חזרה בנחת — "' + (r.sheet ? r.h : r.toast) + '" · ' + r.seal + (r.sheet ? '' : ' (בלי מסך)'));
              var f = finRows(WS[0]);
              ok(f[f.length - 1]['נספר'] === 'כן', 'ח: לשרת — "כן"');
              return read(ctx, base, WS[2], function () { return true; });
            })
            .then(function (r) {
              ok(r.rev === '' && r.seal === '📖', 'ח: דף שנלמד היום, בלי חזרה — סמל רגיל');
          /* ו. הכלל הישן — מכשיר בלי הכרעה. */
          var tm = {};
          W.ctx.rafTmAdd_(tm, 'a', 'D1', '3', true, '', Date.now());
          W.ctx.rafTmAdd_(tm, 'b', 'D1', '12', true, '', Date.now());
          W.ctx.rafTmAdd_(tm, 'c', 'D1', '20', true, 'לא', Date.now());
          W.ctx.rafTmAdd_(tm, 'c', 'D2', '12', true, '', Date.now());
          W.ctx.rafTmAdd_(tm, 'd', 'D1', '20', true, 'לא', Date.now());
          W.ctx.rafTmAdd_(tm, 'e', 'D1', '1', true, 'כן', Date.now());
          W.ctx.rafTmAdd_(tm, 'e', 'D2', '1', true, 'לא', Date.now());
          W.ctx.rafTmAdd_(tm, 'f', 'D1', '1', true, 'כן', Date.now());
          W.ctx.rafTmAdd_(tm, 'f', 'D1', '2', true, 'לא', Date.now());
          W.ctx.rafTmAdd_(tm, 'g', 'D1', '20', true, 'לא', W.ctx.SEG_FROM_ - 1000);
          W.ctx.rafTmAdd_(tm, 'h', 'D1', '15', true, '', W.ctx.SEG_FROM_ - 1000);
          W.ctx.rafTmAdd_(tm, 'h', 'D1', '16', true, 'לא', Date.now());
          W.ctx.rafTmAdd_(tm, 'i', 'D1', '4', true, '', W.ctx.SEG_FROM_ - 1000);
          W.ctx.rafTmAdd_(tm, 'i', 'D1', '5', true, 'לא', Date.now());
          console.log('\n— ו. השרת: הכלל הישן ומכשירים');
          ok(!W.ctx.rafTmOk_(tm.a), 'ו: בלי הכרעה, 3 דק׳ — לא (כמו קודם)');
          ok(W.ctx.rafTmOk_(tm.b), 'ו: בלי הכרעה, 12 דק׳ — כן (כמו קודם)');
          ok(W.ctx.rafTmOk_(tm.c), 'ו: "לא" במכשיר אחד, ומכשיר ישן עם 12 דק׳ — כן');
          ok(!W.ctx.rafTmOk_(tm.d), 'ו: "לא" עם 20 דק׳ — לא (ההכרעה גוברת)');
          ok(W.ctx.rafTmOk_(tm.e), 'ו: "כן" במכשיר אחד ו"לא" באחר — כן');
          ok(W.ctx.rafTmOk_(tm.f), 'ו: אותו מכשיר, "כן" ואחריו "לא" (חזרה מהירה) — נשאר כן');
          ok(W.ctx.rafTmOk_(tm.g), 'ו: שורה מלפני יום העלייה — ההכרעה אינה נקראת');
          ok(W.ctx.rafTmOk_(tm.h), 'ו: נלמד לפני העלייה (15 דק׳), ואחריו "לא" — נשאר כן');
          ok(!W.ctx.rafTmOk_(tm.i), 'ו: נלמד לפני העלייה (4 דק׳), ואחריו "לא" — לא, כמו קודם');
            });
        });
    }).then(function () { return b.close(); }, function (e) { console.log(e); fail++; return b.close(); });
  }).then(function () { srv.close(); console.log(fail ? '\n' + fail + ' נכשלו' : '\nהכל עבר'); process.exit(fail ? 1 : 0); });
});
