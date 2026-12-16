/* בדיקה: הזמנה לקבוצת הוואטסאפ בשלב ההתראות (בריף 14.12 · 8.99.814).
   join.html האמיתי בטלפון (אייפון, 390×844), מכשיר שכבר נרשם (נתוני דמה),
   קישור קבוצה מדומה בהגדרות שבמטמון, ו-Notification מדומה לכל מצב:
   דילוג · דחייה · אין תמיכה · הפעלה שנכשלה · הפעלה מוצלחת · בלי קישור.
   הרצה:  node tools/jointest/wainv.js   (קוד 1 בכישלון) */
var http = require('http'), fs = require('fs'), path = require('path');
var pw = require('playwright'), chromium = pw.chromium;
var ROOT = path.resolve(__dirname, '..', '..');
var TYPES = { '.html':'text/html', '.js':'application/javascript', '.json':'application/json',
              '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.jpg':'image/jpeg' };
var GRP = 'https://chat.whatsapp.com/TestGroup0000';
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

/* מצב ההתראות במכשיר: perm — ההרשאה בפתיחה; ans — מה requestPermission מחזיר; none — אין Notification. */
function seed(o) {
  var me = { id: 'Swainv01', first: 'בדיקה', last: 'אלמוני', inst: 'givat', instName: 'ישיבת בדיקה', role: 'kid', grade: 'ט', klass: '1' };
  var ls = { 'df:me': JSON.stringify(me), 'df:wz-fin': '""' };
  ls['df:cfgCache'] = JSON.stringify({ waGroup: o.nolink ? '' : GRP + '?s=cl&p=a' });
  if (o.on) ls['df:noteOn'] = me.id;
  if (o.joined) ls['df:wa-joined'] = '1';
  return { ls: ls, o: o };
}
function initScript(S) {
  if (!sessionStorage.getItem('seed')) {
    sessionStorage.setItem('seed', '1');
    for (var k in S.ls) localStorage.setItem(k, S.ls[k]);
  }
  /* הפעלה שנכשלה — רישום ה-Service Worker נדחה, ולכן המנוי לא נוצר. */
  if (S.o.swFail && navigator.serviceWorker) navigator.serviceWorker.register = function () { return Promise.reject(new Error('sw')); };
  if (S.o.none) { try { delete window.Notification; } catch (e) {} window.Notification = undefined; return; }
  var st = S.o.perm || 'default';
  function N() {}
  Object.defineProperty(N, 'permission', { get: function () { return st; } });
  N.requestPermission = function () { st = S.o.ans || st; return Promise.resolve(st); };
  window.Notification = N;
}

function run(b, base, name, o, check) {
  var dev = pw.devices['iPhone 13'];
  return b.newContext({ userAgent: dev.userAgent, viewport: o.short ? { width: 320, height: 568 } : dev.viewport, isMobile: true, hasTouch: true, serviceWorkers: 'block' }).then(function (ctx) {
    var opened = [];
    ctx.on('page', function (pg) { opened.push(pg); });
    return ctx.route(/script\.google|docs\.google|gstatic|googleapis|fonts\./, function (r) { return r.abort(); })
      .then(function () { return ctx.route(/chat\.whatsapp\.com/, function (r) { return r.fulfill({ status: 200, contentType: 'text/html', body: 'wa' }); }); })
      .then(function () { return ctx.addInitScript(initScript, seed(o)); })
      .then(function () { return ctx.newPage(); })
      .then(function (p) {
        p.on('pageerror', function (e) { ok(false, name + ': pageerror ' + e.message); });
        return p.goto(base + '/join.html', { waitUntil: 'load' })
          .then(function () { return p.waitForTimeout(600); })
          .then(function () { return p.evaluate(function () {
            /* המכשיר רשום ומותקן כביכול — פותחים את שלב 4 של המסע, כמו אחרי שליחת הטופס. */
            if (!wzIn()) document.body.className += ' wz ';
            wzGo(4);
          }); })
          .then(function () { return p.waitForTimeout(300); })
          .then(function () { return check(p, opened); });
      })
      .then(function () { return ctx.close(); });
  });
}
function st(p) {
  return p.evaluate(function () {
    var a = document.getElementById('wz-wa'), r = a && a.getBoundingClientRect(), n = document.getElementById('wz-wa-no');
    var rn = n && n.getBoundingClientRect();
    return { inv: !!a, href: a ? a.getAttribute('href') : '', fold: !!(r && rn && rn.bottom <= innerHeight && r.top >= 0),
             wz: wzIn(), bottom: (document.getElementById('wagrp') || {}).innerHTML || '', nonote: !!document.getElementById('wz-nonote'),
             fin: !!document.getElementById('wz-learn'), txt: (document.getElementById('wz') || {}).innerText || '' };
  });
}

serve().then(function (srv) {
  var base = 'http://127.0.0.1:' + srv.address().port;
  return chromium.launch().then(function (b) {
    return Promise.resolve()
      /* דילוג — "לא עכשיו" */
      .then(function () { return run(b, base, 'skip', {}, function (p, opened) {
        return st(p).then(function (s) {
          ok(!s.inv && s.nonote, 'skip: לפני הדילוג — שאלת ההתראות, בלי הזמנה');
          return p.click('#wz-nonote');
        }).then(function () { return p.waitForTimeout(200); }).then(function () { return st(p); }).then(function (s) {
          ok(s.inv && s.wz, 'skip: אחרי "לא עכשיו" — ההזמנה, המסע עדיין פתוח (אין מעבר מעצמו)');
          ok(s.href === GRP, 'skip: הקישור לקבוצה מההגדרות, בלי פרמטרי מעקב');
          ok(s.fold, 'skip: הכפתור ו"ממשיכים בלי להצטרף" בלי גלילה');
          ok(s.bottom === '', 'skip: אותו קישור אינו מוצג בתחתית המסך');
          ok(s.txt.indexOf('רוצה לדעת אם זכית?') >= 0, 'skip: הנוסח');
          return p.screenshot({ path: path.join(process.env.SHOTS || '/tmp', 'wainv-skip.png') });
        }).then(function () { return p.click('#wz-wa'); }).then(function () { return p.waitForTimeout(600); })
          .then(function () { return Promise.all(opened.map(function (g) { return g.waitForLoadState().then(null, function () {}); })); })
          .then(function () { return st(p); }).then(function (s) {
            /* opened כולל גם את הדף עצמו (newPage) — מחפשים את הלשונית של הקבוצה. */
            var w = opened.filter(function (g) { return g !== p && g.url().indexOf(GRP) === 0; });
            ok(w.length === 1, 'skip: הקישור נפתח בלשונית חדשה');
            ok(s.inv && s.wz, 'skip: אחרי הפתיחה נשארים במסך');
            return p.click('#wz-wa-no');
          }).then(function () { return p.waitForTimeout(200); }).then(function () { return st(p); }).then(function (s) {
            ok(!s.wz, 'skip: "ממשיכים בלי להצטרף" — המסע נסגר');
          });
      }); })
      /* דחייה */
      .then(function () { return run(b, base, 'deny', { ans: 'denied' }, function (p) {
        return p.click('#wz-note').then(function () { return p.waitForTimeout(300); }).then(function () { return st(p); }).then(function (s) {
          ok(s.inv && s.wz && s.fold && s.bottom === '', 'deny: ההזמנה מיד, בלי גלילה, בלי הקישור בתחתית');
        });
      }); })
      /* כבר חסום בפתיחה */
      .then(function () { return run(b, base, 'denied', { perm: 'denied' }, function (p) {
        return st(p).then(function (s) { ok(s.inv && s.fold, 'denied: חסום מראש — ההזמנה'); });
      }); })
      /* אין תמיכה */
      .then(function () { return run(b, base, 'none', { none: true }, function (p) {
        return st(p).then(function (s) { ok(s.inv && s.fold && s.bottom === '', 'none: אין התראות בדפדפן — ההזמנה'); });
      }); })
      /* הפעלה שנכשלה: אישור ניתן, המנוי לא נוצר (אין Service Worker) */
      .then(function () { return run(b, base, 'fail', { ans: 'granted', swFail: true }, function (p) {
        return p.click('#wz-note').then(function () { return p.waitForTimeout(1500); }).then(function () { return st(p); }).then(function (s) {
          ok(s.inv && s.fold && s.bottom === '', 'fail: ההפעלה נכשלה — ההזמנה');
          return p.click('#wz-wa-no').then(function () { return p.waitForTimeout(200); }).then(function () { return st(p); });
        }).then(function (s) { ok(!s.wz, 'fail: אפשר להמשיך בלי להצטרף'); });
      }); })
      /* הפעלה מוצלחת */
      .then(function () { return run(b, base, 'ok', { perm: 'granted', on: true }, function (p) {
        return st(p).then(function (s) { ok(!s.inv && s.fin, 'ok: ההתראות פעילות — בלי הזמנה, מסך "הכול מוכן"'); });
      }); })
      /* בלי קישור בהגדרות — כמו קודם */
      .then(function () { return run(b, base, 'nolink', { nolink: true }, function (p) {
        return p.click('#wz-nonote').then(function () { return p.waitForTimeout(200); }).then(function () { return st(p); }).then(function (s) {
          ok(!s.inv && !s.wz, 'nolink: בלי קישור — "לא עכשיו" ממשיך כמו קודם');
        });
      }); })
      .then(function () { return run(b, base, 'short', { short: true, perm: 'denied' }, function (p) {
        return st(p).then(function (s) { ok(s.inv && s.fold, 'small 320x568 mobile viewport: invitation and continue both visible'); return p.screenshot({ path: path.join(process.env.SHOTS || '/tmp', 'wainv-short.png') }); });
      }); })
      .then(function () { return run(b, base, 'already joined', { joined: true }, function (p) {
        return p.click('#wz-nonote').then(function () { return st(p); }).then(function (s) {
          ok(!s.inv && !s.wz && s.bottom === '', 'already joined: no duplicate invitation after skipping');
        });
      }); })
      .then(function () { return b.close(); }, function (e) { console.log(e); fail++; return b.close(); });
  }).then(function () { srv.close(); console.log(fail ? '\n' + fail + ' נכשלו' : '\nהכל עבר'); process.exit(fail ? 1 : 0); });
});
