// מעקב זכייה עם ובלי אפליקציה (בריף 15.12 · 8.99.813) — apps-script.gs בזיכרון + WmText מ-data.js.
// node tools/rafgen/wmtrack.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות, טלפונים, מלאי וספק — מומצאים (נתוני דמה).
var fs = require('fs'), vm = require('vm'), M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var dc = {}; vm.createContext(dc);
vm.runInContext(fs.readFileSync(__dirname + '/../../data.js', 'utf8') + ';this.U=UI;this.T=WmText', dc);
/* שום דבר לא יוצא מכאן: התראות, HappyGift, טריגרים — נספרים. */
var out = { gh: 0, fetch: 0, soon: 0 };
c.ghFire_ = function () { out.gh++; return { status: 'ok' }; };
c.UrlFetchApp.fetch = function () { out.fetch++; throw new Error('אסור לפנות לספק בבדיקה'); };
var soon0 = c.hgSoon_;
c.hgSoon_ = function () { out.soon++; };
function F(d) { return '050' + new Array(8).join(String(d)); }   // טלפון מומצא (ספרה חוזרת)
c.rafCoords_ = function () { return { m: { givat: { n: 'רכז', ph: F(8) } } }; };
function ago(d) { return new Date(Date.now() - d * 864e5 - 60000).toISOString(); }
var pub = ago(21);   // אחרי WM_FROM_ (22.11)
// בלי אפליקציה: Am… בלי מכשיר. עם אפליקציה: מזהה מכשיר.
function kid(id, ph) { c.appendCols_('לומדים', [['מזהה', id], ['שם', 'א'], ['משפחה', 'ב'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', ph || '']]); }
['AmN1', 'AmN2', 'AmN3', 'AmN4', 'AmN5', 'AmN6', 'AmN7', 'AmN8'].forEach(function (id, i) { kid(id, F(i + 1)); });
kid('AmN9', '');                         // בלי טלפון → לרכז
['DAPP1', 'DAPP2'].forEach(function (id) { kid(id, F(9)); });
function win(key, id, extra) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['שבוע', '9'], ['סטטוס', 'פורסם'], ['קוד ישיבה', 'givat'], ['מקום', key],
    ['ישיבה', 'givat'], ['זוכה', id], ['מזהי הזוכה', id], ['שם הזוכה', 'א ב'], ['פורסם', pub]].concat(extra || []));
}
var sent = function (d) { return ago(d) + ' · תלמיד · p'; };
win('a1', 'DAPP1', [['ראה שזכה', ago(20)]]);                                   // אפליקציה, ראה הודעה, לא שובר
win('a2', 'DAPP2', [[c.WM_OPEN_COL_, ago(20)]]);                               // אפליקציה, רק הקישור נפתח
win('n1', 'AmN1', [['הודעת זכייה', sent(10)], [c.WM_OK_COL_, ago(6)]]);        // אושר לפני 6 ימים
win('n2', 'AmN2', [['הודעת זכייה', sent(10)], [c.WM_OK_COL_, ago(7)]]);        // אושר לפני 7 ימים
win('n3', 'AmN3', [['הודעת זכייה', sent(20)]]);                                // נשלח מזמן, בלי אישור — לא בדיעבד
win('n4', 'AmN4', [['הודעת זכייה', sent(20)], [c.WM_OK_COL_, ago(15)], ['תזכורת זכייה', ago(8) + ' · תלמיד · r'], [c.WM_ROK_COL_, ago(6)]]);
win('n5', 'AmN5', [['הודעת זכייה', sent(20)], [c.WM_OK_COL_, ago(15)], ['תזכורת זכייה', ago(8) + ' · תלמיד · r'], [c.WM_ROK_COL_, ago(7)]]);
win('n6', 'AmN6', [['הודעת זכייה', sent(10)], [c.WM_OK_COL_, ago(9)]]);        // יבחר לפני המועד
win('n7', 'AmN7', [[c.WM_OPEN_COL_, ago(3)], ['הודעת זכייה', sent(10)]]);      // הקישור נפתח, יקבל שובר
win('n8', 'AmN8', [['הודעת זכייה', sent(10)], [c.WM_OK_COL_, ago(8)]]);        // יוחלף / יעבור לאפליקציה
win('n9', 'AmN9', [['הודעת זכייה', ago(10) + ' · רכז · p'], [c.WM_OK_COL_, ago(8)]]);   // רכז

function list() { var L = raf({ raffle: 'wmsg', key: 'k' }), by = {}; L.list.concat(L.none).forEach(function (o) { by[o.code] = o; }); by._n = L.n; return by; }
var by = list();

/* 1 — עם אפליקציה */
ok(!by.a1, 'app winner saw the win (not the voucher) → no reminder, not listed', by.a1);
ok(by.a2 && by.a2.st === 'p' && !by.a2.na, 'app winner: link opened is not in-app seen → still gets the win message', by.a2);
ok(raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'a2' }).out === 'app', 'wmok: app winner → nothing to confirm');

/* 2 — בלי אפליקציה: יום 6 מול יום 7, מאישור בלבד */
ok(by.n1 && by.n1.st === 'p' && by.n1.sent && by.n1.ok, 'no-app, confirmed 6 days ago → no reminder yet', by.n1);
ok(by.n2 && by.n2.st === 'r' && by.n2.days === 7 && !by.n2.sent, 'no-app, confirmed 7 days ago → reminder', by.n2);
ok(by.n3 && by.n3.st === 'p' && by.n3.sent && !by.n3.ok, 'sent 20 days ago without confirmation → no retroactive reminder', by.n3);
ok(by.n4 && by.n4.st === 'r' && by.n4.sent && by.n4.rok && !by.n4.ap, 'reminder confirmed 6 days ago → not yet auto-pick point', by.n4);
ok(by.n5 && by.n5.st === 'r' && by.n5.ap === 7, 'reminder confirmed 7 days ago → auto-pick point (display)', by.n5);
ok(by.n9 && by.n9.to === 'c' && by.n9.st === 'r', 'no phone → reminder to the coordinator', by.n9);
ok(dc.T(by.n9, 'https://x/').indexOf('hagrala?ct=' + by.n9.ct) > 0, 'coordinator reminder carries the link');

/* 3 — הנוסח: קצר, חם, עם הקישור, בלי הבטחת בחירה אוטומטית */
var tx = dc.T(by.n2, 'https://x/');
ok(tx.indexOf('hagrala?ct=' + by.n2.ct) > 0 && tx.indexOf('תזכורת') >= 0, 'reminder text with link', tx);
ok(!/נבחר בשבילך|נבחר עבורך|יבחר עבורך|סופית/.test(tx), 'no promise of automatic choice', tx);

/* אישור שליחה — רק אחרי "שלח", פעם אחת */
ok(raf({ raffle: 'wmok', rid: 'R1', code: 'n3' }).status === 'denied', 'wmok needs key');
var K3 = raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n3' });
var T = c.rafRead_(), ln3 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n3');
ok(K3.status === 'ok' && K3.at && T.c(ln3, c.WM_OK_COL_) === K3.at, 'confirm first send → marked and read back', K3);
var K3b = raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n3' });
ok(K3b.at === K3.at, 'second confirm keeps the first time', K3b);
ok(list().n3.st === 'p', 'just confirmed → day 0, no reminder');
ok(raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n2', k: '2' }).status === 'error', 'confirm reminder before it was sent → refused');

/* שני רענונים — בלי תזכורת כפולה */
var G1 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'n2' });
T = c.rafRead_(); var ln2 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n2'), m1 = T.c(ln2, 'תזכורת זכייה');
ok(G1.w && G1.w.st === 'r' && /· r$/.test(m1) && T.c(ln2, 'הודעת זכייה') === by.n2.msg + ' · תלמיד · p', 'reminder send marked in its own column', G1);
list(); list();
var G2 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'n2' });
ok(G2.again && c.rafRead_().c(ln2, 'תזכורת זכייה') === m1, 'second click / refresh → no second reminder mark', G2);
var n2 = list().n2;
ok(n2.st === 'r' && n2.sent && !n2.rok && !n2.ap, 'reminder sent, not confirmed → no auto-pick clock', n2);
ok(raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n2', k: '2' }).at, 'confirm reminder');
ok(list().n2.rok && !list().n2.ap, 'reminder confirmed now → day 0');

/* בחירה לפני המועד */
post({ action: 'vchadd', key: 'k', rows: [{ t: 'פיצה', p: 'pizza', c: 'PZ-1', u: 'https://x.example/1', x: '2099-03-31' }] });
var ct6 = list().n6.ct;
ok(raf({ raffle: 'vpick', id: 'co', ct: ct6, rid: 'R1', p: 'pizza' }).v, 'n6 picks (gets stock voucher)');
var b6 = list().n6;
ok(!b6 || b6.st !== 'r', 'picked before the deadline → no pick reminder', b6);

/* 5 — שובר מוכן אחרי פתיחת קישור והודעת זכייה */
post({ action: 'vchadd', key: 'k', rows: [{ t: 'ספר', p: 'book', c: 'BK-7', u: 'https://x.example/7', x: '2099-03-31' }] });
var ct7 = list().n7.ct;
ok(list().n7 && list().n7.sent && list().n7.st === 'p', 'n7: link opened after a message → still listed');
ok(raf({ raffle: 'vpick', id: 'co', ct: ct7, rid: 'R1', p: 'book' }).v, 'n7 gets voucher');
var b7 = list().n7;
ok(b7 && b7.st === 'v' && b7.vt && !b7.sent && b7.vid, 'voucher ready → separate task, even after link opened + win message', b7);
list.vid7 = b7 && b7.vid;
T = c.rafRead_(); var ln7 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n7'), wm7 = T.c(ln7, 'הודעת זכייה');
var S7 = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'n7' });
var V = c.vchTbl_(false), snt = '', st7 = '';
for (var r = 1; r < V.rows.length; r++) if (V.c(r, 'קוד') === 'BK-7') { snt = V.c(r, 'נשלח'); st7 = V.c(r, 'סטטוס'); }
ok(S7.w && S7.w.sent && snt && st7 === 'שויך', 'voucher task → voucher "sent" marked, status unchanged', [S7, snt, st7]);
ok(c.rafRead_().c(ln7, 'הודעת זכייה') === wm7, 'win message mark not overwritten');
var S7b = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'n7' });
ok(S7b.again, 'voucher task: second click does not send again', S7b);
ok(list().n7.sent, 'voucher task stays with ✓');

/* המשך 15.12 — "נצפה" מקישור ופתיחת וואטסאפ אינם סוגרים; רק "יצאה ✓" לשובר הזה, או מימוש. */
function v7(col, val) { var Vt = c.vchTbl_(true); for (var q = 1; q < Vt.rows.length; q++) if (Vt.c(q, 'קוד') === 'BK-7') { if (val !== undefined) { c.vchPut_(Vt, q, col, val); c.SpreadsheetApp.flush(); } return Vt.c(q, col); } }
var L7 = list();
ok(L7.n7 && L7.n7.vt && L7._n.v >= 1, 'sent via WhatsApp, not confirmed → still an open task (counted)', [L7.n7, L7._n]);
v7('נצפה', ago(1));
ok(list().n7 && list().n7.vt, 'viewed via a shared link → task stays (not a delivery confirmation)', list().n7);
var st0 = v7('סטטוס'); v7('סטטוס', 'מומש');
ok(!list().n7, 'redeemed → task closed (reliable evidence)');
v7('סטטוס', st0);
ok(raf({ raffle: 'wmok', key: 'k', rid: 'R1', code: 'n7', k: '3', vid: list.vid7 }).status === 'error', 'k=3 confirm refused (no separate confirmation)');
var wmB = c.rafRead_().c(ln7, 'הודעת זכייה'), o7 = list().n7, nv0 = list()._n.v;
ok(raf({ raffle: 'vwa', key: 'k', s: 'rec', rid: 'R1', code: 'a2', vid: 'x', to: 's', h: 'y' }).out, 'vwa on an app winner → nothing written');
var K1 = raf({ raffle: 'vwa', key: 'k', s: 'rec', rid: 'R1', code: 'n7', vid: o7.vid, to: o7.to, h: o7.h, ct: o7.ct });
T = c.rafRead_(); var vk = T.c(ln7, c.WM_VWA_COL_);
ok(K1.status === 'ok' && K1.at && vk.split(' · ')[1] === list.vid7, 'WhatsApp open → stored for this voucher id', [K1, vk]);
ok(list().n7.vwa === K1.at && list()._n.v === nv0 - 1, 'opened → not counted, stays listed with the time', list().n7);
var K2 = raf({ raffle: 'vwa', key: 'k', s: 'rec', rid: 'R1', code: 'n7', vid: o7.vid, to: o7.to, h: o7.h, ct: o7.ct });
ok(K2.at === K1.at && c.rafRead_().c(ln7, c.WM_VWA_COL_) === vk, 'second open → same answer, nothing rewritten', K2);
var S7c = raf({ raffle: 'wmsgo', key: 'k', rid: 'R1', code: 'n7' });
ok(S7c.out === 'vwa' && c.rafRead_().c(ln7, 'הודעת זכייה') === wmB, 'send after open → no second message mark', S7c);
ok(v7('סטטוס') === st0, 'voucher status untouched by the confirmation');

/* החלפת זוכה / מעבר לאפליקציה */
c.appendCols_('לומדים', [['מזהה', 'DNEW1'], ['שם', 'ג'], ['משפחה', 'ד'], ['קוד ישיבה', 'givat'], ['תפקיד', 'תלמיד'], ['טלפון', F(7)]]);
ok(list().n8.st === 'r', 'n8 before: reminder');
var Rp = raf({ raffle: 'wrep', key: 'k', rid: 'R1', code: 'n8', id: 'DNEW1' });
T = c.rafRead_(); var ln8 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n8');
ok(Rp.status === 'ok' && !T.c(ln8, c.WM_OK_COL_) && !T.c(ln8, c.WM_ROK_COL_), 'replace winner → confirmations cleared', Rp);
var b8 = list().n8;
ok(b8 && b8.st === 'p' && !b8.na && !b8.sent, 'new winner (app) → fresh win message, no reminder', b8);
// מעבר לאפליקציה: לזוכה n1 נוסף מזהה מכשיר
var t0 = c.joinTable_(), kr = c.rowOfId_(t0, 'AmN1');
c.upsertCols_('לומדים', [['מזהה', 'AmN1'], [c.ALIAS_COL, 'DDEV1']], 'מזהה');
T = c.rafRead_(); var ln1 = c.rafLn_(T, c.rafById_(T, 'R1'), 'n1');
c.rafSet_(T, { lines: [ln1] }, [[c.WM_OK_COL_, ago(9)]]);
var b1 = list().n1;
ok(kr >= 1 && b1 && !b1.na && b1.st !== 'r', 'moved to the app → no reminder', b1);

/* 4 + השלמה — שום הקצאה, הזמנה או כתיבת פרס מהשלב החדש */
function snap() { return JSON.stringify([c.rafRead_().rows, c.vchTbl_(false).rows, c.hgTbl_().rows]); }
var s0 = snap(), o0 = JSON.stringify(out);
for (var k = 0; k < 3; k++) list();
ok(snap() === s0 && JSON.stringify(out) === o0, 'listing (incl. auto-pick point) writes nothing, sends nothing', out);

/* בחירת המקור — מלאי, ספק ושרת מדומים בלבד */
var H = c.hgTbl_(), cat = { 3213: { price: 25 }, 3234: { price: '' }, 4370: { price: 30 }, 4426: { price: 40 }, 4607: { price: 35 }, 4606: { price: 200 } };
function X(o) { var x = { V: c.vchTbl_(false), H: c.hgTbl_(), cat: cat, stop: null, nobud: null }; for (var q in o || {}) x[q] = o[q]; return x; }
post({ action: 'vchadd', key: 'k', rows: [
  { t: 'פרצל', p: 'pretzel', c: 'PR-1', x: '2099-01-31' }, { t: 'פרצל', p: 'pretzel', c: 'PR-0', x: '2098-01-31' },
  { t: 'מאפה', p: 'maafe', c: 'MA-X', x: '2020-01-01' }] });
var s1 = snap();
var a = c.apSrc_('pretzel', X());
var V2 = c.vchTbl_(false), vid0 = '';
for (r = 1; r < V2.rows.length; r++) if (V2.c(r, 'קוד') === 'PR-0') vid0 = V2.c(r, 'מזהה');
ok(a.src === 'stock' && a.vid === vid0, 'valid stock → stock (nearest expiry), no supplier', a);
ok(c.apSrc_('pizza', X()).src !== 'stock', 'assigned voucher (PZ-1) is not stock');
ok(c.apSrc_('maafe', X()).src !== 'stock', 'expired voucher is not stock');
ok(c.apSrc_('meal4', X()).src === 'no' && c.apSrc_('meal4', X()).why === 'meal4', 'meal for four → tables only');
ok(c.apSrc_('xyz', X()).src === 'no', 'not in the regular pool');
ok(c.apSrc_('burger', X()).why === 'budconst', 'budget only from the code constant → review', c.apSrc_('burger', X()));
c.hgProp_('HG_BUDGET', { total: 100 });
ok(c.apSrc_('burger', X()).src === 'hg' && c.apSrc_('burger', X()).price === 35, 'no stock + catalog + exact price + budget → HappyGift candidate', c.apSrc_('burger', X()));
ok(c.apSrc_('book', X()).why === 'noprice', 'no exact price → review', c.apSrc_('book', X()));
ok(c.apSrc_('burger', X({ cat: {} })).why === 'nocat', 'not in catalog → review');
ok(c.apSrc_('burger', X({ stop: { why: 'x' } })).why === 'stop', 'HG_STOP → review');
ok(c.apSrc_('burger', X({ nobud: { at: 'x' } })).why === 'nobud', 'no budget flag → review');
c.hgProp_('HG_BUDGET', { total: 20 });
ok(c.apSrc_('burger', X()).why === 'nobud', 'price above the remaining budget → review');
c.hgProp_('HG_BUDGET', { total: 100 });
function hgRow(cols) { var Ht = c.hgTbl_(), row = Ht.rows[0].map(function (h) { return cols[h] || ''; }); Ht.sh.appendRow(row); }
var s2 = snap();
hgRow({ 'מזהה עסקה': 'T-1', 'נוצר': new Date().toISOString(), 'קופון': '4607', 'סטטוס': 'נשלח', 'אופן': c.HG_AUTO_, 'פרס': 'burger' });
ok(c.apSrc_('burger', X()).src === 'pending', 'order already on the way → pending, not a second order', c.apSrc_('burger', X()));
hgRow({ 'מזהה עסקה': 'T-2', 'נוצר': new Date().toISOString(), 'קופון': '4426', 'סטטוס': 'לא ידוע', 'פרס': 'pizza', 'אופן': c.HG_AUTO_ });
ok(c.apSrc_('pizza', X()).why === 'unk', 'unknown transaction → review (double charge risk)', c.apSrc_('pizza', X()));
ok(c.apSrc_('pretzel', X()).src === 'stock', 'stock still first even when the supplier is in doubt');
var cand = c.apCands_(X());
ok(Object.keys(cand).sort().join() === c.RAF_PRIZES.slice().sort().join() && !cand.default && !cand.pick, 'all regular prizes, no default choice', cand);
var s3 = snap();
var p1 = c.apSrc_('burger', X()), p2 = c.apSrc_('burger', X());
ok(JSON.stringify(p1) === JSON.stringify(p2) && snap() === s3, 'two runs → same answer, nothing written', [p1, p2]);
ok(out.fetch === 0 && out.soon === 0, 'no supplier call, no trigger', out);
c.hgSoon_ = soon0;

console.log(fails ? fails + ' / ' + n + ' FAILED' : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
