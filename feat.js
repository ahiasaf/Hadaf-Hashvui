/* ============================================================
   פיצ'רים בבדיקה - נפתחים קודם רק אצל תלמיד הבדיקה (אחיאסף, 21.12).
   ============================================================
   "כשאתה מעלה פיצ'רים חדשים הם נפתחים רק לי ... וכשאני רוצה אני
   פותח את זה לכולם." פיצ'ר חדש עולה לאתר החי, ופתוח רק לתלמיד שנכנס
   ב"המסך שלי כתלמיד" ממכשיר ניהול. הפתיחה לכולם - כאן: בניהול
   (כלים ← "פיצ'רים בבדיקה"), וגם במסך של תלמיד הבדיקה עצמו.
   הרשימה - FEATS ב-data.js. השרת - featRoute_ ב-apps-script.gs.
   פיצ'ר חדש: שורה ב-FEATS, ובשרת/בלקוח בודקים featAll_ / Feat.on. */
(function (w) {
  'use strict';
  function safe(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x];
    });
  }
  function key() { var c = LGet('cfg', {}) || {}; return String(c.readKey || '').trim(); }
  function me() { var m = typeof LMe === 'function' ? LMe() : null; return m && m.role === 'kid' && m.id ? m : null; }
  /* קריאה לשרת מכל עמוד: JSONP דרך learned.js (עם מפתח - ישירות לגוגל, GsAdm). */
  function call(q) {
    var api = LApi();
    if (!api) return Promise.reject(new Error('api'));
    var s = Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
    return LJsonp(api + (api.indexOf('?') < 0 ? '?' : '&') + s);
  }
  /* מה פתוח לכולם, ואם התלמיד במכשיר הוא תלמיד בדיקה. נשמר במכשיר (df:feat). */
  function load() {
    var m = me();
    return call({ feat:'list', me:(m && m.id) || '' }).then(function (r) {
      if (!r || r.status !== 'ok' || !Array.isArray(r.all)) throw new Error('feat');
      var o = { all:r.all, me:!!r.me, id:(m && m.id) || '', at:Date.now() };
      LSet('feat', o);
      return o;
    });
  }
  /* פיצ'ר פתוח למכשיר הזה: לכולם, או לתלמיד הבדיקה המחובר. לפי מה שנשמר. */
  function on(f) {
    var o = LGet('feat', null), m = me();
    if (!o || !Array.isArray(o.all)) return false;
    return o.all.indexOf(f) >= 0 || !!(o.me && m && o.id === m.id);
  }
  /* "המסך שלי כתלמיד" במכשיר ניהול: התלמיד הזה נרשם כתלמיד בדיקה, פעם בלשונית. */
  function tester() {
    var m = me(), k = key();
    if (!m || !k || !(typeof asStuOn === 'function' && asStuOn())) return Promise.resolve(false);
    try { if (sessionStorage.getItem('df:featTst') === m.id) return Promise.resolve(false); } catch (e) {}
    return call({ feat:'tester', key:k, id:m.id, on:1 }).then(function (r) {
      if (r && r.status === 'notfound') return 'notfound';
      if (!r || r.status !== 'ok' || !r.me) return false;
      try { sessionStorage.setItem('df:featTst', m.id); } catch (e) {}
      return true;
    }, function () { return false; });
  }
  /* הרשימה עם כפתור לכל פיצ'ר. mine - רק מה שעוד לא פתוח לכולם (במסך התלמיד). */
  function panel(node, opt) {
    opt = opt || {};
    var k = opt.key || key();
    if (!node || !k) { if (node) { node.hidden = true; node.innerHTML = ''; } return; }
    var list = (w.FEATS || []).filter(function (x) { return x && x[0]; });
    call({ feat:'list', me:'' }).then(function (r) {
      if (!r || r.status !== 'ok' || !Array.isArray(r.all)) throw new Error('feat');
      var rows = list.filter(function (x) { return !opt.mine || r.all.indexOf(x[0]) < 0; });
      if (!rows.length) { node.hidden = true; node.innerHTML = ''; return; }
      node.hidden = false;
      node.innerHTML = '<section class="ft-card" aria-label="' + safe(UI.featTitle) + '"><h2>' + safe(UI.featTitle) + '</h2>' +
        '<p>' + safe(opt.mine ? UI.featMineInfo : UI.featInfo) + '</p>' +
        (opt.warn ? '<p class="ft-warn">' + safe(opt.warn) + '</p>' : '') + '<ul class="ft-list">' + rows.map(function (x) {
          var all = r.all.indexOf(x[0]) >= 0;
          return '<li><span class="ft-name">' + safe(UI[x[1]] || x[0]) + '</span>' +
            '<span class="ft-st ' + (all ? 'ft-all' : 'ft-me') + '">' + safe(all ? UI.featStAll : UI.featStMe) + '</span>' +
            '<button type="button" class="btn ' + (all ? 'g' : 'p') + '" data-ft="' + safe(x[0]) + '" data-to="' + (all ? 'me' : 'all') + '">' +
            safe(all ? UI.featClose : UI.featOpen) + '</button></li>';
        }).join('') + '</ul></section>';
      Array.prototype.forEach.call(node.querySelectorAll('[data-ft]'), function (b) {
        b.onclick = function () {
          var f = b.getAttribute('data-ft'), to = b.getAttribute('data-to');
          SureThen(function () {
            b.disabled = true;
            call({ feat:'set', key:k, f:f, to:to }).then(function (x) {
              if (!x || x.status !== 'ok' || x.to !== to) throw new Error('feat');
              LSet('feat', null);
              panel(node, opt);
              if (opt.after) opt.after(f, to);
            }).catch(function () { b.disabled = false; if (typeof SayMsg === 'function') SayMsg(UI.featErr); });
          });
        };
      });
    }).catch(function () {
      node.hidden = false;
      node.innerHTML = '<section class="ft-card"><h2>' + safe(UI.featTitle) + '</h2><p>' + safe(UI.featErr) + '</p></section>';
    });
  }
  /* מתג קטן מעל התיבה של הפיצ'ר עצמו, במסך של תלמיד הבדיקה (אחיאסף, 21.12:
     "כמתג קטן מעל תיבת המבצע"). כבוי = רק אצלך; דלוק = פתוח לכולם. */
  function toggle(node, f, opt) {
    opt = opt || {};
    var k = key();
    if (!node || !k) { if (node) { node.hidden = true; node.innerHTML = ''; } return; }
    call({ feat:'list', me:'' }).then(function (r) {
      if (!r || r.status !== 'ok' || !Array.isArray(r.all)) throw new Error('feat');
      var all = r.all.indexOf(f) >= 0;
      node.hidden = false;
      node.innerHTML = '<div class="ft-tg">' +
        '<span class="ft-tg-t">' + safe(all ? UI.featStAll : UI.featStMe) + '</span>' +
        '<button type="button" class="ft-sw' + (all ? ' ft-sw-on' : '') + '" role="switch" aria-checked="' + all + '" aria-label="' + safe(UI.featStAll) + '"><i></i></button>' +
        '</div>' + (opt.warn ? '<p class="ft-warn">' + safe(opt.warn) + '</p>' : '');
      var b = node.querySelector('.ft-sw');
      b.onclick = function () {
        var to = all ? 'me' : 'all';
        SureThen(function () {
          b.disabled = true;
          call({ feat:'set', key:k, f:f, to:to }).then(function (x) {
            if (!x || x.status !== 'ok' || x.to !== to) throw new Error('feat');
            LSet('feat', null);
            toggle(node, f, opt);
            if (opt.after) opt.after(f, to);
          }).catch(function () { b.disabled = false; if (typeof SayMsg === 'function') SayMsg(UI.featErr); });
        });
      };
    }).catch(function () { node.hidden = true; node.innerHTML = ''; });
  }
  w.Feat = { load:load, on:on, tester:tester, panel:panel, toggle:toggle };
})(window);
