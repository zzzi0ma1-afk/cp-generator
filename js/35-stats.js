/* KONTO → „Statystyki” (od 1.45): podsumowanie kolekcji liczone z D.entries / D.meta (tylko odczyt): wydatki i bilans, paczki (najlepsza / najgorsza),
   rozkład rarity / typów / kolorów / zestawów, kompletność kolekcji, duplikaty, najdroższe karty, zmiana wartości od dodania. Rysowane przez renderStats(). */
function renderStats(){
  const root=$('kt-stat');if(!root)return;root.textContent='';
  {const bn=typeof accBanner==='function'&&accBanner();if(bn)root.append(bn)}   // 1.49: profil (avatar, nick, najważniejsze liczby) na samej górze
  const E=D.entries,RT=rate();
  if(!E.length){root.append(el('div',{class:'empty',text:'Brak kart - dodaj karty w zakładce „Dodaj karty”, a pojawią się tu statystyki.'}));return}
  const zl=v=>(v>=0?'':'−')+Math.abs(v).toFixed(2)+' zł',pct=(a,b)=>b?Math.round(a/b*100)+'%':'-';
  const sum=E.reduce((s,e)=>s+e.price,0),sum0=E.reduce((s,e)=>s+basePrice(e),0);
  const packs=[...new Set(E.map(e=>e.pack))],cost=packs.reduce((t,p)=>t+pcost(p),0),bal=sum*RT-cost;
  const nTop=packs.filter(p=>ptype(p)==='topper').length,boxes=new Set(packs.map(p=>boxOf(p)).filter(Boolean)).size;
  const M=colModel(),ownU=Object.keys(M.own).filter(k=>M.own[k].c.slug).length,tot=DB.filter(c=>c.slug).length;
  // --- kafelki
  const tile=(v,l,cls)=>el('div',{class:'stat'},el('b',{class:cls||'',text:v}),el('span',{text:l}));
  const tiles=el('div',{class:'stats sttiles'},
    tile(String(E.length),'kart (sztuk)'),tile(ownU+' / '+tot,'unikalnych ('+pct(ownU,tot)+' kolekcji)'),
    tile(String(packs.length),'paczek'+(nTop?' (w tym '+nTop+' Box Topper)':'')+(boxes?' · boxów: '+boxes:'')),
    tile(cost.toFixed(0)+' zł','wydane na paczki'),tile(money(sum),'wartość kolekcji ≈ '+(sum*RT).toFixed(0)+' zł'),
    tile((bal>=0?'+':'')+bal.toFixed(2)+' zł','bilans (wartość − wydatki)',bal>=0?'pos':'neg'),
    tile(cost?Math.round((sum*RT)/cost*100)+'%':'-','zwrot z paczek (wartość / koszt)'),
    tile(money(sum/E.length),'średnia cena karty'),
    tile((sum-sum0>=0?'+':'')+money(sum-sum0).replace('-','−'),'zmiana wartości od dodania kart',sum-sum0>=0?'pos':'neg'));
  root.append(el('h3',{class:'sth',text:'Podsumowanie'}),tiles);
  try{const vh=stValueHist();if(vh)root.append(vh)}catch(e){console.error(e)}
  root.append(stBadges());
  try{const mc=stMissing(M,RT);if(mc)root.append(mc)}catch(e){console.error(e)}
  // --- paczki: wartość każdej, najlepsza / najgorsza / średnia
  const pv=packs.map(p=>{const v=E.filter(e=>e.pack===p).reduce((s,e)=>s+e.price,0);return{p,v,b:v*RT-pcost(p),n:E.filter(e=>e.pack===p).length}}).sort((a,b)=>b.b-a.b);
  const prow=x=>el('div',{class:'strow'},el('span',{text:plabel(x.p)+((D.meta[x.p]||{}).name?' · '+D.meta[x.p].name:'')}),el('span',{class:'tl',text:x.n+' kart · '+money(x.v)}),el('b',{class:x.b>=0?'pos':'neg',text:(x.b>=0?'+':'')+x.b.toFixed(2)+' zł'}));
  const plus=pv.filter(x=>x.b>=0).length;
  const pk=el('div',{class:'stcard'},el('div',{class:'stct',text:'Paczki - bilans każdej'}),el('div',{class:'tl',text:'Na plusie: '+plus+' z '+pv.length+' ('+pct(plus,pv.length)+') · średnio '+zl(pv.reduce((s,x)=>s+x.b,0)/pv.length)+' na paczkę'}),
    ...pv.slice(0,3).map(prow),pv.length>5?el('div',{class:'tl stdots',text:'…'}):null,...(pv.length>3?pv.slice(Math.max(3,pv.length-2)).map(prow):[]));
  try{const w=stWorth(packs.filter(p=>ptype(p)!=='topper'),E,RT);if(w)root.append(w)}catch(e){console.error(e)}
  // --- najdroższe karty
  const top=[...E].sort((a,b)=>b.price-a.price).slice(0,5);
  const tc=el('div',{class:'stcard'},el('div',{class:'stct',text:'Najdroższe karty'}),...top.map((e,i)=>{const c=cardOf(e);
    return el('div',{class:'strow sttop',onclick:c?()=>colOpen(c):null},el('span',{class:'stn',text:'#'+(i+1)}),thumb(c||{name:e.name},{fetch:true}),el('span',{text:e.name}),el('b',{text:money(e.price)}))}));
  if(typeof cardsImage==='function')tc.append(el('button',{type:'button',class:'mini stimg',text:'🖼 Obrazek kolekcji',title:'PNG z 12 najcenniejszymi kartami i wartością kolekcji - do pochwalenia się',onclick:ev=>{   // 2.75
    const seen=new Set(),it=[];[...E].sort((a,b)=>b.price-a.price).forEach(e=>{const c=cardOf(e);if(!c||!c.slug||seen.has(c.slug)||it.length>=12)return;seen.add(c.slug);it.push([c.slug,1,0,money(e.price)])});
    const nick=(SETT.acc&&SETT.acc.nick)||'';cardsImage({title:nick?'Kolekcja: '+nick:'Moja kolekcja',sub:E.length+' kart · wartość ≈ '+money(E.reduce((s,e)=>s+(+e.price||0),0))+' · najcenniejsze:',foot:'Kolekcja na afternet.pl - kolekcja, ceny i gra Afterlife',file:'kolekcja-afternet',items:it},ev.currentTarget)}}));
  root.append(el('div',{class:'stgrid'},pk,tc));
  // --- rozkłady (paski)
  const bars=(title,rows,total,unit)=>{const mx=Math.max(1,...rows.map(r=>r[1]));
    return el('div',{class:'stcard'},el('div',{class:'stct',text:title}),...rows.map(([lab,v,col,extra])=>el('div',{class:'stbar'},el('span',{class:'stbl'},lab),
      el('span',{class:'stbt'},el('i',{style:'width:'+(v/mx*100).toFixed(1)+'%'+(col?';background:'+col:'')})),el('span',{class:'stbv',text:(unit?unit(v):String(v))+(extra||'')}))))};
  const cnt=f=>{const o={};E.forEach(e=>{const k=f(e);o[k]=(o[k]||0)+1});return o};
  const rk=cnt(e=>e.rar||(e.slug&&RAR[e.slug])||'inne');
  const rRows=[...RARS.map(r=>r[0]),'inne'].filter(k=>rk[k]).map(k=>[[k==='inne'?null:rarIcon(k,true),' '+(k==='inne'?'nieznana':RARS.find(r=>r[0]===k)[1])],rk[k],null,' · '+pct(rk[k],E.length)]);
  const ty=cnt(e=>{const c=cardOf(e);return c&&c.type||'other'});
  const tRows=[...Object.keys(TYPE_PL),'other'].filter(k=>ty[k]).map(k=>[k==='other'?'inne':TYPE_PL[k],ty[k],null,' · '+pct(ty[k],E.length)]);
  const co=cnt(e=>{const c=cardOf(e),i=c?colCI(c):null;return i==null?'?':COLORS[i][0]});
  const cRows=[...COLORS.map(x=>x[0]),'?'].filter(k=>co[k]).map(k=>{const x=COLORS.find(y=>y[0]===k);return[x?x[1]:'nieznany',co[k],x?x[2]:null,' · '+pct(co[k],E.length)]});
  const se=cnt(e=>colSet(e.ps));const sRows=Object.entries(se).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>[k==='-'?'bez wydania':k,v,null,' · '+pct(v,E.length)]);
  // wartość wg rarity
  const rv={};E.forEach(e=>{const k=e.rar||(e.slug&&RAR[e.slug])||'inne';rv[k]=(rv[k]||0)+e.price});
  const rvRows=[...RARS.map(r=>r[0]),'inne'].filter(k=>rv[k]).map(k=>[[k==='inne'?null:rarIcon(k,true),' '+(k==='inne'?'nieznana':RARS.find(r=>r[0]===k)[1])],rv[k],null,' · '+pct(rv[k],sum)]);
  root.append(el('h3',{class:'sth',text:'Rozkład kart'}),el('div',{class:'stgrid'},bars('Rarity (sztuki)',rRows),bars('Wartość wg rarity',rvRows,0,money),bars('Typy kart',tRows),bars('Kolory kart',cRows),bars('Wydania / zestawy',sRows)));
  // --- kompletność kolekcji wg typu i koloru + duplikaty
  const comp=(keyOf,keys,lab,col)=>keys.map(k=>{const all=DB.filter(c=>c.slug&&keyOf(c)===k),own=all.filter(c=>M.own[colKey(c)]).length;return[lab(k),all.length?own/all.length*100:0,col?col(k):null,' ('+own+'/'+all.length+')']}).filter(r=>r[3]!==' (0/0)');
  const cT=comp(c=>c.type||'other',[...Object.keys(TYPE_PL),'other'],k=>k==='other'?'inne':TYPE_PL[k]);
  const cC=comp(c=>{const i=colCI(c);return i==null?'?':COLORS[i][0]},COLORS.map(x=>x[0]),k=>COLORS.find(x=>x[0]===k)[1],k=>COLORS.find(x=>x[0]===k)[2]);
  const pctF=v=>Math.round(v)+'%';
  const dup=Object.values(M.own).filter(o=>o.n>1).sort((a,b)=>b.n-a.n||b.sum-a.sum);
  const dc=el('div',{class:'stcard'},el('div',{class:'stct',text:'Duplikaty'}),(()=>{try{return stDupes()}catch(e){return null}})(),el('div',{class:'tl',text:dup.length?dup.length+' kart masz więcej niż raz ('+dup.reduce((s,o)=>s+o.n-1,0)+' nadmiarowych sztuk, '+money(dup.reduce((s,o)=>s+o.sum/o.n*(o.n-1),0))+')':'Brak duplikatów.'}),
    ...dup.slice(0,6).map(o=>el('div',{class:'strow sttop',onclick:()=>colOpen(o.c)},el('b',{class:'stn',text:'×'+o.n}),thumb(o.c,{fetch:true}),el('span',{text:o.c.name}),el('b',{text:money(o.sum)}))));
  root.append(el('h3',{class:'sth',text:'Kompletność kolekcji'}),el('div',{class:'stgrid'},bars('Wg typu',cT,0,pctF),bars('Wg koloru',cC,0,pctF),dc));
}

// 1.56: odznaki - cele kolekcji liczone z D.entries (zdobyte świecą, reszta szara z postępem)
function stBadgeData(){
  const E=D.entries,RT=rate(),M=colModel(),ownU=Object.keys(M.own).filter(k=>M.own[k].c.slug).length,tot=DB.filter(c=>c.slug).length,packs=[...new Set(E.map(e=>e.pack))];
  const rk=e=>e.rar||(e.slug&&RAR[e.slug])||'',has=f=>E.some(f),cnt=f=>E.filter(f).length;
  const pb=packs.map(p=>E.filter(e=>e.pack===p).reduce((s,e)=>s+e.price,0)*RT-pcost(p));
  const types=new Set(E.map(e=>{const c=e.slug&&bySlug[e.slug];return c&&c.type}).filter(Boolean));
  const wish=(typeof colWish==='function')?Object.keys(colWish()):[],wishGot=wish.filter(k=>M.own[k]).length;
  const val=E.reduce((s,e)=>s+(+e.price||0),0),cpy={};E.forEach(e=>{if(e.slug)cpy[e.slug]=(cpy[e.slug]||0)+1});const maxCopies=Math.max(0,...Object.values(cpy));
  const colorsN=new Set(E.map(e=>{const c=e.slug&&bySlug[e.slug],i=c?colCI(c):null;return i}).filter(i=>i!=null)).size;
  let boxN=0;try{boxN=new Set(packs.map(p=>boxOf(p)).filter(Boolean)).size}catch(e){}
  const gw=(typeof GSV!=='undefined'&&GSV.stats&&GSV.stats.w)||0;
  const B=[
    ['🃏','Pierwsza karta','Dodaj pierwszą kartę',E.length,1],
    ['📦','10 paczek','Otwórz 10 paczek',packs.length,10],
    ['💯','100 kart','Zbierz 100 kart',E.length,100],
    ['👑','Pierwsza Legenda','Zdobądź kartę typu Legenda',cnt(e=>{const c=e.slug&&bySlug[e.slug];return c&&c.type==='legends'}),1],
    ['💎','Secret rare','Zdobądź kartę secret rare',cnt(e=>rk(e)==='secret'),1],
    ['🌟','Iconic','Zdobądź kartę iconic rare',cnt(e=>rk(e)==='iconic'),1],
    ['🚀','Nova','Zdobądź kartę nova rare',cnt(e=>rk(e)==='nova'),1],
    ['💰','Paczka na plus','Paczka warta więcej niż kosztowała',pb.filter(b=>b>0).length,1],
    ['🤑','Jackpot','Paczka na plus o 100 zł',pb.filter(b=>b>=100).length,1],
    ['🧩','Wszystkie typy','Legenda, Jednostka, Sprzęt i Program',types.size,4],
    ['📈','25% kompletu','Zbierz 25% unikalnych kart',ownU,Math.ceil(tot*.25)],
    ['🏆','Połowa kolekcji','Zbierz 50% unikalnych kart',ownU,Math.ceil(tot*.5)],
    ['♥','Spełnione życzenie','Zdobądź kartę z listy życzeń',wishGot,1],
    // 2.47: kolejne odznaki
    ['🗃','50 paczek','Otwórz 50 paczek',packs.length,50],
    ['📚','250 kart','Zbierz 250 kart',E.length,250],
    ['🏛','500 kart','Zbierz 500 kart',E.length,500],
    ['🎖','5 Legend','Zdobądź 5 różnych Legend',new Set(E.filter(e=>{const c=e.slug&&bySlug[e.slug];return c&&c.type==='legends'}).map(e=>e.slug)).size,5],
    ['🌈','Wszystkie kolory','Karty w każdym z kolorów',colorsN,COLORS.length],
    ['🔥','75% kompletu','Zbierz 75% unikalnych kart',ownU,Math.ceil(tot*.75)],
    ['💠','Komplet','Zbierz wszystkie unikalne karty',ownU,tot],
    ['💶','Kolekcja za €100','Wartość kolekcji €100',Math.floor(val),100],
    ['💸','Kolekcja za €500','Wartość kolekcji €500',Math.floor(val),500],
    ['🃁','Trzy jednakowe','Zbierz 3 kopie tej samej karty',maxCopies,3],
    ['📦','Pierwszy box','Dodaj pierwszy box z paczkami',boxN,1],
    ['📝','Lista życzeń','Dodaj 10 kart do listy życzeń',wish.length,10],
    ['🌐','Profil publiczny','Włącz profil publiczny',(SETT.acc&&SETT.acc.pub)?1:0,1],
    ['🃏','Pierwsza talia','Złóż talię w Konto → Talie',(Array.isArray(SETT.pdecks)&&SETT.pdecks.length)?1:0,1],   // 2.56
    ['🏁','Kompletna talia','Miej wszystkie karty do talii zgodnej z zasadami',(()=>{try{const o=pdOwned();return pdList().some(d=>!pdCheck(d).length&&!pdSum(d,o).n)?1:0}catch(e){return 0}})(),1],
    ['💹','Znawca cen','Traf 10 razy z rzędu w „Która droższa?” na Starcie',Math.min(10,Math.max(+SETT.hl||0,+(localStorage.getItem('cp_hl_best')||0))),10],['📅','Codzienny gracz','Zagraj w „Dzienne 10” 7 dni z rzędu',Math.min(7,(()=>{try{const t=hlDayState();return Math.max(t.b||0,t.s||0)}catch(e){return 0}})()),7],   // 2.85
    ['🎲','Pierwsza wygrana','Wygraj partię w Afterlife',gw,1],
    ['⚔','10 wygranych','Wygraj 10 partii w Afterlife',gw,10]];
  return B;
}
let stBdgAll=false;
function stBadges(){
  const B=stBadgeData(),done=B.filter(b=>b[3]>=b[4]).length;
  const g=el('div',{class:'stbadges'+(stBdgAll?' all':'')},...B.map(([i,t,d,v,n],ix)=>{const ok=v>=n,p=Math.min(100,v/n*100);
    const pin=bdgPins().includes(i),x=el('div',{class:'stbg'+(ok?' ok':'')+(pin?' pin':'')+(ix>=12?' more':''),role:'button',tabindex:'0',title:d+(ok?' - zdobyte':' - '+Math.min(v,n)+' / '+n)},el('span',{class:'stbi',text:i}),el('b',{text:t}),el('small',{text:ok?(pin?'📌 przypięta':'zdobyte'):Math.min(v,n)+' / '+n}),ok?'':el('span',{class:'stbp'},el('i',{style:'width:'+p.toFixed(0)+'%'})));
    x.onclick=ev=>{ev.stopPropagation();bdgPop(x,{i,t,d,v,n,ok},true)};x.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();x.click()}};return x}));
  // 2.47: widać pierwsze 12, reszta pod „Pokaż więcej”
  const more=B.length>12?el('button',{type:'button',class:'mini stbmore',text:stBdgAll?'▲ Zwiń':'▼ Pokaż więcej odznak ('+(B.length-12)+')','aria-expanded':String(stBdgAll),onclick:()=>{stBdgAll=!stBdgAll;g.classList.toggle('all',stBdgAll);more.textContent=stBdgAll?'▲ Zwiń':'▼ Pokaż więcej odznak ('+(B.length-12)+')';more.setAttribute('aria-expanded',String(stBdgAll))}}):null;
  return el('div',{class:'stbw'},el('h3',{class:'sth',text:'Odznaki · '+done+' / '+B.length}),g,more);
}

// 1.80: „Do kompletu” - ile kart brakuje, ile kosztują razem (najtańsza oferta z rynku), najtańsze i najdroższe brakujące; klik = szczegóły karty
function stMissing(M,RT){
  const miss=DB.filter(c=>c.slug&&!M.own[colKey(c)]).map(c=>({c,p:colMinPrice(c)}));
  if(!miss.length)return el('div',{class:'stcard'},el('div',{class:'stct',text:'Do kompletu'}),el('div',{class:'tl',text:'Masz wszystkie karty z bazy - gratulacje! 🎉'}));
  const kn=miss.filter(x=>x.p!=null).sort((a,b)=>a.p-b.p),unk=miss.length-kn.length,sum=kn.reduce((s,x)=>s+x.p,0);
  const cheap=kn.filter(x=>x.p<1),cs=cheap.reduce((s,x)=>s+x.p,0);
  const row=x=>{const r=el('div',{class:'strow stmrow',role:'button',tabindex:'0'},el('span',{text:x.c.name}),el('span',{class:'tl',text:(typeof RAR!=='undefined'&&RAR[x.c.slug])||''}),el('b',{text:money(x.p)}));
    r.onclick=()=>colOpen(x.c);r.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();colOpen(x.c)}};return r};
  const n=miss.length;
  return el('div',{class:'stcard stmiss'},el('div',{class:'stct',text:'Do kompletu - brakuje '+n+' '+(n===1?'karty':'kart')}),
    el('div',{class:'tl',text:'Kupując każdą po najniższej ofercie: razem ok. '+money(sum)+' ≈ '+(sum*RT).toFixed(0)+' zł'+(unk?' (+'+unk+' bez ceny - kliknij „Odśwież ceny”)':'')+'.'}),
    cheap.length?el('div',{class:'tl',text:'Tanie (poniżej €1): '+cheap.length+' - razem tylko '+money(cs)+'. Dobry start!'}):null,
    stCopyBtn('📋 Kopiuj listę brakujących',()=>'Szukam (Cyberpunk TCG):'+NL+miss.slice().sort((a,b)=>a.c.name.localeCompare(b.c.name)).map(x=>'• '+x.c.name).join(NL)),
    el('div',{class:'stsub',text:'Najtańsze brakujące'}),...kn.slice(0,5).map(row),
    kn.length>5?el('div',{class:'stsub',text:'Najdroższe brakujące'}):null,...(kn.length>5?kn.slice(-3).reverse().map(row):[]));
}

// 1.82: kopiowanie list do schowka (brakujące / duplikaty na wymianę) - do wklejenia na grupę, Discord itp.
function stCopyBtn(t,fn){const b=el('button',{type:'button',class:'mini stcopy',text:t});
  b.onclick=()=>{const txt=fn(),ok=()=>{b.textContent='Skopiowano ✓';setTimeout(()=>b.textContent=t,1800)};
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(ok,()=>{prompt('Skopiuj listę:',txt)})};return b}
function stDupes(){const m={};D.entries.forEach(e=>{if(e.slug&&bySlug[e.slug])m[e.slug]=(m[e.slug]||0)+1});
  const d=Object.entries(m).filter(([,n])=>n>=2).map(([k,n])=>({c:bySlug[k],x:n-1})).sort((a,b)=>a.c.name.localeCompare(b.c.name));
  if(!d.length)return null;
  return stCopyBtn('📋 Kopiuj listę na wymianę',()=>'Mam na wymianę (Cyberpunk TCG):'+NL+d.map(y=>'• '+y.c.name+(y.x>1?' ×'+y.x:'')).join(NL))}

var NL=String.fromCharCode(10);

// 1.100 (2.00): wykres wartości kolekcji z ostatnich 30 dni - dla każdego dnia suma cen kart, które już wtedy były w spisie (cena z historii karty z tamtego dnia)
function stValueHist(){
  const E=D.entries;if(E.length<2)return null;const DAY=864e5,now=Date.now(),t0=now-29*DAY,days=[];
  const H=E.map(e=>{let h=null;try{h=histOf(e)}catch(x){}return h&&h.length?h:null});
  for(let i=0;i<30;i++){const d=t0+i*DAY;let v=0,n=0;E.forEach((e,j)=>{if(e.ts&&e.ts>d+DAY)return;n++;const h=H[j];if(!h){v+=e.price;return}let p=null;for(const x of h){if(x[0]<=d+DAY)p=x[1];else break}if(p==null)p=h[0][1];const pl=h[h.length-1][1];v+=pl>0?e.price*p/pl:e.price});days.push({d,v,n})}
  const pts=days.filter(x=>x.n>0);if(pts.length<3)return null;
  const W=600,Hh=150,P=6,mn=Math.min(...pts.map(x=>x.v)),mx=Math.max(...pts.map(x=>x.v)),rg=mx-mn||1;
  const X=i=>P+(W-2*P)*i/(pts.length-1),Y=v=>Hh-P-(Hh-2*P)*(v-mn)/rg;
  const path=pts.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.v).toFixed(1)).join(' ');
  const first=pts[0].v,last=pts[pts.length-1].v,dd=last-first,up=dd>=0;
  const svg='<svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" class="stvh-svg" role="img" aria-label="Wartość kolekcji w ostatnich 30 dniach"><path d="'+path+' L'+X(pts.length-1).toFixed(1)+' '+Hh+' L'+X(0).toFixed(1)+' '+Hh+' Z" fill="'+(up?'rgba(62,224,122,.12)':'rgba(255,84,112,.12)')+'"/><path d="'+path+'" fill="none" stroke="'+(up?'#3ee07a':'#ff5470')+'" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>';
  const box=el('div',{class:'stcard stvh'},el('div',{class:'stct',text:'Wartość kolekcji - 30 dni'}),
    el('div',{class:'tl',text:'Teraz '+money(last)+' · '+(up?'▲ +':'▼ −')+money(Math.abs(dd))+' od '+new Date(pts[0].d).toLocaleDateString('pl-PL')+' (nowe karty też podnoszą wartość)'}));
  const g=el('div',{class:'stvh-g'});g.innerHTML=svg;box.append(g,el('div',{class:'stvh-ax'},el('span',{text:money(mn)}),el('span',{text:money(mx)})));
  return box}

// 2.13: odznaki - okienko „jak zdobyć” (w stylu ściągawki rarity) i przypinanie do profilu publicznego (maks. 3, SETT.acc.pin = [emoji])
const BDG_MAX=3;
function bdgPins(){const a=SETT.acc||{};return Array.isArray(a.pin)?a.pin.slice(0,BDG_MAX):[]}
// do profilu publicznego: tylko zdobyte, z nazwą i opisem (inni nie liczą Twoich odznak)
function bdgPinInfo(){let B=[];try{B=stBadgeData()}catch(e){}return bdgPins().map(i=>B.find(b=>b[0]===i&&b[3]>=b[4])).filter(Boolean).map(b=>({i:b[0],t:b[1],d:b[2]}))}
function bdgSetPin(i,on){const a=SETT.acc=Object.assign({},SETT.acc||{});let p=bdgPins().filter(x=>x!==i);if(on){if(p.length>=BDG_MAX)return false;p.push(i)}a.pin=p;persistSettings();
  try{if(a.pub)accPublish()}catch(e){}return true}
// b = {i,t,d, v,n,ok}; mine = mój profil (pokazuje postęp i przypinanie)
function bdgPop(anchor,b,mine){
  if(rtTip&&rtTip._from===anchor){rarHide();return}   // 2.47: drugie kliknięcie w tę samą odznakę zamyka opis
  rarHide();
  const tip=el('div',{class:'rartip bdgtip',role:'dialog','aria-label':'Odznaka '+b.t}),ln=(...k)=>el('div',{class:'ln show'},...k);
  tip.append(ln(el('span',{text:'odznaka/'})),ln(el('span',{text:'├──'}),el('span',{class:'bdgi',text:b.i}),el('b',{class:'bdgt',text:b.t})),
    ln(el('span',{text:mine?'├──':'└──'}),el('span',{class:'bdgd',text:'Jak zdobyć: '+b.d})));
  if(mine){
    const pinned=bdgPins().includes(b.i),full=!pinned&&bdgPins().length>=BDG_MAX;
    tip.append(ln(el('span',{text:b.ok?'├──':'└──'}),el('span',{class:b.ok?'pos':'',text:b.ok?'✓ zdobyta':'postęp: '+Math.min(b.v,b.n)+' / '+b.n})));
    if(b.ok){const btn=el('button',{type:'button',class:'mini bdgpin',text:pinned?'Odepnij od profilu':'📌 Przypnij do profilu publicznego'});btn.disabled=full;
      btn.onclick=ev=>{ev.stopPropagation();bdgSetPin(b.i,!pinned);rarHide();try{if(typeof renderStats==='function')renderStats()}catch(e){}};
      tip.append(ln(el('span',{text:'└──'}),btn));
      if(full)tip.append(el('div',{class:'bdgnote',text:'Masz już 3 przypięte odznaki - odepnij jedną, żeby przypiąć tę.'}))}
  }
  tip.onclick=ev=>ev.stopPropagation();
  document.body.append(tip);rtTip=tip;tip._from=anchor;
  const r=anchor.getBoundingClientRect(),w=Math.min(tip.offsetWidth,innerWidth-16),h=tip.offsetHeight;tip.style.maxWidth=(innerWidth-16)+'px';
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';tip.style.top=(r.bottom+8+h>innerHeight?Math.max(8,r.top-h-8):r.bottom+8)+'px';
}
// przypięte odznaki pod avatarem (profil publiczny i baner); klik = opis
function bdgRow(pins){if(!pins||!pins.length)return null;return el('div',{class:'bdgrow'},...pins.slice(0,BDG_MAX).map(b=>{const s=el('button',{type:'button',class:'bdgpb',title:b.t,'aria-label':'Odznaka: '+b.t,text:b.i});s.onclick=ev=>{ev.stopPropagation();bdgPop(s,b,false)};return s}))}
// 2.46: „Czy opłaca się otwierać?” - z własnych paczek: ile średnio warta jest paczka, do jakiej ceny się opłaca i ile wyniku robi jeden strzał
function stWorth(packs,E,RT){
  const v=packs.map(p=>E.filter(e=>e.pack===p).reduce((s,e)=>s+e.price*RT,0)).filter(x=>x>0);if(v.length<3)return null;
  const n=v.length,avg=v.reduce((a,b)=>a+b,0)/n,s=[...v].sort((a,b)=>a-b),med=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2,best=s[n-1],rest=(avg*n-best)/(n-1),cost=packCost(),plus=v.filter(x=>x>=cost).length;
  const row=(l,x,cls)=>el('div',{class:'stw'},el('span',{text:l}),el('b',{class:cls||'',text:x})),zl=x=>x.toFixed(2)+' zł';
  return el('div',{class:'stcard'},el('div',{class:'stct',text:'Czy opłaca się otwierać paczki?'}),
    row('Średnia wartość paczki',zl(avg),avg>=cost?'pos':'neg'),row('Typowa paczka (mediana)',zl(med)),row('Średnia bez najlepszej paczki',zl(rest)),row('Paczka zwróciła koszt',plus+' na '+n),
    el('div',{class:'tl',text:(avg>=cost?'Przy cenie '+zl(cost)+' za paczkę średnio wychodzi się na plus.':'Paczka kosztuje '+zl(cost)+', więc średnio traci się '+zl(cost-avg)+'.')+' Opłaca się do '+zl(avg)+' za sztukę.'+(n<20?' Policzone z '+n+' paczek - to mało, wynik może się jeszcze mocno zmienić.':'')}),stBoxCalc(avg,E,RT));
}
// 2.83: kalkulator boxa - cena boxa i liczba paczek (podpowiedź z Twoich boxów) vs średnia wartość paczki (+ średni topper)
function stBoxCalc(avg,E,RT){try{
  const cnt=Object.keys(bxs()).map(b=>packsOfBox(b).filter(p=>ptype(p)!=='topper').length).filter(n=>n>=12).sort((a,b)=>a-b),defN=cnt.length?cnt[cnt.length>>1]:24;   // niepełne boxy (<12 paczek) nie liczą się do podpowiedzi
  const tops=allPackIds().filter(p=>ptype(p)==='topper').map(p=>E.filter(e=>e.pack===p).reduce((s,e)=>s+e.price*RT,0)).filter(x=>x>0),tAvg=tops.length?tops.reduce((a,b)=>a+b,0)/tops.length:0;
  let st={};try{st=JSON.parse(localStorage.getItem('cp_boxcalc')||'{}')}catch(e){}
  const pr=el('input',{type:'number',min:0,step:1,inputmode:'decimal',value:st.p||'','aria-label':'Cena boxa w zł',placeholder:'np. 480'}),nn=el('input',{type:'number',min:1,step:1,value:st.n||defN,'aria-label':'Liczba paczek w boxie'}),out=el('div',{class:'stbcout'});
  const zl=x=>x.toFixed(2)+' zł',upd=()=>{const p=+pr.value,n=Math.max(1,+nn.value||defN),ev=n*avg+tAvg;try{localStorage.setItem('cp_boxcalc',JSON.stringify({p:pr.value,n:nn.value}))}catch(e){}
    out.textContent='';out.append(el('div',{class:'stw'},el('span',{text:'Oczekiwana wartość boxa'}),el('b',{text:zl(ev)})),el('div',{class:'tl',text:n+' × '+zl(avg)+(tAvg?' + topper ≈ '+zl(tAvg):'')+'. Box opłaca się do ok. '+zl(ev)+'.'}));
    if(p>0)out.append(el('div',{class:'stw'},el('span',{text:'Wynik przy cenie '+zl(p)}),el('b',{class:ev>=p?'pos':'neg',text:(ev>=p?'+':'')+zl(ev-p)})))};
  pr.oninput=upd;nn.oninput=upd;upd();
  return el('div',{class:'stbc'},el('div',{class:'stsub',text:'Kalkulator boxa'}),el('div',{class:'stbcin'},el('label',{},'Cena boxa (zł) ',pr),el('label',{},'Paczek w boxie ',nn)),out,
    el('div',{class:'tl',text:'Liczone ze średniej Twoich paczek - to szacunek, nie gwarancja. Jeden dobry strzał potrafi zmienić wszystko.'}))
}catch(e){console.error(e);return null}}
