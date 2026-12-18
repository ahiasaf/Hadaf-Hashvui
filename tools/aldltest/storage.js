// כמה גיליונות אחסון וקישורים ישנים (8.99.832 · SCRIPT_VERSION 373) — בריף 18.12 "תיקון ארכיון העלונים".
// node tools/aldltest/storage.js → קוד 1 אם בדיקה נכשלה. מזהים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.base64Decode = function (s) { return Array.prototype.slice.call(Buffer.from(s, 'base64')).map(function (b) { return b > 127 ? b - 256 : b; }); };
c.Utilities.newBlob = function (b) { return { getDataAsString: function () { return Buffer.from(b.map(function (x) { return x & 255; })).toString('latin1'); } }; };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { return c.aldlRoute_({ parameter: p }); }
function pdf(tag) { return Buffer.concat([Buffer.from('%PDF-1.4\n1 0 obj << /Type /Page >>\n'), Buffer.alloc(100000, 65), Buffer.from(tag)]).toString('base64'); }
function whole(id) {
  var r = get({ alon: 'get', id: id, p: '0' });
  if (r.status !== 'ok') return r.status;
  var all = r.data;
  for (var i = 1; i < r.np; i++) all += get({ alon: 'get', id: id, p: String(i) }).data;
  return all;
}
function nSS() { return Object.keys(W.made || {}).length; }
function ssOf(id) { var k = Object.keys(W.made).filter(function (s) { return W.made[s].getSheetByName('f_' + id); }); return k; }
var put = function (o) { return c.aldlPut_(o); };

// 1. התקנה ישנה: רק ALDL_FILES_SS (בלי הרשימה). העלון הראשון נכנס אליו.
var a1 = pdf('a1');
ok(put({ ty: 'שבת', id: 'Amg9sh1', mas: 'מגילה', daf: 'ט', title: 'עלון מגילה ט', data: a1 }).status === 'ok', 'first put');
var FIRST = W.props.ALDL_FILES_SS;
ok(FIRST && nSS() === 1 && ssOf('Amg9sh1')[0] === FIRST, 'stored in the original storage sheet');

// 2. הגיליון הישן "מלא" — העותק החדש נכתב לגיליון חדש, הישן לא נגע, ושניהם נקראים.
c.ALDL_SS_CAP_ = 45000 * 2;
var b1 = pdf('b1');
ok(put({ ty: 'חוברת', id: 'Amg9bk1', mas: 'מגילה', daf: 'ט', title: 'חוברת מגילה ט', data: b1 }).status === 'ok', 'put when full');
var ALL = JSON.parse(W.props.ALDL_FILES_SS_ALL || '[]');
ok(nSS() === 2 && ALL.length === 2 && ALL[0] === FIRST && ssOf('Amg9bk1')[0] === ALL[1], 'new storage sheet, old one first in the map', ALL);
ok(W.props.ALDL_FILES_SS === FIRST, 'old pointer unchanged');
ok(whole('Amg9sh1') === a1, 'old copy still opens from the old sheet');
ok(whole('Amg9bk1') === b1, 'new copy opens from the new sheet');

// 3. שמירה שנכשלה בגיליון מלא למחצה — ניסיון נוסף בגיליון חדש, והקובץ זהה.
c.ALDL_SS_CAP_ = 45000 * 6;           // בגיליון 2 כבר 3 חתיכות = חצי
var tgt = W.made[ALL[1]], origIns = tgt.insertSheet;
tgt.insertSheet = function (nm) { var s = origIns.call(tgt, nm); s.getRange = function () { throw new Error('This action would increase the size of the workbook above the limit'); }; return s; };
var a2 = pdf('a2');
var r3 = put({ ty: 'שבת', id: 'Amg10s1', mas: 'מגילה', daf: 'י', title: 'עלון מגילה י', data: a2 });
tgt.insertSheet = origIns;
ALL = JSON.parse(W.props.ALDL_FILES_SS_ALL);
ok(r3.status === 'ok' && nSS() === 3 && ssOf('Amg10s1')[0] === ALL[2], 'failure in half-full sheet → retried in a new one', r3);
ok(!tgt.getSheetByName('f_Amg10s1'), 'partial tab removed from the failing sheet');
ok(whole('Amg10s1') === a2, 'retried copy identical');

// 4. כשל בגיליון שעוד רחוק מחצי — לא נפתח עוד גיליון, ושורת שגיאה; הרשימה לא משתנה.
c.ALDL_SS_CAP_ = 45000 * 20;
var t3 = W.made[ALL[2]], ins3 = t3.insertSheet;
t3.insertSheet = function (nm) { var s = ins3.call(t3, nm); s.getRange = function () { throw new Error('timeout'); }; return s; };
var r4 = put({ ty: 'חוברת', id: 'Amg10b1', mas: 'מגילה', daf: 'י', title: 'חוברת מגילה י', data: pdf('x') });
t3.insertSheet = ins3;
ok(r4.status === 'error' && nSS() === 3, 'no new sheet for a failure in a sheet that is not full', r4);
ok(get({ alon: 'list' }).rows.length === 3, 'list unchanged after failure');

// 5. מהדורה חדשה מחליפה — הקישור הישן נפתח לנוכחית של אותה מסכת, דף וסוג.
var a3 = pdf('a3');
ok(put({ ty: 'שבת', id: 'Amg10s2', mas: 'מגילה', daf: 'י', title: 'עלון מגילה י', data: a3 }).status === 'ok', 'new edition');
var L = get({ alon: 'list' }).rows;
ok(L.filter(function (r) { return r.mas === 'מגילה' && r.daf === 'י' && r.ty === 'שבת'; }).length === 1 && L.some(function (r) { return r.id === 'Amg10s2'; }), 'one active edition per daf+type', L);
ok(whole('Amg10s1') === a3, 'old id → current edition');
var g = get({ alon: 'get', id: 'Amg10s1', p: '0' });
ok(/Amg10s2|10s2/.test(g.name) || g.name.indexOf('mg10s2'.slice(-5)) >= 0, 'served file named after the current edition', g.name);
ok(whole('Amg9sh1') === a1 && whole('Amg9bk1') === b1, 'previous weeks still open');

// 6. סוג אחר לא מתערבב; מזהה שלא היה — לא נמצא.
var b2 = pdf('b2');
ok(put({ ty: 'חוברת', id: 'Amg9bk2', mas: 'מגילה', daf: 'ט', title: 'חוברת מגילה ט', data: b2 }).status === 'ok', 'booklet update');
ok(whole('Amg9bk1') === b2, 'old booklet id → new booklet');
ok(whole('Amg9sh1') === a1, 'shabbat sheet of same daf untouched');
ok(get({ alon: 'get', id: 'Anever1' }).status === 'none', 'unknown id → none');

// 7. הנוכחית מוסתרת — הקישור הישן לא חושף דבר.
var h = get({ alon: 'hide', id: 'Amg9bk2', on: '1', key: 'k' });
ok(h.status === 'ok' && get({ alon: 'get', id: 'Amg9bk1' }).status === 'none' && get({ alon: 'get', id: 'Amg9bk2' }).status === 'none', 'hidden current: old link does not open it', h);
get({ alon: 'hide', id: 'Amg9bk2', on: '0', key: 'k' });
ok(whole('Amg9bk1') === b2, 'unhidden: old link opens again');

// 8. עלון "דורש טיפול" שהוחלף אינו מפנה לשום דבר.
c.aldlRow_(c.aldlMeta_().sh, { 'מזהה': 'Afix001', 'מסכת': 'מגילה', 'דף': 'י', 'מצב': 'הוחלף', 'סוג': 'שבת', 'טיפול': 'לא זוהו' });
ok(get({ alon: 'get', id: 'Afix001' }).status === 'none', 'replaced row needing fix → none');

console.log((fails ? 'FAILED ' + fails : 'OK') + ' · ' + n + ' בדיקות');
process.exit(fails ? 1 : 0);
