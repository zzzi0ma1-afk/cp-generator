#!/usr/bin/env python3
"""Dopisuje dzisiejsze ceny Cardmarket do pliku historii data/price-history.json.
   Użycie (robi to automat w .github/workflows/prices.yml, po tools/make_cm_data.py):
       python3 tools/update_history.py js/73-cm-data.js data/price-history.json
   Format pliku:  {"v":1,"d":"RRRR-MM-DD","p":{"<idProduktu Cardmarket>":[[dzień,cena€],…]}}
   - dzień = liczba dni od 1970-01-01 (krótki zapis); cena = trend foil, a gdy brak: trend (karty z oboma są w praktyce tylko foil),
   - zapisujemy TYLKO zmiany ceny (kolejny punkt powstaje, gdy cena się zmieni),
   - "d" = data ostatniego sprawdzenia (aplikacja przedłuża linię wykresu do tej daty)."""
import json,sys,datetime
src,out=sys.argv[1:3]
s=open(src,encoding='utf-8').read()
cms=json.loads(s[s.index('const CMS=')+len('const CMS='):].strip().rstrip(';'))
rows,date=cms['p'],cms['d']
if len(rows)<100: sys.exit('Za mało produktów ('+str(len(rows))+') - nie zapisuję historii')
try: H=json.load(open(out,encoding='utf-8'))
except Exception: H={'v':1,'d':'','p':{}}
if H.get('d','')>=date:
    print('Historia już ma stan z',H['d'],'- bez zmian'); sys.exit(0)
day=(datetime.date.fromisoformat(date)-datetime.date(1970,1,1)).days
add=0
for name,_exp,pid,trend,low,tfoil,lfoil in rows:
    v=tfoil if tfoil>0 else (trend if trend>0 else None)   # sama „najniższa oferta” jest niewiarygodna - pomijamy
    if v is None: continue
    a=H['p'].setdefault(str(pid),[])
    if not a or a[-1][1]!=v: a.append([day,v]); add+=1
H['v']=1; H['d']=date
open(out,'w',encoding='utf-8').write(json.dumps(H,ensure_ascii=False,separators=(',',':'),sort_keys=True))
print('OK: stan z',date,'| nowych punktów:',add,'| produktów w historii:',len(H['p']))
