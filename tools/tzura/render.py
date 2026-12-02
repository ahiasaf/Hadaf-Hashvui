# בונה עמוד תצוגה מ-out/<עמוד>/daf.json (אחד או כמה עמודים)
import json, base64, html, re, sys, os
from PIL import Image
import tz
HERE = os.path.dirname(os.path.abspath(__file__))
def heb(x):
    x = re.sub(r'(?<=[א-ת])"(?=[א-ת])', '״', x)
    return re.sub(r"(?<=[א-ת])'", '׳', x)
def word(w, b): return ('<b><i>%s</i></b>' if b else '<i>%s</i>') % html.escape(heb(w))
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
    d = json.load(open(os.path.join(tz.OUT, key, 'daf.json')))
    (l0, l1), (m0, m1), (r0, r1) = d['cols']; X0, X1 = l0, r1
    inner, outer = ('r', 't')
    side = {'r': (r0, r1) if d['amud'] == 'a' else (l0, l1), 't': (l0, l1) if d['amud'] == 'a' else (r0, r1)}
    gtop = max(ln['box'][0] for ln in d['g'] if ln['box'][2] >= m0 - 12 and ln['box'][3] <= m1 + 12)
    tail = []; body = {}
    for k in 'rt':
        L = d.get(k, []); keep = []
        for ln in L:
            a, b, x0, x1 = ln['box']
            if x1 - x0 > 0.85 * (X1 - X0) and a > gtop: tail.append(ln)
            else: keep.append(ln)
        body[k] = keep
    tail.sort(key=lambda ln: ln['box'][0])
    im = Image.open(tz.scan_path(d['mas'], d['daf'], d['amud'])).convert('L')
    crop = im.crop((X0 - 14, 115, X1 + 15, max(ln['box'][1] for k in 'grt' for ln in d.get(k, [])) + 20)).point(lambda v: 255 if v > 205 else v)
    import io; bio = io.BytesIO(); crop.save(bio, 'WEBP', quality=55)
    names = {'taanit': 'תענית', 'megila': 'מגילה'}
    lab = '%s %s%s' % (names[d['mas']], d['daf'], '.' if d['amud'] == 'a' else ':')
    cw = X1 - X0
    import numpy as np
    def slope(L):
        b = np.array([l['box'][1] for l in L], float)
        return float(np.polyfit(np.arange(len(b)), b, 1)[0]) if len(b) > 5 else None
    gp = slope([l for l in d['g'] if l['box'][2] >= m0 - 12 and l['box'][3] <= m1 + 12]) or 32.85 * cw / 1161
    sp = np.mean([x for x in (slope(d.get('r', [])), slope(d.get('t', []))) if x]) if (d.get('r') or d.get('t')) else 29 * cw / 1161
    return {'gp': gp, 'sp': float(sp), 'cw': cw, 'mw': (m1 - m0 + 84) / cw * 100, 'x0': X0, 'id': key, 'label': lab, 'title': lab + ' — צורת הדף מטקסט', 'amud': d['amud'],
            'main': lines_html(d['g'], (m0, m1)), 'inner': lines_html(body['r'], side['r']), 'outer': lines_html(body['t'], side['t']),
            'tail': ''.join('<div class="tl">%s</div>' % ' '.join(word(w, b) for w, b in ln['w']) for ln in tail),
            'n': {k: len(d.get(k, [])) for k in 'grt'}, 'scan': base64.b64encode(bio.getvalue()).decode()}
def page(keys, out, more):
    b64 = lambda f: base64.b64encode(open(os.path.join(HERE, 'vendor', f), 'rb').read()).decode()
    t = open(os.path.join(HERE, 'tpl.html')).read()
    t = t.replace('__GERSH__', b64('gersh.ttf')).replace('__VILNA__', b64('Mekorot-Vilna.ttf')).replace('__RASHI__', b64('Mekorot-Rashi.ttf'))
    t = t.replace('__LIB__', open(os.path.join(HERE, 'vendor', 'daf-renderer.umd.js')).read()).replace('__MORE__', more)
    t = t.replace('__DATA__', json.dumps([one(k) for k in keys], ensure_ascii=False))
    open(out, 'w').write(t); print(out, len(t))
if __name__ == '__main__':
    page(sys.argv[2:], sys.argv[1], '')
