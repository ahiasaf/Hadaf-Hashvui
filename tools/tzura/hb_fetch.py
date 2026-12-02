# מוריד את עמודי הטקסט של HebrewBooks (shas.aspx?format=text) כמו שהם — HTML גולמי.
# רץ ב-GitHub Actions (hb-text.yml); סביבת הפיתוח חסומה לאתר.
# שימוש: python3 tools/tzura/hb_fetch.py <מספר מסכת> <דפים, למשל 2-31 או 9,9b>
import sys, os, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
def pages(spec):
    out = []
    for part in spec.split(','):
        if '-' in part:
            a, b = part.split('-')
            for n in range(int(a), int(b) + 1): out += [str(n), '%db' % n]
        else: out.append(part)
    return out
mes, spec = sys.argv[1], sys.argv[2]
d = os.path.join(HERE, 'hb', mes); os.makedirs(d, exist_ok=True)
for p in pages(spec):
    url = 'https://hebrewbooks.org/shas.aspx?mesechta=%s&daf=%s&format=text' % (mes, p)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (text-fetch)'})
    for k in range(3):
        try:
            html = urllib.request.urlopen(req, timeout=40).read()
            open(os.path.join(d, p + '.html'), 'wb').write(html)
            print(p, len(html)); break
        except Exception as e:
            print(p, 'נכשל', e); time.sleep(3 * (k + 1))
    time.sleep(1.5)
