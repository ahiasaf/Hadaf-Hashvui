// ספירת התלמידים למפת בית המדרש (SCRIPT_VERSION 293) — ?lapid=cnt מול apps-script.gs בזיכרון.
// node tools/lapidtest/cnt.js → קוד 1 אם בדיקה נכשלה. נתונים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
ok(get({ lapid: 'cnt', f: '1' }).status === 'error', 'no tabs → error');
var z = W.pub.insertSheet('שכבה ז'), h = W.pub.insertSheet("שכבה ח'");
z.d = [['רשימה'], [], ['משפחה', 'פרטי', 'מקבילה'], ['אא', 'בב', 1], ['גג', 'דד', '1'], ['הה', 'וו', 2], ['', '', ''], ['זז', '', 7]];
h.d = [['כותרת'], [], ['מקבילה', 'שם'], [8, 'א'], [8, 'ב'], [3, 'ג'], ['', 'ד']];
var r = get({ lapid: 'cnt', f: '1', callback: 'cb' });
ok(r.status === 'ok', 'ok', r);
ok(r.c['ז1'] === 2 && r.c['ז2'] === 1 && r.c['ז7'] === 1 && r.c['ח8'] === 2 && r.c['ח3'] === 1, 'counts', r.c);
ok(Object.keys(r.c).length === 5, 'no extra keys', r.c);
var txt = JSON.stringify(r);
ok(!/אא|בב|זז|"א"|"ב"/.test(txt), 'no names leaked', txt);
z.d.push(['חח', 'טט', 1]);
ok(get({ lapid: 'cnt' }).c['ז1'] === 2, 'cache without f');
ok(get({ lapid: 'cnt', f: '1' }).c['ז1'] === 3, 'f=1 fresh');
ok(get({ lapid: 'get' }).status === 'ok', 'lapid=get untouched');
console.log(n + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
