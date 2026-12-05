/* CHMURA Firebase: logowanie (Google/e-mail), synchronizacja kart/paczek/ustawień/okładek (cloudApply/cloudPush), okno ☁ Chmura. */
/* ======================= CHMURA (Firebase) — wspólne dane na telefonie i komputerze ======================= */
const CK='cp_cloud_cfg',FB_VER='10.12.2';
const FB_DEFAULT={apiKey:"AIzaSyCewgiX1HGzKWb3hGlgseW7TOpWCQ5NYfE",authDomain:"zzzi0ma1-cp-generator.firebaseapp.com",projectId:"zzzi0ma1-cp-generator",storageBucket:"zzzi0ma1-cp-generator.firebasestorage.app",messagingSenderId:"441312253809",appId:"1:441312253809:web:84b0febb7601dfcb1008d0"};
const fbErr=e=>({'auth/invalid-credential':'Zły e-mail lub hasło.','auth/wrong-password':'Zły e-mail lub hasło.','auth/user-not-found':'Nie ma takiego konta.','auth/email-already-in-use':'Takie konto już istnieje — zaloguj się.','auth/weak-password':'Hasło za krótkie (min. 6 znaków).','auth/invalid-email':'Niepoprawny adres e-mail.','auth/missing-password':'Wpisz hasło.','auth/operation-not-allowed':'Logowanie e-mailem nie jest włączone w Firebase.','auth/popup-closed-by-user':'Zamknięto okno logowania.','auth/network-request-failed':'Brak połączenia z internetem.'}[e&&e.code]||(e&&e.message)||String(e));
function loadScript(u){return new Promise((res,rej)=>{const t=document.createElement('script');t.src=u;t.onload=res;t.onerror=()=>rej(new Error('Nie udało się pobrać '+u));document.head.append(t)})}
async function fbLoad(){if(window.firebase&&firebase.firestore)return;for(const m of['app','auth','firestore'])await loadScript('https://www.gstatic.com/firebasejs/'+FB_VER+'/firebase-'+m+'-compat.js')}
function parseCfg(t){
  const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error('Nie znaleziono konfiguracji — powinna zaczynać się od {.');
  const j=m[0].replace(/'/g,'"').replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":').replace(/,\s*\}/g,'}'),o=JSON.parse(j);
  if(!o.apiKey||!o.projectId)throw new Error('W konfiguracji brakuje apiKey lub projectId.');return o;
}
const ser=(e,o)=>JSON.stringify([e.id,e.pack,e.name,e.slug||null,e.ps||null,e.price,e.ts,o,e.rar||null]);
const eDoc=(e,o)=>({id:e.id,pack:e.pack,name:e.name,slug:e.slug||null,ps:e.ps||null,price:e.price,ts:e.ts,o,rar:e.rar||null});
function cmsg(t,err){CL.msg=t;CL.err=!!err;const e=$('cloudstat');if(e){e.textContent=t;e.style.color=err?'#ff5a7e':''}const b=$('cloudbtn');if(b)b.textContent='☁ Chmura'+(CL.on&&!err?' ✓':err?' ⚠':'')}
function cloudDirty(){if(!CL.on||CL.applying)return;CL.dirty=true;clearTimeout(CL.t);CL.t=setTimeout(cloudPush,900)}
function localSave(){try{localStorage.setItem(LS,JSON.stringify(D))}catch(e){}}
function cloudStop(){CL.on=false;(CL.unsub||[]).forEach(f=>f());CL.unsub=[]}
async function cloudStart(cfg){
  await fbLoad();if(!firebase.apps.length)firebase.initializeApp(cfg);
  CL.auth=firebase.auth();CL.db=firebase.firestore();
  CL.auth.onAuthStateChanged(u=>{CL.user=u;if(u)cloudListen();else{cloudStop();cmsg('Niezalogowano w chmurze.')}});
}
function cloudListen(){
  cloudStop();CL.root=CL.db.collection('users').doc(CL.user.uid);CL.on=true;CL.snap={};CL.synced=false;CL.dirty=false;CL.pushing=false;CL.last={e:{},a:{},m:null,s:null};CL.unsub=[];
  let ch=false;D.entries.forEach(e=>{if(e.id<1e12){e.id=uid();ch=true}});if(ch)localSave();   // stare numery (1,2,3…) zamieniamy na unikalne, żeby karty z dwóch urządzeń się nie myliły
  for(const k of['e','a','m'])CL.unsub.push(CL.root.collection(k).onSnapshot(sn=>{CL.snap[k]=sn;if(sn.metadata&&sn.metadata.hasPendingWrites)return;cloudApply()},e=>cmsg('Błąd chmury: '+(e.message||e),true)));
  cmsg('Łączę z chmurą…');
}
function cloudApply(){
  if(CL.dirty||CL.pushing||!CL.on)return;const S=CL.snap;if(!S.e||!S.a||!S.m)return;
  const ae=document.activeElement;   // ktoś właśnie pisze w zakładce Dane — odłóż zastosowanie zmian z chmury, żeby nie zniknęła wpisywana liczba
  if(CL.synced&&ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.closest&&ae.closest('#tab-data')&&(CL.defer=(CL.defer||0)+1)<=20){clearTimeout(CL.dt);CL.dt=setTimeout(cloudApply,700);return}
  CL.defer=0;CL.applying=true;let needPush=false,changed=!CL.synced;
  try{
    const cloud=[];S.e.forEach(d=>cloud.push(d.data()));cloud.sort((a,b)=>(a.o||0)-(b.o||0));
    const ids=new Set(cloud.map(x=>String(x.id))),loc=CL.synced?[]:D.entries.filter(e=>!ids.has(String(e.id)));
    const newE=cloud.map(({o,...r})=>r).concat(loc);if(loc.length)needPush=true;
    if(newE.length!==D.entries.length||newE.some((e,i)=>ser(e,i)!==ser(D.entries[i],i))){D.entries=newE;changed=true}
    CL.last.e={};cloud.forEach(x=>{CL.last.e[String(x.id)]=ser(x,x.o)});
    let mp=null,ms=null;S.m.forEach(d=>{if(d.id==='packs')mp=d.data().json;if(d.id==='settings')ms=d.data().json});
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
    const sj=JSON.stringify(SETT||{});if(CL.last.s!==sj)ops.push(b=>b.set(root.collection('m').doc('settings'),{json:sj}));
    for(const k in artCustom)if(CL.last.a[k]!==artCustom[k])ops.push(b=>b.set(root.collection('a').doc(k),{u:artCustom[k]}));
    for(const k in CL.last.a)if(!(k in artCustom))ops.push(b=>b.delete(root.collection('a').doc(k)));
    for(let i=0;i<ops.length;i+=400){const b=CL.db.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
    CL.last={e:cur,a:Object.assign({},artCustom),m:pj,s:sj};
    cmsg('Zsynchronizowano ✓ '+new Date().toLocaleTimeString('pl-PL'));
  }catch(e){cmsg('Nie udało się wysłać do chmury: '+(e.message||e),true);CL.dirty=true}
  CL.pushing=false;if(CL.dirty){clearTimeout(CL.t);CL.t=setTimeout(cloudPush,5000)}else cloudApply();
}
function cloudBoot(){
  try{const c=JSON.parse(localStorage.getItem(CK)||'null')||FB_DEFAULT;CL.cfg=c;cloudStart(c).catch(e=>cmsg('Chmura: '+(e.message||e),true))}catch(e){}
}
function openCloud(){
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox',style:'max-width:520px;text-align:left'}),st=el('p',{id:'cloudstat',class:'tl',style:'margin:8px 0'});
  const close=()=>{document.removeEventListener('keydown',kk);ov.remove()};const kk=e=>{if(e.key==='Escape')close()};
  const err=t=>{st.textContent=t;st.style.color='#ff5a7e'};
  box.append(el('h3',{text:'☁ Chmura — wspólne dane'}));
  if(!CL.cfg){
    const ta=el('textarea',{rows:'8',style:'width:100%;font-size:13px',placeholder:'Wklej tu konfigurację Firebase (od { do }), np.\n{\n  apiKey: "...",\n  authDomain: "...firebaseapp.com",\n  projectId: "...",\n  ...\n}'});
    box.append(el('p',{class:'tl',text:'Wklej konfigurację swojej aplikacji internetowej z Firebase (Ustawienia projektu → Twoje aplikacje).'}),ta,st,el('div',{class:'btns'},
      el('button',{type:'button',class:'primary',text:'Zapisz i połącz',onclick:()=>{try{const c=parseCfg(ta.value);localStorage.setItem(CK,JSON.stringify(c));CL.cfg=c;close();cloudStart(c).then(()=>openCloud()).catch(e=>cmsg('Chmura: '+(e.message||e),true))}catch(e){err(e.message)}}}),
      el('button',{type:'button',text:'Zamknij',onclick:close})));
  }else if(!CL.user){
    const em=el('input',{type:'email',placeholder:'e-mail',autocomplete:'username',style:'width:100%;margin:4px 0'}),pw=el('input',{type:'password',placeholder:'hasło (min. 6 znaków)',autocomplete:'current-password',style:'width:100%;margin:4px 0'}),nk=el('input',{type:'text',placeholder:'nick (tylko przy zakładaniu konta)',style:'width:100%;margin:4px 0'});
    const run=async f=>{try{if(!CL.auth)await cloudStart(CL.cfg);await f();close()}catch(e){err(fbErr(e))}};
    box.append(el('p',{class:'tl',text:'Zaloguj się, aby dane synchronizowały się między urządzeniami. Każde konto ma własne, prywatne dane.'}),
      el('div',{class:'btns',style:'justify-content:flex-start'},el('button',{type:'button',class:'primary',text:'Zaloguj przez Google',onclick:()=>run(()=>CL.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()))})),
      el('p',{class:'tl',style:'margin:12px 0 2px',text:'albo e-mailem i hasłem:'}),em,pw,nk,st,
      el('div',{class:'btns',style:'justify-content:flex-start'},
        el('button',{type:'button',class:'primary',text:'Zaloguj',onclick:()=>run(()=>CL.auth.signInWithEmailAndPassword(em.value.trim(),pw.value))}),
        el('button',{type:'button',text:'Załóż konto',onclick:()=>run(async()=>{const c=await CL.auth.createUserWithEmailAndPassword(em.value.trim(),pw.value);if(nk.value.trim())await c.user.updateProfile({displayName:nk.value.trim()})})}),
        el('button',{type:'button',class:'mini',text:'Nie pamiętam hasła',onclick:async()=>{try{if(!CL.auth)await cloudStart(CL.cfg);await CL.auth.sendPasswordResetEmail(em.value.trim());err('Wysłano e-mail z linkiem do zmiany hasła.');st.style.color=''}catch(e){err(fbErr(e))}}}),
        el('button',{type:'button',text:'Zamknij',onclick:close})));
  }else{
    st.textContent=CL.msg||'';
    box.append(el('p',{text:'Zalogowano: '+(CL.user.displayName?CL.user.displayName+' · ':'')+(CL.user.email||CL.user.uid)}),st,el('p',{class:'tl',text:'Karty, paczki, ustawienia i własne okładki synchronizują się między urządzeniami zalogowanymi na to samo konto. Pierwszą synchronizację zrób na urządzeniu, które ma dane.'}),el('div',{class:'btns'},
      el('button',{type:'button',text:'⟳ Wyślij wszystko ponownie',onclick:()=>{CL.last={e:{},a:{},m:null,s:null};CL.dirty=true;cloudPush()}}),
      el('button',{type:'button',text:'Wyloguj',onclick:async()=>{await CL.auth.signOut();close()}}),el('button',{type:'button',text:'Zamknij',onclick:close})));
  }
  ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);
}
$('cloudbtn').onclick=openCloud;
