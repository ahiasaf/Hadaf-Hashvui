// "מקור הגעה" מהמשחק (8.99.716) — מול apps-script.gs עצמו בזיכרון. node tools/hgtest/src.js
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
c.READ_KEY = 'k';
function join(id, first, src) {
  var cols = [['מזהה', id], ['שם', first], ['משפחה', 'כהן'], ['קוד ישיבה', 'givat'], ['ישיבה', 'גבעת שמואל'], ['תפקיד', 'תלמיד'], ['טלפון', '000100' + id.length]];
  if (src) cols.push(['מקור הגעה', src]);
  c.joinWrite_(cols);
}
function col(id) {
  var v = c.sheet_('לומדים').getDataRange().getDisplayValues(), h = v[0], iS = h.indexOf('מקור הגעה'), iI = h.indexOf('מזהה');
  for (var r = 1; r < v.length; r++) if (v[r][iI] === id) return iS < 0 ? '' : v[r][iS];
  return null;
}
join('A1', 'אבי', 'hg');
join('B22', 'בני', 'hgw');
join('C333', 'גדי');
ok(col('A1') === 'hg', 'new row keeps src', col('A1'));
ok(col('B22') === 'hgw', 'wa src', col('B22'));
join('C333', 'גדי', 'hge');                  // עריכה של רשום — לא נכתב
ok(col('C333') === '', 'existing row not tagged', col('C333'));
join('A1', 'אבי', 'hge');                    // לא נדרס
ok(col('A1') === 'hg', 'not overwritten', col('A1'));
join('D4444', 'גדי', 'hg');                  // מכשיר חדש של אותו אדם (אותו שם במוסד) — לא נכתב
ok(col('D4444') === '' || col('D4444') === null, 'known person not tagged', col('D4444'));
var r = c.hqgRoute_({ hqg: 'src', key: 'k' });
ok(r.status === 'ok' && r.s.hg && r.s.hg.n === 1 && r.s.hgw.n === 1 && !r.s.hge, 'counts', r);
ok(c.hqgRoute_({ hqg: 'src' }).status === 'denied', 'needs key');
ok(c.hqgRoute_({ hqg: 'cj' }).status === 'ok', 'click ping');
console.log(n - fails + '/' + n); if (fails) process.exit(1);
