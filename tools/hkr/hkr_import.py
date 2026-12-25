#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""מצב הכרעה: איסוף הנקודות הפתוחות של הכותבים לקובץ hkr/points.json.

כל נקודה נלקחת כמו שהיא כתובה בקובץ - לא מנסחים ולא ממציאים.
מקורות שהסקריפט מכיר:
  * קובץ הפירוש של המספר (peirush.txt): הפרקים "=== נקודות פתוחות ===" ו-"=== מקומות שרוככו ===".
  * מחברת הלמדן (lamdan.md): הפרק "## ... נקודות פתוחות ...".
המזהה של הקטע: מזהה שמופיע בנקודה עצמה (@zabcd, (zabcd), [abcd5]) אם הוא מזהה של קטע בדף;
אחרת "קטע N" לפי סדר הקטעים (קובץ החלוקה של הדף מטקסט, או הטבלאות במחברת הלמדן).
נקודה בלי קטע נשמרת לדף כולו.

שימוש:
  python3 tools/hkr/hkr_import.py --mas megila --daf יב --file .../megila_יב.peirush.txt \
      [--ids tools/tzura/seg/megila_יב.txt | --ids .../megila_יב.lamdan.md | --ids cell.json] [--dry]
הנקודות החדשות נוספות ל-hkr/points.json (מזהה נקודה = hash של הטקסט, ולכן ריצה חוזרת על
אותו קובץ אינה מוסיפה כפולות). --dry - רק מדפיס. אחר כך: preflight, קומיט ודחיפה.
מה שאחיאסף עונה ומכריע נשמר בלשונית "הכרעות" בגיליון (שורה לכל נקודה שנגע בה).
"""
import argparse, hashlib, json, re, sys, datetime

import os
POINTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'hkr', 'points.json')
GEM = dict(zip('אבגדהוזחטיכלמנסעפצקרשת', [1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400]))

def daf_num(d):
    return sum(GEM.get(c, 0) for c in d)

def ids_from(path):
    """רשימת מזהי הקטעים לפי הסדר (ריקה אם הסדר לא ידוע), וקבוצת כל המזהים."""
    txt = open(path, encoding='utf-8').read()
    if path.endswith('.json'):
        d = json.loads(txt)
        if isinstance(d, str): d = json.loads(d)
        ks = [k for k in d if not k.startswith('__')]
        return [], set(ks)
    if re.search(r'^[ab] \d+ =\d+ @', txt, re.M):          # קובץ חלוקה של דף מטקסט
        order = re.findall(r'^[ab] \d+ =\d+ @([a-z]+)', txt, re.M)
        return order, set(order)
    num = {}
    for line in txt.splitlines():
        if not (line.startswith('#') or re.match(r'^\d+\.\s', line)):
            continue
        m = re.search(r'(?:קטע\s+)?(\d+)\.?\s*[\[(]@?([a-z0-9]{5})[\])]', line) or \
            re.match(r'^(\d+)\.\s+([a-z0-9]{5})\s+·', line) or \
            re.match(r'^#+\s*(\d+)\.\s*\[([a-z0-9]{5})\]', line)
        if m and int(m.group(1)) not in num:
            num[int(m.group(1))] = m.group(2)
    for n, i in re.findall(r'(\d+)=([a-z0-9]{5})\b', txt):     # "טבלת המזהים" 1=zsmfq · 2=...
        num.setdefault(int(n), i)
    order = [num[k] for k in sorted(num)] if num and sorted(num) == list(range(1, len(num) + 1)) else []
    return order, set(num.values())

def items(path):
    """[(סוג, טקסט)] מהפרקים המוכרים."""
    lines = open(path, encoding='utf-8').read().splitlines()
    out, kind, cur = [], None, None
    def flush():
        nonlocal cur
        if cur and kind:
            t = re.sub(r'\s+', ' ', cur).strip()
            if t and t not in ('אין', 'אין.'):
                out.append((kind, t))
        cur = None
    for ln in lines:
        s = ln.strip()
        if s.startswith('==='):
            flush()
            kind = 'נקודה פתוחה' if 'נקודות פתוחות' in s else ('מקום שרוכך' if 'שרוככו' in s else None)
            continue
        if re.match(r'^#{1,3}\s', s):
            flush()
            kind = 'נקודה פתוחה' if 'נקודות פתוחות' in s else None
            continue
        if kind and (s == '---'):
            flush(); kind = None; continue
        if not kind:
            continue
        m = re.match(r'^(?:[-•*]|\d+\.)\s+(.*)$', s)
        if m:
            flush(); cur = m.group(1)
        elif s and cur is not None:
            cur += ' ' + s
        elif not s:
            flush()
    flush()
    return out

def seg_of(text, order, known):
    head = text[:160]
    for tok in re.findall(r'(?<![A-Za-z0-9])@?([a-z0-9]{5})(?![A-Za-z0-9])', head):
        if tok in known:
            return tok, (order.index(tok) + 1 if tok in order else '')
    m = re.search(r'קטע(?:ים)?\s+(\d+)', head)
    if m and order and 1 <= int(m.group(1)) <= len(order):
        n = int(m.group(1))
        return order[n - 1], n
    return '', (int(m.group(1)) if m else '')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mas', required=True)
    ap.add_argument('--daf', required=True)
    ap.add_argument('--file', required=True)
    ap.add_argument('--ids', action='append', default=[])
    ap.add_argument('--src', default='')
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    order, known = [], set()
    for p in a.ids:
        o, k = ids_from(p)
        if o and not order: order = o
        known |= k
    known |= set(order)
    src = a.src or ('למדן' if 'lamdan' in a.file else 'מספר')
    fname = a.file.replace('\\', '/').split('/')[-1]
    try:
        db = json.load(open(POINTS, encoding='utf-8'))
    except (IOError, ValueError):
        db = {'v': 1, 'points': []}
    have = set(x['id'] for x in db['points'])
    today = datetime.date.today().isoformat()
    rows, seen = [], set()
    for kind, text in items(a.file):
        pid = a.mas + str(daf_num(a.daf)) + '-' + hashlib.sha1(text.encode('utf-8')).hexdigest()[:6]
        if pid in have or pid in seen:
            continue
        seen.add(pid)
        seg, n = seg_of(text, order, known)
        rows.append({'id': pid, 'mas': a.mas, 'daf': a.daf, 'seg': seg, 'n': n, 'kind': kind,
                     'src': src, 'file': fname, 'text': text, 'at': today})
    sys.stderr.write('%d נקודות חדשות, %d בלי קטע\n' % (len(rows), sum(1 for r in rows if not r['seg'])))
    if a.dry:
        json.dump(rows, sys.stdout, ensure_ascii=False, indent=1)
        return
    db['points'].extend(rows)
    with open(POINTS, 'w', encoding='utf-8') as f:
        json.dump(db, f, ensure_ascii=False, indent=0)
        f.write('\n')

if __name__ == '__main__':
    main()
