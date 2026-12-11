/* SKANER (zdjęcia i kamera): OCR (Tesseract.js), dopasowanie nazw, odczyt numeru z rogu, lista wyników renderScan, dodawanie do paczki. */
/* ---------- SKANER KART ---------- */
// TODO (do poprawy później): przy nagraniach H.264 z drugiego telefonu skaner łapie wszystkie karty, ale czasem liczy powtórki
// albo zalicza rozmazaną klatkę - na razie usuwane ręcznie. Pomysł: porównywać z poprzednią kartą i odrzucać klatki o niskiej ostrości.
const NK='cp_numidx_v1';let NUM={};try{NUM=JSON.parse(localStorage.getItem(NK)||'{}')||{}}catch(e){}
const saveNum=()=>{try{localStorage.setItem(NK,JSON.stringify(NUM))}catch(e){}};
function numIdxAdd(slug,l){let ch=false;for(const x of l||[]){if(!/Welcome to Night City/.test(x.set||''))continue;const k=String(x.num||'').replace(/^[^\d]*/,'').replace(/[a-z]+$/i,'');if(/^\d{3}$/.test(k)&&!NUM[k]){NUM[k]=slug;ch=true}}if(ch)saveNum()}
function numFromFiles(){let ch=false;const add=(sl,f)=>{const m=typeof f==='string'&&f.match(/-(\d{3})-/);if(m&&!NUM[m[1]]){NUM[m[1]]=sl;ch=true}};Object.entries(ARTS).forEach(([a,b])=>add(a,b));Object.entries(artCache).forEach(([a,b])=>add(a,b));if(ch)saveNum()}
function lev(a,b){const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[n]}
const simil=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length);
function scoreName(toks,c){let tot=0,got=0;for(const n of c.n.split(' ')){if(n.length<2)continue;tot+=n.length;let best=0;for(const t of toks){const sm=simil(n,t);if(sm>best)best=sm}if(best>=.75)got+=n.length*best}return tot?got/tot:0}
function analyzeOCR(data,W,H,num,video){
  const words=(data.words||[]).filter(w=>w.text&&w.text.trim()&&(w.confidence==null||w.confidence>25));
  const toks=[...new Set(words.flatMap(w=>normS(w.text).split(' ')).filter(t=>t.length>=2))];
  const scored=DB.map(c=>({c,s:scoreName(toks,c)})).sort((a,b)=>b.s-a.s),top=scored[0];
  const alts=scored.filter(x=>x.s>=.35).slice(0,3).map(x=>x.c);let card=null,conf=0,how='';
  if(top&&top.s>=.75){card=top.c;conf=top.s;how='nazwa'}
  const numCard=num&&NUM[num]&&bySlug[NUM[num]]||null;
  if(numCard){
    if(card===numCard){conf=Math.min(1,conf+.25);how='nazwa + numer '+num}
    else if(!card&&!video){if(top&&top.s>=.45&&alts.includes(numCard)){card=numCard;conf=Math.max(.8,top.s);how='numer '+num+' + nazwa (częściowo)'}else{card=numCard;conf=.6;how='numer '+num+' (sprawdź: nazwa nieodczytana)'}}
    else if(card&&!alts.includes(numCard))alts.push(numCard);
  }
  return{card,conf,how,alts,cand:scored.filter(x=>x.s>=.35).slice(0,3),top:top?top.s:0,num:num||'',raw:(data.text||words.map(w=>w.text).join(' ')).replace(/\s+/g,' ').trim().slice(0,120)};
}
let tessP=null,tessW=null;
function loadTess(){if(window.Tesseract)return Promise.resolve(window.Tesseract);if(tessP)return tessP;
  return tessP=new Promise((res,rej)=>{const t=document.createElement('script');t.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';t.onload=()=>res(window.Tesseract);t.onerror=()=>{tessP=null;rej(new Error('Nie udało się pobrać biblioteki do odczytu tekstu (potrzebny internet).'))};document.head.append(t)})}
async function tw(){if(!tessW){const T=await loadTess();tessW=await T.createWorker('eng');await tessW.setParameters({tessedit_pageseg_mode:'11',preserve_interword_spaces:'1'})}return tessW}
async function ocrCanvas(cv){return (await (await tw()).recognize(cv)).data}
function convexHull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(const p of P.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  return lo.slice(0,-1).concat(up.slice(0,-1))}
// numer karty: żółta etykieta w lewym dolnym rogu, cyfry są obrócone o ok. 45° - wycinamy, prostujemy i czytamy same cyfry
async function readNumber(cc){
  const W=cc.width,H=cc.height,x0=Math.round(W*.062),y0=Math.round(H*.855),w=Math.round(W*.088),h=Math.round(H*.1);
  if(w<18||h<18)return null;
  const d=cc.getContext('2d').getImageData(x0,y0,w,h).data,pts=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];if(r>170&&g>150&&b<130&&(r+g)/2-b>70)pts.push([x,y])}
  if(pts.length<40)return null;
  const hull=convexHull(pts),tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tx=tmp.getContext('2d');
  try{tx.filter='grayscale(1)'}catch(e){}tx.drawImage(cc,x0,y0,w,h,0,0,w,h);tx.filter='none';
  const g2=document.createElement('canvas');g2.width=w;g2.height=h;const gx=g2.getContext('2d');gx.fillStyle='#fff';gx.fillRect(0,0,w,h);
  gx.save();gx.beginPath();hull.forEach((p,i)=>i?gx.lineTo(p[0],p[1]):gx.moveTo(p[0],p[1]));gx.closePath();gx.clip();gx.drawImage(tmp,0,0);gx.restore();
  const W2=await tw();await W2.setParameters({tessedit_char_whitelist:'0123456789',tessedit_pageseg_mode:'7'});
  const votes={};
  for(const ang of[40,45,50,55]){
    const rad=ang*Math.PI/180,S=4,nw=Math.ceil((w*Math.abs(Math.cos(rad))+h*Math.abs(Math.sin(rad)))*S)+60,nh=Math.ceil((w*Math.abs(Math.sin(rad))+h*Math.abs(Math.cos(rad)))*S)+60;
    const rc=document.createElement('canvas');rc.width=nw;rc.height=nh;const rx=rc.getContext('2d');rx.fillStyle='#fff';rx.fillRect(0,0,nw,nh);
    rx.translate(nw/2,nh/2);rx.rotate(-rad);rx.scale(S,S);rx.drawImage(g2,-w/2,-h/2);
    const id=rx.getImageData(0,0,nw,nh),dd=id.data;for(let i=0;i<dd.length;i+=4){const v=dd[i]<100?0:255;dd[i]=dd[i+1]=dd[i+2]=v;dd[i+3]=255}rx.putImageData(id,0,0);
    const t=((await W2.recognize(rc)).data.text||'').replace(/\D/g,'');if(/^\d{3}$/.test(t))votes[t]=(votes[t]||0)+1;
  }
  await W2.setParameters({tessedit_char_whitelist:'',tessedit_pageseg_mode:'11'});
  const best=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];return best?best[0]:null;
}
const SCN={id:0,items:[],cam:null,stop:false,busy:false};
const skmsg=(t,err)=>{const e=$('skmsg');e.textContent=t||'';e.style.color=err?'#ff5a7e':''};
async function scanSource(src,label,video){
  const W0=src.videoWidth||src.naturalWidth||src.width,H0=src.videoHeight||src.naturalHeight||src.height,k=Math.min(1,1400/Math.max(W0,H0));
  const cc=document.createElement('canvas');cc.width=Math.round(W0*k);cc.height=Math.round(H0*k);const cx=cc.getContext('2d',{willReadFrequently:true});cx.drawImage(src,0,0,cc.width,cc.height);
  const gr=document.createElement('canvas');gr.width=cc.width;gr.height=cc.height;const gx=gr.getContext('2d');try{gx.filter='grayscale(1) contrast(1.35)'}catch(e){}gx.drawImage(cc,0,0);gx.filter='none';
  const br=document.createElement('canvas');br.width=cc.width;br.height=cc.height;const bx=br.getContext('2d');bx.drawImage(cc,0,0);
  const id=bx.getImageData(0,0,br.width,br.height),dd=id.data;for(let i=0;i<dd.length;i+=4){const v=.299*dd[i]+.587*dd[i+1]+.114*dd[i+2]>205?0:255;dd[i]=dd[i+1]=dd[i+2]=v}bx.putImageData(id,0,0);   // biały tekst nazwy -> czarny na białym
  const d1=await ocrCanvas(gr),d2=await ocrCanvas(br),data={words:(d1.words||[]).concat(d2.words||[]),text:(d1.text||'')+' '+(d2.text||'')};
  let r=analyzeOCR(data,cc.width,cc.height,null,video);
  if(r.top<.95){let num=null;try{num=await readNumber(cc)}catch(e){}if(num)r=analyzeOCR(data,cc.width,cc.height,num,video)}
  const th=document.createElement('canvas');th.width=200;th.height=Math.max(1,Math.round(200*H0/W0));th.getContext('2d').drawImage(src,0,0,th.width,th.height);
  return Object.assign({id:++SCN.id,thumb:th.toDataURL('image/jpeg',.7),label},r);
}
function findCardByText(t){const n=normS(t);if(!n)return null;if(byNorm[n])return byNorm[n];const h=DB.find(c=>c.s&&c.s.includes(n));if(h)return h;const sc=DB.map(c=>({c,s:scoreName(n.split(' '),c)})).sort((a,b)=>b.s-a.s)[0];return sc&&sc.s>=.7?sc.c:null}
function renderScan(){
  const L=$('sklist'),dl=$('sknames');L.textContent='';
  if(dl.childElementCount!==DB.length){dl.textContent='';DB.forEach(c=>dl.append(el('option',{value:c.name})))}
  SCN.items.forEach((it,i)=>{
    const inp=el('input',{type:'text',list:'sknames',placeholder:'wpisz lub wybierz kartę',value:it.card?it.card.name:'',style:'width:100%'});
    inp.onchange=()=>{const c=findCardByText(inp.value);if(c){it.card=c;it.how='poprawione ręcznie';renderScan()}else inp.classList.add('err')};
    const info=it.card?el('div',{},'Wykryto: ',el('b',{text:it.card.name}),el('span',{class:'skpr',text:' · '+(typeof skPriceTxt==='function'?skPriceTxt(it.card):'')}),el('span',{class:'tl',text:' ('+it.how+(it.conf?', '+Math.round(it.conf*100)+'%':'')+')'})):el('div',{class:'neg'},it.alts.length?'Niepewne - wybierz właściwą kartę z propozycji poniżej':'Nie rozpoznano.',it.raw?el('span',{class:'tl',text:' Odczytano: „'+it.raw.slice(0,60)+'”'}):null);
    const alts=el('div',{class:'alts'});it.alts.filter(c=>c!==it.card).forEach(c=>alts.append(el('button',{class:'mini',type:'button',text:c.name,onclick:()=>{it.card=c;it.how='wybrane z propozycji';renderScan()}})));
    L.append(el('div',{class:'srow'+(it.card?'':' unk')},el('span',{class:'sn',text:(i+1)+'.'}),(()=>{const im=el('img',{src:it.thumb,alt:''});if(typeof skTagThumb==='function')skTagThumb(im,it);return im})(),el('div',{class:'sinfo'},info,inp,alts),it.card?thumb(it.card,{fetch:false}):el('span'),
      el('button',{class:'mini',type:'button',title:'Usuń z listy',text:'✕',onclick:()=>{SCN.items.splice(i,1);renderScan()}})));
  });
  const bar=$('skbar');bar.textContent='';if(!SCN.items.length)return;
  const ids=allPackIds().filter(p=>{const m=D.meta[p];return D.entries.some(e=>e.pack===p)||(m&&m.box)}),n=SCN.items.filter(x=>x.card).length,lb=scanTargetBox();
  const plab=p=>plabel(p)+(boxOf(p)?' · '+boxName(boxOf(p),Object.keys(bxs()).indexOf(boxOf(p))):'');
  const sel=el('select',null,...ids.map(p=>el('option',{value:p,text:plab(p)})));if(ids.length)sel.value=ids[ids.length-1];
  const nextNo=lb?packsOfBox(lb).filter(x=>ptype(x)==='pack').length+1:ids.length+1;
  bar.append(el('button',{class:'primary',type:'button',text:'➕ Dodaj '+n+' kart do nowej paczki (PACZKA #'+nextNo+(lb?' · '+boxName(lb,Object.keys(bxs()).indexOf(lb)):'')+')',onclick:()=>addScanned(null)}),
    ids.length?el('button',{class:'primary',type:'button',text:'➕ Dodaj do wybranej paczki:',onclick:()=>addScanned(+sel.value)}):null,ids.length?sel:null,
    el('button',{class:'mini',type:'button',text:'Wyczyść listę',onclick:()=>{SCN.items=[];renderScan()}}));
  {const ok=SCN.items.filter(x=>x.card),ps=ok.map(x=>typeof colMinPrice==='function'?colMinPrice(x.card):null),sum=ps.reduce((a,b)=>a+(b||0),0),nop=ps.filter(p=>p==null).length;   // 2.49: łączna wartość rozpoznanych kart
   if(ok.length)bar.append(el('span',{class:'skpr sksum',text:'Razem ≈ '+money(sum)+' ≈ '+(sum*rate()).toFixed(2).replace('.',',')+' zł'+(nop?' (bez ceny: '+nop+')':'')}))}
}
// box, do którego trafi nowa paczka ze skanera: ostatni box (jeśli są boxy)
function scanTargetBox(){const k=Object.keys(bxs());return k.length?k[k.length-1]:null}
async function addScanned(pack){
  const items=SCN.items.filter(x=>x.card),skipped=SCN.items.length-items.length;
  if(!items.length){skmsg('Brak rozpoznanych kart - wybierz karty na liście.',true);return}
  if(skipped&&!(await askConfirm(skipped+' pozycji bez wybranej karty zostanie pominiętych. Dodać '+items.length+' kart?','Dodaj','Anuluj')))return;
  if(pack==null){pack=newPackId();const b=scanTargetBox();if(b){const m=pmeta(pack);m.box=b;m.type='pack'}}
  skmsg('Pobieram ceny…');let i=0;const res=[];
  const w=async()=>{while(i<items.length){const k=i++,c=items[k].card;let price=0,ps=null,rar=null;if(c.slug){try{const d=pickDefaultPrinting(await getPrices(c));if(d){price=d.eur;ps=pkey(d);rar=rarKey(d.rar)}}catch(e){}}res[k]={price,ps,rar}}};
  await Promise.all([w(),w(),w()]);
  items.forEach((it,k)=>D.entries.push({id:uid(),pack,name:it.card.name,slug:it.card.slug||null,ps:res[k].ps,rar:res[k].rar,price:res[k].price,ts:Date.now()}));
  D.lastPack=pack;saveD();renderD();const miss=res.filter(r=>!r.price).length;
  SCN.items=[];renderScan();skmsg('');document.querySelector('.tab[data-tab="data"]').click();try{ktShow('add')}catch(e){}
  dMsg('Dodano '+items.length+' kart do: '+plabel(pack)+(miss?' ('+miss+' bez ceny - uzupełnij ręcznie)':'')+'.',!!miss);
}
async function guard(fn){if(SCN.busy)return;SCN.busy=true;SCN.stop=false;$('skstop').style.display='';try{await fn()}catch(e){skmsg(e.message||String(e),true)}SCN.busy=false;$('skstop').style.display='none';renderScan()}
$('skstop').onclick=()=>{SCN.stop=true};
$('skcam').onclick=async()=>{
  const v=$('skcamv');
  if(SCN.cam){SCN.cam.getTracks().forEach(t=>t.stop());SCN.cam=null;v.style.display='none';$('skshot').disabled=true;$('skcam').textContent='📷 Włącz kamerę';return}
  try{v.removeAttribute('src');v.controls=false;SCN.cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}}});v.srcObject=SCN.cam;v.style.display='block';await v.play();$('skshot').disabled=false;$('skcam').textContent='⏹ Wyłącz kamerę';skmsg('Ułóż kartę w kadrze (nazwa i numer w rogu widoczne) i kliknij „Skanuj kartę”.')}
  catch(e){skmsg('Brak dostępu do kamery ('+(e.message||e)+'). Możesz wczytać zdjęcia.',true)}
};
$('skshot').onclick=()=>guard(async()=>{skmsg('Odczytuję kartę…');SCN.items.push(await scanSource($('skcamv'),'kamera'));skmsg('Gotowe - sprawdź wynik niżej.')});
