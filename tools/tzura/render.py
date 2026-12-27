# בונה עמוד תצוגה מ-out/<עמוד>/daf.json (אחד או כמה עמודים)
import json, base64, html, re, sys, os
from PIL import Image
import tz
HERE = os.path.dirname(os.path.abspath(__file__))
def heb(x):
    x = re.sub(r'(?<=[א-ת])"(?=[א-ת])', '״', x)
    return re.sub(r"(?<=[א-ת])'", '׳', x)
def word(w, b, c=''):
    # c: סימון לפי הדפוס (marks) — מחלקה על ה-<b>, והעיצוב ב-tpl.html
    if c: return '<b class="%s"><i>%s</i></b>' % (c, html.escape(heb(w)))
    return ('<b><i>%s</i></b>' if b else '<i>%s</i>') % html.escape(heb(w))
# הבליטות הקבועות של דפוס וילנא (אחיאסף, 23.12: "זה לא כל דף בפני עצמו"). נמדד בסריקות של כל 46 העמודים הבנויים:
# * מתני׳/גמ׳ שפותחות משנה או גמרא — אותיות מרובעות גבוהות פי 1.39 מאותיות הגמרא (25.7 מול 18.4 נקודות), קו 3 מול 2.
# * תוספות — המילה הראשונה של כל דיבור המתחיל: אותיות מרובעות גבוהות פי 1.45 מאותיות התוספות (22.3 מול 15.3),
#   קו 3.1 מול 2.1 — כלומר פי 1.21 מאותיות הגמרא, וקטנות מעט ממתני׳/גמ׳. שאר הדיבור — אותיות מרובעות רגילות
#   (14.0 נקודות, קו 2.2), לא כתב רש"י. רש"י — הדיבור בכתב רש"י מודגש, כמו שהיה (נמדד: קו 3.0, אותו גובה).
HM = ("מתני'", "גמ'")
def _hm(w): return w.replace('׳', "'") in HM
def _prev_page(mas, daf, amud):
    if amud == 'b': return daf, 'a'
    n = tz.gnum(daf) - 1
    return (tz.heb(n), 'b') if n > 0 else (None, None)
def marks(d):
    """{(סוג, שורה, מילה): מחלקה}. hm — מתני׳/גמ׳ בגמרא; t1 — מילה ראשונה בדיבור של תוספות; t2 — שאר הדיבור.
    לפי המילים כמו בדפוס (לפני הפיסוק), כדי שגם בתמונה המפוסקת יסומנו אותן מילים."""
    m = {}
    ws = [(i, j, w) for i, ln in enumerate(d.get('g', [])) for j, (w, b) in enumerate(ln['w'])]
    for n, (i, j, w) in enumerate(ws):
        if not _hm(w): continue
        # גמ׳ — תמיד הכותרת (הגמרא עצמה אומרת "גמרא"). מתני׳ — רק כשהיא פותחת משנה: אחרי סוף קטע (נקודתיים),
        # אחרי "הדרן עלך...", או בראש העמוד כשהעמוד הקודם נגמר כך / אין עמוד קודם. "מסדר מתני׳", "מני מתני׳" — לא.
        before = [x[2] for x in ws[max(0, n - 6):n]]
        if n == 0:
            pd, pa = _prev_page(d['mas'], d['daf'], d['amud'])
            pf = os.path.join(HERE, 'build', d['mas'], '%s_%s%s.json' % (d['mas'], pd, pa)) if pd else ''
            if pf and os.path.exists(pf):
                pg = json.load(open(pf)).get('g', [])
                before = [w_ for ln in pg[-2:] for w_, _ in ln['w']][-6:]
            else: before = None
        start = before is None or not before or before[-1].endswith(':') or 'הדרן' in before
        if w.replace('׳', "'") == "גמ'" or start: m[('g', i, j)] = 'hm'
    prev = 0
    for i, ln in enumerate(d.get('t', [])):
        for j, (w, b) in enumerate(ln['w']):
            if b: m[('t', i, j)] = 't2' if prev else 't1'
            prev = b
    return m
def lines_html(L, col):
    """שורה קצרה (סוף דיבור/סוגיה) — ממלאים את השאר במרווח שקוף ברוחב שבדפוס, כדי שלא תימתח."""
    out = []
    cw = col[1] - col[0]
    for ln in L:
        a, b, x0, x1 = ln['box']
        body = ' '.join(word(w_, b_) for w_, b_ in ln['w'])
        w = x1 - x0
        if w < 0.85 * cw and x1 - x0 < cw:
            free = max(0, cw - w) * 0.9
            fl = lambda px: '<span class="fl" style="width:calc(var(--k) * %dpx)"></span>' % px
            if x0 <= col[0] + 15 and x1 < col[1] - 15: body = fl(free) + ' ' + body          # צמוד לשמאל
            elif x1 >= col[1] - 15 and x0 > col[0] + 15: body = body + ' ' + fl(free)        # צמוד לימין
            else: body = fl(free / 2) + ' ' + body + ' ' + fl(free / 2)                       # במרכז
        out.append('<span class="L">%s</span>' % body)
    return '<br>'.join(out) + '<br>'
def one(key):
    f = os.path.join(HERE, 'build', key.split('_')[0], key + '.json')
    if not os.path.exists(f): f = os.path.join(tz.OUT, key, 'daf.json')
    d = json.load(open(f))
    mk = marks(d)
    # הגרסה המפוסקת (TZ_VAR=pisuk, pisuk.py): אותן מילים ואותן שורות, עם סימני הפיסוק
    pf = os.path.join(HERE, 'build', key.split('_')[0], key + '.pisuk.json')
    if os.environ.get('TZ_VAR') == 'pisuk' and os.path.exists(pf):
        for ln, ws in zip(d['g'], json.load(open(pf))):
            for w, t in zip(ln['w'], ws): w[0] = t
    (l0, l1), (m0, m1), (r0, r1) = d['cols']; X0, X1 = l0, r1
    inner, outer = ('r', 't')
    side = {'r': (r0, r1) if d['amud'] == 'a' else (l0, l1), 't': (l0, l1) if d['amud'] == 'a' else (r0, r1)}
    # בעמוד שהגמרא בראשו רחבה על שני טורים (מגילה טז., מעט תוספות) אין שורה רק בטור האמצעי
    gtop = max((ln['box'][0] for ln in d['g'] if ln['box'][2] >= m0 - 12 and ln['box'][3] <= m1 + 12), default=None)
    Y0 = min(ln['box'][0] for k in 'grt' for ln in d.get(k, [])) - 10
    import statistics
    def grid(L, p):
        """רשת לכל רצף בנפרד: רווח שאינו כפולה שלמה של המרווח (כותרת "הדרן עלך" ופתיחת משנה באמצע העמוד,
        מגילה כא.) פותח רשת חדשה. סף 0.2 (כותרת "הדרן עלך" בשתי שורות בתוספות, מגילה כה:). רשת אחת על שני הצדדים הזיזה חצי מהשורות ב-12 עד 17 נקודות (27.12)."""
        if not L or not p: return [l['box'][1] for l in L]
        ys = grid1(L, p)
        b = [l['box'][1] for l in L]
        # רק כשהרשת האחת מזיזה שורה יותר מבדיקת העימוד (layout, 12 נקודות) — עמוד תקין נשאר כמו שהיה
        if max(abs(y - x) for y, x in zip(ys, b)) <= 12: return ys
        cut = [0] + [i for i in range(1, len(b)) if b[i] - b[i - 1] > p / 2 and
                     abs((b[i] - b[i - 1]) / p - round((b[i] - b[i - 1]) / p)) > 0.2] + [len(b)]
        if len(cut) == 2: return ys
        return [y for s, e in zip(cut, cut[1:]) for y in grid1(L[s:e], p)]
    def grid1(L, p):
        """מקום אחיד לכל שורה: נקודת הרשת הקרובה, במרווח p. השורה בסריקה זזה פיקסל-שניים לפי האותיות היורדות."""
        if not L or not p: return [l['box'][1] for l in L]
        b = [l['box'][1] for l in L]; a0 = b[0]
        # מקום ברשת לפי ההפרש מהשורה הקודמת (שגיאה קטנה במרווח לא מצטברת); קפיצה אחורה (טור חדש) — לפי המרחק מהראשונה
        k = [0]
        for x0_, x in zip(b, b[1:]):
            k.append(k[-1] + max(1, round((x - x0_) / p)) if x - x0_ > p / 2 else round((x - a0) / p))
        # המרווח האמיתי של הרצף הזה (קו ישר דרך המקומות). מרווח ממוצע של רש"י ותוספות יחד שקטן מעט מהאמיתי
        # מצטבר לאורך הטור, ושתי שורות נופלות לאותו מקום (תענית י., "מעדן להשקות" על "הגשמים תחילה")
        if len(set(k)) >= 5:
            mk, mb = statistics.mean(k), statistics.mean(b)
            p = sum((kk - mk) * (x - mb) for kk, x in zip(k, b)) / sum((kk - mk) ** 2 for kk in k)
        off = statistics.median([x - kk * p for x, kk in zip(b, k)])
        return [off + kk * p for kk in k]
    lines = []
    for k in 'grt':
        L = d.get(k, [])
        for li, ln in enumerate(L):
            a_, b_, x0, x1 = ln['box']
            lines.append([k, x0 - X0, b_ - Y0, x1 - x0, ' '.join(word(w, bb, mk.get((k, li, wi), '')) for wi, (w, bb) in enumerate(ln['w']))])
    H = max(l[2] for l in lines) + 14
    im = Image.open(tz.scan_path(d['mas'], d['daf'], d['amud'])).convert('L')
    crop = im.crop((X0, Y0, X1, Y0 + H)).point(lambda v: 255 if v > 205 else v)
    import io; bio = io.BytesIO(); crop.save(bio, 'WEBP', quality=55)
    names = {'taanit': 'תענית', 'megila': 'מגילה'}
    lab = '%s %s%s' % (names[d['mas']], d['daf'], '.' if d['amud'] == 'a' else ':')
    cw = X1 - X0
    import numpy as np
    def slope(L):
        # המרווח בין שורות: החציון של ההפרשים בין קווי הבסיס (ממוינים). לא שיפוע לפי הסדר —
        # כשרש"י ממלא שני טורים, הסדר הוא טור אחרי טור והקו חוזר למעלה (מגילה י:)
        b = sorted(l['box'][1] for l in L)
        dd = [y - x for x, y in zip(b, b[1:]) if y - x > 10]
        return float(np.median(dd)) if len(dd) > 4 else None
    gp = slope([l for l in d['g'] if l['box'][2] >= m0 - 12 and l['box'][3] <= m1 + 12]) or 32.85 * cw / 1161
    sp = np.mean([x for x in (slope(d.get('r', [])), slope(d.get('t', []))) if x]) if (d.get('r') or d.get('t')) else 29 * cw / 1161
    # רשת אחידה: כל סוג בנפרד, כל רצף שורות ברוחב דומה (טור צר / שורות רחבות) בנפרד
    i0 = 0
    for k, p in (('g', gp), ('r', sp), ('t', sp)):
        L = d.get(k, [])
        idx = list(range(i0, i0 + len(L))); i0 += len(L)
        groups = []
        for n in idx:
            wide = lines[n][3] > 0.7 * cw
            if groups and groups[-1][0] == wide: groups[-1][1].append(n)
            else: groups.append([wide, [n]])
        for wide, g in groups:
            ys = grid([{'box': [0, lines[n][2]]} for n in g], p)
            for n, y in zip(g, ys): lines[n][2] = y
    return {'gp': gp, 'sp': float(sp), 'cw': cw, 'h': H, 'fg': 33 * cw / 1160, 'fs': 20 * cw / 1160, 'id': key, 'label': lab,
            'title': lab + ' — צורת הדף מטקסט', 'amud': d['amud'], 'lines': lines,
            'n': {k: len(d.get(k, [])) for k in 'grt'}, 'scan': base64.b64encode(bio.getvalue()).decode()}
def layout(key, o=None):
    """בדיקת עימוד (13.12, אחרי תענית י.): שתי שורות שנופלות זו על זו, או שורה שזזה מהמקום שלה בדפוס.
    מחזיר רשימת בעיות במילים; ריקה = תקין. img.py לא שומר תמונה כשיש בעיה, ו-run.py מסמן את העמוד "לבדיקה"."""
    o = o or one(key)
    f = os.path.join(HERE, 'build', key.split('_')[0], key + '.json')
    if not os.path.exists(f): f = os.path.join(tz.OUT, key, 'daf.json')
    d = json.load(open(f))
    Y0 = min(ln['box'][0] for k in 'grt' for ln in d.get(k, [])) - 10
    src = [(k, ln) for k in 'grt' for ln in d.get(k, [])]
    name = {'g': 'גמרא', 'r': 'רש"י', 't': 'תוספות'}
    txt = lambda ln: ' '.join(w for w, _ in ln['w'][:4])
    bad = []
    L = o['lines']
    for i, (k, ln) in enumerate(src):
        dv = L[i][2] - (ln['box'][1] - Y0)
        if abs(dv) > 12: bad.append('%s, "%s": זזה %d נקודות מהמקום שלה בדפוס' % (name[k], txt(ln), round(dv)))
    for i in range(len(L)):
        for j in range(i + 1, len(L)):
            a, b = L[i], L[j]
            if min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]) < 20: continue        # לא באותו טור
            gap = min(o['gp'] if a[0] == 'g' else o['sp'], o['gp'] if b[0] == 'g' else o['sp'])
            if abs(a[2] - b[2]) < 0.6 * gap:
                bad.append('%s, "%s" ו-"%s": באותו מקום, זו על זו' % (name[src[i][0]], txt(src[i][1]), txt(src[j][1])))
    return bad
def squeeze(key):
    """בדיקת צפיפות (17.12, אחרי תענית י:): שורה שקיבלה הרבה יותר טקסט ממה שנכנס ברוחב שלה בסריקה — כמעט תמיד
    שורה ששובצה לתיבה הלא נכונה (מילת קשר שנספרה כשורה, או שורה שנחתכה לשתי תיבות), והיא מצטיירת כאותיות זו על זו.
    משווה תווים לנקודה מול החציון של אותו סוג בעמוד. מחזיר רשימת בעיות; ריקה = תקין. אזהרה בלבד — אינה עוצרת את img.py."""
    import statistics
    f = os.path.join(HERE, 'build', key.split('_')[0], key + '.json')
    if not os.path.exists(f): f = os.path.join(tz.OUT, key, 'daf.json')
    d = json.load(open(f))
    name = {'g': 'גמרא', 'r': 'רש"י', 't': 'תוספות'}
    bad = []
    for typ in ('g', 'rt'):
        L = [(k, ln) for k in typ for ln in d.get(k, [])]
        dn = lambda ln: len(' '.join(w for w, _ in ln['w'])) / float(max(1, ln['box'][3] - ln['box'][2]))
        base = [dn(ln) for k, ln in L if ln['box'][3] - ln['box'][2] > 200]
        if len(base) < 5: continue
        med = statistics.median(base)
        for k, ln in L:
            if dn(ln) > 1.8 * med:
                bad.append('%s, "%s": צפופה פי %.1f מהרגיל — כנראה בתיבה הלא נכונה' % (name[k], ' '.join(w for w, _ in ln['w'][:4]), dn(ln) / med))
    return bad
# רוחב האות של הגמרא ביחס לגופן: במקורות וילנא האותיות ברוחב של הסריקה בדיוק (נמדד על מגילה י, 8.12) — בלי מתיחה
GX = 1.0
# הקו שמעבה את אותיות הגמרא (-webkit-text-stroke, ביחס לגודל האות) — הוסף למקורות וילנא כדי שייראה כמו דיו הדפוס
GSM = 0.02
# גרסאות לגופן אחר (TZ_VAR=<שם>) — להשוואה בלייב; התוצר עם סיומת .<שם>.
# קובץ (ב-vendor, setup.sh) · משקל (גופן משתנה) · gx — הרחבת האות (1 = בלי) · gk — גודל ביחס לבסיס, כך שגובה האות 18px כמו בסריקה.
# נמדד על מגילה י ע״א (8.12): כל הגופנים בלי מתיחה, חוץ מ-Romm (צר ב-7%, וזה אושר לפני כן).
VARS = {
    'mekorot':  ('Mekorot-Vilna.ttf',     0,   1.0,   1.0),
    'romm':     ('RommVilna-Regular.ttf', 0,   1.073, 1.001),
    'frankclm': ('FrankRuehlCLM-Bold.otf', 0,  1.0,   1.011),
    'frankb':   ('FrankRuhlLibre.ttf',    700, 1.0,   0.911),
    'frankm':   ('FrankRuhlLibre.ttf',    500, 1.0,   0.911),
    'drugulin': ('DrugulinCLM-Bold.otf',  0,   1.0,   1.008),
    'keter':    ('KeterYG-Bold.ttf',      0,   1.0,   0.929),
    'noto':     ('NotoSerifHebrew.ttf',   600, 1.0,   0.835),
    'david':    ('DavidLibre-Regular.ttf', 0,  1.0,   0.993),
}
VAR = os.environ.get('TZ_VAR', '')
SUF = '.' + VAR if VAR else ''
def page(keys, out, more):
    data = [one(k) for k in keys]
    b64 = lambda f: base64.b64encode(open(os.path.join(HERE, 'vendor', f), 'rb').read()).decode()
    t = open(os.path.join(HERE, 'tpl.html')).read()
    # הגמרא — OT Vilna, משקל 400 וקו עיבוי 0.013 (בתמונה הכפולה; 0.01 ב-1x): העובי של הדף שהתלמידים רואים היום (הסריקה) — נמדד, 8.99.736–737.
    # (460 נבחר מול מקורות וילנא — לא היעד; ה-400 של 8.99.733 נפל בטעות לגופן מערכת.) הקובץ כמו שהוא, לא בריפו (רישיון) — ראו setup.sh.
    # gk 0.853: גובה האות כמו במקורות (= הסריקה). האותיות צרות ב-4.5% מהסריקה — השורה מתמלאת ברווחים, לא במתיחה.
    gv, gw, gx, gk = VARS[VAR] if VAR in VARS else ('OTVilna-Regular.ttf', 400, GX, 0.853)
    for x in data: x['gx'] = gx; x['gk'] = gk; x['gw'] = gw; x['sm'] = float(os.environ.get('TZ_GSM', GSM if VAR in VARS else 0.013))
    # גופן משתנה: טווח משקלים ב-@font-face, אחרת הדפדפן מעבה "מזויף" במקום להפעיל את המשקל האמיתי
    # גם לפני הגרש/גרשיים (אותה משפחה) — אחרת במשקל 400 בדיוק הדפדפן נופל לגופן מערכת לכל השורה (נמצא ב-8.99.736)
    if gw: t = t.replace('font-family:Vilna;src:', 'font-family:Vilna;font-weight:100 900;src:')
    t = t.replace('__GERSH__', b64('gersh.ttf')).replace('__VILNA__', b64(gv)).replace('__RASHI__', b64('Mekorot-Rashi.ttf'))
    t = t.replace('__LIB__', '').replace('__MORE__', more)
    t = t.replace('__DATA__', json.dumps(data, ensure_ascii=False))
    open(out, 'w').write(t); print(out, len(t))
if __name__ == '__main__':
    page(sys.argv[2:], sys.argv[1], '')
