/* SCENA „Intro”: odczyt pól (readIntro) i rysowanie (renderIntro). */
/* ======================= SCENA: INTRO ======================= */
const FORMATS={banner:[1600,300],tiktok:[1080,1920],wide:[1920,1080]};
const cv2=$('cv2'),ctx2=cv2.getContext('2d');
const snap2=document.createElement('canvas'),sctx2=snap2.getContext('2d');
const bg2=document.createElement('canvas');
let I=null,IL=null;
function buildBg2(W,H,k,m){
  bg2.width=W;bg2.height=H;const c=bg2.getContext('2d');
  let g=c.createLinearGradient(0,H,0,0);g.addColorStop(0,'#070204');g.addColorStop(1,'#2e0714');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,8,24,.25)');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(252,238,10,.055)';c.lineWidth=2*k;
  const stp=14*k,x0=W*.45;
  for(let x=-H;x<W;x+=stp){if(x>x0-H*0.2){c.beginPath();c.moveTo(x,H);c.lineTo(x+H,0);c.stroke()}}
}
function readIntro(){
  const fm=FORMATS[$('ifmt').value]||FORMATS.banner;
  const W=fm[0],H=fm[1];
  if(cv2.width!==W||cv2.height!==H){cv2.width=W;cv2.height=H;snap2.width=W;snap2.height=H}
  const portrait=H>W;cv2.className=portrait?'c-port':'c-wide';$('stage2').className='stage'+(portrait?' portrait':'');
  I={x:$('ix').value.trim(),y:$('iy').value.trim(),d:clamp(num($('id').value),1.5,30),title:$('ititle').value,pre:$('ipre').value,W,H};
  const c=ctx2,k=Math.min(2.4,Math.max(1,Math.min(W,H)/300)),m=30*k;
  buildBg2(W,H,k,m);
  const title=(I.title.trim()||' ').toUpperCase();
  const lines=(W/H>=1.4)?[title]:title.split(/\s+/).filter(Boolean);
  const n=lines.length,xL=m+36*k,availW=W-2*xL;
  c.font='700 100px Rajdhani';
  const lw=lines.map(l=>[...l].reduce((s,ch)=>s+c.measureText(ch).width,0));
  const fsW=availW*100/Math.max(...lw,1),fsH=(H-2*m-52*k)/(.85*n+.65);
  const fs=Math.min(fsW,fsH,520);
  c.font=`700 ${fs}px Rajdhani`;
  const blockH=fs*(.85*n+.65),y0=(H-blockH)/2;
  const chars=[];let idx=0;
  lines.forEach((l,j)=>{let x=xL;for(const ch of l){const w=c.measureText(ch).width;if(ch!==' ')chars.push({ch,cx:x+w/2,cy:y0+(j+.5)*.85*fs,idx:idx++});x+=w}});
  const tf=.34*fs,tH=tf*1.55,gap=.12*fs,tagY=y0+.85*n*fs+gap;
  const tt=`${I.pre} ${I.x}/${I.y}`.toUpperCase();
  c.font=`700 ${tf}px Rajdhani`;
  const pad=.5*tf,tchars=[];let tx=xL+pad,ti=0;
  for(const ch of tt){const w=c.measureText(ch).width;if(ch!==' ')tchars.push({ch,cx:tx+w/2,idx:ti++});tx+=w}
  const tagW=(tx-xL)+pad+tH*.5;
  const ts=.2,td=Math.min(1.1,.3*I.d),tgs=ts+td*.7;
  IL={k,m,fs,xL,chars,tf,tH,tagY,tagW,tchars,tt,ts,td,tgs,tAll:tgs+.85,N:chars.length,NT:tchars.length};
  c.font='600 22px Rajdhani';
  IL.lbl=`// ${I.title.length?'SYSTEM ONLINE':'SYSTEM ONLINE'}`;
}
function renderIntro(t,clean){
  const c=ctx2,W=I.W,H=I.H,{k,m,fs,xL,chars,tf,tH,tagY,tagW,tchars,ts,td,tgs,tAll}=IL;
  const i=Math.floor(t*30),r=rng(i*104729+7),D=I.d,rev=clean||t>=tAll,j=i-Math.floor(tAll*30);
  let glitch=false,flick=false;
  if(!clean){
    if(rev){glitch=(j%23<2||j%47<3)||(j<6&&j%2===0);flick=(j%37<2||j%61===7)}
    else if(t>ts+td*.5)glitch=r()<.07;
    if(t>D-.3&&r()<.45)glitch=true;
  }
  c.globalAlpha=1;c.shadowBlur=0;c.drawImage(bg2,0,0);
  // ramka
  const cut=26*k;c.strokeStyle=YEL;c.lineWidth=3*k;c.beginPath();
  c.moveTo(m,m);c.lineTo(W-m-cut,m);c.lineTo(W-m,m+cut);c.lineTo(W-m,H-m);c.lineTo(m+cut,H-m);c.lineTo(m,H-m-cut);c.closePath();c.stroke();
  // etykieta na ramce
  c.font=`600 ${22*k}px Rajdhani`;c.textBaseline='middle';c.textAlign='left';
  const lw=c.measureText(IL.lbl).width+34*k;
  c.fillStyle=YEL;c.beginPath();c.moveTo(m,m-1);c.lineTo(m+lw,m-1);c.lineTo(m+lw-16*k,m+26*k);c.lineTo(m,m+26*k);c.closePath();c.fill();
  c.fillStyle='#0a0204';c.fillText(IL.lbl,m+16*k,m+13*k);
  if(clean||Math.floor(t*2)%2===0){c.fillStyle=RED;c.fillRect(m+lw+10*k,m+7*k,10*k,10*k)}
  // pasek + kreski + zebra
  const p=clamp(t/D);
  c.lineWidth=Math.max(1,k);c.strokeStyle=YEL;const bw=Math.min(300*k,(W-2*m)*.34),sk=Math.min(k,(W-2*m)*.3/208);c.strokeRect(m+20*k+.5,H-m-18*k+.5,bw,6*k);c.fillStyle=YEL;c.fillRect(m+20*k,H-m-18*k,Math.round(bw*p),7*k);
  c.font=`500 ${17*k}px Rajdhani`;c.fillText('LOADING',m+20*k+bw+16*k,H-m-14*k);
  const lit=Math.floor(p*10);
  for(let q=0;q<10;q++){c.fillStyle=q<=lit?YEL:'rgba(252,238,10,.24)';c.fillRect(W-m-30*k-q*14*k,m+10*k,6*k,(8+(q%3)*4)*k)}
  c.fillStyle=YEL;
  for(let q=0;q<8;q++){const xx=W-m-20*k-208*sk+q*26*sk,y1=H-m-24*k,y2=H-m-10*k;c.beginPath();c.moveTo(xx,y1);c.lineTo(xx+14*sk,y1);c.lineTo(xx+4*sk,y2);c.lineTo(xx-10*sk,y2);c.closePath();c.fill()}
  // tytuł
  const pos=clean?1e9:(t<ts?0:clamp((t-ts)/td)*(IL.N+3));
  const jy=(!clean&&!rev)?Math.round(r()*4-2):0;
  c.font=`700 ${fs}px Rajdhani`;c.textAlign='center';c.textBaseline='middle';
  const drawTitle=(dx,col,glow,alpha)=>{
    c.globalAlpha=alpha;c.fillStyle=col;c.shadowColor='rgba(252,238,10,.6)';c.shadowBlur=glow?22*Math.min(k,1.6):0;
    for(const o of chars){
      if(o.idx<pos-3)c.fillText(o.ch,o.cx+dx,o.cy+jy);
      else if(o.idx<pos&&!col.startsWith('#FF0')&&col!==CY){const g=GL[Math.floor(rng(i*31+o.idx*7)()*GL.length)];c.globalAlpha=alpha*.65;c.fillText(g,o.cx,o.cy+jy)}
    }
    c.shadowBlur=0;c.globalAlpha=1};
  const alpha=flick?(j%37<2?.35:.6):1;
  if(glitch){const sh=(6+Math.floor(r()*9))*k*.8;drawTitle(-sh,RED,false,alpha);drawTitle(sh,CY,false,alpha)}
  drawTitle(0,YEL,true,alpha);drawTitle(0,YEL,false,alpha);
  // pasek „Dzień X/Y”
  const wp=clean?1:clamp((t-tgs)/.35);
  if(wp>0){
    c.save();c.beginPath();c.rect(xL-4,tagY-4,(tagW+8)*wp,tH+8);c.clip();
    c.fillStyle=YEL;c.shadowColor='rgba(252,238,10,.5)';c.shadowBlur=14*Math.min(k,1.6);
    c.beginPath();c.moveTo(xL,tagY);c.lineTo(xL+tagW,tagY);c.lineTo(xL+tagW-tH*.5,tagY+tH);c.lineTo(xL,tagY+tH);c.closePath();c.fill();c.shadowBlur=0;c.restore();
    if(wp>=1){
      const tq=clean?1e9:clamp((t-tgs-.35)/.5)*(IL.NT+2);
      c.font=`700 ${tf}px Rajdhani`;c.fillStyle='#0a0204';c.textAlign='center';c.textBaseline='middle';
      c.globalAlpha=alpha>.5?1:alpha+.4;
      for(const o of tchars){
        if(o.idx<tq-2)c.fillText(o.ch,o.cx,tagY+tH*.52);
        else if(o.idx<tq){const g=GL[Math.floor(rng(i*17+o.idx*5)()*GL.length)];c.fillText(g,o.cx,tagY+tH*.52)}
      }
      c.globalAlpha=1;
    }
  }
  // pasy glitch
  if(glitch){sctx2.drawImage(cv2,0,0);const nn=2+Math.floor(r()*3);
    for(let q=0;q<nn;q++){const y0=m+Math.floor(r()*(H-2*m-20*k)),hh=Math.floor((6+r()*17)*k),dx=Math.floor((r()*71-35)*k);c.drawImage(snap2,0,y0,W,hh,dx,y0,W,hh)}}
  // scanlines + winieta
  c.fillStyle='rgba(0,0,0,.12)';const st=Math.max(4,Math.round(3*k));for(let y=0;y<H;y+=st)c.fillRect(0,y,W,Math.max(1,Math.round(k*.8)));
  const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.55);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(0,0,W,H);
}
