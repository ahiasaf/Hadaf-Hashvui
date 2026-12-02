import os
import sys, os, json, subprocess, re
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tz
from PIL import Image
def ed(a, b):
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        c = [i]
        for j, cb in enumerate(b, 1): c.append(min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (ca != cb)))
        p = c
    return p[-1]
res = {}
for key, (mas, daf, amud) in [('taanit_טa', ('taanit', 'ט', 'a')), ('taanit_גa', ('taanit', 'ג', 'a')), ('taanit_גb', ('taanit', 'ג', 'b'))]:
    G = json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/out/%s/geom.json' % key))
    lab = [l.split() for l in open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/labels/%s.txt' % key, encoding='utf-8') if l.strip()]
    lab = [l for l in lab if l[0] != 'start']
    im = Image.open(tz.scan_path(mas, daf, amud)).convert('L')
    out = []
    for i, (l, box) in enumerate(zip(lab, G['items'])):
        if l[0] == 'x': out.append(None); continue
        a, b, x0, x1 = box
        c = im.crop((max(0, x0 - 6), a - 8, x1 + 6, b + 7))
        c = c.resize((c.width * 3, c.height * 3), Image.LANCZOS)
        c.save('/tmp/tz-ocr-line.png')
        txt = subprocess.run(['tesseract', '/tmp/tz-ocr-line.png', '-', '-l', 'heb', '--psm', '7'], capture_output=True, text=True).stdout.strip()
        out.append(txt)
    res[key] = out
    print(key, 'done', len(out), file=sys.stderr)
json.dump(res, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'ocr.json'), 'w'), ensure_ascii=False)
