/* SCENA „Licznik v1” (zakładka ukryta w menu; dostępna przyciskiem w Liczniku v2): odczyt pól i rysowanie. */
/* ======================= SCENA: LICZNIK ======================= */
const CW=1600,CH=300;
const cv=$('cv'),ctx=cv.getContext('2d');cv.width=CW;cv.height=CH;
const snap=document.createElement('canvas');const sctx=snap.getContext('2d');
const bgc=document.createElement('canvas');bgc.width=CW;bgc.height=CH;
(()=>{const c=bgc.getContext('2d'),W=CW,H=CH;
 let g=c.createLinearGradient(0,H,0,0);g.addColorStop(0,'#070204');g.addColorStop(1,'#2e0714');c.fillStyle=g;c.fillRect(0,0,W,H);
 g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,8,24,.25)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.strokeStyle='rgba(252,238,10,.055)';c.lineWidth=2;
 for(let k=-H;k<W;k+=14){if(k>W*.5){c.beginPath();c.moveTo(k,H);c.lineTo(k+H,0);c.stroke();}}
 c.strokeStyle='rgba(252,238,10,.27)';c.lineWidth=1;
 for(const y of [78,H-58]){c.beginPath();c.moveTo(30,y+.5);c.lineTo(W-30,y+.5);c.stroke();}
})();
function fmt(v,sep){if(Math.abs(v)<0.005)v=0;let[i,d]=Math.abs(v).toFixed(2).split('.');if(sep)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,' ');return(v<0?'-':'')+i+'.'+d}
let P=null,L=null;
function readCounter(){
  const p={a:num($('a').value),b:num($('b').value),cd:Math.max(.1,num($('cd').value)),hs:Math.max(0,num($('hs').value)),he:Math.max(0,num($('he').value)),
    cur:$('cur').value,tag:$('tag').value,bl:$('bl').value,sep:$('sep').checked};
  p.total=p.hs+p.cd+p.he;P=p;
  ctx.font='700 150px Rajdhani';
  const worst=fmt(-Math.max(Math.abs(p.a),Math.abs(p.b)),p.sep);
  const cw=ctx.measureText('0').width;let need=0;
  for(const ch of worst)need+=/\d/.test(ch)?cw:ctx.measureText(ch).width;
  L={fs:Math.min(150,150*(CW-120-380)/need)};
  ctx.font='600 24px Rajdhani';L.tagW=Math.max(270,ctx.measureText(p.tag).width+60);
  ctx.font='700 104px Rajdhani';const sw=ctx.measureText(p.cur).width;L.curFs=sw>230?104*230/sw:104;
}
function valueAt(t){const{a,b,hs,cd}=P;if(t<hs)return a;if(t>=hs+cd)return b;const u=(t-hs)/cd;return a+(b-a)*(1-Math.pow(1-u,3))}
function renderCounter(t,clean){
  const W=CW,H=CH,i=Math.floor(t*30),v=valueAt(t),counting=t>=P.hs&&t<P.hs+P.cd,done=t>=P.hs+P.cd;
  const p=P.a===P.b?1:clamp((v-P.a)/(P.b-P.a));
  const r=rng(i*7919+13);
  const j=i-Math.floor((P.hs+P.cd)*30);
  const glitch=clean?false:(done?(j%23<2||j%47<3):(counting&&r()<.10));
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.drawImage(bgc,0,0);
  ctx.fillStyle=YEL;ctx.beginPath();ctx.moveTo(30,30);ctx.lineTo(30+L.tagW,30);ctx.lineTo(30+L.tagW-20,72);ctx.lineTo(30,72);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0a0204';ctx.font='600 24px Rajdhani';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(P.tag,46,52);
  const cut=26;ctx.strokeStyle=YEL;ctx.lineWidth=3;ctx.beginPath();
  ctx.moveTo(30,30);ctx.lineTo(W-30-cut,30);ctx.lineTo(W-30,30+cut);ctx.lineTo(W-30,H-30);ctx.lineTo(30+cut,H-30);ctx.lineTo(30,H-30-cut);ctx.closePath();ctx.stroke();
  ctx.lineWidth=1;ctx.strokeRect(50.5,H-43.5,300,6);ctx.fillStyle=YEL;ctx.fillRect(50,H-44,Math.round(300*p),7);
  ctx.font='500 17px Rajdhani';ctx.fillText(P.bl,370,H-41);
  const lit=Math.floor(p*10);
  for(let k=0;k<10;k++){const hh=8+(k%3)*4;ctx.fillStyle=k<=lit?YEL:'rgba(252,238,10,.24)';ctx.fillRect(W-60-k*14,40,6,hh)}
  ctx.fillStyle=YEL;
  for(let k=0;k<8;k++){const xx=W-320+k*26;ctx.beginPath();ctx.moveTo(xx,H-50);ctx.lineTo(xx+14,H-50);ctx.lineTo(xx+4,H-36);ctx.lineTo(xx-10,H-36);ctx.closePath();ctx.fill()}
  const cy=H/2+6+((counting&&!clean)?Math.round((r()*5)-2):0);
  ctx.textAlign='center';ctx.font=`700 ${L.curFs}px Rajdhani`;
  ctx.shadowColor='rgba(252,238,10,.55)';ctx.shadowBlur=18;ctx.fillStyle=YEL;ctx.fillText(P.cur,170,cy-3);ctx.shadowBlur=0;ctx.fillText(P.cur,170,cy-3);
  const s=fmt(v,P.sep);ctx.font=`700 ${L.fs}px Rajdhani`;const cw=ctx.measureText('0').width;
  const draw=(dx,col,glow)=>{let xr=W-120+dx;ctx.fillStyle=col;ctx.shadowColor='rgba(252,238,10,.55)';ctx.shadowBlur=glow?20:0;
    for(let k=s.length-1;k>=0;k--){const ch=s[k];const w=/\d/.test(ch)?cw:ctx.measureText(ch).width;ctx.fillText(ch,xr-w/2,cy);xr-=w}ctx.shadowBlur=0};
  if(glitch){const sh=6+Math.floor(r()*9);draw(-sh,RED,false);draw(sh,CY,false)}
  draw(0,YEL,true);draw(0,YEL,false);
  if(glitch){sctx.drawImage(cv,0,0);const n=2+Math.floor(r()*3);
    for(let k=0;k<n;k++){const y0=70+Math.floor(r()*(H-140)),hh=6+Math.floor(r()*17),dx=Math.floor(r()*71)-35;ctx.drawImage(snap,0,y0,W,hh,dx,y0,W,hh)}}
  ctx.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1);
  const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.75,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.25)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
