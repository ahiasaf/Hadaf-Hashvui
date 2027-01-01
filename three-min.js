/* ============================================================
   שלוש דקות לפחות - 5 מתוך 7 (בריף 16.12).
   ============================================================
   הזמן נמדד במכשיר, רק בדף האינטראקטיבי בחזית (TM3.study ב-learn.html).
   לשרת עוברת רק השלמה של משבצת (שלוש דקות), פעם אחת, עם אימות
   בתשובה - ובלי תשובה נשאר בתור ונשלח שוב (השרת לא מכפיל).
   המשבצות (ראשון-שישי, ומוצאי שבת) - מהשרת (tm3Week_ ב-apps-script.gs),
   כולל צאת השבת. כבוי בשרת - אין כרטיס, אין מדידה ואין כתיבה.
   "הדף השבועי הושלם" - הסיום הרגיל במסלול של התלמיד (LDone), לא
   נכתב כאן ואינו מחליף יום. ראו docs/three-min-campaign.md. */
(function (w, doc) {
  'use strict';
  var GOAL = 180000, STEP = 1000, IDLE = 5 * 60000, ACTIVE_TTL = 5 * 60000,
      OFF_TTL = 60 * 60000, GRACE = 48 * 3600000, MIN = 60000, MAX_T = 6 * 3600000;
  var cfg = null, loading = false, sending = false, host, allow, read, go, dafOf, tickId, started = false, ring = null, popOpt = null;
  /* זיהוי לימוד (smart, 8.99.948). ראו docs/features.md. */
  var seg = null, V = null, score = 0, runOn = false, spoke = false, told = 0, shown = 0, shownKey = '', tip = null, tipT = null;
  var NEED_MIN = 6000, NEED_MAX = 10000, RUN_AT = 4, TELL_GAP = 40000;
  var last = 0, lastKey = '', lastDay = null, touched = Date.now(), nextSend = 0, nextLoad = 0, stamp = '', gen = 0;
  function safe(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x];
    });
  }
  function fill(t, n) { return String(t || '').replace('{n}', n); }
  function person() {
    var m = LMe();
    return m && m.id && m.inst && m.role === 'kid' && !LTester() &&
      !(w.TM && TM.demo && TM.demo()) && (!allow || allow()) ? m : null;
  }
  function key(c, m, d) { return 'tm3:' + c.id + ':' + m.id + ':' + d.d; }
  function entry(k) {
    var p = LGet(k, null);
    return p && typeof p === 'object' ? p : { ms: 0, end: 0, sent: false };
  }
  function total(e) { return Math.max(+e.t || 0, +e.ms || 0); }
  /* תשובת ?threemin=status. שבע משבצות בסדר, בלי חפיפה. */
  function payload(r, now) {
    if (!r || r.status !== 'ok') return null;
    if (r.off === true) return { off: true, at: now };
    if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(r.id || '') || !Array.isArray(r.insts) ||
        !Array.isArray(r.days) || r.days.length !== 7 || !r.days.every(function (d, i) {
          return /^20\d\d-\d\d-\d\d$/.test(d.d) && +d.a > 0 && +d.b > +d.a && (!i || +d.a >= +r.days[i - 1].b);
        })) return null;
    /* only - "רק אצלי" (פיצ'רים בבדיקה): הכרטיס והמדידה רק לתלמיד הבדיקה הזה. */
    /* daily - ההגרלה היומית דלוקה (או תלמיד הבדיקה): "יש זוכה כל יום" בכרטיס ובכללים. */
    return { id: r.id, days: r.days, insts: r.insts, goal: +r.goal || 5, at: now,
      only: typeof r.only === 'string' && r.only ? r.only : '', daily: r.daily === 1, smart: r.smart === 1 };
  }
  /* תקף לשבוע שבו נמצא הרגע - אחרי מוצאי שבת צריך את השבוע הבא מהשרת. */
  function good(now, m) {
    return !!(cfg && cfg.id && cfg.days && now >= +cfg.days[0].a && now < +cfg.days[6].b &&
      m && (cfg.insts.indexOf('*') >= 0 || cfg.insts.indexOf(m.inst) >= 0) && (!cfg.only || cfg.only === m.id));
  }
  function dayAt(now) {
    if (!cfg || !cfg.days) return null;
    for (var i = 0; i < cfg.days.length; i++) if (now >= +cfg.days[i].a && now < +cfg.days[i].b) return cfg.days[i];
    return null;
  }
  function load() {
    var now = Date.now(), api = LApi(), m = person();
    if (loading || now < nextLoad || !api || navigator.onLine === false || !m) return;
    /* התשובה תלויה בתלמיד (פתוח רק לתלמיד הבדיקה) - חשבון אחר במכשיר שואל מחדש. */
    if (cfg && cfg.me === m.id && (cfg.off ? now - cfg.at < OFF_TTL : now - cfg.at < ACTIVE_TTL && good(now, m))) return;
    loading = true;
    var g = gen;
    LJsonp(api + (api.indexOf('?') < 0 ? '?' : '&') + 'threemin=status&me=' + encodeURIComponent(m.id)).then(function (r) {
      /* תשובה שיצאה לפני refresh (למשל לפני שתלמיד הבדיקה נרשם) - לא נשמרת. */
      if (g !== gen) return;
      loading = false;
      var a = payload(r, Date.now());
      if (a) a.me = m.id;
      if (!a) { nextLoad = Date.now() + 60000; return; }
      if (cfg && cfg.id !== a.id) last = 0;
      cfg = a; LSet('tm3-cfg', a); stamp = ''; render(); run(); sync();
    }, function () { if (g !== gen) return; loading = false; nextLoad = Date.now() + 60000; });
  }
  /* תור ההשלמות: {c, d, b, o} - o הוא מזהה הפרופיל שלמד. נשאר עד אישור
     השרת או 48 שעות אחרי סוף המשבצת. נשלח רק כשהפרופיל הזה מחובר שוב,
     ותמיד בשמו - החלפת חשבון באותו דפדפן לא מעבירה השלמה לאחר.
     רשומה בלי בעלים (תור ישן) לא נשלחת לעולם ונמחקת. מזהה שאוחד מוחלף
     רק ב-LAdopt (learned.js), אחרי שהשרת אישר את הקשר. */
  function pend() {
    var q = LGet('tm3-pend', []);
    return Array.isArray(q) ? q.filter(function (x) { return x && typeof x.o === 'string' && x.o; }) : [];
  }
  function same(x, y) { return x.c === y.c && x.d === y.d && x.o === y.o; }
  function queue(c, d, o) {
    var q = pend(), it = { c: c.id, d: d.d, b: +d.b, o: o };
    if (!q.some(function (x) { return same(x, it); })) { q.push(it); LSet('tm3-pend', q); }
  }
  function sync() {
    var now = Date.now(), m = person(), api = LApi();
    if (sending || now < nextSend || !api || !m || navigator.onLine === false || !w.fetch) return;
    var raw = LGet('tm3-pend', []), q = pend(), keep = q.filter(function (x) { return now <= x.b + GRACE; });
    if (!Array.isArray(raw) || keep.length !== raw.length) LSet('tm3-pend', keep);
    /* רק מה ששייך לפרופיל המחובר עכשיו. של פרופיל אחר - מחכה לו. */
    var it = keep.filter(function (x) { return x.o === m.id; })[0];
    if (!it) return;
    var k = 'tm3:' + it.c + ':' + it.o + ':' + it.d;
    var req = JSON.stringify({ action:'threemin', camp:it.c, day:it.d, id:it.o, dev:LGet('who-id', it.o) });
    var url = typeof GsIs === 'function' && GsIs(api) ? GsVia(api) : api;
    var options = { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:req, keepalive:true };
    var drop = function () {
      LSet('tm3-pend', pend().filter(function (x) { return !same(x, it); }));
    };
    sending = true;
    fetch(url, options).then(function (r) {
      if (!r.ok) throw new Error('tm3');
      return r.json();
    }).then(function (r) {
      sending = false;
      var st = r && r.status;
      if (st === 'ok') {
        var e = entry(k); e.sent = true; LSet(k, e); drop(); sync();
      } else if (st === 'off' || st === 'denied' || st === 'closed') {
        /* לא יתקבל לעולם - לא לנסות שוב. */
        drop();
        if (st === 'off') { cfg = null; LSet('tm3-cfg', null); last = nextLoad = 0; stamp = ''; render(); run(); load(); }
        sync();
      } else nextSend = Date.now() + 25000 + Math.floor(Math.random() * 20000);
    }, function () { sending = false; nextSend = Date.now() + 25000 + Math.floor(Math.random() * 20000); });
  }
  /* הדקות של היום לשרת (29.12, המודעה היומית של הזוכה): אחרי ההשלמה, כשהמונה עלה בחמש דקות
     מהשליחה הקודמת, וביציאה מהדף - בכל עלייה. שורה חדשה בכל שליחה; השרת לוקח את הגבוה. */
  var minBusy = false, minNext = 0;
  function minSync(force) {
    var now = Date.now(), m = person(), api = LApi(), d = lastDay || (good(now, m) && dayAt(now));
    if (minBusy || (!force && now < minNext) || !api || !m || !d || !cfg || !cfg.id || navigator.onLine === false || !w.fetch) return;
    var k = key(cfg, m, d), e = entry(k), mins = Math.floor(total(e) / MIN), sm = +e.sm || 0;
    if ((+e.ms || 0) < GOAL || mins < 3 || mins <= sm || (!force && mins < sm + 5)) return;
    var req = JSON.stringify({ action:'threemin', op:'min', camp:cfg.id, day:d.d, id:m.id, dev:LGet('who-id', m.id), m:mins });
    var url = typeof GsIs === 'function' && GsIs(api) ? GsVia(api) : api;
    minBusy = true;
    fetch(url, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:req, keepalive:true }).then(function (r) {
      if (!r.ok) throw new Error('tm3m');
      return r.json();
    }).then(function (r) {
      minBusy = false;
      if (r && r.status === 'ok') { var e2 = entry(k); if (!((+e2.sm || 0) >= mins)) { e2.sm = mins; LSet(k, e2); } }
      else minNext = Date.now() + 5 * MIN;
    }, function () { minBusy = false; minNext = Date.now() + 2 * MIN; });
  }
  /* שני נרות - המשבצת של מוצאי שבת. */
  var CANDLES = '<svg viewBox="0 0 28 28" aria-hidden="true">' +
    '<path d="M9.5 3.2c1.6 1.8 2 3.3.1 4.8-1.9-1.5-1.6-3 0-4.8z" fill="currentColor" class="tm3-fl"/>' +
    '<path d="M18.5 3.2c1.6 1.8 2 3.3.1 4.8-1.9-1.5-1.6-3 0-4.8z" fill="currentColor" class="tm3-fl"/>' +
    '<rect x="7.4" y="10" width="4.2" height="13" rx="1.2" fill="currentColor"/>' +
    '<rect x="16.4" y="10" width="4.2" height="13" rx="1.2" fill="currentColor"/>' +
    '<rect x="4.5" y="23" width="19" height="2.4" rx="1.2" fill="currentColor"/></svg>';
  /* עיגול שמתמלא בצהוב: r=8.5 וקו ברוחב 17 - "עוגה" מלאה מהמרכז ועד השפה. */
  var PIE = 2 * Math.PI * 8.5;
  function pie(f, cls) {
    f = Math.max(0, Math.min(1, f));
    return '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="tm3-pb" cx="18" cy="18" r="17"/>' +
      '<circle class="tm3-pf' + (cls ? ' ' + cls : '') + '" cx="18" cy="18" r="8.5" transform="rotate(-90 18 18)" stroke-dasharray="' +
      PIE.toFixed(2) + ' ' + PIE.toFixed(2) + '" stroke-dashoffset="' + (PIE * (1 - f)).toFixed(2) + '"/></svg>';
  }
  /* הכרטיס בבית (אחיאסף 27.12, סבב 2): ימי השבוע א׳-ו׳, כל יום מתמלא בשלישים (דקה = שליש),
     "{n} מתוך 5 ימים", וקישור קטן לכללי המבצע. מוצאי שבת לא מוצג - רק כשכבר למדו בו או שהוא "היום".
     בלי כפתור ללימוד (בבית כבר יש כפתור לדף). */
  function paint(node, c, m, now) {
    var cur = dayAt(now), goal = c.goal || 5, names = String(UI.tm3DayLetters || '').split('|'), n = 0, cells = '';
    c.days.forEach(function (dd, i) {
      var e = entry(key(c, m, dd)), f = Math.min(1, (+e.ms || 0) / GOAL), today = cur && dd.d === cur.d, wait = now < +dd.a;
      if (f >= 1) n++;
      if (i === 6 && !today && !e.ms) return;
      cells += '<li class="tm3-day' + (f >= 1 ? ' tm3-full' : f > 0 ? ' tm3-part' : '') + (today ? ' tm3-now' : '') + (wait ? ' tm3-wait' : '') + '">' +
        pie(f) + (i === 6 ? CANDLES : '<b>' + safe(names[i] || '') + '</b>') + '</li>';
    });
    var won = n >= goal;
    /* בריף 28.12: ✓ ליד "3 דקות" כשהיום כבר הגיע לשלוש דקות. הרשומה לפי יום, ולכן מחר מתאפס לבד. */
    var todayOk = !!cur && (+entry(key(c, m, cur)).ms || 0) >= GOAL;
    node.hidden = false;
    node.innerHTML = '<section class="tm3-card tm3-home' + (won ? ' tm3-won' : '') + '" aria-label="' +
        safe(UI.tm3Mark + ' - ' + fill(String(UI.tm3AriaWeek || '').replace('{g}', goal), Math.min(n, 7))) + '">' +
      '<div class="tm3-top"><div class="tm3-em" aria-hidden="true"><b>' + GOAL / MIN + '</b><span>' + safe(UI.tm3Unit) + '</span>' +
        (won || todayOk ? '<i>✓</i>' : '') + '</div>' +
        '<div class="tm3-k" aria-hidden="true">' + (won ? safe(UI.tm3WeekDone) :
          safe(String(UI.tm3WeekK || '').replace('{g}', goal)).replace('{n}', '<b>' + Math.min(n, 7) + '</b>')) + '</div>' +
        (UI.tm3RulesLink ? '<button type="button" class="tm3-rl" data-tm3-rules>' + safe(UI.tm3RulesLink) + '</button>' : '') + '</div>' +
      '<ol class="tm3-week" aria-hidden="true">' + cells + '</ol>' +
      (c.daily && UI.tm3DailyLine ? '<p class="tm3-daily"><span aria-hidden="true">🎁</span> ' + safe(UI.tm3DailyLine) + '</p>' : '') +
      '</section>';
    var rl = node.querySelector('[data-tm3-rules]');
    if (rl) rl.onclick = rulesShow;
  }
  /* כללי המבצע - חלון פשוט: הרעיון, ושלושה כללים. */
  function rulesShow() {
    var el = doc.createElement('div'), back = doc.activeElement;
    var items = String(UI.tm3RulesList || '').split('\n').filter(function (x) { return x.replace(/\s/g, ''); });
    el.className = 'ch-promo tm3-pop tm3-rules';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'tm3-rules-h');
    el.innerHTML = '<div class="tm3-rules-in">' +
      '<div class="tm3-em" aria-hidden="true"><b>' + GOAL / MIN + '</b><span>' + safe(UI.tm3Unit) + '</span></div>' +
      /* "בחודש הקרוב!!" - בולט למעלה, כל עוד המבצע לחודש (אחיאסף 27.12). ריק - בלי. */
      (UI.tm3RulesTop ? '<div class="tm3-rules-top">' + safe(UI.tm3RulesTop) + '</div>' : '') +
      '<h2 id="tm3-rules-h">' + safe(UI.tm3RulesH) + '</h2>' +
      /* שורה ריקה - פסקה חדשה; שורה אחת - ירידת שורה (נוסח של אחיאסף, 27.12). */
      String(UI.tm3RulesP || '').split(/\n\s*\n/).filter(function (x) { return x.replace(/\s/g, ''); }).map(function (x) {
        return '<p>' + x.replace(/^\s+|\s+$/g, '').split('\n').map(safe).join('<br>') + '</p>'; }).join('') +
      (cfg && cfg.smart && UI.tm3SmartRule ? '<p class="tm3-smart">' + safe(UI.tm3SmartRule) + '</p>' : '') +
      (items.length ? '<ul>' + items.map(function (x) { return '<li>' + safe(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<button type="button" class="tm3-pop-go">' + safe(UI.tm3RulesOk) + '</button></div>';
    doc.body.appendChild(el);
    var close = function () {
      doc.removeEventListener('keydown', esc);
      if (el.parentNode) el.parentNode.removeChild(el);
      try { if (back && back !== doc.body && back.focus) back.focus(); } catch (x) {}
    };
    var esc = function (ev) { if (ev.key === 'Escape' || ev.keyCode === 27) close(); };
    doc.addEventListener('keydown', esc);
    el.onclick = function (ev) { if (ev.target === el) close(); };
    var b = el.querySelector('.tm3-pop-go');
    b.onclick = close;
    try { b.focus(); } catch (x) {}
  }
  /* המונה בדף האינטראקטיבי: מספר הדקה שבה הוא נמצא, ועיגול צהוב שמתמלא במשך דקה.
     אחרי שלוש דקות - ✓ קטן, והספירה ממשיכה (4, 5...). בלי מלל ובלי הודעה ביציאה. */
  function ringPaint() {
    if (!ring) return;
    var now = Date.now(), m = person(), d = good(now, m) && dayAt(now);
    if (!d || !UI.tm3Title) { if (ring.innerHTML) ring.innerHTML = ''; ring.removeAttribute('data-tm3'); return; }
    var e = entry(key(cfg, m, d)), t = clock(e, key(cfg, m, d)), n = Math.floor(t / MIN), f = (t - n * MIN) / MIN;
    var el = ring.querySelector('.tm3-ring');
    if (!el) {
      ring.innerHTML = '<span class="tm3-ring" aria-hidden="true">' + pie(0) + '<b>1</b><i>✓</i></span>';
      ring.removeAttribute('data-tm3');
      el = ring.querySelector('.tm3-ring');
    }
    var num = el.querySelector('b'), fillEl = el.querySelector('.tm3-pf'), prev = +(ring.getAttribute('data-tm3') || -1);
    if (n !== prev) {
      /* דקה חדשה: העיגול מתרוקן בלי אנימציה לאחור, והמספר קופץ קלות. */
      fillEl.setAttribute('class', 'tm3-pf tm3-snap');
      fillEl.setAttribute('stroke-dashoffset', PIE.toFixed(2));
      if (fillEl.getBoundingClientRect) fillEl.getBoundingClientRect();
      num.textContent = String(n + 1);
      if (prev >= 0) {
        el.className = el.className.replace(/ tm3-tick| tm3-wow/g, '');
        if (el.offsetWidth >= 0) el.className += n === GOAL / MIN ? ' tm3-wow' : ' tm3-tick';
      }
      ring.setAttribute('data-tm3', String(n));
    }
    fillEl.setAttribute('class', 'tm3-pf');
    fillEl.setAttribute('stroke-dashoffset', (PIE * (1 - f)).toFixed(2));
    var ok = e.ms >= GOAL, idle = !(read && read());
    if ((el.className.indexOf('tm3-ok') >= 0) !== ok) el.className = ok ? el.className + ' tm3-ok' : el.className.replace(/ tm3-ok/g, '');
    if ((el.className.indexOf('tm3-idle') >= 0) !== idle) el.className = idle ? el.className + ' tm3-idle' : el.className.replace(/ tm3-idle/g, '');
  }
  /* ---------- זיהוי לימוד ---------- */
  function smart() { return !!(cfg && cfg.smart && seg); }
  /* מה שהמונה מראה: אף פעם לא חוזר אחורה, ולא עובר את שלוש הדקות לפני שהושלמו. */
  function clock(e, k) {
    var t = total(e);
    if (!smart()) return t;
    if (shownKey !== k) { shownKey = k; shown = 0; }
    var s = t + (V && !V.ok ? V.ms : 0);
    if (e.ms < GOAL) s = Math.min(s, GOAL - 1);
    return (shown = Math.max(shown, s));
  }
  function enter(now) {
    var x = seg(true);
    V = x.id ? { id: x.id, i: x.i, had: !!x.had, need: Math.max(NEED_MIN, Math.min(NEED_MAX, +x.need || 0)), ms: 0, at: now, ok: false } : null;
  }
  /* התלמיד עבר קטע (learn.html, go) - סוגרים את הקטע הקודם ופותחים את החדש. */
  function step() {
    if (!read || !smart()) { V = null; return; }
    var now = Date.now(), was = V;
    if (was && seg(false).id === was.id) return;
    sample(true);
    enter(now);
    if (was && !was.ok && now - was.at < was.need) {
      score += V && V.i > was.i && !was.had ? 1 : 0.5;
      if (score >= RUN_AT && !runOn && last) {
        runOn = true;
        spoke = now - told > TELL_GAP;
        if (spoke) { told = now; say(pick(UI.tm3SmartRun)); }
      }
    } else if (was) score = 0;
    ringPaint();
  }
  /* הקטע נלמד. מי שרץ וחזר ללמוד - מילה טובה, פעם אחת. */
  function passed() {
    V.ok = true; score = 0;
    if (runOn && spoke) say(UI.tm3SmartBack, true);
    runOn = spoke = false;
  }
  var pickN = 0;
  function pick(t) {
    var a = String(t || '').split('\n').filter(function (x) { return x.replace(/\s/g, ''); });
    return a.length ? a[pickN++ % a.length] : '';
  }
  /* בועה קטנה מתחת למונה. לא חוסמת לחיצות, ונעלמת לבד. */
  function say(t, good) {
    if (!t || !ring) return;
    if (!tip) {
      tip = doc.createElement('div');
      tip.setAttribute('role', 'status');
      doc.body.appendChild(tip);
    }
    clearTimeout(tipT);
    var r = ring.getBoundingClientRect(), has = r.width > 0 && r.height > 0;
    tip.style.top = Math.round(has ? r.bottom + 10 : 12) + 'px';
    tip.style.left = Math.round(has ? Math.max(8, r.left - 4) : 10) + 'px';
    tip.className = 'tm3-tip' + (good ? ' tm3-tip-ok' : '');
    tip.textContent = t;
    if (tip.offsetWidth >= 0) tip.className += ' tm3-tip-on';
    tipT = setTimeout(function () { tip.className = tip.className.replace(' tm3-tip-on', ''); }, good ? 3200 : 6000);
  }
  /* פעם אחת לכל תלמיד: יש כאן מערכת שמזהה לימוד. */
  function intro(m) {
    if (!UI.tm3SmartHi || LGet('tm3-smart-hi', '') === m.id) return;
    LSet('tm3-smart-hi', m.id);
    say(UI.tm3SmartHi);
  }
  /* ההכרזה: חלון אחד לכל תלמיד בכל מבצע (ב"המסך שלי כתלמיד" - פעם בכל כניסה). */
  function popKey(c, m) { return c.id + '|' + m.id; }
  function popSeen(c, m) {
    if (popOpt && popOpt.again) { try { return sessionStorage.getItem('df:tm3-pop') === popKey(c, m); } catch (x) { return true; } }
    return String(LGet('tm3-pop', '')) === popKey(c, m);
  }
  function popMark(c, m) {
    if (popOpt && popOpt.again) { try { sessionStorage.setItem('df:tm3-pop', popKey(c, m)); } catch (x) {} }
    else LSet('tm3-pop', popKey(c, m));
  }
  var popWait = 0;
  /* המודעה היומית בכניסה לבית (29.12, אחיאסף): מי שכבר ראה את ההכרזה של המבצע - פעם אחת לכל זוכה.
     מי שעוד לא ראה - קודם ההכרזה, ובכניסה הבאה המודעה. */
  var adAsk = 0, popNow = false, adReq = null, AD_DRAW_H = 20;
  /* קריאה אחת של ?threemin=ad לכמה דקות, משותפת לכניסה לבית, להודעה המלאה ולהתראה (29.12: ב-19:01 מאות טלפונים
     נפתחים יחד - כל קריאה מיותרת לשרת מאטה את השליחה עצמה). נשמרת במכשיר 5 דקות. */
  function adGet(m) {
    var now = Date.now(), c = LGet('tm3ad-c', null), b = new Date(now);
    /* מה שנשמר לפני שעת ההגרלה (20:00 מ-1.1.2027) אינו תקף אחריה (הגרלה חדשה). */
    b.setHours(AD_DRAW_H, 0, 0, 0);
    var edge = now >= b.getTime() ? b.getTime() : 0;
    if (c && c.r && now - (+c.at || 0) < 5 * MIN && now >= (+c.at || 0) && +c.at >= edge) return Promise.resolve(c.r);
    if (adReq) return adReq;
    var api = LApi();
    if (!api) return Promise.reject(new Error('api'));
    adReq = LJsonp(api + (api.indexOf('?') < 0 ? '?' : '&') + 'threemin=ad&me=' + encodeURIComponent((m && m.id) || '')).then(function (r) {
      adReq = null;
      if (r && r.status === 'ok') LSet('tm3ad-c', { at: Date.now(), r: r });
      return r;
    }, function (e) { adReq = null; throw e; });
    return adReq;
  }
  function adSeenKey(a, m) { return a.d + '|' + ((m && m.id) || ''); }
  function adMaybe(m) {
    var now = Date.now(), api = LApi();
    if (popNow || !api || !m || (adAsk && now - adAsk < 10 * MIN) || doc.querySelector('.tm3ad') || doc.querySelector('.ch-promo') || doc.querySelector('.ibx-bg')) return;
    adAsk = now;
    adGet(m).then(function (r) {
      if (!r || r.status !== 'ok' || !r.ad) return;
      if (String(LGet('tm3ad-seen', '')) === adSeenKey(r.ad, m) || doc.querySelector('.tm3ad') || doc.querySelector('.ch-promo') || doc.querySelector('.ibx-bg')) return;
      LSet('tm3ad-seen', adSeenKey(r.ad, m));
      adShow(r.ad, false);
    }, function () {});
  }
  function popMaybe(c, m) {
    if (popSeen(c, m)) { adMaybe(m); return; }
    if (popWait || !UI.tm3PopH) return;
    popWait = setTimeout(function () {
      popWait = 0;
      var now = Date.now(), mm = person();
      if (!host || host.hidden || !good(now, mm) || !dayAt(now) || popSeen(cfg, mm) || doc.querySelector('.ch-promo')) return;
      popMark(cfg, mm);
      /* ההכרזה קפצה בכניסה הזו - המודעה היומית רק בכניסה הבאה. */
      popNow = true;
      popShow();
    }, 900);
  }
  function popShow() {
    var el = doc.createElement('div'), back = doc.activeElement;
    el.className = 'ch-promo tm3-pop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'tm3-pop-h');
    el.innerHTML = '<div class="tm3-pop-in">' +
      (UI.tm3PopChip ? '<span class="tm3-pop-chip">' + safe(UI.tm3PopChip) + '</span>' : '') +
      '<div class="tm3-pop-em" aria-hidden="true">' + pie(1, 'tm3-pop-run') + '<b>' + GOAL / MIN + '</b><span>' + safe(UI.tm3Unit) + '</span><i>✓</i></div>' +
      '<h2 id="tm3-pop-h">' + safe(UI.tm3PopH) + '</h2>' +
      (UI.tm3PopP ? '<p>' + safe(UI.tm3PopP) + '</p>' : '') +
      '<button type="button" class="tm3-pop-go">' + safe(UI.tm3PopGo) + '</button></div>';
    doc.body.appendChild(el);
    var close = function (stay) {
      doc.removeEventListener('keydown', esc);
      if (el.parentNode) el.parentNode.removeChild(el);
      try { if (!stay && back && back !== doc.body && back.focus) back.focus(); } catch (x) {}
    };
    var esc = function (ev) { if (ev.key === 'Escape' || ev.keyCode === 27) close(); };
    doc.addEventListener('keydown', esc);
    el.onclick = function (ev) { if (ev.target === el) close(); };
    var b = el.querySelector('.tm3-pop-go');
    b.onclick = function () {
      close(true);
      if (host && host.scrollIntoView) { try { host.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { host.scrollIntoView(); } }
    };
    try { b.focus(); } catch (x) {}
  }
  function render() {
    ringPaint();
    if (!host) return;
    var now = Date.now(), m = person(), cur = good(now, m) && dayAt(now);
    /* בשבת עצמה (ובשישי אחרי השקיעה) אין "היום" - אין כרטיס. */
    if (!cur || !UI.tm3Title) { host.hidden = true; host.innerHTML = ''; stamp = ''; return; }
    var mark = cfg.id + '|' + m.id + '|' + cur.d + (cfg.daily ? '|g' : '');
    cfg.days.forEach(function (dd) { mark += '|' + Math.floor((+entry(key(cfg, m, dd)).ms || 0) / 6000) + (now < +dd.a ? 'w' : ''); });
    if (mark !== stamp) { stamp = mark; paint(host, cfg, m, now); }
    popMaybe(cfg, m);
  }
  function sample(quiet) {
    var now = Date.now(), m = person(), d = good(now, m) && dayAt(now), k = d ? key(cfg, m, d) : '';
    var elapsed = now - last;
    if (last && lastDay && m && cfg && key(cfg, m, lastDay) === lastKey && elapsed > 0 && elapsed <= 3500) {
      var end = Math.min(now, +lastDay.b), e = entry(lastKey), start = Math.max(+lastDay.a, last, e.end || 0);
      /* ms - עד שלוש דקות (ההשלמה). t - כל הזמן של היום, למונה שממשיך 4, 5... */
      if (end > start && total(e) < MAX_T) {
        var was = e.ms, add = end - start;
        /* הזמן על קטע נצבר בצד עד שהקטע נלמד, ואז נכנס כולו. */
        if (smart() && V) {
          if (V.k !== lastKey) { V.k = lastKey; V.ms = 0; }
          V.ms += add;
          if (V.ok) add = V.ms;
          else if (V.ms >= V.need) { add = V.ms; passed(); }
          else add = 0;
          if (V.ok) V.ms = 0;
        }
        if (add) {
          e.t = Math.min(MAX_T, total(e) + add);
          if (was < GOAL) e.ms = Math.min(GOAL, was + add);
        }
        e.end = end;
        LSet(lastKey, e);
        if (was < GOAL && e.ms >= GOAL) { queue(cfg, lastDay, m.id); sync(); }
      }
    }
    last = k && !doc.hidden && (!doc.hasFocus || doc.hasFocus()) && now - touched < IDLE && read() ? now : 0;
    lastKey = k; lastDay = d;
    if (quiet) return;
    if (last && smart()) {
      if (!V || seg(false).id !== V.id) enter(now);
      intro(m);
    }
    ringPaint();
  }
  /* נכנס היום להגרלה היומית? רק כשהיא פועלת ושלוש הדקות של היום הושלמו (מסך הסיום, learn.html). */
  function inDaily() {
    if (read) sample(true);
    var now = Date.now(), m = person(), d = good(now, m) && dayAt(now);
    return !!(d && cfg.daily && UI.tm3Title && (+entry(key(cfg, m, d)).ms || 0) >= GOAL);
  }
  function run() {
    var on = cfg && cfg.id && person();
    if (!on) {
      if (tickId) clearInterval(tickId);
      tickId = null; last = 0; return;
    }
    if (!tickId) tickId = setInterval(function () {
      if (read) sample(); else render();
      if (!doc.hidden) { load(); sync(); if (read) minSync(false); }
      run();
    }, read ? STEP : 15000);
  }
  function start() {
    if (!started) {
      started = true;
      cfg = LGet('tm3-cfg', null);
      var wake = function () { if (read) sample(); render(); load(); run(); sync(); };
      w.addEventListener('online', function () { nextSend = nextLoad = 0; wake(); });
      w.addEventListener('pageshow', wake);
      w.addEventListener('focus', wake);
      w.addEventListener('storage', function (e) {
        if (e.key === 'df:tm3-cfg') { cfg = LGet('tm3-cfg', null); last = 0; wake(); }
        else if (e.key && e.key.indexOf('df:tm3') === 0 && !read) render();
      });
      if (read) {
        var act = function () { touched = Date.now(); };
        ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(function (k) { doc.addEventListener(k, act, true); });
        w.addEventListener('blur', function () { sample(); last = 0; minSync(true); });
        w.addEventListener('pagehide', function () { sample(); last = 0; sync(); minSync(true); });
      }
      doc.addEventListener('visibilitychange', wake);
    }
    render(); load(); run(); sync();
  }
  /* ההגרלה היומית בניהול (27.12): מתג (כבוי עד שאחיאסף מדליק), ההגרלה הבאה, בדיקה בלי הגרלה,
     ורשימת הימים - זוכה, מוסד ופרס, או למה לא הוגרל. call(params) -> ?threemin=daily&key=... */
  function dayLbl(d) {
    var dt = new Date(d + 'T12:00:00Z'), names = String(UI.tm3DayLetters || '').split('|');
    return (names[dt.getUTCDay()] || '') + ' ' + dt.getUTCDate() + '.' + (dt.getUTCMonth() + 1);
  }
  /* הזוכה של היום לכולם (28.12): מצב הפתיחה (פיצ'ר בבדיקה tm3dall), כמה מכשירים, והנוסח עם מקום לשם. */
  function allBox(a) {
    if (!a || !UI.tm3dAllH) return '';
    var fx = function (q) { return String(q || '').replace(/\{win\}/g, UI.tm3dAllWin || '').replace(/\{inst\}/g, UI.tm3dAllInst || ''); };
    return '<div class="tm3d-all"><b>📣 ' + safe(UI.tm3dAllH) + '</b>' +
      '<p class="' + (a.open ? 'tm3d-on' : 'tm3d-dim') + '">' + safe(a.open ? UI.tm3dAllOpen : UI.tm3dAllMe) + '</p>' +
      (+a.n >= 0 ? '<p>' + safe(String(UI.tm3dAllN || '').replace('{n}', +a.n)) + '</p>' : '') +
      '<div class="tm3d-pv"><b>' + safe(fx(UI.tm3dAllT)) + '</b><span>' + safe(fx(UI.tm3dAllB)) + '</span></div></div>';
  }
  function daily(box, call) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    var draw = function (r) {
      if (!r || r.status !== 'ok') { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; return; }
      var on = r.on === 1, nx = '';
      if (on && r.nextD) nx = '<p class="tm3d-next">' + safe(String(UI.tm3dNext || '').replace('{d}', dayLbl(r.nextD))) + '</p>';
      var rows = (r.days || []).map(function (x) {
        var t = '';
        if (x.w) t = '<b>' + safe(x.w.name) + '</b> · ' + safe(x.w.inst) + '<span class="tm3d-prz">' + safe(x.w.prz ? przLbl(x.w.prz) : UI.tm3dNoPrz) + '</span>' +
          (x.push && x.push !== 'sent' ? '<span class="tm3d-bad">' + safe(UI.tm3dPushFail) + '</span>' : '');
        else if (x.st === 'none') t = '<span class="tm3d-dim">' + safe(UI.tm3dNone) + '</span>';
        else t = '<span class="tm3d-bad">' + safe(String(UI.tm3dFail || '').replace('{why}', x.why || '')) + '</span>';
        if (x.all) t += '<span class="' + (/נכשל/.test(x.all) ? 'tm3d-bad' : 'tm3d-prz') + '">📣 ' + safe(x.all) + '</span>';
        if (x.w && x.w.pub && UI.tm3AdImg) t += '<button type="button" class="btn g tm3d-img" data-tm3d-img="' + safe(x.d) + '">' + safe(UI.tm3AdImg) + '</button>';
        return '<li><span class="tm3d-day">' + safe(dayLbl(x.d)) + '</span><span class="tm3d-w">' + t + '</span></li>';
      }).join('');
      /* בלי מתג נפרד (27.12): נדלקת ונכבית עם המבצע. */
      box.innerHTML = '<div class="tm3d-top"><span class="tm3d-st' + (on ? ' tm3d-on' : '') + '">' + safe(on ? UI.tm3dOn : UI.tm3dOff) + '</span>' +
          '<span class="tm3d-with">' + safe(UI.tm3RunWith) + '</span></div>' +
        nx + allBox(r.all) + '<button type="button" class="btn g tm3d-dry" data-tm3d-dry>' + safe(UI.tm3dDry) + '</button><p class="tm3d-dres" data-tm3d-dres hidden></p>' +
        (rows ? '<ol class="tm3d-list">' + rows + '</ol>' : '<p class="tm3d-dim">' + safe(UI.tm3dEmpty) + '</p>');
      /* המודעה היומית (29.12): אותה תמונה שהתלמידים רואים, עם שיתוף והורדה. */
      [].forEach.call(box.querySelectorAll('[data-tm3d-img]'), function (b) {
        b.onclick = function () {
          b.disabled = true;
          call({ op:'ad', d:b.getAttribute('data-tm3d-img') }).then(function (x) {
            b.disabled = false;
            if (!x || x.status !== 'ok' || !x.ad) throw new Error('tm3ad');
            adShow(x.ad, true);
          }).catch(function () { b.disabled = false; if (typeof SayMsg === 'function') SayMsg(UI.tm3AdErr); });
        };
      });
      var dry = box.querySelector('[data-tm3d-dry]'), res = box.querySelector('[data-tm3d-dres]');
      dry.onclick = function () {
        dry.disabled = true;
        call({ op:'dry' }).then(function (x) {
          dry.disabled = false;
          if (!x || x.status !== 'ok') throw new Error('tm3d');
          res.hidden = false;
          res.textContent = String(UI.tm3dDryRes || '').replace('{n}', +x.n || 0) +
            (x.pick ? '\n' + String(UI.tm3dDryPick || '').replace('{w}', x.pick.name + (x.pick.inst ? ' · ' + x.pick.inst : '')) : '');
        }).catch(function () { dry.disabled = false; if (typeof SayMsg === 'function') SayMsg(UI.tm3dErr); });
      };
    };
    call({ op:'st' }).then(draw, function () { draw(null); });
  }
  /* ההגרלה השבועית בניהול (27.12): מתג (כבוי), יום ושעה, ההגרלה הבאה, בדיקה בלי הגרלה,
     ורשימת השבועות. call(params) -> ?threemin=weekly&key=... */
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }
  function przLbl(k) { return (UI['przS_' + k] ? UI['przS_' + k] + ' - ' : '') + (UI['przN_' + k] || k); }
  function dmy(ms) { var t = new Date(+ms); return t.getDate() + '.' + (t.getMonth() + 1); }
  /* פרסי המבצע בניהול (27.12): מה זמין לתלמיד (בחשבון השוברים או במלאי) ומה חסר. call -> ?threemin=prz. */
  function przBox(box, call) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    call({}).then(function (r) {
      if (!r || r.status !== 'ok' || !r.prz) throw new Error('tm3p');
      box.innerHTML = '<ul class="tm3p-list">' + r.prz.map(function (x) {
        return '<li class="' + (x.ok ? 'tm3p-ok' : 'tm3p-miss') + '"><b aria-hidden="true">' + (x.ok ? '✓' : '✗') + '</b><span>' + safe(przLbl(x.k)) +
          '<small>' + safe(x.ok ? (x.src === 'hg' ? UI.tm3PrzHg : String(UI.tm3PrzStock || '').replace('{n}', x.n)) : UI.tm3PrzMiss) + '</small></span></li>';
      }).join('') + '</ul>';
    }).catch(function () { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; });
  }
  /* הארכה בין יום ל-60 (השרת מקבל 1-60, בריף 28.12). */
  var EXT_DAYS = [];
  for (var xd = 1; xd <= 60; xd++) EXT_DAYS.push(xd);
  /* המתג האחד של המבצע (27.12): מדליק את המבצע ואת שתי ההגרלות לחודש, ונסגר לבד. call -> ?threemin=run. */
  function runBox(box, call, redraw) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    var err = function () { if (typeof SayMsg === 'function') SayMsg(UI.tm3dErr); };
    var draw = function (r) {
      if (!r || r.status !== 'ok') { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; return; }
      var on = r.on === 1;
      var st = on ? String(UI.tm3RunOn || '').replace('{d}', dmy(r.until)) :
        r.ended && r.until ? String(UI.tm3RunEnded || '').replace('{d}', dmy(r.until)) : UI.tm3RunOff;
      box.innerHTML = '<div class="tm3d-top"><span class="tm3d-st' + (on ? ' tm3d-on' : '') + '">' + safe(st) + '</span>' +
          '<button type="button" class="ft-sw' + (on ? ' ft-sw-on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + safe(UI.tm3RunH) + '" data-tm3r-sw><i></i></button></div>' +
        (on ? '<div class="tm3r-ext"><select data-tm3r-n>' + EXT_DAYS.map(function (n) {
            return '<option value="' + n + '"' + (n === 7 ? ' selected' : '') + '>' + safe(n === 1 && UI.tm3RunDay1 ? UI.tm3RunDay1 : String(UI.tm3RunDays || '').replace('{n}', n)) + '</option>'; }).join('') +
          '</select><button type="button" class="btn g" data-tm3r-ext>' + safe(UI.tm3RunExt) + '</button></div>' : '');
      var sw = box.querySelector('[data-tm3r-sw]');
      sw.onclick = function () {
        SureThen(function () {
          sw.disabled = true;
          call({ op: on ? 'off' : 'on' }).then(function (x) {
            if (!x || x.status !== 'ok' || (x.on === 1) === on) throw new Error('tm3r');
            draw(x); if (redraw) redraw();
          }).catch(function () { sw.disabled = false; err(); });
        });
      };
      var ex = box.querySelector('[data-tm3r-ext]');
      if (ex) ex.onclick = function () {
        var n = +box.querySelector('[data-tm3r-n]').value;
        SureThen(function () {
          ex.disabled = true;
          call({ op:'ext', days:n }).then(function (x) {
            if (!x || x.status !== 'ok' || !(x.until > r.until)) throw new Error('tm3r');
            draw(x);
          }).catch(function () { ex.disabled = false; err(); });
        });
      };
    };
    call({ op:'st' }).then(draw, function () { draw(null); });
  }
  function weekly(box, call) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    var names = String(UI.tm3wDays || '').split('|');
    var draw = function (r) {
      if (!r || r.status !== 'ok') { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; return; }
      var on = r.on === 1, h = +r.h || 21, nx = '';
      if (on && r.nextD) {
        var nd = new Date(r.nextD + 'T12:00:00Z');
        nx = '<p class="tm3d-next">' + safe(String(UI.tm3wNext || '').replace('{d}', (names[nd.getUTCDay()] || '') + ' ' + nd.getUTCDate() + '.' + (nd.getUTCMonth() + 1))
          .replace('{h}', hh(h))) + '</p>';
      }
      var rows = (r.weeks || []).map(function (x) {
        var t = '';
        if (x.win) t = '<b>' + safe(x.win.name) + '</b> · ' + safe(x.win.inst) + '<span class="tm3d-prz">' + safe(x.win.prz ? przLbl(x.win.prz) : UI.tm3dNoPrz) + '</span>' +
          (x.push && x.push !== 'sent' ? '<span class="tm3d-bad">' + safe(UI.tm3dPushFail) + '</span>' : '');
        else if (x.st === 'none') t = '<span class="tm3d-dim">' + safe(UI.tm3wNone) + '</span>';
        else t = '<span class="tm3d-bad">' + safe(String(UI.tm3dFail || '').replace('{why}', x.why || '')) + '</span>';
        var wd = String(x.w || '').split('-');
        return '<li><span class="tm3d-day">' + safe(String(UI.tm3wWeek || '').replace('{d}', wd.length === 3 ? +wd[2] + '.' + +wd[1] : x.w)) + '</span><span class="tm3d-w">' + t + '</span></li>';
      }).join('');
      box.innerHTML = '<div class="tm3d-top"><span class="tm3d-st' + (on ? ' tm3d-on' : '') + '">' + safe(on ? UI.tm3dOn : UI.tm3dOff) + '</span>' +
          '<span class="tm3d-with">' + safe(UI.tm3RunWith) + '</span></div>' +
        nx + '<button type="button" class="btn g tm3d-dry" data-tm3w-dry>' + safe(UI.tm3wDry) + '</button><p class="tm3d-dres" data-tm3w-dres hidden></p>' +
        (rows ? '<ol class="tm3d-list">' + rows + '</ol>' : '<p class="tm3d-dim">' + safe(UI.tm3wEmpty) + '</p>');
      var err = function () { if (typeof SayMsg === 'function') SayMsg(UI.tm3dErr); };
      var dry = box.querySelector('[data-tm3w-dry]'), res = box.querySelector('[data-tm3w-dres]');
      dry.onclick = function () {
        dry.disabled = true;
        call({ op:'dry' }).then(function (x) {
          dry.disabled = false;
          if (!x || x.status !== 'ok') throw new Error('tm3w');
          res.hidden = false;
          res.textContent = String(UI.tm3wDryRes || '').replace('{n}', +x.n || 0) +
            (x.pick ? '\n' + String(UI.tm3dDryPick || '').replace('{w}', x.pick.name + (x.pick.inst ? ' · ' + x.pick.inst : '')) : '');
        }).catch(function () { dry.disabled = false; err(); });
      };
    };
    call({ op:'st' }).then(draw, function () { draw(null); });
  }
  /* לשונית הנוסחים: כל נוסחי המבצע, בקבוצות. field(k) - שדה העריכה של הניהול (textBox) לפי המפתח. */
  var TX_GROUPS = [
    ['tm3TxPop', 'tm3PopChip tm3PopH tm3PopP tm3PopGo'],
    ['tm3TxRules', 'tm3RulesTop tm3RulesH tm3RulesP tm3SmartRule tm3RulesList tm3RulesOk'],
    ['tm3TxCard', 'tm3WeekK tm3WeekDone tm3DailyLine tm3RulesLink tm3DayLetters'],
    ['tm3TxPush', 'tm3LaunchT tm3LaunchB tm3dWinT tm3dWinB tm3dAllT tm3dAllB tm3wWinT tm3wWinB'],
    ['tm3TxPrz', 'przS_book przN_book przS_jetlak przN_jetlak przS_golda przN_golda przX_golda przS_pikabook przN_pikabook przS_shemesh przN_shemesh przS_stbook przN_stbook przBooks przBooksUrl przNoteTm3 przNoneTm3'],
    ['tm3TxStudy', 'tm3SmartHi tm3SmartRun tm3SmartBack tm3FastIn tm3FastHow tm3Mark tm3Unit tm3AriaWeek']
  ];
  function texts(node, field, all) {
    var used = {}, out = '<p class="tm3-txinfo">' + safe(UI.tm3TxInfo) + '</p>';
    TX_GROUPS.forEach(function (g) {
      var f = g[1].split(' ').map(function (k) { used[k] = 1; return field(k) || ''; }).join('');
      if (f) out += '<section class="tm3-card tm3-admin tm3-tx"><h2>' + safe(UI[g[0]]) + '</h2>' + f + '</section>';
    });
    var rest = (all || []).filter(function (k) { return !used[k]; }).map(function (k) { return field(k) || ''; }).join('');
    if (rest) out += '<details class="tm3-card tm3-admin tm3-tx"><summary>' + safe(UI.tm3TxAdm) + '</summary>' + rest + '</details>';
    node.innerHTML = out;
  }
  /* בניהול, בשלוש לשוניות: סיכום (מצב ומספרים בלבד - בלי שמות ובלי מזהים), הגרלות (יומית - dcall,
     שבועית - opt.wcall), ונוסחים (opt.field). הלשונית נשמרת, כי שינוי נוסח מצייר את המסך מחדש. */
  var admSel = 'sum';
  function admin(node, getReport, dcall, opt) {
    opt = opt || {};
    var tabs = [['sum', UI.tm3TabSum]];
    if ((dcall && UI.tm3dH) || (opt.wcall && UI.tm3wH)) tabs.push(['raf', UI.tm3TabRaf]);
    if (opt.field && UI.tm3TabTx) tabs.push(['tx', UI.tm3TabTx]);
    if (!tabs.some(function (t) { return t[0] === admSel; })) admSel = 'sum';
    node.innerHTML = '<div class="tm3-ahead"><div class="tm3-em" aria-hidden="true"><b>' + GOAL / MIN + '</b><span>' + safe(UI.tm3Unit) + '</span></div>' +
        '<div><h2>' + safe(UI.tm3Title) + '</h2></div></div>' +
      (tabs.length > 1 ? '<div class="tm3-tabs" role="tablist">' + tabs.map(function (t) {
        return '<button type="button" role="tab" aria-selected="' + (t[0] === admSel) + '" class="tm3-tab' + (t[0] === admSel ? ' tm3-tab-on' : '') + '" data-tm3-tab="' + t[0] + '">' + safe(t[1] || t[0]) + '</button>';
      }).join('') + '</div>' : '') + '<div data-tm3-pane></div>';
    [].forEach.call(node.querySelectorAll('[data-tm3-tab]'), function (b) {
      b.onclick = function () { admSel = b.getAttribute('data-tm3-tab'); admin(node, getReport, dcall, opt); };
    });
    var pane = node.querySelector('[data-tm3-pane]');
    if (admSel === 'tx') { texts(pane, opt.field, opt.all); return; }
    if (admSel === 'raf') {
      pane.innerHTML = (dcall && UI.tm3dH ? '<section class="tm3-card tm3-admin tm3d" aria-label="' + safe(UI.tm3dH) + '"><h2>🎁 ' + safe(UI.tm3dH) + '</h2>' +
          '<p>' + safe(UI.tm3dInfo) + '</p><div data-tm3d aria-live="polite"></div></section>' : '') +
        (opt.wcall && UI.tm3wH ? '<section class="tm3-card tm3-admin tm3d" aria-label="' + safe(UI.tm3wH) + '"><h2>🏆 ' + safe(UI.tm3wH) + '</h2>' +
          '<p>' + safe(UI.tm3wInfo) + '</p><div data-tm3w aria-live="polite"></div></section>' : '');
      if (opt.pcall && UI.tm3PrzH) {
        pane.insertAdjacentHTML('afterbegin', '<section class="tm3-card tm3-admin tm3d" aria-label="' + safe(UI.tm3PrzH) + '"><h2>' + safe(UI.tm3PrzH) + '</h2>' +
          '<p>' + safe(UI.tm3PrzInfo) + '</p><div data-tm3p aria-live="polite"></div></section>');
        przBox(pane.querySelector('[data-tm3p]'), opt.pcall);
      }
      if (dcall && UI.tm3dH) daily(pane.querySelector('[data-tm3d]'), dcall);
      if (opt.wcall && UI.tm3wH) weekly(pane.querySelector('[data-tm3w]'), opt.wcall);
      return;
    }
    pane.innerHTML = (opt.rcall && UI.tm3RunH ? '<section class="tm3-card tm3-admin tm3d" aria-label="' + safe(UI.tm3RunH) + '"><h2>' + safe(UI.tm3RunH) + '</h2>' +
        '<p>' + safe(UI.tm3RunInfo) + '</p><div data-tm3r aria-live="polite"></div></section>' : '') +
      '<section class="tm3-card tm3-admin" aria-label="' + safe(UI.tm3Title) + '"><p class="tm3-ainfo">' + safe(UI.tm3AdminInfo) + '</p>' +
      '<div data-tm3-admin aria-live="polite">' + safe(UI.tm3Loading) + '</div></section>';
    if (opt.rcall && UI.tm3RunH) runBox(pane.querySelector('[data-tm3r]'), opt.rcall, function () { admin(node, getReport, dcall, opt); });
    var box = pane.querySelector('[data-tm3-admin]'), names = String(UI.tm3Days || '').split('|');
    function fail() {
      box.innerHTML = '<p>' + safe(UI.tm3ReadError) + '</p><button type="button" class="tm3-go" data-tm3-retry>' + safe(UI.tm3Retry) + '</button>';
      box.querySelector('[data-tm3-retry]').onclick = function () { admin(node, getReport, dcall, opt); };
    }
    getReport().then(function (r) {
      if (!r || r.status !== 'ok' || !r.days || r.days.length !== 7) { fail(); return; }
      var on = r.state === 'active' || r.state === 'open' || r.state === 'self';
      box.innerHTML = '<div class="tm3-state tm3-st-' + (on ? 'on' : 'off') + '">' +
          safe(r.state === 'self' ? UI.tm3SelfActive : on ? UI.tm3Active : UI.tm3Off) + '</div>' +
        '<div class="tm3-totals">' +
          '<div><b>' + (+r.unique || 0) + '</b><span>' + safe(UI.tm3Pupils) + '</span></div>' +
          '<div><b>' + (+r.total || 0) + '</b><span>' + safe(UI.tm3Completions) + '</span></div>' +
          '<div><b>' + (+r.weeks || 0) + '</b><span>' + safe(UI.tm3Weeks) + '</span></div></div>' +
        '<div class="tm3-sub">' + safe(UI.tm3ThisWeek) + '</div>' +
        '<ol class="tm3-days tm3-adays">' + r.days.map(function (d, i) {
          return '<li class="tm3-d' + (i === 6 ? ' tm3-sat' : '') + '" aria-label="' + safe(i === 6 ? UI.tm3Sat : names[i]) + '">' +
            (i === 6 ? CANDLES : '<span aria-hidden="true">' + safe(names[i] || '') + '</span>') + '<b>' + (+d.n || 0) + '</b></li>';
        }).join('') + '</ol>';
    }, fail);
  }
  /* ============================================================
     המודעה היומית של הזוכה (אחיאסף 29.12, הצעה 2 - "הדקות במרכז").
     ============================================================
     תמונה 1080x1350 שמצוירת כאן (canvas), מהנתונים של ?threemin=ad:
     שם המבצע, "הזוכה של יום ...", הדקות בעיגול, השם המלא, הישיבה, ושורת
     ההזמנה; למטה הסמל העגול ו"הדף השבועי". לתלמיד - מסך עם התמונה וסגירה
     (מההתראה, join#tm3d). בניהול - גם שיתוף והורדה. גופן: fonts/rubik-hebrew.woff2. */
  var AD_W = 1080, AD_H = 1350, adFont = null;
  function adFontLoad() {
    if (adFont) return adFont;
    adFont = new Promise(function (ok) {
      try {
        if (!w.FontFace || !doc.fonts) { ok(); return; }
        var f = new FontFace('Tm3Ad', 'url(fonts/rubik-hebrew.woff2)', { weight:'300 900' });
        doc.fonts.add(f);
        Promise.all([f.load(), doc.fonts.load('900 40px Tm3Ad'), doc.fonts.load('600 40px Tm3Ad')]).then(function () { ok(); }, function () { ok(); });
        setTimeout(ok, 6000);
      } catch (x) { ok(); }
    });
    return adFont;
  }
  function adDayName(d) {
    var n = String(UI.tm3Days || '').split('|'), i = new Date(d + 'T12:00:00Z').getUTCDay();
    return n[i] || '';
  }
  function adNextDay(d) { return new Date(Date.parse(d + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10); }
  function adFit(c, txt, wt, size, max) {
    for (; size > 30; size -= 4) { c.font = wt + ' ' + size + 'px Tm3Ad, sans-serif'; if (c.measureText(txt).width <= max) break; }
    return size;
  }
  function adText(c, txt, x, y, wt, size, color, align, max) {
    if (max) size = adFit(c, txt, wt, size, max);
    c.font = wt + ' ' + size + 'px Tm3Ad, sans-serif';
    c.fillStyle = color; c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.fillText(txt, x, y);
  }
  function adRound(c, x, y, ww, hh, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + ww - r, y); c.arc(x + ww - r, y + r, r, -Math.PI / 2, 0);
    c.lineTo(x + ww, y + hh - r); c.arc(x + ww - r, y + hh - r, r, 0, Math.PI / 2);
    c.lineTo(x + r, y + hh); c.arc(x + r, y + hh - r, r, Math.PI / 2, Math.PI);
    c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); c.closePath();
  }
  function adLogo() {
    return new Promise(function (ok) {
      if (!w.LOGO_MARK) { ok(null); return; }
      var im = new Image();
      im.onload = function () { ok(im); }; im.onerror = function () { ok(null); };
      im.src = w.LOGO_MARK;
    });
  }
  function adDraw(a) {
    return Promise.all([adFontLoad(), adLogo()]).then(function (got) {
      var logo = got[1], cv = doc.createElement('canvas'), c;
      cv.width = AD_W; cv.height = AD_H; c = cv.getContext('2d');
      try { c.direction = 'rtl'; } catch (x) {}
      var mins = Math.max(3, Math.round(+a.m || 0)), cx = AD_W / 2;
      c.fillStyle = '#0F6B6D'; c.fillRect(0, 0, AD_W, AD_H);
      adText(c, UI.tm3AdCamp || '', cx, 104, 800, 40, '#BDEDE8');
      adText(c, String(UI.tm3AdHead || '').replace('{day}', adDayName(a.d)), cx, 186, 900, 72, '#FFFFFF', 'center', 960);
      c.beginPath(); c.arc(cx, 560, 228, 0, Math.PI * 2); c.lineWidth = 44; c.strokeStyle = '#FFB703'; c.stroke();
      c.beginPath(); c.arc(cx, 560, 206, 0, Math.PI * 2); c.fillStyle = '#0B5658'; c.fill();
      adText(c, String(mins), cx, 540, 900, mins > 99 ? 170 : 230, '#FFFFFF', 'center', 360);
      adText(c, a.md && a.md !== a.d ? String(UI.tm3AdMinY || '').replace('{day}', adDayName(a.md)) : (UI.tm3AdMin || ''),
             cx, 686, 800, 34, '#FFE3A1', 'center', 330);
      adText(c, a.name || '', cx, 892, 900, 92, '#FFFFFF', 'center', 940);
      adText(c, a.inst || '', cx, 1000, 600, 40, '#BDEDE8', 'center', 940);
      var cta = a.next && a.next !== adNextDay(a.d) ? UI.tm3AdCtaNext : UI.tm3AdCta;
      c.font = '800 40px Tm3Ad, sans-serif';
      var pw = Math.min(980, Math.max(560, c.measureText(cta || '').width + 120));
      adRound(c, cx - pw / 2, 1062, pw, 78, 39); c.fillStyle = '#E76F51'; c.fill();
      adText(c, cta || '', cx, 1102, 800, 40, '#FFFFFF', 'center', pw - 60);
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 1190, AD_W, AD_H - 1190);
      c.beginPath(); c.arc(AD_W - 126, 1270, 58, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
      c.lineWidth = 3; c.strokeStyle = '#E5DAC3'; c.stroke();
      if (logo) {
        var lh = 76, lw = logo.width * lh / logo.height;
        c.save(); c.beginPath(); c.arc(AD_W - 126, 1270, 55, 0, Math.PI * 2); c.clip();
        c.drawImage(logo, AD_W - 126 - lw / 2, 1270 - lh / 2, lw, lh); c.restore();
      }
      adText(c, UI.tm3AdBrand || '', AD_W - 206, 1248, 800, 38, '#1B2A45', 'right');
      adText(c, UI.tm3AdBrand2 || '', AD_W - 206, 1294, 600, 28, '#5A6780', 'right');
      adText(c, String(UI.tm3AdYear || '').replace('{y}', (w.PROGRAM && PROGRAM.year) || ''), 80, 1270, 700, 28, '#0F8B8D', 'left');
      return cv;
    });
  }
  function adShow(a, admin, onClose) {
    var old = doc.querySelector('.tm3ad'); if (old) old.parentNode.removeChild(old);
    var el = doc.createElement('div');
    el.className = 'tm3ad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', UI.tm3AdAlt || '');
    el.innerHTML = '<div class="tm3ad-box"><div class="tm3ad-img" aria-live="polite"><p>' + safe(UI.tm3Loading) + '</p></div>' +
      '<div class="tm3ad-act">' + (admin ? '<button type="button" class="btn p" data-tm3ad-share>' + safe(UI.tm3AdShare) + '</button>' +
        '<button type="button" class="btn g" data-tm3ad-save>' + safe(UI.tm3AdSave) + '</button>' : '') +
      '<button type="button" class="btn ' + (admin ? 'g' : 'p') + '" data-tm3ad-x>' + safe(UI.tm3AdClose) + '</button></div></div>';
    doc.body.appendChild(el);
    var blob = null, close = function () {
      if (!el.parentNode) return;
      el.parentNode.removeChild(el);
      if (onClose) { try { onClose(); } catch (x) {} }
      doc.removeEventListener('keydown', esc);
      if (location.hash === '#tm3d') { try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} }
    };
    var esc = function (ev) { if (ev.key === 'Escape' || ev.keyCode === 27) close(); };
    doc.addEventListener('keydown', esc);
    el.onclick = function (ev) { if (ev.target === el) close(); };
    el.querySelector('[data-tm3ad-x]').onclick = close;
    var file = function () { return 'zochim-' + a.d + '.png'; };
    adDraw(a).then(function (cv) {
      var src = cv.toDataURL('image/png'), box = el.querySelector('.tm3ad-img');
      box.innerHTML = '<img alt="' + safe(UI.tm3AdAlt) + '" src="' + src + '">';
      if (cv.toBlob) cv.toBlob(function (b) { blob = b; }, 'image/png');
      var sv = el.querySelector('[data-tm3ad-save]'), sh = el.querySelector('[data-tm3ad-share]');
      if (sv) sv.onclick = function () { var l = doc.createElement('a'); l.href = src; l.download = file(); doc.body.appendChild(l); l.click(); l.parentNode.removeChild(l); };
      if (sh) sh.onclick = function () {
        var f = null;
        try { f = blob && w.File ? new File([blob], file(), { type:'image/png' }) : null; } catch (x) { f = null; }
        if (f && navigator.canShare && navigator.canShare({ files:[f] })) { navigator.share({ files:[f] }).catch(function () {}); }
        else if (sv) sv.onclick();
      };
    }, function () { el.querySelector('.tm3ad-img').innerHTML = '<p>' + safe(UI.tm3AdErr) + '</p>'; });
  }
  /* מההתראה (join#tm3d): הזוכה האחרון. פתוח לכולם (29.12). */
  /* ההודעה המלאה בתוך האפליקציה (inbox.js, 29.12): "אני לא רוצה ... התראה משעממת למטה" - במקום החלונית
     הרגילה של ההתראה על הזוכה, המודעה. shown(true/false) - אם הוצגה; closed - אחרי הסגירה. */
  function adMsg(shown, closed) {
    var m = typeof LMe === 'function' ? LMe() : null;
    adGet(m).then(function (r) {
      if (!r || r.status !== 'ok' || !r.ad) { shown(false); return; }
      LSet('tm3ad-seen', adSeenKey(r.ad, m));
      adShow(r.ad, false, closed);
      shown(true);
    }, function () { shown(false); });
  }
  /* בניהול ← התראות (1.1.2027): המודעה של הזוכה האחרון, עם שיתוף והורדה. call -> ?threemin=daily&key=... */
  function adAdmin(call) {
    return call({ op:'ad', d:'' }).then(function (x) {
      if (!x || x.status !== 'ok' || !x.ad) throw new Error('tm3ad');
      adShow(x.ad, true);
    });
  }
  function adOpen() {
    var m = typeof LMe === 'function' ? LMe() : null;
    adGet(m).then(function (r) {
      if (r && r.status === 'ok' && r.ad) { LSet('tm3ad-seen', adSeenKey(r.ad, m)); adShow(r.ad, false); }
    }, function () {});
  }
  w.TM3 = {
    /* המודעה היומית של הזוכה - מההתראה (#tm3d). */
    ad: adOpen,
    adMsg: adMsg,
    adAdmin: adAdmin,
    /* התמונה עצמה עם נתונים נתונים (ניהול, tm3adtest.html). */
    adShow: adShow,
    /* opt.again - ההכרזה בכל כניסה (ב"המסך שלי כתלמיד"), ולא פעם אחת במכשיר. */
    home: function (node, gate, act, daf, opt) { host = node; allow = gate; go = act; dafOf = daf; popOpt = opt || null; start(); },
    /* spot - המקום בפס הכחול של הדף (#tm3-spot), שבו יושב המונה. */
    /* segOf(full) - הקטע שעל המסך, לזיהוי הלימוד. */
    study: function (gate, eligible, spot, segOf) { allow = gate; read = eligible; ring = spot || null; seg = segOf || null; start(); },
    step: step,
    inDaily: inDaily,
    admin: admin,
    /* אחרי שינוי בפיצ'רים בבדיקה (feat.js) - שואלים את השרת מחדש עכשיו. */
    refresh: function () { gen++; loading = false; cfg = null; LSet('tm3-cfg', null); stamp = ''; last = nextLoad = 0; render(); load(); run(); }
  };
})(window, document);
