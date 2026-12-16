// הגרלת מגילה ט׳ בחנוכה (8.99.821) — מול apps-script.gs עצמו בזיכרון.
// node tools/hnktest/mg9.js → קוד 1 אם בדיקה נכשלה. מזהים ושמות מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var PUSH = [];
c.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt, quiet, mid, to) { PUSH.push({ t: t, b: b, flt: flt, mid: mid, to: to, link: link }); return { status: 'ok' }; };
var NOW = Date.parse('2026-12-16T10:00:00+02:00'), realNow = Date.now;
Date.now = function () { return NOW; };
function join(id, code, role) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', 'פ' + id], ['משפחה', 'מ'], ['קוד ישיבה', code], ['ישיבה', 'ישיבת ' + code],
    ['תפקיד', role || 'תלמיד'], ['טלפון', '000' + id.length], ['שכבה', 'ז'], ['כיתה', '2']]);
}
function lrn(id, tr, daf, ms, dev, min) {
  var cols = [['תאריך', new Date(ms)], ['מזהה', id], ['מסלול', tr], ['שבוע', 10], ['דף', daf]];
  if (dev) cols.push(['מכשיר', dev], ['זמן בדף (דקות)', min]);
  c.appendCols_('לימוד', cols);
}
function full(id, tr, daf, ms, dev, min) { lrn(id, tr, daf + '.', ms, dev, Math.round(min / 2)); lrn(id, tr, daf + ':', ms + 60000, dev, min); }
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.LRN_ROWS_ = null; try { c.CacheService.getScriptCache().removeAll(['mg9:e']); } catch (e) {} }
var thu = Date.parse('2026-12-03T10:00:00+02:00'), wed = Date.parse('2026-12-02T20:00:00+02:00'),
    mon = Date.parse('2026-12-07T18:00:00+02:00'), late = Date.parse('2026-12-13T08:00:00+02:00');
['A', 'C', 'D', 'E', 'F', 'G', 'I', 'J', 'K', 'B'].forEach(function (id) { join(id, 'givat'); });
join('H', 'lapid'); join('P', 'givat', 'הורה');
full('A', 'megila', 'ט', mon, 'DA', 15);           // בפנים
full('B', 'megila', 'ט', wed, 'DB', 15);           // רביעי — לפני החלון
full('C', 'megila', 'ט', thu, 'DC', 12);           // חמישי — בפנים
full('D', 'taanit', 'ט', mon, 'DD', 20);           // תענית — לא
full('E', 'megila', 'ח', mon, 'DE', 20);           // דף אחר — לא
c.appendCols_('זוגות', [['תאריך', new Date(mon)], ['מזהה', 'F'], ['מסלול', 'megila'], ['שבוע', 9], ['דף', 'ט'], ['דיווח', 'הבן'], ['אושר', 'כן']]);   // אבא — בפנים
c.appendCols_('זוגות', [['תאריך', new Date(mon)], ['מזהה', 'E'], ['מסלול', 'taanit'], ['שבוע', 9], ['דף', 'ט'], ['דיווח', 'הבן'], ['אושר', 'כן']]);   // אבא על תענית — לא
full('G', 'megila', 'ט', mon, 'DG', 20);           // זכה כבר על ט׳ — בחוץ
full('H', 'megila', 'ט', mon, 'DH', 20);           // לפיד — בחוץ
full('P', 'megila', 'ט', mon, 'DP', 20);           // הורה — בחוץ
full('I', 'megila', 'ט', mon, 'DI', 3);            // שלוש דקות — לא
full('J', 'megila', 'ט', late, 'DJ', 20);          // אחרי ראשון 07:00 — לא
full('K', 'megila-hashlama', 'ט', mon, 'DK', 20);  // מסלול השלמה — מגילה ט׳, בפנים
full('A', 'megila', 'ט', mon + 3600000, 'DA', 30); // A גם חוזר — כרטיס לימוד אחד
c.appendCols_(c.RAF_TAB, [['מזהה הגרלה', 'Gw10'], ['שבוע', 10], ['מבצע', 'אוטומטי'], ['סוג', c.RAF_GEN_], ['קוד ישיבה', 'givat'],
  ['זוכה', 'G'], ['מזהי הזוכה', 'G'], ['דף', 'ט'], ['סטטוס', 'פורסם']]);
c.appendCols_(c.RAF_TAB, [['מזהה הגרלה', 'Gv'], ['שבוע', 10], ['מבצע', 'רכז'], ['סוג', c.RAF_GEN_], ['קוד ישיבה', 'givat'],
  ['זוכה', 'A'], ['מזהי הזוכה', 'A'], ['דף', 'ט'], ['סטטוס', 'בוטל']]);   // הגרלה שבוטלה — לא מוציאה
exec();
var E = c.mg9Elig_(), ids = E.L.map(function (o) { return o.id; }).sort();
ok(JSON.stringify(ids) === JSON.stringify(['A', 'C', 'F', 'K']), 'eligible = A C F K', ids);
ok(E.nx === 1, 'one excluded (G won on ט)', E.nx);
ok(E.L.every(function (o) { return o.t === 1; }), 'one ticket each', E.L.map(function (o) { return o.t; }));
ok(c.hnkRoute_({ hnk: 'mg9', key: 'x' }).status === 'denied', 'admin needs key');
var A0 = c.hnkRoute_({ hnk: 'mg9', key: c.READ_KEY });
ok(A0.status === 'ok' && A0.n === 4 && A0.nx === 1 && !A0.st.w, 'admin: 4 in, 1 out, not drawn', A0);
ok(c.hnkRoute_({ hnk: 'mg9pub', key: c.READ_KEY, b: 'x' }).status === 'error', 'publish before draw refused');
var D1 = c.hnkRoute_({ hnk: 'mg9draw', key: c.READ_KEY });
ok(D1.status === 'ok' && D1.st.w && ['פA', 'פC', 'פF', 'פK'].indexOf(D1.st.w.name.split(' ')[0]) >= 0, 'drawn from eligible', D1);
ok(c.rafRead_().rows.length === 3, 'no raffle row before publish');
var D2 = c.hnkRoute_({ hnk: 'mg9draw', key: c.READ_KEY });
ok(D2.again === 1 && D2.st.w.name === D1.st.w.name, 'second draw returns the same winner');
var win = c.mg9St_().w.id;
ok(c.hnkRoute_({ hnk: 'mg9pub', key: c.READ_KEY, b: 'x' }).status === 'error', 'no winner text → refused');
c.PropertiesService.getScriptProperties().setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית', wb: 'זכית בהגרלה', dt: 'הבן זכה', db: 'הבן שלך זכה' }));
var P1 = c.hnkRoute_({ hnk: 'mg9pub', key: c.READ_KEY, t: 'הגרלה על מגילה', b: 'הזוכה: {win} - {inst}. מזל טוב!' });
ok(P1.status === 'ok' && P1.st.pub && P1.st.all === 'sent' && P1.st.alln === 3, 'published + sent to 3 others', P1);
var T = c.rafRead_(), d = c.rafById_(T, c.mg9St_().rid);
ok(d && d.st === 'פורסם' && d.gen === 1 && d.rows[0].win === win && T.c(d.lines[0], 'מבצע') === 'מגילה ט חנוכה' && T.c(d.lines[0], 'דף') === 'ט',
   'raffle row: general, published, daf ט', d && d.st);
ok(c.rafLast_(T).rid === 'Gw10', 'rafLast_ ignores it');
var wp = PUSH.filter(function (p) { return p.to === 'הזוכים בהגרלה'; });
ok(wp.length === 1, 'winner gets regular message once', PUSH.map(function (p) { return p.to; }));
var pp = PUSH.filter(function (p) { return /משתתפי/.test(p.to || ''); });
ok(pp.length === 1, 'one participants push');
var F = JSON.parse(pp[0].flt);
ok(F.ids.length === 3 && F.ids.indexOf(win) < 0 && ['G', 'H', 'P', 'B', 'D', 'E', 'I', 'J'].every(function (x) { return F.ids.indexOf(x) < 0; }),
   'participants only, without winner', F.ids);
ok(pp[0].b.indexOf('פ' + win) >= 0 && pp[0].b.indexOf('{') < 0 && pp[0].link === 'zochim', 'text has winner name, link zochim', pp[0]);
var np = PUSH.length;
var P2 = c.hnkRoute_({ hnk: 'mg9pub', key: c.READ_KEY, t: 'x', b: 'y' });
ok(P2.status === 'ok' && PUSH.length === np && c.rafRead_().rows.length === T.rows.length, 'publish again → nothing new');
// כישלון בשליחה למשתתפים → שליחה חוזרת באותו מזהה
var st = c.mg9St_(); st.all = 'fail · x'; c.mg9StPut_(st);
c.hnkRoute_({ hnk: 'mg9pub', key: c.READ_KEY, t: 'x', b: 'y' });
var pp2 = PUSH.filter(function (p) { return /משתתפי/.test(p.to || ''); });
ok(pp2.length === 2 && pp2[1].mid === pp2[0].mid && c.mg9St_().all === 'sent', 'retry after failure, same message id');
// אחרי הפרסום — הזוכה בחוץ מהספירה (זכה על ט׳)
exec();
ok(c.mg9Elig_().L.length === 3, 'after publish the winner counts as a ט winner');
Date.now = realNow;
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
