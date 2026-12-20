/* ============================================================
   ערב אבות ובנים — מצב הערב למסכים שבמחשבים (8.99.842).
   ============================================================
   רק `?erev=pub` (ו-`w=tst` לעולם הבדיקה) — אותה תשובה לכל המסכים: פתוח,
   הדף, השאלות בלי התשובה הנכונה, והאם "לסיים את הערב" נלחץ. נשמרת באתר
   לכמה שניות (Vercel-CDN-Cache-Control), כך ש-150 מחשבים שבודקים כל 15-20
   שניות הם פנייה אחת לגוגל כל כמה שניות — ולא 150, שהיו מתחרים על אותן 30
   ריצות מקבילות של הסקריפט עם שמירת הפרטים של ההורים ועם כל האפליקציה.
   בדפדפן — no-store. הכתובת קבועה (preflight בודק שהיא = APPS_SCRIPT_URL).
   ============================================================ */
var GS = 'https://script.google.com/macros/s/AKfycbyaLr78iFMbHYVvNOVKbAjiQsy3Hk2FeL5vUaKo5euf_m4MinMqVIScFCvkjFBnpyNt/exec';

function one(v) { return Array.isArray(v) ? v[0] : v; }

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.statusCode = 405; res.end(''); return; }
  var w = String(one((req.query || {}).w) || '') === 'tst' ? '&w=tst' : '';
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 12000);
  try {
    var r = await fetch(GS + '?erev=pub' + w + '&vx=1', { redirect: 'follow', signal: ac.signal });
    var body = await r.text();
    if (r.status !== 200 || !/^\s*\{/.test(body)) { res.statusCode = 502; res.end(''); return; }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=4, stale-while-revalidate=8');
    res.statusCode = 200;
    res.end(body);
  } catch (e) {
    res.statusCode = 504; res.end('');
  } finally { clearTimeout(t); }
};
