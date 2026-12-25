# כלי צורת הדף: prep (גאומטריה + דפי קריאה) · build (חלוקה לשורות + בדיקה + JSON)
import sys, os, json, re, urllib.parse, urllib.request
import geom
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(HERE, 'out')
LABELS = os.path.join(HERE, 'labels')
MAS = {'taanit': ('Taanit', 'Seder Moed'), 'megila': ('Megillah', 'Seder Moed')}
HEB = 'אבגדהוזחטיכלמנסעפצקרשת'

def gnum(s):
    v = {'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ל':30,'מ':40,'נ':50,'ס':60,'ע':70,'פ':80,'צ':90,'ק':100}
    return sum(v[c] for c in s if c in v)

HEBN = [(400, 'ת'), (300, 'ש'), (200, 'ר'), (100, 'ק'), (90, 'צ'), (80, 'פ'), (70, 'ע'), (60, 'ס'), (50, 'נ'), (40, 'מ'), (30, 'ל'), (20, 'כ'), (10, 'י'), (9, 'ט'), (8, 'ח'), (7, 'ז'), (6, 'ו'), (5, 'ה'), (4, 'ד'), (3, 'ג'), (2, 'ב'), (1, 'א')]
def heb(n):
    s = ''
    for v, c in HEBN:
        while n >= v:
            if n in (15, 16): return s + ('טו' if n == 15 else 'טז')
            s += c; n -= v
    return s
def pages(mas, spec=None):
    """העמודים שיש להם סריקה. spec: 'ב-ל' או 'ט' או None (הכול)."""
    d = os.path.join(ROOT, 'daf', mas)
    have = sorted({(gnum(f.split('-')[0]), f.split('-')[1][0]) for f in os.listdir(d) if f.endswith('.webp')})
    if spec:
        a, _, b = spec.partition('-'); lo = gnum(a); hi = gnum(b) if b else lo
        have = [x for x in have if lo <= x[0] <= hi]
    return [(heb(n), am) for n, am in have]

def scan_path(mas, daf, amud): return os.path.join(ROOT, 'daf', mas, '%s-%s.webp' % (daf, amud))
def key(mas, daf, amud): return '%s_%s%s' % (mas, daf, amud)

# ---------- טקסטים מספריא (מאגר הייצוא הציבורי) ----------
BUCKET = 'https://storage.googleapis.com/sefaria-export/json/Talmud/Bavli/'
def fetch(url, path):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return json.load(open(path))
def texts(mas):
    en, seder = MAS[mas]; q = urllib.parse.quote
    c = os.path.join(OUT, 'cache', mas)
    g = fetch(BUCKET + q('%s/%s/Hebrew/Wikisource Talmud Bavli.json' % (seder, en)), c + '/g.json')
    r = fetch(BUCKET + q('Rishonim on Talmud/Rashi/%s/Rashi on %s/Hebrew/Vilna Edition.json' % (seder, en)), c + '/r.json')
    t = fetch(BUCKET + q('Rishonim on Talmud/Tosafot/%s/Tosafot on %s/Hebrew/Vilna Edition.json' % (seder, en)), c + '/t.json')
    return g, r, t

def idx(daf, amud): return 2 * (gnum(daf) - 1) + (0 if amud == 'a' else 1)

def clean(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\([^()]*\d[^()]*\)', '', s)                  # הפניות עם ספרות
    s = re.sub(r'\((?:[^()]{1,25}),\s*[^()]{1,8}\)', '', s)    # (דברים יד, כב)
    return re.sub(r'\s+', ' ', s).strip()

def stream(kind, data, i, drops=()):
    """רשימת (מילה, מודגש, עמוד) לעמוד i, עם זנב מהעמוד הקודם וראש מהבא.
    drops — מילות פתיחה של דיבורים שבדפוס מודפסים בעמוד הבא: יוצאים מהעמוד הזה לתחילת הבא."""
    def one(j):
        if j < 0 or j >= len(data['text']): return []
        sec = data['text'][j]; out = []
        flat = sec if kind == 'g' else [c for l in sec for c in l]
        seen = set()
        for ci, c in enumerate(flat):
            if not c: continue
            c = clean(c); cid = (j, ci)
            flat_c = c.replace(' – ', ' ')
            if c in seen or any(flat_c in s_ for s_ in seen if len(flat_c) > 25): continue   # דיבור כפול בספריא (גם בתוך הקודם) — פעם אחת
            seen.add(c); seen.add(flat_c)
            if kind == 'r' and ' – ' in c:
                d, b = c.split(' – ', 1); out += [(w, 1, cid) for w in (d + '.').split()] + [(w, 0, cid) for w in b.split()]
            elif kind == 't' and '. ' in c:
                d, b = c.split('. ', 1); out += [(w, 1, cid) for w in (d + '.').split()] + [(w, 0, cid) for w in b.split()]
            else: out += [(w, 0, cid) for w in c.split()]
        return out
    pre, cur, nxt = one(i - 1)[-60:], one(i), one(i + 1)[:60]
    for h in drops:
        h = norm(h)
        st = [j for j in range(len(cur)) if norm(cur[j][0]) == h and (j == 0 or cur[j - 1][2] != cur[j][2])]
        if not st: continue
        j0 = st[-1]; j1 = j0
        while j1 < len(cur) and cur[j1][2] == cur[j0][2]: j1 += 1
        block = cur[j0:j1]; cur = cur[:j0] + cur[j1:]; nxt = block + nxt
    return pre, cur, nxt

def norm(w):
    w = re.sub(r'[֑-ׇ]', '', w)
    return re.sub(r'[^א-ת]', '', w)

# ---------- prep ----------
def prep(mas, daf, amud):
    p = scan_path(mas, daf, amud)
    im, cols, its = geom.items(p)
    its = [o for o in its if o[1] - o[0] >= 12]
    (l0, l1), (m0, m1), (r0, r1) = cols
    side = {'L': 't', 'R': 'r'} if amud == 'a' else {'L': 'r', 'R': 't'}
    prop = []
    for a, b, x0, x1 in its:
        if x0 >= m0 - 12 and x1 <= m1 + 12: k = 'g'
        elif x1 <= l1 + 12: k = side['L']
        elif x0 >= r0 - 12: k = side['R']
        elif x0 < l1 and x1 > r0: k = side['R'] if amud == 'a' else side['L']   # רוחב מלא — לרוב רש"י
        elif x0 < l1: k = 'g' if b - a >= 18 else side['L']
        else: k = 'g' if b - a >= 18 else side['R']
        prop.append(k)
    d = os.path.join(OUT, key(mas, daf, amud)); os.makedirs(d, exist_ok=True)
    json.dump({'cols': cols, 'items': its, 'prop': prop, 'size': im.size, 'sub': geom.SUB}, open(d + '/geom.json', 'w'))
    # דפי קריאה: כל פריט בשורה משלו, ממוספר, עם הסוג המוצע
    font = ImageFont.load_default()
    per = 16; n = 0
    for s in range(0, len(its), per):
        part = list(enumerate(its))[s:s + per]
        crops = []
        for i, (a, b, x0, x1) in part:
            c = im.crop((x0 - 4, a - 6, x1 + 4, b + 5)); sc = min(2.0, 1300 / c.width)
            crops.append((i, c.resize((int(c.width * sc), int(c.height * sc)))))
        W = max(c.width for _, c in crops) + 70; H = sum(c.height + 12 for _, c in crops)
        sh = Image.new('L', (W, H), 255); dr = ImageDraw.Draw(sh); y = 0
        for i, c in crops:
            sh.paste(c, (W - c.width, y)); dr.text((4, y + c.height // 2 - 6), '%d %s' % (i + 1, prop[i]), fill=0, font=font)
            dr.line((0, y + c.height + 5, W, y + c.height + 5), fill=190); y += c.height + 12
        sh.save(d + '/sheet_%02d.png' % n); n += 1
    geom_dbg = im.convert('RGB'); dr = ImageDraw.Draw(geom_dbg)
    col = {'g': (200, 30, 30), 'r': (30, 80, 220), 't': (20, 150, 60)}
    for i, (a, b, x0, x1) in enumerate(its):
        dr.rectangle((x0, a, x1, b), outline=col[prop[i]], width=2); dr.text((x1 + 3, a), str(i + 1), fill=col[prop[i]])
    geom_dbg.resize((im.width // 2, im.height // 2)).save(d + '/types.png')
    print(key(mas, daf, amud), 'cols', cols, 'items', len(its), 'sheets', n)

# ---------- build ----------
def reorder(S, hint, p):
    """מעביר את הדיבור שמתחיל במילה hint אל תחילת הדיבור הבא אחרי מקום p."""
    h = norm(hint)
    starts = [j for j in range(len(S)) if norm(S[j][0]) == h and (j == 0 or S[j - 1][2] != S[j][2])]
    if not starts: return S, False
    j0 = min(starts, key=lambda j: abs(j - p)); cid = S[j0][2]; j1 = j0
    while j1 < len(S) and S[j1][2] == cid: j1 += 1
    block = S[j0:j1]; rest = S[:j0] + S[j1:]
    q = p if p <= j0 else p - (j1 - j0)
    bounds = [k for k in range(1, len(rest)) if rest[k - 1][2] != rest[k][2]]
    if bounds: q = min(bounds, key=lambda k: abs(k - q))
    return rest[:q] + block + rest[q:], True

def split(kind, labs, first, widths, pre, cur, nxt):
    """חלוקה לשורות: לכל שורה מילת הסוף שנקראה; בוחרים יחד, לכל השורות, את המופעים שאורכם הכי מתאים לרוחב השורה."""
    S = pre + cur + nxt
    N = [norm(w) for w, _, _ in S]
    f = norm(first)
    starts = [j for j in range(len(S)) if N[j] == f]
    if not starts: return None, ['לא נמצאה מילת הפתיחה ' + first], []
    p0 = min(starts, key=lambda j: abs(j - len(pre)))
    # רמזי סדר (@מילה) — הזזת דיבורים לפני ההתאמה
    notes = []
    for i, l in enumerate(labs):
        for h in [x[1:] for x in l[1:] if x.startswith('@')]:
            # מקום משוער: לפי חלק הרוחב שעבר
            frac = sum(widths[:i]) / sum(widths)
            p = p0 + int(frac * (len(cur)))
            S2, ok = reorder(S, h, p)
            if ok: S = S2; notes.append('שורה %d: הדיבור "%s" הוזז לפי הדפוס' % (i + 1, h))
            else: notes.append('שורה %d: לא נמצא דיבור שמתחיל ב"%s"' % (i + 1, h))
    N = [norm(w) for w, _, _ in S]
    ends = [[x for x in l[1:] if not x.startswith('@')][-1] for l in labs]
    L = [len(N[j]) + 1 for j in range(len(S))]
    cum = [0]
    for x in L: cum.append(cum[-1] + x)
    total = cum[len(pre) + len(cur)] - cum[p0]
    rate = total / sum(widths)                     # אותיות לפיקסל
    INF = float('inf')
    # dp: מצב = מיקום סוף שורה
    prev = {p0 - 1: (0.0, None)}
    back = []
    for i, e in enumerate(ends):
        ne = norm(e); cur_ = {}
        for pe, (cost, _) in prev.items():
            for j in range(pe + 1, min(len(S), pe + 45)):
                if N[j] != ne: continue
                ch = cum[j + 1] - cum[pe + 1]; exp = widths[i] * rate
                c = cost + ((ch - exp) / max(exp, 8)) ** 2
                if j not in cur_ or c < cur_[j][0]: cur_[j] = (c, pe)
        if not cur_:
            return None, ['שורה %d: לא נמצא "%s" — אולי סדר הדיבורים שונה מהדפוס, או קריאה שגויה' % (i + 1, e)], notes
        back.append(cur_); prev = cur_
    endpos = len(pre) + len(cur) - 1
    jl = min(prev, key=lambda j: prev[j][0] + 3 * abs(j - endpos))
    seq = [jl]
    for i in range(len(ends) - 1, 0, -1):
        seq.append(back[i][seq[-1]][1])
    seq.reverse()
    lines, errs = [], []; p = p0
    for i, j in enumerate(seq):
        ln = S[p:j + 1]; ch = cum[j + 1] - cum[p]; exp = widths[i] * rate
        if abs(ch - exp) > max(12, 0.35 * exp):
            errs.append('שורה %d: %d אותיות, צפוי כ-%d — לבדוק' % (i + 1, ch, exp))
        lines.append(ln); p = j + 1
    left = len(pre) + len(cur) - p
    if left > 0: errs.append('נשארו %d מילים מהעמוד שלא שובצו: %s' % (left, ' '.join(w for w, _, _ in S[p:p + 8])))
    if left < 0: notes.append('%d מילים מתחילת העמוד הבא (בדפוס הן בסוף העמוד הזה)' % (-left))
    if p0 < len(pre): notes.append('%d מילים מסוף העמוד הקודם (בדפוס הן בתחילת העמוד הזה)' % (len(pre) - p0))
    return lines, errs, notes

def build(mas, daf, amud):
    d = os.path.join(OUT, key(mas, daf, amud))
    if not os.path.exists(d + '/geom.json'): prep(mas, daf, amud)
    G = json.load(open(d + '/geom.json'))
    lf = os.path.join(LABELS, key(mas, daf, amud) + '.txt')
    if not os.path.exists(lf): lf = lf[:-4] + '.auto.txt'
    lab = [l.split() for l in open(lf, encoding='utf-8') if l.strip() and not l.startswith('#')]
    head = {l[1]: l[2] for l in lab if l[0] == 'start'}
    drops = {}
    for l in lab:
        if l[0] == 'drop': drops.setdefault(l[1], []).append(l[2])
    lab = [l for l in lab if l[0] not in ('start', 'drop')]
    skip = [n for n, l in enumerate(lab) if l[0] == 'x']     # מילת קשר (תחילת העמוד הבא) — לא שורה
    assert len(lab) == len(G['items']), 'מספר התוויות (%d) שונה ממספר הפריטים (%d)' % (len(lab), len(G['items']))
    g, r, t = texts(mas); i = idx(daf, amud)
    res = {'mas': mas, 'daf': daf, 'amud': amud, 'size': G['size'], 'cols': G['cols']}
    report = []
    for kind, data in (('g', g), ('r', r), ('t', t)):
        sel = [(n, l) for n, l in enumerate(lab) if l[0] == kind]
        if not sel: continue
        widths = [G['items'][n][3] - G['items'][n][2] for n, _ in sel]
        pre, cur, nxt = stream(kind, data, i, drops.get(kind, ()))
        lines, errs, notes = split(kind, [l for _, l in sel], head.get(kind, ''), widths, pre, cur, nxt)
        report += ['%s: שגיאה — %s' % (kind, e) for e in errs] + ['%s: הערה — %s' % (kind, e) for e in notes]
        res[kind] = [{'w': [[w, b] for w, b, _ in ln], 'box': G['items'][n]} for (n, _), ln in zip(sel, lines or [])]
    json.dump(res, open(d + '/daf.json', 'w'), ensure_ascii=False)
    print(key(mas, daf, amud), ' · '.join('%s %d' % (k, len(res.get(k, []))) for k in 'grt'))
    print('\n'.join(report) if report else 'אין שגיאות')
    open(d + '/report.txt', 'w').write('\n'.join(report) + '\n')
    return res, report

if __name__ == '__main__':
    cmd, mas, daf, amud = sys.argv[1:5]
    {'prep': prep, 'build': build}[cmd](mas, daf, amud)
