/* 1.0232: TOPOWE TALIE (Konto → Talie → „🏆 Topowe talie”). Najczęściej grane: data/top-decks.json (automat tools/update_top_decks.py, raz dziennie),
   zwycięzcy turniejów: wpisy z „top” w data/game-decks.json. Kompletność liczy pdSum z 38-decks.js (karty ze spisu kolekcji).
   Przy 100% „Stwórz talię” dopisuje talię do SETT.pdecks (pole top = id, po nim poznajemy, że już jest utworzona).
   1.0233: porady i karty kluczowe (39a-top-tips.js), zamienniki brakujących kart (topSubs; podmiany w TOPD.sw tylko do odświeżenia strony),
   tłumaczenie kart (SETT.pdtr, teksty GPL z data/game-pl.json). */
const TOPD={on:false,id:null,data:null,date:'',err:false,sw:{}};
// ---------- podmiany kart: TOPD.sw[id talii] = [{f: karta z listy, t: zamiennik, n: ile}] ----------
const topCnt=a=>a.reduce((o,s)=>(o[s]=(o[s]||0)+1,o),{});
const topSw=d=>TOPD.sw[d.id]||[];
function topEff(d){const e={legends:d.legends.slice(),cards:d.cards.slice()};
  topSw(d).forEach(w=>{for(let i=0;i<w.n;i++){const a=d.legends.includes(w.f)?e.legends:e.cards,k=a.indexOf(w.f);if(k>=0)a[k]=w.t}});return e}
// role kart czytane z ich tekstu: po nich dobieramy zamienniki
const TOP_ROLE=[['rem',/defeat (a|another|all|\d)?[^.\n]*rival unit|defeat a (spent )?unit|bottom-deck [^.\n]*rival/i,'też usuwa jednostkę rywala'],['blk',/(^|\n)\{blocker\}/i,'też blokuje'],
  ['stop',/spend (a|all) rival|rival unit can't (attack|ready)|unit can't attack until/i,'też zatrzymuje rywala'],['fast',/\{adrenaline\}|attack[^.\n]*the turn (it's|they're) played/i,'też atakuje od razu'],
  ['disc',/rival discards/i,'też wyrzuca karty rywala'],['draw',/draw \d|to your hand/i,'też daje karty'],['rdy',/ready (a|another|this|that|up|it|\d)/i,'też przygotowuje'],
  ['gig',/(increase|decrease|adjust|set|swap)[^.\n]*gig/i,'też zmienia gigi'],['pow',/[+-]\d power/i,'też zmienia siłę'],['trash',/trash/i,'też korzysta z trasha']];
const topRoles=g=>g._tr||(g._tr=TOP_ROLE.filter(r=>r[1].test(g.text.replace(/\([^)]*\)/g,''))));
function topScore(a,b,theme){   // a = brakująca karta, b = kandydat
  const sh=topRoles(a).filter(r=>topRoles(b).includes(r)),cl=a.cls.filter(x=>b.cls.includes(x));
  return{r:sh,v:1.5+sh.length*2.5+(a.col===b.col?1:0)+cl.reduce((s,x)=>s+(theme.includes(x)?2:.4),0)-Math.abs((a.cost||0)-(b.cost||0))*.9-Math.abs((a.pow||0)-(b.pow||0))*.2}
}
function topSubs(d,slug,own){   // zamienniki: ten sam typ, kolor i RAM zgodne z Legendami, maks. 3 kopie; najpierw posiadane
  const a=GDATA[slug];if(!a)return[];const e=topEff(d),n=topCnt(e.legends.concat(e.cards)),leg=a.t==='L',lim={};
  e.legends.forEach(s=>{const g=GDATA[s];if(g)lim[g.col]=(lim[g.col]||0)+(g.ram||0)});
  const names=e.legends.filter(s=>s!==slug).map(s=>(GDATA[s]||{}).name),txt=e.legends.map(s=>(GDATA[s]||{}).text||'').join(' '),theme=a.cls.filter(x=>txt.includes(x));
  const L=Object.values(GDATA).filter(b=>b.slug!==slug&&b.t===a.t&&bySlug[b.slug]&&gPlayable(b)&&(leg?b.col===a.col&&!names.includes(b.name)&&!n[b.slug]:(b.ram||0)<=(lim[b.col]||0)&&(n[b.slug]||0)<3))
    .map(b=>({b,...topScore(a,b,theme),free:Math.min((own[b.slug]||0)-(n[b.slug]||0),leg?1:3-(n[b.slug]||0))})).filter(x=>leg||x.v>0).sort((x,y)=>y.v-x.v);
  const have=L.filter(x=>x.free>0).slice(0,3);return have.length?have:L.slice(0,2);
}
function topSwap(d,f,t,n){const l=TOPD.sw[d.id]=topSw(d),w=l.find(x=>x.f===f&&x.t===t);if(w)w.n+=n;else l.push({f,t,n});topKeep()}
function topKeep(){const y=window.scrollY;renderDecks();window.scrollTo(0,y)}
// ---------- tłumaczenie kart ----------
const topTr=s=>GPL&&GPL[s]?GPL[s].replace(/\s*\([^)]*\)/g,'').trim():'';   // bez przypomnień zasad w nawiasach
function topTrEl(s,cls){const t=topTr(s);if(!SETT.pdtr||!t)return null;const o=el('span',{class:cls});gFmt(t).filter(Boolean).forEach(l=>{const p=el('span',{class:'trl'});l.split(/⟦|⟧/).forEach((x,i)=>p.append(i%2?el('b',{text:x.toUpperCase()}):x));o.append(p)});return o}
function topTrBtn(re){const b=el('button',{type:'button',class:'trsw'+(SETT.pdtr?' tron':''),role:'switch','aria-checked':String(!!SETT.pdtr),title:'Pokaż polski tekst na kartach',onclick:async()=>{SETT.pdtr=!SETT.pdtr;persistSettings();if(!GPL)await gLoadPL();re()}},el('i'),el('span',{text:'Tłumaczenie kart'}));
  if(SETT.pdtr&&!GPL)gLoadPL().then(re);return b}
const topShort=s=>{const c=bySlug[s];return c?c.name.split(' - ')[0]:s};
async function topLoad(){
  await Promise.all([gLoad(),gLoadPL()]);   // dane kart (kolor, RAM, tekst) i tłumaczenia z Afterlife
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
  const sw=topSw(d).length;
  const L=pdList(),i=L.findIndex(x=>x.top===d.id);
  if(i>=0)return el('button',{type:'button',class:'topmk',text:'✓ Utworzona - otwórz',onclick:()=>{TOPD.on=false;PD.edit=pdList().findIndex(x=>x.top===d.id);renderDecks();window.scrollTo(0,0)}});
  const b=el('button',{type:'button',class:'primary topmk',text:'Stwórz talię',title:S.n?'Brakuje '+S.n+' kart - uzupełnij je albo użyj zamienników':'Dodaj tę talię do swoich talii',onclick:()=>{
    const e=topEff(d);if(pdSum(e,pdOwned()).n)return renderDecks();
    const l=pdList();l.push({name:d.name+(sw?' (zamienniki)':''),legends:e.legends,cards:e.cards,top:d.id});pdSave();TOPD.on=false;PD.edit=l.length-1;renderDecks();window.scrollTo(0,0);gToast('Talia „'+d.name+'” jest w Twoich taliach.')}});
  b.disabled=!!S.n;return b;
}
const TOPCOL={R:'red',Y:'yellow',G:'green',B:'blue'};
function topCols(l){const c=l.map(s=>(GDATA[s]||{}).col).filter(Boolean),n=topCnt(c);c.sort((a,b)=>n[b]-n[a]||a.localeCompare(b));   // kolor każdej Legendy, np. yellow yellow red
  return el('span',{class:'topcols',title:'Kolory Legend'},...c.map(x=>el('span',{class:'tc'+x,text:TOPCOL[x]})))}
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
    R.append(el('h4',{class:'toph',text:t}),el('p',{class:'tl tops',text:s}),el('div',{class:'pdgrid topgrid'},...l.map(d=>{const E=topEff(d),S=pdSum(E,own),open=()=>{TOPD.y=window.scrollY;TOPD.id=d.id;renderDecks();window.scrollTo(0,0)};
      return el('div',{class:'pdcard topcard'},el('button',{type:'button',class:'topin','aria-label':'Pokaż karty talii '+d.name,onclick:open},
          el('span',{class:'pdlegs'},...E.legends.map(s=>el('span',{class:'topleg'+(own[s]?'':' miss')},thumb(bySlug[s],{fetch:true})))),
          el('b',{class:'pdname',text:d.name}),el('span',{class:'topinf'},topCols(E.legends),el('small',{class:'tl',text:d.info}))),
        topMiss(S),topBar(S),topBtn(d,S))})))});
}
const topTip=d=>TOP_TIPS[d.id]||{k:d.legends,t:d.legends.map(s=>TOP_LEG[s]).filter(Boolean)};
function topDetail(R,d,own,back){
  const E=topEff(d),S=pdSum(E,own),by={},base=topCnt(d.legends.concat(d.cards)),sw=topSw(d),T0=topTip(d);S.m.forEach(x=>by[x.c.slug]=x);
  const info=c=>()=>{try{colOpen(c)}catch(e){}};
  const face=(c,n,cls)=>el('button',{type:'button',class:'topci',title:c.name+' - szczegóły i ceny','aria-label':c.name+' - szczegóły i ceny',onclick:info(c)},thumb(c,{fetch:true}),topTrEl(c.slug,'toptr'),el('b',{class:'topq',text:'×'+n}));
  const subBox=(s,miss)=>{const l=topSubs(d,s,own);if(!l.length)return el('div',{class:'topbox topnone'},el('small',{text:'Brak dobrego zamiennika.'}));const ok=l[0].free>0;
    return el('div',{class:'topbox'},el('small',{class:'topbh',text:ok?'Kliknij, żeby podmienić:':'Tych też nie masz, ale pasują:'}),...l.map(x=>{const c=bySlug[x.b.slug],p=colMinPrice(c),n=Math.min(miss,x.free);
      return el('button',{type:'button',class:'topsub'+(ok?'':' no'),title:ok?'Podmień '+n+' szt. na '+c.name:c.name+' - szczegóły i ceny',onclick:ok?()=>topSwap(d,s,c.slug,n):info(c)},thumb(c,{fetch:true}),
        el('span',{class:'topsn'},el('b',{text:c.name}),el('small',{text:(ok?'×'+n+' · ':p!=null?'od '+money(p)+' · ':'')+(x.r[0]?x.r[0][2]:x.b.t==='L'?'ten sam kolor':'podobny koszt i siła')}),topTrEl(c.slug,'topstr')))}))};
  const tile=s=>{const c=bySlug[s],out=sw.filter(w=>w.f===s),rem=base[s]-out.reduce((n,w)=>n+w.n,0),L=[];
    if(rem>0){const x=by[s],miss=Math.min(rem,x.miss),have=rem-miss,key=miss&&!x.have&&T0.k.includes(s),or=miss&&!key;
      const card=el('div',{class:'topc'+(miss?have?' part':' miss':'')},face(c,rem),key?el('span',{class:'topkey',text:'★ Karta kluczowa'}):null,el('span',{class:'topn',text:c.name}),
        el('small',{class:miss?'neg':'pos',text:miss?(have?'masz '+have+' z '+rem:'nie masz')+(x.p!=null?' · od '+money(x.p):''):'✓ masz'}));
      L.push(or?el('div',{class:'topor'},card,el('b',{class:'toplub',text:'LUB'}),subBox(s,miss)):card)}
    out.forEach(w=>{const t=bySlug[w.t];L.push(el('div',{class:'topc swp'},face(t,w.n),el('span',{class:'topkey swk',text:'Zamiennik'}),el('span',{class:'topn',text:t.name}),el('small',{class:'tl',text:'za: '+c.name}),
      el('button',{type:'button',class:'topundo',text:'↩ Cofnij',onclick:()=>{TOPD.sw[d.id]=topSw(d).filter(q=>q!==w);topKeep()}})))});
    return L};
  const sec=(t,l)=>l.length?[el('h4',{class:'toph',text:t+' ('+l.reduce((n,s)=>n+base[s],0)+')'}),el('div',{class:'topcg'},...l.flatMap(tile))]:[];
  const u=[...new Set(d.cards)].sort((a,b)=>(bySlug[a].cost||0)-(bySlug[b].cost||0)||bySlug[a].name.localeCompare(bySlug[b].name)),T=[['units','Jednostki'],['gears','Sprzęt'],['programs','Programy']],known=T.map(x=>x[0]);
  const key=T0.k.filter(s=>base[s]&&bySlug[s]);
  R.append(el('div',{class:'pdetop'},back('‹ Topowe talie',()=>{TOPD.id=null;renderDecks();window.scrollTo(0,TOPD.y||0)}),topTrBtn(()=>TOPD.on&&topKeep())),
    el('div',{class:'topdh'},el('div',{class:'topdi'},el('h3',{class:'sth',text:d.name}),el('span',{class:'topinf'},topCols(E.legends),el('small',{class:'tl',text:d.info+' · '+d.cards.length+' kart + 3 Legendy'})),topMiss(S),
        sw.length?el('button',{type:'button',class:'topundo',text:'↩ Cofnij wszystkie zamienniki',onclick:()=>{delete TOPD.sw[d.id];topKeep()}}):null),
      el('div',{class:'topda'},topBar(S),topBtn(d,S),sw.length?el('small',{class:'tl',text:'Zamienniki znikną po odświeżeniu strony, jeśli nie stworzysz talii.'}):null)),
    el('div',{class:'topcs'+(SETT.pdtr?' tr':'')},...sec('Legendy',d.legends),...T.flatMap(([k,t])=>sec(t,u.filter(s=>bySlug[s].type===k))),...sec('Pozostałe',u.filter(s=>!known.includes(bySlug[s].type)))),
    el('div',{class:'toptip'},el('h4',{text:'Jak grać tą talią'}),el('ul',{},...T0.t.map(x=>el('li',{text:x}))),key.length?el('p',{},el('b',{text:'Karty kluczowe: '}),key.map(s=>bySlug[s].name).join(', ')+'.'):null));
}
