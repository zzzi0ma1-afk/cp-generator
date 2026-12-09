#!/usr/bin/env python3
"""Pobiera dane kart do gry (Afterlife) z publicznego API netdeck.gg (to samo, z którego korzysta cyberpunktcg.com).
   Użycie:  python tools/update_game_cards.py data/game-cards.json
   Format: [[slug,nazwa,podtytuł,typ(L/U/P/G),kolor(R/Y/G/B),koszt,siła,ram,sell(0/1),klasyfikacje,tekst_en],…]"""
import json,sys,urllib.request
out=sys.argv[1] if len(sys.argv)>1 else 'data/game-cards.json'
items=[];off=0
while True:
    req=urllib.request.Request(f'https://api.netdeck.gg/api/cards/cyberpunk?offset={off}&limit=60',headers={'User-Agent':'Mozilla/5.0 (cp-generator game data)'})
    j=json.load(urllib.request.urlopen(req,timeout=40));items+=j['items'];off+=60
    if off>=j['total'] or not j['items']:break
seen={}
for x in items:seen.setdefault(x['slug'],x)
rows=[[x['slug'],x['name'],x['subname'] or '',(x['card_type'] or '?')[0],(x['color'] or '')[:1],x['cost'],x['power'],x['ram'],1 if x['is_eddiable'] else 0,'/'.join(x['classifications'] or []),x['rules_text'] or ''] for x in seen.values()]
if len(rows)<100:sys.exit('Za mało kart: %d'%len(rows))
json.dump(rows,open(out,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('zapisano',len(rows),'kart do',out)
