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
    '<button class="btn p" type="button" style="margin-top:10px"' + (S.reg ? '' : ' disabled') + ' onclick="evdOpen()">' + evE(UI.evAdmDraw) + '</button>';
}
/* ============================================================
   הגרלה על המסך (8.99.858, אחיאסף) — לבחור: רק מי שהתקין או כל המשתתפים, כמה זוכים,
   ומגרילים אחד אחד. על המסך רק שם המשפחה והישיבה, בלי טלפון. כל זוכה נרשם בשרת
   ("זכה"), ולכן משפחה לא עולה פעמיים.
   ============================================================ */
/* העמוד המארח קובע: call(q) — הבקשה לשרת (בניהול: עם הסיסמה; בעולם הבדיקה: tdraw),
   stats() — המספרים האחרונים, done() — אחרי סגירה. */
var EVD = { dr: null, pool: 'reg', n: 5, won: [], busy: false, done: false, none: false,
  call: function () { return Promise.reject(new Error('no')); }, stats: function () { return {}; }, after: function () {} };
function evdOpen() {
  EVD.won = []; EVD.busy = false; EVD.done = false; EVD.none = false;
  EVD.dr = (EVD.drNow && EVD.drNow()) || null;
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
/* 8.99.869 (אחיאסף: "לא נעשה 5 הגרלות... בסוף הוא יבחר 5"): הגרלה אחת לכל הזוכים, כל משפחה לפי
   מספר הכרטיסים שלה. השמות עולים במקרן (erev.html?scr=1) אחד אחד — "לזוכה הבא" כאן מקדם אותם שם. */
function evdPaint() {
  var o = document.getElementById('evd');
  if (!o) return;
  var S = EVD.stats() || {}, dr = EVD.dr, h = '';
  var big = function (t, sz) { return '<div style="font-size:' + sz + ';font-weight:900;line-height:1.3;margin:8px 0">' + evE(t) + '</div>'; };
  var bt = function (lbl, fn, on) {
    return '<button type="button" onclick="' + fn + '" style="border:0;border-radius:14px;padding:14px 22px;margin:6px;font:inherit;font-weight:800;font-size:1.1rem;cursor:pointer;' +
      (on ? 'background:#fff;color:#0B2550' : 'background:rgba(255,255,255,.14);color:#fff') + '">' + evE(lbl) + '</button>';
  };
  if (EVD.busy) h += big(UI.evDrSpin, 'clamp(1.6rem,6vw,2.6rem)');
  else if (!dr || EVD.none) {
    var nIns = Math.max(0, (S.tkIns || 0)), nAll = Math.max(0, (S.fam || 0));
    h += '<h2 style="margin:10px 0 18px">' + evE(UI.evAdmDraw) + '</h2>' +
      '<p style="font-weight:800;font-size:1.15rem">' + evE(UI.evDrPool) + '</p>' +
      bt(evF(UI.evDrIns, { n: nIns }), "evdPool('ins')", EVD.pool === 'ins') + bt(evF(UI.evDrAll, { n: nAll }), "evdPool('all')", EVD.pool === 'all') +
      bt(evF(UI.evDrReg, { n: S.reg || 0 }), "evdPool('reg')", EVD.pool === 'reg') +
      '<p style="font-weight:800;font-size:1.15rem;margin-top:18px">' + evE(UI.evDrCnt) + '</p>' +
      '<input id="evd-n" type="number" min="1" max="20" value="' + EVD.n + '" inputmode="numeric" style="font:inherit;font-size:1.6rem;font-weight:900;width:110px;text-align:center;padding:8px;border-radius:12px;border:0">' +
      (EVD.none ? big(UI.evDrNone, '1.3rem') : '') +
      '<div style="margin-top:22px">' + bt(evF(UI.evDrGo5, { n: EVD.n }), 'evdGo()', true) + '</div>';
  } else {
    var k = dr.k || 0;
    h += '<p style="font-weight:800;font-size:1.1rem;opacity:.85">' + evE(evF(UI.evDrShown, { k: k, n: dr.w.length })) + '</p>' +
      '<ol style="text-align:right;max-width:28rem;margin:10px auto;font-size:1.15rem;font-weight:800;line-height:1.8">' +
      dr.w.map(function (x, i) { return '<li style="opacity:' + (i < k ? '1' : '.55') + '">' + evE(x.nm) + '</li>'; }).join('') + '</ol>' +
      (k < dr.w.length ? bt(UI.evDrNextScr, 'evdNext()', true) : big(UI.evDrEnd, '1.3rem')) +
      '<div style="margin-top:14px">' + bt(UI.evDrAgain, 'evdAgain()', false) + '</div>';
  }
  h += '<div style="margin-top:26px">' + bt(UI.evDrClose, 'evdClose()', false) + '</div>';
  o.innerHTML = h;
}
function evdRes(d) {
  EVD.busy = false;
  if (d && d.status === 'ok') { EVD.none = !!d.none; EVD.dr = d.dr || null; }
  else SayMsg(UI.evAdmFail);
  evdPaint();
}
function evdGo(again) {
  if (EVD.busy) return;
  var ni = document.getElementById('evd-n');
  if (ni) EVD.n = Math.max(1, Math.min(20, Math.floor(+ni.value || 5)));
  EVD.busy = true; evdPaint();
  var q = { erev: 'draw5', pool: EVD.pool, n: EVD.n };
  if (again) q.again = '1';
  EVD.call(q).then(evdRes, function () { EVD.busy = false; SayMsg(UI.evAdmFail); evdPaint(); });
}
function evdNext() {
  if (EVD.busy) return;
  EVD.busy = true;
  EVD.call({ erev: 'next' }).then(evdRes, function () { EVD.busy = false; SayMsg(UI.evAdmFail); evdPaint(); });
}
function evdAgain() {
  if (!SureLater(evdAgain, this, arguments)) return;
  EVD.dr = null; EVD.none = false;
  evdGo(true);
}
