/* KONTO → „Kolekcja” (od 1.34): podzakładki „Dodaj karty” / „Kolekcja”, siatka kart z pochylaniem pod kursorem, filtry, karty nieposiadane (wyszarzone), widok szczegółów z wariantami postaci. Dane tylko do odczytu z D.entries i DB - nic tu nie zmienia kolekcji. */
const COL_KEY='cp_col_ui_v1';
let COLS={kt:'add',q:'',types:{},rars:{},sets:{},miss:false,sort:'def',view:'cat',page:0};   // types/rars/sets: false = wyłączone (domyślnie wszystko włączone)
try{Object.assign(COLS,JSON.parse(localStorage.getItem(COL_KEY)||'{}')||{})}catch(e){}
if(!COLS.sets||typeof COLS.sets!=='object')COLS.sets={};
const COL_SORTS=[['def','Domyślnie (numer karty)'],['color','Kolor > Typ > Cena (w rozgrywce)'],['type','Typ'],['name','Nazwa'],['cost','Cena (w rozgrywce)'],['mkt','Cena (w markecie)'],['new','Ostatnio dodane']];   // 2.70: + ostatnio dodane
if(!COL_SORTS.some(x=>x[0]===COLS.sort))COLS.sort='def';
// 1.47: filtr „Zestaw / box” - domyślnie włączona tylko lewa kolumna (retail) i „nieznany”; zapisane wybory użytkownika mają pierwszeństwo
function setOn(st,k){const v=st[k];return v===undefined?(/retail/i.test(k)||k===COL_NOSET):v!==false}
const colSave=()=>{try{localStorage.setItem(COL_KEY,JSON.stringify(COLS))}catch(e){}};
const colKey=c=>c.slug||('n:'+c.n);
// 1.52: lista życzeń (COLS.wish: klucz karty → 1); cena „od” = najtańsze wydanie z MK
// lista życzeń trzymana w SETT.wish (zapis w przeglądarce i w Chmurze); starsze COLS.wish przenoszone raz
function colWish(){if(!SETT.wish){SETT.wish=Object.assign({},COLS.wish||{});if(COLS.wish){delete COLS.wish;colSave();try{persistSettings()}catch(e){}}}return SETT.wish}
const colWished=c=>!!colWish()[colKey(c)];
function colWishToggle(c){const w=colWish(),k=colKey(c);if(w[k])delete w[k];else w[k]=1;try{persistSettings()}catch(e){}try{if(colVisible())renderCol()}catch(e){}}
// cena docelowa: SETT.wish[k] = {t:€} albo 1 (= bez ceny docelowej)
const colWishT=c=>{const v=colWish()[colKey(c)];return v&&typeof v==='object'&&v.t>0?v.t:null};
const colWishHit=c=>{const t=colWishT(c),m=colMinPrice(c);return t!=null&&m!=null&&m<=t};
function colMinPrice(c){const l=c.slug&&MK[c.slug]&&MK[c.slug].l;if(!l)return null;let m=null;for(const x of l)if(x[3]!=null&&(m==null||x[3]<m))m=x[3];return m}
const colBase=c=>normS(String(c.name).split(' - ')[0]);   // postać: tekst przed „ - ” (np. „Hanako Arasaka”)
const colVarName=c=>{const p=String(c.name).split(' - ');return p.length>1?p.slice(1).join(' - '):c.name};
const colRarLabel=k=>{const r=RARS.find(x=>x[0]===k);return r?r[1]:'-'};
// zestawy / boxy, w których karta wyszła (jak filtr „Zestaw / box” w The Best): wydania z MK + plik Cardmarket (lokalnie) + zestawy posiadanych egzemplarzy
const COL_NOSET='-';
function colSetsOf(c,o){
  const r=new Set();
  if(c.slug&&MK[c.slug]&&MK[c.slug].l)MK[c.slug].l.forEach(x=>{if(x[0])r.add(String(x[0]))});
  try{const arr=!c.ghost&&cmIndex()[normS(c.name)];if(arr)arr.forEach(t=>{if(cmEur(t)!=null)r.add(cmLabel(+t[1]))})}catch(e){}
  if(o)o.es.forEach(e=>{const s=String(e.ps||'').split('|').slice(1).join('|');if(s)r.add(s)});
  if(!r.size)r.add(COL_NOSET);
  return r;
}
// 2.27: wszystkie rzadkości karty - podstawowa + każde wydanie z Cardmarketu (np. Iconic Legend, Nova) + to, co wpisano przy dodawaniu
function colRarsOf(c,o){
  const r=new Set();if(c.slug&&RAR[c.slug])r.add(RAR[c.slug]);
  if(c.slug&&MK[c.slug]&&MK[c.slug].l)MK[c.slug].l.forEach(x=>{const k=rarKey(x[2]);if(k)r.add(k)});
  if(o)o.es.forEach(e=>{const k=rarKey(e.rar);if(k)r.add(k)});
  if(!r.size)r.add('inne');return r;
}
// 2.28: każda rzadkość karty to osobny kafelek (np. River Ward uncommon i River Ward iconic)
const RORD=['common','uncommon','rare','epic','secret','iconic','nova','inne'];
function colEntRar(c,e){   // rzadkość wpisu: wpisana → z wydania (numer) → podstawowa karty
  const k=rarKey(e.rar);if(k)return k;
  const num=String(e.ps||'').split('|')[0],l=num&&c.slug&&MK[c.slug]&&MK[c.slug].l;
  if(l){const x=l.find(x=>String(x[1])===num);if(x&&rarKey(x[2]))return rarKey(x[2])}
  return(c.slug&&RAR[c.slug])||'inne';
}
function colVariants(c,o){
  const rs=[...colRarsOf(c,o)].sort((a,b)=>RORD.indexOf(a)-RORD.indexOf(b));
  return rs.map(r=>{const v=Object.create(c);v.vr=r;v.vbase=c;v.vmulti=rs.length>1;
    if(o){const es=o.es.filter(e=>colEntRar(c,e)===r);v.vo=es.length?{c,n:es.length,sum:es.reduce((t,e)=>t+e.price,0),es}:null}else v.vo=null;
    return v});
}
// 2.34: zestawy danej rzadkości karty - tylko wydania tej rzadkości (np. iconic tylko z Beta → znika, gdy Beta odznaczona)
function colVarSets(v){
  const c=v.vbase||v,r=new Set(),base=(c.slug&&RAR[c.slug])||'inne',l=c.slug&&MK[c.slug]&&MK[c.slug].l;
  if(l)l.forEach(x=>{if(x[0]&&(rarKey(x[2])||base)===v.vr)r.add(String(x[0]))});
  if(v.vr===base){try{const arr=!c.ghost&&cmIndex()[normS(c.name)];if(arr)arr.forEach(t=>{if(cmEur(t)!=null)r.add(cmLabel(+t[1]))})}catch(e){}}
  if(v.vo)v.vo.es.forEach(e=>{const s=String(e.ps||'').split('|').slice(1).join('|');if(s)r.add(s)});
  return r.size?r:colSetsOf(c,v.vo);
}
function colMinPriceR(c){const l=c.slug&&MK[c.slug]&&MK[c.slug].l;if(!l||!c.vr)return colMinPrice(c);let m=null;for(const x of l)if(rarKey(x[2])===c.vr&&x[3]!=null&&(m==null||x[3]<m))m=x[3];return m!=null?m:(RAR[c.slug]===c.vr?colMinPrice(c):null)}
const colOwnOf=(c,M)=>c.vbase?c.vo:M.own[colKey(c)];
// 1.0230: kafelek innej rzadkości (np. Iconic, Nova) pokazuje zdjęcie wydania tej rzadkości, a nie główną okładkę karty
function colVarPs(v){
  const c=v.vbase||v;if(!c.slug||!v.vr||v.vr===((RAR[c.slug])||'inne'))return null;
  if(v.vo){const e=v.vo.es.find(e=>e.ps&&paFile(c.slug,e.ps));if(e)return e.ps}
  const l=(MK[c.slug]&&MK[c.slug].l||[]).filter(x=>rarKey(x[2])===v.vr).map(x=>String(x[1])+'|'+x[0]).filter(k=>paFile(c.slug,k));
  return l.find(k=>/Retail$/.test(k))||l.find(k=>!/Beta|Pre-Release/.test(k))||l[0]||null}
const colSet=ps=>{const s=String(ps||'').split('|').slice(1).join('|').replace(/^Welcome to Night City — /,'');return s||'-'};

// numer karty (z indeksu numerów zestawu Welcome to Night City) i cena rynkowa wydania domyślnego (z MK - pobrane w The Best / przy dodawaniu)
let colNumC=null;
function colNum(c){
  if(!colNumC){colNumC={};for(const[k,sl]of Object.entries(NUM)){const n=+k;if(isFinite(n)&&(colNumC[sl]==null||n<colNumC[sl]))colNumC[sl]=n}}
  return c.slug&&colNumC[c.slug]!=null?colNumC[c.slug]:null;
}
function colMkt(c){
  const m=c.slug&&MK[c.slug];if(!m||!m.l||!m.l.length)return null;
  const l=m.l.filter(x=>x[3]!=null),d=l.find(x=>/Welcome to Night City — Retail$/.test(x[0]))||l.find(x=>/Welcome to Night City — Beta$/.test(x[0]))||l[0];
  return d?d[3]:null;
}
// kolory kart (czerwony / zielony / żółty / niebieski) - od 1.42 z pliku data/card-colors.json (automat w repozytorium, jak ceny) + kopia w przeglądarce;
// ręczne pobranie brakujących z cyberpunktcg.com/cards/<slug> (opis strony: „a Red Gear…”) - przycisk w ⚙ Ustawieniach
const COLC_KEY='cp_colors_v1',COLORS=[['red','Czerwony','#ff3c5a'],['green','Zielony','#39ff6a'],['yellow','Żółty','#fceea0'],['blue','Niebieski','#4aa8ff']];
let COLC={};try{COLC=JSON.parse(localStorage.getItem(COLC_KEY)||'{}')||{}}catch(e){}
const colcSave=()=>{try{localStorage.setItem(COLC_KEY,JSON.stringify(COLC))}catch(e){}};
let colcSrvD='';   // data stanu pliku kolorów z serwera ('' = nie wczytano)
async function colcLoad(){   // wczytuje data/card-colors.json i uzupełnia COLC (plik z serwera ma pierwszeństwo)
  if(location.protocol==='file:')return false;
  try{const r=await fetch('data/card-colors.json?v='+APP_VER+'&h='+Math.floor(Date.now()/36e5),{cache:'no-cache'});if(!r.ok)return false;
    const j=await r.json();if(!j||!j.c)return false;let n=0;
    for(const[k,v]of Object.entries(j.c))if(Array.isArray(v)&&v.length&&String(COLC[k])!==String(v)){COLC[k]=v;n++}
    colcSrvD=j.d||'?';if(n){colcSave();colRefresh()}return true}catch(e){return false}
}
function colParseColors(html){   // → tablica kluczy kolorów (np. ['red']) albo null
  const mm=String(html).match(/<meta[^>]+name=(["'])description\1[^>]*content=(["'])(.*?)\2/i)||String(html).match(/<meta[^>]+content=(["'])(.*?)\1[^>]*name=(["'])description\3/i);
  if(!mm)return null;
  const t=mm[3]||mm[2],q=t.match(/,\s+an?\s+(.+?)\s+(?:Legend|Unit|Gear|Program)\b/i),part=q?q[1]:t;
  const out=COLORS.filter(c=>new RegExp('\\b'+c[0]+'\\b','i').test(part)).map(c=>c[0]);
  return out.length?out:null;
}
const colCI=c=>{const a=c.slug&&COLC[c.slug];if(!a||!a.length)return null;const i=COLORS.findIndex(x=>x[0]===a[0]);return i<0?null:i};
let colcBusy=false;
async function colFetchColors(msg){
  if(colcBusy)return;colcBusy=true;
  const todo=DB.filter(c=>c.slug&&!COLC[c.slug]);let i=0,done=0,ok=0;
  if(!todo.length){msg.textContent='Kolory wszystkich kart są już pobrane.';colcBusy=false;return}
  msg.textContent='Pobieram kolory… 0/'+todo.length;
  const w=async()=>{while(i<todo.length){const c=todo[i++];
    try{const k=colParseColors(await fetchHtml('https://cyberpunktcg.com/cards/'+c.slug));if(k){COLC[c.slug]=k;ok++}}catch(e){}
    msg.textContent='Pobieram kolory… '+(++done)+'/'+todo.length}};
  await Promise.all([w(),w(),w()]);colcSave();colcBusy=false;
  msg.textContent='Kolory: pobrano '+ok+'/'+todo.length+(ok<todo.length?' - część stron nie odpowiedziała, spróbuj ponownie.':'');
  colRefresh();
}
// model: kto ile posiada + grupy wariantów (karty o tej samej postaci)
function colModel(){
  const own={},extra=[];
  D.entries.forEach(e=>{
    let c=cardOf(e);
    if(!c){const n=normS(e.name);c=extra.find(x=>x.n===n);if(!c){c={slug:null,name:e.name,type:null,cost:null,img:null,pl:'',n,ghost:true};extra.push(c)}}   // wpis spoza bazy też jest w kolekcji
    const k=colKey(c),o=own[k]||(own[k]={c,n:0,sum:0,es:[]});o.n++;o.sum+=e.price;o.es.push(e);
  });
  const cards=DB.concat(extra),groups={},vg={};
  cards.forEach(c=>{const b=colBase(c);(groups[b]=groups[b]||[]).push(c)});
  Object.values(groups).forEach(a=>{if(a.length>1)a.forEach(c=>vg[colKey(c)]=a)});
  return{own,cards,vg};
}
function colList(M){
  const q=normS(COLS.q);const DSL=COLS.donly&&typeof pdList==='function'?new Set(pdList().flatMap(d=>d.legends.concat(d.cards))):null;
  const a=M.cards.filter(c=>{
    if(COLS.wonly){if(!colWish()[colKey(c)])return false}
    if(COLS.donly&&DSL){if(!c.slug||!DSL.has(c.slug))return false}   // 2.63: tylko karty z moich talii
    if(q&&!((c.s||normS(c.name+' '+(c.pl||''))).includes(q)))return false;
    if(COLS.types[c.type||'other']===false)return false;
    if(![...colSetsOf(c,M.own[colKey(c)])].some(x=>setOn(COLS.sets,x)))return false;
    return true;
  });
  const ti=c=>{const i=Object.keys(TYPE_PL).indexOf(c.type);return i<0?99:i},nm=(x,y)=>x.name.localeCompare(y.name),nul=(u,v,f)=>(u==null)-(v==null)||(u==null?0:f(u,v));
  const cmp={color:(x,y)=>nul(colCI(x),colCI(y),(u,v)=>u-v)||ti(x)-ti(y)||nul(x.cost,y.cost,(u,v)=>u-v)||nm(x,y),
    def:(x,y)=>nul(colNum(x),colNum(y),(u,v)=>u-v)||nm(x,y),
    type:(x,y)=>ti(x)-ti(y)||nm(x,y),
    name:nm,
    new:(x,y)=>{const L=c=>{const o=M.own[colKey(c)];return o?(o.lt??(o.lt=Math.max(0,...o.es.map(e=>+e.ts||0)))):0};return L(y)-L(x)||nm(x,y)},
    cost:(x,y)=>nul(x.cost,y.cost,(u,v)=>u-v)||ti(x)-ti(y)||nm(x,y),
    mkt:(x,y)=>nul(colMkt(x),colMkt(y),(u,v)=>v-u)||nm(x,y)}[COLS.sort]||nm;
  a.sort(cmp);
  const out=[];for(const c of a)for(const v of colVariants(c,M.own[colKey(c)])){
    if(COLS.rars[v.vr]===false)continue;
    if(![...colVarSets(v)].some(x=>setOn(COLS.sets,x)))continue;
    if(!COLS.wonly&&!COLS.donly&&!v.vo&&!COLS.miss)continue;
    out.push(v)}
  return out;
}

// pochylanie karty w stronę kursora; po opuszczeniu powoli wraca (czas w CSS: .cc-in)
function colTilt(t,inner,max){
  max=max||9;let raf=0,ev=null;
  const apply=()=>{raf=0;if(!ev)return;const r=t.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width,py=(ev.clientY-r.top)/r.height;
    inner.style.setProperty('--ry',((px-.5)*max).toFixed(2)+'deg');inner.style.setProperty('--rx',((.5-py)*max).toFixed(2)+'deg');
    inner.style.setProperty('--gx',(px*100).toFixed(0)+'%');inner.style.setProperty('--gy',(py*100).toFixed(0)+'%')};
  t.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')inner.classList.add('tilting')});
  t.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ev=e;if(!raf)raf=requestAnimationFrame(apply)});
  t.addEventListener('pointerleave',()=>{if(raf){cancelAnimationFrame(raf);raf=0}ev=null;inner.classList.remove('tilting');inner.style.setProperty('--rx','0deg');inner.style.setProperty('--ry','0deg')});
}
function colTile(c,M,bind){
  const k=colKey(c),o=colOwnOf(c,M),nv=(M.vg[k]||[]).length;
  const vps=colVarPs(c),inner=el('div',{class:'cc-in'},thumb(c,{fetch:true,ps:vps||undefined}),o?el('span',{class:'cc-n',text:'×'+o.n}):null,colWish()[k]?el('span',{class:'cc-w'+(colWishHit(c)?' hit':''),title:colWishHit(c)?'Lista życzeń: cena docelowa osiągnięta!':'Na liście życzeń',text:'♥'}):null,nv?el('span',{class:'cc-v',title:'Warianty tej postaci: '+nv,text:'◈ '+nv}):null,el('i',{class:'cc-sh'}));
  const t=el('div',{class:'cc'+(o?'':' miss')+(bind?' bcell':''),tabindex:'0',role:'button','aria-label':c.name+(o?' - posiadasz '+o.n+' szt.':' - nie posiadasz')},inner,el('div',{class:'cc-nm',text:c.name}),(!o&&!bind)?(()=>{const p=colMinPriceR(c);return p!=null?el('div',{class:'cc-p',text:'od '+money(p)}):null})():null);
  const op=()=>colOpen(c.vbase||c,vps?{ed:vps}:undefined);colTilt(t,inner);t.onclick=op;
  t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();op()}};
  return t;
}

// widok „Lista” - wiersz jak w „Dodaj karty” (miniatura, rarity, nazwa, ilość, wartość)
function colRow(c,M){
  const k=colKey(c),o=colOwnOf(c,M),rk=c.vr||(c.slug&&RAR[c.slug]),nv=(M.vg[k]||[]).length;
  const r=el('div',{class:'row crow'+(o?'':' miss'),tabindex:'0',role:'button','aria-label':c.name+(o?' - posiadasz '+o.n+' szt.':' - nie posiadasz')},
    thumb(c,{fetch:true,ps:colVarPs(c)||undefined}),
    el('div',{class:'nm'},(rk&&RPATH[rk])?rarEl({rar:rk}):null,colWish()[k]?el('span',{class:'cc-wl',text:'♥ '}):null,c.name,c.pl?el('small',{text:c.pl}):null),
    el('span',{class:'tl crt',text:(c.type?TYPE_PL[c.type]:'-')+(c.cost!=null?' · '+c.cost:'')+(nv?' · ◈ '+nv:'')}),
    el('b',{class:'crn'+(o?' pos':''),text:o?'×'+o.n:'-'}),
    o?el('span',{class:'crv',text:money(o.sum)}):(()=>{const p=colMinPriceR(c);return el('span',{class:'crv crvm',title:'najtańsza oferta na rynku',text:p!=null?'od '+money(p):''})})());
  const vp=colVarPs(c),op=()=>colOpen(c.vbase||c,vp?{ed:vp}:undefined);r.onclick=op;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();op()}};
  return r;
}
// widok „Binder”: 18 kart na stronie (3×3 | przerwa | 3×3), strzałki i numer strony
const BIND_MQ=window.matchMedia?matchMedia('(max-width:640px)'):null,bindHalf=()=>BIND_MQ&&BIND_MQ.matches?8:9;   // 2.40: telefon - rozkładówka 2×4 | 2×4 (16 kart), komputer - rozkładówka 3×3 | 3×3   // 1.47: na telefonie strona 2×2 (więcej stron), na komputerze 3×3
try{BIND_MQ&&BIND_MQ.addEventListener('change',()=>{if(COLS.view==='binder'&&COLS.kt==='col'){COLS.page=0;renderCol()}})}catch(e){}
function colBinder(a,M,g){
  const one=false,HP=bindHalf(),   // 2.40: telefon też pokazuje rozkładówkę: 2×4 | 2×4 (16 kart)
  BIND_PER=one?HP:HP*2,pages=Math.max(1,Math.ceil(a.length/BIND_PER));
  COLS.page=Math.max(0,Math.min(pages-1,+COLS.page||0));
  const go=d=>{const n=Math.max(0,Math.min(pages-1,COLS.page+d));if(n===COLS.page)return;const snap=bindSnap(g);COLS.page=n;colSave();renderCol();bindFlip(g,snap,d)};
  const part=a.slice(COLS.page*BIND_PER,COLS.page*BIND_PER+BIND_PER);
  // puste miejsce = zarys karty + kropkowane pole na tytuł (ta sama wysokość co w zajętych miejscach)
  const half=(arr,side)=>{const h=el('div',{class:'bpg '+side});for(let i=0;i<HP;i++){const c=arr[i];h.append(c?colTile(c,M,true):el('div',{class:'bslot','aria-hidden':'true'},el('div',{class:'bslc'}),el('div',{class:'bslt'})))}return h};
  const prev=el('button',{type:'button',class:'mini bnav',title:'Poprzednia strona',text:'◀','aria-label':'Poprzednia strona',onclick:()=>go(-1)}),
    next=el('button',{type:'button',class:'mini bnav',title:'Następna strona',text:'▶','aria-label':'Następna strona',onclick:()=>go(1)});
  prev.disabled=COLS.page<=0;next.disabled=COLS.page>=pages-1;
  const bd=el('div',{class:'binder'},el('div',{class:'bsheet'+(one?' bone':'')},half(part.slice(0,HP),'l'),one?null:el('div',{class:'bgap'}),one?null:half(part.slice(HP,BIND_PER),'r')),
    el('div',{class:'bfoot'},prev,el('span',{class:'bpn',text:'Strona '+(COLS.page+1)+' / '+pages}),next));
  g.append(bd);bindNameH(bd,M.cards);
  bindPre(a.slice(Math.max(0,(COLS.page-1)*BIND_PER),COLS.page*BIND_PER).concat(a.slice((COLS.page+1)*BIND_PER,(COLS.page+2)*BIND_PER)));   // 2.34: obrazki sąsiednich stron wcześniej
  // 1.64: przesunięcie palcem po stronie Bindera = następna / poprzednia strona
  {const sh=bd.querySelector('.bsheet');let sx=0,sy=0,st=0;sh.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
   sh.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st<600&&Math.abs(dx)>60&&Math.abs(dy)<Math.abs(dx)*.5){e.stopPropagation();go(dx<0?1:-1)}})}
}
// 2.34: wstępne ładowanie okładek kart z sąsiednich stron, żeby przy przewracaniu były już w pamięci przeglądarki
const BIND_PRE=new Set();
function bindPre(cards){
  const load=src=>{if(!src||BIND_PRE.has(src))return;BIND_PRE.add(src);const im=new Image();im.referrerPolicy='no-referrer';im.src=src};
  for(const c of cards){
    try{const cc=artCustom[ckey(c)];if(cc&&cc!=='rd'){load(cc);continue}
      if(c.img){load(artUrl(c.img));continue}
      if(c.slug&&typeof resolveArt==='function')resolveArt(c).then(f=>{if(f)load(artUrl(f))}).catch(()=>{})}catch(e){}
  }
}
// 2.29: animacja przewracania strony - kopia starej strony obraca się wokół grzbietu, z tyłu ma nową stronę
let bindAnim=null;
function bindSnap(g){
  if(bindAnim){bindAnim();bindAnim=null}
  const sh=g.querySelector('.bsheet');if(!sh)return null;
  const pg=side=>{const p=sh.querySelector('.bpg.'+side);return p?{n:p.cloneNode(true),x:p.offsetLeft,y:p.offsetTop,w:p.offsetWidth,h:p.offsetHeight}:null};
  return{l:pg('l'),r:pg('r')};
}
function bindFlip(g,snap,d){
  // 2.31: kartka papieru - strona podzielona na pionowe paski połączone łańcuchowo; każdy kolejny pasek obrócony trochę bardziej,
  // więc w trakcie przewracania strona się wygina (wolny brzeg zostaje w tyle), a na końcu znów jest płaska
  if(!snap||!snap.l)return;
  const sh=g.querySelector('.bsheet');if(!sh)return;
  const one=sh.classList.contains('bone'),nl=sh.querySelector('.bpg.l'),nr=sh.querySelector('.bpg.r');
  const clone=n=>{const c=n.cloneNode(true);c.style.margin='0';return c};
  let turn,front,back,under=null,s,rev=false;
  if(one){s=1;turn=snap.l;if(d>0){front=snap.l.n;back=null}else{front=clone(nl);back=null;under=snap.l;rev=true}}
  else if(d>0){s=1;turn=snap.r;front=snap.r.n;back=nl?clone(nl):null;under=snap.l}
  else{s=-1;turn=snap.l;front=snap.l.n;back=nr?clone(nr):null;under=snap.r}
  if(!turn)return;
  const parts=[];
  if(under){const u=el('div',{class:'bflip-under'});u.style.cssText='left:'+under.x+'px;top:'+under.y+'px;width:'+under.w+'px;height:'+under.h+'px';u.append(under.n);sh.append(u);parts.push(u)}
  const N=one?7:9,W=turn.w,H=turn.h,w=W/N;
  const root=el('div',{class:'bflip'});root.style.cssText='left:'+turn.x+'px;top:'+turn.y+'px;width:'+W+'px;height:'+H+'px';
  const face=(src,off,cls)=>{const f=el('div',{class:'bfs '+cls});f.style.width=(w+.6)+'px';
    if(src){const c=src.cloneNode(true);c.style.cssText='position:absolute;top:0;left:'+off+'px;width:'+W+'px;height:'+H+'px;margin:0';f.append(c)}
    const sh=el('i',{class:'bfs-sh'});f.append(sh);return[f,sh]};
  const strips=[];let parent=root;
  // 1.0231: oś obrotu na grzbiecie bindera (środek przerwy między stronami), a nie na krawędzi strony - inaczej kartka lądowała obok strony i na końcu przeskakiwała
  const sp=!one&&snap.r?(snap.l.x+snap.l.w+snap.r.x)/2:null,o0=sp==null?0:(s>0?turn.x-sp:sp-(turn.x+W));
  for(let i=0;i<N;i++){
    const st=el('div',{class:'bstrip'});
    st.style.width=w+'px';st.style.height=H+'px';st.style.transformOrigin=i===0&&o0?(s>0?(-o0)+'px center':'calc(100% + '+o0+'px) center'):(s>0?'left center':'right center');
    st.style.left=s>0?(i?w:0)+'px':(i?-w:W-w)+'px';
    const fo=s>0?-i*w:-(W-(i+1)*w),bo=s>0?-(W-(i+1)*w):-i*w;
    const[ff,fsh]=face(front,fo,'bfs-f'),[bf,bsh]=face(back,bo,'bfs-b');
    st.append(ff,bf);parent.append(st);parent=st;strips.push({st,fsh,bsh});
  }
  sh.append(root);parts.push(root);
  // obrazki nowej strony ładują się w tle - przenosimy je do kopii na kartce, gdy tylko są gotowe
  const live=one&&rev?nl:(one?null:(d>0?nl:nr));
  let mo=null;
  if(live){const ths=[...live.querySelectorAll('.th')],cl=[...root.querySelectorAll(one?'.bfs-f':'.bfs-b')].map(f=>[...f.querySelectorAll('.th')]);
    const sync=()=>ths.forEach((t,i)=>{const im=t.querySelector('img');if(!im)return;cl.forEach(a=>{const c=a[i];if(c&&!c.querySelector('img')){c.textContent='';c.append(im.cloneNode())}})});
    sync();mo=new MutationObserver(sync);mo.observe(live,{childList:true,subtree:true})}
  const T=one?620:760,ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  let raf=0,t0=performance.now();
  const frame=now=>{
    let p=Math.min(1,(now-t0)/T);const q=rev?1-p:p,e=ease(q);
    const th=-s*180*e,bend=Math.sin(Math.PI*q)*(one?1.15:1.05);   // brzeg kartki idzie przodem (jak przy chwytaniu strony palcami)
    let prev=0;
    strips.forEach((x,i)=>{const A=Math.max(-180,Math.min(180,th*(1+bend*Math.pow(i/(N-1),1.25)))),rel=A-prev;prev=A;
      x.st.style.transform='rotateY('+rel.toFixed(2)+'deg)';
      const lit=Math.abs(Math.sin(A*Math.PI/180));x.fsh.style.opacity=(lit*.55).toFixed(3);x.bsh.style.opacity=(lit*.55).toFixed(3)});
    if(p<1)raf=requestAnimationFrame(frame);else done();
  };
  const done=()=>{cancelAnimationFrame(raf);if(mo)mo.disconnect();parts.forEach(p=>p.remove());if(bindAnim===done)bindAnim=null};
  bindAnim=done;frame(t0);setTimeout(()=>{if(bindAnim===done)done()},T+1500);   // zapas: karta w tle nie rysuje klatek
}
// wysokość pola tytułu w Binderze = wysokość najdłuższej nazwy (ze wszystkich kart, więc nie skacze między stronami); liczona ponownie przy zmianie szerokości
let bindRO=null,bindW=0;
function bindNameH(bd,cards){
  const cell=bd.querySelector('.bpg>*');if(!cell)return;
  const w=cell.getBoundingClientRect().width;if(!w)return;
  bindW=w;
  const pr=el('div',{class:'cc-nm bnmprobe'});pr.style.width=w+'px';bd.append(pr);
  let mx=0;for(const c of cards){pr.textContent=c.name;mx=Math.max(mx,pr.scrollHeight)}
  pr.remove();if(mx)bd.style.setProperty('--bnh',Math.ceil(mx)+'px');
  if(bindRO)bindRO.disconnect();
  if(window.ResizeObserver){bindRO=new ResizeObserver(()=>{if(!bd.isConnected){bindRO.disconnect();return}const c2=bd.querySelector('.bpg>*'),w2=c2&&c2.getBoundingClientRect().width;if(w2&&Math.abs(w2-bindW)>1)bindNameH(bd,cards)});bindRO.observe(bd)}
}

// rewers karty (odrysowany ze zdjęcia jako SVG; wariant ciemny i żółty - wybór w COL_BACK_VARIANT); własny plik: wpisz jego adres/data-URL w COL_BACK
const COL_BACK='',COL_BACK_VARIANT='yellow';   // 1.47: zwykłe karty = żółty rewers, Legendy = odwrócony (ciemny)
// COL_BACK_SVG - duże dane wbudowane przeniesione do 34-collection-art.js (ładowany tuż przed tym plikiem)
function colBackFace(c){const w=el('div',{class:'cdbkf'});w.innerHTML=COL_BACK_SVG[c&&c.type==='legends'?'dark':COL_BACK_VARIANT]||COL_BACK_SVG.yellow;return w}

// widok szczegółów + przełączanie wariantów
// 1.62: kolekcja tylko w przeglądarce (≥5 kart, bez logowania) → prośba o zalogowanie w Chmurze; „✕” chowa na 14 dni
function colCloudNag(){
  if(D.entries.length<5||(typeof CL!=='undefined'&&CL.user)||localStorage.getItem('cp_cl_u')||(COLS.nag&&Date.now()-COLS.nag<14*864e5))return null;
  const x=el('button',{type:'button',class:'clnx',title:'Przypomnij za 2 tygodnie','aria-label':'Zamknij',text:'✕',onclick:()=>{COLS.nag=Date.now();colSave();n.remove()}});
  const n=el('div',{class:'clnag'},el('span',{class:'clni',text:'☁'}),el('div',{},el('b',{text:'Twoja kolekcja jest tylko w tej przeglądarce'}),el('p',{text:'Wyczyszczenie danych lub zmiana telefonu = utrata kart. Zaloguj się w Chmurze - kolekcja zapisze się na koncie i będzie też na komputerze.'}),
    el('button',{type:'button',class:'mini',text:'☁ Zaloguj się w Chmurze',onclick:()=>$('cloudbtn').click()})),x);
  return n;
}
let COL_LAST=[];   // 1.52: karty widoczne w Kolekcji (kolejność jak na ekranie) - do przewijania szczegółów palcem
function colOpen(c,opt){   // opt.ed = wydanie (numer|zestaw) otwarte od razu
   // opt.art = przyciski zmiany okładki pod obrazkiem (z „Dodaj karty”), opt.eid = wpis w spisie (okładka tylko dla niego)
  try{if(c&&c.slug){const r=JSON.parse(localStorage.getItem('cp_recent')||'[]').filter(x=>x!==c.slug);r.unshift(c.slug);localStorage.setItem('cp_recent',JSON.stringify(r.slice(0,8)))}}catch(e){}   // 2.98: ostatnio oglądane (Ctrl+K)
  opt=opt||{};const M=colModel();let cur=c,ed=opt.ed||null,art=null,artMsg=null;   // ed = klucz wydania (numer|zestaw) albo null = widok całej karty
  const ov=el('div',{class:'artov cdv'}),box=el('div',{class:'artbox cdbox',tabindex:'-1'});
  const vars=()=>M.vg[colKey(cur)]||[];
  const step=d=>{const v=vars();if(v.length<2)return;cur=v[(v.indexOf(cur)+d+v.length)%v.length];ed=null;draw()};
  const kk=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1)};
  function close(){document.removeEventListener('keydown',kk);if(art&&art.cleanup)art.cleanup();ov.remove()}
  function draw(){
    if(art&&art.cleanup)art.cleanup();artMsg=art&&art.mount&&art.mount.querySelector('.msg');art=null;
    box.textContent='';
    const eid=opt.eid&&cur===c?opt.eid:null;
    const o=M.own[colKey(cur)],v=vars(),rk=cur.slug&&RAR[cur.slug];
    const line=(k,val)=>el('div',{class:'cdl'},el('span',{class:'cdk',text:k}),el('span',{class:'cdv2'},val));
    // ceny rynkowe wydań (jeśli pobrane w The Best / przy dodawaniu kart)
    const mk=cur.slug&&MK[cur.slug]&&MK[cur.slug].l||[];
    const hd=cur.slug&&PH[cur.slug+'|def'],now=hd&&hd.length?hd[hd.length-1][1]:null;
    const fl=el('div',{class:'cdflip'},el('div',{class:'cdfr'},thumb(cur,{fetch:true,eid,ps:ed||undefined})),el('div',{class:'cdbk'},COL_BACK?el('img',{src:COL_BACK,alt:'Rewers karty'}):colBackFace(cur))),
      inn=el('div',{class:'cc-in cdtilt'},fl,el('i',{class:'cc-sh'})),imgBox=el('div',{class:'cdimg'},inn);
    const edx=ed&&mk.find(x=>pkey({num:x[1],set:x[0]})===ed)||null;   // wybrane wydanie (jeśli nadal jest na liście)
    // 1.47: obie wersje obracają się po kliknięciu (rewers); nieposiadana karta jest szara, a po najechaniu kolor rozlewa się okręgiem od miejsca, w którym kursor wszedł na obrazek
    imgBox.classList.add(o?'own':'miss');imgBox.tabIndex=0;imgBox.setAttribute('role','button');
    imgBox.title=o?'Kliknij, aby obrócić kartę':'Najedź, aby odsłonić kolor · kliknij, aby obrócić kartę';
    const flip=()=>{const b=fl.classList.toggle('back');imgBox.setAttribute('aria-pressed',b?'true':'false')};
    let rv=null;
    if(!o){
      rv=el('div',{class:'cdrevl'},thumb(cur,{fetch:true}));fl.firstChild.appendChild(rv);
      const at=ev=>{const r=imgBox.getBoundingClientRect();rv.style.setProperty('--cx',((ev.clientX-r.left)/r.width*100).toFixed(0)+'%');rv.style.setProperty('--cy',((ev.clientY-r.top)/r.height*100).toFixed(0)+'%')};
      imgBox.addEventListener('pointerenter',ev=>{if(ev.pointerType==='touch')return;at(ev);rv.classList.add('on')});
      // 1.49: po zejściu kursora kolor chowa się powoli z powrotem do punktu, w którym zaczął się rozlewać (środek okręgu się nie zmienia)
      imgBox.addEventListener('pointerleave',ev=>{if(ev.pointerType==='touch')return;rv.classList.remove('on')});
      imgBox.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse'&&!rv.classList.contains('on')){at(ev);rv.classList.add('on');rv._tap=1}});
      // dotyk: stuknięcie w obrazek odsłania kolor od miejsca stuknięcia, stuknięcie poza kartą zaczyna go chować
      ov.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse'&&!imgBox.contains(ev.target))rv.classList.remove('on')});
      imgBox.addEventListener('focus',()=>rv.classList.add('on'));imgBox.addEventListener('blur',()=>rv.classList.remove('on'));
    }
    imgBox.onclick=()=>{if(rv&&rv._tap){rv._tap=0;return}flip()};   // dotyk: 1. stuknięcie odsłania kolor, kolejne obracają
    imgBox.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();flip()}};
    colTilt(imgBox,inn,10);
    let imgCol=imgBox;
    if(opt.art){   // 1.43: zmiana okładki - przyciski pod obrazkiem (wcześniej osobne okno po kliknięciu miniatury)
      const tools=el('div',{class:'cdart'});imgCol=el('div',{class:'cdimgc'},imgBox,tools);
      art=openArtDialog(cur,eid,{mount:tools,drop:imgBox,onChange:()=>draw()});
      if(artMsg&&artMsg.textContent)art.say(artMsg.textContent,artMsg.classList.contains('err'));
    }
    const info=el('div',{class:'cdinfo'},
      el('h3',{class:'cdn'+(edx?' cdlk':''),text:cur.name,title:edx?'Wróć do widoku całej karty':'',onclick:edx?()=>{ed=null;draw()}:null}),cur.pl?el('div',{class:'tl',text:cur.pl}):null,
      line('Typ',cur.type?TYPE_PL[cur.type]:'-'),
      line('Koszt',cur.cost!=null?String(cur.cost):'-'),
      line('Kolor',(()=>{const i=colCI(cur);return i==null?'-':[el('i',{class:'cdcol',style:'background:'+COLORS[i][2]}),' '+COLORS[i][1]]})()),
      edx?line('Wydanie',bestShort(String(edx[0]))+(edx[1]?' #'+edx[1]:'')):null,
      line('Rarity',(()=>{const ek=edx&&rarKey(edx[2])||rk;return ek&&RPATH[ek]?[rarEl({rar:ek}),' '+colRarLabel(ek)]:'-'})()),
      line('Posiadane',el('b',{class:o?'pos':'',text:o?o.n+' szt.':'nie posiadasz'})),
      o?line('Wartość',money(o.sum)+' ≈ '+(o.sum*rate()).toFixed(2)+' zł'):null,
      edx?line('Cena wydania',edx[3]==null?'-':money(edx[3])):(now!=null?line('Cena obecna',money(now)):null));
    if(v.length>1){
      const vb=el('div',{class:'cdvars'},el('div',{class:'tl',text:'Warianty: '+String(cur.name).split(' - ')[0]+' (← →)'}));
      const row=el('div',{class:'cdvrow'});
      v.forEach(x=>{const ox=M.own[colKey(x)];row.append(el('button',{type:'button',class:'mini cdvb'+(x===cur?' on':'')+(ox?'':' miss'),title:x.name,text:colVarName(x)+(ox?' ×'+ox.n:''),onclick:()=>{cur=x;ed=null;draw()}}))});
      vb.append(row);info.append(vb);
    }
    if(o){
      const l=el('div',{class:'cdlist'},el('div',{class:'tl',text:'Twoje egzemplarze'}));
      const oes=edx?o.es.filter(e=>e.ps===ed):o.es;
      if(edx&&!oes.length)l.append(el('div',{class:'tl',text:'Nie masz egzemplarzy tego wydania.'}));
      oes.slice(0,12).forEach(e=>l.append(el('div',{class:'cdrow'},el('span',{text:plabel(e.pack)}),el('span',{class:'tl'+(e.ps&&mk.some(x=>pkey({num:x[1],set:x[0]})===e.ps)?' cded':''),text:colSet(e.ps)+(e.rar?' · '+colRarLabel(e.rar):''),onclick:e.ps&&mk.some(x=>pkey({num:x[1],set:x[0]})===e.ps)?()=>{ed=e.ps;draw()}:null}),el('b',{text:money(e.price)}),el('span',{class:'tl',text:e.ts?new Date(e.ts).toLocaleDateString('pl-PL'):''}))));
      if(oes.length>12)l.append(el('div',{class:'tl',text:'… i '+(oes.length-12)+' więcej'}));
      info.append(l);
    }
    if(mk.length){
      const l=el('div',{class:'cdlist'},el('div',{class:'tl',text:'Wydania i ceny (Cardmarket)'}));
      const shown=mk.slice(0,8);if(edx&&!shown.includes(edx))shown.push(edx);
      shown.forEach(x=>{const k=pkey({num:x[1],set:x[0]}),on=k===ed;
        l.append(el('div',{class:'cdrow cded'+(on?' on':''),role:'button',tabindex:'0',title:on?'Wróć do widoku całej karty':'Przejdź do tego wydania karty',onclick:()=>{ed=on?null:k;draw()},onkeydown:ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ed=on?null:k;draw()}}},
          el('span',{class:'cdedn'},el('span',{class:'cdedc',text:cur.name}),el('span',{class:'cdedl',text:bestShort(String(x[0]))+(x[1]?' #'+x[1]:'')})),el('span',{class:'tl',text:x[2]||''}),el('b',{text:x[3]==null?'-':money(x[3])})))});
      info.append(l);
    }
    {const ch=shCardChart(cur,edx);if(ch)info.append(ch)}   // wykres historii ceny (od 1.40, dla każdej karty)
    {const wb=el('button',{type:'button',class:'mini cdwish'});const wl=()=>{const on=colWished(cur);wb.classList.toggle('on',on);wb.textContent=on?'♥ Na liście życzeń':'♡ Dodaj do listy życzeń'};wl();wb.onclick=()=>{colWishToggle(cur);wl();tg()};
     const ti=el('input',{type:'text',inputmode:'decimal',placeholder:'np. 5.00','aria-label':'Cena docelowa w euro'}),tw=el('label',{class:'cdwt'},'Cena docelowa (€) ',ti,el('span',{class:'tl'}));
     const tg=()=>{const on=colWished(cur);tw.hidden=!on;const t=colWishT(cur),m=colMinPrice(cur);ti.value=t!=null?String(t):'';tw.lastChild.textContent=m!=null?'teraz od '+money(m)+(t!=null&&m<=t?' - osiągnięta ✓':''):''};
     ti.onchange=()=>{const v=parseFloat(String(ti.value).replace(',','.'));const w=colWish(),k=colKey(cur);if(!w[k])return;w[k]=v>0?{t:+v.toFixed(2)}:1;try{persistSettings()}catch(e){}tg();if(colVisible())renderCol()};
     tg();info.append(wb,tw)}
    {const dl=cur.slug&&typeof pdList==='function'?pdList().filter(d=>d.legends.includes(cur.slug)||d.cards.includes(cur.slug)):[];   // 2.51: w których Twoich taliach jest ta karta
     if(dl.length)info.append(el('div',{class:'cddecks'},el('small',{class:'tl',text:'W Twoich taliach: '}),...dl.map(d=>el('button',{type:'button',class:'mini',text:d.name+' ×'+(d.legends.includes(cur.slug)?1:d.cards.filter(s=>s===cur.slug).length),onclick:()=>{close();PD.edit=pdList().indexOf(d);goTab('data','deck')}}))))}
    // 1.63: „+ Dodaj do kolekcji” - przejście do formularza z wybraną kartą (pole Cena i wydania podpowiadają się same)
    if(!opt.art&&!opt.eid&&cur.slug&&typeof acPick==='function')info.append(el('button',{type:'button',class:'mini cdadd',text:'+ Dodaj do kolekcji',onclick:()=>{close();const tb=document.querySelector('.tab[data-tab="data"]');if(tb&&!tb.classList.contains('on'))tb.click();ktShow('add');acPick(cur);setTimeout(()=>{const p=$('dprice');if(p){p.focus();smoothEl($('dcard'),120)}},60)}}));
    if(cur.slug){const sb=el('button',{type:'button',class:'mini cdshare',text:'🔗 Udostępnij kartę'});sb.onclick=()=>{const u=location.origin+location.pathname+'?c='+encodeURIComponent(cur.slug);
      if(navigator.share)navigator.share({title:cur.name,text:cur.name+' - Cyberpunk TCG',url:u}).catch(()=>{});
      else (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{sb.textContent='Skopiowano link ✓';setTimeout(()=>sb.textContent='🔗 Udostępnij kartę',1800)},()=>prompt('Link do karty:',u))};info.append(sb)}
    box.append(el('button',{type:'button',class:'cdx mini',title:'Zamknij (Esc)',text:'✕',onclick:close}),el('div',{class:'cdbody'},imgCol,info));
  }
  // telefon: przesunięcie palcem w lewo/prawo = następna/poprzednia karta z listy Kolekcji
  {const li=opt.eid||opt.art?-1:COL_LAST.indexOf(c);let sx=0,sy=0,st=0,okk=false;
   if(li>=0){box.addEventListener('touchstart',e=>{const t=e.touches[0];okk=e.touches.length===1&&!e.target.closest('canvas,.chartbox,.cdvrow,input,button');sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
    box.addEventListener('touchend',e=>{if(!okk)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st>600||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.5)return;
      const n=COL_LAST[li+(dx<0?1:-1)];if(!n)return;close();colOpen(n);const b=document.querySelector('.cdbox');if(b)b.classList.add(dx<0?'cdinl':'cdinr')},{passive:true});
    ov.append(el('div',{class:'cdpos',text:'‹ '+(li+1)+' / '+COL_LAST.length+' ›'}))}}
  draw();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}

// --- filtry w stylu „The Best”: rozwijane panele Typ / Rarity z licznikiem i przyciskami Wszystkie / Żadne
let colFB=null,colDD=null;
function colFilt(){
  const box=colFB;if(!box)return;box.textContent='';
  const setAll=(items,store,v)=>{items.forEach(k=>store[k]=v);COLS.page=0;colSave();colFilt();renderCol()};
  const isOn=(store,k)=>store===COLS.sets?setOn(store,k):store[k]!==false;
  const chip=(k,store,kind,inner)=>{const on=isOn(store,k);
    return el('button',{type:'button',class:'bschip '+kind+(on?' on':''),'aria-pressed':on?'true':'false',onclick:()=>{store[k]=!on;COLS.page=0;colSave();colFilt();renderCol()}},inner)};
  const dd=(id,title,items,store,body)=>{
    const n=items.filter(k=>isOn(store,k)).length,open=colDD===id;
    const head=el('button',{type:'button',class:'bshead','aria-expanded':open?'true':'false',onclick:()=>{colDD=open?null:id;colFilt()}},
      el('span',{text:title}),el('span',{class:'bsbadge',text:n+'/'+items.length}),el('span',{class:'bsarr',text:open?'▲':'▼'}));
    const panel=open?el('div',{class:'bspanel '+id},el('div',{class:'bsph'},el('span',{text:'Filtruj '+title.toLowerCase()}),
      el('span',{class:'bsphb'},el('button',{type:'button',class:'bsmini',text:'Wszystkie',onclick:()=>setAll(items,store,true)}),el('button',{type:'button',class:'bsmini',text:'Żadne',onclick:()=>setAll(items,store,false)}))),body):null;
    return el('div',{class:'bsdd dd-'+id+(open?' open':'')},head,panel)};
  const tItems=[...Object.keys(TYPE_PL),'other'],rItems=[...RARS.map(r=>r[0]),'inne'];
  box.append(dd('r','Rarity',rItems,COLS.rars,el('div',{class:'bsgrid'},rItems.map(k=>chip(k,COLS.rars,'rr',[k==='inne'?null:rarIcon(k,true),el('span',{text:k==='inne'?'nieznana':RARS.find(r=>r[0]===k)[1]})])))),
    dd('t','Typ',tItems,COLS.types,el('div',{class:'bsgrid'},tItems.map(k=>chip(k,COLS.types,'tt',el('span',{text:k==='other'?'inne':TYPE_PL[k]}))))));
  // Zestaw / box - jak w The Best: lewa kolumna retail, prawa pre-release / beta / demo / reszta
  const M=colModel(),cnt={};M.cards.forEach(c=>colSetsOf(c,M.own[colKey(c)]).forEach(x=>cnt[x]=(cnt[x]||0)+1));
  const sets=Object.keys(cnt).sort((a,b)=>(a===COL_NOSET)-(b===COL_NOSET)||cnt[b]-cnt[a]||a.localeCompare(b));
  const sl=x=>x===COL_NOSET?'nieznany':bestShort(x);
  const col=(t,arr)=>el('div',{class:'bscol'},el('div',{class:'bscolh',text:t}),el('div',{class:'bscl'},arr.length?arr.map(x=>chip(x,COLS.sets,'ss',el('span',{text:sl(x)}))):el('span',{class:'tl',text:'-'})));
  box.append(dd('s','Zestaw / box',sets,COLS.sets,el('div',{class:'bscols'},col('Retail',sets.filter(x=>/retail/i.test(x))),col('Pre-release / Beta / Demo',sets.filter(x=>!/retail/i.test(x))))));
  // Sortowanie - ten sam wygląd co filtry, jeden wybór, skrajnie po prawej
  const sOpen=colDD==='o',sName=(COL_SORTS.find(x=>x[0]===COLS.sort)||COL_SORTS[0])[1];
  const sHead=el('button',{type:'button',class:'bshead','aria-expanded':sOpen?'true':'false','aria-label':'Sortowanie: '+sName,onclick:()=>{colDD=sOpen?null:'o';colFilt()}},
    el('span',{text:'Sortuj'}),el('span',{class:'bsbadge bssort',text:sName}),el('span',{class:'bsarr',text:sOpen?'▲':'▼'}));
  const sPanel=sOpen?el('div',{class:'bspanel o'},el('div',{class:'bsph'},el('span',{text:'Sortuj według'})),
    el('div',{class:'bscl'},COL_SORTS.map(([v,t])=>el('button',{type:'button',class:'bschip so'+(COLS.sort===v?' on':''),'aria-pressed':COLS.sort===v?'true':'false',onclick:()=>{COLS.sort=v;COLS.page=0;colDD=null;colSave();colFilt();renderCol()}},el('span',{text:t}))))):null;
  box.append(el('div',{class:'bsdd colsortdd'+(sOpen?' open':'')},sHead,sPanel));
}
document.addEventListener('click',e=>{if(!colDD)return;if((e.composedPath?e.composedPath():[]).some(n=>n.classList&&n.classList.contains('bsdd')))return;colDD=null;colFilt()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&colDD&&!document.querySelector('.cdv')){colDD=null;colFilt()}});

// --- pasek filtrów i siatka
let colUI=null;
function colBuild(){
  const root=$('kt-col');root.textContent='';
  const q=el('input',{type:'text',autocapitalize:'off',spellcheck:'false',enterkeyhint:'search',placeholder:'szukaj karty (nazwa)',value:COLS.q,'aria-label':'Szukaj w kolekcji'});
  q.addEventListener('input',()=>{COLS.q=q.value;COLS.page=0;colSave();renderCol()});
  const miss=el('input',{type:'checkbox'});miss.checked=!!COLS.miss;
  miss.onchange=()=>{COLS.miss=miss.checked;COLS.page=0;colSave();renderCol()};
  const views=el('div',{class:'colviews',role:'tablist','aria-label':'Widok kolekcji'},...[['cat','Katalog'],['list','Lista'],['binder','Binder']].map(([v,t])=>el('button',{type:'button',class:'mini colview'+(COLS.view===v?' on':''),'data-cv':v,role:'tab','aria-selected':COLS.view===v?'true':'false',text:t,onclick:()=>{COLS.view=v;COLS.page=0;colSave();views.querySelectorAll('.colview').forEach(b=>{b.classList.toggle('on',b.dataset.cv===v);b.setAttribute('aria-selected',b.dataset.cv===v?'true':'false')});renderCol()}})));
  const fbox=el('div',{class:'bsbar colfl'});colFB=fbox;colFilt();
  const stat=el('div',{class:'colstat tl'}),grid=el('div',{class:'colgrid'});
  const wo=el('input',{type:'checkbox'});wo.checked=!!COLS.wonly;
  wo.onchange=()=>{COLS.wonly=wo.checked;COLS.page=0;colSave();renderCol()};
  root.append(el('div',{class:'colbar'},el('label',{class:'colq'},'Szukaj',q),el('label',{class:'colmiss'},miss,' Pokaż nieposiadane (wyszarzone)'),el('label',{class:'colmiss colwo'},wo,' ♥ Tylko lista życzeń'),
    (()=>{const d=el('input',{type:'checkbox'});d.checked=!!COLS.donly;d.onchange=()=>{COLS.donly=d.checked;COLS.page=0;colSave();renderCol()};const l=el('label',{class:'colmiss colwo coldk'},d,' 🃏 Tylko z moich talii');l.hidden=!(typeof pdList==='function'&&pdList().length);return l})()),views,fbox,stat,grid);
  colUI={stat,grid,wo};
}
// 1.50: pusta kolekcja - powitanie z 3 krokami zamiast suchego komunikatu
function colWelcome(){
  const st=(n,t,d,b)=>el('div',{class:'cwst'},el('span',{class:'cwn',text:n}),el('div',{},el('b',{text:t}),el('p',{text:d}),b||''));
  const go=(t,fn)=>el('button',{type:'button',class:'mini',text:t,onclick:fn});
  return el('div',{class:'cwel'},el('h3',{text:'Witaj w swojej kolekcji'}),el('p',{class:'tl',text:'Śledź karty z paczek, ich aktualną wartość i bilans otwierania.'}),
    st('1','Dodaj karty z paczki','Wpisz nazwę karty - podpowiedzi pokażą obrazek i cenę.',go('+ Dodaj pierwszą kartę',()=>{ktShow('add');setTimeout(()=>{const i=$('dcard');if(i){i.focus();i.scrollIntoView({block:'center'})}},50)})),
    st('2','Zobacz wartość i statystyki','Kolekcja, Binder i Statystyki liczą się same po dodaniu kart.'),
    st('3','Przejrzyj wszystkie karty','Katalog wszystkich kart z cenami - także tych, których jeszcze nie masz.',go('Pokaż katalog',()=>{COLS.miss=true;colSave();renderCol()})));
}
function renderCol(){
  if(!colUI)colBuild();
  {const old=$('kt-col').querySelector(':scope>.accban');if(old)old.remove();const bn=typeof accBanner==='function'&&accBanner({fold:true});if(bn)$('kt-col').prepend(bn)}   // 1.49: baner profilu nad kartami (strzałka chowa)
  {const o=$('kt-col').querySelector(':scope>.clnag');if(o)o.remove();const n=colCloudNag();if(n)$('kt-col').prepend(n)}   // 1.62: przypomnienie o Chmurze
  {const l=document.querySelector('.coldk');if(l){const has=typeof pdList==='function'&&pdList().length>0;l.hidden=!has;if(!has&&COLS.donly){COLS.donly=false;l.querySelector('input').checked=false}}}   // 2.63
  const M=colModel(),a=colList(M),g=colUI.grid;COL_LAST=[...new Set(a.map(v=>v.vbase||v))];{const kt=$('kt-col');if(kt)kt.classList.toggle('cvcat',COLS.view==='cat')}   // 2.13: „2/3 w rzędzie” tylko w Katalogu
  g.textContent='';g.className='colgrid'+(COLS.view==='list'?' list':COLS.view==='binder'?' bind':'');
  const ownedU=Object.keys(M.own).length,total=DB.length,pieces=D.entries.length;
  colUI.stat.textContent='Posiadasz '+ownedU+' z '+total+' unikalnych kart ('+pieces+' szt. łącznie). Widoczne: '+a.length+'.';
  {const t=colTrend();if(t.now>0){const sp=el('span',{class:'colvsum'},' Wartość: ',el('b',{text:money(t.now)}));
    if(t.n&&Math.abs(t.d)>=.01){const pc=t.now-t.d>0?t.d/(t.now-t.d)*100:0;sp.append(' · 7 dni: ',el('b',{class:t.d>0?'pos':'neg',text:(t.d>0?'▲ +':'▼ −')+money(Math.abs(t.d))+(Math.abs(pc)>=.05?' ('+(t.d>0?'+':'−')+Math.abs(pc).toFixed(1)+'%)':'')}))}
    colUI.stat.append(sp)}}
  {const wk=Object.keys(colWish());if(wk.length){const byK={};M.cards.forEach(c=>byK[colKey(c)]=c);let miss=0,sum=0,unk=0,hit=0;wk.forEach(k=>{const c=byK[k];if(!c||M.own[k])return;miss++;if(colWishHit(c))hit++;const p=colMinPrice(c);if(p==null)unk++;else sum+=p});
    colUI.stat.append(el('span',{class:'colwsum'+(COLS.wonly?' on':''),role:'button',tabindex:'0',title:COLS.wonly?'Pokaż wszystkie karty':'Pokaż tylko listę życzeń',onclick:()=>{COLS.wonly=!COLS.wonly;if(colUI.wo)colUI.wo.checked=COLS.wonly;COLS.page=0;colSave();renderCol()},onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.click()}},text:(COLS.wonly?'✕ pokaż wszystkie · ':'')+' ♥ Lista życzeń: '+wk.length+(wk.length===1?' karta':wk.length%10>=2&&wk.length%10<=4&&(wk.length%100<12||wk.length%100>14)?' karty':' kart')+', brakuje '+miss+(miss?' - razem od '+money(sum)+(unk?' (+'+unk+' bez ceny)':''):'')+(hit?' · ✓ '+hit+' w cenie docelowej!':'')}))}}
  if(!a.length){
    if(!ownedU&&!COLS.miss){g.append(colWelcome());return}
    g.append(el('div',{class:'empty',text:'Żadna karta nie pasuje do filtrów.'}));return}
  if(COLS.view==='binder'){colBinder(a,M,g);return}
  const f=document.createDocumentFragment();a.forEach(c=>f.append(COLS.view==='list'?colRow(c,M):colTile(c,M)));g.append(f);
}
const colVisible=()=>COLS.kt==='col'&&$('tab-data').classList.contains('on');
function colRefresh(){if(colVisible())renderCol();else if(COLS.kt==='stat'&&$('tab-data').classList.contains('on')&&typeof renderStats==='function'){try{renderStats()}catch(e){}}else if(COLS.kt==='acc'&&$('tab-data').classList.contains('on')&&typeof accRender==='function'){try{accRender()}catch(e){}}}   // wołane z renderD i po wejściu w zakładkę Konto (od 1.45 też Statystyki)   // wołane z renderD i po wejściu w zakładkę Konto

// --- podzakładki „Dodaj karty” / „Kolekcja”
function ktShow(k){
  COLS.kt=['col','deck','stat','acc'].includes(k)?k:'add';colSave();
  ktVis();
  if(COLS.kt==='col')renderCol();else if(COLS.kt==='acc'){try{accRender()}catch(e){console.error(e)}}else if(COLS.kt==='stat'){try{renderStats()}catch(e){console.error(e)}}else if(COLS.kt==='deck'){try{renderDecks()}catch(e){console.error(e)}}else{try{renderD()}catch(e){}}
  try{dnBtnUpd()}catch(e){}
  if(window.routeSync)routeSync();
}
document.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>ktShow(b.dataset.kt));
function ktVis(){['add','col','deck','stat','acc'].forEach(k=>{const p=$('kt-'+k);if(p)p.hidden=COLS.kt!==k});document.querySelectorAll('[data-kt]').forEach(b=>b.classList.toggle('on',b.dataset.kt===COLS.kt))}
if(!['add','col','deck','stat','acc'].includes(COLS.kt))COLS.kt='add';
ktVis();
colcLoad();   // kolory kart z serwera (async; po wczytaniu odświeża Kolekcję)

// 1.70: wartość kolekcji i zmiana w ostatnich 7 dniach (z historii cen kart: lokalnej + serwera)
function colTrend(){let now=0,d=0,n=0;const cut=Date.now()-7*864e5;
  D.entries.forEach(e=>{now+=+e.price||0;let h=null;try{h=histOf(e)}catch(x){}if(!h||h.length<2)return;
    let o=null;for(const x of h){if(x[0]<=cut)o=x[1];else break}if(o==null)o=h[0][1];const last=h[h.length-1][1];
    if(isFinite(o)&&isFinite(last)&&o!==last){d+=last-o;n++}});
  return {now,d,n}}
