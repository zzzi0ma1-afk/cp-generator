/* Zakładka „Secret wideo”: przycięcie filmu, pikselizacja obszarów (które mogą jechać za kartą) i zapis MP4; opcjonalnie fragment doklejony na początek całego filmu.
   Obszar = {type, keys:[{t,p:[4 rogi 0..1]}], a, b}: klucze to punkty ruchu (między nimi pozycja liczona liniowo), a/b = od kiedy do kiedy ukrywać (null = cały czas).
   Podgląd i eksport rysuje ta sama funkcja svPaint. Wszystko dzieje się w przeglądarce. */
const SV={on:false,file:null,url:null,dur:0,a:0,b:0,reg:[],sel:-1,mode:'rect',drag:null,hist:[],busy:false,cancel:false,small:mkc(8,8)};
const svv=$('svvid'),svc=$('svcv'),svx=svc.getContext('2d');
const svMsg=(t,err)=>{const e=$('svmsg');e.textContent=t||'';e.className='msg'+(err?' err':'')};
const svFmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
// ---------- obszary ----------
function svAt(r,t){   // rogi obszaru w czasie t
  const k=r.keys;if(t<=k[0].t)return k[0].p;const z=k[k.length-1];if(t>=z.t)return z.p;
  let i=1;while(k[i].t<t)i++;const A=k[i-1],B=k[i],u=(t-A.t)/(B.t-A.t);return A.p.map((p,j)=>[p[0]+(B.p[j][0]-p[0])*u,p[1]+(B.p[j][1]-p[1])*u]);
}
const svLive=(r,t)=>(r.a==null||t>=r.a-.001)&&(r.b==null||t<=r.b+.001);
function svPath(c,r,p,w,h){
  if(r.type==='ellipse'){const rx=Math.abs(p[2][0]-p[0][0])/2*w,ry=Math.abs(p[2][1]-p[0][1])/2*h,cx=(p[0][0]+p[2][0])/2*w,cy=(p[0][1]+p[2][1])/2*h;c.moveTo(cx+rx,cy);c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2)}
  else{p.forEach((q,i)=>i?c.lineTo(q[0]*w,q[1]*h):c.moveTo(q[0]*w,q[1]*h));c.closePath()}
}
function svPaint(c,w,h,t,pix){   // klatka filmu z pikselizacją; pix=false: bez ukrywania (druga część przy doklejaniu)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.drawImage(svv,0,0,w,h);if(pix===false)return;
  const act=SV.reg.filter(r=>svLive(r,t)),inv=$('svinv').checked;if(!act.length)return;
  const b=Math.max(2,Math.max(w,h)*(+$('svstr').value/100)*.1),sw=Math.max(1,Math.ceil(w/b)),sh=Math.max(1,Math.ceil(h/b)),m=SV.small;
  if(m.width!==sw||m.height!==sh){m.width=sw;m.height=sh}
  const mx=m.getContext('2d');mx.imageSmoothingQuality='high';mx.drawImage(svv,0,0,sw,sh);
  const area=()=>{c.beginPath();for(const r of act)svPath(c,r,svAt(r,t),w,h);c.clip()},mosaic=()=>{c.imageSmoothingEnabled=false;c.drawImage(m,0,0,sw,sh,0,0,sw*b,sh*b)};
  if(inv){mosaic();for(const r of act){c.save();c.beginPath();svPath(c,r,svAt(r,t),w,h);c.clip();c.imageSmoothingEnabled=true;c.drawImage(svv,0,0,w,h);c.restore()}}
  else for(const r of act){c.save();c.beginPath();svPath(c,r,svAt(r,t),w,h);c.clip();mosaic();c.restore()}
}
function svDraw(){
  if(!SV.on||SV.busy)return;const w=svc.width,h=svc.height,t=svv.currentTime;svPaint(svx,w,h,t);
  const lw=Math.max(2,w/400);
  SV.reg.forEach((r,i)=>{if(!svLive(r,t)&&i!==SV.sel)return;const p=svAt(r,t),on=i===SV.sel;
    svx.lineWidth=lw;svx.strokeStyle=on?'#FCEE0A':'rgba(252,238,10,.5)';svx.setLineDash([lw*4,lw*3]);svx.beginPath();svPath(svx,r,p,w,h);svx.stroke();svx.setLineDash([]);
    if(on){svx.fillStyle='#FCEE0A';for(const q of p)svx.fillRect(q[0]*w-lw*3.5,q[1]*h-lw*3.5,lw*7,lw*7)}});
  svTl();
}
function svTl(){
  const pc=t=>(SV.dur?t/SV.dur*100:0)+'%',t=svv.currentTime;
  $('svin').style.left=pc(SV.a);$('svout').style.left=pc(SV.b);$('svsel').style.left=pc(SV.a);$('svsel').style.width=pc(SV.b-SV.a);$('svhead').style.left=pc(t);
  $('svtime').textContent=svFmt(t)+' / '+svFmt(SV.dur);$('svlen').textContent='Fragment: '+svFmt(SV.a)+' - '+svFmt(SV.b)+' ('+(SV.b-SV.a).toFixed(1)+' s)';
  $('svplay').textContent=svv.paused?'▶ Odtwórz':'⏸ Pauza';
}
function svList(){   // przyciski obszarów i punkty ruchu na osi
  const box=$('svregs');box.textContent='';
  SV.reg.forEach((r,i)=>box.append(el('button',{type:'button',class:i===SV.sel?'on':'',text:'Obszar '+(i+1)+(r.a!=null||r.b!=null?' · '+svFmt(r.a||0)+' - '+svFmt(r.b==null?SV.dur:r.b):''),onclick:()=>{SV.sel=i;svList();svDraw()}})));
  const r=SV.reg[SV.sel];$('svtools').hidden=!r;
  const k=$('svkeys');k.textContent='';if(r)r.keys.forEach(q=>k.append(el('button',{type:'button',title:'Punkt ruchu '+svFmt(q.t)+' - kliknij, aby przejść','aria-label':'Punkt ruchu '+svFmt(q.t),style:'left:'+q.t/SV.dur*100+'%',onclick:()=>{svv.pause();svv.currentTime=q.t}})));
}
const svPush=()=>{SV.hist.push(JSON.stringify(SV.reg));if(SV.hist.length>60)SV.hist.shift()};
function svKey(r){   // punkt ruchu w bieżącej chwili (tworzy, jeśli go nie ma)
  const t=svv.currentTime;let k=r.keys.find(q=>Math.abs(q.t-t)<.04);
  if(!k){k={t,p:svAt(r,t).map(q=>q.slice())};r.keys.push(k);r.keys.sort((x,y)=>x.t-y.t)}
  return k;
}
// ---------- wczytanie ----------
function svLoad(f){
  if(!f||SV.busy)return;if(!/^video\//.test(f.type)&&!/\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name))return svMsg('To nie jest plik wideo.',true);
  if(SV.url)URL.revokeObjectURL(SV.url);SV.on=false;SV.file=f;SV.url=URL.createObjectURL(f);svMsg('Wczytuję film…');svv.src=SV.url;svv.load();
}
svv.addEventListener('loadedmetadata',()=>{
  const go=()=>{
    SV.dur=svv.duration;SV.a=0;SV.b=Math.min(SV.dur,SV.dur);SV.reg=[];SV.sel=-1;SV.hist=[];SV.on=true;
    const W=svv.videoWidth,H=svv.videoHeight,s=Math.min(1,1100/Math.max(W,H));svc.width=Math.round(W*s);svc.height=Math.round(H*s);
    svc.style.display='block';$('svempty').style.display='none';$('sved').hidden=false;$('svname').textContent=SV.file.name+' ('+W+'×'+H+', '+svFmt(SV.dur)+')';svMsg('');svList();svv.currentTime=0.001;
  };
  if(!svv.videoWidth){svMsg('Przeglądarka nie odczytuje obrazu z tego filmu (np. kodek HEVC z iPhone\'a). Zapisz go jako MP4 H.264.',true);return}
  if(isFinite(svv.duration))return go();
  svv.addEventListener('seeked',()=>{svv.currentTime=0;go()},{once:true});svv.currentTime=1e7;   // nagrania bez zapisanej długości
});
svv.addEventListener('error',()=>{if(svv.src)svMsg('Nie udało się wczytać filmu. Najpewniejszy format to MP4 (H.264).',true)});
for(const n of ['seeked','loadeddata','pause'])svv.addEventListener(n,()=>svDraw());
(function loop(){if(SV.on&&!SV.busy&&!svv.paused){if(active!=='secretv'&&!SV.modal)svv.pause();else{if(svv.currentTime>=SV.b-.01)svv.currentTime=SV.a;svDraw()}}requestAnimationFrame(loop)})();
svv.addEventListener('ended',()=>{if(SV.busy)return;svv.currentTime=SV.a});
$('svfile').addEventListener('change',e=>{svLoad(e.target.files[0]);e.target.value=''});
$('svstage').addEventListener('dragover',e=>e.preventDefault());
$('svstage').addEventListener('drop',e=>{e.preventDefault();svLoad(e.dataTransfer.files[0])});
// ---------- odtwarzanie i oś czasu ----------
const svGo=t=>{svv.currentTime=Math.max(0,Math.min(SV.dur-.01,t))};
function svToggle(){if(!SV.on||SV.busy)return;if(svv.paused){if(svv.currentTime<SV.a||svv.currentTime>=SV.b-.05)svv.currentTime=SV.a;svv.play().catch(()=>{})}else svv.pause();svTl()}
$('svplay').onclick=svToggle;
$('svprev').onclick=()=>{svv.pause();svGo(svv.currentTime-1/30)};$('svnext').onclick=()=>{svv.pause();svGo(svv.currentTime+1/30)};
function svTrim(which,t){t=Math.max(0,Math.min(SV.dur,t));if(which==='a')SV.a=Math.min(t,SV.b-.1);else SV.b=Math.max(t,SV.a+.1);SV.a=Math.max(0,SV.a);svTl()}
$('svsa').onclick=()=>svTrim('a',svv.currentTime);$('svsb').onclick=()=>svTrim('b',svv.currentTime);
{const tl=$('svtl');let d=null;
  const tm=e=>{const r=tl.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*SV.dur};
  tl.addEventListener('pointerdown',e=>{if(!SV.on||SV.busy||e.target.closest('#svkeys button'))return;e.preventDefault();svv.pause();d=e.target.id==='svin'?'a':e.target.id==='svout'?'b':'h';tl.setPointerCapture(e.pointerId);mv(e)});
  const mv=e=>{if(!d)return;const t=tm(e);if(d!=='h')svTrim(d,t);svGo(d==='a'?SV.a:d==='b'?SV.b:t)};
  tl.addEventListener('pointermove',mv);for(const n of ['pointerup','pointercancel'])tl.addEventListener(n,()=>d=null)}
document.addEventListener('keydown',e=>{if((active!=='secretv'&&!SV.modal)||!SV.on||SV.busy||/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target&&e.target.tagName)||''))return;
  if(e.key===' '){e.preventDefault();svToggle()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();svv.pause();svGo(svv.currentTime+(e.key==='ArrowLeft'?-1:1)/30)}
  else if((e.key==='z'||e.key==='Z')&&e.ctrlKey){e.preventDefault();$('svundo').click()}});
// ---------- rysowanie obszarów ----------
const svPt=e=>{const r=svc.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
const svBox=(a,b)=>[[Math.min(a[0],b[0]),Math.min(a[1],b[1])],[Math.max(a[0],b[0]),Math.min(a[1],b[1])],[Math.max(a[0],b[0]),Math.max(a[1],b[1])],[Math.min(a[0],b[0]),Math.max(a[1],b[1])]];
svc.addEventListener('pointerdown',e=>{
  if(!SV.on||SV.busy)return;e.preventDefault();svv.pause();const p=svPt(e),R=svc.getBoundingClientRect(),t=svv.currentTime;svc.setPointerCapture(e.pointerId);
  const cur=SV.reg[SV.sel];
  if(cur){const c=svAt(cur,t).findIndex(q=>Math.hypot((q[0]-p[0])*R.width,(q[1]-p[1])*R.height)<(e.pointerType==='touch'?26:14));if(c>=0){svPush();SV.drag={k:'c',r:cur,c,key:svKey(cur)};return}}
  const hit=r=>{const c=mkc(1,1).getContext('2d');c.beginPath();svPath(c,r,svAt(r,t),R.width,R.height);return c.isPointInPath(p[0]*R.width,p[1]*R.height)};
  const order=SV.reg.map((r,i)=>i).sort((x,y)=>(y===SV.sel)-(x===SV.sel)||y-x),i=order.find(i=>(i===SV.sel||svLive(SV.reg[i],t))&&!SV.reg[i].full&&hit(SV.reg[i]));
  if(i!=null){SV.sel=i;svPush();SV.drag={k:'m',r:SV.reg[i],p,o:svAt(SV.reg[i],t).map(q=>q.slice())};svList();svDraw();return}   // punkt ruchu dopiero po przesunięciu
  svPush();const r={type:SV.mode,keys:[{t,p:svBox(p,p)}],a:null,b:null};SV.reg.push(r);SV.sel=SV.reg.length-1;SV.drag={k:'n',r,p};
});
svc.addEventListener('pointermove',e=>{
  const d=SV.drag;if(!d)return;const q=svPt(e).map(x=>Math.max(0,Math.min(1,x)));
  if(d.k==='n')d.r.keys[0].p=svBox(d.p,q);
  else if(d.k==='m'){const raw=svPt(e),dx=raw[0]-d.p[0],dy=raw[1]-d.p[1];if(!d.key){if(Math.hypot(dx,dy)<.006)return;d.key=svKey(d.r)}d.key.p=d.o.map(o=>[o[0]+dx,o[1]+dy])}
  else{const o=d.key.p;d.key.p=d.r.type==='quad'?o.map((x,j)=>j===d.c?q:x):(()=>{const f=o[(d.c+2)%4],n=[0,1,2,3].map(()=>null);n[d.c]=q;n[(d.c+2)%4]=f;const h=d.c%2===0;n[(d.c+1)%4]=h?[f[0],q[1]]:[q[0],f[1]];n[(d.c+3)%4]=h?[q[0],f[1]]:[f[0],q[1]];return n})()}
  svDraw();
});
const svUp=()=>{const d=SV.drag;if(!d)return;SV.drag=null;
  if(d.k==='n'){const p=d.r.keys[0].p;if(p[2][0]-p[0][0]<.015||p[2][1]-p[0][1]<.015){SV.reg.pop();SV.hist.pop();SV.sel=-1}}
  else if(d.k==='m'&&!d.key)SV.hist.pop();
  svList();svDraw()};
svc.addEventListener('pointerup',svUp);svc.addEventListener('pointercancel',svUp);
document.querySelectorAll('[data-svm]').forEach(b=>b.onclick=()=>{SV.mode=b.dataset.svm;document.querySelectorAll('[data-svm]').forEach(x=>x.classList.toggle('on',x===b))});
$('svfull').onclick=()=>{if(!SV.on)return;svPush();SV.reg.push({type:'rect',full:1,keys:[{t:0,p:svBox([0,0],[1,1])}],a:null,b:null});SV.sel=SV.reg.length-1;svList();svDraw()};
$('svundo').onclick=()=>{if(!SV.hist.length)return;SV.reg=JSON.parse(SV.hist.pop());SV.sel=Math.min(SV.sel,SV.reg.length-1);svList();svDraw()};
const svEd=f=>()=>{const r=SV.reg[SV.sel];if(!r)return;svPush();f(r);svList();svDraw()};
$('svdel').onclick=svEd(()=>{SV.reg.splice(SV.sel,1);SV.sel=SV.reg.length-1});
$('svfrom').onclick=svEd(r=>{r.a=svv.currentTime;if(r.b!=null&&r.b<=r.a)r.b=null});
$('svto').onclick=svEd(r=>{r.b=svv.currentTime;if(r.a!=null&&r.a>=r.b)r.a=null});
$('svall').onclick=svEd(r=>{r.a=r.b=null});
$('svkdel').onclick=svEd(r=>{const k=r.keys.find(q=>Math.abs(q.t-svv.currentTime)<.04);if(!k)return svMsg('W tej chwili filmu nie ma punktu ruchu. Kliknij romb na osi czasu.',true);if(r.keys.length<2)return svMsg('To jedyny punkt tego obszaru - usuń cały obszar.',true);r.keys.splice(r.keys.indexOf(k),1);svMsg('')});
$('svstr').addEventListener('input',svDraw);$('svinv').addEventListener('change',svDraw);
// ---------- eksport MP4 ----------
function svSeek(t){return new Promise(res=>{let d=false;const ok=()=>{if(d)return;d=true;clearTimeout(k);svv.removeEventListener('seeked',ok);res()},k=setTimeout(ok,5000);if(Math.abs(svv.currentTime-t)<.0005&&!svv.seeking&&svv.readyState>=2)return ok();svv.addEventListener('seeked',ok);svv.currentTime=t})}
// klatki od `from` do `to`. Fragment: przewijanie co 1/30 s (dokładne). Cały film (play): odtwarzanie i łapanie pokazanych klatek (szybsze); gdy przeglądarka zaczyna gubić klatki - od tego miejsca przewijanie
async function svGrab(from,to,play,cb,queue){
  svv.pause();await svSeek(from);cb(from);let last=from;
  if(play&&svv.requestVideoFrameCallback){
    await new Promise((res,rej)=>{
      let done=false,seen=performance.now(),hid=false;
      const fin=e=>{if(done)return;done=true;clearInterval(w);svv.removeEventListener('ended',end);svv.pause();e?rej(e):res()},end=()=>{if(to-last<.15)last=to;fin()};
      const w=setInterval(()=>{if(SV.cancel)return fin(new Error('Anulowano.'));if(document.hidden){if(!hid){hid=true;svv.pause()}seen=performance.now();return}
        if(hid){hid=false;seen=performance.now();svv.play().catch(()=>{})}
        if(performance.now()-seen>4000)fin()},300);   // brak klatek: dalej przewijaniem
      const step=async(now,m)=>{if(done)return;seen=performance.now();
        try{const t=m.mediaTime;if(t-last>.12&&t<to+.05)return fin();if(t>=to-.001){last=to;return fin()}if(t>last+.001){last=t;cb(t)}
          if(queue()>8){svv.pause();while(queue()>2&&!done)await sleep();if(done)return;seen=performance.now();if(!document.hidden)await svv.play()}}catch(e){return fin(e)}
        svv.requestVideoFrameCallback(step)};
      svv.addEventListener('ended',end);svv.requestVideoFrameCallback(step);svv.play().catch(()=>{seen=0});
    });
  }
  for(let t=last+1/30;t<to-.001;t+=1/30){if(SV.cancel)throw new Error('Anulowano.');await svSeek(t+.002);cb(t);while(queue()>8)await sleep()}
}
async function svAudio(){   // dźwięk filmu (48 kHz) albo null, gdy film go nie ma
  try{const b=await new OfflineAudioContext(2,1,48000).decodeAudioData(await SV.file.arrayBuffer());return b.length?b:null}catch(e){return null}
}
// krótka próba kodera: niektóre (zwykle sprzętowe) zgłaszają się jako dostępne, a nie oddają klatek albo opisu obrazu - bez niego nie da się złożyć MP4
async function svProbe(cfg){
  let ok=false,bad=false,e=null;
  try{e=new VideoEncoder({output:(k,m)=>{if(m&&m.decoderConfig)ok=true},error:()=>{bad=true}});e.configure(cfg);const c=mkc(cfg.width,cfg.height);c.getContext('2d').fillRect(0,0,c.width,c.height);
    for(let i=0;i<4;i++){const f=new VideoFrame(c,{timestamp:i*33333});e.encode(f,{keyFrame:!i});f.close()}
    await Promise.race([e.flush(),new Promise(z=>setTimeout(z,6000))])}catch(x){bad=true}
  try{if(e&&e.state!=='closed')e.close()}catch(x){}
  return ok&&!bad;
}
// nie każda przeglądarka podaje długość klatki (k.duration = null), a muxer jej wymaga - stąd wersje Raw z własną
const svRaw=(k,def)=>{const d=new Uint8Array(k.byteLength);k.copyTo(d);return[d,k.type,k.timestamp,k.duration>0?k.duration:def]};
async function svExport(){
  if(!SV.on||SV.busy)return;if(!('VideoEncoder' in window))return svMsg('Ta przeglądarka nie zapisuje MP4. Użyj Chrome albo Edge.',true);
  const join=$('svjoin').checked,hide=SV.reg.length>0;
  if(!hide&&!(await askConfirm('Nie zaznaczono żadnego obszaru, więc karta będzie widoczna. Zapisać mimo to?')))return;
  svv.pause();SV.busy=true;SV.cancel=false;const back=svv.currentTime,muted=svv.muted;svv.muted=true;
  $('svexp').disabled=true;$('svcancel').style.display='';$('svprog').style.display='block';
  let enc=null,aenc=null,lost=0;
  try{
    const q=+$('svq').value,W0=svv.videoWidth,H0=svv.videoHeight,s=Math.min(1,q/Math.min(W0,H0),1920/Math.max(W0,H0)*(q>1080?2:1)),w=2*Math.round(W0*s/2),h=2*Math.round(H0*s/2);
    const clip=SV.b-SV.a,total=clip+(join?SV.dur:0),parts=join?[[SV.a,SV.b],[0,SV.dur]]:[[SV.a,SV.b]];
    const br=Math.round(Math.min(30e6,Math.max(4e6,w*h*5)));const cand=[];svMsg('Przygotowuję zapis…');
    for(const[codec,m,hw]of [...['no-preference','prefer-software'].flatMap(hw=>['avc1.64002a','avc1.640033','avc1.640028','avc1.4d0028','avc1.42001f'].map(k=>[k,'avc',hw])),['vp09.00.40.08','vp9','no-preference']]){const c={codec,width:w,height:h,bitrate:br,framerate:30,hardwareAcceleration:hw};try{if((await VideoEncoder.isConfigSupported(c)).supported)cand.push([c,m])}catch(e){}}
    const pick=async()=>{while(cand.length){if(SV.cancel)throw new Error('Anulowano.');const k=cand.shift();if(await svProbe(k[0]))return k}return null};
    let[cfg,vc]=await pick()||[];
    if(!cfg)throw new Error('Przeglądarka nie ma kodeka wideo do MP4. Użyj Chrome albo Edge.');
    let ab=null,acfg=null,ac='aac';
    if($('svsnd').checked){svMsg('Wczytuję dźwięk…');ab=await svAudio();
      if(ab&&'AudioEncoder' in window){const ch=Math.min(2,ab.numberOfChannels);for(const[codec,m]of [['mp4a.40.2','aac'],['opus','opus']]){const c={codec,sampleRate:48000,numberOfChannels:ch,bitrate:160000};try{if((await AudioEncoder.isConfigSupported(c)).supported){acfg=c;ac=m;break}}catch(e){}}}
      if(!acfg){ab=null;lost=1}}
    for(;;){try{
    const target=new Lib.ArrayBufferTarget(),mux=new Lib.Muxer({target,video:{codec:vc,width:w,height:h},...(acfg?{audio:{codec:ac,numberOfChannels:acfg.numberOfChannels,sampleRate:48000}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'});
    let err=null,desc=false;const safe=f=>(k,m)=>{try{f(k,m)}catch(e){err=err||e}};   // wyjątek w kodeku inaczej ginie po cichu
    if(acfg){
      aenc=new AudioEncoder({output:safe((c,m)=>mux.addAudioChunkRaw(...svRaw(c,ac==='aac'?21333:20000),m)),error:e=>{err=e}});aenc.configure(acfg);let pos=0;const ch=acfg.numberOfChannels;
      for(const[f,t]of parts){const i0=Math.round(f*48000),want=Math.round((t-f)*48000);   // cisza tam, gdzie dźwięk jest krótszy od obrazu - bez tego druga część by się rozjechała
        for(let i=0;i<want;i+=4800){if(SV.cancel)throw new Error('Anulowano.');if(err)throw err;const n=Math.min(4800,want-i),buf=new Float32Array(n*ch);for(let c=0;c<ch;c++)buf.set(ab.getChannelData(c).subarray(Math.min(ab.length,i0+i),Math.min(ab.length,i0+i+n)),c*n);
          const d=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:ch,timestamp:Math.round(pos*1e6/48000),data:buf});aenc.encode(d);d.close();pos+=n;while(aenc.encodeQueueSize>30)await sleep()}}
      await aenc.flush();if(err)throw err;
    }
    const c=mkc(w,h),x=c.getContext('2d');enc=new VideoEncoder({output:safe((k,m)=>{if(m&&m.decoderConfig)desc=true;mux.addVideoChunkRaw(...svRaw(k,33333),m)}),error:e=>{err=e}});enc.configure(cfg);
    let off=0,lastTs=-1,lastKey=-9e9;
    for(let i=0;i<parts.length;i++){const[f,t]=parts[i];let first=true;
      await svGrab(f,t,i>0,tm=>{
        if(SV.cancel)throw new Error('Anulowano.');if(err)throw err;
        const ts=Math.round((off+Math.max(0,tm-f))*1e6);if(ts<=lastTs)return;svPaint(x,w,h,tm,i===0);
        const key=first||ts-lastKey>=2e6;if(key)lastKey=ts;first=false;lastTs=ts;const fr=new VideoFrame(c,{timestamp:ts,duration:33333});enc.encode(fr,{keyFrame:key});fr.close();
        const pr=Math.min(.99,ts/1e6/total);$('svprogi').style.width=pr*100+'%';svMsg('Zapisuję film… '+Math.round(pr*100)+'%. Nie przełączaj karty przeglądarki.');
      },()=>enc.encodeQueueSize);off+=t-f}
    await enc.flush();if(err)throw err;if(!desc)throw new Error('Koder wideo nie oddał obrazu.');mux.finalize();
    download(new Blob([target.buffer],{type:'video/mp4'}),SV.file.name.replace(/\.[^.]+$/,'')+(join?'_z_zapowiedzia':'_secret')+'.mp4');
    svMsg('Gotowe - film pobrany ('+svFmt(total)+(lost?', bez dźwięku - nie udało się go odczytać':'')+').'+(vc==='vp9'?' Kodek VP9: nie każdy edytor go otworzy.':''));
    break}catch(e){   // ten koder zawiódł w trakcie: od nowa z następnym
      if(SV.cancel||e.message==='Anulowano.')throw new Error('Anulowano.');console.warn('Secret wideo',cfg.codec,cfg.hardwareAcceleration,e);
      for(const z of [enc,aenc])try{z&&z.state!=='closed'&&z.close()}catch(x){}
      const k=await pick();if(!k)throw e;[cfg,vc]=k;svMsg('Zapis się nie udał, próbuję innym koderem…')}}
  }catch(e){svMsg(e.message||String(e),e.message!=='Anulowano.')}
  finally{for(const z of [enc,aenc])try{z&&z.state!=='closed'&&z.close()}catch(e){}
    SV.busy=false;svv.pause();svv.muted=muted;$('svexp').disabled=false;$('svcancel').style.display='none';$('svprog').style.display='none';svv.currentTime=back}
}
$('svcov').onclick=async()=>{   // bieżąca klatka z pikselami jako obrazek na okładkę
  if(!SV.on||SV.busy)return;svv.pause();const c=mkc(svv.videoWidth,svv.videoHeight);svPaint(c.getContext('2d'),c.width,c.height,svv.currentTime);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));if(!b)return svMsg('Nie udało się zapisać okładki.',true);download(b,SV.file.name.replace(/\.[^.]+$/,'')+'_okladka.jpg');svMsg('Gotowe - okładka pobrana.');
};
$('svexp').onclick=svExport;$('svcancel').onclick=()=>{SV.cancel=true};
