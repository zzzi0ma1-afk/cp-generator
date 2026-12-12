/* Zakładka „Automatyzacja” (TikTok, tylko właściciel): montaż nagrania z otwierania paczki.
   Oś = [intro z pikselami (opcjonalne, kopia fragmentu na początku)] + fragmenty filmu po cięciach.
   Fragment: {id,s,e,mute,del,sp}  (s/e = czas w oryginale, del = usunięty miękko - zostaje na osi z czerwoną nakładką, sp = przyspieszenie).
   Karta na osi: {id,k:'intro'|'card',a,b (id pierwszego i ostatniego fragmentu),eid,name,slug,ps,price,snd:''|'none'|'cus',cus,tm,cfg}.
   Z kart liczy się licznik v2 (renderV2 z 12-scene-v2.js), baner Intro (renderIntro) i dźwięki (money / glitch / własny).
   Piksele w intro rysuje edytor z Secret wideo (otwierany w okienku), zapis MP4 jak tam: WebCodecs + mp4-muxer, wszystko w przeglądarce. */
const AU={on:false,file:null,url:null,dur:0,segs:[],cards:[],clip:null,start:0,vol:{},hist:[],t:0,T:0,cur:0,play:false,busy:false,cancel:false,zoom:0,
  box:null,pack:null,snd:{},P:null,VL:null,vb:null,pps:1,drag:null,dragCard:null,pop:null,ac:null};
const auv=$('auvid'),auc=$('aucv'),aux=auc.getContext('2d');
const auMsg=(t,err)=>{const e=$('aumsg');e.textContent=t||'';e.className='msg'+(err?' err':'')};
const auFmt=t=>{t=Math.max(0,t||0);return Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')};
const auId=()=>Math.random().toString(36).slice(2,9);
const AU_KEY='cp_auto_v1',AU_POS_KEY='cp_auto_pos',AU_SNAP=[.1,.3,.5,.7,.9];
AU.pos=(()=>{const d={c:{x:.5,y:.16,s:.92},i:{x:.5,y:.34,s:.9}};try{const j=JSON.parse(localStorage.getItem(AU_POS_KEY)||'null');if(j&&j.c&&j.i)return j}catch(e){}return d})();
// ceny: karty w kolekcji są w €, a licznik liczy w zł - karta dostaje kwotę w zł po kursie NBP z chwili dodania (c.pln); paczka jest od razu w zł
const auR2=v=>Math.round(v*100)/100,auZl=v=>auR2(v).toFixed(2).replace('.',',')+' zł';
const auPln=c=>c.k==='card'?(c.pln!=null?+c.pln:auR2((+c.price||0)*rate())):(+c.price||0);
const auSavePos=()=>{try{localStorage.setItem(AU_POS_KEY,JSON.stringify(AU.pos))}catch(e){}};
// zapisane pozycje (własne linie przyciągania) - wspólne dla wszystkich filmów
const AU_LINES_KEY='cp_auto_lines';
AU.lines=(()=>{try{const j=JSON.parse(localStorage.getItem(AU_LINES_KEY)||'[]');if(Array.isArray(j))return j.filter(q=>q&&isFinite(q.y))}catch(e){}return[]})();
const auSaveLines=()=>{try{localStorage.setItem(AU_LINES_KEY,JSON.stringify(AU.lines))}catch(e){}};

// ---------- zapis montażu (na film: nazwa + rozmiar pliku) ----------
const auKey=()=>AU.file?AU.file.name+'|'+AU.file.size:'';
function auSave(){if(!AU.file)return;try{const all=JSON.parse(localStorage.getItem(AU_KEY)||'{}');all[auKey()]={segs:AU.segs,cards:AU.cards,clip:AU.clip,start:AU.start,adj:AU.adj,vol:AU.vol,ts:Date.now()};
  const ks=Object.keys(all).sort((a,b)=>all[b].ts-all[a].ts);ks.slice(8).forEach(k=>delete all[k]);localStorage.setItem(AU_KEY,JSON.stringify(all))}catch(e){}}
function auLoadProj(){try{const p=JSON.parse(localStorage.getItem(AU_KEY)||'{}')[auKey()];if(p&&Array.isArray(p.segs)&&p.segs.length&&p.segs.every(g=>g.e<=AU.dur+.5))return p}catch(e){}return null}
function auPush(){AU.hist.push(JSON.stringify({segs:AU.segs,cards:AU.cards,clip:AU.clip,start:AU.start,adj:AU.adj,vol:AU.vol}));if(AU.hist.length>80)AU.hist.shift()}
function auUndo(){if(!AU.hist.length)return auMsg('Nie ma czego cofnąć.');const s=JSON.parse(AU.hist.pop());Object.assign(AU,s);$('austart').value=String(AU.start);auAdjUI();auChanged();auMsg('Cofnięto.')}
// własne dźwięki kart: IndexedDB (pliki są za duże na localStorage)
const auDB=()=>new Promise((res,rej)=>{const r=indexedDB.open('cp_auto',1);r.onupgradeneeded=()=>r.result.createObjectStore('snd');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function auIdb(k,v){const db=await auDB();return new Promise((res,rej)=>{const tx=db.transaction('snd',v===undefined?'readonly':'readwrite'),st=tx.objectStore('snd'),q=v===undefined?st.get(k):st.put(v,k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function auSnd(key){   // 'money' | 'glitch' | 'c:…' (własny) → AudioBuffer 48 kHz
  if(AU.snd[key])return AU.snd[key];let ab;
  if(key==='money'||key==='glitch'){const r=await fetch('assets/audio/'+key+'.mp3');if(!r.ok)throw new Error('Brak dźwięku '+key);ab=await r.arrayBuffer()}
  else{const v=await auIdb(key);if(!v)return null;ab=v.data.slice(0)}
  return AU.snd[key]=await new OfflineAudioContext(2,1,48000).decodeAudioData(ab);
}

// ---------- oś: elementy, czasy, karty ----------
function auItems(){   // b0/b1 = miejsce na osi, o0/o1 = czas w gotowym filmie (bez usuniętych, z przyspieszeniem)
  const it=[];let b=0,o=0;
  if(AU.clip){const L=AU.clip.b-AU.clip.a;it.push({clip:1,s:AU.clip.a,e:AU.clip.b,sp:1,b0:b,b1:b+L,o0:o,o1:o+L});b+=L;o+=L}
  for(const g of AU.segs){const L=g.e-g.s,sp=g.sp||1,ol=g.del?0:L/sp;it.push({g,s:g.s,e:g.e,sp,b0:b,b1:b+L,o0:o,o1:o+ol});b+=L;o+=ol}
  it.total=b;it.out=o;it.main0=AU.clip?it[0].o1:0;return it;
}
const auIdx=(it,id)=>it.findIndex(x=>x.g&&x.g.id===id);
function auSpans(it){   // karty → odcinki gotowego filmu
  const out=[];
  for(const c of AU.cards){let i0=auIdx(it,c.a),i1=auIdx(it,c.b);if(i0<0||i1<0)continue;if(i1<i0)[i0,i1]=[i1,i0];
    let o0=null,o1=null;for(let i=i0;i<=i1;i++){const x=it[i];if(x.g.del)continue;if(o0==null)o0=x.o0;o1=x.o1}
    if(o0!=null&&o1-o0>=.05)out.push({c,o0,o1,i0,i1})}
  return out.sort((a,b)=>a.o0-b.o0);
}
// domyślne czasy licznika v2 dla karty widocznej przez D s (pc = pojawienie i naliczanie, ph = cena widoczna, cd = przeliczanie salda, he = końcowa widoczna)
function auAuto(D,role){
  let pc,ph,cd,he;
  if(role==='last'){   // ostatnia (zwykle najdroższa): dłuższe liczenie, a na koniec co najmniej 2 s samej kwoty
    if(D<4){pc=ph=cd=he=D/4}else{const R=D-2;pc=Math.min(3,R*.35);cd=Math.min(3,R*.35);ph=Math.min(2.5,R*.3);he=D-pc-ph-cd}}
  else if(role==='first'){const k=Math.min(1,D/2);pc=.5*k;ph=k;cd=.5*k;he=D-pc-ph-cd}   // pierwsza: tania, krótko liczy, długo widać kwotę
  else if(D<=1.5){pc=ph=cd=D/3;he=0}
  else if(D<=3){pc=cd=.5;ph=.5+(D-1.5)/3;he=D-pc-ph-cd}
  else if(D<=5){pc=cd=.5+(D-3)/2;ph=1;he=1}
  else{pc=cd=1.5;ph=1;he=D-4}
  const r=v=>Math.round(Math.max(0,v)*100)/100;return{hs:0,pc:r(pc),ph:r(ph),cd:r(cd),he:r(he)};
}
function auChain(sp){   // etapy licznika: kwota przed kartą (a), zmiana (delta), czasy
  const real=sp.filter(x=>x.c.k!=='intro'&&x.c.k!=='icon'),cards=real.filter(x=>x.c.k==='card'),st=[];let bal=AU.start;   // k:'pack' = cena za paczkę: działa odwrotnie niż karta
  real.forEach(x=>{const j=cards.indexOf(x),D=x.o1-x.o0,role=j<0?'':(cards.length===1||j===cards.length-1)?'last':j===0?'first':'',delta=(x.c.k==='pack'?-1:1)*auPln(x.c);
    st.push({x,D,tm:x.c.tm||auAuto(D,role),auto:auAuto(D,role),a:bal,delta,end:bal+delta});bal+=delta});
  // następna karta od razu: panel z ceną zostaje wysunięty, więc dla widza to jeden licznik bez znikania
  st.forEach((s,j)=>{const n=st[j+1],p=st[j-1];s.keep=!!(n&&n.x.o0-s.x.o1<.05&&s.tm.he<.8);s.open=!!(p&&p.keep)});
  return st;
}
function auV(s){   // obiekt V dla renderV2, czasy liczone od początku karty
  const tm=s.tm,sl=Math.max(.2,Math.min(VEXT_T,(tm.pc||1)*.6));
  const e0=s.open?-10:tm.hs,pc0=s.open?tm.hs:tm.hs+Math.min(sl*.6,tm.pc*.4),pc1=Math.max(pc0+.05,tm.hs+tm.pc),bc0=pc1+tm.ph,bc1=bc0+Math.max(.05,tm.cd);
  const r0=s.keep?1e9:bc1+Math.min(.15,tm.he*.25);
  return Object.assign({},AU.vb,{lab:s.x&&s.x.c.k==='pack'?'CENA PACZKI':AU.vb.lab,a:s.a,delta:s.delta,end:s.end,pc:pc1-pc0,cd:Math.max(.05,tm.cd),sl,t:{e0,pc0,pc1,bc0,bc1,r0,r1:r0+sl},total:s.D});
}
function auPrepV(st){   // wygląd licznika z zakładki Licznik v2; wielkość cyfr wspólna dla całego filmu (bez skoków między kartami)
  readV2();const sep=$('v2sep').checked;AU.vb={bgm:'transparent',tag:$('v2tag').value,bl:$('v2bl').value,lab:$('v2lab').value,cur:$('v2cur').value,sep};
  let big=Math.abs(AU.start),bd=0;for(const s of st){big=Math.max(big,Math.abs(s.a),Math.abs(s.end));bd=Math.max(bd,Math.abs(s.delta))}
  const c=ctx3;c.font='700 150px Rajdhani';const worst=fmt(-big,sep),cw=c.measureText('0').width;let need=0;for(const ch of worst)need+=/\d/.test(ch)?cw:c.measureText(ch).width;
  const L={fs:Math.min(150,150*(CW-120-380)/need)};
  c.font='600 24px Rajdhani';L.tagW=Math.max(270,c.measureText(AU.vb.tag).width+60);L.labW=Math.max(230,c.measureText(AU.vb.lab).width+60,c.measureText('CENA PACZKI').width+60);
  c.font='700 100px Rajdhani';const wp=fmtP(-Math.max(bd,.01),sep),cw2=c.measureText('0').width;let needP=0;for(const ch of wp)needP+=/\d/.test(ch)?cw2:c.measureText(ch).width;
  L.pfs=Math.min(110,(VEXT-46)/.72,100*Math.max(120,PWID-44-L.labW-40)/needP);
  c.font='700 104px Rajdhani';const sw=c.measureText(AU.vb.cur).width;L.curFs=sw>230?104*230/sw:104;
  AU.VL=L;
}
function auIntroCfg(){const m=AU.file&&AU.file.name.match(/dzie[nń]\s*(\d+)/i);return{x:m?m[1]:$('ix').value,y:$('iy').value,title:$('ititle').value,pre:$('ipre').value}}
function auPrepIntro(cfg,D){   // stan sceny Intro (I, IL) dla tego filmu; pola zakładki Intro wracają do swoich wartości
  const ids=['ix','iy','id','ititle','ipre','ifmt'],old=ids.map(i=>$(i).value),nv=[cfg.x,cfg.y,String(Math.max(1.5,D)),cfg.title,cfg.pre,'banner'];
  ids.forEach((i,k)=>$(i).value=nv[k]);readIntro();const r={I,IL};ids.forEach((i,k)=>$(i).value=old[k]);return r;
}
function auPlan(){
  const it=auItems(),sp=auSpans(it),st=auChain(sp),snds=[],intros=[];
  for(const x of sp){const c=x.c;if(c.k==='intro')intros.push({o0:x.o0,o1:x.o1,c});
    if(c.snd==='none')continue;const s=st.find(q=>q.x===x);
    snds.push({t:x.o0+(s?s.tm.hs:0),key:auSndKey(c),c})}
  AU.P={it,sp,st,snds,intros};auPrepV(st);for(const n of intros)n.L=auPrepIntro(n.c.cfg||auIntroCfg(),n.o1-n.o0);
}

// ---------- rysowanie klatki ----------
const AU_SM=mkc(8,8);
function auPix(c,w,h,t,cl){   // klatka z pikselami w zaznaczonych obszarach (jak svPaint, ale z filmu Automatyzacji)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.drawImage(auv,0,0,w,h);
  const act=(cl.reg||[]).filter(r=>svLive(r,t));if(!act.length)return;
  const b=Math.max(2,Math.max(w,h)*(cl.str/100)*.1),sw=Math.max(1,Math.ceil(w/b)),sh=Math.max(1,Math.ceil(h/b)),m=AU_SM;
  if(m.width!==sw||m.height!==sh){m.width=sw;m.height=sh}
  const mx=m.getContext('2d');mx.imageSmoothingQuality='high';mx.drawImage(auv,0,0,sw,sh);
  const mosaic=()=>{c.imageSmoothingEnabled=false;c.drawImage(m,0,0,sw,sh,0,0,sw*b,sh*b)};
  if(cl.inv){mosaic();for(const r of act){c.save();c.beginPath();svPath(c,r,svAt(r,t),w,h);c.clip();c.imageSmoothingEnabled=true;c.drawImage(auv,0,0,w,h);c.restore()}}
  else for(const r of act){c.save();c.beginPath();svPath(c,r,svAt(r,t),w,h);c.clip();mosaic();c.restore()}
}
function auRects(W,H){const pc=AU.pos.c,wc=W*pc.s,hc=wc*cv3.height/cv3.width,pi=AU.pos.i,wi=W*pi.s,hi=wi*300/1600;
  return{c:[pc.x*W-wc/2,pc.y*H-hc/2,wc,hc],i:[pi.x*W-wi/2,pi.y*H-hi/2,wi,hi]}}
function auOverlay(x,W,H,T){   // licznik i baner intro w chwili T gotowego filmu
  const P=AU.P;if(!P)return;const a=clamp((T-P.it.main0)/.25);if(a<=0)return;
  const R=auRects(W,H),st=P.st;let s=null;for(const q of st){if(q.x.o0<=T+1e-6)s=q;else break}
  VL=AU.VL;
  if(s||st[0]){const q=s||st[0];V=auV(q);renderV2(s?T-s.x.o0:-1,false)}
  else{V=auV({a:AU.start,delta:0,end:AU.start,D:1,tm:{hs:0,pc:1,ph:0,cd:1,he:0}});V.t={e0:99,pc0:99,pc1:99,bc0:99,bc1:99,r0:1e9,r1:1e9};renderV2(0,false)}
  x.save();x.globalAlpha=a;x.imageSmoothingEnabled=true;x.drawImage(cv3,R.c[0],R.c[1],R.c[2],R.c[3]);x.restore();
  for(const n of P.intros){if(T<n.o0||T>=n.o1)continue;I=n.L.I;IL=n.L.IL;renderIntro(T-n.o0,false);
    const Wb=cv2.width,Hb=cv2.height,k=IL.k,m=IL.m-2*k,cut=26*k+2*k;
    x.save();x.translate(R.i[0],R.i[1]);x.scale(R.i[2]/Wb,R.i[3]/Hb);x.beginPath();   // tylko wnętrze ramki banera, bez prostokątnego tła
    x.moveTo(m,m);x.lineTo(Wb-m-cut,m);x.lineTo(Wb-m,m+cut);x.lineTo(Wb-m,Hb-m);x.lineTo(m+cut,Hb-m);x.lineTo(m,Hb-m-cut);x.closePath();x.clip();x.drawImage(cv2,0,0);x.restore()}
  auIconsDraw(x,W,H,T);
}
function auSnapDraw(W,H){   // linie przyciągania: domyślne (cyjan) i zapisane (różowe, z nazwą)
  aux.save();aux.setLineDash([8,6]);aux.lineWidth=2;aux.strokeStyle='rgba(0,240,255,.8)';
  for(const f of AU_SNAP){aux.beginPath();aux.moveTo(0,f*H);aux.lineTo(W,f*H);aux.stroke()}aux.beginPath();aux.moveTo(W/2,0);aux.lineTo(W/2,H);aux.stroke();
  const fs=Math.max(12,Math.round(W/38));aux.font=`700 ${fs}px Rajdhani`;aux.textBaseline='bottom';aux.textAlign='left';
  for(const l of AU.lines){const y=l.y*H,x=l.x*W;aux.strokeStyle='rgba(255,43,214,.95)';aux.setLineDash([14,5]);aux.beginPath();aux.moveTo(0,y);aux.lineTo(W,y);aux.stroke();
    aux.setLineDash([]);aux.beginPath();aux.moveTo(x,y-fs*.7);aux.lineTo(x,y+fs*.7);aux.stroke();
    const t=l.n||'pozycja',tw=aux.measureText(t).width;aux.fillStyle='rgba(0,0,0,.65)';aux.fillRect(6,y-fs-6,tw+10,fs+4);aux.fillStyle='#ff6be4';aux.fillText(t,11,y-4)}
  aux.restore()}
function auSnap(nx,ny){   // najbliższa linia w pionie; zapisana linia ustawia też swoje x
  let b={y:AU_SNAP[0],x:.5};for(const f of AU_SNAP)if(Math.abs(f-ny)<Math.abs(b.y-ny))b={y:f,x:.5};
  for(const l of AU.lines)if(Math.abs(l.y-ny)<Math.abs(b.y-ny))b={y:l.y,x:l.x};return b}
function auPosSave(){   // przycisk Zapisz pozycję: nazwa + który element
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox autbox',tabindex:'-1'}),k0=AU.lastK||'c';
  const nm=el('input',{type:'text',value:'Pozycja '+(AU.lines.length+1),maxlength:'40'}),sel=el('select',null,el('option',{value:'c',text:'licznika'}),el('option',{value:'i',text:'intro'}));sel.value=k0;
  const done=()=>{document.removeEventListener('keydown',kk);ov.remove()},kk=e=>{if(e.key==='Escape')done();else if(e.key==='Enter'&&e.target!==sel)ok()};
  const ok=()=>{const p=AU.pos[sel.value],n=nm.value.trim()||('Pozycja '+(AU.lines.length+1));AU.lines.push({id:Date.now().toString(36),n,k:sel.value,x:+p.x.toFixed(4),y:+p.y.toFixed(4)});auSaveLines();done();auMsg('Zapisano pozycję „'+n+'”. Z Shift licznik i intro przyciągają się do niej (różowa linia) - też w innych filmach.')};
  box.append(el('h3',{text:'Zapisz pozycję'}),el('div',{class:'grid'},el('label',null,'Nazwa',nm),el('label',null,'Zapisz obecne miejsce',sel)),
    el('p',{class:'hint',text:'Pozycja zostaje na stałe, także gdy otworzysz inny film. Przy przeciąganiu z Shift pojawi się jako różowa linia.'}),
    el('div',{class:'btns'},el('button',{type:'button',class:'primary',text:'Zapisz',onclick:ok}),el('button',{type:'button',text:'Anuluj',onclick:done})));
  ov.append(box);ov.onmousedown=e=>{if(e.target===ov)done()};document.addEventListener('keydown',kk);document.body.append(ov);nm.focus();nm.select();
}
function auPosList(){   // okno ze wszystkimi zapisanymi pozycjami
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox autbox',tabindex:'-1'}),ls=el('div',{class:'aulines'});
  const done=()=>{document.removeEventListener('keydown',kk);ov.remove()},kk=e=>{if(e.key==='Escape')done()};
  const fill=()=>{ls.replaceChildren();if(!AU.lines.length){ls.append(el('p',{class:'hint',text:'Nie ma jeszcze zapisanych pozycji. Ustaw licznik albo intro na podglądzie i kliknij „Zapisz pozycję”.'}));return}
    for(const l of AU.lines)ls.append(el('div',{class:'auline'},el('span',{class:'aulsw'}),el('b',{text:l.n}),el('span',{class:'hint',text:(l.k==='i'?'intro':'licznik')+' · '+Math.round(l.y*100)+'% wysokości'}),
      el('button',{type:'button',class:'mini',text:'Ustaw licznik',onclick:()=>{AU.pos.c.x=l.x;AU.pos.c.y=l.y;auSavePos()}}),
      el('button',{type:'button',class:'mini',text:'Ustaw intro',onclick:()=>{AU.pos.i.x=l.x;AU.pos.i.y=l.y;auSavePos()}}),
      el('button',{type:'button',class:'mini danger',text:'Usuń',onclick:()=>{AU.lines=AU.lines.filter(q=>q!==l);auSaveLines();fill()}})))};
  fill();box.append(el('h3',{text:'Zapisane pozycje'}),ls,el('div',{class:'btns'},el('button',{type:'button',class:'primary',text:'Zamknij',onclick:done})));
  ov.append(box);ov.onmousedown=e=>{if(e.target===ov)done()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}
function auDraw(){
  const W=auc.width,H=auc.height,it=AU.P.it,x=it[AU.cur];
  if(x&&x.clip)auPix(aux,W,H,auv.currentTime,AU.clip);else{aux.imageSmoothingEnabled=true;aux.drawImage(auv,0,0,W,H)}
  auAdjApply(aux,W,H);
  if(x&&x.g&&x.g.del){aux.fillStyle='rgba(255,0,60,.38)';aux.fillRect(0,0,W,H);aux.fillStyle='#fff';aux.font=`700 ${Math.round(W/13)}px Rajdhani`;aux.textAlign='center';aux.textBaseline='middle';aux.fillText('USUNIĘTY FRAGMENT',W/2,H/2)}
  else auOverlay(aux,W,H,AU.T);
  if(AU.drag&&AU.drag.snap)auSnapDraw(W,H);
  $('auhead').style.left=(AU.t*AU.pps)+'px';
  const tm=$('autime');if(tm)tm.textContent=auFmt(AU.t)+' / '+auFmt(it.total)+'  ·  w filmie '+auFmt(AU.T)+' / '+auFmt(it.out);
}

// ---------- odtwarzanie ----------
function auSeekTo(b,quiet){
  const it=AU.P.it;b=Math.max(0,Math.min(it.total-.001,b));AU.t=b;let j=0;for(let i=0;i<it.length;i++)if(it[i].b0<=b+1e-9)j=i;
  const x=it[j];AU.cur=j;AU.T=x.o0+(b-x.b0)/x.sp;const src=x.s+(b-x.b0);
  auv.playbackRate=x.sp;auv.muted=!!(x.g&&x.g.mute);if(!quiet||Math.abs(auv.currentTime-src)>.02)auv.currentTime=src;
}
function auEnter(j){const x=AU.P.it[j];AU.cur=j;AU.t=x.b0;AU.T=x.o0;auv.playbackRate=x.sp;auv.muted=!!(x.g&&x.g.mute);auv.currentTime=x.s}
function auTick(){
  const it=AU.P.it,x=it[AU.cur];if(!x)return auPause();const vt=auv.currentTime;
  if(vt>=x.e-.01||auv.ended){let j=AU.cur+1;while(j<it.length&&it[j].g&&it[j].g.del)j++;
    if(j>=it.length){auPause();return}const pT=AU.T;auEnter(j);auSndCross(pT,AU.T);return}
  const pT=AU.T;AU.t=x.b0+Math.max(0,vt-x.s);AU.T=x.o0+Math.max(0,vt-x.s)/x.sp;auSndCross(pT,AU.T);
}
function auSndCross(a,b){if(b>a&&b-a<.5)for(const s of AU.P.snds)if(s.t>a&&s.t<=b)auPlaySnd(s.key,auVolOf(s.c))}
async function auPlaySnd(key,vol,force){try{if(force&&!AU.ac)AU.ac=new (window.AudioContext||window.webkitAudioContext)();const ac=AU.ac;if(!ac)return;if(ac.state==='suspended')ac.resume();const b=await auSnd(key);if(!b||!(AU.play||force))return;
  const n=ac.createBufferSource(),g=ac.createGain();g.gain.value=vol==null?1:vol;n.buffer=b;n.connect(g);g.connect(ac.destination);n.start()}catch(e){}}
function auPlay(){
  if(!AU.on||AU.busy)return;const it=AU.P.it;
  try{if(!AU.ac)AU.ac=new (window.AudioContext||window.webkitAudioContext)();if(AU.ac.state==='suspended')AU.ac.resume()}catch(e){}
  let j=AU.cur;if(AU.t>=it.total-.05){j=0;AU.t=0}
  if(it[j].g&&it[j].g.del){while(j<it.length&&it[j].g&&it[j].g.del)j++;if(j>=it.length)return auMsg('Dalej są już tylko usunięte fragmenty.');auEnter(j)}
  else auSeekTo(AU.t);
  for(const k of ['money','glitch'])auSnd(k).catch(()=>{});
  AU.play=true;for(const s of AU.P.snds)if(s.t>=AU.T-.04&&s.t<=AU.T+.04)auPlaySnd(s.key,auVolOf(s.c));
  auv.play().catch(()=>{AU.play=false});const b=$('auplay');if(b)b.textContent='⏸';
}
function auPause(){AU.play=false;try{auv.pause()}catch(e){}const b=$('auplay');if(b)b.textContent='▶'}
const auToggle=()=>AU.play?auPause():auPlay();
function auStep(s){auPause();auSeekTo(AU.t+s);auTlScroll()}
function auTlScroll(){const tl=$('autl'),x=AU.t*AU.pps;if(x<tl.scrollLeft+20||x>tl.scrollLeft+tl.clientWidth-20)tl.scrollLeft=x-tl.clientWidth/2}

// ---------- edycja ----------
function auChanged(light){auPlan();auTl();auSeekTo(AU.t,true);auCards();auVolUI();if(!light)auSave()}
// ---------- głośność dźwięków: suwak na dźwięk dla całego filmu (AU.vol[klucz]) + własny poziom karty (c.vol) ----------
const auSndKey=c=>c.snd==='cus'&&c.cus?c.cus:(c.k==='intro'?'glitch':'money');
const auVolOf=c=>{const v=c&&c.vol!=null?c.vol:AU.vol[auSndKey(c)];return(v==null?100:+v)/100};
function auVolUI(){
  const box=$('auvol');if(!box)return;const keys=[];
  for(const c of AU.cards){if(c.snd==='none')continue;const k=auSndKey(c);if(!keys.some(q=>q.k===k))keys.push({k,n:k==='glitch'?'Intro (glitch)':k==='money'?'Karty i paczki (money)':'Własny: '+(c.cusN||'dźwięk')})}
  const sig=keys.map(q=>q.k+'='+(AU.vol[q.k]??100)+'/'+AU.cards.filter(c=>c.snd!=='none'&&auSndKey(c)===q.k).length).join('|');if(box.dataset.sig===sig)return;box.dataset.sig=sig;box.replaceChildren();
  if(!keys.length){box.append(el('p',{class:'hint',text:'Dźwięki pojawią się tu, gdy położysz na osi intro, kartę albo paczkę.'}));return}
  for(const q of keys){const v0=AU.vol[q.k]??100,r=el('input',{type:'range',class:'sl',min:'0',max:'100',step:'1',value:String(v0)}),o=el('span',{class:'auadv',text:v0+'%'});
    r.addEventListener('pointerdown',()=>auPush());r.addEventListener('keydown',()=>auPush());
    r.addEventListener('input',()=>{AU.vol[q.k]=+r.value;o.textContent=r.value+'%';for(const c of AU.cards)if(auSndKey(c)===q.k)delete c.vol;box.dataset.sig='';auSave()});
    r.addEventListener('change',()=>{auTl();auPlaySnd(q.k,+r.value/100,true)});
    const n=AU.cards.filter(c=>c.snd!=='none'&&auSndKey(c)===q.k).length;
    box.append(el('label',{class:'auadr auvr',title:'Ustawia ten poziom na wszystkich '+n+' kafelkach z tym dźwiękiem'},el('span',{text:q.n+(n>1?' ×'+n:'')}),r,o))}
}
function auCut(){
  const it=AU.P.it,x=it[AU.cur];if(!x||!x.g)return auMsg('Tu nie da się ciąć - to intro z pikselami.',true);
  const g=x.g,ts=g.s+(AU.t-x.b0);if(ts-g.s<.05||g.e-ts<.05)return auMsg('Za blisko istniejącego cięcia.');
  auPush();const n=Object.assign({},g,{id:auId(),s:ts});g.e=ts;AU.segs.splice(AU.segs.indexOf(g)+1,0,n);
  for(const c of AU.cards)if(c.b===g.id)c.b=n.id;   // karta leżąca na ciętym fragmencie obejmuje obie części
  auChanged();auMsg('Cięcie w '+auFmt(ts)+'.');
}
function auKill(g){
  if(AU.segs.length<2)return auMsg('To ostatni fragment - nie da się go usunąć całkowicie.',true);
  auPush();const i=AU.segs.indexOf(g),prev=AU.segs[i-1],next=AU.segs[i+1];
  AU.cards=AU.cards.filter(c=>{if(c.a===g.id&&c.b===g.id)return false;if(c.a===g.id)c.a=next.id;if(c.b===g.id)c.b=prev.id;return true});
  AU.segs.splice(i,1);auChanged();auMsg('Fragment usunięty z osi (Ctrl+Z przywraca).');
}
const auLane=c=>c.k==='icon'?'i':'c';   // ikony mają własny pas na osi i mogą leżeć na tych samych fragmentach co karty
function auDrop(id){
  const d=AU.dragCard;AU.dragCard=null;if(!d)return;auPush();const it=AU.P.it,i=auIdx(it,id),ln=d.k==='icon'?'i':'c';
  AU.cards=AU.cards.filter(c=>{if(auLane(c)!==ln)return true;const a=auIdx(it,c.a),b=auIdx(it,c.b);if(i<a||i>b)return true;if(a===b)return false;   // zwolnij ten fragment
    if(a===i){c.a=it[i+1].g.id;return true}c.b=it[i-1].g.id;return true});
  if(d.k==='intro')AU.cards=AU.cards.filter(c=>c.k!=='intro');
  const c={id:auId(),k:d.k,a:id,b:id,snd:''};
  if(d.k==='icon')Object.assign(c,{snd:'none',ic:{type:d.type,col:'yellow',lab:''},pos:{x:.5,y:.45,s:.3,r:0}});
  else if(d.k==='intro')c.cfg=auIntroCfg();else if(d.k==='pack')Object.assign(c,{name:'Cena za paczkę',price:d.price});else Object.assign(c,{eid:d.e.id,name:d.e.name,slug:d.e.slug||null,ps:d.e.ps||null,price:d.e.price,pln:auR2(d.e.price*rate()),kurs:rate()});
  AU.cards.push(c);auChanged();
}
function auStr0(e,c,side){   // rozciąganie / skracanie karty na sąsiednie fragmenty
  e.preventDefault();e.stopPropagation();auPush();let moved=false;const lin=$('autlin');
  const mv=ev=>{const it=AU.P.it,b=(ev.clientX-lin.getBoundingClientRect().left)/AU.pps,segs=it.map((x,i)=>x.g?i:-1).filter(i=>i>=0);
    let j=it.findIndex(x=>x.g&&b>=x.b0&&b<x.b1);if(j<0)j=b<it[segs[0]].b0?segs[0]:segs[segs.length-1];
    const A=auIdx(it,c.a),B=auIdx(it,c.b);let i0=A,i1=B;if(side==='a')i0=Math.min(j,B);else i1=Math.max(j,A);
    for(const o of AU.cards){if(o===c||auLane(o)!==auLane(c))continue;const p0=auIdx(it,o.a),p1=auIdx(it,o.b);if(side==='a'&&p1<A&&p1>=i0)i0=p1+1;if(side==='b'&&p0>B&&p0<=i1)i1=p0-1}
    const na=it[i0].g.id,nb=it[i1].g.id;if(na!==c.a||nb!==c.b){c.a=na;c.b=nb;moved=true;auChanged(true)}};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);if(!moved)AU.hist.pop();else auChanged()};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
}

// ---------- oś czasu (DOM) ----------
function auTl(){
  const it=AU.P.it,tl=$('autl'),cw=Math.max(300,tl.clientWidth-2),f=Math.pow(40,AU.zoom/100),pps=AU.pps=cw*f/Math.max(.1,it.total),lin=$('autlin');
  lin.style.width=Math.max(cw,Math.ceil(it.total*pps))+'px';
  let rul=$('aurul');if(!rul){rul=el('div',{id:'aurul'});lin.prepend(rul)}rul.textContent='';
  const step=[.1,.2,.5,1,2,5,10,15,30,60,120,300].find(s=>s*pps>=64)||600;
  for(let t=0;t<=it.total+1e-6;t+=step)rul.append(el('span',{style:`left:${t*pps}px`,text:step<1?t.toFixed(1)+' s':Math.floor(t/60)+':'+String(Math.round(t%60)).padStart(2,'0')}));
  const sg=$('ausegs'),mu=$('aumute'),ln=$('aulane'),lni=$('auicl');sg.textContent='';mu.textContent='';ln.textContent='';lni.textContent='';const off=AU.clip?1:0;
  it.forEach((x,i)=>{const L=x.b1-x.b0,w=Math.max(2,L*pps);
    const d=el('div',{class:'auseg'+(x.clip?' clip':'')+(x.g&&x.g.del?' del':'')+(x.g&&x.g.mute?' mut':''),style:`left:${x.b0*pps}px;width:${w}px`,title:x.clip?'Intro z pikselami (kliknij, aby poprawić)':'Kliknij: ustawienia fragmentu'});
    if(w>34)d.append(el('b',{text:x.clip?'INTRO':String(i-off+1)}),el('small',{text:L.toFixed(1)+' s'+(x.sp!==1?' · ×'+x.sp:'')}));
    d.onclick=e=>{auPause();auSeekTo(x.b0+(e.clientX-d.getBoundingClientRect().left)/pps);auSegMenu(i,e)};
    if(x.g){d.ondragover=e=>{if(!AU.dragCard)return;e.preventDefault();d.classList.add('dropov')};d.ondragleave=()=>d.classList.remove('dropov');d.ondrop=e=>{e.preventDefault();d.classList.remove('dropov');auDrop(x.g.id)};
      if(w>=20){const g=x.g,m=el('button',{type:'button',class:'aumb'+(g.mute?' on':''),style:`left:${(x.b0+L/2)*pps}px`,title:g.mute?'Włącz dźwięk nagrania w tym fragmencie':'Wycisz nagranie w tym fragmencie',text:g.mute?'🔇':'🔊'});
        m.onclick=()=>{auPush();g.mute=!g.mute;auChanged()};mu.append(m)}}
    sg.append(d)});
  for(const c of AU.cards){let i0=auIdx(it,c.a),i1=auIdx(it,c.b);if(i0<0||i1<0)continue;if(i1<i0)[i0,i1]=[i1,i0];
    const l=it[i0].b0*pps,w=Math.max(8,(it[i1].b1-it[i0].b0)*pps),sp=AU.P.sp.find(q=>q.c===c);
    if(c.k==='icon'){const ch=el('div',{class:'auchip icon',style:`left:${l}px;width:${w}px`,title:auIcName(c.ic.type)+(sp?' · '+(sp.o1-sp.o0).toFixed(2)+' s':'')+' · kliknij: rozmiar, obrót, kolor'});
      const hl=el('i',{class:'auh l'}),hr=el('i',{class:'auh r'});hl.onpointerdown=e=>auStr0(e,c,'a');hr.onpointerdown=e=>auStr0(e,c,'b');
      ch.append(hl,el('img',{class:'auici',src:auIcThumb(c.ic.type,c.ic.col),alt:''}),el('span',{text:auIcName(c.ic.type)}),hr);ch.onclick=e=>{if(e.target.classList.contains('auh'))return;auCardMenu(c,e)};lni.append(ch);continue}
    const ch=el('div',{class:'auchip'+(c.k==='intro'?' intro':c.k==='pack'?' pack':'')+(c.snd==='none'?' nos':'')+(c.tm?' tmd':''),style:`left:${l}px;width:${w}px`,title:(c.k==='intro'?'Intro':c.name+' · '+auZl(auPln(c))+(c.k==='card'?' ('+money(+c.price||0)+')':''))+(sp?' · '+(sp.o1-sp.o0).toFixed(2)+' s':' · na usuniętych fragmentach')+' · kliknij: ustawienia'});
    const hl=el('i',{class:'auh l',title:'Przeciągnij, aby rozciągnąć'}),hr=el('i',{class:'auh r',title:'Przeciągnij, aby rozciągnąć'});
    hl.onpointerdown=e=>auStr0(e,c,'a');hr.onpointerdown=e=>auStr0(e,c,'b');
    ch.append(hl);if(c.k==='intro')ch.append(el('span',{class:'auit',text:'INTRO'}));else if(c.k==='pack')ch.append(el('span',{class:'auit',text:'📦 '+auZl(+c.price||0)}));else ch.append(thumb(auCardObj(c),{eid:c.eid,fetch:false}),el('span',{text:c.name}));
    if(c.snd==='none')ch.append(el('em',{text:'🔇'}));else if(c.snd==='cus')ch.append(el('em',{text:'🎵'}));ch.append(hr);
    ch.onclick=e=>{if(e.target.classList.contains('auh'))return;auCardMenu(c,e)};ln.append(ch)}
  $('auhead').style.left=(AU.t*pps)+'px';
}
const auCardObj=c=>(c.slug&&bySlug[c.slug])||{name:c.name||'?'};
{const tl=$('autl');let d=false;   // przewijanie po linijce i pustym miejscu osi
  const mv=e=>{if(!d)return;const r=$('autlin').getBoundingClientRect();auSeekTo((e.clientX-r.left)/AU.pps)};
  tl.addEventListener('pointerdown',e=>{if(!AU.on||AU.busy||!(e.target.id==='aurul'||e.target.closest('#aurul')||e.target.id==='aulane'||e.target.id==='aumute'||e.target.id==='autlin'))return;auPause();d=true;tl.setPointerCapture(e.pointerId);mv(e)});
  tl.addEventListener('pointermove',mv);for(const n of ['pointerup','pointercancel'])tl.addEventListener(n,()=>d=false)}

// ---------- okienka (menu fragmentu i karty) ----------
function auPop(e,build){
  auPopClose();const p=el('div',{class:'aupop'});build(p);document.body.append(p);
  const r=p.getBoundingClientRect();let x=e.clientX+8,y=e.clientY+8;if(x+r.width>innerWidth-8)x=Math.max(8,innerWidth-8-r.width);if(y+r.height>innerHeight-8)y=Math.max(8,e.clientY-8-r.height);
  p.style.left=x+'px';p.style.top=y+'px';AU.pop=p;setTimeout(()=>document.addEventListener('pointerdown',auPopOut,true),0);
}
function auPopOut(e){if(AU.pop&&!AU.pop.contains(e.target))auPopClose()}
function auPopClose(){if(AU.pop){AU.pop.remove();AU.pop=null}document.removeEventListener('pointerdown',auPopOut,true)}
const auB=(t,f,cls)=>el('button',{type:'button',class:cls||'',text:t,onclick:()=>{auPopClose();f()}});
function auSegMenu(i,e){
  const x=AU.P.it[i];
  auPop(e,p=>{
    if(x.clip){p.append(el('h4',{text:'Intro z pikselami · '+(x.e-x.s).toFixed(1)+' s'}),auB('✎ Popraw piksele i miniaturę',()=>auIntroEdit(null)),auB('✕ Usuń intro z początku',()=>{auPush();AU.clip=null;auChanged()},'danger'));return}
    const g=x.g,n=i-(AU.clip?1:0)+1;
    p.append(el('h4',{text:'Fragment '+n+' · '+auFmt(g.s)+' - '+auFmt(g.e)+' ('+(g.e-g.s).toFixed(2)+' s)'}));
    const spi=el('input',{type:'text',inputmode:'decimal',value:String(g.sp||1),class:'ausp','aria-label':'Przyspieszenie'});
    const setSp=v=>{v=Math.round(Math.max(.25,Math.min(16,num(v)||1))*100)/100;spi.value=v;if(v===(g.sp||1))return;auPush();g.sp=v;auChanged()};
    spi.onchange=()=>setSp(spi.value);
    p.append(el('div',{class:'aurow'},el('span',{text:'Przyspieszenie ×'}),spi,...[1,1.5,2,3,4].map(v=>el('button',{type:'button',class:'mini',text:'×'+v,onclick:()=>setSp(v)}))));
    p.append(auB('🎬 Stwórz z tego intro',()=>auIntroEdit(g)),auB(g.mute?'🔊 Włącz dźwięk nagrania':'🔇 Wycisz',()=>{auPush();g.mute=!g.mute;auChanged()}),
      auB(g.del?'↺ Przywróć':'🗑 Usuń',()=>{auPush();g.del=!g.del;auChanged()}),auB('✕ Usuń całkowicie',()=>auKill(g),'danger'));
    if(g.del)p.append(el('p',{class:'hint',text:'Usunięty fragment znika z podglądu i z gotowego filmu, ale zostaje na osi.'}));
  });
}
function auCardMenu(c,e){
  auPop(e,p=>{
    if(c.k==='intro'){c.cfg=c.cfg||auIntroCfg();p.append(el('h4',{text:'Intro - baner „Dzień X/Y”'}));
      const f=(lab,key)=>{const i=el('input',{type:'text',value:c.cfg[key]||''});i.onfocus=()=>auPush();i.onchange=()=>{c.cfg[key]=i.value;auChanged()};return el('label',{class:'aurow'},el('span',{text:lab}),i)};
      p.append(f('Dzień (X)','x'),f('Z ilu dni (Y)','y'),f('Napis główny','title'),f('Słowo przy numerze','pre'),el('p',{class:'hint',text:'Długość intro = długość fragmentów pod kafelkiem. Rozciągnij kafelek, żeby trwało dłużej.'}))}
    else if(c.k==='icon'){auIconMenu(c,p);return}
    else if(c.k==='pack'){p.append(el('h4',{text:'Cena za paczkę'}));const i=el('input',{type:'text',inputmode:'decimal',value:String(c.price)});i.onfocus=()=>auPush();i.onchange=()=>{c.price=Math.max(0,num(i.value));auChanged()};
      p.append(el('label',{class:'aurow'},el('span',{text:'Koszt paczki (zł)'}),i),el('p',{class:'hint',text:'Odejmuje się od salda (karty dodają). Karty są przeliczane z € na zł po kursie NBP.'}))}
    else p.append(el('h4',{text:c.name+' · '+auZl(auPln(c))}),el('p',{class:'hint',text:money(+c.price||0)+' × kurs NBP '+(+(c.kurs||rate())).toFixed(4)+(c.kurs?' (z chwili dodania)':' (dzisiejszy)')}));
    p.append(auB(c.snd==='none'?'🔊 Przywróć dźwięk':'🔇 Usuń dźwięk',()=>{auPush();c.snd=c.snd==='none'?'':'none';auChanged()}),
      auB(c.snd==='cus'?'🎵 Zmień własny dźwięk':'🎵 Dodaj własny dźwięk',()=>auCustomSnd(c)));
    if(c.snd!=='none'){const v0=Math.round(auVolOf(c)*100),r=el('input',{type:'range',class:'sl',min:'0',max:'100',step:'1',value:String(v0)}),o=el('span',{class:'auadv',text:v0+'%'});
      r.addEventListener('pointerdown',()=>auPush());r.addEventListener('input',()=>{c.vol=+r.value;o.textContent=r.value+'%';auSave()});r.addEventListener('change',()=>{auTl();auPlaySnd(auSndKey(c),+r.value/100,true)});
      p.append(el('label',{class:'auadr',title:'Tylko ten kafelek. Suwak u góry ustawia jeden poziom dla wszystkich.'},el('span',{text:'Głośność'}),r,o))}
    if(c.snd==='cus')p.append(auB('↺ Dźwięk domyślny ('+(c.k==='intro'?'glitch':'money')+')',()=>{auPush();c.snd='';auChanged()}));
    if(c.k!=='intro')p.append(auB('⏱ Popraw timer'+(c.tm?' (własny)':''),()=>auTimer(c)));
    p.append(auB('✕ Zdejmij z osi',()=>{auPush();AU.cards=AU.cards.filter(q=>q!==c);auChanged()},'danger'));
  });
}
function auCustomSnd(c){
  const f=el('input',{type:'file',accept:'audio/*'});f.onchange=async()=>{const x=f.files[0];if(!x)return;
    try{const id='c:'+auId(),data=await x.arrayBuffer();await new OfflineAudioContext(2,1,48000).decodeAudioData(data.slice(0));await auIdb(id,{name:x.name,data});
      auPush();c.snd='cus';c.cus=id;c.cusN=x.name;auChanged();auMsg('Dźwięk „'+x.name+'” przypisany.')}catch(e){auMsg('Nie udało się odczytać tego pliku dźwiękowego.',true)}};f.click();
}
function auTimer(c){   // własne czasy licznika v2 dla jednej karty
  auPopClose();
  const s=AU.P.st.find(q=>q.x.c===c);if(!s)return auMsg('Ta karta leży tylko na usuniętych fragmentach.',true);
  const F=[['hs','Początkowa widoczna (s)'],['pc','Naliczanie ceny (s)'],['ph','Cena widoczna przed odliczaniem (s)'],['cd','Czas odliczania salda (s)'],['he','Końcowa widoczna (s)']];
  const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox autbox',tabindex:'-1'}),inp={},sum=el('p',{class:'hint'});
  const upd=()=>{const t=F.reduce((a,[k])=>a+num(inp[k].value),0);sum.textContent='Karta trwa '+s.D.toFixed(2)+' s · suma czasów: '+t.toFixed(2)+' s'+(t>s.D+.05?' - dłużej niż karta, końcówka utnie się przy następnej karcie.':'.');sum.classList.toggle('err',t>s.D+.05)};
  const grid=el('div',{class:'grid'},...F.map(([k,l])=>{inp[k]=el('input',{type:'text',inputmode:'decimal',value:String(s.tm[k])});inp[k].oninput=upd;return el('label',null,l,inp[k])}));
  const done=()=>{document.removeEventListener('keydown',kk);ov.remove()},kk=e=>{if(e.key==='Escape')done()};
  box.append(el('h3',{text:'Timer: '+c.name}),grid,sum,el('div',{class:'btns'},
    el('button',{type:'button',class:'primary',text:'Zapisz',onclick:()=>{auPush();c.tm={};for(const[k]of F)c.tm[k]=Math.max(0,num(inp[k].value));done();auChanged()}}),
    el('button',{type:'button',text:'Automatycznie',onclick:()=>{for(const[k]of F)inp[k].value=String(s.auto[k]);upd();if(c.tm){auPush();c.tm=null;auChanged()}}}),
    el('button',{type:'button',text:'Anuluj',onclick:done})));
  upd();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)done()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}

// ---------- intro z pikselami (edytor z Secret wideo w okienku) ----------
async function auIntroEdit(g){
  auPause();auPopClose();if(!AU.clip&&!g)return;
  const want=g?{a:g.s,b:g.e,reg:[],str:35,inv:false,thumb:null}:AU.clip;let thumb=want.thumb;
  const stage=$('svstage'),ed=$('sved'),home=stage.parentNode,anchor=$('svmsg');
  const ov=el('div',{class:'artov auov'}),box=el('div',{class:'artbox aumod',tabindex:'-1'}),info=el('span',{class:'hint',text:thumb!=null?'Miniatura: '+auFmt(thumb):'Miniatura: początek fragmentu'});
  const close=()=>{SV.modal=false;try{svv.pause()}catch(e){}home.insertBefore(stage,anchor);home.insertBefore(ed,anchor);ov.remove();document.removeEventListener('keydown',kk)},kk=e=>{if(e.key==='Escape'&&!SV.drag)close()};
  const ok=el('button',{type:'button',class:'primary',text:'✓ Zapisz intro',onclick:async()=>{
    if(!SV.reg.length&&!(await askConfirm('Nie zaznaczono żadnego obszaru, więc karta będzie widoczna. Zapisać mimo to?')))return;
    auPush();AU.clip={a:SV.a,b:SV.b,reg:JSON.parse(JSON.stringify(SV.reg)),str:+$('svstr').value,inv:$('svinv').checked,thumb:thumb!=null?Math.min(SV.b,Math.max(SV.a,thumb)):SV.a};
    close();auChanged();auMsg('Intro gotowe: trafiło na początek filmu ('+(AU.clip.b-AU.clip.a).toFixed(1)+' s). Oryginalny fragment został na swoim miejscu.')}});
  const th=el('button',{type:'button',text:'🖼 Ta klatka = miniatura',onclick:()=>{thumb=svv.currentTime;info.textContent='Miniatura: '+auFmt(thumb)}});
  box.append(el('h3',{text:'Stwórz intro z pikselami'}),el('p',{class:'hint',text:'Zaznacz kartę, którą ukryć pod pikselami (jak w Secret wideo). Ten kawałek trafi na sam początek filmu, a oryginał zostaje bez zmian. Przewiń do ładnej klatki i ustaw ją jako miniaturę.'}),
    stage,ed,el('div',{class:'btns'},ok,th,el('button',{type:'button',text:'Anuluj',onclick:close})),info);
  ov.append(box);document.body.append(ov);document.addEventListener('keydown',kk);SV.modal=true;
  const apply=()=>{SV.a=want.a;SV.b=want.b;SV.reg=JSON.parse(JSON.stringify(want.reg||[]));SV.sel=-1;SV.hist=[];$('svstr').value=want.str;$('svinv').checked=!!want.inv;svList();svTl();svv.currentTime=thumb!=null?thumb:want.a+.001};
  if(SV.on&&SV.file===AU.file)return apply();
  svLoad(AU.file);const t0=Date.now();
  await new Promise(r=>{const k=setInterval(()=>{if((SV.on&&SV.file===AU.file)||Date.now()-t0>15000||!SV.modal){clearInterval(k);r()}},60)});
  if(SV.on&&SV.file===AU.file&&SV.modal)apply();
}

// ---------- karty z kolekcji ----------
function auBoxes(){
  const bs=$('aubox'),ps=$('aupack');let ids=[];try{ids=boxIds()}catch(e){}let loose=[];try{loose=dpLoose()}catch(e){}
  if(AU.box!=='_loose'&&!ids.includes(AU.box))AU.box=ids.length?ids[ids.length-1]:loose.length?'_loose':null;
  bs.textContent='';ids.slice().reverse().forEach(b=>bs.append(el('option',{value:b,text:boxName(b,ids.indexOf(b))})));if(loose.length)bs.append(el('option',{value:'_loose',text:'Bez boxu'}));
  if(AU.box!=null)bs.value=AU.box;
  const pk=AU.box==null?[]:AU.box==='_loose'?loose:packsOfBox(AU.box),reg=pk.filter(p=>ptype(p)!=='topper'),newest=reg.length?Math.max(...reg):pk.length?Math.max(...pk):null;
  if(!pk.includes(AU.pack))AU.pack=newest;
  ps.textContent='';const pr=newest!=null?[newest,...pk.filter(p=>p!==newest).reverse()]:[];
  pr.forEach(p=>{const n=D.entries.filter(e=>e.pack===p).length;ps.append(el('option',{value:String(p),text:(p===newest?'★ ':'')+(ptype(p)==='topper'?'Box topper #':'Paczka #')+packOrd(p)+' · '+n+' kart'}))});
  if(AU.pack!=null)ps.value=String(AU.pack);auCards();
}
$('aubox').onchange=e=>{AU.box=e.target.value;AU.pack=null;auBoxes()};
$('aupack').onchange=e=>{AU.pack=+e.target.value;auCards()};
function auCards(){
  if(NBP.t!==nbpDay())nbpLoad().then(ok=>{if(ok)auCards()});   // dzisiejszy kurs € → zł
  const w=$('aucards');w.textContent='';const used=new Set(AU.cards.map(c=>c.eid));
  const tile=(d,inner,cls,tip)=>{const t=el('div',{class:'autile '+(cls||''),draggable:'true',title:tip},...inner);
    t.ondragstart=ev=>{AU.dragCard=d;ev.dataTransfer.setData('text/plain','au');ev.dataTransfer.effectAllowed='copy'};t.ondragend=()=>{AU.dragCard=null};return t};
  document.querySelectorAll('#autabs button').forEach(b=>b.classList.toggle('on',b.dataset.aut===AU.ctab));$('aucbar').style.display=AU.ctab==='cards'?'':'none';
  if(AU.ctab==='edit'){   // Edycja: intro i ikony
    w.append(tile({k:'intro'},[el('div',{class:'th auith',text:'INTRO'}),el('span',{text:'Intro'}),el('b',{text:'glitch'})],'intro'+(AU.cards.some(c=>c.k==='intro')?' used':''),'Baner „Dzień X/Y” z dźwiękiem glitch - przeciągnij na fragment'));
    for(const[t,n]of AU_ICONS)w.append(tile({k:'icon',type:t},[el('img',{class:'th auicth',src:auIcThumb(t,'yellow'),alt:''}),el('span',{text:n}),el('b',{text:'ikona'})],'icon',n+' - przeciągnij na fragment; na podglądzie przesuwasz ją myszką, kółkiem zmieniasz rozmiar, Shift + kółko obraca'));
    w.append(el('p',{class:'hint',text:'Ikony leżą na osobnym pasku osi, więc mogą być w tym samym miejscu co karta. Kliknij ikonę na osi: kolor, podpis, rozmiar, obrót.'}));return}
  {let pc=22;try{pc=AU.pack!=null?pcost(AU.pack):packCost()}catch(e){}
    w.append(tile({k:'pack',price:pc},[el('div',{class:'th auith aupk',text:'📦'}),el('span',{text:'Cena za paczkę'}),el('b',{text:auZl(pc)})],'pack','Koszt paczki w zł - odejmuje się od salda; przeciągnij na fragment (np. przy otwieraniu kolejnej paczki)'))}
  const es=AU.pack==null?[]:D.entries.filter(e=>e.pack===AU.pack);
  for(const e of es)w.append(tile({k:'card',e},[thumb(bySlug[e.slug]||{name:e.name},{eid:e.id,fetch:false}),el('span',{text:e.name}),el('b',{text:auZl(e.price*rate()),title:money(e.price)})],used.has(e.id)?'used':'',e.name+' · przeciągnij na fragment'));
  if(!es.length)w.append(el('p',{class:'hint',text:'W tej paczce nie ma jeszcze kart - dodaj je w Konto → Dodaj karty.'}));
}

// ---------- wczytanie filmu ----------
const AU_HEVC='Ten film jest nagrany w kodeku HEVC (H.265) - tak zapisuje telefon, a przeglądarka go nie odtwarza. Przeciągnij plik na „Konwertuj do montazu.bat” (folder [Tiktok] Cyberpunk TCG) - zrobi kopię MP4 H.264 1080p w podfolderze H264 - i wczytaj tę kopię.';
async function auSniff(f){   // 'hevc' | '' - kodek z nagłówka MP4 (moov zwykle jest na początku pliku)
  try{const t=new TextDecoder('latin1').decode(await f.slice(0,Math.min(f.size,4e6)).arrayBuffer());if(/hvc1|hev1/.test(t))return 'hevc'}catch(e){}return ''}
async function auLoad(f){
  if(!f||AU.busy)return;if(!/^video\//.test(f.type)&&!/\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name))return auMsg('To nie jest plik wideo.',true);
  if(!f.size)return auMsg('Ten plik jest pusty (0 bajtów) - nagranie nie zapisało się do końca. Skopiuj je jeszcze raz z telefonu.',true);
  AU.hevc=await auSniff(f)==='hevc';
  auPause();if(AU.url)URL.revokeObjectURL(AU.url);AU.on=false;AU.file=f;AU.url=URL.createObjectURL(f);auMsg('Wczytuję film…');auv.src=AU.url;auv.load();
}
auv.addEventListener('loadedmetadata',()=>{
  const go=()=>{
    AU.dur=auv.duration;const W=auv.videoWidth,H=auv.videoHeight,s=Math.min(1,1100/Math.max(W,H));auc.width=Math.round(W*s);auc.height=Math.round(H*s);
    const p=auLoadProj();
    if(p){AU.segs=p.segs;AU.cards=p.cards||[];AU.clip=p.clip||null;AU.start=+p.start||0;AU.adj=Object.assign(auAdj0(),p.adj||{});AU.vol=p.vol||{}}
    else{AU.segs=[{id:auId(),s:0,e:AU.dur,mute:false,del:false,sp:1}];AU.cards=[];AU.clip=null;AU.start=0;AU.adj=auAdj0();AU.vol={}}
    auAdjUI();
    AU.hist=[];AU.t=0;AU.cur=0;AU.on=true;auc.hidden=false;$('auempty').style.display='none';$('aued').hidden=false;$('auside').hidden=false;
    $('austart').value=String(AU.start);
    $('auname').textContent=AU.file.name+' ('+W+'×'+H+', '+auFmt(AU.dur)+')'+(p?' · wczytano zapisany montaż':'');auMsg('');
    auNav();auBoxes();auChanged(true);auSeekTo(0);
  };
  if(!auv.videoWidth){auMsg(AU.hevc?AU_HEVC:'Przeglądarka nie odczytuje obrazu z tego filmu. Zapisz go jako MP4 H.264.',true);return}
  if(isFinite(auv.duration))return go();
  auv.addEventListener('seeked',()=>{auv.currentTime=0;go()},{once:true});auv.currentTime=1e7;
});
auv.addEventListener('error',()=>{if(auv.src)auMsg(AU.hevc?AU_HEVC:'Nie udało się wczytać filmu. Najpewniejszy format to MP4 (H.264).',true)});
auv.addEventListener('ended',()=>{if(AU.play&&!AU.busy)auTick()});
$('aufile').addEventListener('change',e=>{auLoad(e.target.files[0]);e.target.value=''});
$('austage').addEventListener('dragover',e=>{if(!AU.dragCard)e.preventDefault()});
$('austage').addEventListener('drop',e=>{if(AU.dragCard)return;e.preventDefault();auLoad(e.dataTransfer.files[0])});
function auNav(){
  const n=$('aunav');n.textContent='';const S=[10,5,1,.2,1/30],lab=s=>s<.1?'1 kl.':String(s).replace('.',',')+' s';
  S.forEach(s=>n.append(el('button',{type:'button',class:'mini',text:'‹ '+lab(s),title:'Wstecz o '+lab(s),onclick:()=>auStep(-s)})));
  n.append(el('button',{type:'button',id:'auplay',class:'primary',text:'▶',title:'Odtwórz / pauza (spacja)',onclick:auToggle}));
  S.slice().reverse().forEach(s=>n.append(el('button',{type:'button',class:'mini',text:lab(s)+' ›',title:'Dalej o '+lab(s),onclick:()=>auStep(s)})));
  n.append(el('button',{type:'button',id:'aucut',text:'✂ Tnij (C)',title:'Tnij w miejscu znacznika',onclick:auCut}),el('span',{id:'autime'}));
}
$('austart').addEventListener('focus',()=>auPush());
$('austart').addEventListener('input',()=>{AU.start=num($('austart').value);auPlan();auSave()});
$('auzoom').addEventListener('input',()=>{AU.zoom=+$('auzoom').value;if(AU.on){auTl();auTlScroll()}});
$('auundo').onclick=auUndo;
$('aupsave').onclick=auPosSave;$('aupslist').onclick=auPosList;
$('auscc').value=Math.round(AU.pos.c.s*100);$('ausci').value=Math.round(AU.pos.i.s*100);
$('auscc').addEventListener('input',()=>{AU.pos.c.s=+$('auscc').value/100;auSavePos()});
$('ausci').addEventListener('input',()=>{AU.pos.i.s=+$('ausci').value/100;auSavePos()});
addEventListener('resize',()=>{if(AU.on&&active==='auto')auTl()});

// ---------- przesuwanie licznika i intro na podglądzie (Shift = przyciąganie do 5 wysokości) ----------
function auPt(e){const r=auc.getBoundingClientRect();return[(e.clientX-r.left)/r.width*auc.width,(e.clientY-r.top)/r.height*auc.height]}
function auHit(px,py){const R=auRects(auc.width,auc.height),inr=q=>px>=q[0]&&px<=q[0]+q[2]&&py>=q[1]&&py<=q[1]+q[3],io=AU.P&&AU.P.intros.some(n=>AU.T>=n.o0&&AU.T<n.o1);
  return io&&inr(R.i)?'i':inr(R.c)?'c':inr(R.i)?'i':null}
auc.addEventListener('pointerdown',e=>{if(!AU.on||AU.busy)return;const[px,py]=auPt(e),ic=auIconAt(px,py);
  if(ic){e.preventDefault();auc.setPointerCapture(e.pointerId);auPush();AU.drag={k:'ic',c:ic,px,py,o:Object.assign({},ic.pos)};return}
  const k=auHit(px,py);if(!k)return;e.preventDefault();auc.setPointerCapture(e.pointerId);AU.lastK=k;AU.drag={k,px,py,o:Object.assign({},AU.pos[k])}});
auc.addEventListener('pointermove',e=>{const[px,py]=auPt(e),d=AU.drag;
  if(!d){auc.style.cursor=AU.on&&(auIconAt(px,py)||auHit(px,py))?'grab':'';return}
  let nx=d.o.x+(px-d.px)/auc.width,ny=d.o.y+(py-d.py)/auc.height;d.snap=e.shiftKey;
  if(e.shiftKey){const b=auSnap(nx,ny);ny=b.y;nx=b.x}
  const tg=d.k==='ic'?d.c.pos:AU.pos[d.k];tg.x=clamp(nx);tg.y=clamp(ny);auc.style.cursor='grabbing'});
const auUp=()=>{if(!AU.drag)return;const ic=AU.drag.k==='ic';AU.drag=null;if(ic)auSave();else auSavePos()};
auc.addEventListener('wheel',e=>{if(!AU.on||AU.busy)return;const[px,py]=auPt(e),c=auIconAt(px,py);if(!c)return;e.preventDefault();
  const now=Date.now();if(!AU.whl||now-AU.whl>700)auPush();AU.whl=now;const dv=e.deltaY||e.deltaX;
  if(e.shiftKey)c.pos.r=((c.pos.r+(dv>0?5:-5)+540)%360)-180;else c.pos.s=Math.min(1.2,Math.max(.04,c.pos.s*(dv>0?.93:1.075)));clearTimeout(AU.whlT);AU.whlT=setTimeout(auSave,400)},{passive:false});auc.addEventListener('pointerup',auUp);auc.addEventListener('pointercancel',auUp);
// podgląd elementów aplikacji TikTok (orientacyjnie: co zasłania serduszko, opis, przyciski)
$('aushowtt').addEventListener('change',()=>{$('autt').hidden=!$('aushowtt').checked});
$('autt').innerHTML=`<svg viewBox="0 0 1080 1920" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="auts"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".6"/></filter></defs>
<g fill="rgba(255,0,60,.10)"><rect x="0" y="0" width="1080" height="190"/><rect x="890" y="860" width="190" height="1060"/><rect x="0" y="1560" width="890" height="360"/></g>
<g fill="#fff" filter="url(#auts)" font-family="Rajdhani,Arial,sans-serif">
<text x="70" y="128" font-size="34" font-weight="700" opacity=".85">LIVE</text>
<text x="400" y="128" font-size="40" font-weight="600" opacity=".7">Obserwowani</text><text x="660" y="128" font-size="42" font-weight="700">Dla Ciebie</text><rect x="690" y="150" width="90" height="6" rx="3"/>
<circle cx="1000" cy="114" r="24" fill="none" stroke="#fff" stroke-width="7"/><path d="M1017 131l26 26" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
<circle cx="985" cy="1000" r="54" fill="#444" stroke="#fff" stroke-width="5"/><circle cx="985" cy="1056" r="20" fill="#FF2D55"/><path d="M975 1056h20M985 1046v20" stroke="#fff" stroke-width="5"/>
<path transform="translate(985 1180) scale(1.15)" d="M0-18C-10-44-56-36-46 0-38 24 0 44 0 52 0 44 38 24 46 0 56-36 10-44 0-18Z"/><text x="985" y="1262" font-size="30" font-weight="700" text-anchor="middle">128,5 tys.</text>
<path transform="translate(985 1350)" d="M-44-6C-44-34-20-50 0-50S44-34 44-6 22 36 0 36C-6 36-12 35-18 33L-40 46-34 24C-40 16-44 6-44-6Z"/><text x="985" y="1432" font-size="30" font-weight="700" text-anchor="middle">1 024</text>
<path transform="translate(985 1510)" d="M-30-40H30V44L0 22-30 44Z"/><text x="985" y="1592" font-size="30" font-weight="700" text-anchor="middle">8 312</text>
<path transform="translate(985 1670)" d="M6-42 50 0 6 42V18C-24 18-42 28-52 44-50 6-30-16 6-18Z"/><text x="985" y="1752" font-size="30" font-weight="700" text-anchor="middle">2 048</text>
<circle cx="985" cy="1840" r="40" fill="#222" stroke="#666" stroke-width="12"/>
<text x="40" y="1660" font-size="42" font-weight="700">@twoj_nick</text>
<text x="40" y="1716" font-size="34">Opening Cyberpunk TCG #cyberpunktcg #tcg</text><text x="40" y="1762" font-size="34">#opening #paczki … <tspan font-weight="700">więcej</tspan></text>
<text x="40" y="1838" font-size="30">♫ dźwięk oryginalny - twoj_nick</text>
<rect x="0" y="1908" width="1080" height="6" fill="rgba(255,255,255,.35)"/></g></svg>`;

// ---------- skróty klawiszowe ----------
document.addEventListener('keydown',e=>{
  if(active!=='auto'||!AU.on||AU.busy||SV.modal||document.querySelector('.artov')||/INPUT|SELECT|TEXTAREA/.test((e.target&&e.target.tagName)||''))return;
  const k=e.key,it=AU.P.it,x=it[AU.cur];
  if(k===' '){e.preventDefault();auToggle()}
  else if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();const s=e.shiftKey?10:e.ctrlKey?1:1/30;auStep(k==='ArrowLeft'?-s:s)}
  else if((k==='c'||k==='C')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();auCut()}
  else if((k==='m'||k==='M')&&x&&x.g){e.preventDefault();auPush();x.g.mute=!x.g.mute;auChanged()}
  else if(k==='Delete'&&x&&x.g){e.preventDefault();auPush();x.g.del=!x.g.del;auChanged()}
  else if((k==='z'||k==='Z')&&(e.ctrlKey||e.metaKey)){e.preventDefault();auUndo()}
  else if(k==='Escape')auPopClose();
});

// ---------- pętla: rysowanie podglądu tylko w tej zakładce ----------
let auWas=false;
(function auLoop(){
  const on=active==='auto';
  if(on!==auWas){auWas=on;if(on){if(AU.on){auBoxes();auPlan();auTl()}}else{auPause();auPopClose();try{readV2();readIntro()}catch(e){}}}   // poza zakładką liczniki wracają do swoich ustawień
  if(on&&AU.on&&!AU.busy&&AU.P){if(AU.play)auTick();auDraw()}
  requestAnimationFrame(auLoop);
})();

// ---------- miniatura ----------
function auThumbText(){   // dwie linie napisu na miniaturze z ustawień intro: „Cyberpunk TCG” / „Opening Dzień X”
  const ic=AU.cards.find(c=>c.k==='intro'),cfg=Object.assign(auIntroCfg(),ic&&ic.cfg||{}),t=String(cfg.title||'').trim();
  const m=t.match(/^(.*?)\s*\bopening\b\s*(.*?)$/i),name=m?(m[1]+' '+m[2]).trim():t,op=m?'Opening ':'';
  return[name||'Cyberpunk TCG',(op+(cfg.pre||'Dzień')+' '+(cfg.x||'')).trim()]}
function auThumbLabel(x,W,H,lines){   // czarna ramka z cyjanowym i różowym przesunięciem jak w TikToku, na dole kadru
  let fs=W*.085;const F=f=>`800 ${f}px "Segoe UI","Helvetica Neue",Arial,sans-serif`;x.save();x.font=F(fs);
  let tw=Math.max(...lines.map(l=>x.measureText(l).width));const maxW=W*.8;if(tw>maxW){fs*=maxW/tw;x.font=F(fs);tw=Math.max(...lines.map(l=>x.measureText(l).width))}
  const px=fs*.62,py=fs*.42,lh=fs*1.2,bw=tw+px*2,bh=lh*lines.length+py*2-fs*.2,bx=(W-bw)/2,by=H*.935-bh,d=Math.max(3,W*.022),r=W*.028;
  const rr=(ox,oy,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(bx+ox,by+oy,bw,bh,r);x.fill()};
  rr(d,d,'#FE2C55');rr(-d,-d,'#25F4EE');rr(0,0,'#000');
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';lines.forEach((l,i)=>x.fillText(l,W/2,by+py+lh*(i+.5)-fs*.1));x.restore()}
$('authumb').onclick=async()=>{
  if(!AU.on||AU.busy)return;if(!AU.clip)return auMsg('Najpierw stwórz intro: kliknij fragment z kartą → „Stwórz z tego intro” i wybierz tam klatkę.',true);
  auPause();await auSeek(AU.clip.thumb);const c=mkc(auv.videoWidth,auv.videoHeight);auPix(c.getContext('2d'),c.width,c.height,AU.clip.thumb,AU.clip);auAdjApply(c.getContext('2d'),c.width,c.height);
  if($('authtxt').checked)auThumbLabel(c.getContext('2d'),c.width,c.height,auThumbText());
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));auSeekTo(AU.t);if(!b)return auMsg('Nie udało się zapisać miniatury.',true);
  download(b,AU.file.name.replace(/\.[^.]+$/,'')+'_miniatura.jpg');auMsg('Gotowe - miniatura pobrana.');
};

// ---------- zapis MP4 ----------
function auSeek(t){return new Promise(res=>{let d=false;const ok=()=>{if(d)return;d=true;clearTimeout(k);auv.removeEventListener('seeked',ok);res()},k=setTimeout(ok,5000);if(Math.abs(auv.currentTime-t)<.0005&&!auv.seeking&&auv.readyState>=2)return ok();auv.addEventListener('seeked',ok);auv.currentTime=t})}
// klatki źródła od `from` do `to` przy prędkości sp: odtwarzanie i łapanie klatek (szybkie), a gdy przeglądarka gubi klatki - przewijanie co klatkę
async function auGrab(from,to,sp,cb,queue){
  auv.pause();auv.playbackRate=1;await auSeek(from);cb(from);let last=from;
  if(auv.requestVideoFrameCallback&&sp<=2){
    auv.playbackRate=sp;
    await new Promise((res,rej)=>{
      let done=false,seen=performance.now(),hid=false;
      const fin=e=>{if(done)return;done=true;clearInterval(w);auv.removeEventListener('ended',end);auv.pause();e?rej(e):res()},end=()=>{if(to-last<.15*sp)last=to;fin()};
      const w=setInterval(()=>{if(AU.cancel)return fin(new Error('Anulowano.'));if(document.hidden){if(!hid){hid=true;auv.pause()}seen=performance.now();return}
        if(hid){hid=false;seen=performance.now();auv.play().catch(()=>{})}
        if(performance.now()-seen>4000)fin()},300);
      const step=async(now,m)=>{if(done)return;seen=performance.now();
        try{const t=m.mediaTime;if(t-last>.12*sp&&t<to+.05)return fin();if(t>=to-.001){last=to;return fin()}if(t>last+.001){last=t;cb(t)}
          if(queue()>8){auv.pause();while(queue()>2&&!done)await sleep();if(done)return;seen=performance.now();if(!document.hidden)await auv.play()}}catch(e){return fin(e)}
        auv.requestVideoFrameCallback(step)};
      auv.addEventListener('ended',end);auv.requestVideoFrameCallback(step);auv.play().catch(()=>{seen=0});
    });
    auv.playbackRate=1;
  }
  const st=sp/30;for(let t=last+st;t<to-.001;t+=st){if(AU.cancel)throw new Error('Anulowano.');await auSeek(t+.002);cb(t);while(queue()>8)await sleep()}
}
function auTS(d,s0,len,sp,O,o,N){   // przyspieszony dźwięk bez zmiany wysokości: nakładanie okien (OLA)
  const W=2048,Hs=512,Ha=Math.max(1,Math.round(Hs*sp)),outLen=Math.floor(len/sp),acc=new Float32Array(outLen+W),nrm=new Float32Array(outLen+W),win=new Float32Array(W);
  for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
  for(let a=0,b=0;a<len&&b<outLen;a+=Ha,b+=Hs)for(let i=0;i<W&&a+i<len;i++){acc[b+i]+=(d[s0+a+i]||0)*win[i];nrm[b+i]+=win[i]}
  for(let i=0;i<outLen&&o+i<N;i++)O[o+i]=nrm[i]>1e-3?acc[i]/nrm[i]:0;
}
async function auAudio(P,total){   // dźwięk gotowego filmu: nagranie (bez wyciszonych, z przyspieszeniem) + dźwięki kart
  const SR=48000,N=Math.ceil(total*SR),out=[new Float32Array(N),new Float32Array(N)];let src=null;
  try{src=await new OfflineAudioContext(2,1,SR).decodeAudioData(await AU.file.arrayBuffer());if(!src.length)src=null}catch(e){src=null}
  if(src)for(const x of P.it){if(x.g&&(x.g.del||x.g.mute))continue;const o=Math.round(x.o0*SR),s0=Math.round(x.s*SR),len=Math.round((x.e-x.s)*SR);
    for(let c=0;c<2;c++){const d=src.getChannelData(Math.min(c,src.numberOfChannels-1)),O=out[c];if(x.sp===1){for(let i=0;i<len&&o+i<N;i++)O[o+i]=d[s0+i]||0}else auTS(d,s0,len,x.sp,O,o,N)}}
  for(const s of P.snds){const b=await auSnd(s.key).catch(()=>null),v=auVolOf(s.c);if(!b||v<=0)continue;const o=Math.round(s.t*SR);
    for(let c=0;c<2;c++){const d=b.getChannelData(Math.min(c,b.numberOfChannels-1)),O=out[c];for(let i=0;i<d.length&&o+i<N;i++)if(o+i>=0)O[o+i]+=d[i]*v}}
  for(const O of out)for(let i=0;i<N;i++){const v=O[i];if(v>1)O[i]=1;else if(v<-1)O[i]=-1}
  return{out,has:!!src||P.snds.length>0};
}
async function auExport(){
  if(!AU.on||AU.busy)return;if(!('VideoEncoder' in window))return auMsg('Ta przeglądarka nie zapisuje MP4. Użyj Chrome albo Edge.',true);
  auPause();auPlan();const P=AU.P,parts=P.it.filter(x=>x.clip||!x.g.del),total=P.it.out;
  if(total<.2)return auMsg('Nie ma czego zapisać - wszystkie fragmenty są usunięte.',true);
  if(!P.st.length&&!(await askConfirm('Na osi nie ma żadnej karty, więc licznik pokaże tylko cenę startową. Zapisać mimo to?')))return;
  AU.busy=true;AU.cancel=false;const back=AU.t;auv.muted=true;
  $('auexp').disabled=true;$('aucancel').style.display='';$('auprog').style.display='block';
  let enc=null,aenc=null;
  try{
    const W0=auv.videoWidth,H0=auv.videoHeight,s=Math.min(1,1920/Math.max(W0,H0)),w=2*Math.round(W0*s/2),h=2*Math.round(H0*s/2);
    const br=Math.round(Math.min(30e6,Math.max(6e6,w*h*5))),cand=[];auMsg('Przygotowuję zapis…');
    for(const[codec,m,hw]of [...['no-preference','prefer-software'].flatMap(hw=>['avc1.64002a','avc1.640033','avc1.640028','avc1.4d0028','avc1.42001f'].map(k=>[k,'avc',hw])),['vp09.00.40.08','vp9','no-preference']]){const c={codec,width:w,height:h,bitrate:br,framerate:30,hardwareAcceleration:hw};try{if((await VideoEncoder.isConfigSupported(c)).supported)cand.push([c,m])}catch(e){}}
    const pick=async()=>{while(cand.length){if(AU.cancel)throw new Error('Anulowano.');const k=cand.shift();if(await svProbe(k[0]))return k}return null};
    let[cfg,vc]=await pick()||[];if(!cfg)throw new Error('Przeglądarka nie ma kodeka wideo do MP4. Użyj Chrome albo Edge.');
    auMsg('Składam dźwięk…');const A=await auAudio(P,total);let acfg=null,ac='aac';
    if(A.has&&'AudioEncoder' in window)for(const[codec,m]of [['mp4a.40.2','aac'],['opus','opus']]){const c={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(c)).supported){acfg=c;ac=m;break}}catch(e){}}
    for(;;){try{
      const target=new Lib.ArrayBufferTarget(),mux=new Lib.Muxer({target,video:{codec:vc,width:w,height:h},...(acfg?{audio:{codec:ac,numberOfChannels:2,sampleRate:48000}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'});
      let err=null,desc=false;const safe=f=>(k,m)=>{try{f(k,m)}catch(e){err=err||e}};
      if(acfg){aenc=new AudioEncoder({output:safe((c,m)=>mux.addAudioChunkRaw(...svRaw(c,ac==='aac'?21333:20000),m)),error:e=>{err=e}});aenc.configure(acfg);
        const N=A.out[0].length;for(let i=0;i<N;i+=4800){if(AU.cancel)throw new Error('Anulowano.');if(err)throw err;const n=Math.min(4800,N-i),buf=new Float32Array(n*2);buf.set(A.out[0].subarray(i,i+n),0);buf.set(A.out[1].subarray(i,i+n),n);
          const d=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i*1e6/48000),data:buf});aenc.encode(d);d.close();while(aenc.encodeQueueSize>30)await sleep()}
        await aenc.flush();if(err)throw err}
      const c=mkc(w,h),x=c.getContext('2d');enc=new VideoEncoder({output:safe((k,m)=>{if(m&&m.decoderConfig)desc=true;mux.addVideoChunkRaw(...svRaw(k,33333),m)}),error:e=>{err=e}});enc.configure(cfg);
      let lastTs=-1e9,lastKey=-9e9;
      for(const it of parts){let first=true;
        await auGrab(it.s,it.e,it.sp,tm=>{
          if(AU.cancel)throw new Error('Anulowano.');if(err)throw err;
          const T=it.o0+Math.max(0,tm-it.s)/it.sp,ts=Math.round(T*1e6);if(ts-lastTs<30000||T>=it.o1+1e-4)return;
          if(it.clip)auPix(x,w,h,tm,AU.clip);else{x.imageSmoothingEnabled=true;x.drawImage(auv,0,0,w,h)}auAdjApply(x,w,h);auOverlay(x,w,h,T);
          const key=first||ts-lastKey>=2e6;if(key)lastKey=ts;first=false;lastTs=ts;const fr=new VideoFrame(c,{timestamp:ts,duration:33333});enc.encode(fr,{keyFrame:key});fr.close();
          const pr=Math.min(.99,T/total);$('auprogi').style.width=pr*100+'%';auMsg('Zapisuję film… '+Math.round(pr*100)+'%. Nie przełączaj karty przeglądarki.');
        },()=>enc.encodeQueueSize)}
      await enc.flush();if(err)throw err;if(!desc)throw new Error('Koder wideo nie oddał obrazu.');mux.finalize();
      download(new Blob([target.buffer],{type:'video/mp4'}),AU.file.name.replace(/\.[^.]+$/,'')+'_gotowe.mp4');
      auMsg('Gotowe - film pobrany ('+auFmt(total)+(acfg?'':', bez dźwięku')+').'+(vc==='vp9'?' Kodek VP9: nie każdy edytor go otworzy.':''));
      break}catch(e){
      if(AU.cancel||e.message==='Anulowano.')throw new Error('Anulowano.');console.warn('Automatyzacja',cfg.codec,cfg.hardwareAcceleration,e);
      for(const z of [enc,aenc])try{z&&z.state!=='closed'&&z.close()}catch(q){}
      const k=await pick();if(!k)throw e;[cfg,vc]=k;auMsg('Zapis się nie udał, próbuję innym koderem…')}}
  }catch(e){auMsg(e.message||String(e),e.message!=='Anulowano.')}
  finally{for(const z of [enc,aenc])try{z&&z.state!=='closed'&&z.close()}catch(e){}
    AU.busy=false;auv.pause();auv.playbackRate=1;$('auexp').disabled=false;$('aucancel').style.display='none';$('auprog').style.display='none';try{readV2();readIntro()}catch(e){}auPlan();auSeekTo(back)}
}
$('auexp').onclick=auExport;$('aucancel').onclick=()=>{AU.cancel=true};
