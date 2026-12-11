/* 2.47: TALIE Z PRAWDZIWYCH KART (Konto → Talie). Talie zapisane w SETT.pdecks (idą do chmury razem z ustawieniami).
   Przy każdej karcie: ile sztuk masz w spisie kolekcji, czego brakuje i za ile. Import talii z Afterlife (gotowe i własne)
   oraz kopiowanie talii do Afterlife - tam pokazuje się, czego brakuje w cyfrowej kolekcji (gMissing / gMissShow z 88-game-table.js). */
const PD={edit:-1,q:'',t:''};
const pdList=()=>(SETT.pdecks=Array.isArray(SETT.pdecks)?SETT.pdecks:[]);
const pdSave=()=>persistSettings();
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
function pdSum(dk,own){const m=pdMissing(dk,own),miss=m.filter(x=>x.miss),n=miss.reduce((s,x)=>s+x.miss,0),cost=miss.reduce((s,x)=>s+(x.p||0)*x.miss,0);return{m,miss,n,cost,unk:miss.some(x=>x.p==null)}}
function renderDecks(){
  const R=$('kt-deck');if(!R)return;R.textContent='';
  if(PD.edit>=0&&pdList()[PD.edit])return pdEditor(R);
  PD.edit=-1;const own=pdOwned(),L=pdList();
  R.append(el('div',{class:'pdhead'},el('div',{},el('h3',{class:'sth',text:'Talie z Twoich kart'}),
      el('p',{class:'tl',text:'Złóż talię z prawdziwych kart: przy każdej karcie widać, ile ich masz w kolekcji, a czego brakuje i za ile. Talię przeniesiesz do Afterlife i z powrotem.'})),
    el('div',{class:'pdbtns'},el('button',{type:'button',class:'primary',text:'+ Nowa talia',onclick:()=>{L.push({name:'Nowa talia',legends:[],cards:[]});pdSave();PD.edit=L.length-1;renderDecks()}}),
      el('button',{type:'button',text:'⬇ Importuj z Afterlife',onclick:pdImport}))));
  if(!L.length){R.append(el('div',{class:'empty',text:'Nie masz jeszcze talii. Zacznij od nowej albo zaimportuj gotową z Afterlife.'}));return}
  const g=el('div',{class:'pdgrid'});
  L.forEach((dk,i)=>{const S=pdSum(dk,own),err=pdCheck(dk);
    g.append(el('div',{class:'pdcard'},
      el('div',{class:'pdlegs'},...[0,1,2].map(k=>{const c=bySlug[dk.legends[k]];return c?thumb(c,{fetch:true}):el('span',{class:'pdempty'})})),
      el('b',{class:'pdname',text:dk.name||'Talia'}),
      el('small',{class:'tl',text:dk.cards.length+' kart · '+dk.legends.length+'/3 Legendy'+(err.length?' · ⚠ '+err[0]:'')}),
      el('small',{class:S.n?'neg':'pos',text:S.n?'Brakuje '+S.n+' kart'+(S.cost?' - ok. '+money(S.cost)+' ≈ '+(S.cost*rate()).toFixed(0)+' zł':''):'✓ masz wszystkie karty'}),
      el('div',{class:'pdacts'},el('button',{type:'button',class:'mini',text:'Edytuj',onclick:()=>{PD.edit=i;renderDecks()}}),
        el('button',{type:'button',class:'mini',text:'▶ Do Afterlife',onclick:()=>pdToGame(dk)}),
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
      .forEach(c=>{const n=cnt(c.slug);res.append(el('button',{type:'button',class:'pdrow'+(n?' in':''),title:'Dodaj do talii',onclick:()=>add(c)},thumb(c,{fetch:true}),el('span',{class:'pdrn',text:c.name}),
        el('small',{class:own[c.slug]?'pos':'tl',text:own[c.slug]?'masz '+own[c.slug]:'brak'}),el('b',{text:n?'×'+n:'+'})))})};
  const draw=()=>{drawRes();side.textContent='';const S=pdSum(dk,own),err=pdCheck(dk),by={};S.m.forEach(x=>by[x.c.slug]=x);
    const line=s=>{const x=by[s];if(!x)return null;return el('div',{class:'pdl'+(x.miss?' miss':'')},thumb(x.c,{fetch:true}),el('span',{text:x.c.name}),el('small',{text:x.miss?'brakuje '+x.miss+(x.p!=null?' · od '+money(x.p):''):'✓ '+x.have+'/'+x.need}),el('b',{text:'×'+x.need}),
      el('button',{type:'button',class:'mini',text:'−',title:'Usuń 1','aria-label':'Usuń 1: '+x.c.name,onclick:()=>rem(s)}))};
    side.append(el('div',{class:'pdcount'+(err.length?'':' ok')},el('b',{text:String(dk.cards.length)}),el('span',{text:' / 40-50 kart · Legendy '+dk.legends.length+'/3'})),
      el('small',{class:err.length?'neg':'pos',text:err.length?'⚠ '+err.join(', '):'✓ talia zgodna z zasadami'}),
      el('div',{class:'pdmiss '+(S.n?'neg':'pos')},S.n?'Brakuje '+S.n+' kart'+(S.cost?' - ok. '+money(S.cost)+' ≈ '+(S.cost*rate()).toFixed(0)+' zł':'')+(S.unk?' (część bez ceny)':''):'✓ Masz wszystkie karty tej talii'),
      S.n?stCopyBtn('📋 Kopiuj listę brakujących',()=>'Szukam do talii „'+dk.name+'” (Cyberpunk TCG):\n'+S.miss.map(x=>'• '+x.c.name+' ×'+x.miss).join('\n')):null,
      el('h4',{text:'Legendy'}),...dk.legends.map(line),el('h4',{text:'Karty'}),...[...new Set(dk.cards)].sort((a,b)=>(bySlug[a].cost||0)-(bySlug[b].cost||0)||bySlug[a].name.localeCompare(bySlug[b].name)).map(line))};
  R.append(el('div',{class:'pdetop'},el('button',{type:'button',class:'mini',text:'‹ Wszystkie talie',onclick:()=>{PD.edit=-1;renderDecks()}}),nm,el('button',{type:'button',class:'mini',text:'▶ Do Afterlife',onclick:()=>pdToGame(dk)})),
    el('div',{class:'pdwrap'},el('div',{class:'pdleft'},q,tf,res),side));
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
