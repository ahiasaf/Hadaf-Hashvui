import sys, json
from PIL import Image, ImageChops
import os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tz
def ovl(key, out):
    d = json.load(open(os.path.join(HERE, 'out', key, 'daf.json')))
    X0 = d['cols'][0][0]
    sc = Image.open(tz.scan_path(d['mas'], d['daf'], d['amud'])).convert('L')
    rn = Image.open(os.path.join(HERE, 'out', 'ren_%s.png' % key)).convert('L')
    W, H = rn.size
    best = None
    b = rn.crop((0, 0, W, 1500)).point(lambda v: 255 if v < 128 else 0).resize((W // 4, 375))
    for dy in range(90, 170, 2):
        a = sc.crop((X0, dy, X0 + W, dy + 1500)).point(lambda v: 255 if v < 128 else 0).resize((W // 4, 375))
        v = sum(ImageChops.multiply(a, b).get_flattened_data())
        if not best or v > best[0]: best = (v, dy)
    dy = best[1]
    s = sc.crop((X0, dy, X0 + W, dy + H))
    R, G, B = s.copy(), s.copy(), s.copy()
    mk = rn.point(lambda v: 255 if v < 140 else 0)
    G.paste(0, mask=mk); B.paste(0, mask=mk); R.paste(230, mask=mk)
    o = Image.merge('RGB', (R, G, B)); o.resize((W // 2, H // 2)).save(out)
    print(key, 'dy', dy)
for k in sys.argv[1:]: ovl(k, os.path.join(HERE, 'out', 'ovl_%s.png' % k))
