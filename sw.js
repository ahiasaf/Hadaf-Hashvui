/* הדף השבועי של בני עקיבא — Service Worker
   ============================================================
   CACHE_NAME חייב להיות זהה ל-APP_VERSION שב-index.html, ומעדכנים
   אותו **ביד**. כאן היה כתוב שסקריפט הבנייה עושה זאת — אין סקריפט
   כזה ואין שלב בנייה, וההבטחה הזו היא בדיוק איך גרסת מטמון נשכחת.
   `tools/preflight.py` בודק את ההתאמה ורץ ב-CI.

   אסטרטגיה: קוד מהרשת קודם, נכסים מהמטמון קודם.

   קבצי הקוד (index.html, data.js, links.js, logo.js) נטענים
   מהרשת ורק בכישלון מהמטמון. הסיבה: גרסה מעורבת — index.html
   ישן עם data.js חדש — שוברת מסכים שלמים, וזה בדיוק מה שקרה
   כשגרסת המטמון לא עודכנה. עדיף המתנה של חצי שנייה על שבירה.

   גם תמונות הספרים (sfarim/) נטענות מהרשת קודם: הן מתחלפות תוך
   כדי עבודה — כריכה חדשה, גרסה חדה להגדלה — ומטמון שהקדים את
   הרשת החזיק במכשיר כריכה ישנה וגרסה חדה שכלל לא קיימת אצלו.

   שקפי המצגות והאייקונים נטענים מהמטמון קודם. הם כבדים ולעולם
   לא משתנים בשקט — שם מהירות עדיפה.

   ל"מהרשת קודם" יש פסק זמן, וזה קריטי: fetch על חיבור תקוע אינו
   נכשל — הוא פשוט תלוי, עשרות שניות, עד שהדפדפן מוותר. בלי פסק
   זמן data.js לא הגיע, boot() לא רץ, ומסך הכניסה נתקע על הלוגו.
   עכשיו הרשת מתחרה בשעון: לא ענתה בזמן — מגישים מיד את העותק
   השמור, והרשת ממשיכה ברקע ומעדכנת את המטמון לפעם הבאה.
   ============================================================ */
var CACHE_NAME = 'hadaf-v8.99.975';
// learn.html ו-rights.html אינם כאן בכוונה: המערכת האינטראקטיבית
// אינה מוצגת כרגע מתוך האפליקציה, ואין סיבה שכל מכשיר מותקן
// יוריד אותה מראש. כשתוחזר — להחזיר גם אותן לרשימה.
var CORE = ['./', './index.html', './join.html', './bechira.html', './prj.js', './data.js', './learned.js', './three-min.js', './three-min.css', './feat.js', './feat.css', './links.js',
            './stage.js', './logo.js', './textedit.js', './a11y.js', './deck.js', './alon.js', './qbank.js', './stepid.js', './trail.js',
            './getapp.js', './ov.js', './moked.js', './inbox.js', './ask.js', './guide.js', './lock.js', './qr.js', './testmode.js', './evdraw.js',
            './chal.js', './quad.js', './alonim.js', './sum.js', './ad.js', './alonim.html',
            './manifest.json', './admin-manifest.json', './join-manifest.json',
            './icon-192.png', './icon-512.png',
            './icon-admin-192.png', './icon-admin-512.png',
            // צילומי מדריך ההתקנה. כ-52KB לכל השבעה, והם נדרשים
            // בדיוק ברגע שבו אין עדיין אפליקציה — כלומר אסור
            // שהם ייפלו על רשת גרועה.
            './guidepics/n1.webp', './guidepics/n2.webp', './guidepics/s2e.webp',
            './guidepics/s3.webp', './guidepics/s4.webp', './guidepics/s5.webp',
            './guidepics/a2.webp', './guidepics/f1.webp', './guidepics/f2.webp',
            './guidepics/f3.webp', './guidepics/f4.webp',
            './guidepics/op1.webp', './guidepics/op2.webp', './guidepics/op3.webp',
            './guidepics/op4.webp', './guidepics/op5.webp'];

// מהרשת קודם: קוד, תמונות הספרים, ורשימת הדפים שבמאגר.
// עמודי הדף עצמם (daf/*.webp) הם מהמטמון קודם — הם כבדים ולעולם
// אינם משתנים, וזה מה שמאפשר ללמוד את הדף גם בלי רשת.
var CODE = /\.(html|js)$|\/$|\/sfarim\/|\/daf\/index\.json$/;

// כמה להמתין לרשת לפני שנופלים למטמון. מספיק לחיבור סביר, קצר מכדי להרגיז.
var NET_TIMEOUT = 2500;

/* ---- לא ממתינים לרשות ----
   עובד־שירות חדש נכנס כברירת מחדל ל"המתנה" ומחליף את הישן רק
   כשכל הלשוניות נסגרות. באפליקציה שהוסיפו למסך הבית זה כמעט
   לעולם לא קורה: היא נשארת פתוחה שבועות. לכן גרסה חדשה הייתה
   יושבת במכשיר ולא נכנסת לתפקיד, וראש חטיבה המשיך לראות את
   הגרסה של לפני שבועיים.

   `skipWaiting` מוותר על ההמתנה, `clients.claim` שלמטה לוקח
   שליטה מיד, והעמוד מרענן את עצמו פעם אחת (`getapp.js`). */
/* ============================================================
   רשימת הקבצים וטביעותיהם (8.99.886) — ראו tools/swfiles.py.
   ============================================================
   עד כאן כל גרסה מחקה את כל המטמון, וכל טלפון הוריד מחדש כ-60 קבצים;
   וכל פתיחה בדקה מול השרת כל קובץ קוד. זה מה שאכל את מכסת הבקשות
   של Vercel. עכשיו:
     · בהתקנה מורידים את sw-files.json (קובץ אחד), ומעתיקים מהמטמון
       הישן כל קובץ שהטביעה שלו לא השתנתה. מורידים רק את מה שהשתנה.
     · קובץ שברשימה מוגש מהמטמון בלי לפנות לשרת. הוא נכון לגרסה הזו,
       כי נבדק מול הטביעה שלה — ולכן אין כאן "גרסה מעורבת".
     · כל קובץ במטמון נושא את הטביעה האמיתית של התוכן שלו (x-df-h),
       מחושבת כאן ולא נלקחת מהרשימה.
   הגנה: רשימה שה-ver שלה אינו הגרסה של ה-SW הזה (נוצרה לפני העלאת
   הגרסה), או שלא הגיעה — לא סומכים עליה, וההתקנה וההגשה חוזרות
   בדיוק להתנהגות הקודמת. עולה בבקשות, לא שובר. */
var FILES_REV = '0eaa323173db';
var VER = CACHE_NAME.replace(/^hadaf-v/, '');
var FILES_KEY = '/__df-files';
var FILES = null;          // { 'join.html': 'ab12…', … } — null = לא סומכים / אין
var FILES_P = null;

function dfKey(url) {
  /* הנתיב הקנוני ברשימה: '/' → index.html, '/join' → join.html, '/admin' → index.html */
  var p;
  try { p = decodeURIComponent(url.pathname); } catch (x) { p = url.pathname; }
  p = p.replace(/^\/+/, '');
  if (p === '' || p === 'index' || p === 'admin') return 'index.html';
  if (!/\.[A-Za-z0-9]+$/.test(p) && p.indexOf('/') < 0) return p + '.html';
  return p;
}
function dfNet(key) {
  /* כתובת להורדה בלי הפניה: ב-Vercel עם cleanUrls `join.html` מופנה ל-`/join` — שתי בקשות. */
  if (key === 'index.html') return '/';
  if (key.indexOf('/') < 0 && /\.html$/.test(key)) return '/' + key.replace(/\.html$/, '');
  return '/' + key.split('/').map(encodeURIComponent).join('/');
}
function dfUrl(key) { return self.location.origin + '/__df/' + encodeURIComponent(key); }
function hex(buf) {
  var a = new Uint8Array(buf), s = '', i;
  for (i = 0; i < 8; i++) s += ('0' + a[i].toString(16)).slice(-2);
  return s;
}
function digest(buf) {
  if (!self.crypto || !crypto.subtle) return Promise.resolve('');
  return crypto.subtle.digest('SHA-256', buf).then(hex)['catch'](function () { return ''; });
}
/* תשובה מהרשת → תשובה לשמירה, עם הטביעה האמיתית של התוכן. */
function labeled(res) {
  return res.arrayBuffer().then(function (buf) {
    return digest(buf).then(function (h) {
      var hd = new Headers();
      /* בלי content-encoding/length: הגוף כאן כבר פרוש, ואורכו אחר. */
      res.headers.forEach(function (v, k) { if (!/^content-(encoding|length)$/i.test(k)) hd.set(k, v); });
      hd.set('x-df-h', h);
      return { h: h, res: new Response(buf, { status: 200, statusText: 'OK', headers: hd }) };
    });
  });
}
function filesLoad() {
  if (FILES_P) return FILES_P;
  FILES_P = caches.open(CACHE_NAME).then(function (c) { return c.match(FILES_KEY); })
    .then(function (r) { return r ? r.json() : null; })
    .then(function (m) { FILES = (m && m.ver === VER && m.files) ? m.files : null; return FILES; })
    ['catch'](function () { FILES = null; return null; });
  return FILES_P;
}

/* ההתקנה הקודמת, כמו שהייתה — למקרה שאין רשימה שאפשר לסמוך עליה. */
function installOld() {
  return caches.open(CACHE_NAME).then(function (c) { return c.addAll(CORE); });
}

function installNew(m, c) {
  var want = m.files;
  /* 1. מעתיקים מהמטמון הישן כל מה שהטביעה שלו זהה. */
  return caches.keys().then(function (ks) {
    var olds = ks.filter(function (k) { return k !== CACHE_NAME && /^hadaf-v/.test(k); });
    return olds.reduce(function (p, k) {
      return p.then(function () {
        return caches.open(k).then(function (oc) {
          return oc.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (rq) {
              var u = new URL(rq.url), key;
              if (u.pathname.indexOf('/__df/') !== 0) return null;
              try { key = decodeURIComponent(u.pathname.slice(6)); } catch (x) { return null; }
              if (!want[key]) return null;
              return oc.match(rq).then(function (r) {
                if (!r || r.headers.get('x-df-h') !== want[key]) return null;
                return c.match(dfUrl(key)).then(function (has) { return has ? null : c.put(dfUrl(key), r); });
              });
            }));
          });
        });
      });
    }, Promise.resolve());
  }).then(function () {
    /* 2. מה שחסר מתוך CORE — מורידים, ובודקים שהוא באמת של הגרסה הזו. */
    var keys = [];
    CORE.forEach(function (u) {
      var k = dfKey(new URL(u, self.location.href));
      if (want[k] && keys.indexOf(k) < 0) keys.push(k);
    });
    return Promise.all(keys.map(function (k) {
      return c.match(dfUrl(k)).then(function (has) {
        if (has) return null;
        return fetch(dfNet(k), { cache: 'no-cache' }).then(function (res) {
          if (!res.ok) throw new Error('core ' + k);
          return labeled(res);
        }).then(function (o) {
          /* תוכן שאינו של הגרסה הזו (פריסה חדשה באמצע) — ההתקנה נכשלת,
             ה-SW הקודם נשאר, והבדיקה הבאה תביא את הגרסה החדשה. */
          if (o.h && o.h !== want[k]) throw new Error('mismatch ' + k);
          return c.put(dfUrl(k), o.res);
        });
      });
    }));
  }).then(function () {
    return c.put(FILES_KEY, new Response(JSON.stringify(m), { headers: { 'content-type': 'application/json' } }));
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(
    fetch('/sw-files.json?r=' + (FILES_REV || VER), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })['catch'](function () { return null; })
      .then(function (m) {
        if (!m || m.ver !== VER || !m.files) return installOld();
        return caches.open(CACHE_NAME).then(function (c) {
          return installNew(m, c)['catch'](function (err) {
            var back = function () { return caches['delete'](CACHE_NAME).then(installOld); };
            if (!/mismatch/.test(String(err && err.message))) return back();
            /* אי-התאמה: או שעלתה פריסה חדשה באמצע (הרשימה בשרת כבר של
               גרסה אחרת — נכשלים, והבדיקה הבאה תביא את החדשה), או שהרשימה
               עצמה ישנה (אותה גרסה) — ואז ההתקנה הקודמת, כדי לא להיתקע. */
            return fetch('/sw-files.json?x=' + Date.now(), { cache: 'no-store' })
              .then(function (r) { return r.ok ? r.json() : null; })['catch'](function () { return null; })
              .then(function (m2) {
                if (m2 && m2.ver && m2.ver !== VER) throw err;
                return back();
              });
          });
        });
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      /* `df-chan` — הערוץ של המכשיר (ראו CHAN_CACHE ב-data.js), לא קבצים. */
      return Promise.all(ks.filter(function (k) { return k !== CACHE_NAME && k !== 'df-chan'; })
                           .map(function (k) { return caches['delete'](k); }));
    }).then(function () { FILES_P = null; return filesLoad(); })
      .then(function () { return self.clients.claim(); })
  );
});

/* ============================================================
   התראה שמגיעה מבחוץ.
   ============================================================
   עד כאן ה-Worker ידע רק להגיש קבצים. זה מה שמאפשר לאפליקציה
   להקפיץ תזכורת **כשהיא סגורה** — כלומר את מה שקבוצת וואטסאפ
   עשתה, רק עם האייקון שלנו ובלי קבוצה.

   `userVisibleOnly` מחייב שכל דחיפה תציג משהו, ולכן אין כאן
   מסלול שקט: גם דחיפה בלי תוכן מציגה כותרת. אחרת הדפדפן מציג
   במקומנו הודעה גנרית משלו, וזה נראה כמו תקלה.

   הלחיצה פותחת חלון קיים אם יש, ורק אחרת פותחת חדש — אחרת כל
   תזכורת הייתה מותירה עוד לשונית. */
self.addEventListener('push', function (e) {
  var d = {};
  try { if (e.data) d = e.data.json(); }
  catch (x) { try { d = { body: e.data.text() }; } catch (y) { d = {}; } }
  e.waitUntil(chanOf().then(function (ch) {
    return self.registration.showNotification(d.title || 'הדף השבועי', noteOpts(d, ch));
  }).then(inboxPing));
});

/* **סמל ההתראה לפי הערוץ.** במכשיר של הכניסה העצמאית (`df-chan` =
   inter, נכתב מהעמוד — ראו CHAN_CACHE ב-data.js) — בלי `icon`: אין סמל
   מאושר לערוץ, ולא מציגים את סמל הישיבות. בכל מקרה אחר, וגם כשהקריאה
   נכשלה — כמו קודם. */
function chanOf() {
  return caches.open('df-chan').then(function (c) { return c.match('/__df-chan'); })
    .then(function (r) { return r ? r.text() : ''; })['catch'](function () { return ''; });
}
function noteOpts(d, ch) {
  var o = {
    body: d.body || '',
    tag:  d.tag || 'daf',
    dir:  'rtl',
    lang: 'he',
    data: { url: d.url || './' }
  };
  if (ch !== 'inter') o.icon = './icon-192.png';
  return o;
}

/* האפליקציה פתוחה — שתבדוק עכשיו אם יש לה הודעה מלאה להציג
   (ראו inbox.js), ולא רק בפתיחה הבאה. */
function inboxPing() {
  return self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(function (ws) {
    ws.forEach(function (w) { try { w.postMessage({ type:'INBOX' }); } catch (x) {} });
  })['catch'](function () {});
}

/* ============================================================
   לחיצה על התראה — פותחת את מה שההתראה הבטיחה.
   ============================================================
   קודם עמד כאן "אם יש חלון פתוח, תמקד אותו" — **והכתובת
   שבהתראה נזרקה**. כל התראה, על מה שלא תהיה, החזירה את
   המשתמש לאותו מסך שבמקרה היה פתוח אצלו. התראה שמזמינה
   לפינה האישית ונוחתת על מסך אחר היא התראה שנכשלה, וגרוע
   מכך — היא מלמדת שאין טעם ללחוץ.

   שלושה מצבים, לפי הסדר:
     · חלון שכבר עומד על היעד — למקד אותו.
     · חלון פתוח על משהו אחר — לנווט אותו ליעד ולמקד.
     · אין חלון — לפתוח אחד.

   `navigate` ולא רק `openWindow`, כי באפליקציה שנוספה למסך
   הבית יש חלון אחד והוא כבר פתוח: `openWindow` שם עלול לא
   לעשות דבר. ============================================ */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var raw = (e.notification.data && e.notification.data.url) || './';
  var target;
  try { target = new URL(raw, self.location.href).href; }
  catch (x) { target = self.location.origin + '/'; }
  /* יעד מחוץ למקור שלנו אינו יעד — התראה אינה ערוץ ניתוב. */
  if (target.indexOf(self.location.origin) !== 0) {
    target = self.location.origin + '/';
  }
  var same = function (u) {
    /* `#my` אינו עמוד אחר — חלון שעומד על אותו נתיב הוא היעד,
       ומנווטים אותו כדי שהעוגן ייתפס. */
    return u.split('#')[0] === target.split('#')[0];
  };
  e.waitUntil(
    self.clients.matchAll({ type:'window', includeUncontrolled:true })
      .then(function (ws) {
        var i;
        /* החלון כבר פתוח — אחרי המיקוד, שיציג את ההודעה המלאה. */
        for (i = 0; i < ws.length; i++) {
          if (ws[i].url === target && 'focus' in ws[i]) {
            return ws[i].focus().then(inboxPing, inboxPing);
          }
        }
        for (i = 0; i < ws.length; i++) {
          if ('navigate' in ws[i]) {
            return ws[i].navigate(target).then(function (c) {
              return (c && 'focus' in c) ? c.focus() : null;
            })['catch'](function () {
              return self.clients.openWindow(target);
            });
          }
        }
        for (i = 0; i < ws.length; i++) {
          if (same(ws[i].url) && 'focus' in ws[i]) {
            return ws[i].focus().then(inboxPing, inboxPing);
          }
        }
        return self.clients.openWindow(target);
      })
  );
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // גוגל שיטס וכד' — ישר לרשת
  // סרטון התדמית: כבד, ונגן הווידאו מבקש טווחים. מטמון הדפדפן מחזיק
  // אותו, ו-index.html טוען אותו ברקע — לא כאן.
  if (/\/promo\//.test(url.pathname)) return;
  /* הפונקציות של האתר (api/pts.js, 8.99.473) — תשובה חיה לכל בקשה, לא למטמון. */
  if (/^\/api\//.test(url.pathname)) return;
  /* רשימת איורי המשחק (8.99.691) — תמיד מהרשת. */
  if (/\/hq-imgs\/v\.json$/.test(url.pathname)) return;
  /* צורת הדף מטקסט — ניסוי: תמיד מהרשת. */
  if (/\/daf-auto\//.test(url.pathname)) return;
  /* מצב הכרעה — רשימת הנקודות (hkr/points.json): תמיד מהרשת. */
  if (/\/hkr\//.test(url.pathname)) return;

  /* קובץ שברשימה (8.99.886) — מהמטמון של הגרסה, בלי לפנות לשרת.
     ניווט — בלי קשר לפרמטרים (`/join?app=1` הוא אותו עמוד). בקשה אחרת עם
     פרמטרים (`data.js?t=…`, `?adm=`) — כמו קודם. */
  if (!req.headers.get('range') && (req.mode === 'navigate' || !url.search)) {
    var key = dfKey(url);
    e.respondWith(filesLoad().then(function (files) {
      if (!files || !files[key]) return oldFetch(e, req, url);
      return caches.open(CACHE_NAME).then(function (c) {
        return c.match(dfUrl(key)).then(function (hit) {
          if (hit && dfFresh(hit, files[key])) return hit;
          return fetch(req.mode === 'navigate' ? req : dfNet(key)).then(function (res) {
            if (res && res.status === 200) return res;
            /* קובץ שברשימה ענה לא-200 — כנראה שגיאה ששמר הדפדפן (שקף שנפתח לפני
               שהפריסה הסתיימה, וה-404 נשמר לשנה כמו הקובץ). שואלים את השרת עצמו. */
            return fetch(dfNet(key), { cache: 'no-cache' })['catch'](function () { return res; });
          }).then(function (res) {
            if (!res || res.status !== 200) return res;
            return labeled(res).then(function (o) {
              if (!o.h || o.h === files[key]) return o;
              /* הטביעה לא תואמת. לפני שמניחים "פריסה חדשה" — שואלים את השרת
                 עצמו, מעבר למטמון של הדפדפן (ראו dfFresh למטה). */
              return fetch(dfNet(key), { cache: 'no-cache' }).then(function (r2) {
                return (r2 && r2.status === 200) ? labeled(r2) : o;
              })['catch'](function () { return o; });
            }).then(function (o) {
              /* תוכן של גרסה אחרת (פריסה חדשה) — מגישים, לא שומרים,
                 ומבקשים מהדפדפן לבדוק עדכון. */
              if (o.h && o.h !== files[key]) {
                try { self.registration.update(); } catch (x) {}
                return o.res;
              }
              c.put(dfUrl(key), o.res.clone());
              return o.res;
            });
          })['catch'](function () {
            /* בלי רשת — עותק ישן עדיף על כלום. */
            if (hit) return hit;
            if (req.mode !== 'navigate') return null;
            /* בלי רשת, ועמוד שעוד לא נשמר — נופלים לבית (מסך התלמיד או הראשי). */
            return c.match(dfUrl(/join/.test(url.pathname) ? 'join.html' : 'index.html'))
              .then(function (h) { return h || oldFetch(e, req, url); });
          });
        });
      });
    })['catch'](function () { return fetch(req); }));
    return;
  }
  e.respondWith(oldFetch(e, req, url));
});

/* ============================================================
   איור שהוחלף באותו שם — מגיע גם למכשיר שכבר ראה את הישן (8.99.941).
   ============================================================
   "בכל מכשיר שכבר טען את התמונות הישנות, התמונות החדשות לא מתעדכנות"
   (אחיאסף, 28.12). שני מנעולים החזיקו את הישן:
     · כאן, ההגשה מהמטמון לא בדקה את הטביעה. כשהרשימה השתנתה בלי העלאת
       גרסה — אותו מטמון, והעותק הישן הוגש לנצח.
     · slides/ נשלחים מ-Vercel עם `immutable` לשנה (vercel.json). לכן גם
       כשה-SW ביקש מחדש, הדפדפן ענה מהמטמון שלו בלי לשאול את השרת —
       אותו קובץ ישן, הטביעה לא תאמה, והוא הוגש ולא נשמר. כל פעם מחדש.
   עכשיו: עותק שהטביעה שלו אינה זו שברשימה — לא מוגש; ואם ההורדה החוזרת
   עדיין לא תואמת, שואלים את השרת עצמו (`cache:'no-cache'`). רק קובץ
   שבאמת השתנה יורד מחדש, פעם אחת בכל מכשיר; קובץ שלא השתנה מוגש מהמטמון
   בלי שום בקשה, בדיוק כמו קודם. עותק בלי טביעה (מכשיר בלי crypto.subtle)
   — נחשב תקין, כמו קודם. וקובץ שברשימה שענה שגיאה (404 שנשמר בדפדפן, כי
   השקף נפתח לפני שהפריסה הסתיימה) — גם הוא נשאל מהשרת עצמו. */
function dfFresh(r, want) {
  var h = r && r.headers && r.headers.get('x-df-h');
  return !want || !h || h === want;
}

/* ההגשה הקודמת, כמו שהייתה — לכל מה שאינו ברשימה. */
function oldFetch(e, req, url) {
  var save = function (res) {
    if (res && res.status === 200 && !res.redirected) {
      var copy = res.clone();
      caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
    }
    return res;
  };

  if (req.mode === 'navigate' || CODE.test(url.pathname)) {
    /* הרשת מקבלת הזדמנות ראשונה — אבל לא בלי הגבלה.
       אם היא איטית או תקועה, העותק השמור מנצח, והרשת ממשיכה
       ברקע לעדכן את המטמון. אין עותק שמור — ממתינים לרשת עד הסוף,
       כי אין למה ליפול. */
    var live = fetch(req).then(save).catch(function () { return null; });

    return (
      caches.match(req).then(function (m) {
        /* הנפילה ל-index.html היא **רק** לניווט — עמוד שנפתח בלי
           רשת. כאן היא חלה על כל בקשה שתואמת ל-CODE, ולכן קובץ
           נתונים שלא נמצא במטמון קיבל בתשובה מסמך HTML.

           זה מה שקרה ל-`daf/index.json`: הוא חזר כ-index.html,
           `r.json()` נכשל, רשימת המאגר יצאה ריקה, והלימוד הסיק
           שאין תמונה לדף — ופנה למסלול הדרייב. משם ארבע שניות
           טעינה, **וגם** דף שמצויר מ-PDF דו-עמודי בקנה מידה אחר
           מזה שהסימונים מכוילים אליו. שתי התקלות, מקור אחד. */
        /* ולאיזה עמוד נופלים — לפי מה שביקשו. מסך התלמיד הוא
           קובץ אחר, ותלמיד שפתח את האפליקציה בלי רשת קיבל עד
           עכשיו את המסך של ראשי החטיבה. */
        var home = /join/.test(url.pathname) ? './join.html' : './index.html';
        if (m || req.mode !== 'navigate') return m;
        /* עמוד שאינו הבית (chaver, tzevet, learn…) — הבית אינו העמוד
           שביקשו. נופלים אליו רק כשהרשת נכשלה, לא כשהיא איטית: קודם
           קישור הזמנה ברשת איטית נחת אחרי 2.5 שניות על המסך הראשי. */
        if (!/^\/(index(\.html)?|join(\.html)?)?$/.test(url.pathname)) {
          return live.then(function (r) { return r || caches.match(home); });
        }
        return caches.match(home);
      }).then(function (cached) {
        if (!cached) return live;   // אין למה ליפול — ממתינים לרשת עד הסוף

        return new Promise(function (done) {
          var settled = false;
          var finish = function (r) { if (!settled) { settled = true; done(r); } };
          live.then(function (r) { finish(r || cached); });   // כולל כישלון מיידי
          setTimeout(function () { finish(cached); }, NET_TIMEOUT);
        });
      }).then(plain)
    );
  }

  return (
    caches.match(req).then(function (cached) {
      var net = fetch(req).then(save).catch(function () { return null; });
      return cached || net;
    }).then(plain)
  );
}

/* ============================================================
   תשובה שעברה הפניה — לא מגישים אותה כמו שהיא.
   ============================================================
   ב-Vercel עם cleanUrls הבקשה ל-`./index.html` ול-`./join.html`
   (ברשימת CORE) מופנית ל-`/` ול-`/join`, והמטמון שומר את התשובה
   עם הסימון "עברה הפניה". ספארי מסרב להציג עמוד כזה מ-Service
   Worker: "Response served by service worker has redirections" —
   מסך לבן. זה מה שקיבל מי שלחץ על קישור הזמנה ברשת איטית: העמוד
   לא היה במטמון, והנפילה הייתה לעותק של index.html.
   לכן כל תשובה כזו נבנית מחדש — אותו תוכן, בלי הסימון. */
function plain(r) {
  if (!r || !r.redirected) return r;
  return r.blob().then(function (b) {
    return new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers });
  });
}
