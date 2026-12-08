#!/usr/bin/env python3
"""Generuje docs/INDEKS.md: gdzie jest każda funkcja/stała (plik:linia) oraz które id elementów należą do której zakładki.
Uruchom z katalogu głównego projektu:  python3 tools/make_index.py
(Claude uruchamia to po każdej zmianie struktury lub dodaniu funkcji.)"""
import re,glob,os,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=['# INDEKS (generowany automatycznie — nie edytuj ręcznie)','',
     'Wygenerowano przez `tools/make_index.py`. Pokazuje deklaracje na najwyższym poziomie plików JS (plik:linia).','']
files=sorted(glob.glob(os.path.join(root,'js','*.js')))
decl=re.compile(r'^(?:async\s+function\s+|function\s+)([A-Za-z_$][\w$]*)|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)')
for f in files:
    name=os.path.basename(f);L=open(f,encoding='utf-8').read().split('\n')
    first=next((re.sub(r'^[/\*\s=-]+|[\*/\s=-]+$','',l) for l in L[:6] if l.startswith(('/*','//'))),'')
    syms=[]
    for i,l in enumerate(L):
        m=decl.match(l)
        if m:syms.append(f'{m.group(1) or m.group(2)}:{i+1}')
    out.append(f'## js/{name}  ({len(L)} linii)')
    if first:out.append(f'_{first}_')
    out.append(', '.join(syms) if syms else '(brak deklaracji na najwyższym poziomie)');out.append('')
# id elementów wg zakładek
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
out+=['## Identyfikatory elementów w index.html (wg zakładek)','']
parts=re.split(r'(?=<section[^>]*id="tab-)',h)
head=parts[0];ids=re.findall(r'\bid="([^"]+)"',head)
out.append('**Poza zakładkami (nagłówek/stopka):** '+', '.join(ids));out.append('')
for p in parts[1:]:
    t=re.search(r'id="(tab-[^"]+)"',p).group(1);body=p.split('</section>')[0]
    out.append(f'**{t}:** '+', '.join(re.findall(r'\bid="([^"]+)"',body)));out.append('')
open(os.path.join(root,'docs','INDEKS.md'),'w',encoding='utf-8').write('\n'.join(out))
print('OK: docs/INDEKS.md',len(files),'plików JS')
