# תיקוני הפיסוק של אחיאסף מהדף האינטראקטיבי (לשונית "פיסוק", ?tzp=list) → pisuk/<מסכת>_<דף>.txt
# ו-docs/pisuk-tikunim.md (דוגמאות לסוכן mefasek). מריץ אותו .github/workflows/tz-pisuk.yml.
#   python3 tools/tzura/pisuk_apply.py megila י rows.json
# rows.json — התשובה של ?tzp=list: [[קטע, מספר, היה, טקסט, זמן], ...]. לכל קטע — השורה האחרונה.
# קטע שבו מילה השתנתה — לא נכנס (השומר של pisuk.py), והשאר כן.
import json, os, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pisuk


def sid(mas, daf, n):   # כמו app.py
    abc = 'abcdefghjkmnpqrstuvwxyz'
    hx = hashlib.md5(('tz|%s|%s|%d' % (mas, daf, n)).encode()).hexdigest()
    return 'z' + ''.join(abc[int(hx[i:i + 2], 16) % len(abc)] for i in range(0, 8, 2))


def main(mas, daf, rows_file):
    rows = json.load(open(rows_file, encoding='utf-8'))
    src = os.path.join(HERE, 'pisuk', '%s_%s.txt' % (mas, daf))
    parts = pisuk.read_src(mas, daf)
    base = pisuk.page_words(mas, daf)
    ids = {}
    import app
    sids = app.seg_ids(mas, daf)   # מזהה קבוע מהחלוקה (אחרי עריכה בדף), ובלעדיו לפי המספר
    for k, (name, ws) in enumerate(parts):
        if name.startswith('קטע '):
            n = int(name.split()[1])
            ids[sids[n - 1] if n <= len(sids) else sid(mas, daf, n)] = k
    last = {}
    for r in sorted(rows, key=lambda r: r[4]):
        last[r[0]] = r
    applied_f = os.path.join(HERE, 'pisuk', 'applied.json')
    applied = json.load(open(applied_f)) if os.path.exists(applied_f) else []
    notes = []
    for id_, r in last.items():
        if id_ not in ids:
            print('קטע לא מוכר:', id_); continue
        k = ids[id_]
        off = sum(len(ws) for _, ws in parts[:k])
        new = r[3].split()
        errs, _ = pisuk.check(base[off:off + len(parts[k][1])], new)
        if errs:
            print('לא נכנס (%s):' % parts[k][0], '; '.join(errs)); continue
        if new != parts[k][1]:
            parts[k] = (parts[k][0], new)
            print('נכנס:', parts[k][0])
    for r in sorted(rows, key=lambda r: r[4]):
        key = r[0] + '|' + r[4]
        if key in applied or r[0] not in ids or r[2].split() == r[3].split():
            continue
        k = ids[r[0]]; off = sum(len(ws) for _, ws in parts[:k])
        if pisuk.check(base[off:off + len(parts[k][1])], r[3].split())[0]:
            continue   # תיקון שנדחה בשומר — לא דוגמה
        applied.append(key)
        notes.append('\n## %s %s · %s\nהיה:  %s\nתוקן: %s\n' % (mas, daf, parts[ids[r[0]]][0], r[2], r[3]))
    with open(src, 'w', encoding='utf-8') as f:
        f.write('\n\n'.join('%s · %s' % (name, ' '.join(ws)) for name, ws in parts) + '\n')
    json.dump(applied, open(applied_f, 'w'), ensure_ascii=False, indent=0)
    if notes:
        with open(os.path.join(ROOT, 'docs', 'pisuk-tikunim.md'), 'a', encoding='utf-8') as f:
            f.write(''.join(notes))
    print('תיקונים חדשים ברשימת הסוכן:', len(notes))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
