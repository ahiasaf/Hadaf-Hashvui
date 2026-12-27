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
      only: typeof r.only === 'string' && r.only ? r.only : '', daily: r.daily === 1 };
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
    node.hidden = false;
    node.innerHTML = '<section class="tm3-card tm3-home' + (won ? ' tm3-won' : '') + '" aria-label="' +
        safe(UI.tm3Mark + ' - ' + fill(String(UI.tm3AriaWeek || '').replace('{g}', goal), Math.min(n, 7))) + '">' +
      '<div class="tm3-top"><div class="tm3-em" aria-hidden="true"><b>' + GOAL / MIN + '</b><span>' + safe(UI.tm3Unit) + '</span>' +
        (won ? '<i>✓</i>' : '') + '</div>' +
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
      '<h2 id="tm3-rules-h">' + safe(UI.tm3RulesH) + '</h2>' +
      /* שורה ריקה - פסקה חדשה; שורה אחת - ירידת שורה (נוסח של אחיאסף, 27.12). */
      String(UI.tm3RulesP || '').split(/\n\s*\n/).filter(function (x) { return x.replace(/\s/g, ''); }).map(function (x) {
        return '<p>' + x.replace(/^\s+|\s+$/g, '').split('\n').map(safe).join('<br>') + '</p>'; }).join('') +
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
    var e = entry(key(cfg, m, d)), t = total(e), n = Math.floor(t / MIN), f = (t - n * MIN) / MIN;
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
  function popMaybe(c, m) {
    if (popWait || !UI.tm3PopH || popSeen(c, m)) return;
    popWait = setTimeout(function () {
      popWait = 0;
      var now = Date.now(), mm = person();
      if (!host || host.hidden || !good(now, mm) || !dayAt(now) || popSeen(cfg, mm) || doc.querySelector('.ch-promo')) return;
      popMark(cfg, mm);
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
  function sample() {
    var now = Date.now(), m = person(), d = good(now, m) && dayAt(now), k = d ? key(cfg, m, d) : '';
    var elapsed = now - last;
    if (last && lastDay && m && cfg && key(cfg, m, lastDay) === lastKey && elapsed > 0 && elapsed <= 3500) {
      var end = Math.min(now, +lastDay.b), e = entry(lastKey), start = Math.max(+lastDay.a, last, e.end || 0);
      /* ms - עד שלוש דקות (ההשלמה). t - כל הזמן של היום, למונה שממשיך 4, 5... */
      if (end > start && total(e) < MAX_T) {
        var was = e.ms;
        e.t = Math.min(MAX_T, total(e) + end - start);
        if (was < GOAL) e.ms = Math.min(GOAL, was + end - start);
        e.end = end;
        LSet(lastKey, e);
        if (was < GOAL && e.ms >= GOAL) { queue(cfg, lastDay, m.id); sync(); }
      }
    }
    last = k && !doc.hidden && (!doc.hasFocus || doc.hasFocus()) && now - touched < IDLE && read() ? now : 0;
    lastKey = k; lastDay = d;
    ringPaint();
  }
  function run() {
    var on = cfg && cfg.id && person();
    if (!on) {
      if (tickId) clearInterval(tickId);
      tickId = null; last = 0; return;
    }
    if (!tickId) tickId = setInterval(function () {
      if (read) sample(); else render();
      if (!doc.hidden) { load(); sync(); }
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
        w.addEventListener('blur', function () { sample(); last = 0; });
        w.addEventListener('pagehide', function () { sample(); last = 0; sync(); });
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
  function daily(box, call) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    var draw = function (r) {
      if (!r || r.status !== 'ok') { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; return; }
      var on = r.on === 1, nx = '';
      if (on && r.nextD) nx = '<p class="tm3d-next">' + safe(String(UI.tm3dNext || '').replace('{d}', dayLbl(r.nextD))) + '</p>';
      var rows = (r.days || []).map(function (x) {
        var t = '';
        if (x.w) t = '<b>' + safe(x.w.name) + '</b> · ' + safe(x.w.inst) + '<span class="tm3d-prz">' + safe(x.w.prz ? UI['przN_' + x.w.prz] || x.w.prz : UI.tm3dNoPrz) + '</span>' +
          (x.push && x.push !== 'sent' ? '<span class="tm3d-bad">' + safe(UI.tm3dPushFail) + '</span>' : '');
        else if (x.st === 'none') t = '<span class="tm3d-dim">' + safe(UI.tm3dNone) + '</span>';
        else t = '<span class="tm3d-bad">' + safe(String(UI.tm3dFail || '').replace('{why}', x.why || '')) + '</span>';
        return '<li><span class="tm3d-day">' + safe(dayLbl(x.d)) + '</span><span class="tm3d-w">' + t + '</span></li>';
      }).join('');
      box.innerHTML = '<div class="tm3d-top"><span class="tm3d-st' + (on ? ' tm3d-on' : '') + '">' + safe(on ? UI.tm3dOn : UI.tm3dOff) + '</span>' +
          '<button type="button" class="ft-sw' + (on ? ' ft-sw-on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + safe(UI.tm3dH) + '" data-tm3d-sw><i></i></button></div>' +
        nx + '<button type="button" class="btn g tm3d-dry" data-tm3d-dry>' + safe(UI.tm3dDry) + '</button><p class="tm3d-dres" data-tm3d-dres hidden></p>' +
        (rows ? '<ol class="tm3d-list">' + rows + '</ol>' : '<p class="tm3d-dim">' + safe(UI.tm3dEmpty) + '</p>');
      var sw = box.querySelector('[data-tm3d-sw]');
      sw.onclick = function () {
        var to = on ? '0' : '1';
        SureThen(function () {
          sw.disabled = true;
          call({ op:'set', on:to }).then(function (x) {
            if (!x || x.status !== 'ok' || String(x.on) !== to) throw new Error('tm3d');
            draw(x);
          }).catch(function () { sw.disabled = false; if (typeof SayMsg === 'function') SayMsg(UI.tm3dErr); });
        });
      };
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
  function weekly(box, call) {
    box.innerHTML = '<p>' + safe(UI.tm3Loading) + '</p>';
    var names = String(UI.tm3wDays || '').split('|');
    var draw = function (r) {
      if (!r || r.status !== 'ok') { box.innerHTML = '<p>' + safe(UI.tm3dErr) + '</p>'; return; }
      var on = r.on === 1, dow = +r.dow || 0, h = +r.h, nx = '', i, dOpt = '', hOpt = '';
      if (on && r.nextD) {
        var nd = new Date(r.nextD + 'T12:00:00Z');
        nx = '<p class="tm3d-next">' + safe(String(UI.tm3wNext || '').replace('{d}', (names[nd.getUTCDay()] || '') + ' ' + nd.getUTCDate() + '.' + (nd.getUTCMonth() + 1))
          .replace('{h}', hh(h))) + '</p>';
      }
      for (i = 0; i < 7; i++) dOpt += '<option value="' + i + '"' + (i === dow ? ' selected' : '') + '>' + safe(names[i] || i) + '</option>';
      /* לא בשבת: שישי עד 12:00, ומוצאי שבת מ-21:00 (גם השרת בודק). */
      var hs = function (d) { var o = [], x; for (x = 0; x < 24; x++) if (!((d === 5 && x > 12) || (d === 6 && x < 21))) o.push(x); return o; };
      hs(dow).forEach(function (x) { hOpt += '<option value="' + x + '"' + (x === h ? ' selected' : '') + '>' + hh(x) + '</option>'; });
      var rows = (r.weeks || []).map(function (x) {
        var t = '';
        if (x.win) t = '<b>' + safe(x.win.name) + '</b> · ' + safe(x.win.inst) + '<span class="tm3d-prz">' + safe(x.win.prz ? UI['przN_' + x.win.prz] || x.win.prz : UI.tm3dNoPrz) + '</span>' +
          (x.push && x.push !== 'sent' ? '<span class="tm3d-bad">' + safe(UI.tm3dPushFail) + '</span>' : '');
        else if (x.st === 'none') t = '<span class="tm3d-dim">' + safe(UI.tm3wNone) + '</span>';
        else t = '<span class="tm3d-bad">' + safe(String(UI.tm3dFail || '').replace('{why}', x.why || '')) + '</span>';
        var wd = String(x.w || '').split('-');
        return '<li><span class="tm3d-day">' + safe(String(UI.tm3wWeek || '').replace('{d}', wd.length === 3 ? +wd[2] + '.' + +wd[1] : x.w)) + '</span><span class="tm3d-w">' + t + '</span></li>';
      }).join('');
      box.innerHTML = '<div class="tm3d-top"><span class="tm3d-st' + (on ? ' tm3d-on' : '') + '">' + safe(on ? UI.tm3dOn : UI.tm3dOff) + '</span>' +
          '<button type="button" class="ft-sw' + (on ? ' ft-sw-on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + safe(UI.tm3wH) + '" data-tm3w-sw><i></i></button></div>' +
        '<div class="tm3w-when"><span>' + safe(UI.tm3wWhen) + '</span>' +
          '<label>' + safe(UI.tm3wDayLbl) + ' <select data-tm3w-dow>' + dOpt + '</select></label>' +
          '<label>' + safe(UI.tm3wHourLbl) + ' <select data-tm3w-h>' + hOpt + '</select></label></div>' +
        nx + '<button type="button" class="btn g tm3d-dry" data-tm3w-dry>' + safe(UI.tm3wDry) + '</button><p class="tm3d-dres" data-tm3w-dres hidden></p>' +
        (rows ? '<ol class="tm3d-list">' + rows + '</ol>' : '<p class="tm3d-dim">' + safe(UI.tm3wEmpty) + '</p>');
      var err = function () { if (typeof SayMsg === 'function') SayMsg(UI.tm3dErr); };
      var sw = box.querySelector('[data-tm3w-sw]');
      sw.onclick = function () {
        var to = on ? '0' : '1';
        SureThen(function () {
          sw.disabled = true;
          call({ op:'set', on:to }).then(function (x) {
            if (!x || x.status !== 'ok' || String(x.on) !== to) throw new Error('tm3w');
            draw(x);
          }).catch(function () { sw.disabled = false; err(); });
        });
      };
      var sd = box.querySelector('[data-tm3w-dow]'), sh = box.querySelector('[data-tm3w-h]');
      var save = function () {
        var d = +sd.value, x = +sh.value, ok = hs(d);
        if (ok.indexOf(x) < 0) x = ok[0];
        sd.disabled = sh.disabled = true;
        call({ op:'cfg', dow:d, h:x }).then(function (y) {
          if (!y || y.status !== 'ok' || +y.dow !== d || +y.h !== x) throw new Error('tm3w');
          draw(y);
        }).catch(function () { sd.disabled = sh.disabled = false; err(); call({ op:'st' }).then(draw); });
      };
      sd.onchange = save; sh.onchange = save;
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
    ['tm3TxRules', 'tm3RulesH tm3RulesP tm3RulesList tm3RulesOk'],
    ['tm3TxCard', 'tm3WeekK tm3WeekDone tm3DailyLine tm3RulesLink tm3DayLetters'],
    ['tm3TxPush', 'tm3LaunchT tm3LaunchB tm3dWinT tm3dWinB tm3wWinT tm3wWinB'],
    ['tm3TxStudy', 'tm3Mark tm3Unit tm3AriaWeek']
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
      if (dcall && UI.tm3dH) daily(pane.querySelector('[data-tm3d]'), dcall);
      if (opt.wcall && UI.tm3wH) weekly(pane.querySelector('[data-tm3w]'), opt.wcall);
      return;
    }
    pane.innerHTML = '<section class="tm3-card tm3-admin" aria-label="' + safe(UI.tm3Title) + '"><p class="tm3-ainfo">' + safe(UI.tm3AdminInfo) + '</p>' +
      '<div data-tm3-admin aria-live="polite">' + safe(UI.tm3Loading) + '</div></section>';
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
  w.TM3 = {
    /* opt.again - ההכרזה בכל כניסה (ב"המסך שלי כתלמיד"), ולא פעם אחת במכשיר. */
    home: function (node, gate, act, daf, opt) { host = node; allow = gate; go = act; dafOf = daf; popOpt = opt || null; start(); },
    /* spot - המקום בפס הכחול של הדף (#tm3-spot), שבו יושב המונה. */
    study: function (gate, eligible, spot) { allow = gate; read = eligible; ring = spot || null; start(); },
    admin: admin,
    /* אחרי שינוי בפיצ'רים בבדיקה (feat.js) - שואלים את השרת מחדש עכשיו. */
    refresh: function () { gen++; loading = false; cfg = null; LSet('tm3-cfg', null); stamp = ''; last = nextLoad = 0; render(); load(); run(); }
  };
})(window, document);
