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

// ברירת מחדל למייל: נכתבת פעם אחת לגיליון (B2/B3) כשהתאים ריקים, ומשם עורכים.
// {שולח} מתחלף בשם הלשונית (אחיאסף / אוראל).
var RK_MAIL_DEF = [
  ['נושא המייל', 'עדכון לבעלי הדירות'],
  ['גוף המייל ({שולח} = שם השולח)', 'שלום רב,\n\nמצורף עדכון לבעלי הדירות.\n\nבברכה,\n{שולח}']
];
// נוסח הוואטסאפ (B1): כשאין בו מלל מלבד הקישור ל-PDF — נכתבת ברכה, והקישור נשאר
// בשורה נפרדת (הוא משמש רק את כפתור ההורדה ואינו נשלח).
// נוסחי הוואטסאפ (B1): כל שורה נוסח, ובכל לחיצה מוגרל אחד — כדי שההודעות לא יהיו זהות.
// נכתבים כשאין מלל מלבד הקישור, או כשיש רק הנוסח הבודד הקודם. הקישור ל-PDF נשאר בשורה נפרדת.
// נוסחים קודמים שהעמוד כתב בעצמו — אם B1 עדיין מחזיק אחד מהם (בלי שינוי ידני), הוא מוחלף בנוכחי.
var RK_WA_OLDS = [
  'חנוכה שמח {שם}, אני שולח לכם מסמך עדכון.',
  [
  'חנוכה שמח {שם}, אני שולח לכם מסמך עדכון.',
  'שלום {שם}, חנוכה שמח! מצרף לכם מסמך עדכון.',
  '{שם} שלום, חג אורים שמח. שולח לכם עדכון בקובץ.',
  'חנוכה שמח {שם} 🕎 שולח לכם מסמך עדכון.',
  'היי {שם}, חג חנוכה שמח. רציתי לשלוח לכם מסמך עדכון.',
  '{שם}, חנוכה שמח ומואר! מעביר לכם מסמך עדכון.',
  'שלום רב {שם}, חנוכה שמח. מצורף מסמך עדכון.',
  'חג שמח {שם}! שולח לכם עכשיו מסמך עדכון.',
  '{שם} שלום, מאחל לכם חנוכה שמח. אני מעביר לכם עדכון.',
  'שלום {שם}, חג אורים שמח! תכף אשלח לכם מסמך עדכון.',
  'חנוכה שמח {שם}! מצרף בהודעה הבאה מסמך עדכון.',
  'היי {שם}, חג שמח ומלא אור. שולח לכם מסמך עם עדכון.',
  '{שם}, חג חנוכה שמח! יש לי בשבילכם מסמך עדכון.',
  'שלום {שם}, חנוכה שמח לכל המשפחה. אני שולח לכם עדכון.',
  '{שם}, שיהיה לכם חג אורים שמח. אני מעביר לכם עדכון.',
  '{שם} שלום וחנוכה שמח! רציתי לעדכן אתכם, שולח מסמך.',
  'חג חנוכה שמח {שם}. אני שולח לכם עכשיו מסמך עדכון.',
  'שלום {שם}, מאחל חנוכה שמח! מצרף לכם עדכון בקובץ.',
  'היי {שם}, חנוכה שמח. שולח לכם מסמך עדכון, תעיינו כשנוח.',
  '{שם}, חג אורים שמח לכם! הנה מסמך עדכון.'
].join('\n')
];
var RK_WA_DEF = [
  'שבוע טוב {שם}, אני שולח לכם מסמך עדכון.',
  'שלום {שם}, שבוע טוב! מצרף לכם מסמך עדכון.',
  '{שם} שלום, שבוע טוב ומבורך. שולח לכם עדכון בקובץ.',
  'שבוע טוב {שם} 🌟 שולח לכם מסמך עדכון.',
  'היי {שם}, שיהיה שבוע מוצלח. רציתי לשלוח לכם מסמך עדכון.',
  '{שם}, שבוע טוב ומוצלח! מעביר לכם מסמך עדכון.',
  'שלום רב {שם}, שבוע טוב. מצורף מסמך עדכון.',
  'שבוע מבורך {שם}! שולח לכם עכשיו מסמך עדכון.',
  '{שם} שלום, מאחל לכם שבוע טוב. אני מעביר לכם עדכון.',
  'שלום {שם}, שבוע נפלא! תכף אשלח לכם מסמך עדכון.',
  'שבוע טוב {שם}! מצרף בהודעה הבאה מסמך עדכון.',
  'היי {שם}, שיהיה לכם שבוע טוב ורגוע. שולח לכם מסמך עם עדכון.',
  '{שם}, שבוע מוצלח! יש לי בשבילכם מסמך עדכון.',
  'שלום {שם}, שבוע טוב לכל המשפחה. אני שולח לכם עדכון.',
  '{שם}, שיהיה לכם שבוע מלא בטוב. אני מעביר לכם עדכון.',
  '{שם} שלום ושבוע טוב! רציתי לעדכן אתכם, שולח מסמך.',
  'שבוע טוב ומבורך {שם}. אני שולח לכם עכשיו מסמך עדכון.',
  'שלום {שם}, מאחל שבוע מוצלח! מצרף לכם עדכון בקובץ.',
  'היי {שם}, שבוע טוב. שולח לכם מסמך עדכון, תעיינו כשנוח.',
  '{שם}, שבוע טוב ובשורות טובות! הנה מסמך עדכון.'
].join('\n');
function rkMsgSeed_(m) {
  var c = m.getRange('B1'), v = c.getDisplayValue();
  var txt = v.replace(/https?:\/\/\S+/g, '').trim();
  var nz = function (x) { return String(x).replace(/\s+/g, ''); }, old = false;
  for (var i = 0; i < RK_WA_OLDS.length; i++) if (nz(RK_WA_OLDS[i]) === nz(txt)) old = true;
  if (txt && !old) return v;
  var link = (v.match(/https?:\/\/\S+/g) || []).join('\n');
  var nv = RK_WA_DEF + (link ? '\n' + link : '');
  try {
    c.setValue(nv);
    m.getRange('A1').setValue('נוסחי הוואטסאפ: כל שורה נוסח, ובכל לחיצה מוגרל אחד ({שם} = שם הדייר). הקישור ל-PDF כאן משמש רק את כפתור ההורדה ולא נשלח.');
  } catch (e) {}
  return nv;
}
function rkMailSeed_(m) {
  var g = m.getRange('A2:B3'), v = g.getValues(), ch = false;
  for (var i = 0; i < 2; i++) {
    if (!String(v[i][1]).trim()) { v[i][1] = RK_MAIL_DEF[i][1]; ch = true; }
    if (!String(v[i][0]).trim()) { v[i][0] = RK_MAIL_DEF[i][0]; ch = true; }
  }
  if (ch) { try { g.setValues(v); } catch (e) {} }
  return v;
}

// הכול בבת אחת: שתי הלשוניות, הנוסח (B1), ונושא וגוף המייל (B2, B3). בלי הערות.
function rkData() {
  var ss = rkSS_();
  var out = { tabs: [], msg: '' };
  var m = ss.getSheetByName(RK_MSG_TAB);
  out.msg = m ? rkMsgSeed_(m) : '';
  var mv = m ? rkMailSeed_(m) : [['', RK_MAIL_DEF[0][1]], ['', RK_MAIL_DEF[1][1]]];
  out.subj = String(mv[0][1]).trim();
  out.mbody = String(mv[1][1]).trim();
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
// השורה של הדייר: קודם המספר שהעמוד מכיר, ואם הגיליון זז — לפי שורה-במקור ושם.
function rkFind_(sh, row, src, name) {
  var last = sh.getLastRow();
  var same = function (r) {
    if (r < 2 || r > last) return false;
    var d = sh.getRange(r, 1, 1, RK_C.src).getDisplayValues()[0];
    return String(d[RK_C.src - 1]) === String(src) && String(d[RK_C.name - 1]) === String(name);
  };
  if (same(row)) return row;
  var D = sh.getRange(1, 1, last, RK_C.src).getDisplayValues(), hit = [];
  for (var i = 1; i < D.length; i++) {
    if (String(D[i][RK_C.src - 1]) === String(src) && String(D[i][RK_C.name - 1]) === String(name)) hit.push(i + 1);
  }
  return hit.length === 1 ? hit[0] : 0;
}

// ה-PDF מהקישור שב'הודעה'!B1 — כקובץ מצורף. קודם ישירות מהדרייב (בהרשאת מי שלוחץ),
// ואם לא — הורדה מהקישור הפתוח. נבדק שזה באמת PDF (מתחיל ב-%PDF), לא דף של גוגל.
function rkIsPdf_(b) {
  try { var x = b.getBytes(); return x.length > 4 && x[0] === 37 && x[1] === 80 && x[2] === 68 && x[3] === 70; } catch (e) { return false; }
}
function rkPdf_() {
  var m = rkSS_().getSheetByName(RK_MSG_TAB);
  var v = m ? m.getRange('B1').getDisplayValue() : '';
  var id = (/(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(v) || [])[1];
  if (!id) return null;
  try {
    var f = DriveApp.getFileById(id), b = f.getBlob();
    if (rkIsPdf_(b)) { b.setName(f.getName()); return b; }
  } catch (e) { console.warn('rkPdf_ drive: ' + e); }
  var urls = ['https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t',
              'https://drive.google.com/uc?export=download&id=' + id];
  for (var i = 0; i < urls.length; i++) {
    try {
      var res = UrlFetchApp.fetch(urls[i], { muteHttpExceptions: true, followRedirects: true });
      var bb = res.getBlob();
      if (res.getResponseCode() === 200 && rkIsPdf_(bb)) {
        var cd = String(res.getHeaders()['Content-Disposition'] || ''), nm = '';
        var fn = /filename\*=UTF-8''([^;]+)/i.exec(cd), f2 = /filename="([^"]+)"/i.exec(cd);
        try { nm = fn ? decodeURIComponent(fn[1]) : (f2 ? f2[1] : ''); } catch (e) {}
        bb.setName(nm || 'עדכון.pdf');
        return bb;
      }
      console.warn('rkPdf_ fetch ' + i + ': ' + res.getResponseCode() + ' ' + bb.getContentType());
    } catch (e) { console.warn('rkPdf_ fetch ' + i + ': ' + e); }
  }
  return null;
}

// ה-PDF לעמוד (base64), לכפתור השיתוף לוואטסאפ.
function rkPdfB64() {
  var b = rkPdf_();
  return b ? { name: b.getName(), b64: Utilities.base64Encode(b.getBytes()) } : null;
}

// שליחת המייל ישירות מהחשבון של מי שלוחץ, עם ה-PDF מצורף, ואז "נשלח במייל".
// הכתובת נלקחת מהגיליון, לא מהעמוד. מי שכבר סומן — לא נשלח לו שוב.
function rkMail(tab, row, src, name, subj, body) {
  if (RK_TABS.indexOf(tab) < 0) return { ok: false, e: 'tab' };
  var lock = LockService.getDocumentLock() || LockService.getUserLock();
  if (!lock.tryLock(15000)) return { ok: false, e: 'busy' };
  try {
    var sh = rkSS_().getSheetByName(tab);
    if (!sh) return { ok: false, e: 'tab' };
    var at = rkFind_(sh, row, src, name);
    if (!at) return { ok: false, e: 'moved' };
    var to = String(sh.getRange(at, RK_C.mail).getDisplayValue()).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { ok: false, e: 'addr' };
    var cell = sh.getRange(at, RK_C.msent), cur = cell.getValue();
    if (cur === true || cur === 'כן') return { ok: true, r: at, already: true };
    if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, e: 'quota' };
    var pdf = rkPdf_();
    if (!pdf) return { ok: false, e: 'pdf' };
    MailApp.sendEmail({ to: to, subject: String(subj || ''), body: String(body || ''), attachments: [pdf] });
    if (typeof cur === 'string' && cur !== '') cell.setValue('כן'); else cell.setValue(true);
    SpreadsheetApp.flush();
    return { ok: true, r: at };
  } finally {
    lock.releaseLock();
  }
}

function rkSet(tab, row, src, name, val, col) {
  if (RK_TABS.indexOf(tab) < 0) return { ok: false, e: 'tab' };
  var lock = LockService.getDocumentLock() || LockService.getUserLock();
  if (!lock.tryLock(15000)) return { ok: false, e: 'busy' };
  try {
    var sh = rkSS_().getSheetByName(tab);
    if (!sh) return { ok: false, e: 'tab' };
    var at = rkFind_(sh, row, src, name);
    if (!at) return { ok: false, e: 'moved' };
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
