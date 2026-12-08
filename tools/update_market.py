#!/usr/bin/env python3
"""Zapisuje ceny wydań wszystkich kart z ripperdeck.gg do data/market-rd.json (zakładka „The Best” w trybie ripperdeck.gg).
   Użycie (robi to automat w .github/workflows/prices.yml, raz dziennie):
       python3 tools/update_market.py js/20-cards-data.js data/market-rd.json data/printing-art.json
   Format pliku:  {"v":1,"d":"RRRR-MM-DD","m":{"<slug>":[[zestaw,numer,rarity,€],…]}}
   Obrazki wydań (od 1.46, trzeci argument): {"v":1,"d":"…","a":{"<slug>":{"<numer>|<zestaw>":"<plik w card-art>",…}}}
   - tylko wydania z własnym obrazkiem (przyciski „printing-official-…” na stronie karty); wydanie domyślne strony = zwykła okładka karty
   - parsowanie jak parsePrintings/parsePrintingsText w js/24-prices.js (tekst strony bez skryptów, części łączone znakiem \\u0001),
   - karta, której strona nie odpowie, zostaje ze starymi cenami (nic nie znika z rankingu),
   - gdy odpowie mniej niż połowa stron, plik się nie zmienia (awaria strony)."""
import json,re,sys,datetime,time,urllib.request
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
src,out=sys.argv[1:3];aout=sys.argv[3] if len(sys.argv)>3 else None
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
import html as _h
def arts(html):   # {"numer|zestaw": "plik.webp"} dla wydań z własnym obrazkiem
    r={}
    for m in re.finditer(r'data-testid="printing-(official-[0-9a-f-]+)"[^>]*>(.*?)</button>',html,re.S):
        pid=m.group(1);parts=[x.strip() for x in re.sub(r'<[^>]+>','\x01',_h.unescape(m.group(2))).split('\x01') if x.strip()]
        num=next((x for x in parts if x.startswith('#')),None)
        f=re.search(r'card-art/('+re.escape(pid)+r'-[0-9a-f]+\.(?:webp|png|jpe?g))',html)
        if not num or not f or not parts: continue
        r[num[1:].split('·')[0].strip()+'|'+parts[0]]=f.group(1)
    return r
def get(slug):
    for a in range(3):
        try:
            req=urllib.request.Request('https://ripperdeck.gg/cards/'+slug,headers={'User-Agent':'Mozilla/5.0 (cp-generator market)'})
            raw=urllib.request.urlopen(req,timeout=30).read().decode('utf-8','replace');l=parse(raw)
            if l: return slug,(l,arts(raw))
        except Exception: pass
        time.sleep(2+a*3)
    return slug,None
res=dict(ThreadPoolExecutor(4).map(get,slugs))
A={k:v[1] for k,v in res.items() if v}
res={k:(v[0] if v else None) for k,v in res.items()}
ok=sum(1 for v in res.values() if v)
if ok<len(slugs)/2: sys.exit('Odpowiedziało tylko '+str(ok)+'/'+str(len(slugs))+' stron - nie zapisuję')
for s,l in res.items():
    if l: H['m'][s]=l
H['v']=1; H['d']=datetime.date.today().isoformat(); H['m']=dict(sorted(H['m'].items()))
open(out,'w',encoding='utf-8').write(json.dumps(H,ensure_ascii=False,separators=(',',':')))
print('OK: kart z cenami:',len(H['m']),'/',len(slugs),'| pobrano dziś:',ok)
if aout:
    try: AH=json.load(open(aout,encoding='utf-8'))
    except Exception: AH={'v':1,'d':'','a':{}}
    for k,v in A.items():
        if v: AH['a'][k]=v
    AH['v']=1;AH['d']=H['d'];AH['a']=dict(sorted(AH['a'].items()))
    open(aout,'w',encoding='utf-8').write(json.dumps(AH,ensure_ascii=False,separators=(',',':')))
    print('Obrazki wydań: kart',len(AH['a']),'| wydań',sum(len(v) for v in AH['a'].values()))
