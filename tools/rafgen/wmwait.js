// זוכים שממתינים להודעה - ההתראה לטלפון המנהל (8.99.964, בריף 31.12) — apps-script.gs בזיכרון.
// node tools/rafgen/wmwait.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים — מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0, PING = [], OTHER = 0, GH = 'ok';
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function (t, b, o, g, k, who, link, role, wait, flt, quiet) {
  if (quiet && role === 'רכז') PING.push({ t: t, b: b, link: link }); else OTHER++;
  return { status: GH };
};
c.rafCoords_ = function () { return { m: {} }; };
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
function F(d) { return '050' + new Array(8).join(String(d)); }
function kid(id, ph) { c.appendCols_('לומדים', [['מזהה', id], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', ph]]); }
function win(rid, wk, key, id, nm, d, extra) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', rid], ['שבוע', wk], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', key], ['ישיבה', 'givat'],
    ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', nm], ['פורסם', ago(d)]].concat(extra || []));
}
function run() { PING = []; c.wmWaitPing_(); return PING; }
function setC(id, col, v) { var T = c.rafRead_(); for (var r = 1; r < T.rows.length; r++) if (T.c(r, 'זוכה') === id) c.rafSet_(T, { lines: [r] }, [[col, v]]); }

ok(run().length === 0, 'no raffles → no ping');
['D1', 'D2', 'D3', 'D4', 'AmN1'].forEach(function (id, i) { kid(id, F(i + 1)); });
win('R1', '9', 'a1', 'D1', 'דמה אחד', 14);
win('R1', '9', 'a2', 'D2', 'דמה שניים', 14, [['ראה שזכה', ago(13)]]);
win('R2', '10', 'b1', 'D3', 'דמה שלוש', 7);
win('R2', '10', 'b2', 'AmN1', 'דמה בלי', 7, [['הודעת זכייה', ago(6) + ' · תלמיד · p'], [c.WM_OK_COL_, ago(5)]]);

/* כשל בשליחה → לא נחשב שהתריע */
GH = 'error';
ok(run().length === 1, 'GitHub refused → tried once');
GH = 'ok';
var P = run();
ok(P.length === 1 && /^2 זוכים/.test(P[0].t), 'retry → one ping, two waiting (seen / already sent are out)', P);
ok(P[0].link === 'zochim?r=1', 'opens the winners list', P[0].link);
ok(P[0].b.indexOf('דמה שלוש') >= 0 && P[0].b.indexOf('דמה שלוש') < P[0].b.indexOf('דמה אחד') && P[0].b.split('\n').length === 2, 'grouped by raffle, newest first', P[0].b);
ok(P[0].b.indexOf('דמה שניים') < 0 && P[0].b.indexOf('דמה בלי') < 0, 'only the waiting ones');
ok(run().length === 0 && run().length === 0, 'same cases still waiting → silent');

/* המצב מתחלף בזמן ההמתנה — עדיין אותו מקרה */
setC('D1', 'פרס', 'pizza');
ok(raf({ raffle: 'wmsg', key: 'k' }).list.some(function (o) { return o.code === 'a1' && o.st === 'w'; }), 'fixture: now waiting for a voucher');
ok(run().length === 0, 'picked a prize, still not messaged → silent');

/* זוכה חדש → רק עליו */
win('R3', '11', 'c1', 'D4', 'דמה ארבע', 7);   /* עם אפליקציה - רק אחרי שבוע (wmweek.js) */
P = run();
ok(P.length === 1 && /^זוכה אחד/.test(P[0].t) && P[0].b.indexOf('דמה ארבע') >= 0 && P[0].b.indexOf('דמה אחד') < 0, 'new winner → ping about that one only', P);

/* נשלחה הודעה → יורד; לא חוזר */
ok(raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'a1' }).status === 'ok', 'message marked');
var s0 = c.hgProp_('WMW_SEEN').length;
ok(run().length === 0 && c.hgProp_('WMW_SEEN').length === s0 - 1, 'messaged → released, silent');

/* תזכורת שהגיע זמנה — מקרה חדש */
setC('AmN1', c.WM_OK_COL_, ago(8));
P = run();
ok(P.length === 1 && P[0].b.indexOf('דמה בלי') >= 0, 'a reminder that came due → new case', P);
ok(run().length === 0, 'and only once');

/* זוכה שהוחלף — זוכה אחר באותו מקום */
setC('D4', 'שם הזוכה', 'דמה מחליף'); setC('D4', 'מזהי הזוכה', 'D1'); setC('D4', 'זוכה', 'D1x');
P = run();
ok(P.length === 1 && P[0].b.indexOf('דמה מחליף') >= 0, 'replaced winner → new case', P);

/* לשונית שחזרה ריקה — לא מוחקת את הזיכרון */
var rr = c.rafRead_, before = JSON.stringify(c.hgProp_('WMW_SEEN'));
c.rafRead_ = function () { return { ix: {}, rows: [] }; };
ok(run().length === 0 && JSON.stringify(c.hgProp_('WMW_SEEN')) === before, 'empty read → memory kept');
c.rafRead_ = rr;
ok(run().length === 0, 'after recovery → silent');

/* שום דבר לא נכתב לזוכים ולא נשלח אליהם */
var snap = JSON.stringify(c.rafRead_().rows);
win('R4', '12', 'd1', 'D3', 'דמה חדש', 7);
var snap2 = JSON.stringify(c.rafRead_().rows);
run();
ok(PING.length === 1 && JSON.stringify(c.rafRead_().rows) === snap2 && snap2 !== snap, 'raffle sheet untouched by the ping');
ok(OTHER === 0, 'nothing sent to winners', OTHER);
/* 800 מקרים — בתוך מגבלת המאפיין */
ok(JSON.stringify(new Array(800).fill(c.wmwId_({ rid: 'R99', code: 'zz', ct: 'c' + 'f'.repeat(24) }))).length < 9000, 'fits the 9KB property limit');
console.log(fails ? fails + ' failed' : n + '/' + n);
process.exit(fails ? 1 : 0);
