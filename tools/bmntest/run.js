// סקר בית המדרש הנודד - מ-8.99.924: שם מהרשימה ואזורים במפה.
// ?bmn=list / ?bmn=ans / ?bmn=res מול apps-script.gs בזיכרון.
// node tools/bmntest/run.js → קוד 1 אם בדיקה נכשלה. נתוני דמה בלבד.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
/* תלמידי לפיד בדמה, ותלמיד של ישיבה אחרת. */
var net = W.priv.insertSheet('תלמידי הרשת');
net.d = [['קוד ישיבה', 'שכבה', 'כיתה', 'משפחה', 'פרטי'],
         ['lapid', 'ז', '1', 'אלף', 'דמה'], ['lapid', 'ז', '1', 'בית', 'דמה'], ['lapid', 'ח', '2', 'גימל', 'דמה'],
         ['other', 'ז', '1', 'זר', 'דמה']];
ok(get({ bmn: 'list' }).status === 'nokey', 'list without k - before key exists');
ok(get({ bmn: 'res' }).status === 'denied', 'res without key denied');
var R = get({ bmn: 'res', key: 'k' });
ok(R.status === 'ok' && R.total === 0 && /^[0-9a-z]{8,20}$/i.test(R.k), 'res makes link key', R);
var K = R.k;
ok(get({ bmn: 'res', key: 'k' }).k === K, 'link key stable');
ok(get({ bmn: 'list', k: 'deadbeefdeadbeef' }).status === 'nokey', 'wrong k');
var L = get({ bmn: 'list', k: K });
ok(L.status === 'ok' && L.rows.length === 3 && L.done.length === 0, 'list: 3 lapid students', L);
ok(JSON.stringify(L).indexOf('זר') < 0, 'other yeshiva not listed');
ok(get({ bmn: 'ans', k: 'bad', gr: 'ז', cl: '1', n: 'אלף דמה', a: 'מכבים' }).status === 'nokey', 'ans wrong k');
ok(get({ bmn: 'ans', k: K, gr: 'ז', cl: '1', n: 'אלף דמה', a: '' }).status === 'error', 'ans without areas');
ok(get({ bmn: 'ans', k: K, gr: 'ז', cl: '1', n: 'לא קיים', a: 'מכבים' }).message === 'noname', 'name not in roster');
var r = get({ bmn: 'ans', k: K, gr: 'ז', cl: '1', n: 'אלף דמה', a: 'מכבים|רעות|גמזו' });
ok(r.status === 'ok' && r.saved, 'first answer saved', r);
r = get({ bmn: 'ans', k: K, gr: 'ז', cl: '1', n: 'אלף דמה', a: 'מוריה' });
ok(r.status === 'ok' && r.dup && !r.saved, 'same name again → dup', r);
ok(get({ bmn: 'ans', k: K, gr: 'ח', cl: '2', n: 'גימל דמה', a: 'רעות' }).saved, 'second student saved');
L = get({ bmn: 'list', k: K });
ok(L.done.length === 2 && L.done.indexOf('ז|1|אלף דמה') >= 0, 'list shows who answered', L.done);
R = get({ bmn: 'res', key: 'k' });
var m = {}; (R.list || []).forEach(function (x) { m[x.p] = x.n; });
ok(R.total === 2 && m['רעות'] === 2 && m['מכבים'] === 1 && m['גמזו'] === 1 && !m['מוריה'], 'counts per area', R);
ok(!W.pub.getSheetByName('בית מדרש נודד - תשובות'), 'answers tab not in public sheet');
var T = W.priv.getSheetByName('בית מדרש נודד - תשובות');
ok(T && T.d.length === 3 && T.d[1][4] === 'מכבים · רעות · גמזו', 'answers tab rows', T && T.d);
console.log(n - fails + '/' + n);
process.exit(fails ? 1 : 0);
