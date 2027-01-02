/* ============================================================
   מוקד רכזים — יעדים לכל מוסד, סבב שיחות וסבב שליחה (2.1.2027).
   ============================================================
   אחיאסף: "אני מאוד מרוצה מדרך הפעולה באפליקציה של הנחלים ... טלפון
   לכל רכז ... יש 3-4 סוגי למידות ... בכל מוסד אני צריך לתת את הדעת
   עליהם, לקבל החלטה ... לנמק למה ... כפתור שיחות, הוא מקפיץ לי את הבא
   בתור, בהתאם לצורך ... ואני רואה את התמונה מול העיניים."

   ניהול ← ישיבות ← "מוקד שיחות" (כרטיסייה). שלושה מצבים:
   · הרשימה — כל המוסדות, ולכל אחד ארבעת היעדים בצבע, קשר אחרון ו"לחזור".
   · כרטיס מוסד — אנשי הקשר (חיוג/וואטסאפ נרשמים ב"סקירה — קשר", כמו
     בסקירה), תמונת מצב מהנתונים, ארבעת היעדים (מצב · נימוק · צעדים),
     "לחזור אליו" והשיחות האחרונות.
   · סבב שיחות — כמו בנחלים: קודם מי שהגיע מועד לחזור אליו, ואחריו לפי
     הצורך (יעדים שלא הוחלטו, בתהליך, הרבה זמן בלי קשר). פס למטה: מי
     מדברים, ענה/לא ענה, מה נאמר, לחזור אליו, "סגירת שיחה - למוסד הבא".
     יציאה וחזרה ממשיכות מאותו מקום; "סבב חדש" מחזיר את כולם לתור.
   · סבב שליחה — הודעת וואטסאפ לרכז של כל מוסד, אחד אחרי השני. הנוסח
     ב-UI.kzSendMsg (ניתן לעריכה בניהול ולפני כל פתיחה). אחיאסף שולח בעצמו.

   השרת — kzRoute_ ב-apps-script.gs (לשונית פרטית "מוקד רכזים"). אנשי הקשר,
   הטלפונים וקשר אחרון — מהסקירה (ovRows / ovCall), מקור אחד לשני המסכים. */
var KZ = { open:'', call:null, send:null, filt:'all', bk:{}, busy:0, msg:'', tryAt:0, y:0 };
var KZ_G = ['w', 'c', 'a', 'd'];
var KZ_STS = ['on', 'go', 'no', 'na', ''];
function kzKey() { return (CFG.readKey || '').trim(); }
function kzD() { return Store.get('kzData', null); }
function kzGName(g) { return UI['kzG' + g] || g; }
function kzGShort(g) { return UI['kzG' + g + 'S'] || kzGName(g); }
function kzStName(st) {
  return st === 'on' ? UI.kzStOn : st === 'go' ? UI.kzStGo : st === 'no' ? UI.kzStNo : st === 'na' ? UI.kzStNa : UI.kzStNone;
}
function kzSteps(g) {
  return String(UI['kzSteps' + g] || '').split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x; });
}
/* ---------- טעינה ---------- */
function kzLoad(force) {
  var key = kzKey();
  if (!key || KZ.busy) return Promise.resolve(false);
  if (!force && Date.now() - Math.max(Store.get('kzAt', 0) || 0, KZ.tryAt) < 60000) return Promise.resolve(false);
  KZ.tryAt = Date.now(); KZ.busy = 1;
  var q = { kz:'data', key:key };
  if (force) q.fresh = '1';
  return scriptGet(q).then(function (d) {
    KZ.busy = 0;
    if (!d || !d.kzv) KZ.msg = UI.ovOld;
    else if (d.status !== 'ok') KZ.msg = d.message || d.status;
    else { KZ.msg = ''; Store.set('kzData', d); Store.set('kzAt', Date.now()); }
    kzPaint();
    return true;
  }, function () { KZ.busy = 0; KZ.msg = UI.ovNet; kzPaint(); return false; });
}
/* ---------- המוסדות ---------- */
function kzRows() {
  var D = kzD() || {}, R = D.rows || {}, S = (D.sig && D.sig.c) || {};
  return (ovRows() || []).filter(function (r) { return !!r.code; }).map(function (r) {
    return { code:r.code, name:r.name, r:r, k:R[r.code] || { g:{}, back:'', bwhy:'' }, sig:S[r.code] || null };
  }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'he'); });
}
function kzRow(code) { return kzRows().filter(function (o) { return o.code === code; })[0] || null; }
function kzG(o, g) { var x = (o.k.g || {})[g]; return x || { st:'', why:'', s:[] }; }
function kzUndec(o) { return KZ_G.filter(function (g) { return !kzG(o, g).st; }).length; }
function kzShortName(n) { return String(n || '').replace(/^\s*(יב["״]?ע|ישיבת)\s+/, ''); }
/* "לחזור" כזמן: יום בלבד = מתחילת אותו יום; עם שעה = מהשעה. */
function kzBackT(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime() : 0;
}
function kzIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function kzBackNice(s) {
  var t = kzBackT(s);
  if (!t) return '';
  var d = new Date(t), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  var dd = new Date(t); dd.setHours(0, 0, 0, 0);
  var n = Math.round((dd - d0) / 864e5), hm = /\d{2}:\d{2}$/.exec(s);
  var w = n === 0 ? UI.kzBackToday : n === 1 ? UI.kzBackTmrw : n === -1 ? UI.kzYesterday : fill(UI.kzDayOf, { d:d.getDate() + '.' + (d.getMonth() + 1) });
  return w + (hm ? ' ' + hm[0] : '');
}
/* אנשי הקשר עם טלפון: הרכז קודם, אחריו שאר אנשי הקשר, ראש חטיבה וראש ישיבה. */
function kzPeople(o) {
  var rank = function (p) { return p.k === 'pc' ? 0 : /רכז/.test(p.role || '') ? 1 : p.k === 'ph' ? 3 : p.k === 'pr' ? 4 : 2; };
  return (o.r.ppl || []).filter(function (p) { return p.name || p.phone; }).slice().sort(function (a, b) { return rank(a) - rank(b); });
}
function kzPhones(o) { return kzPeople(o).filter(function (p) { return digits(p.phone).length >= 9; }); }
function kzRole(p) {
  var r = p.k === 'pc' ? UI.kzRolePc : p.k === 'pr' ? UI.kzRolePr : p.k === 'ph' ? UI.kzRolePh : '';
  return r || p.role || '';
}
/* ---------- התור ---------- */
function kzScore(o) {
  var sc = 0, last = o.r.last && o.r.last.t ? o.r.last.t : 0, days = last ? (Date.now() - last) / 864e5 : 60;
  KZ_G.forEach(function (g) {
    var st = kzG(o, g).st;
    if (!st) sc += 3; else if (st === 'go') sc += 2;
  });
  if (!sc && days < 14) return 0;          /* הכול הוחלט ודיברנו לאחרונה */
  return 1 + sc + Math.min(4, days / 7);
}
function kzQueue() {
  var D = kzD() || {}, R = D.round || {}, done = R.done || [], now = Date.now(), due = [], reg = [];
  kzRows().forEach(function (o) {
    var b = kzBackT(o.k.back);
    if (b && b <= now) { due.push({ c:o.code, t:b }); return; }
    if (b) return;                           /* ביקש שנחזור אליו מאוחר יותר */
    if (done.indexOf(o.code) >= 0 || !kzPhones(o).length) return;
    var sc = kzScore(o);
    if (sc > 0) reg.push({ c:o.code, sc:sc, n:o.name });
  });
  due.sort(function (a, b) { return a.t - b.t; });
  reg.sort(function (a, b) { return (b.sc - a.sc) || String(a.n).localeCompare(String(b.n), 'he'); });
  var Q = { list:[], due:{}, n:due.length };
  due.forEach(function (x) { Q.list.push(x.c); Q.due[x.c] = 1; });
  reg.forEach(function (x) { Q.list.push(x.c); });
  return Q;
}
/* ---------- שמירה ---------- */
function kzSetReq(q) {
  q.kz = 'set'; q.key = kzKey();
  return scriptGet(q).then(function (d) {
    if (!d || !d.kzv) throw new Error(UI.ovOld);
    if (d.status !== 'ok') throw new Error(d.message || d.status);
    var D = kzD() || {};
    D.rows = D.rows || {}; D.rows[d.code] = d.row; Store.set('kzData', D);
    return d.row;
  });
}
function kzFail(e) { SayMsg(fill(UI.kzSaveFail, { t:(e && e.message) || '' })); kzLoad(true); }
function kzSaveG(code, g, patch) {
  var o = kzRow(code);
  if (!o) return;
  var cur = kzG(o, g), v = { st:cur.st || '', why:cur.why || '', s:(cur.s || []).slice() };
  for (var k in patch) if (patch.hasOwnProperty(k)) v[k] = patch[k];
  /* מיד במסך (בלי "מולא לפי הנתונים"), והשרת מאשר */
  var D = kzD() || {};
  D.rows = D.rows || {}; D.rows[code] = D.rows[code] || { g:{}, back:'', bwhy:'' };
  D.rows[code].g = D.rows[code].g || {}; D.rows[code].g[g] = { st:v.st, why:v.why, s:v.s };
  Store.set('kzData', D);
  kzPaint();
  kzSetReq({ code:code, f:'g', g:g, v:JSON.stringify(v) }).then(function () { kzPaint(); }, kzFail);
}
function kzSt(code, g, st) {
  var o = kzRow(code);
  if (!o) return;
  var cur = kzG(o, g).st;
  kzSaveG(code, g, { st: cur === st && !kzG(o, g).src ? '' : st });
}
function kzAiOk(code, g) { var o = kzRow(code); if (o) kzSaveG(code, g, {}); }
function kzWhy(code, g, v) {
  var o = kzRow(code);
  if (!o || String(v || '') === String(kzG(o, g).why || '')) return;
  kzSaveG(code, g, { why:String(v || '').slice(0, 400) });
}
function kzStep(code, g, i, on) {
  var o = kzRow(code);
  if (!o) return;
  var s = (kzG(o, g).s || []).filter(function (x) { return x !== i; });
  if (on) s.push(i);
  s.sort(function (a, b) { return a - b; });
  kzSaveG(code, g, { s:s });
}
/* לחזור אליו: v = "yyyy-mm-dd" (השעה שכבר נבחרה נשמרת איתו), '' — ביטול. */
function kzSetBack(code, v, keepOpen) {
  var o = kzRow(code);
  if (!o) return Promise.resolve(false);
  var wEl = document.getElementById('kz-bkw-' + code), why = wEl ? wEl.value : (o.k.bwhy || '');
  var tEl = document.getElementById('kz-bkt-' + code), tm = tEl && tEl.value ? tEl.value : '';
  if (v && tm && !/ \d{2}:\d{2}$/.test(v)) v += ' ' + tm;
  if (!keepOpen) KZ.bk[code] = 0;
  var D = kzD() || {};
  D.rows = D.rows || {}; D.rows[code] = D.rows[code] || { g:{}, back:'', bwhy:'' };
  D.rows[code].back = v; D.rows[code].bwhy = v ? why : '';
  Store.set('kzData', D);
  kzPaint();
  return kzSetReq({ code:code, f:'back', v:v, why:v ? why : '' }).then(function () {
    kzPaint();
    if (v) SayMsg(fill(UI.kzBackOk, { d:kzBackNice(v) }));
    return true;
  }, function (e) { kzFail(e); return false; });
}
function kzBackQuick(code, n) { var d = new Date(); d.setDate(d.getDate() + n); kzSetBack(code, kzIso(d)); }
function kzBackTog(code) { KZ.bk[code] = KZ.bk[code] ? 0 : 1; kzPaint(); }
function kzRnd(op, code, undo) {
  var q = { kz:'rnd', key:kzKey(), op:op };
  if (code) q.code = code;
  if (undo) q.undo = '1';
  return scriptGet(q).then(function (d) {
    if (!d || !d.kzv || d.status !== 'ok') throw new Error((d && d.message) || UI.ovOld);
    var D = kzD() || {}; D.round = d.round; Store.set('kzData', D);
    return d.round;
  });
}
function kzNewRnd() {
  if (!SureLater(kzNewRnd, this, arguments)) return;
  kzRnd('new').then(function () { KZ.call = null; KZ.send = null; kzPaint(); SayMsg(UI.kzRndNew); }, kzFail);
}
/* ---------- חיוג, וואטסאפ ותוצאה — לאותו יומן של הסקירה ---------- */
function kzCid() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function kzLog(code, p, kind, extra) {
  var o = { id:kzCid(), code:code, who:String(p.k || '').slice(0, 4), name:p.name || '', kind:kind };
  for (var k in extra || {}) if (extra.hasOwnProperty(k)) o[k] = extra[k];
  ovCall(o).then(function () { kzPaint(); }, function () {});
  return o.id;
}
function kzPerson(o, k) { return kzPeople(o).filter(function (p) { return p.k === k; })[0] || null; }
function kzDial(code, k, kind) {
  var o = kzRow(code), p = o && kzPerson(o, k);
  if (!p) return;
  var id = kzLog(code, p, kind || 'tel');
  if (KZ.call && KZ.call.list[KZ.call.i] === code && kind !== 'wa') { KZ.call.who = k; KZ.call.id = id; KZ.call.res = ''; }
}
function kzWho(k) { if (KZ.call) { KZ.call.who = k; KZ.call.id = ''; KZ.call.res = ''; kzPaint(); } }
function kzRes(v) {
  var C = KZ.call;
  if (!C) return;
  var code = C.list[C.i], o = kzRow(code), p = o && kzPerson(o, C.who);
  if (!p) return;
  C.res = v;
  if (C.id) ovCall({ id:C.id, code:code, res:v }).then(function () { kzPaint(); }, function () {});
  else C.id = kzLog(code, p, 'tel', { res:v });
  kzPaint();
}
/* ---------- סבב שיחות ---------- */
function kzPlay() {
  var Q = kzQueue();
  if (!Q.list.length) { SayMsg(UI.kzEmpty); return; }
  KZ.send = null;
  KZ.call = { list:Q.list, i:0, due:Q.due, who:'', id:'', res:'', note:'' };
  if (Q.n) SayMsg(fill(UI.kzDueFirst, { n:Q.n }));
  kzGo();
}
function kzGo() {
  var C = KZ.call, o = kzRow(C.list[C.i]);
  if (!o) { kzNext(true); return; }
  var ph = kzPhones(o);
  C.who = ph.length ? ph[0].k : ''; C.id = ''; C.res = ''; C.note = '';
  KZ.open = o.code;
  kzPaint();
  window.scrollTo(0, 0);
}
function kzNext(skip) {
  var C = KZ.call;
  if (!C) return;
  var code = C.list[C.i], o = kzRow(code), nEl = document.getElementById('kz-note');
  var note = nEl ? String(nEl.value || '').trim() : String(C.note || '').trim();
  if (!skip && o) {
    var p = kzPerson(o, C.who);
    if (note && p) {
      if (C.id) ovCall({ id:C.id, code:code, note:note }).then(function () {}, function () {});
      else kzLog(code, p, 'tel', { note:note });
    }
    /* חזרה לפי תזכורת שנענתה — התזכורת נסגרת (אם לא נקבעה חדשה בשיחה). */
    if (C.due[code]) {
      if (C.res === 'yes' && kzBackT(o.k.back) <= Date.now()) kzSetBack(code, '');
    } else kzRnd('done', code).then(function () {}, function () {});
  }
  C.i++;
  if (C.i >= C.list.length) {
    KZ.call = null; KZ.open = '';
    kzPaint(); SayMsg(UI.kzDone); return;
  }
  kzGo();
}
function kzPrev() {
  var C = KZ.call;
  if (!C || C.i < 1) return;
  C.i--;
  var code = C.list[C.i];
  if (!C.due[code]) kzRnd('done', code, true).then(function () {}, function () {});
  kzGo();
}
function kzStop() { KZ.call = null; KZ.open = ''; kzPaint(); SayMsg(UI.kzStopMsg); }
/* ---------- סבב שליחה ---------- */
function kzSendTo(o) {
  var ph = kzPhones(o);
  return ph.filter(function (p) { return p.k === 'pc'; })[0] ||
         ph.filter(function (p) { return /רכז/.test(p.role || ''); })[0] || null;
}
function kzSendStart() {
  var D = kzD() || {}, sent = ((D.round || {}).sent) || [];
  var L = kzRows().filter(function (o) { return sent.indexOf(o.code) < 0 && kzSendTo(o); }).map(function (o) { return o.code; });
  if (!L.length) { SayMsg(UI.kzSendNone); return; }
  KZ.call = null; KZ.open = '';
  KZ.send = { list:L, i:0, txt:{} };
  kzPaint(); window.scrollTo(0, 0);
}
function kzSendText(o) {
  var p = kzSendTo(o);
  return fill(UI.kzSendMsg, { name:p ? p.name : '', inst:kzShortName(o.name) });
}
function kzSendGo(a) {
  var S = KZ.send;
  if (!S) return false;
  var code = S.list[S.i], o = kzRow(code), p = o && kzSendTo(o), t = document.getElementById('kz-send-t');
  if (!p) return false;
  var txt = t ? t.value : kzSendText(o);
  S.txt[code] = txt;
  a.href = 'https://wa.me/' + waNum(p.phone) + '?text=' + encodeURIComponent(txt);
  kzLog(code, p, 'wa', { note:txt.slice(0, 600) });
  kzRnd('sent', code).then(function () { kzPaint(); }, function () {});
  S.did = code;
  setTimeout(kzPaint, 400);
  return true;
}
function kzSendNext() {
  var S = KZ.send;
  if (!S) return;
  S.i++; S.did = '';
  if (S.i >= S.list.length) { KZ.send = null; kzPaint(); SayMsg(UI.kzSendDone); return; }
  kzPaint(); window.scrollTo(0, 0);
}
function kzSendStop() { KZ.send = null; kzPaint(); }
/* ---------- הציור ---------- */
function kzOpen(code) { KZ.y = window.pageYOffset || 0; KZ.open = code; kzPaint(); window.scrollTo(0, 0); }
function kzClose() { KZ.open = ''; kzPaint(); window.scrollTo(0, KZ.y || 0); }
function kzFilt(f) { KZ.filt = f; kzPaint(); }
function kzPaint() {
  var el = document.getElementById('kz-root');
  if (!el) return;
  el.innerHTML = kzBody();
}
function kzTab() {
  kzStyle();
  setTimeout(function () { kzLoad(false); ovLoad(false); }, 0);
  return '<div id="kz-root">' + kzBody() + '</div>';
}
function kzStyle() {
  if (document.getElementById('kz-css')) return;
  var s = document.createElement('style');
  s.id = 'kz-css';
  s.textContent =
    '.kz-top{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}' +
    '.kz-top .btn{flex:1 1 140px;margin:0}' +
    '.kz-sum{font-size:.9rem;color:var(--muted,#667);margin:0 0 10px}' +
    '.kz-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}' +
    '.kz-chip{border:1px solid #cfd6e4;background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:.88rem;cursor:pointer;color:#223}' +
    '.kz-chip.on{background:#17468F;border-color:#17468F;color:#fff}' +
    '.kz-list{display:flex;flex-direction:column;gap:8px}' +
    '.kz-row{display:block;width:100%;text-align:right;background:#fff;border:1px solid #e1e6ef;border-radius:14px;padding:10px 12px;font:inherit;cursor:pointer;color:#1b2333}' +
    '.kz-row b{font-size:1rem}' +
    '.kz-pills{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0 4px}' +
    '.kz-p{font-size:.76rem;border-radius:999px;padding:2px 8px;border:1px solid #cfd6e4;color:#556;background:#fff}' +
    '.kz-p.on{background:#1f9d55;border-color:#1f9d55;color:#fff}' +
    '.kz-p.go{background:#f2b531;border-color:#f2b531;color:#3a2a00}' +
    '.kz-p.no{background:#d64545;border-color:#d64545;color:#fff}' +
    '.kz-p.na{background:#eef0f4;border-color:#eef0f4;color:#8a90a0;text-decoration:line-through}' +
    '.kz-meta{font-size:.82rem;color:#667}' +
    '.kz-due{display:inline-block;font-size:.8rem;background:#fff2cc;color:#6b4d00;border-radius:8px;padding:1px 7px;margin-inline-start:6px}' +
    '.kz-due.late{background:#fde2e2;color:#8a1f1f}' +
    '.kz-card{background:#fff;border:1px solid #e1e6ef;border-radius:16px;padding:12px;margin:0 0 10px}' +
    '.kz-card h3{margin:0 0 8px;font-size:1.02rem}' +
    '.kz-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}' +
    '.kz-h h2{margin:0;font-size:1.25rem}' +
    '.kz-per{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #f0f2f6}' +
    '.kz-per:first-of-type{border-top:0}' +
    '.kz-per .nm{flex:1;min-width:0}' +
    '.kz-per small{display:block;color:#778;font-size:.78rem}' +
    '.kz-ic{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:36px;border-radius:10px;padding:0 10px;font-size:.85rem;text-decoration:none;color:#fff;background:#17468F}' +
    '.kz-ic.wa{background:#25D366}' +
    '.kz-bars{display:flex;gap:4px;align-items:flex-end;height:54px;margin:6px 0 2px}' +
    '.kz-bars span{flex:1;background:#d9e3f5;border-radius:4px 4px 0 0;position:relative;min-height:3px}' +
    '.kz-bars span.cur{background:#9db7e6}' +
    '.kz-bars span i{position:absolute;top:-17px;left:0;right:0;text-align:center;font-style:normal;font-size:.72rem;color:#334}' +
    '.kz-wk{display:flex;gap:4px;font-size:.68rem;color:#889}' +
    '.kz-wk span{flex:1;text-align:center}' +
    '.kz-g{border-top:1px solid #eef1f6;padding:10px 0 4px}' +
    '.kz-g:first-of-type{border-top:0;padding-top:0}' +
    '.kz-gh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.kz-gh b{font-size:1rem}' +
    '.kz-ai{font-size:.76rem;background:#eef4ff;color:#17468F;border-radius:8px;padding:2px 8px}' +
    '.kz-ai button{border:0;background:none;color:#17468F;text-decoration:underline;font:inherit;cursor:pointer;padding:0 0 0 4px}' +
    '.kz-hint{font-size:.8rem;color:#667;margin:4px 0}' +
    '.kz-sts{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}' +
    '.kz-s{border:1px solid #cfd6e4;background:#fff;border-radius:10px;padding:6px 10px;font:inherit;font-size:.85rem;cursor:pointer;color:#223}' +
    '.kz-s.on.sel{background:#1f9d55;border-color:#1f9d55;color:#fff}' +
    '.kz-s.go.sel{background:#f2b531;border-color:#f2b531;color:#3a2a00}' +
    '.kz-s.no.sel{background:#d64545;border-color:#d64545;color:#fff}' +
    '.kz-s.na.sel{background:#8a90a0;border-color:#8a90a0;color:#fff}' +
    '.kz-why{width:100%;box-sizing:border-box;border:1px solid #dde3ee;border-radius:10px;padding:7px 9px;font:inherit;font-size:.88rem;margin:2px 0 6px}' +
    '.kz-step{display:flex;gap:8px;align-items:flex-start;font-size:.88rem;padding:3px 0;cursor:pointer}' +
    '.kz-step input{margin-top:3px}' +
    '.kz-bk{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 0}' +
    '.kz-lnk{border:0;background:none;color:#17468F;font:inherit;font-size:.9rem;cursor:pointer;padding:4px 0;text-decoration:underline}' +
    '.kz-hist{font-size:.84rem;padding:5px 0;border-top:1px solid #f0f2f6;white-space:pre-wrap}' +
    '.kz-hist:first-of-type{border-top:0}' +
    '.kz-hist small{color:#778}' +
    '.kz-bar{position:sticky;bottom:0;z-index:20;background:#0f2f61;color:#fff;border-radius:16px 16px 0 0;padding:10px 12px 12px;margin:12px -4px 0;box-shadow:0 -6px 18px rgba(0,0,0,.18)}' +
    '.kz-bar .kz-pos{font-size:.82rem;opacity:.85;display:flex;justify-content:space-between;gap:8px}' +
    '.kz-bar .kz-lnk{color:#cfe0ff}' +
    '.kz-bar .kz-chip{background:transparent;color:#fff;border-color:#5b7bb5}' +
    '.kz-bar .kz-chip.on{background:#fff;color:#0f2f61;border-color:#fff}' +
    '.kz-bar textarea{width:100%;box-sizing:border-box;border-radius:10px;border:0;padding:7px 9px;font:inherit;font-size:.9rem;margin:6px 0}' +
    '.kz-bar .btn{margin:6px 0 0}' +
    '.kz-dial{display:flex;gap:8px;align-items:center;margin:6px 0}' +
    '.kz-dial .kz-ic{flex:1;height:42px;font-size:1rem}' +
    '.kz-send textarea{width:100%;box-sizing:border-box;min-height:120px;border:1px solid #dde3ee;border-radius:12px;padding:9px;font:inherit}';
  document.head.appendChild(s);
}
function kzBody() {
  if (!kzKey()) return '';
  var D = kzD(), rows = ovRows();
  var h = KZ.msg ? '<div class="msg" style="margin:0 0 10px">' + esc(KZ.msg) + '</div>' : '';
  if (!D || !rows) return h + '<p class="h">' + esc(UI.kzLoading) + '</p>';
  if (KZ.send) return h + kzSendHtml();
  if (KZ.open) { var o = kzRow(KZ.open); if (o) return h + kzCardHtml(o); KZ.open = ''; }
  return h + kzListHtml();
}
function kzListHtml() {
  var D = kzD() || {}, all = kzRows(), now = Date.now(), R = D.round || {};
  var Q = kzQueue(), undec = 0, due = 0;
  all.forEach(function (o) { undec += kzUndec(o); var b = kzBackT(o.k.back); if (b && b <= now) due++; });
  var h = '<div class="kz-top">' +
    '<button class="btn p" onclick="kzPlay()">' + esc(UI.kzPlay) + (Q.list.length ? ' · ' + esc(fill(UI.kzPlayN, { n:Q.list.length })) : '') + '</button>' +
    '<button class="btn g" onclick="kzSendStart()">' + esc(UI.kzSendBtn) + '</button></div>';
  h += '<p class="kz-sum">' + esc(fill(UI.kzSum, { n:all.length, u:undec, d:due })) +
    (R.start ? ' · ' + esc(fill(UI.kzRndFrom, { d:new Date(R.start).getDate() + '.' + (new Date(R.start).getMonth() + 1) })) : '') +
    ' · <button class="kz-lnk" onclick="kzNewRnd()">' + esc(UI.kzNewRnd) + '</button>' +
    ' · <button class="kz-lnk" onclick="kzLoad(true);ovLoad(true)">' + esc(UI.kzRefresh) + '</button></p>';
  var F = KZ.filt;
  h += '<div class="kz-chips">' + [['all', UI.kzFiltAll], ['need', UI.kzFiltNeed], ['due', UI.kzFiltDue]].map(function (x) {
    return '<button class="kz-chip' + (F === x[0] ? ' on' : '') + '" onclick="kzFilt(\'' + x[0] + '\')">' + esc(x[1]) + '</button>';
  }).join('') + '</div>';
  var list = all.filter(function (o) {
    if (F === 'need') return kzUndec(o) > 0 || KZ_G.some(function (g) { return kzG(o, g).src; });
    if (F === 'due') return !!o.k.back;
    return true;
  });
  if (F === 'due') list.sort(function (a, b) { return kzBackT(a.k.back) - kzBackT(b.k.back); });
  h += '<div class="kz-list">' + list.map(kzRowHtml).join('') + '</div>';
  return h;
}
function kzLastTxt(o) {
  var L = o.r.last;
  if (!L || !L.t) return UI.kzNoContact;
  return fill(UI.kzLastRow, { t:whenTxt(L.t), res:L.kind === 'wa' ? UI.kzWa : L.res === 'yes' ? UI.kzResYes : L.res === 'no' ? UI.kzResNo : UI.kzDialed,
                              name:L.name || '' });
}
function kzDueTag(o) {
  if (!o.k.back) return '';
  var t = kzBackT(o.k.back), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  return '<span class="kz-due' + (t < d0.getTime() ? ' late' : '') + '">' + esc(fill(UI.kzBackTag, { d:kzBackNice(o.k.back) })) + '</span>';
}
function kzPillsHtml(o) {
  return '<div class="kz-pills">' + KZ_G.map(function (g) {
    var x = kzG(o, g);
    return '<span class="kz-p ' + (x.st || '') + '" title="' + esc(kzStName(x.st)) + '">' + esc(kzGShort(g)) + '</span>';
  }).join('') + '</div>';
}
function kzRowHtml(o) {
  return '<button class="kz-row" onclick="kzOpen(\'' + esc(o.code) + '\')"><b>' + esc(kzShortName(o.name)) + '</b>' + kzDueTag(o) +
    kzPillsHtml(o) + '<span class="kz-meta">' + esc(kzLastTxt(o)) + '</span></button>';
}
function kzWkLbl(iso) { var p = String(iso).split('-'); return p.length === 3 ? (+p[2]) + '.' + (+p[1]) : ''; }
function kzBarsHtml(arr, weeks) {
  var mx = Math.max.apply(null, arr.concat([1]));
  return '<div class="kz-bars">' + arr.map(function (n, i) {
    return '<span class="' + (i === arr.length - 1 ? 'cur' : '') + '" style="height:' + Math.max(6, Math.round(n / mx * 100)) + '%"><i>' + n + '</i></span>';
  }).join('') + '</div><div class="kz-wk">' + weeks.map(function (w) { return '<span>' + esc(kzWkLbl(w)) + '</span>'; }).join('') + '</div>';
}
function kzHint(o, g) {
  var s = o.sig, D = kzD() || {}, ok = (D.sig && D.sig.ok) || {};
  if (!s) return '';
  if (g === 'w' || g === 'c') {
    if (!ok.st) return '';
    var wk = (s.st || []).filter(function (n) { return n > 0; }).length;
    return fill(UI.kzHintSt, { n:wk });
  }
  if (g === 'a') return ok.app ? fill(UI.kzHintA, { n:(s.app || [])[5] || 0, p:(s.app || [])[4] || 0 }) : '';
  if (g === 'd') return ok.dads ? fill(UI.kzHintD, { n:s.dads || 0, a:s.dadA || 0 }) : '';
  return '';
}
function kzGoalHtml(o, g) {
  var x = kzG(o, g), c = esc(o.code), steps = kzSteps(g), hint = kzHint(o, g);
  var h = '<div class="kz-g"><div class="kz-gh"><b>' + esc(kzGName(g)) + '</b>' +
    (x.src ? '<span class="kz-ai">' + esc(UI.kzAi) + '<button onclick="kzAiOk(\'' + c + '\',\'' + g + '\')">' + esc(UI.kzAiOk) + '</button></span>' : '') + '</div>';
  if (hint) h += '<div class="kz-hint">' + esc(hint) + '</div>';
  h += '<div class="kz-sts">' + ['on', 'go', 'no', 'na'].map(function (st) {
    return '<button class="kz-s ' + st + (x.st === st ? ' sel' : '') + '" onclick="kzSt(\'' + c + '\',\'' + g + '\',\'' + st + '\')">' + esc(kzStName(st)) + '</button>';
  }).join('') + '</div>';
  h += '<input class="kz-why" id="kz-why-' + c + '-' + g + '" type="text" maxlength="400" placeholder="' +
    esc(x.st === 'no' || x.st === 'na' ? UI.kzWhyNo : UI.kzWhy) + '" value="' + esc(x.why || '') +
    '" onchange="kzWhy(\'' + c + '\',\'' + g + '\',this.value)">';
  if (x.st !== 'na') h += steps.map(function (t, i) {
    var on = (x.s || []).indexOf(i) >= 0;
    return '<label class="kz-step"><input type="checkbox"' + (on ? ' checked' : '') + ' onchange="kzStep(\'' + c + '\',\'' + g + '\',' + i + ',this.checked)"><span>' + esc(t) + '</span></label>';
  }).join('');
  return h + '</div>';
}
function kzBackHtml(o) {
  var c = esc(o.code), open = !!KZ.bk[o.code];
  if (!open) return '<button class="kz-lnk" onclick="kzBackTog(\'' + c + '\')">' +
    esc(o.k.back ? fill(UI.kzBackTag, { d:kzBackNice(o.k.back) }) + (o.k.bwhy ? ' · ' + fill(UI.kzDueWhy, { t:o.k.bwhy }) : '') : UI.kzBackSet) + '</button>';
  var tm = /(\d{2}:\d{2})$/.exec(o.k.back || ''), day = kzBackT(o.k.back) ? kzIso(new Date(kzBackT(o.k.back))) : '';
  return '<div><input class="kz-why" id="kz-bkw-' + c + '" type="text" maxlength="200" placeholder="' + esc(UI.kzBackWhy) + '" value="' + esc(o.k.bwhy || '') + '">' +
    '<div class="kz-bk">' + [[0, UI.kzBackToday], [1, UI.kzBackTmrw], [2, UI.kzBack2], [7, UI.kzBackWeek]].map(function (x) {
      return '<button class="kz-chip" onclick="kzBackQuick(\'' + c + '\',' + x[0] + ')">' + esc(x[1]) + '</button>';
    }).join('') +
    '<label class="kz-chip">' + esc(UI.kzBackDate) + ' <input type="date" id="kz-bkd-' + c + '" value="' + day + '" onchange="if(this.value)kzSetBack(\'' + c + '\',this.value)"></label>' +
    '<label class="kz-chip">' + esc(UI.kzBackTime) + ' <input type="time" id="kz-bkt-' + c + '" value="' + (tm ? tm[1] : '') + '"></label>' +
    (o.k.back ? '<button class="kz-lnk" onclick="kzSetBack(\'' + c + '\',\'\')">' + esc(UI.kzBackCancel) + '</button>' : '') +
    '<button class="kz-lnk" onclick="kzBackTog(\'' + c + '\')">' + esc(UI.kzClose) + '</button></div></div>';
}
function kzPicHtml(o) {
  var D = kzD() || {}, S = D.sig || {}, s = o.sig, wk = S.weeks || [], ok = S.ok || {}, h = '';
  if (o.r.note) h += '<p class="kz-hint">' + esc(fill(UI.kzPicNote, { t:o.r.note })) + '</p>';
  if (s && ok.app) h += '<div class="kz-hint">' + esc(UI.kzPicApp) + (o.r.reg ? ' · ' + esc(fill(UI.kzPicReg, { n:o.r.reg })) : '') + '</div>' + kzBarsHtml(s.app || [0, 0, 0, 0, 0, 0], wk);
  if (s && ok.st && (s.st || []).some(function (n) { return n > 0; })) {
    var nm = Object.keys(s.stn || {}).sort(function (a, b) { return s.stn[b] - s.stn[a]; }).slice(0, 3);
    h += '<div class="kz-hint" style="margin-top:12px">' + esc(UI.kzPicSt) + '</div>' + kzBarsHtml(s.st, wk) +
      (nm.length ? '<div class="kz-hint">' + esc(fill(UI.kzPicStN, { t:nm.join(' · ') })) + '</div>' : '');
  } else if (ok.st) h += '<div class="kz-hint">' + esc(UI.kzPicNoSt) + '</div>';
  if (s && ok.dads) h += '<div class="kz-hint">' + esc(fill(UI.kzHintD, { n:s.dads || 0, a:s.dadA || 0 })) + '</div>';
  if (!s) h += '<div class="kz-hint">' + esc(UI.kzPicNone) + '</div>';
  return h + '<div class="kz-hint" style="font-size:.72rem">' + esc(UI.kzPicWeeks) + '</div>';
}
function kzPplHtml(o) {
  var c = esc(o.code), P = kzPeople(o);
  if (!P.length) return '<p class="kz-hint">' + esc(UI.kzNoPpl) + '</p>';
  return P.map(function (p) {
    var ok = digits(p.phone).length >= 9, k = esc(p.k);
    return '<div class="kz-per"><span class="nm">' + esc(p.name || '') + '<small>' + esc(kzRole(p)) + (ok ? '' : ' · ' + esc(UI.kzNoPhone)) + '</small></span>' +
      (ok ? '<a class="kz-ic" href="tel:' + digits(p.phone) + '" onclick="kzDial(\'' + c + '\',\'' + k + '\')">' + esc(UI.kzDial) + '</a>' +
            '<a class="kz-ic wa" target="_blank" rel="noopener" href="https://wa.me/' + waNum(p.phone) + '" onclick="kzDial(\'' + c + '\',\'' + k + '\',\'wa\')">' + esc(UI.kzWa) + '</a>' : '') +
      '</div>';
  }).join('');
}
function kzHistHtml(o) {
  var out = [], L = o.r.last;
  if (L && L.t) out.push('<div class="kz-hist"><small>' + esc(kzLastTxt(o)) + '</small>' + (L.note ? '\n' + esc(fill(UI.kzLastNote, { t:L.note })) : '') + '</div>');
  (typeof ovJnlOf === 'function' ? ovJnlOf(o.r) : []).slice(0, 3).forEach(function (j) {
    out.push('<div class="kz-hist"><small>' + esc(j.t ? whenTxt(j.t) : '') + (j.by ? ' · ' + esc(j.by) : '') + '</small>\n' + esc(String(j.x || '').slice(0, 400)) + '</div>');
  });
  return out.length ? out.join('') : '<p class="kz-hint">' + esc(UI.kzNoContact) + '</p>';
}
function kzCardHtml(o) {
  var C = KZ.call, inCall = !!(C && C.list[C.i] === o.code);
  var h = '<div class="kz-h"><h2>' + esc(kzShortName(o.name)) + '</h2>' +
    (inCall ? '' : '<button class="back" onclick="kzClose()">' + esc(UI.kzBackList) + '</button>') + '</div>';
  if (inCall && C.due[o.code] && o.k.back) {
    var late = kzBackT(o.k.back) < new Date().setHours(0, 0, 0, 0);
    h += '<div class="msg" style="margin:0 0 10px">' + esc(fill(UI.kzDueBox, { d:kzBackNice(o.k.back) }) + (late ? UI.kzDueLate : '')) +
      (o.k.bwhy ? '<br>' + esc(fill(UI.kzDueWhy, { t:o.k.bwhy })) : '') + '</div>';
  }
  h += '<div class="kz-card"><h3>' + esc(UI.kzPplH) + '</h3>' + kzPplHtml(o) + '</div>';
  h += '<div class="kz-card"><h3>' + esc(UI.kzPicH) + '</h3>' + kzPicHtml(o) + '</div>';
  h += '<div class="kz-card"><h3>' + esc(UI.kzGoalsH) + '</h3>' + KZ_G.map(function (g) { return kzGoalHtml(o, g); }).join('') + '</div>';
  h += '<div class="kz-card"><h3>' + esc(UI.kzBackH) + '</h3>' + kzBackHtml(o) + '</div>';
  h += '<div class="kz-card"><h3>' + esc(UI.kzHistH) + '</h3>' + kzHistHtml(o) + '</div>';
  if (inCall) h += kzBarHtml(o);
  return h;
}
function kzBarHtml(o) {
  var C = KZ.call, c = esc(o.code), P = kzPhones(o), p = kzPerson(o, C.who) || P[0];
  var h = '<div class="kz-bar"><div class="kz-pos"><span>' + esc(fill(UI.kzPos, { i:C.i + 1, n:C.list.length })) +
    (C.due[o.code] ? ' · <b>' + esc(UI.kzPosDue) + '</b>' : '') + '</span><span>' +
    (C.i > 0 ? '<button class="kz-lnk" onclick="kzPrev()">' + esc(UI.kzPrev) + '</button> ' : '') +
    '<button class="kz-lnk" onclick="kzStop()">' + esc(UI.kzExit) + '</button></span></div>';
  if (P.length > 1) h += '<div class="kz-chips" style="margin:8px 0 0">' + P.map(function (q) {
    return '<button class="kz-chip' + (p && q.k === p.k ? ' on' : '') + '" onclick="kzWho(\'' + esc(q.k) + '\')">' + esc(String(q.name || '').replace(/^\s*הרב\s+/, '').split(/\s+/)[0] || kzRole(q)) + '</button>';
  }).join('') + '</div>';
  if (p) {
    h += '<div style="margin:8px 0 0"><b>' + esc(p.name || '') + '</b> <small>' + esc(kzRole(p)) + '</small></div>' +
      '<div class="kz-dial"><a class="kz-ic" href="tel:' + digits(p.phone) + '" onclick="kzDial(\'' + c + '\',\'' + esc(p.k) + '\')" dir="ltr">' + esc(p.phone) + '</a>' +
      '<a class="kz-ic wa" target="_blank" rel="noopener" href="https://wa.me/' + waNum(p.phone) + '" onclick="kzDial(\'' + c + '\',\'' + esc(p.k) + '\',\'wa\')">' + esc(UI.kzWa) + '</a></div>' +
      '<div class="kz-chips">' + [['yes', UI.kzResYes], ['no', UI.kzResNo]].map(function (x) {
        return '<button class="kz-chip' + (C.res === x[0] ? ' on' : '') + '" onclick="kzRes(\'' + x[0] + '\')">' + esc(x[1]) + '</button>';
      }).join('') + '</div>' +
      '<textarea id="kz-note" rows="2" placeholder="' + esc(UI.kzNotePh) + '" oninput="KZ.call.note=this.value">' + esc(C.note || '') + '</textarea>';
  }
  h += '<button class="btn p" onclick="kzNext()">' + esc(C.i + 1 < C.list.length ? UI.kzNext : UI.kzNextLast) + '</button></div>';
  return h;
}
function kzSendHtml() {
  var S = KZ.send, o = kzRow(S.list[S.i]);
  if (!o) { kzSendNext(); return ''; }
  var p = kzSendTo(o), txt = S.txt[o.code] || kzSendText(o);
  return '<div class="kz-send"><div class="kz-h"><h2>' + esc(UI.kzSendH) + '</h2><button class="back" onclick="kzSendStop()">' + esc(UI.kzExit) + '</button></div>' +
    '<p class="kz-sum">' + esc(fill(UI.kzSendPos, { i:S.i + 1, n:S.list.length })) + '</p>' +
    '<div class="kz-card"><h3>' + esc(kzShortName(o.name)) + '</h3>' +
    '<p class="kz-hint">' + esc((p ? p.name + ' · ' + kzRole(p) : '')) + '</p>' + kzPillsHtml(o) +
    '<p class="kz-hint">' + esc(kzLastTxt(o)) + '</p>' +
    '<div class="kz-hint">' + esc(UI.kzSendLbl) + '</div><textarea id="kz-send-t">' + esc(txt) + '</textarea>' +
    '<div class="kz-top" style="margin-top:8px"><a class="btn p" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="#" onclick="return kzSendGo(this)">' +
      esc(S.did === o.code ? UI.kzSendAgain : UI.kzSendOpen) + '</a>' +
    '<button class="btn g" onclick="kzSendNext()">' + esc(S.did === o.code ? UI.kzSendNext : UI.kzSendSkip) + '</button></div></div></div>';
}
