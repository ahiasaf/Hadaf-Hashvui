#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""בדיקת עומס לחידון חנוכה — מול השרת החי, ללשונית הבדיקה בלבד (tst=1).

100, ואז 300, ואז 500 שליחות כמעט בו זמנית (פיזור של כמה שניות), כל אחת
עם ניסיון חוזר כמו בטלפון (המתנה שגדלה + פיזור). בסוף — ספירה בגיליון
(tchk: שורות, מזהי שליחה שונים, כפילויות) ומחיקת לשונית הבדיקה (tclean).
שמות מומצאים ("בדיקה …"). הרצה: Actions ← "חידון חנוכה — בדיקת עומס".
    API=... READ_KEY=... python3 tools/hqtest/load.py [100,300,500]
"""
import json, os, random, statistics, sys, threading, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

API, KEY = os.environ['API'], os.environ['READ_KEY']
SIZES = [int(x) for x in (sys.argv[1] if len(sys.argv) > 1 else '100,300,500').split(',')]
SPREAD, TRIES = 4.0, 6
LK = os.environ.get('LK', '')


def get(q, timeout=90):
    t0 = time.time()
    try:
        with urllib.request.urlopen(API + '?' + urllib.parse.urlencode(q), timeout=timeout) as r:
            body = r.read().decode('utf-8', 'replace')
        try:
            return json.loads(body), time.time() - t0, ''
        except ValueError:
            return None, time.time() - t0, 'html'
    except Exception as e:
        return None, time.time() - t0, type(e).__name__


def run(n, k, tag):
    lat, res, lock = [], [], threading.Lock()
    kinds = {}

    def one(i):
        time.sleep(random.random() * SPREAD)
        q = {'hq': 'put', 'tst': '1', 'k': k, 'u': 'L%s%05d' % (tag, i), 'g': 'ט', 'cl': str(i % 9 + 1),
             'n': 'בדיקה %s %d' % (tag, i), 'a': json.dumps({'q1': i % 4, 'q2': 0})}
        if LK != '':
            q['lk'] = LK
        for a in range(TRIES):
            d, s, why = get(q)
            with lock:
                lat.append(s)
                if not (d and d.get('status') == 'ok'):
                    w = why or (d or {}).get('status', 'none')
                    kinds[w] = kinds.get(w, 0) + 1
            if d and d.get('status') == 'ok':
                return a
            time.sleep(min(30, 2 * 2 ** a) + random.random() * 4)
        return -1

    t0 = time.time()
    with ThreadPoolExecutor(max_workers=n) as ex:
        res = list(ex.map(one, range(n)))
    wall = time.time() - t0
    ok = sum(1 for r in res if r >= 0)
    retried = sum(1 for r in res if r > 0)
    return {'n': n, 'ok': ok, 'pct': round(100.0 * ok / n, 1), 'retried': retried, 'lost': n - ok,
            'med': round(statistics.median(lat), 2), 'max': round(max(lat), 2), 'wall': round(wall, 1), 'errs': kinds}


def main():
    a, _, _ = get({'hq': 'adm', 'key': KEY})
    if not a or a.get('status') != 'ok':
        print('נכשל: אין גישה לניהול החידון', a)
        sys.exit(1)
    k, tot, out = a['k'], 0, []
    get({'hq': 'tclean', 'key': KEY})
    tag = time.strftime('%H%M%S')
    for n in SIZES:
        r = run(n, k, tag + str(n))
        tot += r['ok']
        time.sleep(15)
        c, _, _ = get({'hq': 'tchk', 'key': KEY})
        r['rows'], r['dupU'] = (c or {}).get('rows'), (c or {}).get('dupU')
        out.append(r)
        print('%(n)d: הצלחה %(pct)s%% (%(ok)d) · חציון %(med)ss · מקס %(max)ss · נשלחו שוב %(retried)d · '
              'אבדו %(lost)d · שורות בגיליון (מצטבר) %(rows)s · כפילויות %(dupU)s · זמן כולל %(wall)ss · תקלות %(errs)s' % r, flush=True)
        time.sleep(20)
    g, _, _ = get({'hq': 'tclean', 'key': KEY})
    clean = bool(g and g.get('gone'))
    passed = all(r['lost'] == 0 for r in out) and out[-1]['rows'] == tot and all((r['dupU'] or 0) == 0 for r in out) and clean
    print(('עבר' if passed else 'נכשל') + ' · ' + ' · '.join('%d: %s%% חציון %ss מקס %ss' % (r['n'], r['pct'], r['med'], r['max']) for r in out) +
          ' · כפילויות %s · ניקוי %s' % (out[-1]['dupU'], 'כן' if clean else 'לא'))


main()
