/* HISTORIA CEN: zapis pobrań (recSnap), plakietka stara→obecna (deltaBadge), wykres zmiany ceny, odświeżanie cen. */
// --- historia cen (zapisy przy każdym pobraniu ceny) i cena stara → obecna
const HK='cp_price_hist_v1',HKC='cp_price_hist_cm_v1';let PH={};try{PH=JSON.parse(localStorage.getItem(HK)||'{}')||{}}catch(e){}
const savePH=()=>{try{localStorage.setItem(psrc()==='cm'?HKC:HK,JSON.stringify(PH))}catch(e){}};
const pkey=x=>x.num+'|'+x.set,hkey=e=>e.slug+'|'+(e.ps||'def');
// cena „przy dodaniu”: e.p0 (zachowywana, gdy zmiana źródła cen nadpisuje e.price), a dla starszych wpisów — e.price
const basePrice=e=>e.p0!=null?e.p0:e.price;
// historia cen wpisu: najpierw jego wydanie, w razie braku — historia wydania domyślnego karty
const histOf=e=>{if(!e.slug)return null;let a=PH[hkey(e)];if(!(a&&a.length)){const d=PH[e.slug+'|def'];a=d&&d.length?d:null}
  const pm=e.ps?String(e.ps).split('|'):[],m=shHist(e.slug,pm.length>1?pm.slice(1).join('|'):'',pm[0]||'',e._eur!=null?e._eur:e.price,a);   // + historia z serwera (75-history-srv.js)
  return m&&m.length?m:null};
function recSnap(slug,l){numIdxAdd(slug,l);mkSet(slug,l);{const d=pickDefaultPrinting(l),k=d&&rarKey(d.rar);if(k)setRar(slug,k)}
  const now=Date.now(),put=(k,eur)=>{const a=PH[k]=PH[k]||[],last=a[a.length-1];if(!last||last[1]!==eur||now-last[0]>12*3600e3){a.push([now,eur]);if(a.length>120)a.splice(0,a.length-120)}};
  l.forEach(x=>put(slug+'|'+pkey(x),x.eur));const d=pickDefaultPrinting(l);if(d)put(slug+'|def',d.eur);
  D.entries.forEach(e=>{if(e.slug===slug&&e.ps&&!(PH[hkey(e)]&&PH[hkey(e)].length)){const y=pickForHist(l,e);if(y)put(hkey(e),y.eur)}});   // wpis z wydaniem, którego już nie ma na liście (np. „cena główna”) też dostaje historię
  savePH();
}
function deltaBadge(e){
  if(!e.slug)return null;
  const a=histOf(e),old=basePrice(e);
  if(!a){   // brak historii (np. cen jeszcze nie odświeżono) — zamiast pustego miejsca pokazujemy cenę przy dodaniu i podpowiedź
    return el('button',{class:'mini pdelta',type:'button',title:'Brak zapisanej ceny obecnej — kliknij „↻ Odśwież ceny kart” w tej zakładce.',text:money(old)+' → —',onclick:()=>openPriceChart(e)});
  }
  const cur=a[a.length-1][1],d=cur-old,pct=old?d/old*100:0;
  return el('button',{class:'mini pdelta '+(d>0.004?'pos':d<-0.004?'neg':''),type:'button',title:'Cena przy dodaniu → obecna. Kliknij, aby zobaczyć wykres.',text:money(old)+' → '+money(cur)+' ('+(d>=0?'+':'')+pct.toFixed(0)+'%)',onclick:()=>openPriceChart(e)});
}
async function refreshCard(c){delete prcCache[c.slug];delete pageCache[c.slug];await getPrices(c)}
$('drefr').onclick=async()=>{
  const items=[...new Set(D.entries.filter(e=>e.slug&&bySlug[e.slug]).map(e=>e.slug))].map(k=>bySlug[k]);
  if(!items.length){dMsg('Brak kart z ripperdeck.gg do odświeżenia.',true);return}
  let ok=0,i=0,done=0;if(psrc()==='cm'){dMsg('Pobieram dane Cardmarket…');await cmLiveStart(true)}dMsg('Odświeżam ceny… 0/'+items.length);
  const worker=async()=>{while(i<items.length){const c=items[i++];try{await refreshCard(c);ok++}catch(e){}done++;dMsg('Odświeżam ceny… '+done+'/'+items.length)}};
  await Promise.all([worker(),worker(),worker()]);
  dMsg('Odświeżono ceny: '+ok+' z '+items.length+' kart.',ok<items.length);renderD();
};
function openPriceChart(e){
  const c=bySlug[e.slug],ov=el('div',{class:'artov'}),box=el('div',{class:'artbox',style:'max-width:580px'}),cv=el('canvas',{height:'230',style:'width:100%;display:block'}),msg=el('div',{class:'msg'});
  const onKey=k=>{if(k.key==='Escape')close()};function close(){document.removeEventListener('keydown',onKey);ov.remove()}
  const draw=()=>{
    const t0=e.ts||Date.now(),b0=basePrice(e),pts=[[t0,b0],...(histOf(e)||[]).filter(p=>p[0]>t0&&!(p[1]===b0&&p[0]<t0+60e3))];
    const W=cv.clientWidth||520,H=230,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,H);
    if(pts.length<2){msg.className='msg';msg.textContent='Za mało danych — kliknij „Odśwież”. Wykres rośnie z każdym odświeżeniem cen.';x.fillStyle='rgba(243,236,208,.6)';x.font='14px Rajdhani,sans-serif';x.fillText('start: '+money(b0)+' ('+new Date(t0).toLocaleDateString('pl-PL')+')',10,24);return}
    const first=pts[0][1],last=pts[pts.length-1][1],col=last>=first?'#39ff6a':'#ff3c5a',ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.15||Math.max(.01,hi*.1),mn=lo-pad,mx=hi+pad,tmin=pts[0][0],tmax=pts[pts.length-1][0]||tmin+1,L=48,R=14,T=14,B=26;
    const X=t=>L+(W-L-R)*(t-tmin)/((tmax-tmin)||1),Y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));
    x.font='13px Rajdhani,sans-serif';x.fillStyle='rgba(243,236,208,.7)';x.textAlign='right';[mn+pad*.4,(mn+mx)/2,mx-pad*.4].forEach(v=>x.fillText(money(v),L-5,Y(v)+4));x.textAlign='left';
    x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1])));x.stroke();
    x.fillStyle=col;pts.forEach(p=>{x.beginPath();x.arc(X(p[0]),Y(p[1]),3,0,7);x.fill()});
    x.fillStyle='rgba(243,236,208,.7)';x.fillText(new Date(tmin).toLocaleDateString('pl-PL'),L,H-8);x.textAlign='right';x.fillText(new Date(tmax).toLocaleDateString('pl-PL'),W-R,H-8);x.textAlign='left';
    const d=last-first;msg.className='msg';msg.innerHTML='';msg.append('stara '+money(first)+' → obecna ',el('b',{class:d>=0?'pos':'neg',text:money(last)+' ('+(d>=0?'+':'')+(first?d/first*100:0).toFixed(1)+'%)'}));
  };
  box.append(el('h3',{text:e.name+' — zmiana ceny'}),cv,msg,el('div',{class:'btns'},
    el('button',{type:'button',text:'↻ Odśwież',onclick:async()=>{if(!c)return;msg.textContent='Pobieram aktualną cenę…';try{await refreshCard(c);renderD();draw()}catch(er){msg.className='msg err';msg.textContent='Nie udało się pobrać ceny ('+(er.message||er)+').'}}}),
    el('button',{type:'button',text:'Zamknij',onclick:close})));
  ov.append(box);ov.onmousedown=k=>{if(k.target===ov)close()};document.addEventListener('keydown',onKey);document.body.append(ov);draw();
}
