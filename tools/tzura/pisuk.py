# גמרא מפוסקת (8.99.737) — סימני הפיסוק ממהדורת William Davidson המנוקדת של ספריא
# (CC-BY-NC — לשימוש לא מסחרי, עם ייחוס). הטקסט והשורות נשארים של דפוס וילנא:
# רק הסימנים עוברים — כל מילה של ספריא מוצמדת למילה שלנו, והפיסוק שאחריה נדבק אליה.
# ספריא פותחת ראשי תיבות (א״ר → אמר רבי): אז הסימן שאחרי הקבוצה נדבק למילה האחרונה שלנו בה.
#   python3 tools/tzura/pisuk.py megila י      → build/<מסכת>/<עמוד>.pisuk.json (מילים לכל שורה)
# ואחריו: TZ_VAR=pisuk python3 tools/tzura/img.py megila י && TZ_VAR=pisuk python3 tools/tzura/app.py megila י
import json, os, re, sys, urllib.parse, urllib.request, difflib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tz

SRC = 'https://storage.googleapis.com/sefaria-export/json/Talmud/Bavli/%s/%s/Hebrew/%s.json'
VER = 'William Davidson Edition - Vocalized Aramaic'
END = ',.:;?!'
FIN = str.maketrans('ךםןףץ', 'כמנפצ')

def sefaria(mas):
    en, seder = tz.MAS[mas]
    f = os.path.join(HERE, 'out', 'sefaria', en + '.json')
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f), exist_ok=True)
        q = urllib.parse.quote
        urllib.request.urlretrieve(SRC % (q(seder), q(en), q(VER)), f)
    return json.load(open(f))['text']

def norm(w):
    return re.sub('[^א-ת]', '', w).translate(FIN)

def toks(text):
    """מילים של ספריא: [פתיחה, אותיות, סוגר]. מקף — רווח; קו מפריד — נדבק כסוגר למילה שלפניו."""
    s = re.sub('<[^>]+>', '', ' '.join(text))
    s = re.sub('[֑-ֽֿ-ׇ]', '', s).replace('־', ' ')
    s = s.replace('[', '').replace(']', '')
    out = []
    for w in s.split():
        if w in ('—', '–', '-'):
            if out: out[-1][2] += ' —'
            continue
        m = re.match(r'^([״"(]*)(.*?)([,.:;?!)״"]*)$', w)
        pre, core, suf = m.groups()
        # גרשיים בסוף מילה הם מירכאות סוגרות רק אם אינם ראשי תיבות (אין גרשיים באמצע)
        if not norm(core):
            if out: out[-1][2] += suf
            continue
        out.append([pre.replace('"', '״'), core, suf.replace('"', '״')])
    return out

def merge(ours, pre, suf):
    """המילה שלנו + הסימנים. הנקודתיים של וילנא (סוף עניין) והסוגריים — נשארים כמו שהם."""
    w = ours
    if pre and not w.startswith('(') and not w.startswith('״'): w = pre + w
    if suf:
        if w.endswith(':'):
            s2 = suf.replace(':', '').replace('.', '')
            w = w[:-1] + s2 + ':' if s2.strip(' —') else w
        elif w.endswith(')'):
            w = w + suf.replace(')', '')
        else:
            w = w + suf
    return w

def run(mas, daf):
    T = sefaria(mas); n = tz.gnum(daf)
    for am in 'ab':
        key = '%s_%s%s' % (mas, daf, am)
        d = json.load(open(os.path.join(HERE, 'build', mas, key + '.json')))
        ours = [(i, j, w[0]) for i, ln in enumerate(d['g']) for j, w in enumerate(ln['w'])]
        sef = toks(T[(n - 1) * 2 + (0 if am == 'a' else 1)])
        A = [norm(w) for _, _, w in ours]; B = [norm(t[1]) for t in sef]
        new = {(i, j): w for i, j, w in ours}
        pend = ''
        sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
        for op, a0, a1, b0, b1 in sm.get_opcodes():
            if op == 'equal':
                for k in range(a1 - a0):
                    i, j, w = ours[a0 + k]; t = sef[b0 + k]
                    new[(i, j)] = merge(w, pend + t[0], t[2]); pend = ''
            elif op == 'replace':
                i, j, w = ours[a0]; new[(i, j)] = merge(new[(i, j)], pend + sef[b0][0], ''); pend = ''
                i, j, w = ours[a1 - 1]; new[(i, j)] = merge(new[(i, j)], '', sef[b1 - 1][2])
            elif op == 'insert':
                # מילה שאין אצלנו: הסוגר שלה — למילה שלפניה; הפתיחה — לבאה
                if a0 > 0:
                    i, j, w = ours[a0 - 1]; new[(i, j)] = merge(new[(i, j)], '', sef[b1 - 1][2])
                pend += sef[b0][0]
        lines = [[new[(i, j)] for j in range(len(ln['w']))] for i, ln in enumerate(d['g'])]
        json.dump(lines, open(os.path.join(HERE, 'build', mas, key + '.pisuk.json'), 'w'), ensure_ascii=False)
        same = sum(1 for o in sm.get_opcodes() if o[0] == 'equal' for _ in range(o[2] - o[1]))
        print(key, 'מילים: %d · תואמות: %d · שורות: %d' % (len(A), same, len(lines)))

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])
