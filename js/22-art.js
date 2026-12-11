/* OKŁADKI (własna → ARTS → pobrana z ripperdeck.gg), thumb(), okno „Zmień okładkę”, getPage; ORAZ STAN DANYCH: D, loadD, saveD, dMsg, parsePrice, cardOf, Wv (stan wideo). */
// --- okładki kart: własne (z pliku/schowka), wpisane na stałe (ARTS), dociągane ze strony karty na ripperdeck.gg
const ART_KEY='cp_art_v1',ART_RETRY=24*3600e3,ACUS_KEY='cp_art_custom_v1';
let artCache={};try{artCache=JSON.parse(localStorage.getItem(ART_KEY)||'{}')||{}}catch(e){}
let artCustom={};try{artCustom=JSON.parse(localStorage.getItem(ACUS_KEY)||'{}')||{}}catch(e){}
const saveArt=()=>{try{localStorage.setItem(ART_KEY,JSON.stringify(artCache))}catch(e){}};
function saveArtCustom(){cloudDirty();try{localStorage.setItem(ACUS_KEY,JSON.stringify(artCustom));return true}catch(e){return false}}
const ckey=c=>c.slug||c.n||normS(c.name);
let prevCard=null;
const pageCache={};
function getPage(slug){
  const h=pageCache[slug];
  if(h&&Date.now()-h.t<5*60e3)return h.p;
  const p=fetchHtml('https://ripperdeck.gg/cards/'+slug);
  pageCache[slug]={t:Date.now(),p};
  p.catch(()=>{if(pageCache[slug]&&pageCache[slug].p===p)delete pageCache[slug]});
  return p;
}
function parseArtFile(html,name){
  const doc=new DOMParser().parseFromString(html,'text/html'),files=[];
  doc.querySelectorAll('img').forEach(im=>{
    let raw=(im.getAttribute('src')||'')+' '+(im.getAttribute('srcset')||'');
    try{raw=decodeURIComponent(raw)}catch(e){}
    const m=raw.match(/card-art\/([\w.\-]+\.(?:webp|png|jpe?g))/i);
    if(m)files.push({f:m[1],alt:im.getAttribute('alt')||''});
  });
  const want=normS(name),hit=files.find(x=>normS(x.alt)===want)||files[0];
  return hit?hit.f:null;
}
const artPending={},artQ=[];let artActive=0,artFails=0,artPause=0;
function artPump(){while(artActive<3&&artQ.length){const job=artQ.shift();artActive++;job().finally(()=>{artActive--;artPump()})}}
function resolveArt(c){
  if(!c||!c.slug)return Promise.resolve(null);
  const h=artCache[c.slug];
  if(typeof h==='string')return Promise.resolve(h);
  if(h&&h.no&&Date.now()-h.no<ART_RETRY)return Promise.resolve(null);
  if(Date.now()<artPause)return Promise.resolve(null);
  if(artPending[c.slug])return artPending[c.slug];
  return artPending[c.slug]=new Promise(res=>{
    artQ.push(async()=>{
      try{
        const f=parseArtFile(await getPage(c.slug),c.name);
        artFails=0;
        if(f){artCache[c.slug]=f;c.img=f}else artCache[c.slug]={no:Date.now()};
        saveArt();res(f||null);
      }catch(e){
        if(++artFails>=4){artPause=Date.now()+5*60e3;artFails=0}   // brak dostępu do strony: na 5 min przestajemy próbować
        res(null);
      }
      delete artPending[c.slug];
    });
    artPump();
  });
}
const artUrl=f=>/^(https?:|data:)/.test(f)?f:ART+f;
// 1.46: obrazki poszczególnych wydań (np. Beta, Pre-Release, Edgerunner Open) - data/printing-art.json (automat, tools/update_market.py):
// PA[slug]["numer|zestaw"] = plik w card-art; wydanie bez wpisu = zwykła okładka karty. Kopia w localStorage (cp_part_v1).
const PA_KEY='cp_part_v1';let PA={};try{PA=(JSON.parse(localStorage.getItem(PA_KEY)||'null')||{}).a||{}}catch(e){}
const paFile=(slug,ps)=>slug&&ps&&PA[slug]&&PA[slug][ps]||null;
async function paLoad(){
  if(location.protocol==='file:')return;
  try{const r=await fetch('data/printing-art.json?v='+APP_VER+'&h='+Math.floor(Date.now()/36e5),{cache:'no-cache'});if(!r.ok)return;const j=await r.json();if(!j||!j.a)return;
    const ch=JSON.stringify(j.a)!==JSON.stringify(PA);PA=j.a;try{localStorage.setItem(PA_KEY,JSON.stringify(j))}catch(e){}
    if(ch){try{renderD()}catch(e){}try{colRefresh()}catch(e){}try{renderBest()}catch(e){}try{if(prevCard)showPrev(prevCard,true,typeof curPs!=='undefined'?curPs:null)}catch(e){}}}catch(e){}
}
async function imgToDataUrl(blob){
  const bmp=await (window.createImageBitmap?createImageBitmap(blob):new Promise((res,rej)=>{const u=URL.createObjectURL(blob),i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('x'));i.src=u}));
  const W=bmp.width,H=bmp.height,k=Math.min(1,420/Math.max(W,H));
  const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(W*k));cv.height=Math.max(1,Math.round(H*k));
  const x=cv.getContext('2d');x.drawImage(bmp,0,0,cv.width,cv.height);
  let u=cv.toDataURL('image/webp',.85);
  if(!u.startsWith('data:image/webp')){x.globalCompositeOperation='destination-over';x.fillStyle='#14060a';x.fillRect(0,0,cv.width,cv.height);u=cv.toDataURL('image/jpeg',.88)}
  return u;
}
// 1.48: okładki ładują się dopiero, gdy miniatura zbliża się do ekranu (Katalog/Binder/spis mają po kilkadziesiąt-150 obrazków)
const THQ=new Map(),THIO='IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(x=>{if(x.isIntersecting){THIO.unobserve(x.target);const f=THQ.get(x.target);THQ.delete(x.target);if(f)f()}})},{rootMargin:'500px 0px'}):null;
function thLazy(w,f){if(!THIO){f();return}THQ.set(w,f);THIO.observe(w)}
function thumb(c,o){   // o.eid = id wpisu w spisie → własna okładka tylko dla tego wpisu (klucz 'e:ID'), inaczej dla karty
  o=o||{};
  const w=el('div',{class:'th'});
  const ph=()=>{w.textContent='';w.append(el('span',{class:'ph',text:c&&c.type?TYPE_L[c.type]:'?'}))};
  ph();if(!c)return w;
  const og=c.slug?'https://ripperdeck.gg/cards/'+c.slug+'/opengraph-image':null;
  const show=(src,next)=>{const im=new Image();im.referrerPolicy='no-referrer';im.decoding='async';im.alt=c.name;w.classList.add('ldg');im.onerror=()=>{if(next)next();else w.classList.remove('ldg')};im.onload=()=>{w.classList.remove('ldg');w.textContent='';w.append(im)};   // 2.96: .ldg = szkielet podczas ładowania
if(w._seen)im.src=src;else thLazy(w,()=>{w._seen=1;im.src=src})};
  const tryOg=()=>{if(og)show(og)};
  const ec=o.eid?artCustom['e:'+o.eid]:null,custom=ec==='rd'?null:ec;
  const ps=o.ps||(o.eid?((D.entries.find(e=>e.id===o.eid)||{}).ps):null),pf=paFile(c.slug,ps),cc=ec==='rd'?null:artCustom[ckey(c)];
  if(custom)show(custom);
  else if(pf)show(artUrl(pf),()=>cc?show(cc):c.img?show(artUrl(c.img),tryOg):tryOg());   // okładka wydania ma pierwszeństwo przed okładką całej karty
  else if(cc)show(cc);
  else if(c.img)show(artUrl(c.img),tryOg);
  else if(c.slug){
    if(o.fetch===false)tryOg();
    else{
      const go=()=>resolveArt(c).then(f=>f?show(artUrl(f),tryOg):tryOg());
      if('IntersectionObserver' in window){const io=new IntersectionObserver(en=>{if(en.some(x=>x.isIntersecting)){io.disconnect();go()}});io.observe(w)}else go();
    }
  }
  if(o.edit){w.classList.add('edit');const det=(c.slug||c.n)&&typeof colOpen==='function';   // 1.43: najpierw szczegóły karty, zmiana okładki - przyciskami pod obrazkiem
    w.title=det?'Kliknij, aby zobaczyć szczegóły karty (tam też zmiana okładki)':'Kliknij, aby zmienić okładkę';w.onclick=ev=>{ev.stopPropagation();det?colOpen(c,{eid:o.eid,art:true}):openArtDialog(c,o.eid)}}
  return w;
}
function openArtDialog(c,eid,host){   // host={mount,onChange}: same przyciski wstawione w inne okno (szczegóły karty), bez własnego okienka
  const key=eid?'e:'+eid:ckey(c),cardKey=ckey(c);
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox',tabindex:'-1'}),prev=el('div',{class:'artprev'}),msg=el('div',{class:'msg'});
  const fi=el('input',{type:'file',accept:'image/*'});fi.hidden=true;
  const paint=()=>{if(host){host.onChange&&host.onChange();return}prev.textContent='';prev.append(thumb(c,{fetch:true,eid}))};
  const refreshAll=()=>{paint();renderD();if(prevCard&&ckey(prevCard)===cardKey)showPrev(prevCard,true);delBtn.style.display=(artCustom[key]&&artCustom[key]!=='rd')?'':'none'};
  const say=(t,err)=>{msg.className='msg'+(err?' err':'');msg.textContent=t};
  function close(){document.removeEventListener('keydown',onKey);document.removeEventListener('paste',onPaste);ov.remove()}
  const hint=()=>'Możesz też przeciągnąć obraz '+(host?'na obrazek':'na to okno')+' albo wcisnąć Ctrl+V. '+(eid?'Zmiana dotyczy tylko tej jednej karty w spisie - inne sztuki i wydania tej karty zostają bez zmian.':'Własny obraz zapisuje się przy karcie na stałe.');
  const onKey=e=>{if(e.key==='Escape')close()};
  const onPaste=e=>{const it=[...((e.clipboardData&&e.clipboardData.items)||[])].find(x=>x.kind==='file'&&x.type.startsWith('image/'));if(it){e.preventDefault();useBlob(it.getAsFile())}};
  async function useBlob(b){
    try{
      say('Przetwarzam obraz…');
      let url;try{url=await imgToDataUrl(b)}catch(e){throw new Error('Nie udało się odczytać tego obrazu.')}
      artCustom[key]=url;
      if(!saveArtCustom()){delete artCustom[key];throw new Error('Brak miejsca w przeglądarce na zapis obrazu - usuń inne własne obrazy albo użyj mniejszego pliku.')}
      say('Zapisano własną okładkę ✓');refreshAll();
    }catch(err){say(err.message||String(err),true)}
  }
  const bFile=el('button',{type:'button',text:'📁 Z pliku',onclick:()=>fi.click()});
  fi.onchange=()=>{const f=fi.files[0];fi.value='';if(f)useBlob(f)};
  const bClip=el('button',{type:'button',text:'📋 Ze schowka',onclick:async()=>{
    try{
      if(!navigator.clipboard||!navigator.clipboard.read)throw new Error('nocb');
      const items=await navigator.clipboard.read();
      for(const it of items){const t=it.types.find(x=>x.startsWith('image/'));if(t){await useBlob(await it.getType(t));return}}
      say('W schowku nie ma obrazu.',true);
    }catch(e){say('Brak dostępu do schowka - kliknij w to okno i naciśnij Ctrl+V.',true)}
  }});
  const bNet=el('button',{type:'button',text:'↻ Z ripperdeck.gg',onclick:async()=>{
    if(!c.slug){say('Ta karta nie ma strony na ripperdeck.gg.',true);return}
    if(eid){if(artCustom[cardKey])artCustom[key]='rd';else delete artCustom[key]}else delete artCustom[key];
    saveArtCustom();delete artCache[c.slug];saveArt();delete pageCache[c.slug];
    if(!ARTS[c.slug])c.img=null;
    say('Pobieram okładkę z ripperdeck.gg…');
    const f=await resolveArt(c);
    f?say('Pobrano okładkę z ripperdeck.gg ✓'):say('Nie udało się pobrać okładki - użyj pliku lub schowka.',true);
    refreshAll();
  }});
  const delBtn=el('button',{type:'button',text:'🗑 Usuń własną',onclick:()=>{delete artCustom[key];saveArtCustom();say('Usunięto własną okładkę.');refreshAll()}});
  if(host){   // wersja wbudowana: przyciski pod obrazkiem w szczegółach karty
    const m=host.mount,dz=host.drop||m;m.append(el('div',{class:'btns artbtns'},bFile,bClip,bNet,delBtn),msg,el('p',{class:'hint',text:hint()}),fi);
    dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag')});dz.addEventListener('dragleave',()=>dz.classList.remove('drag'));
    dz.addEventListener('drop',e=>{e.preventDefault();dz.classList.remove('drag');const f=[...e.dataTransfer.files].find(x=>x.type.startsWith('image/'));if(f)useBlob(f);else say('To nie jest obraz.',true)});
    document.addEventListener('paste',onPaste);delBtn.style.display=(artCustom[key]&&artCustom[key]!=='rd')?'':'none';
    host.cleanup=()=>document.removeEventListener('paste',onPaste);host.say=say;return host;
  }
  box.append(el('h3',{text:c.name}),prev,msg,el('div',{class:'btns'},bFile,bClip,bNet,delBtn,el('button',{type:'button',text:'Zamknij',onclick:close})),
    el('p',{class:'hint',text:hint()}),fi);
  ov.append(box);
  ov.onmousedown=e=>{if(e.target===ov)close()};
  ov.addEventListener('dragover',e=>{e.preventDefault();box.classList.add('drag')});
  ov.addEventListener('dragleave',e=>{if(e.target===ov||e.target===box)box.classList.remove('drag')});
  ov.addEventListener('drop',e=>{e.preventDefault();box.classList.remove('drag');const f=[...e.dataTransfer.files].find(x=>x.type.startsWith('image/'));if(f)useBlob(f);else say('To nie jest obraz.',true)});
  document.addEventListener('keydown',onKey);document.addEventListener('paste',onPaste);
  document.body.append(ov);paint();delBtn.style.display=(artCustom[key]&&artCustom[key]!=='rd')?'':'none';box.focus();
}
const cardOf=e=>(e.slug&&bySlug[e.slug])||byNorm[normS(e.name)]||null;

let D={v:1,entries:[],next:1,lastPack:1,meta:{}};
const LS='cp_dane_v1';
const pmeta=p=>D.meta[p]||(D.meta[p]={}),ptype=p=>(D.meta[p]&&D.meta[p].type)||'pack';
const pcost=p=>{const m=D.meta[p];if(m&&m.cost!=null)return m.cost;return ptype(p)==='topper'?0:packCost()};
const plabel=p=>(ptype(p)==='topper'?'BOX TOPPER #':'PACZKA #')+packOrd(p);
function dNote(t,err){const n=$('dnote');n.textContent=t||'';n.style.color=err?'#ff5a7e':''}
function dMsg(t,err){const e=$('dmsg');e.textContent=t||'';e.className='msg'+(err?' err':'')}
function loadD(){try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j&&Array.isArray(j.entries))D=Object.assign(D,j)}catch(e){}}
let CL={on:false},lastUidV=0;
let Wv={w:1080,h:1920,cards:[],total:6,sumS:3,tok:0,bgc:null,bgk:'',bgimg:null,dirty:true,pack:0,dur:1.3,hit:3};
function saveD(){Wv.dirty=true;cloudDirty();try{localStorage.setItem(LS,JSON.stringify(D));dNote('Zapisano na tym urządzeniu ✓')}catch(e){dNote('Nie udało się zapisać w przeglądarce - pobierz kopię JSON.',true)}}
const parsePrice=s=>{const v=parseFloat(String(s).replace(/[€\s]/g,'').replace(',','.'));return isFinite(v)&&v>=0?v:null};
const parseSigned=s=>{const v=parseFloat(String(s).replace(/[\s\u00a0€zł]/g,'').replace(/[\u2212\u2013\u2014]/g,'-').replace(',','.'));return isFinite(v)?v:null};
paLoad();
