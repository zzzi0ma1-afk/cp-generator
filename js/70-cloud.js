/* CHMURA Firebase: logowanie (Google/e-mail), synchronizacja kart/paczek/ustawień/okładek (cloudApply/cloudPush), okno ☁ Chmura. */
/* ======================= CHMURA (Firebase) - wspólne dane na telefonie i komputerze ======================= */
const CK='cp_cloud_cfg',FB_VER='10.12.2';
const FB_DEFAULT={apiKey:"AIzaSyCewgiX1HGzKWb3hGlgseW7TOpWCQ5NYfE",authDomain:"zzzi0ma1-cp-generator.firebaseapp.com",projectId:"zzzi0ma1-cp-generator",storageBucket:"zzzi0ma1-cp-generator.firebasestorage.app",messagingSenderId:"441312253809",appId:"1:441312253809:web:84b0febb7601dfcb1008d0"};
const fbErr=e=>({'auth/invalid-credential':'Zły e-mail lub hasło.','auth/wrong-password':'Zły e-mail lub hasło.','auth/user-not-found':'Nie ma takiego konta.','auth/email-already-in-use':'Takie konto już istnieje - zaloguj się.','auth/weak-password':'Hasło za krótkie (min. 6 znaków).','auth/invalid-email':'Niepoprawny adres e-mail.','auth/missing-password':'Wpisz hasło.','auth/operation-not-allowed':'Logowanie e-mailem nie jest włączone w Firebase.','auth/popup-closed-by-user':'Zamknięto okno logowania.','auth/network-request-failed':'Brak połączenia z internetem.'}[e&&e.code]||(e&&e.message)||String(e));
function loadScript(u){return new Promise((res,rej)=>{const t=document.createElement('script');t.src=u;t.onload=res;t.onerror=()=>rej(new Error('Nie udało się pobrać '+u));document.head.append(t)})}
async function fbLoad(){if(window.firebase&&firebase.firestore)return;for(const m of['app','auth','firestore'])await loadScript('https://www.gstatic.com/firebasejs/'+FB_VER+'/firebase-'+m+'-compat.js')}
function parseCfg(t){
  const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error('Nie znaleziono konfiguracji - powinna zaczynać się od {.');
  const j=m[0].replace(/'/g,'"').replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":').replace(/,\s*\}/g,'}'),o=JSON.parse(j);
  if(!o.apiKey||!o.projectId)throw new Error('W konfiguracji brakuje apiKey lub projectId.');return o;
}
const ser=(e,o)=>JSON.stringify([e.id,e.pack,e.name,e.slug||null,e.ps||null,e.price,e.ts,o,e.rar||null,e.p0==null?null:e.p0]);
const eDoc=(e,o)=>({id:e.id,pack:e.pack,name:e.name,slug:e.slug||null,ps:e.ps||null,price:e.price,ts:e.ts,o,rar:e.rar||null,...(e.p0!=null?{p0:e.p0}:{})});
function cmsg(t,err){CL.msg=t;CL.err=!!err;const e=$('cloudstat');if(e){e.textContent=t;e.style.color=err?'#ff5a7e':''}cloudBtnLbl()}
// 2.12: przycisk w nagłówku - „Zaloguj / Zarejestruj” dla niezalogowanych, „☁ Konto ✓” po zalogowaniu
function cloudBtnLbl(){const b=$('cloudbtn');if(!b)return;const inn=!!CL.user;b.dataset.st=inn?'in':'out';b.textContent=inn?'☁ Konto'+(CL.err?' ⚠':' ✓'):'Zaloguj / Zarejestruj';b.title=inn?'Chmura - konto i synchronizacja':'Zaloguj się lub załóż konto (synchronizacja kolekcji, profil publiczny)'}
function cloudDirty(){if(!CL.on||CL.applying)return;CL.dirty=true;clearTimeout(CL.t);CL.t=setTimeout(cloudPush,900)}
function localSave(){try{localStorage.setItem(LS,JSON.stringify(D))}catch(e){}}
function cloudStop(){CL.on=false;(CL.unsub||[]).forEach(f=>f());CL.unsub=[]}
async function cloudStart(cfg){
  await fbLoad();if(!firebase.apps.length)firebase.initializeApp(cfg);
  CL.auth=firebase.auth();CL.db=firebase.firestore();
  CL.auth.onAuthStateChanged(u=>{CL.user=u;try{ownCheck(u)}catch(e){}try{cloudBtnLbl()}catch(e){}try{if(u)localStorage.setItem('cp_cl_u','1');else localStorage.removeItem('cp_cl_u')}catch(e){}const ng=document.querySelector('.clnag');if(u&&ng)ng.remove();if(u)cloudListen();else{cloudStop();cmsg('Niezalogowano w chmurze.')}});
}
function cloudListen(){
  cloudStop();CL.root=CL.db.collection('users').doc(CL.user.uid);CL.on=true;CL.snap={};CL.synced=false;CL.dirty=false;CL.pushing=false;CL.last={e:{},a:{},m:null,s:null};CL.unsub=[];
  let ch=false;D.entries.forEach(e=>{if(e.id<1e12){e.id=uid();ch=true}});if(ch)localSave();   // stare numery (1,2,3…) zamieniamy na unikalne, żeby karty z dwóch urządzeń się nie myliły
  for(const k of['e','a','m'])CL.unsub.push(CL.root.collection(k).onSnapshot(sn=>{CL.snap[k]=sn;if(sn.metadata&&sn.metadata.hasPendingWrites)return;cloudApply()},e=>cmsg('Błąd chmury: '+(e.message||e),true)));
  cmsg('Łączę z chmurą…');
}
function cloudApply(){
  if(CL.dirty||CL.pushing||!CL.on)return;const S=CL.snap;if(!S.e||!S.a||!S.m)return;
  const ae=document.activeElement;   // ktoś właśnie pisze w zakładce Dane - odłóż zastosowanie zmian z chmury, żeby nie zniknęła wpisywana liczba
  if(CL.synced&&ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.closest&&ae.closest('#tab-data')&&(CL.defer=(CL.defer||0)+1)<=20){clearTimeout(CL.dt);CL.dt=setTimeout(cloudApply,700);return}
  CL.defer=0;CL.applying=true;let needPush=false,changed=!CL.synced;
  try{
    const cloud=[];S.e.forEach(d=>cloud.push(d.data()));cloud.sort((a,b)=>(a.o||0)-(b.o||0));
    const ids=new Set(cloud.map(x=>String(x.id))),loc=CL.synced?[]:D.entries.filter(e=>!ids.has(String(e.id)));
    const newE=cloud.map(({o,...r})=>r).concat(loc);if(loc.length)needPush=true;
    if(newE.length!==D.entries.length||newE.some((e,i)=>ser(e,i)!==ser(D.entries[i],i))){D.entries=newE;changed=true}
    CL.last.e={};cloud.forEach(x=>{CL.last.e[String(x.id)]=ser(x,x.o)});
    let mp=null,ms=null,mg=null;S.m.forEach(d=>{if(d.id==='packs')mp=d.data().json;if(d.id==='settings')ms=d.data().json;if(d.id==='game')mg=d.data().json});
    // 2.47: postęp Afterlife. Pierwsze połączenie: zostaje zapis z większym postępem. Potem: zmiana z innego urządzenia, ale nie w trakcie partii.
    if(typeof GSV!=='undefined'){const lj=JSON.stringify(GSV);
      if(mg==null)needPush=true;
      else if(!CL.synced){if(gsScore(JSON.parse(mg))>=gsScore(GSV)){if(mg!==lj)gsAdopt(JSON.parse(mg))}else needPush=true;CL.last.g=mg}
      else if(mg!==CL.last.g){CL.last.g=mg;if(mg!==lj&&!(typeof G!=='undefined'&&G&&!G.over))gsAdopt(JSON.parse(mg))}}
    if(mp!=null){if(mp!==JSON.stringify(D.meta||{})){D.meta=JSON.parse(mp||'{}');changed=true}CL.last.m=mp}else if(Object.keys(D.meta||{}).length)needPush=true;
    const art={};S.a.forEach(d=>{art[d.id]=d.data().u});
    if(Object.keys(art).length||CL.synced){if(JSON.stringify(art)!==JSON.stringify(artCustom)){artCustom=art;try{localStorage.setItem(ACUS_KEY,JSON.stringify(artCustom))}catch(e){}changed=true}}
    CL.last.a=Object.assign({},artCustom);if(Object.keys(artCustom).some(k=>!(k in art)))needPush=true;
    if(!CL.synced){
      if(ms!=null){SETT=JSON.parse(ms||'{}');try{localStorage.setItem(SET_KEY,JSON.stringify(SETT))}catch(e){}restoreSettings();readCounter();readIntro();readV2();readIcon();CL.last.s=ms}else needPush=true;
    }
    if(changed){localSave();Wv.dirty=true;renderD()}
    CL.synced=true;
    cmsg('Połączono z chmurą ✓ ('+D.entries.length+' kart) · '+(CL.user&&CL.user.email||''));
  }catch(e){cmsg('Błąd odczytu z chmury: '+(e.message||e),true)}
  CL.applying=false;if(needPush)cloudDirty();
}
async function cloudPush(){
  if(!CL.on||CL.pushing||!CL.synced)return;
  CL.dirty=false;CL.pushing=true;
  try{
    const root=CL.root,ops=[],cur={};D.entries.forEach((e,i)=>{cur[String(e.id)]=ser(e,i)});
    D.entries.forEach((e,i)=>{const k=String(e.id);if(CL.last.e[k]!==cur[k])ops.push(b=>b.set(root.collection('e').doc(k),eDoc(e,i)))});
    for(const k in CL.last.e)if(!(k in cur))ops.push(b=>b.delete(root.collection('e').doc(k)));
    const pj=JSON.stringify(D.meta||{});if(CL.last.m!==pj)ops.push(b=>b.set(root.collection('m').doc('packs'),{json:pj}));
    const gj=typeof GSV!=='undefined'?JSON.stringify(GSV):null;if(gj&&CL.last.g!==gj)ops.push(b=>b.set(root.collection('m').doc('game'),{json:gj}));
    const sj=JSON.stringify(SETT||{});if(CL.last.s!==sj)ops.push(b=>b.set(root.collection('m').doc('settings'),{json:sj}));
    for(const k in artCustom)if(CL.last.a[k]!==artCustom[k])ops.push(b=>b.set(root.collection('a').doc(k),{u:artCustom[k]}));
    for(const k in CL.last.a)if(!(k in artCustom))ops.push(b=>b.delete(root.collection('a').doc(k)));
    for(let i=0;i<ops.length;i+=400){const b=CL.db.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
    CL.last={e:cur,a:Object.assign({},artCustom),m:pj,s:sj,g:gj||CL.last.g};
    cmsg('Zsynchronizowano ✓ '+new Date().toLocaleTimeString('pl-PL'));
  }catch(e){cmsg('Nie udało się wysłać do chmury: '+(e.message||e),true);CL.dirty=true}
  CL.pushing=false;if(CL.dirty){clearTimeout(CL.t);CL.t=setTimeout(cloudPush,5000)}else cloudApply();
}
function cloudBoot(){
  try{const c=JSON.parse(localStorage.getItem(CK)||'null')||FB_DEFAULT;CL.cfg=c;cloudStart(c).catch(e=>cmsg('Chmura: '+(e.message||e),true))}catch(e){}
}
const CLI={
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1-.5 8.5H7z"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeoff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.5A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.5-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  google:'<svg viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.97 8.97 0 0 0 9 0 9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>'
};
const clIco=(k,c)=>{const s=document.createElement('span');s.className=c||'cl-ico';s.innerHTML=CLI[k];return s};

function openCloud(){
  const ov=el('div',{class:'artov'}),box=el('div',{class:'cl-box',tabindex:'-1',role:'dialog','aria-modal':'true','aria-label':'Chmura'}),body=el('div'),
        st=el('p',{id:'cloudstat',class:'cl-stat'});
  const close=()=>{document.removeEventListener('keydown',kk);ov.remove()};
  const kk=e=>{if(e.key==='Escape')close()};
  const err=t=>{st.textContent=t;st.style.color='#ff5a7e'};
  const info=t=>{st.textContent=t;st.style.color=''};
  const run=async(f,b)=>{if(b)b.disabled=true;info('Łączę…');try{if(!CL.auth)await cloudStart(CL.cfg);await f();close()}catch(e){err(fbErr(e));if(b)b.disabled=false}};

  const head=(sub)=>el('div',{class:'cl-head'},clIco('cloud','cl-logo'),el('div',null,el('h3',{text:'Chmura'}),el('small',{text:sub})),el('button',{type:'button',class:'cl-x',title:'Zamknij','aria-label':'Zamknij',text:'✕',onclick:close}));
  const field=(icon,label,input,extra,id)=>el('label',{class:'cl-f',id:id||null},el('span',{text:label}),el('span',{class:'cl-in'},clIco(icon),input,extra));

  /* ---- widok 1: brak konfiguracji Firebase ---- */
  if(!CL.cfg){
    const ta=el('textarea',{rows:'8',class:'cl-ta',placeholder:'Wklej tu konfigurację Firebase (od { do }), np.\n{\n  apiKey: "...",\n  authDomain: "...firebaseapp.com",\n  projectId: "...",\n  ...\n}'});
    body.append(head('Wspólne dane'),el('p',{class:'cl-lead',text:'Wklej konfigurację swojej aplikacji internetowej z Firebase (Ustawienia projektu → Twoje aplikacje).'}),ta,st,
      el('div',{class:'cl-acts'},
        el('button',{type:'button',class:'primary',text:'Zapisz i połącz',onclick:()=>{try{const c=parseCfg(ta.value);localStorage.setItem(CK,JSON.stringify(c));CL.cfg=c;close();cloudStart(c).then(()=>openCloud()).catch(e=>cmsg('Chmura: '+(e.message||e),true))}catch(e){err(e.message)}}}),
        el('button',{type:'button',text:'Zamknij',onclick:close})));

  /* ---- widok 2: niezalogowany ---- */
  }else if(!CL.user){
    let mode='in';
    const em=el('input',{type:'email',placeholder:'adres@email.pl',autocomplete:'username',inputmode:'email'}),
          pw=el('input',{type:'password',placeholder:'min. 6 znaków',autocomplete:'current-password'}),
          nk=el('input',{type:'text',placeholder:'jak mamy Cię nazywać',autocomplete:'nickname'});
    const eye=el('button',{type:'button',class:'cl-eye',title:'Pokaż / ukryj hasło','aria-label':'Pokaż lub ukryj hasło',onclick:()=>{const s=pw.type==='password';pw.type=s?'text':'password';eye.replaceChildren(clIco(s?'eyeoff':'eye',''))}});
    eye.append(clIco('eye',''));
    const submit=()=>{
      const b=$('cl-submit');
      if(mode==='in')run(()=>CL.auth.signInWithEmailAndPassword(em.value.trim(),pw.value),b);
      else run(async()=>{const n=nickNorm(nk.value),bad=nickBad(n);if(bad)throw new Error(bad);   // 2.12: nick musi być wolny już przy zakładaniu konta
        if(n&&!(await nickFree(n)))throw new Error('Nick „'+n+'” jest już zajęty - wybierz inny.');
        const c=await CL.auth.createUserWithEmailAndPassword(em.value.trim(),pw.value);
        if(n){await c.user.updateProfile({displayName:n});try{await nickClaim(n)}catch(e){}SETT.acc=Object.assign({},SETT.acc||{},{nick:n});persistSettings()}},b);
    };
    [em,pw,nk].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit()}}));
    const draw=()=>{
      const reg=mode==='up';pw.autocomplete=reg?'new-password':'current-password';
      body.replaceChildren(
        head('Wspólne dane na wszystkich urządzeniach'),
        el('p',{class:'cl-lead',text:'Zaloguj się, aby dane synchronizowały się między urządzeniami. Każde konto ma własne, prywatne dane.'}),
        el('button',{type:'button',class:'cl-g',onclick:e=>run(()=>CL.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),e.currentTarget)},clIco('google',''),'Zaloguj przez Google'),
        el('div',{class:'cl-or',text:'lub e-mailem'}),
        el('div',{class:'cl-tabs'},
          el('button',{type:'button',class:mode==='in'?'on':'',text:'Zaloguj',onclick:()=>{mode='in';info('');draw()}}),
          el('button',{type:'button',class:reg?'on':'',text:'Załóż konto',onclick:()=>{mode='up';info('');draw()}})),
        field('mail','E-mail',em),
        reg?field('user','Nick',nk):'',
        field('lock','Hasło',pw,eye),
        reg?'':el('div',{class:'cl-row'},el('button',{type:'button',class:'cl-link',text:'Nie pamiętam hasła',onclick:async()=>{try{if(!CL.auth)await cloudStart(CL.cfg);await CL.auth.sendPasswordResetEmail(em.value.trim());info('Wysłano e-mail z linkiem do zmiany hasła.')}catch(e){err(fbErr(e))}}})),
        el('button',{type:'button',id:'cl-submit',class:'primary cl-submit',text:reg?'Utwórz konto':'Zaloguj',onclick:submit}),
        st);
    };
    draw();

  /* ---- widok 3: zalogowany ---- */
  }else{
    const nm=CL.user.displayName||CL.user.email||CL.user.uid;
    st.textContent=CL.msg||'';
    body.append(head('Synchronizacja włączona'),
      el('div',{class:'cl-acc'},el('div',{class:'cl-av',text:(nm||'?').trim().charAt(0)}),el('div',null,el('b',{text:CL.user.displayName||'Zalogowano'}),el('small',{text:CL.user.email||CL.user.uid}))),
      st,
      el('p',{class:'hint',text:'Karty, paczki, ustawienia i własne okładki synchronizują się między urządzeniami zalogowanymi na to samo konto. Pierwszą synchronizację zrób na urządzeniu, które ma dane.'}),
      el('div',{class:'cl-acts'},
        el('button',{type:'button',text:'⟳ Wyślij wszystko ponownie',onclick:()=>{CL.last={e:{},a:{},m:null,s:null};CL.dirty=true;cloudPush()}}),
        el('button',{type:'button',text:'Wyloguj',onclick:async()=>{await CL.auth.signOut();close()}})));
  }
  box.append(body);ov.append(box);
  ov.onmousedown=e=>{if(e.target===ov)close()};
  document.addEventListener('keydown',kk);document.body.append(ov);
}

$('cloudbtn').onclick=openCloud;cloudBtnLbl();
