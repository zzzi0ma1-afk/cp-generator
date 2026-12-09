# Talie Afterlife (startery demo z cyberpunktcg.com + zwycięskie listy Night City Showdown, blog 27.11.2026) -> data/game-decks.json
import json,re
rows=json.load(open('data/game-cards.json',encoding='utf-8'))
norm=lambda s:re.sub(r'[^a-z0-9]','',s.lower().replace('á','a').replace('é','e').replace('ó','o'))
idx={}
for r in rows: idx[norm(r[1]+(r[2] or ''))]=r[0]; idx.setdefault(norm(r[1]),r[0])
D=[
 dict(id='heist',name='The Heist (Mercs) — starter',demo=1,src='cyberpunktcg.com/docs/print-and-play-mercs.pdf',
  legends=['V Corporate Exile','Viktor Vektor Sit Down and Relax','Jackie Welles Pour One Out for Me'],
  cards={'Dying Night':2,'Dexter DeShawn One Last Chance':1,'Secondhand Bombus':2,'Kiroshi Optics':3,'Mandibular Upgrade':2,'Afterparty at Lizzie\'s':2,'Delamain Cab':3,'Evelyn Parker Scheming Siren':3,'MT0D12 Flathead':1,'Psycho Squad':3,'Floor It':3,'Reboot Optics':2}),
 dict(id='arasaka',name='Embracing Power (Arasaka) — starter',demo=1,src='cyberpunktcg.com/docs/print-and-play-araska.pdf',
  legends=['Goro Takemura Hands Unclean','Yorinobu Arasaka Embracing Destruction','Saburo Arasaka Stubborn Patriarch'],
  cards={'Minotaur':1,'Swordwise Huscle':2,'Mantis Blades':3,'Satori':3,'Industrial Assembly':3,'Over the Edge':2,'Corpo Security':3,'Emergency Atlus':3,'Field Operator':3,'Goro Takemura Losing His Way':1,'Corporate Surveillance':3}),
 dict(id='berliner',name='Berliner (IonFox) — R/B',top=1,
  legends=['Dexter DeShawn Off the Grid','Judy Alvarez Braindance Maestro','V Streetkid'],
  cards={'Mox Inciters':2,'6th Street Recruits':3,'Meredith Stout':3,'Lizzy Wizzy':2,'Animals Wrecker':2,'Yorinobu Arasaka Steel Dragon':2,'Placide':2,'Mantis Blades':3,'Detonate':2,'Floor It':2,'Industrial Assembly':3,'Bonnie and Clyde':3,'Chrome Reverie':3,'Nocturne':3,'Over the Edge':2,'Carnage at the Colosseum':3}),
 dict(id='mill',name='Mill for Value (Valenetta) — R/Y',top=1,
  legends=['Dexter DeShawn Off the Grid','Muamar Reyes','V Streetkid'],
  cards={'La Llorona':3,'Viktor Vektor You Might Feel a Little Pinch':1,'Kerry Eurodyne The Last Rockerboy':1,'Meredith Stout':3,'V Roamer of the Badlands':2,'Animals Wrecker':2,'Trauma Team Operatives':3,'Yorinobu Arasaka Steel Dragon':2,'Mantis Blades':3,'Satori':3,'Zetatech Faceplate':3,'All is Lost':3,'Industrial Assembly':3,'The Heist':3,'Bonnie and Clyde':2,'Carnage at the Colosseum':3}),
 dict(id='rrg',name='RRG Midrange (MadDokGrotsnik) — R/G',top=1,
  legends=['Padre','V Streetkid','Adam Smasher Ender of Legends'],
  cards={'Valentino Street Racer':3,'6th Street Recruits':3,'Meredith Stout':3,'Pepe Najarro':3,'Animals Wrecker':3,'Yorinobu Arasaka Steel Dragon':3,'Mantis Blades':3,'Satori':3,'Industrial Assembly':3,'Peace Offering':3,'Synapse Burnout':3,'Bonnie and Clyde':3,'Memory Relapse':3,'Carnage at the Colosseum':3}),
 dict(id='bbg',name='BBG Control (Kreepo) — B/G',top=1,
  legends=['Alt Cunningham Soulkiller Architect','Hanako Arasaka Daughter of the Emperor','Jackie Welles Pour One Out for Me'],
  cards={'Jacked-in Voodoo Boy':3,'Mox Inciters':1,'Valentino Street Racer':1,'Pepe Najarro':3,'Lizzy Wizzy':2,'Maman Brigitte':3,'Floor It':2,'Peace Offering':3,'Trust No One':3,'Take Control':2,'Three Mouths One Desire':3,'Chrome Reverie':3,'Nocturne':3,'Pyramid Song':3,'Les Elemens':3,'Towerfall':2}),
 dict(id='gry',name='GRY Panam (Klumsy) — G/R/Y',top=1,
  legends=['Panam Palmer Nomad Cavalry','River Ward Detective on the Hunt','Adam Smasher Ender of Legends'],
  cards={'Dexter DeShawn One Last Chance':2,'Meredith Stout':3,'Pepe Najarro':3,'MaxTac AV':3,'Jackie Welles Ride or Die':1,'Johnny Silverhand Never Stop Fighting':2,'Saul Bright':2,'Mandibular Upgrade':2,'Mantis Blades':3,'Riot Shield':3,'Satori':2,'Zetatech Faceplate':3,'Detonate':2,'Synapse Burnout':3,'Corporate Surveillance':3,'Memory Relapse':3}),
]
def find(n):
    k=norm(n)
    if k in idx: return idx[k]
    c=[s for key,s in idx.items() if key.startswith(k)]
    if len(set(c))==1: return c[0]
    raise SystemExit('BRAK/niejednoznaczne: %s -> %s'%(n,sorted(set(c))))
out=[]
for d in D:
    cards=[]
    for n,q in d['cards'].items(): cards+= [find(n)]*q
    out.append({**{k:v for k,v in d.items() if k!='cards'},'legends':[find(n) for n in d['legends']],'cards':cards})
    print(d['id'],len(cards))
json.dump(out,open('data/game-decks.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
