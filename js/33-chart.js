/* WYKRES BILANSU (zakładka Dane): rysowanie, przybliżanie (CTRL + kółko myszy / szczypanie), przesuwanie, wybór punktu i panel szczegółów.
   Punkty pochodzą wyłącznie z D.entries: paczka obniża saldo o swój koszt, karta podnosi je o swoją cenę - przyczyn zmian nie wymyślamy. */
const CHT={N:0,v0:0,v1:0,sel:null,S:[],meta:[],geo:null};   // sel = {key,m}; klucz: 'start' | 'p<paczka>' | 'e<id wpisu>'
const chZoomed=()=>CHT.N>1&&(CHT.v1-CHT.v0)<CHT.N-1-1e-6;
function chBuild(){
  const RT=rate(),g={};D.entries.forEach(e=>(g[e.pack]=g[e.pack]||[]).push(e));
  const ord=packsOpenOrder(),ids=Object.keys(g).map(Number).sort((a,b)=>{const i=ord.indexOf(a),j=ord.indexOf(b);return (i<0?1e9:i)-(j<0?1e9:j)||a-b}),marks=[]   /* 1.0217: kolejność otwierania (boxy wg spisu) */,meta=[{t:'start',key:'start'}];
  const build=m=>{let v=0;const pts=[[0,0]];ids.forEach(p=>{v-=pcost(p);if(m==='a'){marks.push([pts.length,p]);meta.push({t:'pack',key:'p'+p,p})}pts.push([pts.length,v]);
    g[p].forEach(e=>{v+=chPrice(e,m)*RT;if(m==='a')meta.push({t:'card',key:'e'+e.id,e,p});pts.push([pts.length,v])})});return pts};
  const a=build('a'),r=build('r');
  return{RT,marks,meta,all:[{m:'r',pts:r,lw:2,dash:[6,4],al:.95},{m:'a',pts:a,lw:2.8,dash:[],al:1}]};
}
function chPrice(e,m){if(m==='a')return basePrice(e);const h=histOf(e);return h&&h.length?h[h.length-1][1]:e.price}
function drawChart(){
  const cv=$('dchart'),W=cv.clientWidth||600,H=240,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;
  const x=cv.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,H);
  const A=$('chA').checked,R=$('chR').checked,B0=chBuild(),RT=B0.RT,marks=B0.marks;
  const series=B0.all.filter(S=>S.m==='a'?A:R);CHT.S=B0.all;CHT.meta=B0.meta;CHT.geo=null;
  const rb=$('chreset');
  x.font='13px Rajdhani,sans-serif';x.fillStyle='#f3ecd0';x.fillText(W<560?'Bilans sesji (zł)':'Bilans sesji (zł): paczka spada o swój koszt, każda karta podnosi o swoją cenę'+(A&&R?' · ciągła: z dodania, przerywana: po odświeżeniu':R?' · ceny po odświeżeniu':''),10,16);
  if(!series.length||D.entries.length<1){x.globalAlpha=.6;x.fillText(series.length?'Dodaj karty, aby zobaczyć wykres.':'Zaznacz, które ceny pokazać na wykresie.',10,40);CHT.sel=null;CHT.N=0;chClosePanel();if(rb)rb.style.display='none';return}
  const N=series[0].pts.length;
  if(CHT.N!==N){CHT.N=N;CHT.v0=0;CHT.v1=N-1;CHT.sel=CHT.sel&&CHT.meta.some(m=>m.key===CHT.sel.key)?CHT.sel:null}
  const zoomed=chZoomed();if(rb)rb.style.display=zoomed?'':'none';cv.style.cursor=zoomed?'grab':'pointer';
  const {v0,v1}=CHT,i0=Math.max(0,Math.floor(v0)),i1=Math.min(N-1,Math.ceil(v1));
  const ys=series.flatMap(S=>S.pts.slice(i0,i1+1).map(p=>p[1]));if(!zoomed)ys.push(0);
  const lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.12||1,mn=lo-pad,mx=hi+pad,L=44,Rr=14,T=26,B=24;
  const X=i=>L+(W-L-Rr)*(i-v0)/((v1-v0)||1),Y=val=>T+(H-T-B)*(1-(val-mn)/(mx-mn));
  CHT.geo={W,H,L,Rr,T,B,X,Y};
  x.save();x.beginPath();x.rect(L-1,T-2,W-L-Rr+2,H-T-B+4);x.clip();
  if(mn<=0&&mx>=0){x.strokeStyle='rgba(252,238,10,.35)';x.setLineDash([5,4]);x.beginPath();x.moveTo(L,Y(0));x.lineTo(W-Rr,Y(0));x.stroke();x.setLineDash([])}
  x.restore();
  x.fillStyle='rgba(243,236,208,.7)';x.textAlign='right';(zoomed?[mn+pad*.3,(mn+mx)/2,mx-pad*.3]:[mn+pad*.3,0,mx-pad*.3]).forEach(t=>x.fillText(t.toFixed(0),L-5,Y(t)+4));x.textAlign='left';
  marks.forEach(([i,p])=>{const px=X(i);if(px<L-1||px>W-Rr+1)return;x.strokeStyle='rgba(252,238,10,.15)';x.beginPath();x.moveTo(px,T);x.lineTo(px,H-B);x.stroke();x.fillStyle='rgba(252,238,10,.8)';x.fillText(plabel(p).replace('PACZKA ','P').replace('BOX TOPPER ','T'),px+3,H-8)});
  x.save();x.beginPath();x.rect(L-1,0,W-L-Rr+2,H);x.clip();
  for(const S of series){
    const seg=(x0,y0,x1,y1,c)=>{x.globalAlpha=S.al;x.strokeStyle=c;x.lineWidth=S.lw;x.setLineDash(S.dash);x.beginPath();x.moveTo(X(x0),Y(y0));x.lineTo(X(x1),Y(y1));x.stroke();x.setLineDash([]);x.globalAlpha=1};
    for(let i=Math.max(1,i0);i<=i1;i++){const[a,ya]=S.pts[i-1],[b,yb]=S.pts[i];
      if((ya<0&&yb>0)||(ya>0&&yb<0)){const t=-ya/(yb-ya),xm=a+(b-a)*t;seg(a,ya,xm,0,ya<0?'#ff3c5a':'#39ff6a');seg(xm,0,b,yb,yb<0?'#ff3c5a':'#39ff6a')}
      else seg(a,ya,b,yb,(ya+yb)/2<0?'#ff3c5a':'#39ff6a')}
    if((W-L-Rr)/((v1-v0)||1)>=9){x.fillStyle=S.m==='r'?'rgba(243,236,208,.6)':'#f3ecd0';for(let i=i0;i<=i1;i++){x.beginPath();x.arc(X(i),Y(S.pts[i][1]),2.4,0,7);x.fill()}}   // przy dużym przybliżeniu widać każdy punkt
  }
  // najechany punkt (dymek) - małe kółko
  if(CHT.hov!=null&&CHT.hov<N){const S=series[series.length-1],px=X(CHT.hov),py=Y(S.pts[CHT.hov][1]);x.fillStyle='rgba(252,238,10,.9)';x.beginPath();x.arc(px,py,4,0,7);x.fill()}
  // wybrany punkt: pionowa prowadnica + kółko na dokładnym punkcie (CHT.ani = pozycja w trakcie przejścia między punktami)
  const si=CHT.sel?CHT.meta.findIndex(m=>m.key===CHT.sel.key):-1;
  if(si>=0){const S=series.find(q=>q.m===CHT.sel.m)||series[series.length-1],sp=CHT.ani!=null?CHT.ani:si,s0=Math.floor(sp),s1=Math.min(N-1,s0+1),px=X(sp),py=Y(S.pts[s0][1]+(S.pts[s1][1]-S.pts[s0][1])*(sp-s0));
    x.strokeStyle='rgba(252,238,10,.55)';x.lineWidth=1;x.setLineDash([3,3]);x.beginPath();x.moveTo(px,T);x.lineTo(px,H-B);x.stroke();x.setLineDash([]);
    x.fillStyle='rgba(10,2,4,.85)';x.strokeStyle='#fcee0a';x.lineWidth=2.5;x.beginPath();x.arc(px,py,7,0,7);x.fill();x.stroke();x.fillStyle='#fcee0a';x.beginPath();x.arc(px,py,2.5,0,7);x.fill()}
  x.restore();
  let ly=T-6;x.textAlign='right';x.font='700 16px Rajdhani,sans-serif';
  series.slice().reverse().forEach((S_,k)=>{const last=S_.pts[S_.pts.length-1][1];x.fillStyle=last<0?'#ff3c5a':'#39ff6a';x.fillText((S_.m==='r'&&A?'po odśw.: ':'')+(last>=0?'+':'')+last.toFixed(2)+' zł',W-Rr-(k?170:0),ly)});x.textAlign='left';
  if(!CHT.sel||si<0)chClosePanel();
}
// ---- przybliżanie i przesuwanie (zakres widoczny = indeksy punktów v0…v1)
function chSetView(v0,v1){const M=CHT.N-1,r=Math.min(M,Math.max(Math.min(4,M),v1-v0));v0=Math.max(0,Math.min(M-r,v0));CHT.v0=v0;CHT.v1=v0+r}
function chZoom(f,px){const g=CHT.geo;if(!g||CHT.N<2)return;const pw=g.W-g.L-g.Rr,r=CHT.v1-CHT.v0,fx=CHT.v0+Math.max(0,Math.min(1,(px-g.L)/pw))*r,nr=Math.min(CHT.N-1,Math.max(Math.min(4,CHT.N-1),r*f)),k=(fx-CHT.v0)/r;chSetView(fx-k*nr,fx-k*nr+nr);drawChart()}
function chReset(){CHT.v0=0;CHT.v1=Math.max(0,CHT.N-1);drawChart()}
// ---- wybór punktu: najbliższy indeks w poziomie (kliknięcie linii albo osi X), seria najbliższa w pionie
function chPick(px,py){
  const g=CHT.geo;if(!g||px<g.L-8||px>g.W-g.Rr+8||py<g.T-6)return;
  const i=Math.max(0,Math.min(CHT.N-1,Math.round(CHT.v0+(px-g.L)/(g.W-g.L-g.Rr)*(CHT.v1-CHT.v0)))),vis=CHT.S.filter(S=>S.m==='a'?$('chA').checked:$('chR').checked);
  let best=vis[vis.length-1],bd=1e9;vis.forEach(S=>{const d=Math.abs(g.Y(S.pts[i][1])-py);if(d<bd){bd=d;best=S}});
  cancelAnimationFrame(CHT.raf);CHT.ani=null;CHT.sel={key:CHT.meta[i].key,m:best.m};drawChart();chShowPanel(i,best.m);
}
// przejście do sąsiedniego punktu: kółko przesuwa się po linii wykresu
function chStep(d){
  const i0=CHT.sel?CHT.meta.findIndex(m=>m.key===CHT.sel.key):-1,i1=i0+d;if(i0<0||i1<0||i1>=CHT.N)return;
  const m=CHT.sel.m,from=CHT.ani!=null?CHT.ani:i0,t0=performance.now();CHT.sel={key:CHT.meta[i1].key,m};
  if(i1<CHT.v0||i1>CHT.v1){const r=CHT.v1-CHT.v0;chSetView(i1-r/2,i1+r/2)}
  chShowPanel(i1,m,d);cancelAnimationFrame(CHT.raf);
  const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/320)),e=1-Math.pow(1-k,3);CHT.ani=k<1?from+(i1-from)*e:null;drawChart();if(k<1)CHT.raf=requestAnimationFrame(f)};CHT.raf=requestAnimationFrame(f);
}
// dymek po najechaniu: krótki podgląd, co zmieniło saldo
function chTip(i,px,py){
  let t=document.getElementById('chtip');const was=CHT.hov;CHT.hov=i;
  if(i==null){if(t)t.remove();if(was!=null)drawChart();return}
  const vis=CHT.S.filter(S=>S.m==='a'?$('chA').checked:$('chR').checked),S=vis[vis.length-1];if(!S||!S.pts[i])return;
  if(!t){t=el('div',{id:'chtip',class:'chtip'});$('dchart').parentElement.append(t)}
  if(was!==i){const mt=CHT.meta[i],v=S.pts[i][1],d=i?v-S.pts[i-1][1]:0,c=mt.e&&cardOf(mt.e),z=q=>(q>=0?'+':'-')+Math.abs(q).toFixed(2)+' zł';
    t.textContent='';t.append(el('b',{text:mt.t==='start'?'Początek sesji':mt.t==='pack'?plabel(mt.p):c?c.name:mt.e.name}),el('span',{class:d<0?'neg':'pos',text:i?z(d):''}),el('small',{text:'saldo '+z(v)}));drawChart()}
  const cv=$('dchart'),w=t.offsetWidth,x=cv.offsetLeft+px;t.style.left=Math.max(4,Math.min(cv.offsetLeft+cv.clientWidth-w-4,x-w/2))+'px';t.style.top=(cv.offsetTop+Math.max(0,py-t.offsetHeight-16))+'px';
}
function chClosePanel(){const o=document.getElementById('chpanel');if(o)o.remove()}
function chShowPanel(i,m,dir){
  chClosePanel();chTip(null);const S=CHT.S.find(q=>q.m===m),mt=CHT.meta[i],val=S.pts[i][1],d=i?val-S.pts[i-1][1]:null,RT=rate(),both=$('chA').checked&&$('chR').checked;
  const zl=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2)+' zł',col=v=>v<0?'#ff3c5a':'#39ff6a';
  const ln=(k,...v)=>el('div',{class:'ln'},el('span',{class:'k',text:k}),el('span',{class:'v'},...v));
  const lines=[ln('punkt','#'+(i+1)+' z '+CHT.N+(both?(m==='a'?' · ceny z dodania':' · ceny po odświeżeniu'):'')),
    ln('wartość',el('b',{text:zl(val),style:'color:'+col(val)}),' (saldo sesji)'),
    d==null?ln('zmiana','-  początek wykresu'):ln('zmiana',el('b',{text:zl(d),style:'color:'+col(d)}))];
  let card=null;
  if(mt.t==='start')lines.push(ln('przyczyna','początek sesji, saldo 0 zł'));
  else if(mt.t==='pack')lines.push(ln('przyczyna',(ptype(mt.p)==='topper'?'otwarcie Box Toppera: ':'otwarcie paczki: ')+plabel(mt.p)+' · koszt '+pcost(mt.p).toFixed(2)+' zł'));
  else{
    const e=mt.e,c=cardOf(e),eur=chPrice(e,m),rk=e.rar||RAR[e.slug],rl=rk&&RARS.find(r=>r[0]===rk);
    lines.push(ln('przyczyna','zdobycie karty w '+plabel(e.pack)));
    lines.push(ln('karta',el('b',{text:c?c.name:e.name})));
    lines.push(ln('cena',money(eur)+' ≈ '+(eur*RT).toFixed(2)+' zł'+(m==='r'&&Math.abs(eur-basePrice(e))>=.005?' (przy dodaniu '+money(basePrice(e))+')':'')));
    if(rl)lines.push(ln('rzadkość',rarIcon(rk),rl[1]));
    const pm=e.ps&&String(e.ps).split('|');if(pm&&pm[1])lines.push(ln('wydanie',(typeof bestShort==='function'?bestShort(pm[1]):pm[1])+(pm[0]?' · #'+pm[0]:'')));
    card=thumb(c||{name:e.name},{fetch:true,eid:e.id});card.classList.add('chpth');
  }
  const nav=d=>{const b=el('button',{type:'button',class:'chnav '+(d<0?'l':'r'),title:d<0?'Poprzednia pozycja':'Następna pozycja','aria-label':d<0?'Poprzednia pozycja':'Następna pozycja',text:d<0?'‹':'›',onclick:()=>chStep(d)});b.disabled=d<0?i<1:i>=CHT.N-1;return b};
  const pn=el('div',{id:'chpanel',class:'chpanel'+(dir?' stp':'')},el('button',{type:'button',class:'chpx',title:'Zamknij panel','aria-label':'Zamknij panel',text:'✕',onclick:()=>{CHT.sel=null;drawChart()}}),nav(-1),el('div',{class:'chpin'+(dir?(dir>0?' inr':' inl'):'')},card,el('div',{class:'chpl'},...lines)),nav(1));
  $('dchart').after(pn);
  const L=pn.querySelectorAll('.ln');L.forEach((n,k)=>setTimeout(()=>n.classList.add('show'),dir?0:300+k*70));   // linie pojawiają się po kolei, jak w ściągawce rarity
}
(()=>{
  const cv=$('dchart'),P=new Map();let drag=null,pinch=null;cv.style.touchAction='pan-y';
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('wheel',e=>{if(!CHT.geo||!(e.ctrlKey||e.metaKey))return;e.preventDefault();chZoom(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.002),pos(e)[0])},{passive:false});
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;P.set(e.pointerId,pos(e));try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(P.size===1){const[px,py]=pos(e);drag={x:px,y:py,moved:false,v0:CHT.v0}}
    else if(P.size===2){drag=null;const[a,b]=[...P.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1}}});
  cv.addEventListener('pointerleave',()=>chTip(null));
  cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)){const g=CHT.geo;if(e.pointerType!=='mouse'||!g)return;const[px,py]=pos(e);if(px<g.L-8||px>g.W-g.Rr+8)return chTip(null);return chTip(Math.max(0,Math.min(CHT.N-1,Math.round(CHT.v0+(px-g.L)/(g.W-g.L-g.Rr)*(CHT.v1-CHT.v0)))),px,py)}P.set(e.pointerId,pos(e));
    if(P.size===2&&pinch){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;chZoom(pinch.d/d,(a[0]+b[0])/2);pinch.d=d}
    else if(drag){const[px,py]=pos(e);if(Math.abs(px-drag.x)>6||Math.abs(py-drag.y)>6)drag.moved=true;
      if(drag.moved&&chZoomed()&&CHT.geo){const per=(CHT.v1-CHT.v0)/(CHT.geo.W-CHT.geo.L-CHT.geo.Rr),r=CHT.v1-CHT.v0;chSetView(drag.v0+(drag.x-px)*per,drag.v0+(drag.x-px)*per+r);drawChart()}}});
  const end=e=>{if(!P.has(e.pointerId))return;if(e.type==='pointerup'&&drag&&!drag.moved&&P.size===1){const[px,py]=pos(e);chPick(px,py)}
    P.delete(e.pointerId);if(P.size<2)pinch=null;if(P.size===0)drag=null;else if(P.size===1){drag=null}};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('dblclick',()=>{if(chZoomed())chReset()});
  $('chreset').onclick=chReset;
  // 2.42: strzałki klawiatury przechodzą między punktami, Esc zamyka panel
  document.addEventListener('keydown',e=>{if(!CHT.sel||!document.getElementById('chpanel')||!cv.offsetParent||document.querySelector('.artov')||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();chStep(e.key==='ArrowLeft'?-1:1)}else if(e.key==='Escape'){CHT.sel=null;drawChart()}});
  // wykres narysowany, gdy zakładka była ukryta, miał szerokość awaryjną (600) - przerysuj, gdy zrobi się widoczny / zmieni szerokość
  if('ResizeObserver'in window)new ResizeObserver(()=>{if(cv.clientWidth&&(!CHT.geo||Math.abs(cv.clientWidth-CHT.geo.W)>1)){try{drawChart()}catch(e){}}}).observe(cv);
})();
