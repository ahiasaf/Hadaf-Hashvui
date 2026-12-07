# הדף הבנוי → קובץ לדף האינטראקטיבי (ניסוי, רק במכשיר שפתח learn עם ?tz=1).
# שימוש: python3 tools/tzura/app.py megila י
# קורא: build/<מסכת>/<מסכת>_<דף>{a,b}.json · seg/<מסכת>_<דף>.txt · peirush/<מסכת>_<דף>.txt (אם יש)
# כותב: daf-auto/<מסכת>/<דף>.json (בשורש הריפו) ו-seg/<מסכת>_<דף>.gemara.txt (הטקסט לכל קטע — לכותב)
import json, os, re, sys, hashlib, html

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load_page(mas, daf, am):
    p = os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am))
    return json.load(open(p, encoding='utf-8'))


def read_seg(mas, daf):
    starts, end = [], None
    for ln in open(os.path.join(HERE, 'seg', '%s_%s.txt' % (mas, daf)), encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#'):
            continue
        a = ln.split()
        k = 1
        if a[-1].startswith('#'):
            k = int(a[-1][1:]); a = a[:-1]
        if a[0] == 'end':
            end = (a[1], int(a[2]), a[3], k)
        else:
            starts.append((a[0], int(a[1]), a[2], k))
    return starts, end


def word_idx(page, line, word, k):
    ws = [w for w, b in page['g'][line]['w']]
    n = 0
    for i, w in enumerate(ws):
        if w == word:
            n += 1
            if n == k:
                return i
    raise SystemExit('לא נמצא: %s בשורה %d (%s)' % (word, line, ' '.join(ws)))


def frac(page, line, wi):
    """מקום תחילת המילה wi בשורה, כשבר מהקצה הימני (0) עד השמאלי (1)."""
    ws = [w for w, b in page['g'][line]['w']]
    tot = sum(len(w) for w in ws) + len(ws) - 1
    if wi <= 0:
        return 0.0
    if wi >= len(ws):
        return 1.0
    before = sum(len(w) for w in ws[:wi]) + wi
    return round(max(0.0, min(1.0, (before - 0.5) / tot)), 3)


def zones(page):
    w, h = page['size']
    out = []
    for l in page['g']:
        t, b, x0, x1 = l['box']
        out.append({'y0': t / h, 'y1': b / h, 'a': x0 / w, 'b': x1 / w, 'inA': False, 'inB': False,
                    'lines': [[t / h, b / h]]})
    return out


def text_of(pages, a, b):
    """מילות הגמרא מנקודה a (עמוד, שורה, מילה) עד b (לא כולל)."""
    out = []
    order = ['a', 'b']
    am, li, wi = a
    while (order.index(am), li, wi) < (order.index(b[0]), b[1], b[2]):
        ws = pages[am]['g'][li]['w'] if li < len(pages[am]['g']) else []
        if wi < len(ws):
            out.append(ws[wi][0]); wi += 1
        else:
            li += 1; wi = 0
            if li >= len(pages[am]['g']):
                if am == 'b':
                    break
                am, li, wi = 'b', 0, 0
    return ' '.join(out)


def sid(mas, daf, n):
    abc = 'abcdefghjkmnpqrstuvwxyz'
    hx = hashlib.md5(('tz|%s|%s|%d' % (mas, daf, n)).encode()).hexdigest()
    return 'z' + ''.join(abc[int(hx[i:i + 2], 16) % len(abc)] for i in range(0, 8, 2))


def read_peirush(mas, daf):
    p = os.path.join(HERE, 'peirush', '%s_%s.txt' % (mas, daf))
    if not os.path.exists(p):
        return {}
    out, cur, buf = {}, None, []
    for ln in open(p, encoding='utf-8').read().split('\n'):
        m = re.match(r'^קטע (\d+)\s*·', ln)
        if m:
            if cur is not None:
                out[cur] = '\n'.join(buf).strip()
            cur, buf = int(m.group(1)), []
        elif cur is not None:
            buf.append(ln)
    if cur is not None:
        out[cur] = '\n'.join(buf).strip()
    return out


def to_html(t):
    # פסקה לכל שורה; **מודגש**
    ps = []
    for ln in t.split('\n'):
        ln = ln.strip()
        if not ln:
            continue
        e = html.escape(ln, quote=False)
        e = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', e)
        ps.append('<p>' + e + '</p>')
    return ''.join(ps)


def main(mas, daf):
    pages = {am: load_page(mas, daf, am) for am in 'ab'}
    starts, end = read_seg(mas, daf)
    pts = [(am, li, word_idx(pages[am], li, w, k)) for am, li, w, k in starts]
    e = (end[0], end[1], word_idx(pages[end[0]], end[1], end[2], end[3]) + 1)
    pts.append(e)
    steps = {'a': [], 'b': []}
    segs = []
    for n in range(len(pts) - 1):
        a, b = pts[n], pts[n + 1]
        gt = text_of(pages, a, b)
        id_ = sid(mas, daf, n + 1)
        c = {'from': None, 'to': None, 'text': gt, 'h': '<p><b>' + html.escape(gt, quote=False) + '</b></p>'}
        segs.append((n + 1, gt))

        def end_on(am, li, wi):
            # הנקודה שבה הקטע נגמר: לפני המילה wi; wi=0 → סוף השורה הקודמת
            if wi == 0:
                return (li - 1, 1.0)
            return (li, frac(pages[am], li, wi))

        if a[0] == b[0]:
            to = end_on(b[0], b[1], b[2])
            steps[a[0]].append({'g': {'from': {'line': a[1], 'x': frac(pages[a[0]], a[1], a[2])},
                                      'to': {'line': to[0], 'x': to[1]}}, 'c': c, 'id': id_})
        else:
            last = len(pages['a']['g']) - 1
            steps['a'].append({'g': {'from': {'line': a[1], 'x': frac(pages['a'], a[1], a[2])},
                                     'to': {'line': last, 'x': 1.0}}, 'c': c, 'id': id_})
            to = end_on('b', b[1], b[2])
            if to[0] >= 0:
                steps['b'].append({'g': {'from': {'line': 0, 'x': 0.0}, 'to': {'line': to[0], 'x': to[1]}},
                                   'c': c, 'id': id_, 'cont': True})
    rows = []
    for pg, am in ((1, 'a'), (2, 'b')):
        P = pages[am]
        w, h = P['size']
        mid = P['cols'][1]
        rec = {'w': w, 'h': h, 'label': 'אוטומטי', 'core': [mid[0] / w, mid[1] / w],
               'zones': zones(P), 'steps': steps[am], 'auto': 1}
        rows.append([mas, daf, '0|%d' % pg, json.dumps(rec, ensure_ascii=False)])
    pr = read_peirush(mas, daf)
    own = {'__ids': 1, '__pub': 1}
    for n, gt in segs:
        if pr.get(n):
            own[sid(mas, daf, n)] = [{'tag': 'פירוש', 'text': to_html(pr[n]), 'slide': '', 'audio': ''}]
    out = os.path.join(ROOT, 'daf-auto', mas)
    os.makedirs(out, exist_ok=True)
    json.dump({'v': 1, 'mas': mas, 'daf': daf, 'rows': rows, 'own': own}, open(os.path.join(out, daf + '.json'), 'w', encoding='utf-8'),
              ensure_ascii=False)
    with open(os.path.join(HERE, 'seg', '%s_%s.gemara.txt' % (mas, daf)), 'w', encoding='utf-8') as f:
        for n, gt in segs:
            f.write('קטע %d · %s\n\n' % (n, gt))
    print('קטעים: %d · פירוש: %d · עמוד א: %d · עמוד ב: %d' % (len(segs), len(own) - 2, len(steps['a']), len(steps['b'])))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
