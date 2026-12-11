/* EKSPORT PNG/MP4/GIF/APNG/WEBM/MOV (exportPNG, exportMP4, exportGIF, exportAPNG, exportWEBM, exportMOV; dźwięk sndLoad/sndTrack), download(). */
/* ======================= EKSPORT ======================= */
let cancel=false,dlHook=null;
// oddanie sterowania przeglądarce; MessageChannel zamiast setTimeout, bo ten w karcie w tle czeka całą sekundę
const sleep=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
function setMsg(p,t,err){const e=$(p+'msg');e.textContent=t||'';e.className='msg'+(err?' err':'')}
function setProg(p,x){$(p+'prog').style.display=x==null?'none':'block';if(x!=null)$(p+'progi').style.width=(100*x)+'%'}
function busy(sc,b){exporting=b;document.querySelectorAll('.xb').forEach(x=>x.disabled=b);$(sc.p+'bcancel').style.display=b?'':'none';if(!b)setProg(sc.p,null)}
function download(blob,name){if(dlHook){dlHook(blob,name);return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function scaled(sc,pct){const s=pct/100,w=2*Math.round(sc.W*s/2),h=2*Math.round(sc.H*s/2);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';return{c,x,w,h}}
const endT=sc=>sc.total()-1e-6;

async function exportPNG(sc){
  const S=scaled(sc,+$(sc.p+'psc').value);
  sc.render(sc.total(),true);S.x.clearRect(0,0,S.w,S.h);S.x.drawImage(sc.cv,0,0,S.w,S.h);
  const blob=await new Promise(r=>S.c.toBlob(r,'image/png'));
  download(blob,sc.name()+'.png');setMsg(sc.p,'Gotowe - PNG pobrany.');
}
async function exportMP4(sc){
  if(!('VideoEncoder' in window))throw new Error('Ta przeglądarka nie obsługuje kodowania MP4 (WebCodecs). Użyj Chrome/Edge albo pobierz GIF.');
  const p=sc.p,fps=+$(p+'mfps').value,S=scaled(sc,+$(p+'msc').value),n=Math.max(1,Math.round(sc.total()*fps));
  const tries=[['avc1.640028','avc'],['avc1.640032','avc'],['avc1.4d0028','avc'],['avc1.42001f','avc'],['vp09.00.10.08','vp9']];
  const br=Math.round(Math.min(20e6,Math.max(3e6,S.w*S.h*12)));
  let cfg=null,mc=null;
  for(const[codec,m]of tries){const c={codec,width:S.w,height:S.h,bitrate:br,framerate:fps};
    try{const r=await VideoEncoder.isConfigSupported(c);if(r.supported){cfg=c;mc=m;break}}catch(e){}}
  if(!cfg)throw new Error('Przeglądarka nie ma kodeka wideo do MP4. Użyj Chrome/Edge albo pobierz GIF.');
  const target=new Lib.ArrayBufferTarget();
  const muxer=new Lib.Muxer({target,video:{codec:mc,width:S.w,height:S.h},fastStart:'in-memory'});
  let encErr=null;
  const enc=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:e=>{encErr=e}});
  enc.configure(cfg);
  for(let i=0;i<n;i++){
    if(cancel)throw new Error('Anulowano.');
    if(encErr)throw encErr;
    sc.render(Math.min(i/fps,endT(sc)),false);
    S.x.fillStyle='#000';S.x.fillRect(0,0,S.w,S.h);S.x.drawImage(sc.cv,0,0,S.w,S.h);
    const fr=new VideoFrame(S.c,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
    enc.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();
    while(enc.encodeQueueSize>6)await sleep();
    if(i%4===0){setProg(p,i/n*.95);setMsg(p,'Kodowanie MP4… '+Math.round(i/n*95)+'%');await sleep()}
  }
  await enc.flush();if(encErr)throw encErr;
  muxer.finalize();
  download(new Blob([target.buffer],{type:'video/mp4'}),sc.name()+'.mp4');
  setMsg(p,'Gotowe - MP4 pobrany'+(mc==='vp9'?' (kodek VP9; jeśli edytor go nie czyta, użyj Chrome/Edge z H.264 lub GIF).':'.'));
}
function frameData(sc,S,fps,i){sc.render(Math.min(i/fps,endT(sc)),false);S.x.clearRect(0,0,S.w,S.h);S.x.drawImage(sc.cv,0,0,S.w,S.h);return S.x.getImageData(0,0,S.w,S.h).data}
const emptyA=d=>{for(let k=3;k<d.length;k+=4)if(d[k]>8)return false;return true};
// pierwsza klatka nigdy nie jest pusta: jeśli animacja zaczyna się od pustej, bierzemy pierwszą niepustą
function grabFrame(sc,S,fps,i,n,alpha){let d=frameData(sc,S,fps,i);if(alpha&&i===0&&emptyA(d)){for(let j=1;j<n;j++){const d2=frameData(sc,S,fps,j);if(!emptyA(d2)){d=d2;break}}}return d}
// półprzezroczyste krawędzie mieszamy z kolorem podkładu (GIF nie ma półprzezroczystości)
function matteFix(d,hex){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  for(let k=0;k<d.length;k+=4){const a=d[k+3];if(a===255)continue;if(a<6){d[k+3]=0;continue}const t=a/255;d[k]=d[k]*t+r*(1-t);d[k+1]=d[k+1]*t+g*(1-t);d[k+2]=d[k+2]*t+b*(1-t);d[k+3]=255}}
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function pngChunk(type,data){const o=new Uint8Array(12+data.length),v=new DataView(o.buffer);v.setUint32(0,data.length);for(let i=0;i<4;i++)o[4+i]=type.charCodeAt(i);o.set(data,8);v.setUint32(8+data.length,crc32(o.subarray(4,8+data.length)));return o}
function pngParts(buf){const v=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let p=8,ihdr=null;const ids=[];
  while(p<buf.length){const len=v.getUint32(p),t=String.fromCharCode(buf[p+4],buf[p+5],buf[p+6],buf[p+7]),data=buf.subarray(p+8,p+8+len);if(t==='IHDR')ihdr=data;else if(t==='IDAT')ids.push(data);p+=12+len}
  let n=0;ids.forEach(x=>n+=x.length);const idat=new Uint8Array(n);let o=0;ids.forEach(x=>{idat.set(x,o);o+=x.length});return{ihdr,idat}}
async function exportAPNG(sc){
  const p=sc.p,fps=+$(p+'gfps').value,S=scaled(sc,+$(p+'gsc').value),n=Math.max(1,Math.round(sc.total()*fps)),alpha=!!(sc.alpha&&sc.alpha());
  const frames=[];let prev=null;
  for(let i=0;i<n;i++){
    if(cancel)throw new Error('Anulowano.');
    const d=grabFrame(sc,S,fps,i,n,alpha);
    let same=!!prev;if(same)for(let k=0;k<d.length;k++){if(d[k]!==prev[k]){same=false;break}}
    if(same)frames[frames.length-1].delay++;
    else{const blob=await new Promise(r=>S.c.toBlob(r,'image/png'));frames.push({png:new Uint8Array(await blob.arrayBuffer()),delay:1});prev=new Uint8ClampedArray(d)}
    if(i%2===0){setProg(p,i/n*.9);setMsg(p,'Kodowanie APNG… '+Math.round(i/n*90)+'%');await sleep()}
  }
  const parts=[new Uint8Array([137,80,78,71,13,10,26,10])],first=pngParts(frames[0].png);let seq=0;
  const ac=new Uint8Array(8),av=new DataView(ac.buffer);av.setUint32(0,frames.length);av.setUint32(4,0);
  parts.push(pngChunk('IHDR',first.ihdr),pngChunk('acTL',ac));
  frames.forEach((f,i)=>{
    const fc=new Uint8Array(26),fv=new DataView(fc.buffer);fv.setUint32(0,seq++);fv.setUint32(4,S.w);fv.setUint32(8,S.h);fv.setUint16(20,f.delay);fv.setUint16(22,fps);
    parts.push(pngChunk('fcTL',fc));const pp=pngParts(f.png);
    if(i===0)parts.push(pngChunk('IDAT',pp.idat));else{const fd=new Uint8Array(4+pp.idat.length);new DataView(fd.buffer).setUint32(0,seq++);fd.set(pp.idat,4);parts.push(pngChunk('fdAT',fd))}
  });
  parts.push(pngChunk('IEND',new Uint8Array(0)));
  download(new Blob(parts,{type:'image/png'}),sc.name()+'_apng.png');
  setMsg(p,'Gotowe - APNG pobrany (płynna półprzezroczystość; otwórz w przeglądarce lub edytorze z obsługą APNG).');
}
async function exportGIF(sc){
  const p=sc.p,fps=+$(p+'gfps').value,S=scaled(sc,+$(p+'gsc').value),n=Math.max(1,Math.round(sc.total()*fps)),gif=Lib.GIFEncoder();
  const delay=Math.round(1000/fps);let pend=null,prev=null;
  const alpha=!!(sc.alpha&&sc.alpha()),gbg=$(p+'gbg').value;
  const flush=()=>{if(pend){const o={palette:pend.pal,delay:pend.delay,repeat:0};if(alpha&&pend.ti>=0){o.transparent=true;o.transparentIndex=pend.ti}gif.writeFrame(pend.idx,S.w,S.h,o)}};
  for(let i=0;i<n;i++){
    if(cancel)throw new Error('Anulowano.');
    const d=grabFrame(sc,S,fps,i,n,alpha);
    if(alpha&&gbg!=='none')matteFix(d,gbg);
    let same=false;
    if(prev){same=true;for(let k=0;k<d.length;k+=61){if(d[k]!==prev[k]){same=false;break}}if(same){for(let k=0;k<d.length;k++){if(d[k]!==prev[k]){same=false;break}}}}
    if(same){pend.delay+=delay}
    else{flush();const pal=alpha?Lib.quantize(d,256,{format:'rgba4444',oneBitAlpha:true}):Lib.quantize(d,256);const idx=Lib.applyPalette(d,pal,alpha?'rgba4444':'rgb565');const ti=alpha?pal.findIndex(e=>e.length>3&&e[3]===0):-1;pend={idx,pal,delay,ti};prev=new Uint8ClampedArray(d)}
    if(i%2===0){setProg(p,i/n*.95);setMsg(p,'Kodowanie GIF… '+Math.round(i/n*95)+'%');await sleep()}
  }
  flush();gif.finish();
  download(new Blob([gif.bytes()],{type:'image/gif'}),sc.name()+'.gif');
  setMsg(p,'Gotowe - GIF pobrany.');
}
/* ---------- dźwięk (assets/audio/money.mp3) - najgłośniejsze miejsce wyrównane do sc.sndAt() ---------- */
let SND=null;
async function sndLoad(){
  if(SND)return SND;
  let ab;try{const r=await fetch('assets/audio/money.mp3');if(!r.ok)throw 0;ab=await r.arrayBuffer()}catch(e){throw new Error('Nie udało się wczytać dźwięku (assets/audio/money.mp3). Przy otwarciu strony z dysku (file://) dźwięk nie działa - odznacz „Dźwięk” albo użyj strony online.')}
  const ac=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,48000,48000);
  const buf=await ac.decodeAudioData(ab);
  // najgłośniejsze miejsce: energia w oknie 100 ms przesuwanym co 10 ms (pojedynczy krótki trzask nie wygrywa z właściwym „brzdękiem”)
  const hop=Math.max(1,Math.round(buf.sampleRate*.01)),K=10,ch=[...Array(buf.numberOfChannels)].map((_,i)=>buf.getChannelData(i)),E=[];
  for(let i=0;i+hop<=buf.length;i+=hop){let s=0;for(const c of ch)for(let j=i;j<i+hop;j++)s+=c[j]*c[j];E.push(s)}
  let pk=-1,pi=0;for(let k=0;k+K<=E.length;k++){let s=0;for(let q=k;q<k+K;q++)s+=E[q];if(s>pk){pk=s;pi=(k+K/2)*hop}}
  SND={buf,peak:pi/buf.sampleRate};return SND;
}
// gotowa ścieżka o długości filmu: 48 kHz stereo, pik dźwięku w chwili sc.sndAt()
async function sndTrack(sc,T){
  const A=await sndLoad(),sr=48000,ac=new OfflineAudioContext(2,Math.max(1,Math.ceil(T*sr)),sr);
  const src=ac.createBufferSource();src.buffer=A.buf;src.connect(ac.destination);
  const off=sc.sndAt()-A.peak;if(off>=0)src.start(off);else src.start(0,-off);
  return ac.startRendering();
}
const sndOn=sc=>!!(sc.sndAt&&$(sc.p+'snd')&&$(sc.p+'snd').checked);
// MediaRecorder nie zapisuje długości - dopisujemy Duration do Segment→Info, żeby edytory widziały czas i dało się przewijać
function webmDur(u,ms){
  const vint=p=>{const b=u[p];let l=1,m=0x80;while(l<=8&&!(b&m)){l++;m>>=1}let v=b&(m-1),all=v===m-1;for(let i=1;i<l;i++){v=v*256+u[p+i];if(u[p+i]!==255)all=false}return{l,v,all}};
  let p=-1;for(let i=0;i<Math.min(u.length-4,8192);i++)if(u[i]===0x15&&u[i+1]===0x49&&u[i+2]===0xA9&&u[i+3]===0x66){p=i;break}
  if(p<0)return new Blob([u],{type:'video/webm'});
  const s=vint(p+4);if(s.all)return new Blob([u],{type:'video/webm'});
  const a=p+4+s.l,b=a+s.v;
  const d=new Uint8Array(11);d.set([0x44,0x89,0x88]);new DataView(d.buffer).setFloat64(3,ms);
  for(let i=a;i<b-2;i++)if(u[i]===0x44&&u[i+1]===0x89){const L=u[i+2]&0x7f;if(u[i+2]===0x88){new DataView(u.buffer,u.byteOffset).setFloat64(i+3,ms);return new Blob([u],{type:'video/webm'})}if(u[i+2]===0x84){new DataView(u.buffer,u.byteOffset).setFloat32(i+3,ms);return new Blob([u],{type:'video/webm'})}}
  const n=s.v+11,sz=new Uint8Array(8);sz[0]=1;for(let i=7,v=n;i>0;i--){sz[i]=v&255;v=Math.floor(v/256)}
  return new Blob([u.subarray(0,p+4),sz,u.subarray(a,b),d,u.subarray(b)],{type:'video/webm'});
}
// 2.23: WEBM klatka po klatce (WebCodecs VP9/VP8 + Opus, własny zapis pliku) - płynny jak MP4, bez gubienia klatek.
// Stare nagrywanie w czasie rzeczywistym (exportWEBMrt) zostaje tylko jako zapas dla przeglądarek bez WebCodecs.
const EB={
  id:a=>new Uint8Array(a),
  sz(n){const o=new Uint8Array(8);o[0]=1;for(let i=7,v=n;i>0;i--){o[i]=v%256;v=Math.floor(v/256)}return o},
  cat(arr){let n=0;for(const a of arr)n+=a.length;const o=new Uint8Array(n);let p=0;for(const a of arr){o.set(a,p);p+=a.length}return o},
  el(id,...kids){const body=EB.cat(kids.map(k=>k instanceof Uint8Array?k:EB.cat(k)));return EB.cat([EB.id(id),EB.sz(body.length),body])},
  u(id,v,len){let b=[];if(len){for(let i=0;i<len;i++){b.unshift(v%256);v=Math.floor(v/256)}}else{do{b.unshift(v%256);v=Math.floor(v/256)}while(v>0)}return EB.el(id,new Uint8Array(b))},
  f(id,v){const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,v);return EB.el(id,b)},
  s(id,t){return EB.el(id,new TextEncoder().encode(t))},
  bin(id,b){return EB.el(id,b instanceof Uint8Array?b:new Uint8Array(b))},
  // blok: numer ścieżki (vint), czas względem klastra (int16), flagi, dane
  blk(track,rel,flags,data){const h=new Uint8Array(4);h[0]=0x80|track;new DataView(h.buffer).setInt16(1,rel);h[3]=flags;return EB.cat([h,data])}
};
function webmBuild(o){
  // o: {w,h,codec,alpha,durMs,video:[{t,key,data,alpha}],audio?:{ch,priv,delayNs,chunks:[{t,data}]}}
  const T=[EB.el([0xAE],EB.u([0xD7],1),EB.u([0x73,0xC5],1),EB.u([0x83],1),EB.s([0x86],o.codec),EB.u([0x9C],0),
    EB.el([0xE0],EB.u([0xB0],o.w),EB.u([0xBA],o.h),o.alpha?EB.u([0x53,0xC0],1):new Uint8Array(0)))];
  if(o.audio)T.push(EB.el([0xAE],EB.u([0xD7],2),EB.u([0x73,0xC5],2),EB.u([0x83],2),EB.s([0x86],'A_OPUS'),EB.bin([0x63,0xA2],o.audio.priv),
    EB.u([0x56,0xAA],o.audio.delayNs),EB.u([0x56,0xBB],80000000),EB.el([0xE1],EB.f([0xB5],48000),EB.u([0x9F],o.audio.ch))));
  const info=EB.el([0x15,0x49,0xA9,0x66],EB.u([0x2A,0xD7,0xB1],1000000),EB.s([0x4D,0x80],'CP Generator'),EB.s([0x57,0x41],'CP Generator'),EB.f([0x44,0x89],o.durMs));
  const tracks=EB.el([0x16,0x54,0xAE,0x6B],...T);
  // wszystkie bloki po czasie (wideo przed dźwiękiem przy remisie); nowy klaster na każdej klatce kluczowej wideo
  const ev=o.video.map(v=>({...v,tr:1})).concat(o.audio?o.audio.chunks.map(a=>({...a,tr:2,key:true})):[]).sort((a,b)=>a.t-b.t||a.tr-b.tr);
  const clusters=[];let cur=null;
  for(const e of ev){
    if(!cur||(e.tr===1&&e.key)||e.t-cur.t>30000){cur={t:e.t,b:[]};clusters.push(cur)}
    const rel=e.t-cur.t;
    if(e.tr===1&&e.alpha){cur.b.push(EB.el([0xA0],EB.bin([0xA1],EB.blk(1,rel,0,e.data)),EB.el([0x75,0xA1],EB.el([0xA6],EB.u([0xEE],1),EB.bin([0xA5],e.alpha))),e.key?new Uint8Array(0):EB.u([0xFB],0)))}
    else cur.b.push(EB.bin([0xA3],EB.blk(e.tr,rel,e.key?0x80:0,e.data)));
  }
  const cl=clusters.map(c=>({t:c.t,bytes:EB.el([0x1F,0x43,0xB6,0x75],EB.u([0xE7],c.t),...c.b)}));
  // spis klastrów (Cues) przed klastrami - pozycje liczone od początku danych segmentu, stała długość 8 bajtów
  const mkCues=base=>{let pos=base;return EB.el([0x1C,0x53,0xBB,0x6B],...cl.map(c=>{const cp=EB.el([0xBB],EB.u([0xB3],c.t),EB.el([0xB7],EB.u([0xF7],1),EB.u([0xF1],pos,8)));pos+=c.bytes.length;return cp}))};
  const pre=info.length+tracks.length,cuesLen=mkCues(0).length,cues=mkCues(pre+cuesLen);
  const head=EB.el([0x1A,0x45,0xDF,0xA3],EB.u([0x42,0x86],1),EB.u([0x42,0xF7],1),EB.u([0x42,0xF2],4),EB.u([0x42,0xF3],8),EB.s([0x42,0x82],'webm'),EB.u([0x42,0x87],4),EB.u([0x42,0x85],2));
  const seg=EB.el([0x18,0x53,0x80,0x67],info,tracks,cues,...cl.map(c=>c.bytes));
  return new Blob([head,seg],{type:'video/webm'});
}
async function webmOpus(ab){
  if(!ab||!('AudioEncoder' in window))return null;
  const cfg={codec:'opus',sampleRate:48000,numberOfChannels:ab.numberOfChannels,bitrate:160000};
  try{if(!(await AudioEncoder.isConfigSupported(cfg)).supported)return null}catch(e){return null}
  const chunks=[];let desc=null,err=null;
  const enc=new AudioEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);chunks.push({t:Math.round(c.timestamp/1000),data:d});if(m&&m.decoderConfig&&m.decoderConfig.description&&!desc)desc=new Uint8Array(m.decoderConfig.description)},error:e=>{err=e}});
  enc.configure(cfg);
  const ch=ab.numberOfChannels,step=4800;
  for(let i=0;i<ab.length;i+=step){const n=Math.min(step,ab.length-i),buf=new Float32Array(n*ch);for(let c=0;c<ch;c++)buf.set(ab.getChannelData(c).subarray(i,i+n),c*n);
    const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:ch,timestamp:Math.round(i*1e6/48000),data:buf});enc.encode(ad);ad.close();if(err)throw err}
  await enc.flush();enc.close();if(err)throw err;
  // OpusHead: gdy przeglądarka go nie poda, budujemy sami (pre-skip 312 próbek)
  if(!desc){desc=new Uint8Array(19);desc.set(new TextEncoder().encode('OpusHead'));const v=new DataView(desc.buffer);desc[8]=1;desc[9]=ch;v.setUint16(10,312,true);v.setUint32(12,48000,true)}
  const pre=new DataView(desc.buffer,desc.byteOffset).getUint16(10,true);
  return{ch,priv:desc,delayNs:Math.round(pre/48000*1e9),chunks};
}
// 2.46: przezroczysty WEBM też klatka po klatce. Przeglądarki nie kodują VP9 z alfą (alpha:'keep' = nieobsługiwane), więc kodujemy dwa obrazy:
// kolor i osobno przezroczystość (jako jasność klatki I420, 0..255 bez przeliczania), a webmBuild łączy je w jednym pliku (BlockAdditions).
const webmStore=(list,onErr)=>({output:c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);list.push({ts:c.timestamp,t:Math.round(c.timestamp/1000),key:c.type==='key',data:d})},error:onErr});
function alphaSplit(d,w,h,und,ya){   // d: RGBA klatki -> kolor bez przezroczystości (w miejscu), ya: płaszczyzna Y z przezroczystością
  for(let k=0,i=0;i<w*h;i++,k+=4){const a=d[k+3];ya[i]=a;if(a<8){d[k]=und[k];d[k+1]=und[k+1];d[k+2]=und[k+2]}d[k+3]=255}
}
async function exportWEBM(sc){
  if(!('VideoEncoder' in window))return exportWEBMrt(sc);
  const p=sc.p,fps=+$(p+'mfps').value,S=scaled(sc,+$(p+'msc').value),T=sc.total(),n=Math.max(1,Math.round(T*fps)),alpha=!!(sc.alpha&&sc.alpha()),w=S.w,h=S.h;
  const br=Math.round(Math.min(20e6,Math.max(4e6,w*h*16)));
  let cfg=null,cid=null;
  for(const[codec,id]of[['vp09.00.10.08','V_VP9'],['vp09.00.41.08','V_VP9'],['vp8','V_VP8']]){const c={codec,width:w,height:h,bitrate:br,framerate:fps};
    try{if((await VideoEncoder.isConfigSupported(c)).supported){cfg=c;cid=id;break}}catch(e){}}
  if(!cfg)return exportWEBMrt(sc);
  let ab=null;if(sndOn(sc)){setMsg(p,'Przygotowanie dźwięku…');ab=await sndTrack(sc,T)}
  const video=[],mask=[];let encErr=null;const bad=e=>{encErr=encErr||e};
  const enc=new VideoEncoder(webmStore(video,bad)),encA=alpha?new VideoEncoder(webmStore(mask,bad)):null;
  let U=null,yuv=null;
  if(alpha){U=mkc(w,h).getContext('2d',{willReadFrequently:true});yuv=new Uint8Array(w*h*3/2);yuv.fill(128,w*h)}
  try{
    enc.configure(cfg);if(encA)encA.configure({...cfg,bitrate:Math.round(br/2)});
    for(let i=0;i<n;i++){
      if(cancel)throw new Error('Anulowano.');
      if(encErr)throw encErr;
      sc.render(Math.min(i/fps,endT(sc)),false);
      const tm={timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)},kf={keyFrame:i%(fps*2)===0};
      if(alpha)S.x.clearRect(0,0,w,h);else{S.x.fillStyle='#000';S.x.fillRect(0,0,w,h)}
      S.x.drawImage(sc.cv,0,0,w,h);
      if(alpha){
        // pod przezroczyste piksele podkładamy kolor sąsiadów - inaczej kompresja robi ciemną obwódkę wokół napisów
        U.clearRect(0,0,w,h);for(const[a,b]of[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,2],[-2,2],[2,-2]])U.drawImage(S.c,a,b);
        const im=S.x.getImageData(0,0,w,h);alphaSplit(im.data,w,h,U.getImageData(0,0,w,h).data,yuv);S.x.putImageData(im,0,0);
        const fa=new VideoFrame(yuv,{format:'I420',codedWidth:w,codedHeight:h,...tm});encA.encode(fa,kf);fa.close();
      }
      const fr=new VideoFrame(S.c,{...tm,alpha:'discard'});enc.encode(fr,kf);fr.close();
      while(enc.encodeQueueSize>6||(encA&&encA.encodeQueueSize>6)){if(encErr)throw encErr;await sleep()}
      if(i%4===0){setProg(p,i/n*.9);setMsg(p,'Kodowanie WEBM… '+Math.round(i/n*90)+'%');await sleep()}
    }
    await enc.flush();if(encA)await encA.flush();if(encErr)throw encErr;
  }finally{for(const e of [enc,encA])try{e&&e.state!=='closed'&&e.close()}catch(x){}}
  if(video.length!==n)throw new Error('Koder zgubił '+(n-video.length)+' klatek - spróbuj pobrać jeszcze raz.');
  if(alpha){const by=new Map(mask.map(m=>[m.ts,m.data]));for(const v of video){v.alpha=by.get(v.ts);if(!v.alpha)throw new Error('Koder zgubił klatkę przezroczystości - spróbuj pobrać jeszcze raz.')}}
  let au=null;if(ab){setMsg(p,'Kodowanie dźwięku…');try{au=await webmOpus(ab)}catch(e){au=null}}
  download(webmBuild({w,h,codec:cid,alpha,durMs:T*1000,video,audio:au}),sc.name()+'.webm');
  setMsg(p,'Gotowe - WEBM pobrany ('+n+' klatek bez gubienia'+(alpha?', z przezroczystością':'')+(au?', z dźwiękiem':ab?', bez dźwięku - przeglądarka nie koduje Opus':'')+').');
}
async function exportWEBMrt(sc){
  if(!window.MediaRecorder)throw new Error('Ta przeglądarka nie nagrywa WEBM (MediaRecorder). Użyj Chrome/Edge/Firefox.');
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime)throw new Error('Przeglądarka nie obsługuje WEBM.');
  const p=sc.p,fps=+$(p+'mfps').value,S=scaled(sc,+$(p+'msc').value),T=sc.total(),alpha=!!(sc.alpha&&sc.alpha());
  const draw=t=>{sc.render(Math.min(t,endT(sc)),false);S.x.clearRect(0,0,S.w,S.h);S.x.drawImage(sc.cv,0,0,S.w,S.h)};
  let ab=null;if(sndOn(sc)){setMsg(p,'Przygotowanie dźwięku…');ab=await sndTrack(sc,T)}
  draw(0);
  const st=S.c.captureStream(0),vt=st.getVideoTracks()[0];
  let ac=null,src=null;
  if(ab){ac=new AudioContext({sampleRate:48000});const dst=ac.createMediaStreamDestination();src=ac.createBufferSource();src.buffer=ab;src.connect(dst);dst.stream.getAudioTracks().forEach(t=>st.addTrack(t));if(ac.state!=='running')await ac.resume()}
  const rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:Math.round(Math.min(20e6,Math.max(4e6,S.w*S.h*16))),audioBitsPerSecond:160000});
  const parts=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
  const stopped=new Promise(r=>rec.onstop=r);
  rec.start(250);vt.requestFrame&&vt.requestFrame();
  if(src)src.start(ac.currentTime);
  const t0=performance.now();
  try{
    for(;;){
      if(cancel)throw new Error('Anulowano.');
      const t=(performance.now()-t0)/1000;if(t>=T)break;
      draw(t);vt.requestFrame&&vt.requestFrame();
      setProg(p,t/T*.97);setMsg(p,'Nagrywanie WEBM w czasie rzeczywistym… '+Math.round(t/T*97)+'% (nie przełączaj karty)');
      await new Promise(r=>setTimeout(r,1000/fps));
    }
    draw(T);vt.requestFrame&&vt.requestFrame();await new Promise(r=>setTimeout(r,150));
  }finally{rec.state!=='inactive'&&rec.stop();await stopped;st.getTracks().forEach(t=>t.stop());if(ac)ac.close()}
  const u=new Uint8Array(await new Blob(parts).arrayBuffer());
  download(webmDur(u,T*1000),sc.name()+'.webm');
  setMsg(p,'Gotowe - WEBM pobrany'+(alpha?' (z przezroczystością)':'')+(ab?' z dźwiękiem.':'.'));
}
/* MOV (QuickTime): klatki PNG z kanałem alfa + dźwięk PCM 16 bit (sowt). Własny prosty zapis atomów. */
function qtB(t,...k){const n=k.reduce((s,x)=>s+x.length,8),o=new Uint8Array(n);new DataView(o.buffer).setUint32(0,n);for(let i=0;i<4;i++)o[4+i]=t.charCodeAt(i);let q=8;for(const x of k){o.set(x,q);q+=x.length}return o}
function qtW(){const a=[];const o={u8(...v){for(const x of v)a.push(x&255);return o},u16(...v){for(const x of v)a.push(x>>8&255,x&255);return o},u32(...v){for(const x of v)a.push(x>>>24&255,x>>>16&255,x>>>8&255,x&255);return o},s(t){for(const c of t)a.push(c.charCodeAt(0));return o},z(n){for(let i=0;i<n;i++)a.push(0);return o},done(){return Uint8Array.from(a)}};return o}
const QT_M=[0x10000,0,0,0,0x10000,0,0,0,0x40000000];
function qtTrak(id,dur,w,h,isA,mdhd,stsd,stts,stsc,stsz,stco){
  const tkhd=qtB('tkhd',qtW().u32(0xF,0,0,id,0,dur,0,0).u16(0,0,isA?0x100:0,0).u32(...QT_M).u32(isA?0:w*65536,isA?0:h*65536).done());
  const hdlr=qtB('hdlr',qtW().u32(0).s('mhlr').s(isA?'soun':'vide').u32(0,0,0).u8(0).done());
  const mh=isA?qtB('smhd',qtW().u32(0).u16(0,0).done()):qtB('vmhd',qtW().u32(1).u16(0x40,0x8000,0x8000,0x8000).done());
  const dinf=qtB('dinf',qtB('dref',qtW().u32(0,1).done(),qtB('url ',qtW().u32(1).done())));
  const stbl=qtB('stbl',stsd,stts,stsc,stsz,stco);
  return qtB('trak',tkhd,qtB('mdia',mdhd,hdlr,qtB('minf',mh,qtB('hdlr',qtW().u32(0).s('dhlr').s('url ').u32(0,0,0).u8(0).done()),dinf,stbl)));
}
async function exportMOV(sc){
  const p=sc.p,fps=+$(p+'mfps').value,S=scaled(sc,+$(p+'msc').value),T=sc.total(),n=Math.max(1,Math.round(T*fps)),alpha=!!(sc.alpha&&sc.alpha());
  let ab=null;if(sndOn(sc)){setMsg(p,'Przygotowanie dźwięku…');ab=await sndTrack(sc,T)}
  const ftyp=qtB('ftyp',qtW().s('qt  ').u32(0x20050300).s('qt  ').done());
  const parts=[],vSz=[],vOff=[];let pos=ftyp.length+8;
  for(let i=0;i<n;i++){
    if(cancel)throw new Error('Anulowano.');
    sc.render(Math.min(i/fps,endT(sc)),false);S.x.clearRect(0,0,S.w,S.h);S.x.drawImage(sc.cv,0,0,S.w,S.h);
    const b=await new Promise(r=>S.c.toBlob(r,'image/png'));
    parts.push(b);vSz.push(b.size);vOff.push(pos);pos+=b.size;
    if(i%3===0){setProg(p,i/n*.9);setMsg(p,'Zapisywanie MOV… '+Math.round(i/n*90)+'%');await sleep()}
  }
  const VTS=600,dV=Math.round(VTS/fps),durMs=Math.round(T*1000);
  const vDesc=qtW().u32(0).u16(0,1).u16(0,0).s('appl').u32(0,512).u16(S.w,S.h).u32(0x480000,0x480000,0).u16(1);
  const nm='PNG';vDesc.u8(nm.length).s(nm).z(31-nm.length).u16(32).u16(0xFFFF);
  const vEnt=vDesc.done(),vStsd=qtB('stsd',qtW().u32(0,1).done(),(()=>{const e=new Uint8Array(vEnt.length+8);new DataView(e.buffer).setUint32(0,e.length);e.set([0x70,0x6e,0x67,0x20],4);e.set(vEnt,8);return e})());
  const vTrak=qtTrak(1,durMs,S.w,S.h,false,qtB('mdhd',qtW().u32(0,0,0,VTS,n*dV).u16(0,0).done()),vStsd,
    qtB('stts',qtW().u32(0,1,n,dV).done()),qtB('stsc',qtW().u32(0,1,1,1,1).done()),
    qtB('stsz',qtW().u32(0,0,n,...vSz).done()),qtB('stco',qtW().u32(0,n,...vOff).done()));
  const traks=[vTrak];
  if(ab){
    setMsg(p,'Dołączanie dźwięku…');
    const sr=ab.sampleRate,L=ab.length,c0=ab.getChannelData(0),c1=ab.getChannelData(Math.min(1,ab.numberOfChannels-1));
    const pcm=new Int16Array(L*2);for(let i=0;i<L;i++){pcm[2*i]=Math.max(-1,Math.min(1,c0[i]))*32767;pcm[2*i+1]=Math.max(-1,Math.min(1,c1[i]))*32767}
    const per=sr,offs=[];for(let i=0;i<L;i+=per){offs.push(pos);const e=Math.min(L,i+per);parts.push(new Blob([pcm.subarray(i*2,e*2)]));pos+=(e-i)*4}
    // pcm jest little-endian na x86/ARM - 'sowt' = 16-bit LE ze znakiem
    const stscA=[];const full=Math.floor(L/per),rest=L%per;stscA.push(1,per,1);if(rest&&full>0)stscA.push(full+1,rest,1);else if(rest)stscA[1]=rest;
    const aEnt=qtW().u32(36).s('sowt').u32(0).u16(0,1).u16(0,0).u32(0).u16(2,16,0,0).u32(sr*65536>>>0).done();
    traks.push(qtTrak(2,durMs,0,0,true,qtB('mdhd',qtW().u32(0,0,0,sr,L).u16(0,0).done()),qtB('stsd',qtW().u32(0,1).done(),aEnt),
      qtB('stts',qtW().u32(0,1,L,1).done()),qtB('stsc',qtW().u32(0,stscA.length/3,...stscA).done()),
      qtB('stsz',qtW().u32(0,4,L).done()),qtB('stco',qtW().u32(0,offs.length,...offs).done())));
  }
  const mvhd=qtB('mvhd',qtW().u32(0,0,0,1000,durMs,0x10000).u16(0x100).z(10).u32(...QT_M).u32(0,0,0,0,0,0,traks.length+1).done());
  const mdatLen=pos-ftyp.length,mh=new Uint8Array(8);new DataView(mh.buffer).setUint32(0,mdatLen);mh.set([0x6d,0x64,0x61,0x74],4);
  download(new Blob([ftyp,mh,...parts,qtB('moov',mvhd,...traks)],{type:'video/quicktime'}),sc.name()+'.mov');
  setMsg(p,'Gotowe - MOV pobrany (PNG'+(alpha?' z przezroczystością':'')+(ab?', dźwięk PCM':'')+'). Otwórz w Premiere / DaVinci / Final Cut / After Effects.');
}
async function run(sc,fn){
  if(exporting)return;cancel=false;setMsg(sc.p,'');busy(sc,true);
  try{await fn(sc)}catch(e){setMsg(sc.p,e.message||String(e),true)}
  busy(sc,false);
}
for(const sc of Object.values(scenes)){
  $(sc.p+'bcancel').onclick=()=>{cancel=true};
  $(sc.p+'bpng').onclick=()=>run(sc,exportPNG);
  $(sc.p+'bmp4').onclick=()=>{if(sc.total()>180){setMsg(sc.p,'Maksymalnie 180 s łącznie.',true);return}run(sc,exportMP4)};
  $(sc.p+'bapng').onclick=()=>{if(sc.total()>60){setMsg(sc.p,'APNG: maksymalnie 60 s łącznie.',true);return}run(sc,exportAPNG)};
  if($(sc.p+'bwebm'))$(sc.p+'bwebm').onclick=()=>{if(sc.total()>120){setMsg(sc.p,'WEBM: maksymalnie 120 s łącznie.',true);return}run(sc,exportWEBM)};
  if($(sc.p+'bmov'))$(sc.p+'bmov').onclick=()=>{if(sc.total()>60){setMsg(sc.p,'MOV: maksymalnie 60 s łącznie.',true);return}run(sc,exportMOV)};
  $(sc.p+'bgif').onclick=()=>{if(sc.total()>60){setMsg(sc.p,'GIF: maksymalnie 60 s łącznie.',true);return}run(sc,exportGIF)};
}
