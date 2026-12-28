/* 1.0234: „Publiczne” - podgląd kont NIEPUBLICZNYCH, tylko dla właściciela strony i tylko do odczytu.
   Lista: zapytanie po grupie kolekcji „m” (users/{uid}/m/settings i /packs), karty (users/{uid}/e) dopiero po kliknięciu.
   Przyciski ukrywa IS_OWNER, ale dostępu pilnują reguły Firestore (docs/firestore.rules: users + {path=**}/m).
   Nic nie zapisuje się w przeglądarce: PRIV żyje do odświeżenia strony, a po wylogowaniu właściciela czyści je privReset. */
const PRIV={on:false,data:null,busy:null,err:'',sum:{}};
function privReset(){PRIV.on=false;PRIV.data=null;PRIV.busy=null;PRIV.err='';PRIV.sum={};const t=$('tab-public');if(document.querySelector('.privbar')&&t&&t.classList.contains('on'))renderPublic();else document.querySelectorAll('.privbar,.privsec').forEach(e=>e.remove())}
const privJson=s=>{try{return JSON.parse(s||'{}')||{}}catch(e){return{}}};
function privLoad(){   // [{id, acc, meta, decks, cost}]
  return PRIV.busy||(PRIV.busy=(async()=>{
    PRIV.err='';
    try{const q=await CL.db.collectionGroup('m').get(),U={};
      q.forEach(d=>{const r=d.ref.parent.parent;if(!r||r.parent.id!=='users')return;const u=U[r.id]=U[r.id]||{id:r.id,acc:{},meta:{},decks:[]};
        if(d.id==='settings'){const s=privJson(d.data().json);u.acc=s.acc||{};u.decks=Array.isArray(s.pdecks)?s.pdecks:[];u.cost=s.f?parsePrice(String(s.f.dpackcost||'')):null}
        else if(d.id==='packs')u.meta=privJson(d.data().json)});
      if(IS_OWNER)PRIV.data=Object.values(U);
    }catch(e){PRIV.err=e.code||e.message||String(e)}
    PRIV.busy=null;
  })());
}
// karty i statystyki jednego konta (liczone jak accSummary, ale z danych tego konta)
async function privCards(u){
  const q=await CL.db.collection('users').doc(u.id).collection('e').get(),E=[];q.forEach(d=>E.push(d.data()));
  const cnt={};E.forEach(e=>{if(e.slug)cnt[e.slug]=(cnt[e.slug]||0)+1});
  const packs=[...new Set(E.map(e=>e.pack))],sum=E.reduce((s,e)=>s+(+e.price||0),0),best=E.reduce((b,e)=>!b||e.price>b.price?e:b,null);
  const cost=packs.reduce((t,p)=>{const m=u.meta[p]||{};return t+(m.cost!=null?+m.cost:m.type==='topper'?0:u.cost!=null?u.cost:packCost())},0);
  return{bd:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(x=>x.join('*')),
    st:{n:E.length,u:Object.keys(cnt).length,tot:DB.filter(c=>c.slug).length,v:+sum.toFixed(2),p:packs.length,bal:+(sum*rate()-cost).toFixed(2),best:best?[best.name,+(+best.price||0).toFixed(2)]:null}};
}
function privBar(){
  const b=el('button',{type:'button',class:'mini','aria-pressed':String(PRIV.on),text:PRIV.on?'🔒 Ukryj niepubliczne konta':'🔒 Pokaż niepubliczne konta',onclick:()=>{PRIV.on=!PRIV.on;if(PRIV.on&&PRIV.err){PRIV.err='';PRIV.data=null}renderPublic()}});
  return el('div',{class:'privbar own-only'},b,PRIV.on&&PRIV.data?el('button',{type:'button',class:'mini',text:'⟳ Odśwież',onclick:()=>{PRIV.data=null;PRIV.sum={};renderPublic()}}):null,el('small',{class:'tl',text:'Widzisz to tylko Ty. Podgląd bez możliwości zmian.'}));
}
function privCard(u){
  const c=PRIV.sum[u.id],nick=u.acc.nick||'',decks=u.decks.filter(d=>d&&Array.isArray(d.cards)&&Array.isArray(d.legends));
  const w=pubCard({nick:nick||'Bez nicku ('+u.id.slice(0,6)+')',av:u.acc.av||'',st:c?c.st:null,bd:c?c.bd:null,dk:pubDecks(decks)},false,null);
  w.classList.add('privw');w.querySelector('.accbn').append(el('span',{class:'privtag',text:u.acc.pub?'publiczne, bez profilu na liście':'🔒 niepubliczne'}));
  if(!c){const s=w.querySelector('.accbs'),n=Object.keys(u.meta).length;s.textContent='';if(n)s.append(el('span',null,'zapisane paczki: ',el('b',{text:String(n)})));
    s.append(el('button',{type:'button',class:'mini privgo',text:'Pokaż kolekcję',onclick:async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Wczytuję…';
      try{const r=await privCards(u);if(!IS_OWNER)return;PRIV.sum[u.id]=r;w.replaceWith(privCard(u))}catch(x){b.disabled=false;b.textContent='Nie udało się - spróbuj ponownie';console.warn('priv:',x&&(x.code||x.message))}}}))}
  return w;
}
function privList(skip){
  const sec=el('div',{class:'privsec own-only'},el('h3',{class:'sth',text:'🔒 Niepubliczne konta'})),info=t=>sec.append(el('p',{class:'note',text:t}));
  if(PRIV.err){
    if(PRIV.err==='permission-denied'){info('Baza nie pozwala jeszcze na ten podgląd. Wklej nowe reguły w Firebase → Firestore Database → Rules → Publish, a potem kliknij „Ukryj” i „Pokaż”.');
      sec.append(el('a',{href:'https://github.com/zzzi0ma1-afk/cp-generator/blob/main/docs/firestore.rules',target:'_blank',rel:'noopener',text:'Otwórz plik z regułami (docs/firestore.rules)'}))}
    else info('Nie udało się wczytać kont ('+PRIV.err+').');
    return sec}
  if(!PRIV.data){info('Wczytuję konta…');privLoad().then(()=>{if(IS_OWNER&&PRIV.on&&$('tab-public').classList.contains('on'))renderPublic()});return sec}
  const l=PRIV.data.filter(u=>!skip.has(u.id)).sort((a,b)=>(b.acc.nick?1:0)-(a.acc.nick?1:0)||String(a.acc.nick||'').localeCompare(String(b.acc.nick||''),'pl'));
  info(l.length?'Liczba kont: '+l.length+'. Karty wczytują się po kliknięciu „Pokaż kolekcję”.':'Nie ma innych kont.');
  sec.append(el('div',{class:'publist'},...l.map(privCard)));setTimeout(()=>{try{window.PUB_F&&window.PUB_F()}catch(e){}},0);
  return sec;
}
