# -*- coding: utf-8 -*-
"""איורי משחק חנוכה (8.99.691) — מושך את התיקייה המשותפת בדרייב לתוך hq-imgs/.

רץ רק מ-hq-imgs.yml, שמוצת רק בלחיצה של אחיאסף בניהול (?hq=imgs). אין שום הרצה מתוזמנת.
'שאלה NN.jpg' בתיקייה (לא בתתי-תיקיות) → hq-imgs/NN.jpg, מוקטן לרוחב 1000 לכל היותר.
מספר שאין לו קובץ בתיקייה — נמחק. v.json: מתי, ואילו מספרים קיימים.
כישלון ברשימה — יוצא בשגיאה ולא נוגע בכלום. כישלון בקובץ בודד — הקובץ הקיים נשאר.
"""
import html, io, json, os, re, sys, time, urllib.request
from PIL import Image

DIR = (sys.argv[1] if len(sys.argv) > 1 else '').strip()
OUT = 'hq-imgs'
if not re.match(r'^[A-Za-z0-9_-]{10,}$', DIR):
    sys.exit('אין מזהה תיקייה')

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read(), r.headers.get('Content-Type', '')

page, _ = get('https://drive.google.com/embeddedfolderview?id=' + DIR)
page = page.decode('utf-8', 'replace')
if 'flip-entries' not in page:
    sys.exit('התיקייה אינה משותפת בקישור')
found = {}
for ch in page.split('id="entry-')[1:]:
    m = re.match(r'([A-Za-z0-9_-]{10,})"', ch)
    t = re.search(r'class="flip-entry-title"[^>]*>([\s\S]*?)</div>', ch)
    if not m or not t or re.search(r'/folders/', ch):
        continue
    name = html.unescape(re.sub(r'<[^>]*>', '', t.group(1))).strip()
    n = re.search(r'(\d+)', name)
    if not re.search(r'\.(jpe?g|png|webp)$', name, re.I) or not n:
        continue
    found[int(n.group(1))] = m.group(1)
if not found:
    sys.exit('לא נמצאו איורים בתיקייה')

os.makedirs(OUT, exist_ok=True)
ok = []
for n in sorted(found):
    path = os.path.join(OUT, '%02d.jpg' % n)
    try:
        data, ct = get('https://drive.google.com/uc?export=download&id=' + found[n])
        if 'text/html' in ct:
            raise RuntimeError('דף במקום תמונה')
        im = Image.open(io.BytesIO(data))
        im = im.convert('RGB')
        if im.width > 1000:
            im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        im.save(path, 'JPEG', quality=80, optimize=True, progressive=True)
        ok.append(n)
        print('✓', n, os.path.getsize(path))
    except Exception as e:
        print('✗', n, e)
        if os.path.exists(path):
            ok.append(n)
for f in os.listdir(OUT):
    m = re.match(r'^(\d+)\.jpg$', f)
    if m and int(m.group(1)) not in found:
        os.remove(os.path.join(OUT, f))
        print('נמחק', f)
json.dump({'at': int(time.time() * 1000), 'n': sorted(ok)}, open(os.path.join(OUT, 'v.json'), 'w'))
print('סה"כ', len(ok), 'מתוך', len(found))
