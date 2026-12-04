// ההגרלה השבועית האוטומטית = "ההגרלה של השבוע" (8.99.669) — מול apps-script.gs בזיכרון. מזהים מומצאים.
// node tools/rafgen/weekly.js → קוד 1 אם בדיקה נכשלה.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
var ppl = {}, done = {};
for (var i = 1; i <= 6; i++) {
  var id = 'S' + i;
  ppl[id] = { id: id, ids: [id], name: 'פ' + id, last: 'מ', inst: '', code: 'givat', role: 'תלמיד', test: false, grade: 'ז', klass: '1' };
  done[id] = { t: 1, l: 1, q: 0, f: 0 };
}
c.rafCalc_ = function () { return { ppl: ppl, done: done, noId: {}, daf: 'ח', dafs: {}, alias: {}, target: {}, side: {} }; };
var pw = c.progWeek_();
function row(rid, wk, sug, who, st, cut) {
  c.appendCols_(c.RAF_TAB, [['מזהה הגרלה', rid], ['שבוע', wk], ['מועד חיתוך', cut || '2026-11-15T14:00:00.000Z'],
    ['מבצע', who], ['סוג', sug], ['קוד ישיבה', 'givat'], ['זוכה', 'S1'], ['מזהי הזוכה', 'S1'], ['סטטוס', st || 'פורסם']]);
}
// הגרלה מוסדית ישנה (שבוע pw-2), ואז רק כלליות
row('R' + (pw - 2) + '-a', pw - 2, '', 'רכז');
var T = c.rafRead_();
ok(c.rafNext_() === pw, 'before the weekly draw → next is this week', c.rafNext_());
ok(c.rafLast_(T).rid === 'R' + (pw - 2) + '-a', 'last = institutional');
// בונוס כללי של רכז השבוע — אינו ההגרלה של השבוע
row('G' + pw + '-b', pw, c.RAF_GEN_, 'רכז');
ok(c.rafNext_() === pw, 'bonus general → still this week');
ok(!c.rafLast_(c.rafRead_(), pw), 'bonus is not the week draw');
// השבועית האוטומטית
row('G' + pw + '-w', pw, c.RAF_GEN_, 'אוטומטי', 'פורסם', '2026-11-29T14:00:00.000Z');
T = c.rafRead_();
var lw = c.rafLast_(T, pw);
ok(lw && lw.rid === 'G' + pw + '-w', 'weekly auto = the week draw', lw && lw.rid);
ok(c.rafNext_() > pw, 'home moves to the next raffle', c.rafNext_());
ok(c.rafLast_(T).rid === 'G' + pw + '-w', 'last overall = weekly auto (not the later bonus)');
var LC = c.rafLateCtx_();
ok(LC && LC.L === pw - 1, 'late dad window: last drawn week = pw-1', LC);
ok(c.rafLate_(pw - 1) && !c.rafLate_(pw), 'grant on last week = late, this week = not');
// מוסדי — כמו קודם
ok(!c.rafLast_(T, pw, true), 'institutional view ignores the weekly general');
ok(c.rafLast_(T, null, true).rid === 'R' + (pw - 2) + '-a', 'institutional last unchanged');
// שבועית שבוטלה — לא נחשבת
var sh = c.sheet_(c.RAF_TAB), v = sh.getDataRange().getValues(), h = v[0];
for (var r = 1; r < v.length; r++) if (v[r][h.indexOf('מזהה הגרלה')] === 'G' + pw + '-w') sh.getRange(r + 1, h.indexOf('סטטוס') + 1).setValue('בוטל');
ok(c.rafNext_() === pw, 'cancelled weekly → back to waiting');
// התמונה השמורה: ישנה בלי wg — לא בתוקף
ok(/לפני/.test(c.hsnapBad_({ v: 1, pw: pw, rg: c.hsnapProp_('HSNAP_RAF') || '', at: new Date().toISOString() }, c.hsnapProp_('HSNAP_RAF') || '')), 'old snapshot (no wg) rejected');
// rafGenDraw_ אוטומטי מסמן את התמונה
var rg0 = c.hsnapProp_('HSNAP_RAF') || '';
c.rafGenDraw_({ n: 2, who: 'אוטומטי' });
ok((c.hsnapProp_('HSNAP_RAF') || '') !== rg0, 'auto weekly draw marks the home snapshot');
var rg1 = c.hsnapProp_('HSNAP_RAF');
c.rafGenDraw_({ n: 1, who: 'רכז', insts: 'givat' });
ok(c.hsnapProp_('HSNAP_RAF') === rg1, 'bonus draw does not');
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
