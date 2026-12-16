# -*- coding: utf-8 -*-
"""כתיבת פירוש לנוער מהריפו לגיליון (לשונית "פירוש") — לדף אחד.

קלט: tools/tzura/peirush/to-app/<מסכת>_<דף>.json
  set   — מזהה קטע -> רשימת חלקים (מחליף את הקטע כולו)
  patch — [מזהה, ישן, חדש] — החלפה נקודתית בטקסט הקיים (הישן חייב להופיע פעם אחת)
  sug   — מזהה קטע -> רשימת הצעות {id, m: replace|add|note, tag, t} ללשונית "הצעות"
          (העורך באפליקציה מציג אותן עם ✓/✗). הצעה שכבר קיימת (לפי id) — לא נוגעים בה.
קורא את הלשונית טרייה, שומר גיבוי של הרשומה לריפו, כותב את כל הלשונית
(action:'table', כמו האפליקציה) ובודק בקריאה חוזרת שהשינוי נקלט.
"""
import json, os, re, sys, time, urllib.parse, urllib.request

TAB = 'פירוש'
src = open('data.js', encoding='utf-8').read()
URL = re.search(r"APPS_SCRIPT_URL\s*=\s*\n?\s*'([^']+)'", src).group(1)
KEY = os.environ['READ_KEY']


def read_tab(tab=TAB, empty_ok=False):
    q = urllib.parse.urlencode({'read': tab})
    d = json.loads(urllib.request.urlopen(URL + '?' + q, timeout=120).read().decode('utf-8'))
    if d.get('status') != 'ok':
        raise SystemExit('קריאה נכשלה — לא כותבים: %s' % str(d)[:300])
    rows = d.get('rows') or []
    if len(rows) < 2 and not (empty_ok and not rows):
        raise SystemExit('קריאה נכשלה — לא כותבים: %s' % str(d)[:300])
    return rows


SUG_TAB = 'הצעות'


def post_table(tab, rows):
    data = json.dumps({'action': 'table', 'tab': tab, 'key': KEY,
                       'cols': json.dumps(['מסכת', 'דף', 'פירוש' if tab == TAB else SUG_TAB], ensure_ascii=False),
                       'rows': json.dumps(rows, ensure_ascii=False)}).encode('utf-8')
    req = urllib.request.Request(URL, data=data, headers={'Content-Type': 'text/plain;charset=utf-8'})
    print('כתיבה (%s):' % tab, urllib.request.urlopen(req, timeout=180).read().decode('utf-8')[:300])


def write_sug(mas, daf, sug):
    """הצעות — לשונית נפרדת, כדי לא להגדיל את תא הפירוש (מגבלת 50 אלף תווים) ולא לגעת בו."""
    rows = read_tab(SUG_TAB, empty_ok=True)
    if rows and rows[0][:3] != ['מסכת', 'דף', SUG_TAB]:
        raise SystemExit('כותרות לא צפויות ב"%s": %s' % (SUG_TAB, rows[0]))
    body = [r[:3] for r in rows[1:]]
    hit = [i for i, r in enumerate(body) if r[0] == mas and r[1] == daf]
    if len(hit) > 1:
        raise SystemExit('נמצאו %d שורות הצעות ל-%s %s' % (len(hit), mas, daf))
    rec = json.loads(body[hit[0]][2]) if hit else {}
    added = 0
    for sid, items in sug.items():
        have = {x.get('id') for x in rec.get(sid, [])}
        for x in items:
            if not x.get('id') or not x.get('t') or x.get('m') not in ('replace', 'add', 'note'):
                raise SystemExit('הצעה פגומה ב-%s: %s' % (sid, str(x)[:80]))
            if x['id'] in have:
                continue
            y = dict(x); y['st'] = ''
            rec.setdefault(sid, []).append(y); added += 1
    row = [mas, daf, json.dumps(rec, ensure_ascii=False)]
    if hit: body[hit[0]] = row
    else: body.append(row)
    post_table(SUG_TAB, body)
    got = [r for r in read_tab(SUG_TAB)[1:] if r[0] == mas and r[1] == daf]
    if not got or json.loads(got[0][2]) != rec:
        raise SystemExit('ההצעות לא נקלטו')
    print('הצעות: נוספו %d, נקלטו.' % added)


def main(path):
    job = json.load(open(path, encoding='utf-8'))
    mas, daf = job['mas'], job['daf']
    if job.get('sug'):
        write_sug(mas, daf, job['sug'])
    if not job.get('set') and not job.get('patch'):
        return
    rows = read_tab()
    head, body = rows[0], rows[1:]
    if head[:3] != ['מסכת', 'דף', 'פירוש']:
        raise SystemExit('כותרות לא צפויות: %s' % head)
    hit = [i for i, r in enumerate(body) if r[0] == mas and r[1] == daf]
    if len(hit) != 1:
        raise SystemExit('נמצאו %d שורות ל-%s %s' % (len(hit), mas, daf))
    rec = json.loads(body[hit[0]][2])
    os.makedirs('tools/tzura/peirush/to-app/backup', exist_ok=True)
    bk = 'tools/tzura/peirush/to-app/backup/%s_%s.%s.json' % (mas, daf, time.strftime('%Y%m%d-%H%M%S'))
    json.dump(rec, open(bk, 'w', encoding='utf-8'), ensure_ascii=False)
    now = int(time.time() * 1000)
    rec.setdefault('__t', {})
    for sid, pcs in job.get('set', {}).items():
        old = rec.get(sid) or []
        for i, p in enumerate(pcs):
            if i < len(old) and isinstance(old[i], dict):
                for f in ('slide', 'audio', 'img'):
                    if old[i].get(f) and not p.get(f):
                        p[f] = old[i][f]
        rec[sid] = pcs
        rec['__t'][sid] = now
    for sid, a, b in job.get('patch', []):
        pcs = rec.get(sid) or []
        n = sum(p.get('text', '').count(a) for p in pcs)
        if n != 1:
            raise SystemExit('תיקון ב-%s: "%s" מופיע %d פעמים — לא כותבים' % (sid, a[:30], n))
        for p in pcs:
            p['text'] = p.get('text', '').replace(a, b)
        rec['__t'][sid] = now
    body[hit[0]] = [mas, daf, json.dumps(rec, ensure_ascii=False)]
    post_table(TAB, [r[:3] for r in body])
    after = read_tab()
    if len(after) != len(rows):
        raise SystemExit('מספר השורות השתנה: %d -> %d' % (len(rows), len(after)))
    got = json.loads([r for r in after[1:] if r[0] == mas and r[1] == daf][0][2])
    bad = [s for s in job.get('set', {}) if got.get(s) != rec[s]]
    if bad:
        raise SystemExit('לא נקלט: %s' % bad)
    print('נקלט: %d קטעים, %d תיקונים. גיבוי: %s' % (len(job.get('set', {})), len(job.get('patch', [])), bk))


if __name__ == '__main__':
    main(sys.argv[1])
