/* ============================================================
   מצב הכרעה (8.99.897, אחיאסף 25.12) — מעבר על הנקודות הפתוחות של
   הכותבים, בתוך הדף האינטראקטיבי.
   ============================================================
   "זה לוקח אותי ישר לאותם מקומות בתוך הדף האינטראקטיבי, ואז אני רואה
   גם את הפירוש לנוער וגם את ההערה שלך, ואז אני מקבל החלטה במקום, ותהיה
   לי אפשרות או לערוך את הפירוש לנוער או לכתוב לך תגובה."

   · נטען רק ב-learn.html, ופועל רק כשבכתובת `hkr=<מזהה נקודה>` (הכניסה:
     ניהול ← הדף ← "מצב הכרעה", לכל מי שבניהול, מ-8.99.900). במכשיר ניהול — עם תגובה, "הוכרע" ועריכת הפירוש. בכל
     מכשיר אחר — תצוגה בלבד.
   · הנקודות — hkr/points.json (tools/hkr/hkr_import.py, מתוך הדוחות של
     הכותבים, כמו שנכתבו). התגובות וההכרעות — לשונית "הכרעות" (hkrRoute_).
   · הפירוש נערך בעורך הרגיל של הפירוש לנוער, באותה מגירה — אותה שמירה
     לאותה לשונית שממנה הדף קורא. שמירה מוצלחת בזמן שנקודה פתוחה על המסך
     נרשמת בשורה שלה ("נערך הפירוש").
   · נקודה בדף אחר — מעבר עמוד (אחרי שמירת מה שהוקלד); באותו דף — קפיצה
     לקטע, בלי טעינה. */
var HKR = (function () {
  var M = /[?&]hkr=([^&#]*)/.exec(location.search);
  var ON = !!M && !/[?&](demo|rec|alon|erev)=1\b/.test(location.search);
  var WANT = M ? decodeURIComponent(M[1] || '') : '';
  var ADM = false, PTS = [], DEC = {}, LIST = [], CUR = null, ROOT = null;
  var EDIT = false, MOB = null, INJ = false;
  var MIN = false, FLT_OPEN = false, MSG = '', MSG_BAD = false, BUSY = false, REP = {}, DEC_OK = false;
  var FLT = { mas: '', daf: '', show: 'open', kind: '' };
  try {
    var f0 = JSON.parse(localStorage.getItem('df:hkrFlt') || 'null');
    if (f0) for (var k0 in FLT) if (f0.hasOwnProperty(k0)) FLT[k0] = String(f0[k0] || '');
    MIN = localStorage.getItem('df:hkrMin') === '1';
    REP = JSON.parse(localStorage.getItem('df:hkrRep') || '{}') || {};
  } catch (e) {}
  if (FLT.show !== 'all') FLT.show = 'open';
  /* מהכרטיס "המצגת של השבוע" (8.99.901): הרשימה של הדף הזה בלבד —
     "זה מפרק לי את העבודה לחלקים קטנים". הסינון נשמר, ואפשר לשנות אותו. */
  if (ON && /[?&]hkrd=1\b/.test(location.search)) {
    var qm = /[?&]mas=([^&#]*)/.exec(location.search), qd = /[?&]daf=([^&#]*)/.exec(location.search);
    FLT.mas = qm ? decodeURIComponent(qm[1]) : '';
    FLT.daf = qd ? decodeURIComponent(qd[1]).replace(/["'׳״\s]/g, '') : '';
    FLT.show = 'open'; FLT.kind = '';
    try { localStorage.setItem('df:hkrFlt', JSON.stringify(FLT)); } catch (e) {}
  }

  function u(k, o) { return fillT((window.UI && UI[k]) || '', o || {}); }
  function $id(id) { return document.getElementById(id); }
  function gem(d) {
    var V = { 'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ל':30,'מ':40,'נ':50,'ס':60,'ע':70,'פ':80,'צ':90,'ק':100 };
    var n = 0; String(d || '').split('').forEach(function (c) { n += V[c] || 0; });
    return n;
  }
  function dafLbl(d) {
    d = dafKey(d || '');
    return d.length < 2 ? d + '׳' : d.slice(0, -1) + '״' + d.slice(-1);
  }
  function masLbl(m) {
    var t = (window.TRACKS || []).filter(function (x) { return x.id === m; })[0];
    return t ? t.masechet : m;
  }
  function masOrd(m) {
    var i = (window.TRACKS || []).map(function (x) { return x.id; }).indexOf(m);
    return i < 0 ? 99 : i;
  }
  function isDone(p) { return (DEC[p.id] || {}).st === HKR_V.done; }
  function here(p) { return p && p.mas === S.mas && dafKey(p.daf) === dafKey(S.daf); }
  function key() { return typeof cfgReadKey_ === 'function' ? cfgReadKey_() : ''; }

  /* ---------- הרשימה ---------- */
  function sortPts() {
    PTS.forEach(function (p, i) { p._i = i; });
    PTS.sort(function (a, b) {
      return (masOrd(a.mas) - masOrd(b.mas)) || (gem(a.daf) - gem(b.daf)) ||
        ((+a.n || 999) - (+b.n || 999)) || (a._i - b._i);
    });
  }
  function pass(p, ignoreShow) {
    if (FLT.mas && p.mas !== FLT.mas) return false;
    if (FLT.daf && dafKey(p.daf) !== FLT.daf) return false;
    if (FLT.kind && p.kind !== FLT.kind) return false;
    if (!ignoreShow && FLT.show === 'open' && isDone(p)) return false;
    return true;
  }
  function relist() {
    LIST = PTS.filter(function (p) { return pass(p) || (CUR && p.id === CUR.id); });
  }
  function leftN() {
    return PTS.filter(function (p) { return pass(p, true) && !isDone(p); }).length;
  }

  /* ---------- טעינה ---------- */
  function loadPts() {
    return fetch('hkr/points.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { PTS = (j && j.points) || []; sortPts(); return true; })
      .catch(function () { return false; });
  }
  function loadDec() {
    if (!ADM || !API || !key()) return Promise.resolve(false);
    return jsonp(tzpUrl_({ hkr: 'list', key: key() })).then(function (j) {
      if (!j || j.status !== 'ok') return false;
      DEC = {};
      (j.rows || []).forEach(function (r) { DEC[r[0]] = { st: r[9], reply: r[10], ed: r[11], at: r[12] }; });
      DEC_OK = true;
      return true;
    }, function () { return false; });
  }

  /* ---------- שמירה ---------- */
  function repPut(id, v) {
    if (v === ((DEC[id] || {}).reply || '')) delete REP[id]; else REP[id] = v;
    try { localStorage.setItem('df:hkrRep', JSON.stringify(REP)); } catch (e) {}
  }
  function repNow() { var t = $id('hkr-rep'); return t ? t.value : null; }
  function repDirty() {
    if (!CUR || !ADM) return false;
    var v = repNow();
    if (v === null) v = REP[CUR.id];
    return v != null && v !== ((DEC[CUR.id] || {}).reply || '');
  }
  function save(p, o) {
    var k = key();
    if (!API || !k) { say(window.NOKEY_MSG || '', true); return Promise.resolve(false); }
    var body = { hkr: 'save', key: k, id: p.id, mas: p.mas, daf: p.daf, seg: p.seg || '', n: p.n || '',
      kind: p.kind || '', src: p.src || '', file: p.file || '', text: p.text || '', at: p.at || '' };
    for (var q in o) if (o.hasOwnProperty(q)) body[q] = o[q];
    var since = new Date(Date.now() - 2 * 60000).toISOString();
    BUSY = true; say(u('hkrSaving'));
    fetch(API, { method: 'POST', mode: 'no-cors', body: JSON.stringify(body) }).catch(function () {});
    /* no-cors תמיד "מצליח" — קוראים את הלשונית עד שהשורה שם */
    var tries = 0;
    return new Promise(function (ok) {
      (function chk() {
        setTimeout(function () {
          jsonp(tzpUrl_({ hkr: 'list', key: k })).then(function (j) {
            var r = j && j.status === 'ok' && (j.rows || []).filter(function (x) { return x[0] === p.id; })[0];
            var good = r && r[12] > since &&
              (o.reply == null || String(r[10]).trim() === String(o.reply).trim()) &&
              (o.st == null || r[9] === o.st) && (o.edited == null || r[11] > since);
            if (good) {
              DEC[p.id] = { st: r[9], reply: r[10], ed: r[11], at: r[12] };
              if (o.reply != null) repPut(p.id, r[10]);
              ok(true);
            } else if (++tries < 6) chk(); else ok(false);
          }, function () { if (++tries < 6) chk(); else ok(false); });
        }, tries ? 2500 : 1500);
      })();
    }).then(function (good) {
      BUSY = false;
      say(good ? u('hkrSaved') : u('hkrFail'), !good);
      return good;
    });
  }
  function say(t, bad) {
    MSG = t || ''; MSG_BAD = !!bad;
    var m = $id('hkr-msg');
    if (m) { m.textContent = MSG; m.className = 'hkr-msg' + (MSG_BAD ? ' bad' : ''); }
  }

  /* ---------- מעבר בין נקודות ---------- */
  function urlFor(p) {
    var q = 'mas=' + encodeURIComponent(p.mas) + '&daf=' + encodeURIComponent(p.daf) +
      (p.seg ? '&seg=' + encodeURIComponent(p.seg) + '&yr=1' : '') + '&from=hkr&hkr=' + encodeURIComponent(p.id);
    return location.pathname + '?' + q;
  }
  function jump(p) {
    if (!p || !p.seg || typeof segIdx_ !== 'function') return;
    var i = segIdx_(p.seg);
    if (i < 0) return;
    YR_N = FLAT[i].n; CHAV_TAB = 'own'; QUIZ_OPEN = false;
    go(i);
    drawer(true);
  }
  /* לפני שעוזבים את הדף: מה שהוקלד בפירוש ובתגובה נשמר. */
  function flush() {
    var waits = [];
    if (CUR && repDirty()) waits.push(save(CUR, { reply: repNow() != null ? repNow() : REP[CUR.id] }));
    if (typeof ownEditDirty_ === 'function' && window.OWN_EDIT && ownEditDirty_()) {
      try { ownSaveNow_(); } catch (e) {}
      waits.push(new Promise(function (ok) {
        var t0 = Date.now();
        (function w() {
          if (!window.OWN_SAVING || Date.now() - t0 > 20000) return ok(true);
          setTimeout(w, 400);
        })();
      }));
    }
    return Promise.all(waits);
  }
  function open(p, fresh) {
    if (!p) return;
    if (!here(p)) {
      say(u('hkrMoving'));
      flush().then(function () { location.href = urlFor(p); });
      return;
    }
    var same = CUR && CUR.id === p.id;
    if (!same) editEnd();
    if (!same && CUR && repDirty()) save(CUR, { reply: REP[CUR.id] != null ? REP[CUR.id] : repNow() });
    CUR = p;
    if (!same) say('');
    relist();
    try { history.replaceState(null, '', urlFor(p)); } catch (e) {}
    if (fresh !== false) jump(p);
    paint();
  }
  function step(d) {
    if (!LIST.length) return;
    var i = CUR ? LIST.map(function (x) { return x.id; }).indexOf(CUR.id) : -1;
    var j = i + d;
    if (j < 0 || j >= LIST.length) return;
    open(LIST[j]);
  }

  /* ---------- הציור ---------- */
  /* בתצוגה בלבד: בלי מזהי הקטעים שהכותבים שמים בתחילת הנקודה (@zabcd, (zabcd)) — הנקודה עצמה
     כבר פתוחה על הקטע שלה. הטקסט שבקובץ ובלשונית לא משתנה. */
  function clean(t) {
    t = String(t || '');
    t = t.replace(/\s*\((?:@?[a-z0-9]{5}(?:\s*,\s*)?)+\)/g, '');
    t = t.replace(/@[a-z0-9]{5}(?:\s*[\/,]\s*@[a-z0-9]{5})*/g, '');
    t = t.replace(/^[a-z0-9]{5}\s+(?=\()/, '').replace(/^[a-z0-9]{5}\s*:\s*/, '');
    t = t.replace(/^\s*\((קטע[^)]*)\)/, '$1').replace(/^[\s:·,\-]+/, '');
    return t.replace(/\s{2,}/g, ' ').trim();
  }
  function esc2(t) { return esc(clean(t)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function opts(list, cur) {
    return list.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('');
  }
  function fltHtml() {
    var mas = [], dafs = [], seen = {};
    PTS.forEach(function (p) {
      if (!seen['m' + p.mas]) { seen['m' + p.mas] = 1; mas.push([p.mas, masLbl(p.mas)]); }
      var dk = dafKey(p.daf);
      if ((!FLT.mas || p.mas === FLT.mas) && !seen['d' + dk]) { seen['d' + dk] = 1; dafs.push([dk, dafLbl(dk)]); }
    });
    dafs.sort(function (a, b) { return gem(a[0]) - gem(b[0]); });
    return '<div class="hkr-fl">' +
      '<label>' + esc(u('hkrFltMas')) + '<select id="hkr-fm">' + opts([['', u('hkrFltAll')]].concat(mas), FLT.mas) + '</select></label>' +
      '<label>' + esc(u('hkrFltDaf')) + '<select id="hkr-fd">' + opts([['', u('hkrFltAll')]].concat(dafs), FLT.daf) + '</select></label>' +
      '<label>' + esc(u('hkrFltKind')) + '<select id="hkr-fk">' + opts([['', u('hkrFltAll')], [HKR_V.pt, u('hkrKindOpen')],
        [HKR_V.soft, u('hkrKindSoft')]], FLT.kind) + '</select></label>' +
      '<label>' + esc(u('hkrFltShow')) + '<select id="hkr-fs">' + opts([['open', u('hkrShowOpen')], ['all', u('hkrShowAll')]], FLT.show) + '</select></label>' +
      '</div>';
  }
  function paint() {
    if (!ROOT) return;
    var keepRep = repNow();
    if (CUR && keepRep !== null && ADM) repPut(CUR.id, keepRep);
    var i = CUR ? LIST.map(function (x) { return x.id; }).indexOf(CUR.id) : -1;
    var d = CUR ? DEC[CUR.id] || {} : {}, done = CUR && isDone(CUR);
    var where = CUR ? masLbl(CUR.mas) + ' ' + dafLbl(CUR.daf) + (CUR.n ? ' · ' + u('hkrSeg', { n: CUR.n }) : '') : '';
    var h = '<div class="hkr-hd">' +
      '<b class="hkr-t">' + esc(u('hkrTitle')) + '</b>' +
      '<button type="button" class="hkr-nav" id="hkr-prev" aria-label="' + esc(u('hkrPrev')) + '"' + (i > 0 ? '' : ' disabled') + '>›</button>' +
      '<span class="hkr-pos">' + (LIST.length ? esc(u('hkrPos', { i: i + 1, n: LIST.length })) : '') + '</span>' +
      '<button type="button" class="hkr-nav" id="hkr-next" aria-label="' + esc(u('hkrNext')) + '"' + (i >= 0 && i < LIST.length - 1 ? '' : ' disabled') + '>‹</button>' +
      (where ? '<button type="button" class="hkr-where" id="hkr-where" title="' + esc(u('hkrBackSeg')) + '">' + esc(where) + '</button>' : '') +
      '<span class="sp"></span>' +
      (DEC_OK || !ADM ? '<span class="hkr-left">' + esc(u('hkrLeft', { n: leftN() })) + '</span>' : '') +
      '<button type="button" class="hkr-ic' + (FLT_OPEN ? ' on' : '') + '" id="hkr-flt">' + esc(u('hkrFlt')) + '</button>' +
      (CUR && CUR.seg ? '' : '<button type="button" class="hkr-ic" id="hkr-min" aria-label="' + esc(u(MIN ? 'hkrOpenP' : 'hkrMinP')) + '">' + (MIN ? '▾' : '▴') + '</button>') +
      '</div>';
    if (FLT_OPEN) h += fltHtml();
    /* נקודה עם קטע (8.99.902, אחיאסף 26.12): ההערה והתגובה מתחת לפירוש לנוער,
       בתצוגת הלמידה (inject). למעלה — רק השורה הזו. בלי קטע — כמו קודם, כאן. */
    if (!MIN && !(CUR && CUR.seg)) h += '<div class="hkr-bd">' + bodyHtml() + '</div>';
    ROOT.innerHTML = h;
    ROOT.classList.toggle('min', MIN);
    inject();
    bind();
  }
  /* גוף הנקודה: מי כתב, ההערה, והתגובה עם הכפתורים */
  function bodyHtml() {
    var h = '';
    var d = CUR ? DEC[CUR.id] || {} : {}, done = CUR && isDone(CUR);
    if (!CUR) return '<p class="hkr-none">' + esc(u(PTS.length ? 'hkrNone' : 'hkrNoPts')) + '</p>';
    h += '<div class="hkr-meta"><span class="hkr-kind' + (CUR.kind === HKR_V.soft ? ' soft' : '') + '">' +
      esc(CUR.kind === HKR_V.soft ? u('hkrKindSoft') : u('hkrKindOpen')) + '</span>' +
      '<span>' + esc(u(CUR.src === HKR_V.lamdan ? 'hkrByLamdan' : 'hkrByWriter')) + '</span>' +
      (done ? '<span class="hkr-ok">' + esc(u('hkrDoneLbl')) + '</span>' : '') +
      (d.ed ? '<span class="hkr-ed">' + esc(u('hkrEdLbl')) + '</span>' : '') + '</div>' +
      '<div class="hkr-txt">' + esc2(CUR.text) + '</div>';
    if (ADM) {
      var rv = REP[CUR.id] != null ? REP[CUR.id] : (d.reply || '');
      h += '<textarea id="hkr-rep" rows="3" placeholder="' + esc(u('hkrRepPh')) + '">' + esc(rv) + '</textarea>' +
        '<div class="hkr-act">' +
        '<button type="button" class="hkr-b p" id="hkr-save">' + esc(u('hkrSave')) + '</button>' +
        '<button type="button" class="hkr-b' + (done ? ' on' : '') + '" id="hkr-done">' + esc(u(done ? 'hkrUndo' : 'hkrDone')) + '</button>' +
        (CUR.seg ? '<button type="button" class="hkr-b' + (EDIT ? ' on' : '') + '" id="hkr-ed">' + esc(u(EDIT ? 'hkrEditDone' : 'hkrEdit')) + '</button>' : '') +
        '<span class="hkr-msg' + (MSG_BAD ? ' bad' : '') + '" id="hkr-msg">' + esc(MSG) + '</span></div>';
    } else {
      h += '<p class="hkr-ro">' + esc(u('hkrRo')) + '</p>';
    }
    return h;
  }
  /* מתחת לפירוש לנוער, במגירה — רק כשהיא פתוחה על הקטע של הנקודה. בתוך .chb,
     ולכן הגודל שנבחר בא/א+ חל גם כאן. */
  function inject() {
    var box = $id('chb'), old = $id('hkr-in');
    var want = !!(box && CUR && CUR.seg && CHAV_TAB === 'own' && !QUIZ_OPEN &&
      typeof segIdx_ === 'function' && segIdx_(CUR.seg) === IDX);
    if (!want) { if (old) old.parentNode.removeChild(old); return; }
    INJ = true;
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.id = 'hkr-in'; el.className = 'hkr-in';
    el.innerHTML = bodyHtml();
    var qz = $id('qz-below');
    if (qz && qz.parentNode && box.contains(qz)) qz.parentNode.insertBefore(el, qz);
    else box.appendChild(el);
    INJ = false;
    bind();
  }
  function bind() {
    var b;
    if ((b = $id('hkr-prev'))) b.onclick = function () { step(-1); };
    if ((b = $id('hkr-next'))) b.onclick = function () { step(1); };
    if ((b = $id('hkr-where'))) b.onclick = function () { if (CUR) jump(CUR); };
    if ((b = $id('hkr-min'))) b.onclick = function () {
      MIN = !MIN;
      try { localStorage.setItem('df:hkrMin', MIN ? '1' : '0'); } catch (e) {}
      paint();
    };
    if ((b = $id('hkr-flt'))) b.onclick = function () { FLT_OPEN = !FLT_OPEN; paint(); };
    var fl = function (id, k) {
      var s = $id(id);
      if (!s) return;
      s.onchange = function () {
        FLT[k] = s.value;
        if (k === 'mas') FLT.daf = '';
        try { localStorage.setItem('df:hkrFlt', JSON.stringify(FLT)); } catch (e) {}
        relist();
        /* הנקודה שעל המסך כבר לא ברשימה — לראשונה שכן */
        var keep = CUR && pass(CUR);
        LIST = PTS.filter(function (p) { return pass(p); });
        if (!keep) { if (LIST.length) open(LIST[0]); else { CUR = null; paint(); } }
        else { relist(); paint(); }
      };
    };
    fl('hkr-fm', 'mas'); fl('hkr-fd', 'daf'); fl('hkr-fk', 'kind'); fl('hkr-fs', 'show');
    var ta = $id('hkr-rep');
    if (ta) ta.oninput = function () { if (CUR) repPut(CUR.id, ta.value); };
    if ((b = $id('hkr-save'))) b.onclick = function () {
      if (!CUR || BUSY) return;
      var p = CUR;
      save(p, { reply: repNow() || '' }).then(function () { if (CUR === p) paint(); });
    };
    if ((b = $id('hkr-done'))) b.onclick = function () {
      if (!CUR || BUSY) return;
      var p = CUR, o = { st: isDone(p) ? HKR_V.open : HKR_V.done };
      if (repDirty()) o.reply = repNow() || '';
      save(p, o).then(function (good) {
        paint();
        /* הוכרע — הלאה לנקודה הבאה שעוד פתוחה */
        if (good && o.st === HKR_V.done && FLT.show === 'open') {
          var nx = LIST.filter(function (x, k) { return k > LIST.indexOf(p) && !isDone(x); })[0];
          relist();
          if (nx) setTimeout(function () { open(nx); }, 600);
        }
      });
    };
    if ((b = $id('hkr-ed'))) b.onclick = function () {
      if (!CUR) return;
      if (!EDIT) {
        EDIT = true;
        if (segIdx_(CUR.seg) !== IDX) jump(CUR); else { CHAV_TAB = 'own'; paintChavArea(); }
        var c = $id('chb');
        if (c) try { c.scrollTop = 0; } catch (e) {}
        return;
      }
      /* סיום עריכה — מה שהוקלד נשמר, וחוזרים לתצוגת הלמידה */
      editEnd(function () { paintChavArea(); });
    };
  }
  function editEnd(then) {
    if (!EDIT) { if (then) then(); return; }
    var dirty = typeof ownEditDirty_ === 'function' && window.OWN_EDIT && ownEditDirty_();
    if (dirty) { try { ownSaveNow_(); } catch (e) {} }
    EDIT = false;
    if (!then) return;
    var t0 = Date.now();
    (function w() {
      if (dirty && window.OWN_SAVING && Date.now() - t0 < 20000) return setTimeout(w, 300);
      then();
    })();
  }

  /* ---------- כניסה ---------- */
  function init() {
    if (!ON || ROOT) return;
    ADM = isAdminView();
    document.body.classList.add('hkr-on');
    ROOT = document.createElement('div');
    ROOT.className = 'hkr'; ROOT.id = 'hkr';
    ROOT.setAttribute('role', 'region');
    ROOT.setAttribute('aria-label', u('hkrTitle'));
    document.body.insertBefore(ROOT, document.querySelector('main'));
    ROOT.innerHTML = '<div class="hkr-hd"><b class="hkr-t">' + esc(u('hkrTitle')) + '</b><span class="hkr-pos">' + esc(u('hkrLoading')) + '</span></div>';
    /* יציאה — לניהול, ללשונית "הדף" */
    var bk = $id('back');
    if (bk && ADM) {
      bk.href = '/#admin';
      bk.onclick = function () {
        try { localStorage.setItem('df:admGo', JSON.stringify({ sub: 'hkr' })); } catch (e) {}
      };
    }
    /* שמירה מוצלחת של הפירוש בזמן שנקודה על המסך — נרשמת בשורה שלה */
    if (ADM && typeof window.ownMsg === 'function') {
      var om = window.ownMsg;
      window.ownMsg = function (cls, txt) {
        om(cls, txt);
        if (cls !== 'ok' || !CUR) return;
        var v = typeof vOfN_ === 'function' ? vOfN_(window.OWN_EDIT_N) : null;
        /* קטע לפי מזהה, או לפי מספר (נקודות שבאו בלי מזהה — segIdx_ מכיר גם מספר) */
        var ei = -1;
        for (var k = 0; k < FLAT.length; k++) if (FLAT[k].n === window.OWN_EDIT_N) { ei = k; break; }
        if (CUR.seg && v && v.id && v.id !== CUR.seg && !(ei >= 0 && segIdx_(CUR.seg) === ei)) return;
        var p = CUR;
        save(p, { edited: '1' }).then(function () { if (CUR === p) paint(); });
      };
    }
    /* ברירת המחדל — הפירוש כמו בלמידה (גדול, עם האיורים); העורך רק אחרי "עריכה" */
    if (ADM && typeof window.paintOwn === 'function') {
      var po = window.paintOwn;
      window.paintOwn = function () {
        var st = FLAT[IDX];
        if (!EDIT && st && typeof paintOwnRead_ === 'function') {
          if (window.OWN_EDIT && window.OWN_EDIT_N !== st.n && ownEditDirty_()) ownSaveAll(window.OWN_EDIT_N, true);
          paintOwnRead_(st.n);
        } else po.apply(this, arguments);
        inject();
      };
    } else if (typeof window.paintOwnRead_ === 'function') {
      var pr = window.paintOwnRead_;
      window.paintOwnRead_ = function () { pr.apply(this, arguments); inject(); };
    }
    /* מה שמצייר את המגירה מחדש (חידה, הקלטה, איור) — ההערה חוזרת למקומה */
    var chb = $id('chb');
    if (chb && window.MutationObserver) {
      MOB = new MutationObserver(function () {
        if (INJ || $id('hkr-in') || !CUR || !CUR.seg) return;
        if (CHAV_TAB === 'own' && segIdx_(CUR.seg) === IDX) inject();
      });
      MOB.observe(chb, { childList: true });
    }
    window.addEventListener('beforeunload', function (e) {
      if (repDirty() && !BUSY) { e.preventDefault(); e.returnValue = ''; }
    });
    Promise.all([loadPts(), loadDec()]).then(function () {
      relist();
      LIST = PTS.filter(function (p) { return pass(p); });
      /* "first" (מהניהול) — הפתוחה הראשונה בדף שעל המסך, ואם אין בו — הראשונה ברשימה */
      var p = PTS.filter(function (x) { return x.id === WANT; })[0] ||
        LIST.filter(function (x) { return here(x); })[0] || LIST[0] || null;
      CUR = p;
      relist();
      if (p && !here(p)) { location.replace(urlFor(p)); return; }
      paint();
      if (READY && p) open(p, !SEG_Q || SEG_Q !== p.seg);
    });
  }
  var READY = false;
  /* הדף מוכן (אחרי הקפיצה לקטע מהכתובת) */
  function ready() {
    READY = true;
    if (CUR && ROOT) open(CUR, !SEG_Q || SEG_Q !== CUR.seg);
  }
  return { on: ON, init: init, ready: ready };
})();
