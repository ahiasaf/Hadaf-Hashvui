#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
איור שמוחלף — תמיד בשם קובץ חדש, אוטומטית (8.99.941).

למה זה קיים
-----------
"בכל מכשיר שכבר טען את התמונות הישנות, התמונות החדשות לא מתעדכנות"
(אחיאסף, 28.12). קבצי slides/ נשלחים מ-Vercel עם `immutable` לשנה,
ולכן דפדפן שכבר ראה `slides/x/a.webp` לא שואל שוב אם הוא השתנה.
ב-sw.js יש תיקון שמביא את החדש לכל מכשיר שה-SW שלו מעודכן; הכלי הזה
הוא השכבה השנייה: כתובת חדשה היא קובץ חדש, ושום מטמון לא יחזיר במקומו
את הישן — גם לא דפדפן בלי SW.

עד עכשיו זה היה כלל בכתב ("תמונה שמחליפים: תמיד בשם קובץ חדש"), ונשכח
(תענית יא, 22.12). עכשיו preflight מריץ את הכלי לפני כל דחיפה.

מה הוא עושה
-----------
לכל קובץ בתוך slides/ שהתוכן שלו שונה מהגרסה שכבר באתר (origin/main):
  1. התוכן החדש נכתב לשם חדש: `<שם>_v<6 תווי טביעה>.<סיומת>`
     (שם שכבר נושא `_vXXXXXX` — הסימן מוחלף, לא מצטבר).
  2. הקובץ הישן חוזר לתוכן הקודם ונשאר בריפו — מצביע שלא עודכן לא נשבר.
  3. כל הפניה בריפו מוחלפת: daf-auto (כולל הגרסה המפוסקת), hkr,
     tools/tzura/peirush, tools/iyurim, sugya, chav.
  4. הזוג נרשם ב-tools/slide-swaps.json. אחרי הדחיפה ה-workflow
     slide-swap.yml מחליף את ההפניות בגיליון (כל הלשוניות; בלשונית
     "מצגות" גם שם קובץ בלי תיקייה), אחרי שהקובץ החדש כבר עלה לאתר.

לא משנה שם: קובץ שכולו מספר (`01.jpg`) — מצגות ישנות נבנות בקוד לפי
מספר (`deck:{dir,n}`). עליו מגן רק התיקון שב-sw.js.

שימוש
-----
    python3 tools/slideswap.py           # מבצע (preflight מריץ אותו)
    python3 tools/slideswap.py --dry     # רק מראה מה היה עושה
"""
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG = os.path.join(ROOT, 'tools', 'slide-swaps.json')
IMG = ('.webp', '.jpg', '.jpeg', '.png', '.gif', '.svg')
REF_ROOTS = ('daf-auto', 'hkr', 'sugya', 'chav',
             os.path.join('tools', 'tzura', 'peirush'),
             os.path.join('tools', 'iyurim'))
REF_SKIP = (os.path.join('tools', 'tzura', 'peirush', 'to-app', 'backup'),)
REF_EXT = ('.json', '.txt')
VSUF = re.compile(r'_v[0-9a-f]{6}$')


def git(*a, **kw):
    return subprocess.check_output(['git', '-C', ROOT] + list(a),
                                   stderr=subprocess.DEVNULL, **kw)


def base_ref():
    """מול מה משווים: מה שכבר באתר (origin/main), או HEAD כשאין."""
    for ref in ('origin/main',):
        try:
            return git('merge-base', 'HEAD', ref).decode().strip()
        except Exception:                      # noqa: BLE001
            pass
    return 'HEAD'


def changed(base):
    try:
        out = git('diff', '--name-status', '--no-renames', base, '--', 'slides').decode('utf-8')
    except Exception:                          # noqa: BLE001
        return []
    res = []
    for line in out.splitlines():
        parts = line.split('\t')
        if len(parts) == 2 and parts[0] == 'M' and parts[1].lower().endswith(IMG):
            res.append(parts[1])
    return res


def new_name(path, data):
    stem, ext = os.path.splitext(path)
    stem = VSUF.sub('', stem)
    return '%s_v%s%s' % (stem, hashlib.sha256(data).hexdigest()[:6], ext)


def ref_files():
    for r in REF_ROOTS:
        top = os.path.join(ROOT, r)
        if not os.path.isdir(top):
            continue
        for d, _, fs in os.walk(top):
            rel = os.path.relpath(d, ROOT)
            if any(rel == s or rel.startswith(s + os.sep) for s in REF_SKIP):
                continue
            for f in fs:
                if f.lower().endswith(REF_EXT):
                    yield os.path.join(d, f)


def fix_refs(old, new, dry):
    hit = []
    for p in ref_files():
        try:
            t = io.open(p, encoding='utf-8').read()
        except Exception:                      # noqa: BLE001
            continue
        if old not in t:
            continue
        hit.append(os.path.relpath(p, ROOT))
        if not dry:
            io.open(p, 'w', encoding='utf-8').write(t.replace(old, new))
    return hit


def log_pair(old, new):
    try:
        d = json.load(io.open(LOG, encoding='utf-8'))
    except Exception:                          # noqa: BLE001
        d = []
    d.append([old, new, time.strftime('%Y-%m-%d')])
    io.open(LOG, 'w', encoding='utf-8').write(
        json.dumps(d, ensure_ascii=False, indent=0) + '\n')


INUSE = os.path.join(ROOT, 'slides', 'inuse.json')
PATH_RE = re.compile(r'slides/[A-Za-z0-9._/-]+\.(?:webp|jpe?g|png|gif)')


def write_inuse():
    """slides/inuse.json — לכרטיס "שקפים שהוסרו מהמצגת" בניהול (8.99.943).

    used: כל איור שהפירוש בריפו מפנה אליו (דף מטקסט). old: גרסה ישנה של
    איור שהוחלף בשם חדש. שניהם אינם "שקף שהוסר", והכרטיס לא מציג אותם.
    (מה שבגיליון — הניהול שואל את הגיליון בעצמו.) מחזיר True כשהקובץ השתנה.
    """
    used = set()
    for p in ref_files():
        if os.path.relpath(p, ROOT).startswith(os.path.join('tools', 'iyurim')):
            continue                          # קטלוג לסגנון, לא הפניה
        try:
            used.update(PATH_RE.findall(io.open(p, encoding='utf-8').read()))
        except Exception:                      # noqa: BLE001
            pass
    try:
        old = sorted(set(x[0] for x in json.load(io.open(LOG, encoding='utf-8'))))
    except Exception:                          # noqa: BLE001
        old = []
    body = json.dumps({'used': sorted(used), 'old': old}, ensure_ascii=False,
                      separators=(',', ':')) + '\n'
    try:
        cur = io.open(INUSE, encoding='utf-8').read()
    except IOError:
        cur = ''
    if cur == body:
        return False
    io.open(INUSE, 'w', encoding='utf-8').write(body)
    try:
        git('add', '--', os.path.relpath(INUSE, ROOT))
    except Exception:                          # noqa: BLE001
        pass
    return True


def main():
    dry = '--dry' in sys.argv
    base = base_ref()
    done, kept = [], []
    for p in changed(base):
        full = os.path.join(ROOT, p)
        if not os.path.isfile(full):
            continue
        data = open(full, 'rb').read()
        try:
            prev = git('show', '%s:%s' % (base, p))
        except Exception:                      # noqa: BLE001
            continue
        if prev == data:
            continue
        if re.match(r'^\d+\.[A-Za-z]+$', os.path.basename(p)):
            kept.append(p)
            continue
        np_ = new_name(p, data)
        refs = fix_refs(p, np_, dry)
        if not dry:
            open(os.path.join(ROOT, np_), 'wb').write(data)
            open(full, 'wb').write(prev)
            log_pair(p, np_)
            try:
                git('add', '--', np_, p, os.path.relpath(LOG, ROOT), *refs)
            except Exception:                  # noqa: BLE001
                pass
        done.append((p, np_, refs))
    for p, np_, refs in done:
        print('איור שהוחלף קיבל שם חדש: %s -> %s (הפניות בריפו: %d)%s' %
              (p, os.path.basename(np_), len(refs), ' [ניסיון]' if dry else ''))
    for p in kept:
        print('%s הוחלף באותו שם (קובץ ממוספר - נשאר בשמו; התיקון ב-sw.js מגן עליו)' % p)
    if not dry and write_inuse():
        print('עודכן slides/inuse.json - להוסיף לקומיט')
    if not done and not kept:
        print('אין איור שהוחלף באותו שם')
    elif done and not dry:
        print('ההפניות בגיליון יוחלפו אחרי הדחיפה (slide-swap.yml). להוסיף לקומיט.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
