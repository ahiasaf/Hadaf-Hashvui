// פיסוק במקום (8.99.758) — tzpRoute_ מול apps-script.gs בזיכרון. node tools/tzura/test/tzp.js → קוד 1 אם נכשל.
var M = require('../../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0, fired = [];
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.tzpFire_ = function (m, d) { fired.push(m + '|' + d); return 'ok'; };
var R = function (o) { return c.tzpRoute_(o); };
ok(R({ tzp: 'list', mas: 'megila', daf: 'י', key: 'x' }).status === 'denied', 'בלי סיסמה — נדחה');
var r1 = R({ tzp: 'save', mas: 'megila', daf: 'י', key: 'k', id: 'zcydk', n: '4', was: 'אמר רבא: האלהים, אמרה', text: '"אמר רבא: האלהים אמרה' });
ok(r1.status === 'ok', 'שמירה', r1);
ok(fired.length === 1 && fired[0] === 'megila|י', 'הבנייה הוצתה', fired);
var l = R({ tzp: 'list', mas: 'megila', daf: 'י', key: 'k' });
ok(l.status === 'ok' && l.rows.length === 1 && l.rows[0][0] === 'zcydk' && l.rows[0][3] === '"אמר רבא: האלהים אמרה' && l.rows[0][2] === 'אמר רבא: האלהים, אמרה', 'קריאה — כמו שנשמר (גם מירכאה בראש)', l);
ok(R({ tzp: 'list', mas: 'taanit', daf: 'י', key: 'k' }).rows.length === 0, 'דף אחר — ריק');
ok(R({ tzp: 'save', mas: 'megila', daf: 'י', key: 'k', id: 'bad id', text: 'x' }).status === 'error', 'מזהה לא תקין — נדחה');
ok(R({ tzp: 'save', mas: 'megila', daf: 'י', key: 'k', id: 'zcydk', text: '  ' }).status === 'error', 'טקסט ריק — נדחה');
console.log(n + ' בדיקות, ' + fails + ' נכשלו');
process.exit(fails ? 1 : 0);
