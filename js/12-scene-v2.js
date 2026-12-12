/* SCENA „Licznik v2” (główny licznik kwoty): readV2, renderV2, tło miasta buildBgv. */
/* ======================= SCENA: LICZNIK V2 ======================= */
const BH=300,VEXT_T=.6;
let VEXT=120,VH=BH+VEXT,PWID=900;
const cv3=$('cv3'),ctx3=cv3.getContext('2d');cv3.width=CW;cv3.height=VH;
const snap3=document.createElement('canvas');snap3.width=CW;snap3.height=VH;const sctx3=snap3.getContext('2d');
const bgv=document.createElement('canvas');
function buildBgv(){
 bgv.width=CW;bgv.height=VH;const c=bgv.getContext('2d'),W=CW,H=VH;
 let g=c.createLinearGradient(0,H,0,0);g.addColorStop(0,'#070204');g.addColorStop(1,'#2e0714');c.fillStyle=g;c.fillRect(0,0,W,H);
 g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,8,24,.25)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.strokeStyle='rgba(252,238,10,.055)';c.lineWidth=2;
 for(let k=-H;k<W;k+=14){if(k>W*.5){c.beginPath();c.moveTo(k,H);c.lineTo(k+H,0);c.stroke();}}
 c.strokeStyle='rgba(252,238,10,.27)';c.lineWidth=1;
 for(const y of [VEXT+78,VEXT+BH-58]){c.beginPath();c.moveTo(30,y+.5);c.lineTo(W-30,y+.5);c.stroke();}
}
buildBgv();
const ease3=u=>1-Math.pow(1-clamp(u),3);
function fmtP(v,sep){if(Math.abs(v)<0.005)return'0.00';let[i,d]=Math.abs(v).toFixed(2).split('.');if(sep)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,' ');return(v<0?'-':'+')+i+'.'+d}
let V=null,VL=null;
function readV2(){
  const nE=+$('v2eh').value||120,nW=+$('v2pw').value||900;
  if(nE!==VEXT||nW!==PWID||cv3.height!==BH+nE){VEXT=nE;PWID=nW;VH=BH+VEXT;cv3.width=CW;cv3.height=VH;snap3.width=CW;snap3.height=VH;buildBgv();try{sizeLabels(scenes.v2)}catch(e){}}
  const a=num($('v2a').value),delta=num($('v2d').value);
  const p={a,delta,end:a+delta,cd:Math.max(.1,num($('v2cd').value)),hs:Math.max(0,num($('v2hs').value)),pc:Math.max(.1,num($('v2pc').value)),ph:Math.max(0,num($('v2ph').value)),he:Math.max(0,num($('v2he').value)),
    cur:$('v2cur').value,tag:$('v2tag').value,bl:$('v2bl').value,lab:$('v2lab').value,sep:$('v2sep').checked,bgm:$('v2bg').value};
  const e0=p.hs,e1=e0+VEXT_T,pc0=e1,pc1=pc0+p.pc,bc0=pc1+p.ph,bc1=bc0+p.cd;
  const r0=bc1+.3,r1=r0+VEXT_T;p.t={e0,e1,pc0,pc1,bc0,bc1,r0,r1};p.total=r1+p.he;V=p;
  $('v2end').value=fmt(p.end,p.sep);
  $('stage3').classList.toggle('checker',p.bgm==='transparent');
  const c=ctx3;
  c.font='700 150px Rajdhani';
  const worst=fmt(-Math.max(Math.abs(a),Math.abs(p.end)),p.sep),cw=c.measureText('0').width;let need=0;
  for(const ch of worst)need+=/\d/.test(ch)?cw:c.measureText(ch).width;
  VL={fs:Math.min(150,150*(CW-120-380)/need)};
  c.font='600 24px Rajdhani';VL.tagW=Math.max(270,c.measureText(p.tag).width+60);VL.labW=Math.max(230,c.measureText(p.lab).width+60);
  c.font='700 100px Rajdhani';
  const wp=fmtP(-Math.abs(delta),p.sep),cw2=c.measureText('0').width;let needP=0;
  for(const ch of wp)needP+=/\d/.test(ch)?cw2:c.measureText(ch).width;
  const availP=Math.max(120,PWID-44-VL.labW-40);
  VL.pfs=Math.min(110,(VEXT-46)/.72,100*availP/needP);
  c.font='700 104px Rajdhani';const sw=c.measureText(p.cur).width;VL.curFs=sw>230?104*230/sw:104;
}
function shapePath(c,g){
  const W=CW,m=30,cut=26,y0b=VEXT+m,yb=VH-m,topE=m,xr=W-m;
  const hh=(y0b-topE)*g,topP=y0b-hh;
  const xt=xr-cut-(PWID-cut)*g,xs=xt-hh;
  c.beginPath();c.moveTo(m,y0b);c.lineTo(xs,y0b);c.lineTo(xt,topP);c.lineTo(xr-cut,topP);c.lineTo(xr,topP+cut);c.lineTo(xr,yb);c.lineTo(m+cut,yb);c.lineTo(m,yb-cut);c.closePath();
}
function renderV2(t,clean){
  const c=ctx3,W=CW,H=VH,E=VEXT,T=V.t;
  const i=Math.floor(t*30),r=rng(i*7919+29);
  const sl=V.sl||VEXT_T,g=t<T.r0?ease3((t-T.e0)/sl):1-ease3((t-T.r0)/sl);   // V.sl: własny czas wysuwania (Automatyzacja)
  const bv=t<T.bc0?V.a:(t>=T.bc1?V.end:V.a+V.delta*ease3((t-T.bc0)/V.cd));
  const pv=t<T.pc0?0:(t<T.bc0?(t>=T.pc1?V.delta:V.delta*ease3((t-T.pc0)/V.pc)):V.end-bv);
  const pCount=t>=T.pc0&&t<T.pc1,bCount=t>=T.bc0&&t<T.bc1,done=t>=T.bc1;
  const jB=i-Math.floor(T.bc1*30),jP=i-Math.floor(T.pc1*30);
  const rA=r(),rB=r();
  const gB=clean?false:(done?(jB%23<2||jB%47<3):(bCount&&rA<.10));
  const gP=clean?false:(((pCount||bCount)&&rB<.10)||(t>=T.pc1&&t<T.bc0&&jP<6&&jP%2===0));
  const p=V.delta===0?clamp((t-T.bc0)/V.cd):clamp((bv-V.a)/(V.end-V.a));
  const pp=V.delta===0?(t>=T.pc1?1:0):clamp(pv/V.delta);
  c.globalAlpha=1;c.shadowBlur=0;
  if(V.bgm==='transparent')c.clearRect(0,0,W,H);
  else{c.fillStyle=V.bgm==='green'?'#00FF00':'#000000';c.fillRect(0,0,W,H)}
  c.save();shapePath(c,g);c.clip();
  c.drawImage(bgv,0,0);
  // ---- baner główny
  c.save();c.translate(0,E);
  c.fillStyle=YEL;c.beginPath();c.moveTo(30,30);c.lineTo(30+VL.tagW,30);c.lineTo(30+VL.tagW-20,72);c.lineTo(30,72);c.closePath();c.fill();
  c.fillStyle='#0a0204';c.font='600 24px Rajdhani';c.textAlign='left';c.textBaseline='middle';c.fillText(V.tag,46,52);
  c.lineWidth=1;c.strokeStyle=YEL;c.strokeRect(50.5,BH-43.5,300,6);c.fillStyle=YEL;c.fillRect(50,BH-44,Math.round(300*p),7);
  c.font='500 17px Rajdhani';c.fillText(V.bl,370,BH-41);
  const lit=Math.floor(p*10);
  for(let k=0;k<10;k++){const hh=8+(k%3)*4;c.fillStyle=k<=lit?YEL:'rgba(252,238,10,.24)';c.fillRect(W-60-k*14,40,6,hh)}
  c.fillStyle=YEL;
  for(let k=0;k<8;k++){const xx=W-320+k*26;c.beginPath();c.moveTo(xx,BH-50);c.lineTo(xx+14,BH-50);c.lineTo(xx+4,BH-36);c.lineTo(xx-10,BH-36);c.closePath();c.fill()}
  const cy=BH/2+6+((bCount&&!clean)?Math.round((r()*5)-2):0);
  c.shadowColor='rgba(252,238,10,.6)';c.shadowBlur=18;drawCoin(c,170,cy-3,66,clean?0:t,YEL,'#0a0204',V.cur,V.cur);c.shadowBlur=0;drawCoin(c,170,cy-3,66,clean?0:t,YEL,'#0a0204',V.cur,V.cur);
  const s=fmt(bv,V.sep);c.textAlign='center';c.font=`700 ${VL.fs}px Rajdhani`;const cw=c.measureText('0').width;
  const draw=(dx,col,glow)=>{let xr=W-120+dx;c.fillStyle=col;c.shadowColor='rgba(252,238,10,.55)';c.shadowBlur=glow?20:0;
    for(let k=s.length-1;k>=0;k--){const ch=s[k];const w=/\d/.test(ch)?cw:c.measureText(ch).width;c.fillText(ch,xr-w/2,cy);xr-=w}c.shadowBlur=0};
  if(gB){const sh=6+Math.floor(r()*9);draw(-sh,RED,false);draw(sh,CY,false)}
  draw(0,YEL,true);draw(0,YEL,false);
  c.restore();
  // ---- panel z ceną
  const ca=clean?1:clamp((g-.45)/.4);
  if(ca>0){
    c.save();c.globalAlpha=ca;
    const XL=W-30-PWID,topE=30;
    c.fillStyle=YEL;c.beginPath();c.moveTo(XL,topE);c.lineTo(XL+VL.labW,topE);c.lineTo(XL+VL.labW-20,topE+42);c.lineTo(XL-42,topE+42);c.closePath();c.fill();
    c.fillStyle='#0a0204';c.font='600 24px Rajdhani';c.textAlign='left';c.textBaseline='middle';c.fillText(V.lab,XL+10,topE+22);
    const litP=Math.floor(pp*10);
    for(let q=0;q<10;q++){c.fillStyle=q<=litP?YEL:'rgba(252,238,10,.24)';c.fillRect(W-60-q*14,topE+8,6,(8+(q%3)*4))}
    const pcy=topE+VEXT/2+6+(((pCount||bCount)&&!clean)?Math.round((r()*5)-2):0);
    const sP=fmtP(pv,V.sep);c.textAlign='center';c.font=`700 ${VL.pfs}px Rajdhani`;const cwp=c.measureText('0').width;
    const drawP=(dx,col,glow)=>{let xr=W-30-44+dx;c.fillStyle=col;c.shadowColor='rgba(252,238,10,.55)';c.shadowBlur=glow?18:0;
      for(let k=sP.length-1;k>=0;k--){const ch=sP[k];const w=/\d/.test(ch)?cwp:c.measureText(ch).width;c.fillText(ch,xr-w/2,pcy);xr-=w}c.shadowBlur=0};
    if(gP){const sh=5+Math.floor(r()*7);drawP(-sh,RED,false);drawP(sh,CY,false)}
    drawP(0,YEL,true);drawP(0,YEL,false);
    c.restore();
  }
  // ---- pasy glitch
  if(gB||gP){
    sctx3.clearRect(0,0,W,H);sctx3.drawImage(cv3,0,0);
    const rows=[];if(gB)rows.push([E+40,E+BH-70]);if(gP)rows.push([40,Math.max(60,E-5)]);
    for(const[lo,hi]of rows){const nn=2+Math.floor(r()*3);
      for(let q=0;q<nn;q++){const y0=lo+Math.floor(r()*Math.max(1,hi-lo)),hh=6+Math.floor(r()*17),dx=Math.floor(r()*71)-35;c.drawImage(snap3,0,y0,W,hh,dx,y0,W,hh)}}
  }
  // ---- scanlines + winieta
  c.globalAlpha=1;c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);
  const gr=c.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.25,'rgba(0,0,0,0)');gr.addColorStop(.75,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=gr;c.fillRect(0,0,W,H);
  c.restore();
  shapePath(c,g);c.strokeStyle=YEL;c.lineWidth=3;c.lineJoin='miter';c.stroke();
}
