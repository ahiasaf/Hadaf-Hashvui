import os
import json, sys, re
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import tz
# בלבולים שיטתיים של Tesseract בכתב רש"י: (אות אמיתית, מה שנקרא) — עלות נמוכה
CONF = {('ה','ס'),('ב','כ'),('א','6'),('ם','ס'),('ש','ס'),('א','ס'),('ר','כ'),('ח','ס'),('ר','ל'),('ש','ט'),('ל','('),('א','5'),('ת','פ'),('נ','ג'),('ש','ק'),('א','ל'),('ב','נ'),('ד','ל'),('א','פ'),('מ','ע'),('ט','ע'),('ל','6'),('ת','ס'),('ח','פ'),('ח','ק'),('ב','3'),('א','0'),('צ','פ'),('ש','ע'),('ש','ם')}
def wed(a, b):
    p = [j * 1.0 for j in range(len(b) + 1)]
    for i, ca in enumerate(a, 1):
        c = [float(i)]
        for j, cb in enumerate(b, 1):
            s = 0 if ca == cb else (0.25 if (ca, cb) in CONF else 1)
            c.append(min(p[j] + 1, c[j - 1] + 1, p[j - 1] + s))
        p = c
    return p[-1]
def clean_ocr(o):
    return [w for w in re.sub(r'[^א-ת0-9()<> ]', '', o or '').split() if w]
def split_ocr(kind, ocrs, first, widths, pre, cur, nxt, W=3.0):
    S = pre + cur + nxt
    N = [tz.norm(w) for w, _, _ in S]
    starts = [j for j in range(len(S)) if N[j] == tz.norm(first)]
    p0 = min(starts, key=lambda j: abs(j - len(pre)))
    L = [len(x) + 1 for x in N]; cum = [0]
    for x in L: cum.append(cum[-1] + x)
    rate = (cum[len(pre) + len(cur)] - cum[p0]) / sum(widths)
    prev = {p0 - 1: (0.0, None)}; back = []
    for i, o in enumerate(ocrs):
        ow = clean_ocr(o); tail = ''.join(ow[-2:]) if ow else ''
        cur_ = {}
        for pe, (cost, _) in prev.items():
            for j in range(pe + 1, min(len(S), pe + 45)):
                ch = cum[j + 1] - cum[pe + 1]; exp = widths[i] * rate
                lc = ((ch - exp) / max(exp, 8)) ** 2
                if lc > 1.5: continue
                tt = N[j - 1] + N[j] if j > 0 else N[j]
                oc = wed(tt, tail) / max(len(tt), 1)
                c = cost + lc + W * oc
                if j not in cur_ or c < cur_[j][0]: cur_[j] = (c, pe)
        # גיזום: 40 המצבים הזולים
        cur_ = dict(sorted(cur_.items(), key=lambda kv: kv[1][0])[:40])
        back.append(cur_); prev = cur_
    endpos = len(pre) + len(cur) - 1
    jl = min(prev, key=lambda j: prev[j][0] + 3 * abs(j - endpos))
    seq = [jl]
    for i in range(len(ocrs) - 1, 0, -1): seq.append(back[i][seq[-1]][1])
    return seq[::-1], S
R = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'ocr.json')))
tot = {}
for key, out in R.items():
    mas, rest = key.split('_'); daf, amud = rest[:-1], rest[-1]
    G = json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/out/%s/geom.json' % key))
    lab = [l.split() for l in open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/labels/%s.txt' % key, encoding='utf-8') if l.strip()]
    head = {l[1]: l[2] for l in lab if l[0] == 'start'}; lab = [l for l in lab if l[0] != 'start']
    truth = json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/out/%s/daf.json' % key))
    g, r, t = tz.texts(mas); i = tz.idx(daf, amud)
    for kind, data in (('g', g), ('r', r), ('t', t)):
        sel = [n for n, l in enumerate(lab) if l[0] == kind]
        widths = [G['items'][n][3] - G['items'][n][2] for n in sel]
        pre, cur, nxt = tz.stream(kind, data, i)
        # הזזת דיבורים כמו בכלי (סימוני @ — אותם רמזים)
        S = pre + cur + nxt
        labs = [lab[n] for n in sel]
        p0 = min([j for j in range(len(S)) if tz.norm(S[j][0]) == tz.norm(head[kind])], key=lambda j: abs(j - len(pre)))
        for ii, l in enumerate(labs):
            for h in [x[1:] for x in l[1:] if x.startswith('@')]:
                p = p0 + int(sum(widths[:ii]) / sum(widths) * len(cur))
                S2, ok_ = tz.reorder(S, h, p)
                if ok_: S = S2
        npre = len(pre)
        seq, S = split_ocr(kind, [out[n] for n in sel], head[kind], widths, S[:npre], S[npre:npre + len(cur)], S[npre + len(cur):])
        # השוואה למה שיצא מהקריאה שלי: מילת הסוף של כל שורה
        tw = [tz.norm(ln['w'][-1][0]) for ln in truth[kind]]
        ow = [tz.norm(S[j][0]) for j in seq]
        ok = sum(1 for a, b in zip(tw, ow) if a == b)
        tot.setdefault(kind, [0, 0]); tot[kind][0] += len(tw); tot[kind][1] += ok
        print(key, kind, '%d/%d' % (ok, len(tw)))
for k, (n, ok) in tot.items(): print('סה"כ', k, '%d/%d = %d%%' % (ok, n, 100 * ok // n))
