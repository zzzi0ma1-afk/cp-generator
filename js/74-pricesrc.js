/* ŹRÓDŁO CEN: ripperdeck.gg albo Cardmarket (oficjalny plik cen), ikona ⚙ „Ustawienia”, aktualizacja cen dodanych kart po zmianie źródła. */
// Dane Cardmarket: wbudowany stan (73-cm-data.js) + próba pobrania świeżych plików (może zablokować CORS/proxy — wtedy zostaje stan wbudowany).
const CM_BASE='https://downloads.s3.cardmarket.com/productCatalog/',CM_LIVE_KEY='cp_cm_live_v1';
// Nazwy zestawów Cardmarket (idZestawu → nazwa). Potwierdzone ze stron: 6761, 6764, 6954; pozostałe wnioskowane z danych.
const CM_EXP={6761:'Welcome to Night City — Retail',6714:'Welcome to Night City — Beta',6764:'Box Toppers — Retail',6717:'Box Toppers — Beta',6763:'Embracing Power — Retail Starter Deck',6762:'The Heist — Retail Starter Deck',6954:'Night City Showdown S1'};
const CM_NOVA=new Set([6717,6764]); // Box Toppers = Nova Rare (ikona na Cardmarket)
const MK_KEYS={rd:'cp_market_v1',cm:'cp_market_cm_v1'};
let CMD=CMS,cmLiveAt=0;
const psrc=()=>SETT.psrc==='cm'?'cm':'rd';
const psrcName=()=>psrc()==='cm'?'Cardmarket':'ripperdeck.gg';
const cmEur=t=>t[3]>0?t[3]:t[5]>0?t[5]:t[4]>0?t[4]:t[6]>0?t[6]:null; // trend → trend foil → najniższa oferta
const cmIsLow=t=>!(t[3]>0||t[5]>0); // brak trendu: cena = najniższa oferta (mało wiarygodna)
const cmLabel=id=>CM_EXP[id]||('Inny zestaw (Cardmarket #'+id+')');
function cmIndex(){if(CMD._ix)return CMD._ix;const ix={};CMD.p.forEach(t=>{const k=normS(t[0]);(ix[k]=ix[k]||[]).push(t)});return CMD._ix=ix}
// rarity wydania Cardmarket: Cardmarket jej nie podaje → bierzemy z zapisanych danych ripperdecka (ten sam zestaw, najbliższa cena); dla Retail awaryjnie rarity domyślnego wydania
let _rdm=null,_rdmT=0;
const rdMk=()=>{if(!_rdm||Date.now()-_rdmT>3000){_rdm=readJ(MK_KEYS.rd);_rdmT=Date.now()}return _rdm};
function cmRarFor(slug,set,eur){
  const rows=(rdMk()[slug]&&rdMk()[slug].l)||[],s=setId(set),cand=rows.filter(q=>setId(q[0])===s&&q[2]);
  if(cand.length){const q=cand.reduce((b,y)=>Math.abs(y[3]-eur)<Math.abs(b[3]-eur)?y:b);if(Math.abs(q[3]-eur)<=Math.max(.5,eur*.35))return q[2]}
  return s==='retail'&&RAR[slug]?RAR[slug]:'';
}
// lista „wydań” karty w formacie ripperdecka: {set,num,rar,eur}
function cmList(c){
  const arr=cmIndex()[normS(c.name)];if(!arr)throw new Error('tej karty nie ma w pliku cen Cardmarket');
  const grp={};arr.forEach(t=>(grp[t[1]]=grp[t[1]]||[]).push(t));
  const out=[];
  Object.keys(grp).forEach(k=>{const g=grp[k].sort((a,b)=>a[2]-b[2]);g.forEach((t,i)=>{const eur=cmEur(t);if(eur==null)return;
    out.push({set:cmLabel(+k),num:g.length>1?'V.'+(i+1):'',rar:CM_NOVA.has(+k)?'Nova Rare':cmRarFor(c.slug,cmLabel(+k),eur),eur,_x:+k,_id:t[2],_lo:cmIsLow(t)})})});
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
// zestaw → wspólny klucz (żeby porównać nazwy z ripperdecka i z Cardmarket)
function setId(s){s=String(s||'').replace(/^Welcome to Night City\s*—\s*/,'').toLowerCase();
  if(/box topper/.test(s))return/beta/.test(s)?'tb-beta':'tb-retail';
  if(/embracing/.test(s))return'embrace';if(/heist/.test(s))return'heist';if(/showdown/.test(s))return'showdown';
  if(/pre-?release/.test(s))return'prerelease';if(/^retail$/.test(s))return'retail';if(/^beta$/.test(s))return'beta';return s}
// które wydanie z listy pasuje do wpisu: ten sam zestaw, a przy kilku wariantach — najbliższa cena
function pickFor(l,e){
  const want=setId(e.ps?e.ps.split('|').slice(1).join('|'):'retail');
  const c=l.filter(x=>setId(x.set)===want);if(!c.length)return null;
  return c.reduce((b,x)=>Math.abs(x.eur-e.price)<Math.abs(b.eur-e.price)?x:b);
}
// do historii/plakietki: to samo wydanie, a gdy go brak na liście — pozycja o najbliższej cenie (żeby wpis nie został bez historii)
function pickForHist(l,e){const x=pickFor(l,e);if(x)return x;if(!l.length)return null;return l.reduce((b,y)=>Math.abs(y.eur-basePrice(e))<Math.abs(b.eur-basePrice(e))?y:b)}
async function repriceAll(say){
  try{pushUndo('zmiana źródła cen')}catch(e){}
  const rd=psrc()==='rd',groups={};
  D.entries.forEach(e=>{const c=cardOf(e);if(!c||(rd&&!c.slug))return;const k=c.slug||normS(c.name);(groups[k]=groups[k]||{c,es:[]}).es.push(e)});
  const gl=Object.values(groups);let ok=0,skip=D.entries.length-gl.reduce((s,g)=>s+g.es.length,0),fail=0,done=0,i=0;
  const worker=async()=>{while(i<gl.length){const g=gl[i++];
    try{const l=await getPrices(g.c);for(const e of g.es){const x=pickFor(l,e);if(x){if(e.p0==null&&Math.abs(e.price-x.eur)>=.005)e.p0=e.price;e.price=x.eur;e.ps=pkey(x);const k=rarKey(x.rar);if(k)e.rar=k;ok++}else skip++}}
    catch(er){fail+=g.es.length}
    done++;say&&say('Aktualizuję ceny… '+done+'/'+gl.length)}};
  await Promise.all([worker(),worker(),worker(),worker()]);
  if(psrc()==='cm')cmSnapAll();
  saveD();renderD();
  return{ok,skip,fail};
}
const readJ=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}};
function loadStores(to){PH=readJ(to==='cm'?HKC:HK);MK=readJ(MK_KEYS[to])}
function setSrc(to){
  try{savePH();mkSave()}catch(e){}
  SETT.psrc=to;persistSettings();loadStores(to);
  if(to==='cm'){cmLiveStart();cmFillMK();cmSnapAll()}
  try{psugClear()}catch(e){}try{renderD()}catch(e){}try{renderBest()}catch(e){}
}
// --- historia cen i The Best w trybie Cardmarket (osobne magazyny niż dla ripperdeck) ---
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
  if(psrc()!=='cm')return false;
  const seen={};let chg=false;
  D.entries.forEach(e=>{const c=cardOf(e);if(!c||!c.slug||seen[c.slug])return;seen[c.slug]=1;try{if(cmRecord(c,cmList(c)))chg=true}catch(er){}});
  if(chg)saveD();return chg;
}
function cmFillMK(){ // The Best: wszystkie karty z danych Cardmarket (lokalnie, bez pobierania stron)
  if(psrc()!=='cm')return;
  DB.forEach(c=>{
    if(!c.slug)return;let l;try{l=cmList(c)}catch(e){return}
    MK[c.slug]={t:Date.now(),l:l.filter(x=>!x._lo).map(x=>{let r=x.rar;
      return[x.set,x.num,r,x.eur]})};
  });
  MK._d=CMD.d;mkSave();
}
function cmEnsureMK(){if(psrc()==='cm'&&MK._d!==CMD.d)cmFillMK()}
function cmAfterData(){if(psrc()!=='cm')return;cmFillMK();cmSnapAll();try{renderD()}catch(e){}try{renderBest()}catch(e){}}
function openSettings(){
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox setbox',tabindex:'-1'});
  const kk=e=>{if(e.key==='Escape')close()};
  function close(){document.removeEventListener('keydown',kk);ov.remove()}
  const cb=el('input',{type:'checkbox'});cb.checked=psrc()==='cm';
  const lr=el('span',{class:'l',text:'Ripperdeck.gg'}),lc=el('span',{class:'l',text:'Cardmarket'});
  const note=el('p',{class:'hint',style:'margin:10px 0 0'});
  const dbtn=el('button',{type:'button',class:'mini',text:'↻ Odśwież ceny Cardmarket teraz'}),dnote=el('p',{class:'hint',style:'margin:8px 0 0'});
  const dupd=()=>{dnote.textContent='Stan danych Cardmarket: '+CMD.d+'. Odświeżają się też same raz dziennie (automat w repozytorium).'};
  dbtn.onclick=async()=>{
    const was=CMD.d;dbtn.disabled=true;dnote.textContent='Pobieram aktualne ceny…';
    const ok=await cmLiveStart(true);dbtn.disabled=false;
    if(!ok){dupd();dnote.textContent+=' Z przeglądarki nie udało się pobrać nowszych (Cardmarket może to blokować).';return}
    dupd();dnote.textContent=(CMD.d===was?'Dane są aktualne. ':'Pobrano nowsze ceny. ')+dnote.textContent;
    if(psrc()==='cm'&&D.entries.length&&await askConfirm('Zaktualizować też ceny dodanych kart?','Tak','Nie')){
      dbtn.disabled=true;const r=await repriceAll(x=>dnote.textContent=x);dbtn.disabled=false;
      dnote.textContent='Gotowe: zaktualizowano '+r.ok+(r.skip?', pominięto '+r.skip:'')+(r.fail?', błędy: '+r.fail:'')+'.';
    }
  };
  // kolory kart (od 1.42 tutaj; wcześniej przycisk w Kolekcji) — wczytują się same z data/card-colors.json, przycisk pobiera tylko brakujące
  const ccnt=()=>DB.filter(c=>c.slug&&COLC[c.slug]&&COLC[c.slug].length).length,ctot=()=>DB.filter(c=>c.slug).length;
  const cnote=el('p',{class:'hint',style:'margin:8px 0 0'}),cupd=()=>{cnote.textContent='Kolory kart: '+ccnt()+'/'+ctot()+'. Wczytują się same z repozytorium (automat'+(colcSrvD?', stan z '+colcSrvD:'')+'); po wyczyszczeniu pamięci przeglądarki nic nie trzeba klikać.'};
  const cbtn2=el('button',{type:'button',class:'mini',text:'↻ Pobierz brakujące kolory kart'});
  cbtn2.onclick=async()=>{cbtn2.disabled=true;cnote.textContent='Sprawdzam plik z repozytorium…';await colcLoad();
    if(ccnt()>=ctot()){cbtn2.disabled=false;cupd();return}
    await colFetchColors(cnote);cbtn2.disabled=false;const t=cnote.textContent;cupd();cnote.textContent=t+' '+cnote.textContent};
  const upd=()=>{lr.classList.toggle('on',!cb.checked);lc.classList.toggle('on',cb.checked);
    note.textContent=cb.checked?'Cardmarket: oficjalny plik cen (cena trend, dla kart foil trend foil). Stan danych: '+CMD.d+'.':'ripperdeck.gg: cena trend Cardmarket odczytana ze strony karty.'};
  cb.onchange=async()=>{
    const to=cb.checked?'cm':'rd';
    if(!D.entries.length){setSrc(to);upd();return}
    const a=await askThree('Czy aktualizować ceny dodanych kart?\n\nTak — przeliczę ceny wszystkich dodanych kart według nowego źródła.\nNie — dodane karty zostaną w obecnych cenach, nowe ceny będą z nowego źródła.','Tak','Nie','Anuluj');
    if(a==='cancel'){cb.checked=!cb.checked;upd();return}
    setSrc(to);upd();
    if(a==='yes'){
      cb.disabled=true;note.textContent='Aktualizuję ceny…';
      const r=await repriceAll(t=>note.textContent=t);
      cb.disabled=false;upd();
      note.textContent='Gotowe: zaktualizowano '+r.ok+(r.skip?', pominięto '+r.skip+' (brak odpowiednika w nowym źródle — cena bez zmian)':'')+(r.fail?', błędy: '+r.fail+' (cena bez zmian)':'')+'.';
    }
  };
  box.append(el('h3',{text:'Ustawienia',style:'margin:0 0 14px'}),
    el('p',{class:'note',style:'margin:0 0 8px',text:'Źródło cen kart'}),
    el('label',{class:'sw'},lr,cb,el('span',{class:'trk'}),lc),note,
    el('div',{class:'setdata'},el('p',{class:'note',style:'margin:16px 0 8px',text:'Dane i kopia zapasowa'}),el('div',{style:'display:flex;flex-wrap:wrap;gap:8px'},el('button',{type:'button',class:'mini',text:'⬇ Eksport wszystkiego',onclick:()=>$('exall').click()}),el('button',{type:'button',class:'mini',text:'⬆ Import wszystkiego',onclick:()=>$('imall').click()}),IS_OWNER?el('button',{type:'button',class:'mini',text:'↺ Ustawienia domyślne',onclick:()=>$('resetset').click()}):null)),   // 2.41: przeniesione ze stopki
    IS_OWNER?(()=>{   // 2.12: pobieranie cen i kolorów z zewnętrznych stron — tylko właściciel
      const go=(tab,id)=>{close();const t=document.querySelector('.tab[data-tab="'+tab+'"]');if(t)t.click();if(tab==='data')try{ktShow('add')}catch(e){}setTimeout(()=>$(id).click(),150)};
      return el('div',{class:'setown'},el('p',{class:'note',style:'margin:0 0 8px',text:'🔒 Właściciel strony — pobieranie cen'}),
        el('div',{class:'export'},el('button',{type:'button',class:'mini',text:'Pobierz ceny wszystkich kart',onclick:()=>go('best','bsall')}),
          el('button',{type:'button',class:'mini',text:'↻ Odśwież ceny rankingu',onclick:()=>go('best','bsref')}),
          el('button',{type:'button',class:'mini',text:'↻ Odśwież ceny kart w spisie',onclick:()=>go('data','drefr')})),
        el('p',{class:'hint',style:'margin:6px 0 0',text:'Postęp widać w Rynku / w Dodaj karty. Zwykli użytkownicy dostają ceny z pliku w repozytorium (automat „Ceny kart”).'}),
        el('p',{class:'note',style:'margin:18px 0 8px',text:'Dane Cardmarket'}),dbtn,dnote,
        el('p',{class:'note',style:'margin:18px 0 8px',text:'Kolory kart'}),cbtn2,cnote)})():'',
    el('div',{class:'btns',style:'margin-top:16px'},el('button',{type:'button',class:'primary',text:'Zamknij',onclick:close})));
  upd();dupd();cupd();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}
$('setbtn').onclick=openSettings;
cmLoadCache();if(psrc()==='cm'){PH=readJ(HKC);cmLiveStart();setTimeout(()=>{if(cmSnapAll())try{renderD()}catch(e){}},0)}
