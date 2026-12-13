/* ============================================================
   בדיקת הפעלה מהצ'אט — פרויקט Apps Script נפרד, לבדיקה בלבד.
   ============================================================
   לא חלק מהאפליקציה ואינו נפרס אוטומטית (ה-workflow פורס רק את
   apps-script.gs). מודבקים ידנית לפרויקט חדש ב-script.google.com.

   מה הוא עושה: מקבל מזהה של קובץ אחד בדרייב ומזהה בקשה, ומחזיר את
   הגודל ואת ה-SHA-256 של הקובץ. לא כותב לשום מקום: ההרשאה היחידה
   היא קריאה מהדרייב (appsscript.json), ואין לו גישה לגיליונות או
   לגיטהאב.

   בלי סוד: מותר רק קובץ שנמצא בתיקיית המעבר הפרטית, בבעלות החשבון
   שפרס את הסקריפט, ושהשם שלו מתחיל ב-"req-<מזהה הבקשה>". רק מי שיכול
   לכתוב לתיקייה הפרטית יכול ליצור קובץ כזה. כל כישלון מחזיר אותה
   תשובה ("denied"), כדי שאי אפשר יהיה לגשש אחרי קבצים.

   הגדרה: מאפייני הסקריפט ← TRANSIT_FOLDER = מזהה תיקיית המעבר.
   פרמטרים: f (מזהה הקובץ), r (מזהה הבקשה). GET או POST. */

var MAX_BYTES_ = 8 * 1024 * 1024;

function doGet(e) { return probeReply_(probe_(e && e.parameter)); }

function doPost(e) {
  var p = (e && e.parameter) || {};
  if ((!p.f || !p.r) && e && e.postData && e.postData.contents) {
    try { p = JSON.parse(e.postData.contents) || {}; } catch (x) { p = {}; }
  }
  return probeReply_(probe_(p));
}

function probeReply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function probe_(p) {
  var t0 = Date.now();
  p = p || {};
  var fid = String(p.f || ''), req = String(p.r || '');
  var no = { ok: false, error: 'denied', r: req.slice(0, 40) };
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(fid) || !/^[A-Za-z0-9]{6,40}$/.test(req)) {
    console.log('probe: bad-params');
    return no;
  }
  var folder = PropertiesService.getScriptProperties().getProperty('TRANSIT_FOLDER') || '';
  if (!folder) { console.log('probe: no-folder'); return no; }
  try {
    var f = DriveApp.getFileById(fid);
    var inFolder = false, it = f.getParents();
    while (it.hasNext()) { if (it.next().getId() === folder) { inFolder = true; break; } }
    var me = Session.getEffectiveUser().getEmail();
    var owner = f.getOwner();
    var mine = !!(owner && me && owner.getEmail() === me);
    var named = String(f.getName()).indexOf('req-' + req) === 0;
    if (!inFolder || !mine || !named || f.isTrashed()) {
      console.log('probe: denied r=' + req);
      return no;
    }
    var size = f.getSize();
    if (size > MAX_BYTES_) { console.log('probe: too-big r=' + req); return { ok: false, error: 'too-big', r: req }; }
    var dig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, f.getBlob().getBytes());
    var hex = dig.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
    console.log('probe: ok r=' + req + ' size=' + size);
    return { ok: true, r: req, size: size, sha256: hex, ms: Date.now() - t0, at: new Date().toISOString() };
  } catch (err) {
    console.log('probe: denied r=' + req);
    return no;
  }
}
