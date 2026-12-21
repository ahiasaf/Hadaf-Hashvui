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
      OFF_TTL = 60 * 60000, GRACE = 48 * 3600000;
  var cfg = null, loading = false, sending = false, host, allow, read, go, dafOf, tickId, started = false;
  var last = 0, lastKey = '', lastDay = null, touched = Date.now(), nextSend = 0, nextLoad = 0, stamp = '', gen = 0;
  function safe(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x];
    });
  }
  function fill(t, n) { return String(t || '').replace('{n}', n); }
  function time(ms) {
    var n = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(n / 60) + ':' + (n % 60 < 10 ? '0' : '') + n % 60;
  }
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
  /* תשובת ?threemin=status. שבע משבצות בסדר, בלי חפיפה. */
  function payload(r, now) {
    if (!r || r.status !== 'ok') return null;
    if (r.off === true) return { off: true, at: now };
    if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(r.id || '') || !Array.isArray(r.insts) ||
        !Array.isArray(r.days) || r.days.length !== 7 || !r.days.every(function (d, i) {
          return /^20\d\d-\d\d-\d\d$/.test(d.d) && +d.a > 0 && +d.b > +d.a && (!i || +d.a >= +r.days[i - 1].b);
        })) return null;
    /* only - "רק אצלי" (פיצ'רים בבדיקה): הכרטיס והמדידה רק לתלמיד הבדיקה הזה. */
    return { id: r.id, days: r.days, insts: r.insts, goal: +r.goal || 5, at: now,
      only: typeof r.only === 'string' && r.only ? r.only : '' };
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
  function dafNow() {
    var r = null;
    try { r = dafOf ? dafOf() : null; } catch (e) {}
    return r || { has: false, done: false };
  }
  function paint(node, c, m, now) {
    var cur = dayAt(now), names = String(UI.tm3Days || '').split('|'), n = 0, goal = c.goal || 5;
    var cells = c.days.map(function (dd, i) {
      var done = entry(key(c, m, dd)).ms >= GOAL, today = cur && dd.d === cur.d, wait = now < +dd.a;
      if (done) n++;
      var cls = 'tm3-d' + (done ? ' tm3-done' : '') + (today ? ' tm3-now' : '') + (wait ? ' tm3-wait' : '') + (i === 6 ? ' tm3-sat' : '');
      var lbl = (i === 6 ? UI.tm3Sat : names[i] || '') + (done ? ' - ' + UI.tm3DayOk : '');
      return '<li class="' + cls + '"' + (today ? ' aria-current="date"' : '') + ' aria-label="' + safe(lbl) + '">' +
        (i === 6 ? CANDLES : '<span aria-hidden="true">' + safe(names[i] || '') + '</span>') +
        (done ? '<i aria-hidden="true">✓</i>' : '') + '</li>';
    });
    var v = cur ? entry(key(c, m, cur)).ms : 0, left = Math.max(0, goal - n), daf = dafNow();
    var daysOk = n >= goal, dafOk = daf.has && daf.done, all = daysOk && (dafOk || !daf.has);
    node.hidden = false;
    node.innerHTML = '<section class="tm3-card' + (all ? ' tm3-all' : '') + '" aria-label="' + safe(UI.tm3Title) + '">' +
      '<h2>' + safe(UI.tm3Title) + '</h2><p>' + safe(UI.tm3Line) + '</p>' +
      '<div class="tm3-glance">' +
        '<div class="tm3-g' + (cur ? '' : ' tm3-g-off') + (v >= GOAL ? ' tm3-g-ok' : '') + '"><span>' + safe(UI.tm3Today) + '</span>' +
          '<b dir="ltr">' + (cur ? (v >= GOAL ? '3:00 ✓' : time(v) + ' / 3:00') : '-') + '</b>' +
          '<em class="tm3-bar" aria-hidden="true"><i style="width:' + Math.min(100, v * 100 / GOAL) + '%"></i></em></div>' +
        '<div class="tm3-g' + (daysOk ? ' tm3-g-ok' : '') + '"><span>' + safe(UI.tm3WeekLbl) + '</span><b dir="ltr">' + Math.min(n, 7) + '/' + goal + '</b></div>' +
        '<div class="tm3-g' + (daysOk ? ' tm3-g-ok' : '') + '"><span>' + safe(UI.tm3LeftLbl) + '</span><b>' +
          (left ? safe(left === 1 ? UI.tm3Left1 : fill(UI.tm3LeftN, left)) : '✓') + '</b></div>' +
      '</div>' +
      '<ol class="tm3-days">' + cells.join('') + '</ol>' +
      (daysOk || dafOk ? '<div class="tm3-marks">' +
        (all ? '<div class="tm3-allok">' + safe(UI.tm3GoalAll) + '</div>' : '') +
        (daysOk ? '<span class="tm3-mk">✓ ' + safe(UI.tm3GoalDays) + '</span>' : '') +
        (dafOk ? '<span class="tm3-mk">✓ ' + safe(UI.tm3GoalDaf) + '</span>' : '') + '</div>' : '') +
      /* בשבת עצמה (ובשישי אחרי השקיעה) - בלי כפתור ללימוד. */
      (cur ? '<button type="button" class="tm3-go" data-tm3-go>' + safe(v >= GOAL ? UI.tm3Keep : UI.tm3Go) + '</button>' : '') + '</section>';
    if (cur) node.querySelector('[data-tm3-go]').onclick = go;
  }
  function render() {
    if (!host) return;
    var now = Date.now(), m = person();
    if (!good(now, m) || !UI.tm3Title) { host.hidden = true; host.innerHTML = ''; stamp = ''; return; }
    var cur = dayAt(now), daf = dafNow(), mark = cfg.id + '|' + m.id + '|' + (cur ? cur.d : '-') + '|' + daf.has + daf.done;
    cfg.days.forEach(function (dd) { mark += '|' + entry(key(cfg, m, dd)).ms + (now < +dd.a ? 'w' : ''); });
    if (mark !== stamp) { stamp = mark; paint(host, cfg, m, now); }
  }
  function sample() {
    var now = Date.now(), m = person(), d = good(now, m) && dayAt(now), k = d ? key(cfg, m, d) : '';
    var elapsed = now - last;
    if (last && lastDay && m && cfg && key(cfg, m, lastDay) === lastKey && elapsed > 0 && elapsed <= 3500) {
      var end = Math.min(now, +lastDay.b), e = entry(lastKey), start = Math.max(+lastDay.a, last, e.end || 0);
      if (end > start && e.ms < GOAL) {
        e.ms = Math.min(GOAL, e.ms + end - start); e.end = end;
        LSet(lastKey, e);
        if (e.ms >= GOAL) { queue(cfg, lastDay, m.id); sync(); }
      }
    }
    last = k && !doc.hidden && (!doc.hasFocus || doc.hasFocus()) && now - touched < IDLE && read() ? now : 0;
    lastKey = k; lastDay = d;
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
  /* בניהול: מצב ומספרים בלבד - בלי שמות ובלי מזהים. */
  function admin(node, getReport) {
    node.innerHTML = '<section class="tm3-card tm3-admin" aria-label="' + safe(UI.tm3Title) + '">' +
      '<h2>' + safe(UI.tm3Title) + '</h2><p>' + safe(UI.tm3AdminInfo) + '</p><div data-tm3-admin aria-live="polite">' + safe(UI.tm3Loading) + '</div></section>';
    var box = node.querySelector('[data-tm3-admin]'), names = String(UI.tm3Days || '').split('|');
    function fail() {
      box.innerHTML = '<p>' + safe(UI.tm3ReadError) + '</p><button type="button" class="tm3-go" data-tm3-retry>' + safe(UI.tm3Retry) + '</button>';
      box.querySelector('[data-tm3-retry]').onclick = function () { admin(node, getReport); };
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
    home: function (node, gate, act, daf) { host = node; allow = gate; go = act; dafOf = daf; start(); },
    study: function (gate, eligible) { allow = gate; read = eligible; start(); },
    admin: admin,
    /* אחרי שינוי בפיצ'רים בבדיקה (feat.js) - שואלים את השרת מחדש עכשיו. */
    refresh: function () { gen++; loading = false; cfg = null; LSet('tm3-cfg', null); stamp = ''; last = nextLoad = 0; render(); load(); run(); }
  };
})(window, document);
