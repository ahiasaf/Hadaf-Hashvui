// הגרלה מיוחדת (8.99.822) — מול apps-script.gs עצמו בזיכרון.
// node tools/hnktest/rafx.js → קוד 1 אם בדיקה נכשלה. מזהים ושמות מומצאים.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var PUSH = [];
c.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt, quiet, mid, to) { PUSH.push({ t: t, b: b, flt: flt, mid: mid, to: to }); return { status: 'ok' }; };
var NOW = Date.parse('2026-12-16T10:00:00+02:00'), realNow = Date.now;
Date.now = function () { return NOW; };
function join(id, code, grade, role) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', 'פ' + id], ['משפחה', 'מ'], ['קוד ישיבה', code], ['ישיבה', 'ישיבת ' + code],
    ['תפקיד', role || 'תלמיד'], ['טלפון', '000' + id.length], ['שכבה', grade || 'ז'], ['כיתה', '2']]);
}
function full(id, tr, daf, ms, min) {
  var dev = 'D' + id;
  c.appendCols_('לימוד', [['תאריך', new Date(ms)], ['מזהה', id], ['מסלול', tr], ['שבוע', 10], ['דף', daf + '.'], ['מכשיר', dev], ['זמן בדף (דקות)', Math.round(min / 2)]]);
  c.appendCols_('לימוד', [['תאריך', new Date(ms + 60000)], ['מזהה', id], ['מסלול', tr], ['שבוע', 10], ['דף', daf + ':'], ['מכשיר', dev], ['זמן בדף (דקות)', min]]);
}
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; c.LRN_ROWS_ = null; }
var d1 = Date.parse('2026-12-08T18:00:00+02:00'), d2 = Date.parse('2026-12-10T18:00:00+02:00'), old = Date.parse('2026-11-20T18:00:00+02:00');
join('A', 'givat', 'ז'); join('B', 'givat', 'ח'); join('C', 'eli', 'ז'); join('D', 'eli', 'ט'); join('E', 'givat', 'ז');
join('G', 'eli', 'ז'); join('L', 'lapid', 'ז'); join('P', 'givat', 'ז', 'הורה'); join('F', 'givat', 'ז');
full('A', 'megila', 'ט', d1, 15); full('A', 'megila', 'י', d2, 15);    // שני דפים
full('B', 'megila', 'ט', d1, 15);                                       // ח׳
full('C', 'taanit', 'ט', d1, 15);                                       // תענית
full('D', 'megila', 'י', d2, 15);                                       // ט׳, מוסד אחר
full('E', 'megila', 'ט', old, 15);                                      // לפני התקופה
full('G', 'megila', 'ט', d1, 15);                                       // זכה כבר על ט׳
full('L', 'megila', 'ט', d1, 15); full('P', 'megila', 'ט', d1, 15);      // לפיד, הורה
c.appendCols_('זוגות', [['תאריך', new Date(d1)], ['מזהה', 'F'], ['מסלול', 'megila'], ['שבוע', 9], ['דף', 'ט'], ['דיווח', 'הבן'], ['אושר', 'כן']]);
c.appendCols_(c.RAF_TAB, [['מזהה הגרלה', 'Gw10'], ['שבוע', 10], ['מבצע', 'אוטומטי'], ['סוג', c.RAF_GEN_], ['קוד ישיבה', 'eli'],
  ['זוכה', 'G'], ['מזהי הזוכה', 'G'], ['דף', 'ט'], ['סטטוס', 'פורסם']]);
var base = { from: Date.parse('2026-12-03T00:00:00+02:00'), to: Date.parse('2026-12-13T07:00:00+02:00') };
function spec(o) { var s = {}; for (var k in base) s[k] = base[k]; for (var k2 in (o || {})) s[k2] = o[k2]; return JSON.stringify(s); }
function ids(o) { exec(); var S = c.rafXSpec_({ spec: spec(o) }); return S.err ? S.err : c.rafXElig_(S).L.map(function (x) { return x.id; }).sort().join(''); }
function dry(o) { exec(); return c.rafXDraw_({ spec: spec(o), dry: '1' }); }

ok(ids({}) === 'ABCDFG', 'any daf, any masechet in period (G won last week on ט - out only when ט chosen)', ids({}));
ok(ids({ mas: 'megila' }) === 'ABDFG', 'megila only', ids({ mas: 'megila' }));
ok(ids({ mas: 'megila', dafs: ['ט'] }) === 'ABF', 'megila ט: G excluded (won on ט), E before period', ids({ mas: 'megila', dafs: ['ט'] }));
ok(ids({ mas: 'megila', dafs: ['ט'], xd: 0, xw: 0 }) === 'ABFG', 'exclusion off → G in');
ok(ids({ mas: 'megila', dafs: ['ט', 'י'], min: 2 }) === 'A', 'both dafs → A only', ids({ mas: 'megila', dafs: ['ט', 'י'], min: 2 }));
ok(ids({ insts: ['eli'] }) === 'CDG', 'institution filter', ids({ insts: ['eli'] }));
ok(ids({ grades: ['ח', 'ט'] }) === 'BD', 'grade filter', ids({ grades: ['ח', 'ט'] }));
ok(ids({ mas: 'megila', dafs: ['ט'], dad: 0 }) === 'AB', 'no dad cards → F out');
ok(ids({ from: base.to, to: base.from }) === 'תאריך ההתחלה חייב להיות לפני תאריך הסיום', 'bad dates refused');
ok(ids({ xa: 1 }) === 'ABCDF', 'ever-winners out → G out', ids({ xa: 1 }));
exec(); var E = c.rafXElig_(c.rafXSpec_({ spec: spec({ mas: 'megila', w: 'daf' }) }));
ok(E.L.filter(function (o) { return o.id === 'A'; })[0].t === 2 && E.nt === 6, 'weight per daf: A has 2', E.nt);
var D0 = dry({ mas: 'megila', dafs: ['ט'] });
ok(D0.status === 'ok' && D0.n === 3 && D0.nx === 1 && D0.by.givat === 3 && /מגילה/.test(D0.desc), 'dry run counts', D0);
ok(c.rafRead_().rows.length === 2, 'dry run writes nothing');
// הגרלה: שני זוכים
exec();
var R = c.rafXDraw_({ spec: spec({ mas: 'megila', dafs: ['ט'], n: 2 }) });
ok(R.status === 'ok' && R.st === 'הוגרל' && R.rows.length === 2 && R.by === 'מיוחדת' && R.gen === 1, 'drawn 2, pending', R);
var wins = R.rows.map(function (x) { return x.win; });
ok(wins.every(function (w) { return 'ABF'.indexOf(w) >= 0; }) && wins[0] !== wins[1], 'winners distinct and eligible', wins);
var T = c.rafRead_();
ok(T.c(R.lines[0], 'דף') === 'ט' && JSON.parse(T.c(R.lines[0], 'הגדרות')).dafs[0] === 'ט', 'row keeps daf + spec');
ok(c.rafLast_(T).rid === 'Gw10', 'rafLast_ ignores it');
exec(); var R2 = c.rafXDraw_({ spec: spec({}) });
ok(R2.status === 'error' && /ממתינה/.test(R2.message), 'second draw blocked while pending', R2);
// התראה לפני פרסום — לא
ok(c.rafXPart_({ rid: R.rid, b: 'x' }).status === 'error', 'participants push before publish refused');
// פרסום (המסלול הרגיל)
c.PropertiesService.getScriptProperties().setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית', wb: 'זכית בהגרלה', dt: 'הבן זכה', db: 'הבן שלך זכה' }));
var d = c.rafById_(c.rafRead_(), R.rid);
var pr = c.rafflePub_({ rid: R.rid, exp: c.rafExp_(c.rafAud_(d)), who: 'רכז', wt: 'זכית', wb: 'זכית בהגרלה', at: '', ab: '', dt: '', db: '' });
ok(pr.status === 'ok', 'published via regular path', pr);
exec();
var X = c.rafXPart_({ rid: R.rid, t: 'הגרלה מיוחדת', b: 'הזוכים: {win}. מזל טוב!' });
var pp = PUSH.filter(function (p) { return /משתתפי/.test(p.to || ''); });
ok(X.status === 'ok' && X.pn.st === 'sent' && pp.length === 1, 'participants push sent', X);
var F = JSON.parse(pp[0].flt), loser = 'ABF'.split('').filter(function (x) { return wins.indexOf(x) < 0; })[0];
ok(F.ids.length === 1 && F.ids[0] === loser, 'only the non-winning participant', F.ids);
ok(pp[0].b.indexOf('פ' + wins[0]) >= 0 && pp[0].b.indexOf('{') < 0, 'names in text', pp[0].b);
var X2 = c.rafXPart_({ rid: R.rid, t: 'x', b: 'y' });
ok(X2.again === 1 && PUSH.filter(function (p) { return /משתתפי/.test(p.to || ''); }).length === 1, 'sent once');
// state מחזיר את מצב ההתראה
exec(); var Tn = c.rafRead_(), dl = c.rafLastG_(Tn, c.progWeek_());
ok(dl && dl.rid === R.rid, 'state picks the special raffle as this week general');
Date.now = realNow;
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
