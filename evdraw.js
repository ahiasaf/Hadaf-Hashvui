/* ערב אבות ובנים — מסך המצב וההגרלה על המסך (8.99.858).
   משותף לניהול (index.html, admErev) ולעולם הבדיקה (erev.html?w=tst&scr=1), כדי שאותו קוד
   ייבדק באתר החי לפני הערב. נשען על UI ו-INSTITUTIONS (data.js) ועל SayMsg. ES5. */
function evE(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function evF(t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); }
/* המספרים — נרשמו (מרגע השמירה במחשב), סיימו את עמוד א׳, הגיעו לעמוד ב׳, התקינו, כרטיסים, והזמן. */
function EvStHtml(S) {
  if (!S) return '';
  var t = function (n, l) {
    return '<div style="flex:1 1 30%;min-width:96px;padding:10px 8px;border-radius:12px;background:#EEF2F8;color:#0B2550;text-align:center">' +
      '<div style="font-size:1.7rem;font-weight:900">' + (+n || 0) + '</div><div style="font-size:.85rem;font-weight:700">' + evE(l) + '</div></div>';
  };
  return '<h4>' + evE(UI.evAdmLive) + '</h4><div style="display:flex;flex-wrap:wrap;gap:8px">' +
    t(S.reg, UI.evAdmLReg) + t(S.a, UI.evAdmLA) + t(S.b, UI.evAdmLB) + t(S.ins, UI.evAdmLIns) + t(S.tk, UI.evAdmLTk) + '</div>' +
    (S.n ? '<p class="h" style="margin-top:8px">' + evE(evF(UI.evAdmLTime, { a: S.avg, m: S.med })) + '</p>' : '') +
    '<button class="btn p" type="button" style="margin-top:10px"' + (S.tk ? '' : ' disabled') + ' onclick="evdOpen()">' + evE(UI.evAdmDraw) + '</button>';
}
/* ============================================================
   הגרלה על המסך (8.99.858, אחיאסף) — לבחור: רק מי שהתקין או כל המשתתפים, כמה זוכים,
   ומגרילים אחד אחד. על המסך רק שם המשפחה והישיבה, בלי טלפון. כל זוכה נרשם בשרת
   ("זכה"), ולכן משפחה לא עולה פעמיים.
   ============================================================ */
/* העמוד המארח קובע: call(q) — הבקשה לשרת (בניהול: עם הסיסמה; בעולם הבדיקה: tdraw),
   stats() — המספרים האחרונים, done() — אחרי סגירה. */
var EVD = { pool: 'ins', n: 3, won: [], busy: false, done: false, none: false,
  call: function () { return Promise.reject(new Error('no')); }, stats: function () { return {}; }, after: function () {} };
function evdOpen() {
  EVD.won = []; EVD.busy = false; EVD.done = false; EVD.none = false;
  var S = EVD.stats() || {};
  EVD.pool = S.tkIns ? 'ins' : 'all';
  var o = document.getElementById('evd');
  if (!o) {
    o = document.createElement('div');
    o.id = 'evd';
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0B2550;color:#fff;overflow:auto;padding:24px 16px;text-align:center;direction:rtl';
    document.body.appendChild(o);
  }
  evdPaint();
}
function evdClose() { var o = document.getElementById('evd'); if (o) o.parentNode.removeChild(o); try { EVD.after(); } catch (e) {} }
function evdPool(p) { EVD.pool = p; evdPaint(); }
function evdInst(code) {
  var n = '';
  INSTITUTIONS.forEach(function (x) { if (x.code === code) n = x.name; });
  return n;
}
function evdPaint() {
  var o = document.getElementById('evd');
  if (!o) return;
  var S = EVD.stats() || {}, h = '';
  var big = function (t, sz) { return '<div style="font-size:' + sz + ';font-weight:900;line-height:1.2;margin:10px 0">' + evE(t) + '</div>'; };
  var bt = function (lbl, fn, on) {
    return '<button type="button" onclick="' + fn + '" style="border:0;border-radius:14px;padding:14px 22px;margin:6px;font:inherit;font-weight:800;font-size:1.1rem;cursor:pointer;' +
      (on ? 'background:#fff;color:#0B2550' : 'background:rgba(255,255,255,.14);color:#fff') + '">' + evE(lbl) + '</button>';
  };
  if (!EVD.won.length && !EVD.busy && !EVD.none) {
    var nIns = Math.max(0, (S.tkIns || 0)), nAll = Math.max(0, (S.tk || 0) - (S.won || 0));
    h += '<h2 style="margin:10px 0 18px">' + evE(UI.evAdmDraw) + '</h2>' +
      '<p style="font-weight:800;font-size:1.15rem">' + evE(UI.evDrPool) + '</p>' +
      bt(evF(UI.evDrIns, { n: nIns }), "evdPool('ins')", EVD.pool === 'ins') + bt(evF(UI.evDrAll, { n: nAll }), "evdPool('all')", EVD.pool === 'all') +
      '<p style="font-weight:800;font-size:1.15rem;margin-top:18px">' + evE(UI.evDrCnt) + '</p>' +
      '<input id="evd-n" type="number" min="1" max="50" value="' + EVD.n + '" inputmode="numeric" style="font:inherit;font-size:1.6rem;font-weight:900;width:110px;text-align:center;padding:8px;border-radius:12px;border:0">' +
      '<div style="margin-top:22px">' + bt(UI.evDrGo, 'evdGo()', true) + '</div>';
  } else {
    if (EVD.busy) h += big(UI.evDrSpin, 'clamp(2rem,6vw,3.4rem)');
    else if (EVD.won.length) {
      var w = EVD.won[EVD.won.length - 1];
      h += '<p style="font-weight:800;font-size:1.2rem;opacity:.85">' + evE(evF(UI.evDrOf, { i: EVD.won.length, n: EVD.n })) + '</p>' +
        big(evF(UI.evDrFam, { ln: w.ln }), 'clamp(2.6rem,9vw,6rem)') + (w.inst ? big(w.inst, 'clamp(1.4rem,4.5vw,2.6rem)') : '');
    }
    if (EVD.none) h += big(UI.evDrNone, 'clamp(1.4rem,4vw,2.2rem)');
    else if (EVD.done) h += big(UI.evDrEnd, 'clamp(1.4rem,4vw,2.2rem)');
    if (!EVD.busy) {
      if (!EVD.done && !EVD.none) h += bt(UI.evDrNext, 'evdGo()', true);
      if (EVD.won.length > 1) h += '<p style="margin-top:20px;opacity:.85;font-weight:700">' + EVD.won.slice(0, -1).map(function (x, i) {
        return evE((i + 1) + '. ' + evF(UI.evDrFam, { ln: x.ln }));
      }).join(' · ') + '</p>';
    }
  }
  h += '<div style="margin-top:26px">' + bt(UI.evDrClose, 'evdClose()', false) + '</div>';
  o.innerHTML = h;
}
function evdGo() {
  if (EVD.busy) return;
  var ni = document.getElementById('evd-n');
  if (ni) EVD.n = Math.max(1, Math.min(50, Math.floor(+ni.value || 1)));
  EVD.busy = true; evdPaint();
  var t0 = Date.now();
  EVD.call({ erev: 'draw', pool: EVD.pool }).then(function (d) {
    /* רגע של מתח לפני השם — לפחות שתי שניות. */
    setTimeout(function () {
      EVD.busy = false;
      if (d && d.status === 'ok' && d.w) {
        EVD.won.push({ ln: d.w.ln, inst: evdInst(d.inst) });
        if (EVD.won.length >= EVD.n) EVD.done = true;
      } else if (d && d.status === 'ok' && d.none) EVD.none = true;
      else SayMsg(UI.evAdmFail);
      evdPaint();
    }, Math.max(0, 2000 - (Date.now() - t0)));
  }, function () { EVD.busy = false; SayMsg(UI.evAdmFail); evdPaint(); });
}
