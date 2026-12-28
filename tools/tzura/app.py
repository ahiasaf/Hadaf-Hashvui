# הדף הבנוי → קובץ לדף האינטראקטיבי (ניסוי, רק במכשיר שפתח learn עם ?tz=1).
# שימוש: python3 tools/tzura/app.py megila י
# קורא: build/<מסכת>/<מסכת>_<דף>{a,b}.json · seg/<מסכת>_<דף>.txt · peirush/<מסכת>_<דף>.txt (אם יש)
# כותב: daf-auto/<מסכת>/<דף>.json (בשורש הריפו) ו-seg/<מסכת>_<דף>.gemara.txt (הטקסט לכל קטע — לכותב)
import json, os, re, sys, hashlib, html, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ill  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
# גרסה לגופן אחר (TZ_VAR=romm, ראו render.py): מקומות המילים שלה, והקובץ daf-auto/<מסכת>/<דף>.romm.json
SUF = '.' + os.environ['TZ_VAR'] if os.environ.get('TZ_VAR') else ''
ROOT = os.path.dirname(os.path.dirname(HERE))


def load_page(mas, daf, am):
    p = os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am))
    d = json.load(open(p, encoding='utf-8'))
    # הגרסה המפוסקת: אותן מילים ואותן שורות, עם הסימנים (pisuk.py) — לטקסט של כל קטע
    pf = p[:-5] + '.pisuk.json'
    if SUF == '.pisuk' and os.path.exists(pf):
        d['pw'] = json.load(open(pf, encoding='utf-8'))
    # מקום כל מילה בעמוד המצויר (img.py). בלעדיו — הערכה לפי מספר האותיות
    wp = p[:-5] + SUF + '.words.json'
    if os.path.exists(wp):
        gw = [x for x in json.load(open(wp)) if x['k'] == 'g']
        if len(gw) == len(d['g']) and all(len(x['w']) == len(l['w']) for x, l in zip(gw, d['g'])):
            d['gw'] = gw
    return d


def read_seg(mas, daf, meta=None):
    """שורה: עמוד · שורה · מילה [#מופע] [@מזהה] [+מזהים,שאוחדו]. מילה `=N` — המילה ה-N בשורה (מ-0), כך
    כותב edit_apply.py (העריכה בדף). `meta` (רשימה) מקבל לכל קטע (מזהה או None, [also])."""
    starts, end = [], None
    for ln in open(os.path.join(HERE, 'seg', '%s_%s.txt' % (mas, daf)), encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#'):
            continue
        a = ln.split()
        k, id_, also = 1, None, []
        while len(a) > 3 and a[-1][:1] in '#@+':
            t = a.pop()
            if t[0] == '#': k = int(t[1:])
            elif t[0] == '@': id_ = t[1:]
            else: also = [x for x in t[1:].split(',') if x]
        if a[0] == 'end':
            end = (a[1], int(a[2]), a[3], k)
        else:
            starts.append((a[0], int(a[1]), a[2], k))
            if meta is not None:
                meta.append((id_, also))
    return starts, end


def seg_ids(mas, daf):
    """המזהים של הקטעים לפי הסדר — המפורש בשורה, ובלעדיו לפי המספר (sid)"""
    meta = []
    read_seg(mas, daf, meta)
    return [m[0] or sid(mas, daf, n + 1) for n, m in enumerate(meta)]


def word_idx(page, line, word, k):
    ws = [w for w, b in page['g'][line]['w']]
    if word.startswith('=') and word[1:].isdigit():
        return int(word[1:])
    n = 0
    for i, w in enumerate(ws):
        if w == word:
            n += 1
            if n == k:
                return i
    raise SystemExit('לא נמצא: %s בשורה %d (%s)' % (word, line, ' '.join(ws)))


def gbox(page, line):
    """השורה בעמוד המצויר: x מהטור, y מהדיו עצמו (img.py) — כמו שהסטודיו מודד שורה בסריקה."""
    if 'gw' in page:
        x0, y0, x1, y1 = page['gw'][line]['box']
        return y0, y1, x0, x1
    return page['g'][line]['box']


def nip(page):
    """ההזזה שמאלה ש-learn.html עושה בכל גבול בתוך שורה (shapes: lineH * R * 0.16), ביחידות רוחב."""
    w, h = page['size']
    hs = sorted((gbox(page, i)[1] - gbox(page, i)[0]) / h for i in range(len(page['g'])))
    return hs[len(hs) // 2] * 1.4 * 0.16


def frac(page, line, wi):
    """מקום תחילת המילה wi בשורה, כשבר מהקצה הימני (0) עד השמאלי (1)."""
    if 'gw' in page:
        R = page['gw'][line]['w']
        if wi <= 0:
            return 0.0
        if wi >= len(R):
            return 1.0
        w, h = page['size']
        t, b, x0, x1 = gbox(page, line)
        # הגבול: ברווח שבין המילים, קרוב יותר לקצה הימני של המילה הפותחת — כך הסימון לא נוגע באף אות,
        # ואחרי ההזזה שמאלה של learn.html הוא נוחת בדיוק שם
        right_of_w = R[wi][1]; left_of_prev = R[wi - 1][0]
        x = right_of_w + 0.4 * max(0, left_of_prev - right_of_w)
        f = (x1 / w - x / w - nip(page)) / ((x1 - x0) / w)
        return round(max(0.0, min(1.0, f)), 4)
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
    for i in range(len(page['g'])):
        t, b, x0, x1 = gbox(page, i)
        out.append({'y0': t / h, 'y1': b / h, 'a': x0 / w, 'b': x1 / w, 'inA': False, 'inB': False,
                    'lines': [[t / h, b / h]]})
    return out


def word_pos(pages, a, b):
    """מקום כל מילה מ-a עד b (לא כולל), כמו text_of: 'a:שורה:מילה'"""
    out = []
    am, li, wi = a
    order = ['a', 'b']
    while (order.index(am), li, wi) < (order.index(b[0]), b[1], b[2]):
        ws = pages[am]['g'][li]['w'] if li < len(pages[am]['g']) else []
        if wi < len(ws):
            out.append('%s:%d:%d' % (am, li, wi)); wi += 1
        else:
            li += 1; wi = 0
            if li >= len(pages[am]['g']):
                if am == 'b':
                    break
                am, li, wi = 'b', 0, 0
    return out


def text_of(pages, a, b, raw=False):
    """מילות הגמרא מנקודה a (עמוד, שורה, מילה) עד b (לא כולל)."""
    out = []
    order = ['a', 'b']
    am, li, wi = a
    while (order.index(am), li, wi) < (order.index(b[0]), b[1], b[2]):
        ws = pages[am]['g'][li]['w'] if li < len(pages[am]['g']) else []
        if wi < len(ws):
            pw = pages[am].get('pw')
            out.append(ws[wi][0] if raw or not pw else pw[li][wi]); wi += 1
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
        m = re.match(r'^קטע (\d+|@z[a-z]+)\s*·', ln)
        if m:
            if cur is not None:
                out[cur] = '\n'.join(buf).strip()
            g = m.group(1)
            cur, buf = (g[1:] if g[0] == '@' else int(g)), []
        elif cur is not None:
            buf.append(ln)
    if cur is not None:
        out[cur] = '\n'.join(buf).strip()
    return out


def to_html(t):
    # פסקה לכל שורה; **מודגש**; שורה ריקה בתוך הקטע — רווח בין פסקאות (אחיאסף, 16.12: "עומס של אותיות")
    ps = []
    for ln in t.split('\n'):
        ln = ln.strip()
        if not ln:
            if ps and ps[-1] != '<p><br></p>':
                ps.append('<p><br></p>')
            continue
        e = html.escape(ln, quote=False)
        e = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', e)
        # ציטוט מפסוק (טקסט מנוקד במירכאות, גם מילה אחת) — בגופן הפסוק של האפליקציה, כמו בדפים ח-ט שאחיאסף כתב
        # (אחיאסף, 21.12: "כל פסוק, גם כל מילה מצוטטת מתוך פסוק, יש לה באפליקציה גופן משלה")
        # {{...}} — מילה מצוטטת מפסוק בלי ניקוד, גם היא בגופן הפסוק
        e = re.sub(r'\{\{(.+?)\}\}', r'<span class="psuk"><b>\1</b></span>', e)
        e = re.sub(r'(?<![\u05d0-\u05ea])"([^"]*?[\u0591-\u05c7][^"]*?)"(?![\u05d0-\u05ea])',
                   r'<span class="psuk"><b>"\1"</b></span>', e)
        # הדגשה בתוך פסוק מוצגת בצבע (learn.html: .psuk b b). ציטוט שכולו
        # מודגש אינו הדגשה בתוך פסוק - מורידים את הכפל, שלא ייצבע כולו (21.12)
        e = re.sub(r'<span class="psuk"><b>"<b>([^<]*)</b>"</b></span>',
                   r'<span class="psuk"><b>"\1"</b></span>', e)
        ps.append('<p>' + e + '</p>')
    return ''.join(ps)


def pieces(t):
    """הפירוש לקטע, וכל שורה "[העשרה]" פותחת חלק נפרד בתיבה משלו (learn: own-box), אחרי הפירוש.
    אחיאסף, 18.12: "העשרה — בתוך התיבה של ההעשרה, לא בתוך הפירוש"."""
    parts = re.split(r'^\[העשרה\]\s*$', t, flags=re.M)
    # איור לימודי אחרי המילים שהוא משרת (אחיאסף, 21.12): שורה "[איור: slides/...]" בתוך הפירוש פותחת חלק חדש
    # שהאיור שלו מוצג לפניו, כלומר אחרי הטקסט שקדם לשורה (learn: ownLearnSrcs_, כמו אמוץ ותמר במגילה י)
    out = []
    bits = re.split(r'^\[איור:\s*(\S+)\]\s*$', parts[0], flags=re.M)
    out.append({'tag': 'פירוש', 'text': to_html(bits[0].strip()), 'slide': '', 'audio': ''})
    for k in range(1, len(bits), 2):
        out.append({'tag': 'פירוש', 'text': to_html(bits[k + 1].strip()), 'slide': bits[k], 'audio': ''})
    for x in parts[1:]:
        if x.strip():
            out.append({'tag': 'העשרה', 'text': to_html(x.strip()), 'slide': '', 'audio': ''})
    return out


def main(mas, daf):
    # דף עם עמוד אחד (סוף מסכת, מגילה לב.) — רק העמודים שנבנו
    AMS = [am for am in 'ab' if os.path.exists(os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am)))]
    pages = {am: load_page(mas, daf, am) for am in AMS}
    meta = []
    starts, end = read_seg(mas, daf, meta)
    pts = [(am, li, word_idx(pages[am], li, w, k)) for am, li, w, k in starts]
    e = (end[0], end[1], word_idx(pages[end[0]], end[1], end[2], end[3]) + 1)
    pts.append(e)
    steps = {'a': [], 'b': []}
    segs = []
    for n in range(len(pts) - 1):
        a, b = pts[n], pts[n + 1]
        gt = text_of(pages, a, b)
        id_ = meta[n][0] or sid(mas, daf, n + 1)
        c = {'from': None, 'to': None, 'text': gt, 'h': '<p><b>' + html.escape(gt, quote=False) + '</b></p>',
             'pos': ' '.join(word_pos(pages, a, b))}   # מקום כל מילה (עמוד:שורה:מילה) — לפיצול בדף (learn.html)
        # תחילת כל מילה בשורה (frac) — הפיצול מסומן בדף מיד, עוד לפני הבנייה (tzdLocSplit_)
        c['px'] = ' '.join('%g' % frac(pages[q.split(':')[0]], int(q.split(':')[1]), int(q.split(':')[2])) for q in c['pos'].split())
        if SUF == '.pisuk':
            c['v'] = text_of(pages, a, b, True)   # וילנא בלי הפיסוק — השומר של העריכה בדף (learn.html)
        segs.append((n + 1, gt, id_))
        also = {'also': meta[n][1]} if meta[n][1] else {}

        def end_on(am, li, wi):
            # הנקודה שבה הקטע נגמר: לפני המילה wi; wi=0 → סוף השורה הקודמת
            if wi == 0:
                return (li - 1, 1.0)
            return (li, frac(pages[am], li, wi))

        if a[0] == b[0]:
            to = end_on(b[0], b[1], b[2])
            steps[a[0]].append({'g': {'from': {'line': a[1], 'x': frac(pages[a[0]], a[1], a[2])},
                                      'to': {'line': to[0], 'x': to[1]}}, 'c': c, 'id': id_, **also})
        else:
            last = len(pages['a']['g']) - 1
            steps['a'].append({'g': {'from': {'line': a[1], 'x': frac(pages['a'], a[1], a[2])},
                                     'to': {'line': last, 'x': 1.0}}, 'c': c, 'id': id_, **also})
            to = end_on('b', b[1], b[2])
            if to[0] >= 0:
                steps['b'].append({'g': {'from': {'line': 0, 'x': 0.0}, 'to': {'line': to[0], 'x': to[1]}},
                                   'c': c, 'id': id_, 'cont': True})
    rows = []
    recs = []
    for pg, am in ((1, 'a'), (2, 'b')):
        if am not in pages: continue
        P = pages[am]
        w, h = P['size']
        mid = P['cols'][1]
        recs.append({'w': w, 'h': h, 'label': 'אוטומטי', 'core': [mid[0] / w, mid[1] / w],
                     'zones': zones(P), 'steps': steps[am], 'auto': 1})
    ill.mark(recs)   # מצב האיור לכל קטע — כפתור או בתוך הפירוש (ill.py)
    # הקטע הראשון שממשיך קטע מהדף הקודם (פתיחת משנה שמתחילה בסוף הדף הסרוק שלפניו) — נשמר בבנייה מחדש
    # נבדק גם הקובץ בלי הסיומת: הגרסה המפוסקת (ברירת המחדל לתלמידים) וגרסאות הגופן נבנות מאותה חלוקה (18.12)
    for sf in dict.fromkeys((SUF, '')):
        try:
            old_rows = json.load(open(os.path.join(ROOT, 'daf-auto', mas, daf + sf + '.json'), encoding='utf-8'))['rows']
            o0 = (json.loads(old_rows[0][3]).get('steps') or [{}])[0]
            if o0.get('cont') and recs[0]['steps'] and o0.get('id') == recs[0]['steps'][0].get('id'):
                recs[0]['steps'][0]['cont'] = True
        except (OSError, ValueError, KeyError, IndexError):
            pass
    for pg, rec in zip((1, 2), recs):
        rows.append([mas, daf, '0|%d' % pg, json.dumps(rec, ensure_ascii=False)])
    pr = read_peirush(mas, daf)
    own = {'__ids': 1, '__pub': 1}
    for n, gt, id_ in segs:
        t = pr.get(id_) or pr.get(n)   # "קטע @<מזהה>" (אחרי עריכה בדף) או "קטע N"
        if t:
            own[id_] = pieces(t)
    for _, also in meta:   # קטע שאוחד — הפירוש שלו נשאר תחת המזהה שלו (learn מציג אותו לפי also)
        for x in also:
            if pr.get(x):
                own[x] = pieces(pr[x])
    out = os.path.join(ROOT, 'daf-auto', mas)
    os.makedirs(out, exist_ok=True)
    json.dump({'v': 1, 'rev': int(time.time()), 'mas': mas, 'daf': daf, 'rows': rows, 'own': own}, open(os.path.join(out, daf + SUF + '.json'), 'w', encoding='utf-8'),
              ensure_ascii=False)
    if not SUF:   # הטקסט לכותב ולמפסק — וילנא כמו שהוא, לא גרסת גופן ולא המפוסקת
        with open(os.path.join(HERE, 'seg', '%s_%s.gemara.txt' % (mas, daf)), 'w', encoding='utf-8') as f:
            for n, gt, _ in segs:
                f.write('קטע %d · %s\n\n' % (n, gt))
    print('קטעים: %d · פירוש: %d · עמוד א: %d · עמוד ב: %d' % (len(segs), len(own) - 2, len(steps['a']), len(steps['b'])))
    # ביאור החברותא לכל קטע (chav.py) — מודגש = לשון הגמרא, כמו בדף רגיל
    import chav
    cc = chav.chav_chars(mas, daf)
    if cc:
        print('ביאור חברותא: %d/%d קטעים' % chav.fill(os.path.join(out, daf + SUF + '.json'), cc))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
