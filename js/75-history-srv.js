/* HISTORIA CEN Z SERWERA (od 1.40): plik data/price-history.json dopisywany codziennie przez GitHub Actions (.github/workflows/prices.yml, tools/update_history.py).
   Dzięki temu wykresy cen wszystkich kart istnieją niezależnie od przeglądarki (czyszczenie cache nic nie kasuje).
   Klucz serii = idProduktu Cardmarket; wydanie karty (zestaw+numer) → idProduktu dobiera shPid przez cmList. Lokalna historia (PH) uzupełnia tylko to, czego serwer jeszcze nie ma. */
const SH_KEY='cp_srv_hist_v1';
let SH=null;   // {d:'RRRR-MM-DD' (ostatnie sprawdzenie), p:{idProduktu:[[dzień od 1970, €],…]}}
try{const c=JSON.parse(localStorage.getItem(SH_KEY)||'null');if(c&&c.p)SH=c}catch(e){}   // kopia na wypadek braku sieci / otwarcia z dysku
const shCache=new Map(),shMs=n=>n*864e5+12*36e5;
async function shLoad(){
  let ok=false;
  if(location.protocol==='file:'){shStatus();return false}   // otwarcie z dysku: fetch plików jest zablokowany - zostaje kopia z localStorage
  try{
    const r=await fetch('data/price-history.json?v='+APP_VER+'&h='+Math.floor(Date.now()/36e5),{cache:'no-cache'});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();if(!j||!j.p)throw new Error('zły format');
    SH=j;shCache.clear();ok=true;try{localStorage.setItem(SH_KEY,JSON.stringify(j))}catch(e){}
  }catch(e){}
  shStatus();
  if(ok){try{if(active==='home')renderHome()}catch(e){}try{renderBest()}catch(e){}try{renderD()}catch(e){}}
  return ok;
}
function shStatus(){
  const s=$('bshist');if(!s)return;
  if(!SH||!SH.p){s.textContent='Historia z serwera: brak pliku data/price-history.json (uruchom automat Actions - patrz README).';return}
  let d0=1e9;Object.values(SH.p).forEach(a=>{if(a.length&&a[0][0]<d0)d0=a[0][0]});
  s.textContent='Historia z serwera: '+Object.keys(SH.p).length+' produktów, zbierana od '+new Date(shMs(d0)).toLocaleDateString('pl-PL')+', ostatnie sprawdzenie '+new Date(SH.d+'T12:00:00Z').toLocaleDateString('pl-PL')+'.';
}
// wydanie karty (zestaw, numer, cena orientacyjna) → idProduktu Cardmarket
function shPid(slug,set,num,eur){
  const c=bySlug[slug];if(!c)return null;
  let l;try{l=cmList(c)}catch(e){return null}
  let cand=(!set||set==='cena główna')?l:l.filter(x=>setId(x.set)===setId(set));
  if(!cand.length)return null;
  const ex=cand.filter(x=>x.num===num);if(ex.length===1)return ex[0]._id;
  const pool=ex.length?ex:cand;
  return pool.reduce((b,x)=>Math.abs(x.eur-eur)<Math.abs(b.eur-eur)?x:b)._id;
}
// seria z serwera: [[ms, €],…], przedłużona do daty ostatniego sprawdzenia (cena bez zmian = linia pozioma)
function shSeries(pid){
  const a=SH&&SH.p&&SH.p[pid];if(!a||!a.length)return null;
  const out=a.map(([d,v])=>[shMs(d),v]),end=SH.d?Date.parse(SH.d+'T12:00:00Z'):0;
  if(end>out[out.length-1][0]+36e5)out.push([end,out[out.length-1][1]]);
  return out;
}
// historia wydania = lokalna sprzed początku danych serwera + serwer + lokalna nowsza niż ostatnie sprawdzenie serwera
function shHist(slug,set,num,eur,local){
  local=local||[];if(!SH)return local;
  const key=slug+'|'+set+'|'+num+'|'+Math.round(eur*100);let s=shCache.get(key);
  if(s===undefined){const pid=shPid(slug,set,num,eur);s=pid?shSeries(pid):null;shCache.set(key,s)}
  if(!s)return local;
  const t0=s[0][0],t1=s[s.length-1][0];
  return local.filter(p=>p[0]<t0-12*36e5).concat(s,local.filter(p=>p[0]>t1+12*36e5));
}
// blok „Historia ceny” w szczegółach karty (Kolekcja) - wykres dla KAŻDEJ karty; kliknięcie = duży wykres
function shCardChart(c,edx){
  if(!c||!c.slug)return null;
  let rows=MK[c.slug]&&MK[c.slug].l||[];
  if(!rows.length){try{rows=cmList(c).filter(x=>!x._lo).map(x=>[x.set,x.num,x.rar,x.eur])}catch(e){}}
  const row=edx||rows.find(x=>/Welcome to Night City — Retail$/.test(x[0]))||rows[0];if(!row)return null;
  const set=String(row[0]),num=row[1]||'',eur=row[3],hist=shHist(c.slug,set,num,eur,PH[c.slug+'|'+num+'|'+set])||[],first=hist[0];
  const open=()=>openPriceChart({name:c.name+' ('+bestShort(set)+(num?' #'+num:'')+')',slug:c.slug,ps:num+'|'+set,price:first?first[1]:eur,_eur:eur,ts:first?first[0]:Date.now()});
  const cv=el('canvas',{class:'bsspark'});
  const box=el('div',{class:'cdlist'},el('div',{class:'tl',text:'Historia ceny: '+bestShort(set)+(num?' #'+num:'')+' - kliknij, aby powiększyć'}),el('div',{class:'bsg',title:'Kliknij, aby powiększyć wykres',onclick:open},cv));
  requestAnimationFrame(()=>sparkline(cv,hist));return box;
}
// wyszukiwarka w The Best: wykres ceny dowolnej karty
(()=>{
  // 1.45: podpowiedzi jak w polu „Karta” (acSearch) zamiast <datalist>, który po kliknięciu rozwijał całą listę
  const q=$('bsq'),ac=$('bsqac');if(!q||!ac)return;let items=[],idx=-1;
  const draw=()=>{ac.textContent='';if(!items.length){ac.style.display='none';return}
    items.forEach((c,i)=>{const it=el('div',{class:'it'+(i===idx?' on':'')},thumb(c,{fetch:false}),el('div',null,c.name,el('small',{text:[c.pl,c.type?TYPE_PL[c.type]:'własna'].filter(Boolean).join(' · ')})));
      it.onmousedown=e=>{e.preventDefault();pick(c)};ac.append(it)});ac.style.display='block'};
  const pick=c=>{items=[];idx=-1;draw();q.value='';q.blur();colOpen(c)};
  q.addEventListener('input',()=>{items=acSearch(q.value);idx=-1;draw()});
  q.addEventListener('focus',()=>{if(q.value){items=acSearch(q.value);draw()}});
  q.addEventListener('blur',()=>setTimeout(()=>{items=[];draw()},120));
  q.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'&&items.length){e.preventDefault();idx=Math.min(items.length-1,idx+1);draw()}
    else if(e.key==='ArrowUp'&&items.length){e.preventDefault();idx=Math.max(0,idx-1);draw()}
    else if(e.key==='Enter'){e.preventDefault();if(items.length)pick(items[Math.max(0,idx)])}
    else if(e.key==='Escape'){items=[];draw()}});
})();
shLoad();
