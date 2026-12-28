// הורה או מכשיר שנוספו אחרי הזכייה לא רואים את השובר (SCRIPT_VERSION 398) — מול apps-script.gs עצמו בזיכרון.
// node tools/vchtest/late.js  → קוד 1 אם בדיקה נכשלה. שמות, מזהים וטלפונים מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { return JSON.parse(c.doGet({ parameter: p }).t); }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
function post(d) { return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
function join(o, key) { return post({ action: 'row', tab: 'לומדים', key: key || '', cols: JSON.stringify(Object.keys(o).map(function (k) { return [k, o[k]]; })) }); }
function rowOf(id) { var t = c.joinTable_(), r = c.rowOfId_(t, id); return r < 1 ? null : { tel: t.c(t.rows[r], 'טלפון'), nm: t.c(t.rows[r], 'שם'), id: t.c(t.rows[r], 'מזהה') }; }
var KID = '0500000001', DAD = '0500000002';
join({ 'מזהה': 'DKID1', 'שם': 'אלף', 'משפחה': 'בית', 'טלפון': KID, 'קוד ישיבה': 'givat', 'תפקיד': 'תלמיד' });
join({ 'מזהה': 'DDAD1', 'שם': 'גימל', 'משפחה': 'בית', 'טלפון': DAD, 'טלפון ההורה': KID, 'קוד ישיבה': 'givat', 'תפקיד': 'הורה' });
join({ 'מזהה': 'DKID2', 'שם': 'דלת', 'משפחה': 'הא', 'טלפון': '0500000003', 'קוד ישיבה': 'rishon', 'תפקיד': 'תלמיד' });
join({ 'מזהה': 'DFREE', 'שם': 'וו', 'משפחה': 'זין', 'טלפון': '0500000004', 'קוד ישיבה': 'rishon', 'תפקיד': 'תלמיד' });
var pub = new Date().toISOString();
[['givat', 'DKID1', 'אלף בית'], ['rishon', 'DKID2', 'דלת הא']].forEach(function (a) {
  c.appendCols_('הגרלות', [['מזהה הגרלה', 'R1'], ['שבוע', '5'], ['סטטוס', 'פורסם'], ['קוד ישיבה', a[0]],
    ['זוכה', a[1]], ['מזהי הזוכה', a[1]], ['שם הזוכה', a[2]], ['פורסם', pub]]);
});
post({ action: 'vchadd', key: 'k', bid: 'b', rows: [
  { t: 'פיצה', p: 'pizza', c: 'PZ-1', u: 'https://x.example/1', x: '2030-12-30' }, { t: 'פיצה', p: 'pizza', c: 'PZ-2', u: 'https://x.example/2', x: '2030-12-31' }] });
/* מי שהיה מחובר בזמן הפרסום — כמו קודם */
var D1 = raf({ raffle: 'prize', id: 'DDAD1', role: 'dad', fresh: '1' });
ok(D1.list.length === 1 && D1.list[0].kid === 'אלף', 'old dad sees the win', D1);
ok(raf({ raffle: 'prize', id: 'DKID1', fresh: '1' }).list.length === 1, 'winner sees the win');
var K = raf({ raffle: 'vpick', id: 'DKID1', rid: 'R1', p: 'pizza' });
ok(K.v && K.v.c, 'winner picks', K);
ok((raf({ raffle: 'prize', id: 'DDAD1', role: 'dad', fresh: '1' }).list[0].v || {}).c === K.v.c, 'old dad sees the voucher');
/* הורה מתחזה: לפי הטלפון של הזוכה, ולפי "הוזמן על ידי" */
join({ 'מזהה': 'DEVIL1', 'שם': 'חית', 'משפחה': 'טית', 'טלפון': '0500000009', 'טלפון ההורה': KID, 'קוד ישיבה': 'givat', 'תפקיד': 'הורה' });
join({ 'מזהה': 'DEVIL2', 'שם': 'חית', 'משפחה': 'יוד', 'טלפון': '0500000008', 'טלפון ההורה': '0500000003', 'קוד ישיבה': 'rishon', 'תפקיד': 'הורה' });
var pm = c.pairMap_(c.joinTable_().rows);
ok(pm.DEVIL1 && pm.DEVIL1.pids.indexOf('DKID1') >= 0, 'the fake dad IS linked (test is real)');
ok(raf({ raffle: 'prize', id: 'DEVIL1', role: 'dad', fresh: '1' }).list.length === 0, 'fake dad: no win');
ok(raf({ raffle: 'vpick', id: 'DEVIL2', role: 'dad', rid: 'R1', p: 'pizza' }).status === 'denied', 'fake dad: cannot pick');
/* "כבר נרשמתי במכשיר אחר" עם הפרטים של הזוכה */
var A = get({ whoIs: KID, first: 'אלף', last: 'בית', role: 'kid' });
ok(A.status === 'ok' && A.me && /^DG/.test(A.me.id) && JSON.stringify(A).indexOf('DKID1') < 0, 'whoIs: extra id, not the real one', A);
var X = A.me.id;
ok(raf({ raffle: 'prize', id: X, fresh: '1' }).list.length === 0, 'restored device: no win');
ok(raf({ raffle: 'vpick', id: X, rid: 'R1', p: 'pizza' }).status === 'denied', 'restored device: cannot pick');
ok(get({ idFor: X }).id === X, 'idFor keeps it on its own id');
ok(rowOf(X).id === 'DKID1', 'still the same person for learning');
ok(get({ whoIs: KID, first: 'אלף', last: 'בית', role: 'kid' }).me.id === X, 'whoIs again: same extra id');
var A2 = get({ whoIs: DAD, first: 'גימל', last: 'בית', role: 'dad' });
ok(/^DG/.test(A2.me.id) && raf({ raffle: 'prize', id: A2.me.id, role: 'dad', fresh: '1' }).list.length === 0, 'restored as the dad: no win', A2);
/* הרשמה מחדש בשם הזוכה — נבלעת אצלו, בלי הזכייה ובלי להחליף טלפון */
join({ 'מזהה': 'DEVIL3', 'שם': 'אלף', 'משפחה': 'בית', 'טלפון': KID, 'קוד ישיבה': 'givat', 'תפקיד': 'תלמיד' });
ok(rowOf('DEVIL3').id === 'DKID1' && get({ idFor: 'DEVIL3' }).id === 'DEVIL3', 'same-name join merges, id not revealed');
ok(raf({ raffle: 'prize', id: 'DEVIL3', fresh: '1' }).list.length === 0, 'same-name join: no win');
join({ 'מזהה': 'DEVIL3', 'שם': 'אלף', 'משפחה': 'בית', 'טלפון': '0500000077', 'תפקיד': 'תלמיד' });
ok(rowOf('DKID1').tel.replace(/\D/g, '').slice(-9) === KID.slice(-9), 'late device cannot change the winner phone', rowOf('DKID1'));
join({ 'מזהה': 'DKID1', 'שם': 'אלף', 'משפחה': 'בית', 'טלפון': '0500000055', 'תפקיד': 'תלמיד' });
ok(/55$/.test(rowOf('DKID1').tel), 'the winner himself can', rowOf('DKID1'));
/* קישור הרכז — עובד לכל מי שקיבל אותו */
ok(raf({ raffle: 'prize', id: 'co', ct: c.rafCoTok_('R1', 'DKID1'), fresh: '1' }).list.length === 1, 'coordinator link works');
/* מי שלא זכה — שום שינוי */
ok(get({ whoIs: '0500000004', first: 'וו', last: 'זין', role: 'kid' }).me.id === 'DFREE', 'non winner: restore as before');
join({ 'מזהה': 'DNEW4', 'שם': 'וו', 'משפחה': 'זין', 'טלפון': '0500000004', 'תפקיד': 'תלמיד' });
ok(get({ idFor: 'DNEW4' }).id === 'DFREE', 'non winner: merge as before');
/* בקשת כרטיס מאבא: המזהה הקבוע לא נמסר, וההענקה עדיין נרשמת */
c.appendCols_('זוגות', [['מזהה', 'DKID1'], ['שם', 'אלף'], ['מסלול', 'taanit'], ['שבוע', '9'], ['דיווח', 'הבן'], ['טלפון השותף', DAD]]);
var P = get({ pendingFor: DAD });
ok(P.pending && /^DG/.test(P.pending.id), 'pendingFor: extra id', P);
get({ pairok: P.pending.id, wk: 'taanit|9', yes: '1' });
ok(!get({ pendingFor: DAD }).pending, 'pairok with it still approves');
console.log((n - fails) + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
