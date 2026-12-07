// החלפת זוכה · תזכורת אחרי שבועיים · בדיקת שורות (8.99.720). מזהים, שמות וטלפונים מומצאים.
// node tools/rafgen/wrep.js → קוד 1 אם בדיקה נכשלה.
var fs = require('fs'), vm = require('vm'), M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var dc = {}; vm.createContext(dc);
vm.runInContext(fs.readFileSync(__dirname + '/../../data.js', 'utf8') + ';this.U=UI;this.T=WmText', dc);
var fired = [];
c.ghFire_ = function () { fired.push([].slice.call(arguments)); return { status: 'ok' }; };
c.audCount_ = function (o) { return { dev: (o.ids || []).length, ppl: (o.ids || []).length }; };
function F(d) { return '050' + new Array(8).join(String(d)); }
c.rafCoords_ = function () { return { m: { givat: { n: 'רכז גבעת', ph: F(8) } } }; };
var now = new Date().toISOString(), old = new Date(Date.now() - 15 * 864e5).toISOString(), mid = new Date(Date.now() - 5 * 864e5).toISOString();
[['DRA1', 'אבי', 'כהן', F(1)], ['DRB2', 'בני', 'לוי', F(2)], ['DRC3', 'גדי', 'שמש', F(3)], ['DRN9', 'נתן', 'חדש', F(4)], ['DRV5', 'ורד', 'שובר', F(5)]].forEach(function (x) {
  c.appendCols_('לומדים', [['מזהה', x[0]], ['שם', x[1]], ['משפחה', x[2]], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', x[3]]]);
});
c.appendCols_('לומדים', [['מזהה', 'DRP7'], ['שם', 'הורה'], ['משפחה', 'בדיקה'], ['קוד ישיבה', 'givat'], ['תפקיד', 'הורה'], ['טלפון', F(6)]]);
function win(rid, key, id, nm, pub, extra) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', rid], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['סוג', c.RAF_GEN_], ['קוד ישיבה', 'givat'], ['מקום', key],
    ['ישיבה', 'גבעת'], ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', nm], ['פורסם', pub]].concat(extra || []));
}
// A — 16 ימים, ראה ולא בחר → תזכורת. B — 5 ימים, ראה → לא ברשימה. C — 16 ימים, בחר → לא תזכורת. V — שובר.
win('R1', 'g1', 'DRA1', 'אבי כהן', old, [['ראה שזכה', old], ['הודעת זכייה', old + ' · תלמיד · p']]);
win('R2', 'g1', 'DRB2', 'בני לוי', mid, [['ראה שזכה', mid], ['פרס', ''], ['מודעה לרכז', mid]]);
win('R1', 'g2', 'DRC3', 'גדי שמש', old, [['פרס', 'pizza'], ['פרס — איך', 'רכז']]);
win('R1', 'g3', 'DRV5', 'ורד שובר', old);
post({ action: 'vchadd', key: 'k', rows: [{ t: 'ספר', p: 'book', c: 'BK-1', u: 'https://x.example/1', x: '2027-03-31' }] });
ok(raf({ raffle: 'vpick', id: 'DRV5', rid: 'R1', p: 'book' }).v, 'V got voucher');

/* תזכורת */
var L = raf({ raffle: 'wmsg', key: 'k' }), by = {};
L.list.concat(L.none).forEach(function (o) { by[o.rid + o.code] = o; });
ok(by.R1g1 && by.R1g1.st === 'r' && by.R1g1.days >= 14 && by.R1g1.seen && by.R1g1.msg && !by.R1g1.sent, 'A: reminder, saw and got first message', by.R1g1);
ok(!by.R2g1, 'B (5 days, saw) not listed', by.R2g1);
ok(!by.R1g2 || by.R1g2.st !== 'r', 'C picked → no reminder', by.R1g2);
ok(!by.R1g3 || by.R1g3.st !== 'r', 'V voucher → no reminder', by.R1g3);
ok(L.n.r === 1, 'count r', L.n);
var tx = dc.T(by.R1g1, 'https://x/');
ok(tx.indexOf('תזכורת') >= 0 && tx.indexOf('hagrala?ct=' + by.R1g1.ct) > 0, 'reminder text with link', tx);
var G = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'g1' });
var T = c.rafRead_(), ln = c.rafLn_(T, c.rafById_(T, 'R1'), 'g1');
ok(G.w && G.w.st === 'r' && /תלמיד · r$/.test(T.c(ln, 'תזכורת זכייה')) && T.c(ln, 'הודעת זכייה') === old + ' · תלמיד · p', 'reminder marked in its own column', G);
var L2 = raf({ raffle: 'wmsg', key: 'k' }), a2 = null;
L2.list.forEach(function (o) { if (o.rid === 'R1' && o.code === 'g1') a2 = o; });
ok(a2 && a2.st === 'r' && a2.sent, 'reminder stays listed with ✓ sent', a2);

/* חיפוש */
ok(raf({ raffle: 'wfind', q: 'נתן' }).status === 'denied', 'wfind needs key');
var Fd = raf({ raffle: 'wfind', key: 'k', q: 'נתן חדש' });
ok(Fd.list.length === 1 && Fd.list[0].id === 'DRN9' && Fd.list[0].app === 1, 'find student (not parent)', Fd);
ok(raf({ raffle: 'wfind', key: 'k', q: 'חדש' }).list.length === 1, 'parent excluded');

/* החלפה */
ok(raf({ raffle: 'wrep', rid: 'R2', code: 'g1', id: 'DRN9' }).status === 'denied', 'wrep needs key');
ok(raf({ raffle: 'wrep', key: 'k', rid: 'R1', code: 'g3', id: 'DRN9' }).status === 'error', 'winner with voucher → refused');
ok(raf({ raffle: 'wrep', key: 'k', rid: 'R2', code: 'g1', id: 'DRB2' }).status === 'error', 'same winner → refused');
ok(raf({ raffle: 'wrep', key: 'k', rid: 'R2', code: 'g1', id: 'DRP7' }).status === 'error', 'parent → refused');
ok(raf({ raffle: 'wrep', key: 'k', rid: 'R1', code: 'g1', id: 'DRC3' }).status === 'error', 'already a winner in this raffle → refused');
var nf = fired.length;
var Rp = raf({ raffle: 'wrep', key: 'k', rid: 'R2', code: 'g1', id: 'DRN9' });
T = c.rafRead_(); ln = c.rafLn_(T, c.rafById_(T, 'R2'), 'g1');
ok(Rp.status === 'ok' && T.c(ln, 'זוכה') === 'DRN9' && T.c(ln, 'מזהי הזוכה') === 'DRN9' && T.c(ln, 'שם הזוכה') === 'נתן חדש', 'replaced', Rp);
ok(!T.c(ln, 'ראה שזכה') && !T.c(ln, 'מודעה לרכז'), 'old winner columns cleared');
ok(/בני לוי \(DRB2\)/.test(T.c(ln, 'הוצאו מהזכייה')) && T.c(ln, 'הוחלף זוכה'), 'audit kept');
ok(fired.length === nf, 'no notification on replace');
var ct = c.rafCoTok_('R2', 'DRN9'), wo = c.rafWinsOf_({ ct: ct }, T);
ok(wo.length === 1 && wo[0].r === ln, 'new ct link points to the row');
ok(c.rafWinsOf_({ ct: c.rafCoTok_('R2', 'DRB2') }, T).length === 0, 'old link no longer works');
var L3 = raf({ raffle: 'wmsg', key: 'k' }), b3 = null;
L3.list.forEach(function (o) { if (o.rid === 'R2') b3 = o; });
ok(b3 && b3.st === 'p' && b3.to === 's' && !b3.sent, 'new winner appears fresh in the list', b3);
var Wd = raf({ raffle: 'wadm', key: 'k' }), x3 = null;
Wd.list.forEach(function (e) { e.w.forEach(function (o) { if (o.rid === 'R2') x3 = o; }); });
ok(x3 && x3.rp && !x3.rpu && x3.rpn && x3.rpn.w === 1, 'wadm shows replaced + device count', x3);

/* התראה — רק בלחיצה, פעם אחת */
ok(raf({ raffle: 'wpush', key: 'k', rid: 'R1', code: 'g1' }).status === 'error', 'push on non-replaced row refused');
c.PropertiesService.getScriptProperties().setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית', wb: 'בחר פרס', dt: 'הבן זכה', db: 'בחרו' }));
var dry = raf({ raffle: 'wpush', key: 'k', rid: 'R2', code: 'g1', dry: '1' });
ok(dry.w === 1 && fired.length === nf, 'dry: count only', dry);
var Pu = raf({ raffle: 'wpush', key: 'k', rid: 'R2', code: 'g1' });
ok(Pu.status === 'ok' && fired.length === nf + 1 && JSON.parse(fired[nf][9]).ids.indexOf('DRN9') >= 0, 'push sent to new winner', Pu);
var Pu2 = raf({ raffle: 'wpush', key: 'k', rid: 'R2', code: 'g1' });
ok(Pu2.again && fired.length === nf + 1, 'second press does not send again', Pu2);

/* החלפה בהגרלה ישנה — הזוכה החדש מקבל הודעה רגילה, לא תזכורת */
var Rq = raf({ raffle: 'wrep', key: 'k', rid: 'R1', code: 'g1', id: 'DRN9' });
var L4 = raf({ raffle: 'wmsg', key: 'k' }), a4 = null;
L4.list.forEach(function (o) { if (o.rid === 'R1' && o.code === 'g1') a4 = o; });
ok(Rq.status === 'ok' && a4 && a4.st === 'p' && !a4.sent, 'replaced in old raffle → fresh, not reminder', a4);
T = c.rafRead_(); ln = c.rafLn_(T, c.rafById_(T, 'R1'), 'g1');
ok(!T.c(ln, 'תזכורת זכייה') && !T.c(ln, 'הודעת זכייה'), 'reminder + message marks cleared');
/* בדיקת שורות — בלי שמות/מזהים/טלפונים */
var ck = raf({ raffle: 'rowchk', key: 'k', rows: '2,3,99' }), js = JSON.stringify(ck);
ok(ck.rows.length === 3 && ck.rows[2].err, 'rowchk rows', ck);
ok(!/DR[A-Z]\d|אבי|כהן|נתן|לוי|050/.test(js), 'rowchk without names/ids/phones', js);
ok(ck.rows[1].name === 'תואם' && ck.rows[1].ct === 'עובד', 'replaced row checks out', ck.rows[1]);
// שורה שהוחלפה ידנית בגיליון, בלי לנקות
T = c.rafRead_(); var lnA = c.rafLn_(T, c.rafById_(T, 'R1'), 'g1');
c.rafSet_(T, { lines: [lnA] }, [['זוכה', 'DRB2'], ['מזהי הזוכה', 'DRB2 DRA1']]);
var ck2 = raf({ raffle: 'rowchk', key: 'k', rows: String(lnA + 1) }).rows[0];
ok(ck2.no.some(function (s) { return /שם הזוכה/.test(s); }) && ck2.no.some(function (s) { return /מזהי הזוכה/.test(s); }), 'manual edit detected', ck2);

console.log(fails ? fails + ' / ' + n + ' FAILED' : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
