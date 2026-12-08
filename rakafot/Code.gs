// ============================================================
// גבעת הרקפות — שליחת עדכון לדיירים (פרויקט צדדי, לא חלק מהדף השבועי).
//
// סקריפט צמוד לגיליון הפרטי. הפריסה: "רץ בשם המשתמש שנכנס",
// ולכן הקריאה והכתיבה נעשות בהרשאות שלו בגיליון — מי שהגיליון
// לא שותף איתו לא מקבל ממנו כלום (גם לא את המיילים, שמגיעים רק אליו
// לכפתור המייל). אין כאן שמות, טלפונים או מיילים:
// הכול נקרא מהגיליון בזמן ריצה. ES5 בלבד.
// ============================================================

var RK_TABS = ['אחיאסף', 'אוראל'];
var RK_MSG_TAB = 'הודעה';
// עמודות (1 = A): נשלח · שם · סימון · מייל · נשלח במייל · טלפון 1 · טלפון 2 · בניין · דירה · שורה במקור
var RK_C = { sent: 1, name: 2, tag: 5, mail: 6, msent: 7, ph1: 8, ph2: 9, bld: 10, apt: 11, src: 14 };
function rkOn_(v, d) { return v === true || String(d).toUpperCase() === 'TRUE' || d === 'כן'; }

function doGet() {
  return HtmlService.createHtmlOutputFromFile('page')
    .setTitle('עדכון דיירים — הרקפות')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function rkSS_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function rkRow_(v, d, i) {
  return {
    r: i + 1,
    sent: rkOn_(v[RK_C.sent - 1], d[RK_C.sent - 1]),
    mail: String(d[RK_C.mail - 1] || '').trim(),
    msent: rkOn_(v[RK_C.msent - 1], d[RK_C.msent - 1]),
    name: d[RK_C.name - 1],
    tag: d[RK_C.tag - 1],
    ph: [d[RK_C.ph1 - 1], d[RK_C.ph2 - 1]],
    bld: d[RK_C.bld - 1],
    apt: d[RK_C.apt - 1],
    src: d[RK_C.src - 1]
  };
}

// הכול בבת אחת: שתי הלשוניות, הנוסח (B1) ונושא המייל (B2). בלי הערות.
function rkData() {
  var ss = rkSS_();
  var out = { tabs: [], msg: '' };
  var m = ss.getSheetByName(RK_MSG_TAB);
  out.msg = m ? m.getRange('B1').getDisplayValue() : '';
  out.subj = m ? m.getRange('B2').getDisplayValue() : '';
  for (var t = 0; t < RK_TABS.length; t++) {
    var sh = ss.getSheetByName(RK_TABS[t]);
    var rows = [];
    if (sh && sh.getLastRow() > 1) {
      var rg = sh.getRange(1, 1, sh.getLastRow(), RK_C.src);
      var V = rg.getValues(), D = rg.getDisplayValues();
      for (var i = 1; i < V.length; i++) {
        if (!String(D[i][RK_C.name - 1]).trim() && !String(D[i][RK_C.src - 1]).trim()) continue;
        rows.push(rkRow_(V[i], D[i], i));
      }
    }
    out.tabs.push({ name: RK_TABS[t], rows: rows });
  }
  return out;
}

// סימון / ביטול. כותבים רק אחרי שווידאנו שבשורה עדיין יושב אותו דייר
// (אותו "שורה במקור" ואותו שם). זז — מחפשים אותו; לא נמצא בדיוק אחד — לא כותבים.
// col: 'mail' — עמודת "נשלח במייל"; אחרת "נשלח".
function rkSet(tab, row, src, name, val, col) {
  if (RK_TABS.indexOf(tab) < 0) return { ok: false, e: 'tab' };
  var lock = LockService.getDocumentLock() || LockService.getUserLock();
  if (!lock.tryLock(15000)) return { ok: false, e: 'busy' };
  try {
    var sh = rkSS_().getSheetByName(tab);
    if (!sh) return { ok: false, e: 'tab' };
    var last = sh.getLastRow();
    var same = function (r) {
      if (r < 2 || r > last) return false;
      var d = sh.getRange(r, 1, 1, RK_C.src).getDisplayValues()[0];
      return String(d[RK_C.src - 1]) === String(src) && String(d[RK_C.name - 1]) === String(name);
    };
    var at = row;
    if (!same(at)) {
      var D = sh.getRange(1, 1, last, RK_C.src).getDisplayValues(), hit = [];
      for (var i = 1; i < D.length; i++) {
        if (String(D[i][RK_C.src - 1]) === String(src) && String(D[i][RK_C.name - 1]) === String(name)) hit.push(i + 1);
      }
      if (hit.length !== 1) return { ok: false, e: 'moved' };
      at = hit[0];
    }
    var cell = sh.getRange(at, col === 'mail' ? RK_C.msent : RK_C.sent);
    var cur = cell.getValue();
    // תיבת סימון (TRUE/FALSE) — כותבים בוליאני; טקסט — כן/לא.
    if (typeof cur === 'string' && cur !== '') cell.setValue(val ? 'כן' : 'לא');
    else cell.setValue(!!val);
    SpreadsheetApp.flush();
    var back = cell.getValue();
    var got = back === true || back === 'כן';
    if (got !== !!val) return { ok: false, e: 'verify' };
    return { ok: true, r: at, sent: got };
  } finally {
    lock.releaseLock();
  }
}
