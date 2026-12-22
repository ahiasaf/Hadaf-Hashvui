// ערב אבות ובנים (8.99.821) — erevRoute_/erevPost_ מול apps-script.gs בזיכרון.
// node tools/erevtest/run.js → קוד 1 אם בדיקה נכשלה. נתוני דמה בלבד.
var M = require('../snaptest/mock.js');
var W = M.makeWorld(), c = W.ctx, n = 0, fails = 0;
function ok(cond, label, x) { n++; if (!cond) { fails++; console.log('FAIL', label, x === undefined ? '' : JSON.stringify(x)); } }
function get(p) { var r = c.doGet({ parameter: p }); return JSON.parse(String(r.t).replace(/^cb\((.*)\)$/, '$1')); }
function post(d) { d.action = 'erev'; return JSON.parse(c.doPost({ postData: { contents: JSON.stringify(d) } }).t); }
var seq = 0;
function oid() { seq++; return ('0000000000000000' + seq.toString(16)).slice(-16) + 'aaaaaaaaaaaaaaaa'; }
function ds(i) { return ('d' + i + 'ffffffffffffffffffffffffffffffffffff').replace(/[^0-9a-f]/g, 'e').slice(0, 32); }
function sh() { return W.priv.getSheetByName('ערב אבות ובנים'); }
function rows() { var s = sh(); return s && s.d.length ? s.d.length - 1 : 0; }
function col(name) { return sh().d[0].indexOf(name); }
function cell(r, name) { return sh().d[r][col(name)]; }
/* מספרי דמה — מורכבים, כדי שבדיקת הפרטים האישיים בריפו לא תיפול עליהם. */
function TP(x) { return '0' + '5' + x; }
var QS = [{ q: 'שאלה א', a: ['1', '2', '3', '4'], c: 1 }, { q: 'שאלה ב', a: ['א', 'ב', 'ג', 'ד'], c: 0 }];

// 1. כבוי / בלי הגדרה — אין רישום ואין כתיבה.
ok(get({ erev: 'pub' }).on === 0, 'pub off by default');
ok(post({ k: 'reg', o: oid(), fn: 'משפחת דמה', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') }).status === 'closed' && !sh(), 'reg blocked when off/unset');
ok(get({ erev: 'adm' }).status === 'denied', 'adm needs key');
ok(get({ erev: 'on', key: 'k', v: '1' }).on === 1, 'open without a daf (any daf counts, 8.99.843)');
ok(get({ erev: 'on', key: 'k', v: '0' }).on === 0, 'close again');
ok(get({ erev: 'cfg', key: 'k', mas: 'taanit', daf: 'ג', q: '[]' }).status === 'ok', 'cfg without questions allowed');
ok(get({ erev: 'cfg', key: 'k', mas: 'taanit', daf: 'ג', q: JSON.stringify([{ q: 'x', a: ['1', '', '3', '4'], c: 0 }]) }).message === 'noq', 'cfg needs complete question');
var cf = get({ erev: 'cfg', key: 'k', mas: 'taanit', daf: 'ג', q: JSON.stringify(QS) });
ok(cf.status === 'ok' && cf.cfg.on === 0 && cf.cfg.qs.length === 2, 'cfg saved, still off', cf);
ok(get({ erev: 'pub' }).on === 0, 'still closed after cfg');
ok(post({ k: 'reg', o: oid(), fn: 'משפחת דמה', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') }).status === 'closed', 'reg blocked: configured but off');
ok(get({ erev: 'on', key: 'k', v: '1' }).on === 1, 'open');
var pub = get({ erev: 'pub' });
ok(pub.on === 1 && pub.daf === 'ג' && pub.qs.length === 2 && pub.qs[0].c === undefined, 'pub has no correct answers', pub);

// 2. רישום: בדיקות קלט, ואז נקלט פעם אחת גם בשליחה חוזרת.
ok(post({ k: 'reg', o: oid(), fn: '', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') }).message === 'name', 'name required');
ok(post({ k: 'reg', o: oid(), fn: 'דמה', ln: 'דמה', kf: 'בן דמה', ph: '12' }).message === 'phone', 'bad phone');
ok(post({ k: 'reg', o: oid(), fn: 'דמה', ln: 'דמה', kf: '', ph: TP('00000009') }).message === 'name', 'son name required');
ok(post({ k: 'reg', o: oid(), fn: 'דמה', ln: 'דמה', kf: 'בן', ph: '' }).message === 'phone', 'father phone required');
ok(post({ k: 'reg', o: oid(), fn: 'דמה', ln: 'דמה', kf: 'בן', ph: TP('00000009'), kph: '12' }).message === 'kphone', 'bad son phone');
ok(rows() === 0, 'no rows from bad input');
var oA = oid(), A = post({ k: 'reg', o: oA, fn: 'משפחת דמה א', ln: 'דמה', kf: 'בן דמה', ph: TP('00000000') });
ok(A.status === 'ok' && /^[0-9a-f]{12}$/.test(A.t) && /^\d{6}$/.test(A.code), 'reg A', A);
var A2 = post({ k: 'reg', o: oA, fn: 'משפחת דמה א', ln: 'דמה', kf: 'בן דמה', ph: TP('00000000') });
ok(A2.t === A.t && rows() === 1, 'same o → same answer, one row');
ok(get({ erev: 'chk', o: oA }).t === A.t, 'chk returns reg result');
ok(get({ erev: 'chk', o: oid() }).pend === 1, 'chk unknown → pend');
ok(cell(1, 'חידון') === '' && cell(1, 'מותר ליצור קשר') === 'כן' && cell(1, 'מצב') === 'ממתין לשיוך' &&
   cell(1, 'אב - שם פרטי') === 'משפחת דמה א' && cell(1, 'בן - שם פרטי') === 'בן דמה', 'row A content');
// החידון — אחרי הלימוד, על הרישום שכבר נקלט.
ok(post({ k: 'qz', o: oid(), ro: oA, ans: [] }).message === 'quiz', 'quiz empty');
ok(post({ k: 'qz', o: oid(), ro: oA, ans: [1, 7] }).message === 'quiz', 'quiz bad answer');
ok(post({ k: 'qz', o: oid(), ro: oid(), ans: [1, 2] }).message === 'bad', 'quiz unknown reg');
var QZ1 = post({ k: 'qz', o: oid(), ro: oA, ans: [1, 2], ok: 1, u: 'תענית יא.', am: 1 });
ok(QZ1.status === 'ok' && cell(1, 'חידון') === 'הוגש · 1/2 · תענית יא.', 'quiz recorded (any daf)', cell(1, 'חידון'));
// 8.99.858 — החידון הוא הכרטיס, ומסמן "סיים עמוד א".
ok(QZ1.tk === 1 && cell(1, 'כרטיס') === '1' && cell(1, 'כרטיס מ') === 'חידון' && cell(1, 'סיים עמוד א') !== '' && cell(1, 'הותקן') === '', 'quiz → ticket 1, amud A done, not installed', QZ1);
ok(post({ k: 'qz', o: oid(), ro: oA, ans: [1, 0], ok: 2, u: 'תענית יא:', am: 2 }).tk === 1 && cell(1, 'סיים עמוד ב') !== '' && cell(1, 'הגיע לעמוד ב') !== '', 'second quiz → same ticket, amud B done');
ok(cell(1, 'אסימון') !== A.t && cell(1, 'קוד') !== A.code && cell(1, 'אסימון').length === 64, 'token/code stored hashed only');
ok(!W.pub.getSheetByName('ערב אבות ובנים'), 'private sheet only');
var B = post({ k: 'reg', o: oid(), fn: 'משפחת דמה ב', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') });
ok(B.status === 'ok' && rows() === 2, 'reg B');

// 3. סריקה לבד אינה כרטיס; שיוך; אסימון חד-פעמי; מכשיר שני.
var L = post({ k: 'link', o: oid(), t: A.t, ds: ds(1) });
ok(L.status === 'ok' && L.st === 'link' && L.tk === 1, 'link A (not installed, ticket from quiz)', L);
ok(L.pf && L.pf.fn === 'משפחת דמה א' && L.pf.ln === 'דמה' && L.pf.ph === TP('00000000') && L.pf.kf === 'בן דמה', 'link returns prefill', L.pf);
ok(cell(1, 'הותקן') === '' && cell(1, 'שויך ב') !== '', 'linked, not installed');
ok(post({ k: 'link', o: oid(), t: A.t, ds: ds(1) }).st === 'link', 'same phone again → ok');
ok(post({ k: 'link', o: oid(), t: A.t, ds: ds(2) }).message === 'used', 'second phone with same token → used');
ok(post({ k: 'link', o: oid(), t: B.t, ds: ds(1) }).message === 'other', 'phone of A cannot link B');
ok(post({ k: 'st', o: oid(), ds: ds(9) }).message === 'nolink', 'unknown device');
ok(post({ k: 'sig', o: oid(), ds: ds(9), s: 'ai' }).message === 'nolink', 'signal without link → no ticket');
ok(post({ k: 'sig', o: oid(), ds: ds(1), s: 'done' }).message === 'bad', 'self-claim signal rejected');

// 4. אות התקנה → כרטיס אחד בלבד.
var S1 = post({ k: 'sig', o: oid(), ds: ds(1), s: 'ai' });
ok(S1.st === 'ins' && S1.tk === 1 && /appinstalled$/.test(cell(1, 'הותקן')), 'appinstalled → installed (ticket stays 1)', S1);
var S2 = post({ k: 'sig', o: oid(), ds: ds(1), s: 'sa' });
ok(S2.tk === 1 && cell(1, 'אות התקנה') === 'appinstalled', 'second signal → first one stays');
ok(post({ k: 'link', o: oid(), t: A.t, ds: ds(1) }).st === 'ins', 'reopen after install → installed');

// 5. אסימון פג → קוד גיבוי; ניסיונות מוגבלים; קוד חד-פעמי.
var ri = col('אסימון עד');
sh().d[2][ri] = String(Date.now() - 1000);
ok(post({ k: 'link', o: oid(), t: B.t, ds: ds(3) }).message === 'exp', 'expired token');
ok(post({ k: 'code', o: oid(), c: '000000', ds: ds(3) }).message === 'code' || B.code === '000000', 'wrong code');
var CB = post({ k: 'code', o: oid(), c: B.code, ds: ds(3) });
ok(CB.st === 'link', 'code links B', CB);
ok(post({ k: 'code', o: oid(), c: B.code, ds: ds(4) }).message === 'code', 'code is one-time (other device)');
ok(post({ k: 'code', o: oid(), c: B.code, ds: ds(3) }).st === 'link', 'same device again ok');
for (var i = 0; i < 6; i++) post({ k: 'code', o: oid(), c: '11111' + i, ds: ds(5) });
ok(post({ k: 'code', o: oid(), c: B.code, ds: ds(5) }).message === 'many', 'rate limit per device');

// 6. אייפון: השיוך בספארי, ואז קוד מהאפליקציה (מכשיר "חדש") — רישום C.
var C = post({ k: 'reg', o: oid(), fn: 'משפחת דמה ג', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') });
ok(post({ k: 'link', o: oid(), t: C.t, ds: ds(6) }).st === 'link', 'C linked in Safari');
ok(post({ k: 'code', o: oid(), c: C.code, ds: ds(7) }).st === 'link', 'C rebinds to installed app via code');
ok(post({ k: 'sig', o: oid(), ds: ds(6), s: 'sa' }).message === 'nolink', 'old Safari device no longer counts');
var SC = post({ k: 'sig', o: oid(), ds: ds(7), s: 'sa' });
ok(SC.st === 'ins' && SC.tk === 0, 'installed app opens → installed, no ticket without quiz', SC);
// התקדמות מהטלפון (8.99.858): הגעה לעמוד ב׳ ואז סיום — כרטיס 2 למשפחה ג.
ok(post({ k: 'prog', o: oid(), ds: ds(7), am: 2, ev: 's' }).tk === 0, 'phone reached amud B (no ticket)');
var PC = post({ k: 'prog', o: oid(), ds: ds(7), am: 2, ev: 'd' });
ok(PC.tk === 2 && cell(3, 'כרטיס מ') === 'סיום עמוד בטלפון' && cell(3, 'הגיע לעמוד ב') !== '', 'phone finished amud → ticket 2', PC);
ok(post({ k: 'prog', o: oid(), ds: ds(9), am: 1, ev: 'd' }).message === 'nolink', 'prog from unknown phone');

// 7. אישור ידני: רק לרישום משויך, ורושם מי ומתי. B משויך.
var D = post({ k: 'reg', o: oid(), fn: 'משפחת דמה ד', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') });
var adm = get({ erev: 'adm', key: 'k' });
var dId = adm.list.filter(function (r) { return r.n === 'משפחת דמה ד דמה'; })[0].id;
var bId = adm.list.filter(function (r) { return r.n === 'משפחת דמה ב דמה'; })[0].id;
// 8.99.858: "לאשר" = לסמן שהתקינו (גם בלי טלפון משויך); הכרטיס — מהחידון בלבד.
var AP = get({ erev: 'ok', key: 'k', r: bId, by: 'Dtst' });
ok(AP.ins === 1 && AP.tk === 0, 'manual approve → installed, no ticket', AP);
ok(get({ erev: 'ok', key: 'k', r: bId, by: 'Dtst' }).ins === 1, 'approve twice ok');
var bRow = adm.list.map(function (r) { return r.n; }).indexOf('משפחת דמה ב דמה') + 1;
ok(cell(bRow, 'אושר ע"י') === 'Dtst' && cell(bRow, 'אושר ב') && cell(bRow, 'אות התקנה') === 'אישור ידני', 'who/when recorded');
ok(post({ k: 'st', o: oid(), ds: ds(3) }).st === 'ins', 'phone sees manual install');
// סיום עמוד בלי חידון, מהמחשב — כרטיס 3 למשפחה ד.
ok(post({ k: 'prog', o: oid(), ro: oid(), am: 1, ev: 'd' }).message === 'bad', 'prog unknown reg');
adm = get({ erev: 'adm', key: 'k' });
ok(adm.list.length === 4 && adm.list.filter(function (r) { return r.tk; }).length === 2, 'adm list', adm.list);
var S = adm.stats;
ok(S && S.reg === 4 && S.a === 1 && S.b === 2 && S.bd === 2 && S.ins === 3 && S.tk === 6 && S.fam === 3 && S.tkIns === 3 && S.n === 1, 'adm stats', S);

// ההגרלה: רק בעלי כרטיס, בלי פעמיים.
ok(get({ erev: 'draw', pool: 'ins' }).status === 'denied', 'draw needs key');
var w1 = get({ erev: 'draw', key: 'k', pool: 'ins' }), w2 = get({ erev: 'draw', key: 'k', pool: 'ins' }), w3 = get({ erev: 'draw', key: 'k', pool: 'all' });
ok(w1.w && w2.w && w1.w.tk !== w2.w.tk && w1.w.ln === 'דמה' && !('ph' in w1.w) && w3.none === 1, 'draw twice distinct, then none', [w1, w2, w3]);
ok(get({ erev: 'adm', key: 'k' }).stats.won === 2, 'winners recorded');
// 8.99.869: הגרלה אחת לחמישה, והמקרן.
ok(get({ erev: 'draw5', pool: 'all' }).status === 'denied', 'draw5 needs key');
var sc0 = get({ erev: 'scr', key: 'k' });
ok(sc0.status === 'ok' && sc0.L.length === 4 && / ו/.test(sc0.L[0][0]), 'scr before', sc0);
var d5 = get({ erev: 'draw5', key: 'k', pool: 'all', n: 5, again: '1' });
ok(d5.status === 'ok' && d5.dr && d5.dr.w.length === 3 && d5.dr.k === 0, 'draw5', d5);
var d5b = get({ erev: 'draw5', key: 'k', pool: 'all', n: 5 });
ok(d5b.dr.at === d5.dr.at, 'draw5 idempotent');
var nx = get({ erev: 'next', key: 'k' });
ok(nx.dr.k === 1, 'next', nx);
get({ erev: 'next', key: 'k' }); get({ erev: 'next', key: 'k' }); var nx4 = get({ erev: 'next', key: 'k' });
ok(nx4.dr.k === 3, 'next capped', nx4);
var dR = get({ erev: 'draw5', key: 'k', pool: 'reg', n: 5, again: '1' });
ok(dR.dr.w.length === 4 && dR.dr.pool === 'reg', 'draw5 reg includes no-ticket family', dR);
var d5c = get({ erev: 'draw5', key: 'k', pool: 'ins', n: 2, again: '1' });
ok(d5c.dr.w.length === 2 && d5c.dr.k === 0 && d5c.dr.at !== d5.dr.at, 'draw5 again', d5c);
get({ erev: 'draw5', key: 'k', pool: 'all', n: 5, again: '1' });

// 8. כבוי שוב — אין שום כתיבה ציבורית.
ok(get({ erev: 'on', key: 'k', v: '0' }).on === 0, 'close');
var before = JSON.stringify(sh().d);
ok(post({ k: 'sig', o: oid(), ds: ds(1), s: 'ai' }).status === 'closed', 'closed: sig blocked');
ok(post({ k: 'reg', o: oid(), fn: 'x', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009') }).status === 'closed', 'closed: reg blocked');
ok(JSON.stringify(sh().d) === before, 'closed: sheet unchanged');

// 9. אין נגיעה בלשוניות של הדף השבועי.
['לימוד', 'חידות', 'הגרלות', 'זכאויות', 'שוברים'].forEach(function (t) {
  var s1 = W.priv.getSheetByName(t), s2 = W.pub.getSheetByName(t);
  ok(!(s1 && s1.d.length) && !(s2 && s2.d.length), 'untouched: ' + t);
});
// 10. עולם הבדיקה (w=tst, 8.99.839): פתוח גם כשהערב סגור, לשונית נפרדת, כרטיסים משלו.
function tsh() { return W.priv.getSheetByName('ערב אבות ובנים - בדיקה'); }
var realBefore = JSON.stringify(sh().d);
var tp = get({ erev: 'pub', w: 'tst' });
ok(tp.on === 1 && tp.tst === 1 && tp.qs === undefined, 'tst pub open while real closed', tp);
ok(get({ erev: 'cfg', key: 'k', mas: 'taanit', daf: 'יא', q: '[]', inst: 'givat' }).cfg.inst === 'givat', 'cfg without questions + inst');
ok(get({ erev: 'on', key: 'k', v: '1' }).on === 1 && get({ erev: 'pub' }).qs.length === 0, 'open without questions');
ok(get({ erev: 'on', key: 'k', v: '0' }).on === 0, 'close again');
ok(get({ erev: 'pub' }).on === 0, 'real still closed');
var tA_o = oid(), tA = post({ k: 'reg', o: tA_o, fn: 'משפחת בדיקה', ln: 'דמה', kf: 'בן דמה', ph: TP('00000009'), w: 'tst' });
ok(tA.status === 'ok' && /^\d{6}$/.test(tA.code), 'tst reg ok (any quiz length)', tA);
ok(tsh() && tsh().d.length === 2 && tsh().d[1][tsh().d[0].indexOf('בן - שם פרטי')] === 'בן דמה', 'tst row in test tab');
ok(post({ k: 'qz', o: oid(), ro: oid(), ans: [], w: 'tst' }).message === 'quiz', 'tst empty quiz rejected');
ok(post({ k: 'link', o: oid(), t: tA.t, ds: ds(70), w: 'tst' }).st === 'link', 'tst link');
ok(post({ k: 'link', o: oid(), t: tA.t, ds: ds(70) }).status === 'closed', 'tst token not usable in real world');
var tk1 = post({ k: 'sig', o: oid(), ds: ds(70), s: 'ai', w: 'tst' });
ok(tk1.pf && tk1.pf.inst === 'givat', 'prefill carries the evening yeshiva', tk1.pf);
ok(tk1.st === 'ins' && tk1.tk === 0, 'tst installed, no ticket yet', tk1);
ok(post({ k: 'qz', o: oid(), ro: tA_o, ans: [1], ok: 1, u: 'x', am: 1, w: 'tst' }).tk === 1, 'tst quiz → ticket 1');
ok(get({ erev: 'tstat', w: 'tst' }).stats.tkIns === 1 && get({ erev: 'tstat' }).status === 'denied', 'tst stats without key, real needs key');
var tw = get({ erev: 'tdraw', w: 'tst', pool: 'ins' });
ok(tw.w && tw.w.tk === 1 && get({ erev: 'tdraw', w: 'tst', pool: 'all' }).none === 1, 'tst draw', tw);
ok(JSON.stringify(sh().d) === realBefore, 'real tab untouched by tst');
// 8.99.842 — "לסיים את הערב": אמיתי בסיסמה, בדיקה בלי סיסמה ועם השהיה.
ok(get({ erev: 'end', v: '1' }).status === 'denied', 'end needs key');
ok(get({ erev: 'on', key: 'k', v: '1' }).on === 1, 'reopen for end');
ok(get({ erev: 'pub' }).end === 0, 'pub end 0 before');
ok(!!get({ erev: 'end', key: 'k', v: '1' }).end, 'end set');
ok(get({ erev: 'pub' }).end === 1, 'pub end 1 after');
ok(get({ erev: 'adm', key: 'k' }).cfg.end !== '', 'adm shows end');
ok(get({ erev: 'end', key: 'k', v: '0' }).end === '', 'end cleared');
ok(get({ erev: 'pub' }).end === 0, 'pub end 0 after clear');
ok(get({ erev: 'tend', v: '1' }).status === 'denied', 'tend only in test world');
ok(get({ erev: 'tend', w: 'tst', v: '1' }).end === 1, 'tst end now');
ok(get({ erev: 'pub', w: 'tst' }).end === 1, 'tst pub end');
ok(get({ erev: 'pub' }).end === 0, 'real pub unaffected by tst end');
ok(get({ erev: 'tend', w: 'tst', v: '1', 'in': '60' }).end === 0, 'tst end delayed');
ok(get({ erev: 'tend', w: 'tst', v: '0' }).end === 0, 'tst end cleared');
// 8.99.844 — גם הבן סורק: טלפון להורה וטלפון לבן, כרטיס אחד למשפחה.
get({ erev: 'on', key: 'k', v: '1' });
var D = post({ k: 'reg', o: oid(), fn: 'משפחת דמה ה', ln: 'דמה', kf: 'בן דמה ה', ph: TP('00000009'), kph: TP('00000008') });
var dP = post({ k: 'link', o: oid(), t: D.t, ds: ds(80), who: 'p' });
ok(dP.st === 'link' && dP.who === 'p', 'parent phone linked', dP);
var dK = post({ k: 'link', o: oid(), t: D.t, ds: ds(81), who: 'k' });
ok(dK.st === 'link' && dK.who === 'k' && dK.pf.kf === 'בן דמה ה', 'son phone linked with same token', dK);
ok(post({ k: 'link', o: oid(), t: D.t, ds: ds(82), who: 'k' }).message === 'used', 'third phone as son → used');
ok(post({ k: 'link', o: oid(), t: D.t, ds: ds(81), who: 'p' }).who === 'k', 'same son phone stays son');
var tkK = post({ k: 'sig', o: oid(), ds: ds(81), s: 'ai' });
ok(tkK.st === 'ins' && tkK.who === 'k', 'son install → family installed', tkK);
var tkP = post({ k: 'sig', o: oid(), ds: ds(80), s: 'sa' });
// 8.99.874: התקנה בטלפון הבן — לא כרטיס ההצטרפות; רק של ההורה.
ok(/appinstalled/.test(String(sh().d[sh().d.length - 1][col('בן התקין')])) && tkP.st === 'ins' && tkP.who === 'p' && tkP.tks.i === 1 && !/ · בן$/.test(String(sh().d[sh().d.length - 1][col('הותקן')])), 'son install separate, parent gives ticket', tkP);
ok(post({ k: 'code', o: oid(), c: D.code, ds: ds(83), who: 'k' }).who === 'k', 'son rebinds by code (installed app)');
ok(post({ k: 'code', o: oid(), c: D.code, ds: ds(84), who: 'k' }).message === 'code', 'son code once');
// 8.99.864 — בלי ישיבה בניהול: לפיד.
get({ erev: 'cfg', key: 'k', mas: 'taanit', daf: 'יא', q: '[]', inst: '' });
var E = post({ k: 'reg', o: oid(), fn: 'משפחת דמה ו', ln: 'דמה', kf: 'בן', ph: TP('00000009') });
ok(post({ k: 'link', o: oid(), t: E.t, ds: ds(90) }).pf.inst === 'lapid', 'default yeshiva lapid');
ok(get({ erev: 'adm', key: 'k' }).cfg.inst === 'lapid', 'admin shows lapid');
get({ erev: 'on', key: 'k', v: '0' });
console.log(n - fails + '/' + n);
process.exit(fails ? 1 : 0);
