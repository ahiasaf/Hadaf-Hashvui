/* מוקד רכזים (8.99.974 · SCRIPT_VERSION 412) — apps-script.gs בזיכרון, דרך doGet.
   node tools/kztest/run.js
   סיסמה · יעד · לחזור · סבב · התמונה מהנתונים (לומדים בשבוע, בלי בדיקה ובלי העמדה; הורים; סימוני צוות). */
var M = require('../snaptest/mock.js'), fails = 0;
function ok(c, w, x) { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + w + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); }
var W = M.makeWorld(), c = W.ctx;
function get(q) { c.SS_OPEN_ = {}; var o = c.doGet({ parameter: q }); return JSON.parse(o.t); }
var now = new Date(), d1 = new Date(now.getTime() - 864e5), d9 = new Date(now.getTime() - 9 * 864e5), d60 = new Date(now.getTime() - 60 * 864e5);
var J = W.priv.insertSheet('לומדים');
J.appendRow(['מזהה', 'קוד ישיבה', 'תפקיד', 'בדיקה']);
J.appendRow(['s1', 'eli', '', '']); J.appendRow(['d1', 'eli', 'הורה', '']); J.appendRow(['d2', 'eli', 'הורה', 'כן']); J.appendRow(['d3', 'lapid', 'הורה', '']);
var L = W.priv.insertSheet('לימוד');
L.appendRow(['תאריך', 'מזהה', 'קוד ישיבה', 'בדיקה', 'מקור']);
L.appendRow([d1, 's1', 'eli', '', '']); L.appendRow([d1, 's1', 'eli', '', '']); L.appendRow([d1, 'd1', 'eli', '', '']);
L.appendRow([d1, 's9', 'eli', 'כן', '']); L.appendRow([d1, 's8', 'eli', '', 'עמדת לימוד']); L.appendRow([d9, 's1', 'eli', '', '']);
L.appendRow([d60, 's1', 'eli', '', '']);
var A = W.priv.insertSheet('עמדת לימוד');
A.appendRow(['תאריך', 'מזהה', 'שבוע', 'יום', 'עמדה', 'קוד עמדה', 'סוג', 'מסלול', 'דף', 'קוד ישיבה']);
var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
A.appendRow([d1, 'a1', '', iso(d1), 'רישום צוות', '', 'דף', '', '', 'eli']);
A.appendRow([d9, 'a2', '', iso(d9), 'הפסקת 12:30', '', 'דף', '', '', 'eli']);

ok(get({ kz:'data', key:'x' }).status === 'denied', '1: בלי סיסמה — נדחה');
var D = get({ kz:'data', key:'k' });
ok(D.status === 'ok' && D.kzv === 1 && !!W.priv.tabs['מוקד רכזים'], '1: נתונים · הלשונית נוצרה בפרטי', D.status);
ok(!W.pub.tabs['מוקד רכזים'], '1: לא בגיליון הציבורי');
var e = D.sig.c.eli || {};
ok(e.app && e.app[5] === 2 && e.app.reduce(function (a, b) { return a + b; }, 0) === 3, '2: לומדים באפליקציה — בלי בדיקה ובלי העמדה, אדם פעם בשבוע', e.app);
ok(e.dads === 1 && e.dadA === 1 && D.sig.c.lapid.dads === 1 && D.sig.c.lapid.dadA === 0, '2: הורים רשומים ופעילים', [e.dads, e.dadA]);
ok(e.st && e.st[5] + e.st[4] + e.st[3] === 2 && e.stn['רישום צוות'] === 1, '2: סימוני צוות לפי שבוע ולפי עמדה', e);
var r = get({ kz:'set', key:'k', code:'eli', f:'g', g:'w', v:JSON.stringify({ st:'go', why:'מחכים', s:[0, 1, 99] }) });
ok(r.status === 'ok' && r.row.g.w.st === 'go' && r.row.g.w.s.join() === '0,1' && r.row.g.w.why === 'מחכים', '3: יעד נשמר ונקרא בחזרה', r);
ok(get({ kz:'set', key:'k', code:'eli', f:'g', g:'x', v:'{}' }).status === 'error', '3: יעד לא מוכר — נדחה');
ok(get({ kz:'set', key:'k', code:'eli', f:'g', g:'w', v:JSON.stringify({ st:'zz' }) }).status === 'error', '3: מצב לא מוכר — נדחה');
r = get({ kz:'set', key:'k', code:'eli', f:'back', v:'2027-01-09 10:30', why:'לשאול' });
ok(r.status === 'ok' && /2027-01-09 10:30$/.test(r.row.back) && r.row.bwhy === 'לשאול' && r.row.g.w.st === 'go', '4: לחזור אליו, היעד נשאר', r.row);
ok(get({ kz:'set', key:'k', code:'eli', f:'back', v:'מחר' }).status === 'error', '4: תאריך לא תקין — נדחה');
r = get({ kz:'set', key:'k', code:'eli', f:'back', v:'' });
ok(r.status === 'ok' && !r.row.back && !r.row.bwhy, '4: ביטול התזכורת', r.row);
ok(W.priv.tabs['מוקד רכזים'].getDataRange().getValues().length === 2, '4: שורה אחת למוסד');
r = get({ kz:'rnd', key:'k', op:'done', code:'eli' });
ok(r.status === 'ok' && r.round.done.join() === 'eli' && r.round.start > 0, '5: סבב — סיימנו מוסד', r.round);
r = get({ kz:'rnd', key:'k', op:'sent', code:'lapid' });
ok(r.round.sent.join() === 'lapid', '5: סבב שליחה — נשלח', r.round);
r = get({ kz:'rnd', key:'k', op:'done', code:'eli', undo:'1' });
ok(r.round.done.length === 0, '5: חזרה אחורה מוציאה מהרשימה', r.round);
r = get({ kz:'rnd', key:'k', op:'new' });
ok(r.round.done.length === 0 && r.round.sent.length === 0, '5: סבב חדש', r.round);
D = get({ kz:'data', key:'k' });
ok(D.rows.eli && D.rows.eli.g.w.st === 'go', '6: הנתונים מחזירים את מה שנשמר', D.rows.eli);
console.log(fails ? fails + ' נכשלו' : 'הכול עבר');
process.exit(fails ? 1 : 0);
