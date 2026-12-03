/* ============================================================
   משחק חנוכה בכיתה — מצב המשחק המשותף לטלפונים (8.99.660).
   ============================================================
   רק `?hqg=st&g=<קוד>` — אותה תשובה לכל הטלפונים בכיתה (בלי מזהה ובלי
   הנכונה לפני החשיפה). נשמרת באתר לשנייה (Vercel-CDN-Cache-Control), כך
   ש-30 טלפונים שבודקים כל שנייה הם בערך פנייה אחת בשנייה לגוגל — במקום
   30, שהתחרו על אותן 30 ריצות מקבילות של הסקריפט עם כל שאר האפליקציה.
   בדפדפן — no-store. הכתובת קבועה (preflight בודק שהיא = APPS_SCRIPT_URL).
   ============================================================ */
var GS = 'https://script.google.com/macros/s/AKfycbyaLr78iFMbHYVvNOVKbAjiQsy3Hk2FeL5vUaKo5euf_m4MinMqVIScFCvkjFBnpyNt/exec';

function one(v) { return Array.isArray(v) ? v[0] : v; }

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  var g = String(one((req.query || {}).g) || '').replace(/\D/g, '').slice(0, 6);
  if (req.method !== 'GET' || g.length !== 5) { res.statusCode = 400; res.end(''); return; }
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 8000);
  try {
    var r = await fetch(GS + '?hqg=st&g=' + g + '&vx=1', { redirect: 'follow', signal: ac.signal });
    var body = await r.text();
    if (r.status !== 200 || !/^\s*\{/.test(body)) { res.statusCode = 502; res.end(''); return; }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=1, stale-while-revalidate=5');
    res.statusCode = 200;
    res.end(body);
  } catch (e) {
    res.statusCode = 504; res.end('');
  } finally { clearTimeout(t); }
};
