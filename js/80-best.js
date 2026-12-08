/* THE BEST: ranking najdroższych wydań kart (ceny z wybranego źródła — ripperdeck.gg lub Cardmarket — zapisane w MK); filtry rarity i zestawów; „Pokaż więcej” do top 25; wykres zmiany ceny. */
const BF_KEY='cp_best_filter',mkKey=()=>MK_KEYS[psrc()];
let MK={};try{MK=JSON.parse(localStorage.getItem(mkKey())||'{}')||{}}catch(e){}
let BF={r:{},s:{},n:5};try{const j=JSON.parse(localStorage.getItem(BF_KEY)||'null');if(j)BF=Object.assign(BF,j,{n:5})}catch(e){}
const mkSave=()=>{try{localStorage.setItem(mkKey(),JSON.stringify(MK))}catch(e){}},bfSave=()=>{try{localStorage.setItem(BF_KEY,JSON.stringify({r:BF.r,s:BF.s,o:BF.o||""}))}catch(e){}};
function mkSet(slug,l){MK[slug]={t:Date.now(),l:l.map(x=>[x.set,x.num,x.rar,x.eur])};mkSave()}
const BEST_MAX=25,BEST_STEP=5;
function bestAll(){
  const out=[];
  for(const[slug,v]of Object.entries(MK)){const c=bySlug[slug];if(!c)continue;for(const[set,num,rar,eur]of v.l){if(eur==null)continue;out.push({c,slug,set,num,rar,rk:rarKey(rar)||'inne',eur})}}
  return out;
}
const bestShort=s=>s.replace(/^Welcome to Night City — /,'');
function bestItems(all){const own={};if(BF.o)D.entries.forEach(e=>{if(e.slug)own[e.slug]=1});return all.filter(x=>BF.r[x.rk]!==false&&setOn(BF.s,x.set)&&(!BF.o||(BF.o==='y')===!!own[x.slug])).sort((a,b)=>b.eur-a.eur)}
function sparkline(cv,pts){
  const W=cv.clientWidth||260,H=cv.clientHeight||80,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  x.font='12px Rajdhani,sans-serif';
  if(pts.length<2){x.fillStyle='rgba(243,236,208,.55)';x.fillText('Zbieramy ceny — wykres pojawi się po kolejnym dniu.',4,18);return}
  const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.15||Math.max(.01,hi*.1),mn=lo-pad,mx=hi+pad,t0=pts[0][0],t1=pts[pts.length-1][0]||t0+1;
  const X=t=>6+(W-12)*(t-t0)/((t1-t0)||1),Y=v=>6+(H-12)*(1-(v-mn)/(mx-mn)),up=ys[ys.length-1]>=ys[0];
  x.strokeStyle=up?'#39ff6a':'#ff3c5a';x.lineWidth=2;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1])));x.stroke();
  x.fillStyle='rgba(243,236,208,.7)';x.fillText(money(hi),W-48,12);x.fillText(money(lo),W-48,H-4);
}
function bestRow(it,i){
  const hk=it.slug+'|'+it.num+'|'+it.set,hist=shHist(it.slug,it.set,it.num,it.eur,PH[hk])||[],first=hist[0];
  const own=D.entries.filter(e=>e.slug===it.slug).length,rk=it.rk==='inne'?null:it.rk,cv=el('canvas',{class:'bsspark'});
  const open=()=>openPriceChart({name:it.c.name+' ('+bestShort(it.set)+' #'+it.num+')',slug:it.slug,ps:it.num+'|'+it.set,price:first?first[1]:it.eur,_eur:it.eur,ts:first?first[0]:Date.now()});
  const row=el('div',{class:'bsrow'},el('span',{class:'bsn',text:'#'+(i+1)}),(()=>{const th=thumb(it.c,{fetch:true,ps:it.num+'|'+it.set});th.classList.add('bsth');th.title='Kliknij, aby zobaczyć szczegóły karty';th.onclick=()=>colOpen(it.c);return th})(),
    el('div',{class:'bsi'},el('div',{class:'bst'},rk?rarIcon(rk):null,it.c.name),el('div',{class:'tl',text:bestShort(it.set)+' · #'+it.num+(it.rar?' · '+it.rar:'')}),
      el('div',{class:'bsp',text:money(it.eur)+'  ≈ '+(it.eur*rate()).toFixed(2)+' zł'}),own?el('div',{class:'tl',text:'W Twojej kolekcji: '+own+' szt.'}):(()=>{const on=typeof colWished==='function'&&colWished(it.c),b=el('button',{type:'button',class:'mini bswish'+(on?' on':''),text:on?'♥ na liście życzeń':'♡ do listy życzeń'});b.onclick=e=>{e.stopPropagation();colWishToggle(it.c);const o=colWished(it.c);b.classList.toggle('on',o);b.textContent=o?'♥ na liście życzeń':'♡ do listy życzeń';try{mobSync()}catch(x){}};return b})()),
    el('div',{class:'bsg',title:'Kliknij, aby powiększyć wykres',onclick:open},cv));
  requestAnimationFrame(()=>sparkline(cv,hist));return row;
}
let bsOpen=null;   // który dropdown jest otwarty: 'r' (rarity), 's' (zestawy) albo null
function bestFilters(all){
  const box=$('bsf');box.textContent='';
  const setAll=(items,store,v)=>{items.forEach(k=>store[k]=v);bfSave();renderBest()};
  const isOn=(store,k)=>store===BF.s?setOn(store,k):store[k]!==false;
  const chip=(k,store,kind,inner)=>{
    const on=isOn(store,k);
    return el('button',{type:'button',class:'bschip '+kind+(on?' on':''),'aria-pressed':on?'true':'false',onclick:()=>{store[k]=!on;bfSave();renderBest()}},inner);
  };
  const dd=(id,title,items,store,body)=>{
    const n=items.filter(k=>isOn(store,k)).length,open=bsOpen===id;
    const head=el('button',{type:'button',class:'bshead','aria-expanded':open?'true':'false',onclick:()=>{bsOpen=open?null:id;bestFilters(all)}},
      el('span',{text:title}),el('span',{class:'bsbadge',text:n+'/'+items.length}),el('span',{class:'bsarr',text:open?'▲':'▼'}));
    const panel=open?el('div',{class:'bspanel '+id},
      el('div',{class:'bsph'},el('span',{text:'Filtruj '+title.toLowerCase()}),
        el('span',{class:'bsphb'},
          el('button',{type:'button',class:'bsmini',text:'Wszystkie',onclick:()=>setAll(items,store,true)}),
          el('button',{type:'button',class:'bsmini',text:'Żadne',onclick:()=>setAll(items,store,false)}))),
      body):null;
    return el('div',{class:'bsdd'+(open?' open':'')},head,panel);
  };

  // --- Rarity (z naszymi ikonkami) ---
  const rItems=[...RARS.map(r=>r[0]),'inne'];
  const rBody=el('div',{class:'bsgrid'},rItems.map(k=>chip(k,BF.r,'rr',[k==='inne'?null:rarIcon(k,true),el('span',{text:k==='inne'?'inne':RARS.find(r=>r[0]===k)[1]})])));
  box.append(dd('r','Rarity',rItems,BF.r,rBody));

  // --- Zestaw / box: lewa kolumna = retail, prawa = pre-release / beta / demo / reszta ---
  const sets=[...new Set(all.map(x=>x.set))].sort((a,b)=>all.filter(x=>x.set===b).length-all.filter(x=>x.set===a).length);
  if(sets.length){
    const left=sets.filter(s=>/retail/i.test(s)),right=sets.filter(s=>!/retail/i.test(s));
    const col=(t,arr)=>el('div',{class:'bscol'},el('div',{class:'bscolh',text:t}),
      el('div',{class:'bscl'},arr.length?arr.map(s=>chip(s,BF.s,'ss',el('span',{text:bestShort(s)}))):el('span',{class:'tl',text:'—'})));
    const sBody=el('div',{class:'bscols'},col('Retail',left),col('Pre-release / Beta / Demo',right));
    box.append(dd('s','Zestaw / box',sets,BF.s,sBody));
  }
  {const seg=el('div',{class:'seg bsown',role:'group','aria-label':'Posiadanie'});   // 1.97: Wszystkie / Mam / Nie mam
   [['','Wszystkie'],['y','Mam'],['n','Nie mam']].forEach(([v,t])=>{const b=el('button',{type:'button',class:(BF.o||'')===v?'on':'',text:t});b.onclick=()=>{BF.o=v;bfSave();renderBest()};seg.append(b)});
   box.append(seg)}
}
// zamykanie dropdownów: klik poza nimi albo Escape (composedPath, bo klikany kafelek bywa już odpięty po przerysowaniu)
document.addEventListener('click',e=>{
  if(!bsOpen)return;
  if((e.composedPath?e.composedPath():[]).some(n=>n.classList&&n.classList.contains('bsdd')))return;
  bsOpen=null;if($('bsf')&&$('bsf').firstChild)renderBest();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bsOpen){bsOpen=null;renderBest()}});
function renderBest(){
  if(typeof shStatus==='function')shStatus();
  if(typeof cmEnsureMK==='function')cmEnsureMK();{const s=$('bssrc');if(s)s.textContent=psrcName()}
  const all=bestAll(),items=bestItems(all),list=$('bslist');list.textContent='';bestFilters(all);
  if(!Object.keys(MK).length){list.append(el('p',{class:'tl',text:mkSrvD?'Brak cen kart. Kliknij „Pobierz ceny wszystkich kart”.':'Wczytuję ceny kart z serwera… (jeśli się nie pojawią, kliknij „Pobierz ceny wszystkich kart”)'}));$('bsmore').style.display='none';return}
  const n=Math.min(BF.n,BEST_MAX,items.length);
  if(n){const bx=el('div',{class:'bsbox'});for(let g=0;g<n;g+=BEST_STEP){const grp=el('div',{class:'bsgrp'});items.slice(g,Math.min(g+BEST_STEP,n)).forEach((it,j)=>grp.append(bestRow(it,g+j)));bx.append(grp)}list.append(bx)}
  try{const mv=bestMovers(items);if(mv)list.append(mv)}catch(e){console.error(e)}
  if(!items.length)list.append(el('p',{class:'tl',text:'Żadna karta nie pasuje do filtrów.'}));
  const more=$('bsmore');more.style.display=(n<items.length&&n<BEST_MAX)?'':'none';more.textContent='Pokaż więcej ('+n+'/'+Math.min(BEST_MAX,items.length)+')';
}
async function bestFetch(cards,label){
  if(psrc()==='cm'){await cmLiveStart(true);cmFillMK();cmSnapAll();$('bsmsg').textContent=label+': gotowe (Cardmarket, stan z '+CMD.d+')';renderBest();return}
  const msg=$('bsmsg');let i=0,done=0,ok=0;msg.textContent=label+'… 0/'+cards.length;
  const w=async()=>{while(i<cards.length){const c=cards[i++];try{await refreshCard(c);ok++}catch(e){}msg.textContent=label+'… '+(++done)+'/'+cards.length}};
  await Promise.all([w(),w(),w()]);msg.textContent=label+': gotowe ('+ok+'/'+cards.length+')'+(ok<cards.length?' — część stron nie odpowiedziała, spróbuj ponownie.':'');renderBest();
}
$('bsall').onclick=()=>bestFetch(DB.filter(c=>c.slug),'Pobieram ceny wszystkich kart');
$('bsref').onclick=()=>{
  const items=bestItems(bestAll()),n=Math.max(BF.n,BEST_STEP),slugs=[...new Set(items.slice(0,n).map(x=>x.slug))];
  if(!slugs.length){$('bsmsg').textContent='Najpierw pobierz ceny wszystkich kart.';return}
  bestFetch(slugs.map(s=>bySlug[s]),'Odświeżam ceny');
};
$('bsmore').onclick=()=>{BF.n=Math.min(BEST_MAX,BF.n+BEST_STEP);renderBest()};
// --- 1.44: ceny The Best (tryb ripperdeck.gg) z serwera: data/market-rd.json zapisuje automat raz dziennie (tools/update_market.py),
// więc ranking jest od razu, także po wyczyszczeniu pamięci przeglądarki; przyciski „Pobierz/Odśwież” zostają do ręcznego odświeżenia.
// Lokalne dane nowsze niż plik (ręczne odświeżenie) nie są nadpisywane. Plik zasila też rarity w trybie Cardmarket (rdMk).
var mkSrvD='';   // var: renderBest może go czytać zanim ta linia się wykona
async function mkSrvLoad(){
  if(location.protocol==='file:')return false;
  let j;try{const r=await fetch('data/market-rd.json?v='+APP_VER+'&h='+Math.floor(Date.now()/36e5),{cache:'no-cache'});if(!r.ok)return false;j=await r.json()}catch(e){return false}
  if(!j||!j.m||!j.d)return false;
  const T=Date.parse(j.d+'T06:00:00Z')||Date.now(),rd=psrc()==='rd',store=rd?MK:(()=>{try{return JSON.parse(localStorage.getItem(MK_KEYS.rd)||'{}')||{}}catch(e){return{}}})();
  let n=0;
  for(const[slug,l]of Object.entries(j.m)){
    if(!bySlug[slug]||!Array.isArray(l)||!l.length)continue;
    const cur=store[slug];if(cur&&cur.t>=T)continue;
    store[slug]={t:T,l};n++;
    const ll=l.map(x=>({set:x[0],num:x[1],rar:x[2],eur:x[3]}));
    try{numIdxAdd(slug,ll)}catch(e){}
    {const d=pickDefaultPrinting(ll),k=d&&rarKey(d.rar);if(k)setRar(slug,k)}
  }
  mkSrvD=j.d;
  if(n){if(rd)mkSave();else{try{localStorage.setItem(MK_KEYS.rd,JSON.stringify(store))}catch(e){}if(typeof _rdm!=='undefined')_rdm=null;try{cmFillMK()}catch(e){}}}   // tryb Cardmarket: rarity z nowych danych ripperdeck
  try{renderBest()}catch(e){}
  return true;
}
mkSrvLoad();

// 2.06: „Ruchy cen — 7 dni”: karty (z bieżących filtrów, od €0.50), które najbardziej podrożały / potaniały; klik = szczegóły karty
function bestMovers(items){
  const cut=Date.now()-7*864e5,res=[];
  items.forEach(it=>{if(it.eur<.5)return;const h=shHist(it.slug,it.set,it.num,it.eur,PH[it.slug+'|'+it.num+'|'+it.set])||[];if(h.length<2)return;
    let o=null;for(const x of h){if(x[0]<=cut)o=x[1];else break}if(o==null)o=h[0][1];const l=h[h.length-1][1];if(!(o>0)||o===l)return;res.push({it,o,l,pc:(l-o)/o*100})});
  if(!res.length)return null;
  const up=res.filter(x=>x.pc>0).sort((a,b)=>b.pc-a.pc).slice(0,3),dn=res.filter(x=>x.pc<0).sort((a,b)=>a.pc-b.pc).slice(0,3);
  const row=x=>{const r=el('div',{class:'strow stmrow',role:'button',tabindex:'0'},el('span',{text:x.it.c.name}),el('span',{class:'tl',text:money(x.o)+' → '+money(x.l)}),el('b',{class:x.pc>0?'pos':'neg',text:(x.pc>0?'▲ +':'▼ −')+Math.abs(x.pc).toFixed(0)+'%'}));r.onclick=()=>colOpen(x.it.c);return r};
  return el('div',{class:'stcard bsmov'},el('div',{class:'stct',text:'Ruchy cen — 7 dni'}),el('div',{class:'tl',text:'Karty z bieżących filtrów (od €0.50), wg historii cen z serwera.'}),
    up.length?el('div',{class:'stsub',text:'Najbardziej podrożały'}):null,...up.map(row),dn.length?el('div',{class:'stsub',text:'Najbardziej potaniały'}):null,...dn.map(row))}
