import os
import json,sys
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import tz
def ed(a, b):
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        c = [i]
        for j, cb in enumerate(b, 1): c.append(min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (ca != cb)))
        p = c
    return p[-1]
R=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'ocr.json')))
tot={'g':[0,0,0,0],'r':[0,0,0,0],'t':[0,0,0,0]}
for key,out in R.items():
  lab=[l.split() for l in open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/labels/%s.txt'%key,encoding='utf-8') if l.strip()]
  lab=[l for l in lab if l[0]!='start']
  for l,o in zip(lab,out):
    if l[0]=='x': continue
    truth=tz.norm([x for x in l[1:] if not x.startswith('@')][-1])
    ws=[tz.norm(w) for w in (o or '').split()]; ws=[w for w in ws if w]
    last=ws[-1] if ws else ''
    T=tot[l[0]]; T[0]+=1
    if last==truth: T[1]+=1
    if ed(last,truth)<=1 or (len(truth)>4 and ed(last,truth)<=2): T[2]+=1
    if not ws: T[3]+=1
for k,(n,ex,fz,emp) in tot.items(): print(k,'lines',n,'exact %d (%d%%)'%(ex,100*ex//n),'close %d (%d%%)'%(fz,100*fz//n),'empty',emp)
