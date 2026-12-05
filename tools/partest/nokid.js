// הורים שלא כתבו את שם הבן (8.99.671) — מול apps-script.gs בזיכרון.
// node tools/partest/nokid.js → קוד 1 אם בדיקה נכשלה. נתונים מומצאים (קידומת 000).
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0, sent = [];
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.ghFire_ = function () { sent.push([].slice.call(arguments)); return { status: 'ok' }; };
function join(id, role, first, ph, other, otherName, extra) {
  c.appendCols_('לומדים', [['מזהה', id], ['שם', first], ['משפחה', 'כהן'], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'],
    ['תפקיד', role], ['טלפון', ph], ['טלפון ההורה', other], ['שם ההורה', otherName], ['משפחת ההורה', 'כהן']].concat(extra || []));
}
function exec() { c.SNAP_CUR_ = null; c.SNAP_TAIL_ = {}; c.SS_OPEN_ = {}; }
// בלי שם הבן — ברשימה
join('DX', 'הורה', 'משה', '0002000001', '', '');
// עם שם — לא
join('DY', 'הורה', 'יוסף', '0002000002', '0001000002', 'רון');
// בלי שם, אבל עם "בן נוסף" — לא
join('DZ', 'הורה', 'דוד', '0002000003', '', '');
join('DZ:k1', 'הורה', 'דוד', '0002000003', '0001000003', 'נתן');
// בלי שם, אבל הבן רשום ומחובר אליו — לא
join('KW', 'תלמיד', 'גיל', '0001000004', '0002000004', 'חיים');
join('DW', 'הורה', 'חיים', '0002000004', '', '');
// בדיקה — לא
join('DT', 'הורה', 'אלי', '0002000005', '', '', [['בדיקה', 'כן']]);
// בלי ישיבה — לא
var NO = 'שמעון';
c.appendCols_('לומדים', [['מזהה', 'DO'], ['שם', NO], ['משפחה', 'לוי'], ['תפקיד', 'הורה'], ['טלפון', '0002000006']]);

exec();
var L = c.parNoKid_();
ok(L.n === 1 && L.ids.indexOf('DX') >= 0 && L.ids.length === 1, 'only DX', L);
var r = c.parNkPush_({ title: 'ת', body: 'ג', to: 'ל' });
ok(r.status === 'ok' && r.n === 1 && sent.length === 1 && JSON.parse(sent[0][9]).ids.join() === 'DX' && sent[0][6] === 'join', 'push to DX', [r, sent]);
ok(c.parNkPush_({ title: 'ת', body: '' }).status === 'error', 'no body → error');
var KID = 'אבי';
// אבא עורך פרטים וכותב את שם הבן — אותה שורה מתעדכנת
c.joinWrite_([['מזהה', 'DX'], ['שם', 'משה'], ['משפחה', 'כהן'], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'], ['תפקיד', 'הורה'],
  ['טלפון', '0002000001'], ['שם ההורה', KID], ['טלפון ההורה', '0001000001'], ['משפחת ההורה', 'כהן']]);
exec();
var made = c.parKidSync_();
ok(made >= 1, 'kid created after edit', made);
exec();
L = c.parNoKid_();
ok(L.n === 0, 'list empty after edit', L);
var P = c.rafPpl_(), kid = Object.keys(P.ppl).filter(function (id) { return /^KP/.test(id) && P.ppl[id].name === KID; });
ok(kid.length === 1 && c.rafWhy_(P.ppl[kid[0]]) === '', 'kid exists and eligible', kid);
ok(c.parNkPush_({ title: 'ת', body: 'ג' }).status === 'empty', 'nothing to send');
console.log(n - fails + '/' + n);
if (fails) process.exit(1);
