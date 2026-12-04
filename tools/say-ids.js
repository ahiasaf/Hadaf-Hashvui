/* ============================================================
   התראה חד-פעמית למזהים מסוימים — דרך fire=say של הסקריפט, כך
   שההודעה נרשמת ב"הודעות" (ואפשר לשלוח אותה שוב מהניהול).
   ============================================================
   הקלט מקובץ האירוע ולא מ-env: env מודפס ביומן, והמזהים פותחים
   מסכים אישיים. ביומן — מספרים בלבד.
   בלי go=yes — רק בדיקה (כמה מזהים תקינים), בלי שליחה. */
var fs = require('fs'), crypto = require('crypto');
var ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
var I = ev.inputs || {};
var key = String(process.env.READ_KEY || '').trim();
var src = fs.readFileSync('data.js', 'utf8');
var m = /https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/.exec(src);
if (!key || !m) { console.error('::error::חסר READ_KEY או כתובת הסקריפט'); process.exit(1); }
var ids = String(I.ids || '').split(/[\s,]+/).filter(function (x) { return /^[\w:.\-]{1,60}$/.test(x); });
ids = ids.filter(function (x, i) { return ids.indexOf(x) === i; });
var title = String(I.title || '').trim(), body = String(I.body || '').replace(/\\n/g, '\n').trim();
var link = String(I.link || '').trim();
console.log('מזהים תקינים: ' + ids.length + ' · אורך הטקסט: ' + body.length + ' · קישור: ' + (link ? 'יש' : 'אין'));
if (!ids.length || !body || ids.length > 60) { console.error('::error::אין מזהים / אין טקסט / יותר מ-60'); process.exit(1); }
if (String(I.go || '') !== 'yes') { console.log('בדיקה בלבד — לא נשלח דבר.'); process.exit(0); }
/* rq קבוע לאותו תוכן — הפעלה חוזרת תוך חצי שעה אינה שולחת שוב (sayOnce_). */
var rq = 'ids' + crypto.createHash('sha1').update(body + '|' + ids.join(',')).digest('hex').slice(0, 20);
var q = { fire: 'say', key: key, title: title, body: body, url: link, who: 'רכז',
          to: String(I.to || '').trim(), flt: JSON.stringify({ ids: ids }), rq: rq };
var u = m[0] + '?' + Object.keys(q).map(function (k) {
  return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]);
}).join('&');
fetch(u, { redirect: 'follow' }).then(function (r) { return r.text(); }).then(function (t) {
  var ok = /"status"\s*:\s*"ok"/.test(t);
  console.log('תשובה: ' + (ok ? 'ok' : t.slice(0, 300).replace(key, '***')));
  if (!ok) process.exit(1);
})['catch'](function (e) { console.error('::error::' + e); process.exit(1); });
