# גמרא מפוסקת — הפיסוק שלנו (9.12, אחיאסף: הכלל ב-docs/pisuk-style.md). לא ספריא: הפיסוק שלה
# (שטיינזלץ) אינו מסחרי, והגרסה שלנו נשארת פתוחה לאפליקציה מסחרית.
#
# המקור: pisuk/<מסכת>_<דף>.txt — "קטע N · <טקסט מפוסק>" לכל קטע (כמו seg/<מסכת>_<דף>.gemara.txt),
# ו"שארית · <טקסט>" למילים שאחרי הקטע האחרון (שייכות לדף הבא). הסוכן mefasek כותב, אחיאסף מתקן.
# הטקסט, השורות ומספר המילים — של וילנא. **רק סימנים בקצוות המילה משתנים** — הבדיקה כאן נופלת על כל מילה אחרת.
#
#   python3 tools/tzura/pisuk.py check megila י   → בדיקה בלבד
#   python3 tools/tzura/pisuk.py megila י         → build/<מסכת>/<עמוד>.pisuk.json (מילים לכל שורה)
# ואחריו: TZ_VAR=pisuk python3 tools/tzura/img.py megila י && TZ_VAR=pisuk python3 tools/tzura/app.py megila י
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))

# מה שהבריף אוסר (אזהרה — "!" מותר בהדגשה אמיתית, ולכן לא נופל)
BAD = [('?!', 'בלי "?!"'), ('...', 'בלי שלוש נקודות'), ('…', 'בלי שלוש נקודות'), ('—', 'בלי מקף דרמטי'), ('–', 'בלי מקף דרמטי')]


def core(w):
    """המילה בלי סימני הקצה (מירכאות בתחילתה; פיסוק ומירכאות בסופה). גרשיים באמצע (א"ר) וגרש (גמ') — חלק מהמילה."""
    s = w
    while s and s[0] in '"״':
        s = s[1:]
    while s and s[-1] in ',.:;?!"״':
        s = s[:-1]
    return s


def page_words(mas, daf):
    out = []
    for am in 'ab':
        f = os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am))
        if not os.path.exists(f): continue   # דף עם עמוד אחד (מגילה לב.)
        d = json.load(open(f))
        for i, ln in enumerate(d['g']):
            for j, w in enumerate(ln['w']):
                out.append((am, i, j, w[0]))
    return out


def read_src(mas, daf):
    p = os.path.join(HERE, 'pisuk', '%s_%s.txt' % (mas, daf))
    parts = []
    for ln in open(p, encoding='utf-8'):
        m = re.match(r'^(קטע \d+|שארית)\s*·\s*(.*)$', ln.strip())
        if m:
            parts.append((m.group(1), m.group(2).split()))
    return parts


def check(base, toks):
    """רשימת בעיות: מילה שהשתנתה/נמחקה/נוספה (חמור), נקודתיים של וילנא שירדו, וסימנים שהבריף אוסר (אזהרה)."""
    errs, warns = [], []
    if len(toks) != len(base):
        errs.append('מספר המילים: %d במקור, %d בפיסוק' % (len(base), len(toks)))
    for k in range(min(len(base), len(toks))):
        b, t = base[k][3], toks[k]
        if core(t) != core(b):
            errs.append('מילה %d: "%s" ← "%s"' % (k + 1, b, t))
            break   # אחרי מילה שזזה הכול זז — הראשונה מספיקה
        if b.endswith(':') and not t.endswith(':'):
            errs.append('מילה %d: הנקודתיים של וילנא ירדו ("%s")' % (k + 1, b))
    for k, t in enumerate(toks):
        for s, why in BAD:
            if s in t and s not in base[min(k, len(base) - 1)][3]:
                warns.append('מילה %d "%s": %s' % (k + 1, t, why))
        if '!' in t:
            warns.append('מילה %d "%s": סימן קריאה — רק בהדגשה אמיתית' % (k + 1, t))
    return errs, warns


def run(mas, daf, only_check=False):
    base = page_words(mas, daf)
    toks = [w for _, ws in read_src(mas, daf) for w in ws]
    errs, warns = check(base, toks)
    for e in errs: print('שגיאה:', e)
    for w in warns: print('אזהרה:', w)
    if errs:
        raise SystemExit(1)
    print('%s %s — %d מילים, הכול תואם' % (mas, daf, len(base)))
    if only_check:
        return
    for am in 'ab':
        f = os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am))
        if not os.path.exists(f): continue
        d = json.load(open(f))
        lines = [[None] * len(ln['w']) for ln in d['g']]
        for (a, i, j, _), t in zip(base, toks):
            if a == am:
                lines[i][j] = t
        json.dump(lines, open(os.path.join(HERE, 'build', mas, '%s_%s%s.pisuk.json' % (mas, daf, am)), 'w'), ensure_ascii=False)


if __name__ == '__main__':
    if sys.argv[1] == 'check':
        run(sys.argv[2], sys.argv[3], True)
    else:
        run(sys.argv[1], sys.argv[2])
