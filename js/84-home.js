/* STRONA GŁÓWNA („Start”): hero z zachętą do konta, pokazowa partia Afterlife (animacja), funkcje strony, 3 kroki, najdroższe karty. */
const goTab=(t,kt)=>{const b=document.querySelector('.tab[data-tab="'+t+'"]');if(b)b.click();if(kt)try{ktShow(kt)}catch(e){}window.scrollTo(0,0)};
let homeDemo=null;
function renderHome(){
  const R=$('tab-home');if(!R)return;R.textContent='';
  const logged=typeof CL!=='undefined'&&CL.user;
  const nE=(typeof D!=='undefined'&&D.entries)?D.entries.length:0;
  const hero=el('div',{class:'hhero'},
    el('div',{class:'hcopy'},
      el('span',{class:'hkick',text:'CYBERPUNK TCG · PO POLSKU · ZA DARMO'}),
      el('h2',{class:'htitle'},'Kolekcja, ceny i gra',el('br'),el('em',{text:'w jednym miejscu.'})),
      el('p',{class:'hsub',text:'Spisuj karty z paczek, sprawdzaj ich wartość z Cardmarketu, pokaż binder znajomym - i zagraj partię w Afterlife prosto w przeglądarce.'}),
      el('div',{class:'hcta'},
        logged?el('button',{type:'button',class:'primary',text:'▶ Zagraj w Afterlife',onclick:()=>goTab('game')}):el('button',{type:'button',class:'primary',text:'Załóż darmowe konto',onclick:()=>{const b=$('cloudbtn');if(b)b.click()}}),
        el('button',{type:'button',class:logged?'':'',text:logged?'Moja kolekcja':'▶ Zagraj w Afterlife',onclick:()=>logged?goTab('data','col'):goTab('game')}),
        el('button',{type:'button',class:'hlink',text:nE?'Dodaj karty →':'Dodaj pierwsze karty →',onclick:()=>goTab('data','add')})),
      el('div',{class:'hstats'},
        el('div',{},el('b',{text:String((typeof DB!=='undefined'&&DB.length)||153)}),el('span',{text:'kart w bazie'})),
        el('div',{},el('b',{text:'codziennie'}),el('span',{text:'aktualne ceny'})),
        el('div',{},el('b',{text:nE?String(nE):'0 zł'}),el('span',{text:nE?'Twoich kart w spisie':'kosztuje wszystko'})))),
    homeDemoEl());
  const feats=[['🗂','Kolekcja i Binder','Każda karta i rzadkość osobno, filtry zestawów, binder z przewracanymi stronami.',()=>goTab('data','col')],
    ['€','Ceny z Cardmarketu','Wartość kolekcji, bilans paczek i boxów, historia cen.',()=>goTab('best')],
    ['📷','Skaner kart','Nagraj otwieranie paczek - strona sama rozpozna karty.',()=>goTab('scan')],
    ['👥','Profil publiczny','Pokaż kolekcję, przypnij odznaki, znajdź osoby do wymiany.',()=>goTab('public')],
    ['🎲','Afterlife','Graj z botem, zbieraj ED, otwieraj cyfrowe paczki. Zagraj ze znajomym przez link.',()=>goTab('game')],
    ['📖','Wiedza','Zasady, słowniczek i poradniki po polsku.',()=>goTab('wiedza')]];
  const steps=[['1','Załóż konto','Kolekcja zapisuje się w chmurze i działa na telefonie i komputerze.'],['2','Dodaj karty','Wpisz albo zeskanuj karty z paczek - ceny policzą się same.'],['3','Graj i chwal się','Zagraj w Afterlife, zdobywaj odznaki i pokaż binder znajomym.']];
  R.append(hero,...[homeMine(),homeCotd(),homeHL()].filter(Boolean),homeNews(),
    el('h3',{class:'hh3',text:'Co tu znajdziesz'}),
    el('div',{class:'hfeat'},...feats.map(([i,t,d,f])=>el('button',{type:'button',class:'hf',onclick:f},el('span',{class:'hfi',text:i}),el('b',{text:t}),el('span',{text:d})))),
    el('h3',{class:'hh3',text:'Zacznij w 3 krokach'}),
    el('div',{class:'hsteps'},...steps.map(([n,t,d])=>el('div',{class:'hs'},el('span',{class:'hsn',text:n}),el('b',{text:t}),el('span',{text:d})))),
    homeTop(),
    logged?null:el('div',{class:'hfinal'},el('b',{text:'Dołącz za darmo - zajmuje to 20 sekund.'}),el('button',{type:'button',class:'primary',text:'Załóż konto',onclick:()=>{const b=$('cloudbtn');if(b)b.click()}})));
}
function homeTop(){
  if(typeof MK==='undefined'||typeof DB==='undefined')return null;
  const a=DB.map(c=>{const l=MK[c.slug]&&MK[c.slug].l;const m=l?Math.max(0,...l.map(x=>x[3]||0)):0;return{c,m}}).filter(x=>x.m>0).sort((a,b)=>b.m-a.m).slice(0,8);
  if(!a.length)return null;
  return el('div',{},el('h3',{class:'hh3',text:'Najdroższe karty dnia'}),el('div',{class:'htop'},...a.map(({c,m})=>{const t=el('button',{type:'button',class:'htc',onclick:()=>{try{colOpen(c)}catch(e){}}},thumb(c,{fetch:true}),el('span',{text:c.name.split(' - ')[0]}),el('b',{text:'€'+m.toFixed(2)}));return t})));
}
// ---------- pokazowa partia: dwie strony stołu, karty wchodzą, atak, kradzież giga, licznik do 7 ----------
function homeDemoOld(){
  const w=el('div',{class:'hdemo'},el('div',{class:'hdlab',text:'AFTERLIFE · partia pokazowa'}));
  const pick=()=>{const l=(typeof DB!=='undefined'?DB:[]).filter(c=>c.img&&c.type&&c.type!=='legends');return gShufH(l.slice()).slice(0,6)};
  const cards=pick();
  const op=el('div',{class:'hdrow op'}),mine=el('div',{class:'hdrow me'}),mid=el('div',{class:'hdmid'});
  const gA=el('div',{class:'hdg'}),gB=el('div',{class:'hdg'});
  const mk=c=>{const d=el('div',{class:'hdc'});try{d.append(thumb(c,{fetch:true}))}catch(e){}d.append(el('span',{class:'hdp',text:String(2+Math.floor(Math.random()*8))}));return d};
  const A=cards.slice(0,3).map(mk),B=cards.slice(3,6).map(mk);
  op.append(...B);mine.append(...A);
  const msg=el('div',{class:'hdmsg'});mid.append(gB,msg,gA);
  w.append(el('div',{class:'hdname',text:'Rywal'}),op,mid,mine,el('div',{class:'hdname',text:'Ty'}),el('button',{type:'button',class:'primary hdplay',text:'Zagraj naprawdę ▶',onclick:()=>goTab('game')}));
  let step=0,ga=0,gb=0;
  const dice=(g,n)=>{g.textContent='';for(let i=0;i<7;i++)g.append(el('span',{class:'hdd'+(i<n?' on':'')}))};
  const tick=()=>{
    if(!w.isConnected){clearInterval(homeDemo);homeDemo=null;return}
    const s=step++%14;
    if(s===0){ga=0;gb=0;A.concat(B).forEach(c=>c.className='hdc');msg.textContent='Tura 1 - rzut kością d8';}
    if(s>=1&&s<=3){A[s-1].classList.add('in');B[s-1].classList.add('in');ga++;gb+=s%2;msg.textContent=['Zagrywasz jednostkę','Przywołanie Legendy!','GO SOLO!'][s-1]}
    if(s===5){A[1].classList.add('att');msg.textContent='Atak na strefę gigów…'}
    if(s===6){A[1].classList.remove('att');ga+=1;gb=Math.max(0,gb-1);msg.textContent='Kradniesz gig!'}
    if(s===8){A[2].classList.add('att');B[0].classList.add('hit');msg.textContent='Walka: 7 vs 4'}
    if(s===9){A[2].classList.remove('att');B[0].classList.add('dead');msg.textContent='Jednostka rywala pokonana'}
    if(s===11){ga=7;msg.textContent='7 gigów…'}
    if(s===12){msg.innerHTML='<b>WYGRANA!</b>'}
    dice(gA,ga);dice(gB,gb);
  };
  if(homeDemo)clearInterval(homeDemo);tick();homeDemo=setInterval(tick,1100);
  return w;
}
// 2.47: prawdziwe partie dwóch botów (poziom 3, talie turniejowe). „Nagranie” = ziarno losowania + talie: partia rozgrywa się
// silnikiem gry w ułamku sekundy (zawsze tak samo), zapisujemy kolejne stany stołu i odtwarzamy je jedna po drugiej, w pętli.
const HOME_GAMES=[[11,'rrg','bbg'],[23,'berliner','gry'],[37,'mill','rrg'],[41,'bbg','berliner'],[58,'gry','mill'],[64,'berliner','rrg']];
const HREC=[];let HREC_P=null;
const hRand=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
async function homeRecord(spec){
  const[seed,ia,ib]=spec,ds=gDecks(),A=ds.find(d=>d.id===ia),B=ds.find(d=>d.id===ib);if(!A||!B)return null;
  const nm=d=>d.name.replace(/^(?:⭐|🏆)\s*/u,'').replace(/ — .*/,'').replace(/ \([^)]*\)/,'');
  const ost=window.setTimeout,orr=Math.random,G0=G,M0=GME,fr=[];let last='',r=null;
  window.setTimeout=(f,ms,...a)=>ms?ost(f,ms,...a):(queueMicrotask(()=>f(...a)),0);Math.random=hRand(seed);
  try{
    gNew({...A,name:nm(A)},{...B,name:nm(B)},{lvl:3});const g=G;g.p[0].bot=g.p[1].bot=true;g.p[0].lvl=g.p[1].lvl=3;g.fast=true;g.ui={toast:()=>0};
    const snap=m=>{const f={m:m||last,t:g.turn,a:g.act,p:g.p.map(p=>({f:p.field.map(u=>[u.d.slug,gPow(u),u.spent?1:0,u.gear.length]),l:p.legends.map(l=>[l.d.slug,l.up?1:0,l.spent?1:0]),g:p.gigs.length,h:p.hand.length,e:p.eddies.length}))};
      const k=JSON.stringify(f.p);if(fr.length&&fr[fr.length-1].k===k){fr[fr.length-1].m=f.m;return}f.k=k;fr.push(f)};
    g.onLog=t=>{last=t;snap(t)};g.onUpd=()=>snap();
    (async()=>{let k=0;while(!g.win&&k<300){await gStartTurn();if(g.win)break;await gBotTurn(g.act);if(!g.win)await gEndTurn();k++}return 1})().catch(()=>0).then(x=>r=x);
    for(let q=0;q<20000&&r===null;q++)await Promise.resolve();
    snap();return{names:[nm(A),nm(B)],fr,win:g.win};
  }finally{window.setTimeout=ost;Math.random=orr;G=G0;GME=M0}
}
// 2.57: pokaz rusza po pierwszej partii, kolejne liczą się w tle (po jednej, żeby nie przycinać strony na telefonie)
function homeRecAll(){if(!HREC_P)HREC_P=(async()=>{await gLoad();await gLoadPL();const one=async s=>{try{const r=await homeRecord(s);if(r&&r.win&&r.fr.length>8)HREC.push(r)}catch(e){console.warn('demo',e)}};
  let i=0;while(i<HOME_GAMES.length&&!HREC.length)await one(HOME_GAMES[i++]);(async()=>{while(i<HOME_GAMES.length){await new Promise(r=>setTimeout(r,250));await one(HOME_GAMES[i++])}})();return HREC})();return HREC_P}
// 1.0216: pokaz partii = prawdziwy stół gry w ramce (index.html?watch=1, patrz gWatchBoot w 88-game-table.js);
// ramka ma stały „wirtualny” rozmiar (komputer 1280×790, telefon 430×930) i jest skalowana do szerokości bloku; rusza dopiero, gdy jest na ekranie
function homeDemoEl(big){
  if(window.WATCH)return el('div');
  let gi=0,ifr=null,vis=false;const fr=el('div',{class:'hwframe'}),lab=el('div',{class:'hdlab',text:'AFTERLIFE · pokaz: dwa boty grają nagrane partie (karty na rękach zakryte)'});
  const w=el('div',{class:'hdemo hwatch'+(big?' big':'')},lab,fr,el('div',{class:'hdbtns'},
    el('button',{type:'button',class:'mini',text:'Następna partia ⏭',onclick:()=>{gi++;load()}}),
    el('button',{type:'button',class:'primary',text:'Zagraj naprawdę ▶',onclick:()=>{const ov=w.closest('.artov');if(ov)ov.remove();goTab('game')}})));
  const size=()=>{if(!ifr)return;const W=fr.clientWidth||600,ph=W<620,vw=ph?430:1280,vh=ph?930:790,k=W/vw;ifr.style.width=vw+'px';ifr.style.height=vh+'px';ifr.style.transform='scale('+k+')';fr.style.height=Math.round(vh*k)+'px'};
  const load=()=>{fr.textContent='';ifr=el('iframe',{class:'hwifr',title:'Pokaz partii Afterlife',tabindex:'-1','aria-hidden':'true',loading:'lazy',src:'index.html?watch=1&g='+gi+'&v='+APP_VER+'#/start'});fr.append(ifr);size()};
  window.addEventListener('message',e=>{if(e.origin===location.origin&&ifr&&e.source===ifr.contentWindow&&e.data&&e.data.w==='done')gi=e.data.i});
  const send=v=>{try{ifr&&ifr.contentWindow.postMessage({w:'pause',v},location.origin)}catch(e){}};
  if('ResizeObserver'in window)new ResizeObserver(size).observe(fr);
  const io=new IntersectionObserver(es=>es.forEach(en=>{vis=en.isIntersecting;if(vis&&!ifr)load();else send(!vis)}),{rootMargin:'100px'});
  setTimeout(()=>io.observe(fr),0);document.addEventListener('visibilitychange',()=>send(document.hidden||!vis));
  return w;
}
function homeDemoElOld(){
  const w=el('div',{class:'hdemo hrec'},el('div',{class:'hdlab',text:'AFTERLIFE · partie botów (poziom 3, talie turniejowe)'}));
  const msg=el('div',{class:'hdmsg',text:'Wczytuję nagrane partie…'});w.append(msg);
  homeRecAll().then(R=>{if(!w.isConnected)return;if(!R.length){const o=homeDemoOld();w.replaceWith(o);return}homeReplay(w,R)}).catch(()=>{if(w.isConnected)w.replaceWith(homeDemoOld())});
  return w;
}
function homeReplay(w,R){
  let gi=0,fi=0;const lab=w.querySelector('.hdlab'),msg=w.querySelector('.hdmsg');msg.remove();
  const side=()=>{const nm=el('div',{class:'hdname'}),leg=el('div',{class:'hrleg'}),row=el('div',{class:'hdrow'}),gg=el('div',{class:'hdg'}),inf=el('span',{class:'hrinf'});return{nm,leg,row,gg,inf}};
  const S=[side(),side()],mid=el('div',{class:'hdmid'},S[1].gg,msg,S[0].gg),nx=el('button',{type:'button',class:'mini hrnext',text:'Następna partia ⏭',onclick:()=>{gi=(gi+1)%R.length;fi=0;draw()}});
  S[1].row.classList.add('op');S[0].row.classList.add('me');
  const head=s=>el('div',{class:'hrhead'},s.nm,s.leg,s.inf);
  w.append(head(S[1]),S[1].row,mid,S[0].row,head(S[0]),el('div',{class:'hrbar'},nx,el('button',{type:'button',class:'primary hdplay',text:'Zagraj naprawdę ▶',onclick:()=>goTab('game')})));
  const card=(slug,cls,pw)=>{const d=el('div',{class:'hdc in '+(cls||'')}),c=typeof bySlug!=='undefined'&&bySlug[slug];if(c){try{d.append(thumb(c,{fetch:true}))}catch(e){}d.onclick=()=>{try{colOpen(c)}catch(e){}};d.style.cursor='pointer'}else d.append(el('span',{class:'hrnm',text:GDATA[slug]?GDATA[slug].name:slug}));if(pw!=null)d.append(el('span',{class:'hdp',text:String(pw)}));d.title=(GDATA[slug]&&GDATA[slug].name)||'';return d};
  const KEEP=new Map();
  const draw=()=>{
    const G1=R[gi],f=G1.fr[fi];lab.textContent='AFTERLIFE · partia '+(gi+1)+'/'+R.length+' · '+G1.names[0]+' vs '+G1.names[1]+' · boty poz. 3';
    [0,1].forEach(o=>{const s=S[o],p=f.p[o];s.nm.textContent=G1.names[o]+(f.a===o&&!(fi===G1.fr.length-1)?' ◀':'');s.nm.classList.toggle('act',f.a===o);
      s.leg.textContent='';p.l.forEach(([sl,up,sp])=>s.leg.append(up?card(sl,'hrl'+(sp?' sp':'')):el('div',{class:'hdc in hrl hrback'})));
      s.inf.textContent='✋ '+p.h+' · € '+p.e;
      s.row.textContent='';p.f.forEach(([sl,pw,sp,ge])=>s.row.append(card(sl,(sp?'sp':'')+(ge?' gear':''),pw)));
      s.gg.textContent='';for(let i=0;i<7;i++)s.gg.append(el('span',{class:'hdd'+(i<p.g?' on':'')}))});
    const end=fi===G1.fr.length-1;msg.innerHTML='';
    if(end&&G1.win)msg.append(el('b',{text:G1.win.o<0?'REMIS':'WYGRYWA: '+G1.names[G1.win.o]}),el('small',{text:' · '+G1.win.why}));
    else{const m=String(f.m||'').replace(/—/g,'-').replace(/^\s*-\s*|\s*-\s*$/g,'');msg.append(/^Tura\s/.test(m)?'':el('small',{class:'hrt',text:'Tura '+f.t+' · '}),m)}   // 2.89: bez podwójnego „Tura 1 · Tura 1:”
  };
  const tick=()=>{if(!w.isConnected){clearInterval(homeDemo);homeDemo=null;return}
    if(!w.offsetParent||document.hidden)return;   // 2.62: nie liczymy, gdy pokazu nie widać (inna zakładka, karta w tle)
    const G1=R[gi];if(fi<G1.fr.length-1){fi++;draw()}else{if(!w._hold){w._hold=4;return}if(--w._hold>0)return;w._hold=0;gi=(gi+1)%R.length;fi=0;draw()}};
  if(homeDemo)clearInterval(homeDemo);draw();homeDemo=setInterval(tick,matchMedia('(prefers-reduced-motion: reduce)').matches?1800:900);   // 2.64: wolniej przy ograniczonych animacjach
}
const gShufH=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 2.46: „Twoja kolekcja dziś” - wartość, zmiana w 7 dni i karty, których cena najbardziej się ruszyła (tylko gdy w spisie są karty)
function homeMine(){
  try{
    if(!D.entries.length)return null;
    const T=colTrend(),RT=rate(),cut=Date.now()-7*864e5,by={};
    D.entries.forEach(e=>{const c=cardOf(e),h=histOf(e);if(!c||!h||h.length<2)return;
      let o=null;for(const x of h){if(x[0]<=cut)o=x[1];else break}if(o==null)o=h[0][1];const now=h[h.length-1][1],k=hkey(e);
      if(isFinite(o)&&isFinite(now)&&Math.abs(now-o)>=.05&&!by[k])by[k]={c,o,now,d:now-o}});
    const mv=Object.values(by).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,5),hits=mobWishHits(),sg=v=>(v>=0?'+':'-')+money(Math.abs(v));
    const tile=(v,l,cls)=>el('div',{class:'stat'},el('b',{class:cls||'',text:v}),el('span',{text:l}));
    return el('div',{class:'hmine'},el('h3',{class:'hh3',text:'Twoja kolekcja dziś'}),
      el('div',{class:'stats sttiles'},tile(money(T.now),'wartość ≈ '+(T.now*RT).toFixed(0)+' zł'),tile(T.n?sg(T.d):'bez zmian','w ostatnich 7 dniach',T.n?(T.d>=0?'pos':'neg'):''),
        hits?el('button',{type:'button',class:'hwish',text:'♥ '+hits+' z listy życzeń w cenie docelowej',onclick:()=>goTab('data','col')}):null,homeDeckTip()),
      mv.length?el('div',{class:'stcard'},el('div',{class:'stct',text:'Największe zmiany cen Twoich kart - 7 dni'}),...mv.map(x=>el('button',{type:'button',class:'hmv',onclick:()=>colOpen(x.c)},thumb(x.c,{fetch:true}),el('span',{text:x.c.name}),el('span',{class:'tl',text:money(x.o)+' → '+money(x.now)}),el('b',{class:x.d>=0?'pos':'neg',text:(x.d>=0?'▲ ':'▼ ')+money(Math.abs(x.d))})))):null);
  }catch(e){console.error(e);return null}
}
// 2.50: „Co nowego” - kilka ostatnich nowości z przyciskiem, który od razu je otwiera
const HOME_NEWS=[['🃏','Talie z prawdziwych kart','Złóż talię z kart, które masz - zobaczysz, czego brakuje i za ile. Wklej listę z Discorda albo wyślij link znajomym.',()=>goTab('data','deck')],
  ['🖼','Obrazek talii i kolekcji','Jednym kliknięciem PNG z kartami talii albo z najcenniejszymi kartami kolekcji - prosto na Discorda.',()=>goTab('data','deck')],
  ['🎲','Która droższa?','Minigra na Starcie: zgadnij droższą kartę. Nowość: „Dzienne 10” - te same pary dla wszystkich, wynik do porównania ze znajomymi.',()=>hlOpen()],
  ['🔎','Szybkie szukanie','Ctrl+K (na telefonie: Więcej → Szukaj): karta z ceną, zakładka albo poradnik w dwie sekundy. Klawisz „?” pokazuje wszystkie skróty.',()=>{try{qsOpen()}catch(e){}}]];
function homeNews(){return el('div',{class:'hnews'},el('h3',{class:'hh3',text:'Co nowego'}),el('div',{class:'hnewsg'},...HOME_NEWS.map(([i,t,d,f])=>el('button',{type:'button',class:'hn',onclick:f},el('span',{class:'hni',text:i}),el('b',{text:t}),el('span',{text:d})))))}
// 2.60: talia najbliższa skompletowania („Brakuje Ci 3 kart do …”)
function homeDeckTip(){try{if(typeof pdList!=='function'||!pdList().length)return null;const o=pdOwned();let best=null;
  pdList().forEach((d,i)=>{const S=pdSum(d,o);if(!S.m.length)return;if(!best||S.n<best.S.n)best={d,i,S}});if(!best)return null;
  const{d,i,S}=best;return el('button',{type:'button',class:'hwish hdeck',text:S.n?'🃏 Brakuje Ci '+S.n+' kart do talii „'+d.name+'”'+(S.cost?' (ok. '+money(S.cost)+')':''):'🃏 Talia „'+d.name+'” jest kompletna!',onclick:()=>{PD.edit=i;goTab('data','deck')}})}catch(e){return null}}
// 2.67: „Karta dnia” - ta sama dla wszystkich w danym dniu (z kart, które mają cenę), z ceną i informacją, czy jest w kolekcji
function homeCotd(){try{
  if(typeof DB==='undefined'||!DB.length)return null;const pool=DB.filter(c=>c.slug&&colMinPrice(c)!=null);if(!pool.length)return null;
  const d=new Date(),key=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),c=pool[Math.floor(hRand(key)()*pool.length)];
  const M=colModel(),o=M.own[colKey(c)],have=o?o.n:0,w=colWished(c);
  const im=thumb(c,{fetch:true});
  return el('div',{class:'hcotd',role:'button',tabindex:'0',onclick:()=>colOpen(c),onkeydown:e=>{if(e.key==='Enter')colOpen(c)}},
    im,el('div',{class:'hcotdt'},el('span',{class:'hkick',text:'KARTA DNIA · '+d.toLocaleDateString('pl-PL')}),el('b',{text:c.name}),
      el('span',{class:'tl',text:[TYPE_PL[c.type]||'',c.pl&&c.pl!==c.name?c.pl:''].filter(Boolean).join(' · ')}),
      el('span',{class:'hcotdp',text:'od '+money(colMinPrice(c))}),
      el('span',{class:have?'pos':'tl',text:have?'✓ Masz ją w kolekcji'+(have>1?' ('+have+')':''):(w?'♥ Na Twojej liście życzeń':'Nie masz jej jeszcze')})))
}catch(e){console.error(e);return null}}
// 2.84: minigra „Która droższa?” - dwie karty, zgadnij droższą (ceny z Cardmarketu); seria i rekord w localStorage (cp_hl_best)
function hlOpen(){
  const pool=DB.filter(c=>c.slug&&c.img&&colMinPrice(c)!=null);if(pool.length<4)return gToast('Ceny jeszcze się wczytują - spróbuj za chwilę.');
  let streak=0,best=Math.max(+(localStorage.getItem('cp_hl_best')||0),+SETT.hl||0),lock=false;
  const ov=el('div',{class:'artov hlov'}),box=el('div',{class:'artbox hlbox'}),close=()=>{document.removeEventListener('keydown',k);ov.remove()},k=e=>{if(e.key==='Escape')close();else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!/INPUT|TEXTAREA/.test(e.target.tagName||'')){const c=ov.querySelectorAll('.hlc');if(c.length===2){e.preventDefault();c[e.key==='ArrowLeft'?0:1].click()}}};
  const sc=el('div',{class:'hlsc'}),arena=el('div',{class:'hlar'}),msg=el('div',{class:'hlmsg'});
  const seen=[];   // 3.13: ostatnie 30 kart nie wraca od razu
  const pick=ex=>{const lim=streak<3?1e9:streak<8?6:3;let c;for(let i=0;i<200;i++){c=pool[Math.floor(Math.random()*pool.length)];const fresh=!seen.includes(c)||i>120;if(!ex){if(fresh)break;continue}const a=colMinPrice(c),b=colMinPrice(ex),r=Math.max(a,b)/Math.max(.01,Math.min(a,b));if(c!==ex&&fresh&&Math.abs(a-b)>=.01&&(r<=lim||i>150))break}seen.push(c);if(seen.length>30)seen.shift();return c};   // 2.91: im dłuższa seria, tym bliższe ceny
  const upd=()=>{sc.textContent='Seria: '+streak+' · Rekord: '+best};
  const round=()=>{lock=false;msg.textContent='Która karta jest droższa?'+(matchMedia('(hover:hover)').matches?' (← →)':'');msg.className='hlmsg';const a=pick(),b=pick(a);arena.textContent='';
    const side=(c,o)=>{const p=el('span',{class:'hlp',text:'?'}),w=el('button',{type:'button',class:'hlc','aria-label':c.name},thumb(c,{fetch:true}),el('b',{text:c.name}),p);w._p=p;
      w.onclick=()=>{if(lock)return;lock=true;const pa=colMinPrice(c),po=colMinPrice(o),ok=pa>=po;[...arena.children].forEach(x=>{if(x._p){x._p.textContent=money(x===w?pa:po)}});w.classList.add(ok?'ok':'bad');
        if(ok){streak++;if(streak>best){best=streak;try{localStorage.setItem('cp_hl_best',best)}catch(e){}if(best>(+SETT.hl||0)&&(best<=10||best%5===0)){SETT.hl=best;persistSettings()}}msg.textContent=(streak>=5&&streak%5===0?'🔥 '+streak+' z rzędu!':'✓ Dobrze!')+' · różnica '+money(Math.abs(pa-po));msg.className='hlmsg pos';try{gSnd&&gSnd('pick')}catch(e){}setTimeout(round,1300)}
        else{const got=streak;msg.textContent='✗ Pudło - seria: '+streak+' · różnica '+money(Math.abs(pa-po));msg.className='hlmsg neg';streak=0;arena.append(el('button',{type:'button',class:'primary hlagain',text:'Jeszcze raz',onclick:round}),
          got?el('button',{type:'button',class:'mini hlagain',text:'📋 Kopiuj wynik',onclick:e=>{const b=e.currentTarget,t='🎲 Która droższa? - moja seria: '+got+' (rekord: '+best+'). Pobijesz? '+location.origin+location.pathname;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='✓ Skopiowano'},()=>prompt('Skopiuj:',t))}}):'')}upd()};return w};   // 2.86: kopiuj wynik
    arena.append(side(a,b),el('span',{class:'hlvs',text:'VS'}),side(b,a));upd()};
  box.append(el('div',{class:'hlhead'},el('b',{text:'🎲 Która droższa?'}),sc,el('button',{type:'button',class:'mini',text:'📅 Dzienne 10',title:'Te same 10 par dla wszystkich dzisiaj',onclick:()=>{close();hlDaily()}}),el('button',{type:'button',class:'mini',text:'✕','aria-label':'Zamknij',onclick:close})),msg,arena,el('p',{class:'tl',text:'Najniższa cena wydania na Cardmarket. Klawisz Esc zamyka.'}));
  ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',k);document.body.append(ov);round()}
// 2.94: „Która droższa? - Dzienne 10”: te same 10 par dla wszystkich danego dnia (ziarno = data), wynik X/10 i siatka 🟩🟥 do skopiowania; raz dziennie (cp_hl_day)
// 1.0214: blok minigier na Starcie - baner + dwa jednakowe przyciski (tytuł i podpis)
const hlDaySub=(ok,stk)=>ok+'/10 ✓ zagrane dziś'+(stk>1?' · 🔥 '+stk+' dni z rzędu':'');
function homeHL(){const st=hlDayState(),day=new Date().toISOString().slice(0,10),done=st.d===day&&st.g,ok=done?(st.g.match(/🟩/g)||[]).length:0,best=+(localStorage.getItem('cp_hl_best')||0);
  const pair=(()=>{try{const pool=DB.filter(c=>c.slug&&c.img&&colMinPrice(c)!=null);if(pool.length<2)return null;const R=hRand(+day.replace(/-/g,'')+99),a=pool[Math.floor(R()*pool.length)];let b=a;while(b===a)b=pool[Math.floor(R()*pool.length)];
    return el('div',{class:'hlpair','aria-hidden':'true'},el('div',{class:'hlpc l'},thumb(a,{fetch:true})),el('span',{class:'hlpv',text:'?'}),el('div',{class:'hlpc r'},thumb(b,{fetch:true})))}catch(e){return null}})();
  const btn=(cls,ic,t,sub,fn)=>el('button',{type:'button',class:'hhlb '+cls,onclick:fn},el('span',{class:'hhli',text:ic}),el('span',{class:'hhlt'},el('b',{text:t}),el('small',{text:sub})));
  return el('section',{class:'hlpromo'},el('div',{class:'hlpbody'},pair,el('div',{class:'hlptx'},el('span',{class:'hlptag',text:'MINIGRA'}),el('h3',{text:'Która karta jest droższa?'}),
      el('p',{text:'Dwie karty - jedna droższa. Zgadnij i sprawdź, jak znasz ceny z Cardmarketu.'}))),
    el('div',{class:'hhlw'},btn('hhlg','🎲','Która droższa?',best?'Twój rekord: '+best:'Bez limitu - pobij rekord',hlOpen),
      btn('hhld','📅','Dzienne 10',done?hlDaySub(ok,st.s||1):'10 par dziennie, dla wszystkich',hlDaily)))}
// 3.05: stan „Dzienne 10” - lokalny albo z chmury (SETT.hld), wygrywa nowszy dzień
function hlDayState(){let st={};try{st=JSON.parse(localStorage.getItem('cp_hl_day')||'{}')}catch(e){}const c=typeof SETT!=='undefined'&&SETT.hld;if(c&&c.d&&(!st.d||c.d>st.d))st={d:c.d,g:c.d===st.d?st.g:'',s:c.s,b:Math.max(c.b||0,st.b||0)};return st}
function hlDaily(){
  const pool=DB.filter(c=>c.slug&&c.img&&colMinPrice(c)!=null).sort((a,b)=>a.slug.localeCompare(b.slug));if(pool.length<4)return gToast('Ceny jeszcze się wczytują - spróbuj za chwilę.');
  const d=new Date(),day=d.toISOString().slice(0,10),R=hRand(d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()+777),pairs=[];
  while(pairs.length<10){const a=pool[Math.floor(R()*pool.length)],b=pool[Math.floor(R()*pool.length)];if(a!==b&&Math.abs(colMinPrice(a)-colMinPrice(b))>=.01)pairs.push([a,b])}
  let st=hlDayState();
  const ov=el('div',{class:'artov hlov'}),box=el('div',{class:'artbox hlbox'}),close=()=>{document.removeEventListener('keydown',k);ov.remove()},k=e=>{if(e.key==='Escape')close();else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!/INPUT|TEXTAREA/.test(e.target.tagName||'')){const c=ov.querySelectorAll('.hlc');if(c.length===2){e.preventDefault();c[e.key==='ArrowLeft'?0:1].click()}}};
  const sc=el('div',{class:'hlsc'}),arena=el('div',{class:'hlar'}),msg=el('div',{class:'hlmsg'});let i=0,grid='';
  const share=()=>{const ok=(grid.match(/🟩/g)||[]).length,t='🎲 Która droższa? '+day+' - '+ok+'/10'+((st.s||1)>1?' 🔥'+st.s:'')+'\n'+grid+'\n'+location.origin+location.pathname;
    return el('button',{type:'button',class:'primary hlagain',text:'📋 Kopiuj wynik',onclick:e=>{const b=e.currentTarget;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='✓ Skopiowano'},()=>prompt('Skopiuj:',t))}})};
  const end=()=>{const ok=(grid.match(/🟩/g)||[]).length;let stk=st.s||1;   // 3.03: seria dni z rzędu (s) i najlepsza seria (b)
    if(st.d!==day){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);stk=st.d===y?(st.s||1)+1:1;st={d:day,g:grid,s:stk,b:Math.max(stk,st.b||0)};try{localStorage.setItem('cp_hl_day',JSON.stringify(st))}catch(e){}try{SETT.hld={d:st.d,s:st.s,b:st.b};persistSettings()}catch(e){}}document.querySelectorAll('.hhld small').forEach(b=>{b.textContent=hlDaySub(ok,stk)});
    msg.textContent='Wynik dnia: '+ok+'/10'+(ok===10?' - perfekcyjnie! 🔥':ok>=7?' - świetnie!':'');msg.className='hlmsg '+(ok>=5?'pos':'neg');arena.textContent='';arena.append(el('div',{class:'hlgrid',text:grid}),el('div',{class:'hlstk',text:'🔥 Seria: '+stk+' '+(stk===1?'dzień':'dni')+' z rzędu'+(st.b>stk?' · rekord: '+st.b:'')}),share(),el('button',{type:'button',class:'mini hlagain',text:'🎲 Graj dalej bez limitu',onclick:()=>{close();hlOpen()}}),el('div',{class:'tl',text:(()=>{const n=new Date(),m=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1)-n.getTime(),h=Math.floor(m/36e5),mi=Math.ceil(m%36e5/6e4);return 'Nowe pary za '+(h?h+' h ':'')+mi+' min. Te same dla wszystkich - porównaj wynik ze znajomymi.'})()}))};
  const round=()=>{if(i>=10)return end();sc.textContent='Para '+(i+1)+' / 10';msg.textContent='Która karta jest droższa?'+(matchMedia('(hover:hover)').matches?' (← →)':'');msg.className='hlmsg';arena.textContent='';const[a,b]=pairs[i];let lock=false;
    const side=(c,o)=>{const p=el('span',{class:'hlp',text:'?'}),w=el('button',{type:'button',class:'hlc','aria-label':c.name},thumb(c,{fetch:true}),el('b',{text:c.name}),p);w._p=p;
      w.onclick=()=>{if(lock)return;lock=true;const pa=colMinPrice(c),po=colMinPrice(o),ok=pa>=po;[...arena.children].forEach(x=>{if(x._p)x._p.textContent=money(x===w?pa:po)});w.classList.add(ok?'ok':'bad');grid+=ok?'🟩':'🟥';msg.textContent=(ok?'✓ Dobrze!':'✗ Pudło')+' · różnica '+money(Math.abs(pa-po));msg.className='hlmsg '+(ok?'pos':'neg');i++;setTimeout(round,1200)};return w};
    arena.append(side(a,b),el('span',{class:'hlvs',text:'VS'}),side(b,a))};
  box.append(el('div',{class:'hlhead'},el('b',{text:'📅 Dzienne 10'}),sc,el('button',{type:'button',class:'mini',text:'✕','aria-label':'Zamknij',onclick:close})),msg,arena);
  ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',k);document.body.append(ov);
  if(st.d===day&&st.g){grid=st.g;sc.textContent='Zagrane dzisiaj';end()}else round()}
