#!/usr/bin/env python3
"""Zapisuje ceny wydań wszystkich kart z ripperdeck.gg do data/market-rd.json (zakładka „The Best” w trybie ripperdeck.gg).
   Użycie (robi to automat w .github/workflows/prices.yml, raz dziennie):
       python3 tools/update_market.py js/20-cards-data.js data/market-rd.json
   Format pliku:  {"v":1,"d":"RRRR-MM-DD","m":{"<slug>":[[zestaw,numer,rarity,€],…]}}
   - parsowanie jak parsePrintings/parsePrintingsText w js/24-prices.js (tekst strony bez skryptów, części łączone znakiem \\u0001),
   - karta, której strona nie odpowie, zostaje ze starymi cenami (nic nie znika z rankingu),
   - gdy odpowie mniej niż połowa stron, plik się nie zmienia (awaria strony)."""
import json,re,sys,datetime,time,urllib.request
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
src,out=sys.argv[1:3]
slugs=re.findall(r'\["([a-z0-9-]+)","',open(src,encoding='utf-8').read())
if len(slugs)<100: sys.exit('Za mało kart w '+src+' ('+str(len(slugs))+') - nie zapisuję')
try: H=json.load(open(out,encoding='utf-8'))
except Exception: H={'v':1,'d':'','m':{}}

class Txt(HTMLParser):
    def __init__(s): super().__init__(); s.parts=[]; s.skip=0; s.body=False
    def handle_starttag(s,t,a):
        if t=='body': s.body=True
        if t in ('script','style','noscript'): s.skip+=1
    def handle_endtag(s,t):
        if t in ('script','style','noscript') and s.skip: s.skip-=1
    def handle_data(s,d):
        if s.skip or not s.body: return
        t=re.sub(r'\s+',' ',d).strip()
        if t: s.parts.append(t)
S=r'[\s\u0001]*'
RE=re.compile(r'([^\u0001#]+?)'+S+r'#([^\s\u0001·]+)'+S+'·'+S+r'([A-Za-z ]+?)'+S+r'(?:\$([\d,.]+)|No listing)'+S+r'(?:€([\d,.]+)|No listing)')
def parse(html):
    p=Txt(); p.feed(html); txt='\u0001'.join(p.parts); outl=[]
    for m in RE.finditer(txt):
        st=re.sub(r'[\s·]+$','',re.sub(r'^.*Printings\s*·\s*\d+\s*','',m.group(1))).strip()
        if not m.group(5): continue
        eur=float(m.group(5).replace(',',''))
        if re.search(r'FR$|French|Historical',st,re.I): continue
        outl.append([st,m.group(2),m.group(3).strip(),eur])
    if not outl:
        t=re.search(r'€([\d,.]+)[\s\u0001]*trend',txt)
        if t: outl.append(['cena główna','','',float(t.group(1).replace(',',''))])
    return outl
def get(slug):
    for a in range(3):
        try:
            req=urllib.request.Request('https://ripperdeck.gg/cards/'+slug,headers={'User-Agent':'Mozilla/5.0 (cp-generator market)'})
            l=parse(urllib.request.urlopen(req,timeout=30).read().decode('utf-8','replace'))
            if l: return slug,l
        except Exception: pass
        time.sleep(2+a*3)
    return slug,None
res=dict(ThreadPoolExecutor(4).map(get,slugs))
ok=sum(1 for v in res.values() if v)
if ok<len(slugs)/2: sys.exit('Odpowiedziało tylko '+str(ok)+'/'+str(len(slugs))+' stron - nie zapisuję')
for s,l in res.items():
    if l: H['m'][s]=l
H['v']=1; H['d']=datetime.date.today().isoformat(); H['m']=dict(sorted(H['m'].items()))
open(out,'w',encoding='utf-8').write(json.dumps(H,ensure_ascii=False,separators=(',',':')))
print('OK: kart z cenami:',len(H['m']),'/',len(slugs),'| pobrano dziś:',ok)
