// זוכה עם אפליקציה שלא ראה את הזכייה אחרי שבוע (בריף 1.1.2027) — apps-script.gs בזיכרון.
// node tools/rafgen/wmweek.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים — מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0, PING = [], OTHER = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function (t, b, o, g, k, who, link, role, wait, flt, quiet) { if (quiet && role === 'רכז') PING.push(b); else OTHER++; return { status: 'ok' }; };
c.rafCoords_ = function () { return { m: {} }; };
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
var NM = {};
function win(key, id, d, extra) {
  NM[key] = 'דמה ' + key;
  c.appendCols_('לומדים', [['מזהה', id], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', '0501111111']]);
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R' + key], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', key], ['ישיבה', 'givat'],
    ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', NM[key]], ['פורסם', ago(d)]].concat(extra || []));
}
function by() { var L = raf({ raffle: 'wmsg', key: 'k' }), o = {}; L.list.concat(L.none).forEach(function (x) { o[x.code] = x; }); return o; }
function run() { PING = []; c.wmWaitPing_(); return PING.join('\n'); }
function has(t, k) { return new RegExp('דמה ' + k + '(?![0-9a-z])').test(t); }
function setC(key, col, v) { var T = c.rafRead_(); for (var r = 1; r < T.rows.length; r++) if (T.c(r, 'מקום') === key) c.rafSet_(T, { lines: [r] }, [[col, v]]); }
var S = function (d) { return ['הודעת זכייה', ago(d) + ' · תלמיד · p']; };

win('a1', 'D1', 6);                                   // אפליקציה, 6 ימים, לא ראה
win('a2', 'D2', 7);                                   // אפליקציה, 7 ימים, לא ראה
win('a3', 'D3', 9, [['ראה שזכה', ago(8)]]);           // אפליקציה, ראה
win('a4', 'D4', 9, [S(8)]);                           // הודעה ביום הראשון, שום סימן
win('a5', 'D5', 9, [S(1)]);                           // הודעה אחרי השבוע
win('a6', 'D6', 9, [S(8), [c.WM_OPEN_COL_, ago(7)]]); // הודעה, ופתח את הקישור
win('a7', 'D7', 9, [S(8), ['פרס', 'pizza']]);         // הודעה, ובחר פרס
win('a8', 'D8', 9, [[c.WREP_COL_, ago(2)]]);          // הוחלף לפני יומיים
win('a9', 'D9', 3, [S(2)]);                           // הודעה, עוד לא עבר שבוע
win('n1', 'AmN1', 0);                                 // בלי אפליקציה - מיד
win('n2', 'AmN2', 9, [S(8)]);                         // בלי אפליקציה, נשלחה - כמו קודם

var b = by(), P = run();
ok(b.a1 && b.a1.hold && !has(P, 'a1'), 'app, 6 days → held, no alert', b.a1);
ok(b.a2 && b.a2.late === 7 && !b.a2.hold && has(P, 'a2'), 'app, 7 days unseen → alert', b.a2);
ok(!b.a3 && !has(P, 'a3'), 'app, saw the win → nothing');
ok(b.a4 && !b.a4.sent && has(P, 'a4'), 'messaged in the first week, no sign of life → open again', b.a4);
ok(b.a5 && b.a5.sent && !has(P, 'a5'), 'messaged after the week → handled', b.a5);
ok(b.a6 && b.a6.sent && !has(P, 'a6'), 'opened the link → handled', b.a6);
ok(b.a7 && b.a7.sent && !has(P, 'a7'), 'picked a prize → handled', b.a7);
ok(b.a8 && b.a8.hold && !has(P, 'a8'), 'replaced winner → week counts from the replacement', b.a8);
ok(b.a9 && b.a9.sent && !has(P, 'a9'), 'messaged 2 days ago, week not over → silent', b.a9);
ok(b.n1 && !b.n1.hold && !b.n1.late && has(P, 'n1'), 'no app → alert at once', b.n1);
ok(b.n2 && b.n2.sent && !has(P, 'n2'), 'no app, messaged → as before', b.n2);
ok(PING.length === 1 && run() === '', 'one alert, then silent');

/* עבר השבוע של a1 - התראה אחת, רק עליו */
setC('a1', 'פורסם', ago(7)); P = run();
ok(has(P, 'a1') && !has(P, 'a2') && run() === '', 'the week passes → one alert about that winner', P);
/* ראה בינתיים - יורד */
setC('a2', 'ראה שזכה', ago(0));
ok(!by().a2 && run() === '', 'saw it → gone');
/* "שלח" אחרי השבוע - מסמן מחדש וסוגר */
var g = raf({ raffle: 'wmsgo', key: 'k', rid: 'Ra4', code: 'a4' });
ok(g.status === 'ok' && !g.again && by().a4.sent && run() === '', 'send again → marked anew, closed', g);
/* בזמן השבוע אפשר עדיין לשלוח מרשימת הזוכים */
ok(raf({ raffle: 'wmsgo', key: 'k', rid: 'Ra8', code: 'a8' }).w, 'held winner can still be messaged by hand');
ok(OTHER === 0, 'nothing sent to winners');
console.log(fails ? fails + ' failed' : n + '/' + n);
process.exit(fails ? 1 : 0);
