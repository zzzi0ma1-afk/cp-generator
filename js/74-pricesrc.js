/* CENY CARDMARKET (oficjalny plik cen) - jedyne źródło cen od 2.42; numery i rzadkości wydań z data/printings.json; ikona ⚙ „Ustawienia”. */
// Dane Cardmarket: wbudowany stan (73-cm-data.js) + próba pobrania świeżych plików (może zablokować CORS/proxy - wtedy zostaje stan wbudowany).
const CM_BASE='https://downloads.s3.cardmarket.com/productCatalog/',CM_LIVE_KEY='cp_cm_live_v1';
// Nazwy zestawów Cardmarket (idZestawu → nazwa). Potwierdzone ze stron: 6761, 6764, 6954; pozostałe wnioskowane z danych.
const CM_EXP={6761:'Welcome to Night City — Retail',6714:'Welcome to Night City — Beta',6764:'Box Toppers — Retail',6717:'Box Toppers — Beta',6763:'Embracing Power — Retail Starter Deck',6762:'The Heist — Retail Starter Deck',6715:'The Heist — Beta Starter Deck',6716:'Embracing Power — Beta Starter Deck',6718:'Pre-Release Beta',6719:'Set 1 Promos',6720:'Merc Demo Deck',6721:'Arasaka Demo Deck',6954:'Night City Showdown S1'};
const CM_NOVA=new Set([6717,6764]); // Box Toppers = Nova Rare (ikona na Cardmarket)
const MK_KEY='cp_market_cm_v1';
['cp_market_v1','cp_price_cache_v1','cp_price_hist_v1'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});   // 2.42: stare ceny ripperdeck
let CMD=CMS,cmLiveAt=0;
const cmEur=t=>t[5]>0?t[5]:t[3]>0?t[3]:t[4]>0?t[4]:t[6]>0?t[6]:null; // trend foil (karty z oboma cenami są w praktyce tylko foil) → trend → najniższa oferta
const cmIsLow=t=>!(t[3]>0||t[5]>0); // brak trendu: cena = najniższa oferta (mało wiarygodna)
const cmLabel=id=>CM_EXP[id]||('Inny zestaw (Cardmarket #'+id+')');
function cmIndex(){if(CMD._ix)return CMD._ix;const ix={};CMD.p.forEach(t=>{const k=normS(t[0]).replace('tetratonic','tetratronic');(ix[k]=ix[k]||[]).push(t)});return CMD._ix=ix}
// wydania kart (zestaw, numer, rzadkość) - Cardmarket ich nie podaje. Kolejność idProduktu = kolejność numerów (sprawdzone na wszystkich kartach), więc parujemy po kolei.
const PRN_KEY='cp_prn_v1';let PRN={};try{PRN=(JSON.parse(localStorage.getItem(PRN_KEY)||'null')||{}).m||{}}catch(e){}
const prnOf=(slug,set)=>(PRN[slug]||[]).filter(q=>setId(q[0])===setId(set));
async function prnLoad(){
  if(location.protocol==='file:')return false;
  try{const r=await fetch('data/printings.json?v='+APP_VER+'&h='+Math.floor(Date.now()/36e5),{cache:'no-cache'});if(!r.ok)return false;const j=await r.json();if(!j||!j.m)return false;
    const ch=JSON.stringify(j.m)!==JSON.stringify(PRN);PRN=j.m;try{localStorage.setItem(PRN_KEY,JSON.stringify(j))}catch(e){}
    await appReady();prnApply(ch)}catch(e){return false}
  return true;
}
const appReady=async()=>{while(!window.__ready)await new Promise(r=>setTimeout(r,50))};
function prnApply(ch){
  for(const[slug,l]of Object.entries(PRN)){if(!bySlug[slug])continue;const ll=l.map(x=>({set:x[0],num:x[1],rar:x[2]}));numIdxAdd(slug,ll);const d=pickDefaultPrinting(ll),k=d&&rarKey(d.rar);if(k)setRar(slug,k)}
  // dawne wpisy z wydaniem Cardmarket bez numeru („V.2|zestaw”) dostają prawdziwy numer
  let n=0;D.entries.forEach(e=>{if(!e.slug||!e.ps)return;let[a,...b]=String(e.ps).split('|');let st=b.join('|');const old=st.match(/^Inny zestaw \(Cardmarket #(\d+)\)/);if(old&&CM_EXP[old[1]])st=CM_EXP[old[1]];
    const v=a.match(/^V\.(\d+)$/);if(a&&!v&&!old)return;const l=prnOf(e.slug,st),q=v?l[v[1]-1]:a?{1:a}:l.length===1?l[0]:null;if(!q)return;const ps=q[1]+'|'+st;if(ps!==e.ps){e.ps=ps;n++;const k=rarKey(q[2]);if(k&&!e.rar)e.rar=k}});
  if(n)saveD();
  if(ch||MK._d!==CMD.d){cmFillMK();try{renderD()}catch(e){}try{renderBest()}catch(e){}}
}
// lista wydań karty: {set,num,rar,eur}
function cmList(c){
  const arr=cmIndex()[normS(c.name)];if(!arr)throw new Error('tej karty nie ma w pliku cen Cardmarket');
  const grp={};arr.forEach(t=>(grp[t[1]]=grp[t[1]]||[]).push(t));
  const out=[];
  Object.keys(grp).forEach(k=>{const g=grp[k].sort((a,b)=>a[2]-b[2]),pl=prnOf(c.slug,cmLabel(+k)),pk=pl.length===g.length?pl:null;g.forEach((t,i)=>{const eur=cmEur(t);if(eur==null)return;const q=pk&&pk[i];
    out.push({set:cmLabel(+k),num:q?q[1]:g.length>1?'V.'+(i+1):'',rar:CM_NOVA.has(+k)?'Nova Rare':q?q[2]:+k===6761&&g.length===1&&RAR[c.slug]?RAR[c.slug]:'',eur,_x:+k,_id:t[2],_lo:cmIsLow(t)})})});
  if(!out.length)throw new Error('Cardmarket nie ma jeszcze ceny tej karty (brak ofert)');
  const known=new Set(Object.values(CM_EXP));
  const w=x=>/Welcome to Night City — Retail$/.test(x.set)?0:/Welcome to Night City — Beta$/.test(x.set)?1:x.set==='Box Toppers — Retail'?2:/Retail/.test(x.set)?3:known.has(x.set)?4:5;
  return out.sort((a,b)=>w(a)-w(b)||a._x-b._x||a._id-b._id);
}
// próba pobrania świeżych plików Cardmarket (w tle; błąd = zostają dane dotychczasowe)
function cmLoadCache(){try{const c=JSON.parse(localStorage.getItem(CM_LIVE_KEY)||'null');if(c&&c.p&&c.p.length>100&&c.d>=CMS.d){CMD={d:c.d,p:c.p};cmLiveAt=c.t||0}}catch(e){}}
async function cmLiveStart(force){
  if(!force&&Date.now()-cmLiveAt<6*3600e3)return false;
  cmLiveAt=Date.now();
  try{
    const[a,b]=await Promise.all([fetchHtml(CM_BASE+'priceGuide/price_guide_23.json'),fetchHtml(CM_BASE+'productList/products_singles_23.json')]);
    const pg=JSON.parse(a),pr=JSON.parse(b),G={};pg.priceGuides.forEach(r=>G[r.idProduct]=r);
    const p=pr.products.map(x=>{const g=G[x.idProduct]||{},n=k=>Math.round((g[k]||0)*100)/100;return[x.name,x.idExpansion,x.idProduct,n('trend'),n('low'),n('trend-foil'),n('low-foil')]});
    if(p.length<100)return false;
    CMD={d:String(pg.createdAt||'').slice(0,10)||CMS.d,p};
    try{localStorage.setItem(CM_LIVE_KEY,JSON.stringify({t:Date.now(),d:CMD.d,p}))}catch(e){}
    cmAfterData();return true;
  }catch(e){return false}
}
// zestaw → wspólny klucz
function setId(s){s=String(s||'').replace(/^Welcome to Night City\s*-\s*/,'').toLowerCase();
  if(/box topper/.test(s))return/beta/.test(s)?'tb-beta':'tb-retail';
  if(/embracing/.test(s))return/beta/.test(s)?'embrace-beta':'embrace';if(/heist/.test(s))return/beta/.test(s)?'heist-beta':'heist';if(/showdown/.test(s))return'showdown';
  if(/pre-?release/.test(s))return'prerelease';if(/^retail$/.test(s))return'retail';if(/^beta$/.test(s))return'beta';return s}
// które wydanie z listy pasuje do wpisu: ten sam zestaw, a przy kilku wariantach - najbliższa cena
function pickFor(l,e){
  const want=setId(e.ps?e.ps.split('|').slice(1).join('|'):'retail');
  const c=l.filter(x=>setId(x.set)===want);if(!c.length)return null;
  const nm=e.ps&&e.ps.split('|')[0],ex=nm&&c.find(x=>x.num===nm);if(ex)return ex;
  return c.reduce((b,x)=>Math.abs(x.eur-e.price)<Math.abs(b.eur-e.price)?x:b);
}
// do historii/plakietki: to samo wydanie, a gdy go brak na liście - pozycja o najbliższej cenie (żeby wpis nie został bez historii)
function pickForHist(l,e){const x=pickFor(l,e);if(x)return x;if(!l.length)return null;return l.reduce((b,y)=>Math.abs(y.eur-basePrice(e))<Math.abs(b.eur-basePrice(e))?y:b)}
async function repriceAll(){   // przelicza ceny dodanych kart wg aktualnych danych Cardmarket (cena z dnia dodania zostaje w p0)
  try{pushUndo('odświeżenie cen')}catch(e){}
  let ok=0,skip=0;D.entries.forEach(e=>{const c=cardOf(e);let x=null;try{x=c&&c.slug&&pickFor(cmList(c),e)}catch(er){}
    if(!x){skip++;return}if(e.p0==null&&Math.abs(e.price-x.eur)>=.005)e.p0=e.price;e.price=x.eur;e.ps=pkey(x);const k=rarKey(x.rar);if(k)e.rar=k;ok++});
  cmSnapAll();saveD();renderD();return{ok,skip};
}
const readJ=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}};
// --- historia cen i The Best ---
function phPut(k,eur){const a=PH[k]=PH[k]||[],last=a[a.length-1],now=Date.now();if(!last||last[1]!==eur||now-last[0]>12*3600e3){a.push([now,eur]);if(a.length>120)a.splice(0,a.length-120)}}
function cmRecord(c,l){
  if(!c.slug)return;
  l.forEach(x=>phPut(c.slug+'|'+pkey(x),x.eur));
  const d=pickDefaultPrinting(l);if(d)phPut(c.slug+'|def',d.eur);
  let chg=false;
  D.entries.forEach(e=>{if(e.slug===c.slug){const x=pickFor(l,e),y=x||pickForHist(l,e);if(y)phPut(hkey(e),y.eur);if(x&&!e.rar){const k=rarKey(x.rar);if(k){e.rar=k;chg=true}}}});
  savePH();return chg;
}
function cmSnapAll(){ // aktualna cena każdej dodanej karty trafia do historii (wykres, plakietka „stara → obecna”)
  const seen={};let chg=false;
  D.entries.forEach(e=>{const c=cardOf(e);if(!c||!c.slug||seen[c.slug])return;seen[c.slug]=1;try{if(cmRecord(c,cmList(c)))chg=true}catch(er){}});
  if(chg)saveD();return chg;
}
function cmFillMK(){ // The Best: wszystkie karty z danych Cardmarket (lokalnie, bez pobierania stron)
  DB.forEach(c=>{
    if(!c.slug)return;let l;try{l=cmList(c)}catch(e){return}
    MK[c.slug]={t:Date.now(),l:l.filter(x=>!x._lo).map(x=>{let r=x.rar;
      return[x.set,x.num,r,x.eur]})};
  });
  MK._d=CMD.d;mkSave();
}
function cmEnsureMK(){if(MK._d!==CMD.d)cmFillMK()}
function cmAfterData(){cmFillMK();cmSnapAll();try{renderD()}catch(e){}try{renderBest()}catch(e){}}
function openSettings(){
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox setbox',tabindex:'-1'});
  const kk=e=>{if(e.key==='Escape')close()};
  function close(){document.removeEventListener('keydown',kk);ov.remove()}
  const dbtn=el('button',{type:'button',class:'mini',text:'↻ Odśwież ceny Cardmarket teraz'}),dnote=el('p',{class:'hint',style:'margin:8px 0 0'});
  const dupd=()=>{dnote.textContent='Stan danych Cardmarket: '+CMD.d+'. Odświeżają się też same raz dziennie (automat w repozytorium).'};
  dbtn.onclick=async()=>{
    const was=CMD.d;dbtn.disabled=true;dnote.textContent='Pobieram aktualne ceny…';
    const ok=await cmLiveStart(true);dbtn.disabled=false;
    if(!ok){dupd();dnote.textContent+=' Z przeglądarki nie udało się pobrać nowszych (Cardmarket może to blokować).';return}
    dupd();dnote.textContent=(CMD.d===was?'Dane są aktualne. ':'Pobrano nowsze ceny. ')+dnote.textContent;
    if(D.entries.length&&await askConfirm('Zaktualizować też ceny dodanych kart?','Tak','Nie')){
      dbtn.disabled=true;const r=await repriceAll();dbtn.disabled=false;
      dnote.textContent='Gotowe: zaktualizowano '+r.ok+(r.skip?', pominięto '+r.skip:'')+'.';
    }
  };
  // kolory kart (od 1.42 tutaj; wcześniej przycisk w Kolekcji) - wczytują się same z data/card-colors.json, przycisk pobiera tylko brakujące
  const ccnt=()=>DB.filter(c=>c.slug&&COLC[c.slug]&&COLC[c.slug].length).length,ctot=()=>DB.filter(c=>c.slug).length;
  const cnote=el('p',{class:'hint',style:'margin:8px 0 0'}),cupd=()=>{cnote.textContent='Kolory kart: '+ccnt()+'/'+ctot()+'. Wczytują się same z repozytorium (automat'+(colcSrvD?', stan z '+colcSrvD:'')+'); po wyczyszczeniu pamięci przeglądarki nic nie trzeba klikać.'};
  const cbtn2=el('button',{type:'button',class:'mini',text:'↻ Pobierz brakujące kolory kart'});
  cbtn2.onclick=async()=>{cbtn2.disabled=true;cnote.textContent='Sprawdzam plik z repozytorium…';await colcLoad();
    if(ccnt()>=ctot()){cbtn2.disabled=false;cupd();return}
    await colFetchColors(cnote);cbtn2.disabled=false;const t=cnote.textContent;cupd();cnote.textContent=t+' '+cnote.textContent};
  const nnote=el('p',{class:'hint',style:'margin:8px 0 0'}),nupd=()=>{nnote.textContent='Kurs NBP: 1 € = '+rate().toFixed(4)+' zł'+(NBP.d?' (tabela z '+NBP.d+')':'')+'. Odświeża się sam raz dziennie.'};
  const nbtn=el('button',{type:'button',class:'mini',text:'↻ Odśwież kurs NBP teraz',onclick:async()=>{nbtn.disabled=true;const ok=await nbpLoad(true);nbtn.disabled=false;nupd();if(!ok)nnote.textContent+=' Nie udało się połączyć z NBP.'}});
  box.append(el('h3',{text:'Ustawienia',style:'margin:0 0 14px'}),
    el('div',{class:'setdata'},el('p',{class:'note',style:'margin:16px 0 8px',text:'Dane i kopia zapasowa'}),el('div',{style:'display:flex;flex-wrap:wrap;gap:8px'},el('button',{type:'button',class:'mini',text:'⬇ Eksport wszystkiego',onclick:()=>$('exall').click()}),el('button',{type:'button',class:'mini',text:'⬆ Import wszystkiego',onclick:()=>$('imall').click()}),IS_OWNER?el('button',{type:'button',class:'mini',text:'↺ Ustawienia domyślne',onclick:()=>$('resetset').click()}):null)),   // 2.41: przeniesione ze stopki
    IS_OWNER?(()=>{   // 2.12: pobieranie cen i kolorów z zewnętrznych stron - tylko właściciel
      return el('div',{class:'setown'},el('p',{class:'note',style:'margin:0 0 8px',text:'🔒 Właściciel strony'}),
        el('p',{class:'note',style:'margin:18px 0 8px',text:'Dane Cardmarket'}),dbtn,dnote,
        el('p',{class:'note',style:'margin:18px 0 8px',text:'Kurs euro'}),nbtn,nnote,
        el('p',{class:'note',style:'margin:18px 0 8px',text:'Kolory kart'}),cbtn2,cnote)})():'',
    el('div',{class:'btns',style:'margin-top:16px'},el('button',{type:'button',class:'primary',text:'Zamknij',onclick:close})));
  dupd();cupd();nupd();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}
$('setbtn').onclick=openSettings;
cmLoadCache();setTimeout(()=>{if(cmSnapAll())try{renderD()}catch(e){}},0);
const prnReady=prnLoad().catch(()=>false);
// stopka: z którego dnia są ceny
const fcmd=()=>{const s=$('fcmd'),m=CMD&&String(CMD.d||'').match(/(\d{4})-(\d\d)-(\d\d)/);if(s&&m)s.textContent=' (z '+m[3]+'.'+m[2]+'.'+m[1]+')'};fcmd();
