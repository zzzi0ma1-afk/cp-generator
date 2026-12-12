/* Automatyzacja: ikony z zakładki Ikony na filmie (kafelki w zakładce „Edycja” razem z intro).
   Ikona = kafelek k:'icon' na osobnym pasku osi (auLane 'i'), z ic {type,col,lab} i pos {x,y (środek, 0..1), s (szerokość/kadr), r (stopnie)}.
   Rysowana przez renderIcon z 13-scene-icons.js (animacja wejścia i wyjścia liczona od początku kafelka); globalne K wraca po każdym rysowaniu. */
const AU_ICONS=[['warn','Ostrzeżenie (!)'],['arrow','Strzałka w dół'],['star','Gwiazda'],['hit','HIT!'],['heart','Serce'],['coin','Moneta € / $'],['coin2','Moneta €$']];
const auIcName=t=>(AU_ICONS.find(q=>q[0]===t)||[0,'Ikona'])[1];
AU.ctab='cards';
function auIcRender(ic,t,D,clean){const k0=K;K={type:ic.type,d:Math.max(.5,D),total:Math.max(.5,D),col:ic.col||'yellow',lab:(ic.lab||'').trim(),bgm:'transparent'};try{renderIcon(t,clean)}finally{K=k0}}
const AU_ICT={};
function auIcThumb(type,col){const k=type+'|'+col;if(AU_ICT[k])return AU_ICT[k];
  auIcRender({type,col},0,3,true);const c=mkc(96,96);c.getContext('2d').drawImage(cv4,0,0,96,96);return AU_ICT[k]=c.toDataURL()}
function auIcActive(T){const P=AU.P;return P?P.sp.filter(x=>x.c.k==='icon'&&T>=x.o0&&T<x.o1):[]}
function auIconsDraw(x,W,H,T){
  for(const sp of auIcActive(T)){const c=sp.c,p=c.pos,sz=W*p.s;auIcRender(c.ic,T-sp.o0,sp.o1-sp.o0,false);
    x.save();x.translate(p.x*W,p.y*H);x.rotate((p.r||0)*Math.PI/180);x.imageSmoothingEnabled=true;x.drawImage(cv4,-sz/2,-sz/2,sz,sz);x.restore()}
}
function auIconAt(px,py){   // ikona pod kursorem (najwyższa), z uwzględnieniem obrotu
  const W=auc.width,H=auc.height,l=auIcActive(AU.T);
  for(let i=l.length-1;i>=0;i--){const p=l[i].c.pos,a=-(p.r||0)*Math.PI/180,dx=px-p.x*W,dy=py-p.y*H,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a),h=W*p.s*.42;
    if(Math.abs(lx)<=h&&Math.abs(ly)<=h)return l[i].c}
  return null}
function auIconMenu(c,p){
  const ic=c.ic,pos=c.pos;p.append(el('h4',{text:'Ikona · '+auIcName(ic.type)}));
  const sel=(lab,opts,v,set)=>{const s=el('select',null,...opts.map(([k,n])=>el('option',{value:k,text:n})));s.value=v;s.onfocus=()=>auPush();s.onchange=()=>{set(s.value);auChanged()};return el('label',{class:'aurow'},el('span',{text:lab}),s)};
  const sl=(lab,mn,mx,v,fmt,set)=>{const r=el('input',{type:'range',class:'sl',min:String(mn),max:String(mx),step:'1',value:String(v)}),o=el('span',{class:'auadv',text:fmt(v)});
    r.addEventListener('pointerdown',()=>auPush());r.addEventListener('input',()=>{set(+r.value);o.textContent=fmt(+r.value)});r.addEventListener('change',()=>auSave());
    r.addEventListener('dblclick',()=>{});return[el('label',{class:'auadr'},el('span',{text:lab}),r,o),r,o]};
  const lb=el('input',{type:'text',value:ic.lab||'',placeholder:'np. UWAGA',maxlength:'24'});lb.onfocus=()=>auPush();lb.onchange=()=>{ic.lab=lb.value;auChanged()};
  const[sz]=sl('Rozmiar',4,120,Math.round(pos.s*100),v=>v+'%',v=>pos.s=v/100),[ro,rr,ro2]=sl('Obrót',-180,180,Math.round(pos.r||0),v=>v+'°',v=>pos.r=v);
  p.append(sel('Ikona',AU_ICONS,ic.type,v=>ic.type=v),sel('Kolor',[['yellow','Żółty'],['red','Czerwony'],['cyan','Cyjan']],ic.col||'yellow',v=>ic.col=v),
    el('label',{class:'aurow'},el('span',{text:'Podpis'}),lb),sz,ro,
    el('div',{class:'export'},el('button',{type:'button',class:'mini',text:'Bez obrotu',onclick:()=>{auPush();pos.r=0;rr.value='0';ro2.textContent='0°';auSave()}}),
      el('button',{type:'button',class:'mini',text:'Na środek',onclick:()=>{auPush();pos.x=.5;pos.y=.5;auSave()}})),
    el('p',{class:'hint',text:'Na podglądzie: przeciągnij ikonę myszką (Shift - przyciąganie do linii), kółko myszy zmienia rozmiar, Shift + kółko obraca.'}));
  p.append(auB(c.snd==='cus'?'🎵 Zmień dźwięk ikony':'🎵 Dodaj dźwięk do ikony',()=>auCustomSnd(c)));
  if(c.snd==='cus'){const v0=Math.round(auVolOf(c)*100),r=el('input',{type:'range',class:'sl',min:'0',max:'100',step:'1',value:String(v0)}),o=el('span',{class:'auadv',text:v0+'%'});
    r.addEventListener('pointerdown',()=>auPush());r.addEventListener('input',()=>{c.vol=+r.value;o.textContent=r.value+'%';auSave()});r.addEventListener('change',()=>auPlaySnd(auSndKey(c),+r.value/100,true));
    p.append(el('label',{class:'auadr'},el('span',{text:'Głośność'}),r,o),auB('🔇 Usuń dźwięk ikony',()=>{auPush();c.snd='none';auChanged()}))}
  p.append(auB('✕ Zdejmij z osi',()=>{auPush();AU.cards=AU.cards.filter(q=>q!==c);auChanged()},'danger'));
}
document.querySelectorAll('#autabs button').forEach(b=>b.onclick=()=>{AU.ctab=b.dataset.aut;auCards()});
