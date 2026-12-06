// הגרלה אחת בשבוע — לפי הגיליון (8.99.683). התקלה של 29.11: ההרצה הראשונה הגרילה ופרסמה ונעצרה לפני
// ש-RAF_AUTO_ST נכתב, והשעה הבאה הגרילה שוב. מזהים מומצאים.
// node tools/rafgen/once.js → קוד 1 אם בדיקה נכשלה.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
c.Utilities.getUuid = function () { return require('crypto').randomUUID(); };
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function raf(p) { return JSON.parse(c.raffleRoute_({ parameter: p }).t); }
var fired = [];
c.ghFire_ = function (t, b, a1, a2, a3, a4, url, role, a5, flt, quiet, mid, lbl) { fired.push({ t: t, b: b, flt: JSON.parse(flt), lbl: lbl, mid: mid }); return { status: 'ok' }; };
var ppl = {}, done = {};
for (var i = 1; i <= 60; i++) {
  var id = 'S' + i, code = ['givat', 'rishon', 'nertamid'][i % 3];
  ppl[id] = { id: id, ids: [id], name: 'פ' + id, last: 'מ', inst: '', code: code, role: 'תלמיד', test: false, grade: 'ז', klass: '1' };
  done[id] = { t: 1, l: 1, q: 0, f: 0 };
  c.appendCols_('לומדים', [['מזהה', id], ['שם', 'פ' + id], ['משפחה', 'מ'], ['קוד ישיבה', code], ['תפקיד', 'תלמיד']]);
}
c.rafCalc_ = function () { return { ppl: ppl, done: done, noId: {}, daf: 'ה', dafs: {}, alias: {}, target: {}, side: {} }; };
var CH = [];
c.chAct_ = function (U, P, op) { CH.push(op); return op === 'open' ? { status: 'ok', ms: 3, n: 2 } : op === 'draw' ? { status: 'ok', sel: 'G7' } : { status: 'ok', vch: 1 }; };
var props = c.PropertiesService.getScriptProperties(), cache = c.CacheService.getScriptCache();
var RD = Date, realNow = Date.now;
function at(iso) { var t = RD.parse(iso); Date.now = function () { return t; }; c.Date = function (x) { return arguments.length ? new RD(x) : new RD(t); }; c.Date.now = Date.now; c.Date.parse = RD.parse; c.Date.UTC = RD.UTC; }
props.setProperty('RAF_AUTO_TX', JSON.stringify({ wt: 'זכית!', wb: 'לבחור', dt: '', db: '' }));
function weekly(sun) {
  var T = c.rafRead_(), ids = {};
  for (var r = 1; r < T.rows.length; r++) {
    if (T.c(r, 'סוג') === c.RAF_GEN_ && T.c(r, 'מבצע') === c.RAF_AUTO_WHO_ && T.c(r, 'סטטוס') !== 'בוטל') ids[T.c(r, 'מזהה הגרלה')] = 1;
  }
  return Object.keys(ids);
}
function winPushes() { return fired.filter(function (f) { return f.t === 'זכית!'; }).length; }
function dups() { return c.chTab_(c.RAF_DUP_TAB_, c.RAF_DUP_COLS_).rows.length; }

// 1. ראשון 29.11 16:33 — רצה ופרסמה; "נעצרה" לפני שהמצב נשמר (מוחקים אותו)
at('2026-11-29T14:33:00Z');
var s1 = c.rafAutoSun_();
ok(/^פורסם/.test(s1.raf), 'first run published', s1);
ok(weekly().length === 1 && winPushes() === 1, 'one raffle, winners notified once', [weekly(), winPushes()]);
props.deleteProperty('RAF_AUTO_ST');
// 2. השעה הבאה (17:32) — בדיוק התרחיש של 29.11: אין הגרלה שנייה, אין הודעה, נרשם
at('2026-11-29T15:32:00Z');
var s2 = c.rafAutoSun_();
ok(weekly().length === 1, 'next hour after lost state → still one raffle', weekly());
ok(winPushes() === 1, 'no second notification', winPushes());
ok(/^כבר הוגרלה/.test(s2.raf), 'state says already drawn', s2);
ok(dups() === 1, 'block logged', dups());
var T2 = c.rafRead_(), d2 = c.rafById_(T2, weekly()[0]);
ok(/נחסמה הרצה שנייה/.test(T2.c(d2.lines[0], 'חריגים')), 'recorded in חריגים of the existing raffle');
// 3. אותה שעה שוב (המצב שמור) — קיצור הדרך, בלי רישום נוסף
var s3 = c.rafAutoSun_();
ok(weekly().length === 1 && dups() === 1 && winPushes() === 1, 'same hour again → nothing, no extra log', [weekly().length, dups()]);
// 4. איפוס כל המאפיינים — עדיין אחת
props.deleteProperty('RAF_AUTO_ST'); props.deleteProperty('RAF_MANUAL');
at('2026-11-29T16:32:00Z');
c.rafAutoSun_();
ok(weekly().length === 1 && winPushes() === 1, 'after property reset → still one', weekly());
// 5. הכפתור "הפעלת ההגרלות עכשיו" באותו יום ראשון — נחסם
props.deleteProperty('RAF_AUTO_ST'); props.deleteProperty('RAF_MANUAL');
var g = raf({ raffle: 'autogo', key: 'k' });
ok(weekly().length === 1 && winPushes() === 1 && /^כבר הוגרלה/.test(g.raf), 'manual button same Sunday → blocked', g);
// 6. החסימות מופיעות לניהול (wadm), ו"ראיתי" מוריד
var wd = raf({ raffle: 'wadm', key: 'k' });
ok(wd.dup && wd.dup.length === dups() && wd.dup[0].rid === weekly()[0], 'wadm returns open blocks', wd.dup);
wd.dup.forEach(function (x) { raf({ raffle: 'dupok', key: 'k', id: x.id }); });
ok(raf({ raffle: 'wadm', key: 'k' }).dup.length === 0, 'acknowledged → gone');

// 7. שתי הרצות חופפות: A הגרילה (לא פורסם), B מתחילה בלי מצב — מפרסמת את אותה הגרלה; A מפרסמת — כלום חדש
at('2026-12-06T14:05:00Z');
var rA = c.rafGenDraw_({ n: 10, who: 'אוטומטי', sun: '2026-12-06' });
ok(rA.status === 'ok' && rA.st === 'הוגרל', 'A drew', rA.status);
var sB = c.rafAutoSun_();
ok(/^פורסם/.test(sB.raf) && sB.raf.indexOf(rA.rid) >= 0, 'B published the same raffle', sB);
var pA = c.rafflePub_({ rid: rA.rid, exp: c.rafExp_(c.rafAud_(c.rafById_(c.rafRead_(), rA.rid))), who: 'אוטומטי', wt: 'זכית!', wb: 'לבחור' });
ok(pA.again === 1, 'A publish → already done', pA);
ok(weekly().length === 2 && winPushes() === 2, 'one raffle per Sunday, one notification each', [weekly().length, winPushes()]);
// 8. הרצה בזמן שהרצה אחרת מסמנת שהיא רצה — לא נוגעת בכלום
props.deleteProperty('RAF_AUTO_ST');
cache.put('rafAutoRun', '1', 600);
ok(c.rafAutoSun_() === null, 'overlapping run → skipped');
cache.remove('rafAutoRun');
// 9. לחיצה ביום רביעי, ואחר כך יום ראשון בלי RAF_MANUAL — יום ראשון נחסם לפי הגיליון
at('2026-12-09T10:00:00Z');
props.deleteProperty('RAF_AUTO_ST'); props.deleteProperty('RAF_MANUAL');
var gw = raf({ raffle: 'autogo', key: 'k' });
ok(/^פורסם/.test(gw.raf) && gw.sun === '2026-12-13', 'Wednesday press → raffle of Sunday 13.12', gw);
props.deleteProperty('RAF_MANUAL');
at('2026-12-13T14:10:00Z');
var nW = weekly().length, nP = winPushes();
c.rafAutoSun_();
ok(weekly().length === nW && winPushes() === nP, 'Sunday after Wednesday press → no second raffle', [weekly().length, nW]);

// 10. ביטול אחרי פרסום: רק במפורש; הזוכים יוצאים מהספירה; הודעת תיקון — פעם אחת
var rid0 = weekly()[0];
ok(raf({ raffle: 'void', key: 'k', rid: rid0, why: 'כפול' }).status === 'error', 'plain void of published → refused');
var pv = raf({ raffle: 'pvoid', key: 'k', rid: rid0, why: 'כפול', who: 'אחיאסף' });
ok(pv.status === 'ok' && pv.pub === 1, 'void after publish', pv);
ok(c.rafById_(c.rafRead_(), rid0).st === 'בוטל' && weekly().indexOf(rid0) < 0, 'status בוטל, out of the count');
var gwon = c.rafGenWon_(c.rafRead_(), c.rafById_(c.rafRead_(), rid0).wk);
ok(c.rafById_(c.rafRead_(), rid0).rows.every(function (x) { return !gwon[x.win]; }), 'winners no longer "won this week"');
var pl = raf({ raffle: 'plist', key: 'k' });
var it = pl.list.filter(function (x) { return x.rid === rid0; })[0];
ok(it && it.st === 'בוטל' && it.late === 1 && it.kind === 'wk', 'plist shows it cancelled after publish', it);
var nf = fired.length;
var f1 = raf({ raffle: 'pfix', key: 'k', rid: rid0, t: 'תיקון', b: 'ההגרלה בוטלה' });
ok(f1.status === 'ok' && fired.length === nf + 1 && fired[fired.length - 1].flt.ids.length >= 10, 'correction sent to winners', f1);
var f2 = raf({ raffle: 'pfix', key: 'k', rid: rid0, t: 'תיקון', b: 'שוב' });
ok(f2.again === 1 && fired.length === nf + 1, 'correction only once', f2);
ok(raf({ raffle: 'pfix', key: 'k', rid: weekly()[0], b: 'x' }).status === 'error', 'correction only for cancelled-after-publish');
ok(raf({ raffle: 'pvoid', rid: rid0, why: 'x' }).status === 'denied', 'pvoid without key → denied');
Date.now = realNow;
console.log(n - fails + '/' + n + ' passed');
process.exit(fails ? 1 : 0);
