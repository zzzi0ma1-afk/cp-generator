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
// lista „wydań” karty w formacie ripperdecka: {set,num,rar,eur}
function cmList(c){
  const arr=cmIndex()[normS(c.name)];if(!arr)throw new Error('tej karty nie ma w pliku cen Cardmarket');
  const grp={};arr.forEach(t=>(grp[t[1]]=grp[t[1]]||[]).push(t));
  const out=[];
  Object.keys(grp).forEach(k=>{const g=grp[k].sort((a,b)=>a[2]-b[2]);g.forEach((t,i)=>{const eur=cmEur(t);if(eur==null)return;
    out.push({set:cmLabel(+k),num:g.length>1?'V.'+(i+1):'',rar:CM_NOVA.has(+k)?'Nova Rare':'',eur,_x:+k,_id:t[2],_lo:cmIsLow(t)})})});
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
async function repriceAll(say){
  try{pushUndo('zmiana źródła cen')}catch(e){}
  const rd=psrc()==='rd',groups={};
  D.entries.forEach(e=>{const c=cardOf(e);if(!c||(rd&&!c.slug))return;const k=c.slug||normS(c.name);(groups[k]=groups[k]||{c,es:[]}).es.push(e)});
  const gl=Object.values(groups);let ok=0,skip=D.entries.length-gl.reduce((s,g)=>s+g.es.length,0),fail=0,done=0,i=0;
  const worker=async()=>{while(i<gl.length){const g=gl[i++];
    try{const l=await getPrices(g.c);for(const e of g.es){const x=pickFor(l,e);if(x){e.price=x.eur;e.ps=pkey(x);const k=rarKey(x.rar);if(k)e.rar=k;ok++}else skip++}}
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
  D.entries.forEach(e=>{if(e.slug===c.slug){const x=pickFor(l,e);if(x)phPut(hkey(e),x.eur)}});
  savePH();
}
function cmSnapAll(){ // aktualna cena każdej dodanej karty trafia do historii (wykres, plakietka „stara → obecna”)
  if(psrc()!=='cm')return;
  const seen={};
  D.entries.forEach(e=>{const c=cardOf(e);if(!c||!c.slug||seen[c.slug])return;seen[c.slug]=1;try{cmRecord(c,cmList(c))}catch(er){}});
}
function cmFillMK(){ // The Best: wszystkie karty z danych Cardmarket (lokalnie, bez pobierania stron)
  if(psrc()!=='cm')return;
  const rdm=readJ(MK_KEYS.rd);
  DB.forEach(c=>{
    if(!c.slug)return;let l;try{l=cmList(c)}catch(e){return}
    const rows=(rdm[c.slug]&&rdm[c.slug].l)||[];
    MK[c.slug]={t:Date.now(),l:l.filter(x=>!x._lo).map(x=>{let r=x.rar;
      if(!r){const s=setId(x.set),cand=rows.filter(q=>setId(q[0])===s&&q[2]);
        if(cand.length){const q=cand.reduce((b,y)=>Math.abs(y[3]-x.eur)<Math.abs(b[3]-x.eur)?y:b);if(Math.abs(q[3]-x.eur)<=Math.max(.5,x.eur*.35))r=q[2]}}
      return[x.set,x.num,r,x.eur]})};
  });
  MK._d=CMD.d;mkSave();
}
function cmEnsureMK(){if(psrc()==='cm'&&MK._d!==CMD.d)cmFillMK()}
function cmAfterData(){if(psrc()!=='cm')return;cmFillMK();cmSnapAll();try{renderD()}catch(e){}try{renderBest()}catch(e){}}
// --- tryb debug: ceny z obu źródeł naraz ---
const nearestBy=(arr,get,set,price)=>{const w=setId(set),c=arr.filter(r=>setId(get(r).set)===w);return c.length?c.reduce((b,x)=>Math.abs(get(x).eur-price)<Math.abs(get(b).eur-price)?x:b):null};
const rdRows=slug=>((psrc()==='rd'?MK[slug]:readJ(MK_KEYS.rd)[slug])||{}).l||[];
function otherEur(c,set,price){ // cena z DRUGIEGO źródła dla tego samego zestawu → {name,eur}|null
  if(psrc()==='cm'){const r=nearestBy(rdRows(c.slug),q=>({set:q[0],eur:q[3]}),set,price);return r?{name:'ripperdeck',eur:r[3]}:null}
  try{const x=nearestBy(cmList(c),q=>q,set,price);return x?{name:'Cardmarket',eur:x.eur}:null}catch(e){return null}
}
function dbgLine(e){
  if(!SETT.dbg)return null;const c=cardOf(e);if(!c)return null;
  const set=e.ps?e.ps.split('|').slice(1).join('|'):'retail',o=otherEur(c,set,e.price);
  return el('div',{class:'tl dbgline',text:'DEBUG · '+psrcName()+': '+money(e.price)+' · '+(psrc()==='cm'?'ripperdeck':'Cardmarket')+': '+(o?money(o.eur):'brak')});
}
function dbgBest(it){
  if(!SETT.dbg)return null;const o=otherEur(it.c,it.set,it.eur);
  return el('div',{class:'tl dbgline',text:'DEBUG · '+(o?o.name+': '+money(o.eur):(psrc()==='cm'?'ripperdeck: brak (nie pobrano)':'Cardmarket: brak'))});
}
async function psugDebug(c,tok){
  if(!SETT.dbg||!c||!c.slug&&psrc()==='rd')return;
  const o=psrc()==='cm'?'rd':'cm',box=el('div',{class:'psugdbg'},el('span',{class:'tl',text:'DEBUG · '+(o==='cm'?'Cardmarket (plik cen)':'ripperdeck.gg')+':'}));
  psug.append(box);
  try{const l2=await getPrices(c,o);if(tok!==psugTok)return;
    l2.slice(0,12).forEach(x=>{const b=el('button',{class:'mini pchip',type:'button',text:chipLabel(x),title:'Użyj tej ceny (z drugiego źródła)'});
      b.onclick=()=>{const pr=$('dprice');pr.value=x.eur.toFixed(2);curPs=pkey(x);curRar=rarKey(x.rar);psug.querySelectorAll('.pchip.on').forEach(k=>k.classList.remove('on'));pr.focus();pr.select()};box.append(b)})}
  catch(e2){if(tok===psugTok)box.append(el('span',{class:'tl',text:'nie udało się pobrać: '+(e2&&e2.message||e2)}))}
}
function openSettings(){
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox setbox',tabindex:'-1'});
  const kk=e=>{if(e.key==='Escape')close()};
  function close(){document.removeEventListener('keydown',kk);ov.remove()}
  const cb=el('input',{type:'checkbox'});cb.checked=psrc()==='cm';
  const lr=el('span',{class:'l',text:'Ripperdeck.gg'}),lc=el('span',{class:'l',text:'Cardmarket'});
  const note=el('p',{class:'hint',style:'margin:10px 0 0'});
  const dcb=el('input',{type:'checkbox'});dcb.checked=!!SETT.dbg;
  dcb.onchange=()=>{SETT.dbg=dcb.checked;persistSettings();try{renderD()}catch(e){}try{renderBest()}catch(e){}};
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
    el('p',{class:'note',style:'margin:18px 0 8px',text:'Dane Cardmarket'}),dbtn,dnote,
    el('p',{class:'note',style:'margin:18px 0 8px',text:'Diagnostyka'}),
    el('label',{class:'dbgopt'},dcb,el('span',{text:'Tryb debug: pokazuj ceny z obu źródeł naraz'})),
    el('p',{class:'hint',style:'margin:6px 0 0',text:'Przy dodawaniu karty, na liście kart i w The Best pojawi się dodatkowa linia z ceną z drugiego źródła.'}),
    el('div',{class:'btns',style:'margin-top:16px'},el('button',{type:'button',class:'primary',text:'Zamknij',onclick:close})));
  upd();dupd();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}
$('setbtn').onclick=openSettings;
cmLoadCache();if(psrc()==='cm'){PH=readJ(HKC);cmLiveStart();setTimeout(cmSnapAll,0)}
