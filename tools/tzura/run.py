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
    rep = ['# %s — דוח בנייה' % mas, '', 'נבנה ב-%d דקות. עמוד "תקין" = אין שורות חשודות, ואף שורה לא סוטה מהסריקה (חפיפה מתחת ל-0.45).' % ((time.time() - t0) // 60), '',
           '| עמוד | מקור גמרא/רש"י | חשודות | סוטות מהסריקה | מצב |', '|---|---|---|---|---|']
    ok = 0
    for k, typ, flags, bad in rows:
        st = 'קריסה' if typ is None else ('תקין' if not flags and not bad else 'לבדיקה')
        ok += st == 'תקין'
        src = 'HB' if os.path.exists(auto.hb.ends_path(mas, tz.gnum(k.split('_')[1][:-1]), k[-1])) else 'OCR'
        rep.append('| %s | %s | %d | %s | %s |' % (k, src, len(flags), '?' if bad is None else len(bad), st))
    rep += ['', '**%d מתוך %d עמודים תקינים.**' % (ok, len(rows)), '', '## פירוט העמודים לבדיקה', '']
    for k, typ, flags, bad in rows:
        if not flags and not bad: continue
        rep.append('### ' + k)
        for f in flags: rep.append('* %s' % (f[3] if f[0] == 0 else 'פריט %d (%s): "%s" — נקרא "%s"' % (f[0], f[1], f[3][-60:], str(f[4])[-40:])))
        for b in (bad or []): rep.append('* סוטה מהסריקה: %s שורה %d (חפיפה %.2f)' % b)
        rep.append('')
    os.makedirs(os.path.join(HERE, 'report'), exist_ok=True)
    open(os.path.join(HERE, 'report', mas + '.md'), 'w').write('\n'.join(rep) + '\n')
    print('\n'.join(rep[:8 + len(rows)]))
if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
