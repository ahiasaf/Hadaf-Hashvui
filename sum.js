/* ============================================================
   הגרלת סכום חיה — משותף ל-index.html (ניהול) ול-tzevet.html (ארגז הכלים).
   ============================================================
   עבר לכאן מ-index.html כמות שהוא (8.99.746), כדי שהרכז יערוך את אותה
   הגרלה לתלמידי הישיבה שלו מאזור הניהול האישי. השינוי היחיד בהתנהגות:
   ההרשאה. בניהול — הסיסמה (CFG.readKey), כמו קודם. מארגז הכלים —
   `sumOpen(קוד הישיבה, מזהה המכשיר)`: השרת מאשר לפי מכשיר צוות מאושר
   לאותה ישיבה (sumStaff_ ב-apps-script.gs), ור"ם — רק הכיתה שלו.
   העיצוב (.sx-*) נטען עם הפתיחה הראשונה (sumCss). ES5 בלבד.
   ============================================================ */
var SUM_CSS = "/* הגרלת סכום חיה (8.99.649) — מסך מלא, למסך גדול ולטלפון */\n.sx{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0,#1E3F86 0,#0B1A3E 62%,#070F26 100%);color:#fff;overflow:hidden}\n.sx-top{flex:0 0 auto;padding:12px 16px 6px;text-align:center;user-select:none;-webkit-user-select:none}\n.sx-bar{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.sx-bar h2{margin:0;font-size:clamp(1.1rem,2.6vw,2rem);font-weight:900;color:#F4CE6A}\n.sx-x{border:1.5px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:inherit;font-weight:800;border-radius:10px;padding:6px 12px;cursor:pointer}\n.sx-amt{display:flex;align-items:center;justify-content:center;gap:clamp(6px,1.4vw,18px);margin:6px 0 4px;direction:ltr}\n.sx-cur{font-size:clamp(2.6rem,9vw,8rem);font-weight:900;color:#F4CE6A;line-height:1}\n.sx-col{display:flex;flex-direction:column;align-items:center;gap:4px}\n.sx-ar{width:clamp(48px,9vw,110px);height:clamp(34px,5.5vh,56px);border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font-size:clamp(1.1rem,2.6vw,1.8rem);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n.sx-ar:active{background:rgba(244,206,106,.5)}\n.sx-win{position:relative;width:clamp(64px,13vw,170px);height:clamp(86px,19vh,220px);overflow:hidden;border-radius:16px;background:linear-gradient(#fff,#F2EBDA);box-shadow:inset 0 6px 12px rgba(0,0,0,.25),0 0 0 4px #E5B854;touch-action:none;cursor:ns-resize}\n.sx-win:after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(11,26,62,.35),transparent 28%,transparent 72%,rgba(11,26,62,.35));pointer-events:none}\n.sx-strip{position:absolute;left:0;right:0;top:0;height:3000%;will-change:transform}\n.sx-strip.go{transition:transform .32s cubic-bezier(.2,.9,.25,1.15)}\n.sx-strip i{display:flex;align-items:center;justify-content:center;height:3.3333%;font-style:normal;font-weight:900;color:#0B1A3E;font-size:clamp(3.4rem,11vw,9.5rem);line-height:1;font-variant-numeric:tabular-nums}\n.sx-go{display:block;margin:10px auto 4px;min-width:min(80vw,420px);padding:14px 28px;border:0;border-radius:999px;background:linear-gradient(#FFD86B,#E5A92A);color:#3A2500;font:inherit;font-size:clamp(1.4rem,3.4vw,2.4rem);font-weight:900;cursor:pointer;box-shadow:0 6px 22px rgba(229,169,42,.45)}\n.sx-go[disabled]{background:#5A6584;color:#B7BED0;box-shadow:none;cursor:default}\n.sx-dry{display:inline-flex;align-items:center;gap:6px;font-size:.85rem;font-weight:700;color:#C9D3EC;cursor:pointer;margin-top:2px}\n.sx-cnt{margin:8px 0 2px;font-size:clamp(1rem,2.2vw,1.6rem);font-weight:900}\n.sx-msg{margin:6px 0;color:#FFB4A8;font-weight:800}\n.sx-mr{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:8px}\n.sx-ml{font-size:clamp(1rem,2.2vw,1.5rem);font-weight:900;color:#F4CE6A}\n.sx-amt.sm{margin:0;gap:6px}\n.sx-amt.sm .sx-ar{width:clamp(40px,5vw,64px);height:clamp(26px,3.6vh,36px);font-size:1rem}\n.sx-amt.sm .sx-win{width:clamp(44px,6vw,76px);height:clamp(54px,9vh,96px);border-radius:12px;box-shadow:inset 0 4px 8px rgba(0,0,0,.25),0 0 0 3px #E5B854}\n.sx-amt.sm .sx-strip i{font-size:clamp(2rem,5vw,4.2rem)}\n.sx.run .sx-top{display:none}\n.sx.run .sx-list{padding-top:16px}\n.sx-list{flex:1 1 auto;overflow:auto;padding:8px 14px 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;align-content:start}\n.sx-c{padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.12);transition:transform .12s,background .12s;min-width:0}\n.sx-c b{display:block;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.sx-c span{display:block;font-size:.75rem;color:#B9C4E2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.sx-c.hot{background:#F4CE6A;border-color:#fff;color:#2A1A00;transform:scale(1.08);box-shadow:0 0 22px rgba(244,206,106,.9)}\n.sx-c.hot span{color:#5A3E00}\n.sx-c.won{opacity:.4}\n.sx-c.won b:before{content:'★ ';color:#F4CE6A}\n.sx-c.big{background:#F4CE6A;color:#2A1A00;transform:scale(1.18);box-shadow:0 0 40px #fff;z-index:2;position:relative}\n.sx-cf{position:absolute;inset:0;pointer-events:none;z-index:5}\n.sx-wn{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2vh,20px);padding:20px;text-align:center;background:rgba(7,15,38,.95);animation:sxIn .5s ease-out}\n.sx-wn h3{margin:0;font-size:clamp(1.2rem,3vw,2.4rem);color:#F4CE6A;font-weight:900}\n.sx-wn .nm{font-size:clamp(2.2rem,8vw,7rem);font-weight:900;line-height:1.1}\n.sx-wn .in{font-size:clamp(1.1rem,3vw,2.4rem);font-weight:800;color:#C9D3EC}\n.sx-wn .am{font-size:clamp(3rem,12vw,10rem);font-weight:900;color:#F4CE6A;line-height:1;direction:ltr}\n.sx-wn .dr{font-weight:800;color:#FFB4A8}\n.sx-wn .bt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}\n.sx-wn .sx-go{margin:0;min-width:0}\n/* 8.99.654 — במחשב ובמקרן נשמרות הפרופורציות של הטלפון: עמודה במרכז, מידות קבועות */\n@media (min-width:560px){\n.sx{padding:0 max(0px,calc((100vw - min(100vw,max(420px,50vh))) / 2))}\n.sx-bar h2{font-size:1.1rem}\n.sx-amt{gap:6px}\n.sx-cur{font-size:2.6rem}\n.sx-ar{width:48px;font-size:1.1rem}\n.sx-win{width:64px}\n.sx-strip i{font-size:3.4rem}\n.sx-go{min-width:min(80%,330px);font-size:1.4rem}\n.sx-cnt,.sx-ml{font-size:1rem}\n.sx-amt.sm .sx-ar{width:40px}\n.sx-amt.sm .sx-win{width:44px}\n.sx-amt.sm .sx-strip i{font-size:2rem}\n.sx-wn h3{font-size:1.2rem}\n.sx-wn .nm{font-size:2.2rem}\n.sx-wn .in{font-size:1.1rem}\n.sx-wn .am{font-size:3rem}\n}\n/* 8.99.657 (אחיאסף) — מספר הדפים הוא חלק מהאירוע: גדול, מודגש, בזהב בהיר */\n.sx-wn .in{font-size:1.9rem;font-weight:900;color:#FFE7A8}\n/* 8.99.808 (אחיאסף): לפני ההגרלה כל המסך גולל - הגלגלות, הכפתור והרשימה עד השם האחרון. בזמן ההגרלה (.run) - הרשימה לבדה גוללת, כמקודם */\n.sx:not(.run){overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}\n.sx:not(.run) .sx-list{flex:0 0 auto;overflow:visible}\n.sx-wn,.sx-cf{position:fixed}\n/* 8.99.809 - \"קיבל שובר\": לחיצה על שם ברשימה (לא בזמן ההגרלה) מסמנת שהשובר נמסר, ולחיצה נוספת מבטלת */\n.sx:not(.run) .sx-list .sx-c{cursor:pointer;-webkit-tap-highlight-color:transparent}\n.sx-c.sx-vd{background:rgba(70,190,110,.22);border-color:#5FD08A}\n.sx-c .sx-ok{display:inline-block;width:1.25em;height:1.25em;line-height:1.25em;margin-left:5px;border-radius:50%;background:#3FBF6F;color:#fff;font-style:normal;font-size:.85em;text-align:center;vertical-align:1px}\n.sx-c.sx-vd span{color:#BFEFD0}\n.sx-c span .sx-vdl{color:#7FE3A4;font-weight:800;font-style:normal}\n.sx-c.sx-vp{opacity:.5}\n.sx-nr{flex:0 0 auto;text-align:center;padding:4px 14px 28px}\n.sx.run .sx-nr{display:none}\n/* 8.99.824 - מי משתתף: כפתור קטן בפס העליון, ולחיצה פותחת בחירת שכבות (וכיתות בתוכן) */\n.sx-bar h2{white-space:nowrap;flex:0 0 auto}\n.sx-bb{display:flex;align-items:center;gap:6px;min-width:0;flex:0 1 auto}\n.sx-bb .sx-x{flex:0 0 auto}\n.sx-gkb{border:1.5px solid rgba(255,255,255,.2);background:transparent;color:#C9D3EC;font:inherit;font-size:.82rem;font-weight:700;border-radius:10px;padding:6px 10px;cursor:pointer;min-width:0;flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.sx-gkb.on{border-color:#F4CE6A;color:#F4CE6A}\n.sx-gk{position:fixed;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,9,24,.72)}\n.sx-gkc{width:min(100%,380px);max-height:86vh;overflow:auto;background:#12275A;border:1.5px solid rgba(244,206,106,.5);border-radius:16px;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.5)}\n.sx-gkc h3{margin:0 0 10px;font-size:1.1rem;font-weight:900;color:#F4CE6A;text-align:center}\n.sx-gr{padding:6px 0;border-top:1px solid rgba(255,255,255,.1)}\n.sx-gr:first-of-type{border-top:0}\n.sx-grr{display:flex;align-items:center;gap:8px}\n.sx-ch{border:1.5px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:800;border-radius:10px;padding:7px 12px;cursor:pointer;min-width:56px}\n.sx-ch.on{background:#F4CE6A;border-color:#F4CE6A;color:#2A1A00}\n.sx-ch.pt{border-color:#F4CE6A;color:#F4CE6A}\n.sx-grr .sx-ch{font-size:1.05rem;flex:1 1 auto;text-align:right}\n.sx-cx{border:0;background:transparent;color:#B9C4E2;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;padding:6px 4px;white-space:nowrap}\n.sx-cls{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0 2px}\n.sx-cls .sx-ch{min-width:0;padding:5px 10px;font-size:.9rem}\n.sx-gkf{display:flex;gap:8px;justify-content:center;margin-top:12px}\n@keyframes sxIn{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}\n";
function sumCss() {
  if (document.getElementById('sum-css')) return;
  var st = document.createElement('style');
  st.id = 'sum-css';
  st.textContent = SUM_CSS;
  document.head.appendChild(st);
}
function sxEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function sxFill(t, v) {
  return String(t == null ? '' : t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
}
/* ההרשאה: מכשיר הרכז (ארגז הכלים), או הסיסמה (ניהול). null — אין. */
function sumAuth() {
  if (SUMX.dev) return { dev: SUMX.dev };
  var key = (typeof CFG !== 'undefined' && CFG && CFG.readKey ? String(CFG.readKey) : '').trim();
  return key ? { key: key } : null;
}
function sumWith(p, au) { for (var k in au) if (au.hasOwnProperty(k)) p[k] = au[k]; return p; }
/* בניהול — scriptGet של index.html. בארגז הכלים — פנייה ישירה לסקריפט. */
function sumGet(p) {
  if (typeof scriptGet === 'function') return scriptGet(p);
  var url = '';
  try { url = localStorage.getItem('dfApi') || ''; } catch (e) {}
  url = String(url || (typeof APPS_SCRIPT_URL !== 'undefined' ? APPS_SCRIPT_URL : '') || '').trim();
  if (!url) return Promise.reject(new Error('api'));
  var q = Object.keys(p).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(p[k]); }).join('&');
  return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + q + '&t=' + Date.now())
    .then(function (r) { return r.json(); });
}
/* ---- הגרלת סכום חיה (8.99.649 · 8.99.650) — בריף 2.12 ----
   תלמידי מוסד אחד (`SUMX.inst`) שסיימו לפחות N דפים (sum4List_ בשרת),
   שתי גלגלות ספרות — הסכום והמינימום — והגרלה אחידה בשרת (sumDraw_)
   לפני האנימציה; האנימציה רק מראה את התוצאה. בלי התראות ובלי פרסום.
   "הדגמה" — אותה בחירה, בלי רישום.
   **תשתית:** המוסד הוא פרמטר. היום רק הבעלים, ורק לפיד (SUM_INST); בהמשך —
   sumOpen(קוד) מאזור הרכז, עם הרשאה לפי מוסד בשרת. */
var SUM_INST = 'lapid';
var SUMX = { gk: {}, gkI: '', gkOpen: false, gkX: {}, inst: SUM_INST, L: null, V: {}, vp: {}, g: { a: [0, 0, 0], m: [0, 4] }, busy: false, err: '', run: false, dry: false, won: [], dwon: [], w: null };
function sumSS(k, v) {
  try { if (v === undefined) return JSON.parse(sessionStorage.getItem('df:sum' + k) || 'null'); sessionStorage.setItem('df:sum' + k, JSON.stringify(v)); } catch (e) {}
  return null;
}
function sumOpen(inst, dev) {
  if (document.getElementById('sumx')) return;
  sumCss();
  SUMX.inst = inst || SUM_INST;
  SUMX.dev = dev || '';
  /* הבחירה של מי משתתף נשמרת בין פתיחות באותו עמוד, ומתאפסת במוסד אחר. */
  if (SUMX.gkI !== SUMX.inst) { SUMX.gk = {}; SUMX.gkX = {}; SUMX.gkI = SUMX.inst; }
  SUMX.gkOpen = false;
  if (!sumSS('Ses')) sumSS('Ses', 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36));
  SUMX.won = sumSS('Won') || []; SUMX.err = ''; SUMX.w = null; SUMX.run = false; SUMX.L = null; SUMX.V = {}; SUMX.vp = {};
  var a = sumSS('Amt'), m = sumSS('Min');
  if (a && a.length === 3) SUMX.g.a = a;
  if (m && m.length === 2) SUMX.g.m = m;
  var el = document.createElement('div');
  el.id = 'sumx'; el.className = 'sx';
  document.body.appendChild(el);
  try { history.pushState({ sumx: 1 }, ''); } catch (e) {}
  sumPaint();
  sumLoad();
  sumMusLoad();
}
/* 8.99.659 (אחיאסף): מנגינה (שמע בלבד — נגן יוטיוב בלתי נראה, ui.sumSong) מתחילה עם
   ההגרלה, ובזכייה דועכת בהדרגה עד שקט. ריק / יוטיוב חסום — ההגרלה בלי מנגינה. */
var SUM_YT = { p: null, ok: false, t: 0 };
function sumYtId() { return (String(UI.sumSong || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || ''; }
function sumMusLoad() {
  var id = sumYtId();
  if (!id || SUM_YT.p) return;
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
  box.innerHTML = '<div id="sum-yt"></div>';
  document.body.appendChild(box);
  var mk = function () {
    SUM_YT.p = new YT.Player('sum-yt', { videoId: id, width: 200, height: 113,
      playerVars: { controls: 0, rel: 0, playsinline: 1, loop: 1, playlist: id, modestbranding: 1 },
      events: { onReady: function () { SUM_YT.ok = true; } } });
  };
  if (window.YT && YT.Player) { mk(); return; }
  var prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) {} mk(); };
  var sc = document.createElement('script');
  sc.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(sc);
}
function sumMusPlay() {
  var p = SUM_YT.p;
  clearInterval(SUM_YT.t);
  if (!p || !SUM_YT.ok) return;
  try { p.setVolume(100); p.seekTo(0, true); p.playVideo(); } catch (e) {}
}
/* דעיכה נעימה — כארבע שניות, ואז עצירה. */
function sumMusFade(ms) {
  var p = SUM_YT.p;
  clearInterval(SUM_YT.t);
  if (!p || !SUM_YT.ok) return;
  var t0 = Date.now(), D = ms || 4000;
  SUM_YT.t = setInterval(function () {
    var k = Math.min(1, (Date.now() - t0) / D);
    try { p.setVolume(Math.round(100 * Math.pow(1 - k, 2))); } catch (e) {}
    if (k >= 1) { clearInterval(SUM_YT.t); try { p.pauseVideo(); p.setVolume(100); } catch (e) {} }
  }, 60);
}
function sumMusStop() {
  clearInterval(SUM_YT.t);
  try { if (SUM_YT.p && SUM_YT.ok) SUM_YT.p.pauseVideo(); } catch (e) {}
}
function sumClose() {
  if (SUMX.run) return;
  sumMusStop();
  var el = document.getElementById('sumx');
  if (el) el.parentNode.removeChild(el);
  if (history.state && history.state.sumx) { try { history.back(); } catch (e) {} }
}
window.addEventListener('popstate', function () {
  var el = document.getElementById('sumx');
  if (el && !SUMX.run) { el.parentNode.removeChild(el); sumMusStop(); }
});
function sumLoad() {
  var au = sumAuth();
  if (!au) { SUMX.err = UI.rafNoKey; sumPaint(); return; }
  SUMX.busy = true; sumPaint();
  sumGet(sumWith({ raffle: 'sum4', inst: SUMX.inst, f: '1' }, au)).then(function (d) {
    SUMX.busy = false;
    if (!d || d.status !== 'ok') { SUMX.err = (d && d.message) || UI.rafNoAns; sumPaint(); return; }
    SUMX.L = (d.L || []).filter(function (x) { return x[2] === SUMX.inst; }); SUMX.err = '';
    SUMX.V = sumVdMap(d.vd);
    sumPaint();
  })['catch'](function () { SUMX.busy = false; SUMX.err = UI.rafNoAns; sumPaint(); });
}
function sumNum(g) { var v = 0; SUMX.g[g].forEach(function (x) { v = v * 10 + x; }); return v; }
function sumAmt() { return sumNum('a'); }
function sumMin() { return sumNum('m'); }
function sumWonAll() { return SUMX.dry ? SUMX.won.concat(SUMX.dwon) : SUMX.won; }
/* מי על המסך: סיימו לפחות את המינימום. מי בהגרלה: בלי מי שכבר זכה בסשן. */
function sumShown() { var m = sumMin(); return (SUMX.L || []).filter(function (x) { return m >= 1 && x[4] >= m && sumGkOk(x); }); }
/* ---- מי משתתף - שכבות וכיתות (8.99.824, אחיאסף 17.12) ----
   SUMX.gk: "ט" = כל השכבה, "ט|2" = כיתה אחת. ריק - כולם. הערכים מנורמלים
   בשרת (x[5] שכבה, x[6] כיתה), וההגרלה מסננת שוב בשרת (sumGkF_). */
var SUM_GO = ['ז', 'ח', 'ט', 'י', 'יא', 'יב'];
function sumGkOn() { for (var k in SUMX.gk) if (SUMX.gk.hasOwnProperty(k)) return true; return false; }
function sumGkOk(x) {
  if (!sumGkOn()) return true;
  var g = x[5] || '';
  return !!(g && (SUMX.gk[g] || SUMX.gk[g + '|' + (x[6] || '')]));
}
function sumGkList() { var a = []; for (var k in SUMX.gk) if (SUMX.gk.hasOwnProperty(k)) a.push(k); return a; }
function sumGrades() {
  var m = {}, a = [];
  (SUMX.L || []).forEach(function (x) { if (x[5] && !m[x[5]]) { m[x[5]] = 1; a.push(x[5]); } });
  return a.sort(function (p, q) {
    var i = SUM_GO.indexOf(p), j = SUM_GO.indexOf(q);
    if (i < 0) i = 99; if (j < 0) j = 99;
    return i - j || (p < q ? -1 : p > q ? 1 : 0);
  });
}
function sumClsOf(g) {
  var m = {}, a = [];
  (SUMX.L || []).forEach(function (x) { if (x[5] === g && x[6] && !m[x[6]]) { m[x[6]] = 1; a.push(x[6]); } });
  return a.sort(function (p, q) { return (+p || 0) - (+q || 0) || (p < q ? -1 : p > q ? 1 : 0); });
}
function sumGL(g) { return g.length > 1 ? g.charAt(0) + '״' + g.slice(1) : g + '׳'; }
function sumGkPart(g) { return sumClsOf(g).some(function (k) { return SUMX.gk[g + '|' + k]; }); }
function sumGkTxt() {
  if (!sumGkOn()) return UI.sumGkAll;
  var t = [];
  sumGrades().forEach(function (g) {
    if (SUMX.gk[g]) { t.push(sumGL(g)); return; }
    sumClsOf(g).forEach(function (k) { if (SUMX.gk[g + '|' + k]) t.push(sumGL(g) + k); });
  });
  return sxFill(UI.sumGkSome, { g: t.join(', ') });
}
function sumGkG(g) {
  var on = !!SUMX.gk[g];
  sumClsOf(g).forEach(function (k) { delete SUMX.gk[g + '|' + k]; });
  if (on) delete SUMX.gk[g]; else SUMX.gk[g] = 1;
  sumPaint();
}
function sumGkC(g, k) {
  var C = sumClsOf(g);
  if (SUMX.gk[g]) {
    delete SUMX.gk[g];
    C.forEach(function (c) { if (c !== k) SUMX.gk[g + '|' + c] = 1; });
  } else if (SUMX.gk[g + '|' + k]) delete SUMX.gk[g + '|' + k];
  else SUMX.gk[g + '|' + k] = 1;
  /* כל הכיתות סומנו - זו כל השכבה. */
  if (C.length && C.every(function (c) { return SUMX.gk[g + '|' + c]; })) {
    C.forEach(function (c) { delete SUMX.gk[g + '|' + c]; });
    SUMX.gk[g] = 1;
  }
  sumPaint();
}
function sumGkX(g) { if (SUMX.gkX[g]) delete SUMX.gkX[g]; else SUMX.gkX[g] = 1; sumPaint(); }
function sumGkClear() { SUMX.gk = {}; sumPaint(); }
function sumGkShow(on) { if (SUMX.run) return; SUMX.gkOpen = !!on; sumPaint(); }
function sumGkJs(v) { return sxEsc(JSON.stringify(String(v))); }
function sumGkHtml() {
  var G = sumGrades();
  return '<div class="sx-gk" onclick="if(event.target===this)sumGkShow(0)"><div class="sx-gkc"><h3>' + sxEsc(UI.sumGkH) + '</h3>' +
    G.map(function (g) {
      var C = sumClsOf(g), whole = !!SUMX.gk[g], pt = !whole && sumGkPart(g);
      return '<div class="sx-gr"><div class="sx-grr"><button type="button" class="sx-ch' + (whole ? ' on' : pt ? ' pt' : '') +
        '" onclick="sumGkG(' + sumGkJs(g) + ')">' + sxEsc(sumGL(g)) + '</button>' +
        (C.length > 1 ? '<button type="button" class="sx-cx" onclick="sumGkX(' + sumGkJs(g) + ')">' + sxEsc(UI.sumGkCls) + (SUMX.gkX[g] ? ' ▴' : ' ▾') + '</button>' : '') +
        '</div>' +
        (C.length > 1 && SUMX.gkX[g] ? '<div class="sx-cls">' + C.map(function (k) {
          var on = whole || !!SUMX.gk[g + '|' + k];
          return '<button type="button" class="sx-ch' + (on ? ' on' : '') + '" onclick="sumGkC(' + sumGkJs(g) + ',' + sumGkJs(k) + ')">' + sxEsc(sumGL(g) + k) + '</button>';
        }).join('') + '</div>' : '') + '</div>';
    }).join('') +
    '<div class="sx-gkf"><button type="button" class="sx-x" onclick="sumGkClear()">' + sxEsc(UI.sumGkClear) + '</button>' +
    '<button type="button" class="sx-x" onclick="sumGkShow(0)">' + sxEsc(UI.sumGkDone) + '</button></div></div></div>';
}
function sumPool() { var ex = sumWonAll(); return sumShown().filter(function (x) { return ex.indexOf(x[0]) < 0; }); }
function sumCanGo() { return !!(sumAmt() && sumMin() && SUMX.L && sumPool().length && !SUMX.run); }
/* גלגלת ספרות — אותה לסכום ולמינימום. `g` — הקבוצה, `big` — הגודל. */
function sumWheel(g, cur, big) {
  return '<div class="sx-amt' + (big ? '' : ' sm') + '">' + (cur ? '<span class="sx-cur">' + sxEsc(cur) + '</span>' : '') +
    SUMX.g[g].map(function (v, i) {
      var s = '';
      for (var k = 0; k < 30; k++) s += '<i>' + (k % 10) + '</i>';
      var at = ' data-g="' + g + '" data-i="' + i + '"';
      return '<div class="sx-col"><button class="sx-ar"' + at + ' data-s="1">▲</button>' +
        '<div class="sx-win"' + at + '><div class="sx-strip" style="transform:translateY(-' + ((10 + v) / 30 * 100) + '%)">' + s + '</div></div>' +
        '<button class="sx-ar"' + at + ' data-s="-1">▼</button></div>';
    }).join('') + '</div>';
}
function sumListHtml() {
  var shown = sumShown(), ex = sumWonAll();
  return (SUMX.L && !shown.length ? '<p>' + sxEsc(UI.sumNone) + '</p>' : '') +
    shown.map(function (x) {
      var vd = !!SUMX.V[x[0]];
      return '<div class="sx-c' + (ex.indexOf(x[0]) >= 0 ? ' won' : '') + (vd ? ' sx-vd' : '') + (SUMX.vp[x[0]] ? ' sx-vp' : '') +
        '" data-id="' + sxEsc(x[0]) + '"><b>' + (vd ? '<i class="sx-ok">✓</i>' : '') + sxEsc(x[1]) + '</b><span>' +
        (vd ? '<em class="sx-vdl">' + sxEsc(UI.sumVdGot) + '</em> · ' : '') +
        sxEsc(sxFill(UI.sumDafs, { n: x[4] })) + ' · ' + sxEsc(x[3]) + '</span></div>';
    }).join('');
}
function sumCntTxt() {
  if (!SUMX.L) return SUMX.busy ? UI.rafBusy : '';
  return sxFill(UI.sumCnt, { n: sumShown().length, k: sumMin() });
}
function sumPaint() {
  var el = document.getElementById('sumx');
  if (!el) return;
  var keep = el.querySelector('.sx-list'), st = keep ? keep.scrollTop : 0;
  var pst = el.scrollTop;
  el.className = 'sx' + (SUMX.run ? ' run' : '');
  var h = '<div class="sx-top"><div class="sx-bar"><h2>' + sxEsc(UI.sumH) + '</h2><span class="sx-bb">' +
    (sumGrades().length ? '<button type="button" class="sx-gkb' + (sumGkOn() ? ' on' : '') + '" onclick="sumGkShow(1)">' + sxEsc(sumGkTxt()) + ' ▾</button>' : '') +
    '<button class="sx-x" onclick="sumClose()">' + sxEsc(UI.sumClose) + '</button></span></div>' +
    sumWheel('a', UI.sumCur, true) +
    '<button id="sx-go" class="sx-go" onclick="sumGo()"' + (sumCanGo() ? '' : ' disabled') + '>' + sxEsc(UI.sumDraw) + '</button>' +
    '<label class="sx-dry"><input type="checkbox"' + (SUMX.dry ? ' checked' : '') + (SUMX.run ? ' disabled' : '') +
      ' onchange="SUMX.dry=this.checked;sumPaint()"> ' + sxEsc(UI.sumDry) + '</label>' +
    (SUMX.err ? '<div class="sx-msg">' + sxEsc(SUMX.err) + '</div>' : '') +
    '<div class="sx-mr"><span class="sx-ml">' + sxEsc(UI.sumMinL) + '</span>' + sumWheel('m', '', false) + '</div>' +
    '<div class="sx-cnt">' + sxEsc(sumCntTxt()) + '</div>' +
    '</div><div class="sx-list">' + sumListHtml() + '</div>' + sumVdNewHtml() + '<canvas class="sx-cf"></canvas>';
  if (SUMX.gkOpen && !SUMX.run && !SUMX.w) h += sumGkHtml();
  if (SUMX.w) {
    var w = SUMX.w;
    h += '<div class="sx-wn"><h3>' + sxEsc(UI.sumWinH) + '</h3><div class="nm">' + sxEsc(w.w[1]) + '</div><div class="in">' + sxEsc(sxFill(UI.sumWinDafs, { n: w.w[4] })) + '</div>' +
      '<div class="am">' + sxEsc(w.amt + ' ' + UI.sumCur) + '</div>' + (w.dry ? '<div class="dr">' + sxEsc(UI.sumDryOn) + '</div>' : '') +
      '<div class="bt"><button class="sx-go" onclick="sumAgain()"' + (sumPool().length ? '' : ' disabled') + '>' + sxEsc(UI.sumAgain) + '</button>' +
      '<button class="sx-x" onclick="sumBack()">' + sxEsc(UI.sumBack) + '</button></div></div>';
  }
  el.innerHTML = h;
  var nl = el.querySelector('.sx-list');
  if (nl) nl.scrollTop = st;
  /* לפני ההגרלה המסך כולו גולל - נשארים באותו מקום; בזמן ההגרלה רק הרשימה גוללת */
  el.scrollTop = SUMX.run ? 0 : pst;
  sumWire(el);
}
/* המינימום השתנה — רק הרשימה והמונה, בלי לצייר מחדש את הגלגלות
   (לחיצה ארוכה ממשיכה על אותו כפתור). */
function sumRelist() {
  var l = document.querySelector('#sumx .sx-list'), c = document.querySelector('#sumx .sx-cnt');
  if (l) l.innerHTML = sumListHtml();
  if (c) c.textContent = sumCntTxt();
  sumBtn();
}
/* ---- "קיבל שובר" (8.99.809) — רשימת החלוקה ----
   לחיצה על שם מסמנת שהשובר נמסר; לחיצה נוספת מבטלת. נשמר בשרת לפי
   התלמיד, המוסד והחלוקה (sumVdSet_), כך שהסף, רענון או מכשיר אחר אינם
   מאפסים. הסימון מוצג רק אחרי שהשרת החזיר אותו. מתעד מסירה בלבד — לא
   נוגע בהגרלה. בזמן ההגרלה (SUMX.run) ובמסך הזוכה — לא מסמנים. */
function sumVdMap(a) {
  var m = {};
  (a || []).forEach(function (x) { m[String(x)] = 1; });
  return m;
}
function sumVdTap(id) {
  if (!id || SUMX.run || SUMX.w || SUMX.vp[id]) return;
  var au = sumAuth();
  if (!au) { SayMsg(UI.rafNoKey); return; }
  var on = !SUMX.V[id];
  SUMX.vp[id] = 1; sumRelist();
  var done = function (ok) {
    delete SUMX.vp[id];
    if (!ok) SayMsg(UI.sumVdFail);
    if (!SUMX.run && document.getElementById('sumx')) sumRelist();
  };
  sumGet(sumWith({ raffle: 'sumvd', inst: SUMX.inst, id: id, on: on ? '1' : '0' }, au)).then(function (d) {
    if (!d || d.status !== 'ok' || !d.vd) { done(false); return; }
    SUMX.V = sumVdMap(d.vd);
    /* מה שחזר מהשרת הוא האמת; אם הוא לא תואם את הבקשה — לא נשמר. */
    done(!!SUMX.V[id] === on);
  })['catch'](function () { done(false); });
}
/* 8.99.810 (אחיאסף): "חלוקה חדשה" — בניהול בלבד (בסיסמה), בסוף הרשימה. הלחיצה
   הופכת ל"ביטול · 4" (SureLater), ורק אחריה השרת פותח חלוקה חדשה למוסד והסימונים
   מתאפסים. השורות הקודמות נשארות בגיליון. */
function sumVdNewHtml() {
  var au = sumAuth();
  if (!au || !au.key || (typeof isAdminView === 'function' && !isAdminView())) return '';
  return '<div class="sx-nr"><button class="sx-x" type="button" onclick="sumVdNew()">' + sxEsc(UI.sumVdNew) + '</button></div>';
}
function sumVdNew() {
  if (SUMX.run || SUMX.w) return;
  if (typeof SureLater === 'function' && !SureLater(sumVdNew, this, arguments)) return;
  var au = sumAuth();
  if (!au || !au.key) return;
  sumGet({ raffle: 'sumvdnew', inst: SUMX.inst, key: au.key }).then(function (d) {
    if (!d || d.status !== 'ok' || !d.vd || d.vd.length) { SayMsg(UI.sumVdNewFail); return; }
    SUMX.V = {};
    if (!SUMX.run && document.getElementById('sumx')) sumRelist();
  })['catch'](function () { SayMsg(UI.sumVdNewFail); });
}
/* ---- הגלגלת: חץ, לחיצה ארוכה, וגרירה במגע/בעכבר ---- */
function sumStrip(g, i) { var w = document.querySelector('#sumx .sx-win[data-g="' + g + '"][data-i="' + i + '"]'); return w ? w.firstChild : null; }
function sumSaved(g) {
  sumSS(g === 'a' ? 'Amt' : 'Min', SUMX.g[g]);
  if (g === 'm') sumRelist(); else sumBtn();
}
function sumSet(g, i, step) {
  if (SUMX.run) return;
  /* ▲ מעלה את הספרה: הרצועה זזה כך שהספרה הבאה עולה מלמטה. */
  var s = sumStrip(g, i), v = SUMX.g[g][i], to = 10 + v + step;
  SUMX.g[g][i] = (v + step + 10) % 10;
  if (s) {
    s.className = 'sx-strip go';
    s.style.transform = 'translateY(-' + (to / 30 * 100) + '%)';
    clearTimeout(s._t);
    s._t = setTimeout(function () { sumSnap(g, i); }, 340);
  }
  sumSaved(g);
}
function sumSnap(g, i) {
  var s = sumStrip(g, i);
  if (!s) return;
  s.className = 'sx-strip';
  s.style.transform = 'translateY(-' + ((10 + SUMX.g[g][i]) / 30 * 100) + '%)';
}
function sumBtn() {
  var b = document.getElementById('sx-go');
  if (b) b.disabled = !sumCanGo();
}
function sumWire(el) {
  var lst = el.querySelector('.sx-list');
  if (lst) lst.onclick = function (e) {
    var c = e.target;
    while (c && c !== lst && !/(^|\s)sx-c(\s|$)/.test(c.className || '')) c = c.parentNode;
    if (c && c !== lst) sumVdTap(c.getAttribute('data-id'));
  };
  var ars = el.querySelectorAll('.sx-ar');
  Array.prototype.forEach.call(ars, function (b) {
    var g = b.getAttribute('data-g'), i = +b.getAttribute('data-i'), st = +b.getAttribute('data-s'), t1 = null, t2 = null, fired = false;
    var stop = function () { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; };
    var down = function (e) {
      if (e.cancelable) e.preventDefault();
      stop(); fired = true; sumSet(g, i, st);
      t1 = setTimeout(function () { t2 = setInterval(function () { sumSet(g, i, st); }, 160); }, 450);
    };
    b.addEventListener('touchstart', down);
    b.addEventListener('mousedown', down);
    ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(function (k) { b.addEventListener(k, stop); });
    /* מקלדת (Enter/רווח) — click בלי mousedown */
    b.addEventListener('click', function () { if (!fired) sumSet(g, i, st); fired = false; });
  });
  var wins = el.querySelectorAll('.sx-win');
  Array.prototype.forEach.call(wins, function (w) {
    var g = w.getAttribute('data-g'), i = +w.getAttribute('data-i'), y0 = null, H = 0, base = 0;
    var yOf = function (e) { return e.touches && e.touches.length ? e.touches[0].clientY : e.clientY; };
    var move = function (e) {
      if (y0 === null) return;
      if (e.cancelable) e.preventDefault();
      w.firstChild.style.transform = 'translateY(' + (-(base * H) + yOf(e) - y0) + 'px)';
    };
    var up = function (e) {
      if (y0 === null) return;
      var y = e.changedTouches && e.changedTouches.length ? e.changedTouches[0].clientY : e.clientY;
      var k = Math.round(-(y - y0) / H);
      y0 = null;
      document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
      if (!k) { sumSnap(g, i); return; }
      /* גרירה למעלה = ספרה גדולה יותר, כמו מונה */
      var s = w.firstChild, to = Math.max(0, Math.min(29, base + k));
      SUMX.g[g][i] = ((SUMX.g[g][i] + k) % 10 + 10) % 10;
      s.className = 'sx-strip go';
      s.style.transform = 'translateY(-' + (to / 30 * 100) + '%)';
      setTimeout(function () { sumSnap(g, i); }, 340);
      sumSaved(g);
    };
    var down = function (e) {
      if (SUMX.run) return;
      H = w.offsetHeight || 1; base = 10 + SUMX.g[g][i]; y0 = yOf(e);
      w.firstChild.className = 'sx-strip';
      if (!e.touches) { document.addEventListener('mousemove', move); document.addEventListener('mouseup', up); }
    };
    w.addEventListener('touchstart', down);
    w.addEventListener('touchmove', move, { passive: false });
    w.addEventListener('touchend', up);
    w.addEventListener('mousedown', down);
    w.addEventListener('wheel', function (e) { e.preventDefault(); sumSet(g, i, e.deltaY < 0 ? 1 : -1); }, { passive: false });
  });
}
/* ---- ההגרלה: השרת בוחר, ורק אז ההדגשה נעצרת על הזוכה ---- */
function sumGo() {
  if (!sumCanGo()) return;
  var au = sumAuth();
  if (!au) { SUMX.err = UI.rafNoKey; sumPaint(); return; }
  SUMX.run = true; SUMX.err = ''; SUMX.w = null; SUMX.gkOpen = false; sumPaint();
  var bx = document.querySelector('#sumx .sx-list');
  if (bx) bx.scrollTop = 0;
  var p = { raffle: 'sumdraw', inst: SUMX.inst, amt: sumAmt(), min: sumMin(), ses: sumSS('Ses') || '', ex: sumWonAll().join(',') };
  if (SUMX.dry) p.dry = '1';
  var gkOn = sumGkOn();
  if (gkOn) p.gk = sumGkList().join(',');
  sumWith(p, au);
  /* קודם כולם מתערבבים (sumShuffle), ורק אז הריצה. הבקשה לשרת יוצאת מיד,
     והתשובה ממתינה לסוף הערבוב. */
  sumMusPlay();
  var st = { A: null, d: null, err: '' };
  var fin = function () {
    if (!st.A) return;
    if (st.err) { sumRunFail(st.A, st.err); return; }
    /* קודם האטה הדרגתית (SUM_RAMP), ואז ההאטה עד העצירה (כ-6 שנ'). */
    if (st.d) setTimeout(function () { sumRunEnd(st.A, st.d); }, Math.max(0, SUM_RAMP - (Date.now() - st.t0)));
  };
  sumShuffle(function () { st.A = sumRunStart(); st.t0 = Date.now(); fin(); });
  sumGet(p).then(function (d) {
    /* בחירת שכבות שהשרת לא הכיר (גרסה ישנה) - לא מגרילים מכולם בטעות. */
    if (!d || d.status !== 'ok' || !d.w) st.err = (d && d.message) || UI.rafNoAns;
    else if (gkOn && !d.gk) st.err = UI.rafNoAns;
    else st.d = d;
    fin();
  })['catch'](function () { st.err = UI.rafNoAns; fin(); });
}
/* 8.99.656 (אחיאסף — "תחושה של אמינות"): בתחילת ההגרלה כל אחד גולש
   מהמשבצת שלו למשבצת אקראית אחרת, ורק אז ההגרלה מתחילה. */
function sumShuffle(done) {
  var box = document.querySelector('#sumx .sx-list');
  var C = box ? Array.prototype.slice.call(box.querySelectorAll('.sx-c')) : [];
  if (C.length < 2) { done(); return; }
  var P = C.map(function (c) { return [c.offsetLeft, c.offsetTop]; });
  var R = C.slice();
  for (var i = R.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = R[i]; R[i] = R[j]; R[j] = t; }
  R.forEach(function (c) { box.appendChild(c); });
  C.forEach(function (c, k) {
    c.style.transition = 'none';
    c.style.transform = 'translate(' + (P[k][0] - c.offsetLeft) + 'px,' + (P[k][1] - c.offsetTop) + 'px)';
  });
  void box.offsetHeight;
  C.forEach(function (c) {
    c.style.transition = 'transform 1.1s cubic-bezier(.45,.05,.25,1) ' + Math.round(Math.random() * 350) + 'ms';
    c.style.transform = '';
  });
  setTimeout(function () {
    C.forEach(function (c) { c.style.transition = ''; });
    done();
  }, 1600);
}
function sumAgain() { SUMX.w = null; sumPaint(); sumGo(); }
function sumBack() { SUMX.w = null; sumPaint(); }
function sumChips() {
  var ex = sumWonAll();
  return Array.prototype.filter.call(document.querySelectorAll('#sumx .sx-c'), function (c) { return ex.indexOf(c.getAttribute('data-id')) < 0; });
}
function sumHot(c) {
  var o = document.querySelector('#sumx .sx-c.hot');
  if (o) o.className = o.className.replace(' hot', '');
  if (c) c.className += ' hot';
}
/* רק משמות שעל המסך — כך ההדגשה תמיד נראית. */
function sumVis(L) {
  var box = document.querySelector('#sumx .sx-list');
  if (!box) return L;
  var a = box.scrollTop, b = a + box.clientHeight;
  var v = L.filter(function (c) { var y = c.offsetTop - box.offsetTop; return y >= a && y + c.offsetHeight <= b; });
  return v.length ? v : L;
}
/* שם אקראי מבין מה שעל המסך, בלי אחד מ-12 האחרונים (8.99.651 — "קפץ שוב
   ושוב על אותם שישה"). `not` — הזוכה, שלא יודגש לפני הסוף. */
function sumPick(A, not) {
  var V = sumVis(sumChips()).filter(function (c) { return c !== not; });
  var F = V.filter(function (c) { return A.rec.indexOf(c) < 0; });
  if (!F.length) F = V.filter(function (c) { return c !== A.rec[A.rec.length - 1]; });
  if (!F.length) F = V;
  var c = F.length ? F[Math.floor(Math.random() * F.length)] : null;
  if (c) { A.rec.push(c); if (A.rec.length > 12) A.rec.shift(); }
  return c;
}
var sumRaf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
/* בזמן ההגרלה המסך כולו הוא הרשימה (`.sx.run` מסתיר את החלק העליון),
   והרשימה גולשת לאט למטה ולמעלה — השמות זורמים, וההדגשה רצה ביניהם.
   8.99.654 (אחיאסף): מדי פעם "וום" — קפיצה מהירה למקום אחר ברשימה, שמחליקה
   חזרה לגלילה האיטית. גם בהאטה שבסוף. */
var SUM_V = 0.3;
/* 8.99.658 (אחיאסף): מההתחלה הקצב יורד בהדרגה — הגלילה וההדגשה מהירות בהתחלה
   ומאטות עד הקצב שבו מתחילה ההאטה של הסוף (SUM_V, 75ms), שלא השתנתה. */
var SUM_RAMP = 3200;
function sumK(A) { return Math.pow(1 - Math.min(1, (Date.now() - A.t0) / SUM_RAMP), 1.5); }
function sumV(A) { return SUM_V + 0.8 * sumK(A); }
function sumEase(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function sumEaseOut(k) { return 1 - Math.pow(1 - k, 3); }
function sumMax(box) { return box.scrollHeight - box.clientHeight; }
/* קפיצה רק כשהרשימה ארוכה מהמסך בחצי לפחות. */
function sumWhOk(box) { return sumMax(box) >= box.clientHeight * 0.5; }
function sumFarY(box, y0) {
  var max = sumMax(box), need = Math.min(max * 0.5, Math.max(box.clientHeight * 1.5, max * 0.3)), o = [];
  if (y0 - need >= 0) o.push(-1);
  if (y0 + need <= max) o.push(1);
  if (!o.length) return y0 > max / 2 ? 0 : max;
  return o[Math.floor(Math.random() * o.length)] < 0 ? Math.random() * (y0 - need) : y0 + need + Math.random() * (max - y0 - need);
}
/* קטע תנועה עד y1. `v` — המהירות בסוף (הגלילה האיטית שממשיכה), כך שאין עצירה. */
function sumSeg(A, box, y1, dur, v, now, ez) {
  A.seg = { y0: box.scrollTop, y1: y1, t0: now, dur: Math.max(1, dur), v: v, ez: ez || sumEase };
  return A.seg;
}
function sumWhoosh(A, box, now) {
  var y0 = box.scrollTop, y1 = sumFarY(box, y0);
  A.dir = y1 > y0 ? 1 : -1;
  sumSeg(A, box, y1, 380 + Math.random() * 220, A.dir * sumV(A), now);
}
function sumRunStart() {
  var A = { on: true, rec: [], dir: 1, last: Date.now(), plan: [] };
  A.t0 = A.last;
  A.nx = A.last + 900 + Math.random() * 1300;
  var box = document.querySelector('#sumx .sx-list');
  var flow = function () {
    if (!A.on || !box) return;
    var now = Date.now(), dt = Math.min(64, now - A.last), max = sumMax(box);
    A.last = now;
    if (max > 0) {
      if (!A.seg && A.plan.length && now >= A.plan[0].at) A.plan.shift().go(now);
      var g = A.seg;
      if (g) {
        var t = Math.min(g.dur, now - g.t0), k = t / g.dur;
        box.scrollTop = Math.max(0, Math.min(max, g.y0 + (g.y1 - g.y0 - g.v * g.dur) * g.ez(k) + g.v * t));
        if (k >= 1) {
          A.seg = null;
          if (g.next) { var n = g.next; sumSeg(A, box, n.y1, n.at - now, 0, now, sumEaseOut).fin = 1; }
          else if (g.fin) A.hold = true;
        }
      } else if (!A.hold) {
        if (!A.dec && now >= A.nx) {
          if (sumWhOk(box)) sumWhoosh(A, box, now);
          A.nx = now + 1600 + Math.random() * 2200;
        } else {
          var y = box.scrollTop + A.dir * dt * sumV(A);
          if (y >= max) { y = max; A.dir = -1; } else if (y <= 0) { y = 0; A.dir = 1; }
          box.scrollTop = y;
        }
      }
    }
    sumRaf(flow);
  };
  A.box = box;
  sumRaf(flow);
  var tick = function () {
    if (!A.on) return;
    sumHot(sumPick(A, null));
    A.t = setTimeout(tick, Math.round(75 - 42 * sumK(A)));
  };
  tick();
  return A;
}
function sumRunFail(A, m) {
  sumMusFade(1200);
  clearTimeout(A.t); A.on = false;
  SUMX.run = false; SUMX.err = m; sumPaint();
}
function sumRunEnd(A, d) {
  clearTimeout(A.t); A.dec = true;
  var box = document.querySelector('#sumx .sx-list');
  var wc = document.querySelector('#sumx .sx-c[data-id="' + String(d.w[0]).replace(/"/g, '') + '"]');
  if (!wc && box) {
    /* הזוכה לא היה על המסך (הרשימה התעדכנה בשרת) — נוסף לה. */
    SUMX.L.push(d.w); sumPaint();
    box = document.querySelector('#sumx .sx-list');
    wc = document.querySelector('#sumx .sx-c[data-id="' + String(d.w[0]).replace(/"/g, '') + '"]');
  }
  var K = 24, delays = [], T = 0;
  for (var j = 1; j < K; j++) { delays.push(75 + 560 * Math.pow(j / K, 2.2)); T += delays[j - 1]; }
  /* הגלילה מאטה יחד עם ההדגשה, ונעצרת כשהזוכה באמצע המסך — שנייה לפני הסוף.
     בדרך: אולי "וום" אקראי, ואז "וום" אחרון שנוחת קרוב לזוכה ומחליק אליו לאט. */
  if (box && wc) {
    var max = sumMax(box), now = Date.now(), dur = Math.max(800, T - 1000), tEnd = now + dur;
    var yW = Math.max(0, Math.min(max, wc.offsetTop - box.offsetTop - box.clientHeight / 2 + wc.offsetHeight / 2));
    var Dg = Math.min(2400, dur * 0.45), Wd = 480, tW = tEnd - Dg - Wd;
    A.box = box; A.plan = []; A.hold = false;
    if (A.seg) { A.seg.next = null; A.seg.fin = 0; }
    if (sumWhOk(box) && tW - now > 300) {
      if (tW - now > 1500 && Math.random() < 0.7)
        A.plan.push({ at: now + 300 + Math.random() * (tW - now - 1500), go: function (n) { sumWhoosh(A, box, n); } });
      A.plan.push({ at: tW, go: function (n) {
        var off = Math.min(SUM_V * Dg / 3, box.clientHeight * 0.45), sd = box.scrollTop > yW ? 1 : -1;
        if (Math.abs(box.scrollTop - yW) < box.clientHeight * 1.5) sd = -sd;
        var L = yW + sd * off;
        if (L < 0 || L > max) L = yW - sd * off;
        L = Math.max(0, Math.min(max, L));
        sumSeg(A, box, L, Wd, (L > yW ? -1 : 1) * SUM_V, n).next = { y1: yW, at: tEnd };
      } });
    } else {
      A.plan.push({ at: now, go: function (n) { sumSeg(A, box, yW, dur, 0, n, sumEaseOut).fin = 1; } });
    }
    A.dec = true;
  }
  var i = 0;
  var step = function () {
    i++;
    if (i >= K) { A.on = false; sumHot(wc); sumWin(d, wc); return; }
    sumHot(sumPick(A, wc));
    setTimeout(step, delays[i - 1]);
  };
  step();
}
function sumWin(d, wc) {
  sumMusFade(4000);
  if (wc) wc.className = wc.className.replace(' hot', '') + ' big';
  if (d.dry) SUMX.dwon.push(d.w[0]); else { SUMX.won.push(d.w[0]); sumSS('Won', SUMX.won); }
  sumConfetti();
  setTimeout(function () {
    SUMX.run = false; SUMX.w = d; sumPaint(); sumConfetti();
  }, 1600);
}
function sumConfetti() {
  var cv = document.querySelector('#sumx .sx-cf');
  if (!cv || !cv.getContext) return;
  var W = cv.width = cv.offsetWidth, H = cv.height = cv.offsetHeight, g = cv.getContext('2d'), P = [], t0 = Date.now();
  var col = ['#F4CE6A', '#FFFFFF', '#E5A92A', '#7FB2FF', '#FF7A8A', '#8EE07E'];
  for (var k = 0; k < 180; k++) {
    P.push({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 18 - 4,
             s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: col[k % col.length] });
  }
  var fr = function () {
    var dt = Date.now() - t0;
    g.clearRect(0, 0, W, H);
    if (dt > 4500 || !document.body.contains(cv)) return;
    P.forEach(function (p) {
      p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, 1 - dt / 4500);
      g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
    });
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(fr);
  };
  fr();
}

