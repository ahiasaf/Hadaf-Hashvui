/* שלוש דקות - המודעה היומית של הזוכה (29.12): הדקות של היום, ההגרלה שקובעת אותן, ?threemin=ad והקישור בהתראה.
   Apps Script האמיתי ב-VM מול גיליונות בזיכרון; בלי נתוני ייצור.
   node tools/tm3test/ad.js */
var assert = require('assert'), fs = require('fs'), path = require('path');
var W = require('../snaptest/mock.js').makeWorld(), C = W.ctx;
var now = Date.parse('2026-12-29T10:00:00+02:00'), count = 0, PUSH = [];
function Clock() { return arguments.length ? (arguments.length > 1 ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(arguments[0])) : new Date(now); }
Clock.now = function () { return now; }; Clock.parse = Date.parse; Clock.UTC = Date.UTC; C.Date = Clock;
function at(s) { now = Date.parse(s); }
function get(q) { return JSON.parse(C.doGet({ parameter:q }).t); }
function post(p) { return JSON.parse(C.doPost({ postData:{ contents:JSON.stringify(p) }, parameter:{} }).t); }
function ok(a, b, label) { assert.deepStrictEqual(a == null ? a : JSON.parse(JSON.stringify(a)), b, label); count++; console.log('ok ' + label); }
C.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
var DATA = fs.readFileSync(path.join(__dirname, '..', '..', 'data.js'), 'utf8');
C.UrlFetchApp.fetch = function () { return { getResponseCode: function () { return 200; }, getContentText: function () { return DATA; } }; };
C.ghFire_ = function (t, b, only, g, k, who, link, role, wait, flt, quiet, mid, to) {
  PUSH.push({ t:t, b:b, who:who, link:link, role:role, flt:flt, mid:mid, to:to });
  return { status:'ok' };
};
C.CacheService.getScriptCache().remove = C.CacheService.getScriptCache().remove || function () {};
/* יש מכשירים בכל קהל (בלי לשונית "התראות" אמיתית). */
C.audCount_ = function () { return { dev:5 }; };
function learner(id, inst, extra) {
  return post({ action:'row', tab:'לומדים', cols:JSON.stringify([['מזהה',id], ['שם','פלוני'], ['משפחה','אלמוני'],
    ['קוד ישיבה',inst], ['ישיבה','ישיבת דוגמה'], ['תפקיד','תלמיד']].concat(extra || [])) });
}
function learn(id, day) { return post({ action:'threemin', camp:'tm3-open', day:day, id:id, dev:id }).status; }
function mins(id, day, m, dev) { return post({ action:'threemin', op:'min', camp:'tm3-open', day:day, id:id, dev:dev || id, m:m }).status; }
function noCache() { try { C.CacheService.getScriptCache().remove('tm3dAd'); } catch (e) {} }

W.props.FEAT_OPEN = JSON.stringify({ tm3:'all' });
W.props.TM3_RUN = JSON.stringify({ from: Date.parse('2026-12-01T00:00:00+02:00'), until: Date.parse('2027-03-01T00:00:00+02:00') });
learner('SADAAAAA', 'nertamid');
W.props.FEAT_ME = JSON.stringify([{ id:'STESTME1', inst:'nertamid', ids:['STESTME1'] }]);

/* הדקות */
at('2026-12-29T10:00:00+02:00');
ok(mins('SADAAAAA', '2026-12-29', 5), 'ok', 'דקות נקלטות');
ok(mins('SADAAAAA', '2026-12-29', 2), 'denied', 'פחות משלוש דקות - לא');
ok(mins('SADAAAAA', '2026-12-29', 999), 'denied', 'יותר משש שעות - לא');
ok(mins('NOBODY01', '2026-12-29', 5), 'denied', 'מי שאינו תלמיד - לא');
ok(mins('SADAAAAA', '2027-01-05', 5), 'closed', 'יום שעוד לא הגיע - לא');
ok(learn('SADAAAAA', '2026-12-29'), 'ok', 'השלים שלוש דקות');
ok(mins('SADAAAAA', '2026-12-29', 12), 'ok', 'עוד דיווח - 12');
ok(mins('SADAAAAA', '2026-12-29', 9), 'ok', 'דיווח ישן יותר - 9 (הגבוה ינצח)');
var sh = W.priv.getSheetByName(C.TM3M_TAB_);
ok(!!sh && sh.getLastRow(), 4, 'שלוש שורות בלשונית הפרטית "שלוש דקות - דקות"');
at('2026-12-29T18:30:00+02:00');
ok(mins('SADAAAAA', '2026-12-29', 20), 'ok', 'הוא למד גם במכשיר שני... (אותו מכשיר - 20)');
at('2026-12-29T19:30:00+02:00');
ok(mins('SADAAAAA', '2026-12-29', 40), 'ok', 'דיווח אחרי ההגרלה - 40');

/* ההגרלה קובעת את הדקות - רק מה שהגיע עד 19:00 */
at('2026-12-29T19:00:40+02:00');
var r = C.tm3dDue_();
ok(r && r.st, 'won', 'הוגרל');
var e = C.tm3dLogOf_('2026-12-29');
ok([e.m, e.md], [20, '2026-12-29'], 'ביומן: 20 דקות היום (40 הגיע אחרי ההגרלה)');

/* ?threemin=ad - פיצ'ר בבדיקה */
noCache();
ok(get({ threemin:'ad', me:'SADAAAAA' }).ad.name, 'פלוני אלמוני', 'פתוח לכולם (29.12) - גם מי שאינו תלמיד בדיקה');
var a = get({ threemin:'ad', me:'STESTME1' });
ok([a.status, a.ad.name, a.ad.inst, a.ad.m, a.ad.md, a.ad.d, a.ad.next], ['ok', 'פלוני אלמוני', 'ישיבת דוגמה', 20, '2026-12-29', '2026-12-29', '2026-12-30'],
   'תלמיד הבדיקה: שם מלא, ישיבה, 20 דקות, ההגרלה הבאה מחר');
var ad2 = get({ threemin:'daily', key:'k', op:'ad', d:'2026-12-29' });
ok(ad2.ad && ad2.ad.m, 20, 'בניהול - המודעה לפי יום');
ok(get({ threemin:'daily', key:'nope', op:'ad', d:'2026-12-29' }).status, 'denied', 'בניהול - רק עם מפתח');
W.props.FEAT_OPEN = JSON.stringify({ tm3:'all', tm3dad:'all' });
noCache();
ok(get({ threemin:'ad', me:'' }).ad.name, 'פלוני אלמוני', 'אחרי הפתיחה - לכולם');

/* הקישור בהתראה על הזוכה */
var me = PUSH.filter(function (p) { return p.who === 'שלוש דקות - הזוכה של היום'; });
ok(me.length > 0 && me.every(function (p) { return p.link === 'join#tm3d'; }), true, 'ההתראה לכולם פותחת את המודעה');
ok(me.some(function (p) { return /SADAAAAA/.test(p.flt || ''); }), false, 'בלי יוצא מן הכלל - גם הזוכה לא מוחרג');
ok(me.every(function (p) { var f = JSON.parse(p.flt); return f.insts && f.insts.indexOf('lapid') >= 0 && f.insts.indexOf('other') >= 0; }), true, 'גם לפיד ו"אחר"');

/* שני מכשירים: הגבוה לכל מכשיר, וסכום ביניהם; הזוכה שלמד רק אתמול בערב */
learner('SADBBBBB', 'nertamid', [['מזהים','SADBBBBB SADBDEV2']]);
at('2026-12-30T12:00:00+02:00');
ok(learn('SADBBBBB', '2026-12-30'), 'ok', 'ב׳ השלים');
var mm = C.tm3dMin_(['SADBBBBB'], Date.parse('2026-12-29T19:00:00+02:00'), Date.parse('2026-12-30T19:00:00+02:00'));
post({ action:'threemin', op:'min', camp:'tm3-open', day:'2026-12-30', id:'SADBBBBB', dev:'SADBBBBB', m:7 });
post({ action:'threemin', op:'min', camp:'tm3-open', day:'2026-12-30', id:'SADBBBBB', dev:'SADBBBBB', m:6 });
mm = C.tm3dMin_(['SADBBBBB'], Date.parse('2026-12-29T19:00:00+02:00'), Date.parse('2026-12-30T19:00:00+02:00'));
ok(mm, { m:7, md:'2026-12-30' }, 'הגבוה של המכשיר');
ok(C.tm3dMin_(['SADAAAAA'], Date.parse('2026-12-29T19:00:00+02:00'), Date.parse('2026-12-30T19:00:00+02:00')),
   { m:40, md:'2026-12-29' }, 'למד רק אתמול (אחרי ההגרלה) - הדקות של אתמול');
ok(C.tm3dMin_(['NOBODY01'], 0, now), null, 'בלי דיווח - אין דקות (המודעה מראה 3)');

console.log(count + ' ad checks passed');
