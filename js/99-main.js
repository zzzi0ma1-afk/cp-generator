/* START: pierwsze wczytanie danych, przywrócenie ustawień, uruchomienie pętli, cloudBoot(), window.__ready. Ładowany ostatni. */
/* ======================= START ======================= */
// 2.35: adresy zakładek w części # adresu (strona jest statyczna na GitHub Pages, więc bez osobnych plików)
const ROUTE_TAB={home:'start',game:'afterlife',v2:'tiktok',intro:'tiktok/intro',counter:'tiktok/licznik-v1',icons:'tiktok/ikony',secret:'tiktok/secret',secretv:'tiktok/secret-wideo',scan:'skaner',pack:'wideo',best:'the-best',wiedza:'wiedza',public:'publiczne',data:'konto'};
const ROUTE_KT={add:'dodaj',col:'kolekcja',deck:'talie',stat:'statystyki',acc:'profil'};
let routeBusy=false;
function routeParse(){
  const h=decodeURIComponent(location.hash.replace(/^#\/?/,'')).toLowerCase().replace(/\/+$/,'');if(!h)return null;
  for(const[k,v]of Object.entries(ROUTE_TAB)){
    if(k==='data'&&(h==='konto'||h.startsWith('konto/'))){const sub=h.split('/')[1];const kt=Object.keys(ROUTE_KT).find(x=>ROUTE_KT[x]===sub);return{tab:'data',kt:kt||null}}
    if(k==='wiedza'&&h.startsWith('wiedza/'))return{tab:'wiedza',kw:h.split('/')[1]};   // 2.47: poradnik
    if(h===v)return{tab:k};
  }
  return null;
}
function routeOf(){
  const on=document.querySelector('.tab.stab.on'),main=document.querySelector('.tabs .tab.on:not(.stab)');if(!main)return '';
  let t=main.dataset.tab;if(t==='tiktok')t=on?on.dataset.tab:'v2';
  let r=ROUTE_TAB[t]||t;if(t==='wiedza'&&typeof KWCUR!=='undefined'&&KWCUR)r+='/'+KWCUR;if(t==='data'){try{r+='/'+ROUTE_KT[COLS.kt||'add']}catch(e){}}
  return r;
}
function routeSync(){
  if(routeBusy||!window.__ready)return;
  const want='#/'+routeOf();if(want==='#/'||location.hash===want)return;
  try{history.replaceState(history.state,'',location.pathname+location.search+want)}catch(e){location.hash=want}
}
window.routeSync=routeSync;
window.addEventListener('hashchange',()=>{if(window.__ignoreHash){window.__ignoreHash=false;return}const R=routeParse();if(!R)return;routeBusy=true;
  try{const tb=document.querySelector('.tab[data-tab="'+R.tab+'"]');if(tb&&(!OWN_TABS.includes(R.tab)&&!TT_SUB.includes(R.tab)||IS_OWNER))tb.click();if(R.kt)ktShow(R.kt);if(R.kw)kwShow(R.kw)}finally{routeBusy=false}});
// pierwsze wczytanie i narysowanie danych (wcześniej było w 32-data-backup.js; tu mamy pewność, że wszystkie pliki są już załadowane)
loadD();buildDB();$('dpack').value=D.lastPack||1;showPrev(null);renderD();
(async()=>{
  try{await Promise.all([document.fonts.load('700 100px Rajdhani'),document.fonts.load('600 24px Rajdhani'),document.fonts.load('500 17px Rajdhani')])}catch(e){}
  restoreSettings();
  readCounter();readIntro();readV2();readIcon();readPack();sizeLabels(scenes.pack);sizeLabels(scenes.counter);sizeLabels(scenes.intro);sizeLabels(scenes.v2);sizeLabels(scenes.icons);
  last=performance.now();requestAnimationFrame(loop);
  // 2.35: każda zakładka ma własny adres (#/publiczne, #/konto/kolekcja…) - link można wysłać znajomemu
  const R=routeParse();if(R){SETT.tab=R.tab;if(R.kt)try{COLS.kt=R.kt}catch(e){}if(R.kw)try{kwShow(R.kw,true)}catch(e){}}
  {let go=new URLSearchParams(location.search).get('u')?'public':SETT.tab;if((!go||OWN_TABS.includes(go)||TT_SUB.includes(go))&&!IS_OWNER)go='home';   // 2.12: TikTok tylko dla właściciela   // ?u=… = link do profilu publicznego (1.54)
   if(go){const tb=document.querySelector('.tab[data-tab="'+go+'"]');if(tb&&!tb.classList.contains('on'))tb.click()}}
  {const cs=new URLSearchParams(location.search).get('c');   // ?c=slug = link do karty (1.91): otwiera jej szczegóły
   if(cs&&typeof bySlug!=='undefined'&&bySlug[cs])setTimeout(()=>{try{colOpen(bySlug[cs])}catch(e){}},400)}
  cloudBoot();
  window.__ready=true;routeSync();
})();
// 2.41: odnośniki w stopce przełączają istniejące zakładki
{const n=document.querySelector('.fnav');if(n)[['home','Start'],['game','Afterlife'],['best','The Best'],['wiedza','Wiedza'],['public','Publiczne'],['data','Konto']].forEach(([k,x])=>n.append(el('button',{type:'button',text:x,onclick:()=>{const b=document.querySelector('.tab[data-tab="'+k+'"]');if(b)b.click();scrollTo({top:0})}})))}
// 2.47: nagłówek (logo) zawsze prowadzi na stronę główną
{const h=document.querySelector('.wrap>h1');if(h){const go=()=>{const b=document.querySelector('.tab[data-tab="home"]');if(b)b.click();window.scrollTo(0,0)};h.addEventListener('click',go);h.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})}}
// 2.80: „/” = szukaj na bieżącej zakładce (pierwsze widoczne pole wyszukiwania)
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')||(e.target&&e.target.isContentEditable))return;
  const tab=document.querySelector('.tabpanel.on,[id^="tab-"].on')||document;const f=[...tab.querySelectorAll('input[type=text],input[type=search]')].find(i=>i.offsetParent&&/szukaj|wpisz nazw/i.test((i.placeholder||'')+' '+(i.getAttribute('aria-label')||'')));
  if(f){e.preventDefault();f.focus();f.select&&f.select()}});
