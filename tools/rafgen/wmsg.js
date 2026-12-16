// הודעת זכייה אחת לפי מצב הזוכה (8.99.707) — apps-script.gs בזיכרון + WmText מ-data.js. מזהים וטלפונים מומצאים.
// node tools/rafgen/wmsg.js → קוד 1 אם בדיקה נכשלה.
var fs = require('fs'), vm = require('vm'), M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var dc = {}; vm.createContext(dc);
vm.runInContext(fs.readFileSync(__dirname + '/../../data.js', 'utf8') + ';this.U=UI;this.T=WmText', dc);
c.ghFire_ = function () { return { status: 'ok' }; };
function F(d) { return '05' + '0' + new Array(8).join(String(d)); }   // טלפון מומצא
c.rafCoords_ = function () { return { m: { lapid: { n: 'רכז לפיד', ph: F(9) }, givat: { n: 'רכז גבעת', ph: F(8) } } }; };
var now = new Date().toISOString(), old = '2026-11-15T10:00:00Z';
// A לבחור · B שובר מוכן · C ממתין לשובר · D בלי טלפון → רכז · E בלי טלפון ובלי רכז · F ראה · G הגרלה ישנה
[['DWA1', 'givat', F(1)], ['DWB2', 'givat', F(2)], ['DWC3', 'givat', F(3)],
 ['DWD4', 'lapid', ''], ['DWE5', 'rishon', '12'], ['DWF6', 'givat', F(6)], ['DWG7', 'givat', F(7)]].forEach(function (x, i) {
  c.appendCols_('לומדים', [['מזהה', x[0]], ['שם', 'פ' + i], ['משפחה', 'מ'], ['קוד ישיבה', x[1]], ['תפקיד', 'תלמיד'], ['טלפון', x[2]]]);
});
// H — ההורה רשם, לבן אין אפליקציה → להורה. I — ההורה רשם, לבן יש אפליקציה (מכשיר) → לבן.
c.appendCols_('לומדים', [['מזהה', 'KP00aa'], ['שם', 'ח'], ['משפחה', 'מ'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', ''],
  ['טלפון ההורה', F(4)], [c.PKID_COL_, 'DPAR1']]);
c.appendCols_('לומדים', [['מזהה', 'KP00bb'], ['שם', 'י'], ['משפחה', 'מ'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', F(5)],
  ['טלפון ההורה', F(4)], [c.PKID_COL_, 'DPAR1'], [c.ALIAS_COL, 'DKIDDEV1']]);
function win(rid, key, code, id, pub, extra) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', rid], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', code], ['מקום', key],
    ['ישיבה', code], ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', 'פ מ ' + id], ['פורסם', pub]].concat(extra || []));
}
win('R9', 'g1', 'givat', 'DWA1', now);
win('R9', 'g2', 'givat', 'DWB2', now);
win('R9', 'g3', 'givat', 'DWC3', now);
win('R9', 'g4', 'lapid', 'DWD4', now);
win('R9', 'g5', 'rishon', 'DWE5', now);
win('R9', 'g7', 'givat', 'KP00aa', now);
win('R9', 'g8', 'givat', 'KP00bb', now);
win('R9', 'g6', 'givat', 'DWF6', now, [['ראה שזכה', now]]);
win('R8', 'g1', 'givat', 'DWG7', old);
post({ action: 'vchadd', key: 'k', rows: [{ t: 'פיצה', p: 'pizza', c: 'PZ-9', u: 'https://x.example/9', x: '2027-03-31' }] });
ok(raf({ raffle: 'vpick', id: 'DWB2', rid: 'R9', p: 'pizza' }).v, 'B got voucher');
ok(raf({ raffle: 'vpick', id: 'DWC3', rid: 'R9', p: 'book' }).wait === 1, 'C waits');

ok(raf({ raffle: 'wmsg' }).status === 'denied', 'no key → denied');
var L = raf({ raffle: 'wmsg', key: 'k' }), by = {};
L.list.concat(L.none).forEach(function (o) { by[o.code] = o; });
ok(!by.g6, 'winner who saw the win is not listed', by.g6);
ok(!Object.keys(by).some(function (k) { return by[k].rid === 'R8'; }), 'raffle before 22.11 not listed');
ok(by.g1 && by.g1.st === 'p' && by.g1.to === 's', 'A: pick, to student', by.g1);
ok(by.g2 && by.g2.st === 'v' && by.g2.to === 's', 'B: voucher ready', by.g2);
ok(by.g3 && by.g3.st === 'w' && by.g3.to === 's', 'C: waiting for voucher', by.g3);
ok(by.g4 && by.g4.to === 'c' && by.g4.co.ph === F(9), 'D: no phone → coordinator', by.g4);
ok(L.none.length === 1 && L.none[0].code === 'g5', 'E: nowhere to send', L.none);
ok(by.g7 && by.g7.to === 'd' && by.g7.ph === F(4), 'parent registered, kid without app → parent', by.g7);
ok(by.g8 && by.g8.to === 's' && by.g8.ph === F(5), 'parent registered, kid with app → kid', by.g8);
ok(JSON.stringify(L.n) === JSON.stringify({ all: 7, p: 5, v: 1, w: 1, r: 0, s: 4, d: 1, c: 1, n: 1, sent: 0 }), 'numbers', L.n);

// הנוסח לפי המצב
var base = 'https://x/';
function tx(o) { return dc.T(o, base); }
ok(tx(by.g1) === dc.U.wmS1.split('{שם}').join('פ0').split('{קישור}').join(base + 'hagrala?ct=' + by.g1.ct) + '\n\n' + dc.U.wmFrom, 'state 1 text', tx(by.g1));
ok(tx(by.g2).indexOf(dc.U.przN_pizza) > 0 && tx(by.g2).indexOf('hagrala?ct=' + by.g2.ct) > 0 && tx(by.g2).indexOf('PZ-9') < 0, 'state 2 text: link, no code', tx(by.g2));
ok(tx(by.g3).indexOf(dc.U.przN_book) > 0 && tx(by.g3).indexOf('http') < 0, 'state 3 text: no link', tx(by.g3));
ok(tx(by.g4).indexOf('רכז לפיד') === 5 && tx(by.g4).indexOf(by.g4.name) > 0, 'coordinator text', tx(by.g4));
ok(tx(by.g7) === dc.U.wmD1.split('{שם}').join('ח').split('{קישור}').join(base + 'hagrala?ct=' + by.g7.ct) + '\n\n' + dc.U.wmFrom, 'parent text', tx(by.g7));
var Gd = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g7' });
ok(Gd.w && Gd.w.to === 'd' && /הורה/.test(c.rafRead_().c(c.rafLn_(c.rafRead_(), c.rafById_(c.rafRead_(), 'R9'), 'g7'), 'הודעת זכייה')), 'parent send marked', Gd);
ok(/^c[0-9a-f]{24}$/.test(by.g1.ct), 'personal link token');

// "שלח" — מסמן פעם אחת
var G = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g1' });
ok(G.status === 'ok' && G.w && G.w.st === 'p' && G.w.ph === F(1), 'send A', G);
var mk1 = c.rafRead_().c(c.rafLn_(c.rafRead_(), c.rafById_(c.rafRead_(), 'R9'), 'g1'), 'הודעת זכייה');
var Ga = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g1' });
ok(Ga.again && Ga.w && Ga.w.sent && Ga.w.ph === F(1), 'second click reopens, marked sent', Ga);
ok(c.rafRead_().c(c.rafLn_(c.rafRead_(), c.rafById_(c.rafRead_(), 'R9'), 'g1'), 'הודעת זכייה') === mk1, 'second click does not re-mark');
var G2 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g2' });
var V = c.vchTbl_(false), snt = '';
for (var r = 1; r < V.rows.length; r++) if (V.c(r, 'קוד') === 'PZ-9') snt = V.c(r, 'נשלח');
ok(G2.w && G2.w.st === 'v' && snt, 'send B → voucher marked sent', G2);
var G3 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g3', to: 'c' });
ok(G3.w && G3.w.to === 'c' && G3.w.co.n === 'רכז גבעת', 'to coordinator instead', G3);
ok(raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g5' }).out === 'none', 'nowhere → nothing marked');
// המצב בלחיצה — לא מהרשימה: D בחר בינתיים
raf({ raffle: 'vpick', id: 'DWD4', rid: 'R9', p: 'maafe' });
var G4 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g4' });
ok(G4.w && G4.w.st === 'w' && G4.w.p === 'maafe', 'state recomputed at click', G4);
ok(raf({ raffle: 'wmsgo', key: 'k', rid: 'R9', code: 'g6' }).out === 'seen', 'seen winner cannot be sent');
var L2 = raf({ raffle: 'wmsg', key: 'k' });
ok(L2.n.all === 2 && L2.none.length === 1, 'after sending: only nowhere left waiting', L2.n);
var sl = L2.list.filter(function (o) { return o.sent; }).map(function (o) { return o.code; }).sort().join(',');
ok(sl === 'g1,g2,g3,g4,g7' && L2.n.sent === 5, 'sent winners stay in the list, marked sent', sl);
ok(L2.list.filter(function (o) { return o.code === 'g3'; })[0].to === 'c', 'sent to coordinator stays coordinator');
// נשלח ואז ראה שזכה — יורד מהרשימה
raf({ raffle: 'wseen', id: 'DWA1', rid: 'R9' });
var L3 = raf({ raffle: 'wmsg', key: 'k' });
ok(!L3.list.some(function (o) { return o.code === 'g1'; }), 'sent then saw the win → no button', L3.list.map(function (o) { return o.code; }));
ok(/\n\n/.test(dc.T({ to: 'c', st: 'p', name: 'א ב', first: 'א', inst: 'י', co: { n: 'ר' }, ct: 'x' }, base)) && dc.T({ to: 'c', st: 'w', name: 'א', co: { n: 'ר' } }, base).slice(-dc.U.wmFrom.length) === dc.U.wmFrom, 'coord sender line');
// נפתח קישור הזכייה (ct) — נרשם, "ראה שזכה" לא נכתב (8.99.717). g4 עם אפליקציה (מזהה מכשיר) — **נשאר ברשימה**:
// פתיחת קישור אינה צפייה של התלמיד באפליקציה (בריף 15.12). בלי אפליקציה — tools/rafgen/wmtrack.js.
var g4 = L3.list.filter(function (o) { return o.code === 'g4'; })[0];
ok(g4 && g4.ct, 'g4 still listed with token');
ok(raf({ raffle: 'wseen', id: 'co', ct: 'c' + new Array(25).join('0'), rid: 'R9' }).status === 'denied', 'wrong token → denied');
var S4 = raf({ raffle: 'wseen', id: 'co', ct: g4.ct, rid: 'R9' });
ok(S4.status === 'ok' && S4.ws.R9, 'link opened → marked', S4);
var L4 = raf({ raffle: 'wmsg', key: 'k' });
ok(L4.list.some(function (o) { return o.code === 'g4'; }), 'app winner: link opened → still listed (not in-app seen)');
ok(L4.list.some(function (o) { return o.code === 'g2'; }), 'others stay');
var T4 = c.rafRead_(), rw = -1;
for (var r = 1; r < T4.rows.length; r++) if (T4.c(r, 'מקום') === 'g4') rw = r;
ok(!T4.c(rw, 'ראה שזכה') && T4.c(rw, c.WM_OPEN_COL_), '"seen" column untouched, opened column set');
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
