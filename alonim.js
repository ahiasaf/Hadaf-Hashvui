/* ============================================================
   מאגר העלונים להורדה — הלקוח (8.99.449). בריף 3.11, חלק א׳.
   ============================================================
   משותף ל-join.html (כרטיס בבית — ראו card; שורה קבועה בשאר הזמן), alonim.html (המאגר)
   ו-index.html (הכפתור המרחף באזור הניהול האישי, ההעלאה בניהול).
   הרשימה וההורדה עוברות דרך הסקריפט (?alon=list|get), שמזהה את
   המכשיר לפי התפקיד שלו בשרת — ראו aldlRoute_ ב-apps-script.gs.
   **מ-8.99.468 המאגר ציבורי:** הרשימה וההורדה בלי זיהוי מכשיר (גם
   בלי הרשמה). ההורדה בחלקים (`p`), כל חלק ~1.8MB. הכתיבה — רק בניהול.

   **קריאה שנכשלה אינה מאגר ריק:** כשל — הרשימה האחרונה מהמכשיר
   (`df:aldl`) נשארת; רק תשובה תקינה מרוקנת. ES5 בלבד. */
(function () {
  var CK = 'df:aldl';
  function api() {
    var a = '';
    try { a = ((JSON.parse(localStorage.getItem('df:cfg') || '{}') || {}).api) || ''; } catch (e) {}
    return String(a || window.APPS_SCRIPT_URL || '').trim();
  }
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  /* המזהה של המכשיר: תלמיד/הורה (df:me), ואחרת איש צוות (df:head). */
  function dev() {
    var m = jget('df:me');
    if (m && m.id) return String(m.id);
    var h = jget('df:head');
    if (h && h.id) return String(h.id);
    return '';
  }
  function jsonp(url, ms) {
    return new Promise(function (ok, no) {
      var n = 'aldl' + Date.now() + Math.floor(Math.random() * 1e6);
      var sc = document.createElement('script');
      var t = setTimeout(function () { fin(); }, ms || 20000);
      function fin(v) {
        clearTimeout(t);
        try { delete window[n]; } catch (e) { window[n] = undefined; }
        if (sc.parentNode) sc.parentNode.removeChild(sc);
        v === undefined ? no(new Error('timeout')) : ok(v);
      }
      window[n] = function (v) { fin(v); };
      sc.onerror = function () { fin(); };
      sc.src = url + '&callback=' + n;
      document.head.appendChild(sc);
    });
  }
  function call(q, ms) {
    var u = api();
    if (!u) return Promise.reject(new Error('no api'));
    var url = u + (u.indexOf('?') < 0 ? '?' : '&') + q;
    return fetch(url).then(function (r) { return r.json(); })['catch'](function () { return jsonp(url, ms); });
  }
  function cached() { var c = jget(CK); return c && c.rows ? c.rows : null; }
  /* הרשימה מהשרת. ok → נשמרת; כשל → המטמון (או null). */
  function list(extra, devO) {
    var d = devO || dev();
    return call('alon=list&dev=' + encodeURIComponent(d) + (extra || '')).then(function (r) {
      if (r && r.status === 'ok' && r.rows) {
        try { localStorage.setItem(CK, JSON.stringify({ at: Date.now(), rows: r.rows })); } catch (e) {}
        return r.rows;
      }
      /* כל תשובה אחרת (גם "נדחה" משרת ישן) — הרשימה שכבר במכשיר נשארת. */
      return cached();
    })['catch'](function () { return cached(); });
  }
  /* החלקים של קובץ אחד, אחד אחרי השני. שרת ישן (בלי np) — הקובץ כולו בתשובה הראשונה. */
  function parts(base) {
    var out = [];
    var one = function (p, tries) {
      return call(base + '&p=' + p, 90000).then(function (r) {
        if (!r || r.status !== 'ok' || typeof r.data !== 'string') throw new Error((r && r.message) || 'no data');
        out.push(r.data);
        if (r.np && p + 1 < r.np) return one(p + 1, 0);
        return { name: r.name, data: out.join('') };
      }, function (er) {
        if (tries < 2) return one(p, tries + 1);
        throw er;
      });
    };
    return one(0, 0);
  }
  /* הורדה: base64 → Blob → שמירה בשם העלון. מחזיר הבטחה; כשל — throw. */
  function get(id, extra, devO) {
    var d = devO || dev();
    return parts('alon=get&id=' + encodeURIComponent(id) + '&dev=' + encodeURIComponent(d) + (extra || ''))
      .then(function (r) {
        if (!r || !r.data) throw new Error('no data');
        var bin = atob(r.data), buf = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        var blob = new Blob([buf], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = r.name || 'alon.pdf'; a.rel = 'noopener';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 60000);
        return true;
      });
  }
  /* יום שישי לפי תאריך המכשיר, בשעון ישראל. */
  function friday() {
    try {
      var s = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short' });
      if (/^[A-Za-z]{3}/.test(s)) return s.slice(0, 3) === 'Fri';
    } catch (e) {}
    return new Date().getDay() === 5;
  }
  /* ============================================================
     תזמון הכרטיס בבית (8.99.746) — בריף "ארגז כלים לרכז", חלק 2.
     ============================================================
     תלמיד: מחמישי ועד צאת השבת, ורק כשיש עלון של השבוע הזה.
     הורה: תמיד, כשיש עלון. מחוץ לזה — השורה הקבועה (8.99.626).
     הכול בשעון ישראל. צאת השבת = השקיעה בירושלים + 40 דקות. */
  var TZ = 'Asia/Jerusalem';
  /* עכשיו בשעון ישראל: { y, m, d, dow (0=ראשון) }. דפדפן בלי Intl — שעון המכשיר. */
  function ilNow(t) {
    var n = t ? new Date(t) : new Date();
    try {
      var P = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', year: 'numeric',
        month: 'numeric', day: 'numeric' }).formatToParts(n), o = {};
      for (var i = 0; i < P.length; i++) o[P[i].type] = P[i].value;
      var dw = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(String(o.weekday).slice(0, 3));
      if (dw >= 0 && +o.year && +o.month && +o.day) return { y: +o.year, m: +o.month, d: +o.day, dow: dw };
    } catch (e) {}
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), dow: n.getDay() };
  }
  /* השקיעה בירושלים (NOAA) באותו תאריך — מילישניות UTC. */
  function sunsetMs(y, m, d) {
    var R = Math.PI / 180, lat = 31.778, lng = 35.235;
    var N = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (N - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) -
             0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
             0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * R) / (Math.cos(lat * R) * Math.cos(de)) - Math.tan(lat * R) * Math.tan(de)) / R;
    return Date.UTC(y, m - 1, d) + (720 - 4 * (lng - ha) - eq) * 6e4;
  }
  /* חמישי, שישי, ושבת עד צאת השבת. */
  function weekendWin(t) {
    var n = ilNow(t);
    if (n.dow === 4 || n.dow === 5) return true;
    if (n.dow !== 6) return false;
    return (t || Date.now()) < sunsetMs(n.y, n.m, n.d) + 40 * 6e4;
  }
  function p2(x) { return (x < 10 ? '0' : '') + x; }
  function dk(d) { return String(d || '').replace(/["'׳״\s]/g, '').replace(/[.:]$/, ''); }
  /* העלון של השבוע: פורסם מיום ראשון של השבוע הזה (שעון ישראל), או שהוא על הדף של השבוע. */
  function weekAlon(rows, t) {
    var n = ilNow(t), s = new Date(Date.UTC(n.y, n.m - 1, n.d - n.dow));
    var sun = s.getUTCFullYear() + '-' + p2(s.getUTCMonth() + 1) + '-' + p2(s.getUTCDate());
    var cur = {};
    try {
      var w = typeof LWeek === 'function' ? LWeek() : -1;
      if (w >= 0 && window.TRACKS) for (var i = 0; i < TRACKS.length; i++) {
        var r = TRACKS[i].cal && TRACKS[i].cal[w];
        if (r && r[2] && r[2] !== 'סיום') cur[TRACKS[i].masechet + '|' + dk(r[2])] = 1;
      }
    } catch (e) {}
    for (var j = 0; j < (rows || []).length; j++) {
      var a = rows[j];
      if (String(a.at || '').slice(0, 10) >= sun) return true;
      if (cur[String(a.mas || '').trim() + '|' + dk(a.daf)]) return true;
    }
    return false;
  }
  function isDad() { var m = jget('df:me'); return !!(m && m.role === 'dad'); }
  /* הכרטיס הגדול עכשיו? (`rows` — הרשימה, לא ריקה) */
  function bigNow(rows) { return isDad() || (weekendWin() && weekAlon(rows)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var DOC = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" ' +
            'stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/>' +
            '<path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5"/></svg>';
  /* האיור של העלון — אותו איור של ארגז הכלים (index.html TBX_ART.alon), בקו כחול כהה. */
  var ART = '<svg class="al-art" viewBox="0 0 84 84" aria-hidden="true">' +
        '<rect x="26" y="9" width="44" height="58" rx="5" transform="rotate(9 48 38)" fill="#DCE6F5"/>' +
        '<g transform="rotate(-5 40 44)">' +
          '<rect x="14" y="13" width="46" height="60" rx="5" fill="#fff" stroke="#0B2550" stroke-width="2"/>' +
          '<rect x="20" y="19" width="34" height="10" rx="2.5" fill="#C08F2B"/>' +
          '<rect x="20" y="34" width="34" height="3.4" rx="1.7" fill="#BCCBE4"/>' +
          '<rect x="20" y="41" width="34" height="3.4" rx="1.7" fill="#BCCBE4"/>' +
          '<rect x="20" y="49" width="14" height="16" rx="2.5" fill="#29ABE2" opacity=".75"/>' +
          '<rect x="38" y="50" width="16" height="3.4" rx="1.7" fill="#BCCBE4"/>' +
          '<rect x="38" y="57" width="12" height="3.4" rx="1.7" fill="#BCCBE4"/></g></svg>';
  function pageUrl() { return /\.html$/.test(location.pathname) ? 'alonim.html' : 'alonim'; }
  /* ============================================================
     שני סוגים במאגר (8.99.749) — בריף "הזנה אוטומטית של עלונים לארגז הכלים".
     ============================================================
     'שבת' — עלון לשבת (מה שמופיע בכרטיסים) · 'חוברת' — חוברת מלאה של הדף.
     שורה בלי סוג (שרת ישן / מטמון ישן) — עלון לשבת. הסדר: לפי מסכת (סדר
     TRACKS, כמו בשאר האפליקציה), ובתוך מסכת לפי הדף מהראשון. */
  function tp(t, v) {
    return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
  }
  function tyOf(r) { return r && r.ty === 'חוברת' ? 'חוברת' : 'שבת'; }
  function tyName(ty) { var U = window.UI || {}; return ty === 'חוברת' ? U.aldlTyB : U.aldlTyS; }
  function byType(rows, ty) { return (rows || []).filter(function (r) { return tyOf(r) === ty; }); }
  /* "מסכת, דף, סוג" — ובלי הסוג כש-short. שם שלא זוהה — הכותרת כפי שהיא. */
  function nameOf(r, short) {
    var U = window.UI || {};
    if (!r || !r.mas || !r.daf) return r ? r.t : '';
    return tp(short ? U.aldlNameS : U.aldlName, { mas: r.mas, daf: r.daf, ty: tyName(tyOf(r)) });
  }
  function newest(rows) {
    var b = null;
    (rows || []).forEach(function (r) { if (!b || String(r.at || '') > String(b.at || '')) b = r; });
    return b;
  }
  var DV = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20,
             'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100 };
  function dafN(d) {
    var t = String(d || '').split(/[-–]/)[0], n = 0;
    for (var i = 0; i < t.length; i++) n += DV[t.charAt(i)] || 0;
    return n;
  }
  /* [{ mas, rows }] — המסכתות בסדר של האפליקציה, ואחריהן אחרות; בלי מסכת — בסוף (mas ''). */
  function groups(rows) {
    var ord = [], G = {}, out = [];
    try { (window.TRACKS || []).forEach(function (t) { if (t.masechet && ord.indexOf(t.masechet) < 0) ord.push(t.masechet); }); } catch (e) {}
    (rows || []).forEach(function (r) {
      var m = r.mas && r.daf ? r.mas : '';
      if (!G[m]) { G[m] = []; if (m && ord.indexOf(m) < 0) ord.push(m); }
      G[m].push(r);
    });
    ord.concat(['']).forEach(function (m) {
      if (!G[m]) return;
      out.push({ mas: m, rows: G[m].slice().sort(function (a, b) {
        var d = dafN(a.daf) - dafN(b.daf);
        if (d) return d;
        return String(a.at || '') < String(b.at || '') ? -1 : 1;
      }) });
    });
    return out;
  }
  /* הכניסה בבית (join), לתלמיד ולהורה, כשיש לפחות עלון אחד:
     הכרטיס הגדול — להורה תמיד, לתלמיד מחמישי עד צאת השבת כשיש עלון של השבוע
     (8.99.746, bigNow); אחרת — שורה קבועה באותו מקום, שמובילה לאותו מאגר
     (8.99.626 — "מקום ברור וקבוע בדף הראשי"). */
  /* 8.99.749: רק "עלון לשבת" בכרטיס. הכרטיס הגדול מציג את העדכני (לחיצה — הורדה),
     ו"כל העלונים" — למאגר. */
  var CARD_BUSY = 0;
  function card(el) {
    if (!el) return;
    el.innerHTML = '';
    if (!dev()) return;
    var paint = function (all) {
      var rows = byType(all, 'שבת');
      if (!rows.length) { el.innerHTML = ''; return; }
      var U = window.UI || {};
      if (!bigNow(rows)) {
        el.innerHTML = '<a class="aldl-row" href="' + pageUrl() + '">' + ART +
          '<b>' + esc(U.aldlCardH) + '</b><i aria-hidden="true">‹</i></a>';
        return;
      }
      var nw = newest(rows);
      el.innerHTML = '<div class="aldl-card v2">' +
        '<button type="button" class="aldl-go" data-id="' + esc(nw.id) + '">' +
        ART + '<span class="aldl-tx"><b>' + esc(U.aldlCardH) + '</b><small>' + esc(nameOf(nw)) + '</small></span>' +
        '<i aria-hidden="true">↓</i></button>' +
        '<a class="aldl-all" href="' + pageUrl() + '">' + esc(U.aldlAllLink) + ' ‹</a></div>';
      var go = el.querySelector('.aldl-go');
      if (go) go.onclick = function () {
        if (CARD_BUSY) return;
        var sm = go.querySelector('small');
        CARD_BUSY = 1; if (sm) sm.textContent = U.aldlDling;
        get(nw.id).then(function () { if (sm) sm.textContent = nameOf(nw); },
          function () { if (sm) sm.textContent = U.aldlDlFail; })
          .then(function () { CARD_BUSY = 0; });
      };
    };
    paint(cached());
    /* הבית מצייר את עצמו כמה פעמים — פנייה לשרת לכל היותר פעם בעשר דקות. */
    var c = jget(CK);
    if (c && c.at && Date.now() - c.at < 600000) return;
    list().then(paint);
  }
  window.ALDL = { api: api, dev: dev, list: list, get: get, friday: friday, card: card, cached: cached,
                  weekendWin: weekendWin, weekAlon: weekAlon, sunsetMs: sunsetMs,
                  call: call, esc: esc, DOC: DOC, ART: ART, dafN: dafN,
                  tyOf: tyOf, tyName: tyName, byType: byType, nameOf: nameOf, newest: newest, groups: groups, tp: tp };
})();
