// מבצע חנוכה — הגרלה כל ערב (8.99.673) — מול apps-script.gs עצמו בזיכרון.
// node tools/hnktest/run.js → קוד 1 אם בדיקה נכשלה. מזהים, שמות וטלפונים מומצאים (קידומת 000).
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var PUSH = [];
c.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt, quiet, mid, to) { PUSH.push({ t: t, b: b, flt: flt, mid: mid, to: to }); return { status: 'ok' }; };
var trg = [];
c.ScriptApp.newTrigger = function (fn) { var o = { timeBased: function () { return o; }, at: function (d) { trg.push([fn, d.getTime()]); return o; }, create: function () {} }; return o; };
var NOW = Date.parse('2026-12-05T20:00:00+02:00'), realNow = Date.now;
Date.now = function () { return NOW; };
var D = c.HNK_DAYS_;
function join(id, code, role, first) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first || 'פ' + id], ['משפחה', 'מ'], ['קוד ישיבה', code], ['ישיבה', 'ישיבת ' + code],
    ['תפקיד', role || 'תלמיד'], ['טלפון', '000' + id.length], ['שכבה', 'ז'], ['כיתה', '2']]);
}
function lrn(id, daf, ms, dev, min, extra) {
  var cols = [['תאריך', new Date(ms)], ['מזהה', id], ['מסלול', 'taanit'], ['שבוע', 3], ['דף', daf]];
  if (dev) cols.push(['מכשיר', dev], ['זמן בדף (דקות)', min]);
  (extra || []).forEach(function (x) { cols.push(x); });
  c.appendCols_('לימוד', cols);
}
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.LRN_ROWS_ = null; try { c.CacheService.getScriptCache().removeAll(['hnk:map', 'hnk:old', 'hnk:bld']); } catch (e) {} }
var w0a = c.HNK_FROM_, w0b = D[0][2], before = Date.parse('2026-11-01T10:00:00+02:00'), in0 = w0a + 3600000;
['S1', 'S2', 'S3', 'S5', 'S6', 'S7', 'S8'].forEach(function (id) { join(id, 'givat'); });
join('L1', 'lapid'); join('P1', 'givat', 'הורה'); join('X1', 'other');
// S1 — חזרה באותו מכשיר: 12 דק' לפני, 25 בחלון → 13 דקות חדשות → כרטיס
lrn('S1', 'ג', before, 'D1', 12); lrn('S1', 'ג', in0, 'D1', 25);
// S2 — חזרה קצרה: 12 → 15 → 3 דקות → לא
lrn('S2', 'ג', before, 'D2', 12); lrn('S2', 'ג', in0, 'D2', 15);
// S3 — דף ב בשני עמודים בחלון, מכשיר חדש (6 ואז 12)
lrn('S3', 'ב.', in0, 'D3', 6); lrn('S3', 'ב:', in0 + 60000, 'D3', 12);
// S6 — רק ע"א של ב → לא דף שלם
lrn('S6', 'ב.', in0, 'D6', 30);
// S7 — שורת התקדמות בלבד
lrn('S7', 'ד', in0, 'D7', 30, [['קטע', 5], ['מתוך', 30]]);
// S8 — נוכחות (בלי מכשיר)
lrn('S8', 'ה', in0, '', '', [['מקור', 'עמדת לימוד']]);
// L1 — לפיד, לומד באמת
lrn('L1', 'ד', in0, 'DL', 14);
// P1 — הורה, X1 — אחר
lrn('P1', 'ד', in0, 'DP', 20); lrn('X1', 'ד', in0, 'DX', 20);
// S5 — רק כרטיס אבא בחלון (בקשה שאושרה)
c.appendCols_('זוגות', [['תאריך', new Date(in0)], ['מזהה', 'S5'], ['מסלול', 'taanit'], ['שבוע', 9], ['דף', 'ט'], ['דיווח', 'הבן'], ['אושר', 'כן']]);
// לימוד שהסתיים לפני החלון — לא נחשב
lrn('S6', 'ז', before, 'D6b', 30);

exec();
var C = c.hnkCalc_(false), m0 = C.w[0];
ok(m0.S1 && m0.S1.t === 1, 'S1 review +13 min → ticket', m0.S1);
ok(!m0.S2, 'S2 review +3 min → none', m0.S2);
ok(m0.S3 && m0.S3.l === 1, 'S3 both amudim in window → ticket', m0.S3);
ok(!m0.S6, 'S6 one amud only → none');
ok(!m0.S7, 'S7 progress row → none');
ok(m0.S8 && m0.S8.t === 1, 'S8 attendance → ticket');
ok(m0.L1 && m0.L1.t === 1, 'L1 lapid counted (own pool)');
ok(!m0.P1 && !m0.X1, 'parent / other excluded');
ok(m0.S5 && m0.S5.f === 1 && m0.S5.t === 1, 'S5 dad grant → ticket', m0.S5);

// הבית — לפני ההגרלה
var me = c.hnkMe_({ id: 'S1' });
ok(me.on === 1 && me.days[0].t === 1 && me.days[1].t === undefined, 'me S1 day 0 ticket, future day untouched', me.days.slice(0, 2));
ok(c.hnkMe_({ id: 'S2' }).days[0].t === 0, 'me S2 → 0');
// זוכה ההגרלה השבועית של השבוע — נשאר בהגרלת חנוכה (8.99.675)
c.appendCols_(c.RAF_TAB, [['מזהה הגרלה', 'Gw'], ['שבוע', 10], ['מבצע', 'אוטומטי'], ['סוג', c.RAF_GEN_], ['קוד ישיבה', 'givat'],
  ['זוכה', 'S1'], ['מזהי הזוכה', 'S1'], ['סטטוס', 'פורסם']]);
// לפני המועד — אין הגרלה
c.hnkDue_();
ok(!Object.keys(c.hnkSt_()).length, 'no draw before 19:00');
// טריגרים
var r0 = c.hnkSetup_();
ok(trg.length === 7 && trg[0][0] === 'hnkTick' && trg[0][1] === D[0][2] + 60000, 'seven one-shot triggers', trg.length);
ok(c.hnkSetup_() === 'כבר', 'setup once');

// המועד עבר
c.PropertiesService.getScriptProperties().setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית', wb: 'זכית בהגרלה', dt: 'הבן זכה', db: 'הבן שלך זכה' }));
c.PropertiesService.getScriptProperties().setProperty('HNK_TX', JSON.stringify({ at: 'הגרלת חנוכה — נר {n}', ab: 'זכה הערב: {name}, {inst}!' }));
NOW = w0b + 60000; exec();
c.hnkDue_();
var st = c.hnkSt_()[0] || {};
ok(st.rid && st.rid !== 'none' && st.pub && st.all === 'sent', 'public drawn, published, broadcast', st);
var T = c.rafRead_(), d = c.rafById_(T, st.rid);
var win = d && d.rows[0].win;
ok(['S1', 'S3', 'S5', 'S8'].indexOf(win) >= 0, 'public winner from eligible non-lapid', win);
ok(d.st === 'פורסם' && d.gen === 1 && T.c(d.lines[0], 'מבצע') === 'חנוכה', 'raffle row = general, חנוכה, published');
ok(st.lap === 'L1', 'lapid winner L1', st.lap);
var C2 = c.hnkCalc_(false); ok(C2.w[0].S1, 'weekly winner S1 still eligible');
ok(c.rafLast_(T).rid === 'Gw', 'rafLast_ ignores the Chanuka row');
var all = PUSH.filter(function (p) { return p.to && /כולם/.test(p.to); });
ok(all.length === 1 && /נר 2/.test(all[0].t) && all[0].b.indexOf('פ' + win) >= 0, 'broadcast names winner', all[0]);
ok(JSON.parse(all[0].flt).xids.indexOf(win) >= 0, 'broadcast excludes winner (gets own message)');
ok(PUSH.some(function (p) { return p.to === 'הזוכים בהגרלה'; }), 'winner gets regular message');
ok(!PUSH.some(function (p) { return /L1/.test(p.flt || ''); }), 'no push to lapid winner');
var hs = c.sheet_('הגרלת חנוכה').getDataRange().getDisplayValues();
ok(hs.length === 3, 'two log rows (public + lapid)', hs.length);
// שוב — בלי כלום חדש
var np = PUSH.length; exec(); c.hnkDue_();
ok(PUSH.length === np && c.sheet_('הגרלת חנוכה').getLastRow() === 3, 'idempotent');
// HNK_ST אבד (8.99.683) — לפי הגיליון: אין הגרלה שנייה לנר הזה, ונרשם
var stK = c.hnkSt_(), sv0 = JSON.stringify(stK), rows0 = c.rafRead_().rows.length;
c.PropertiesService.getScriptProperties().deleteProperty('HNK_ST');
exec(); c.hnkDue_();
var stL = c.hnkSt_()[0] || {};
ok(stL.rid === st.rid && stL.lap === 'L1' && c.rafRead_().rows.length === rows0 && c.sheet_('הגרלת חנוכה').getLastRow() === 3,
   'lost HNK_ST → same winners, no new draw', stL);
ok(PUSH.filter(function (p) { return p.to === 'הזוכים בהגרלה'; }).length === 1, 'winner not notified twice');
ok(c.chTab_(c.RAF_DUP_TAB_, c.RAF_DUP_COLS_).rows.length === 2, 'both blocks logged');
c.PropertiesService.getScriptProperties().setProperty('HNK_ST', sv0);
// היום הבא: רק הזוכה הקודם ו-L1 לומדים → אין זוכה (זכה כבר)
var in1 = w0b + 3600000;
lrn(win, 'ו', in1, 'DW', 100);
lrn('L1', 'ו', in1, 'DL', 100);
NOW = D[1][2] + 60000; exec(); c.hnkDue_();
var s1 = c.hnkSt_()[1] || {};
ok(s1.rid === 'none' && s1.lap === 'none', 'previous winners excluded on the next day', s1);
// שבת: שישי 16:00 — לא רץ, גם כשהמועד של שישי עבר
NOW = Date.parse('2026-12-11T16:00:00+02:00'); exec(); c.hnkDue_();
ok(!c.hnkSt_()[5], 'no draw on Shabbat', c.hnkSt_()[5]);
NOW = Date.parse('2026-12-12T18:30:00+02:00'); exec(); c.hnkDue_();
ok(c.hnkSt_()[5] && c.hnkSt_()[2] && !c.hnkSt_()[6], 'motzash catches up the missed days, not the 8th yet');
// מנהל
var A = c.hnkRoute_({ hnk: 'adm', key: c.READ_KEY });
ok(A.status === 'ok' && A.days.length === 7 && A.days[0].lap && A.days[0].lap.name, 'admin view with lapid winner', A.days[0]);
ok(c.hnkRoute_({ hnk: 'adm', key: 'x' }).status === 'denied', 'admin needs key');
// התראת הפתיחה — פעם אחת
var p1 = c.hnkRoute_({ hnk: 'push', key: c.READ_KEY, t: 'מבצע', b: 'כל ערב' }), np2 = PUSH.length;
var p2 = c.hnkRoute_({ hnk: 'push', key: c.READ_KEY, t: 'מבצע', b: 'כל ערב' });
ok(p1.status === 'ok' && p2.again === 1 && PUSH.length === np2, 'launch push once');
Date.now = realNow;
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
