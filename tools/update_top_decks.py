#!/usr/bin/env python3
"""Topowe talie (najczęściej budowane na ripperdeck.gg w ostatnich 30 dniach) -> data/top-decks.json
   Użycie (robi to automat w .github/workflows/prices.yml, raz dziennie):
       python3 tools/update_top_decks.py js/20-cards-data.js data/top-decks.json
   Format: {"v":1,"d":"RRRR-MM-DD","decks":[{"id":slug archetypu,"col":"BBG","n":ile talii,"pc":udział %,"legends":[3 slugi],"cards":[slugi z powtórzeniami]}]}
   - lista archetypów ze strony /meta, przykładowa lista kart („Reference decklist”) ze strony archetypu (robots.txt na obie pozwala; stron /decks/<id> nie pobieramy),
   - talia z nieznaną kartą albo niepełna (inna liczba niż 3 Legendy i 40-50 kart) jest pomijana,
   - gdy zostanie mniej niż 3 talie, plik się nie zmienia (awaria albo przebudowa strony)."""
import json,re,sys,time,datetime,html,urllib.request
src,out=sys.argv[1:3]
slugs=set(re.findall(r'\["([a-z0-9-]+)","',open(src,encoding='utf-8').read()))
legs=set(re.findall(r'\["([a-z0-9-]+)","(?:[^"\\]|\\.)*","legends"',open(src,encoding='utf-8').read()))
B='https://ripperdeck.gg'
def get(p):
    for a in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(B+p,headers={'User-Agent':'Mozilla/5.0 (cp-generator market)'}),timeout=30).read().decode('utf-8','replace')
        except Exception as e: err=e;time.sleep(2+a*3)
    print('brak odpowiedzi',p,err);return ''
def text(t):
    t=re.sub(r'<(script|style)[^>]*>.*?</\1>','',t,flags=re.S)
    t=re.sub(r'<a [^>]*href="/decks/archetypes/([a-z0-9-]+)"[^>]*>',r'|[[\1]]|',t)
    return re.sub(r'(\s*\|\s*)+','|',html.unescape(re.sub(r'<[^>]+>','|',t)))
meta=text(get('/meta'));A=[];last=0
for m in re.finditer(r'\[\[([a-z0-9-]+)\]\]',meta):
    part=meta[last:m.start()];last=m.end()
    n=re.findall(r'\|(\d+) decks\|·\|<?(\d+)%',part);col=re.findall(r'\|([RYGB]{3})\|',part)
    if n and col and m.group(1) not in [a[0] for a in A]: A.append((m.group(1),col[-1],int(n[-1][0]),int(n[-1][1])))
D=[]
for aid,col,n,pc in A:
    t=get('/decks/archetypes/'+aid);i=t.find('data-testid="decklist"');j=t.find('Cards these decks run',i)
    if i<0 or j<0: print('bez listy kart',aid);continue
    L=[];C=[];bad=[]
    for m in re.finditer(r'<a [^>]*href="/cards/([a-z0-9-]+)"[^>]*>(.*?)</a>',t[i:j],re.S):
        s=m.group(1);q=re.match(r'(\d+)\s*×',re.sub(r'<[^>]+>','',m.group(2)).strip())
        if s not in slugs: bad.append(s)
        elif s in legs: L.append(s)
        else: C+=[s]*(int(q.group(1)) if q else 1)
    if bad or len(L)!=3 or not 40<=len(C)<=50: print('pomijam',aid,len(L),len(C),bad);continue
    D.append({'id':aid,'col':col,'n':n,'pc':pc,'legends':L,'cards':C});print(aid,col,n,pc,len(C))
if len(D)<3: sys.exit('Tylko '+str(len(D))+' talii - nie zapisuję')
D.sort(key=lambda d:-d['n'])
open(out,'w',encoding='utf-8').write(json.dumps({'v':1,'d':datetime.date.today().isoformat(),'decks':D},ensure_ascii=False,separators=(',',':')))
print('OK: topowych talii',len(D))
