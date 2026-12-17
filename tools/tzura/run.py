# בניית מסכת (או טווח דפים) מקצה לקצה — בלי קריאה אנושית.
#   python3 tools/tzura/run.py taanit            # כל הדפים שיש להם סריקה
#   python3 tools/tzura/run.py taanit ט-יב       # טווח
# לכל עמוד: גאומטריה מהסריקה · OCR · סופי שורות מ-HebrewBooks (אם הורדו) · חלוקה · בדיקה מול הסריקה.
# הפלט: build/<מסכת>/<עמוד>.json (הדף הבנוי) · labels/<עמוד>.auto.txt · report/<מסכת>.md (הדוח).
import os, sys, json, shutil, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tz, auto, render, check
def main(mas, spec=None):
    t0 = time.time(); rows = []
    pages = tz.pages(mas, spec)
    bd = os.path.join(HERE, 'build', mas); os.makedirs(bd, exist_ok=True)
    keys = []
    for daf, amud in pages:
        k = tz.key(mas, daf, amud)
        try:
            tz.prep(mas, daf, amud)
            typ, flags = auto.auto(mas, daf, amud)
            shutil.copy(os.path.join(tz.OUT, k, 'daf.json'), os.path.join(bd, k + '.json'))
            # בדיקת עימוד (render.layout): שורות זו על זו / שורה שזזה מהדפוס — העמוד "לבדיקה"
            flags = list(flags) + [(0, '-', 'עימוד', 'עימוד: ' + b, '') for b in render.layout(k)]
            flags = flags + [(0, '-', 'צפיפות', 'צפיפות: ' + b, '') for b in render.squeeze(k)]
            keys.append(k); rows.append([k, typ, flags, None])
        except Exception as e:
            rows.append([k, None, [(0, '-', 'קריסה', str(e)[:200], '')], None])
    # בדיקה מול הסריקה — רק אם יש דפדפן (playwright)
    try:
        html = os.path.join(tz.OUT, 'check.html'); render.page(keys, html, '')
        lst = [[k, json.load(open(os.path.join(tz.OUT, k, 'daf.json')))['cols'][2][1] - json.load(open(os.path.join(tz.OUT, k, 'daf.json')))['cols'][0][0]] for k in keys]
        subprocess.run(['node', os.path.join(HERE, 'shot.js'), html, tz.OUT, json.dumps(lst)], check=True, timeout=1800)
        for r in rows:
            if r[1] is None: continue
            res = check.check(r[0])
            r[3] = [x for x in res if x[2] < 0.45]
    except Exception as e:
        print('הבדיקה מול הסריקה לא רצה:', e)
    # הדוח מצטבר: כל הרצה מעדכנת רק את העמודים שלה (report/<מסכת>.json), והטבלה נבנית מכולם.
    os.makedirs(os.path.join(HERE, 'report'), exist_ok=True)
    jf = os.path.join(HERE, 'report', mas + '.json')
    allr = json.load(open(jf)) if os.path.exists(jf) else {}
    for k, typ, flags, bad in rows:
        try: sr = json.load(open(os.path.join(tz.OUT, k, 'auto.json'))).get('src', {})
        except Exception: sr = {}
        src = ' · '.join('%s:%s' % (kk, sr.get(kk, '?')) for kk in 'grt')
        allr[k] = {'crash': typ is None, 'src': src, 'flags': [list(map(str, f)) for f in flags], 'bad': None if bad is None else [list(map(str, x)) for x in bad],
                   'at': time.strftime('%d.%m.%Y %H:%M')}
    json.dump(allr, open(jf, 'w'), ensure_ascii=False, indent=0)
    order = sorted(allr, key=lambda k: (tz.gnum(k.split('_')[1][:-1]), k[-1]))
    rep = ['# %s — דוח בנייה' % mas, '', 'עמוד "תקין" = אין שורות חשודות, ואף שורה לא סוטה מהסריקה (חפיפה מתחת ל-0.45).', '',
           '| עמוד | מקור (גמרא · רש"י · תוספות) | חשודות | סוטות מהסריקה | מצב | נבנה |', '|---|---|---|---|---|---|']
    ok = 0
    for k in order:
        x = allr[k]; st = 'קריסה' if x['crash'] else ('תקין' if not x['flags'] and not x['bad'] else 'לבדיקה'); ok += st == 'תקין'
        rep.append('| %s | %s | %d | %s | %s | %s |' % (k, x['src'], len(x['flags']), '?' if x['bad'] is None else len(x['bad']), st, x['at']))
    rep += ['', '**%d מתוך %d עמודים תקינים.**' % (ok, len(order)), '', '## פירוט העמודים לבדיקה', '']
    for k in order:
        x = allr[k]
        if not x['flags'] and not x['bad']: continue
        rep.append('### ' + k)
        for f in x['flags']: rep.append('* %s' % (f[3] if f[0] == '0' else 'פריט %s (%s): "%s" — נקרא "%s"' % (f[0], f[1], f[3][-60:], f[4][-40:])))
        for bb in (x['bad'] or []): rep.append('* סוטה מהסריקה: %s שורה %s (חפיפה %s)' % tuple(bb))
        rep.append('')
    open(os.path.join(HERE, 'report', mas + '.md'), 'w').write('\n'.join(rep) + '\n')
    print('\n'.join(rep[:8 + len(order)]))
if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
