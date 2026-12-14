/**
 * @OnlyCurrentDoc
 */
/* ============================================================
   בדיקת "פעמון עם קוד חד-פעמי" — גיליון בדיקה נפרד, קובץ דמה.
   ============================================================
   לא מחובר לריפו ולא לגיליון האפליקציה. הרשאות: הגיליון הזה בלבד
   (spreadsheets.currentonly) וקריאה מהדרייב.

   הרצף:
   1. ?a=code      ← קוד אקראי חד-פעמי, תקף 2 דקות.
   2. אינסטינקט כותב את הקוד בעמודה C של שורת הבקשה (כתיבה שגוגל מאמתת).
   3. ?a=go&code=X ← מטפל רק בשורה שהקוד שלה X, אם X הונפק כאן, בתוקף
                     ולא נוצל. קורא את הקובץ שבעמודה B ורושם גודל ו-SHA-256.
   מי שאין לו הרשאת עריכה לגיליון יכול לקבל קוד, אבל לא לכתוב אותו —
   ולכן לא מפעיל כלום. אין שעון. */

var HEAD_ = ['מזהה בקשה', 'מזהה קובץ', 'קוד', 'גודל', 'SHA-256', 'טופל ב', 'שגיאה'];
var TTL_ = 120;
var MAX_BYTES_ = 8 * 1024 * 1024;
var MAX_CODES_PER_MIN_ = 30;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var out;
  if (p.a === 'code') out = issue_();
  else if (p.a === 'go') out = go_(String(p.code || ''));
  else out = { ok: false, error: 'bad-action' };
  console.log('bell ' + (p.a || '-') + ' ' + (out.ok ? 'ok' : out.error));
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function issue_() {
  var cache = CacheService.getScriptCache();
  var min = 'n:' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(min) || 0);
  if (n >= MAX_CODES_PER_MIN_) return { ok: false, error: 'busy' };
  cache.put(min, String(n + 1), 120);
  var code = Utilities.getUuid().replace(/-/g, '');
  cache.put('c:' + code, '1', TTL_);
  return { ok: true, code: code, ttl: TTL_ };
}

function go_(code) {
  if (!/^[a-f0-9]{32}$/.test(code)) return { ok: false, error: 'bad-code' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'busy' };
  try {
    var cache = CacheService.getScriptCache();
    if (!cache.get('c:' + code)) return { ok: false, error: 'expired-or-used' };
    var sh = sheet_(), last = sh.getLastRow();
    var rows = last > 1 ? sh.getRange(2, 1, last - 1, HEAD_.length).getDisplayValues() : [];
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][2]).trim() !== code) continue;
      cache.remove('c:' + code);
      if (rows[i][5]) return { ok: false, error: 'already-done', row: i + 2 };
      var r = probeFile_(String(rows[i][1]).trim());
      sh.getRange(i + 2, 4, 1, 4).setValues([[r.size || '', r.sha256 || '',
        new Date().toISOString(), r.error || '']]);
      return r.error ? { ok: false, error: r.error, row: i + 2 }
                     : { ok: true, row: i + 2, size: r.size, sha256: r.sha256 };
    }
    return { ok: false, error: 'no-row' };
  } finally {
    lock.releaseLock();
  }
}

function sheet_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (!sh.getLastRow()) sh.getRange(1, 1, 1, HEAD_.length).setValues([HEAD_]);
  return sh;
}

function probeFile_(fid) {
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(fid)) return { error: 'bad-id' };
  try {
    var f = DriveApp.getFileById(fid);
    var size = f.getSize();
    if (size > MAX_BYTES_) return { error: 'too-big' };
    var dig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, f.getBlob().getBytes());
    return { size: size, sha256: dig.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('') };
  } catch (err) {
    return { error: 'not-found' };
  }
}
