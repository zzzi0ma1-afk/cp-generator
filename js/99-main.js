/* START: pierwsze wczytanie danych, przywrócenie ustawień, uruchomienie pętli, cloudBoot(), window.__ready. Ładowany ostatni. */
/* ======================= START ======================= */
// 2.35: adresy zakładek w części # adresu (strona jest statyczna na GitHub Pages, więc bez osobnych plików)
const ROUTE_TAB={home:'start',game:'afterlife',v2:'tiktok',intro:'tiktok/intro',counter:'tiktok/licznik-v1',icons:'tiktok/ikony',secret:'tiktok/secret',secretv:'tiktok/secret-wideo',auto:'tiktok/automatyzacja',scan:'skaner',pack:'wideo',best:'the-best',wiedza:'wiedza',public:'publiczne',data:'konto'};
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
// 2.92: tytuł karty przeglądarki zależny od zakładki (historia, zakładki, udostępnianie)
const RT_BASE=document.title,RT_NAMES={home:'',game:'Afterlife - gra',scan:'Skaner kart',pack:'Wideo z paczek',best:'Rynek - ceny kart',wiedza:'Wiedza',public:'Publiczne profile',v2:'TikTok',intro:'TikTok',counter:'TikTok',icons:'TikTok',secret:'TikTok',secretv:'TikTok',auto:'TikTok'},RT_KT={add:'Dodaj karty',col:'Kolekcja',deck:'Talie',stat:'Statystyki',acc:'Profil'};
function routeTitle(){const a=typeof active!=='undefined'?active:'home';let t=a==='data'?RT_KT[(typeof COLS!=='undefined'&&COLS.kt)||'col']||'Konto':RT_NAMES[a]||'';
  if(a==='wiedza'&&typeof KWCUR!=='undefined'&&KWCUR){try{t=kwGet(KWCUR).title}catch(e){}}document.title=t?(/AfterNet\.pl/.test(t)?t:t+' - AfterNet.pl'):RT_BASE}
window.addEventListener('hashchange',()=>setTimeout(()=>{try{routeTitle()}catch(e){}},80));
function routeSync(){
  if(routeBusy||!window.__ready)return;try{routeTitle()}catch(e){}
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
   if(window.WATCH)go=null;   // 1.0216: ramka pokazu nie otwiera zakładek
   if(go){const tb=document.querySelector('.tab[data-tab="'+go+'"]');if(tb&&!tb.classList.contains('on'))tb.click()}}
  {const cs=new URLSearchParams(location.search).get('c');   // ?c=slug = link do karty (1.91): otwiera jej szczegóły
   if(cs&&typeof bySlug!=='undefined'&&bySlug[cs])setTimeout(()=>{try{colOpen(bySlug[cs])}catch(e){}},400)}
  if(!window.WATCH)cloudBoot();
  window.__ready=true;routeSync();if(window.WATCH)setTimeout(()=>{try{gWatchBoot()}catch(e){console.warn(e)}},0);
})();
// 2.41: odnośniki w stopce przełączają istniejące zakładki
{const n=document.querySelector('.fnav');if(n)[['home','Start'],['game','Afterlife'],['best','The Best'],['wiedza','Wiedza'],['public','Publiczne'],['data','Konto']].forEach(([k,x])=>n.append(el('button',{type:'button',text:x,onclick:()=>{const b=document.querySelector('.tab[data-tab="'+k+'"]');if(b)b.click();scrollTo({top:0})}})))}
// 2.47: nagłówek (logo) zawsze prowadzi na stronę główną
{const h=document.querySelector('.wrap>h1');if(h){const go=()=>{const b=document.querySelector('.tab[data-tab="home"]');if(b)b.click();window.scrollTo(0,0)};h.addEventListener('click',go);h.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})}}
// 2.80: „/” = szukaj na bieżącej zakładce (pierwsze widoczne pole wyszukiwania)
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')||(e.target&&e.target.isContentEditable))return;
  const tab=document.querySelector('.tabpanel.on,[id^="tab-"].on')||document;const f=[...tab.querySelectorAll('input[type=text],input[type=search]')].find(i=>i.offsetParent&&/szukaj|wpisz nazw/i.test((i.placeholder||'')+' '+(i.getAttribute('aria-label')||'')));
  if(f){e.preventDefault();f.focus();f.select&&f.select()}else if(typeof qsOpen==='function'&&!document.querySelector('.artov')){e.preventDefault();qsOpen()}});
// 2.88: szybkie szukanie karty z każdego miejsca - Ctrl+K (albo „/”, gdy zakładka nie ma własnego pola); Enter otwiera kartę
// 3.01: Ctrl+K jako paleta - pasujące zakładki, poradniki i minigry nad kartami
function qsNav(){const N=[['🏠','Start','start strona glowna',()=>goTab('home')],['🃏','Kolekcja','kolekcja moje karty spis',()=>goTab('data','col')],['➕','Dodaj karty','dodaj karty paczka',()=>goTab('data','add')],['📚','Talie','talie deck',()=>goTab('data','deck')],['📊','Statystyki','statystyki odznaki wartosc kalkulator boxa',()=>goTab('data','stat')],['👤','Profil i konto','profil konto chmura',()=>goTab('data','acc')],
  ['📷','Skaner kart','skaner aparat',()=>goTab('scan')],['⚔','Afterlife - gra','afterlife gra graj bot',()=>goTab('game')],['📈','Rynek - ceny kart (The Best)','rynek ceny the best najdrozsze',()=>goTab('best')],['📖','Wiedza - poradniki','wiedza poradniki pomoc',()=>goTab('wiedza')],['👥','Publiczne profile','publiczne profile znajomi wymiana',()=>goTab('public')],
  ['🎲','Która droższa? (minigra)','ktora drozsza minigra gra',()=>hlOpen()],['📅','Dzienne 10 (minigra)','dzienne 10 minigra wyzwanie',()=>hlDaily()],['⌨','Skróty klawiszowe','skroty klawiszowe klawiatura',()=>kbHelp()]];
  try{KW.forEach(a=>N.push(['📖',a.title,'poradnik wiedza '+a.title,()=>{location.hash='#/wiedza/'+a.id}]))}catch(e){}
  return N.map(([ic,t,k,fn])=>({nav:1,ic,t,fn,s:normS(t+' '+k)}))}
function qsOpen(){if(document.querySelector('.qsov'))return;if(typeof DB==='undefined'||!DB.length)return;
  const ov=el('div',{class:'artov qsov'}),inp=el('input',{type:'text',class:'qsin',placeholder:'Szukaj karty albo zakładki (np. talie, poradnik)…','aria-label':'Szukaj karty',autocomplete:'off',spellcheck:'false'}),list=el('div',{class:'qsl',role:'listbox'});
  const own={};try{D.entries.forEach(e=>{if(e.slug)own[e.slug]=(own[e.slug]||0)+1})}catch(e){}let wl={};try{wl=colWish()}catch(e){}   // 3.07: ✓ posiadane, ♥ lista życzeń
  let res=[],sel=0;const close=()=>{ov.remove()},go=c=>{close();if(c&&c.nav){try{c.fn()}catch(e){}return}try{colOpen(c)}catch(e){}};
  const draw=()=>{list.textContent='';res.forEach((c,i)=>{if(c.nav){const r=el('div',{class:'qsr qsnav'+(i===sel?' on':''),role:'option'},el('span',{class:'qsi',text:c.ic}),el('span',{text:c.t}),el('b',{class:'tl',text:'przejdź ↵'}));r.onmousedown=e=>{e.preventDefault();go(c)};return list.append(r)}const p=colMinPrice(c),hv=c.slug&&own[c.slug],wi=!hv&&wl[colKey(c)];const r=el('div',{class:'qsr'+(i===sel?' on':''),role:'option'},thumb(c,{fetch:true}),el('span',{text:c.name+(c.pl&&c.pl!==c.name?' · '+c.pl:'')},hv?el('i',{class:'qsown',text:' ✓ ×'+own[c.slug],title:'Masz w kolekcji'}):wi?el('i',{class:'qswl',text:' ♥',title:'Na liście życzeń'}):''),el('b',{text:p!=null?money(p):''}));r.onmousedown=e=>{e.preventDefault();go(c)};list.append(r)});
    if(res.length&&!inp.value.trim())list.prepend(el('div',{class:'tl qsrh',text:'Ostatnio oglądane'}));
    if(!res.length&&inp.value.trim())list.append(el('div',{class:'tl qsr',text:'Brak kart pasujących do „'+inp.value.trim()+'”.'}))};
  const recent=()=>{let r=[];try{r=JSON.parse(localStorage.getItem('cp_recent')||'[]')}catch(e){}return r.map(x=>bySlug[x]).filter(Boolean)};
  inp.oninput=()=>{const q=normS(inp.value);sel=0;if(!q){res=recent();return draw()}const a=DB.filter(c=>(c.s||normS(c.name+' '+(c.pl||''))).includes(q));a.sort((x,y)=>(normS(x.name).startsWith(q)?0:1)-(normS(y.name).startsWith(q)?0:1)||x.name.localeCompare(y.name));res=(q.length>=2?qsNav().filter(n=>n.s.includes(q)).slice(0,3):[]).concat(a.slice(0,8));draw()};
  inp.onkeydown=e=>{if(e.key==='Escape'){close()}else if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(res.length-1,sel+1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'&&res[sel]){e.preventDefault();go(res[sel])}};
  ov.onmousedown=e=>{if(e.target===ov)close()};inp.oninput();ov.append(el('div',{class:'artbox qsbox'},inp,list,el('div',{class:'tl qsh',text:'↑↓ wybór · Enter otwiera · Esc zamyka'})));document.body.append(ov);setTimeout(()=>inp.focus(),0)}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();qsOpen()}});
// 2.97: „?” pokazuje listę skrótów klawiszowych
function kbHelp(){if(document.querySelector('.kbov'))return;const ov=el('div',{class:'artov kbov'}),close=()=>{document.removeEventListener('keydown',k);ov.remove()},k=e=>{if(e.key==='Escape'||e.key==='?'){e.preventDefault();close()}};
  const R=[['Ctrl + K','Szybkie szukanie karty (z każdego miejsca)'],['/','Pole wyszukiwania na zakładce (albo szybkie szukanie)'],['Esc','Zamknij okno'],['← →','W oknie karty: poprzednia / następna wersja'],['← →','Która droższa?: wybierz lewą / prawą kartę'],['?','Ta lista'],
    ['Afterlife',''],['Spacja','Koniec tury'],['Esc','Anuluj wybór / pomiń']];
  const tb=el('div',{class:'kbl'});R.forEach(([a,b])=>tb.append(b?el('div',{class:'kbr'},el('span',{class:'kbk'},...a.split(' + ').flatMap((x,i)=>i?[' + ',el('kbd',{text:x})]:[el('kbd',{text:x})])),el('span',{text:b})):el('div',{class:'stsub',text:a})));
  ov.append(el('div',{class:'artbox kbbox'},el('div',{class:'hlhead'},el('b',{text:'⌨ Skróty klawiszowe'}),el('button',{type:'button',class:'mini',text:'✕','aria-label':'Zamknij',onclick:close})),tb));
  ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',k);document.body.append(ov)}
document.addEventListener('keydown',e=>{if(e.key!=='?'||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(document.querySelector('.artov'))return;e.preventDefault();kbHelp()});
// 2.99: dostępność okien (.artov): rola dialogu + etykieta, fokus do okna, a po zamknięciu powrót fokusu tam, gdzie był
new MutationObserver(ms=>{for(const m of ms){
  m.addedNodes.forEach(n=>{if(!(n instanceof HTMLElement)||!n.classList.contains('artov'))return;const b=n.querySelector('.artbox')||n;n._prev=document.activeElement;
    if(!b.getAttribute('role')){b.setAttribute('role','dialog');b.setAttribute('aria-modal','true')}
    if(!b.getAttribute('aria-label')&&!b.getAttribute('aria-labelledby')){const h=b.querySelector('h2,h3,.hlhead b,b');if(h&&h.textContent.trim())b.setAttribute('aria-label',h.textContent.trim().slice(0,80))}
    setTimeout(()=>{if(n.isConnected&&!n.contains(document.activeElement)){if(!b.hasAttribute('tabindex'))b.tabIndex=-1;try{b.focus({preventScroll:true})}catch(e){}}},30)});
  m.removedNodes.forEach(n=>{if(!(n instanceof HTMLElement)||!n.classList.contains('artov'))return;const p=n._prev;
    if(p&&p.isConnected&&(document.activeElement===document.body||!document.activeElement||!document.activeElement.isConnected)&&!document.querySelector('.artov'))try{p.focus({preventScroll:true})}catch(e){}})}})
  .observe(document.body,{childList:true});
// 1.0231: na komputerze główne menu zmniejsza czcionkę i odstępy, aż wszystkie zakładki się zmieszczą (właściciel ma ich więcej)
(()=>{const t=document.querySelector('.tabs');if(!t)return;let busy=false;
  const fit=()=>{if(busy)return;busy=true;t.style.removeProperty('--tfs');t.style.removeProperty('--tpx');
    if(innerWidth>640){const b=t.querySelector('.tab');let f=parseFloat(getComputedStyle(b).fontSize),px=parseFloat(getComputedStyle(b).paddingLeft);
      for(let i=0;i<30&&t.scrollWidth>t.clientWidth+1&&f>11;i++){f-=.5;px=Math.max(5,px-.6);t.style.setProperty('--tfs',f+'px');t.style.setProperty('--tpx',px+'px')}
      t.scrollLeft=0}
    busy=false};
  window.addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['class']});fit()})();
