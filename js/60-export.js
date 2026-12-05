/* EKSPORT PNG/MP4/GIF/APNG (exportPNG, exportMP4, exportGIF, exportAPNG), download(). */
/* ======================= EKSPORT ======================= */
let cancel=false,dlHook=null;
const sleep=()=>new Promise(r=>setTimeout(r,0));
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
  download(blob,sc.name()+'.png');setMsg(sc.p,'Gotowe — PNG pobrany.');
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
  setMsg(p,'Gotowe — MP4 pobrany'+(mc==='vp9'?' (kodek VP9; jeśli edytor go nie czyta, użyj Chrome/Edge z H.264 lub GIF).':'.'));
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
  setMsg(p,'Gotowe — APNG pobrany (płynna półprzezroczystość; otwórz w przeglądarce lub edytorze z obsługą APNG).');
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
  setMsg(p,'Gotowe — GIF pobrany.');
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
  $(sc.p+'bgif').onclick=()=>{if(sc.total()>60){setMsg(sc.p,'GIF: maksymalnie 60 s łącznie.',true);return}run(sc,exportGIF)};
}
