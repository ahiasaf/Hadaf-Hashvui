// ארגז הכלים של הרכז (8.99.746) — הגרלת הסכום בלי סיסמה, לפי מכשיר צוות מאושר.
// node tools/sumtest/staff.js. שמות ומזהים מומצאים.
var M = require('../snaptest/mock.js'); var W = M.makeWorld(), c = W.ctx;
var n = 0, fails = 0;
function ok(v, l, x) { n++; if (!v) { fails++; console.log('FAIL', l, x === undefined ? '' : JSON.stringify(x)); } }
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.OVX_MEMO_ = null; c.LRN_ROWS_ = null; }
function get(p) { exec(); var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var fired = 0; c.ghFire_ = function () { fired++; return { status: 'ok' }; };
c.READ_KEY = 'K';
var INST = 'nertamid';
function reg(id, f, g, k, code, extra) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', f], ['משפחה', 'מ'], ['ישיבה', 'י'], ['קוד ישיבה', code || INST],
    ['שכבה', g], ['כיתה', k], ['תפקיד', 'תלמיד'], ['טלפון', '05' + (30000000 + id.charCodeAt(1) * 41)]].concat(extra || []));
}
function learn(id, dafs) {
  dafs.forEach(function (d) { [d + '.', d + ':'].forEach(function (x) { c.appendCols_('לימוד', [['מזהה', id], ['מסלול', 'megila'], ['דף', x]]); }); });
}
reg('S1', 'אבי', 'ט׳', '1'); learn('S1', ['ב', 'ג', 'ד', 'ה']);
reg('S2', 'בני', 'ט', '1'); learn('S2', ['ב', 'ג', 'ד', 'ה', 'ו']);
reg('S3', 'גדי', 'ח׳', '2'); learn('S3', ['ב', 'ג', 'ד', 'ה']);
reg('X1', 'זר', 'ט', '1', 'lapid'); learn('X1', ['ב', 'ג', 'ד', 'ה']);
function staff(dev, nm, role, ph, g, k, inst) {
  inst = inst || INST;
  c.appendCols_('התראות', [['מזהה', dev], ['שם', nm], ['טלפון', ph], ['ישיבה', 'י'],
    ['קוד ישיבה', inst], ['תפקיד', role], ['שכבה', g || ''], ['כיתה', k || '']]);
  c.accAsk_(inst, dev, false);
  c.upsertCols_(c.ACC_TAB, [['מזהה', dev], ['מצב', 'אושר']], 'מזהה');
}
staff('DRAM00001', 'Ram A', 'רב ומחנך', '055' + '0000011', 'ט׳', '1');
staff('DHEAD0001', 'Head A', 'ראש חטיבה', '055' + '0000044');
staff('DLAP00001', 'Head L', 'ראש חטיבה', '055' + '0000077', '', '', 'lapid');
c.ensureCode_(INST, 'zz');
fired = 0;   // ההרשמה של הצוות שולחת התראה לבעלים — לא חלק מהבדיקה
function ids(R) { return (R.L || []).map(function (x) { return x[0]; }).sort().join(','); }

ok(get({ raffle: 'sum4', inst: INST, dev: 'NOPE00001' }).status !== 'ok', 'unknown device → no list');
ok(get({ raffle: 'sumdraw', inst: INST, dev: 'NOPE00001', amt: '5' }).status !== 'ok', 'unknown device → no draw');
ok(get({ raffle: 'sum4', inst: INST }).status === 'denied', 'no key, no dev → denied');
ok(get({ raffle: 'sum4', inst: INST, dev: 'DLAP00001' }).status !== 'ok', 'staff of another yeshiva → no access');
var H = get({ raffle: 'sum4', inst: INST, dev: 'DHEAD0001', f: '1' });
ok(H.status === 'ok' && ids(H) === 'S1,S2,S3', 'head sees whole yeshiva only', H);
var R = get({ raffle: 'sum4', inst: INST, dev: 'DRAM00001' });
ok(R.status === 'ok' && ids(R) === 'S1,S2', 'ram sees his class only', R);
var L = get({ raffle: 'sum4', inst: 'lapid', dev: 'DLAP00001' });
ok(L.status === 'ok' && ids(L) === 'X1', 'lapid staff → lapid', L);
// הגרלה — ר"ם: רק מהכיתה שלו, נרשם עם "צוות"
var seen = {};
for (var k = 0; k < 40; k++) { var D = get({ raffle: 'sumdraw', inst: INST, dev: 'DRAM00001', amt: '20', min: '4', dry: '1' }); seen[D.w && D.w[0]] = 1; }
ok(Object.keys(seen).sort().join(',') === 'S1,S2', 'ram draw — only his class', seen);
var D1 = get({ raffle: 'sumdraw', inst: INST, dev: 'DHEAD0001', amt: '30', min: '5', ses: 'q1' });
ok(D1.status === 'ok' && D1.w[0] === 'S2' && D1.rid, 'head draw min 5 → S2', D1);
var sh = c.sheet_('הגרלת סכום'), v = sh.getDataRange().getValues(), hd = v[0];
ok(v.length === 2 && String(v[1][hd.indexOf('מבצע')]).indexOf('צוות DHEAD0001') === 0 && v[1][hd.indexOf('מוסדות')] === INST, 'recorded as staff', v[1]);
ok(get({ raffle: 'sumdraw', inst: INST, dev: 'DHEAD0001', amt: '30', min: '5', ses: 'q1' }).status === 'error', 'no repeat in session');
// הסיסמה עדיין עובדת כמו קודם
ok(ids(get({ raffle: 'sum4', inst: INST, key: 'K', f: '1' })) === 'S1,S2,S3', 'key path unchanged');
ok(c.sheet_('הגרלות').getLastRow() <= 1, 'weekly raffles tab untouched');
ok(fired === 0, 'no pushes');
console.log(fails ? fails + ' / ' + n + ' FAILED' : 'OK ' + n);
process.exit(fails ? 1 : 0);
