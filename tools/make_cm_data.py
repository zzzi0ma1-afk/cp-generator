#!/usr/bin/env python3
"""Generuje js/73-cm-data.js (wbudowany stan cen Cardmarket) z dwóch plików pobranych z Cardmarket:
   python3 tools/make_cm_data.py price_guide_23.json products_singles_23.json js/73-cm-data.js
   Pliki: https://downloads.s3.cardmarket.com/productCatalog/priceGuide/price_guide_23.json
          https://downloads.s3.cardmarket.com/productCatalog/productList/products_singles_23.json"""
import json,sys
pg,pr,out=sys.argv[1:4]
G={r['idProduct']:r for r in json.load(open(pg,encoding='utf-8'))['priceGuides']}
meta=json.load(open(pg,encoding='utf-8'))
rows=[]
for p in json.load(open(pr,encoding='utf-8'))['products']:
    g=G.get(p['idProduct'],{})
    n=lambda k:round(g.get(k) or 0,2)
    rows.append([p['name'],p['idExpansion'],p['idProduct'],n('trend'),n('low'),n('trend-foil'),n('low-foil')])
if len(rows)<100: sys.exit('Za mało produktów ('+str(len(rows))+') - nie zapisuję pliku')
js='/* DANE CARDMARKET (wygenerowane: tools/make_cm_data.py). Wiersz: [nazwa, idZestawu, idProduktu, trend, najniższa, trend foil, najniższa foil]. */\nconst CMS='+json.dumps({'d':meta['createdAt'][:10],'p':rows},ensure_ascii=False,separators=(',',':'))+';\n'
open(out,'w',encoding='utf-8').write(js);print('OK',len(rows),'produktów,',len(js)//1024,'KB, stan z',meta['createdAt'][:10])
