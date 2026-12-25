/* 2.47: TALIE Z PRAWDZIWYCH KART (Konto → Talie). Talie zapisane w SETT.pdecks (idą do chmury razem z ustawieniami).
   Przy każdej karcie: ile sztuk masz w spisie kolekcji, czego brakuje i za ile. Import talii z Afterlife (gotowe i własne)
   oraz kopiowanie talii do Afterlife - tam pokazuje się, czego brakuje w cyfrowej kolekcji (gMissing / gMissShow z 88-game-table.js). */
const PD={edit:-1,q:'',t:''};
const pdList=()=>(SETT.pdecks=Array.isArray(SETT.pdecks)?SETT.pdecks:[]);
const pdSave=()=>{persistSettings();clearTimeout(PD.pt);PD.pt=setTimeout(()=>{try{const a=accGet();if(a.pub&&a.dk&&typeof accPublish==='function')accPublish()}catch(e){}},4000)};   // 2.54: talie na profilu publicznym odświeżają się same
const pdIsLeg=s=>{const c=bySlug[s];return !!(c&&c.type==='legends')};
function pdOwned(){const o={};D.entries.forEach(e=>{if(e.slug)o[e.slug]=(o[e.slug]||0)+1});return o}
// czego brakuje w prawdziwej kolekcji: [{c, need, have, miss, p}]
function pdMissing(dk,own){
  const need={};dk.legends.concat(dk.cards).forEach(s=>need[s]=(need[s]||0)+1);
  return Object.keys(need).map(s=>{const c=bySlug[s];if(!c)return null;const have=own[s]||0,miss=Math.max(0,need[s]-have);return{c,need:need[s],have,miss,p:colMinPrice(c)}}).filter(Boolean);
}
function pdCheck(dk){
  const e=[];if(dk.legends.length!==3)e.push('potrzebne 3 Legendy (masz '+dk.legends.length+')');
  if(dk.cards.length<40||dk.cards.length>50)e.push('talia: 40-50 kart (masz '+dk.cards.length+')');
  const n={};dk.cards.forEach(s=>n[s]=(n[s]||0)+1);if(Object.values(n).some(x=>x>3))e.push('maks. 3 kopie karty');
  return e;
}
function pdSum(dk,own){const m=pdMissing(dk,own),miss=m.filter(x=>x.miss),n=miss.reduce((s,x)=>s+x.miss,0),cost=miss.reduce((s,x)=>s+(x.p||0)*x.miss,0),tot=m.reduce((s,x)=>s+(x.p||0)*x.need,0);return{m,miss,n,cost,tot,unk:miss.some(x=>x.p==null)}}
function renderDecks(){
  const R=$('kt-deck');if(!R)return;R.textContent='';
  if(PD.edit>=0&&pdList()[PD.edit])return pdEditor(R);
  PD.edit=-1;if(TOPD.on)return renderTop(R);const own=pdOwned(),L=pdList();
  R.append(el('div',{class:'pdhead'},el('div',{},el('h3',{class:'sth',text:'Talie z Twoich kart'}),
      el('p',{class:'tl',text:'Złóż talię z prawdziwych kart: przy każdej karcie widać, ile ich masz w kolekcji, a czego brakuje i za ile. Talię przeniesiesz do Afterlife i z powrotem.'})),
    el('div',{class:'pdbtns'},el('button',{type:'button',class:'topbtn',text:'🏆 Topowe talie',onclick:topOpen}),el('button',{type:'button',class:'primary',text:'+ Nowa talia',onclick:()=>{L.push({name:'Nowa talia',legends:[],cards:[]});pdSave();PD.edit=L.length-1;renderDecks()}}),
      el('button',{type:'button',text:'⬇ Importuj z Afterlife',onclick:pdImport}),el('button',{type:'button',text:'📋 Wklej listę',onclick:pdPaste}))));
  if(!L.length){R.append(el('div',{class:'empty',text:'Nie masz jeszcze talii. Zacznij od nowej, zobacz topowe talie albo zaimportuj gotową z Afterlife.'}));return}
  const g=el('div',{class:'pdgrid'});
  L.forEach((dk,i)=>{const S=pdSum(dk,own),err=pdCheck(dk);
    g.append(el('div',{class:'pdcard'},
      el('div',{class:'pdlegs'},...[0,1,2].map(k=>{const c=bySlug[dk.legends[k]];return c?thumb(c,{fetch:true}):el('span',{class:'pdempty'})})),
      el('b',{class:'pdname',text:dk.name||'Talia'}),
      el('small',{class:'tl',text:dk.cards.length+' kart · '+dk.legends.length+'/3 Legendy'+(err.length?' · ⚠ '+err[0]:'')}),
      (()=>{const all=S.m.reduce((s,x)=>s+x.need,0),pc=all?Math.round((all-S.n)/all*100):0,b=el('div',{class:'goxpb pdbar',title:pc+'% kart masz'}),f=el('i');f.style.width=pc+'%';b.append(f);return b})(),   // 2.60: pasek kompletności
      el('small',{class:S.n?'neg':'pos',text:S.n?'Brakuje '+S.n+' kart'+(S.cost?' - ok. '+money(S.cost)+' ≈ '+(S.cost*rate()).toFixed(0)+' zł':''):'✓ masz wszystkie karty'}),
      el('div',{class:'pdacts'},el('button',{type:'button',class:'mini',text:'Edytuj',onclick:()=>{PD.edit=i;renderDecks()}}),
        el('button',{type:'button',class:'mini',text:'▶ Do Afterlife',onclick:()=>pdToGame(dk)}),
        el('button',{type:'button',class:'mini',text:'⧉',title:'Kopia talii','aria-label':'Kopia talii '+(dk.name||''),onclick:()=>{L.splice(i+1,0,{name:(dk.name||'Talia')+' (kopia)',legends:dk.legends.slice(),cards:dk.cards.slice()});pdSave();renderDecks()}}),
        el('button',{type:'button',class:'mini',text:'✕',title:'Usuń talię','aria-label':'Usuń talię '+(dk.name||''),onclick:e=>gBubble(e.currentTarget,[['Tak, usuń talię',()=>{L.splice(i,1);pdSave();renderDecks()}],['Anuluj',()=>0]])}))))});
  R.append(g);
}
function pdEditor(R){
  const L=pdList(),dk=L[PD.edit],own=pdOwned();
  const nm=el('input',{type:'text',class:'pdnm',value:dk.name,'aria-label':'Nazwa talii'});nm.oninput=()=>{dk.name=nm.value;pdSave()};
  const res=el('div',{class:'pdres'}),side=el('div',{class:'pdside'});
  const cnt=s=>pdIsLeg(s)?(dk.legends.includes(s)?1:0):dk.cards.filter(x=>x===s).length;
  const add=c=>{const s=c.slug;if(c.type==='legends'){if(dk.legends.includes(s))return gToast('Ta Legenda już jest w talii.');if(dk.legends.length>=3)return gToast('Masz już 3 Legendy.');dk.legends.push(s)}
    else{if(cnt(s)>=3)return gToast('Maks. 3 kopie karty.');if(dk.cards.length>=50)return gToast('Maks. 50 kart.');dk.cards.push(s)}pdSave();draw()};
  const rem=s=>{if(pdIsLeg(s))dk.legends=dk.legends.filter(x=>x!==s);else{const i=dk.cards.indexOf(s);if(i>=0)dk.cards.splice(i,1)}pdSave();draw()};
  const q=el('input',{type:'search',class:'pdq',placeholder:'Szukaj karty…',value:PD.q,'aria-label':'Szukaj karty'});q.oninput=()=>{PD.q=q.value;drawRes()};
  const tf=el('div',{class:'pdtf'},...[['','Wszystkie'],['legends','Legendy'],['own','Mam']].map(([v,t])=>el('button',{type:'button',class:'mini'+(PD.t===v?' on':''),text:t,onclick:()=>{PD.t=v;pdEditor(R)}})));
  const drawRes=()=>{res.textContent='';const qq=normS(PD.q||'');
    DB.filter(c=>c.slug&&(!qq||c.n.includes(qq)||normS(c.pl||'').includes(qq))&&(PD.t!=='legends'||c.type==='legends')&&(PD.t!=='own'||own[c.slug]))
      .sort((a,b)=>(own[b.slug]?1:0)-(own[a.slug]?1:0)||(a.type==='legends'?0:1)-(b.type==='legends'?0:1)||a.name.localeCompare(b.name)).slice(0,60)
      .forEach(c=>{const n=cnt(c.slug);res.append(el('button',{type:'button',class:'pdrow'+(n?' in':''),title:'Dodaj do talii',onclick:()=>add(c)},thumb(c,{fetch:true}),el('span',{class:'pdrn'},c.name,topTrEl(c.slug,'pdtrt')),
        el('small',{class:own[c.slug]?'pos':'tl',text:own[c.slug]?'masz '+own[c.slug]:'brak'}),el('b',{text:n?'×'+n:'+'})))})};
  const pill=el('button',{type:'button',class:'gdepill pdpill',onclick:()=>side.scrollIntoView({behavior:'smooth',block:'start'})});   // 2.51: telefon - licznik talii zawsze widoczny
  const draw=()=>{drawRes();side.textContent='';const S=pdSum(dk,own),err=pdCheck(dk),by={};S.m.forEach(x=>by[x.c.slug]=x);pill.textContent='🃏 '+dk.cards.length+' / 40-50 · Legendy '+dk.legends.length+'/3'+(S.n?' · brakuje '+S.n:'')+' ▾';pill.classList.toggle('ok',!err.length);
    const line=s=>{const x=by[s];if(!x)return null;return el('div',{class:'pdl'+(x.miss?' miss':'')},thumb(x.c,{fetch:true}),el('button',{type:'button',class:'pdln',title:'Szczegóły i ceny',text:x.c.name,onclick:()=>{try{colOpen(x.c)}catch(e){}}}),el('small',{text:x.miss?'brakuje '+x.miss+(x.p!=null?' · od '+money(x.p):''):'✓ '+x.have+'/'+x.need}),el('b',{text:'×'+x.need}),
      el('button',{type:'button',class:'mini',text:'−',title:'Usuń 1','aria-label':'Usuń 1: '+x.c.name,onclick:()=>rem(s)}),topTrEl(s,'pdtrt wide'))};
    side.append(el('div',{class:'pdcount'+(err.length?'':' ok')},el('b',{text:String(dk.cards.length)}),el('span',{text:' / 40-50 kart · Legendy '+dk.legends.length+'/3'})),
      el('small',{class:err.length?'neg':'pos',text:err.length?'⚠ '+err.join(', '):'✓ talia zgodna z zasadami'}),
      S.tot?el('small',{class:'tl',text:'Cała talia warta ok. '+money(S.tot)+' ≈ '+(S.tot*rate()).toFixed(0)+' zł (najtańsze wydania)'}):null,
      el('div',{class:'pdmiss '+(S.n?'neg':'pos')},S.n?'Brakuje '+S.n+' kart'+(S.cost?' - ok. '+money(S.cost)+' ≈ '+(S.cost*rate()).toFixed(0)+' zł':'')+(S.unk?' (część bez ceny)':''):'✓ Masz wszystkie karty tej talii'),
      S.n?el('button',{type:'button',class:'mini',text:'♡ Brakujące na listę życzeń',onclick:e=>{let n=0;S.miss.forEach(x=>{if(!colWished(x.c)){colWish()[colKey(x.c)]=1;n++}});persistSettings();e.currentTarget.textContent=n?'♥ Dodano '+n+' kart':'♥ Wszystkie już są na liście'}}):null,
      S.n?el('button',{type:'button',class:'mini',title:'Lista brakujących kart z ilościami - do wklejenia na Cardmarket („Wants”) albo na Discord',text:'📋 Brakujące: lista (Cardmarket)',onclick:e=>{const b=e.currentTarget,txt=S.miss.map(x=>x.miss+' '+x.c.name).join('\n');   // 2.66
        (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{b.textContent='✓ Skopiowano listę ('+S.miss.length+')';setTimeout(()=>b.textContent='📋 Brakujące: lista (Cardmarket)',2000)},()=>prompt('Skopiuj listę:',txt))}}):null,
      S.n?stCopyBtn('📋 Brakujące: wiadomość (Discord)',()=>'Szukam do talii „'+dk.name+'” (Cyberpunk TCG):\n'+S.miss.map(x=>'• '+x.c.name+' ×'+x.miss).join('\n')):null,
      pdCurve(dk),el('h4',{text:'Legendy'}),...dk.legends.map(line),el('h4',{text:'Karty'}),...[...new Set(dk.cards)].sort((a,b)=>(bySlug[a].cost||0)-(bySlug[b].cost||0)||bySlug[a].name.localeCompare(bySlug[b].name)).map(line))};
  R.append(el('div',{class:'pdetop'},el('button',{type:'button',class:'mini',text:'‹ Wszystkie talie',onclick:()=>{PD.edit=-1;renderDecks()}}),nm,el('button',{type:'button',class:'mini',text:'▶ Do Afterlife',onclick:()=>pdToGame(dk)}),topTrBtn(()=>{if(PD.edit>=0&&!TOPD.on)renderDecks()}),
      stCopyBtn('📋 Lista tekstowa',()=>pdText(dk)),stCopyBtn('🔗 Link do talii',()=>pdLink(dk)),
      el('button',{type:'button',class:'mini',text:'🖼 Obrazek talii',title:'Pobierz PNG z kartami talii - do wrzucenia na Discord albo Instagram',onclick:e=>pdImage(dk,e.currentTarget)})),
    el('div',{class:'pdwrap'},el('div',{class:'pdleft'},q,tf,res),side),pill);
  draw();
}
async function pdImport(){
  try{await gLoad();await gLoadPL()}catch(e){return gToast('Nie udało się wczytać talii Afterlife.')}
  const all=gDecks().filter(d=>d.legends&&d.cards),ov=el('div',{class:'artov'}),close=()=>ov.remove();
  ov.append(el('div',{class:'artbox kwallbox',role:'dialog','aria-modal':'true','aria-label':'Importuj z Afterlife'},el('div',{class:'kwallh'},el('h3',{text:'Importuj talię z Afterlife'}),el('button',{type:'button',class:'cl-x',text:'✕','aria-label':'Zamknij',onclick:close})),
    el('p',{class:'tl',text:'Talie gotowe i Twoje własne z gry. Po imporcie zobaczysz, których prawdziwych kart brakuje.'}),
    el('div',{class:'kwallg'},...all.map(d=>el('button',{type:'button',class:'kwallc',onclick:()=>{const L=pdList();L.push({name:d.name.replace(/^(?:⭐|🏆)\s*/u,''),legends:d.legends.filter(s=>bySlug[s]),cards:d.cards.filter(s=>bySlug[s])});pdSave();PD.edit=L.length-1;close();renderDecks();gToast('Zaimportowano talię.')}},
      el('b',{text:d.name}),el('span',{text:d.cards.length+' kart'+(d.starter?' · gotowa':' · Twoja')}))))));
  ov.onmousedown=e=>{if(e.target===ov)close()};document.body.append(ov);
}
async function pdToGame(dk){
  try{await gLoad();await gLoadPL()}catch(e){return gToast('Nie udało się wczytać Afterlife.')}
  const d={name:'Z kolekcji - '+(dk.name||'talia'),legends:dk.legends.filter(s=>GDATA[s]&&gPlayable(GDATA[s])),cards:dk.cards.filter(s=>GDATA[s]&&gPlayable(GDATA[s]))};
  const full=()=>GSV.decks.length>=GDECK_MAX&&(gToast('W Afterlife masz już '+GDECK_MAX+' talii - usuń którąś.'),true);
  const copy=x=>{if(full())return;GSV.decks.push({name:x.name,legends:x.legends.slice(),cards:x.cards.slice()});gsSave();gToast('Talia „'+x.name+'” jest w Afterlife (zakładka Talie).')};
  const m=gMissing(d);if(m.n)gMissShow(d,m,copy,full);else copy(d);
}
// 2.49: talia jako tekst (do wklejenia na forum / Discorda) i z powrotem, link do talii dla znajomych (?talia=…)
function pdText(dk){const g=a=>{const n={};a.forEach(x=>n[x]=(n[x]||0)+1);return Object.keys(n).map(x=>n[x]+' '+(bySlug[x]?bySlug[x].name:x))};
  return (dk.name||'Talia')+'\n\nLegendy:\n'+g(dk.legends).join('\n')+'\n\nKarty ('+dk.cards.length+'):\n'+g(dk.cards).join('\n')}
function pdParse(t){
  const dk={name:'',legends:[],cards:[]},bad=[];let first=true;
  String(t||'').split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;
    if(/^(legend[a-z]*|karty|cards|deck|talia|main)\b.*:?$/i.test(l)&&!/^\d/.test(l)){first=false;return}
    let m=l.match(/^(\d+)\s*x?\s+(.+)$/i)||null,n=1,nm=l;if(m){n=+m[1];nm=m[2]}else if((m=l.match(/^(.+?)\s+x?(\d+)$/i))){n=+m[2];nm=m[1]}
    nm=nm.replace(/\s*\(.*?\)\s*$/,'');const exact=byNorm[normS(nm)];   // 2.63: pierwsza linia bez liczby = nazwa talii (chyba że to dokładna nazwa karty); krótkich tekstów nie zgadujemy
    if(first&&!m&&!dk.name&&!exact){dk.name=l.slice(0,60);first=false;return}
    const c=exact||(normS(nm).length>=4?findCardByText(nm):null);
    if(!c||!c.slug){if(first&&!m&&!dk.name){dk.name=l.slice(0,60)}else bad.push(l);first=false;return}first=false;
    if(c.type==='legends'){if(!dk.legends.includes(c.slug)&&dk.legends.length<3)dk.legends.push(c.slug)}else for(let i=0;i<Math.min(n,3);i++)dk.cards.push(c.slug)});
  return{dk,bad};
}
function pdPaste(){
  const ov=el('div',{class:'artov'}),close=()=>ov.remove(),ta=el('textarea',{class:'pdta',rows:12,placeholder:'Np.\nLegendy:\n1 V - Streetkid\n…\nKarty:\n3 Mantis Blades\n2 Floor It','aria-label':'Lista kart'}),out=el('p',{class:'tl'});
  const go=()=>{const{dk,bad}=pdParse(ta.value);if(!dk.legends.length&&!dk.cards.length){out.textContent='Nie rozpoznano żadnej karty.';return}
    dk.name=dk.name||'Wklejona talia';const L=pdList();L.push(dk);pdSave();PD.edit=L.length-1;close();renderDecks();gToast('Wczytano '+(dk.legends.length+dk.cards.length)+' kart'+(bad.length?' - pominięto '+bad.length+' linii: '+bad.slice(0,3).join(', '):'')+'.')};
  ov.append(el('div',{class:'artbox kwallbox',role:'dialog','aria-modal':'true','aria-label':'Wklej listę kart'},el('div',{class:'kwallh'},el('h3',{text:'Wklej listę kart'}),el('button',{type:'button',class:'cl-x',text:'✕','aria-label':'Zamknij',onclick:close})),
    el('p',{class:'tl',text:'Jedna karta w linii, z liczbą kopii na początku albo na końcu (np. „3 Mantis Blades” albo „Mantis Blades x3”). Legendy rozpoznamy same.'}),ta,out,el('button',{type:'button',class:'primary',text:'Wczytaj talię',onclick:go})));
  ov.onmousedown=e=>{if(e.target===ov)close()};document.body.append(ov);setTimeout(()=>ta.focus(),50);
}
const pdB64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const pdUnB64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function pdLink(dk){const n={};dk.cards.forEach(x=>n[x]=(n[x]||0)+1);return location.origin+location.pathname+'?talia='+pdB64(JSON.stringify([dk.name||'Talia',dk.legends,Object.entries(n)]))}
async function pdFromUrl(){
  const q=new URLSearchParams(location.search).get('talia');if(!q)return;
  try{const[nm,lg,cs]=JSON.parse(pdUnB64(q));const dk={name:String(nm).slice(0,60),legends:lg.filter(s=>bySlug[s]).slice(0,3),cards:[]};cs.forEach(([s,n])=>{if(bySlug[s])for(let i=0;i<Math.min(3,n);i++)dk.cards.push(s)});
    const u=new URL(location.href);u.searchParams.delete('talia');history.replaceState(history.state,'',u.pathname+u.search+u.hash);
    if(!(await askConfirm('Ktoś udostępnił Ci talię „'+dk.name+'” ('+dk.legends.length+' Legendy, '+dk.cards.length+' kart). Zapisać ją w Twoich taliach?','Zapisz talię','Nie teraz')))return;
    const L=pdList();L.push(dk);pdSave();PD.edit=L.length-1;const t=document.querySelector('.tab[data-tab="data"]');if(t)t.click();ktShow('deck');window.scrollTo(0,0)}catch(e){gToast('Link do talii jest uszkodzony.')}
}
(function pdBoot(){if(window.__ready)return setTimeout(pdFromUrl,600);setTimeout(pdBoot,200)})();
// 2.50: krzywa kosztów talii (ile kart za 0, 1, 2… eddies)
function pdCurve(dk){const k=[0,0,0,0,0,0,0];dk.cards.forEach(s=>{const c=bySlug[s];k[Math.min(6,Math.max(0,(c&&c.cost)||0))]++});const mx=Math.max(1,...k);
  return el('div',{class:'pdcurve','aria-label':'Krzywa kosztów'},...k.map((n,i)=>el('div',{class:'pdcb',title:n+' kart za '+(i===6?'6+':i)},el('i',{style:'height:'+Math.round(n/mx*100)+'%'}),el('b',{text:String(n)}),el('small',{text:i===6?'6+':String(i)}))))}
// 2.73: „🖼 Obrazek talii” - PNG z kartami (legendy pierwsze, liczba kopii), nazwą i wartością; obrazki z card-art (CORS ok)
function pdImage(dk,btn){
  const cnt={};dk.cards.forEach(s=>cnt[s]=(cnt[s]||0)+1);const S=pdSum(dk,pdOwned());
  return cardsImage({title:dk.name||'Talia',sub:dk.legends.length+' legendy · '+dk.cards.length+' kart'+(S.tot?' · wartość ≈ '+money(S.tot):''),foot:'Talia złożona na afternet.pl - kolekcja, ceny i gra Afterlife',file:'talia-'+(normS(dk.name||'talia').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'talia'),
    items:dk.legends.map(s=>[s,1,1]).concat(Object.keys(cnt).sort((a,b)=>((bySlug[a]||{}).cost||0)-((bySlug[b]||{}).cost||0)).map(s=>[s,cnt[s],0]))},btn)}
// 2.75: wspólne rysowanie obrazka z kartami (talia, kolekcja); items = [[slug, ile, wyróżnij, podpis?]]
async function cardsImage(o,btn){
  const t0=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='⏳ Rysuję…'}
  try{
    const items=o.items.filter(x=>bySlug[x[0]]);
    const COLS=Math.min(8,Math.max(4,Math.ceil(Math.sqrt(items.length*1.6)))),CW=150,CH=209,G=12,P=28,HEAD=118,rows=Math.ceil(items.length/COLS);
    const W=P*2+COLS*CW+(COLS-1)*G,H=HEAD+P+rows*(CH+G)-G+P+26,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
    x.fillStyle='#0a0204';x.fillRect(0,0,W,H);x.strokeStyle='#FCEE0A';x.lineWidth=3;x.strokeRect(8,8,W-16,H-16);
    const load=src=>new Promise(r=>{const im=new Image();im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
    const ims=await Promise.all(items.map(([s])=>{const c=bySlug[s];return c.img?load(artUrl(c.img)):Promise.resolve(null)}));
    x.fillStyle='#FCEE0A';x.font='700 44px Rajdhani';x.textBaseline='top';x.fillText(o.title.toUpperCase().slice(0,40),P,P);
    x.fillStyle='#e8e8e8';x.font='600 22px Rajdhani';x.fillText(o.sub||'',P,P+52);
    x.fillStyle='#00f0ff';x.font='600 18px Rajdhani';x.textAlign='right';x.fillText('AFTERNET.PL',W-P,P+8);x.textAlign='left';
    items.forEach(([s,n,leg,cap],i)=>{const cx=P+(i%COLS)*(CW+G),cy=HEAD+P+Math.floor(i/COLS)*(CH+G),im=ims[i],c=bySlug[s];
      if(im)x.drawImage(im,cx,cy,CW,CH);else{x.fillStyle='#1a1416';x.fillRect(cx,cy,CW,CH);x.fillStyle='#ccc';x.font='600 16px Rajdhani';x.fillText(c.name.slice(0,18),cx+8,cy+8)}
      x.strokeStyle=leg?'#FCEE0A':'#333';x.lineWidth=leg?3:1;x.strokeRect(cx,cy,CW,CH);
      if(n>1){x.fillStyle='#FCEE0A';x.fillRect(cx+CW-40,cy+CH-34,34,28);x.fillStyle='#0a0204';x.font='700 22px Rajdhani';x.textAlign='center';x.fillText('×'+n,cx+CW-23,cy+CH-31);x.textAlign='left'}
      if(cap){x.fillStyle='rgba(10,2,4,.85)';x.fillRect(cx,cy,CW,30);x.fillStyle='#FCEE0A';x.font='700 20px Rajdhani';x.fillText(cap,cx+8,cy+5)}});
    x.fillStyle='#777';x.font='500 15px Rajdhani';x.fillText(o.foot||'afternet.pl - kolekcja, ceny i gra Afterlife',P,H-P-12);
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    const name=(o.file||'afternet')+'.png';   // 2.76: na telefonie od razu „Udostępnij” (Discord, Messenger…), inaczej pobranie
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&typeof File==='function'){try{const f=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:o.title})}catch(e2){if(e2&&e2.name!=='AbortError')download(blob,name)}if(btn)btn.textContent='✓ Gotowe';return}}catch(e3){}}
    download(blob,name);
    if(btn)btn.textContent='✓ Pobrano';
  }catch(e){console.error(e);gToast('Nie udało się narysować obrazka.');if(btn)btn.textContent=t0}
  finally{if(btn){btn.disabled=false;setTimeout(()=>{if(btn.textContent.startsWith('✓'))btn.textContent=t0},2500)}}
}
