// סוג העלון, סיווג, כפילות, הסתרה (8.99.749) — בריף "הזנה אוטומטית של עלונים לארגז הכלים".
// node tools/aldltest/types.js → קוד 1 אם בדיקה נכשלה. מזהים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
var files = null;
c.SpreadsheetApp.create = function () { var S = Object.create(Object.getPrototypeOf(W.pub)); S.id = 'FILES'; S.tabs = {}; files = S; return S; };
var realOpen = c.SpreadsheetApp.openById;
c.SpreadsheetApp.openById = function (id) { return id === 'FILES' ? files : realOpen(id); };
c.Utilities.base64Encode = function (b) { return Buffer.from(b.map(function (x) { return x & 255; })).toString('base64'); };
c.Utilities.base64EncodeWebSafe = function (b) { return Buffer.from(b.map(function (x) { return x & 255; })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'); };
c.Utilities.computeDigest = function (a, s) { return Array.prototype.slice.call(require('crypto').createHash('md5').update(String(s)).digest()); };
c.Utilities.DigestAlgorithm = { MD5: 'md5' };
c.Utilities.base64Decode = function (s) { return Array.prototype.slice.call(Buffer.from(s, 'base64')).map(function (b) { return b > 127 ? b - 256 : b; }); };
c.Utilities.newBlob = function (b) { return { getDataAsString: function () { return Buffer.from(b.map(function (x) { return x & 255; })).toString('latin1'); } }; };
var trig = [];
c.ScriptApp.getProjectTriggers = function () { return trig; };
c.ScriptApp.newTrigger = function (fn) {
  var t = { getHandlerFunction: function () { return fn; } };
  var b = { timeBased: function () { return b; }, everyMinutes: function (m) { t.min = m; return b; }, create: function () { trig.push(t); return t; } };
  return b;
};
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { return c.aldlRoute_({ parameter: p }); }
function pdf(tag, kb) {
  return Buffer.concat([Buffer.from('%PDF-1.4\n1 0 obj << /Type /Page >> ' + tag + '\n'), Buffer.alloc((kb || 60) * 1024, 66)]);
}
// הדרייב המדומה: תיקייה ← תת-תיקייה "תענית" ← קבצים.
var blocked = false, dlFail = false;
function F(id, name, buf, t) { return { id: id + 'xxxxxxxxxxxx', name: name, buf: buf, t: t, mime: 'application/pdf' }; }
var root = { name: 'לפרסום', files: [], dirs: [{ name: 'עלון לשבת', files: [], dirs: [] }, { name: 'חוברת מלאה', files: [], dirs: [] }] };
function file(o) {
  return { getId: function () { return o.id; }, getName: function () { return o.name; }, getMimeType: function () { return o.mime; },
    isTrashed: function () { return false; }, getSize: function () { return o.buf.length; },
    getLastUpdated: function () { return new Date(o.t); },
    getBlob: function () { if (dlFail) throw new Error('download failed'); return { getBytes: function () { return Array.prototype.slice.call(o.buf).map(function (b) { return b > 127 ? b - 256 : b; }); } }; } };
}
function it(a) { var i = 0; return { hasNext: function () { return i < a.length; }, next: function () { return a[i++]; } }; }
function folder(d) {
  return { getName: function () { return d.name; }, isTrashed: function () { return false; },
    getFiles: function () { return it(d.files.map(file)); }, getFolders: function () { return it(d.dirs.map(folder)); } };
}
c.DriveApp.getFolderById = function (id) { if (blocked) throw new Error('Permission denied while enabling APIs: drive'); return folder(root); };
c.appendCols_('לומדים', [['מזהה', 'DKIDAAA1'], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד']]);
function list() { return get({ alon: 'list', dev: 'DKIDAAA1' }).rows; }
function sync() { W.cache.m = {}; return c.aldlDrvSync_(); }

// 1. לפני כל דבר: עלון שהועלה ידנית — לא נוגעים בו לעולם.
function list() { return get({ alon: 'list' }).rows; }
function adm() { return get({ alon: 'adm', key: 'k' }).rows; }
function sync() { W.cache.m = {}; return c.aldlDrvSync_(); }
var SH = root.dirs[0], BK = root.dirs[1];

// 1. שתי תיקיות הסוג — כל אחת לקטגוריה שלה, תחת המסכת והדף הנכונים.
SH.files.push(F('s1', 'עלון לשבת, תענית דף ג.pdf', pdf('s1'), 1000));
BK.files.push(F('b1', 'חוברת מלאה מסכת תענית דף ג.pdf', pdf('b1'), 1000));
var s = sync();
var L = list();
var a = L.filter(function (r) { return r.ty === 'שבת'; }), b = L.filter(function (r) { return r.ty === 'חוברת'; });
ok(s.add === 2 && a.length === 1 && b.length === 1, 'two types, one each', [s, L]);
ok(a[0].mas === 'תענית' && a[0].daf === 'ג' && b[0].mas === 'תענית' && b[0].daf === 'ג', 'mas/daf per type', L);

// 2. בשורש "לפרסום" — נקלט כ"דורש סיווג", לא ציבורי.
var r1 = F('r1', 'עלון למסכת מגילה דף ד.pdf', pdf('r1'), 2000);
root.files.push(r1);
s = sync();
var P = adm().filter(function (r) { return r.t === 'עלון למסכת מגילה דף ד'; });
ok(s.pend === 1 && P.length === 1 && P[0].pend && !P[0].ty, 'root → pending', [s, P]);
ok(!list().some(function (r) { return r.mas === 'מגילה'; }), 'pending not public');

// 3. סיווג בניהול — רק בסיסמה; אחרי הסיווג מתפרסם.
ok(get({ alon: 'cls', id: P[0].id, ty: 'שבת' }).status === 'denied', 'cls without key denied');
ok(get({ alon: 'cls', id: P[0].id, ty: 'זה', key: 'k' }).status === 'error', 'cls bad type');
ok(get({ alon: 'cls', id: P[0].id, ty: 'שבת', key: 'k' }).status === 'ok', 'cls ok');
ok(list().some(function (r) { return r.id === P[0].id && r.ty === 'שבת'; }), 'classified → public');
s = sync();
ok(s.add === 0 && s.rep === 0 && !s.pend, 'classified stays (no re-ingest)', s);

// 4. קובץ שמועבר מהשורש לתיקיית סוג (אותה גרסה) — מתפרסם בלי שמירה חוזרת.
var r2 = F('r2', 'חוברת מסכת מגילה דף ה.pdf', pdf('r2'), 3000);
root.files.push(r2);
s = sync();
ok(s.pend === 1, 'second root file pending', s);
var nRows = adm().length;
root.files = root.files.filter(function (f) { return f !== r2; });
BK.files.push(r2);
s = sync();
ok(s.cls === 1 && s.add === 0 && adm().length === nRows, 'moved to type folder → classified, no new row', s);
ok(list().some(function (r) { return r.ty === 'חוברת' && r.mas === 'מגילה' && r.daf === 'ה'; }), 'moved file public as booklet');

// 5. כפילות לפי מסכת+דף: קובץ אחר, אותו סוג, אותו דף — מחליף. סוג אחר באותו דף — לא נוגע.
SH.files.push(F('s2', 'עלון לשבת - מסכת תענית דף ג (מתוקן).pdf', pdf('s2', 70), 4000));
s = sync();
L = list();
a = L.filter(function (r) { return r.ty === 'שבת' && r.mas === 'תענית' && r.daf === 'ג'; });
b = L.filter(function (r) { return r.ty === 'חוברת' && r.mas === 'תענית' && r.daf === 'ג'; });
ok(s.rep === 1 && a.length === 1 && /מתוקן/.test(a[0].t), 'same mas+daf+type → new version replaces', [s, a]);
ok(b.length === 1, 'other type on same daf untouched', b);
// גם העלאה ידנית על אותו דף ואותו סוג — מעדכנת, לא מוסיפה.
ok(c.aldlPut_({ ty: 'שבת', id: 'Aman555', mas: 'תענית', daf: 'ג', title: 'עלון ידני ג', data: pdf('m5').toString('base64') }).status === 'ok', 'manual same daf');
a = list().filter(function (r) { return r.ty === 'שבת' && r.mas === 'תענית' && r.daf === 'ג'; });
ok(a.length === 1 && a[0].id === 'Aman555', 'manual replaces same daf', a);
// העלאה ידנית בלי סוג — נדחית עם סיבה גלויה.
var nt = c.aldlPut_({ id: 'Anoty66', mas: 'תענית', daf: 'ט', title: 'בלי סוג', data: pdf('m6').toString('base64') });
ok(nt.status === 'error' && /סוג/.test(nt.message), 'manual without type refused', nt);

// 6. שם לא מזוהה בתיקיית סוג — נקלט, מתפרסם בשם הגולמי, מסומן "דורש טיפול".
SH.files.push(F('s3', 'Scan_0042.pdf', pdf('s3'), 5000));
s = sync();
var X = list().filter(function (r) { return r.t === 'Scan_0042'; });
ok(s.add === 1 && s.fix === 1 && X.length === 1 && X[0].ty === 'שבת' && !X[0].mas && !X[0].daf, 'unparsed in type folder → published raw', [s, X]);
ok(adm().some(function (r) { return r.t === 'Scan_0042' && r.fx && r.pub; }), 'adm: flagged');
s = sync();
ok(s.add === 0 && !s.fix, 'unparsed not re-ingested', s);

// 7. הסתרה והחזרה.
var hid = X[0].id;
ok(get({ alon: 'hide', id: hid }).status === 'denied', 'hide without key denied');
ok(get({ alon: 'hide', id: hid, key: 'k' }).status === 'ok' && !list().some(function (r) { return r.id === hid; }), 'hidden not public');
s = sync();
ok(s.add === 0 && !list().some(function (r) { return r.id === hid; }), 'hidden stays hidden after sync', s);
ok(get({ alon: 'hide', id: hid, on: '0', key: 'k' }).status === 'ok' && list().some(function (r) { return r.id === hid; }), 'unhide');

// 8. אותו קובץ פעמיים — אין כפילות.
nRows = adm().length; s = sync(); var s2 = sync();
ok(adm().length === nRows && s.add === 0 && s2.add === 0, 'same file twice → no duplicate', [s, s2]);

// 9. סבב קליטה מהניהול / מהבדיקה החיה — רק בסיסמה.
ok(get({ alon: 'dsync' }).status === 'denied', 'dsync without key denied');
var DS = get({ alon: 'dsync', key: 'k' });
ok(DS.status === 'ok' && DS.sync && DS.drv && DS.drv.ok, 'dsync with key', DS);

// 10. לשונית מלפני הסוג — הסוג של כל עלון קיים לפי השם; השאר "דורש סיווג" ולא נעלם.
var W2 = M.makeWorld(), c2 = W2.ctx;
var sh = c2.sheet_('עלונים להורדה');
var OLD = ['מזהה', 'מסכת', 'דף', 'כותרת', 'קובץ', 'עמודים', 'גודל', 'מצב', 'סיבה', 'נוצר', 'פורסם', 'מקור', 'גרסת מקור'];
sh.getRange(1, 1, 1, 13).setValues([OLD]);
sh.getRange(2, 1, 3, 13).setValues([
  ['Aold111', 'תענית', 'ב', 'עלון לשבת, תענית דף ב', 'x.pdf', '4', '100', 'פורסם', '', '2026-11-01 10:00', '2026-11-01 10:00', '', ''],
  ['Aold222', 'תענית', 'ג', 'עלון למסכת תענית דף ג', 'y.pdf', '4', '100', 'פורסם', '', '2026-11-02 10:00', '2026-11-02 10:00', '', ''],
  ['Aold333', 'מגילה', 'ב', 'סיכום מגילה', 'z.pdf', '4', '100', 'פורסם', '', '2026-11-03 10:00', '2026-11-03 10:00', '', '']]);
var MM = c2.aldlMeta_();
var ty = {}; MM.rows.forEach(function (o) { ty[o['מזהה']] = o['סוג']; });
ok(ty.Aold111 === 'שבת' && ty.Aold222 === 'שבת' && ty.Aold333 === '', 'old rows typed by name', ty);
var A2 = c2.aldlRoute_({ parameter: { alon: 'adm', key: 'k' } }).rows;
ok(A2.length === 3 && A2.filter(function (r) { return r.pub && !r.ty; }).length === 1, 'unclassified old row still in admin', A2);
var L2 = c2.aldlRoute_({ parameter: { alon: 'list' } }).rows;
ok(L2.length === 2, 'public = typed only', L2);

console.log((fails ? 'FAILED ' + fails : 'OK') + ' · ' + n + ' בדיקות');
process.exit(fails ? 1 : 0);
