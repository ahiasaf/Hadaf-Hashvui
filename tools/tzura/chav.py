#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ביאור החברותא לקטעים של דף מטקסט (9.12).

הקטעים של הדף הבנוי (app.py) נשאו רק את לשון הגמרא (`c.h`). כאן ה-`c.h` של כל קטע
נבנה מביאור החברותא (chav/<מסכת>/<דף>.json, מ-tools/build-chavruta.py) — כמו בדף רגיל:
מודגש = לשון הגמרא, ואחריו הביאור.

איך מחלקים: האותיות המודגשות של הביאור מיושרות מול אותיות הגמרא של הקטעים (וילנא,
אותיות עבריות בלבד — בלי ניקוד ופיסוק). תחילת כל קטע בגמרא → המקום שלה בביאור, והחיתוך
בתחילת המילה. ביאור שבא אחרי לשון הגמרא שייך לקטע שלה.

    python3 tools/tzura/chav.py megila י      # כל הגרסאות של הדף ב-daf-auto (רגיל, מפוסק, גופנים)
"""
import difflib
import glob
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
HEB = re.compile(r'[א-ת]')
FOOT = re.compile(r'\s*\(\d{1,4}\)')
HEAD = re.compile(r'^\s*דף\s+\S+\s*-\s*[אב]\s*$')


GEM = dict(zip('אבגדהוזחטיכלמנסעפצקרשת', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]))


def gem(d):
    return sum(GEM.get(ch, 0) for ch in d)


def near(mas, daf, step):
    """שם הקובץ של הדף הקודם/הבא ב-chav/<מסכת>/, או None"""
    n = gem(daf) + step
    for f in os.listdir(os.path.join(ROOT, 'chav', mas)):
        if f.endswith('.json') and gem(f[:-5]) == n:
            return f[:-5]
    return None


def chav_chars(mas, daf):
    """רצף התווים של הביאור: (תו, מודגש, פסקה). מסביב — שלוש פסקאות מסוף הדף הקודם ומתחילת הבא:
    בחברותא פסקה שמתחילה בסוף עמוד נכתבת לפעמים בקובץ של הדף הבא (ולהפך), והחיתוך (split) לוקח
    בדיוק מהמילה הראשונה של הדף עד האחרונה שלו — לא לפי הכותרת "דף י - א" (אחיאסף, 10.12)."""
    p = os.path.join(ROOT, 'chav', mas, daf + '.json')
    if not os.path.exists(p):
        return None
    pars = []
    pv, nx = near(mas, daf, -1), near(mas, daf, 1)
    if pv:
        pars += json.load(open(os.path.join(ROOT, 'chav', mas, pv + '.json'), encoding='utf-8'))[-3:]
    pars += json.load(open(p, encoding='utf-8'))
    if nx:
        pars += json.load(open(os.path.join(ROOT, 'chav', mas, nx + '.json'), encoding='utf-8'))[:3]
    out = []
    for pi, par in enumerate(pars):
        if HEAD.match(''.join(r[0] for r in par)):   # "דף י - א" — כותרת, לא ביאור
            continue
        cs = [(ch, 1 if b else 0, pi) for t, b in par for ch in t]
        # מספרי ההערות של החברותא — "(325)" — יורדים (אחיאסף, 10.12), וגם הרווח שלפני סימן שנשאר אחריהם
        txt = ''.join(c[0] for c in cs)
        drop = set()
        for m in FOOT.finditer(txt):
            drop.update(range(m.start(), m.end()))
        cs = [c for i, c in enumerate(cs) if i not in drop]
        txt = ''.join(c[0] for c in cs)
        drop = set(i for i in range(len(cs)) if cs[i][0].isspace() and re.match(r'\s*[.,:;]', txt[i:]))
        out.extend(c for i, c in enumerate(cs) if i not in drop)
    return out


def seg_html(chars):
    pars, cur, pi = [], [], None
    for ch, b, p in chars:
        if p != pi and cur:
            pars.append(cur); cur = []
        pi = p
        cur.append((ch, b))
    if cur:
        pars.append(cur)
    out = []
    for par in pars:
        s, run, rb = '', '', None
        for ch, b in par:
            if b != rb and run:
                s += ('<b>%s</b>' % html.escape(run, quote=False)) if rb else html.escape(run, quote=False)
                run = ''
            rb = b
            run += ch
        if run:
            s += ('<b>%s</b>' % html.escape(run, quote=False)) if rb else html.escape(run, quote=False)
        s = re.sub(r'\s+', ' ', s).strip()
        s = s.replace(' </b>', '</b> ').replace('<b> ', ' <b>').strip()
        if s:
            out.append('<p>' + s + '</p>')
    return ''.join(out)


def split(chars, segs):
    """segs: [(מזהה, טקסט וילנא)] → {מזהה: html}

    מילה מקדימה שבסוף קטע — "כתיב:", "ומקשינן:", "שנינו במשנתינו:" — היא הפתיחה של הקטע הבא (אחיאסף, 28.12),
    ולכן החיתוך זז אחורה אל תחילתה (`lead`)."""
    bold = [i for i, c in enumerate(chars) if c[1] and HEB.match(c[0])]
    bs = ''.join(chars[i][0] for i in bold)
    vs, starts = '', []
    for _, t in segs:
        starts.append(len(vs))
        vs += ''.join(HEB.findall(t))
    sm = difflib.SequenceMatcher(None, vs, bs, autojunk=False)
    blocks = sm.get_matching_blocks()
    hit = set(bold[j + d] for i, j, n in blocks for d in range(n))   # אותיות מודגשות שהן לשון הגמרא שבדף

    def at(x):   # מקום באותיות הגמרא → מקום ברצף המודגש
        for i, j, n in blocks:
            if i <= x < i + n:
                return j + (x - i)
            if i > x:
                return j
        return len(bs)
    def back(c):   # לתחילת המילה (באותה פסקה)
        while 0 < c < len(chars) and not chars[c - 1][0].isspace() and chars[c - 1][2] == chars[c][2]:
            c -= 1
        return c
    STOP = '.!?]:'

    def words(i, j):
        t = ''.join(ch[0] for ch in chars[i:j])
        return len(t.split()) if HEB.search(t) else 0

    def left(i, j):   # נשאר ביאור בקטע הקודם
        return HEB.search(''.join(ch[0] for ch in chars[i:j]))

    def lead(c, lo):
        """פתיחה של הקטע הבא שנשארה בסוף הקודם — "כתיב:", "ומקשינן:", "שנינו במשנתינו:", "והכי", "אי תימא"
        (אחיאסף, 28.12): הביאור שלפני לשון הגמרא הראשונה של הקטע, עד סוף המשפט שלפניו, עובר לקטע הבא."""
        while c < len(chars):
            pi, new = chars[c][2], None
            i = c
            while i - 1 > lo and chars[i - 1][2] == pi and (i - 1) not in hit:
                i -= 1
            if (i - 1 <= lo or chars[i - 1][2] != pi) and i < c and words(i, c) <= 20:
                new = i   # כל מה שלפני הגמרא בפסקה — בלי לשון גמרא — שייך לקטע הבא
            else:
                j = c
                while j - 1 > lo and chars[j - 1][0].isspace():
                    j -= 1
                if j - 1 > lo and chars[j - 1][0] == ':' and (j - 1) not in hit:
                    j -= 1
                q = chars[j][2] if j < c else (chars[j - 1][2] if j > 0 else pi)
                i = j
                while i - 1 > lo and chars[i - 1][2] == q and (i - 1) not in hit and chars[i - 1][0] not in STOP:
                    i -= 1
                ok = i - 1 <= lo or chars[i - 1][2] != q or chars[i - 1][0] in STOP
                # בפסקה הקודמת — רק מילה מקדימה שנגמרת בנקודתיים
                if q != pi and not (j < len(chars) and chars[j][0] == ':' or (j > i and chars[c - 1][0] == ':')):
                    ok = ok and ''.join(ch[0] for ch in chars[i:c]).rstrip().endswith(':')
                while i < c and chars[i][0].isspace():
                    i += 1
                t = ''.join(ch[0] for ch in chars[i:c]).strip()
                if not t.endswith(':'):   # בלי נקודתיים — רק מילה-שתיים שפותחות משפט ("והכי", "ומאי", "אי תימא")
                    ok = ok and words(i, c) <= 3 and ',' not in t and '-' not in t
                if ok and i < c and 0 < words(i, c) <= 15:
                    new = i
            if new is None or new >= c or not left(lo, new):
                return c
            c = new
        return c
    cuts = []
    for k, x in enumerate(starts):
        j = at(x)
        c = bold[j] if j < len(bold) else len(chars)
        c = back(c)
        if cuts:
            c = max(lead(c, cuts[-1]), cuts[-1])
        cuts.append(c)
    # הסוף: אחרי האות האחרונה של הגמרא בדף — עד לשון הגמרא הבאה (של הדף הבא), כולל הביאור שבאמצע
    jl = at(len(vs) - 1) + 1 if vs else len(bold)
    c = back(bold[jl]) if jl < len(bold) else len(chars)
    cuts.append(max(lead(c, cuts[-1]), cuts[-1]))
    return {segs[k][0]: seg_html(chars[cuts[k]:cuts[k + 1]]) for k in range(len(segs))}


def fill(path, chars):
    a = json.load(open(path, encoding='utf-8'))
    segs, seen = [], set()
    recs = [json.loads(r[3]) for r in a['rows']]
    for rec in recs:
        for st in rec['steps']:
            if st['id'] not in seen:
                seen.add(st['id'])
                segs.append((st['id'], st['c'].get('v') or st['c']['text']))
    hs = split(chars, segs)
    # מה שאחיאסף תיקן בביאור בדף (edit_apply.py → chavfix/) גובר על החלוקה האוטומטית
    mas, daf = a['mas'], a['daf']
    fx = os.path.join(HERE, 'chavfix', '%s_%s.json' % (mas, daf))
    if os.path.exists(fx):
        for k, v in json.load(open(fx, encoding='utf-8')).items():
            if k in hs:
                hs[k] = v
    for rec, row in zip(recs, a['rows']):
        for st in rec['steps']:
            if hs.get(st['id']):
                st['c']['h'] = hs[st['id']]
        row[3] = json.dumps(rec, ensure_ascii=False)
    json.dump(a, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
    return sum(1 for v in hs.values() if v), len(segs)


def main(mas, daf):
    chars = chav_chars(mas, daf)
    if not chars:
        print('אין ביאור חברותא ל-%s %s (chav/)' % (mas, daf)); return
    for p in sorted(set(glob.glob(os.path.join(ROOT, 'daf-auto', mas, daf + '.*json')) + [os.path.join(ROOT, 'daf-auto', mas, daf + '.json')])):
        if os.path.exists(p):
            n, t = fill(p, chars)
            print('%s: %d/%d קטעים עם ביאור' % (os.path.basename(p), n, t))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
