/* ============================================================
   הבמה — הבאנר הכחול של הדף השבועי.
   ============================================================
   הוא נבנה למסך הראשי, ומאז הובטח לתלמיד שזה בדיוק מה שייפתח
   אצלו. הבטחה כזו אי אפשר לקיים בהעתקה: שני עותקים נפרדים
   נפרדים גם בהתנהגות, ותוך חודש הם כבר שני מסכים שונים.

   לכן הוא יושב כאן, וגם `index.html` וגם `join.html` בונים
   ממנו את אותו הדבר. מה שמשתנה ביניהם הוא רק מה קורה בלחיצה,
   ולכן שמות הפונקציות מועברים כטקסט — הקובץ הזה אינו מכיר
   אף אחד מהם.

   ES5 בלבד, כמו כל השאר.
   ============================================================ */

/* השבוע המוצג: לפני שהשנה מתחילה — הראשון. */
/* ============================================================
   איזה שבוע עכשיו — מקור אחד.
   ============================================================
   כאן ישבה תלות ב-`weekIndex`, שקיימת **רק ב-index.html**. הבאנר
   הזה נבנה מאותו קובץ גם במסך התלמיד, ושם הפונקציה אינה קיימת —
   ולכן הנפילה לאחור החזירה שבוע 1 בכל שבוע בשנה.

   כלומר: מרגע שהתוכנית מתחילה, התלמיד היה רואה לנצח את הדף של
   השבוע הראשון, בעוד שכפתור הסימון, פס ההתקדמות והמונים שלצידו
   מדברים על השבוע האמיתי. שני מספרים על אותו מסך, ואף אחד לא
   היה מודיע.

   `LWeek` ב-learned.js נטענת בכל ארבעת העמודים, ולכן היא המקור.
   ============================================================ */
function StWeekRaw() {
  /* בלי נפילה שנייה. `learned.js` נטענת בכל ארבעת העמודים, ולכן
     אם `LWeek` חסרה — משהו שבור, ו-1- הוא התשובה הכנה. נפילה
     לאחור על פונקציה אחרת היא בדיוק מה שהסתיר את התקלה הזו. */
  return (typeof LWeek === 'function') ? LWeek() : -1;
}
function StWeek() {
  var wi = StWeekRaw();
  return wi < 0 ? 0 : wi;
}
function StTrack(id) {
  /* גם מסלול השלמה — לוח משלו, באותה מסכת (TrackById ב-data.js). */
  return TrackById(id) || TRACKS[0];
}
/* שם המסלול להצגה: מסלול השלמה — "תענית · השלמה" (UI.hashName). */
function StTrName(t) {
  if (!t) return '';
  var nm = typeof UI === 'undefined' ? '' : t.fam === 'nertamid' ? UI.ntName : UI.hashName;
  return t.baseTrack ? String(nm || '{mas}').replace('{mas}', t.masechet)
                     : t.masechet;
}
function StEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}
/* המצגת מגיעה מ-deck.js — הסדר שם, לא בשמות הקבצים. */
function StDeck(tr, i) {
  return (typeof DeckOf === 'function') ? DeckOf(tr.id, i + 1) : null;
}
function StSlide(dk, n) {
  return (typeof DeckSrc === 'function') ? DeckSrc(dk, n) : '';
}
/* השער שבחר הרכז, ואם לא בחר — השקף הראשון. */
function StCover(dk) {
  return (typeof DeckCover === 'function') ? DeckCover(dk) : StSlide(dk, 1);
}

/* o.track  — מזהה המסכת המוצגת
   o.pick   — שם פונקציה שמקבלת מזהה מסכת, או ריק = בלי בורר
   o.deck   — שם פונקציה שפותחת את המצגת
   o.week   — שם פונקציה שפותחת את מסך השבוע
   o.trail  — שם פונקציה שפותחת את המסלול
   o.noDeckAlt — בלי הכפתור הקטן (מצגת / מסלול); "פתיחת הדף" לבדו,
                  ברוחב מלא
   o.goLbl  — כיתוב אחר לכפתור הלבן; ריק = UI.deckGo / UI.weekGo */
function StageHtml(o) {
  var tr = StTrack(o.track), i = StWeek(), row = tr.cal[i];
  var c  = (typeof CONTENT !== 'undefined') ? CONTENT[tr.id + '-' + (i + 1)] : null;
  var wi = StWeekRaw();
  var when = wi < 0 ? UI.stageSoon : 'שבוע ' + (wi + 1) + ' מתוך ' + tr.cal.length;
  var call = function (fn, arg) {
    return fn ? fn + '(' + (arg === undefined ? '' : "'" + arg + "'") + ')' : '';
  };

  var s = '<div class="stage"><span class="g g1"></span><span class="g g2"></span>';

  if (o.pick && TRACKS.length > 1) {
    s += '<div class="picker">';
    for (var k = 0; k < TRACKS.length; k++) {
      var t = TRACKS[k];
      /* הבורר הוא של המסכת. מי שבמסלול השלמה רואה את המסכת שלו
         מסומנת, והלחיצה מעבירה מזהה מסכת — הדף מחליט על המסלול. */
      s += '<button class="pick' + (t.id === (tr.baseTrack || tr.id) ? ' on' : '') +
           '" onclick="' + o.pick + '(\'' + t.id + '\')">מסכת ' +
           StEsc(t.masechet) + '</button>';
    }
    s += '</div>';
  }

  /* שבוע בלי דף בלוח (חופשה, 8.99.680) — כרטיס "שבוע חופשי" במקום המצגת והכפתור שנוחת על
     מסך ריק. o.off נבנה בעמוד (join.html, stOff): { h, p, go, lbl, rest }. בלי o.off — כמו קודם. */
  if (o.off && wi >= 0 && row && !row[2]) {
    var of = o.off;
    s += '<div class="eyebrow">' + StEsc(when) + '<s></s></div>' +
         '<h2>' + StEsc(of.h) + '</h2>' +
         (of.p ? '<div class="meta" style="opacity:.85">' + StEsc(of.p) + '</div>' : '') +
         (of.art ? '<div class="showcase"><div class="frame">' + StOffArt(of.art, of.artT) + '</div></div>' : '') +
         '<div class="acts' + (of.alt ? '' : ' solo') + '">' +
         (of.go ? '<button class="go" onclick="' + of.go + '">' + StEsc(of.lbl) + '</button>' : '') +
         (of.alt ? '<button class="alt" onclick="' + call(o.trail) + '">' + StEsc(UI.trackBtn) + '</button>' : '') +
         '</div>' +
         (of.rest ? '<div class="meta" style="margin-top:14px">' + StEsc(of.rest) + '</div>' : '');
    return s + '</div>';
  }
  s += '<div class="eyebrow">' + StEsc(when) + '<s></s>' +
       (row[2] && row[2] !== 'סיום' ? 'דף ' + StEsc(CalDaf(row)) : '') + '</div>' +
       '<h2>' + StEsc(DeckTitle(tr.id, i + 1) ||
                       (row[2] ? 'דף ' + CalDaf(row) : row[1])) + '</h2>' +
       '<div class="meta">' + StEsc(row[1]) + ' · ' + StEsc(row[0]) + '</div>';

  var dk = StDeck(tr, i);
  if (dk) {
    /* הכפתור הלבן מוביל לדף, והקטן למצגת — ולא להפך.

       נבדק על אנשים: היד הולכת לכפתור הגדול והבולט, ולכן הוא
       חייב להוביל לעיקר. המצגת לא איבדה מקום — השקף שמעליהם
       הוא בעצמו לחיצה שפותחת אותה, וזה יעד גדול מכל כפתור. */
    s += '<div class="showcase"><div class="frame" onclick="' + call(o.deck) + '">' +
         '<img src="' + StCover(dk) + '" alt="השקף הראשון" onerror="this.style.visibility=\'hidden\'"></div></div>' +
         '<div class="acts' + (o.noDeckAlt ? ' solo' : '') + '">' +
         '<button class="go" onclick="' + call(o.week) + '">' + StEsc(o.goLbl || UI.deckGo) + '</button>' +
         (o.noDeckAlt ? '' :
         '<button class="alt" onclick="' + call(o.deck) + '">' + StEsc(UI.deckAlt) + '</button>') +
         '</div>';
  } else {
    s += '<div class="showcase"><div class="frame"><div class="empty">' +
         '<span>' + StEsc(UI.deckSoon) + '</span></div></div></div>' +
         '<div class="acts' + (o.noDeckAlt ? ' solo' : '') + '"><button class="go" onclick="' + call(o.week) + '">' +
         StEsc(o.goLbl || UI.weekGo) + '</button>' +
         (o.noDeckAlt ? '' : '<button class="alt" onclick="' + call(o.trail) + '">' +
         StEsc(UI.trackBtn) + '</button>') + '</div>';
  }
  return s + '</div>';
}

/* ציור לשבוע חופשי (8.99.681) — במקום השקף. 'dreidel' = סביבון זהב (חנוכה), באותו סגנון של
   החנוכייה בבאנר המבצע (hnkSvg ב-join.html). t = הכיתוב (UI.offArtHnk, ריק = בלי). */
function StOffArt(kind, t) {
  if (kind !== 'dreidel') return '';
  /* מזהים ייחודיים לכל ציור: הבמה נבנית פעמיים בעמוד (אחת מוסתרת), והגרדיאנט של העותק
     המוסתר לא מצויר — עם אותו מזהה גם הגלוי נשאר בלי צבע. */
  var u = 'so' + (++StOffArt.n) + '_';
  var s = '<svg viewBox="0 0 320 180" style="display:block;width:100%;aspect-ratio:16/9" aria-hidden="true"><defs>' +
    '<linearGradient id="'+u+'bg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#26357a"/><stop offset="1" stop-color="#0f1638"/></linearGradient>' +
    '<linearGradient id="'+u+'g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff0b8"/>' +
    '<stop offset=".5" stop-color="#e2b34a"/><stop offset="1" stop-color="#a87422"/></linearGradient>' +
    '<linearGradient id="'+u+'d" x1="0" x2="1"><stop offset="0" stop-color="#b8862e"/><stop offset="1" stop-color="#7a5418"/></linearGradient>' +
    '<radialGradient id="'+u+'l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd76a" stop-opacity=".45"/>' +
    '<stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="320" height="180" fill="url(#'+u+'bg)"/>';
  [[22,20,1.2],[58,44,.8],[96,16,1],[140,30,.7],[178,14,1.1],[292,24,1],[306,70,.7],[30,150,.8],[150,162,.7],[118,128,.6],[300,150,.9]]
    .forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#fff" opacity=".7"/>'; });
  /* הכיתוב למעלה; מתחתיו הטלפון של הדף האינטראקטיבי (8.99.682, phone-t — בלי הרקע הלבן) והסביבון. */
  s += '<circle cx="232" cy="112" r="60" fill="url(#'+u+'l)"/><circle cx="92" cy="112" r="58" fill="url(#'+u+'l)" opacity=".7"/>' +
       '<image href="weekpics/phone-t.webp" x="52" y="50" width="80" height="121" preserveAspectRatio="xMidYMid meet"/>' +
       '<ellipse cx="236" cy="168" rx="24" ry="4" fill="#000" opacity=".35"/>' +
       '<g transform="translate(232 112) rotate(-14) scale(.68)">' +
       '<rect x="-6" y="-74" width="12" height="30" rx="5" fill="url(#'+u+'g)"/>' +
       '<path d="M-36 -48 H36 Q42 -48 42 -42 V12 L0 64 L-42 12 V-42 Q-42 -48 -36 -48 Z" fill="url(#'+u+'g)"/>' +
       '<path d="M24 -48 H36 Q42 -48 42 -42 V12 L0 64 L24 16 Z" fill="url(#'+u+'d)" opacity=".85"/>' +
       '<path d="M-34 -40 V8" stroke="#fff8dc" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
       '<text x="-8" y="10" text-anchor="middle" font-size="46" font-weight="900" fill="#1c2756">\u05e0</text></g>' +
       '<path d="M290 62 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#ffe28a"/>' +
       '<path d="M150 70 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffe28a" opacity=".8"/>' +
       '<path d="M30 132 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffe28a" opacity=".7"/>';
  if (t) s += '<text x="160" y="36" text-anchor="middle" direction="rtl" font-size="24" font-weight="800" fill="url(#'+u+'g)">' +
              StEsc(t) + '</text>';
  return s + '</svg>';
}

StOffArt.n = 0;

/* פס המסלול השנתי — אותו אחד שמתחת לבמה במסך הראשי.
   o.go — שם פונקציה, או כתובת כשמדובר בקישור בין עמודים.
   o.mine — "המסלול שלך" (8.99.254): { d: הדף, f: 0–1 כמה למד, done,
   raf: בתוך ההגרלה לפי השרת }. בלעדיו — הפס כמו שהיה. */
function RailHtml(o) {
  var tr = StTrack(o.track), wi = StWeekRaw();
  var mark = wi < 0 ? 0 : wi, rail = '', done = 0;
  for (var i = 0; i < tr.cal.length; i++) {
    var r = tr.cal[i];
    /* עמוד ב שנלמד בשבוע משלו (ב:) אינו דף נוסף במונה. */
    if (r[2] && r[2] !== 'סיום' && r[3] !== 'ב' && wi >= 0 && i <= wi) done++;
    var cls = !r[2] ? 'off' : (r[2] === 'סיום' || r[4] === 'סיום') ? 'fin'
            : i === mark ? 'now' : (wi >= 0 && i < wi) ? 'done' : '';
    rail += '<i class="' + cls + '"></i>';
  }
  var pct = Math.round(done / tr.dapim * 100);
  var open = o.href ? ' onclick="location.href=\'' + o.href + '\'"'
                    : (o.go ? ' onclick="' + o.go + '(\'' + tr.id + '\')"' : '');
  var me = o.mine, mine = '', raf = '';
  if (me) {
    var w = me.done ? 100 : Math.max(4, Math.round(me.f * 100));
    mine = '<div style="font-size:.86rem;font-weight:800;margin:-4px 0 8px;color:' +
      (me.done ? 'var(--green-d)' : 'var(--ink)') + '">' + (me.done ? '✓ ' : '') +
      StEsc(String(UI.myWeek || '').replace('{d}', me.d)) + '</div>' +
      '<div style="height:8px;border-radius:5px;background:var(--sunk);overflow:hidden;margin-bottom:13px">' +
      '<div style="height:100%;width:' + w + '%;border-radius:5px;background:' + (me.done ? 'var(--green)' : 'var(--blue)') + '"></div></div>';
    if (me.raf) raf = '<div style="margin-top:11px;padding:7px 11px;border-radius:var(--r-s);background:rgba(111,168,59,.15);' +
      'color:var(--green-d);font-weight:800;font-size:.84rem">✓ ' + StEsc(UI.myRaf) + '</div>';
  }
  return '<div class="mini"' + open +
    (open ? ' role="button" tabindex="0" style="cursor:pointer"' : '') + '>' +
    '<div class="cap"><b>' +
    String(me ? UI.myCap : UI.trackCap).replace('{mas}', StEsc(tr.masechet)) + '</b>' +
    '<span>' + done + '/' + tr.dapim + ' · ' + pct + '%</span></div>' + mine +
    '<div class="rail">' + rail + '</div>' + raf +
    '<div style="font-size:.79rem;color:var(--ink-3);font-weight:700;margin-top:10px">' +
    StEsc(UI.trackNote) + '</div></div>';
}
