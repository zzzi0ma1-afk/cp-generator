/* AFTERLIFE — interfejs: lobby (graj z botem / ze znajomym / ranking), talie, sklep (ED), nagrody dzienne i zadania, stół do gry, tłumaczenie kart. */
const GS_KEY='cp_game_v1';
let GSV=(()=>{try{return JSON.parse(localStorage.getItem(GS_KEY))||{}}catch(e){return{}}})();
GSV.ed=GSV.ed??150;GSV.decks=GSV.decks||[];GSV.stats=GSV.stats||{w:0,l:0};GSV.own=GSV.own||{};GSV.tr=GSV.tr??true;GSV.lvl=GSV.lvl||2;
const gsSave=()=>{try{localStorage.setItem(GS_KEY,JSON.stringify(GSV))}catch(e){}try{cloudDirty()}catch(e){}};   // 2.47: postęp idzie też do chmury (m/game)
// postęp z chmury: „wartość” zapisu do wyboru przy pierwszym połączeniu (wygrywa ten z większym postępem, a nie nowszy)
const gsScore=o=>o?(o.xp||0)+((o.stats&&(o.stats.w+o.stats.l))||0)*20+Object.keys(o.own||{}).length*5+(o.decks||[]).length*3+(o.rp||0):0;
function gsAdopt(o){GSV=o||{};GSV.ed=GSV.ed??150;GSV.decks=GSV.decks||[];GSV.stats=GSV.stats||{w:0,l:0};GSV.own=GSV.own||{};GSV.tr=GSV.tr??true;GSV.lvl=GSV.lvl||2;
  try{localStorage.setItem(GS_KEY,JSON.stringify(GSV))}catch(e){}try{if(active==='game'&&!(typeof G!=='undefined'&&G&&!G.over))renderGame()}catch(e){}}
const today=()=>new Date().toISOString().slice(0,10);
let GPL=null,GDECKS=[];   // tłumaczenia PL, talie oficjalne i turniejowe (data/game-decks.json)
async function gLoadPL(){if(!GDECKS.length)try{GDECKS=await (await fetch('data/game-decks.json?v='+(window.APP_VER||''))).json()}catch(e){}
  if(GPL)return GPL;try{GPL=await (await fetch('data/game-pl.json?v='+(window.APP_VER||''))).json()}catch(e){GPL={}}return GPL}
const COLN={R:'Czerwona',Y:'Żółta',G:'Zielona',B:'Niebieska'},TYPN={L:'Legenda',U:'Jednostka',P:'Program',G:'Gear'};
const gText=d=>(GSV.tr&&GPL&&GPL[d.slug])||d.text;
const gFmt=t=>String(t||'').split('\n').map(l=>l.replace(/\{([^}]+)\}/g,'⟦$1⟧'));
function gTextEl(d){const w=el('div',{class:'gtx'});gFmt(gText(d)).forEach(l=>{const p=el('p');l.split(/⟦|⟧/).forEach((s,i)=>p.append(i%2?el('b',{class:'gkw',text:s.toUpperCase()}):s));w.append(p)});return w}
// ---------- talie startowe ----------
function gStarter(col){
  const all=Object.values(GDATA).filter(gPlayable);
  const seen=new Set(),leg=all.filter(d=>d.t==='L'&&d.col===col).sort((a,b)=>(b.kw.solo?1:0)-(a.kw.solo?1:0)).filter(d=>!seen.has(d.name)&&seen.add(d.name)).slice(0,3);
  const ram=leg.reduce((s,d)=>s+(d.ram||0),0);
  const pool=all.filter(d=>d.t!=='L'&&d.col===col&&(d.ram||0)<=ram).sort((a,b)=>(a.cost||0)-(b.cost||0));
  const cards=[];for(const d of pool)for(let i=0;i<((d.cost||0)<=4?3:2);i++)cards.push(d.slug);
  while(cards.length>50)cards.splice(cards.length-1,1);
  for(let i=0;cards.length<40&&i<99;i++)cards.push(pool[i%pool.length].slug);
  return{name:'Szybka talia — '+COLN[col],legends:leg.map(d=>d.slug),cards,col,starter:true,auto:true};
}
function gDeckCheck(dk){
  const err=[];if(dk.legends.length!==3)err.push('potrzebne 3 legendy');if(dk.demo)return err;   // talie startowe (demo) mają 27 kart
  if(new Set(dk.legends.map(s=>GDATA[s].name)).size!==dk.legends.length)err.push('legendy muszą mieć różne imiona');
  if(dk.cards.length<40||dk.cards.length>50)err.push('talia: 40–50 kart (masz '+dk.cards.length+')');
  const cnt={};dk.cards.forEach(s=>cnt[s]=(cnt[s]||0)+1);if(Object.values(cnt).some(n=>n>3))err.push('maks. 3 kopie karty');
  const lim={};dk.legends.forEach(s=>{const d=GDATA[s];lim[d.col]=(lim[d.col]||0)+(d.ram||0)});
  if(!dk.starter&&!dk.arena){const m=gMissing(dk).n;if(m)err.push('brakuje '+m+' kart w kolekcji')}
  const bad=[...new Set(dk.cards)].filter(s=>(GDATA[s].ram||0)>(lim[GDATA[s].col]||0));if(bad.length)err.push(bad.length+' kart przekracza RAM legend w swoim kolorze');
  return err;
}
// 2.41: na start masz karty z dwóch starterów; własną talię składasz z posiadanych kart
const GDECK_MAX=20;
const gOwn=s=>(GSV.own&&GSV.own[s])||0;
function gMissing(dk){const c={};dk.legends.concat(dk.cards).forEach(s=>c[s]=(c[s]||0)+1);const l=Object.keys(c).filter(s=>GDATA[s]&&gOwn(s)<c[s]).map(s=>({d:GDATA[s],n:c[s]-gOwn(s)}));return{l,n:l.reduce((t,x)=>t+x.n,0),all:dk.legends.length+dk.cards.length,cost:l.reduce((t,x)=>t+x.n*gSellVal(x.d)*10,0)}}
function gGrantStart(){const st=GDECKS.filter(d=>d.demo);if(GSV.base||!st.length)return;const c={};st.forEach(d=>d.legends.concat(d.cards).forEach(s=>c[s]=(c[s]||0)+1));Object.keys(c).forEach(s=>{GSV.own[s]=gOwn(s)+Math.min(3,c[s]);if(GSV.seen)GSV.seen[s]=1});GSV.base=1;gsSave()}
const gMyDecks=()=>gDecks().filter(d=>d.demo||!d.starter);
const gDecks=()=>GDECKS.map(d=>({...d,name:(d.demo?'⭐ ':d.top?'🏆 ':'')+d.name,starter:true})).concat(['R','Y','G','B'].map(gStarter),GSV.decks);
// ---------- nagrody: dzienne wejście + zadania ----------
const QUESTS=[['win','Wygraj partię',1,60],['play','Zagraj 8 jednostek',8,40],['steal','Ukradnij 4 gigi',4,40],['games','Rozegraj 2 partie',2,30],['call','Przywołaj 3 legendy',3,30]];
function gDaily(){
  const d=today();if(GSV.qd!==d){GSV.qd=d;GSV.q=gShuf(QUESTS.slice()).slice(0,3).map(([id,t,n,r])=>({id,t,n,r,p:0,c:0}));gsSave()}
  if(GSV.ld!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);GSV.streak=GSV.ld===y?(GSV.streak||0)+1:1;GSV.ld=d;const r=40+Math.min(6,GSV.streak-1)*10;GSV.ed+=r;gsSave();return{r,s:GSV.streak}}
  return null;
}
function gQuest(id,n){if(!GSV.q)return;GSV.q.forEach(q=>{if(q.id===id&&!q.c){q.p=Math.min(q.n,q.p+n)}});gsSave()}
// ---------- sklep ----------
const PACKS=[{id:'nc',name:'Paczka Night City',n:6,cost:120},{id:'big',name:'Skrzynka Fixera',n:15,cost:280}];
function gOpenPack(pk){
  if(GSV.ed<pk.cost)return null;GSV.ed-=pk.cost;
  const pool=Object.values(GDATA).filter(gPlayable),out=[];
  for(let i=0;i<pk.n;i++){const d=pool[Math.floor(Math.random()*pool.length)];out.push(d);GSV.own[d.slug]=(GSV.own[d.slug]||0)+1}
  gsSave();return out;
}
const gSellVal=d=>d.t==='L'?20:(d.cost||0)>=6?15:8;
// ---------- widok ----------
let GV={scr:'menu'},GEL=null;
async function renderGame(){
  GEL=$('tab-game');if(!GEL)return;
  if(typeof gSplash==='function')gSplash();
  if(!GDATA){GEL.textContent='';GEL.append(el('p',{class:'tl',text:'Wczytywanie kart…'}));try{await gLoad();await gLoadPL();gGrantStart()}catch(e){GEL.textContent='Nie udało się wczytać danych gry.';return}}
  if(G&&!G.win&&GV.scr==='table')return gRender();
  GEL.classList.remove('gperil','gnear');
  if(typeof gWinOn==='function')gWinOn(GSV.fullwin!==0);if(typeof gMusic==='function')gMusic(false);
  const bonus=gDaily();GEL.textContent='';
  const top=el('div',{class:'ghead'},el('div',{class:'glogo'},el('b',{text:'AFTERLIFE'}),el('span',{text:'Cyberpunk TCG — graj online'})),
    el('div',{class:'gwallet'},(()=>{const x=el('span',{class:'ged',text:GSV.ed+' ED'});const a=window.__led,b=GSV.ed;window.__led=b;if(a!=null&&a!==b&&typeof requestAnimationFrame==='function'){x.classList.add(b>a?'up':'down');const t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/700);x.textContent=Math.round(a+(b-a)*k)+' ED';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}return x})(),el('button',{type:'button',class:'mini gwinb',title:GSV.fullwin!==0?'Wróć do zwykłej strony':'Otwórz Afterlife jako pełne okno gry',text:GSV.fullwin!==0?'✕ Wyjdź z okna gry':'⛶ Okno gry',onclick:()=>{GSV.fullwin=GSV.fullwin!==0?0:1;gsSave();renderGame()}}),el('label',{class:'gtr'},(()=>{const c=el('input',{type:'checkbox'});c.checked=GSV.tr;c.onchange=()=>{GSV.tr=c.checked;gsSave()};return c})(),' Tłumacz karty (PL)')));
  GEL.append(top);
  if(bonus)GEL.append(el('div',{class:'gbonus',text:'Nagroda za codzienne wejście: +'+bonus.r+' ED (seria: '+bonus.s+' '+(bonus.s===1?'dzień':'dni')+')'}));
  const tabs=[['menu','Graj'],['camp','Kampania'],['decks','Talie'],['arena','Arena'],['coll','Kolekcja'],['shop','Sklep'],['quests','Zadania'],['rules','Zasady']];if(typeof IS_OWNER!=='undefined'&&IS_OWNER)tabs.push(['reports','Zgłoszenia']);
  const nav=el('div',{class:'gnav'});const ICO={menu:'▶',camp:'🗺',decks:'🂠',arena:'⚔',coll:'📚',shop:'🛒',quests:'🏅',rules:'📖',reports:'⚑'},DOT={shop:GSV.cotd!==new Date().toISOString().slice(0,10)&&GSV.ed>=50,quests:(GSV.q||[]).some(q=>q.p>=q.n&&!q.c),arena:!!(GSV.arena&&GSV.arena.done),coll:!!GSV.seen&&Object.keys(GSV.own||{}).some(k=>GSV.own[k]>0&&!GSV.seen[k])};
  tabs.forEach(([k,t])=>nav.append(el('button',{type:'button',class:(GV.scr===k?'on':'')+(DOT[k]?' gdot':''),'data-i':ICO[k]||'',text:t,onclick:()=>{GV.scr=k;renderGame()}})));
  nav.append(el('button',{type:'button',class:'grep',text:'⚑ Zgłoś',onclick:()=>gReport()}));GEL.append(nav);{const o=nav.querySelector('.on');if(o&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=Math.max(0,o.offsetLeft-(nav.clientWidth-o.offsetWidth)/2)}   // 2.40: aktywna zakładka widoczna na wąskim ekranie
  const body=el('div',{class:'gbody'});GEL.append(body);
  ({menu:gMenu,decks:gDecksView,coll:(typeof gColl==='function'?gColl:gMenu),arena:(typeof gArena==='function'?gArena:gMenu),camp:(typeof gCamp==='function'?gCamp:gMenu),shop:gShop,quests:gQuests,rules:gRules,reports:gReports}[GV.scr]||gMenu)(body);
  if(!GSV.welcome)gWelcome();
}
function gMenu(b){
  const decks=gDecks();GV.deck=Math.min(GV.deck||0,decks.length-1);
  const sel=el('select');decks.forEach((d,i)=>sel.append(el('option',{value:i,text:d.name})));sel.value=GV.deck;sel.onchange=()=>GV.deck=+sel.value;
  const lv=el('select');[[1,'Łatwy'],[2,'Średni'],[3,'Trudny']].forEach(([v,t])=>lv.append(el('option',{value:v,text:'Bot: '+t})));lv.value=GSV.lvl;lv.onchange=()=>{GSV.lvl=+lv.value;gsSave()};
  b.append(el('div',{class:'gmodes'},
    el('div',{class:'gmode hot'},el('h3',{text:'Graj z botem'}),el('p',{text:'Szybka partia przeciwko komputerowi. Wygrana: +50 ED.'}),el('div',{class:'grow'},sel,lv),el('button',{type:'button',class:'primary',text:'▶ Zagraj',onclick:()=>gStart(decks[GV.deck])})),
    el('div',{class:'gmode soon'},el('h3',{text:'Graj ze znajomym'}),el('p',{text:'Pokój z kodem — wyślij link i grajcie online.'}),el('span',{class:'gsoon',text:'wkrótce'})),
    el('div',{class:'gmode soon'},el('h3',{text:'Graj rankingowo'}),el('p',{text:'Sezony, ranking ELO i nagrody na koniec sezonu.'}),el('span',{class:'gsoon',text:'wkrótce'}))),
    el('p',{class:'tl',text:'Bilans z botem: '+GSV.stats.w+' wygranych, '+GSV.stats.l+' przegranych. Wszystkie karty cyfrowe są na start odblokowane — ED zdobywasz za codzienne wejście, zadania i wygrane.'}));
}
function gQuests(b){
  b.append(el('h3',{text:'Zadania dnia'}));
  GSV.q.forEach(q=>b.append(el('div',{class:'gq'+(q.c?' done':'')},el('span',{text:q.t}),el('span',{class:'tl',text:q.p+'/'+q.n}),
    q.c?el('span',{text:'✓ odebrane'}):(()=>{const x=el('button',{type:'button',class:'mini',text:'Odbierz '+q.r+' ED',onclick:()=>{q.c=1;GSV.ed+=q.r;gsSave();renderGame()}});x.disabled=q.p<q.n;return x})())));
  b.append(el('p',{class:'tl',text:'Nowe zadania co dzień. Codzienne wejście: 40 ED, każdy kolejny dzień serii +10 ED (do 100 ED).'}));
}
function gShop(b){
  b.append(el('h3',{text:'Sklep — karty cyfrowe za ED'}),el('p',{class:'tl',text:'Karty cyfrowe są osobno od Twojej prawdziwej kolekcji i binderów. Duplikaty możesz sprzedać za ED.'}));
  const row=el('div',{class:'gpacks'});PACKS.forEach(pk=>row.append(el('div',{class:'gpack'},el('b',{text:pk.name}),el('span',{text:pk.n+' kart'}),el('button',{type:'button',class:'primary',text:pk.cost+' ED',onclick:()=>{const r=gOpenPack(pk);if(!r)return gToast('Za mało ED.');gPackShow(r)}}))));
  b.append(row);
  b.append(el('h3',{text:'Maty do gry (tło stołu)'}));const mr=el('div',{class:'gpacks'});GSV.mats=GSV.mats||['std'];
  MATS.forEach(m=>{const own=GSV.mats.includes(m.id),on=gMat().id===m.id;mr.append(el('div',{class:'gpack gmatp'+(on?' on':''),style:'background:'+m.bg},el('b',{text:m.n}),el('div',{class:'gmatmini','aria-hidden':'true'},...[0,1].map(r=>el('div',{class:'gmmrow'+(r?' me':'')},...[0,1,2,3].map(()=>el('i'))))),   // 2.82: miniatura stołu na macie
    
    el('button',{type:'button',class:on?'mini':'primary',text:on?'✓ używana':own?'Użyj':m.c+' ED',onclick:()=>{if(!own){if(GSV.ed<m.c)return gToast('Za mało ED.');GSV.ed-=m.c;GSV.mats.push(m.id)}GSV.mat=m.id;gsSave();renderGame()}})))});
  b.append(mr);
  if(typeof gCotd==='function')gCotd(b);
  if(typeof gSleevesShop==='function')gSleevesShop(b);
  const dup=Object.entries(GSV.own).filter(([s,n])=>n>3&&GDATA[s]);
  if(dup.length){const v=dup.reduce((t,[s,n])=>t+(n-3)*gSellVal(GDATA[s]),0);b.append(el('button',{type:'button',class:'mini',text:'Sprzedaj duplikaty ponad 3 kopie (+'+v+' ED)',onclick:()=>{dup.forEach(([s])=>GSV.own[s]=3);GSV.ed+=v;gsSave();renderGame()}}))}
  b.append(el('p',{class:'tl',text:'Masz cyfrowo '+Object.values(GSV.own).reduce((a,b)=>a+b,0)+' kart z paczek.'}));
}
function gPackShow(list){
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'artbox gpackov'},el('h3',{text:'Twoja paczka'}));
  const g=el('div',{class:'gpgrid'});list.forEach((d,i)=>{const c=gCardEl({d,spent:false,mods:[],gear:[],flags:{}},{big:1});c.style.animationDelay=(i*.12)+'s';c.classList.add('gflip');g.append(c)});
  box.append(g,el('button',{type:'button',class:'primary',text:'Super!',onclick:()=>{ov.remove();renderGame()}}));ov.append(box);document.body.append(ov);
}
function gRules(b){
  b.append(el('h3',{text:'Jak grać (skrót)'}));
  ['Talia: 3 Legendy + 40–50 kart. Na start 6 kart w ręce, możesz raz wziąć nową rękę.',
   'Wygrywasz, gdy na początku Twojej tury masz 7 gigów (kości). Co turę rzucasz jedną kością z fixera (d4…d12, d20 na końcu) — to Twój nowy gig.',
   'Pieniądze (€$): sprzedaj 1 kartę z ikoną SELL na turę (staje się Eddie), albo zużyj zakrytą Legendę.',
   'Przywołanie Legendy: 1 €$, odkrywa wybraną zakrytą Legendę (raz na turę). Legendy z GO SOLO możesz zagrać jako jednostkę (koszt z karty).',
   'Jednostka w turze zagrania nie atakuje (chyba że ma ADRENALINE). Atakujesz zużyte jednostki rywala albo jego strefę gigów.',
   'Walka: większa siła wygrywa, remis — giną obie. Atak na gigi kradnie 1 gig + 1 za każde 10 siły. BLOCKER może przejąć atak (wtedy bez kradzieży).',
   'Gdy kości się skończą — dogrywka: kto pierwszy ma 7 gigów, wygrywa od razu.'].forEach(t=>b.append(el('p',{text:'• '+t})));
  b.append(el('p',{class:'tl'},'Pełne zasady po polsku: ',el('a',{href:'https://gosolo.pl/zasady/',target:'_blank',rel:'noopener',text:'gosolo.pl/zasady'})));
}
function gDecksView(b){
  b.append(el('h3',{text:'Talie'}),el('p',{class:'tl',text:'⭐ oficjalne talie startowe (demo, 30 kart) · 🏆 zwycięskie talie z turniejów Night City Showdown (listopad 2026) · szybkie talie w 4 kolorach · Twoje talie. Każdą możesz skopiować i edytować.'}));
  gDecks().forEach((d,i)=>{const err=gDeckCheck(d);b.append(el('div',{class:'gq'},el('span',{text:d.name}),el('span',{class:'tl',text:d.cards.length+' kart · '+d.legends.map(s=>GDATA[s].name).join(', ')}),
    el('span',{class:err.length?'neg':'pos',text:err.length?'⚠ '+err[0]:'✓ poprawna'}),
    d.starter?el('button',{type:'button',class:'mini',text:'Kopiuj i edytuj',onclick:()=>{GSV.decks.push({...d,name:'Moja — '+d.name.replace(/^[⭐🏆] /,''),starter:false,top:0,demo:0,cards:d.cards.slice(),legends:d.legends.slice()});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()}}):
      el('button',{type:'button',class:'mini',text:'Edytuj',onclick:()=>{GV.edit=GSV.decks.indexOf(d);gDeckEdit()}})))});
  b.append(el('button',{type:'button',class:'primary',text:'+ Nowa talia',onclick:()=>{GSV.decks.push({name:'Nowa talia',legends:[],cards:[]});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()}}));
}
function gDeckEdit(){
  const dk=GSV.decks[GV.edit];if(!dk)return renderGame();GEL.textContent='';
  const nm=el('input',{type:'text',value:dk.name});nm.oninput=()=>{dk.name=nm.value;gsSave()};
  const info=el('div',{class:'tl'});const upd=()=>{const e=gDeckCheck(dk);info.textContent=dk.cards.length+' kart, legendy '+dk.legends.length+'/3 - '+(e.length?'⚠ '+e.join('; '):'✓ talia poprawna');gsSave()};
  const flt=el('select');[['','Wszystkie kolory'],['R','Czerwone'],['Y','Żółte'],['G','Zielone'],['B','Niebieskie']].forEach(([v,t])=>flt.append(el('option',{value:v,text:t})));
  const list=el('div',{class:'gdl'});
  const draw=()=>{list.textContent='';Object.values(GDATA).filter(d=>gPlayable(d)&&(!flt.value||d.col===flt.value)).sort((a,b)=>(a.t==='L'?0:1)-(b.t==='L'?0:1)||(a.cost||0)-(b.cost||0)).forEach(d=>{
    const n=d.t==='L'?(dk.legends.includes(d.slug)?1:0):dk.cards.filter(s=>s===d.slug).length;
    const row=el('div',{class:'gdr c'+d.col},el('span',{class:'gdc',text:d.t==='L'?'L':(d.cost??'–')}),el('span',{class:'gdn',text:d.name+(d.sub?': '+d.sub:''),onclick:()=>gPreview(d)}),el('span',{class:'tl',text:TYPN[d.t]+' · RAM '+(d.ram??'–')}),
      el('button',{type:'button',class:'mini',text:'−',onclick:()=>{if(d.t==='L')dk.legends=dk.legends.filter(s=>s!==d.slug);else{const i=dk.cards.indexOf(d.slug);if(i>=0)dk.cards.splice(i,1)}upd();draw()}}),
      el('b',{text:String(n)}),
      el('button',{type:'button',class:'mini',text:'+',onclick:()=>{if(d.t==='L'){if(dk.legends.length<3&&!dk.legends.includes(d.slug))dk.legends.push(d.slug)}else if(n<3&&dk.cards.length<50)dk.cards.push(d.slug);upd();draw()}}));
    list.append(row)})};
  flt.onchange=draw;
  GEL.append(el('div',{class:'ghead'},el('button',{type:'button',class:'mini',text:'← Wróć',onclick:()=>{GV.scr='decks';renderGame()}}),nm,
    el('button',{type:'button',class:'mini',text:'Usuń talię',onclick:()=>{if(confirm('Usunąć talię?')){GSV.decks.splice(GV.edit,1);gsSave();GV.scr='decks';renderGame()}}})),info,flt,list);
  upd();draw();
}
// ---------- karta ----------
function gArt(d){const c=(typeof bySlug!=='undefined'&&bySlug[d.slug])||{slug:d.slug,name:d.name,type:null};try{return thumb(c,{fetch:true})}catch(e){return el('div',{class:'th'})}}
function gCardEl(u,o){
  o=o||{};const d=u.d,pw=d.t==='U'||u.solo||(d.t==='L'&&u.up&&G&&G.p[u.o]&&G.p[u.o].field.includes(u))?gPowSafe(u):(d.t==='G'?d.pow:null);
  const e=el('div',{class:'gcard c'+d.col+(u.spent?' spent':'')+(u.lag&&!u.flags.adrTurn&&!u.solo?' lag':'')+(o.big?' big':'')+(o.back?' back':'')});
  if(o.back){e.append(el('div',{class:'gbk',text:'CP'}));return e}
  e.append(gArt(d),el('span',{class:'gcost',text:d.t==='L'&&!u.solo?'L':(d.cost??'–')}),pw!=null?el('span',{class:'gpow'+(pw>(d.pow||0)?' up':pw<(d.pow||0)?' dn':''),text:String(pw)}):'',
    u.gear&&u.gear.length?el('span',{class:'ggear',text:'⚙'+u.gear.length}):null,el('div',{class:'gnm',text:d.name}));
  e.title=d.name+(d.sub?': '+d.sub:'');return e;
}
const gPowSafe=u=>{try{return gPow(u)}catch(e){return u.d.pow}};
// ---------- partia ----------
let gEndResolve=null;
const GSVlvl=()=>GSV.lvl||2;
async function gLoop(){
  while(G&&!G.win){
    await gStartTurn();if(G.win)break;gRender();
    if(G.p[G.act].bot){await gBotTurn(G.act);if(!G.win)await gEndTurn()}
    else{await new Promise(r=>gEndResolve=r);if(!G.win)await gEndTurn()}
    gRender();
  }
  gRender();
}
function gOnEnd(w){
  const won=w.o===0;GSV.stats[won?'w':'l']++;if(won){GSV.ed+=50;gQuest('win',1)}else GSV.ed+=10;
  gQuest('play',G.p[0].stat.units);gQuest('steal',G.p[0].stat.steals);gsSave();
  setTimeout(()=>{const ov=el('div',{class:'artov gov'}),box=el('div',{class:'artbox gend'},el('h2',{text:won?'WYGRANA!':w.o<0?'REMIS':'PRZEGRANA'}),el('p',{text:w.why}),el('p',{class:'ged',text:'+'+(won?50:10)+' ED'}),
    el('button',{type:'button',class:'primary',text:'Wróć do menu',onclick:()=>{ov.remove();G=null;GV.scr='menu';renderGame()}}));ov.append(box);document.body.append(ov)},600);
}
async function gUiReaction(o,att){
  for(let k=0;k<6&&!G.win&&me(att.o).field.includes(att);k++){
    const opts=[];
    if(gCanCall(o,true))opts.push({label:'Przywołaj Legendę (1 €$)',v:'call'});
    me(o).hand.filter(c=>c.d.t==='P'&&c.d.kw.quick&&GC[c.d.slug]&&GC[c.d.slug].react&&gMoney(o)>=gCost(o,c)).forEach(c=>opts.push({label:'QUICK: '+gName(c)+' ('+gCost(o,c)+' €$)',v:c}));
    gSpendables(o).filter(u=>GC[u.d.slug].spend.quick).forEach(u=>opts.push({label:'QUICK {Spend}: '+gName(u),v:{sp:u}}));
    if(!opts.length)return;gRender();
    const c=await G.ui.choose(o,opts,'Reakcja na atak '+gName(att)+' (siła '+gPow(att,{att:1})+')',true);
    if(!c)return;
    if(c==='call')await gCall(o);
    else if(c.sp)await gUseSpend(o,c.sp,att);
    else{if(!(await gPay(o,gCost(o,c))))continue;me(o).hand.splice(me(o).hand.indexOf(c),1);gLog('Reakcja: '+gName(c)+'.');await GC[c.d.slug].react(o,c,att,false);me(o).trash.push(c)}
  }
}
// ---------- pierwsze wejście: polecane talie startowe ----------
function gWelcome(){
  const st=gDecks().filter(d=>d.demo);if(!st.length)return;
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'artbox gwel'},el('h3',{text:'Witaj w Afterlife!'}),
    el('p',{text:'Zaczynasz z dwiema oficjalnymi taliami startowymi (3 Legendy + 27 kart — krótsze niż zwykłe 40–50, dobre do nauki). Kolejne karty zdobędziesz w paczkach i za wygrane:'}),
    ...st.map(d=>el('button',{type:'button',class:'primary gmb',text:'▶ Zagraj talią '+d.name.replace(/^⭐ /,''),onclick:()=>{GSV.welcome=1;gsSave();ov.remove();gStart(d)}})),
    el('button',{type:'button',class:'mini',text:'Najpierw przeczytam zasady',onclick:()=>{GSV.welcome=1;gsSave();ov.remove();GV.scr='rules';renderGame()}}),
    el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>{GSV.welcome=1;gsSave();ov.remove()}}));
  ov.append(box);document.body.append(ov);
}
// ---------- zgłoszenia: karta / błąd / gracz → Firestore reports ----------
function gReport(pre){
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'artbox grepbox'},el('h3',{text:'⚑ Zgłoś'}));
  const kinds=[['card','Kartę (działa inaczej niż powinna)'],['bug','Błąd w grze'],['player','Gracza']];
  let kind=pre||'card';const seg=el('div',{class:'gnav'});const body=el('div',{});
  const cardSel=el('select');[...Object.values(GDATA||{})].filter(d=>d.text).sort((a,b)=>a.name.localeCompare(b.name)).forEach(d=>cardSel.append(el('option',{value:d.slug,text:d.name+(d.sub?': '+d.sub:'')})));
  const nick=el('input',{type:'text',maxlength:'40',placeholder:'Nick gracza'});
  const txt=el('textarea',{rows:'5',maxlength:'1500',placeholder:'Co się stało i co powinno się stać?'});
  const withLog=el('input',{type:'checkbox'});withLog.checked=!!G;
  const draw=()=>{seg.textContent='';kinds.forEach(([k,t])=>seg.append(el('button',{type:'button',class:kind===k?'on':'',text:t,onclick:()=>{kind=k;draw()}})));
    body.textContent='';if(kind==='card')body.append(el('label',{class:'tl',text:'Karta:'}),cardSel);if(kind==='player')body.append(el('label',{class:'tl',text:'Gracz:'}),nick);
    body.append(txt);if(G)body.append(el('label',{class:'gtr'},withLog,' Dołącz dziennik ostatnich ruchów'))};
  draw();
  const msg=el('p',{class:'tl'});
  const send=async()=>{
    if(txt.value.trim().length<5)return msg.textContent='Opisz problem (min. 5 znaków).';
    const r={k:kind,txt:txt.value.trim().slice(0,1500),t:Date.now(),v:window.APP_VER||'',card:kind==='card'?cardSel.value:'',who:kind==='player'?nick.value.trim().slice(0,40):'',
      log:withLog.checked&&G?G.log.slice(-40).join('\n').slice(0,6000):'',nick:(()=>{try{return accGet().nick||''}catch(e){return ''}})()};
    if(!(typeof CL!=='undefined'&&CL.user&&CL.db)){try{await navigator.clipboard.writeText(JSON.stringify(r,null,1))}catch(e){}
      return msg.textContent='Zaloguj się (☁ Konto), aby wysłać zgłoszenie. Treść skopiowałem do schowka.'}
    try{await CL.db.collection('reports').add({...r,uid:CL.user.uid});msg.textContent='Dzięki! Zgłoszenie wysłane.';setTimeout(()=>ov.remove(),1200)}
    catch(e){msg.textContent='Nie udało się wysłać ('+(e.code||e.message)+').'}
  };
  box.append(seg,body,msg,el('button',{type:'button',class:'primary',text:'Wyślij',onclick:send}),el('button',{type:'button',class:'mini',text:'Anuluj',onclick:()=>ov.remove()}));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(box);document.body.append(ov);
}
async function gReports(b){
  b.append(el('h3',{text:'Zgłoszenia graczy'}));
  if(!(typeof CL!=='undefined'&&CL.db))return b.append(el('p',{class:'tl',text:'Zaloguj się.'}));
  try{const q=await CL.db.collection('reports').orderBy('t','desc').limit(100).get();if(q.empty)b.append(el('p',{class:'tl',text:'Brak zgłoszeń.'}));
    q.forEach(d=>{const r=d.data(),c=r.card&&GDATA[r.card];const box=el('div',{class:'gq grr'},
      el('b',{text:({card:'Karta',bug:'Błąd',player:'Gracz'}[r.k]||r.k)+(c?': '+c.name+(c.sub?': '+c.sub:''):'')+(r.who?': '+r.who:'')}),
      el('span',{class:'tl',text:new Date(r.t).toLocaleString('pl-PL')+' · '+(r.nick||r.uid||'?')+' · v'+r.v}),
      el('p',{text:r.txt}),r.log?el('details',{},el('summary',{text:'Dziennik'}),el('pre',{text:r.log})):null,
      el('button',{type:'button',class:'mini',text:'Usuń',onclick:async()=>{await d.ref.delete();box.remove()}}));b.append(box)})}
  catch(e){b.append(el('p',{class:'neg',text:'Błąd odczytu ('+(e.code||e.message)+'). Dodaj w Firebase regułę dla reports — patrz docs/firestore.rules.'}))}
}
