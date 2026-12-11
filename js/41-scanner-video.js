/* SKANER - nagrania: tryb ręczny (podgląd po pauzie, zoom, suwak klatek, ręczne dodawanie) i tryb auto (pula silników OCR, buildItems). */
// --- tryb ręczny z filmu: powiększony podgląd po zatrzymaniu, zoom kółkiem, suwak klatek, ręczne dodawanie kart
const PV={on:false,z:1,cx:.5,cy:.5,base:0,fps:30,drag:null,raf:0};
function pvDims(){const v=$('skcamv');return{vw:v.videoWidth||1,vh:v.videoHeight||1}}
function pvRect(){const{vw,vh}=pvDims(),sw=vw/PV.z,sh=vh/PV.z,sx=Math.max(0,Math.min(vw-sw,PV.cx*vw-sw/2)),sy=Math.max(0,Math.min(vh-sh,PV.cy*vh-sh/2));return{sx,sy,sw,sh}}
function pvDraw(){
  cancelAnimationFrame(PV.raf);PV.raf=requestAnimationFrame(()=>{
    const v=$('skcamv'),c=$('skpc'),{vw,vh}=pvDims();if(!PV.on||!v.videoWidth)return;
    const maxW=Math.min(1100,$('skprev').clientWidth-24||800),maxH=Math.round(innerHeight*.72);let W=maxW,H=Math.round(W*vh/vw);if(H>maxH){H=maxH;W=Math.round(H*vw/vh)}
    if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const{sx,sy,sw,sh}=pvRect(),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(v,sx,sy,sw,sh,0,0,W,H);
    $('skft').textContent=v.currentTime.toFixed(2)+' s / '+(v.duration||0).toFixed(1)+' s · zoom '+PV.z.toFixed(1)+'×';
  });
}
function pvOpen(){PV.on=true;PV.base=$('skcamv').currentTime;$('skfine').value=0;$('skprev').style.display='block';pvDraw()}
function pvClose(){PV.on=false;$('skprev').style.display='none'}
function pvSeek(t){const v=$('skcamv');v.currentTime=Math.max(0,Math.min((v.duration||0)-.01,t))}
$('skcamv').addEventListener('pause',()=>{if(SCN.manual&&!SCN.cam)pvOpen()});
$('skcamv').addEventListener('play',()=>{pvClose()});
$('skcamv').addEventListener('seeked',()=>{if(PV.on)pvDraw()});
$('skfine').addEventListener('input',e=>pvSeek(PV.base+(+e.target.value)/PV.fps));
function pvStep(d){const f=$('skfine');let n=(+f.value)+d;if(n<-90||n>90){PV.base=$('skcamv').currentTime;n=0;pvSeek(PV.base+d/PV.fps)}else{f.value=n;pvSeek(PV.base+n/PV.fps)}}
$('skpm').onclick=()=>pvStep(-1);$('skpp').onclick=()=>pvStep(1);
$('skpreset').onclick=()=>{PV.z=1;PV.cx=PV.cy=.5;pvDraw()};$('skpclose').onclick=pvClose;
document.addEventListener('keydown',e=>{if(!PV.on||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;if(e.key==='ArrowLeft'){e.preventDefault();pvStep(-1)}else if(e.key==='ArrowRight'){e.preventDefault();pvStep(1)}});
$('skpc').addEventListener('wheel',e=>{
  e.preventDefault();const c=$('skpc'),r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,{vw,vh}=pvDims(),a=pvRect();
  const xv=a.sx+px*a.sw,yv=a.sy+py*a.sh;PV.z=Math.max(1,Math.min(10,PV.z*(e.deltaY<0?1.18:1/1.18)));
  const sw=vw/PV.z,sh=vh/PV.z;PV.cx=(xv-px*sw+sw/2)/vw;PV.cy=(yv-py*sh+sh/2)/vh;pvDraw();
},{passive:false});
$('skpc').addEventListener('pointerdown',e=>{PV.drag={x:e.clientX,y:e.clientY,cx:PV.cx,cy:PV.cy};$('skpc').setPointerCapture(e.pointerId)});
$('skpc').addEventListener('pointermove',e=>{if(!PV.drag)return;const r=$('skpc').getBoundingClientRect(),{vw,vh}=pvDims(),a=pvRect();
  PV.cx=PV.drag.cx-(e.clientX-PV.drag.x)/r.width*a.sw/vw;PV.cy=PV.drag.cy-(e.clientY-PV.drag.y)/r.height*a.sh/vh;pvDraw()});
$('skpc').addEventListener('pointerup',()=>{PV.drag=null});
window.addEventListener('resize',()=>{if(PV.on)pvDraw()});
$('skpscan').onclick=()=>guard(async()=>{
  const v=$('skcamv'),{sx,sy,sw,sh}=pvRect(),k=Math.min(3,Math.max(1,1100/Math.max(sw,sh))),cc=document.createElement('canvas');
  cc.width=Math.round(sw*k);cc.height=Math.round(sh*k);cc.getContext('2d').drawImage(v,sx,sy,sw,sh,0,0,cc.width,cc.height);
  skmsg('Odczytuję widoczny obszar…');SCN.items.push(await scanSource(cc,'podgląd '+v.currentTime.toFixed(1)+' s'));skmsg('Gotowe - sprawdź wynik na liście niżej.');
});
function addManualCard(){
  const inp=$('skadd'),c=findCardByText(inp.value);if(!c){inp.classList.add('err');skmsg('Nie znam takiej karty - wybierz nazwę z podpowiedzi.',true);return}
  inp.classList.remove('err');const v=$('skcamv');let thumb='';
  try{if(v.videoWidth){const t=document.createElement('canvas');t.width=200;t.height=Math.max(1,Math.round(200*v.videoHeight/v.videoWidth));t.getContext('2d').drawImage(v,0,0,t.width,t.height);thumb=t.toDataURL('image/jpeg',.7)}}catch(e){}
  SCN.items.push({id:++SCN.id,thumb,label:'ręcznie',card:c,conf:1,how:'dodane ręcznie',alts:[c],raw:''});inp.value='';renderScan();skmsg('Dodano: '+c.name);
}
$('skaddb').onclick=addManualCard;$('skadd').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addManualCard()}});
$('skvidm').addEventListener('change',()=>{SCN.manual=true;pvClose()});
$('skcam').addEventListener('click',()=>{SCN.manual=false;pvClose()});
$('skvidm').onchange=e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;const v=$('skcamv');
  if(SCN.cam){SCN.cam.getTracks().forEach(t=>t.stop());SCN.cam=null;$('skcam').textContent='📷 Włącz kamerę'}
  v.srcObject=null;v.src=URL.createObjectURL(f);v.controls=true;v.muted=true;v.style.display='block';v.style.maxHeight='460px';$('skshot').disabled=false;
  v.onerror=()=>skmsg('Przeglądarka nie odtwarza tego nagrania (często to format HEVC/H.265). Zamień je na H.264 (MP4).',true);
  skmsg('Odtwórz nagranie i zatrzymaj na karcie (suwak lub spacja), potem kliknij „📸 Skanuj kartę”. Każda zeskanowana klatka trafia na listę poniżej, gdzie możesz poprawić nazwę.');
};
$('skimg').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;guard(async()=>{let n=0;for(const f of fs){if(SCN.stop)break;skmsg('Odczytuję zdjęcie '+(++n)+'/'+fs.length+'…');const im=new Image();const url=URL.createObjectURL(f);await new Promise((r,j)=>{im.onload=r;im.onerror=()=>j(new Error('Nie mogę odczytać pliku '+f.name));im.src=url});SCN.items.push(await scanSource(im,f.name));URL.revokeObjectURL(url);renderScan()}skmsg('Gotowe - '+n+' zdjęć. Sprawdź wyniki niżej.')})};
const POOL=[],poolFree=[],poolQ=[];
async function poolInit(n){const T=await loadTess();while(POOL.length<n){const w=await T.createWorker('eng');await w.setParameters({tessedit_pageseg_mode:'11',preserve_interword_spaces:'1'});POOL.push(w);poolFree.push(w)}}
function poolPump(){while(poolFree.length&&poolQ.length){const w=poolFree.pop(),j=poolQ.shift();w.recognize(j.cv).then(r=>j.res(r.data),()=>j.res({words:[],text:''})).then(()=>{poolFree.push(w);poolPump()})}}
const ocrPool=cv=>new Promise(res=>{poolQ.push({cv,res});poolPump()});
async function analyzeFrame(cc,t){
  const gr=document.createElement('canvas');gr.width=cc.width;gr.height=cc.height;const gx=gr.getContext('2d');try{gx.filter='grayscale(1) contrast(1.35)'}catch(e){}gx.drawImage(cc,0,0);gx.filter='none';
  const br=document.createElement('canvas');br.width=cc.width;br.height=cc.height;const bx=br.getContext('2d');bx.drawImage(cc,0,0);
  const id=bx.getImageData(0,0,br.width,br.height),dd=id.data;for(let i=0;i<dd.length;i+=4){const v=.299*dd[i]+.587*dd[i+1]+.114*dd[i+2]>205?0:255;dd[i]=dd[i+1]=dd[i+2]=v}bx.putImageData(id,0,0);
  gr._t=br._t=t;
  const[d1,d2]=await Promise.all([ocrPool(gr),ocrPool(br)]);
  const r=analyzeOCR({words:(d1.words||[]).concat(d2.words||[]),text:(d1.text||'')+' '+(d2.text||'')},cc.width,cc.height,null,true);
  let box=null;if(r.cand.length&&r.cand[0].s>=.45){   // 2.47: gdzie na klatce jest nazwa karty (tam pokazujemy cenę)
    const nt=new Set(r.cand[0].c.n.split(' ').filter(x=>x.length>=2));let x0=1e9,y0=1e9,x1=-1,y1=-1;
    (d1.words||[]).concat(d2.words||[]).forEach(w=>{if(!w.bbox||!w.text)return;if(!normS(w.text).split(' ').some(t=>nt.has(t)))return;x0=Math.min(x0,w.bbox.x0);y0=Math.min(y0,w.bbox.y0);x1=Math.max(x1,w.bbox.x1);y1=Math.max(y1,w.bbox.y1)});
    if(x1>x0&&y1>y0)box=[x0/cc.width,y0/cc.height,x1/cc.width,y1/cc.height]}
  let th=null;if(r.cand.length&&r.cand[0].s>=.45){const c=document.createElement('canvas');c.width=200;c.height=Math.max(1,Math.round(200*cc.height/cc.width));c.getContext('2d').drawImage(cc,0,0,c.width,c.height);th=c.toDataURL('image/jpeg',.7)}
  return{t,cand:r.cand,raw:r.raw,th,box};
}
// kolejne klatki z tą samą kartą zlewamy w jedną pozycję; niepewne sąsiadujące wyniki łączymy w jedną z propozycjami
function buildItems(res,step){
  const runs=[];let cur=null;
  for(const r of res){
    const top=r.cand[0];if(!top||top.s<.45)continue;
    if(cur&&cur.c===top.c&&r.t-cur.t1<=step*3+.01){cur.t1=r.t;cur.n++;if(top.s>cur.max){cur.max=top.s;cur.th=r.th;cur.raw=r.raw;cur.box=r.box}r.cand.slice(1).forEach(x=>cur.alt.set(x.c,Math.max(cur.alt.get(x.c)||0,x.s)))}
    else{if(cur)runs.push(cur);cur={c:top.c,t0:r.t,t1:r.t,n:1,max:top.s,th:r.th,raw:r.raw,box:r.box,alt:new Map(r.cand.slice(1).map(x=>[x.c,x.s]))}}
  }
  if(cur)runs.push(cur);
  const items=[];
  for(const run of runs){
    const strong=run.max>=.85||(run.n>=2&&run.max>=.75),pv=items[items.length-1],alts=[...run.alt.entries()].sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
    if(strong)items.push({card:run.c,conf:run.max,how:'nazwa (wideo, '+run.t0.toFixed(1)+' s)',alts:[run.c,...alts],t:run.t0,t1:run.t1,thumb:run.th,raw:run.raw,box:run.box,weak:false});
    else if(pv&&pv.weak&&run.t0-pv.t1<=1.0){if(!pv.alts.includes(run.c))pv.alts.push(run.c);pv.t1=run.t1}
    else if(run.max>=.5||(run.n>=2&&run.max>=.45))items.push({card:null,conf:0,how:'',alts:[run.c,...alts],t:run.t0,t1:run.t1,thumb:run.th,raw:run.raw,box:run.box,weak:true});
  }
  return items.map(it=>Object.assign({id:++SCN.id,label:'t='+it.t.toFixed(1)+' s'},it));
}
$('skvid').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;guard(async()=>{
  const v=$('skvv');v.src=URL.createObjectURL(f);await new Promise((r,j)=>{v.onloadedmetadata=r;v.onerror=()=>j(new Error('Przeglądarka nie odtwarza tego nagrania (często to format HEVC/H.265). Zamień nagranie na H.264 (MP4) albo użyj opcji „Nagranie → ręcznie” w innej przeglądarce.'))});
  if(!v.videoWidth)throw new Error('Przeglądarka nie odtwarza tego nagrania (często to format HEVC/H.265). Zamień nagranie na H.264 (MP4) albo użyj opcji „Nagranie → ręcznie” w innej przeglądarce.');
  const step=clamp(num($('skint').value)||.5,.3,3),dur=v.duration,np=clamp(Math.floor((navigator.hardwareConcurrency||4)/2),1,3),total=Math.max(1,Math.floor(dur/step)),k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight));
  skmsg('Ładuję silnik odczytu…');await poolInit(np);
  const jobs=[],res=[];let done=0;const t0=Date.now();
  const upd=()=>{const el=(Date.now()-t0)/1000,eta=done?Math.round(el/done*(total-done)):0;skmsg('Nagranie: przeanalizowano '+done+' / '+total+' klatek ('+Math.round(100*done/total)+'%)'+(done>3?', zostało ok. '+eta+' s':'')+'. Przycisk „Stop” przerywa analizę.')};
  for(let i=0;i<total&&!SCN.stop;i++){
    const t=Math.min(i*step,dur-.05);v.currentTime=t;await new Promise(r=>{let ok=false;const h=()=>{if(!ok){ok=true;r()}};v.onseeked=h;setTimeout(h,3000)});
    const cc=document.createElement('canvas');cc.width=Math.round(v.videoWidth*k);cc.height=Math.round(v.videoHeight*k);cc.getContext('2d').drawImage(v,0,0,cc.width,cc.height);
    if(i===2||i===Math.floor(total/2)){const px=cc.getContext('2d').getImageData(0,0,cc.width,cc.height).data;let sum=0,n=0;for(let q=0;q<px.length;q+=4*997){sum+=px[q]+px[q+1]+px[q+2];n+=3}if(sum/n<6)throw new Error('Klatki z nagrania są czarne - przeglądarka nie dekoduje tego formatu (HEVC/H.265?). Zamień nagranie na H.264 (MP4).')}
    jobs.push(analyzeFrame(cc,t).then(r=>{res.push(r);done++;upd();skLive(cc,r)}));
    while(jobs.length-done>=np*2)await new Promise(r=>setTimeout(r,40));
  }
  await Promise.all(jobs);res.sort((a,b)=>a.t-b.t);skLive(null);
  const items=buildItems(res,step);SCN.items.push(...items);renderScan();URL.revokeObjectURL(v.src);
  const ok=items.filter(x=>x.card).length;skmsg('Gotowe - znaleziono '+items.length+' kart: '+ok+' rozpoznanych pewnie, '+(items.length-ok)+' do sprawdzenia (wybierz właściwą z propozycji lub wpisz nazwę). Przejrzyj listę, bo mogło coś umknąć.');
})};
$('skidx').onclick=()=>guard(async()=>{
  const cs=DB.filter(c=>c.slug);let i=0,done=0;skmsg('Buduję indeks numerów… 0/'+cs.length);
  const w=async()=>{while(i<cs.length&&!SCN.stop){const c=cs[i++];try{await getPrices(c)}catch(e){}skmsg('Buduję indeks numerów… '+(++done)+'/'+cs.length)}};
  await Promise.all([w(),w(),w()]);skmsg('Indeks numerów: '+Object.keys(NUM).length+' numerów zapisanych (używane przy odczycie numeru z rogu karty).');
});
numFromFiles();
// 2.47: cena przy wykrytej karcie - etykieta w miejscu nazwy karty na klatce (na żywo podczas analizy i na liście wyników)
function skPriceTxt(c){const p=c&&typeof colMinPrice==='function'?colMinPrice(c):null;return p!=null?'od '+money(p)+' ≈ '+(p*rate()).toFixed(2).replace('.',',')+' zł':'brak ceny'}
function skDrawTag(x,W,H,box,c,sure){
  const f=Math.max(11,Math.round(W/34));x.font='700 '+f+'px Rajdhani, system-ui, sans-serif';
  const bx=box||[.08,.06,.6,.12],X0=bx[0]*W,Y0=bx[1]*H,X1=bx[2]*W,Y1=bx[3]*H,col=sure?'#FCEE0A':'#ff9db0';
  x.lineWidth=Math.max(2,W/320);x.strokeStyle=col;x.strokeRect(X0-4,Y0-4,X1-X0+8,Y1-Y0+8);
  const l1=c.name.length>34?c.name.slice(0,33)+'…':c.name,l2=skPriceTxt(c),tw=Math.max(x.measureText(l1).width,x.measureText(l2).width)+f,th=f*2.5;
  let tx=Math.max(2,Math.min(W-tw-2,X0-4)),ty=Y1+8;if(ty+th>H-2)ty=Math.max(2,Y0-th-8);
  x.fillStyle='rgba(10,2,4,.88)';x.fillRect(tx,ty,tw,th);x.fillStyle=col;x.fillRect(tx,ty,4,th);
  x.fillStyle='#f3ecd0';x.fillText(l1,tx+f/2+2,ty+f*1.05);x.fillStyle=col;x.fillText(l2,tx+f/2+2,ty+f*2.2);
}
let SKL_LAST=null;
function skLive(cc,r){
  let cv=$('sklive');if(!cc){if(cv)cv.remove();SKL_LAST=null;return}
  if(!cv){cv=el('canvas',{id:'sklive',class:'sklive','aria-label':'Podgląd analizowanej klatki'});$('skmsg').before(cv)}
  if(SKL_LAST&&r.t<SKL_LAST)return;SKL_LAST=r.t;   // wyniki przychodzą z kilku silników naraz - pokazujemy najnowszą klatkę
  cv.width=cc.width;cv.height=cc.height;const x=cv.getContext('2d');x.drawImage(cc,0,0);
  const top=r.cand&&r.cand[0];if(top&&top.s>=.6)skDrawTag(x,cv.width,cv.height,r.box,top.c,top.s>=.75);
}
// miniatura na liście wyników: klatka + etykieta z ceną aktualnie wybranej karty
function skTagThumb(img,it){
  if(!it.thumb||!it.card)return;const key=it.card.slug||it.card.name;if(it._tk===key&&it._tg){img.src=it._tg;return}
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);skDrawTag(x,c.width,c.height,it.box,it.card,!it.weak);it._tk=key;it._tg=c.toDataURL('image/jpeg',.85);if(img.isConnected)img.src=it._tg};im.src=it.thumb;
}
