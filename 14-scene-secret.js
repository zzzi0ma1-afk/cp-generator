/* Zakładka „Secret” (pikselizacja obrazu): wczytanie zdjęcia, zaznaczanie obszarów, zapis. */
/* ======================= SECRET (pikselizacja) ======================= */
const S={img:null,nw:0,nh:0,regions:[],cur:null,pts:[],mode:'rect',url:null};
const scv=$('scv'),xctx=scv.getContext('2d');
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function secBlock(w,h){return Math.max(2,Math.round(Math.max(w,h)*(+$('sstr').value/100)*.1))}
function secPath(c,r,w,h){
  c.beginPath();
  if(r.type==='rect'){const x=Math.min(r.a[0],r.b[0])*w,y=Math.min(r.a[1],r.b[1])*h;c.rect(x,y,Math.abs(r.b[0]-r.a[0])*w,Math.abs(r.b[1]-r.a[1])*h)}
  else if(r.type==='ellipse'){c.ellipse((r.a[0]+r.b[0])/2*w,(r.a[1]+r.b[1])/2*h,Math.abs(r.b[0]-r.a[0])/2*w,Math.abs(r.b[1]-r.a[1])/2*h,0,0,Math.PI*2)}
  else{r.pts.forEach((p,i)=>i?c.lineTo(p[0]*w,p[1]*h):c.moveTo(p[0]*w,p[1]*h));c.closePath()}
}
function secRender(c,w,h,overlay){
  c.clearRect(0,0,w,h);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(S.img,0,0,w,h);
  const b=secBlock(w,h),sw=Math.max(1,Math.ceil(w/b)),sh=Math.max(1,Math.ceil(h/b));
  const small=mkc(sw,sh),sx=small.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(S.img,0,0,sw,sh);
  const pix=mkc(w,h),px=pix.getContext('2d');px.imageSmoothingEnabled=false;px.drawImage(small,0,0,sw,sh,0,0,sw*b,sh*b);
  if(S.regions.length){
    const mk=mkc(w,h),mx=mk.getContext('2d');
    if($('sinv').checked){mx.fillStyle='#fff';mx.fillRect(0,0,w,h);mx.globalCompositeOperation='destination-out'}
    mx.fillStyle='#fff';for(const r of S.regions){secPath(mx,r,w,h);mx.fill()}
    px.globalCompositeOperation='destination-in';px.drawImage(mk,0,0);
  }
  c.drawImage(pix,0,0);
  if(overlay){
    const lw=Math.max(2,w/450);c.lineWidth=lw;c.setLineDash([lw*4,lw*3]);c.strokeStyle='#FCEE0A';
    for(const r of S.regions){secPath(c,r,w,h);c.stroke()}
    if(S.cur){secPath(c,S.cur,w,h);c.stroke()}
    c.setLineDash([]);
    if(S.pts.length){c.fillStyle='#FCEE0A';c.beginPath();S.pts.forEach((p,i)=>i?c.lineTo(p[0]*w,p[1]*h):c.moveTo(p[0]*w,p[1]*h));c.stroke();for(const p of S.pts){c.fillRect(p[0]*w-lw*2.5,p[1]*h-lw*2.5,lw*5,lw*5)}}
  }
}
function secDraw(){if(!S.img)return;secRender(xctx,scv.width,scv.height,true);$('sval').textContent='blok ≈ '+secBlock(S.nw,S.nh)+' px'}
function secLoad(f){
  if(!f)return;if(S.url)URL.revokeObjectURL(S.url);
  const url=URL.createObjectURL(f);S.url=url;const im=new Image();
  im.onload=()=>{S.img=im;S.nw=im.naturalWidth;S.nh=im.naturalHeight;S.regions=[];S.pts=[];S.cur=null;
    const ps=Math.min(1,1400/Math.max(S.nw,S.nh));scv.width=Math.round(S.nw*ps);scv.height=Math.round(S.nh*ps);
    scv.style.display='block';$('sempty').style.display='none';$('sname').textContent=f.name+' ('+S.nw+'×'+S.nh+')';setSMsg('');secDraw()};
  im.onerror=()=>setSMsg('Nie udało się wczytać tego pliku jako zdjęcia.',true);
  im.src=url;
}
function setSMsg(t,err){const e=$('smsg');e.textContent=t||'';e.className='msg'+(err?' err':'')}
$('sfile').addEventListener('change',e=>secLoad(e.target.files[0]));
const sst=$('sstage');
sst.addEventListener('dragover',e=>{e.preventDefault()});
sst.addEventListener('drop',e=>{e.preventDefault();secLoad(e.dataTransfer.files[0])});
const spt=e=>{const r=scv.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]};
scv.addEventListener('pointerdown',e=>{
  if(!S.img)return;e.preventDefault();const p=spt(e);
  if(S.mode==='poly'){
    if(S.pts.length>=3){const f=S.pts[0],r=scv.getBoundingClientRect();if(Math.hypot((p[0]-f[0])*r.width,(p[1]-f[1])*r.height)<16){secClose();return}}
    S.pts.push(p);$('sclose').style.display=S.pts.length>=3?'':'none';secDraw();
  }else{S.cur={type:S.mode,a:p,b:p};scv.setPointerCapture(e.pointerId)}
});
scv.addEventListener('pointermove',e=>{if(!S.cur)return;S.cur.b=spt(e);secDraw()});
scv.addEventListener('pointerup',e=>{
  if(!S.cur)return;const c=S.cur;S.cur=null;
  if(Math.abs(c.b[0]-c.a[0])>.01&&Math.abs(c.b[1]-c.a[1])>.01)S.regions.push(c);
  secDraw();
});
function secClose(){if(S.pts.length>=3){S.regions.push({type:'poly',pts:S.pts.slice()})}S.pts=[];$('sclose').style.display='none';secDraw()}
$('sclose').onclick=secClose;
$('sundo').onclick=()=>{if(S.pts.length){S.pts.pop();$('sclose').style.display=S.pts.length>=3?'':'none'}else S.regions.pop();secDraw()};
$('sclear').onclick=()=>{S.regions=[];S.pts=[];S.cur=null;$('sclose').style.display='none';secDraw()};
document.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.sm;S.pts=[];$('sclose').style.display='none';document.querySelectorAll('[data-sm]').forEach(x=>x.classList.toggle('on',x===b));secDraw()});
$('sstr').addEventListener('input',secDraw);$('sinv').addEventListener('change',secDraw);
$('sval').textContent='';
async function secSave(type){
  if(!S.img){setSMsg('Najpierw wybierz zdjęcie.',true);return}
  try{
    const c=mkc(S.nw,S.nh);secRender(c.getContext('2d'),S.nw,S.nh,false);
    const blob=await new Promise(r=>c.toBlob(r,type,.93));
    if(!blob)throw new Error('Nie udało się utworzyć pliku (zbyt duże zdjęcie?).');
    download(blob,'secret_pikselizacja.'+(type==='image/png'?'png':'jpg'));setSMsg('Gotowe — plik pobrany.');
  }catch(e){setSMsg(e.message||String(e),true)}
}
$('spng').onclick=()=>secSave('image/png');$('sjpg').onclick=()=>secSave('image/jpeg');
