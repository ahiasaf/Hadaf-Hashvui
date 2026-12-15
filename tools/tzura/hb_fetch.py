# מוריד עמודי טקסט של HebrewBooks ושומר את שורות הדפוס (hb/<מסכת>/<דף><a|b>.json):
# סופי השורות, ו-L — הטקסט של כל שורה עם ההדגשה. ה-HTML של האתר לא נשמר.
# הטקסט — באישור (2.12): לשון הגמרא והמפרשים אינה מוגנת; האתר אוסר שימוש מסחרי, והאפליקציה חינמית. רץ ב-GitHub Actions (tzura.yml); סביבת הפיתוח חסומה לאתר.
# שימוש: python3 tools/tzura/hb_fetch.py taanit [ב-ל]
import sys, os, json, time, tempfile, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hb, tz
def fetch(mas, num, amud):
    url = 'https://hebrewbooks.org/shas.aspx?mesechta=%d&daf=%d%s&format=text' % (hb.MES[mas], num, '' if amud == 'a' else 'b')
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (text-fetch)'})
    for k in range(2):
        try: return urllib.request.urlopen(req, timeout=40).read()
        except urllib.error.HTTPError as e:
            # 403 = האתר חסם אותנו (13.12, אחרי 16 עמודים ברצף). לא להמשיך לדפוק — העמודים שנותרו נבנים מ-OCR ומסומנים, ומריצים שוב אחר כך
            if e.code == 403: print(num, amud, 'HebrewBooks חסם (403) — עוצר את ההורדה'); raise SystemExit(0)
            print(num, amud, 'נכשל', e); time.sleep(30)
        except Exception as e: print(num, amud, 'נכשל', e); time.sleep(30)
# קצב עדין — קבוע, לא לעקוף (אחיאסף, 13.12: "אין לנו מה להילחץ"). אחרי 16 עמודים ברצף האתר חסם.
# לכל היותר MAXP עמודים חדשים בריצה, עם הפסקה ארוכה ביניהם; השאר בריצה הבאה. העמודים שכבר הורדו נשמרים ולא מורדים שוב.
# אחיאסף (13.12): שבוע בלי לגעת באתר, ואחר כך דף אחד בכל פעם — כשמתחילים לעבוד על דף חדש.
# אחיאסף (15.12): ההפסקה קוצרה — בדיקה עדינה של דף אחד (מגילה יא). אם חסום, עוצר אחרי בקשה אחת.
MAXP = 2
NOT_BEFORE = '2026-12-15'
def main(mas, spec=None):
    if time.strftime('%Y-%m-%d') < NOT_BEFORE:
        print('לא פונים ל-HebrewBooks לפני %s (הפסקה אחרי החסימה) — בונים ממה שכבר הורד' % NOT_BEFORE); return
    pages = tz.pages(mas, spec); n = 0
    for daf, amud in pages:
        num = tz.gnum(daf); out = hb.ends_path(mas, num, amud)
        if os.path.exists(out) and json.load(open(out)).get('v') == 2: continue
        if n >= MAXP: print('הורדו %d עמודים — השאר בריצה הבאה (קצב עדין)' % n); break
        n += 1
        html = fetch(mas, num, amud)
        if not html: continue
        f = tempfile.NamedTemporaryFile(suffix='.html', delete=False); f.write(html); f.close()
        e = hb.ends(hb.blocks(f.name)); e['L'] = hb.full(f.name); e['v'] = 2; os.unlink(f.name)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(e, open(out, 'w'), ensure_ascii=False)
        print(daf, amud, {k: len(v) for k, v in e['L'].items()})
        time.sleep(45)  # הפסקה ארוכה בין עמודים
if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
