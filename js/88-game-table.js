/* AFTERLIFE 2.38 — stół jak prawdziwa mata (fixer z lewej, pole, Legendy + Eddies pod polem, talia/trash z prawej, paski gigów przy krawędzi),
   duże karty z obrazkami, wachlarz ręki, wybór kliknięciem na planszy (bez okienek), płacenie wybranymi kartami, przeciąganie,
   mulligan z kartami przed oczami, dziennik z lewej, zapowiedzi ruchów bota. Nadpisuje funkcje stołu z 87-game-ui.js. */
let GT={mode:null,sel:null,drag:null,zoomOff:false};
const MATS=[{id:'std',n:'Night City (standard)',c:0,bg:'radial-gradient(ellipse at 50% 40%,#0d2a2a,#05090c 70%)'},
  {id:'arasaka',n:'Arasaka Tower',c:250,bg:'radial-gradient(ellipse at 50% 30%,#3a0710,#0b0204 70%)'},
  {id:'afterlife',n:'Bar Afterlife',c:250,bg:'radial-gradient(ellipse at 30% 30%,#2b1640,#07040c 70%)'},
  {id:'badlands',n:'Badlands',c:250,bg:'radial-gradient(ellipse at 50% 60%,#3b2a0c,#0c0803 72%)'},
  {id:'net',n:'Blackwall (Net)',c:400,bg:'repeating-linear-gradient(0deg,rgba(255,0,60,.06) 0 2px,transparent 2px 22px),radial-gradient(ellipse at 50% 50%,#2a0410,#050002 70%)'}];
const gMat=()=>MATS.find(m=>m.id===GSV.mat)||MATS[0];
// ---------- obrazki kart ----------
const GIMG={};
function gImgUrl(d,cb){
  if(GIMG[d.slug]!==undefined)return cb(GIMG[d.slug]);
  const c=typeof bySlug!=='undefined'&&bySlug[d.slug];
  if(c&&c.img){GIMG[d.slug]=artUrl(c.img);return cb(GIMG[d.slug])}
  if(c&&typeof resolveArt==='function')resolveArt(c).then(f=>{GIMG[d.slug]=f?artUrl(f):'';cb(GIMG[d.slug])}).catch(()=>cb(''));else cb('');
}
function gFace(d,big){
  const w=el('div',{class:'gkf'});const ph=()=>{w.textContent='';w.append(el('div',{class:'gkph'},el('b',{text:d.name}),el('span',{text:d.sub||''}),el('small',{text:TYPN[d.t]})))};ph();
  gImgUrl(d,u=>{if(!u)return;const im=new Image();im.referrerPolicy='no-referrer';im.decoding='async';im.alt=d.name;im.onload=()=>{w.textContent='';w.append(im);if(big)gTrOver(w,d)};im.src=u});
  if(big&&!GIMG[d.slug])gTrOver(w,d);
  return w;
}
function gTrOver(w,d){   // tłumaczenie „na karcie”: polski tekst w miejscu ramki z opisem
  if(!GSV.tr||!GPL||!GPL[d.slug])return;const o=el('div',{class:'gkpl'+(d.t==='L'?' leg':'')});gTextEl(d).childNodes.forEach(n=>o.append(n.cloneNode(true)));w.append(o);
}
// ---------- karta na stole ----------
function gK(u,opt){
  opt=opt||{};const d=u.d,back=opt.back;
  const k=el('div',{class:'gk c'+d.col+(back?' back':'')+(u.lag&&!gAdrNow(u)&&!u.solo&&!back?' lag':'')});
  if(back)k.append(el('div',{class:'gkb'},el('b',{text:'CYBERPUNK'}),el('span',{text:'TCG'})));
  else{k.append(gFace(d));const pw=(d.t==='U'||u.solo)&&G?gPowSafe(u):null;
    if(pw!=null)k.append(el('span',{class:'gkp'+(pw>(d.pow||0)?' up':pw<(d.pow||0)?' dn':''),text:pw}));
    if(u.gear&&u.gear.length)k.append(el('span',{class:'gkg',text:'⚙'+u.gear.length}));
    if(u.lag&&!gAdrNow(u)&&!u.solo)k.append(el('span',{class:'gkl',text:'LAG'}));
    if(u.flags&&u.flags.must)k.append(el('span',{class:'gkl must',text:'MUSI ATAKOWAĆ'}));
    k.onmouseenter=()=>gZoom(d,u);k.onmouseleave=()=>gZoom(null)}
  const s=el('div',{class:'gs'+(u.spent?' spent':'')+(opt.cls?' '+opt.cls:'')},k);
  if(GT.mode&&GT.mode.set&&GT.mode.set.has(u)){s.classList.add('pick');s.onclick=e=>{e.stopPropagation();gPick(u)}}
  if(GT.mode&&GT.mode.pay&&GT.mode.src.includes(u)){s.classList.add('pick');if(GT.mode.chosen.includes(u))s.classList.add('chosen');s.onclick=e=>{e.stopPropagation();gPayToggle(u)}}
  return s;
}
function gZoom(d,u){
  let z=document.querySelector('.gzoom');if(!d||matchMedia('(hover:none)').matches){if(z)z.remove();return}
  if(!z){z=el('div',{class:'gzoom'});document.body.append(z)}z.textContent='';
  z.append(el('div',{class:'gzc'},gFace(d,true)),el('div',{class:'gzt'},el('b',{text:d.name+(d.sub?': '+d.sub:'')}),el('span',{class:'tl',text:TYPN[d.t]+' · koszt '+(d.cost??'–')+(d.pow!=null?' · siła '+d.pow:'')+' · RAM '+(d.ram??'–')+(d.sell?' · SELL':'')}),
    u&&u.gear&&u.gear.length?el('span',{class:'tl',text:'Gear: '+u.gear.map(gName).join(', ')}):null));
}
// ---------- render ----------
function gRender(){
  if(!G||!GEL)return;const my=G.act===0&&!G.win&&!G.busy&&!GT.mode;const sx=window.scrollY;GEL.textContent='';
  const head=el('div',{class:'ghead'},el('div',{class:'glogo'},el('b',{text:'AFTERLIFE'}),el('span',{text:'Tura '+G.turn+(G.over?' · DOGRYWKA':'')+' · '+(G.win?'koniec gry':G.act===0?'Twoja tura':'tura bota')})),
    el('div',{class:'gwallet'},el('button',{type:'button',class:'mini grep',text:'⚑ Zgłoś',onclick:()=>gReport()}),
      el('label',{class:'gtr'},(()=>{const c=el('input',{type:'checkbox'});c.checked=GSV.tr;c.onchange=()=>{GSV.tr=c.checked;gsSave();gRender()};return c})(),' Tłumacz karty (PL)'),
      el('button',{type:'button',class:'mini',text:'Poddaj się',onclick:()=>{if(confirm('Poddać partię?')){gEnd(1,'poddanie');if(gEndResolve){const r=gEndResolve;gEndResolve=null;r()}}}})));
  const log=el('div',{class:'gtlog'},el('h4',{text:'Przebieg gry'}),...G.log.map(t=>el('div',{class:t.startsWith('—')?'gtl-t':t.startsWith(G.p[1].name)?'gtl-b':'',text:t})));
  const board=el('div',{class:'gtboard',style:'--matbg:'+gMat().bg});
  board.append(gMatEl(1),gMidEl(),gMatEl(0));
  if(GT.mode)board.append(gBanner());
  const hand=el('div',{class:'gthand'+(GT.mode?' dim':'')});gFan(hand,G.p[0].hand,my);
  const bar=el('div',{class:'gtbar'},
    (()=>{const x=el('button',{type:'button',class:'mini',text:gFreeCall(0)?'Przywołaj Legendę (za darmo)':'Przywołaj Legendę (1 €$)',onclick:()=>gAct(()=>gCall(0))});x.disabled=!(my&&gCanCall(0));return x})(),
    el('span',{class:'gtinfo',text:G.win?'':G.act===0?(me(0).sold?'Sprzedaż w tej turze: wykorzystana':'Możesz sprzedać 1 kartę (przeciągnij na Eddies)'):'Bot myśli…'}),
    (()=>{const x=el('button',{type:'button',class:'primary',text:G.win?'Koniec gry':G.act===0?'Koniec tury ▶':'Tura bota…',onclick:()=>{const m=G.p[0].field.find(u=>u.flags.must&&gCanAttack(u));if(m)return gToast(gName(m)+' musi zaatakować w tej turze.');if(gEndResolve){const r=gEndResolve;gEndResolve=null;r()}}});x.disabled=!my;return x})());
  GEL.append(head,el('div',{class:'gtwrap'},log,el('div',{class:'gtmain'},board,bar,hand)));
  const lg=GEL.querySelector('.gtlog');lg.scrollTop=lg.scrollHeight;window.scrollTo(0,sx);
}
function gMatEl(o){
  const p=G.p[o],mine=o===0,my=mine&&G.act===0&&!G.win&&!G.busy&&!GT.mode;
  // fixer
  const fx=el('div',{class:'gz gfix'+(GT.mode&&GT.mode.dice&&mine?' focus':'')},el('span',{class:'gzl',text:'FIXER'}));
  [20,12,10,8,6,4].forEach(s=>{const has=p.fixer.includes(s),pk=mine&&GT.mode&&GT.mode.set&&GT.mode.set.has(s);
    const d=el('div',{class:'gdi'+(has?'':' used')+(pk?' pick':''),text:'D'+s});if(pk)d.onclick=()=>gPick(s);fx.append(d)});
  // pole
  const field=el('div',{class:'gz gfield'+(GT.drag&&mine?' drop':'')},el('span',{class:'gzl',text:'FIELD'}));
  p.field.forEach(u=>{const s=gK(u);if(!s.onclick)s.onclick=()=>gUnitMenu(u,s);field.append(s)});
  if(mine){field.ondragover=e=>{e.preventDefault()};field.ondrop=e=>{e.preventDefault();const c=GT.drag;GT.drag=null;if(c&&gCanPlay(0,c))gAct(()=>gPlay(0,c));else gRender()}}
  // legendy
  const legs=el('div',{class:'gz glegz'},el('span',{class:'gzl',text:'LEGENDS'}));
  p.legends.forEach(l=>{const s=gK(l,{back:!l.up});if(!s.onclick)s.onclick=()=>gUnitMenu(l,s);legs.append(s)});
  // eddies
  const ed=el('div',{class:'gz geddz'+(GT.drag&&mine&&!p.sold?' drop':'')},el('span',{class:'gzl',text:'EDDIES · '+p.eddies.filter(e=>!e.spent).length+'/'+p.eddies.length}));
  p.eddies.forEach(e=>{const s=el('div',{class:'gs ed'+(e.spent?' spent':'')},el('div',{class:'gk back'},el('div',{class:'gkb'},el('b',{text:'€$'}))));
    if(GT.mode&&GT.mode.pay&&GT.mode.src.includes(e)){s.classList.add('pick');if(GT.mode.chosen.includes(e))s.classList.add('chosen');s.onclick=()=>gPayToggle(e)}ed.append(s)});
  if(mine){ed.ondragover=e=>e.preventDefault();ed.ondrop=e=>{e.preventDefault();const c=GT.drag;GT.drag=null;if(c&&gCanSell(0,c)){gSell(0,c);gRender()}else{if(c)gToast(me(0).sold?'Możesz sprzedać tylko 1 kartę na turę.':'Ta karta nie ma SELL.');gRender()}}}
  if(mine&&my&&gCanCall(0))legs.append(el('button',{type:'button',class:'mini gcallb',text:'Przywołaj',onclick:()=>gAct(()=>gCall(0))}));
  const side=el('div',{class:'gz gside2'},el('div',{class:'gpile',title:'Talia'},el('div',{class:'gk back'},el('div',{class:'gkb'},el('b',{text:p.deck.length}))),el('span',{class:'gzl',text:'DECK'})),
    el('div',{class:'gpile',title:'Trash'},p.trash.length?gK(p.trash[p.trash.length-1]):el('div',{class:'gk empty'}),el('span',{class:'gzl',text:'TRASH '+p.trash.length})));
  side.querySelectorAll('.gpile')[1].onclick=()=>gPileShow(p.trash,'Trash — '+p.name);
  const m=el('div',{class:'gmat'+(mine?' me':' op')},fx,el('div',{class:'gmain'},mine?field:el('div',{class:'gmrow'},legs,ed),mine?el('div',{class:'gmrow'},legs,ed):field),side);
  m.prepend(el('div',{class:'gmname'},el('b',{text:p.name+(G.act===o&&!G.win?' ◀':'')}),el('span',{text:'Ręka '+p.hand.length+' · ☆ '+(gCred(o)??0)+' · €$ '+gMoney(o)})));
  return m;
}
function gMidEl(){
  const strip=o=>{const p=G.p[o],pk=GT.mode&&GT.mode.set&&GT.mode.set.has('gigs')&&o===1;
    const s=el('div',{class:'ggs'+(pk?' pick':'')},el('span',{class:'gzl',text:(o?'RIVAL GIGS':'YOUR GIGS')+' · '+p.gigs.length+'/7'}));
    p.gigs.forEach(g=>{const hit=GT.mode&&GT.mode.set&&[...GT.mode.set].find(x=>x===g||(x&&x.g===g));
      const d=el('div',{class:'gdie gd'+g.s+(g.v===g.s?' max':g.v===1?' min':'')+(hit?' pick':''),title:'d'+g.s},el('b',{text:g.v}),el('small',{text:'d'+g.s}));
      if(hit)d.onclick=e=>{e.stopPropagation();gPick(hit)};s.append(d)});
    if(pk)s.onclick=()=>gPick('gigs');return s};
  return el('div',{class:'gmid2'},strip(1),strip(0));
}
function gFan(h,cards,my){
  const n=cards.length,mid=(n-1)/2;
  cards.forEach((c,i)=>{const a=(i-mid)*Math.min(7,40/Math.max(1,n)),y=Math.abs(i-mid)*Math.abs(i-mid)*2.2;
    const s=gK(c,{cls:'hc'});s.style.setProperty('--a',a+'deg');s.style.setProperty('--y',y+'px');s.style.zIndex=10+i;
    if(my&&gCanPlay(0,c))s.classList.add('can');
    if(!(GT.mode&&GT.mode.set&&GT.mode.set.has(c))){s.onclick=e=>{e.stopPropagation();gHandMenu(c,s)};
      if(my){s.draggable=true;s.ondragstart=e=>{GT.drag=c;e.dataTransfer.setData('text','c');document.querySelectorAll('#tab-game .gmat.me .gfield,#tab-game .gmat.me .geddz').forEach(z=>z.classList.add('drop'))};s.ondragend=()=>{setTimeout(()=>{if(GT.drag){GT.drag=null;gRender()}},50)}}}
    h.append(s)});
}
// ---------- menu przy karcie (dymek, nie okno) ----------
function gBubble(anchor,items){
  document.querySelectorAll('.gbub').forEach(x=>x.remove());items=items.filter(Boolean);if(!items.length)return;
  const r=anchor.getBoundingClientRect(),b=el('div',{class:'gbub'});
  items.forEach(([t,f,dis])=>{const x=el('button',{type:'button',class:dis?'mini':'primary',text:t,onclick:e=>{e.stopPropagation();b.remove();if(!dis)f()}});if(dis)x.disabled=true;b.append(x)});
  document.body.append(b);const bw=b.offsetWidth;b.style.left=Math.max(6,Math.min(innerWidth-bw-6,r.left+r.width/2-bw/2))+'px';b.style.top=Math.max(6,r.top-b.offsetHeight-8)+window.scrollY+'px';
  setTimeout(()=>document.addEventListener('click',()=>b.remove(),{once:true}),0);
}
function gHandMenu(c,s){
  const my=G.act===0&&!G.win&&!G.busy&&!GT.mode,k=gCost(0,c);
  gBubble(s,[my?['Zagraj ('+k+' €$)',()=>gAct(()=>gPlay(0,c)),!gCanPlay(0,c)]:null,my&&c.d.sell?['Sprzedaj (+1 €$)',()=>{gSell(0,c);gRender()},!gCanSell(0,c)]:null,['Podgląd',()=>gPreview(c.d,c)]]);
}
function gUnitMenu(u,s){
  const mine=u.o===0,my=mine&&G.act===0&&!G.win&&!G.busy&&!GT.mode,it=[];
  if(u.d.t==='L'&&!u.up){if(mine&&my&&gCanCall(0))it.push(['Przywołaj losową Legendę',()=>gAct(()=>gCall(0))]);return gBubble(s,it.length?it:[['Zakryta Legenda',()=>0,1]])}
  if(my){if(gCanAttack(u))it.push(['⚔ Atakuj',()=>gPickTarget(u)]);if(me(0).legends.includes(u)&&gCanSolo(0,u))it.push(['GO SOLO ('+gSoloCost(0,u)+' €$)',()=>gAct(()=>gSolo(0,u))]);
    if(gSpendables(0).includes(u))it.push(['{Spend}: zdolność',()=>gAct(()=>gUseSpend(0,u))]);u.gear.filter(g=>gSpendables(0).includes(g)).forEach(g=>it.push(['{Spend} '+gName(g),()=>gAct(()=>gUseSpend(0,g))]))}
  it.push(['Podgląd',()=>gPreview(u.d,u)]);gBubble(s,it);
}
function gPreview(d,u){
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'gprev2'},el('div',{class:'gzc big'},gFace(d,true)),el('div',{class:'gpt'},el('h3',{text:d.name+(d.sub?': '+d.sub:'')}),
    el('p',{class:'tl',text:TYPN[d.t]+' · '+(COLN[d.col]||'')+' · koszt '+(d.cost??'–')+(d.pow!=null?' · siła '+d.pow:'')+' · RAM '+(d.ram??'–')+(d.sell?' · SELL':'')}),
    d.cls.length?el('p',{class:'gcls',text:d.cls.join(' · ')}):null,gTextEl(d),u&&u.gear&&u.gear.length?el('p',{class:'tl',text:'Gear: '+u.gear.map(gName).join(', ')}):null,
    el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()})));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(box);document.body.append(ov);
}
function gPileShow(list,t){const ov=el('div',{class:'artov gov'}),b=el('div',{class:'artbox gpileov'},el('h3',{text:t}));const g=el('div',{class:'gpgrid'});list.slice().reverse().forEach(c=>{const s=gK(c);s.onclick=()=>gPreview(c.d,c);g.append(s)});b.append(g,el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()}));ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(b);document.body.append(ov)}
function gToast(t){const x=el('div',{class:'gtoast',text:t});document.body.append(x);setTimeout(()=>x.remove(),2600)}
// ---------- wybór na planszy ----------
const gOnBoard=x=>typeof x==='number'||x==='gigs'||(x&&x.d&&G.p.some(p=>p.field.includes(x)||p.legends.includes(x)||p.hand.includes(x)&&p.o===0))||(x&&x.g&&x.g.s)||(x&&x.s&&x.v!=null);
function gUiChoose(o,opts,q,optional){
  return new Promise(res=>{
    const board=opts.every(gOnBoard);
    GT.mode={q,optional,res,set:board?new Set(opts):null,opts,dice:opts.every(x=>typeof x==='number')};
    gZoom(null);gRender();
    const f=document.querySelector('#tab-game .gtboard .pick, #tab-game .gbanner');if(f)f.scrollIntoView({block:'nearest',behavior:'smooth'});
  });
}
function gPick(x){const m=GT.mode;if(!m)return;GT.mode=null;gRender();m.res(x&&x.label!=null&&x.v!=null?x.v:x)}
function gBanner(){
  const m=GT.mode,b=el('div',{class:'gbanner'+(m.dice?' dice':'')},el('b',{text:m.pay?'Zapłać '+m.n+' €$ — kliknij Eddies lub Legendy do obrócenia ('+m.chosen.length+'/'+m.n+')':m.q}));
  if(m.pay){b.append(el('button',{type:'button',class:'primary',text:'Automatycznie',onclick:()=>{m.chosen=gAutoPay(0,m.n);gPayDone()}}),el('button',{type:'button',class:'mini',text:'Anuluj',onclick:()=>{GT.mode=null;gRender();m.res(null)}}));return b}
  if(!m.set){const row=el('div',{class:'gbopts'});m.opts.forEach(x=>{if(x&&x.d){const s=gK(x);s.onclick=()=>gPick(x);s.classList.add('pick');row.append(s)}else row.append(el('button',{type:'button',class:'primary',text:x&&x.label!=null?x.label:typeof x==='number'?'d'+x:String(x),onclick:()=>gPick(x)}))});b.append(row)}
  if(m.optional)b.append(el('button',{type:'button',class:'mini',text:'Pomiń',onclick:()=>gPick(null)}));
  return b;
}
// ---------- płacenie ----------
function gAutoPay(o,n){const p=me(o),out=[];for(const e of p.eddies)if(out.length<n&&!e.spent)out.push(e);for(const l of p.legends.filter(l=>!l.up))if(out.length<n&&!l.spent)out.push(l);for(const l of p.legends)if(out.length<n&&!l.spent&&!out.includes(l))out.push(l);return out}
function gUiPay(o,n){
  const p=me(o),src=p.eddies.filter(e=>!e.spent).concat(p.legends.filter(l=>!l.spent));
  if(src.length===n)return Promise.resolve(src);
  return new Promise(res=>{GT.mode={pay:1,n,src,chosen:[],res};gRender()});
}
function gPayToggle(x){const m=GT.mode;const i=m.chosen.indexOf(x);if(i>=0)m.chosen.splice(i,1);else if(m.chosen.length<m.n)m.chosen.push(x);if(m.chosen.length===m.n)return gPayDone();gRender()}
function gPayDone(){const m=GT.mode;GT.mode=null;m.res(m.chosen)}
// ---------- zapowiedzi ruchów (bot i Ty) ----------
async function gAnnounce(o,c,what){
  if(G.fast)return;gRender();
  const ov=el('div',{class:'gann'+(o?' bot':'')},el('div',{class:'gzc'},gFace(c.d,true)),el('div',{class:'gannt',text:G.p[o].name+' '+what}));
  document.body.append(ov);await new Promise(r=>setTimeout(r,o?1500:700));ov.classList.add('out');setTimeout(()=>ov.remove(),300);
}
// ---------- start, mulligan, pętla ----------
async function gStart(deck){
  document.querySelectorAll('.gov').forEach(x=>x.remove());
  const pool=gDecks().filter(d=>d.starter&&!gDeckCheck(d).length),bot=pool[Math.floor(Math.random()*pool.length)];
  const pname=(()=>{try{return accGet().nick}catch(e){return ''}})()||'Ty';
  gNew({...deck,name:pname},{...bot,name:'Bot · '+bot.name.replace(/^[⭐🏆] /,'').split(' — ')[0]},{lvl:GSVlvl()});
  G.p[1].bot=true;GV.scr='table';G.ui={choose:gUiChoose,reaction:gUiReaction,pay:gUiPay,announce:gAnnounce};G.onUpd=gRender;G.onEnd=gOnEnd;G.onLog=()=>{const lg=document.querySelector('#tab-game .gtlog');if(lg){lg.append(el('div',{text:G.log[G.log.length-1]}));lg.scrollTop=lg.scrollHeight}};gQuest('games',1);
  gRender();if(await gMulligan()){const p=G.p[0];p.deck.push(...p.hand);p.hand=[];gShuf(p.deck);gDraw(0,6,true);gLog('Mulligan: nowa ręka.');gRender();await gMulligan(true)}
  gLoop();
}
function gMulligan(after){
  return new Promise(res=>{
    const hand=G.p[0].hand,ov=el('div',{class:'gmull'}),fan=el('div',{class:'gmfan'});
    hand.forEach((c,i)=>{const a=(i-(hand.length-1)/2)*8,y=Math.abs(i-(hand.length-1)/2)**2*4;const w=el('div',{class:'gmc',style:'--a:'+a+'deg;--y:'+y+'px;z-index:'+(10+i)},gFace(c.d,true));fan.append(w)});
    const done=v=>{ov.classList.add('out');setTimeout(()=>ov.remove(),250);res(v)};
    ov.append(el('h2',{text:after?'Twoja nowa ręka':'Twoja ręka startowa'}),fan,
      el('div',{class:'gmbtns'},after?el('button',{type:'button',class:'primary',text:'Gramy! ▶',onclick:()=>done(0)}):el('button',{type:'button',class:'primary',text:'Zostaw rękę ▶',onclick:()=>done(0)}),after?null:el('button',{type:'button',class:'',text:'Mulligan*',onclick:()=>done(1)})),
      after?null:el('p',{class:'gmnote',text:'* Mulligan — raz na początku gry możesz wtasować całą rękę z powrotem do talii i dobrać 6 nowych kart.'}),
      el('p',{class:'gmnote',text:(G.first===0?'Zaczynasz Ty — Twoje 2 lewe Legendy są zużyte w 1. turze.':'Zaczyna bot.')+' Najedź na kartę, by ją przeczytać.'}));
    document.body.append(ov);
  });
}
async function gAct(f){if(G.busy||G.win)return;G.busy=true;document.querySelectorAll('.gbub').forEach(x=>x.remove());try{await f()}catch(e){console.error(e)}G.busy=false;gRender()}
async function gPickTarget(u){const t=await gUiChoose(0,gTargets(u),'Wybierz cel ataku: '+gName(u)+' (siła '+gPow(u,{att:1})+') — podświetlone',true);if(t)gAct(()=>gAttack(u,t))}
