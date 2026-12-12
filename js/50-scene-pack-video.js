/* ZAKŁADKA „Wideo” (wideo z paczki) + REJESTR SCEN (const scenes), przełączanie zakładek, pętla animacji (loop). */
/* ---------- WIDEO Z PACZKI ---------- */
const cv5=$('cv5'),eo=x=>1-Math.pow(1-clamp(x),3),eb=x=>{x=clamp(x);return 1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2)};
function buildBg(w,h,mode,img){
  const W2=Math.round(w*1.25),cv=document.createElement('canvas');cv.width=W2;cv.height=h;const x=cv.getContext('2d'),r=rng(77);
  if(mode==='custom'&&img){const ir=img.width/img.height,cr=W2/h;let sw=img.width,sh=img.height,sx=0,sy=0;if(ir>cr){sw=sh*cr;sx=(img.width-sw)/2}else{sh=sw/cr;sy=(img.height-sh)/2}x.drawImage(img,sx,sy,sw,sh,0,0,W2,h);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,W2,h);return cv}
  let g=x.createLinearGradient(0,0,0,h);
  if(mode==='dark'){g.addColorStop(0,'#0a0412');g.addColorStop(1,'#1a0620');x.fillStyle=g;x.fillRect(0,0,W2,h);return cv}
  g.addColorStop(0,'#1a0630');g.addColorStop(.55,'#4a0b3d');g.addColorStop(.78,'#12081c');g.addColorStop(1,'#05030a');x.fillStyle=g;x.fillRect(0,0,W2,h);
  x.fillStyle='rgba(255,60,140,.35)';x.beginPath();x.arc(W2*.7,h*.3,h*.1,0,7);x.fill();
  const gy=h*.78;
  for(const[col,hmin,hmax,win]of[['#150b26',.14,.34,.5],['#0c0618',.2,.5,.8]]){
    for(let px=-20;px<W2;){const bw=w*(.05+r()*.07)|0,bh=h*(hmin+r()*(hmax-hmin)),top=gy-bh;x.fillStyle=col;x.fillRect(px,top,bw,h-top);
      for(let yy=top+14;yy<gy-8;yy+=26)for(let xx=px+8;xx<px+bw-10;xx+=20)if(r()<win*.3){const q=r();x.fillStyle=q<.5?'rgba(255,230,90,.75)':q<.8?'rgba(0,240,255,.7)':'rgba(255,60,160,.7)';x.fillRect(xx,yy,8,12)}
      if(r()<.25){x.fillStyle=r()<.5?'#ff2d95':'#00f0ff';x.shadowColor=x.fillStyle;x.shadowBlur=18;x.fillRect(px+bw*.2,top+bh*.1,bw*.6,6);x.shadowBlur=0}
      px+=bw+2+r()*10}}
  x.fillStyle='#07030d';x.fillRect(0,gy,W2,h-gy);x.strokeStyle='rgba(255,45,149,.35)';x.lineWidth=2;
  for(let i=1;i<9;i++){const y=gy+(h-gy)*Math.pow(i/9,1.8);x.beginPath();x.moveTo(0,y);x.lineTo(W2,y);x.stroke()}
  for(let i=-24;i<=24;i++){x.beginPath();x.moveTo(W2/2+i*10,gy);x.lineTo(W2/2+i*W2/12,h);x.stroke()}
  return cv;
}
async function packImg(c,name){
  let src=artCustom[c?ckey(c):normS(name)]||null;
  if(!src&&c){if(c.img)src=artUrl(c.img);else{const f=await resolveArt(c);if(f)src=artUrl(f)}}
  if(!src)return null;
  return new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
}
function readPack(){
  Wv.dirty=false;
  const sel=$('wpack'),packs=[...new Set(D.entries.map(e=>e.pack))].sort((a,b)=>a-b),cur=sel.value;
  const html=packs.map(p=>'<option value="'+p+'">Paczka #'+p+'</option>').join('')||'<option value="">brak danych</option>';
  if(sel.dataset.h!==html){sel.innerHTML=html;sel.dataset.h=html}
  sel.value=packs.includes(+cur)?cur:(packs[packs.length-1]||'');
  const[w,h]=$('wfmt').value.split('x').map(Number),dur=clamp(num($('wdur').value)||1.3,.6,5),bgm=$('wbg').value;
  Wv.w=w;Wv.h=h;Wv.dur=dur;Wv.open=$('wopen').checked;Wv.hit=num($('whit').value);Wv.pack=+sel.value||0;
  if(cv5.width!==w||cv5.height!==h){cv5.width=w;cv5.height=h}
  const bk=w+'x'+h+bgm+(bgm==='custom'?(Wv.bgimg?'1':'0'):'');
  if(Wv.bgk!==bk){Wv.bgk=bk;Wv.bgc=buildBg(w,h,bgm,Wv.bgimg)}
  const prev=Wv.cards,cards=(()=>{const a=D.entries.filter(e=>e.pack===Wv.pack);return $('wrev').checked?a.reverse():a})().map(e=>({name:e.name,price:e.price,c:cardOf(e),img:null,hit:e.price>=Wv.hit}));
  cards.forEach((q,i)=>{const o=prev.find(x=>x.name===q.name&&x.img);if(o)q.img=o.img;q.spin=cards.length>2&&i>=cards.length-2});
  let t=Wv.open&&cards.length?OPEN_T:.9;cards.forEach(q=>{q.s=t;q.L=q.spin?Math.max(2.4,dur*1.9):dur;t+=q.L});
  Wv.cards=cards;Wv.sumS=t;Wv.total=t+3.6;
  const tok=++Wv.tok;let ok=0;const need=cards.filter(q=>!q.img);
  if(need.length)$('wmsg').textContent='Ładuję okładki… 0/'+need.length;else $('wmsg').textContent=cards.length?cards.length+' kart, '+Wv.total.toFixed(1)+' s':'Brak kart w tej paczce - dodaj je w zakładce Dane.';
  need.forEach(q=>packImg(q.c,q.name).then(im=>{if(tok!==Wv.tok)return;q.img=im;$('wmsg').textContent=++ok<need.length?'Ładuję okładki… '+ok+'/'+need.length:cards.length+' kart, '+Wv.total.toFixed(1)+' s'+(cards.some(x=>!x.img)?' (część bez okładki - kliknij obraz karty w Dane, aby dodać własny)':'')}));
}
function wrapText(c,t,maxW){const L=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>maxW&&l){L.push(l);l=w}else l=n}if(l)L.push(l);return L}
function drawFace(c,q,cw,ch){
  const r=cw*.05;c.save();c.beginPath();c.roundRect(-cw/2,-ch/2,cw,ch,r);c.clip();
  if(q.img){const im=q.img,ir=im.width/im.height,cr=cw/ch;let sw=im.width,sh=im.height,sx=0,sy=0;if(ir>cr){sw=sh*cr;sx=(im.width-sw)/2}else{sh=sw/cr;sy=(im.height-sh)/2}c.drawImage(im,sx,sy,sw,sh,-cw/2,-ch/2,cw,ch)}
  else{const g=c.createLinearGradient(0,-ch/2,0,ch/2);g.addColorStop(0,'#2a0b3a');g.addColorStop(1,'#0b0612');c.fillStyle=g;c.fillRect(-cw/2,-ch/2,cw,ch);c.fillStyle='#fcee0a';c.textAlign='center';c.font='700 '+cw*.085+'px Rajdhani';wrapText(c,q.name,cw*.8).forEach((l,i)=>c.fillText(l,0,-ch*.05+i*cw*.1))}
  c.restore();c.lineWidth=cw*.012;c.strokeStyle=q.hit?'#ffd23c':'#00f0ff';c.beginPath();c.roundRect(-cw/2,-ch/2,cw,ch,r);c.stroke();
  const ph=ch*.085,pw=cw*.52;c.fillStyle=q.hit?'#ffd23c':'#fcee0a';c.beginPath();c.roundRect(-pw/2,ch/2-ph*1.35,pw,ph,ph*.25);c.fill();
  c.fillStyle='#0a0204';c.textAlign='center';c.font='700 '+ph*.72+'px Rajdhani';c.fillText(money(q.price),0,ch/2-ph*.5);
}
function renderPack(t,clean){
  if(Wv.dirty)readPack();
  const{w,h,cards}=Wv,c=cv5.getContext('2d'),u=Math.min(w,h)/1080;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowBlur=0;c.clearRect(0,0,w,h);
  if(Wv.bgc)c.drawImage(Wv.bgc,-Math.min(t*14*u,Wv.bgc.width-w),0);else{c.fillStyle='#07030d';c.fillRect(0,0,w,h)}
  const glow=(s,x,y,size,col)=>{c.font='700 '+size+'px Rajdhani';c.textAlign='center';c.shadowColor=col;c.shadowBlur=size*.4;c.fillStyle=col;c.fillText(s,x,y);c.shadowBlur=0};
  const ch=Math.min(h*.56,w*.7*1.4),cw=ch/1.4,cx=w/2,cy=h*.5,RT=rate(),cost=pcost(Wv.pack);
  if(t<Wv.sumS){glow(plabel(Wv.pack),w/2,h*.08,84*u,'#fcee0a');const nn=(D.meta[Wv.pack]||{}).name;if(nn)glow(nn,w/2,h*.108,34*u,'#c9b8d8')}
  let k=-1;cards.forEach((q,i)=>{if(t>=q.s)k=i});
  let run=0;cards.forEach((q,i)=>{if(i<k||(i===k&&t-q.s>.45)||t>=Wv.sumS)run+=q.price});
  if(!cards.length)glow('brak kart',w/2,h/2,60*u,'#f3ecd0');
  else if(Wv.open&&t<OPEN_T)drawOpening(c,t,w,h,u,cw,ch,cx,cy,cards);
  else if(!Wv.open&&t<.9){const a=eo(t/.5);c.globalAlpha=a;glow('OTWIERAMY…',w/2,cy,90*u,'#00f0ff');c.globalAlpha=1}
  if(k>=0&&t<Wv.sumS+.2){
    glow(money(run)+'  ≈ '+(run*RT).toFixed(2)+' zł',w/2,h*.158,52*u,'#f3ecd0');
    const q=cards[k],p=t-q.s,pq=k>0?cards[k-1]:null;
    // 1.43: stos - za bieżącą kartą widać rewersy kolejnych; poprzednia karta idzie do góry i chowa się na koniec stosu (bez przesuwania na boki)
    const left=Math.min(3,cards.length-1-k),PT=.55,a=pq?clamp(p/PT):1;
    for(let j=left;j>=1;j--){c.save();c.translate(cx+j*cw*.018,cy-j*ch*.014);drawBack(c,cw,ch,cards[k+j]);c.restore()}
    const back=()=>{c.save();const up=Math.sin(Math.PI*a),sc=1-.1*a;c.globalAlpha=a<.5?1:1-eo((a-.5)/.5);c.translate(cx,cy-up*ch*.62-a*ch*.03);c.scale(sc,sc);drawFace(c,pq,cw,ch);c.restore()};
    if(pq&&a<1&&a>=.5)back();   // druga połowa: wraca za stos (rysowana pod bieżącą kartą)
    c.save();
    if(q.spin){const sp=1-eo(p/1.5),xs=Math.cos(sp*Math.PI*4),pop=1+.12*Math.sin(clamp(p/1.5)*Math.PI);c.globalAlpha=clamp(p/.2);c.translate(cx,cy);c.scale(pop*(Math.abs(xs)<.03?.03:xs),pop);c.shadowColor=q.hit?'#ffd23c':'#00f0ff';c.shadowBlur=50*u}
    else{const f0=Wv.open&&k===0,e=f0?1:pq?eo(a):eb(p/.5);if(!pq&&!f0)c.globalAlpha=clamp(p/.3);c.translate(cx,cy+(1-e)*ch*.03);c.scale(.94+.06*e,.94+.06*e)}   // karta spod spodu stosu „podjeżdża” na wierzch; po animacji otwierania pierwsza już leży na środku
    drawFace(c,q,cw,ch);c.restore();
    if(pq&&a<.5)back();   // pierwsza połowa: poprzednia karta unosi się nad stosem
    if(q.hit&&p<.9){const sh=Math.sin(p*60)*6*u;if(p<.4){c.globalAlpha=.55*(1-p/.4);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.globalAlpha=1}glow('HIT!',w/2+sh,cy-ch/2-40*u,120*u,'#ffd23c')}
  }
  if(t>=Wv.sumS){
    const ps=eo((t-Wv.sumS)/.6);c.globalAlpha=.82*ps;c.fillStyle='#07030d';c.fillRect(0,0,w,h);c.globalAlpha=ps;
    glow('PODSUMOWANIE',w/2,h*.1,70*u,'#fcee0a');
    const n=cards.length,cols=Math.min(4,Math.max(1,n)),rows=Math.ceil(n/cols),cell=w*.9/cols,mw=Math.min(cell*.88,(h*.42/rows)/1.4*.94),mh=mw*1.4,y0=h*.16+h*.42/2-(rows*mh*1.06)/2+mh/2;
    cards.forEach((q,i)=>{const pp=eb((t-Wv.sumS-.1-i*.05)/.4);if(pp<=0)return;c.save();c.translate(w*.05+cell*(i%cols+.5),y0+Math.floor(i/cols)*mh*1.06);c.scale(pp,pp);drawFace(c,q,mw,mh);c.restore()});
    const bal=run*RT-cost,best=cards.reduce((m,q)=>!m||q.price>m.price?q:m,null),y1=h*.68;
    glow(money(run)+'  ≈ '+(run*RT).toFixed(2)+' zł',w/2,y1,84*u,'#f3ecd0');
    glow('koszt paczki −'+cost.toFixed(0)+' zł',w/2,y1+70*u,44*u,'#c9b8d8');
    glow((bal>=0?'+':'')+bal.toFixed(2)+' zł',w/2,y1+170*u,110*u,bal>=0?'#39ff6a':'#ff3c5a');
    if(best)glow('najlepsza: '+best.name+' '+money(best.price),w/2,y1+245*u,40*u,'#fcee0a');
    c.globalAlpha=1;
  }
  c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,2);
}
for(const id of ['wpack','wfmt','wdur','whit','wbg','wrev','wopen']){$(id).addEventListener('change',()=>{readPack();sizeLabels(scenes.pack)});$(id).addEventListener('input',()=>{readPack();scenes.pack.tpos=Math.min(scenes.pack.tpos,Wv.total)})}
$('wbgf').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;$('wbgfn').textContent=f.name;const im=new Image();im.onload=()=>{Wv.bgimg=im;$('wbg').value='custom';Wv.bgk='';readPack()};im.src=URL.createObjectURL(f)});
const scenes={
  pack:{p:'w',cv:cv5,get W(){return Wv.w},get H(){return Wv.h},total:()=>Wv.total,render:renderPack,read:readPack,name:()=>'wideo_paczka_'+Wv.pack,tpos:0,playing:true},
  icons:{p:'k',cv:cv4,get W(){return IC},get H(){return IC},total:()=>K.total,render:renderIcon,read:readIcon,alpha:()=>K.bgm==='transparent',
    name:()=>'ikona_'+K.type,tpos:0,playing:true},
  v2:{p:'v',cv:cv3,get W(){return CW},get H(){return VH},total:()=>V.total,render:renderV2,read:readV2,alpha:()=>V.bgm==='transparent',sndAt:()=>V.t.pc0,
    name:()=>{const f=s=>String(s).replace(/[^0-9.\-]/g,'').replace(/\./g,'_');return 'baner_v2_'+f(V.a)+'_'+(V.delta<0?'minus':'plus')+f(Math.abs(V.delta))},tpos:0,playing:true},
  counter:{p:'c',cv,get W(){return CW},get H(){return CH},total:()=>P.total,render:renderCounter,read:readCounter,
    name:()=>{const f=s=>String(s).replace(/[^0-9.\-]/g,'').replace(/\./g,'_');return 'baner_'+f(P.a)+'_do_'+f(P.b)},tpos:0,playing:true},
  intro:{p:'i',cv:cv2,get W(){return I.W},get H(){return I.H},total:()=>I.d,render:renderIntro,read:readIntro,
    name:()=>'intro_dzien_'+I.x.replace(/[^0-9A-Za-z]/g,'')+'_z_'+I.y.replace(/[^0-9A-Za-z]/g,''),tpos:0,playing:true}
};
let active='v2',exporting=false,last=performance.now();
function sizeLabels(sc){
  for(const id of ['msc','gsc','psc']){const sel=$(sc.p+id);for(const o of sel.options){const s=+o.value/100,w=2*Math.round(sc.W*s/2),h=2*Math.round(sc.H*s/2);o.textContent=o.value+'% ('+w+'×'+h+')'}}
}
function loop(now){
  const dt=Math.min(.2,(now-last)/1000);last=now;
  const sc=scenes[active];
  if(!sc){requestAnimationFrame(loop);return}
  if(!exporting){
    if(sc.playing){sc.tpos+=dt;if(sc.tpos>=sc.total())sc.tpos=0}
    sc.render(Math.min(sc.tpos,sc.total()-1e-6),false);
    $(sc.p+'seek').value=Math.round(1000*sc.tpos/sc.total());
    $(sc.p+'tm').textContent=sc.tpos.toFixed(1)+' / '+sc.total().toFixed(1)+' s';
  }
  requestAnimationFrame(loop);
}
for(const sc of Object.values(scenes)){
  $(sc.p+'play').onclick=()=>{sc.playing=!sc.playing;$(sc.p+'play').textContent=sc.playing?'⏸ Pauza':'▶ Odtwórz'};
  $(sc.p+'seek').oninput=e=>{sc.playing=false;$(sc.p+'play').textContent='▶ Odtwórz';sc.tpos=e.target.value/1000*sc.total()};
}
for(const id of ['a','b','cd','hs','he','cur','tag','bl','sep'])$(id).addEventListener('input',()=>{readCounter();scenes.counter.tpos=Math.min(scenes.counter.tpos,P.total)});
for(const id of ['icsel','icd','iccol','iclab','icbg']){$(id).addEventListener('input',()=>{readIcon();scenes.icons.tpos=Math.min(scenes.icons.tpos,K.total)});$(id).addEventListener('change',()=>{readIcon()})}
for(const id of ['v2a','v2d','v2hs','v2pc','v2ph','v2cd','v2he','v2lab','v2cur','v2tag','v2bl','v2sep','v2bg','v2eh','v2pw']){$(id).addEventListener('input',()=>{readV2();scenes.v2.tpos=Math.min(scenes.v2.tpos,V.total)});$(id).addEventListener('change',()=>{readV2()})}
for(const id of ['ix','iy','id','ititle','ipre','ifmt'])$(id).addEventListener('input',()=>{readIntro();sizeLabels(scenes.intro);scenes.intro.tpos=Math.min(scenes.intro.tpos,I.d)});
const TT_SUB=['v2','intro','counter','icons','secret','secretv','auto'];   // podzakładki TikToka
const TAB_KEYS=['v2','intro','counter','icons','secret','secretv','auto','scan','pack','best','wiedza','public','data','home','game'];
let ttLast='v2';                                           // ostatnia podzakładka TikToka (wraca się do niej klikając „TikTok”)
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
  let want=b.dataset.tab;
  if(want==='tiktok')want=ttLast;
  if(TT_SUB.includes(want))ttLast=want;
  const grp=TT_SUB.includes(want)?'tiktok':want;
  const tb=b.parentElement;tb.scrollTo({left:b.offsetLeft-(tb.clientWidth-b.offsetWidth)/2,behavior:'smooth'});
  active=want;SETT.tab=active;persistSettings();
  document.querySelectorAll('.tab').forEach(x=>{
    const sub=x.classList.contains('stab');
    x.classList.toggle('on',sub?(x.dataset.tab===want||(want==='counter'&&x.dataset.tab==='v2')):x.dataset.tab===grp);
  });
  $('subtabs').hidden=grp!=='tiktok';
  for(const k of TAB_KEYS)$('tab-'+k).classList.toggle('on',k===active);
  if(active==='best')renderBest();
  if(active==='home'){try{renderHome()}catch(e){console.error(e)}}
  if(active==='game'){try{renderGame()}catch(e){console.error(e)}}
  if(active==='public'){try{renderPublic()}catch(e){console.error(e)}}
  if(active==='data'){try{colRefresh()}catch(e){}}
  const sc=scenes[active];if(sc){sc.tpos=0;sc.playing=true;$(sc.p+'play').textContent='⏸ Pauza'}
  if(window.routeSync)routeSync();   // 2.35: adres strony = zakładka
});
