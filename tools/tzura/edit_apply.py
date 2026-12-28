#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
עריכת הדף מטקסט מתוך הדף האינטראקטיבי (10.12) — איחוד קטעים, פיצול קטע, תיקון ביאור החברותא.

אחיאסף עורך בתצוגת ניהול (learn.html, `tzd*`); כל פעולה היא שורה בלשונית "עריכת דף" (?tzd=list):
    [סוג, מזהה הקטע, טקסט, זמן]
    merge  · מזהה   ·                — הקטע מתאחד עם הבא אחריו (המזהה של הבא נכנס ל-also שלו)
    split  · מזהה   · a:12:3 [@zxxxx] — קטע חדש מתחיל במילה הזו (עמוד:שורה:מילה, מ-0); @ — המזהה שהדף כבר נתן לו
    chav   · מזהה   · <p>…</p>         — ביאור החברותא של הקטע, כפי שתוקן (chavfix/, chav.py)

כל פעולה נכנסת פעם אחת (edits/applied.json). מה שמשתנה:
    seg/<מסכת>_<דף>.txt     — נכתב מחדש: מילה כמספר (=N), מזהה קבוע לכל קטע (@…), ומה שאוחד (+…)
    pisuk/<מסכת>_<דף>.txt   — אותן מילים, מקובצות לפי הקטעים החדשים
    peirush/<מסכת>_<דף>.txt — "קטע N" → "קטע @מזהה" (המספרים זזים, המזהים לא)
    chavfix/<מסכת>_<דף>.json
מריץ אותו .github/workflows/tz-pisuk.yml, **אחרי** pisuk_apply.py (שממפה פיסוק לפי הקטעים הישנים).

    python3 tools/tzura/edit_apply.py megila י rows.json
"""
import hashlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import app      # noqa: E402
import pisuk    # noqa: E402


def new_id(mas, daf, pos, taken):
    abc = 'abcdefghjkmnpqrstuvwxyz'
    salt = ''
    while True:
        hx = hashlib.md5(('tz|%s|%s|split|%s%s' % (mas, daf, pos, salt)).encode()).hexdigest()
        z = 'z' + ''.join(abc[int(hx[i:i + 2], 16) % len(abc)] for i in range(0, 8, 2))
        if z not in taken:
            return z
        salt += '+'


def key(p):
    am, li, wi = p
    return ('ab'.index(am), li, wi)


def main(mas, daf, rows_file):
    rows = json.load(open(rows_file, encoding='utf-8'))
    pages = {am: app.load_page(mas, daf, am) for am in 'ab'
             if os.path.exists(os.path.join(HERE, 'build', mas, '%s_%s%s.json' % (mas, daf, am)))}   # מגילה לב.: עמוד אחד
    meta = []
    starts, end = app.read_seg(mas, daf, meta)
    old_ids = app.seg_ids(mas, daf)
    segs = []
    for (am, li, w, k), (id_, also), sid in zip(starts, meta, old_ids):
        segs.append({'p': (am, li, app.word_idx(pages[am], li, w, k)), 'id': sid, 'also': list(also)})
    e = (end[0], end[1], app.word_idx(pages[end[0]], end[1], end[2], end[3]) + 1)

    edir = os.path.join(HERE, 'edits'); os.makedirs(edir, exist_ok=True)
    af = os.path.join(edir, 'applied.json')
    applied = json.load(open(af)) if os.path.exists(af) else []
    cdir = os.path.join(HERE, 'chavfix'); os.makedirs(cdir, exist_ok=True)
    cf = os.path.join(cdir, '%s_%s.json' % (mas, daf))
    chavfix = json.load(open(cf, encoding='utf-8')) if os.path.exists(cf) else {}

    changed = False
    for kind, id_, text, ts in sorted(rows, key=lambda r: r[3]):
        tag = '%s|%s|%s|%s|%s' % (mas, daf, kind, id_, ts)
        if tag in applied:
            continue
        applied.append(tag)
        ix = [i for i, s in enumerate(segs) if s['id'] == id_]
        if kind == 'chav':
            chavfix[id_] = text
            print('ביאור:', id_)
            continue
        if not ix:
            print('קטע לא מוכר (%s):' % kind, id_); continue
        i = ix[0]
        if kind == 'merge':
            if i + 1 >= len(segs):
                print('אין קטע אחרי', id_); continue
            b = segs.pop(i + 1)
            segs[i]['also'] += [x for x in [b['id']] + b['also'] if x not in segs[i]['also']]
            chavfix.pop(id_, None); chavfix.pop(b['id'], None)
            print('איחוד:', id_, '+', b['id']); changed = True
        elif kind == 'split':
            m = re.match(r'^([ab]):(\d+):(\d+)(?: @(z[a-z]{4,8}))?$', text or '')
            if not m:
                print('מקום לא תקין:', text); continue
            p = (m.group(1), int(m.group(2)), int(m.group(3)))
            nxt = segs[i + 1]['p'] if i + 1 < len(segs) else e
            if not (key(segs[i]['p']) < key(p) < key(nxt)):
                print('המקום אינו בתוך הקטע:', id_, text); continue
            taken = set(s['id'] for s in segs) | set(x for s in segs for x in s['also'])
            # המזהה שהדף כבר נתן לקטע החדש (הפיצול הוצג אצל אחיאסף מיד) — כדי שמה שייכתב לקטע שם יישאר שלו
            nid = m.group(4) if m.group(4) and m.group(4) not in taken else new_id(mas, daf, '%s:%s:%s' % m.group(1, 2, 3), taken)
            segs.insert(i + 1, {'p': p, 'id': nid, 'also': []})
            chavfix.pop(id_, None)
            print('פיצול:', id_, '→', nid); changed = True

    # seg — מילה כמספר, מזהה לכל קטע
    with open(os.path.join(HERE, 'seg', '%s_%s.txt' % (mas, daf)), 'w', encoding='utf-8') as f:
        f.write('# חלוקה לקטעים — %s %s. עמוד · שורה (מ-0) · =מילה (מ-0) · @מזהה קבוע · +מזהים שאוחדו לתוכו\n' % (mas, daf))
        f.write('# נכתב מחדש ב-edit_apply.py אחרי עריכה בדף. "end" — המילה האחרונה של הקטע האחרון.\n')
        for s in segs:
            am, li, wi = s['p']
            f.write('%s %d =%d @%s%s\n' % (am, li, wi, s['id'], (' +' + ','.join(s['also'])) if s['also'] else ''))
        f.write('end %s %d %s%s\n' % (end[0], end[1], end[2], (' #%d' % end[3]) if end[3] != 1 else ''))

    # pisuk — אותן מילים, לפי הקטעים החדשים
    parts = pisuk.read_src(mas, daf)
    flat = [w for name, ws in parts if name != 'שארית' for w in ws]
    rest = [ws for name, ws in parts if name == 'שארית']
    pts = [s['p'] for s in segs] + [e]
    cnt = [len(app.word_pos(pages, pts[n], pts[n + 1])) for n in range(len(segs))]
    if sum(cnt) != len(flat):
        raise SystemExit('הפיסוק: %d מילים בקטעים, %d בקובץ' % (sum(cnt), len(flat)))
    out, o = [], 0
    for n, c in enumerate(cnt):
        out.append('קטע %d · %s' % (n + 1, ' '.join(flat[o:o + c]))); o += c
    for ws in rest:
        out.append('שארית · ' + ' '.join(ws))
    with open(os.path.join(HERE, 'pisuk', '%s_%s.txt' % (mas, daf)), 'w', encoding='utf-8') as f:
        f.write('\n\n'.join(out) + '\n')

    # peirush — "קטע N" לפי המזהים הישנים
    pp = os.path.join(HERE, 'peirush', '%s_%s.txt' % (mas, daf))
    if os.path.exists(pp):
        src = open(pp, encoding='utf-8').read()
        src = re.sub(r'^קטע (\d+)(\s*·)', lambda m: 'קטע @%s%s' % (old_ids[int(m.group(1)) - 1], m.group(2))
                     if int(m.group(1)) <= len(old_ids) else m.group(0), src, flags=re.M)
        open(pp, 'w', encoding='utf-8').write(src)

    json.dump(chavfix, open(cf, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    json.dump(applied, open(af, 'w'), ensure_ascii=False, indent=0)
    print('קטעים: %d%s' % (len(segs), '' if changed else ' (בלי שינוי בחלוקה)'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
