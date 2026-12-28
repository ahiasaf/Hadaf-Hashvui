/* מצב הכרעה — בדיקה: הלקוח (hkr.js) מול apps-script.gs עצמו ב-node (tools/snaptest/mock.js), בלי דפדפן.
   node tools/hkr/test_e2e.js */
/* הלקוח (hkr.js) מול השרת האמיתי (apps-script.gs ב-mock): תגובה, הוכרע, נערך, מעבר. */
var vm = require('vm'), fs = require('fs'), R = require('path').resolve(__dirname, '..', '..') + '/';
var Mk = require(R + 'tools/snaptest/mock.js'), W = Mk.makeWorld(), G = W.ctx; G.READ_KEY = 'K';
var ok = true; function t(l, c, x) { if (!c) { ok = false; console.log('FAIL', l, x === undefined ? '' : JSON.stringify(x)); } else console.log('ok  ', l); }
var root = null, inj = null, nav = [];
/* כל אלמנט מחזיק את המזהים שבתוכו; getElementById מחפש בשורה העליונה ובגוף שבמגירה (8.99.902) */
function el() { return { ids: {}, classList: { add: function () {}, toggle: function () {} }, setAttribute: function () {}, style: {},
  set innerHTML(h) { this._h = h; var ids = this.ids = {}, m, re = /id="([^"]+)"/g;
    while ((m = re.exec(h))) ids[m[1]] = { id: m[1], value: '', onclick: null, oninput: null, onchange: null };
    var ta = /<textarea id="hkr-rep"[^>]*>([\s\S]*?)<\/textarea>/.exec(h); if (ta) ids['hkr-rep'].value = ta[1]; },
  get innerHTML() { return this._h; } }; }
var CHB = { appendChild: function (c) { inj = c; c.parentNode = CHB; }, removeChild: function (c) { if (inj === c) inj = null; }, contains: function () { return false; } };
function byId(id) {
  if (id === 'chb') return CHB;
  if (id === 'hkr-in') return inj;
  return (root && root.ids[id]) || (inj && inj.ids[id]) || null;
}
var els = new Proxy({}, { get: function (o, k) { return byId(k); } });
function allHtml() { return inj ? inj.innerHTML : ''; }
var timers = [];
var C = {
  console: console, Promise: Promise, JSON: JSON, Date: Date, encodeURIComponent: encodeURIComponent, decodeURIComponent: decodeURIComponent,
  setTimeout: function (f) { timers.push(f); },
  location: { search: '?mas=megila&daf=%D7%99%D7%96&from=hkr&hkr=first', pathname: '/learn.html', replace: function (u) { nav.push(u); } },
  history: { replaceState: function () {} },
  localStorage: { m: {}, getItem: function (k) { return this.m[k] || null; }, setItem: function (k, v) { this.m[k] = String(v); } },
  document: { body: Object.assign(el(), { insertBefore: function () {} }), createElement: function () { return el(); },
    querySelector: function () { return {}; }, getElementById: byId },
  addEventListener: function () {},
  fetch: function (u, o) {
    if (o && o.method === 'POST') { var r = G.hkrRoute_(JSON.parse(o.body)); C.lastPost = r; return Promise.resolve({}); }
    return Promise.resolve({ ok: true, json: function () { return JSON.parse(fs.readFileSync(R + 'hkr/points.json', 'utf8')); } });
  }
};
C.window = C; vm.createContext(C);
vm.runInContext(fs.readFileSync(R + 'data.js', 'utf8'), C);
vm.runInContext([
  "var S={mas:'megila',daf:'יז'}; var API='https://x'; var SEG_Q=''; var FLAT=[]; var OWN_EDIT=null, OWN_EDIT_N=3, OWN_SAVING=false; var NOKEY_MSG='nokey';",
  "function dafKey(d){return String(d).replace(/[\"'׳״\\s]/g,'');}",
  "function esc(t){return String(t==null?'':t).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c];});}",
  "function fillT(t,v){return String(t).replace(/\\{(\\w+)\\}/g,function(m,k){return v[k]!=null?v[k]:m;});}",
  "function isAdminView(){return true;} function cfgReadKey_(){return 'K';}",
  "function tzpUrl_(o){var q=[];for(var k in o)q.push(k+'='+encodeURIComponent(o[k]));return 'https://x?'+q.join('&');}",
  "function jsonp(u){var p={};u.split('?')[1].split('&').forEach(function(kv){var a=kv.split('=');p[a[0]]=decodeURIComponent(a[1]);});return Promise.resolve(SRV(p));}",
  "function segIdx_(s){for(var i=0;i<FLAT.length;i++)if(FLAT[i].id===s)return i;return -1;} function go(i){IDX=i;JUMP.push(FLAT[i].id);} function drawer(){} function chavPick_(){} function paintChavArea(){} var IDX=-1;",
  "function paintOwnRead_(){} function vOfN_(n){return {id:'zyugp'};} function ownMsg(c,t){OWNMSG.push(c);} var YR_N, CHAV_TAB, QUIZ_OPEN, JUMP=[], OWNMSG=[];"
].join('\n'), C);
C.SRV = function (p) { return G.hkrRoute_(p); };
var pts = JSON.parse(fs.readFileSync(R + 'hkr/points.json', 'utf8')).points.filter(function (p) { return p.mas === 'megila' && p.daf === 'יז'; });
C.FLAT = pts.filter(function (p) { return p.seg; }).map(function (p, i) { return { n: i + 1, id: p.seg }; });
vm.runInContext(fs.readFileSync(R + 'hkr.js', 'utf8'), C);
function flush(n) { for (var k = 0; k < (n || 40); k++) { var q = timers.splice(0); if (!q.length) break; q.forEach(function (f) { f(); }); } }
function tick() { return new Promise(function (r) { setImmediate(r); }); }
async function run(n) { for (var i = 0; i < (n || 12); i++) { flush(); await tick(); } }
(async function () {
  C.HKR.init(); await run(); C.HKR.ready(); await run();
  var first = pts[0];
  t('opens first point of this daf', C.JUMP[C.JUMP.length - 1] === first.seg && /hkr-kind/.test(allHtml()), C.JUMP);
  t('no top band (8.99.938)', !/hkr-hd|hkr-pos/.test(allHtml()));
  t('nav in the button row: back = right arrow first, then meter, then next', /hkr-act[\s\S]*id="hkr-prev"[^>]*><svg[^>]*><path d="M9 5[\s\S]*hkr-mt[\s\S]*id="hkr-next"[^>]*><svg[^>]*><path d="M15 5/.test(allHtml()));
  // תגובה
  els['hkr-rep'].value = 'לבדוק בבראשית כח'; els['hkr-rep'].oninput();
  els['hkr-save'].onclick(); await run(20);
  var row = G.hkrRoute_({ hkr: 'list', key: 'K' }).rows[0];
  t('reply saved in sheet', row && row[0] === first.id && row[10] === 'לבדוק בבראשית כח' && row[9] === 'פתוח' && row[8] === first.text, row);
  t('saved message', /נשמר/.test(allHtml()));
  t('note + reply under the commentary', inj && /hkr-rep/.test(inj.innerHTML));
  // נערך הפירוש — ownMsg('ok') בזמן שהנקודה על המסך (OWN_EDIT_N → zyugp אינו הקטע) → לא נרשם
  C.ownMsg('ok', ''); await run(20);
  row = G.hkrRoute_({ hkr: 'list', key: 'K' }).rows[0];
  t('edit on other segment not recorded', !row[11], row[11]);
  C.vOfN_ = function () { return { id: first.seg }; };
  C.ownMsg('ok', ''); await run(20);
  row = G.hkrRoute_({ hkr: 'list', key: 'K' }).rows[0];
  t('edit on this segment recorded', !!row[11] && C.OWNMSG.length === 2, row[11]);
  // הוכרע → הבאה
  els['hkr-done'].onclick(); await run(30);
  row = G.hkrRoute_({ hkr: 'list', key: 'K' }).rows[0];
  t('done saved, reply kept', row[9] === 'הוכרע' && row[10] === 'לבדוק בבראשית כח', row);
  t('moved to next open point', C.JUMP[C.JUMP.length - 1] === pts[1].seg && /hkr-done/.test(allHtml()), C.JUMP.slice(-2));
  t('left count dropped', /נשארו \d+ פתוחות/.test(allHtml()));
  var m = /נשארו (\d+) פתוחות/.exec(allHtml()); console.log('   left:', m && m[1]);
  // הערה חופשית בקטע בלי נקודה (8.99.938): ניווט רגיל לקטע — חלונית הערה, בלי "הוכרע"
  C.FLAT.push({ n: 99, id: 'zfree' }); C.IDX = C.FLAT.length - 1; C.paintOwnRead_(); await run();
  t('free comment box on a segment without a point', /hkr-rep/.test(allHtml()) && /hkr-save/.test(allHtml()) && !/hkr-done/.test(allHtml()) && !/hkr-kind/.test(allHtml()));
  els['hkr-rep'].value = 'האיור כאן כהה מדי'; els['hkr-rep'].oninput();
  els['hkr-save'].onclick(); await run(20);
  var fr = G.hkrRoute_({ hkr: 'list', key: 'K' }).rows.filter(function (r) { return r[3] === 'zfree'; })[0];
  t('free comment saved as its own row', fr && fr[5] === 'הערה על קטע' && fr[10] === 'האיור כאן כהה מדי' && /^megila17-[0-9a-f]{6}$/.test(fr[0]), fr);
  // חזרה לקטע עם נקודה בניווט הרגיל — הנקודה שלו
  C.IDX = 1; C.paintOwnRead_(); await run();
  t('back on a point segment shows its point', /hkr-kind/.test(allHtml()) && /hkr-done/.test(allHtml()));
  C.IDX = C.FLAT.length - 1; C.paintOwnRead_(); await run();
  t('free comment is prefilled from the sheet', els['hkr-rep'] && els['hkr-rep'].value === 'האיור כאן כהה מדי', els['hkr-rep'] && els['hkr-rep'].value);
  var j0 = C.JUMP.length; els['hkr-prev'].onclick(); await run();
  t('prev from a free segment → last point before it in this daf', C.JUMP.length === j0 + 1 && C.JUMP[C.JUMP.length - 1] !== 'zfree', C.JUMP.slice(-1));
  C.IDX = C.FLAT.length - 1; C.paintOwnRead_(); await run();
  // מעבר לדף אחר: הקודמת פעמיים → אל הדף הקודם ברשימה
  C.IDX = 1; C.paintOwnRead_(); await run();
  els['hkr-prev'].onclick(); await run(); 
  t('prev skips decided (open filter) → other daf', /daf=%D7%98%D7%96/.test(C.location.href || ''), C.location.href);
  console.log(ok ? 'ALL OK' : 'FAILED'); process.exit(ok ? 0 : 1);
})().catch(function (e) { console.log('ERR', e); process.exit(1); });
