/* שלוש דקות לפחות - ההגרלה היומית (27.12). Apps Script האמיתי ב-VM מול גיליונות בזיכרון; בלי נתוני ייצור.
   node tools/tm3test/daily.js */
var assert = require('assert'), fs = require('fs'), path = require('path');
var W = require('../snaptest/mock.js').makeWorld(), C = W.ctx;
var now = Date.parse('2026-12-27T10:00:00+02:00'), count = 0, PUSH = [], FAIL = null;
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; C.Date = Clock;
function at(s) { now = Date.parse(s); }
function get(q) { return JSON.parse(C.doGet({ parameter:q }).t); }
function post(p) { return JSON.parse(C.doPost({ postData:{ contents:JSON.stringify(p) }, parameter:{} }).t); }
function ok(a, b, label) { assert.deepStrictEqual(a, b, label); count++; console.log('ok ' + label); }
/* UUID כמו של גוגל (הקסדצימלי) - rafPick_ מגריל ממנו. */
C.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var DATA = fs.readFileSync(path.join(__dirname, '..', '..', 'data.js'), 'utf8');
C.UrlFetchApp.fetch = function () { return { getResponseCode: function () { return 200; }, getContentText: function () { return DATA; } }; };
C.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt, quiet, mid, to) {
  PUSH.push({ t:t, b:b, who:who, link:link, role:role, flt:flt, mid:mid, to:to });
  return FAIL && FAIL(who) ? { status:'error', code:500, message:'boom' } : { status:'ok' };
};
function learner(id, inst, role, extra) {
  return post({ action:'row', tab:'לומדים', cols:JSON.stringify([['מזהה',id], ['שם','בדיקה'], ['משפחה',id],
    ['קוד ישיבה',inst], ['ישיבה','ישיבת ' + inst], ['תפקיד',role || 'תלמיד']].concat(extra || [])) });
}
function learn(id, day) { return post({ action:'threemin', camp:'tm3-open', day:day, id:id, dev:id }).status; }
function dailies() {
  var T = C.rafRead_(), out = [];
  for (var r = 1; r < T.rows.length; r++) if (C.tm3dRow_(T, r)) out.push({ rid:T.c(r, 'מזהה הגרלה'), win:T.c(r, 'זוכה'), st:T.c(r, 'סטטוס'), n:T.c(r, 'זכאים') });
  return out;
}
var due = function () { return C.tm3dDue_(); };
var wins = function () { return PUSH.filter(function (p) { return p.who === 'הגרלה'; }); };
var alls = function () { return PUSH.filter(function (p) { return p.who === 'שלוש דקות - הזוכה של היום'; }); };
var alerts = function () { return PUSH.filter(function (p) { return p.role === 'רכז'; }); };

W.props.FEAT_OPEN = JSON.stringify({ tm3:'all' });
/* מתג אחד (27.12): המבצע פועל - לבדיקה תקופה ארוכה, כדי שהתרחיש עד פברואר ירוץ. */
W.props.TM3_RUN = JSON.stringify({ from: Date.parse('2026-12-01T00:00:00+02:00'), until: Date.parse('2027-03-01T00:00:00+02:00') });
['STESTAAA','STESTBBB','STESTCCC'].forEach(function (id) { learner(id, 'nertamid'); });
learner('STESTLAP', 'lapid'); learner('STESTDMO', 'nertamid', 'תלמיד', [['בדיקה','כן']]);

/* ימים ומועדים */
ok(C.tm3dAt_('2026-12-27'), Date.parse('2026-12-27T20:00:00+02:00'), '20:00 שעון ישראל (חורף)');
ok(C.tm3dAt_('2027-06-01'), Date.parse('2027-06-01T20:00:00+03:00'), '20:00 שעון ישראל (קיץ)');
ok(C.tm3dAt_('2027-10-31'), Date.parse('2027-10-31T20:00:00+02:00'), '20:00 ביום ראשון של מעבר השעון');
ok(['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02'].map(C.tm3dIsDay_),
   [true, true, true, true, true, false, false], 'ראשון עד חמישי בלבד');
ok(C.tm3dIsDay_('2027-04-21'), false, 'ערב פסח - אין הגרלה (19:00 כבר החג)');
ok(C.tm3dIsDay_('2027-04-22'), false, 'פסח - אין הגרלה');
ok(C.tm3dIsDay_('2027-04-25'), true, 'חול המועד - יש הגרלה');
ok(C.tm3dIsDay_('2027-10-10') || C.tm3dIsDay_('2027-10-11'), false, 'ערב יום כיפור ויום כיפור - אין');
ok(C.tm3dIsDay_('2027-06-10') || C.tm3dIsDay_('2027-06-11'), false, 'ערב שבועות ושבועות - אין');
ok(C.tm3dNext_(Date.parse('2027-01-01T12:00:00+02:00')), '2027-01-03', 'אחרי חמישי - הבאה ביום ראשון');

/* כבוי */
at('2026-12-27T15:00:00+02:00');
ok(learn('STESTAAA', '2026-12-27'), 'ok', 'א׳ למד שלוש דקות ביום ראשון');
ok(learn('STESTLAP', '2026-12-27'), 'ok', 'תלמיד לפיד למד');
ok(learn('STESTDMO', '2026-12-27'), 'denied', 'תלמיד בדיקה אינו נרשם במבצע הפתוח');
ok(W.priv.getSheetByName(C.TM3_TAB_).getRange(1, 5).getDisplayValue(), 'נקלט', 'עמודה חמישית "נקלט"');
/* המבצע כבוי (מתג אחד) - גם ההגרלה כבויה. */
W.props.FEAT_OPEN = JSON.stringify({});
ok(get({ threemin:'status', me:'STESTAAA' }).daily, undefined, 'כבוי - אין "זוכה כל יום" בכרטיס');
at('2026-12-27T19:00:00+02:00');
var dry = get({ threemin:'daily', key:'k', op:'dry' });
ok([dry.status, dry.n, dry.pick.name], ['ok', 1, 'בדיקה STESTAAA'], 'בדיקה בלי הגרלה: אחד בהגרלה (לפיד ובדיקה בחוץ)');
at('2026-12-27T20:05:00+02:00');
ok(due(), null, 'כבוי - אין הגרלה');
ok(dailies().length, 0, 'כבוי - אין שורה ב"הגרלות"');
ok(get({ threemin:'daily', key:'k' }).on, 0, 'הניהול: כבוי');
ok(get({ threemin:'run', key:'nope', op:'on' }).status, 'denied', 'הדלקה רק עם מפתח הניהול');
ok(get({ threemin:'daily', key:'k', op:'set', on:'1' }).status, 'error', 'אין מתג נפרד להגרלה');
ok([dailies().length, PUSH.length], [0, 0], 'הבדיקה לא כתבה ולא שלחה');

/* דולק */
ok(get({ threemin:'run', key:'k', op:'on' }).on, 1, 'הדלקת המבצע מהניהול - גם ההגרלה');
ok(get({ threemin:'daily', key:'k' }).on, 1, 'ההגרלה דלוקה');
ok(get({ threemin:'status', me:'STESTAAA' }).daily, 1, 'דולק - "זוכה כל יום" בכרטיס');
at('2026-12-27T19:59:00+02:00'); ok(due(), null, 'לפני 20:00 - לא מגרילים');
at('2026-12-27T20:00:40+02:00');
var r1 = due();
ok([r1.status, r1.st], ['ok', 'won'], 'ראשון 20:00 - הוגרל זוכה');
ok(dailies().map(function (x) { return [x.win, x.st, x.n]; }), [['STESTAAA', 'פורסם', '1']], 'הזוכה א׳ - שורה כללית שפורסמה');
ok(wins().length, 1, 'התראה אחת');
ok([wins()[0].t, wins()[0].link, JSON.parse(wins()[0].flt).ids], ['זכית בהגרלה היומית!', 'hagrala', ['STESTAAA']], 'ההתראה לזוכה בלבד, בנוסח היומי, לעמוד ההגרלה');
ok(wins()[0].b, 'לחץ כאן לבחירת פרס', 'הנוסח הפשוט');
/* 29.12: פתוח לכולם בקוד. בלי מכשירים רשומים - קהל ריק, לא נשלח. */
ok(alls().length, 0, 'הזוכה לכולם: בלי מכשירים - לא נשלח');
ok(/^כולם/.test(get({ threemin:'daily', key:'k' }).days[0].all), true, 'הניהול: לכולם');
at('2026-12-27T21:30:00+02:00'); ok(due(), null, 'פעם אחת ביום');
ok(learn('STESTBBB', '2026-12-27'), 'ok', 'ב׳ למד אחרי ההגרלה של ראשון');
ok(Object.keys(C.rafGenWon_(C.rafRead_(), String(C.progWeek_()))), [], 'ההגרלה המוסדית/השבועית לא רואה את הזוכה היומי');

/* שני: א׳ זכה כבר - בחוץ; ב׳ (שלמד אחרי ההגרלה של אתמול) בפנים */
at('2026-12-28T11:00:00+02:00'); ok(learn('STESTAAA', '2026-12-28'), 'ok', 'א׳ למד גם בשני');
W.props.FEAT_ME = JSON.stringify([{ id:'STESTCCC', ids:['STESTCCC'], inst:'nertamid' }]);
at('2026-12-28T20:01:00+02:00'); ok(due().st, 'won', 'שני - הוגרל');
ok(alls().length, 0, 'שני: עדיין בלי מכשירים - לא נשלח');
ok(dailies()[1].win, 'STESTBBB', 'שני: ב׳ זכה (א׳ זכה כבר החודש, ב׳ למד מאז ההגרלה הקודמת)');
/* שלישי: רק א׳ למד - אין משתתפים */
at('2026-12-29T10:00:00+02:00'); learn('STESTAAA', '2026-12-29');
at('2026-12-29T20:01:00+02:00'); ok(due().st, 'none', 'שלישי - רק מי שכבר זכה: אין הגרלה');
ok(dailies().length, 2, 'אין שורה ביום בלי משתתפים');
/* רביעי: אף אחד; חמישי: ג׳ למד ברביעי אחרי 20:00 */
at('2026-12-30T20:01:00+02:00'); ok(due().st, 'none', 'רביעי - אף אחד לא למד');
at('2026-12-30T22:30:00+02:00'); learn('STESTCCC', '2026-12-30');
var fo = JSON.parse(W.props.FEAT_OPEN); fo.tm3dall = 'all'; W.props.FEAT_OPEN = JSON.stringify(fo);
var ns = C.sheet_('התראות');
ns.appendRow(['מזהה', 'קוד ישיבה', 'תפקיד', 'מנוי']);
[['STESTAAA','nertamid','תלמיד','e1'], ['STESTBBB','nertamid','תלמיד','e2'], ['STESTCCC','nertamid','תלמיד','e3'], ['DAD1','nertamid','אב','e4'],
 ['STESTLAP','lapid','תלמיד','e5'], ['STAFF1','nertamid','רכז','e6']].forEach(function (x) {
  ns.appendRow([x[0], x[1], x[2], JSON.stringify({ endpoint:'https://push.example/' + x[3] })]);
});
ok(JSON.parse(JSON.stringify(get({ threemin:'daily', key:'k' }).all)), { open:1, n:5 }, 'הניהול: פתוח לכולם, 5 מכשירים (תלמידים והורים, גם לפיד; בלי צוות)');
var a0n = alls().length;
at('2026-12-31T20:01:00+02:00'); ok(due().st, 'won', 'חמישי - הוגרל');
var sent = alls().slice(a0n);
ok(sent.map(function (p) { return p.role; }), ['תלמיד', 'אב'], 'פתוח לכולם: לתלמידים ולהורים (בלי קהל ריק)');
ok(JSON.parse(sent[0].flt).insts.indexOf('lapid') >= 0, true, 'גם לפיד ("בלי יוצא מן הכלל")');
ok(JSON.parse(sent[0].flt).xids.indexOf('STESTCCC'), -1, 'גם הזוכה');
ok(sent[0].b.indexOf('היום זכה בדיקה מישיבת nertamid') === 0 && sent[0].link === 'join#tm3d', true, 'הנוסח - השם הפרטי והישיבה, והקישור למודעה');
ok(sent.map(function (p) { return p.mid; }), ['tm3d-all-2026-12-31-s', 'tm3d-all-2026-12-31-a'], 'מזהה הודעה קבוע ליום');
ok(dailies()[2].win, 'STESTCCC', 'חמישי: ג׳ שלמד ברביעי בלילה');
at('2027-01-01T20:01:00+02:00'); ok(due(), null, 'שישי - אין הגרלה');
at('2027-01-02T20:01:00+02:00'); ok(due(), null, 'מוצ"ש - אין הגרלה');

/* חודש: א׳ שוב בפנים אחרי 30 יום */
at('2027-01-25T12:00:00+02:00'); learn('STESTAAA', '2027-01-25');
at('2027-01-25T20:01:00+02:00'); ok(due().st, 'none', '29 יום מהזכייה (27.12-25.1) - בחוץ');
at('2027-01-26T12:00:00+02:00'); learn('STESTAAA', '2027-01-26');
at('2027-01-26T20:01:00+02:00'); var r9 = due();
ok([r9.st, dailies()[3].win], ['won', 'STESTAAA'], '30 יום אחרי הזכייה - זוכה שוב');

/* התראה לזוכה שנכשלה - התראה לאחיאסף, פעם אחת */
var a0 = alerts().length;
at('2027-01-28T12:00:00+02:00'); learn('STESTBBB', '2027-01-28');
FAIL = function (who) { return who === 'הגרלה'; };
at('2027-01-28T20:01:00+02:00'); ok(due().status, 'pushfail', 'ההתראה לזוכה נכשלה');
ok(alerts().length - a0, 1, 'אחיאסף קיבל התראה');
ok(/ההתראה לזוכה לא נשלחה/.test(alerts()[alerts().length - 1].t), true, 'נוסח ההתראה לאחיאסף');
at('2027-01-28T21:40:00+02:00'); ok(due(), null, 'לא מגרילים שוב אחרי זכייה');
FAIL = null;

/* הגרלה שנכשלה - התראה, ניסיון חוזר עד חצות */
var keep = C.rafPpl_; C.rafPpl_ = function () { throw new Error('sheet down'); };
at('2027-01-31T12:00:00+02:00'); learn('STESTCCC', '2027-01-31');
at('2027-01-31T20:01:00+02:00'); ok(due().status, 'error', 'ההגרלה נכשלה');
ok(/ההגרלה היומית נכשלה/.test(alerts()[alerts().length - 1].t), true, 'אחיאסף קיבל התראה על הכישלון');
var na = alerts().length;
at('2027-01-31T21:30:00+02:00'); ok(due().status, 'error', 'ניסיון שני נכשל');
ok(alerts().length, na, 'בלי התראה כפולה');
C.rafPpl_ = keep;
at('2027-01-31T21:50:00+02:00'); ok(due().st, 'won', 'בניסיון הבא - הוגרל');
ok(dailies()[5].win, 'STESTCCC', 'ג׳ זכה');
at('2027-02-01T00:30:00+02:00'); ok(due(), null, 'אחרי חצות - לא משלימים את אתמול');

/* בחירת פרס בלי שובר במלאי - התראה לאחיאסף */
var nb = alerts().length, rid6 = dailies()[5].rid;
/* חשבון השוברים (הקטלוג): כרגע רק ספר דיגיטלי בסטימצקי. */
C.hgCatPut_({ '3234': { n:'ספר דיגיטלי בסטימצקי', price:30, sup:[{ n:'רשת סטימצקי' }] } }, C.hgTbl_());
var pz0 = get({ raffle:'prize', id:'STESTCCC', fresh:'1' });
ok([pz0.list[0].ps, pz0.list[0].pz], ['tm3', ['book']], 'לתלמיד רק מה שאפשר להנפיק: ספר דיגיטלי');
ok(JSON.stringify(pz0).indexOf('price') < 0 && JSON.stringify(pz0).indexOf('30') < 0, true, 'בלי מחירים');
ok(get({ raffle:'vpick', id:'STESTCCC', rid:rid6, p:'pizza' }).status, 'error', 'זוכה המבצע לא בוחר מהפרסים הרגילים');
ok(get({ raffle:'vpick', id:'STESTCCC', rid:rid6, p:'golda' }).status, 'error', 'פרס שעוד אין בחשבון השוברים - לא');
/* גולדה נוספה לחשבון - מופיעה לבד */
C.hgCatPut_({ '3234': { n:'ספר דיגיטלי בסטימצקי', sup:[{ n:'רשת סטימצקי' }] }, '5001': { n:'גלידה גולדה 1/2 ק"ג' }, '5002': { n:'גולדה - קילו גלידה ושלושה רטבים' } }, C.hgTbl_());
C.HG_MAP_FULL_ = false; C.TM3_AV_ = null;
var pz1 = get({ raffle:'prize', id:'STESTCCC', fresh:'1' });
ok(pz1.list[0].pz, ['book', 'golda'], 'גולדה נוספה לחשבון השוברים - מופיעה לבד');
ok(C.hgMap_().golda.cid, 5002, 'הקופון של גולדה - לפי המוצר המדויק (קילו)');
var pa = get({ threemin:'prz', key:'k' });
ok(pa.prz.map(function (x) { return x.k + ':' + x.ok; }).join(' '), 'book:1 jetlak:0 golda:1 pikabook:0 shemesh:0 stbook:0', 'הניהול: זמין וחסר');
ok(get({ threemin:'prz', key:'nope' }).status, 'denied', 'רק עם מפתח הניהול');
var vp = get({ raffle:'vpick', id:'STESTCCC', rid:rid6, p:'book' });
ok([vp.status, vp.wait], ['ok', 1], 'הזוכה בוחר ספר דיגיטלי - ממתין לשובר (הזמנה אוטומטית)');
ok([alerts().length - nb, /אין שובר זמין/.test((alerts()[alerts().length - 1] || {}).t)], [1, true], 'אחיאסף קיבל התראה שהשובר עוד לא הונפק');
var pz = get({ raffle:'prize', id:'STESTCCC', fresh:'1' });
ok([pz.list[0].ps, pz.list[0].p], ['tm3', 'book'], 'בעמוד ההגרלה: הבחירה');

/* הניהול */
var st = get({ threemin:'daily', key:'k' });
ok([st.on, st.days[0].d, st.days[0].w.name], [1, '2027-01-31', 'בדיקה STESTCCC'], 'הניהול: רשימת הזוכים, החדש למעלה');
ok(st.days.filter(function (x) { return x.st === 'none'; }).length >= 3, true, 'הניהול: ימים בלי משתתפים');
ok(get({ threemin:'run', key:'k', op:'off' }).on, 0, 'כיבוי המבצע מהניהול');
ok(get({ threemin:'daily', key:'k' }).on, 0, 'ההגרלה כבויה איתו');
ok(get({ threemin:'status', me:'STESTAAA' }).daily, undefined, 'כבוי - השורה יורדת מהכרטיס');
console.log(count + ' daily checks passed');
