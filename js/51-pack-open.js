/* ANIMACJA OTWIERANIA PACZKI (od 1.35) na początku filmu w zakładce „Wideo”: zamknięta paczka → rozcięcie od góry → karty wysuwają się rewersami do kamery → obrót → pierwsza karta.
   Wołane z renderPack (50-scene-pack-video.js) przez drawOpening(); włączane polem #wopen (Wv.open). Czas trwania: OPEN_T (po nim startuje zwykła sekwencja kart). Same rysunki na canvasie, bez obrazków. */
const OPEN_T=3.6;
// wygląd paczki: Set Booster „Welcome to Night City” (grafika wbudowana jako data-URL, żeby canvas nie był „skażony” przy eksporcie wideo)
// PACK_ART — duże dane wbudowane przeniesione do 51-pack-art.js (ładowany tuż przed tym plikiem)
const packOK=()=>PACK_IMG.complete&&PACK_IMG.naturalWidth>0,packAsp=()=>packOK()?PACK_IMG.naturalWidth/PACK_IMG.naturalHeight:.63;
// rewersy kart: ciemny = Legenda, żółty = pozostałe (SVG z 34-collection.js wczytane jako obrazy)
const BACK_IMG={};
function backImg(v){
  if(!BACK_IMG[v]){const im=new Image(),svg=(typeof COL_BACK_SVG!=='undefined'&&COL_BACK_SVG[v])||'';BACK_IMG[v]=im;if(svg)im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="800" height="1120" '))}
  return BACK_IMG[v];
}
const backVar=q=>q&&q.c&&q.c.type==='legends'?'dark':'yellow';
try{backImg('dark');backImg('yellow')}catch(e){}
// kształt jednej części paczki: 'flap' = zaciśnięty górny pasek (ząbki u góry), 'body' = reszta (ząbki u dołu)
function packShape(c,pw,ph,fh,part){
  const x0=-pw/2,x1=pw/2,y0=-ph/2,y1=ph/2,ys=y0+fh,n=16,tw=pw/n,th=Math.min(pw*.018,fh*.35);
  c.beginPath();
  if(part==='flap'){c.moveTo(x0,ys);c.lineTo(x0,y0+th);for(let i=0;i<n;i++){c.lineTo(x0+tw*(i+.5),y0);c.lineTo(x0+tw*(i+1),y0+th)}c.lineTo(x1,ys)}
  else{c.moveTo(x0,ys);c.lineTo(x1,ys);c.lineTo(x1,y1-th);for(let i=n;i>0;i--){c.lineTo(x0+tw*(i-.5),y1);c.lineTo(x0+tw*(i-1),y1-th)}c.lineTo(x0,ys)}
  c.closePath();
}
function drawPack(c,pw,ph,fh,part,label){
  if(packOK()){   // grafika paczki: pasek (flap) = górna część obrazka, korpus (body) = reszta
    const ys=-ph/2+fh;c.save();c.beginPath();if(part==='flap')c.rect(-pw/2-2,-ph/2-2,pw+4,fh+2);else c.rect(-pw/2-2,ys,pw+4,ph-fh+2);c.clip();
    c.drawImage(PACK_IMG,-pw/2,-ph/2,pw,ph);c.restore();return;
  }
  drawPackOld(c,pw,ph,fh,part,label);
}
function drawPackOld(c,pw,ph,fh,part,label){
  const g=c.createLinearGradient(-pw/2,-ph/2,pw/2,ph/2);g.addColorStop(0,'#2a0b4a');g.addColorStop(.5,'#6a0f4f');g.addColorStop(1,'#12081c');
  c.save();packShape(c,pw,ph,fh,part);c.fillStyle=g;c.fill();c.clip();
  c.save();c.rotate(-.5);c.fillStyle='rgba(0,240,255,.2)';c.fillRect(-pw*1.2,ph*.1,pw*2.4,pw*.1);c.fillStyle='rgba(252,238,10,.18)';c.fillRect(-pw*1.2,ph*.1+pw*.14,pw*2.4,pw*.03);c.fillStyle='rgba(255,255,255,.06)';c.fillRect(-pw*1.2,-ph*.3,pw*2.4,pw*.22);c.restore();
  if(part==='body'){
    c.textAlign='center';c.shadowColor='#fcee0a';c.shadowBlur=pw*.05;c.fillStyle='#fcee0a';c.font='700 '+pw*.15+'px Rajdhani';c.fillText('CYBERPUNK',0,-ph*.06);
    c.shadowColor='#00f0ff';c.fillStyle='#00f0ff';c.font='700 '+pw*.3+'px Rajdhani';c.fillText('TCG',0,ph*.08);c.shadowBlur=0;
    c.fillStyle='rgba(243,236,208,.85)';c.font='700 '+pw*.075+'px Rajdhani';c.fillText(label,0,ph*.36);
  }
  c.restore();
  packShape(c,pw,ph,fh,part);c.lineWidth=pw*.012;c.strokeStyle='#fcee0a';c.shadowColor='#fcee0a';c.shadowBlur=pw*.04;c.stroke();c.shadowBlur=0;
}
// rewers karty
function drawBack(c,cw,ch,q){
  const im=backImg(backVar(q));
  if(im&&im.complete&&im.naturalWidth>0){c.save();c.beginPath();c.roundRect(-cw/2,-ch/2,cw,ch,cw*.05);c.clip();c.drawImage(im,-cw/2,-ch/2,cw,ch);c.restore();return}
  drawBackOld(c,cw,ch);
}
function drawBackOld(c,cw,ch){
  const r=cw*.05;c.save();c.beginPath();c.roundRect(-cw/2,-ch/2,cw,ch,r);c.clip();
  const g=c.createLinearGradient(-cw/2,-ch/2,cw/2,ch/2);g.addColorStop(0,'#1b0630');g.addColorStop(.5,'#0b0612');g.addColorStop(1,'#2a0b2a');c.fillStyle=g;c.fillRect(-cw/2,-ch/2,cw,ch);
  c.strokeStyle='rgba(0,240,255,.12)';c.lineWidth=cw*.006;for(let i=0;i<cw+ch;i+=cw*.07){c.beginPath();c.moveTo(-cw/2+i,-ch/2);c.lineTo(-cw/2+i-ch*.6,ch/2);c.stroke()}
  const d=cw*.27;c.shadowColor='#fcee0a';c.shadowBlur=cw*.05;c.strokeStyle='#fcee0a';c.lineWidth=cw*.014;c.beginPath();c.moveTo(0,-ch*.12-d);c.lineTo(d,-ch*.12);c.lineTo(0,-ch*.12+d);c.lineTo(-d,-ch*.12);c.closePath();c.stroke();c.shadowBlur=0;
  c.fillStyle='rgba(252,238,10,.14)';c.fill();
  c.textAlign='center';c.fillStyle='#fcee0a';c.font='700 '+cw*.1+'px Rajdhani';c.fillText('CYBERPUNK',0,ch*.3);c.fillStyle='#00f0ff';c.font='700 '+cw*.13+'px Rajdhani';c.fillText('TCG',0,ch*.3+cw*.13);
  c.restore();c.lineWidth=cw*.014;c.strokeStyle='#fcee0a';c.beginPath();c.roundRect(-cw/2,-ch/2,cw,ch,r);c.stroke();
}
function drawOpening(c,t,w,h,u,cw,ch,cx,cy,cards){
  const ph=ch*1.2,pw=ph*packAsp(),fh=ph*.075,n=Math.min(6,Math.max(2,cards.length)),seg=(a,b)=>clamp((t-a)/(b-a));
  const enter=eo(seg(0,.7)),tens=seg(.7,1.3),cutp=Math.pow(seg(1.3,1.55),2.2),rise=eo(seg(1.75,2.55)),fall=eo(seg(2.55,3.1)),conv=eo(seg(2.55,3.2)),flip=seg(3.0,3.6),fp=eo(seg(1.55,1.95));   // 1.43: cięcie szybsze i przyspieszające (laser 0,25 s), pasek odlatuje od razu
  const hitT=seg(1.55,1.95),shake=t>=1.3&&t<1.95?(t<1.55?.35*seg(1.3,1.55):1-hitT)*u*ch*.03:0,shx=shake*Math.sin(t*97),shy=shake*Math.cos(t*83);
  const py=cy+(1-enter)*h*.12+fall*h*.55+shy,pa=enter*(1-fall),ps=.78+.22*enter,rot=(t>.7&&t<1.3)?Math.sin(t*38)*.02*Math.sin(Math.PI*tens):0;
  const topY=py-ph*ps/2;
  // poświata za paczką (rośnie w napięciu)
  if(t<2.8){const gl=c.createRadialGradient(cx,py,pw*.1,cx,py,pw*1.1);const ga=(.15+.35*tens)*pa;gl.addColorStop(0,'rgba(0,240,255,'+ga+')');gl.addColorStop(1,'rgba(0,240,255,0)');c.fillStyle=gl;c.fillRect(0,0,w,h)}
  // promień światła z rozcięcia
  if(rise>0&&rise<1){const bl=c.createLinearGradient(0,topY,0,topY-ch*.7);bl.addColorStop(0,'rgba(252,238,10,'+.45*(1-fp*.5)+')');bl.addColorStop(1,'rgba(252,238,10,0)');c.fillStyle=bl;c.fillRect(cx-pw*.45,topY-ch*.7,pw*.9,ch*.7)}
  // stos kart (wysuwa się rewersami; spód jest zasłonięty korpusem paczki)
  if(t>=1.3){
    const first=cards[0];
    for(let i=0;i<n;i++){
      const top=i===n-1,lift=rise*(.9+.1*(i/(n-1)));   // 1.43: zwarty stos wysuwa się prosto do góry (bez rozchodzenia na boki)
      c.save();c.globalAlpha=top?1:1-seg(3.0,3.3);
      c.translate(cx,cy-ch*.42*lift*(1-conv)-i*ch*.012*(1-conv));
      if(top){
        const sc=1+.06*Math.sin(Math.PI*flip),xs=Math.cos(Math.PI*flip);c.scale(sc*(Math.abs(xs)<.03?.03:Math.abs(xs)),sc);
        if(flip>0){c.shadowColor=first.hit?'#ffd23c':'#00f0ff';c.shadowBlur=40*u*Math.sin(Math.PI*flip)}
        if(flip<.5)drawBack(c,cw,ch,first);else drawFace(c,first,cw,ch);
      }else drawBack(c,cw,ch,cards[n-1-i]);
      c.restore();
    }
  }
  // paczka: korpus, a nad nim pasek, który odpada po rozcięciu
  if(pa>0){
    const label=plabel(Wv.pack);
    c.save();c.globalAlpha=pa;c.translate(cx+shx,py);c.rotate(rot+(t>=1.55&&t<1.95?.05*(1-hitT)*Math.sin(t*61):0));c.scale(ps,ps);
    c.shadowColor='#00f0ff';c.shadowBlur=(10+30*tens)*u;drawPack(c,pw,ph,fh,'body',label);c.shadowBlur=0;
    const fy=-ph/2+fh/2;
    c.save();c.globalAlpha=pa*(1-fp);c.translate(fp*pw*.7,-fp*h*.2/ps);c.translate(0,fy);c.rotate(fp*.9);c.translate(0,-fy);drawPack(c,pw,ph,fh,'flap',label);c.restore();
    // laser rozcinający pasek od lewej do prawej
    if(cutp>0&&t<1.6){const ys=-ph/2+fh,xe=-pw/2+pw*1.1*Math.min(1,cutp),la=t<1.55?1:1-seg(1.55,1.6);c.globalAlpha=pa*la;
      c.strokeStyle='#fff';c.shadowColor='#00f0ff';c.shadowBlur=pw*.09;c.lineWidth=pw*.02;c.beginPath();c.moveTo(-pw*.55,ys);c.lineTo(xe,ys);c.stroke();
      c.lineWidth=pw*.006;c.strokeStyle='#00f0ff';c.beginPath();c.moveTo(-pw*.55,ys-pw*.012);c.lineTo(xe,ys-pw*.012);c.stroke();c.shadowBlur=0;
      c.fillStyle='#fff';c.beginPath();c.arc(xe,ys,pw*.035,0,7);c.fill();
      // iskry z końca lasera (deterministyczne, żeby eksport był powtarzalny)
      for(let i=0;i<14;i++){const r=Math.sin(i*12.9898+Math.floor(t*30)*78.233)*43758.5453,f=r-Math.floor(r),an=-Math.PI*.15-f*Math.PI*.9,len=pw*(.05+.12*((i*7%5)/5));
        c.strokeStyle=i%3?'#fcee0a':'#fff';c.lineWidth=pw*.006;c.beginPath();c.moveTo(xe,ys);c.lineTo(xe-Math.cos(an)*len,ys+Math.sin(an)*len);c.stroke()}
      c.globalAlpha=pa}
    c.restore();
  }
  // błysk w chwili rozcięcia
  if(t>=1.55&&t<1.9){const f=seg(1.55,1.9);c.globalAlpha=.8*(1-f)*(1-f);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.globalAlpha=1}
  // smuga cięcia przez cały ekran (ukośny błysk w chwili przecięcia)
  if(t>=1.5&&t<1.75){const f=seg(1.5,1.75),y0=cy-ch*.6*1.2*.5+ch*.09,sw=w*1.6*eo(Math.min(1,f*2.2));c.save();c.translate(w/2,y0);c.rotate(-.12);c.globalAlpha=1-f;
    const gr=c.createLinearGradient(-sw/2,0,sw/2,0);gr.addColorStop(0,'rgba(0,240,255,0)');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'rgba(0,240,255,0)');c.fillStyle=gr;c.shadowColor='#00f0ff';c.shadowBlur=30*u;c.fillRect(-sw/2,-6*u,sw,12*u);c.restore();c.globalAlpha=1}
  if(t<2.4){c.globalAlpha=(.55+.45*Math.sin(t*9))*(1-seg(2,2.4));glow2(c,'OTWIERAMY…',w/2,h*.9,58*u,'#00f0ff');c.globalAlpha=1}
}
function glow2(c,s,x,y,size,col){c.font='700 '+size+'px Rajdhani';c.textAlign='center';c.shadowColor=col;c.shadowBlur=size*.4;c.fillStyle=col;c.fillText(s,x,y);c.shadowBlur=0}
