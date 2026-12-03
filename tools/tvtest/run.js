// טבלת הדפים · חזרה בחנוכה (8.99.661) — tvRoute_ מול apps-script.gs ב-vm. node tools/tvtest/run.js
// שמות ומזהים מומצאים.
var M = require('../snaptest/mock.js'); var W = M.makeWorld(), c = W.ctx;
var n = 0, fails = 0;
function ok(v, l, x) { n++; if (!v) { fails++; console.log('FAIL', l, x === undefined ? '' : JSON.stringify(x)); } }
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.OVX_MEMO_ = null; c.LRN_ROWS_ = null; }
function get(p) { exec(); var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
c.READ_KEY = 'K';
var INST = 'nertamid';
function reg(id, f, l, g, k, extra) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', f], ['משפחה', l], ['ישיבה', 'ישיבת נר תמיד'],
    ['קוד ישיבה', INST], ['שכבה', g], ['כיתה', k], ['תפקיד', 'תלמיד'], ['טלפון', '05' + (20000000 + id.charCodeAt(1) * 37)]].concat(extra || []));
}
var BEFORE = new Date('2026-11-20T10:00:00+02:00'), IN = new Date('2026-12-07T19:00:00+02:00'),
    AFTER = new Date('2026-12-20T10:00:00+02:00');
function row(id, tr, d, when, extra) {
  c.appendCols_('לימוד', [['מזהה', id], ['מסלול', tr], ['דף', d], ['קוד ישיבה', INST]].concat(extra || []));
  var sh = c.sheet_('לימוד'), hd = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  sh.getRange(sh.getLastRow(), hd.indexOf('תאריך') + 1).setValue(when);
}
function daf(id, tr, d, when) { row(id, tr, d + '.', when); row(id, tr, d + ':', when); }

reg('S1', 'אבי', 'כהן', 'ט׳', '1'); reg('S2', 'בני', 'לוי', 'ט', '1'); reg('S3', 'גדי', 'מזרחי', 'ח׳', '2');
reg('P1', 'אבא', 'כהן', 'ט׳', '1', [['תפקיד', 'הורה']]);
reg('T1', 'טל', 'בודק', 'ט׳', '1', [['בדיקה', 'כן']]);
function regAt(id, f, l, code, g, k) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', f], ['משפחה', l], ['קוד ישיבה', code], ['שכבה', g], ['כיתה', k], ['תפקיד', 'תלמיד']]);
}
regAt('X1', 'זר', 'אחר', 'lapid', 'ט', '1');
// S1 — מגילה ב–ו לפני החופשה (מסלול נר תמיד), ובחנוכה חזר על ב, ג; על ד רק עמוד א.
['ב', 'ג', 'ד', 'ה', 'ו'].forEach(function (d) { daf('S1', 'megila-nertamid', d, BEFORE); });
daf('S1', 'megila-nertamid', 'ב', IN); daf('S1', 'megila', 'ג', IN); row('S1', 'megila', 'ד.', IN);
// התקדמות באמצע בחלון — לא נספרת.
row('S1', 'megila', 'ה.', IN, [['קטע', '2'], ['מתוך', '9']]); row('S1', 'megila', 'ה:', IN, [['קטע', '2'], ['מתוך', '9']]);
// S2 — מגילה ב לפני; ז שלם בחלון (לא נלמד לפני — עדיין "חזר" = השלים בחלון). ח אחרי החלון.
daf('S2', 'megila', 'ב', BEFORE); daf('S2', 'megila', 'ז', IN); daf('S2', 'megila', 'ח', AFTER);
// S3 — תענית בלבד, חצי דף.
row('S3', 'taanit', 'ב.', BEFORE);
// לב. לבד — דף שלם במגילה.
daf('S3', 'megila', 'ב', BEFORE); row('S3', 'megila', 'לב.', IN);
// בדיקה והורה — בחוץ.
daf('T1', 'megila', 'ג', IN); daf('P1', 'megila', 'ג', IN);

// הרשימה של הישיבה: S1 כפול ברשימה (אותו אדם), ועוד שני תלמידים שלא נרשמו.
var net = c.sheet_('תלמידי הרשת');
net.appendRow(['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי']);
net.appendRow([INST, 'ט', '1', 'כהן', 'אבי']); net.appendRow([INST, 'ט', '1', 'פרץ', 'דני']);
net.appendRow([INST, 'ח', '2', 'שלום', 'הלל']); net.appendRow(['lapid', 'ט', '1', 'זר', 'אחר']);

// צוות: ר"ם של ט׳1, ראש חטיבה.
function staff(dev, nm, role, ph, g, k) {
  c.appendCols_('התראות', [['מזהה', dev], ['שם', nm], ['טלפון', ph], ['ישיבה', 'ישיבת נר תמיד'],
    ['קוד ישיבה', INST], ['תפקיד', role], ['שכבה', g || ''], ['כיתה', k || '']]);
  c.accAsk_(INST, dev, false);
  c.upsertCols_(c.ACC_TAB, [['מזהה', dev], ['מצב', 'אושר']], 'מזהה');
}
staff('DRAM00001', 'Ram A', 'רב ומחנך', '055' + '0000011', 'ט׳', '1');
staff('DHEAD0001', 'Head A', 'ראש חטיבה', '055' + '0000044');
c.ensureCode_(INST, 'zz');

function stu(R, f) { return R.s.filter(function (x) { return x[0] === f; }); }
function has(x, k, mas, d) { return (' ' + ((x[k] || {})[mas] || '') + ' ').indexOf(' ' + d + ' ') >= 0; }

// --- גישה
ok(get({ tavla: INST }).status !== 'ok', 'no dev, no key → no access');
ok(get({ tavla: INST, dev: 'NOPE00001' }).status !== 'ok', 'unknown device → no access');
ok(get({ tavla: 'other', key: 'K' }).status === 'error', 'inst other → error');
var A = get({ tavla: INST, key: 'K', f: '1' });
ok(A.status === 'ok' && A.adm === 1, 'admin ok', A);
// --- תלמידים
var names = A.s.map(function (x) { return x[0] + ' ' + x[1]; }).sort();
ok(JSON.stringify(names) === JSON.stringify(['אבי כהן', 'בני לוי', 'גדי מזרחי', 'דני פרץ', 'הלל שלום']), 'registered + roster-only, no parent/test/other inst, no dup', names);
var s1 = stu(A, 'אבי')[0], s2 = stu(A, 'בני')[0], s3 = stu(A, 'גדי')[0], dn = stu(A, 'דני')[0];
ok(s1[4] === 1 && dn[4] === 0 && dn[2] === 'ט' && dn[3] === '1', 'roster-only flagged, grade/class', dn);
// --- הדפים שנלמדו (כל הזמן)
ok(['ב', 'ג', 'ד', 'ה', 'ו'].every(function (d) { return has(s1, 5, 'megila', d); }), 'S1 learned ב–ו (nertamid track → megila)', s1);
ok(has(s2, 5, 'megila', 'ב') && has(s2, 5, 'megila', 'ז') && has(s2, 5, 'megila', 'ח'), 'S2 learned ב ז ח', s2);
ok(!has(s3, 5, 'taanit', 'ב') && has(s3, 5, 'megila', 'לב') && has(s3, 5, 'megila', 'ב'), 'half daf not, לב. alone yes', s3);
// --- חזרה בחנוכה (נר תמיד פעיל כברירת מחדל)
ok(A.rev.on === 1, 'review on for nertamid by default', A.rev);
ok(has(s1, 6, 'megila', 'ב') && has(s1, 6, 'megila', 'ג'), 'S1 reviewed ב, ג', s1[6]);
ok(!has(s1, 6, 'megila', 'ד') && !has(s1, 6, 'megila', 'ה') && !has(s1, 6, 'megila', 'ו'), 'S1 half / progress / before — not review', s1[6]);
ok(has(s2, 6, 'megila', 'ז') && !has(s2, 6, 'megila', 'ח') && !has(s2, 6, 'megila', 'ב'), 'S2 window bounds', s2[6]);
ok(has(s3, 6, 'megila', 'לב'), 'לב. alone in window', s3[6]);
// --- ישיבה בלי חזרה
regAt('Q1', 'קובי', 'רז', 'givat', 'ז', '1');
var G = get({ tavla: 'givat', key: 'K', f: '1' });
ok(G.status === 'ok' && G.rev.on === 0 && G.s.length === 1 && JSON.stringify(G.s[0][6]) === '{}', 'other inst: table works, no review', G);
// הפעלה מיד, בלי פריסה
ok(get({ tavla: 'givat', op: 'rev', on: '1' }).status === 'denied', 'toggle needs key');
ok(get({ tavla: 'givat', op: 'rev', on: '1', key: 'K' }).on === 1, 'toggle on');
ok(get({ tavla: 'givat', key: 'K', f: '1' }).rev.on === 1, 'now on for givat');
ok(get({ tavla: INST, key: 'K' }).rev.on === 1, 'nertamid still on');
ok(get({ tavla: 'givat', op: 'rev', on: '0', key: 'K' }).on === 0, 'toggle off');
// --- צוות: ראש חטיבה — כולם; ר"ם — רק ט׳1
var H = get({ tavla: INST, dev: 'DHEAD0001' });
ok(H.status === 'ok' && H.s.length === 5 && !H.adm, 'head sees all', H.status);
var R = get({ tavla: INST, dev: 'DRAM00001' });
ok(R.status === 'ok' && R.s.length === 3 && R.s.every(function (x) { return c.amdaNorm_(x[2]) === 'ט' && x[3] === '1'; }) && R.lim, 'ram sees his class only', R.s);
ok(get({ tavla: INST, dev: 'DRAM00001', op: 'rev', on: '0' }).status === 'denied', 'staff cannot toggle');
// --- הלוח: tvr רק בחלון
c.TV_REV_FROM_ = Date.now() - 1000; c.TV_REV_TO_ = Date.now() + 1e6;
var B = get({ board: INST, dev: 'DHEAD0001' });
ok(B.status === 'ok' && B.tvr === 1, 'board says review now', B.status);
c.TV_REV_FROM_ = Date.now() + 1e6; c.TV_REV_TO_ = Date.now() + 2e6;
ok(!get({ board: INST, dev: 'DHEAD0001' }).tvr, 'board: not in window');
// --- ציבורי: op=on לכרטיס בבית — בלי סיסמה, בלי שמות
c.TV_REV_FROM_ = Date.now() - 1000; c.TV_REV_TO_ = Date.now() + 1e6;
var O = get({ tavla: INST, op: 'on' });
ok(O.status === 'ok' && O.on === 1 && O.to === c.TV_REV_TO_ && !O.s, 'op=on: on, no data', O);
ok(get({ tavla: 'givat', op: 'on' }).on === 0, 'op=on: other inst off');
c.TV_REV_FROM_ = Date.now() + 1e6; c.TV_REV_TO_ = Date.now() + 2e6;
ok(get({ tavla: INST, op: 'on' }).on === 0, 'op=on: before window off');
// --- קריאה בלבד: הכרטיסים לא זזו
ok(c.sheet_('זוגות').getLastRow() <= 1 && c.sheet_('הגרלות').getLastRow() <= 1, 'nothing written to pairs/raffles');
console.log(fails ? fails + ' / ' + n + ' FAILED' : 'OK ' + n);
process.exit(fails ? 1 : 0);
