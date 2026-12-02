# קריאת עמוד הטקסט של HebrewBooks: שלושה גושים (גמרא · רש"י · תוספות), שורה לכל שורת דפוס.
import re, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
MES = {'taanit': 10, 'megila': 11}
def path(mas, daf_num, amud):
    return os.path.join(HERE, 'hb', str(MES[mas]), '%d%s.html' % (daf_num, '' if amud == 'a' else 'b'))
def blocks(f):
    t = open(f, encoding='utf-8', errors='replace').read(); out = {}
    for c, k in (('shastext2', 'g'), ('shastext3', 'r'), ('shastext4', 't')):
        j = t.find('"' + c + '"')
        if j < 0: out[k] = []; continue
        a = t.find('>', j) + 1; e = t.find('</div>', a)
        s = re.sub(r'<br\s*/?>', '\n', t[a:e]); bold = []
        s = re.sub(r'</?(b|strong)[^>]*>', lambda m: '\x01' if m.group(0)[1] != '/' else '\x02', s)
        s = html.unescape(re.sub(r'<[^>]+>', '', s))
        out[k] = [l.strip() for l in s.split('\n') if l.strip()]
    return out

def ends(blk):
    """מה ששומרים בריפו: לכל שורה — מספר המילים ושתי המילים האחרונות בלבד (לא הטקסט)."""
    return {k: [[len(l.split()), ' '.join(l.split()[-2:])] for l in L] for k, L in blk.items()}

def ends_path(mas, daf_num, amud):
    return os.path.join(HERE, 'hb', mas, '%d%s.json' % (daf_num, amud))

def full(f):
    """שורות הדפוס עם הדגשה: {g|r|t: [[[מילה, מודגש], ...], ...]}. הדיבור המתחיל = span.five."""
    t = open(f, encoding='utf-8', errors='replace').read(); out = {}
    for c, k in (('shastext2', 'g'), ('shastext3', 'r'), ('shastext4', 't')):
        j = t.find('"' + c + '"')
        if j < 0: out[k] = []; continue
        a = t.find('>', j) + 1; e = t.find('</div>', a)
        s = re.sub(r'<br\s*/?>', '\n', t[a:e])
        s = re.sub(r'<span class="five">', '\x01', s); s = s.replace('</span>', '\x02')
        s = html.unescape(re.sub(r'<[^>]+>', '', s))
        bold = False; lines = []
        for raw in s.split('\n'):
            ws = []; cur = ''; cb = bold
            for ch in raw + ' ':
                if ch == '\x01': bold = True; continue
                if ch == '\x02': bold = False; continue
                if ch.isspace():
                    if cur: ws.append([cur, 1 if cb else 0]); cur = ''
                    cb = bold
                else:
                    if not cur: cb = bold
                    cur += ch
            if ws: lines.append(ws)
        out[k] = lines
    return out
