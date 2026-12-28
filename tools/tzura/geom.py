# גאומטריה של דף וילנא סרוק: טורים, שורות, ופריטים (שורה בתוך טור) לקריאה.
import numpy as np
from PIL import Image

INK = 120

def load(path):
    im = Image.open(path).convert('L')
    return im, (np.asarray(im) < INK)

def runs(v, minlen=1):
    out = []; i = 0; n = len(v)
    while i < n:
        if v[i]:
            a = i
            while i < n and v[i]: i += 1
            if i - a >= minlen: out.append((a, i))
        else: i += 1
    return out

def gaps_split(prof, gap):
    """קטעי דיו לאורך ציר, כשרווח קטן מ-gap אינו מפריד."""
    r = runs(prof > 0)
    seg = []
    for a, b in r:
        if seg and a - seg[-1][1] < gap: seg[-1] = (seg[-1][0], b)
        else: seg.append((a, b))
    return seg

def pieces(band, off, cols):
    """קטעי שורה: מפצלים ברווח של 24, ומאחדים בחזרה הכול חוץ ממפגש של שורה רחבה משמאל ושורה רחבה מימין באמצע הדף."""
    p = [(a + off, b + off) for a, b in gaps_split(band, 24)]
    (l0, l1), (m0, m1), (r0, r1) = cols
    mid = (m0 + m1) / 2
    out = []
    for a, b in p:
        if out:
            ga, gb = out[-1]
            split = ga < l1 and b > r0 and abs((gb + a) / 2 - mid) < (m1 - m0) * 0.3
            if not split:
                out[-1] = (ga, b); continue
        out.append((a, b))
    return out

def columns(m):
    """שלושת הטורים לפי ארבעה רווחים אנכיים ארוכים (שוליים, שני מרזבים, שוליים).
    רווח = עמודת פיקסלים שיש בה רצף לבן ארוך מ-500, ברוחב 20 לפחות."""
    h, w = m.shape
    body = m[130:h - 150]
    best = np.zeros(w, dtype=int)
    for x in range(w):
        col = body[:, x]
        idx = np.flatnonzero(col)
        edges = np.concatenate(([-1], idx, [len(col)]))
        best[x] = int(np.diff(edges).max()) - 1
    g = [(a, b) for a, b in runs(best > 500, 20) if 100 < a < w - 100]
    if len(g) < 4:
        # טור צדדי קצר (תענית י., 11.12) — הגמרא מתרחבת מתחתיו והמרזב קצר מ-500. ניסיון שני בסף נמוך, רק כשהראשון לא מצא.
        g = [(a, b) for a, b in runs(best > 250, 20) if 100 < a < w - 100]
    if len(g) == 3:
        # שוליים חיצוניים שההערות שבצד (תורה אור, הגהות) נוגעות בהם לכל הגובה (תענית ח., 13.12): רואים שני מרזבים
        # ושוליים אחד. הטור החסר ברוחב של הטור שמנגד — כמו בכל דף וילנא (ט., ח: — 305 מול 305).
        a, b, c = g
        if a[0] > w * 0.2 and c[0] > w * 0.75:      # חסרים השוליים משמאל
            x = a[0] - (c[0] - b[1]); g = [(x - 1, x), a, b, c]
        elif c[1] < w * 0.8 and a[1] < w * 0.25:    # חסרים השוליים מימין
            x = c[1] + (b[0] - a[1]); g = [a, b, c, (x, x + 1)]
        elif a[1] < w * 0.2 and c[0] > w * 0.8:     # שני השוליים נמצאו — חסר מרזב: טור צדדי קצר מאוד (תענית כה., מגילה ח: טו.)
            bw = b[1] - b[0]
            if b[0] > w / 2: x = a[1] + (c[0] - b[1]); g = [a, (x, x + bw), b, c]
            else: x = c[0] - (b[0] - a[1]); g = [a, b, (x - bw, x), c]
    if len(g) < 4: raise ValueError('נמצאו רק %d רווחים אנכיים' % len(g))
    # הרווחים החיצוניים = הראשון והאחרון; הפנימיים = השניים הרחבים ביותר ביניהם
    inner = sorted(sorted(g[1:-1], key=lambda r: r[1] - r[0], reverse=True)[:2])
    G = [g[0]] + inner + [g[-1]]
    return [(G[0][1], G[1][0]), (G[1][1], G[2][0]), (G[2][1], G[3][0])]

def rows_in(m, x0, x1, y0, y1, th=6, minh=6):
    sub = m[y0:y1, x0:x1]
    prof = sub[:, ::2].sum(1)
    out = []
    # שורה שנחתכה לשתיים בשורת פיקסלים אחת חלשה (כותרת "הדרן עלך" בטור רש"י, מגילה כה:) — מחברים
    j = []
    for a, b in runs(prof > th, 5):
        if j and a - j[-1][1] <= 1 and min(b - a, j[-1][1] - j[-1][0]) >= 5 and max(b - a, j[-1][1] - j[-1][0]) <= minh + 4 and b - j[-1][0] <= 26:
            j[-1] = (j[-1][0], b)
        else:
            j.append((a, b))
    for a, b in j:
        if b - a >= minh: out.append((y0 + a, y0 + b))
    return out

def items(path, top=120, bottom=None):
    """פריט = שורה בתוך טור. שורה שיש לה דיו גם במרזב — ממשיכה לטור השכן (שורה רחבה)."""
    im, m = load(path)
    h, w = m.shape
    bottom = bottom or h - 40
    cols = columns(m)
    gut = [(cols[0][1] + 2, cols[1][0] - 2), (cols[1][1] + 2, cols[2][0] - 2)]
    def inked(a, b, g):
        return int((m[a:b, g[0]:g[1]].sum(0) > 0).sum()) >= 6
    def short_centered(cx0, cx1, rows):
        # שורה קצרה ממורכזת בטור צד (סוף דיבור: "אחד מכר:", "ד' אמות:" בתוספות, מגילה כז:) — דלילה, ולכן נקראת רק
        # בשורות הפיקסלים הכהות שלה (6-7 פיקסלים) ו-prep מוחק אותה (פחות מ-12). מגדלים אותה לפי סף נמוך.
        prof = m[:, cx0:cx1][:, ::2].sum(1); cc = (cx0 + cx1) / 2.0; out_ = []
        for n, (a, b) in enumerate(rows):
            if b - a < 12:
                xs = np.flatnonzero(m[a:b, cx0:cx1].sum(0) > 0)
                if len(xs) and xs[-1] - xs[0] < 0.4 * (cx1 - cx0) and abs(cx0 + (xs[0] + xs[-1]) / 2.0 - cc) < 30:
                    lo = rows[n - 1][1] if n else top
                    hi = rows[n + 1][0] if n + 1 < len(rows) else bottom
                    while a - 1 > lo and prof[a - 1] > 2 and b - a < 22: a -= 1
                    while b < hi - 1 and prof[b] > 2 and b - a < 22: b += 1
                    if out_ and a <= out_[-1][1] + 2 and b - out_[-1][0] <= 22: out_[-1] = (out_[-1][0], b); continue
            out_.append((a, b))
        return out_
    cand = []
    for ci, (cx0, cx1) in enumerate(cols):
        rr = rows_in(m, cx0, cx1, top, bottom)
        if ci != 1: rr = short_centered(cx0, cx1, rr)
        for (a, b) in rr:
            lo, hi = ci, ci
            while lo > 0 and inked(a, b, gut[lo - 1]): lo -= 1
            while hi < 2 and inked(a, b, gut[hi]): hi += 1
            x0, x1 = cols[lo][0] - 4, cols[hi][1] + 4
            xs = np.flatnonzero(m[a:b, x0:x1].sum(0) > 0)
            if len(xs) == 0: continue
            parts = [(x0 + int(xs[0]), x0 + int(xs[-1]) + 1)]
            if lo == 0 and hi == 2:
                # שתי שורות צד שנפגשות מעל הגמרא: מפרידים ברווח הגדול באמצע (31 ומעלה; שם תמיד 33-35. רווח של 24-30 הוא רווח מילים
                # בשורת פירוש רחבה מתחת לגמרא, ליד מילת פתיחה גדולה — מגילה כה. וכו.)
                mx = np.flatnonzero(m[a:b, cols[1][0]:cols[1][1]].sum(0) > 0) + cols[1][0]
                if len(mx) > 1:
                    d = np.diff(mx); k = int(d.argmax())
                    if d[k] >= 31: parts = [(parts[0][0], int(mx[k]) + 1), (int(mx[k + 1]), parts[0][1])]
            # רווח של 50 ומעלה בתוך שורה = שני פריטים (למשל מילת הקשר שליד שורת פירוש)
            fin = []
            for p0, p1 in parts:
                xx = np.flatnonzero(m[a:b, p0:p1].sum(0) > 0) + p0
                cut = [k for k in range(1, len(xx)) if xx[k] - xx[k - 1] >= 50]
                st = p0
                for k in cut: fin.append((st, int(xx[k - 1]) + 1)); st = int(xx[k])
                fin.append((st, p1))
            for p0, p1 in fin: cand.append([a, b, p0, p1])
    cand.sort()
    # שורת פירוש רחבה שרווח בין מילים נפל בדיוק על המרזב: נקראה שני פריטים צמודים (מגילה ל., שורת רש"י בתחתית).
    # מחברים שני פריטים באותה שורה בגובה פירוש כשהרווח ביניהם קטן מ-30, ואחד מהם כבר חוצה מרזב.
    cross = lambda x: any(x[2] < cols[i][1] - 20 and x[3] > cols[i + 1][0] + 20 for i in range(2))
    for c in cand:
        for o in cand:
            if o is c or o[1] - o[0] > 22 or c[1] - c[0] > 22: continue
            if abs(o[0] - c[0]) <= 3 and abs(o[1] - c[1]) <= 3 and 0 <= o[2] - c[3] < 30 and \
               (cross(o) or cross(c)):
                c[0] = min(c[0], o[0]); c[1] = max(c[1], o[1]); c[3] = o[3]; o[0] = o[1] = -1
    cand = [c for c in cand if c[0] >= 0]
    out = []
    for c in cand:
        dup = False
        for o in out:
            yo = min(o[1], c[1]) - max(o[0], c[0])
            xo = min(o[3], c[3]) - max(o[2], c[2])
            if yo > 0.5 * min(o[1] - o[0], c[1] - c[0]) and xo > 0.5 * min(o[3] - o[2], c[3] - c[2]):
                o[0] = min(o[0], c[0]); o[1] = max(o[1], c[1]); o[2] = min(o[2], c[2]); o[3] = max(o[3], c[3]); dup = True; break
        if not dup: out.append(c)
    out = subcols(m, cols, out)
    out.sort(key=lambda o: (round(o[0] / 12), -o[3]))
    return im, cols, out

SUB = []   # המרזבים הפנימיים שנמצאו בדף האחרון: [Y0, Y1, gx0, gx1] (tz.prep שומר ב-geom.json)

def subcols(m, cols, out):
    """טור הגמרא שמתפצל לשני טורים צרים (מגילה טו:, 25.12): הגמרא נדחקת לחצי השמאלי, והתוספות (שאין להם מקום
    בצד) יושבים בחצי הימני של אותו טור. בין השניים מרזב פנימי צר (כ-40 נקודות), ולכן כל שורה נקראה פריט אחד
    שמערב תוספות וגמרא, ושורות גבוהות נבלעו שתיים-שתיים. מזהים מרזב שחוזר באותו מקום בשלוש שורות רצופות
    לפחות בטור האמצעי, ובונים מחדש את השורות בכל חצי לבד. דף בלי מבנה כזה לא משתנה."""
    global SUB
    SUB = []
    (l0, l1), (m0, m1), (r0, r1) = cols
    mids = sorted([o for o in out if o[2] >= m0 - 12 and o[3] <= m1 + 12], key=lambda o: o[0])
    def gaps(o):
        a, b, x0, x1 = o
        ink = m[a:b, x0:x1].sum(0) > 0
        return [(x0 + s, x0 + e) for s, e in runs(~ink, 30) if s > 0 and e < x1 - x0]
    G = [gaps(o) for o in mids]
    chains, i = [], 0
    while i < len(mids):
        best = None
        for g0 in G[i]:
            lo, hi, j = g0[0], g0[1], i + 1
            while j < len(mids):
                nx = [(max(lo, a), min(hi, b)) for a, b in G[j] if min(hi, b) - max(lo, a) >= 20]
                if not nx: break
                lo, hi = nx[0]; j += 1
            if j - i >= 3 and (best is None or j > best[0]): best = (j, lo, hi)
        if best:
            chains.append((i, best[0], best[1], best[2])); i = best[0]
        else:
            i += 1
    if not chains: return out
    drop = set(); add = []
    for i, j, gx0, gx1 in chains:
        Y0, Y1 = mids[i][0] - 2, max(o[1] for o in mids[i:j]) + 2
        SUB.append([int(Y0), int(Y1), int(gx0), int(gx1)])
        for o in mids[i:j]: drop.add(id(o))
        for x0, x1 in ((m0 - 4, gx0), (gx1, m1 + 4)):
            for a, b in rows_in(m, x0, x1, Y0, Y1):
                xs = np.flatnonzero(m[a:b, x0:x1].sum(0) > 0)
                if len(xs): add.append([a, b, x0 + int(xs[0]), x0 + int(xs[-1]) + 1])
    return [o for o in out if id(o) not in drop] + add

if __name__ == '__main__':
    import sys, json
    im, cols, its = items(sys.argv[1])
    print('cols', cols, 'items', len(its))

def debug(path, out):
    from PIL import ImageDraw
    im, cols, its = items(path)
    d = im.convert('RGB'); dr = ImageDraw.Draw(d)
    for i, (a, b, x0, x1) in enumerate(its):
        c = (220, 30, 30) if i % 2 else (30, 90, 220)
        dr.rectangle((x0, a, x1, b), outline=c, width=2)
        dr.text((x1 + 3, a), str(i + 1), fill=c)
    d.save(out)
    return its
