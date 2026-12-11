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
  R.append(hero,...[homeMine()].filter(Boolean),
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
function homeDemoEl(){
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
        hits?el('button',{type:'button',class:'hwish',text:'♥ '+hits+' z listy życzeń w cenie docelowej',onclick:()=>goTab('data','col')}):null),
      mv.length?el('div',{class:'stcard'},el('div',{class:'stct',text:'Największe zmiany cen Twoich kart - 7 dni'}),...mv.map(x=>el('button',{type:'button',class:'hmv',onclick:()=>colOpen(x.c)},thumb(x.c,{fetch:true}),el('span',{text:x.c.name}),el('span',{class:'tl',text:money(x.o)+' → '+money(x.now)}),el('b',{class:x.d>=0?'pos':'neg',text:(x.d>=0?'▲ ':'▼ ')+money(Math.abs(x.d))})))):null);
  }catch(e){console.error(e);return null}
}
