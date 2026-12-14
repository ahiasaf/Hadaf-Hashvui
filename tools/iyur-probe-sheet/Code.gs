/**
 * @OnlyCurrentDoc
 */
/* ============================================================
   בדיקה: שורה בגיליון בקשות פרטי מפעילה את הסקריפט — בלי שעון.
   ============================================================
   הגיליון הזה נפרד מהגיליון של האפליקציה. הסקריפט קשור אליו ורשאי
   לגשת רק אליו (spreadsheets.currentonly), ולקרוא מהדרייב בלבד.
   מי שיכול להוסיף שורה — רק מי שיש לו הרשאת עריכה לגיליון (גוגל
   בודקת). כשאינסטינקט כותב שורה, טריגר "שינוי" מפעיל את onRequest_,
   שמטפל רק בשורות שעוד לא טופלו: קורא את הקובץ שבעמודה B ורושם גודל
   ו-SHA-256. לא כותב לריפו ולא לשום מקום אחר. אין שעון ואין סריקה
   של תיקייה.

   הפעלה, פעם אחת: לפתוח את הגיליון ← תפריט "בדיקה" ← "הפעלת הבדיקה"
   ← לאשר הרשאות. זה מתקין את טריגר השינוי. */

var HEAD_ = ['מזהה בקשה', 'מזהה קובץ', 'גודל', 'SHA-256', 'טופל ב', 'שגיאה'];
var MAX_BYTES_ = 8 * 1024 * 1024;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('בדיקה')
    .addItem('הפעלת הבדיקה', 'setupProbe').addToUi();
}

function setupProbe() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheets()[0];
  sh.getRange(1, 1, 1, HEAD_.length).setValues([HEAD_]);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'onRequest_') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onRequest_').forSpreadsheet(ss).onChange().create();
  ScriptApp.newTrigger('onRequest_').forSpreadsheet(ss).onEdit().create();
  SpreadsheetApp.getActive().toast('הבדיקה פעילה');
}

function onRequest_(e) {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(20000)) return;
  try {
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var last = sh.getLastRow();
    if (last < 2) return;
    var rows = sh.getRange(2, 1, last - 1, HEAD_.length).getDisplayValues();
    for (var i = 0; i < rows.length; i++) {
      var fid = String(rows[i][1]).trim();
      if (!fid || rows[i][4]) continue;
      var out = probeFile_(fid);
      sh.getRange(i + 2, 3, 1, 4).setValues([[out.size || '', out.sha256 || '',
        new Date().toISOString() + ' · ' + ((e && e.changeType) || 'edit'), out.error || '']]);
      console.log('sheet-probe row=' + (i + 2) + ' ' + (out.error || 'ok'));
    }
  } finally {
    lock.releaseLock();
  }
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
