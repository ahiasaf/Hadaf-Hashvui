// עריכת הדף מטקסט (8.99.762) — tzdRoute_ מול apps-script.gs בזיכרון. node tools/tzura/test/tzd.js → קוד 1 אם נכשל.
var M = require('../../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0, fired = [];
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.tzpFire_ = function (m, d) { fired.push(m + '|' + d); return 'ok'; };
var R = function (o) { o.mas = o.mas || 'megila'; o.daf = o.daf || 'י'; o.key = o.key || 'k'; return c.tzdRoute_(o); };
ok(R({ tzd: 'list', key: 'x' }).status === 'denied', 'בלי סיסמה — נדחה');
ok(R({ tzd: 'save', kind: 'merge', id: 'ztbbb', text: '' }).status === 'ok', 'איחוד');
ok(R({ tzd: 'save', kind: 'split', id: 'zezkn', text: 'a:6:2' }).status === 'ok', 'פיצול');
ok(R({ tzd: 'save', kind: 'chav', id: 'zfjkt', text: '<p><b>יש</b> "בדיקה"</p>' }).status === 'ok', 'ביאור');
ok(fired.length === 3, 'הבנייה הוצתה בכל שמירה', fired);
var l = R({ tzd: 'list' });
ok(l.status === 'ok' && l.rows.length === 3 && l.rows[1][0] === 'split' && l.rows[1][2] === 'a:6:2' && l.rows[2][2] === '<p><b>יש</b> "בדיקה"</p>', 'קריאה — כמו שנשמר', l);
ok(R({ tzd: 'list', mas: 'taanit' }).rows.length === 0, 'דף אחר — ריק');
ok(R({ tzd: 'save', kind: 'split', id: 'zezkn', text: 'x' }).status === 'error', 'מקום לא תקין — נדחה');
ok(R({ tzd: 'save', kind: 'split', id: 'zezkn', text: 'a:6:2 @zqwrt' }).status === 'ok', 'פיצול עם המזהה החדש');
ok(R({ tzd: 'save', kind: 'split', id: 'zezkn', text: 'a:6:2 @Zq' }).status === 'error', 'מזהה חדש לא תקין — נדחה');
ok(R({ tzd: 'save', kind: 'drop', id: 'zezkn', text: '' }).status === 'error', 'סוג לא מוכר — נדחה');
ok(R({ tzd: 'save', kind: 'chav', id: 'zezkn', text: ' ' }).status === 'error', 'ביאור ריק — נדחה');
console.log(n + ' בדיקות, ' + fails + ' נכשלו');
process.exit(fails ? 1 : 0);
