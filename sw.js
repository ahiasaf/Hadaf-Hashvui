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
var CACHE_NAME = 'hadaf-v8.99.874';
// learn.html ו-rights.html אינם כאן בכוונה: המערכת האינטראקטיבית
// אינה מוצגת כרגע מתוך האפליקציה, ואין סיבה שכל מכשיר מותקן
// יוריד אותה מראש. כשתוחזר — להחזיר גם אותן לרשימה.
var CORE = ['./', './index.html', './join.html', './bechira.html', './prj.js', './data.js', './learned.js', './three-min.js', './three-min.css', './feat.js', './feat.css', './links.js',
            './stage.js', './logo.js', './textedit.js', './a11y.js', './deck.js', './alon.js', './qbank.js', './stepid.js', './trail.js',
            './getapp.js', './ov.js', './inbox.js', './ask.js', './guide.js', './lock.js', './qr.js', './testmode.js', './evdraw.js',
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
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function (c) {
    return c.addAll(CORE);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      /* `df-chan` — הערוץ של המכשיר (ראו CHAN_CACHE ב-data.js), לא קבצים. */
      return Promise.all(ks.filter(function (k) { return k !== CACHE_NAME && k !== 'df-chan'; })
                           .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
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

    e.respondWith(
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
    return;
  }

  e.respondWith(
    caches.match(req).then(function (cached) {
      var net = fetch(req).then(save).catch(function () { return null; });
      return cached || net;
    }).then(plain)
  );
});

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
