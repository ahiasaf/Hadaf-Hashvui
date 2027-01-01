/* בדיקה: סיים את הדף מהר מדי אבל השלים היום שלוש דקות - נוסח מסך הסיום (8.99.970, בריף 1.1.2027).
   learn.html האמיתי מול apps-script.gs ב-vm; התשתית מ-seg.js. נתוני דמה. SHOT=<קובץ> - צילום.
   הרצה:  NODE_PATH=$(npm root -g) node tools/learntest/tm3fast.js */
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
function bridge(route, ST) {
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
    if (P.threemin === 'status') t = JSON.stringify(ST);
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: cb ? cb + '(' + t + ');' : t });
  } catch (e) {
    console.log('server error', e && e.stack);
    return route.fulfill({ status: 500, body: '' });
  }
}


var ME = { id: 'Dtsttm31', first: 'בדיקה', last: 'Tst', inst: (C.INSTITUTIONS[0] || {}).code || 'x',
           grade: 'ח׳', klass: '2', phone: '0000000002', role: 'kid' };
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
function read(ctx, base, w, fast, o) {
  return ctx.newPage().then(function (p) {
    var errs = [];
    p.on('pageerror', function (e) { errs.push(e.message); });
    var url = base + '/learn.html?mas=' + encodeURIComponent(C.TrackBase(TR)) + '&' + unitQ(w) + '&hop=1&at=start';
    return p.goto(url, { waitUntil: 'load' })
      .then(function () { return p.waitForFunction(function () { return typeof FLAT !== 'undefined' && FLAT.length > 1 && READY_AT > 0; }, null, { timeout: 30000 }); })
      .then(function () { return p.waitForTimeout(600); })
      .then(function () { return p.evaluate(function (sheet) { if (sheet) pageQs_ = function () { return [{ n: 0, q: { q: 'שאלת דמה', a: ['א', 'ב'], correct: 0 } }]; }; if (IDX !== 0) go(0); return FLAT.length; }, !!o.sheet); })
      .then(function (n) {
        var i = 0;
        function step() {
          return p.evaluate(function () { return { idx: IDX, n: FLAT.length, done: DONE_SEEN }; }).then(function (s) {
            if (s.done || i > s.n + 5 || (o.stop && s.idx >= s.n - 1)) return s;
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
      .then(function () { return o.shot && process.env.SHOT ? p.screenshot({ path: process.env.SHOT }) : 0; })
      .then(function () {
        return p.evaluate(function () {
          var dn = document.getElementById('done'), sg = document.getElementById('done-sg'), t = document.getElementById('toast');
          return { sheet: dn.className.indexOf('on') >= 0, sg: sg && sg.style.display !== 'none' ? sg.textContent : '',
                   toast: t ? t.textContent : '', last: SG_LAST, rev: REV_LAST,
                   h: document.getElementById('done-h').textContent, seal: document.querySelector('#done .seal').textContent };
        });
      })
      .then(function (r) { r.errs = errs; return p.close().then(function () { return r; }); });
  });
}

var WS = [];
for (var w = 2; w < NOWWK && WS.length < 7; w++) if (dafOk(w) && !rowOf(w)[3]) WS.push(w);
/* שבוע המבצע: שבע משבצות, "היום" באמצע. */
var H = 3600000, T0 = Date.now() - 60 * H, DAYS = [];
for (var di = 0; di < 7; di++) DAYS.push({ d: new Date(T0 + di * 24 * H).toISOString().slice(0, 10), a: T0 + di * 24 * H, b: T0 + (di + 1) * 24 * H });
var ST = { status: 'ok', id: 'camp-test', days: DAYS, insts: ['*'], goal: 5, daily: 1 };
var TWO = C.UI.tm3FastIn + '\n' + C.UI.tm3FastHow;
function one(b, base, w, o) {
  var st = JSON.parse(JSON.stringify(ST)); st.daily = o.daily;
  return b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }).then(function (ctx) {
    return ctx.route(/script\.google(usercontent)?\.com/, function (r) { return bridge(r, st); })
      .then(function () { return ctx.route(/gstatic|googleapis|fonts\.g|github/, function (r) { return r.abort(); }); })
      .then(function () { return ctx.route(/docs\.google\.com/, sheetRoute); })
      .then(function () {
        return ctx.addInitScript(function (a) {
          var real = Date.now.bind(Date);
          window.__sk = 0;
          Date.now = function () { return real() + window.__sk; };
          localStorage.setItem('df:me', JSON.stringify(a.me));
          localStorage.setItem('df:who-id', JSON.stringify(a.me.id));
          localStorage.setItem('df:gate', '1');
          localStorage.setItem('df:tm3:camp-test:' + a.me.id + ':' + a.day, JSON.stringify({ ms: a.ms, t: a.ms, end: 0, sent: true }));
        }, { me: ME, day: DAYS[2].d, ms: o.ms });
      })
      .then(function () { return read(ctx, base, w, o.slow ? function () { return false; } : function () { return true; }, o); })
      .then(function (r) { return ctx.close().then(function () { return r; }); });
  });
}
serve().then(function (srv) {
  var base = 'http://127.0.0.1:' + srv.address().port;
  return chromium.launch().then(function (b) {
    var J = [
      ['השלים 3 דקות, סיים מהר', { ms: 180000, daily: 1 }, function (r) { return r.last === 'לא' && (r.sheet ? r.sg : r.toast) === TWO && (!r.sheet || r.h === C.UI.segNoH); }],
      ['השלים 3 דקות, סיים מהר, יש חידון', { ms: 180000, daily: 1, sheet: 1, shot: 1 }, function (r) { return r.sheet && r.h === C.UI.segNoH && r.sg === TWO; }],
      ['פחות מ-3 דקות, יש חידון', { ms: 60000, daily: 1, sheet: 1 }, function (r) { return r.sheet && r.h === C.UI.segNoH && r.sg === C.UI.segNoP; }],
      ['פחות מ-3 דקות, סיים מהר', { ms: 60000, daily: 1 }, function (r) { return r.last === 'לא' && (r.sheet ? r.sg : r.toast) === (r.sheet ? C.UI.segNoP : C.UI.segNo); }],
      ['ההגרלה היומית כבויה', { ms: 180000, daily: 0 }, function (r) { return r.last === 'לא' && (r.sheet ? r.sg : r.toast) === (r.sheet ? C.UI.segNoP : C.UI.segNo); }],
      ['קרא בנחת', { ms: 180000, daily: 1, slow: 1 }, function (r) { return r.last === 'כן' && (r.sheet ? r.sg === '' : r.toast === C.JOIN.markedOk); }],
      ['השלים 3 דקות, עצר לפני הסוף', { ms: 180000, daily: 1, stop: 1 }, function (r) { return !r.sheet && r.toast.indexOf(C.UI.tm3FastIn) < 0 && r.sg === ''; }]
    ];
    return Promise.all(J.map(function (j, i) {
      return one(b, base, WS[i % WS.length], j[1]).then(function (r) {
        ok(j[2](r), j[0] + ' - ' + (r.sheet ? 'מסך' : 'הודעה') + ': ' + JSON.stringify(r.sheet ? [r.h, r.sg] : r.toast));
        ok(!r.errs.length, j[0] + ' - בלי שגיאות ' + r.errs.join(' | '));
      });
    })).then(function () { return b.close(); });
  }).then(function () { srv.close(); console.log(fail ? fail + ' failed' : 'all passed'); process.exit(fail ? 1 : 0); });
}).catch(function (e) { console.log(e); process.exit(1); });
