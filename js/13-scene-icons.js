/* SCENA „Ikony”: ikony (ostrzeżenie, strzałka, gwiazda, HIT, serce, monety) — readIcon, drawIconShape, renderIcon. */
/* ======================= SCENA: IKONY ======================= */
const IC=512;
const cv4=$('cv4'),ctx4=cv4.getContext('2d');cv4.width=IC;cv4.height=IC;
const lay=document.createElement('canvas');lay.width=lay.height=IC;const lc=lay.getContext('2d');
const lsn=document.createElement('canvas');lsn.width=lsn.height=IC;const lsc=lsn.getContext('2d');
let K=null;
const ICOL={yellow:['#FCEE0A',RED,CY],red:['#FF003C',CY,'#FCEE0A'],cyan:['#00F0FF',RED,'#FCEE0A']};
function readIcon(){K={type:$('icsel').value,d:clamp(num($('icd').value),1,30),col:$('iccol').value,lab:$('iclab').value.trim(),bgm:$('icbg').value};K.total=K.d;$('stage4').classList.toggle('checker',K.bgm==='transparent')}
function poly(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()}
function chamf(pts,r){const o=[],n=pts.length;for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n];const va=[a[0]-p[0],a[1]-p[1]],vb=[b[0]-p[0],b[1]-p[1]],la=Math.hypot(va[0],va[1]),lb=Math.hypot(vb[0],vb[1]);o.push([p[0]+va[0]/la*r,p[1]+va[1]/la*r],[p[0]+vb[0]/lb*r,p[1]+vb[1]/lb*r])}return o}
function starPts(cx,cy,R,r){const o=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;o.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}return o}
function octPts(cx,cy,R){const o=[];for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;o.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R])}return o}
function drawCoin(c,cx,cy,R,ta,fill,ink,front,back){
  const ang=ta*2*Math.PI/1.8,cs=Math.cos(ang),sx=Math.max(.06,Math.abs(cs)),s=R/216;
  c.save();c.translate(cx,cy);c.scale(sx*s,s);
  c.fillStyle=fill;poly(c,octPts(0,0,216));c.fill();
  c.fillStyle=ink;poly(c,octPts(0,0,176));c.fill();
  c.strokeStyle=fill;c.lineWidth=8;poly(c,octPts(0,0,150));c.stroke();
  const g=cs>=0?front:back;
  if(g){c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.font='700 100px Rajdhani';const w=Math.max(1,c.measureText(g).width);c.font=`700 ${100*Math.min(2.5,250/w)}px Rajdhani`;c.fillText(g,0,12)}
  c.restore();
}
function drawIconShape(c,type,fill,ink,ta,main){
  c.fillStyle=fill;
  if(type==='warn'){
    c.save();c.translate(0,22);
    poly(c,chamf([[256,50],[472,432],[40,432]],38));c.fill();
    c.fillStyle=ink;poly(c,[[230,168],[282,168],[272,322],[240,322]]);c.fill();c.fillRect(234,348,44,44);
    if(main){c.strokeStyle=fill;c.globalAlpha=.55;c.lineWidth=4;poly(c,chamf([[256,16],[504,454],[8,454]],46));c.stroke();c.globalAlpha=1}
    c.restore();
  }else if(type==='arrow'){
    const bob=Math.sin(ta*2*Math.PI)*16;
    c.save();c.translate(0,bob);
    poly(c,chamf([[190,40],[322,40],[322,222],[440,222],[256,430],[72,222],[190,222]],16));c.fill();
    c.fillStyle=ink;c.fillRect(214,74,84,14);c.fillRect(214,108,84,14);c.fillRect(214,142,84,14);
    c.restore();
    c.fillStyle=fill;poly(c,chamf([[110,460],[402,460],[402,488],[110,488]],8));c.fill();
  }else if(type==='star'){
    const w=ta*2*Math.PI/2.4;
    c.save();c.translate(256,266);c.rotate(Math.sin(w)*.10);c.translate(-256,-266);
    poly(c,chamf(starPts(256,266,215,92),10));c.fill();
    c.fillStyle=ink;poly(c,chamf(starPts(256,266,86,36),5));c.fill();
    c.restore();
    if(main){c.fillStyle=fill;for(const[x,y,ph]of[[64,92,0],[452,118,.9],[440,438,1.8],[70,420,2.7]]){const s=Math.max(0,Math.sin(w+ph))*26;if(s>1){c.fillRect(x-3,y-s,6,2*s);c.fillRect(x-s,y-3,2*s,6)}}}
  }else if(type==='hit'){
    const pul=1+.08*Math.pow(Math.max(0,Math.sin(ta*2*Math.PI/.6)),2);
    c.save();c.translate(256,256);c.scale(pul,pul);c.rotate(Math.sin(ta*2*Math.PI/1.6)*.06);
    const pts=[];for(let i=0;i<24;i++){const a=i*Math.PI/12-Math.PI/2,rr=i%2?168:236;pts.push([Math.cos(a)*rr,Math.sin(a)*rr])}
    poly(c,pts);c.fill();
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='700 200px Rajdhani';
    const w=Math.max(1,c.measureText('HIT!').width);c.font='700 '+200*Math.min(1,290/w)+'px Rajdhani';c.fillText('HIT!',0,8);
    c.restore();
  }else if(type==='heart'){
    const s=1+.12*Math.pow(Math.max(0,Math.sin(ta*2*Math.PI/.9)),3);
    c.save();c.translate(256,262);c.scale(s,s);c.translate(-256,-262);
    poly(c,chamf([[256,452],[52,256],[52,160],[118,86],[206,86],[256,142],[306,86],[394,86],[460,160],[460,256]],18));c.fill();
    c.fillStyle=ink;poly(c,[[104,150],[148,106],[188,106],[104,190]]);c.fill();
    c.restore();
  }else if(type==='coin'){drawCoin(c,256,256,216,ta,fill,ink,'€','$')
  }else if(type==='coin2'){drawCoin(c,256,256,216,ta,fill,ink,'€$','€$')
  }
}
function renderIcon(t,clean){
  const c=ctx4,D=K.d,i=Math.floor(t*30),r=rng(i*5039+11);
  const[mc,s1,s2]=ICOL[K.col]||ICOL.yellow;
  const ta=clean?0:t,pin=.4,pout=.3;
  let sc=1,alpha=1;
  if(!clean){
    if(t<pin){const u=t/pin,f=1+2.70158*Math.pow(u-1,3)+1.70158*Math.pow(u-1,2);sc=.55+.45*f;alpha=(r()<.35?.35:1)*(u<.2?.4:1)}
    else if(t>D-pout){alpha=r()<.4?.25:.9}
  }
  const jj=i-Math.floor(pin*30);
  const glitch=!clean&&((t<pin&&r()<.35)||(t>=pin&&(jj%26<2||jj%61<3))||(t>D-pout&&r()<.5));
  lc.globalCompositeOperation='source-over';lc.globalAlpha=1;lc.shadowBlur=0;lc.clearRect(0,0,IC,IC);
  const hasLab=!!K.lab,sS=sc*(hasLab?.78:1),cy=hasLab?212:256;
  lc.save();lc.translate(256,cy);lc.scale(sS,sS);lc.translate(-256,-256);
  if(glitch){const sh=8+r()*10;
    lc.save();lc.translate(-sh,0);drawIconShape(lc,K.type,s1,s1,ta,false);lc.restore();
    lc.save();lc.translate(sh,0);drawIconShape(lc,K.type,s2,s2,ta,false);lc.restore()}
  // 2.25: przy przezroczystym tle żółta poświata zalewała przerwy (np. między trójkątem a obrysem) na jasnym filmie — zamiast niej lekki ciemny cień
  const clear=K.bgm==='transparent';
  if(clear){lc.shadowColor='rgba(0,0,0,.55)';lc.shadowBlur=7}else{lc.shadowColor=mc+'b3';lc.shadowBlur=22+10*Math.sin(ta*2*Math.PI/1.2)}
  drawIconShape(lc,K.type,mc,'#0a0204',ta,true);lc.shadowBlur=0;
  drawIconShape(lc,K.type,mc,'#0a0204',ta,true);
  lc.restore();
  if(hasLab){
    const txt=K.lab.toUpperCase();lc.font='700 36px Rajdhani';const fw=lc.measureText(txt).width;const fs=Math.min(36,36*420/Math.max(1,fw));lc.font=`700 ${fs}px Rajdhani`;
    const w=lc.measureText(txt).width+56,x0=256-w/2,y0=430,h=56;
    lc.fillStyle=mc;lc.shadowColor=K.bgm==='transparent'?'rgba(0,0,0,.55)':mc+'88';lc.shadowBlur=K.bgm==='transparent'?7:14;poly(lc,[[x0+16,y0],[x0+w,y0],[x0+w-16,y0+h],[x0,y0+h]]);lc.fill();lc.shadowBlur=0;
    lc.fillStyle='#0a0204';lc.textAlign='center';lc.textBaseline='middle';lc.fillText(txt,256,y0+h/2+2);
  }
  if(glitch){lsc.clearRect(0,0,IC,IC);lsc.drawImage(lay,0,0);const nn=2+Math.floor(r()*3);
    for(let q=0;q<nn;q++){const y0=30+Math.floor(r()*430),hh=6+Math.floor(r()*18),dx=Math.floor(r()*61)-30;lc.clearRect(0,y0,IC,hh);lc.drawImage(lsn,0,y0,IC,hh,dx,y0,IC,hh)}}
  lc.globalCompositeOperation='destination-out';lc.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<IC;y+=6)lc.fillRect(0,y,IC,2);lc.globalCompositeOperation='source-over';
  c.globalAlpha=1;
  if(K.bgm==='transparent')c.clearRect(0,0,IC,IC);else{c.fillStyle=K.bgm==='green'?'#00FF00':'#000';c.fillRect(0,0,IC,IC)}
  c.globalAlpha=alpha;c.drawImage(lay,0,0);c.globalAlpha=1;
}
