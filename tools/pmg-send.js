/* ============================================================
   ההתראה האישית להורים (8.99.743) — רץ ב-GitHub Actions בלבד.
   ============================================================
   מסלול נפרד מהפוש הכללי (push-send.js לא משתנה ולא נקרא מכאן).
   מופעל רק מלחיצה של אחיאסף בניהול ← הודעות להורים (pmgPush_ בסקריפט),
   שכותב שורה לכל הורה בלשונית "הודעות להורים - התראות" — מזהי ההורה,
   הכותרת והתוכן **כבר עם שמו ושם הבן** — ומצית את pmg-send.yml עם MID.

   כאן: לכל שורה של MID — לכל מכשיר של ההורה עם מנוי ב"התראות" — התראה
   אחת, פעם אחת (S.once: "ממתין" לפני, "נשלח"/"נכשל" אחרי, ב"נשלחו",
   מפתח pmg|<MID>|<טביעת המנוי>). ריצה חוזרת משלימה רק את מה שלא יצא.
   מסירה — push-deliver.js. הנוסח המלא מחכה להורה ב"תיבה" (inbox.js),
   ונפתח כשהוא לוחץ על ההתראה ונכנס לאפליקציה.

   **בלי שמות ובלי תוכן בלוג** — יומני ההרצה של ריפו ציבורי גלויים לכל.
   ============================================================ */
var webpush = require('web-push');
var S = require('./sched.js');
var D = require('./push-deliver.js');
var report = require('./push-report.js').report;

var PUBLIC = 'BJ7oHIPuCdvARkdolXpxYXtnm43UNUOgiUNrf2FBA-QD8L_utJaYPKc5hr1NEYnbbdNVYqY5UxdX7lg-i_wIELw';
var SUBJECT = 'https://hadaf-hashvui.vercel.app';
var JOB_TAB = 'הודעות להורים - התראות';

var priv = process.env.VAPID_PRIVATE || '';
var key  = process.env.READ_KEY || '';
var MID  = String(process.env.MID || '').trim();
function endWith(f, code) { return report(f).then(function () { process.exit(code); }); }

if (!priv) { console.error('חסר VAPID_PRIVATE בסודות הריפו.'); process.exit(1); }
if (!key)  { console.error('חסר READ_KEY בסודות הריפו.'); process.exit(1); }
if (!/^pmg[a-z0-9]{4,16}$/.test(MID)) { console.error('חסר מזהה הודעה (MID) תקין.'); process.exit(1); }
webpush.setVapidDetails(SUBJECT, PUBLIC, priv);

var CNT = { ok: 0, bad: 0, gone: 0, prev: 0, none: 0 };
report({ run: 1 });
Promise.all([S.rows(JOB_TAB, key), S.rows('התראות', key), S.sentRaw(key)]).then(function (r) {
  var jobs = S.byHead(r[0]).filter(function (o) { return o['מזהה הודעה'] === MID; });
  if (!jobs.length) throw new Error('אין שורות להודעה ' + MID + ' בלשונית "' + JOB_TAB + '"');
  var st = r[2], sent = S.sentFrom(st);
  /* מזהה → מנויים. מהסוף להתחלה: הרישום האחרון של מכשיר הוא הנכון. */
  var subs = S.byHead(r[1]), byId = {}, seenEp = {};
  for (var i = subs.length - 1; i >= 0; i--) {
    var id = subs[i]['מזהה'], raw = subs[i]['מנוי'], s;
    if (!id || !raw) continue;
    try { s = JSON.parse(raw); } catch (e) { continue; }
    if (!s || !s.endpoint || seenEp[s.endpoint]) continue;
    seenEp[s.endpoint] = 1;
    (byId[id] = byId[id] || []).push(s);
  }
  var todo = [];
  jobs.forEach(function (o) {
    var mine = [];
    String(o['מזהים'] || '').split(',').forEach(function (x) {
      x = x.trim();
      (byId[x] || []).forEach(function (s) { if (mine.indexOf(s) < 0) mine.push(s); });
    });
    if (!mine.length) { CNT.none++; return; }
    var payload = JSON.stringify({ title: o['כותרת'] || '', body: o['תוכן'] || '', url: 'join?hnk=1', tag: MID });
    mine.forEach(function (sub) {
      var k = 'pmg|' + MID + '|' + S.subPrint(sub);
      if (sent[k]) { CNT.prev++; return; }
      if (S.isGone(st, k, sub)) { CNT.gone++; return; }
      todo.push({ k: k, sub: sub, payload: payload });
    });
  });
  console.log(jobs.length + ' הורים · ' + todo.length + ' מכשירים לשליחה' +
              (CNT.prev ? ' · ' + CNT.prev + ' כבר קיבלו' : '') + (CNT.none ? ' · ' + CNT.none + ' בלי מנוי' : ''));
  return D.mapLimit(todo, 8, function (it, n) {
    return S.once(it.k, function () {
      return D.deliver(webpush, it.sub, it.payload, { TTL: 86400 }).then(function (x) {
        if (x.ok) return x;
        throw { gone: !!x.gone, code: x.code, err: x.err };
      });
    }, S.failGone(it.sub)).then(function (x) {
      if (x && x.skipped) { CNT.bad++; return; }
      CNT.ok++;
      console.log('  ✓ #' + (n + 1) + ' → ' + x.code);
    }, function (e) {
      console.log('  ✗ #' + (n + 1) + ' → ' + (e.code || '') + ' ' + (e.gone ? 'המנוי פג' : String(e.err || '').slice(0, 100)));
      if (e && e.gone) { CNT.gone++; return S.markGone(st, it.sub); }
      CNT.bad++;
    });
  });
}).then(function () {
  S.finish();
  console.log('\nהגיעו: ' + CNT.ok + ' · נכשלו: ' + CNT.bad + ' · פג: ' + CNT.gone +
              (CNT.prev ? ' · קיבלו כבר קודם: ' + CNT.prev : ''));
  var f = { n: CNT.ok, bad: CNT.bad, gone: CNT.gone, prev: CNT.prev };
  if (!CNT.ok && !CNT.prev && CNT.bad) { f.why = 'כל ' + CNT.bad + ' המכשירים לא קיבלו'; return endWith(f, 1); }
  return endWith(f, process.exitCode || 0);
})['catch'](function (e) {
  console.error('נכשל: ' + (e && e.message || e));
  return endWith({ why: String(e && e.message || e), n: CNT.ok, bad: CNT.bad, gone: CNT.gone, prev: CNT.prev }, 1);
});
