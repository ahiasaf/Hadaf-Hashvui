# העמוד הבנוי כתמונה במידות הסריקה — לדף האינטראקטיבי (ניסוי, daf-auto/<מסכת>/<דף>-a|b.webp).
# שימוש (אחרי setup.sh): python3 tools/tzura/img.py megila י
import json, os, subprocess, sys, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import render
mas, daf = sys.argv[1], sys.argv[2]
keys = ['%s_%s%s' % (mas, daf, am) for am in 'ab']
tmp = tempfile.mkdtemp(); html = os.path.join(tmp, 'p.html')
render.page(keys, html, '')
subprocess.run(['node', os.path.join(HERE, 'shot.js'), html, tmp, json.dumps([[k, render.one(k)['cw']] for k in keys])], check=True)
for k, am in zip(keys, 'ab'):
    d = json.load(open(os.path.join(HERE, 'build', mas, k + '.json')))
    X0 = d['cols'][0][0]; Y0 = min(l['box'][0] for t in 'grt' for l in d.get(t, [])) - 10
    c = Image.new('RGB', tuple(d['size']), 'white')
    c.paste(Image.open(os.path.join(tmp, 'ren_' + k + '.png')).convert('RGB'), (X0, Y0))
    c.save(os.path.join(ROOT, 'daf-auto', mas, '%s-%s.webp' % (daf, am)), 'WEBP', quality=80)
print('נשמר')
