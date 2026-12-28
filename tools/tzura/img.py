# העמוד הבנוי כתמונה במידות הסריקה — לדף האינטראקטיבי (ניסוי, daf-auto/<מסכת>/<דף>-a|b.webp).
# שימוש (אחרי setup.sh): python3 tools/tzura/img.py megila י
import json, os, subprocess, sys, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import render
mas, daf = sys.argv[1], sys.argv[2]
AMS = [am for am in 'ab' if os.path.exists(os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am)))]   # מגילה לב.: עמוד אחד
keys = ['%s_%s%s' % (mas, daf, am) for am in AMS]
tmp = tempfile.mkdtemp(); html = os.path.join(tmp, 'p.html')
# בדיקת עימוד — תמונה עם שורות זו על זו לא נשמרת (הישנה נשארת), וה-workflow נכשל ומודיע
bad = [k + ': ' + b for k in keys for b in render.layout(k)]
if bad: sys.exit('העימוד לא תקין — התמונה לא נשמרה:\n' + '\n'.join(bad))
# שורה צפופה מדי (בתיבה הלא נכונה) — אזהרה בלוג, בלי לעצור (17.12)
for b in [k + ': ' + b for k in keys for b in render.squeeze(k)]: print('אזהרה — ' + b)
render.page(keys, html, '')
# ברזולוציה כפולה (8.99.737, אחיאסף: "תמונה חדה") — הגדלה קטנה בטלפון נשארת חדה. הקטעים שמורים כשברים, אז אין שינוי בדף.
SS = int(os.environ.get('TZ_SS', '2'))
subprocess.run(['node', os.path.join(HERE, 'shot.js'), html, tmp, json.dumps([[k, render.one(k)['cw']] for k in keys])], check=True, env=dict(os.environ, TZ_SS=str(SS)))
for k, am in zip(keys, AMS):
    d = json.load(open(os.path.join(HERE, 'build', mas, k + '.json')))
    X0 = d['cols'][0][0]; Y0 = min(l['box'][0] for t in 'grt' for l in d.get(t, [])) - 10
    big = Image.new('RGB', (d['size'][0] * SS, d['size'][1] * SS), 'white')
    big.paste(Image.open(os.path.join(tmp, 'ren_' + k + '.png')).convert('RGB'), (X0 * SS, Y0 * SS))
    big.save(os.path.join(ROOT, 'daf-auto', mas, '%s-%s%s.webp' % (daf, am, render.SUF)), 'WEBP', quality=80)
    # המדידות למטה — במידות הסריקה
    c = big if SS == 1 else big.resize(tuple(d['size']), Image.LANCZOS)
    # המילים במידות הסריקה, וגובה הדיו של כל שורה (מהתמונה עצמה) — לסימון הקטעים ב-app.py
    import numpy as np
    ink = np.asarray(c.convert('L')) < 140
    wd = json.load(open(os.path.join(tmp, 'ren_' + k + '.words.json')))
    out = []
    for ln in wd:
        l, t, r, b = ln['box']; X = lambda v: round(v + X0, 1); Y = lambda v: round(v + Y0, 1)
        band = ink[int(Y(t)):int(Y(b)) + 1, int(X(l)):int(X(r)) + 1].mean(axis=1)
        rows = [i for i, v in enumerate(band) if v > 0.02]
        y0, y1 = (Y(t) + rows[0], Y(t) + rows[-1] + 1) if rows else (Y(t), Y(b))
        out.append({'k': ln['k'], 'box': [X(l), y0, X(r), y1], 'w': [[X(a), X(cc)] for a, _, cc, _ in ln['w']]})
    json.dump(out, open(os.path.join(HERE, 'build', mas, k + render.SUF + '.words.json'), 'w'))
print('נשמר')
