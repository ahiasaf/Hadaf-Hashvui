/* ============================================================
   HappyGift — הפקת שוברים דרך ה-API (8.99.679)
   ============================================================
   כל הקריאות ל-HappyGift — רק כאן, בצד השרת. הסיסמה רק במשתני הסביבה
   של Vercel; לא בקוד, לא בגיט, לא בלוגים (אין כאן console.log בכלל).

   משתני סביבה:
     HAPPYGIFT_USER             — שם המשתמש (חובה)
     HAPPYGIFT_APP_PASSWORD     — Application Password (חובה)
     HAPPYGIFT_PURCHASE_ORDER   — מספר הזמנת הרכש (חובה)
     HAPPYGIFT_BASE_URL         — לא חובה; ברירת מחדל — הכתובת מהתיעוד (apidev)

   מי מורשה: רק מי שמחזיק את סיסמת הסקריפט (READ_KEY) — הבקשה עוברת קודם
   לסקריפט (action:'hg'), והוא דוחה בלי הסיסמה. בלי אישור הסקריפט — אין
   פנייה ל-HappyGift.

   **סדר מחייב בהזמנה:** UUID → נשמר בגיליון ונקרא חזרה (pre) → רק אז הבקשה
   ל-HappyGift → הקוד, התוקף והקישור נשמרים מיד (save). שמירה שנכשלה —
   הקודים חוזרים למסך של אחיאסף, וניסיון חוזר עם **אותו** מזהה (תוך 3 שעות)
   מחזיר מ-HappyGift את אותה תשובה בלי הזמנה כפולה.

   פעולות (POST JSON): coupons · order · list · stock · auto · stop · resume · bud.

   **auto (8.99.704, אחיאסף):** מזמין לבד את מה שחסר — זוכה שבחר פרס ואין לו שובר במלאי,
   ושובר "ארוחה לארבעה" אחד מוכן לשולחן הזוכה. **כמה להזמין — רק הסקריפט מחליט** (need),
   ו-pre בודק שוב תחת נעילה שעדיין חסר; שובר שהופק נכנס מיד למלאי (stock), ומשם לזוכה
   (vchFill_) עם התראה. נקרא מהסקריפט (hgAuto_, כל שעה ואחרי בחירת פרס) ומהניהול.
   ============================================================ */
var GS = 'https://script.google.com/macros/s/AKfycbyaLr78iFMbHYVvNOVKbAjiQsy3Hk2FeL5vUaKo5euf_m4MinMqVIScFCvkjFBnpyNt/exec';
var crypto = require('crypto');
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function env() {
  var e = process.env;
  return {
    user: String(e.HAPPYGIFT_USER || '').trim(),
    pass: String(e.HAPPYGIFT_APP_PASSWORD || '').trim(),
    po: String(e.HAPPYGIFT_PURCHASE_ORDER || '').trim(),
    base: String(e.HAPPYGIFT_BASE_URL || 'https://apidev.happygift4u.co/wp-json/api/v1').trim().replace(/\/+$/, '')
  };
}
function missing(E) {
  var m = [];
  if (!E.user) m.push('HAPPYGIFT_USER');
  if (!E.pass) m.push('HAPPYGIFT_APP_PASSWORD');
  if (!/^\d+$/.test(E.po)) m.push('HAPPYGIFT_PURCHASE_ORDER');
  return m;
}
function bodyOf(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  var parse = function (t) { try { return JSON.parse(t || '{}'); } catch (e) { return {}; } };
  if (typeof req.body === 'string') return Promise.resolve(parse(req.body));
  if (Buffer.isBuffer(req.body)) return Promise.resolve(parse(req.body.toString('utf8')));
  return new Promise(function (ok) {
    var ch = [], n = 0;
    req.on('data', function (c) { n += c.length; if (n < 65536) ch.push(c); });
    req.on('end', function () { ok(parse(Buffer.concat(ch).toString('utf8'))); });
    req.on('error', function () { ok({}); });
  });
}
async function timed(u, opt, ms) {
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms);
  opt.signal = ac.signal;
  try { return await fetch(u, opt); } finally { clearTimeout(t); }
}
/* הסקריפט (המסד). */
async function gs(key, o) {
  o.action = 'hg'; o.key = key;
  try {
    var r = await timed(GS, { method: 'POST', redirect: 'follow', body: JSON.stringify(o),
                              headers: { 'Content-Type': 'text/plain;charset=utf-8' } }, 25000);
    var t = await r.text();
    try { return JSON.parse(t); } catch (e) { return { status: 'error', message: 'gs ' + r.status }; }
  } catch (e) { return { status: 'error', message: 'gs-net' }; }
}
/* HappyGift. מחזיר { http, j } או { net: 1 } — בלי לזרוק. */
async function hg(E, path, headers, body, ms) {
  var h = { 'Authorization': 'Basic ' + Buffer.from(E.user + ':' + E.pass).toString('base64'),
            'Accept': 'application/json' };
  for (var k in headers) h[k] = headers[k];
  var opt = { method: 'POST', headers: h, redirect: 'follow' };
  if (body !== undefined) { h['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  try {
    var r = await timed(E.base + path, opt, ms || 20000), t = await r.text(), j = null;
    try { j = JSON.parse(t); } catch (e) { j = null; }
    return { http: r.status, j: j, txt: j ? '' : String(t).slice(0, 300) };
  } catch (e) { return { net: 1 }; }
}
/* תיאור שגיאה — בלי קודים, בלי טוקן. */
function why(R) {
  if (R.net) return 'אין תשובה מ-HappyGift (רשת/זמן)';
  var j = R.j || {};
  return ('HTTP ' + R.http + ' ' + [j.code, j.message, j.error].filter(function (x) { return x && typeof x === 'string'; }).join(' · ') +
          (R.txt ? ' ' + R.txt.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 120) : '')).trim().slice(0, 300);
}
function tokenOf(j) {
  if (!j) return '';
  return String(j.token || (j.data && j.data.token) || '');
}
/* רשימת הקופונים — המבנה המדויק לא ידוע; מחפשים מערך של אובייקטים עם id. */
function couponsOf(j) {
  var c = null;
  [j && j.coupons, j && j.data && j.data.coupons, j && j.data, j && j.result, j].some(function (x) {
    if (Array.isArray(x) && x.length && typeof x[0] === 'object') { c = x; return true; }
    return false;
  });
  return (c || []).slice(0, 500).map(function (o) {
    return { id: o.id, name: o.name, makat: o.makat, isLoaded: o.isLoaded, price: o.price,
             from: o.voucherValueFromAmount, until: o.voucherValueUntilAmount,
             suppliers: Array.isArray(o.suppliers) ? o.suppliers.length : o.suppliers,
             keys: Object.keys(o).slice(0, 40) };
  });
}
function codesOf(j) {
  var a = j && j.data && Array.isArray(j.data.codes) ? j.data.codes : [];
  return a.filter(function (o) { return o && o.code; }).map(function (o) {
    return { code: String(o.code), validity: String(o.validity || ''), link: String(o.link || '') };
  });
}

/* הקטלוג לתלמיד: רק מה שמשרת אותו (תמונה, תיאור, איך ואיפה מממשים, תנאים), טקסט נקי בלי HTML. */
function plain(h, n) {
  return String(h == null ? '' : h)
    .replace(/<\s*(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, n || 1500);
}
function url(u) { u = String(u || '').trim(); return /^https:\/\//i.test(u) ? u.slice(0, 500) : ''; }
function catOf(j) {
  var a = j && j.data && Array.isArray(j.data.coupons) ? j.data.coupons : [], o = {};
  a.slice(0, 200).forEach(function (c) {
    if (!c || !(c.id > 0)) return;
    var pr = c.price != null && c.price !== '' ? +c.price : c.priceList1 != null && c.priceList1 !== '' ? +c.priceList1 : c.voucherValue != null ? +c.voucherValue : '';
    o[String(c.id)] = {
      n: plain(c.name, 160), price: pr === '' || isNaN(pr) ? '' : pr, pic: url(c.picture),
      sd: plain(c.shortDescription, 400), d: plain(c.description, 2500), m: plain(c.methodOfRealization, 1500), sp: plain(c.smallPrint, 1500),
      sup: (Array.isArray(c.suppliers) ? c.suppliers : []).slice(0, 12).map(function (s) {
        return { n: plain(s && s.companyName, 80), ph: String(s && s.Phone || '').replace(/[^\d+\-]/g, '').slice(0, 20), w: url(s && s.siteAddress) };
      }).filter(function (s) { return s.n; })
    };
  });
  return o;
}
/* הזמנה אחת: pre (נשמר ונקרא חזרה) → התחברות → הזמנה → save. budget: התקציב נגמר. */
async function orderOne(E, key, d) {
  var cid = parseInt(d.cid, 10), amt = d.amt === '' || d.amt == null ? null : Number(d.amt);
  if (!(cid > 0)) return { status: 'error', message: 'בחרו קופון' };
  if (amt !== null && !(amt > 0)) return { status: 'error', message: 'סכום לא תקין' };
  var u = String(d.u || '').toLowerCase(), again = !!u;
  if (again && !UUID.test(u)) return { status: 'error', message: 'מזהה עסקה לא תקין' };
  if (!again) u = crypto.randomUUID();
  /* 1. המזהה נשמר אצלנו — לפני כל פנייה ל-HappyGift. באוטומטי — רק אם עדיין חסר (נבדק בסקריפט). */
  var pre = await gs(key, { op: 'pre', u: u, cid: cid, cn: String(d.cn || '').slice(0, 120), amt: amt === null ? '' : amt,
                            p: d.p || '', pr: d.pr === '' || d.pr == null ? '' : d.pr, how: d.how || 'ידני' });
  if (!pre || pre.status !== 'ok') return { status: pre && pre.status === 'denied' ? 'denied' : pre && pre.status === 'noneed' ? 'noneed' : 'error',
                                           message: pre && pre.status === 'noneed' ? 'כבר לא חסר' : 'המזהה לא נשמר — לא נשלחה הזמנה', u: u };
  if (pre.again && (pre.st === 'הופק' || pre.st === 'נכנס למלאי')) return { status: 'ok', u: u, saved: true, had: 1 };
  /* 2. התחברות — טוקן חדש לכל הזמנה. */
  var L = await hg(E, '/login', {});
  var tok = L.net ? '' : tokenOf(L.j);
  if (!tok) {
    var m1 = 'התחברות נכשלה: ' + why(L);
    await gs(key, { op: 'fail', u: u, m: m1 });
    return { status: 'error', message: m1, u: u };
  }
  /* 3. ההזמנה, עם המזהה כמפתח למניעת כפילות. */
  var c = { couponId: cid, amount: 1 };
  if (amt !== null) c.chargeAmount = amt;
  /* **הניסיון החוזר — רק עם אותו טוקן** (נמצא בהרצה החיה 7.12, בניגוד לתיעוד): מזהה עסקה עם טוקן אחר
     נדחה ב-transaction_token_mismatch, ולכן אין דרך לקבל את הקוד אחר כך. מנסים שוב כאן, באותה בקשה. */
  var O, body = { PurchaseOrder: parseInt(E.po, 10), coupons: [c] }, tries = 0;
  while (true) {
    O = await hg(E, '/create_order_without_sms', { 'X-Portal-Token': tok, 'External-Transaction-Id': u }, body, 30000);
    tries++;
    if (!(O.net || O.http === 409) || tries >= 4 || (d.until && Date.now() > d.until)) break;
    await new Promise(function (ok) { setTimeout(ok, 3000); });
  }
  var mism = !O.net && /transaction_token_mismatch|transaction_mismatch/.test(JSON.stringify(O.j || '') + (O.txt || ''));
  if (O.net || O.http === 409 || mism) {
    /* לא ידוע אם הוזמן (ואולי חויב) — לא מזמינים שוב לבד: עצירה עם מזהה העסקה, לבדיקה מול HappyGift. */
    await gs(key, { op: 'unk', u: u, m: why(O) });
    return { status: 'unknown', message: why(O), u: u };
  }
  var codes = codesOf(O.j);
  if (O.http !== 200 || !codes.length) {
    var m2 = why(O);
    await gs(key, { op: 'fail', u: u, m: m2 });
    return { status: 'error', message: m2, u: u, budget: /amount_exceeded|budget/i.test(m2) ? 1 : 0,
             top: O.j && typeof O.j === 'object' ? Object.keys(O.j).slice(0, 30) : [] };
  }
  /* 4. הקוד, התוקף והקישור — נשמרים מיד. */
  var sv = await gs(key, { op: 'save', u: u, codes: codes, m: String((O.j && O.j.code) || 'success').slice(0, 60) });
  var saved = !!(sv && sv.status === 'ok');
  return { status: 'ok', u: u, saved: saved, again: again, codes: codes,
           extra: O.j && O.j.data ? Object.keys(O.j.data).filter(function (k) { return k !== 'codes'; }).slice(0, 20) : [],
           message: saved ? '' : 'השמירה נכשלה — הקודים כאן בלבד. "ניסיון חוזר" עם אותו מזהה ישמור אותם.' };
}

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  var out = function (o) { res.statusCode = 200; res.end(JSON.stringify(o)); };
  if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return; }
  var d = await bodyOf(req), key = String(d.key || ''), op = String(d.op || '');
  if (!key) return out({ status: 'denied' });

  if (op === 'list') return out(await gs(key, { op: 'list' }));
  if (op === 'stock') return out(await gs(key, { op: 'stock', u: String(d.u || ''), p: String(d.p || '') }));

  var E = env(), miss = missing(E);

  if (op === 'coupons') {
    var ok = await gs(key, { op: 'ok' });
    if (!ok || ok.status !== 'ok') return out({ status: ok && ok.status === 'denied' ? 'denied' : 'error', message: ok && ok.message });
    if (miss.length) return out({ status: 'noenv', miss: miss });
    var R = await hg(E, '/login_and_get_coupons', {});
    if (R.net || R.http !== 200) return out({ status: 'error', message: why(R), base: E.base });
    return out({ status: 'ok', base: E.base, coupons: couponsOf(R.j),
                 top: R.j && typeof R.j === 'object' ? Object.keys(R.j).slice(0, 30) : [],
                 hasToken: !!tokenOf(R.j) });
  }

  if (op === 'order') {
    if (miss.length) {
      var ok2 = await gs(key, { op: 'ok' });
      if (!ok2 || ok2.status !== 'ok') return out({ status: 'denied' });
      return out({ status: 'noenv', miss: miss });
    }
    var R1 = await orderOne(E, key, { cid: d.cid, amt: d.amt, u: d.u, cn: d.cn, how: 'ידני' });
    delete R1.budget;
    return out(R1);
  }

  if (op === 'stop' || op === 'resume' || op === 'bud') {
    return out(await gs(key, { op: op, why: String(d.why || '').slice(0, 200), add: d.add }));
  }

  if (op === 'auto') {
    var t0 = Date.now(), left = function () { return 50000 - (Date.now() - t0); };
    var okA = await gs(key, { op: 'ok' });
    if (!okA || okA.status !== 'ok') return out({ status: okA && okA.status === 'denied' ? 'denied' : 'error', message: okA && okA.message });
    if (miss.length) return out({ status: 'noenv', miss: miss });
    /* 1. הקטלוג — לתצוגה לתלמיד ולמחיר של כל שובר (היתרה). */
    var C = await hg(E, '/login_and_get_coupons', {});
    if (C.net || C.http !== 200) return out({ status: 'error', message: 'רשימת השוברים: ' + why(C) });
    var cat = catOf(C.j);
    await gs(key, { op: 'cat', cat: cat });
    /* 2. מה חסר — רק מהסקריפט. */
    var N = await gs(key, { op: 'need' });
    if (!N || N.status !== 'ok') return out({ status: 'error', message: 'need: ' + (N && (N.message || N.status)) });
    var log = [], more = 0;
    if (N.stop) return out({ status: 'ok', stop: N.stop, log: log });
    var stockIt = async function (u, p) {
      var S = await gs(key, { op: 'stock', u: u, p: p });
      log.push({ k: 'stock', p: p, ok: S && S.status === 'ok' ? 1 : 0, m: S && S.status !== 'ok' ? (S.message || S.status) : '' });
    };
    /* שובר שהופק ולא נכנס למלאי — קודם כול. */
    for (var f = 0; f < (N.fix || []).length; f++) {
      if (left() < 12000) { more = 1; break; }
      await stockIt(N.fix[f].u, N.fix[f].p);
    }
    /* הזמנה שלא ידוע אם עברה — שוב, עם אותו מזהה (HappyGift מחזירה את אותה תשובה עד 3 שעות). */
    for (var q = 0; q < (N.retry || []).length; q++) {
      if (left() < 35000) { more = 1; break; }
      var x = N.retry[q], RR = await orderOne(E, key, { u: x.u, cid: x.cid, amt: x.amt, cn: x.cn, p: x.p, pr: x.pr, how: 'אוטומטי' });
      log.push({ k: 'retry', p: x.p, st: RR.status, m: RR.message || '' });
      if (RR.status === 'ok' && RR.saved) await stockIt(RR.u, x.p);
    }
    /* מה שחסר. */
    var bud = N.bud || {}, stopAll = !!N.nobud;
    var ps = Object.keys(N.need || {});
    for (var i = 0; i < ps.length && !stopAll; i++) {
      var p = ps[i], m = (N.map || {})[p];
      if (!m || !m.cid) { log.push({ k: 'order', p: p, st: 'nomap' }); continue; }
      var cc = cat[String(m.cid)] || {}, price = +cc.price || 0;
      for (var k = 0; k < N.need[p]; k++) {
        if (left() < 35000) { more = 1; break; }
        if (price > 0 && typeof bud.left === 'number' && bud.left < price) {
          await gs(key, { op: 'nobud', m: 'היתרה המשוערת (' + bud.left + ' ₪) קטנה ממחיר השובר (' + price + ' ₪)' });
          log.push({ k: 'order', p: p, st: 'nobud' }); stopAll = true; break;
        }
        var RO = await orderOne(E, key, { until: t0 + 40000, cid: m.cid, amt: m.amt == null ? '' : m.amt, cn: cc.n || '', p: p, pr: price || '', how: 'אוטומטי' });
        log.push({ k: 'order', p: p, st: RO.status, m: RO.message || '' });
        if (RO.budget) { stopAll = true; break; }
        if (RO.status !== 'ok') break;
        if (typeof bud.left === 'number') bud.left -= price;
        if (RO.saved) await stockIt(RO.u, p);
      }
    }
    if (left() < 35000) more = 1;
    return out({ status: 'ok', log: log, more: more });
  }

  return out({ status: 'error', message: 'פעולה לא מוכרת' });
};
