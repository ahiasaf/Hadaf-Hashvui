# -*- coding: utf-8 -*-
"""מצב האיור לכל קטע בדף מטקסט — נקבע מראש, בבנייה (app.py).

'btn' — ההדגשה כולה בטור הגמרא המרכזי (`core`): לתלמיד כפתור "איור".
'in'  — ההדגשה גולשת לטור רש"י או תוספות (מספיק צד אחד): האיור בראש
        הפירוש לנוער, בלי כפתור.
קטע שחוצה עמוד — אם אחד החלקים גולש, שניהם 'in'.
אותו חשבון כמו illGeo_ ב-learn.html (שמשמש לדף סרוק).

הרצה ישירה מעדכנת קבצים קיימים בלי בנייה מחדש:
  python3 tools/tzura/ill.py daf-auto/megila/י.json ...
"""
import json
import sys

EPS = 0.02


def flat_lines(zones):
    out = []
    for z in zones or []:
        for l in z.get('lines') or []:
            out.append((l[0], l[1], z['a'], z['b']))
    out.sort(key=lambda q: q[0])
    return out


def spills(rec, g):
    core = rec.get('core') or []
    ls = flat_lines(rec.get('zones'))
    if len(core) < 2 or core[0] is None or core[1] is None:
        nz = None
        for z in rec.get('zones') or []:
            if z.get('lines') and z['b'] > z['a'] and (nz is None or z['b'] - z['a'] < nz['b'] - nz['a']):
                nz = z
        if not nz:
            return False
        core = [nz['a'], nz['b']]
    f, t = g['from'], g['to']
    if f['line'] > t['line']:
        f, t = t, f
    for i in range(f['line'], min(t['line'], len(ls) - 1) + 1):
        a, x2 = ls[i][2], ls[i][3]
        w = x2 - a
        hi = x2 - w * f['x'] if i == f['line'] else x2
        lo = x2 - w * t['x'] if i == t['line'] else a
        if hi - lo <= 0.001:
            continue          # שורה בלי הדגשה (הקטע מתחיל בסופה או נגמר בתחילתה)
        if hi > core[1] + EPS or lo < core[0] - EPS:
            return True
    return False


def mark(recs):
    """recs — הרשומות של שני העמודים (dict עם zones/core/steps). כותב 'ill' בכל צעד."""
    side = {}
    for rec in recs:
        for s in rec.get('steps') or []:
            k = s.get('id') or id(s)
            side[k] = side.get(k, False) or spills(rec, s['g'])
    for rec in recs:
        for s in rec.get('steps') or []:
            s['ill'] = 'in' if side[s.get('id') or id(s)] else 'btn'


def mark_file(path):
    a = json.load(open(path, encoding='utf-8'))
    recs = [json.loads(r[3]) for r in a['rows']]
    mark(recs)
    for r, rec in zip(a['rows'], recs):
        r[3] = json.dumps(rec, ensure_ascii=False)
    json.dump(a, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
    return [(s.get('id'), s['ill']) for rec in recs for s in rec.get('steps') or []]


if __name__ == '__main__':
    for p in sys.argv[1:]:
        r = mark_file(p)
        print(p, sum(1 for _, m in r if m == 'in'), '/', len(r), 'גולשים')
