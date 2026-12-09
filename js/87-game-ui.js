/* AFTERLIFE — interfejs: lobby (graj z botem / ze znajomym / ranking), talie, sklep (ED), nagrody dzienne i zadania, stół do gry, tłumaczenie kart. */
const GS_KEY='cp_game_v1';
let GSV=(()=>{try{return JSON.parse(localStorage.getItem(GS_KEY))||{}}catch(e){return{}}})();
GSV.ed=GSV.ed??150;GSV.decks=GSV.decks||[];GSV.stats=GSV.stats||{w:0,l:0};GSV.own=GSV.own||{};GSV.tr=GSV.tr??true;GSV.lvl=GSV.lvl||2;
const gsSave=()=>{try{localStorage.setItem(GS_KEY,JSON.stringify(GSV))}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);
let GPL=null;   // tłumaczenia PL
async function gLoadPL(){if(GPL)return GPL;try{GPL=await (await fetch('data/game-pl.json?v='+(window.APP_VER||''))).json()}catch(e){GPL={}}return GPL}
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
  return{name:'Startowa — '+COLN[col],legends:leg.map(d=>d.slug),cards,col,starter:true};
}
function gDeckCheck(dk){
  const err=[];if(dk.legends.length!==3)err.push('potrzebne 3 legendy');
  if(new Set(dk.legends.map(s=>GDATA[s].name)).size!==dk.legends.length)err.push('legendy muszą mieć różne imiona');
  if(dk.cards.length<40||dk.cards.length>50)err.push('talia: 40–50 kart (masz '+dk.cards.length+')');
  const cnt={};dk.cards.forEach(s=>cnt[s]=(cnt[s]||0)+1);if(Object.values(cnt).some(n=>n>3))err.push('maks. 3 kopie karty');
  const lim={};dk.legends.forEach(s=>{const d=GDATA[s];lim[d.col]=(lim[d.col]||0)+(d.ram||0)});
  const bad=[...new Set(dk.cards)].filter(s=>(GDATA[s].ram||0)>(lim[GDATA[s].col]||0));if(bad.length)err.push(bad.length+' kart przekracza RAM legend w swoim kolorze');
  return err;
}
const gDecks=()=>['R','Y','G','B'].map(gStarter).concat(GSV.decks);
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
  if(!GDATA){GEL.textContent='';GEL.append(el('p',{class:'tl',text:'Wczytywanie kart…'}));try{await gLoad();await gLoadPL()}catch(e){GEL.textContent='Nie udało się wczytać danych gry.';return}}
  if(G&&!G.win&&GV.scr==='table')return gRender();
  const bonus=gDaily();GEL.textContent='';
  const top=el('div',{class:'ghead'},el('div',{class:'glogo'},el('b',{text:'AFTERLIFE'}),el('span',{text:'Cyberpunk TCG — graj online'})),
    el('div',{class:'gwallet'},el('span',{class:'ged',text:GSV.ed+' ED'}),el('label',{class:'gtr'},(()=>{const c=el('input',{type:'checkbox'});c.checked=GSV.tr;c.onchange=()=>{GSV.tr=c.checked;gsSave()};return c})(),' Tłumacz karty (PL)')));
  GEL.append(top);
  if(bonus)GEL.append(el('div',{class:'gbonus',text:'Nagroda za codzienne wejście: +'+bonus.r+' ED (seria: '+bonus.s+' '+(bonus.s===1?'dzień':'dni')+')'}));
  const nav=el('div',{class:'gnav'});[['menu','Graj'],['decks','Talie'],['shop','Sklep'],['quests','Zadania'],['rules','Zasady']].forEach(([k,t])=>nav.append(el('button',{type:'button',class:GV.scr===k?'on':'',text:t,onclick:()=>{GV.scr=k;renderGame()}})));
  GEL.append(nav);
  const body=el('div',{class:'gbody'});GEL.append(body);
  ({menu:gMenu,decks:gDecksView,shop:gShop,quests:gQuests,rules:gRules}[GV.scr]||gMenu)(body);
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
  const row=el('div',{class:'gpacks'});PACKS.forEach(pk=>row.append(el('div',{class:'gpack'},el('b',{text:pk.name}),el('span',{text:pk.n+' kart'}),el('button',{type:'button',class:'primary',text:pk.cost+' ED',onclick:()=>{const r=gOpenPack(pk);if(!r)return alert('Za mało ED.');gPackShow(r)}}))));
  b.append(row);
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
   'Przywołanie Legendy: 1 €$, odkrywa losową Legendę (raz na turę). Legendy z GO SOLO możesz zagrać jako jednostkę (koszt z karty).',
   'Jednostka w turze zagrania nie atakuje (chyba że ma ADRENALINE). Atakujesz zużyte jednostki rywala albo jego strefę gigów.',
   'Walka: większa siła wygrywa, remis — giną obie. Atak na gigi kradnie 1 gig + 1 za każde 10 siły. BLOCKER może przejąć atak (wtedy bez kradzieży).',
   'Gdy kości się skończą — dogrywka: kto pierwszy ma 7 gigów, wygrywa od razu.'].forEach(t=>b.append(el('p',{text:'• '+t})));
  b.append(el('p',{class:'tl'},'Pełne zasady po polsku: ',el('a',{href:'https://gosolo.pl/zasady/',target:'_blank',rel:'noopener',text:'gosolo.pl/zasady'})));
}
function gDecksView(b){
  b.append(el('h3',{text:'Talie'}),el('p',{class:'tl',text:'Talie startowe są gotowe w 4 kolorach. Własną talię zbudujesz z dowolnych kart (na start wszystkie odblokowane).'}));
  gDecks().forEach((d,i)=>{const err=gDeckCheck(d);b.append(el('div',{class:'gq'},el('span',{text:d.name}),el('span',{class:'tl',text:d.cards.length+' kart · '+d.legends.map(s=>GDATA[s].name).join(', ')}),
    el('span',{class:err.length?'neg':'pos',text:err.length?'⚠ '+err[0]:'✓ poprawna'}),
    d.starter?el('button',{type:'button',class:'mini',text:'Kopiuj i edytuj',onclick:()=>{GSV.decks.push({...d,name:d.name.replace('Startowa','Moja'),starter:false,cards:d.cards.slice(),legends:d.legends.slice()});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()}}):
      el('button',{type:'button',class:'mini',text:'Edytuj',onclick:()=>{GV.edit=GSV.decks.indexOf(d);gDeckEdit()}})))});
  b.append(el('button',{type:'button',class:'primary',text:'+ Nowa talia',onclick:()=>{GSV.decks.push({name:'Nowa talia',legends:[],cards:[]});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()}}));
}
function gDeckEdit(){
  const dk=GSV.decks[GV.edit];if(!dk)return renderGame();GEL.textContent='';
  const nm=el('input',{type:'text',value:dk.name});nm.oninput=()=>{dk.name=nm.value;gsSave()};
  const info=el('div',{class:'tl'});const upd=()=>{const e=gDeckCheck(dk);info.textContent=dk.cards.length+' kart, legendy '+dk.legends.length+'/3 — '+(e.length?'⚠ '+e.join('; '):'✓ talia poprawna');gsSave()};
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
  e.append(gArt(d),el('span',{class:'gcost',text:d.t==='L'&&!u.solo?'L':(d.cost??'–')}),pw!=null?el('span',{class:'gpow'+(pw>(d.pow||0)?' up':pw<(d.pow||0)?' dn':''),text:String(pw)}):null,
    u.gear&&u.gear.length?el('span',{class:'ggear',text:'⚙'+u.gear.length}):null,el('div',{class:'gnm',text:d.name}));
  e.title=d.name+(d.sub?': '+d.sub:'');return e;
}
const gPowSafe=u=>{try{return gPow(u)}catch(e){return u.d.pow}};
function gPreview(d,u){
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'artbox gprev c'+d.col});
  box.append(el('div',{class:'gpimg'},gArt(d)),el('div',{},el('h3',{text:d.name+(d.sub?': '+d.sub:'')}),el('p',{class:'tl',text:TYPN[d.t]+' · '+(COLN[d.col]||'')+' · koszt '+(d.cost??'–')+(d.pow!=null?' · siła '+d.pow:'')+' · RAM '+(d.ram??'–')+(d.sell?' · SELL':'')}),
    d.cls.length?el('p',{class:'gcls',text:d.cls.join(' · ')}):null,gTextEl(d),u&&u.gear&&u.gear.length?el('p',{class:'tl',text:'Wyposażenie: '+u.gear.map(gName).join(', ')}):null,
    el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()})));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(box);document.body.append(ov);
}
// ---------- partia ----------
let gEndResolve=null;
async function gStart(deck){
  const decks=gDecks().filter(d=>!gDeckCheck(d).length&&d!==deck);
  const bot=['R','Y','G','B'].map(gStarter)[Math.floor(Math.random()*4)];
  const pname=(typeof SETT!=='undefined'&&SETT.acc&&SETT.acc.nick)||'Ty';
  gNew({...deck,name:pname},{...bot,name:'Bot ('+bot.name.split('— ')[1]+')'},{lvl:GSVlvl()});
  G.p[1].bot=true;GV.scr='table';G.ui={choose:gUiChoose,reaction:gUiReaction};G.onUpd=gRender;G.onEnd=gOnEnd;gQuest('games',1);
  gRender();
  // mulligan
  const mul=await gUiChoose(0,[{label:'Zostaw rękę',v:0},{label:'Weź nową rękę (mulligan)',v:1}],'Twoja ręka startowa — zostawić?',false);
  if(mul===1){const p=G.p[0];p.deck.push(...p.hand);p.hand=[];gShuf(p.deck);gDraw(0,6,true);gLog('Mulligan.');gRender()}
  gLoop();
}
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
let gChooseBox=null;
function gUiChoose(o,opts,q,optional){
  return new Promise(res=>{
    const ov=el('div',{class:'artov gov gch'}),box=el('div',{class:'artbox'},el('h3',{text:q}));
    const g=el('div',{class:'gchg'});
    opts.forEach(x=>{let b;
      if(x&&x.d)b=gCardEl(x);else if(x&&x.g)b=el('div',{class:'gdie'+(x.o?' riv':''),text:'d'+x.g.s+': '+x.g.v});else if(typeof x==='number')b=el('div',{class:'gdie',text:'d'+x});else if(x==='gigs')b=el('div',{class:'gdie',text:'Strefa gigów'});else b=el('button',{type:'button',class:'mini',text:x.label||String(x)});
      b.classList.add('gpick');b.onclick=()=>{ov.remove();res(x&&x.label!=null&&x.v!=null?x.v:x)};g.append(b)});
    box.append(g);if(optional)box.append(el('button',{type:'button',class:'mini',text:'Pomiń',onclick:()=>{ov.remove();res(null)}}));
    ov.append(box);document.body.append(ov);
  });
}
async function gUiReaction(o,att){
  const q=me(o).hand.filter(c=>c.d.t==='P'&&c.d.kw.quick&&GC[c.d.slug]&&GC[c.d.slug].react&&gMoney(o)>=gCost(o,c));
  if(!q.length)return;
  const c=await gUiChoose(o,q,'Reakcja na atak '+gName(att)+': zagrać szybki program?',true);
  if(c){gPay(o,gCost(o,c));me(o).hand.splice(me(o).hand.indexOf(c),1);gLog('Reakcja: '+gName(c)+'.');await GC[c.d.slug].react(o,c,att,false);me(o).trash.push(c)}
}
async function gAct(f){if(G.busy||G.win)return;G.busy=true;try{await f()}catch(e){console.error(e)}G.busy=false;gRender()}
function gMenuFor(u,items){
  const ov=el('div',{class:'artov gov gch'}),box=el('div',{class:'artbox'},el('h3',{text:gName(u)}));
  items.filter(Boolean).forEach(([t,f])=>box.append(el('button',{type:'button',class:'primary gmb',text:t,onclick:()=>{ov.remove();f()}})));
  box.append(el('button',{type:'button',class:'mini',text:'Podgląd karty',onclick:()=>{ov.remove();gPreview(u.d,u)}}),el('button',{type:'button',class:'mini',text:'Anuluj',onclick:()=>ov.remove()}));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(box);document.body.append(ov);
}
function gRender(){
  if(!G||!GEL)return;const my=G.act===0&&!G.win&&!G.busy;GEL.textContent='';
  const side=(o)=>{const p=G.p[o],mine=o===0;
    const gigs=el('div',{class:'ggigs'},...p.gigs.map(g=>el('span',{class:'gdie'+(g.v===g.s?' max':g.v===1?' min':''),text:g.v,title:'d'+g.s})));
    const info=el('div',{class:'ginfo'},el('b',{text:p.name+(G.act===o&&!G.win?' ◀':'')}),el('span',{text:'Gigi: '+p.gigs.length+'/7 · ☆ '+(gCred(o)??'–')}),el('span',{text:'€$ '+gMoney(o)}),el('span',{text:'Talia '+p.deck.length+' · Ręka '+p.hand.length}),el('span',{class:'tl',text:'Fixer: '+p.fixer.map(s=>'d'+s).join(' ')}),gigs);
    const leg=el('div',{class:'glegs'},...p.legends.map(l=>{const c=gCardEl(l,{back:!l.up});if(mine||l.up)c.onclick=()=>{if(!l.up)return;const it=[];if(mine&&my){if(gCanSolo(0,l))it.push(['GO SOLO ('+gSoloCost(0,l)+' €$)',()=>gAct(()=>gSolo(0,l))]);if(gSpendables(0).includes(l))it.push(['{Spend}: użyj zdolności',()=>gAct(()=>gUseSpend(0,l))])}gMenuFor(l,it)};if(l.spent)c.classList.add('spent');return c}),
      el('div',{class:'geds',title:'Eddies'},...p.eddies.map(e=>el('span',{class:'ged1'+(e.spent?' spent':''),text:'€$'}))));
    const field=el('div',{class:'gfield'},...p.field.map(u=>{const c=gCardEl(u);c.onclick=()=>{const it=[];if(mine&&my){if(gCanAttack(u))it.push(['⚔ Atakuj',()=>gPickTarget(u)]);if(gSpendables(0).includes(u))it.push(['{Spend}: użyj zdolności',()=>gAct(()=>gUseSpend(0,u))])}gMenuFor(u,it)};return c}));
    return el('div',{class:'gside'+(mine?' me':' op')},mine?field:info,mine?leg:leg,mine?info:field);
  };
  const tbl=el('div',{class:'gtable'},side(1),el('div',{class:'gmid'},
    el('div',{class:'glog'},...G.log.slice(-6).map(t=>el('div',{text:t}))),
    el('div',{class:'gbtns'},
      (()=>{const x=el('button',{type:'button',class:'mini',text:'Przywołaj legendę (1 €$)',onclick:()=>gAct(()=>gCall(0))});x.disabled=!(my&&gCanCall(0));return x})(),
      (()=>{const x=el('button',{type:'button',class:'primary',text:G.win?'Koniec gry':G.act===0?'Koniec tury ▶':'Tura bota…',onclick:()=>{if(gEndResolve){const r=gEndResolve;gEndResolve=null;r()}}});x.disabled=!my;return x})(),
      el('button',{type:'button',class:'mini',text:'Poddaj się',onclick:()=>{if(confirm('Poddać partię?'))gEnd(1,'poddanie')}}))),side(0));
  const hand=el('div',{class:'ghand'},...G.p[0].hand.map(c=>{const e=gCardEl(c);if(my&&gCanPlay(0,c))e.classList.add('can');
    e.onclick=()=>gMenuFor(c,my?[gCanPlay(0,c)?['Zagraj ('+gCost(0,c)+' €$)',()=>gAct(()=>gPlay(0,c))]:null,gCanSell(0,c)?['Sprzedaj (+1 €$)',()=>gAct(async()=>gSell(0,c))]:null]:[]);return e}));
  GEL.append(el('div',{class:'ghead'},el('div',{class:'glogo'},el('b',{text:'AFTERLIFE'}),el('span',{text:'Tura '+G.turn})),el('label',{class:'gtr'},(()=>{const c=el('input',{type:'checkbox'});c.checked=GSV.tr;c.onchange=()=>{GSV.tr=c.checked;gsSave()};return c})(),' Tłumacz karty (PL)')),tbl,el('div',{class:'ghl tl',text:'Twoja ręka (kliknij kartę):'}),hand);
}
async function gPickTarget(u){
  const t=await gUiChoose(0,gTargets(u),'Cel ataku '+gName(u)+' (siła '+gPow(u,{att:1})+')',true);
  if(t)gAct(()=>gAttack(u,t));
}
