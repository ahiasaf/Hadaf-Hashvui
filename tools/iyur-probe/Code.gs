/* ============================================================
   בדיקת "פתיחת כתובת" מהצ'אט — פרויקט Apps Script נפרד, לבדיקה בלבד.
   ============================================================
   בודק דבר אחד: האם אינסטינקט מצליח לפתוח כתובת, לעקוב אחרי ההפניה
   של גוגל (script.google.com ← script.googleusercontent.com) ולקרוא
   את התשובה.

   אין לו שום הרשאה (oauthScopes ריק ב-appsscript.json): לא דרייב, לא
   גיליון, לא גיטהאב, ולא נתונים. הוא מחזיר תשובה קבועה ולא קורא שום
   דבר. לכן מותר לפרוס אותו לכל אחד.

   CHECK_WORD — מילה שאחיאסף כותב כאן בעורך לפני הפריסה, ולא שומר בריפו
   ולא אומר לאינסטינקט. אם אינסטינקט מחזיר אותה — הוא באמת קרא את
   התשובה. n — מזהה קצר מהצ'אט, רק לרישום ב-Executions.

   קריאה של קובץ פרטי מהדרייב נבדקת בנפרד, רק דרך חיבור שמאמת מי פונה. */

var CHECK_WORD = 'CHANGE-ME';

function doGet(e) { return probeOut_(e); }
function doPost(e) { return probeOut_(e); }

function probeOut_(e) {
  var n = String((e && e.parameter && e.parameter.n) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 20);
  console.log('probe n=' + n);
  return ContentService.createTextOutput(JSON.stringify({ ok: true, word: CHECK_WORD, n: n }))
    .setMimeType(ContentService.MimeType.JSON);
}
