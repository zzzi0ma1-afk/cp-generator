/* KONTO (od 1.49): Konto → „Ustawienia konta” (nick, avatar, profil publiczny, przycisk Zapisz), baner profilu (Statystyki, Kolekcja),
   przycisk zakładki „Konto” z nickiem i avatarem, zakładka „Publiczne” (profile z Firestore: pub/{uid}).
   Dane: SETT.acc = {nick, av (data-URL 96×96), pub, st, bd}; zapis tylko przyciskiem „Zapisz” (persistSettings → też chmura). */
const ACC_DEF={nick:'',av:'',pub:false,st:true,bd:true,dk:false};
function accGet(){
  const a=Object.assign({},ACC_DEF,SETT.acc||{});
  if(!SETT.acc&&SETT.f){if('accpub'in SETT.f)a.pub=!!SETT.f.accpub;if('accpubst'in SETT.f)a.st=!!SETT.f.accpubst;if('accpubbd'in SETT.f)a.bd=!!SETT.f.accpubbd}   // wybór z 1.47
  return a;
}
// najważniejsze liczby (też do profilu publicznego)
function accSummary(){
  const E=D.entries,sum=E.reduce((s,e)=>s+e.price,0),packs=[...new Set(E.map(e=>e.pack))];
  const cost=packs.reduce((t,p)=>t+pcost(p),0),best=E.reduce((b,e)=>!b||e.price>b.price?e:b,null);
  let bgn=0,bgt=0;try{const B=stBadgeData();bgt=B.length;bgn=B.filter(b=>b[3]>=b[4]).length}catch(e){}
  return {n:E.length,u:new Set(E.filter(e=>e.slug).map(e=>e.slug)).size,tot:DB.filter(c=>c.slug).length,v:+sum.toFixed(2),p:packs.length,bal:+(sum*rate()-cost).toFixed(2),best:best?[best.name,+best.price.toFixed(2)]:null,bgn,bgt};
}
function accOwned(){const m={};D.entries.forEach(e=>{if(e.slug)m[e.slug]=(m[e.slug]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,400)}
function accAv(av,nick,cls){const w=el('span',{class:'accav '+(cls||'')});if(av)w.append(el('img',{src:av,alt:''}));else w.textContent=((nick||'?').trim().charAt(0)||'?').toUpperCase();return w}
function accStats(s){
  if(!s)return el('div',{class:'accbs'},el('span',{text:'statystyki ukryte'}));
  const it=(v,l)=>el('span',null,el('b',{text:v}),' '+l);
  return el('div',{class:'accbs'},it(String(s.n),'kart'),it(s.u+'/'+s.tot,'unikalnych'),it(money(s.v),'wartość'),it(String(s.p),'paczek'),
    el('span',null,el('b',{class:s.bal>=0?'pos':'neg',text:(s.bal>=0?'+':'')+s.bal.toFixed(2)+' zł'}),' bilans'),
    s.bgt?el('span',{class:'accbg',title:'Zdobyte odznaki'},'🏅 ',el('b',{text:s.bgn+'/'+s.bgt}),' odznak'):null,
    s.best?el('span',null,'najdroższa: ',el('b',{text:s.best[0]+' ('+money(s.best[1])+')'})):null,
    s.tot?accProg(s.u,s.tot):null);
}
// 1.55: pasek postępu kolekcji (unikalne / wszystkie karty)
function accProg(u,t){const p=Math.max(0,Math.min(100,u/t*100));const b=el('span',{class:'accpg',title:'Komplet kolekcji: '+u+' z '+t},el('i',{style:'width:'+p.toFixed(1)+'%'}));
  return el('span',{class:'accpw'},b,el('em',{text:p.toFixed(p<10?1:0)+'% kompletu'}))}
// baner profilu; opt.fold = strzałka w prawym górnym rogu (Kolekcja), stan w COLS.ban
function accBanner(opt){
  const a=accGet();if(!a.nick&&!a.av)return null;
  const b=el('div',{class:'accban'+(opt&&opt.fold&&COLS.ban?' fold':'')},el('div',{class:'accavc'},accAv(a.av,a.nick),bdgRow(bdgPinInfo())),el('div',{class:'accbi'},el('div',{class:'accbn',text:a.nick||'Twoje konto'}),accStats(accSummary())));
  if(opt&&opt.fold){
    const t=el('button',{type:'button',class:'accfold',title:'Schowaj / pokaż baner','aria-label':'Schowaj lub pokaż baner',text:'▲',onclick:()=>{COLS.ban=!COLS.ban;colSave();b.classList.toggle('fold',!!COLS.ban)}});
    b.append(t);
  }
  return b;
}
// przycisk zakładki „Konto”: nick + mały avatar (max 50% szerokości menu - CSS .acctab)
function accTabBtn(){
  const b=document.querySelector('.tab[data-tab="data"]');if(!b)return;const a=accGet();
  b.textContent='';
  if(a.nick||a.av){b.classList.add('acctab');b.append(accAv(a.av,a.nick,'sm'),el('span',{class:'acctn',text:a.nick||'Konto'}));b.title='Konto';}
  else{b.classList.remove('acctab');b.textContent='Konto'}
}
// zmniejszenie obrazka do 96×96 (wykadrowany środek)
function accImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),s=Math.min(im.width,im.height);x.imageSmoothingQuality='high';x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.86))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('To nie jest obrazek.'))};im.src=u})}

function accRender(){
  const root=$('kt-acc');if(!root)return;root.textContent='';
  const d=accGet();let dirty=false;
  const msg=el('div',{class:'msg accmsg'}),save=el('button',{type:'button',class:'primary accsave',text:'💾 Zapisz'});
  const mark=()=>{dirty=true;save.classList.add('dirty');msg.textContent='Masz niezapisane zmiany.';msg.className='msg accmsg'};
  const avBox=el('div',{class:'accavw'});const drawAv=()=>{avBox.textContent='';avBox.append(accAv(d.av,d.nick,'lg'))};drawAv();
  const nick=el('input',{type:'text',maxlength:'24',placeholder:'np. NightCityCollector',value:d.nick,'aria-label':'Nick'});
  nick.addEventListener('input',()=>{d.nick=nick.value.trim();drawAv();mark()});
  const fi=el('input',{type:'file',accept:'image/*'});fi.hidden=true;
  fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;try{d.av=await accImg(f);drawAv();mark()}catch(e){msg.textContent=e.message;msg.className='msg accmsg err'}};
  const pick=el('label',{class:'filebtn'},'🖼 Wybierz avatar',fi),rm=el('button',{type:'button',class:'mini',text:'Usuń avatar',onclick:()=>{d.av='';drawAv();mark()}});
  const cb=(v,lab,on)=>{const i=el('input',{type:'checkbox'});i.checked=!!v;i.onchange=()=>{on(i.checked);mark()};return el('label',{class:'chk'},i,' '+lab)};
  const sub=el('div',{class:'accsub'+(d.pub?' on':'')},el('div',{class:'acct',text:'Co ma być publiczne'}),cb(d.st,'Statystyki',v=>d.st=v),cb(d.bd,'Binder kart',v=>d.bd=v),cb(d.dk,'Moje talie',v=>d.dk=v));
  const pub=cb(d.pub,'Konto publiczne',v=>{d.pub=v;sub.classList.toggle('on',v)});pub.classList.add('accmain');
  save.onclick=async()=>{
    // 2.12: nick bez rozróżniania wielkości liter musi być wolny (nicks/{klucz} w Firestore), zarezerwowane tylko dla właściciela
    const nn=nickNorm(nick.value),bad=nickBad(nn),fail=t=>{msg.textContent=t;msg.className='msg accmsg err'};
    if(bad)return fail(bad);
    if(nn&&!(await nickFree(nn)))return fail('Nick „'+nn+'” jest już zajęty - wybierz inny.');
    if(nn&&CL.db&&CL.user){try{await nickClaim(nn,(SETT.acc||{}).nick)}catch(e){return fail('Nick „'+nn+'” jest już zajęty - wybierz inny.')}}
    nick.value=nn;d.nick=nn;SETT.acc=Object.assign({},SETT.acc||{},{nick:d.nick,av:d.av,pub:!!d.pub,st:!!d.st,bd:!!d.bd,dk:!!d.dk});persistSettings();
    dirty=false;save.classList.remove('dirty');accTabBtn();msg.className='msg accmsg';msg.textContent='Zapisano ✓';
    const r=await accPublish();if(r)msg.textContent='Zapisano ✓ · '+r.t,msg.className='msg accmsg'+(r.err?' err':'');
  };
  root.append(el('div',{class:'accbox'},el('h3',{class:'acch',text:'Ustawienia konta'}),
    el('div',{class:'accprof'},avBox,el('div',{class:'accpf'},el('label',null,'Nick',nick),el('div',{class:'accavb'},pick,rm))),
    pub,el('p',{class:'note accnote',text:'Twój profil (nick, avatar i wybrane niżej rzeczy) pojawi się w zakładce „Publiczne”. Żeby widzieli go inni, zaloguj się w „☁ Chmura”.'}),(()=>{const uid=CL.user&&CL.user.uid;if(!(d.pub&&uid))return '';const b=el('button',{type:'button',class:'mini pubsh accsh',text:'🔗 Udostępnij mój profil'});b.onclick=()=>pubShare(uid,d.nick,b);return b})(),sub,
    (()=>{const u=CL.user&&CL.user.uid;if(!u)return '';const c=el('button',{type:'button',class:'mini',text:'Kopiuj'});c.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{c.textContent='Skopiowano ✓'},()=>prompt('Twój UID:',u))};
      return el('div',{class:'accuid'},el('span',{text:'Twój UID:'}),el('code',{text:u}),c,IS_OWNER?el('span',{text:'· 🔒 właściciel'}):null)})(),
    el('div',{class:'accfoot'},msg,save)));
}
// wysyłka profilu do Firestore (pub/{uid}); zwraca {t, err} z opisem
async function accPublish(){
  const a=accGet();
  if(!CL.db||!CL.user)return a.pub?{t:'profil widać tylko u Ciebie - zaloguj się w „☁ Chmura”, aby zobaczyli go inni'}:null;
  const ref=CL.db.collection('pub').doc(CL.user.uid);
  try{
    if(a.pub&&(a.nick||a.av)){await ref.set({nick:nickNorm(a.nick),av:a.av||'',pin:bdgPinInfo(),st:a.st?accSummary():null,bd:a.bd?accOwned().map(x=>x.join('*')):null,dk:a.dk?pubDecks():null,t:Date.now()});return{t:'profil publiczny zaktualizowany'}}
    if(a.pub)return{t:'ustaw nick lub avatar, aby profil pojawił się w „Publiczne”'};
    await ref.delete();return{t:'profil usunięty z „Publiczne”'};
  }catch(e){return{err:true,t:'chmura odrzuciła zapis profilu ('+(e.code||e.message)+'). Właściciel strony musi dodać w Firebase → Firestore → Rules: match /pub/{uid} { allow read: if true; allow write: if request.auth.uid == uid; }'}}
}

// ---------- zakładka „Publiczne” ----------
// 1.54: link do profilu (?u=uid) - udostępnianie (menu systemowe na telefonie, inaczej kopiowanie)
function pubLink(id){return location.origin+location.pathname+'?u='+encodeURIComponent(id)}
function pubShare(id,nick,b){const u=pubLink(id),done=t=>{b.textContent=t;setTimeout(()=>b.textContent='🔗 Udostępnij',1800)};
  if(navigator.share){navigator.share({title:(nick||'Profil')+' - Cyberpunk TCG',url:u}).catch(()=>{});return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>done('Skopiowano link ✓'),()=>{prompt('Link do profilu:',u)})}
function pubCard(p,mine,id){
  const s=p.st||null,bd=(p.bd||[]).map(x=>{const[k,n]=String(x).split('*');return[k,+n||1]}).filter(x=>bySlug[x[0]]);
  const card=el('div',{class:'accban pubc'+(mine?' mine':'')},el('div',{class:'accavc'},accAv(p.av,p.nick),bdgRow(p.pin)),el('div',{class:'accbi'},el('div',{class:'accbn'},p.nick||'Bez nicku',mine?el('span',{class:'pubme',text:'Ty'}):null),accStats(s)));
  const wrap=el('div',{class:'pubw'},card);wrap.dataset.n=normS(p.nick||'');
  if(bd.length){
    let g=null;const b=el('button',{type:'button',class:'mini pubbd',text:'Binder ('+bd.length+') ▼'});
    b.onclick=()=>{if(g){g.remove();g=null;b.textContent='Binder ('+bd.length+') ▼';return}g=el('div',{class:'pubgrid'},bd.map(([k,n])=>{const c=bySlug[k];const t=el('div',{class:'pubt',title:c.name+(n>1?' ×'+n:'')},thumb(c,{fetch:true}),n>1?el('span',{class:'cc-n',text:'×'+n}):null);t.onclick=()=>colOpen(c);if(!mine&&!pubMyCnt()[k])t.classList.add('pubneed');return t}));wrap.append(g);b.textContent='Binder ('+bd.length+') ▲'};
    card.querySelector('.accbi').append(b);
  }
  if(!mine&&bd.length){try{const W=colWish(),hit=bd.filter(([k])=>bySlug[k]&&W[colKey(bySlug[k])]).map(x=>bySlug[x[0]]);   // 2.77: karty z mojej listy życzeń
    if(hit.length){const h=el('span',{class:'pubwish',title:'Z Twojej listy życzeń: '+hit.map(c=>c.name).join(', '),text:'♥ Ma '+hit.length+' z Twojej listy życzeń'});card.querySelector('.accbi').append(h);card.dataset.wish=hit.length}}catch(e){}}
  if(!mine&&bd.length&&D.entries.length){   // 1.81: pomocnik wymiany
    const my=pubMyCnt(),their=new Set(bd.map(x=>x[0])),need=bd.filter(([k])=>!my[k]).map(x=>x[0]),give=Object.keys(my).filter(k=>my[k]>=2&&!their.has(k)&&bySlug[k]);
    if(need.length||give.length){let tp=null;const tb=el('button',{type:'button',class:'mini pubtr',text:'🔄 Wymiana: '+need.length+' ⇄ '+give.length});
      tb.title='Ma karty, których Tobie brakuje ('+need.length+') · Twoje duplikaty, których nie ma ('+give.length+')';
      const grid=(arr)=>el('div',{class:'pubgrid'},arr.map(k=>{const c=bySlug[k],t=el('div',{class:'pubt',title:c.name},thumb(c,{fetch:true}));t.onclick=()=>colOpen(c);return t}));
      tb.onclick=()=>{if(tp){tp.remove();tp=null;return}tp=el('div',{class:'pubtrp'},
        el('div',{class:'stsub',text:'Ma, a Tobie brakuje ('+need.length+')'}),need.length?grid(need):el('p',{class:'tl',text:'-'}),
        el('div',{class:'stsub',text:'Twoje duplikaty, których nie ma ('+give.length+')'}),give.length?grid(give):el('p',{class:'tl',text:'-'}),
        el('p',{class:'tl',text:'Duplikat = masz co najmniej 2 sztuki. Dogadajcie się np. na grupie lub Discordzie.'}));card.after(tp)};
      card.querySelector('.accbi').append(tb)}}
  if(Array.isArray(p.dk)&&p.dk.length){   // 2.54: talie na profilu - podgląd i zapis u siebie
    let g=null;const b=el('button',{type:'button',class:'mini pubdk',text:'Talie ('+p.dk.length+') ▼'});
    b.onclick=()=>{if(g){g.remove();g=null;b.textContent='Talie ('+p.dk.length+') ▼';return}b.textContent='Talie ('+p.dk.length+') ▲';
      g=el('div',{class:'pubtrp'},...p.dk.map(x=>{let o;try{o=JSON.parse(x)}catch(e){return null}const[nm,lg,cs]=o,n=cs.reduce((s,c)=>s+c[1],0);
        return el('div',{class:'pubdkr'},el('div',{class:'pdlegs'},...lg.slice(0,3).map(s=>bySlug[s]?thumb(bySlug[s],{fetch:true}):el('span',{class:'pdempty'}))),el('div',{},el('b',{text:nm}),el('small',{class:'tl',text:' · '+n+' kart'})),
          el('button',{type:'button',class:'mini',text:'⬇ Zapisz u siebie',onclick:e=>{const dk={name:String(nm).slice(0,60),legends:lg.filter(s=>bySlug[s]).slice(0,3),cards:[]};cs.forEach(([s,k])=>{if(bySlug[s])for(let i=0;i<Math.min(3,k);i++)dk.cards.push(s)});pdList().push(dk);pdSave();e.currentTarget.textContent='✓ Zapisano w Konto → Talie'}}))}).filter(Boolean));card.after(g)};
    card.querySelector('.accbi').append(b)}
  if(id){const sb=el('button',{type:'button',class:'mini pubsh',text:'🔗 Udostępnij'});sb.onclick=()=>pubShare(id,p.nick,sb);card.querySelector('.accbi').append(sb);wrap.dataset.u=id}
  return wrap;
}
let pubTry=0;
async function renderPublic(){
  const root=$('pubroot');if(!root)return;root.textContent='';
  root.append(el('h2',{class:'pubh',text:'Publiczne profile'}),el('p',{class:'sub',text:'Konta kolekcjonerów, którzy włączyli „Konto publiczne” w Konto → Ustawienia konta.'}));
  const PS=[['t','Najnowsze'],['v','Największa wartość'],['u','Najwięcej unikalnych'],['bal','Najlepszy bilans'],['bgn','Najwięcej odznak'],['wish','Najwięcej z mojej listy życzeń']];
  const sel=el('select',{'aria-label':'Sortuj profile'},...PS.map(([k,t])=>{const o=el('option',{value:k,text:t});if(k===(window.PUB_SORT||'t'))o.selected=true;return o}));
  sel.onchange=()=>{window.PUB_SORT=sel.value;renderPublic()};
  const pq=el('input',{type:'text',placeholder:'szukaj nicku',autocapitalize:'off',spellcheck:'false',enterkeyhint:'search','aria-label':'Szukaj profilu po nicku',value:window.PUB_Q||''});
  const pqf=()=>{window.PUB_Q=pq.value;const q=normS(pq.value);let n=0;root.querySelectorAll('.pubw').forEach(w=>{const ok=!q||(w.dataset.n||'').includes(q);w.hidden=!ok;if(ok)n++});const e=root.querySelector('.pubnone');if(e)e.hidden=!!n||!q};
  pq.addEventListener('input',pqf);
  root.append(el('div',{class:'pubtools'},el('label',{class:'pubsort'},'Sortuj ',sel),el('label',{class:'pubq'},pq)),el('p',{class:'tl pubnone',hidden:'',text:'Brak profilu o takim nicku.'}));
  setTimeout(pqf,0);window.PUB_F=pqf;
  if(IS_OWNER)root.append(privBar());   // 1.0234: podgląd kont niepublicznych (36a-private.js)
  const list=el('div',{class:'publist'});root.append(list);
  const a=accGet(),uid=CL.user&&CL.user.uid;
  if(!a.pub)list.append(el('div',{class:'pubcta'},el('span',{text:'Twojego profilu tu jeszcze nie ma. Pokaż kolekcję innym i znajdź osoby do wymiany.'}),el('button',{type:'button',class:'mini',text:'Włącz profil publiczny →',onclick:()=>{const tb=document.querySelector('.tab[data-tab="data"]');if(tb)tb.click();ktShow('acc');window.scrollTo(0,0)}})));   // 1.98
  if(a.pub&&(a.nick||a.av))list.append(pubCard({nick:a.nick,av:a.av,pin:bdgPinInfo(),st:a.st?accSummary():null,bd:a.bd?accOwned().map(x=>x.join('*')):null,dk:a.dk?pubDecks():null},true,uid));
  const note=el('p',{class:'note'});root.append(note);
  if(!CL.db){if(pubTry++<6){note.textContent='Łączenie z chmurą…';setTimeout(()=>{if($('tab-public').classList.contains('on'))renderPublic()},1500)}else note.textContent='Brak połączenia z chmurą - widać tylko Twój profil.';return}
  pubTry=0;note.textContent='Wczytywanie profili…';
  try{
    const q=await CL.db.collection('pub').orderBy('t','desc').limit(60).get();let n=0;
    const arr=[];q.forEach(doc=>{if(doc.id!==uid)arr.push([doc.id,doc.data()])});
    const k=window.PUB_SORT||'t';
    if(k==='wish'){const Wl=colWish(),wn=d=>(d.bd||[]).reduce((s,x)=>{const c=bySlug[String(x).split('*')[0]];return s+(c&&Wl[colKey(c)]?1:0)},0);arr.forEach(x=>x[2]=wn(x[1]));arr.sort((x,y)=>y[2]-x[2])}   // 2.78
    else if(k!=='t')arr.sort((x,y)=>((y[1].st||{})[k]??-1e9)-((x[1].st||{})[k]??-1e9));
    const want=new URLSearchParams(location.search).get('u');
    if(want&&want!==uid&&!arr.some(x=>x[0]===want)){try{const d=await CL.db.collection('pub').doc(want).get();if(d.exists)arr.unshift([want,d.data()])}catch(e){}}
    arr.forEach(([id,d])=>{list.append(pubCard(d,false,id));n++});
    {const own=a.pub&&a.dk?[[uid,{dk:pubDecks()}]]:[];const pt=pubTopCards(own.concat(arr));if(pt)list.after(pt)}   // 2.93try{window.PUB_F&&window.PUB_F()}catch(e){}
    if(want){const w=list.querySelector('[data-u="'+CSS.escape(want)+'"]');if(w){w.classList.add('pubhi');setTimeout(()=>smoothEl?smoothEl(w,80):w.scrollIntoView(),100)}}
    if(IS_OWNER&&PRIV.on&&list.isConnected)root.append(privList(new Set(arr.map(x=>x[0]).concat(uid||[]))));
    note.textContent=n||list.children.length?'':'Nikt jeszcze nie udostępnił profilu. Włącz „Konto publiczne” w Konto → Ustawienia konta.';
  }catch(e){note.textContent='Nie udało się wczytać profili innych osób ('+(e.code||e.message)+').'}
}
document.addEventListener('DOMContentLoaded',()=>{try{accTabBtn()}catch(e){}});

function pubMyCnt(){const m={};D.entries.forEach(e=>{if(e.slug)m[e.slug]=(m[e.slug]||0)+1});return m}
// 2.54: talie do profilu publicznego (maks. 6, w zwartej postaci: [nazwa, legendy, [[karta, kopie]…]])
function pubDecks(l){if(!l&&typeof pdList!=='function')return null;return (l||pdList()).slice(0,6).map(d=>{const n={};d.cards.forEach(s=>n[s]=(n[s]||0)+1);return JSON.stringify([String(d.name||'Talia').slice(0,60),d.legends.slice(0,3),Object.entries(n)])})}
// 2.93: „Najczęściej w taliach społeczności” - karty z opublikowanych talii (pole dk w profilach publicznych)
function pubTopCards(arr){try{const cnt={},leg={};let nd=0;
  arr.forEach(([,d])=>(d.dk||[]).forEach(js=>{try{const[,L,C]=JSON.parse(js);nd++;const seen=new Set();(L||[]).forEach(s=>{if(bySlug[s]&&!seen.has(s)){seen.add(s);leg[s]=(leg[s]||0)+1}});(C||[]).forEach(([s])=>{if(bySlug[s]&&!seen.has(s)){seen.add(s);cnt[s]=(cnt[s]||0)+1}})}catch(e){}}));
  if(nd<2)return null;const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const row=([s,n])=>{const c=bySlug[s];return el('button',{type:'button',class:'hmv',onclick:()=>colOpen(c)},thumb(c,{fetch:true}),el('span',{text:c.name}),el('span',{class:'tl',text:n+' z '+nd+' talii'}))};
  const tl=top(leg),tc=top(cnt);if(!tl.length&&!tc.length)return null;
  return el('div',{class:'stcard pubtop'},el('div',{class:'stct',text:'Najczęściej w taliach społeczności'}),el('div',{class:'tl',text:'Z '+nd+' talii opublikowanych w profilach. Kliknij kartę, by zobaczyć cenę.'}),
    tl.length?el('div',{class:'stsub',text:'Legendy'}):null,...tl.map(row),tc.length?el('div',{class:'stsub',text:'Karty'}):null,...tc.map(row))}catch(e){console.error(e);return null}}
