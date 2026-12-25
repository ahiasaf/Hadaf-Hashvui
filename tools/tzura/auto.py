# זיהוי אוטומטי: OCR לכל שורה → סוג (g/r/t/x) ומילת הסוף, לפי התאמה לטקסט הנכון.
# הפלט: labels/<עמוד>.auto.txt באותו פורמט של התוויות הידניות, ודוח שורות חשודות.
import os, sys, json, re, subprocess
import numpy as np
from PIL import Image
import tz, hb

CONF = {('ה','ס'),('ב','כ'),('א','6'),('ם','ס'),('ש','ס'),('א','ס'),('ר','כ'),('ח','ס'),('ר','ל'),('ש','ט'),('ל','('),('א','5'),('ת','פ'),('נ','ג'),('ש','ק'),('א','ל'),('ב','נ'),('ד','ל'),('א','פ'),('מ','ע'),('ט','ע'),('ל','6'),('ת','ס'),('ח','פ'),('ח','ק'),('ב','3'),('א','0'),('צ','פ'),('ש','ע'),('ש','ם')}

def wed(a, b):
    p = [float(j) for j in range(len(b) + 1)]
    for i, ca in enumerate(a, 1):
        c = [float(i)]
        for j, cb in enumerate(b, 1):
            s = 0 if ca == cb else (0.25 if (ca, cb) in CONF else 1)
            c.append(min(p[j] + 1, c[j - 1] + 1, p[j - 1] + s))
        p = c
    return p[-1]

def substr_cost(o, T):
    """מרחק הקטע הדומה ביותר ב-T למחרוזת o (Sellers), מנורמל לאורך o."""
    if not o: return 1.0
    n = len(T)
    prev = np.arange(len(o) + 1, dtype=float)
    best = 1e9
    # עמודות = T; שורות = o. קצה חופשי בתחילת ובסוף T.
    D = np.zeros(len(o) + 1); D[:] = np.arange(len(o) + 1)
    for j in range(n):
        tj = T[j]; new = np.empty_like(D); new[0] = 0
        for i in range(1, len(o) + 1):
            oi = o[i - 1]
            s = 0 if oi == tj else (0.25 if (tj, oi) in CONF else 1)
            new[i] = min(D[i] + 1, new[i - 1] + 1, D[i - 1] + s)
        D = new
        if D[-1] < best: best = D[-1]
    return best / len(o)

def letters(s): return re.sub(r'[^א-ת0-9()<]', '', s or '')
def ocr_words(s): return [w for w in re.sub(r'[^א-ת0-9()< ]', '', s or '').split() if w]

def run_ocr(mas, daf, amud, its):
    d = os.path.join(tz.OUT, tz.key(mas, daf, amud)); f = d + '/ocr.json'
    if os.path.exists(f):
        o = json.load(open(f))
        if len(o) == len(its): return o
    im = Image.open(tz.scan_path(mas, daf, amud)).convert('L'); out = []
    for a, b, x0, x1 in its:
        c = im.crop((max(0, x0 - 6), a - 8, x1 + 6, b + 7)); c = c.resize((c.width * 3, c.height * 3), Image.LANCZOS)
        c.save('/tmp/tz-ocr-line.png')
        out.append(subprocess.run(['tesseract', '/tmp/tz-ocr-line.png', '-', '-l', 'heb', '--psm', '7'], capture_output=True, text=True).stdout.strip())
    json.dump(out, open(f, 'w'), ensure_ascii=False)
    return out

def classify(mas, daf, amud, G, ocr, streams):
    """סוג לכל פריט. מיקום קובע כשהוא חד-משמעי; אחרת — התאמת ה-OCR לטקסטים."""
    (l0, l1), (m0, m1), (r0, r1) = G['cols']; its = G['items']
    sideL, sideR = ('t', 'r') if amud == 'a' else ('r', 't')
    txt = {k: letters(''.join(tz.norm(w) for w, _, _ in pre[-80:] + cur + nxt[:40])) for k, (pre, cur, nxt) in streams.items()}
    gwords = set(tz.norm(w) for w, _, _ in sum(streams['g'], []))
    nextfirst = {k: tz.norm(streams[k][2][0][0]) if streams[k][2] else '' for k in streams}
    typ, why = [], []
    # טור הגמרא שהתפצל (geom.subcols, מגילה טו:): חצי אחד גמרא וחצי פירוש. החצי עם יותר מילים מהגמרא הוא הגמרא,
    # כל פריטיו גמרא; בחצי השני — רק פירוש, גם כשהוא מצטט את לשון הגמרא ("זה הדן דין אמת לאמתו. נראה").
    def ghits(n):
        ow = [tz.norm(w) for w in ocr_words(ocr[n]) if len(tz.norm(w)) >= 3]
        return sum(1 for w in ow if w in gwords) / max(1, len(ow))
    subg, subc = set(), set()
    for Y0, Y1, gx0, gx1 in G.get('sub', []):
        inside = [n for n, (a, b, x0, x1) in enumerate(its) if a >= Y0 - 4 and b <= Y1 + 4 and x0 >= m0 - 12 and x1 <= m1 + 12]
        halves = [[n for n in inside if its[n][3] <= gx0 + 4], [n for n in inside if its[n][2] >= gx1 - 4]]
        if not halves[0] or not halves[1]: continue
        sc = [sum(ghits(n) for n in h) / len(h) for h in halves]
        gi = 0 if sc[0] >= sc[1] else 1
        subg.update(halves[gi]); subc.update(halves[1 - gi])
    for n, (a, b, x0, x1) in enumerate(its):
        if n in subg:
            typ.append('g'); why.append('טור גמרא מפוצל'); continue
        ow = [tz.norm(w) for w in ocr_words(ocr[n])]
        inL, inR, inM = x1 <= l1 + 12, x0 >= r0 - 12, x0 >= m0 - 12 and x1 <= m1 + 12
        # מילת קשר: מילה אחת קצרה = המילה הראשונה של העמוד הבא, ואין מתחתיה דבר באותו רוחב
        H = G['size'][1]
        # ההשוואה גם מול הקריאה עם הספרות: Tesseract קורא א כ-6, ו-norm מוחק את הספרה (תענית י:, "אסור" נקרא "6סוכ")
        raw = re.sub(r'[^א-ת0-9]', '', ocr[n] or '')
        if x1 - x0 < 170 and a > H * 0.5 and len(ow) == 1 and any(nextfirst[k] and min(wed(nextfirst[k], ow[0]), wed(nextfirst[k], raw)) <= 1 for k in 'grt'):
            typ.append('x'); why.append('מילת קשר'); continue
        hits = sum(1 for w in ow if len(w) >= 3 and w in gwords) / max(1, len([w for w in ow if len(w) >= 3]))
        if n in subc: cand = [sideL, sideR]
        elif inL and not inM: cand = [sideL, 'g']
        elif inR and not inM: cand = [sideR, 'g']
        elif inM: cand = ['g', sideL, sideR]
        else: cand = ['g', 'r', 't']
        # גמרא: ה-OCR מדויק — רוב המילים נמצאות כלשונן
        if 'g' in cand and hits >= 0.5 and len(ow) >= 2:
            if inM:
                typ.append('g'); why.append('%.0f%% מילים בגמרא' % (hits * 100)); continue
            # בטור צד — גמרא רק אם היא מתאימה הרבה יותר מהפירוש
            o = letters(ocr[n])[-30:]
            cg = substr_cost(o, txt['g']); cs_ = min(substr_cost(o, txt[c]) for c in cand if c != 'g')
            # שורה שחוצה את טור הגמרא ובגובה של אותיות גמרא — גמרא גם כשרש"י מצטט אותה
            crosses = x0 < m0 + 20 and x1 > m1 - 20
            if cg < 0.5 * cs_ or (crosses and b - a >= 18 and cg <= cs_ + 0.05):
                typ.append('g'); why.append('גמרא %.2f מול %.2f' % (cg, cs_)); continue
        side = [c for c in cand if c != 'g']
        if len(side) == 1:
            typ.append(side[0]); why.append('מיקום'); continue
        o = letters(ocr[n])[-30:]
        cs = {k: substr_cost(o, txt[k]) for k in side}
        k = min(cs, key=cs.get); typ.append(k); why.append('התאמה %s' % ' '.join('%s=%.2f' % kv for kv in cs.items()))
    # פירוש אחר בתחתית: אחרי סוף רש"י ותוספות, עם רווח גדול — x
    # פירושים אחרים מתחת לדף: אות קטנה (גובה שורה עד 14) ב-10% התחתונים
    # וגם: אות קטנה מתחת לשורה הגבוהה האחרונה של הדף (מגילה יא: — תורה אור והגהות מעל ל-90%)
    low = max([b for a, b, x0, x1 in its if b - a >= 17] or [G['size'][1]])
    for n, (a, b, x0, x1) in enumerate(its):
        if b - a <= 14 and (a > G['size'][1] * 0.9 or a > low) and typ[n] != 'x': typ[n] = 'x'; why[n] = 'מתחת לדף'
    return typ, why

def hb_lines(HBL, kk):
    L = HBL.get(kk) or []
    if L and len(L[-1]) == 1: L = L[:-1]      # מילת הקשר בסוף — לא שורה
    return L

def drop_catch(L, nxt, word=lambda l: l[0][0]):
    """מילת הקשר: בדפוס, השורה האחרונה של העמוד היא מילה אחת שחוזרת בראש העמוד הבא.
    ב-HebrewBooks היא נשמרת כשורה. מזהים אותה לפי זהות למילה הראשונה של העמוד הבא, לא לפי ספירת שורות,
    כדי שפיצול שורה בסריקה לא "יבלע" אותה (מגילה יא. 20.12: 51 מול 51, השורות זזו)."""
    if L and nxt and tz.norm(word(L[-1])) and tz.norm(word(L[-1])) == tz.norm(nxt[0][0]): return L[:-1]
    return L

def width_bad(L, boxes):
    """בדיקה שהזיווג שורה-לתיבה סביר: כמה אותיות יש בשורה ביחס לרוחב התיבה שקיבלה.
    שורה שנדחסה לתיבה צרה (חצי שורה שהסריקה פיצלה) יוצאת צפופה פי 1.6 ומעלה מהחציון; בדפים תקינים עד 1.35."""
    D = [sum(len(tz.norm(w[0])) for w in l) / max(1.0, b[3] - b[2]) for l, b in zip(L, boxes)]
    m = sorted(D)[len(D) // 2] if D else 0
    return [i + 1 for i, x in enumerate(D) if m and x / m > 1.6]

def rematch(typ, why, ocr, HBL, G, force=False):
    """רש"י ותוספות לפי הטקסט של HebrewBooks, לא לפי הצד.
    כשהפירוש הקצר תופס רק תיבה, השני ממלא את שני הצדדים (מגילה י:) — ואז "צד ימין = תוספות" שגוי.
    מופעל רק כשמספר השורות לפי הצד אינו תואם ל-HebrewBooks. כל שורת צד מותאמת לשורת דפוס אחת
    (הזולה ביותר קודם); מחזיר את מקום השורה בדפוס, כדי שהסדר יהיה טור אחרי טור."""
    Ls = {kk: hb_lines(HBL, kk) for kk in 'rt'}
    if not Ls['r'] and not Ls['t']: return {}   # בלי תוספות בכלל (מגילה יא:) — רש"י בשני הצדדים
    side = [n for n, t in enumerate(typ) if t in 'rt']
    if not force and all(typ.count(kk) == len(Ls[kk]) for kk in 'rt'): return {}
    # שורה שה-OCR קרא כמה פריטים באותו גובה ובאותו טור (מגילה יא. — שלוש מילים מרווחות) — פריט אחד:
    # הרחב נשאר עם תיבה שמקיפה את כולם, והשאר 'x'
    its = G['items']
    for n in list(side):
        if typ[n] == 'x': continue
        a, b, x0, x1 = its[n]
        for m in side:
            if m == n or typ[m] == 'x': continue
            a2, b2, y0, y1 = its[m]
            if min(b, b2) - max(a, a2) < 0.6 * min(b - a, b2 - a2): continue
            if abs((x0 + x1) / 2.0 - (y0 + y1) / 2.0) > 420: continue      # טור אחר
            if max(x1, y1) - min(x0, y0) > 420: continue
            its[n] = [min(a, a2), max(b, b2), min(x0, y0), max(x1, y1)]; a, b, x0, x1 = its[n]
            ocr[n] = ocr[m] + ' ' + ocr[n] if y0 > x0 else ocr[n] + ' ' + ocr[m]   # מימין לשמאל
            typ[m] = 'x'; why[m] = 'חלק משורה %d' % (n + 1)
    side = [n for n in side if typ[n] != 'x']
    lines = [(kk, i, letters(''.join(tz.norm(w) for w, _ in L))) for kk in 'rt' for i, L in enumerate(Ls[kk])]
    C = []
    for n in side:
        ol = letters(ocr[n])
        for j, (kk, i, tx) in enumerate(lines): C.append((wed(tx, ol) / max(len(tx), len(ol), 1), n, j))
    C.sort(); un, uj, asg = set(), set(), {}
    for c, n, j in C:
        if n in un or j in uj: continue
        asg[n] = j; un.add(n); uj.add(j)
    if len(asg) != len(side) or len(uj) != len(lines): return {}   # לא כל שורה מצאה בן זוג — נשארים עם הצד
    out = {}
    for n, j in asg.items():
        kk, i, _ = lines[j]
        if typ[n] != kk: why[n] = 'לפי HebrewBooks'
        typ[n] = kk; out[n] = i
    return out

def merge_g(typ, why, ocr, G):
    """שורת גמרא אחת שהסריקה פיצלה לשני פריטים באותו גובה (מגילה יא., "ומשה הן בצדקן... ודוד הוא הקטן":
    רווח רחב ליד מספר ההערה באמצע השורה). בלי האיחוד שתי חצאי השורה קיבלו שתי שורות דפוס, וכל השורות
    שאחריה זזו שורה אחת למעלה עד מילת הקשר בתחתית. פריט אחד עם תיבה שמקיפה את שניהם; השני 'x'."""
    its = G['items']
    for n in range(len(typ)):
        if typ[n] != 'g': continue
        for m in range(len(typ)):
            if m == n or typ[m] != 'g': continue
            a, b, x0, x1 = its[n]; a2, b2, y0, y1 = its[m]
            if min(b, b2) - max(a, a2) < 0.6 * min(b - a, b2 - a2): continue     # לא באותו גובה
            if max(x0, y0) - min(x1, y1) > 60: continue                          # רווח גדול מדי — טור אחר
            its[n] = [min(a, a2), max(b, b2), min(x0, y0), max(x1, y1)]
            ocr[n] = ocr[n] + ' ' + ocr[m] if x0 > y0 else ocr[m] + ' ' + ocr[n]   # מימין לשמאל
            typ[m] = 'x'; why[m] = 'חלק משורה %d' % (n + 1)

def dp(ocrs, widths, pre, cur, nxt, W=3.0, counts=None):
    """חלוקה לשורות לפי OCR: מיקום תחילה חופשי סביב תחילת העמוד."""
    S = pre + cur + nxt; N = [tz.norm(w) for w, _, _ in S]
    L = [len(x) + 1 for x in N]; cum = [0]
    for x in L: cum.append(cum[-1] + x)
    rate = (cum[len(pre) + len(cur)] - cum[len(pre)]) / sum(widths)
    ow0 = ocr_words(ocrs[0]) if ocrs else []
    lead = bool(ow0) and len(ow0[0]) == 1          # תו בודד בתחילת השורה: מילה קצרה שנקראה רע, או סימן הערה
    fw = [w for w in ow0 if len(w) > 1][:3]
    first = ''.join(fw)
    if counts: fw, first, lead = [], '', False      # HebrewBooks: אין מילות פתיחה, יש מספר מילים
    prev = {}
    for p0 in range(max(0, len(pre) - 50), min(len(S), len(pre) + 50)):
        tt = ''.join(N[p0:p0 + len(fw)])
        c0 = 2 * W * wed(tt, first) / max(1, len(first)) if first else 0.0
        if lead and len(N[p0]) <= 2:   # אולי ה-OCR הפך את המילה הקצרה הראשונה לתו אחד
            c0 = min(c0, 2 * W * wed(''.join(N[p0 + 1:p0 + 1 + len(fw)]), first) / max(1, len(first)))
        c0 += 0.3 * abs(p0 - len(pre))
        prev[p0 - 1] = (c0, None)
    prev = dict(sorted(prev.items(), key=lambda kv: kv[1][0])[:30])
    back = [None]
    for i, o in enumerate(ocrs):
        ow = ocr_words(o); tail = ''.join(ow[-2:]) if ow else ''
        cur_ = {}
        for pe, (cost, _) in prev.items():
            for j in range(pe + 1, min(len(S), pe + 45)):
                if counts:
                    nw = j - pe; lc = 0.0 if nw == counts[i] else 0.5 + 0.3 * abs(nw - counts[i])
                    if abs(nw - counts[i]) > 4: continue
                else:
                    ch = cum[j + 1] - cum[pe + 1]; exp = widths[i] * rate
                    lc = ((ch - exp) / max(exp, 8)) ** 2
                    if lc > 1.5: continue
                tt = (N[j - 1] if j > 0 else '') + N[j]
                c = cost + lc + W * wed(tt, tail) / max(len(tt), 1)
                if j not in cur_ or c < cur_[j][0]: cur_[j] = (c, pe)
        cur_ = dict(sorted(cur_.items(), key=lambda kv: kv[1][0])[:40])
        back.append(cur_); prev = cur_
    endpos = len(pre) + len(cur) - 1
    jl = min(prev, key=lambda j: prev[j][0] + 3 * abs(j - endpos))
    total = prev[jl][0] + 3 * abs(jl - endpos)
    seq = [jl]
    for i in range(len(ocrs), 1, -1): seq.append(back[i][seq[-1]][1])
    seq = seq[::-1]
    p0 = back[1][seq[0]][1] + 1
    return S, p0, seq, total

def auto(mas, daf, amud):
    k = tz.key(mas, daf, amud); d = os.path.join(tz.OUT, k)
    if not os.path.exists(d + '/geom.json'): tz.prep(mas, daf, amud)
    G = json.load(open(d + '/geom.json'))
    ocr = run_ocr(mas, daf, amud, G['items'])
    g, r, t = tz.texts(mas); i = tz.idx(daf, amud)
    streams = {kk: tz.stream(kk, data, i) for kk, data in (('g', g), ('r', r), ('t', t))}
    typ, why = classify(mas, daf, amud, G, ocr, streams)
    merge_g(typ, why, ocr, G)
    fixes = {}; drops = {}
    ff = os.path.join(tz.LABELS, k + '.fix.txt')
    if os.path.exists(ff):
        for l in open(ff, encoding='utf-8'):
            p_ = l.split()
            if len(p_) >= 2 and p_[0].isdigit(): fixes[int(p_[0]) - 1] = [x for x in p_[1:] if x.startswith('@')]
            if len(p_) == 3 and p_[0] == 'drop': drops.setdefault(p_[1], []).append(p_[2])
            # סוג שנקבע ביד (מגילה יז., 25.12): `<מספר פריט> =g` — כשהסיווג טועה בשורה שאין לה מקבילה בטקסט
            # (כותרת "הדרן עלך" באמצע העמוד, שורה ליד מילת פתיחה גדולה של משנה)
            if len(p_) == 2 and p_[0].isdigit() and p_[1] in ('=g', '=r', '=t', '=x') and int(p_[0]) <= len(typ):
                typ[int(p_[0]) - 1] = p_[1][1]; why[int(p_[0]) - 1] = 'סוג ביד'
    streams = {kk: tz.stream(kk, data, i, drops.get(kk, ())) for kk, data in (('g', g), ('r', r), ('t', t))}
    HBE, SRC, HBL = {}, {}, None
    hp = hb.ends_path(mas, tz.gnum(daf), amud)
    if os.path.exists(hp):
        e = json.load(open(hp))
        HBE = {kk: e[kk] for kk in ('g', 'r') if e.get(kk)}
        HBL = e.get('L') if os.environ.get('TZ_HBTEXT', '1') == '1' else None
    hbord = rematch(typ, why, ocr, HBL, G) if HBL else {}
    # מספר השורות תואם, אבל לפי סדר הגובה השורות לא נכנסות לתיבות (מגילה טו:, 25.12: רש"י ממלא את שני הצדדים
    # ועוד שתי פסקאות רחבות למעלה, ובדפוס הוא קורא טור אחרי טור). אז — התאמה לפי HebrewBooks בכל זאת.
    if HBL and not hbord:
        for kk in 'rt':
            L = hb_lines(HBL, kk); sel = [n for n in range(len(typ)) if typ[n] == kk]
            if L and len(L) == len(sel) and width_bad(L, [G['items'][n] for n in sel]):
                hbord = rematch(typ, why, ocr, HBL, G, force=True); break
    ends = [None] * len(typ); starts = {}; flags = []
    res = {'mas': mas, 'daf': daf, 'amud': amud, 'size': G['size'], 'cols': G['cols'], 'auto': True}
    for kk in 'grt':
        sel = [n for n in range(len(typ)) if typ[n] == kk]
        if not sel: continue
        if hbord: sel.sort(key=lambda n: hbord.get(n, 0))   # הסדר בדפוס: טור אחרי טור, לא שורה אחרי שורה
        pre, cur, nxt = streams[kk]
        widths = [G['items'][n][3] - G['items'][n][2] for n in sel]
        S0 = pre + cur + nxt; np_ = len(pre); nc = len(cur)
        for ii, n in enumerate(sel):
            for h in fixes.get(n, []):
                # הדיבור עובר לגבול דיבור כלשהו בסביבה — בוחרים את זה שה-OCR מתאים לו ביותר
                est = np_ + int(sum(widths[:ii]) / sum(widths) * nc)
                bounds = [j for j in range(1, len(S0)) if S0[j - 1][2] != S0[j][2] and abs(j - est) < 160]
                best = None
                for bnd in bounds:
                    S1, ok = tz.reorder(S0, h[1:], bnd)
                    if not ok: continue
                    c = dp([ocr[m] for m in sel], widths, S1[:np_], S1[np_:np_ + nc], S1[np_ + nc:])[3]
                    if best is None or c < best[0]: best = (c, S1)
                if best: S0 = best[1]
        pre, cur, nxt = S0[:np_], S0[np_:np_ + nc], S0[np_ + nc:]
        if HBL and HBL.get(kk):
            L = drop_catch(HBL[kk], nxt) if kk == 'g' else HBL[kk]
            if kk != 'g' and len(L) == len(sel) + 1 and len(L[-1]) == 1: L = L[:-1]   # מילת הקשר
            bad = width_bad(L, [G['items'][n] for n in sel]) if len(L) == len(sel) else []
            if bad: flags.append((0, kk, 'שורות', 'HebrewBooks: מספר השורות תואם, אבל שורות %s צפופות מדי לתיבה שלהן — לא משבץ לפי הספירה' % ','.join(map(str, bad)), ''))
            if len(L) == len(sel) and not bad:
                SRC[kk] = 'HB-טקסט'; starts[kk] = L[0][0][0]
                res[kk] = [{'w': L[m], 'box': G['items'][n]} for m, n in enumerate(sel)]
                for m, n in enumerate(sel): ends[n] = L[m][-1][0]
                continue
            if kk != 't': flags.append((0, kk, 'שורות', 'HebrewBooks: %d שורות, בסריקה %d — הטקסט מספריא' % (len(L), len(sel)), ''))
        oc = [ocr[n] for n in sel]; src = 'OCR'; cnt = None
        if kk in HBE:
            L = list(HBE[kk])
            # מילת הקשר בסוף (מילה אחת שהיא תחילת העמוד הבא) — לא שורה
            if kk == 'g': L = drop_catch(L, nxt, lambda e: e[1] if e[0] == 1 else '')
            elif len(L) == len(sel) + 1 and L[-1][0] == 1: L = L[:-1]
            if len(L) == len(sel):
                oc = [e[1] for e in L]; src = 'HB'; cnt = [e[0] for e in L]
            else:
                flags.append((0, kk, 'שורות', 'HebrewBooks: %d שורות, בסריקה %d — נשאר OCR' % (len(L), len(sel)), ''))
        SRC[kk] = src
        S, p0, seq, _ = dp(oc, widths, pre, cur, nxt, W=8.0 if src == 'HB' else 3.0, counts=cnt)
        starts[kk] = S[p0][0]; p = p0
        if p0 > len(pre): flags.append((0, kk, 'פתיחה', 'דילגתי על %d מילים בתחילת העמוד: %s' % (p0 - len(pre), ' '.join(w for w, _, _ in S[len(pre):p0])), ''))
        if p0 < len(pre): flags.append((0, kk, 'פתיחה', 'לקחתי %d מילים מסוף העמוד הקודם: %s' % (len(pre) - p0, ' '.join(w for w, _, _ in S[p0:len(pre)])), ''))
        end = seq[-1] + 1; ce = len(pre) + len(cur)
        if end < ce: flags.append((0, kk, 'סיום', 'נשארו %d מילים בסוף העמוד: %s' % (ce - end, ' '.join(w for w, _, _ in S[end:ce][:10])), ''))
        if end > ce: flags.append((0, kk, 'סיום', 'לקחתי %d מילים מהעמוד הבא: %s' % (end - ce, ' '.join(w for w, _, _ in S[ce:end])), ''))
        res[kk] = []
        for n, j in zip(sel, seq):
            ends[n] = S[j][0]
            res[kk].append({'w': [[w, b] for w, b, _ in S[p:j + 1]], 'box': G['items'][n]})
            # בדיקה: ה-OCR של השורה מול הטקסט ששובץ לה
            if SRC[kk] == 'HB':
                hw = [tz.norm(w) for w in oc[sel.index(n)].split() if tz.norm(w)]
                o = hw[-1] if hw else ''; tx = tz.norm(S[j][0])
                lim = 0.34
            else:
                o = letters(ocr[n]); tx = letters(''.join(tz.norm(w) for w, _, _ in S[p:j + 1]))
                lim = 0.25 if kk == 'g' else 0.55
            c = wed(tx, o) / max(len(tx), 1)
            if c > lim: flags.append((n + 1, kk, round(c, 2), ' '.join(w for w, _, _ in S[p:j + 1]), oc[sel.index(n)] if SRC[kk] == 'HB' else ocr[n]))
            p = j + 1
    lab = ['start %s %s' % (kk, w) for kk, w in starts.items()] + ['drop %s %s' % (kk, w) for kk, ws in drops.items() for w in ws]
    lab += ['%s %s%s' % (typ[n], ends[n] if ends[n] else (ocr_words(ocr[n]) or ['?'])[-1], ''.join(' ' + h for h in fixes.get(n, []))) for n in range(len(typ))]
    open(os.path.join(tz.LABELS, k + '.auto.txt'), 'w', encoding='utf-8').write('\n'.join(lab) + '\n')
    json.dump({'typ': typ, 'why': why, 'flags': flags, 'src': SRC}, open(d + '/auto.json', 'w'), ensure_ascii=False)
    json.dump(res, open(d + '/daf.json', 'w'), ensure_ascii=False)
    print(k, 'items', len(typ), ' '.join('%s %d' % (kk, typ.count(kk)) for kk in 'grtx'), '· מקור', ' '.join('%s=%s' % kv for kv in SRC.items()), '· חשודות', len(flags))
    for f in flags: print('  ', f)
    res_flags = flags
    return typ, flags

if __name__ == '__main__':
    auto(*sys.argv[1:4])
