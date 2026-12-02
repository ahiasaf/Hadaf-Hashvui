# בדיקה מול הסריקה, בלי קריאה: לכל שורה — כמה מהדיו שבדף שנבנה יושב על דיו בסריקה ולהפך.
# שורה עם טקסט לא נכון (מילה עודפת/חסרה, סדר) — החפיפה בה נופלת.
import json, sys, os
import numpy as np
from PIL import Image
import tz
def dil(m, r=2):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def check(key, lim=0.6):
    d = json.load(open(os.path.join(tz.OUT, key, 'daf.json'))); X0 = d['cols'][0][0]
    Y0 = min(ln['box'][0] for k in 'grt' for ln in d.get(k, [])) - 10
    sc = np.asarray(Image.open(tz.scan_path(d['mas'], d['daf'], d['amud'])).convert('L')) < 128
    rn = np.asarray(Image.open(os.path.join(tz.OUT, 'ren_%s.png' % key)).convert('L')) < 128
    res = []
    for k in 'grt':
        for i, ln in enumerate(d.get(k, [])):
            a, b, x0, x1 = ln['box']
            A = sc[a - 3:b + 3, x0:x1]; B = rn[a - 3 - Y0:b + 3 - Y0, x0 - X0:x1 - X0]
            if B.shape != A.shape or A.sum() == 0: continue
            rec = (B & dil(A)).sum() / max(B.sum(), 1); prec = (A & dil(B)).sum() / max(A.sum(), 1)
            res.append((k, i + 1, round(float(min(rec, prec)), 2)))
    v = [r[2] for r in res]
    bad = [r for r in res if r[2] < lim]
    print(key, 'שורות', len(v), 'חציון %.2f' % np.median(v), 'מתחת ל-%.1f:' % lim, len(bad), bad[:12])
    return res
if __name__ == '__main__':
    for k in sys.argv[1:]: check(k)
