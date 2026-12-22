#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
רשימת הקבצים של ה-Service Worker — `sw-files.json` (8.99.886).

למה זה קיים
-----------
עד עכשיו כל גרסה חדשה מחקה את כל המטמון שבטלפון, וכל טלפון הוריד
מחדש כ-60 קבצים, גם אם השתנה רק אחד. וכל פתיחה של האפליקציה בדקה
מול השרת כל קובץ קוד (כ-28 בקשות), גם כשלא השתנה דבר. זה מה שהביא
את חשבון Vercel קרוב למכסת הבקשות החודשית.

עכשיו לכל קובץ יש טביעה (16 תווים ראשונים של SHA-256 של התוכן).
ה-Service Worker מוריד את הרשימה פעם אחת בכל גרסה, מעתיק מהמטמון
הישן כל קובץ שהטביעה שלו לא השתנתה, ומוריד רק את מה שהשתנה. ובין
גרסה לגרסה הקוד מוגש מהטלפון בלי לפנות לשרת.

`ver` = DAF_REV מ-data.js בזמן היצירה. רשימה שנוצרה לפני העלאת
הגרסה (כלומר ישנה) — ה-SW מזהה ש-ver לא תואם ל-CACHE_NAME, לא סומך
עליה, וחוזר להתנהגות הישנה (הורדה מלאה, רשת קודם). כלומר רשימה
ישנה עולה בבקשות, אבל לא שוברת.

`FILES_REV` נכתב לתוך sw.js — כך כל שינוי בקובץ שברשימה משנה את
sw.js, והטלפונים קולטים אותו.

שימוש
-----
    python3 tools/swfiles.py          # כותב sw-files.json ו-FILES_REV
    python3 tools/swfiles.py --check  # רק בודק (preflight/CI)

**להריץ אחרי כל שינוי ולפני דחיפה.** preflight מריץ אותו בעצמו
(כותב כשמריצים מקומית, ונכשל ב-CI אם הרשימה ישנה).

מה ברשימה — רשימה סגורה (לא "הכול חוץ מ..."):
קבצים בשורש (קוד, עיצוב, תמונות, מניפסטים) ותיקיות שלא בוט כותב
אליהן. **לא** ברשימה, ולכן ממשיכים בדיוק כמו קודם: daf/ (בוט + ?v=),
sugya/, chav/, hq-imgs/, daf-auto/ (בוטים מעדכנים בלי להעלות גרסה),
promo/ (וידאו), api/, וכל מה שלא מוגש באתר.
"""
import hashlib
import io
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TOP_EXT = ('.html', '.js', '.css', '.json', '.png', '.jpg', '.jpeg', '.webp',
           '.svg', '.ico', '.txt', '.xml', '.woff2', '.gif')
DIRS = ('fonts/', 'guidepics/', 'joinpics/', 'inst-logos/', 'weekpics/',
        'm/', 'mh/', 'mt/', 'slides/', 'sfarim/', 'hasaa-books/', 'vendor/',
        'voicetest/', 'chanuka-covers/', 'flyer/')
SKIP_TOP = {'sw.js', 'sw-files.json', 'vercel.json', 'package.json',
            'package-lock.json'}
MEDIA = ('.mp4', '.mp3', '.m4a', '.wav', '.webm', '.mov', '.ogg')


def tracked():
    try:
        out = subprocess.check_output(['git', '-C', ROOT, 'ls-files', '-z'],
                                      stderr=subprocess.DEVNULL)
        return [p for p in out.decode('utf-8').split('\0') if p]
    except Exception:                          # noqa: BLE001
        res = []
        for d, _, fs in os.walk(ROOT):
            if '/.git' in d:
                continue
            for f in fs:
                res.append(os.path.relpath(os.path.join(d, f), ROOT))
        return res


def wanted(p):
    low = p.lower()
    if low.endswith(MEDIA):
        return False
    if '/' not in p:
        return p not in SKIP_TOP and low.endswith(TOP_EXT)
    return p.startswith(DIRS) and not low.endswith(('.md', '.py'))


def build():
    files = {}
    for p in sorted(tracked()):
        if not wanted(p) or not os.path.isfile(os.path.join(ROOT, p)):
            continue
        with open(os.path.join(ROOT, p), 'rb') as fh:
            files[p] = hashlib.sha256(fh.read()).hexdigest()[:16]
    data = io.open(os.path.join(ROOT, 'data.js'), encoding='utf-8').read()
    m = re.search(r"DAF_REV\s*=\s*'([^']+)'", data)
    ver = m.group(1) if m else ''
    body = json.dumps({'ver': ver, 'files': files}, ensure_ascii=False,
                      separators=(',', ':'), sort_keys=True)
    rev = hashlib.sha256(body.encode('utf-8')).hexdigest()[:12]
    return body, rev, len(files)


SW_PAT = re.compile(r"var FILES_REV = '[^']*';")


def current():
    try:
        old = io.open(os.path.join(ROOT, 'sw-files.json'), encoding='utf-8').read()
    except IOError:
        old = ''
    sw = io.open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
    m = SW_PAT.search(sw)
    return old, sw, (m.group(0) if m else '')


def main(argv):
    body, rev, n = build()
    old, sw, line = current()
    want = "var FILES_REV = '%s';" % rev
    fresh = (old == body and line == want)
    if '--check' in argv:
        if fresh:
            print('sw-files.json תקין (%d קבצים)' % n)
            return 0
        print('sw-files.json ישן — להריץ: python3 tools/swfiles.py')
        return 1
    if not line:
        print('לא מצאתי FILES_REV ב-sw.js')
        return 1
    if fresh:
        print('sw-files.json כבר עדכני (%d קבצים)' % n)
        return 0
    io.open(os.path.join(ROOT, 'sw-files.json'), 'w', encoding='utf-8').write(body)
    io.open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(SW_PAT.sub(want, sw))
    print('עודכן sw-files.json (%d קבצים) ו-FILES_REV=%s — להוסיף לקומיט' % (n, rev))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
