// 1.50: wersja na telefon - dolny pasek nawigacji (.mnav), arkusz „Więcej” (.msheet), zwijane filtry (.mfbtn) i rozwijane opisy.
// Wszystko działa przez kliknięcie istniejących przycisków (.tab[data-tab], #setbtn, #cloudbtn, #exall…), więc logika zakładek jest jedna.
// Na komputerze elementy są ukryte w css/mobile.css.
const MOB_MQ=matchMedia('(max-width:640px)');
const MOB_IC={
  col:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="11"/><rect x="13" y="4" width="8" height="11"/><path d="M3 19h18"/></svg>',
  best:'<svg viewBox="0 0 24 24"><path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/></svg>',
  pub:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14c2.6 0 4.4 1.4 5 4"/></svg>',
  wiedza:'<svg viewBox="0 0 24 24"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/></svg>',
  game:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="11" rx="2"/><path d="M8 10v5M5.5 12.5h5"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
};
// 2.47: Kolekcja, Rynek, wystający + (Skaner) na środku, Afterlife, Więcej; Publiczne i Wiedza w „Więcej”
const MOB_TABS=[['data','Kolekcja','col'],['best','Rynek','best'],['scan','Skaner','plus'],['game','Afterlife','game']];
const MOB_TOOLS=new Set(['tiktok','pack','home','public','wiedza']);
function mobTab(k){const b=document.querySelector('.tab[data-tab="'+k+'"]');if(b)b.click();window.scrollTo(0,0)}
function mobCur(){const b=document.querySelector('.tabs>.tab.on');return b?b.dataset.tab:''}
function mobSync(){
  const nav=document.querySelector('.mnav');if(!nav)return;const cur=mobCur();
  nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.m===cur||(b.dataset.m==='more'&&MOB_TOOLS.has(cur));b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  document.querySelectorAll('.msheet [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===cur));
  // podtytuł w nagłówku: nazwa bieżącej sekcji
  const H={home:'start',game:'afterlife',data:'kolekcja',best:'rynek',public:'publiczne',wiedza:'wiedza',tiktok:'tiktok',scan:'skaner',pack:'wideo'},h=document.querySelector('.wrap>h1');
  if(h)h.dataset.t=H[cur]||'kolekcja';
  // avatar z profilu zamiast ikony kolekcji
  const a=(typeof accGet==='function')?accGet():{},ic=nav.querySelector('[data-m="data"] .mic');
  if(ic)ic.innerHTML=a.av?'<img class="mav" alt="" src="'+a.av+'">':MOB_IC.col;
  try{const b=nav.querySelector('[data-m="data"]'),n=mobWishHits();b.classList.toggle('mhit',n>0);b.title=n?'Lista życzeń: '+n+' w cenie docelowej':''}catch(e){}
}
// 1.96: zielona kropka na „Kolekcja”, gdy karta z listy życzeń (której nie masz) jest w cenie docelowej
function mobWishHits(){if(typeof colWish!=='function')return 0;const w=colWish(),own={};D.entries.forEach(e=>{if(e.slug)own[e.slug]=1});let n=0;DB.forEach(c=>{if(c.slug&&w[colKey(c)]&&!own[c.slug]&&colWishHit(c))n++});return n}
function mobSheet(on){document.body.classList.toggle('msopen',on)}
function mobBuild(){
  if(document.querySelector('.mnav'))return;
  const nav=el('nav',{class:'mnav','aria-label':'Menu'});
  for(const [k,t,i] of MOB_TABS){const b=el('button',{type:'button',class:k==='scan'?'mplus':''});b.dataset.m=k;b.innerHTML='<span class="mic">'+MOB_IC[i]+'</span><span>'+t+'</span>';b.onclick=()=>{mobSheet(false);mobTab(k)};nav.append(b)}
  const mb=el('button',{type:'button'});mb.dataset.m='more';mb.innerHTML='<span class="mic">'+MOB_IC.more+'</span><span>Więcej</span>';mb.setAttribute('aria-haspopup','dialog');mb.onclick=()=>mobSheet(!document.body.classList.contains('msopen'));nav.append(mb);
  const sh=el('div',{class:'msheet',role:'dialog','aria-label':'Więcej'}),shade=el('div',{class:'mshade'});shade.onclick=()=>mobSheet(false);
  const it=(ic,t,fn,m)=>{const b=el('button',{type:'button'});if(m)b.dataset.m=m;b.innerHTML='<span class="mi">'+ic+'</span><span>'+t+'</span>';b.onclick=()=>{mobSheet(false);fn()};return b};
  const g0=el('div',{class:'mgrid'});g0.append(it('🏠','Strona główna',()=>mobTab('home'),'home'),it('👥','Publiczne',()=>mobTab('public'),'public'),it('📖','Wiedza',()=>mobTab('wiedza'),'wiedza'),it('🔎','Szukaj',()=>{try{qsOpen()}catch(e){}}),it('🎲','Która droższa?',()=>{try{hlOpen()}catch(e){}}));   // 2.89
  const g1=el('div',{class:'mgrid'});g1.append(
    (()=>{const b=it('🎬','Licznik TikTok',()=>mobTab('tiktok'),'tiktok');b.classList.add('own-only');return b})(),
    it('📦','Wideo z paczki',()=>mobTab('pack'),'pack'));
  const g2=el('div',{class:'mgrid'});g2.append(
    it('⚙','Ustawienia',()=>$('setbtn').click()),
    it('☁','Konto i chmura',()=>$('cloudbtn').click()),
    it('⬇','Eksport danych',()=>$('exall').click()),
    it('⬆','Import danych',()=>{const i=el('input',{type:'file',accept:'.json,application/json',style:'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0'});i.onchange=()=>{const f=i.files[0];i.remove();if(typeof imAllFile==='function')imAllFile(f)};document.body.append(i);i.click();setTimeout(()=>{if(!i.files||!i.files.length)i.remove()},120000)}));
  const ib=it('📲','Zainstaluj jako aplikację',mobInstall,'install');ib.classList.add('minst');ib.hidden=!mobCanInstall();MOB_IB=ib;
  sh.append(el('div',{class:'mgrab'}),ib,el('h4',{text:'Odkrywaj'}),g0,el('h4',{text:'Narzędzia twórcy'}),g1,el('h4',{text:'Konto i dane'}),g2,
    el('p',{class:'mnote',text:'Wszystko liczy się w przeglądarce na tym urządzeniu. Chmura przenosi kolekcję między telefonem a komputerem.'}));
  document.body.append(nav,shade,sh);
  // zakładki: aktualizacja paska po każdej zmianie
  const tabs=document.querySelector('.tabs');if(tabs)new MutationObserver(mobSync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')mobSheet(false)});
  mobSync();
}
// przesunięcie palcem w lewo/prawo w Koncie przełącza podzakładki (Dodaj ↔ Kolekcja ↔ Statystyki ↔ Profil)
const MOB_KT=['add','col','deck','stat','acc'];
function mobSwipe(){
  const host=$('tab-data');if(!host)return;let sx=0,sy=0,st=0,ok=false;
  host.addEventListener('touchstart',e=>{const t=e.touches[0];ok=e.touches.length===1&&!e.target.closest('input,textarea,select,canvas,.bsheet,.bpg,.chartbox,.aclist,.subtabs,.ktseg,[draggable],.dh');sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
  host.addEventListener('touchend',e=>{if(!ok||!MOB_MQ.matches)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Date.now()-st>600||Math.abs(dx)<80||Math.abs(dy)>Math.abs(dx)*.5)return;
    const i=MOB_KT.indexOf(typeof COLS!=='undefined'&&COLS.kt||'add'),n=i+(dx<0?1:-1);if(n<0||n>=MOB_KT.length)return;
    ktShow(MOB_KT[n]);window.scrollTo(0,0);
    const k=document.querySelector('.ktseg');if(k){k.classList.remove('mswl','mswr');void k.offsetWidth;k.classList.add(dx<0?'mswl':'mswr')}},{passive:true});
}
// przycisk „Filtry” nad panelami filtrów (Kolekcja i The Best)
function mobFilt(host,before){
  if(!host||!before||host.querySelector(':scope>.mfbtn'))return;
  host.classList.add('mfwrap');
  const b=el('button',{type:'button',class:'mfbtn'});
  const n=[...before.querySelectorAll('.bsdd')].filter(d=>!/zestaw/i.test(d.textContent)).filter(d=>{const m=(d.textContent.match(/(\d+)\s*\/\s*(\d+)/));return m&&m[1]!==m[2]}).length;
  b.innerHTML='<span>Filtry i sortowanie</span>'+(n?'<span class="mfn">'+n+' aktywne</span>':'');
  b.onclick=()=>host.classList.toggle('mfopen');
  before.before(b);
  // Kolekcja na telefonie: „Pokaż nieposiadane” i „Tylko lista życzeń” też w panelu filtrów
  if(MOB_MQ.matches&&host.id==='kt-col'){const ls=host.querySelectorAll('.colbar .colmiss');if(ls.length){const x=el('div',{class:'mfx'});x.append(...ls);b.after(x)}}
  else{const x=host.querySelector('.mfx');if(x)b.after(x)}
}
function mobDense(){   // 2.07: gęstsza siatka Kolekcji na telefonie (3 karty w rzędzie), zapamiętywana w COLS.dense
  const kt=$('kt-col');if(!kt||typeof COLS==='undefined')return;kt.classList.toggle('cdense',!!COLS.dense);
  const v=kt.querySelector('.colviews');if(!v||kt.querySelector('.cdensebtn'))return;
  const b=el('button',{type:'button',class:'mini cdensebtn','aria-pressed':COLS.dense?'true':'false',text:COLS.dense?'▦ 3 w rzędzie':'▦ 2 w rzędzie'});
  b.onclick=()=>{COLS.dense=!COLS.dense;colSave();b.textContent=COLS.dense?'▦ 3 w rzędzie':'▦ 2 w rzędzie';b.setAttribute('aria-pressed',COLS.dense?'true':'false');kt.classList.toggle('cdense',COLS.dense)};
  v.after(b)}
function mobFilters(){try{mobDense()}catch(e){}
  const kc=$('kt-col');if(kc)mobFilt(kc,kc.querySelector('.colfl'));
  const tb=$('tab-best');if(tb)mobFilt(tb,$('bsf'));
}
function mobInit(){
  mobBuild();mobFilters();mobSwipe();
  // 2.13: opis paczki pod polami na telefonie; 2.24: na komputerze wraca pod pole „Paczka nr”
  {const h=$('dpackhint'),home=h&&h.parentElement,g=document.querySelector('.dform .dfields .grid');
   const put=()=>{if(!h||!g)return;if(MOB_MQ.matches){if(h.previousElementSibling!==g)g.after(h)}else if(h.parentElement!==home)home.append(h)};
   put();addEventListener('resize',put)}
  // pierwsza wizyta na telefonie: start w Kolekcji zamiast w liczniku TikTok
  try{if(MOB_MQ.matches&&!SETT.tab){mobTab('data');if(!D.entries.length)ktShow('col')}}catch(e){}   // pusta kolekcja → powitanie z 3 krokami
  for(const id of ['kt-col','bsf','tab-best']){const n=$(id);if(n)new MutationObserver(mobFilters).observe(n,{childList:true})}
  // opisy pod zakładkami: stuknięcie rozwija / zwija
  document.addEventListener('click',e=>{const p=e.target.closest('.panel>p.sub,.ktp>p.sub');if(p&&MOB_MQ.matches)p.classList.toggle('mopen')});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mobInit);else mobInit();
// PWA: rejestracja service workera (tylko http/https, nie z dysku) + krótka wibracja po dodaniu karty na telefonie
if(!window.WATCH&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
// 1.69: „Co nowego” - raz po aktualizacji, tylko dla osób, które już wcześniej korzystały ze strony (mają zapisany spis kart)
const WN_VER='2.00',WN=[
  ['📈','Wykres wartości kolekcji','Statystyki → „Wartość kolekcji - 30 dni” (pojawi się, gdy masz karty dodane w różnych dniach)'],
  ['🔄','Pomocnik wymiany','w Publicznych przy cudzym profilu: co ta osoba ma, a Tobie brakuje - i Twoje duplikaty, których ona nie ma'],
  ['🧩','Do kompletu','Statystyki: ile kosztują brakujące karty; przy brakujących kartach w Kolekcji cena „od €X”'],
  ['🔗','Link do karty','w szczegółach karty „Udostępnij kartę” - wyślij znajomemu konkretną kartę'],
  ['💚','Lista życzeń','zielona kropka na „Kolekcja”, gdy karta z listy potanieje do Twojej ceny'],
  ['🏪','Rynek: Mam / Nie mam','w filtrach - ranking tylko Twoich kart albo tylko brakujących'],
  ['📲','Zainstaluj jako aplikację','Więcej → „Zainstaluj jako aplikację”; „Wstecz” zamyka okna']];
function whatsNew(){
  let seen=null;try{seen=localStorage.getItem('cp_wn')}catch(e){}
  if(seen===WN_VER)return;try{localStorage.setItem('cp_wn',WN_VER)}catch(e){}
  if(!(D&&D.entries&&D.entries.length))return;   // nowa osoba - ma powitanie w Kolekcji
  const ov=el('div',{class:'artov wnov'}),box=el('div',{class:'artbox wnbox',tabindex:'-1',role:'dialog','aria-label':'Co nowego'});
  const close=()=>ov.remove();ov.onmousedown=e=>{if(e.target===ov)close()};
  box.append(el('h3',{text:'Co nowego'}),el('div',{class:'wnl'},...WN.map(([i,t,d])=>el('div',{class:'wni'},el('span',{class:'wnic',text:i}),el('div',{},el('b',{text:t}),el('p',{text:d}))))),
    el('button',{type:'button',class:'primary',text:'Super, dzięki!',onclick:close}));
  ov.append(box);document.body.append(ov);box.focus();
  document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}});
}
window.addEventListener('load',()=>setTimeout(()=>{try{if(!window.WATCH)whatsNew()}catch(e){}},900));
// 1.72: przycisk „Wstecz” w telefonie zamyka otwarte okno (szczegóły karty, ustawienia, Chmura…) i arkusz „Więcej”, zamiast wychodzić ze strony
(function(){
  let skip=0,depth=0;const isOv=n=>n.nodeType===1&&n.classList.contains('artov');
  const push=()=>{depth++;try{history.pushState({cpov:depth},'')}catch(e){}};
  // 2.40: zapamiętaj adres sprzed cofnięcia - gdy w międzyczasie zmieniła się zakładka (np. „Strona główna” z arkusza), history.back() przywracał stary adres i router wracał do poprzedniej zakładki
  let keep=null;const pop=()=>{if(depth<=0)return;depth--;skip++;keep=location.hash;try{history.back()}catch(e){skip--;keep=null}};
  new MutationObserver(ms=>{if(!MOB_MQ.matches)return;let net=0;
    ms.forEach(m=>{if(m.type==='childList'){m.addedNodes.forEach(n=>{if(isOv(n))net++});m.removedNodes.forEach(n=>{if(isOv(n)&&!n._cpPop)net--})}
      else if(m.attributeName==='class'){const on=document.body.classList.contains('msopen'),was=/(^|\s)msopen(\s|$)/.test(m.oldValue||'');if(on&&!was)net++;else if(!on&&was&&!document.body._cpPop)net--;document.body._cpPop=false}});
    for(;net>0;net--)push();for(;net<0;net++)pop();
  }).observe(document.body,{childList:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
  window.addEventListener('popstate',()=>{
    if(skip>0){skip--;if(keep&&location.hash!==keep){try{history.replaceState(history.state,'',location.pathname+location.search+keep)}catch(e){}window.__ignoreHash=true}keep=null;return}if(depth<=0)return;depth--;
    const ovs=document.querySelectorAll('body>.artov'),top=ovs[ovs.length-1];
    if(top){top._cpPop=true;document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));if(top.isConnected)top.remove();return}
    if(document.body.classList.contains('msopen')){document.body._cpPop=true;mobSheet(false)}
  });
})();

// 1.77: „Zainstaluj jako aplikację” w arkuszu Więcej - Android/Chrome: systemowe okno instalacji; iPhone: instrukcja „Udostępnij → Do ekranu początkowego”
var MOB_BIP=MOB_BIP||null,MOB_IB=MOB_IB||null;
function mobStandalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
function mobIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function mobCanInstall(){return !mobStandalone()&&(!!MOB_BIP||mobIOS())}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();MOB_BIP=e;if(MOB_IB)MOB_IB.hidden=false});
window.addEventListener('appinstalled',()=>{MOB_BIP=null;if(MOB_IB)MOB_IB.hidden=true});
function mobInstall(){
  if(MOB_BIP){const p=MOB_BIP;MOB_BIP=null;p.prompt();(p.userChoice||Promise.resolve()).then(()=>{if(MOB_IB)MOB_IB.hidden=!mobCanInstall()});return}
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox wnbox',tabindex:'-1',role:'dialog','aria-label':'Zainstaluj'});const close=()=>ov.remove();ov.onmousedown=e=>{if(e.target===ov)close()};
  box.append(el('h3',{text:'Dodaj do ekranu początkowego'}),el('div',{class:'wnl'},
    ...[['1','Stuknij ikonę „Udostępnij” (kwadrat ze strzałką) na pasku Safari.'],['2','Przewiń i wybierz „Do ekranu początkowego”.'],['3','Stuknij „Dodaj” - AfterNet.pl otworzy się jak aplikacja, na pełnym ekranie.']]
      .map(([i,t])=>el('div',{class:'wni'},el('span',{class:'wnic',text:i}),el('div',{},el('p',{text:t}))))),
    el('button',{type:'button',class:'primary',text:'OK',onclick:close}));
  ov.append(box);document.body.append(ov);box.focus();
}
// 1.78: ✕ czyszczący pola wyszukiwania (Kolekcja, Rynek, spis kart) - widoczny tylko, gdy coś wpisano
function qxAdd(inp){if(!inp||inp.dataset.qx)return;inp.dataset.qx='1';
  const w=el('span',{class:'qxw'});inp.parentNode.insertBefore(w,inp);w.append(inp);
  const b=el('button',{type:'button',class:'qx','aria-label':'Wyczyść',text:'✕'});
  b.onmousedown=e=>e.preventDefault();b.onclick=()=>{inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus()};w.append(b)}
const QX_SEL='#bsq, .colq input, #dfilter, .pubq input';
function qxScan(){document.querySelectorAll(QX_SEL).forEach(qxAdd)}
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches(QX_SEL))qxAdd(e.target)});
window.addEventListener('load',()=>setTimeout(qxScan,300));
// 1.79: Rynek - dotknięcie całego wiersza (nazwa, cena) otwiera szczegóły karty, nie tylko miniatura; wykres dalej się powiększa
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('.bsrow');if(!r||e.target.closest('.bsg,a,button,input,select,.bsth'))return;const th=r.querySelector('.bsth');if(th)th.click()});
// 1.86: pasek „Brak internetu” - strona działa dalej (dane są w przeglądarce), ale ceny i Chmura nie odświeżą się
(function(){let bar=null;const upd=()=>{const off=navigator.onLine===false;
  if(off&&!bar){bar=el('div',{class:'offbar',role:'status',text:'📡 Brak internetu - kolekcja działa, ale ceny i Chmura odświeżą się po powrocie sieci.'});document.body.append(bar)}
  else if(!off&&bar){bar.remove();bar=null}};
  window.addEventListener('online',upd);window.addEventListener('offline',upd);window.addEventListener('load',upd)})();
// 1.104 (2.04): „Szukaj” na klawiaturze telefonu chowa klawiaturę (wyniki są już przefiltrowane w trakcie pisania)
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!MOB_MQ.matches)return;const t=e.target;if(t&&t.matches&&t.matches('.colq input, .pubq input, #dfilter'))t.blur()});
// 2.40: krótsze podpowiedzi w polach na wąskim ekranie (długie były ucięte w połowie)
(()=>{const S={bsq:'Wykres ceny karty - wpisz nazwę',skadd:'Dodaj kartę ręcznie (nazwa + Enter)'},L={};
  const upd=()=>{for(const id in S){const i=$(id);if(!i)continue;if(!(id in L))L[id]=i.placeholder;i.placeholder=MOB_MQ.matches?S[id]:L[id]}};
  upd();MOB_MQ.addEventListener?MOB_MQ.addEventListener('change',upd):MOB_MQ.addListener(upd)})();
// 2.53: raz dziennie przypomnienie, gdy karty z listy życzeń są w cenie docelowej
(function wishDaily(){if(!window.__ready)return setTimeout(wishDaily,800);setTimeout(()=>{try{const d=new Date().toISOString().slice(0,10);if(localStorage.getItem('cp_wish_day')===d)return;const n=mobWishHits();if(!n)return;localStorage.setItem('cp_wish_day',d);
  gToast('♥ '+n+(n===1?' karta':n<5?' karty':' kart')+' z listy życzeń '+(n===1?'jest':n<5?'są':'jest')+' w cenie docelowej - zobacz w Kolekcji.')}catch(e){}},2500)})();
