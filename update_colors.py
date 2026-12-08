#!/usr/bin/env python3
"""Uzupełnia data/card-colors.json kolorami kart (czerwony / zielony / żółty / niebieski) ze stron cyberpunktcg.com/cards/<slug>.
   Użycie (robi to automat w .github/workflows/prices.yml):
       python3 tools/update_colors.py js/20-cards-data.js data/card-colors.json
   Format pliku:  {"v":1,"d":"RRRR-MM-DD","c":{"<slug>":["red"],…}}
   - kolor karty się nie zmienia, więc pobierane są TYLKO karty, których jeszcze nie ma w pliku,
   - kolor czytany z opisu strony („…, a Red Legend, …”), tak samo jak colParseColors w js/34-collection.js,
   - strona, która nie odpowie, zostanie spróbowana przy następnym uruchomieniu."""
import json,re,sys,datetime,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
src,out=sys.argv[1:3]
COLORS=['red','green','yellow','blue']
slugs=re.findall(r'\["([a-z0-9-]+)","',open(src,encoding='utf-8').read())
if len(slugs)<100: sys.exit('Za mało kart w '+src+' ('+str(len(slugs))+') - nie zapisuję')
try: H=json.load(open(out,encoding='utf-8'))
except Exception: H={'v':1,'d':'','c':{}}
todo=[s for s in slugs if not H['c'].get(s)]
def parse(html):
    m=re.search(r'<meta[^>]+name=(["\'])description\1[^>]*content=(["\'])(.*?)\2',html,re.I)
    if m: t=m.group(3)
    else:
        m=re.search(r'<meta[^>]+content=(["\'])(.*?)\1[^>]*name=(["\'])description\3',html,re.I)
        if not m: return None
        t=m.group(2)
    q=re.search(r',\s+an?\s+(.+?)\s+(?:Legend|Unit|Gear|Program)\b',t,re.I);part=q.group(1) if q else t
    r=[c for c in COLORS if re.search(r'\b'+c+r'\b',part,re.I)]
    return r or None
def get(slug):
    for a in range(3):
        try:
            req=urllib.request.Request('https://cyberpunktcg.com/cards/'+slug,headers={'User-Agent':'Mozilla/5.0 (cp-generator colors)'})
            return slug,parse(urllib.request.urlopen(req,timeout=30).read().decode('utf-8','replace'))
        except Exception: time.sleep(2+a*3)
    return slug,None
ok=0
with ThreadPoolExecutor(4) as ex:
    for slug,col in ex.map(get,todo):
        if col: H['c'][slug]=col; ok+=1
H['v']=1; H['d']=datetime.date.today().isoformat() if ok or not H.get('d') else H['d']
H['c']=dict(sorted(H['c'].items()))
open(out,'w',encoding='utf-8').write(json.dumps(H,ensure_ascii=False,separators=(',',':')))
print('OK: kart z kolorem:',len(H['c']),'/',len(slugs),'| nowych:',ok,'| brak odpowiedzi:',len(todo)-ok)
