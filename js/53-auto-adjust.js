/* Automatyzacja: suwaki „Dostosuj” jak w TikToku (jasność, kontrast, nasycenie, blask, temperatura...).
   Działają tylko na obraz z filmu (podgląd, eksport MP4, miniatura) - licznik, intro i podgląd TikToka zostają bez zmian.
   Krzywe tonalne + nasycenie + ostrość + blask liczone przez filtr SVG (ctx.filter='url(#...)'), winieta i ziarno rysowane na wierzchu.
   Ustawienia zapisują się w projekcie filmu (AU.adj); ostatnie użyte można wczytać do innego filmu. */
const AU_ADJ=[   // [klucz, nazwa, min] - najważniejsze cztery na górze
  ['sat','Nasycenie',-100],['ct','Kontrast',-100],['bl','Blask',-100],['tp','Temperatura',-100],
  ['br','Jasność',-100],['sh','Ostrość',-100],['hi','Światła',-100],['sd','Cienie',-100],
  ['tn','Odcień',-100],['fd','Zanikanie',-100],['vg','Winieta',-100],['gr','Ziarno',0]];
const AU_ADJ_LAST='cp_auto_adj_last';
const auAdj0=()=>Object.fromEntries(AU_ADJ.map(([k])=>[k,0]));
AU.adj=auAdj0();AU.adjId=0;AU.adjF='';
const auAdjOn=a=>AU_ADJ.some(([k])=>a[k]);

function auAdjCurve(a,ch){   // krzywa 0..1 → 0..1 dla kanału 'r'|'g'|'b'
  const n=v=>v/100,b=n(a.br),c=n(a.ct),hi=n(a.hi),sd=n(a.sd),fd=n(a.fd),tp=n(a.tp),tn=n(a.tn),bl=n(a.bl),ss=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
  const out=[];
  for(let i=0;i<=64;i++){const x=i/64;let y=x;
    y=Math.pow(y,b>=0?1/(1+b*.7):1+(-b)*.7)+b*.04;                         // jasność
    y+=bl*.22*Math.sin(Math.PI*Math.min(1,x*1.15))*(x<.6?1:.55);          // blask: rozjaśnia cienie i środek, oszczędza światła
    y+=hi*.24*ss(.35,1,x);y+=sd*.24*(1-ss(0,.6,x));                       // światła, cienie
    y=(y-.5)*(c>=0?1+c*.7:1+c*.55)+.5;                                     // kontrast
    if(fd>=0)y=fd*.2+y*(1-fd*.3);else{const k=-fd*.1;y=(y-k)/(1-2*k)}     // zanikanie (+ podnosi czerń, - dociąga)
    if(ch==='r')y=y*(1+tp*.12)+tp*.025-tn*.0;                              // temperatura: ciepło = więcej czerwieni, mniej niebieskiego
    if(ch==='b')y=y*(1-tp*.14)-tp*.025;
    if(ch==='g')y=y*(1+tp*.02-tn*.12)-tn*.02;                              // odcień: + magenta (mniej zieleni), - zieleń
    if(ch==='r'||ch==='b')y=y*(1+tn*.03);
    out.push(Math.min(1,Math.max(0,y)).toFixed(4))}
  return out.join(' ');
}
function auAdjFilter(scale){   // buduje filtr SVG; nowe id przy każdej zmianie, bo canvas zapamiętuje filtr po nazwie
  const a=AU.adj,key=JSON.stringify(a)+'|'+scale.toFixed(2);if(AU.adjF&&AU.adjKey===key)return AU.adjF;
  let svg=$('auadjsvg');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='auadjsvg';svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none';document.body.append(svg)}
  const id='auadj'+(++AU.adjId),sat=Math.max(0,1+a.sat/100+a.bl*.0015),sh=a.sh/100,bl=a.bl/100;
  let f=`<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`+
    `<feComponentTransfer in="SourceGraphic" result="t"><feFuncR type="table" tableValues="${auAdjCurve(a,'r')}"/><feFuncG type="table" tableValues="${auAdjCurve(a,'g')}"/><feFuncB type="table" tableValues="${auAdjCurve(a,'b')}"/></feComponentTransfer>`+
    `<feColorMatrix in="t" type="saturate" values="${sat.toFixed(3)}" result="s"/>`;
  let last='s';
  if(sh>0){const k=(sh*.9).toFixed(3),m=(1+4*sh*.9).toFixed(3);f+=`<feConvolveMatrix in="s" order="3" kernelMatrix="0 -${k} 0 -${k} ${m} -${k} 0 -${k} 0" edgeMode="duplicate" preserveAlpha="true" result="o"/>`;last='o'}
  else if(sh<0){f+=`<feGaussianBlur in="s" stdDeviation="${(-sh*2.2*scale).toFixed(2)}" edgeMode="duplicate" result="o"/>`;last='o'}
  if(bl>0){f+=`<feGaussianBlur in="${last}" stdDeviation="${(14*scale).toFixed(1)}" edgeMode="duplicate" result="gb"/>`+
    `<feComponentTransfer in="gb" result="gl"><feFuncR type="gamma" exponent="2.2" amplitude="${(bl*.55).toFixed(3)}"/><feFuncG type="gamma" exponent="2.2" amplitude="${(bl*.55).toFixed(3)}"/><feFuncB type="gamma" exponent="2.2" amplitude="${(bl*.55).toFixed(3)}"/></feComponentTransfer>`+
    `<feBlend in="${last}" in2="gl" mode="screen"/>`}
  svg.innerHTML=f+'</filter>';
  const old=svg.querySelectorAll('filter');if(old.length>1)old[0].remove();
  AU.adjKey=key;AU.adjF=`url(#${id})`;return AU.adjF;
}
let auGrainC=null;
function auGrain(){if(auGrainC)return auGrainC;const c=mkc(256,256),x=c.getContext('2d'),d=x.createImageData(256,256);
  for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()+Math.random()+Math.random()-1.5)*120;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  x.putImageData(d,0,0);return auGrainC=c}
let auAdjTmp=null;
function auAdjApply(x,w,h){   // wywoływane zaraz po narysowaniu klatki filmu, przed licznikiem i intro
  const a=AU.adj;if(!auAdjOn(a))return;
  const curve=['br','ct','sat','bl','sh','hi','sd','tp','tn','fd'].some(k=>a[k]);
  if(curve){if(!auAdjTmp)auAdjTmp=mkc(w,h);if(auAdjTmp.width!==w||auAdjTmp.height!==h){auAdjTmp.width=w;auAdjTmp.height=h}
    const t=auAdjTmp.getContext('2d');t.clearRect(0,0,w,h);t.drawImage(x.canvas,0,0,w,h,0,0,w,h);
    x.save();x.filter=auAdjFilter(Math.max(w,h)/1920);x.drawImage(auAdjTmp,0,0);x.restore()}
  if(a.vg){const v=a.vg/100,r=Math.hypot(w,h)/2,g=x.createRadialGradient(w/2,h/2,r*(.45-.15*Math.abs(v)),w/2,h/2,r*1.02);
    const col=v>0?'0,0,0':'255,255,255';g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${(v>0?.85:.55)*Math.abs(v)})`);
    x.save();x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}
  if(a.gr>0){const p=x.createPattern(auGrain(),'repeat'),s=Math.max(1,Math.max(w,h)/1600);
    x.save();x.globalCompositeOperation='overlay';x.globalAlpha=a.gr/100*.45;x.translate(Math.random()*256|0,Math.random()*256|0);x.scale(s,s);x.fillStyle=p;x.fillRect(-256,-256,w/s+512,h/s+512);x.restore()}
}

// ---------- panel suwaków ----------
function auAdjUI(){
  const box=$('auadj');if(!box)return;box.replaceChildren();const inp={};
  const row=([k,l,mn])=>{const r=el('input',{type:'range',class:'sl',min:String(mn),max:'100',step:'1',value:String(AU.adj[k]||0)}),v=el('span',{class:'auadv',text:String(AU.adj[k]||0)});
    inp[k]=[r,v];r.addEventListener('pointerdown',()=>auPush());r.addEventListener('keydown',()=>auPush());
    r.addEventListener('input',()=>{AU.adj[k]=+r.value;v.textContent=r.value;auAdjSaved()});
    r.addEventListener('dblclick',()=>{auPush();AU.adj[k]=0;r.value='0';v.textContent='0';auAdjSaved()});
    return el('label',{class:'auadr',title:'Dwuklik = 0'},el('span',{text:l}),r,v)};
  const more=el('details',{class:'auadm'},el('summary',{text:'Więcej: jasność, ostrość, światła, cienie, odcień, zanikanie, winieta, ziarno'}),...AU_ADJ.slice(4).map(row));
  if(AU_ADJ.slice(4).some(([k])=>AU.adj[k]))more.open=true;
  box.append(...AU_ADJ.slice(0,4).map(row),more,el('div',{class:'export'},
    el('button',{type:'button',class:'mini',text:'Wyzeruj',onclick:()=>{auPush();AU.adj=auAdj0();auAdjUI();auAdjSaved()}}),
    el('button',{type:'button',class:'mini',text:'Jak w poprzednim filmie',title:'Ustawienia ostatnio zmieniane w dowolnym filmie',onclick:()=>{
      let l=null;try{l=JSON.parse(localStorage.getItem(AU_ADJ_LAST)||'null')}catch(e){}if(!l)return auMsg('Nie ma jeszcze zapisanych ustawień z innego filmu.',true);
      auPush();AU.adj=Object.assign(auAdj0(),l);auAdjUI();auAdjSaved()}})));
}
function auAdjSaved(){auSave();try{localStorage.setItem(AU_ADJ_LAST,JSON.stringify(AU.adj))}catch(e){}}
