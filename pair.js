/* ============================================================
   הלימוד המשותף — השאלה, ההגרלה, והרישום.
   ============================================================
   "למדו יחד עם אבא/אמא את הדף הראשון ותיכנסו להגרלה.
   האפליקציה תזהה ששניכם למדתם."

   **האירוע הוא לימוד אחד משותף.** לא שתי השלמות נפרדות
   שבמקרה שתיהן קיימות. ההבדל אינו סמנטי: מדידה של "כל אחד
   סימן אצלו" מחייבת שני מכשירים ושתי זהויות, והיא נשברת
   בדיוק במקרה הרצוי ביותר — אבא ובן מול מסך אחד, שזה מה
   שאנחנו רוצים לעודד. מה שקרה באמת נרשם בשורה אחת: אחד מהם
   מסמן, ואומר עם מי.

   התוצאה: עובד מכל מכשיר, ממחשב, מטאבלט, בלי חשבונות ובלי
   הגירה של מי שכבר רשום.

   ------------------------------------------------------------
   למי זה מופיע

   רק לתלמיד שסימן שהוא לומד עם הורה — בהרשמה או בעדכון
   מאוחר יותר; `me.way` נקרא ברגע הסימון ולא נשמר בנפרד,
   ולכן אין כאן שני מקורות שיכולים להיפרד.

   ------------------------------------------------------------
   שלושה מסכים, קובץ אחד

   הסימון קורה בשלושה מקומות — מסך התלמיד, הדף האינטראקטיבי
   והמסך הראשי — ולכן השאלה יושבת כאן ולא בכל אחד מהם. שלושה
   עותקים של אותו דיאלוג נפרדים זה מזה בשקט ביום שמישהו מתקן
   אחד מהם.

   הנוסח כולו ב-`PAIR` שב-data.js, ולכן הוא נערך מהניהול.
   ES5 בלבד. ============================================ */
var PAIR_UI = (function () {

  function t(k) { return (window.PAIR && PAIR[k]) || ''; }
  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c];
    });
  }
  function fill(x, v) {
    return String(x == null ? '' : x).replace(/\{([^}]+)\}/g, function (m, k) {
      return v[k] == null ? m : v[k];
    });
  }
  function me() { return (typeof LMe === 'function') ? LMe() : null; }

  /* ---------- "אבא" או "אמא" ----------
     מילה אחת שמתחלפת, ולא תכונה. כל השאר בתוכנית אינו יודע
     על ההבדל, וזה בכוונה. */
  function word(m) {
    m = m || me() || {};
    return t(m.parent === 'mom' ? 'mom' : 'dad');
  }

  /* ============================================================
     מי נשאל — ומאיזה צד.
     ============================================================
     'kid'    — המכשיר של הבן, שבחר ללמוד עם הורה.
     'parent' — המכשיר של ההורה, שצירף את בנו.

     אותו תהליך בדיוק בשני הכיוונים: מי שמסמן הוא מי שמדווח,
     וההודעה יוצאת לצד השני. ההבדל היחיד הוא המילה.

     `way` ו-`role` נקראים **עכשיו** ולא נשמרים בנפרד, ולכן
     עדכון מאוחר של דרך הלימוד תופס מיד — בדיוק כמו סימון
     בהרשמה.
     ============================================================ */
  function side() {
    var m = me();
    if (!m || !m.id) return '';
    if (m.role === 'dad') return m.rel === 'kid' ? 'parent' : '';
    return m.way === 'dad' ? 'kid' : '';
  }
  function wanted() { return !!side(); }

  /* שם הצד השני כפי שמי שמסמן מכיר אותו: הבן בשמו, וההורה
     במילה. שם פרטי תמיד חם יותר ממילה — אבל "אבא" חם יותר
     משמו הפרטי של אבא. */
  function other(m) {
    m = m || me() || {};
    if (side() === 'parent') return (m.dadFirst || '').trim() || t('kid');
    return word(m);
  }

  /* ---------- מה כבר דווח ---------- */
  function key(track, wk) { return track + '|' + (wk + 1); }
  function got() {
    try { return JSON.parse(localStorage.getItem('df:pairs') || '{}') || {}; }
    catch (e) { return {}; }
  }
  /* `v` — 'alone' כשההורה אמר "למדתי לבד": נשמר כדי שלא יישאל שוב
     על אותו שבוע, אבל אינו "נרשם" (ראו line). */
  function keep(k, v) {
    var all = got(); all[k] = v || new Date().toISOString();
    try { localStorage.setItem('df:pairs', JSON.stringify(all)); } catch (e) {}
  }
  function done(track, wk) { return !!got()[key(track, wk)]; }

  /* ============================================================
     הרישום — ולשונית משלו.
     ============================================================
     לא שדה נוסף בשורת הלימוד: שורת לימוד נכתבת גם באמצע הדף
     ולא רק בסיומו, והיא נכתבת גם למי שלומד לבד. לשונית
     נפרדת היא בדיוק רשימת הזוגות שממנה ההגרלה נעשית, בלי
     סינון ובלי פרשנות.

     הכתיבה `no-cors` ואטומה — ולכן היא נבדקת בקריאה חוזרת
     (`?pair=`), בדיוק כמו שורת הלימוד. הכלל של הפרויקט:
     כתיבה שלא אומתה אינה כתיבה שהצליחה.
     ============================================================ */
  /* דרך האתר שלנו אחרי כישלון (8.99.477, data.js). בלי data.js — כמו קודם. */
  function GsS(u) { return typeof GsSrc === 'function' ? GsSrc(u) : u; }
  function GsB(sc) { if (typeof GsBad === 'function') GsBad(sc && sc.src); }
  function api() {
    var cfg = {};
    try { cfg = JSON.parse(localStorage.getItem('df:cfg') || '{}') || {}; } catch (e) {}
    return (cfg.api ||
      (typeof APPS_SCRIPT_URL !== 'undefined' ? APPS_SCRIPT_URL : '') || '').trim();
  }
  /* `kid` — במכשיר של אבא: לאיזה בן ההענקה ({ first, phone }). בלי —
     הבן של ההרשמה (dadFirst/dadPhone). `home` — מתן מהבית ("כרטיסים
     שהענקת ל…", join.html): השורה נושאת "השלמה", והשרת אינו כותב שנייה. */
  function send(track, wk, mute, kid, home) {
    var m = me(); if (!m || !m.id) return;
    var url = api(); if (!url) return;
    /* עם העמוד (ב. ב:) — השרת משייך לפיו את השורה לשבוע. */
    var daf = (typeof LDafName === 'function') ? (LDafName(track, wk) || '')
            : (typeof LDaf === 'function') ? (LDaf(track, wk) || '') : '';
    var row = { action:'row', tab:'זוגות', cols: JSON.stringify([
      ['מתי', new Date().toISOString()],
      ['מזהה', m.id], ['שם', ((m.first || '') + ' ' + (m.last || '')).trim()],
      ['קוד ישיבה', m.inst || ''], ['ישיבה', m.instName || ''],
      ['שכבה', m.grade || ''], ['כיתה', m.klass || ''],
      ['מסלול', track], ['שבוע', wk + 1], ['דף', daf],
      /* ============================================================
         "שותף" ולא "הורה" — כי הכיוון מתחלף.
         ============================================================
         השורה נכתבת גם מהמכשיר של הבן וגם מזה של ההורה, ומי
         שכתב אותה הוא "המדווח". הטלפון הוא מה שמחבר בין
         השניים, והוא גם מה שמאתר את הצד השני בלשונית המנויים
         כדי לשלוח לו את ההתראה — בשני הכיוונים.
         ============================================================ */
      ['דיווח', side() === 'parent' ? 'ההורה' : 'הבן'],
      /* ============================================================
         מי שדיווח בעצמו — אישר בעצמו.
         ============================================================
         הורה שסימן במכשיר שלו אינו צריך שיבקשו ממנו לאשר את
         מה שהוא עצמה כתב. כשהבן דיווח, העמודה נשארת ריקה עד
         שההורה מאשר — וההתראה אליו היא מה שפותח את המסך.
         ============================================================ */
      ['אושר', side() === 'parent' ? 'כן' : ''],
      ['קרבה', side() === 'parent' ? 'בן'
                                   : (m.parent === 'mom' ? 'אמא' : 'אבא')],
      ['שם השותף', kid ? kid.first || '' : m.dadFirst || ''],
      ['טלפון השותף', kid ? kid.phone || '' : m.dadPhone || ''],
      /* בחר לא לשלוח לצד השני התראה — השורה נרשמת (ההגרלה), ו-
         tools/pair-send.js מדלג עליה. */
      ['בלי התראה', mute ? 'כן' : '']
    ].concat(home ? [['השלמה', 'כן']] : [])) };
    /* `k` — מזהה הפריט בתור: יוצא מהתור לפיו ולא "הראשון" (שתי שליחות במקביל
       מחקו פעם פריט שעוד לא נשלח). */
    row.k = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    var q = qGet();
    q.push(row);
    qPut(q);
    flush();
  }

  /* ============================================================
     התור (8.99.902) — פריט שלא אומת אינו עוצר את מי שאחריו.
     ============================================================
     עד עכשיו נשלח רק הראשון בתור, והבא חיכה שהוא יאומת. בדיקת "הגיע?" בשרת
     (?pair=) לקחה 11–21 שניות להענקה של הורה, והאפליקציה ויתרה אחרי 8 — ולכן
     הראשון לא אומת לעולם, ושום הענקה חדשה לא יצאה מהמכשיר ("בשליחה…").
     מכאן: כל פריט לעצמו, לפי הסדר. כישלון — `n` עולה והפריט מחכה (`nx`) ולא
     חוסם; אחרי 3 כישלונות — המתנה ארוכה יותר, אבל **לעולם לא נמחק בשקט**:
     בכל פתיחה של האפליקציה ובכל "לנסות שוב" — כולם מנסים שוב. בניסיון חוזר
     קודם שואלים אם כבר הגיע, ורק אז שולחים (בלי שורות כפולות). את התור רואים
     ומנקים ב-/reset ("שליחות שממתינות").
     ============================================================ */
  var BUSY = 0, AGAIN = 0;
  function qGet() {
    try { return JSON.parse(localStorage.getItem('df:pair-q') || '[]') || []; } catch (e) { return []; }
  }
  function qPut(q) { try { localStorage.setItem('df:pair-q', JSON.stringify(q)); } catch (e) {} }
  /* פריט ישן (לפני 8.99.902) — בלי מזהה: מקבל אחד, פעם אחת. */
  function qKeys(q) {
    var ch = false;
    q.forEach(function (it, i) {
      if (it && !it.k) { it.k = 'o' + i + Date.now().toString(36); ch = true; }
    });
    if (ch) qPut(q);
    return q;
  }
  function qEdit(k, f) {
    var q = qGet();
    for (var i = 0; i < q.length; i++) if (q[i] && q[i].k === k) { f(q, i); break; }
    qPut(q);
  }
  /* כמה לחכות אחרי n כישלונות. שלושה ראשונים — כבר בסבב הבא. */
  function qWait(n) { return n < 3 ? 0 : n < 5 ? 60000 : n < 8 ? 10 * 60000 : 60 * 60000; }
  function cols(it) {
    var c = {};
    try { (JSON.parse(it.cols || '[]') || []).forEach(function (p) { c[p[0]] = p[1]; }); } catch (e) {}
    return c;
  }
  /* `fresh` — פתיחה / "לנסות שוב": כל הממתינים נכנסים לסבב, גם מי שבהמתנה. */
  function flush(fresh) {
    if (fresh) {
      var q0 = qGet();
      q0.forEach(function (it) { if (it) it.nx = 0; });
      qPut(q0);
    }
    if (BUSY) { AGAIN = 1; return; }
    var url = api(), m = me();
    if (!url || !navigator.onLine || !m || !m.id) return;
    var q = qKeys(qGet()), now = Date.now(), done = {};
    var next = function () {
      var cur = qGet(), it = null;
      for (var i = 0; i < cur.length; i++) {
        var x = cur[i];
        if (x && x.k && !done[x.k] && !(+x.nx > now)) { it = x; break; }
      }
      if (!it) {
        BUSY = 0; okFire();
        if (AGAIN) { AGAIN = 0; flush(); }
        return;
      }
      done[it.k] = 1;
      one(url, m, it).then(function (r) {
        if (r && r.has) {
          qEdit(it.k, function (qq, i) { qq.splice(i, 1); });
          var c = cols(it);
          /* החידון נדרש רק כשהשרת אומר (`qz`): הבן לא למד את הדף ואף אחד לא ענה
             (8.99.722). מהבית — הבית מציג בעצמו לפי ?pairHist. */
          if (r.qz && c['דיווח'] === 'ההורה' && c['השלמה'] !== 'כן') qzShow();
        } else {
          qEdit(it.k, function (qq, i) {
            var n = (+qq[i].n || 0) + 1;
            qq[i].n = n; qq[i].nx = Date.now() + qWait(n);
            qq[i].e = r === null ? 'to' : 'no'; qq[i].at = new Date().toISOString();
          });
        }
        okFire();
        next();
      });
    };
    if (!q.length) return;
    BUSY = 1;
    next();
  }
  /* שליחה ואימות של פריט אחד. מחזיר { has, qz } או null (לא ענה). */
  function one(url, m, it) {
    var c = cols(it);
    /* המזהה שבשורה עצמה — לא של המכשיר עכשיו: מכשיר ששוחזר (restoreAs_)
       מקבל מזהה אחר, והשורה הישנה נכתבה בשם הקודם. */
    var id = c['מזהה'] || m.id;
    var tag = c['מסלול'] + '|' + c['שבוע'];
    var ph = c['דיווח'] === 'ההורה' ? c['טלפון השותף'] || '' : '';
    /* מהבית — "הגיעה" גם כשהשרת לא כתב כי לבן כבר יש הענקה (pairHome_). */
    var any = c['השלמה'] === 'כן' ? c['שם השותף'] || '' : null;
    /* הבדיקה הכבדה של החידון — רק בפעם הראשונה של סיום דף אצל ההורה. */
    var nq = any != null || (+it.n || 0) > 0;
    var check = function () { return arrived(id, tag, ph, any, nq); };
    var post = function () {
      var body = JSON.stringify({ action: it.action, tab: it.tab, cols: it.cols });
      return within(fetch(url, { method:'POST', mode:'no-cors',
                                 headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: body }), 30000)
        ['catch'](function () {})
        /* רגע לפני הבדיקה — הכתיבה בשרת עוברת דרך נעילה. */
        .then(function () { return new Promise(function (ok) { setTimeout(ok, 1500); }); })
        .then(check);
    };
    /* ניסיון חוזר — אולי הגיע כבר בפעם הקודמת (והבדיקה רק איחרה). */
    return ((+it.n || 0) > 0 ? check() : Promise.resolve(null))
      .then(function (r) { return r && r.has ? r : post(); })
      ['catch'](function () { return null; });
  }
  /* הבטחה שלא נתקעת לנצח (fetch בלי תשובה השאיר את "בשליחה" לתמיד). */
  function within(p, ms) {
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(new Error('to')); }, ms);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  /* מי שמחכה לאימות (הבית של ההורה) — נקרא אחרי כל ניסיון, הצליח או לא. */
  var OKS = [];
  function okFire() {
    OKS.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function onOk(f) { if (OKS.indexOf(f) < 0) OKS.push(f); }
  /* מה שעוד בתור במכשיר: 'מסלול|שבוע|טלפון הבן' → 1. */
  function queued() {
    var o = {};
    qGet().forEach(function (it) {
      var c = cols(it || {});
      o[c['מסלול'] + '|' + c['שבוע'] + '|' + (c['טלפון השותף'] || '')] = 1;
    });
    return o;
  }
  /* "לנסות שוב" — כל הממתינים, עכשיו. `busy` — סבב שליחה שעוד לא הסתיים. */
  function retry() { flush(true); }
  function busy() { return BUSY > 0; }
  /* JSONP, כמו ב-learned.js: הסקריפט של גוגל אינו מחזיר
     כותרות CORS לקריאה רגילה מהדפדפן. `ph` — הטלפון של הבן, כשאבא
     נותן לכמה בנים על אותו שבוע. מחזיר { has, late } או null.
     25 שניות ולא 8: בעומס השרת עונה כאן ב-10–20 (8.99.902). `nq` — בלי
     בדיקת החידון (הכבדה), כשהתשובה עליה לא תשמש. */
  function arrived(id, tag, ph, any, nq) {
    return new Promise(function (ok) {
      var cb = 'pr' + Date.now() + Math.floor(Math.random() * 1000);
      var sc = document.createElement('script');
      var t0 = setTimeout(function () { GsB(sc); clean(); ok(null); }, 25000);
      function clean() {
        clearTimeout(t0);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (sc.parentNode) sc.parentNode.removeChild(sc);
      }
      window[cb] = function (r) {
        clean();
        ok(r && r.status === 'ok' ? { has: !!r.has, late: !!r.late, qz: !!r.qz } : null);
      };
      sc.onerror = function () { GsB(sc); clean(); ok(null); };
      sc.src = GsS(api() + '?pair=' + encodeURIComponent(id) +
               '&wk=' + encodeURIComponent(tag) + (ph ? '&ph=' + encodeURIComponent(ph) : '') +
               (any != null ? '&any=1&nm=' + encodeURIComponent(any) : '') + (nq ? '&nq=1' : '') + '&cb=' + cb);
      document.body.appendChild(sc);
    });
  }

  /* ============================================================
     המסך.
     ============================================================
     שכבה מעל התוכן ולא ניווט: הוא סיים ללמוד, והשאלה היא
     המשך של הרגע ולא מסך חדש. סגירה מחזירה אותו בדיוק לאן
     שהיה.
     ============================================================ */
  function css() {
    if (document.getElementById('pr-css')) return;
    var st = document.createElement('style');
    st.id = 'pr-css';
    st.textContent = [
      '.pr-wrap{position:fixed;inset:0;z-index:9000;display:flex;',
      '  align-items:center;justify-content:center;padding:20px;',
      '  background:rgba(11,37,80,.55);backdrop-filter:blur(2px)}',
      '.pr-card{background:var(--surface,#FFFDF8);border-radius:18px;',
      '  padding:26px 22px 22px;max-width:23rem;width:100%;text-align:center;',
      '  box-shadow:0 18px 60px rgba(11,37,80,.4);',
      '  border-top:4px solid var(--gold,#C08F2B)}',
      /* המסך היזום אצל ההורה — לא נלחץ מתוך התראה, ולכן צריך
         לבלוט מעצמו. אדום ולא זהב, בכוונה. */
      '.pr-card.red{border-top-color:#B3261E}',
      '.pr-card h3{margin:0;font-size:1.25rem;font-weight:800;',
      '  letter-spacing:-.03em;line-height:1.35;color:var(--blue-d,#0B2550)}',
      '.pr-card p{margin:10px 0 0;font-size:.95rem;font-weight:600;',
      '  line-height:1.7;color:var(--ink-2,#5A6780);white-space:pre-line}',
      '.pr-go{display:block;width:100%;margin-top:18px;padding:15px;border:0;',
      '  border-radius:12px;background:var(--green-d,#467B1A);color:#fff;',
      '  font-family:inherit;font-weight:800;font-size:1rem;cursor:pointer}',
      '.pr-go.b{background:var(--blue,#17468F)}',
      '.pr-thin{display:block;width:100%;margin-top:9px;padding:11px;border:0;',
      '  background:none;color:var(--ink-3,#5C687E);font-family:inherit;',
      '  font-size:.88rem;font-weight:700;text-decoration:underline;cursor:pointer}',
      /* הרגע עצמו. עיגול זהב עם וי — לא אימוג׳, שנראה אחרת
         בכל מכשיר ובחלקם אינו נטען כלל. */
      '.pr-seal{width:66px;height:66px;border-radius:50%;margin:0 auto 14px;',
      '  display:flex;align-items:center;justify-content:center;',
      '  background:linear-gradient(150deg,#E5B854,#C08F2B);',
      '  box-shadow:0 0 0 7px rgba(192,143,43,.16)}',
      '.pr-seal svg{width:32px;height:32px;fill:none;stroke:#fff;',
      '  stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}',
      '.pr-card p.pr-qz,.prl p.pr-qz{margin:12px 0 0;padding:9px 12px;border-radius:12px;',
      '  background:#FFF6E0;border:1px solid #EBD39A;color:#7A5712;',
      '  font-size:.88rem;font-weight:700;line-height:1.55;white-space:normal}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function shut() {
    var el = document.getElementById('pr-wrap');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function show(html) {
    css(); shut();
    var d = document.createElement('div');
    d.className = 'pr-wrap'; d.id = 'pr-wrap';
    d.innerHTML = '<div class="pr-card">' + html + '</div>';
    document.body.appendChild(d);
    return d;
  }
  /* תזכורת לחידון — רק כשהשרת אמר שהסימון ממתין לו (8.99.722). */
  function qzShow() {
    var tx = t('qzNeed'); if (!tx) return;
    var card = document.querySelector('#pr-wrap .pr-card'), btn = card && card.querySelector('.pr-go');
    if (card && !card.querySelector('.pr-qz')) {
      var p = document.createElement('p'); p.className = 'pr-qz'; p.textContent = tx;
      if (btn) card.insertBefore(p, btn); else card.appendChild(p);
    } else if (!card && typeof SayMsg === 'function') SayMsg(tx);
  }
  var SEAL = '<div class="pr-seal"><svg viewBox="0 0 24 24">' +
             '<path d="M4 12.5l5.2 5.2L20 7"/></svg></div>';

  /* **ההורה אינו בהגרלה — הבן הוא שבהגרלה.** הפרס נועד לעודד
     את הילד להמשיך, ולכן גם הבשורה להורה מדברת על בנו. */
  function win(m, sd) {
    var who = other(m);
    var head = sd === 'parent' ? t('okKidH') : t('okH');
    var body = sd === 'parent' ? fill(t('okKidB'), { 'בן': who })
                               : fill(t('okB'), { 'הורה': who });
    show(SEAL + '<h3>' + esc(head) + '</h3>' +
      '<p>' + esc(body) + '</p>' +
      '<button class="pr-go" id="pr-x">' + esc(t('okGo')) + '</button>');
    var b = document.getElementById('pr-x');
    if (b) b.onclick = shut;
  }

  /* ============================================================
     הצד השני כבר סימן?
     ============================================================
     "אם אבא כבר סימן את הבן — ההודעה צריכה להשתנות בהתאם."
     לפני השאלה שואלים את השרת (`pairSeen`) אם הצד השני כבר דיווח
     על השבוע הזה, לפי הטלפון שלי. תשובה שלא הגיעה תוך שלוש וחצי
     שניות = כאילו לא — ונשאלת השאלה הרגילה, כמו קודם. */
  function seen(track, wk, sd, cb) {
    var m = me(), url = api();
    if (!m || !m.phone || !url) { cb(null); return; }
    var name = 'ps' + Date.now(), sc = document.createElement('script'), fin = false;
    var end = function (v) {
      if (fin) return; fin = true;
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc);
      cb(v);
    };
    setTimeout(function () { end(null); }, 3500);
    window[name] = function (r) { end(r && r.status === 'ok' ? r.seen : null); };
    sc.onerror = function () { GsB(sc); end(null); };
    sc.src = GsS(url + '?pairSeen=' + encodeURIComponent(m.phone) +
      '&wk=' + encodeURIComponent(key(track, wk)) + '&side=' + sd + '&callback=' + name);
    document.body.appendChild(sc);
  }
  /* הבן: ההורה כבר סימן — אין מה לשאול. הודעה חמה, והוא בהגרלה. */
  function bothKid(track, wk) {
    var m = me();
    keep(key(track, wk));
    var camp = t('campH');
    show(SEAL + (camp ? '<p style="margin:0 0 10px;font-size:.82rem;font-weight:700;' +
                        'color:var(--gold-d,#8A6416)">' + esc(camp) + '</p>' : '') +
      '<h3>' + esc(fill(t('bothH'), { 'הורה': other(m) })) + '</h3>' +
      '<p>' + esc(t('bothB')) + '</p>' +
      '<button class="pr-go" id="pr-x">' + esc(t('okGo')) + '</button>');
    var b = document.getElementById('pr-x');
    if (b) b.onclick = shut;
  }

  /* ---------- מה שנקרא מבחוץ ---------- */
  function ask(track, wk) {
    var sd = side();
    if (!sd) return false;
    if (done(track, wk)) return false;
    seen(track, wk, sd, function (hit) {
      if (hit && hit.id) {
        if (sd === 'kid') { bothKid(track, wk); return; }
        /* ההורה: הבן כבר סימן. במקום לדווח שוב — לאשר את מה שהוא
           סימן. אושר כבר? אין מה לשאול. */
        keep(key(track, wk));
        if (hit.ok !== 'כן') confirmShow({ id: hit.id, track: track, wk: String(wk + 1) }, false);
        return;
      }
      askShow(track, wk, sd);
    });
    return true;
  }
  /* ============================================================
     במכשיר של ההורה — "ישר כוח" כברירת מחדל, לא שאלה.
     ============================================================
     "ברירת מחדל: ישר כוח על הלימוד עם בנך, ורק כפתור קטן 'למדתי
     לבד'." ההורה צירף את הבן כדי ללמוד איתו, ולכן ההנחה היא שכך
     היה. הרישום נשלח כשסוגרים את המסך (או כשיוצאים מהאפליקציה) —
     ו"למדתי לבד" מבטל אותו לפני שיצא. כך אין מה למחוק אחר כך. */
  function parentWin(track, wk) {
    var m = me(), who = other(m), gone = false;
    keep(key(track, wk));
    /* pagehide לבדו אינו אמין בטלפון — אפליקציה שיורדת לרקע לא
       תמיד יורה אותו. הרישום נכנס לתור במכשיר, ולכן גם כך הוא
       שורד את הסגירה. */
    var bg = function () { if (document.visibilityState === 'hidden') go(); };
    var off = function () {
      window.removeEventListener('pagehide', go);
      document.removeEventListener('visibilitychange', bg);
    };
    var go = function () {
      if (gone) return;
      gone = true; off();
      send(track, wk, false);
    };
    window.addEventListener('pagehide', go);
    document.addEventListener('visibilitychange', bg);
    var camp = t('campH');
    show(SEAL + (camp ? '<p style="margin:0 0 10px;font-size:.82rem;font-weight:700;' +
                        'color:var(--gold-d,#8A6416)">' + esc(camp) + '</p>' : '') +
      '<h3>' + esc(fill(t('dfltH'), { 'בן': who })) + '</h3>' +
      '<p>' + esc(fill(t('dfltB'), { 'בן': who })) + '</p>' +
      '<button class="pr-go" id="pr-x">' + esc(t('okGo')) + '</button>' +
      '<button class="pr-thin" id="pr-alone">' + esc(t('alone')) + '</button>');
    var b = document.getElementById('pr-x');
    if (b) b.onclick = function () { go(); shut(); };
    b = document.getElementById('pr-alone');
    if (b) b.onclick = function () {
      gone = true; off();
      shut();
    };
  }
  function askShow(track, wk, sd) {
    if (sd === 'parent' && t('dfltH')) { parentWin(track, wk); return true; }
    var m = me();
    var who = other(m);
    var head = sd === 'parent' ? fill(t('askKidH'), { 'בן': who })
                               : fill(t('askH'), { 'הורה': who });
    /* להורה נאמר "בוא נכניס אותו" ולא "תיכנס" — הוא עושה את
       זה בשביל בנו, וזה בדיוק מה שהוא רוצה לעשות. */
    var sub = sd === 'parent' ? t('askKidB') : t('askB');
    var camp = t('campH');
    show((camp ? '<p style="margin:0 0 10px;font-size:.82rem;font-weight:700;' +
                 'color:var(--gold-d,#8A6416)">' + esc(camp) + '</p>' : '') +
      '<h3>' + esc(head) + '</h3>' +
      '<p>' + esc(sub) + '</p>' +
      '<button class="pr-go" id="pr-y">' + esc(t('yes')) + '</button>' +
      '<button class="pr-thin" id="pr-n">' + esc(t('no')) + '</button>');
    var b = document.getElementById('pr-y');
    if (b) b.onclick = function () {
      keep(key(track, wk));
      /* שאלה לפני ההודעה לצד השני — שני כפתורים באותו חלון. ההגרלה
         נרשמת בכל מקרה; שאלה ריקה — ההתראה יוצאת. */
      var ask = fill(t('notifyAsk'), { 'שותף': who });
      var go = function (mute) { send(track, wk, mute); win(m, sd); };
      if (!ask) { go(false); return; }
      show('<h3>' + esc(ask) + '</h3>' +
        '<button class="pr-go" id="pr-ny">' + esc(t('notifyY')) + '</button>' +
        '<button class="pr-thin" id="pr-nn">' + esc(t('notifyN')) + '</button>');
      document.getElementById('pr-ny').onclick = function () { go(false); };
      document.getElementById('pr-nn').onclick = function () { go(true); };
    };
    b = document.getElementById('pr-n');
    if (b) b.onclick = shut;
    return true;
  }

  /* ============================================================
     האישור של ההורה.
     ============================================================
     הבן סימן, והוא כבר בהגרלה — זה נגמר ברגע שהוא לחץ. מה
     שההתראה להורה עושה הוא לפתוח כאן מסך אחד: "למדתם יחד?".
     היא אינה שער ואינה תנאי; היא האדם השני שראה.

     הכתובת שבהתראה נושאת את מי דיווח ועל איזה שבוע:
     `?pr=<מזהה>|<מסלול>|<שבוע>`. היא מגיעה רק למכשיר שההורה
     נרשם בו, כי היא נוסעת בתוך ההתראה שלו.
     ============================================================ */
  function param() {
    var m = /[?&]pr=([^&#]+)/.exec(location.search);
    if (!m) return null;
    var p = decodeURIComponent(m[1]).split('|');
    return p.length === 3 ? { id:p[0], track:p[1], wk:p[2] } : null;
  }
  /* הכתובת מנוקה אחרי שנקראה: רענון של הדף לא אמור לשאול שוב. */
  function clearParam() {
    try {
      var u = location.href.replace(/[?&]pr=[^&#]*/, '');
      history.replaceState(null, '', u);
    } catch (e) {}
  }
  /* `then(r)` — התשובה: { set, late } (late = ההגרלה של השבוע כבר נערכה). */
  function mark(p, yes, then) {
    var url = api(); if (!url) return;
    /* JSONP, כמו כל קריאה אחרת לסקריפט של גוגל. */
    var cb = 'pk' + Date.now();
    var sc = document.createElement('script');
    window[cb] = function (r) {
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc);
      if (then) then(r && r.status === 'ok' ? r : null);
    };
    sc.onerror = function () { GsB(sc); window[cb](null); };
    sc.src = GsS(url + '?pairok=' + encodeURIComponent(p.id) +
             '&wk=' + encodeURIComponent(p.track + '|' + p.wk) +
             '&yes=' + (yes ? '1' : '0') + '&cb=' + cb);
    document.body.appendChild(sc);
  }
  /* `urgent` — האם המסך נפתח **יזום**, לא בעקבות התראה שנלחצה.
     אז יש גם אדום: זו בדיוק הנקודה — לא להישען על שההתראה
     תגיע. ראו `pending()` למטה. */
  function confirmShow(p, urgent) {
    var m = me() || {};
    var who = (p.name || '').trim() || (m.dadFirst || '').trim() || t('kid');
    var daf = (typeof LDafName === 'function')
      ? (LDafName(p.track, (parseInt(p.wk, 10) || 1) - 1) || '') : '';
    var wrap = show('<h3>' + esc(fill(t('okAskH'), { daf: daf ? 'דף ' + daf : '' })) +
      '</h3><p>' + esc(fill(t('okAskB'), { name: who })) + '</p>' +
      '<button class="pr-go" id="pr-ok">' + esc(fill(t('okYes'), { name: who })) + '</button>' +
      '<button class="pr-thin" id="pr-nope">' + esc(t('okNo')) + '</button>');
    if (urgent) {
      var card = wrap.querySelector('.pr-card');
      if (card) card.className += ' red';
    }
    var end = function (yes) {
      var paint = function (late) {
        show((yes ? SEAL : '') +
          '<h3>' + esc(t(yes ? 'thanksH' : 'nopeH')) + '</h3>' +
          '<p>' + esc(fill(t(!yes ? 'nopeB' : late ? 'lateB' : 'thanksB'), { name: who })) + '</p>' +
          '<button class="pr-go" id="pr-x">' + esc(t('okGo')) + '</button>');
        var x = document.getElementById('pr-x');
        if (x) x.onclick = shut;
      };
      paint(false);
      /* ההגרלה של השבוע כבר נערכה — אומרים בנחת שהכרטיס לא ייכנס. */
      mark(p, yes, function (r) {
        if (yes && r && r.late && document.getElementById('pr-wrap')) paint(true);
      });
    };
    var b = document.getElementById('pr-ok');
    if (b) b.onclick = function () { end(true); };
    b = document.getElementById('pr-nope');
    if (b) b.onclick = function () { end(false); };
    return true;
  }
  function confirm_() {
    var p = param(); if (!p) return false;
    clearParam();
    return confirmShow(p, false);
  }

  /* ============================================================
     בדיקה יזומה — לא תלויה בהתראה שהגיעה.
     ============================================================
     ההתראה הייתה עד עכשיו הדרך היחידה שבה הורה מגיע למסך
     האישור, וזו בדיוק ההבטחה שאי אפשר לעמוד בה. כאן, בכל
     פתיחה רגילה של האפליקציה אצל מי שנרשם כהורה, נשאל השרת
     לפי הטלפון שהוא עצמו מילא — אותו טלפון בדיוק שהבן רשם
     כ"טלפון השותף" כשדיווח. אם יש דיווח שממתין לאישורו,
     המסך נפתח מעצמו — באדום, כדי שזה יבלוט בלי קשר להתראה. */
  function pending() {
    var m = me();
    if (!m || m.role !== 'dad' || (!m.phone && !m.withId)) return;
    var url = api(); if (!url) return;
    var cb = 'pp' + Date.now() + Math.floor(Math.random() * 1000);
    var sc = document.createElement('script');
    var t0 = setTimeout(function () { clean(); }, 8000);
    function clean() {
      clearTimeout(t0);
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc);
    }
    window[cb] = function (r) {
      clean();
      if (r && r.status === 'ok' && r.pending && r.pending.id) confirmShow(r.pending, true);
    };
    sc.onerror = function () { GsB(sc); clean(); };
    /* `wid` — הבן שהזמין אותי בקישור: בקשה שלו מגיעה גם כשלא מסר את
       הטלפון שלי. */
    sc.src = GsS(url + '?pendingFor=' + encodeURIComponent(m.phone || '') +
             (m.withId ? '&wid=' + encodeURIComponent(m.withId) : '') + '&cb=' + cb);
    document.body.appendChild(sc);
  }

  /* ============================================================
     בתוך מסך הסיום — שורה, לא חלון (8.99.324: כרטיס מאבא).
     ============================================================
     **לא "אישור" ולא "אימות שלמד איתך" — מתן כרטיס.** פעולה טכנית,
     בלי אווירת חוסר אמון. הכרטיס של אבא הוא סוג כרטיס בפני עצמו,
     ליד כרטיס הלימוד וכרטיס החידון (rafGrants_ ב-apps-script.gs).

     · במכשיר של הבן: "למדת עם אבא? בקש ממנו לתת לך כרטיס דרך
       האפליקציה שלו." הבקשה נרשמת ב"זוגות", ואבא רואה אותה בפתיחה
       הבאה של האפליקציה (pending) ובהתראה, אם הפעיל. לאבא בלי
       אפליקציה — קישור בוואטסאפ, שמוביל להרשמה ומשם ישר להענקה.
     · במכשיר של אבא: "ישר כוח על הלימוד" ופעולת הענקה לכל בן
       מקושר, כל בן לעצמו. אין הענקה קבוצתית.
     ============================================================ */
  function lineCss() {
    if (document.getElementById('prl-css')) return;
    var st = document.createElement('style');
    st.id = 'prl-css';
    st.textContent = [
      '.prl{margin:2px 0 12px;padding:11px 13px;border-radius:12px;',
      '  background:#FBF5E8;border:1px solid #EADCBE;font-size:.86rem;',
      '  font-weight:700;line-height:1.6;color:var(--ink,#1B2A45)}',
      '.prl.ok{display:flex;gap:8px;align-items:flex-start;text-align:start;',
      '  background:#F1F7EA;border-color:#CFE2BC}',
      '.prl.ok b{color:var(--green-d,#467B1A);flex:none}',
      '.prl-b{display:inline-block;margin-top:8px;padding:8px 16px;border-radius:999px;',
      '  border:1.5px solid var(--green-d,#467B1A);background:#fff;',
      '  color:var(--green-d,#467B1A);font-family:inherit;font-weight:800;',
      '  font-size:.86rem;cursor:pointer}',
      '.prl-a{display:block;margin:7px auto 0;border:0;background:none;padding:4px;',
      '  color:var(--ink-3,#5C687E);font-family:inherit;font-size:.8rem;',
      '  font-weight:700;text-decoration:underline;cursor:pointer}',
      '.prl-k{margin-top:6px}',
      '.prl p.pr-qz{margin:10px 0 0;padding:8px 11px;border-radius:10px;',
      '  background:#FFF6E0;border:1px solid #EBD39A;color:#7A5712;',
      '  font-size:.84rem;font-weight:700;line-height:1.55}'
    ].join('\n');
    document.head.appendChild(st);
  }
  /* הבנים של אבא: הבן של ההרשמה, ו"בן נוסף" (df:kids2, join.html). */
  function kids(m) {
    var out = [], seen = {};
    var add = function (first, phone) {
      var k = String(phone || '').replace(/[^0-9]/g, '').slice(-9) || ('#' + (first || ''));
      if (seen[k] || (!first && !phone)) return;
      seen[k] = 1;
      out.push({ first: String(first || '').trim(), phone: phone || '', k: k });
    };
    add(m.dadFirst, m.dadPhone);
    var more = [];
    try { more = JSON.parse(localStorage.getItem('df:kids2') || '[]') || []; } catch (e) {}
    more.forEach(function (x) { if (x) add(x.first, x.phone); });
    if (!out.length) out.push({ first: '', phone: '', k: '#' });
    return out;
  }
  /* הקישור לאבא בלי אפליקציה: ההרשמה, עם הבן כמזמין (`wid`), ו-`gift`
     שאומר לו כבר בפתיחה שכאן נותנים כרטיס. */
  function giftUrl(m) {
    var base = location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '');
    return base + 'join.html?inst=' + encodeURIComponent(m.inst || '') +
      '&rel=dad&gift=1&me=' + encodeURIComponent(m.first || '') +
      '&wid=' + encodeURIComponent(m.id || '') +
      (m.dadFirst ? '&f=' + encodeURIComponent(m.dadFirst) : '') +
      (m.dadLast ? '&l=' + encodeURIComponent(m.dadLast) : '') +
      (m.dadPhone ? '&p=' + encodeURIComponent(m.dadPhone) : '') +
      '&sf=' + encodeURIComponent(m.first || '') + '&sl=' + encodeURIComponent(m.last || '') +
      (m.phone ? '&sp=' + encodeURIComponent(m.phone) : '');
  }
  function line(track, wk, box) {
    if (!box) return false;
    box.innerHTML = ''; box.style.display = 'none';
    var sd = side();
    if (!sd) return false;
    var m = me(), who = other(m), k = key(track, wk);
    var v = sd === 'parent' ? { 'בן': who } : { 'הורה': who };
    var put = function (html) {
      lineCss(); box.innerHTML = html; box.style.display = '';
    };
    var okRow = function (txt, vv) {
      return '<div class="prl ok"><b>✓</b><span>' + esc(fill(txt, vv || v)) + '</span></div>';
    };

    if (sd === 'kid') {
      /* הבקשה יצאה — ולאבא בלי אפליקציה, קישור בוואטסאפ. */
      var asked = function (txt) {
        var wa = 'https://wa.me/?text=' + encodeURIComponent(fill(t('linkWa'), { url: giftUrl(m) }));
        put(okRow(txt) + (t('lnLink') ? '<a class="prl-a" href="' + esc(wa) + '" target="_blank" rel="noopener">' +
            esc(fill(t('lnLink'), v)) + '</a>' : ''));
      };
      if (got()[k]) { asked(t('lnHad')); return true; }
      put('<div class="prl">' + esc(fill(t('lnAsk'), v)) + '<br>' +
          '<button class="prl-b" id="prl-y">' + esc(fill(t('lnYes'), v)) + '</button></div>');
      var y = document.getElementById('prl-y');
      if (y) y.onclick = function () {
        keep(k); send(track, wk, false); asked(t('lnOk'));
      };
      /* אבא כבר נתן כרטיס על השבוע הזה? אז אין מה לבקש — רק לומר. */
      seen(track, wk, sd, function (hit) {
        if (!hit || !hit.id || got()[k]) return;
        keep(k); put(okRow(t('lnBoth')));
      });
      return true;
    }

    /* ---- אבא: "ישר כוח", ופעולת הענקה לכל בן ---- */
    var L = kids(m), hit0 = null;
    var paint = function () {
      var h = '<div class="prl">' + esc(t('lnPar')), gave = false;
      L.forEach(function (kd, i) {
        var g0 = got()[k + '|' + kd.k]; if (g0 && g0 !== 'alone') gave = true;
        var vk = { 'בן': kd.first || who };
        var st = got()[k + '|' + kd.k];
        h += '<div class="prl-k">' + (st ? okRow(t(st === 'late' ? 'lnGiveLate' : 'lnGiveOk'), vk)
          : '<button class="prl-b" id="prl-g' + i + '">' + esc(fill(t('lnGive'), vk)) + '</button>') + '</div>';
      });
      put(h + '</div>');
      L.forEach(function (kd, i) {
        var b = document.getElementById('prl-g' + i);
        if (b) b.onclick = function () { give(kd); };
      });
    };
    var give = function (kd) {
      keep(k + '|' + kd.k);
      send(track, wk, false, kd.phone || kd.first ? { first: kd.first, phone: kd.phone } : null);
      /* הבן כבר ביקש — גם הבקשה שלו מקבלת את ההענקה, כדי שלא תחזור
         אליי כ"ממתינה". כרטיס אחד בכל מקרה (rafGrants_). */
      if (hit0 && L.length === 1) mark({ id: hit0.id, track: track, wk: String(wk + 1) }, true);
      paint();
      /* ההגרלה של השבוע כבר נערכה? — אחרי שההענקה הגיעה לשרת. */
      setTimeout(function () {
        arrived(m.id, track + '|' + (wk + 1), kd.phone).then(function (r) {
          if (r && r.has && r.late) { keep(k + '|' + kd.k, 'late'); paint(); }
        });
      }, 4000);
    };
    paint();
    seen(track, wk, sd, function (hit) { if (hit && hit.id) hit0 = hit; });
    return true;
  }

  /* התור מנסה שוב בכל פתיחה — אותו דפוס של `learn-q`. */
  function boot() {
    flush(true);
    /* מי שהגיע מההתראה — מקבל את מסך האישור מיד. מי שלא, ואצלו
       יש דיווח ממתין, מקבל אותו בכל זאת — רגע אחרי, כדי לא
       להתחרות עם קריאות הרשת שכבר יצאו בעליית האפליקציה. */
    if (!confirm_()) setTimeout(pending, 600);
  }

  return { ask: ask, line: line, word: word, other: other, side: side,
           wanted: wanted, done: done, confirm: confirm_,
           flush: boot, close: shut, pending: pending,
           /* הבית של ההורה (join.html, parTk*) */
           kids: function () { return kids(me() || {}); }, send: send,
           onOk: onOk, queued: queued, retry: retry, busy: busy };
})();
