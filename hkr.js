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
     לקטע, בלי טעינה.
   · מ-8.99.938 (אחיאסף 28.12): אין פס למעלה. בכל קטע מחכה במגירה חלונית
     הערה — הנקודה של הקטע, ואם אין — הערה חופשית ("הערה על קטע"). החיצים
     שבסרגל הכפתורים עוברים רק בין הנקודות; הניווט הרגיל של הדף — בין כל
     הקטעים. האיורים בפירוש כמו אצל התלמיד (hkrRd_ ב-learn.html). */
var HKR = (function () {
  var M = /[?&]hkr=([^&#]*)/.exec(location.search);
  /* ברירת המחדל במכשיר ניהול (8.99.959, אחיאסף 1.1: "אני רוצה... להפוך את זה לברירת
     מחדל, לבטל את המצב העריכה הישן. ככה שכל פעם שאני נכנס בניהול, אני רואה את מצב העריכה החדש.
     אלא אם כן... אני נכנס כתלמיד") — בלי hkr בכתובת, במכשיר ניהול (isAdminView, שכבר לא חל
     ב"המסך שלי כתלמיד"), זה מצב הכרעה על הקטע שעל המסך. העורך הישן שנפתח מיד במגירה — רק
     דרך "✎ עריכת הפירוש". */
  var AUTO = !M && typeof isAdminView === 'function' && isAdminView();
  var ON = (!!M || AUTO) && !/[?&](demo|rec|alon|erev|embed)=1\b/.test(location.search);
  var WANT = M ? decodeURIComponent(M[1] || '') : (AUTO ? 's' : '');
  var ADM = false, PTS = [], DEC = {}, LIST = [], CUR = null, LOADED = false, LAST_IDX = -1;
  var EDIT = false, EDIT_N = null, MOB = null, INJ = false;
  var FLT_OPEN = false, MSG = '', MSG_BAD = false, BUSY = false, REP = {}, REPM = {}, DEC_OK = false;
  var FLT = { mas: '', daf: '', show: 'open', kind: '' };
  try {
    var f0 = JSON.parse(localStorage.getItem('df:hkrFlt') || 'null');
    if (f0) for (var k0 in FLT) if (f0.hasOwnProperty(k0)) FLT[k0] = String(f0[k0] || '');
    REP = JSON.parse(localStorage.getItem('df:hkrRep') || '{}') || {};
    REPM = JSON.parse(localStorage.getItem('df:hkrRepM') || '{}') || {};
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
  /* המקום של נקודה בדף שעל המסך (מספר הצעד ב-FLAT), או -1 */
  function segAt(p) {
    if (!p || !p.seg || !here(p) || typeof segIdx_ !== 'function' || !FLAT.length) return -1;
    return segIdx_(p.seg);
  }
  /* הנקודה שייכת לקטע שעל המסך (גם קטע שמתפרס על כמה צעדים) */
  function sameSeg(p, idx) {
    var i = segAt(p);
    return i >= 0 && !!FLAT[i] && !!FLAT[idx] && FLAT[i].n === FLAT[idx].n;
  }
  /* בדף שעל המסך — לפי סדר הקטעים (נקודה בלי קטע — בסוף); בדף אחר — לפי מספר הקטע שבנקודה */
  function posAt(p) { var i = segAt(p); return i >= 0 ? i : 99999; }
  function sortPts() {
    PTS.forEach(function (p, i) { if (p._i == null) p._i = i; p._o = here(p) && FLAT.length ? posAt(p) : (+p.n || 999); });
    PTS.sort(function (a, b) {
      return (masOrd(a.mas) - masOrd(b.mas)) || (gem(a.daf) - gem(b.daf)) ||
        (a._o - b._o) || (a._i - b._i);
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
    sortPts();
    LIST = PTS.filter(function (p) { return pass(p) || (CUR && p.id === CUR.id); });
  }
  function leftN() {
    return PTS.filter(function (p) { return pass(p, true) && !isDone(p); }).length;
  }
  function allN() {
    return PTS.filter(function (p) { return pass(p, true); }).length;
  }
  /* ---------- הערה חופשית (8.99.938, אחיאסף 28.12) ----------
     "גם שאר הקטעים שאין לך שאלות עליהם, יהיה לי שם את החלונית". קטע בלי
     נקודה — "נקודה" בלי הערה של כותב, שהמזהה שלה קבוע לפי הקטע (אותו
     תבנית מזהה שהשרת מקבל). נשמרת באותה לשונית, בסוג "הערה על קטע". */
  function h6(t) {
    var h = 5381;
    for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return ('000000' + (h >>> 0).toString(16)).slice(-6);
  }
  function freeFor(idx) {
    var st = FLAT[idx];
    if (!st) return null;
    var sid = st.id || String(st.n);
    var id = (String(S.mas || '').replace(/[^a-z]/g, '') || 'daf').slice(0, 12) + Math.min(999, gem(dafKey(S.daf)) || 0) +
      '-' + h6('seg|' + sid);
    return { id: id, mas: S.mas, daf: dafKey(S.daf), seg: sid, n: '', kind: HKR_V.free, src: '', file: '', text: '',
      at: new Date().toISOString().slice(0, 10), free: true };
  }
  /* הקטע שעל המסך קובע מה במגירה: הנקודה שלו (הפתוחה קודם), ואם אין — הערה חופשית.
     נקודה בלי קטע שנפתחה בחיצים — נשארת עד שעוברים קטע. */
  function sync() {
    if (!FLAT[IDX] || (IDX === LAST_IDX && CUR)) return;
    LAST_IDX = IDX;
    if (CUR && !CUR.free && sameSeg(CUR, IDX)) return;
    var old = CUR;
    var mine = PTS.filter(function (p) { return sameSeg(p, IDX); });
    CUR = mine.filter(function (p) { return !isDone(p); })[0] || mine[0] || freeFor(IDX);
    if (old && old.id !== (CUR && CUR.id)) { editEnd(); say(''); }
    relist();
    try { if (CUR) history.replaceState(null, '', urlFor(CUR)); } catch (e) {}
  }
  /* הנקודה הבאה/הקודמת — מהנקודה שעל המסך, ואם עברו קטע בניווט הרגיל — מהקטע שעל המסך */
  function target(d) {
    if (!LIST.length) return null;
    var ids = LIST.map(function (x) { return x.id; });
    var i = CUR && !CUR.free ? ids.indexOf(CUR.id) : -1;
    if (i >= 0) return LIST[i + d] || null;
    var cm = masOrd(S.mas), cd = gem(dafKey(S.daf)), hit = null;
    LIST.forEach(function (p) {
      var c = (masOrd(p.mas) - cm) || (gem(p.daf) - cd);
      var after = c > 0 || (c === 0 && posAt(p) > IDX);
      var before = c < 0 || (c === 0 && posAt(p) < IDX);
      if (d > 0 && after && !hit) hit = p;
      if (d < 0 && before) hit = p;
    });
    return hit;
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
      (j.rows || []).forEach(function (r) { DEC[r[0]] = { st: r[9], reply: r[10], ed: r[11], at: r[12], tp: r[13] || '', tpo: r[15] || '' }; });
      DEC_OK = true;
      Object.keys(REP).forEach(function (id) { if (REP[id] === ((DEC[id] || {}).reply || '')) repPut(id, REP[id]); });
      return true;
    }, function () { return false; });
  }

  /* ---------- שמירה ---------- */
  /* כל הקלדה נשמרת במכשיר (REP), עם פרטי הנקודה (REPM) כדי שאפשר יהיה להעלות אותה גם מדף
     אחר. לגיליון — בכפתור אחד לכולן, או לבד כשיוצאים מהדף (8.99.963, אחיאסף 1.1: "כמו בפירוש
     לנוער... מסמן לי למעלה קטעים 4, 5, 6 לא נשמרו, ואז יש לי כפתור אחד שמעלה לי את הכל"). */
  function repPut(id, v, p) {
    if (v === ((DEC[id] || {}).reply || '')) { delete REP[id]; delete REPM[id]; }
    else {
      REP[id] = v;
      if (p && p.id === id) REPM[id] = { id: id, mas: p.mas, daf: p.daf, seg: p.seg || '', n: p.n || '', kind: p.kind || '',
        src: p.src || '', file: p.file || '', text: p.text || '', at: p.at || '', free: !!p.free };
    }
    try {
      localStorage.setItem('df:hkrRep', JSON.stringify(REP));
      localStorage.setItem('df:hkrRepM', JSON.stringify(REPM));
    } catch (e) {}
  }
  function pOf(id) {
    return PTS.filter(function (x) { return x.id === id; })[0] || REPM[id] || null;
  }
  /* מה שעוד לא הגיע לגיליון — רק אחרי שהלשונית נקראה, אחרת הכול נראה "לא שמור" */
  function unsaved() {
    if (!DEC_OK) return [];
    return Object.keys(REP).filter(function (id) {
      return REP[id] !== ((DEC[id] || {}).reply || '') && !!pOf(id);
    });
  }
  function segNo(p) {
    if (p && here(p) && p.seg && typeof segIdx_ === 'function') {
      var i = segIdx_(p.seg);
      if (i >= 0 && FLAT[i]) return String(FLAT[i].n);
    }
    return p ? dafLbl(p.daf) : '';
  }
  /* הבקשות יוצאות יחד; אחר כך קריאה אחת של הלשונית בודקת את כולן */
  function postOne(p, reply, keep) {
    var body = { hkr: 'save', key: key(), id: p.id, mas: p.mas, daf: p.daf, seg: p.seg || '', n: p.n || '',
      kind: p.kind || '', src: p.src || '', file: p.file || '', text: p.text || '', at: p.at || '', reply: reply };
    try { fetch(API, { method: 'POST', mode: 'no-cors', keepalive: !!keep, body: JSON.stringify(body) }).catch(function () {}); } catch (e) {}
  }
  function saveAll() {
    var ids = unsaved();
    if (!ids.length || BUSY) return Promise.resolve(true);
    if (!API || !key()) { say(window.NOKEY_MSG || '', true); return Promise.resolve(false); }
    var want = {};
    ids.forEach(function (id) { want[id] = REP[id]; postOne(pOf(id), REP[id]); });
    BUSY = true; say(u('hkrSaving'));
    var tries = 0;
    return new Promise(function (ok) {
      (function chk() {
        setTimeout(function () {
          jsonp(tzpUrl_({ hkr: 'list', key: key() })).then(function (j) {
            if (j && j.status === 'ok') (j.rows || []).forEach(function (r) {
              DEC[r[0]] = { st: r[9], reply: r[10], ed: r[11], at: r[12], tp: r[13] || '', tpo: r[15] || '' };
            });
            var left = Object.keys(want).filter(function (id) {
              return String((DEC[id] || {}).reply || '').trim() !== String(want[id]).trim();
            });
            Object.keys(want).forEach(function (id) { if (left.indexOf(id) < 0 && REP[id] === want[id]) repPut(id, DEC[id].reply); });
            if (!left.length) ok(true); else if (++tries < 6) chk(); else ok(false);
          }, function () { if (++tries < 6) chk(); else ok(false); });
        }, tries ? 2500 : 2000);
      })();
    }).then(function (good) {
      BUSY = false;
      say(good ? u('hkrSaved') : u('hkrFail'), !good);
      paint();
      return good;
    });
  }
  /* הפס בראש המגירה: אילו קטעים עוד לא הועלו, וכפתור אחד לכולם */
  function unsvHtml() {
    var ids = unsaved();
    if (!ids.length) return '';
    var ns = ids.map(function (id) { return segNo(pOf(id)); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    return '<div class="hkr-unsv" id="hkr-unsv"><span>' + esc(fillT(u('hkrUnsv'), { list: ns.join(', ') })) + '</span>' +
      '<button type="button" class="hkr-b p" id="hkr-upall">' + esc(u('hkrUpAll')) + '</button></div>';
  }
  function unsvPaint() {
    var box = $id('chb'), old = $id('hkr-unsv');
    var h = ADM && LOADED && box && CHAV_TAB === 'own' && !QUIZ_OPEN ? unsvHtml() : '';
    if (!h) { if (old) old.parentNode.removeChild(old); return; }
    var d = document.createElement('div'); d.innerHTML = h; d = d.firstChild;
    if (old) old.parentNode.replaceChild(d, old);
    else { var top = $id('hkr-edtop'); box.insertBefore(d, top ? top.nextSibling : box.firstChild); }
    d.querySelector('#hkr-upall').onclick = function () { saveAll(); };
  }
  function dirtyOf(p) {
    return !!p && ADM && REP[p.id] != null && REP[p.id] !== ((DEC[p.id] || {}).reply || '');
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
              DEC[p.id] = { st: r[9], reply: r[10], ed: r[11], at: r[12], tp: r[13] || '', tpo: r[15] || '' };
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
      (p.seg ? '&seg=' + encodeURIComponent(p.seg) + '&yr=1' : '') + '&from=hkr&hkr=' + encodeURIComponent(p.free ? 's' : p.id);
    return location.pathname + '?' + q;
  }
  function jump(p) {
    CHAV_TAB = 'own'; QUIZ_OPEN = false;
    var i = p && p.seg && typeof segIdx_ === 'function' ? segIdx_(p.seg) : -1;
    if (i >= 0) { YR_N = FLAT[i].n; LAST_IDX = i; go(i); }
    else LAST_IDX = IDX;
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
    if (!same && dirtyOf(CUR)) save(CUR, { reply: REP[CUR.id] });
    CUR = p;
    if (!same) say('');
    relist();
    try { history.replaceState(null, '', urlFor(p)); } catch (e) {}
    if (fresh !== false) jump(p);
    else {
      LAST_IDX = IDX;
      if (!document.body.classList.contains('chav-on')) { CHAV_TAB = 'own'; QUIZ_OPEN = false; drawer(true); }
    }
    paint();
  }
  function step(d) { open(target(d)); }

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
  function paint() { inject(); }
  /* החיצים — SVG ולא תווים: › ו-‹ מתהפכים מעצמם בעברית (8.99.938, "האחורה נראה חץ שמאלה").
     אחורה — מימין, חץ ימינה; קדימה — משמאל, חץ שמאלה. */
  var SVG_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var SVG_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var SVG_F = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  /* הניווט בין הנקודות, בסרגל הכפתורים שמתחת לפירוש: אחורה · מד "כמה נשארו" · קדימה · סינון */
  function navHtml() {
    var pv = target(-1), nx = target(1);
    var h = '<span class="hkr-nv">' +
      '<button type="button" class="hkr-ar" id="hkr-prev" aria-label="' + esc(u('hkrPrev')) + '"' + (pv ? '' : ' disabled') + '>' + SVG_R + '</button>';
    if (DEC_OK || !ADM) {
      var all = allN(), left = leftN(), pc = all ? Math.round((all - left) * 100 / all) : 100;
      var t = esc(u('hkrLeft', { n: left }));
      h += '<span class="hkr-mt" role="img" title="' + t + '" aria-label="' + t + '"><b>' + left + '</b>' +
        '<span class="hkr-mtb"><i style="width:' + pc + '%"></i></span></span>';
    }
    h += '<button type="button" class="hkr-ar" id="hkr-next" aria-label="' + esc(u('hkrNext')) + '"' + (nx ? '' : ' disabled') + '>' + SVG_L + '</button>' +
      '<button type="button" class="hkr-fb' + (FLT_OPEN ? ' on' : '') + '" id="hkr-flt" aria-label="' + esc(u('hkrFlt')) + '" title="' + esc(u('hkrFlt')) + '">' + SVG_F + '</button>' +
      '</span>';
    return h;
  }
  /* "טיפלתי" (8.99.949, אחיאסף 29.12): "אם טיפלת בהערה תמחק את ההערה שלי... אתה יכול להגיב
     בתוך הקטע... לשמור לי על ההקשר". עמודת "טיפול" בלשונית "הכרעות": מה עשיתי, ו"ההערה שטופלה"
     — ההערה שלו כמו שהייתה (נפתחת בלחיצה; או אחרי השורה "=== ההערה שלך ===" בתוך "טיפול"). כל מה שטופל בקטע שעל המסך. */
  var TP_MARK = /\n*=== ההערה שלך ===\n*/;
  function tpList() {
    var out = [], seen = {};
    var add = function (id) {
      var v = id && (DEC[id] || {}).tp;
      if (!v || seen[id]) return;
      seen[id] = 1; out.push([v, DEC[id].tpo || '']);
    };
    PTS.forEach(function (p) { if (sameSeg(p, IDX)) add(p.id); });
    var fr = freeFor(IDX); if (fr) add(fr.id);
    if (CUR) add(CUR.id);
    return out;
  }
  function tpHtml() {
    return tpList().map(function (x) {
      var parts = String(x[0]).split(TP_MARK), main = parts[0],
        orig = [x[1], parts.slice(1).join('\n')].filter(function (s) { return s && String(s).trim(); }).join('\n\n').trim();
      return '<div class="hkr-tp"><div class="hkr-tp-h">' + esc(u('hkrTpLbl')) + '</div>' +
        '<div class="hkr-tp-t">' + esc(main.trim()).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>') + '</div>' +
        (orig ? '<details class="hkr-tp-o"><summary>' + esc(u('hkrTpOrig')) + '</summary><div>' + esc(orig) + '</div></details>' : '') +
        '</div>';
    }).join('');
  }
  /* גוף המגירה: הנקודה (מי כתב, ההערה) או הערה חופשית, התגובה, והסרגל */
  function bodyHtml() {
    var h = '';
    var d = CUR ? DEC[CUR.id] || {} : {}, done = CUR && !CUR.free && isDone(CUR);
    if (CUR && !CUR.free) {
      h += '<div class="hkr-meta"><span class="hkr-kind' + (CUR.kind === HKR_V.soft ? ' soft' : '') + '">' +
        esc(CUR.kind === HKR_V.soft ? u('hkrKindSoft') : u('hkrKindOpen')) + '</span>' +
        '<span>' + esc(u(CUR.src === HKR_V.lamdan ? 'hkrByLamdan' : 'hkrByWriter')) + '</span>' +
        (done ? '<span class="hkr-ok">' + esc(u('hkrDoneLbl')) + '</span>' : '') +
        (d.ed ? '<span class="hkr-ed">' + esc(u('hkrEdLbl')) + '</span>' : '') + '</div>' +
        '<div class="hkr-txt">' + esc2(CUR.text) + '</div>';
    }
    if (ADM) h += tpHtml();
    if (CUR && ADM) {
      var rv = REP[CUR.id] != null ? REP[CUR.id] : (d.reply || '');
      h += '<textarea id="hkr-rep" rows="3" placeholder="' + esc(u(CUR.free ? 'hkrFreePh' : 'hkrRepPh')) + '">' + esc(rv) + '</textarea>';
    } else if (CUR && !CUR.free) {
      h += '<p class="hkr-ro">' + esc(u('hkrRo')) + '</p>';
    }
    if (FLT_OPEN) h += fltHtml();
    h += '<div class="hkr-act">';
    if (CUR && ADM) {
      h += '<button type="button" class="hkr-b p" id="hkr-save">' + esc(u(CUR.free ? 'hkrFreeSave' : 'hkrSave')) + '</button>' +
        (CUR.free ? '' : '<button type="button" class="hkr-b' + (done ? ' on' : '') + '" id="hkr-done">' + esc(u(done ? 'hkrUndo' : 'hkrDone')) + '</button>') +
        (CUR.seg ? '<button type="button" class="hkr-b' + (EDIT ? ' on' : '') + '" id="hkr-ed">' + esc(u(EDIT ? 'hkrEditDone' : 'hkrEdit')) + '</button>' : '');
    }
    h += navHtml() + '</div>' +
      '<div class="hkr-msg' + (MSG_BAD ? ' bad' : '') + '" id="hkr-msg">' + esc(MSG) + '</div>';
    return h;
  }
  /* מתחת לפירוש לנוער, במגירה — בכל קטע (8.99.938). בתוך .chb, ולכן הגודל
     שנבחר בא/א+ חל גם כאן. */
  function inject() {
    var box = $id('chb'), old = $id('hkr-in');
    var want = !!(LOADED && box && FLAT[IDX] && CHAV_TAB === 'own' && !QUIZ_OPEN);
    if (!want) { if (old) old.parentNode.removeChild(old); return; }
    if (old && CUR && ADM) { var tv = repNow(); if (tv !== null) repPut(CUR.id, tv, CUR); }
    sync();
    INJ = true;
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.id = 'hkr-in'; el.className = 'hkr-in';
    el.innerHTML = bodyHtml();
    var qz = $id('qz-below');
    if (qz && qz.parentNode && box.contains(qz)) qz.parentNode.insertBefore(el, qz);
    else box.appendChild(el);
    bind();
    unsvPaint();
    INJ = false;
  }
  function bind() {
    var b;
    if ((b = $id('hkr-prev'))) b.onclick = function () { step(-1); };
    if ((b = $id('hkr-next'))) b.onclick = function () { step(1); };
    if ((b = $id('hkr-flt'))) b.onclick = function () { FLT_OPEN = !FLT_OPEN; paint(); };
    var fl = function (id, k) {
      var s = $id(id);
      if (!s) return;
      s.onchange = function () {
        FLT[k] = s.value;
        if (k === 'mas') FLT.daf = '';
        try { localStorage.setItem('df:hkrFlt', JSON.stringify(FLT)); } catch (e) {}
        relist();
        paint();
      };
    };
    fl('hkr-fm', 'mas'); fl('hkr-fd', 'daf'); fl('hkr-fk', 'kind'); fl('hkr-fs', 'show');
    var ta = $id('hkr-rep');
    if (ta) ta.oninput = function () { if (CUR) { repPut(CUR.id, ta.value, CUR); unsvPaint(); } };
    if ((b = $id('hkr-save'))) b.onclick = function () {
      if (!CUR || BUSY) return;
      var p = CUR;
      save(p, { reply: repNow() || '' }).then(function () { if (CUR === p) paint(); });
    };
    if ((b = $id('hkr-done'))) b.onclick = function () {
      if (!CUR || CUR.free || BUSY) return;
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
        if (!sameSeg(CUR, IDX)) jump(CUR); else { CHAV_TAB = 'own'; paintChavArea(); }
        var c = $id('chb');
        if (c) try { c.scrollTop = 0; } catch (e) {}
        return;
      }
      /* סיום עריכה — מה שהוקלד נשמר, וחוזרים לתצוגת הלמידה */
      editEnd(function () { paintChavArea(); });
    };
  }
  /* בראש העורך — "סיום עריכה", חזרה לתצוגה (8.99.960: "אין לי שום כפתור להחזיר... לתצוגה
     הראשית"). אותו כפתור יש גם למטה, בסרגל של ההערה. */
  function edTop() {
    var box = $id('chb');
    if (!box || !ADM || $id('hkr-edtop')) return;
    var d = document.createElement('div');
    d.id = 'hkr-edtop'; d.className = 'hkr-edtop';
    d.innerHTML = '<button type="button" class="hkr-b p">' + esc(u('hkrEditDone')) + '</button>';
    d.firstChild.onclick = function () { editEnd(function () { paintChavArea(); }); };
    box.insertBefore(d, box.firstChild);
  }
  function editEnd(then) {
    if (!EDIT) { EDIT_N = null; if (then) then(); return; }
    var dirty = typeof ownEditDirty_ === 'function' && window.OWN_EDIT && ownEditDirty_();
    if (dirty) { try { ownSaveNow_(); } catch (e) {} }
    EDIT = false; EDIT_N = null;
    if (!then) return;
    var t0 = Date.now();
    (function w() {
      if (dirty && window.OWN_SAVING && Date.now() - t0 < 20000) return setTimeout(w, 300);
      then();
    })();
  }

  /* ---------- כניסה ---------- */
  var STARTED = false;
  function init() {
    if (!ON || STARTED) return;
    STARTED = true;
    ADM = isAdminView();
    document.body.classList.add('hkr-on');
    /* יציאה — לניהול, ללשונית "הדף" */
    var bk = $id('back');
    if (bk && ADM && !AUTO) {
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
        /* העריכה שייכת לקטע שבו לחצו "עריכה" (8.99.960, אחיאסף 1.1: "כשאני עובר לקטע הבא הוא
           עדיין שם"). מעבר לקטע אחר — מה שהוקלד נשמר (כמו בענף שלמטה), וחוזרים לתצוגה. */
        if (EDIT && st && EDIT_N == null) EDIT_N = st.n;
        if (EDIT && st && EDIT_N !== st.n) { EDIT = false; EDIT_N = null; }
        if (!EDIT && st && typeof paintOwnRead_ === 'function') {
          if (window.OWN_EDIT && window.OWN_EDIT_N !== st.n && ownEditDirty_()) ownSaveAll(window.OWN_EDIT_N, true);
          paintOwnRead_(st.n);
        } else {
          po.apply(this, arguments);
          edTop();
        }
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
        if (INJ || $id('hkr-in') || !LOADED) return;
        if (CHAV_TAB === 'own' && !QUIZ_OPEN) inject();
      });
      MOB.observe(chb, { childList: true });
    }
    /* יציאה מהדף או מהאפליקציה — מה שלא הועלה יוצא לגיליון לבד (keepalive), בלי לשאול */
    var flush = function () {
      if (!ADM || !API || !key()) return;
      var tv = repNow(); if (CUR && tv !== null) repPut(CUR.id, tv, CUR);
      unsaved().forEach(function (id) { postOne(pOf(id), REP[id], true); });
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    Promise.all([loadPts(), loadDec()]).then(function () {
      relist();
      LIST = PTS.filter(function (p) { return pass(p); });
      /* "first" (מהניהול) — הפתוחה הראשונה בדף שעל המסך, ואם אין בו — הראשונה ברשימה.
         "s" — הערה חופשית: הקטע שבכתובת קובע. */
      var p = PTS.filter(function (x) { return x.id === WANT; })[0] ||
        (WANT === 'first' ? LIST.filter(function (x) { return here(x); })[0] || LIST[0] || null : null);
      CUR = p;
      relist();
      if (p && !here(p)) { location.replace(urlFor(p)); return; }
      LOADED = true;
      if (READY && p) open(p, !SEG_Q || SEG_Q !== p.seg);
      else if (READY) start();
    });
  }
  /* בלי נקודה מבוקשת — המגירה פתוחה על הקטע שעל המסך */
  function start() {
    LAST_IDX = -1;
    CHAV_TAB = 'own'; QUIZ_OPEN = false;
    drawer(true);
  }
  var READY = false;
  /* הדף מוכן (אחרי הקפיצה לקטע מהכתובת) */
  function ready() {
    READY = true;
    if (!LOADED) return;
    if (CUR) open(CUR, !SEG_Q || SEG_Q !== CUR.seg);
    else start();
  }
  return { on: ON, init: init, ready: ready };
})();
