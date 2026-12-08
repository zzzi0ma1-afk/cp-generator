/* KONTO → „Kolekcja” (od 1.34): podzakładki „Dodaj karty” / „Kolekcja”, siatka kart z pochylaniem pod kursorem, filtry, karty nieposiadane (wyszarzone), widok szczegółów z wariantami postaci. Dane tylko do odczytu z D.entries i DB — nic tu nie zmienia kolekcji. */
const COL_KEY='cp_col_ui_v1';
let COLS={kt:'add',q:'',types:{},rars:{},miss:false,sort:'name'};   // types/rars: false = wyłączone (domyślnie wszystko włączone)
try{Object.assign(COLS,JSON.parse(localStorage.getItem(COL_KEY)||'{}')||{})}catch(e){}
const colSave=()=>{try{localStorage.setItem(COL_KEY,JSON.stringify(COLS))}catch(e){}};
const colKey=c=>c.slug||('n:'+c.n);
const colBase=c=>normS(String(c.name).split(' - ')[0]);   // postać: tekst przed „ - ” (np. „Hanako Arasaka”)
const colVarName=c=>{const p=String(c.name).split(' - ');return p.length>1?p.slice(1).join(' - '):c.name};
const colRarLabel=k=>{const r=RARS.find(x=>x[0]===k);return r?r[1]:'—'};
const colSet=ps=>{const s=String(ps||'').split('|').slice(1).join('|').replace(/^Welcome to Night City — /,'');return s||'—'};

// model: kto ile posiada + grupy wariantów (karty o tej samej postaci)
function colModel(){
  const own={},extra=[];
  D.entries.forEach(e=>{
    let c=cardOf(e);
    if(!c){const n=normS(e.name);c=extra.find(x=>x.n===n);if(!c){c={slug:null,name:e.name,type:null,cost:null,img:null,pl:'',n,ghost:true};extra.push(c)}}   // wpis spoza bazy też jest w kolekcji
    const k=colKey(c),o=own[k]||(own[k]={c,n:0,sum:0,es:[]});o.n++;o.sum+=e.price;o.es.push(e);
  });
  const cards=DB.concat(extra),groups={},vg={};
  cards.forEach(c=>{const b=colBase(c);(groups[b]=groups[b]||[]).push(c)});
  Object.values(groups).forEach(a=>{if(a.length>1)a.forEach(c=>vg[colKey(c)]=a)});
  return{own,cards,vg};
}
function colList(M){
  const q=normS(COLS.q),rk=c=>(c.slug&&RAR[c.slug])||'inne';
  const a=M.cards.filter(c=>{
    if(!M.own[colKey(c)]&&!COLS.miss)return false;
    if(q&&!((c.s||normS(c.name+' '+(c.pl||''))).includes(q)))return false;
    if(COLS.types[c.type||'other']===false)return false;
    if(COLS.rars[rk(c)]===false)return false;
    return true;
  });
  const cnt=c=>(M.own[colKey(c)]||{n:0}).n,ri=c=>{const i=RARS.findIndex(r=>r[0]===rk(c));return i<0?99:i};
  const cmp={name:(x,y)=>x.name.localeCompare(y.name),
    own:(x,y)=>cnt(y)-cnt(x)||x.name.localeCompare(y.name),
    cost:(x,y)=>(x.cost==null)-(y.cost==null)||(x.cost||0)-(y.cost||0)||x.name.localeCompare(y.name),
    rar:(x,y)=>ri(x)-ri(y)||x.name.localeCompare(y.name)}[COLS.sort]||((x,y)=>0);
  return a.sort(cmp);
}

// pochylanie karty w stronę kursora; po opuszczeniu powoli wraca (czas w CSS: .cc-in)
function colTilt(t,inner,max){
  max=max||14;let raf=0,ev=null;
  const apply=()=>{raf=0;if(!ev)return;const r=t.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width,py=(ev.clientY-r.top)/r.height;
    inner.style.setProperty('--ry',((px-.5)*max).toFixed(2)+'deg');inner.style.setProperty('--rx',((.5-py)*max).toFixed(2)+'deg');
    inner.style.setProperty('--gx',(px*100).toFixed(0)+'%');inner.style.setProperty('--gy',(py*100).toFixed(0)+'%')};
  t.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')inner.classList.add('tilting')});
  t.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ev=e;if(!raf)raf=requestAnimationFrame(apply)});
  t.addEventListener('pointerleave',()=>{if(raf){cancelAnimationFrame(raf);raf=0}ev=null;inner.classList.remove('tilting');inner.style.setProperty('--rx','0deg');inner.style.setProperty('--ry','0deg')});
}
function colTile(c,M){
  const k=colKey(c),o=M.own[k],nv=(M.vg[k]||[]).length;
  const inner=el('div',{class:'cc-in'},thumb(c,{fetch:true}),o?el('span',{class:'cc-n',text:'×'+o.n}):null,nv?el('span',{class:'cc-v',title:'Warianty tej postaci: '+nv,text:'◈ '+nv}):null,el('i',{class:'cc-sh'}));
  const t=el('div',{class:'cc'+(o?'':' miss'),tabindex:'0',role:'button','aria-label':c.name+(o?' — posiadasz '+o.n+' szt.':' — nie posiadasz')},inner,el('div',{class:'cc-nm',text:c.name}));
  colTilt(t,inner);t.onclick=()=>colOpen(c);
  t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();colOpen(c)}};
  return t;
}

// widok szczegółów + przełączanie wariantów
function colOpen(c){
  const M=colModel();let cur=c;
  const ov=el('div',{class:'artov cdv'}),box=el('div',{class:'artbox cdbox',tabindex:'-1'});
  const vars=()=>M.vg[colKey(cur)]||[];
  const step=d=>{const v=vars();if(v.length<2)return;cur=v[(v.indexOf(cur)+d+v.length)%v.length];draw()};
  const kk=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1)};
  function close(){document.removeEventListener('keydown',kk);ov.remove()}
  function draw(){
    box.textContent='';
    const o=M.own[colKey(cur)],v=vars(),rk=cur.slug&&RAR[cur.slug];
    const line=(k,val)=>el('div',{class:'cdl'},el('span',{class:'cdk',text:k}),el('span',{class:'cdv2'},val));
    // ceny rynkowe wydań (jeśli pobrane w The Best / przy dodawaniu kart)
    const mk=cur.slug&&MK[cur.slug]&&MK[cur.slug].l||[];
    const hd=cur.slug&&PH[cur.slug+'|def'],now=hd&&hd.length?hd[hd.length-1][1]:null;
    const imgBox=el('div',{class:'cdimg'},el('div',{class:'cc-in cdtilt'},thumb(cur,{fetch:true}),el('i',{class:'cc-sh'})));
    if(!o)imgBox.classList.add('miss');
    colTilt(imgBox,imgBox.firstChild,10);
    const info=el('div',{class:'cdinfo'},
      el('h3',{class:'cdn',text:cur.name}),cur.pl?el('div',{class:'tl',text:cur.pl}):null,
      line('Typ',cur.type?TYPE_PL[cur.type]:'—'),
      line('Koszt',cur.cost!=null?String(cur.cost):'—'),
      line('Rarity',rk?[rarIcon(rk),' '+colRarLabel(rk)]:'—'),
      line('Posiadane',el('b',{class:o?'pos':'',text:o?o.n+' szt.':'nie posiadasz'})),
      o?line('Wartość',money(o.sum)+' ≈ '+(o.sum*rate()).toFixed(2)+' zł'):null,
      now!=null?line('Cena obecna',money(now)):null);
    if(v.length>1){
      const vb=el('div',{class:'cdvars'},el('div',{class:'tl',text:'Warianty: '+String(cur.name).split(' - ')[0]+' (← →)'}));
      const row=el('div',{class:'cdvrow'});
      v.forEach(x=>{const ox=M.own[colKey(x)];row.append(el('button',{type:'button',class:'mini cdvb'+(x===cur?' on':'')+(ox?'':' miss'),title:x.name,text:colVarName(x)+(ox?' ×'+ox.n:''),onclick:()=>{cur=x;draw()}}))});
      vb.append(row);info.append(vb);
    }
    if(o){
      const l=el('div',{class:'cdlist'},el('div',{class:'tl',text:'Twoje egzemplarze'}));
      o.es.slice(0,12).forEach(e=>l.append(el('div',{class:'cdrow'},el('span',{text:plabel(e.pack)}),el('span',{class:'tl',text:colSet(e.ps)+(e.rar?' · '+colRarLabel(e.rar):'')}),el('b',{text:money(e.price)}),el('span',{class:'tl',text:e.ts?new Date(e.ts).toLocaleDateString('pl-PL'):''}))));
      if(o.es.length>12)l.append(el('div',{class:'tl',text:'… i '+(o.es.length-12)+' więcej'}));
      info.append(l);
    }
    if(mk.length){
      const l=el('div',{class:'cdlist'},el('div',{class:'tl',text:'Wydania i ceny (źródło: '+psrcName()+')'}));
      mk.slice(0,8).forEach(x=>l.append(el('div',{class:'cdrow'},el('span',{text:bestShort(String(x[0]))+(x[1]?' #'+x[1]:'')}),el('span',{class:'tl',text:x[2]||''}),el('b',{text:x[3]==null?'—':money(x[3])}))));
      info.append(l);
    }
    if(cur.slug)info.append(el('a',{class:'cdlink',href:'https://ripperdeck.gg/cards/'+cur.slug,target:'_blank',rel:'noopener',text:'ripperdeck.gg ↗'}));
    box.append(el('button',{type:'button',class:'cdx mini',title:'Zamknij (Esc)',text:'✕',onclick:close}),el('div',{class:'cdbody'},imgBox,info));
  }
  draw();ov.append(box);ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
}

// --- pasek filtrów i siatka
let colUI=null;
function colBuild(){
  const root=$('kt-col');root.textContent='';
  const q=el('input',{type:'text',placeholder:'szukaj karty (nazwa)',value:COLS.q,'aria-label':'Szukaj w kolekcji'});
  q.addEventListener('input',()=>{COLS.q=q.value;colSave();renderCol()});
  const sort=el('select',{'aria-label':'Sortowanie'},...[['name','Nazwa A–Z'],['own','Najwięcej sztuk'],['cost','Koszt'],['rar','Rarity']].map(([v,t])=>el('option',{value:v,text:t})));
  sort.value=COLS.sort;sort.onchange=()=>{COLS.sort=sort.value;colSave();renderCol()};
  const miss=el('input',{type:'checkbox'});miss.checked=!!COLS.miss;
  miss.onchange=()=>{COLS.miss=miss.checked;colSave();renderCol()};
  const chips=el('div',{class:'colchips'});
  const chip=(store,key,inner)=>{const b=el('button',{type:'button',class:'mini colchip'+(store[key]===false?'':' on'),'aria-pressed':store[key]===false?'false':'true',onclick:()=>{store[key]=store[key]===false;b.classList.toggle('on',store[key]!==false);b.setAttribute('aria-pressed',store[key]===false?'false':'true');colSave();renderCol()}},inner);return b};
  const tg=el('div',{class:'colgrp'},el('span',{class:'tl',text:'Typ'}),...Object.entries(TYPE_PL).map(([k,t])=>chip(COLS.types,k,t)),chip(COLS.types,'other','inne'));
  const rg=el('div',{class:'colgrp'},el('span',{class:'tl',text:'Rarity'}),...RARS.map(r=>chip(COLS.rars,r[0],[rarIcon(r[0]),' '+r[1]])),chip(COLS.rars,'inne','nieznana'));
  chips.append(tg,rg);
  const stat=el('div',{class:'colstat tl'}),grid=el('div',{class:'colgrid'});
  root.append(el('div',{class:'colbar'},el('label',{class:'colq'},'Szukaj',q),el('label',{class:'colsort'},'Sortuj',sort),el('label',{class:'colmiss'},miss,' Pokaż nieposiadane (wyszarzone)')),chips,stat,grid);
  colUI={stat,grid};
}
function renderCol(){
  if(!colUI)colBuild();
  const M=colModel(),a=colList(M),g=colUI.grid;g.textContent='';
  const ownedU=Object.keys(M.own).length,total=DB.length,pieces=D.entries.length;
  colUI.stat.textContent='Posiadasz '+ownedU+' z '+total+' unikalnych kart ('+pieces+' szt. łącznie). Widoczne: '+a.length+'.';
  if(!a.length){g.append(el('div',{class:'empty',text:ownedU||COLS.miss?'Żadna karta nie pasuje do filtrów.':'Kolekcja jest pusta — dodaj karty w zakładce „Dodaj karty” albo włącz „Pokaż nieposiadane”.'}));return}
  const f=document.createDocumentFragment();a.forEach(c=>f.append(colTile(c,M)));g.append(f);
}
const colVisible=()=>COLS.kt==='col'&&$('tab-data').classList.contains('on');
function colRefresh(){if(colVisible())renderCol()}   // wołane z renderD i po wejściu w zakładkę Konto

// --- podzakładki „Dodaj karty” / „Kolekcja”
function ktShow(k){
  COLS.kt=k==='col'?'col':'add';colSave();
  $('kt-add').hidden=COLS.kt!=='add';$('kt-col').hidden=COLS.kt!=='col';
  document.querySelectorAll('[data-kt]').forEach(b=>b.classList.toggle('on',b.dataset.kt===COLS.kt));
  if(COLS.kt==='col')renderCol();else{try{renderD()}catch(e){}}
  try{dnBtnUpd()}catch(e){}
}
document.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>ktShow(b.dataset.kt));
(()=>{$('kt-add').hidden=COLS.kt!=='add';$('kt-col').hidden=COLS.kt!=='col';document.querySelectorAll('[data-kt]').forEach(b=>b.classList.toggle('on',b.dataset.kt===COLS.kt))})();
