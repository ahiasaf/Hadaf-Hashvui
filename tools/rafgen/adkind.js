// כיתוב מודעות הזוכים לפי סוג ההגרלה (בריף 18.12) — נתונים בדויים בלבד.
// שרת על 8899 משורש הריפו, ואז: NODE_PATH=$(npm root -g) node tools/rafgen/adkind.js [תיקייה לתמונה]
const { chromium } = require('playwright');
const fs = require('fs');
const SP = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 860 } });
  await ctx.route(/script\.google(usercontent)?\.com/, r => r.abort());
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8899/index.html');
  await p.waitForFunction(() => typeof adWonK === 'function' && typeof UI === 'object');
  const res = await p.evaluate(async () => {
    const out = [], cap = [];
    const real = window.adMake;
    window.adMake = function (o, f, d) { cap.push({ won: o.won, n: o.ppl.length, all: !!o.all }); };
    const ppl = (n, by, gen) => Array.from({ length: n }, (_, i) => ({ name: 'בדוי ' + (i + 1), code: 'demo', ic: 'demo', inst: 'ישיבת דמה', na: 0, win: 'DX' + i, key: 'demo', by: by, gen: gen }));
    const run = (label, fn) => { cap.length = 0; fn(); out.push([label, cap.map(c => c.won).join(' | ')]); };
    // שבועית אוטומטית — יחיד ורבים (מסך ההגרלה, מודעת מוסד)
    run('weekly auto 1', () => { rafD = { by: 'אוטומטי', gen: 1, st: 'הוגרל', wk: 90, rid: 'G90', rows: ppl(1) }; adRaf('demo'); });
    run('weekly auto N', () => { rafD = { by: 'אוטומטי', gen: 1, st: 'הוגרל', wk: 90, rid: 'G90', rows: ppl(3) }; adRaf('demo'); });
    run('weekly inst 1', () => { rafD = { by: 'רכז', gen: 0, st: 'הוגרל', wk: 90, rid: 'R90', rows: ppl(1) }; adRaf('demo'); });
    run('special N (all)', () => { rafD = { by: 'מיוחדת', gen: 1, st: 'הוגרל', wk: 90, rid: 'X90', rows: ppl(2) }; adRafAll(); });
    run('special 1', () => { rafD = { by: 'מיוחדת', gen: 1, st: 'הוגרל', wk: 90, rid: 'X90', rows: ppl(1) }; adRaf('demo'); });
    run('mg9 1', () => { rafD = { by: 'מגילה ט חנוכה', gen: 1, st: 'הוגרל', wk: 90, rid: 'M9', rows: ppl(1) }; adRafAll(); });
    run('bonus N', () => { rafD = { by: 'בונוס', gen: 1, st: 'הוגרל', wk: 90, rid: 'G91', rows: ppl(2) }; adRafAll(); });
    run('old no type', () => { rafD = { st: 'הוגרל', wk: 90, rid: 'Q1', rows: ppl(1) }; adRaf('demo'); });
    // "דחוף": רשימת השבוע מהשרת
    VT = { list: [
      { wk: 91, w: ppl(2, 'אוטומטי', 1) },
      { wk: 92, w: ppl(1, 'מיוחדת', 1) },
      { wk: 93, w: ppl(1, 'אוטומטי', 1).concat(ppl(1, 'מיוחדת', 1)) },
      { wk: 94, w: ppl(2) },
      { wk: 95, w: ppl(1, 'רכז', 0) }
    ] };
    run('hot weekly N', () => adHotAll(91));
    run('hot special 1', () => adHotAll(92));
    run('hot same week mixed', () => adHotAll(93));
    run('hot old server (no by)', () => adHotAll(94));
    run('hot weekly inst', () => adHotAll(95));
    // מסך ההגרלה, מיוחדת שפורסמה — עוברת לרשימת השבוע שלה
    run('published special → week list', () => { rafD = { by: 'מיוחדת', gen: 1, st: 'פורסם', wk: 92, rid: 'X92', rows: ppl(1) }; adRafAll(); });
    window.adMake = real;
    // תמונה אמיתית אחת — מיוחדת עם שני זוכים בדויים
    rafD = { by: 'מיוחדת', gen: 1, st: 'הוגרל', wk: 90, rid: 'X90', rows: ppl(2) };
    adRafAll();
    for (let i = 0; i < 50 && !(window.AD_CUR && AD_CUR.url); i++) await new Promise(r => setTimeout(r, 200));
    return { out, img: window.AD_CUR && AD_CUR.url };
  });
  res.out.forEach(r => console.log(r[0].padEnd(32), '→', r[1]));
  if (res.img) fs.writeFileSync(SP + '/ad-special-demo.png', Buffer.from(res.img.split(',')[1], 'base64'));
  console.log('img', !!res.img, 'errors', errs.slice(0, 3));
  await b.close();
})();
