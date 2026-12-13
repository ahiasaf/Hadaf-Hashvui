/* ============================================================
   בדיקת קריאה מאומתת של קובץ פרטי — פרויקט Apps Script נפרד, לבדיקה בלבד.
   ============================================================
   פריסה "Only myself" (access: MYSELF ב-appsscript.json): גוגל עצמה
   דוחה כל מי שלא נכנס לחשבון של בעל הפרויקט, לפני שהקוד כאן רץ.
   ההרשאה היחידה: קריאה מהדרייב. לא כותב לשום מקום. אין שעון.

   f — מזהה קובץ הבדיקה. מחזיר רק גודל ו-SHA-256 (לא את התוכן ולא את
   השם). n — מזהה קצר מהצ'אט, רק לרישום ב-Executions. */

var MAX_BYTES_ = 8 * 1024 * 1024;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var n = String(p.n || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 20);
  var fid = String(p.f || '');
  var out;
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(fid)) {
    out = { ok: false, error: 'bad-id', n: n };
  } else {
    try {
      var f = DriveApp.getFileById(fid);
      var size = f.getSize();
      if (size > MAX_BYTES_) {
        out = { ok: false, error: 'too-big', n: n };
      } else {
        var dig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, f.getBlob().getBytes());
        var hex = dig.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
        out = { ok: true, size: size, sha256: hex, n: n };
      }
    } catch (err) {
      out = { ok: false, error: 'not-found', n: n };
    }
  }
  console.log('auth-probe n=' + n + ' ' + (out.ok ? 'ok' : out.error));
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}
