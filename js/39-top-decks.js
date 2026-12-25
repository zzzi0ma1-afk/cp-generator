/* 1.0232: TOPOWE TALIE (Konto → Talie → „🏆 Topowe talie”). Najczęściej grane: data/top-decks.json (automat tools/update_top_decks.py, raz dziennie),
   zwycięzcy turniejów: wpisy z „top” w data/game-decks.json. Kompletność liczy pdSum z 38-decks.js (karty ze spisu kolekcji).
   Przy 100% „Stwórz talię” dopisuje talię do SETT.pdecks (pole top = id, po nim poznajemy, że już jest utworzona). */
const TOPD={on:false,id:null,data:null,date:'',err:false};
const topShort=s=>{const c=bySlug[s];return c?c.name.split(' - ')[0]:s};
async function topLoad(){
  const get=async f=>{const r=await fetch(f+'?v='+(window.APP_VER||'')+'-'+new Date().toISOString().slice(0,10));if(!r.ok)throw new Error(f+' '+r.status);return r.json()};
  const [a,b]=await Promise.allSettled([get('data/top-decks.json'),get('data/game-decks.json')]),L=[];
  if(a.status==='fulfilled'){TOPD.date=a.value.d||'';a.value.decks.forEach(d=>L.push({id:d.id,g:'pop',name:d.legends.map(topShort).join(' / '),info:'Talie z ostatnich 30 dni: '+d.n+' (udział '+d.pc+'%)',col:d.col,legends:d.legends,cards:d.cards}))}
  if(b.status==='fulfilled')b.value.filter(d=>d.top).forEach(d=>{const p=d.name.split(/\s+[\u2014-]\s+/);L.push({id:'t-'+d.id,g:'win',name:p[0],info:'Night City Showdown · listopad 2026',col:(p[1]||'').replace(/[^RYGB]/g,''),legends:d.legends,cards:d.cards})});
  // talia z kartą, której nie ma w spisie, dałaby fałszywe 100%
  TOPD.data=L.filter(d=>d.legends.concat(d.cards).every(s=>bySlug[s]));TOPD.err=!TOPD.data.length;
}
function topOpen(){TOPD.on=true;TOPD.id=null;PD.edit=-1;renderDecks();window.scrollTo(0,0)}
function topBar(S){const all=S.m.reduce((s,x)=>s+x.need,0),pc=all?Math.floor((all-S.n)/all*100):0,f=el('i');f.style.width=pc+'%';
  return el('div',{class:'topbar'+(S.n?'':' ok')},el('div',{class:'goxpb pdbar',role:'progressbar','aria-label':'Ile kart tej talii masz','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(pc)},f),el('b',{text:pc+'%'}),el('small',{class:'tl',text:(all-S.n)+' / '+all+' kart'}))}
function topBtn(d,S){
  const L=pdList(),i=L.findIndex(x=>x.top===d.id);
  if(i>=0)return el('button',{type:'button',class:'topmk',text:'✓ Utworzona - otwórz',onclick:()=>{TOPD.on=false;PD.edit=pdList().findIndex(x=>x.top===d.id);renderDecks();window.scrollTo(0,0)}});
  const b=el('button',{type:'button',class:'primary topmk',text:'Stwórz talię',title:S.n?'Brakuje '+S.n+' kart - przycisk odblokuje się przy 100%':'Dodaj tę talię do swoich talii',onclick:()=>{
    if(pdSum(d,pdOwned()).n)return renderDecks();
    const l=pdList();l.push({name:d.name,legends:d.legends.slice(),cards:d.cards.slice(),top:d.id});pdSave();TOPD.on=false;PD.edit=l.length-1;renderDecks();window.scrollTo(0,0);gToast('Talia „'+d.name+'” jest w Twoich taliach.')}});
  b.disabled=!!S.n;return b;
}
const topCols=c=>el('span',{class:'topcols','aria-label':'Kolory: '+c},...[...new Set(c)].map(x=>el('i',{class:'tc'+x})));
const topMiss=S=>el('small',{class:S.n?'neg':'pos',text:S.n?'Brakuje '+S.n+' kart'+(S.cost?' - ok. '+money(S.cost)+' ≈ '+(S.cost*rate()).toFixed(0)+' zł':'')+(S.unk?' (część bez ceny)':''):'✓ masz wszystkie karty'});
function renderTop(R){
  const back=(t,f)=>el('button',{type:'button',class:'mini',text:t,onclick:f});
  if(!TOPD.data){R.append(el('div',{class:'empty',text:'Wczytuję topowe talie…'}));topLoad().catch(()=>{TOPD.data=[];TOPD.err=true}).then(()=>{if(TOPD.on)renderDecks()});return}
  if(TOPD.err){TOPD.data=null;TOPD.err=false;R.append(back('‹ Moje talie',()=>{TOPD.on=false;renderDecks()}),el('div',{class:'empty',text:'Nie udało się wczytać topowych talii. Spróbuj ponownie za chwilę.'}));return}
  const own=pdOwned(),d=TOPD.data.find(x=>x.id===TOPD.id);
  if(d)return topDetail(R,d,own,back);
  R.append(el('div',{class:'pdhead'},el('div',{},el('h3',{class:'sth',text:'🏆 Topowe talie'}),el('p',{class:'tl',text:'Kliknij talię, żeby zobaczyć jej karty. Wyszarzone to te, których nie masz w kolekcji. Gdy masz 100% kart, talię stworzysz jednym przyciskiem.'})),
    el('div',{class:'pdbtns'},back('‹ Moje talie',()=>{TOPD.on=false;renderDecks()}))));
  [['pop','Najczęściej grane','Najpopularniejsze zestawy Legend na ripperdeck.gg z przykładową listą kart'+(TOPD.date?' · stan na '+TOPD.date.split('-').reverse().join('.'):'')],['win','Zwycięzcy turniejów','Zwycięskie listy z Night City Showdown']].forEach(([g,t,s])=>{
    const l=TOPD.data.filter(x=>x.g===g);if(!l.length)return;
    R.append(el('h4',{class:'toph',text:t}),el('p',{class:'tl tops',text:s}),el('div',{class:'pdgrid topgrid'},...l.map(d=>{const S=pdSum(d,own),open=()=>{TOPD.y=window.scrollY;TOPD.id=d.id;renderDecks();window.scrollTo(0,0)};
      return el('div',{class:'pdcard topcard'},el('button',{type:'button',class:'topin','aria-label':'Pokaż karty talii '+d.name,onclick:open},
          el('span',{class:'pdlegs'},...d.legends.map(s=>{const w=el('span',{class:'topleg'+(own[s]?'':' miss')},thumb(bySlug[s],{fetch:true}));return w})),
          el('b',{class:'pdname',text:d.name}),el('span',{class:'topinf'},topCols(d.col),el('small',{class:'tl',text:d.info}))),
        topMiss(S),topBar(S),topBtn(d,S))})))});
}
function topDetail(R,d,own,back){
  const S=pdSum(d,own),by={};S.m.forEach(x=>by[x.c.slug]=x);
  const tile=s=>{const x=by[s];return el('button',{type:'button',class:'topc'+(x.have?x.miss?' part':'':' miss'),title:x.c.name+(x.miss?' - brakuje '+x.miss:' - masz'),onclick:()=>{try{colOpen(x.c)}catch(e){}}},
    el('span',{class:'topci'},thumb(x.c,{fetch:true}),el('b',{class:'topq',text:'×'+x.need})),el('span',{class:'topn',text:x.c.name}),
    el('small',{class:x.miss?'neg':'pos',text:x.miss?(x.have?'masz '+x.have+' z '+x.need:'nie masz')+(x.p!=null?' · od '+money(x.p):''):'✓ masz'}))};
  const sec=(t,l)=>l.length?[el('h4',{class:'toph',text:t+' ('+l.reduce((n,s)=>n+by[s].need,0)+')'}),el('div',{class:'topcg'},...l.map(tile))]:[];
  const u=[...new Set(d.cards)].sort((a,b)=>(bySlug[a].cost||0)-(bySlug[b].cost||0)||bySlug[a].name.localeCompare(bySlug[b].name)),T=[['units','Jednostki'],['gears','Sprzęt'],['programs','Programy']],known=T.map(x=>x[0]);
  R.append(el('div',{class:'pdetop'},back('‹ Topowe talie',()=>{TOPD.id=null;renderDecks();window.scrollTo(0,TOPD.y||0)})),
    el('div',{class:'topdh'},el('div',{class:'topdi'},el('h3',{class:'sth',text:d.name}),el('span',{class:'topinf'},topCols(d.col),el('small',{class:'tl',text:d.info+' · '+d.cards.length+' kart + 3 Legendy'})),topMiss(S)),
      el('div',{class:'topda'},topBar(S),topBtn(d,S))),
    ...sec('Legendy',d.legends),...T.flatMap(([k,t])=>sec(t,u.filter(s=>bySlug[s].type===k))),...sec('Pozostałe',u.filter(s=>!known.includes(bySlug[s].type))));
}
