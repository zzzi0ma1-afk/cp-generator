let GME=0;   // czyj widok (0 = Ty; w trybie hot-seat zmienia się co turę)
/* AFTERLIFE 2.38 — stół jak prawdziwa mata (fixer z lewej, pole, Legendy + Eddies pod polem, talia/trash z prawej, paski gigów przy krawędzi),
   duże karty z obrazkami, wachlarz ręki, wybór kliknięciem na planszy (bez okienek), płacenie wybranymi kartami, przeciąganie,
   mulligan z kartami przed oczami, dziennik z lewej, zapowiedzi ruchów bota. Nadpisuje funkcje stołu z 87-game-ui.js. */
let GT={mode:null,sel:null,drag:null,zoomOff:false,gseen:new WeakSet(),gval:new WeakMap()};
const MATS=[{id:'std',n:'Night City (standard)',c:0,bg:'radial-gradient(ellipse at 50% 40%,#0d2a2a,#05090c 70%)'},
  {id:'arasaka',n:'Arasaka Tower',c:250,bg:'radial-gradient(ellipse at 50% 30%,#3a0710,#0b0204 70%)'},
  {id:'afterlife',n:'Bar Afterlife',c:250,bg:'radial-gradient(ellipse at 30% 30%,#2b1640,#07040c 70%)'},
  {id:'badlands',n:'Badlands',c:250,bg:'radial-gradient(ellipse at 50% 60%,#3b2a0c,#0c0803 72%)'},
  {id:'net',n:'Blackwall (Net)',c:400,bg:'repeating-linear-gradient(0deg,rgba(255,0,60,.06) 0 2px,transparent 2px 22px),radial-gradient(ellipse at 50% 50%,#2a0410,#050002 70%)'}];
const gMat=()=>MATS.find(m=>m.id===GSV.mat)||MATS[0];
// ---------- obrazki kart ----------
const GIMG={},GOK=new Set();
function gImgUrl(d,cb){
  if(GIMG[d.slug]!==undefined)return cb(GIMG[d.slug]);
  const c=typeof bySlug!=='undefined'&&bySlug[d.slug];
  if(c&&c.img){GIMG[d.slug]=artUrl(c.img);return cb(GIMG[d.slug])}
  if(c&&typeof resolveArt==='function')resolveArt(c).then(f=>{GIMG[d.slug]=f?artUrl(f):'';cb(GIMG[d.slug])}).catch(()=>cb(''));else cb('');
}
function gFace(d,big){
  const w=el('div',{class:'gkf'});const cu=GIMG[d.slug];if(cu&&GOK.has(cu)){const im=new Image();im.referrerPolicy='no-referrer';im.draggable=false;im.alt=d.name;im.src=cu;w.append(im);if(big)gTrOver(w,d);return w}
  const ph=()=>{w.textContent='';w.append(el('div',{class:'gkph'},el('b',{text:d.name}),el('span',{text:d.sub||''}),el('small',{text:TYPN[d.t]})))};ph();
  gImgUrl(d,u=>{if(!u)return;const im=new Image();im.referrerPolicy='no-referrer';im.decoding='async';im.draggable=false;im.alt=d.name;im.onload=()=>{GOK.add(u);w.textContent='';w.append(im);if(big)gTrOver(w,d)};im.src=u});
  if(big&&!GIMG[d.slug])gTrOver(w,d);
  return w;
}
function gTrOver(w,d){   // tłumaczenie „na karcie”: polski tekst w miejscu ramki z opisem
  if(!GSV.tr||!GPL||!GPL[d.slug])return;const o=el('div',{class:'gkpl'+(d.t==='L'?' leg':'')});gTextEl(d).childNodes.forEach(n=>o.append(n.cloneNode(true)));w.append(o);
}
// 2.42: przewidywany wynik walki (bez reakcji rywala) - plakietka na celu ataku
function gFore(a,b){
  const pa=Math.max(0,gPow(a,{att:1,fight:1,vs:b})),pb=Math.max(0,gPow(b,{fight:1,vs:a})),ha=GC[a.d.slug],hb=GC[b.d.slug];
  let r=pa>pb?1:pa<pb?-1:0;if(ha&&ha.winsVs&&ha.winsVs(a,b))r=1;if(hb&&hb.winsVs&&hb.winsVs(b,a))r=-1;
  return r>0?['w','WYGRASZ '+pa+':'+pb]:r<0?['l','PRZEGRASZ '+pa+':'+pb]:['d',(pa?'REMIS - giną obie ':'REMIS ')+pa+':'+pb];
}
// ---------- karta na stole ----------
function gK(u,opt){
  opt=opt||{};const d=u.d,back=opt.back;
  const k=el('div',{class:'gk c'+d.col+(back?' back':'')+(u.lag&&!gAdrNow(u)&&!u.solo&&!back?' lag':'')});
  if(back)k.classList.add(d.t==='L'?'bl':'by');
  else{k.append(gFace(d));const pw=(d.t==='U'||u.solo)&&G?gPowSafe(u):null;
    if(pw!=null)k.append(el('span',{class:'gkp'+(pw>(d.pow||0)?' up':pw<(d.pow||0)?' dn':''),text:pw}));
    if(u.gear&&u.gear.length)k.append(el('span',{class:'gkg',text:'⚙'+u.gear.length}));

    if(u.flags&&u.flags.must)k.append(el('span',{class:'gkl must',text:'MUSI ATAKOWAĆ'}));
    k.onmouseenter=()=>gZoom(d,u);k.onmouseleave=()=>gZoom(null)}
  const s=el('div',{class:'gs'+(u.spent?' spent':'')+(opt.cls?' '+opt.cls:'')},k);if(u.id&&!opt.noid)s.dataset.gid=u.id;
  if(!back&&u.lag&&!gAdrNow(u)&&!u.solo&&G&&G.p.some(p=>p.field.includes(u)))s.append(el('span',{class:'glag',title:'Lag — w turze zagrania nie atakuje',text:'LAG'}));
  if(!back&&!GT.mode&&G&&!G.win&&G.act===GME&&!G.busy&&(G.p[GME].field.includes(u)||G.p[GME].legends.includes(u))&&gCanAttack(u)){s.classList.add('rdy');s.append(el('span',{class:'grdy',title:'Może atakować — kliknij',text:'⚔'}))}
  if(!back&&u.gear&&u.gear.length)s.append(el('div',{class:'ggears'},...u.gear.map(g=>el('div',{class:'ggear1',title:'Podgląd: '+gName(g),onclick:e=>{e.stopPropagation();gPreview(g.d,g)},onmouseenter:()=>gZoom(g.d,g),onmouseleave:()=>gZoom(null)},gFace(g.d)))));   // 2.41: broń widoczna przy karcie
  if(back&&u.d.t==='L'&&u.flags&&u.flags.seen&&u.o===GME){s.append(el('span',{class:'gseen',title:'Podejrzana Legenda: '+gName(u),text:'👁'}));k.onmouseenter=()=>gZoom(d,u);k.onmouseleave=()=>gZoom(null)}
  if(GT.mode&&GT.mode.set&&GT.mode.set.has(u)){s.classList.add('pick');s.onclick=e=>{e.stopPropagation();gPick(u)};const f=GT.from;if(f&&f.d&&u.o!==f.o&&G.p[u.o].field.includes(u)){const r=gFore(f,u);s.append(el('span',{class:'gfore '+r[0],text:r[1]}))}}
  if(GT.mode&&GT.mode.pay&&GT.mode.src.includes(u)){s.classList.add('pick');if(GT.mode.chosen.includes(u))s.classList.add('chosen');s.onclick=e=>{e.stopPropagation();gPayToggle(u)}}
  return s;
}
function gZoom(d,u){
  let z=document.querySelector('.gzoom');if(!d||matchMedia('(hover:none)').matches){if(z)z.remove();return}
  if(!z){z=el('div',{class:'gzoom'});document.body.append(z)}z.textContent='';
  z.append(el('div',{class:'gzc'},gFace(d,true)),el('div',{class:'gzt'},el('b',{text:d.name+(d.sub?': '+d.sub:'')}),el('span',{class:'tl',text:TYPN[d.t]+' · koszt '+(d.cost??'–')+(d.pow!=null?' · siła '+d.pow:'')+' · RAM '+(d.ram??'–')+(d.sell?' · SELL':'')}),
    u&&u.gear&&u.gear.length?el('span',{class:'tl',text:'Gear: '+u.gear.map(gName).join(', ')}):null,...gKwHelp(d)));
}
// ---------- render ----------
function gRender(){
  if(!G||!GEL)return;const my=G.act===GME&&!G.win&&!G.busy&&!GT.mode;const sx=GEL.scrollTop;const flip=gFlipFirst();GEL.textContent='';gWinOn(true);GEL.style.setProperty('--cz',GSV.csz||1);{const sl=gSlv();GEL.style.setProperty('--slv',sl.bg);GEL.style.setProperty('--slvb',sl.b);GEL.classList.toggle('gslvx',sl.id!=='red')}
  const head=el('div',{class:'ghead'},el('div',{class:'glogo'},el('b',{text:'AFTERLIFE'}),el('span',{text:'Tura '+G.turn+(G.over?' · DOGRYWKA':'')+' · '+(G.win?'koniec gry':GT.watch?'tura: '+G.p[G.act].name:G.act===GME?'Twoja tura':GT.net?'tura rywala':'tura bota')})),
    el('div',{class:'gwallet'},el('button',{type:'button',class:'mini gicon gmore',title:'Więcej opcji',text:'⚙',onclick:e=>{e.stopPropagation();GEL.classList.toggle('gshowopt')}}),el('button',{type:'button',class:'mini gicon',title:'Podpowiedź ruchu (H)',text:'💡',onclick:e=>{e.stopPropagation();gSuggest()}}),el('button',{type:'button',class:'mini gicon',title:'Emotki',text:'💬',onclick:e=>{e.stopPropagation();gBubble(e.currentTarget,GEMO.map(t=>[t,()=>gEmote(t)]))}}),el('button',{type:'button',class:'mini gicon',title:'Sterowanie',text:'?',onclick:gHelp}),el('button',{type:'button',class:'mini gicon',title:'Rozmiar kart',text:'Karty '+({1:'M',0.88:'S',1.14:'L'}[GSV.csz||1]||'M'),onclick:()=>{const o=[0.88,1,1.14],i=o.indexOf(GSV.csz||1);GSV.csz=o[(i+1)%3];gsSave();gRender()}}),el('button',{type:'button',class:'mini gicon'+(GSV.autoend?'':' off'),title:'Auto-koniec tury, gdy nie masz już ruchów: '+(GSV.autoend?'wł.':'wył.'),text:'⏭',onclick:()=>{GSV.autoend=GSV.autoend?0:1;gsSave();gToast('Auto-koniec tury: '+(GSV.autoend?'włączony':'wyłączony'));gRender()}}),el('button',{type:'button',class:'mini gicon',title:'Tempo animacji',text:(GSV.spd===.5?'⏩ ×2':'▶ ×1'),onclick:()=>{GSV.spd=GSV.spd===.5?1:.5;gsSave();gRender()}}),el('button',{type:'button',class:'mini gicon'+(GSV.mus?'':' off'),title:'Muzyka tła',text:'🎵',onclick:()=>{GSV.mus=GSV.mus?0:1;gsSave();gMusic(!!GSV.mus);gRender()}}),el('button',{type:'button',class:'mini gicon',title:'Dźwięk i muzyka',text:GSV.snd===0?'🔇':'🔊',onclick:e=>{e.stopPropagation();gSndPanel(e.currentTarget)}}),el('button',{type:'button',class:'mini grep',text:'⚑ Zgłoś',onclick:()=>gReport()}),
      el('label',{class:'gtr'},(()=>{const c=el('input',{type:'checkbox'});c.checked=GSV.tr;c.onchange=()=>{GSV.tr=c.checked;gsSave();gRender()};return c})(),' Tłumacz karty (PL)'),
      el('button',{type:'button',class:'mini gicon',title:'Pełny ekran',text:'⛶',onclick:()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else GEL.requestFullscreen&&GEL.requestFullscreen().catch(()=>{})}}),
      el('button',{type:'button',class:'mini',text:'Poddaj się',onclick:e=>{e.stopPropagation();gBubble(e.currentTarget,[['Tak, poddaję partię',()=>gDo('quit')],['Gram dalej',()=>0]])}})));
  const log=el('div',{class:'gtlog'},el('h4',{text:'Przebieg gry'}),...G.log.map(t=>el('div',{class:(t.startsWith('—')?'gtl-t':t.startsWith(G.p[1-GME].name)?'gtl-b':'')+(t.includes(' kradnie gig')?' gtl-s':''),text:t})));
  const board=el('div',{class:'gtboard',style:'--matbg:'+gMat().bg});
  board.append(gMatEl(1-GME),gMidEl(),gMatEl(GME));
  if(GT.mode)board.append(gBanner());
  const hand=el('div',{class:'gthand'+(GT.mode?' dim':'')});gFan(hand,G.p[GME].hand,my);
  const bar=el('div',{class:'gtbar'},el('div',{class:'gmoney',title:'Dostępne €$ (niezużyte Eddies i Legendy)'},el('b',{text:gMoney(GME)}),el('small',{text:'€$'})),
    (()=>{const x=el('button',{type:'button',class:'mini',text:gFreeCall(GME)?'Przywołaj Legendę (za darmo)':'Przywołaj Legendę (1 €$)',onclick:()=>gDo('call')});x.disabled=!(my&&gCanCall(GME));return x})(),
    GT.mode?null:el('span',{class:'gtinfo'+(my&&!gHint().n?' done':''),text:G.win?'':G.act===GME?gHint().t:'Rywal wykonuje ruch…'}),
    (()=>{const x=el('button',{type:'button',class:'primary gend'+(my&&!gHint().n?' glow':''),text:G.win?'Koniec gry':G.act===GME?'Koniec tury ▶':GT.hot||GT.net?'Tura rywala…':'Tura bota…',onclick:ev=>{const m=G.p[GME].field.find(u=>u.flags.must&&gCanAttack(u));if(m)return gToast(gName(m)+' musi zaatakować w tej turze.');const fin=()=>gDo('end');const ra=G.p[GME].field.filter(u=>gCanAttack(u)&&gPow(u,{att:1})>0).length;if(ra&&GT.endAsk!==G.turn){GT.endAsk=G.turn;ev.stopPropagation();return gBubble(ev.currentTarget,[[ra+(ra>1?' jednostki mogą':' jednostka może')+' jeszcze atakować',()=>0,1],['Zakończ mimo to',fin],['Wracam do gry',()=>0]])}fin()}});x.disabled=!my;return x})());
  GEL.append(head,el('div',{class:'gtwrap'},log,el('div',{class:'gtmain'},board,bar,hand)));
  const lg=GEL.querySelector('.gtlog');lg.scrollTop=lg.scrollHeight;GEL.scrollTop=sx;gFlipLast(flip);gArrow();setTimeout(gTips,400);if(GT.tut)gTutTick();gAutoEnd();if(GT.net==='host')gNetPush();GEL.classList.toggle('gperil',!G.win&&G.p[1-GME].gigs.length>=6);GEL.classList.toggle('gnear',!G.win&&G.p[GME].gigs.length>=6);
}
function gMatEl(o){
  const p=G.p[o],mine=o===GME,my=mine&&G.act===GME&&!G.win&&!G.busy&&!GT.mode;
  // fixer
  const fx=el('div',{class:'gz gfix'+(GT.mode&&GT.mode.dice&&mine?' focus':'')},el('span',{class:'gzl',text:'FIXER'}));
  [20,12,10,8,6,4].forEach(s=>{const has=p.fixer.includes(s),pk=mine&&GT.mode&&GT.mode.set&&GT.mode.set.has(s);
    const d=el('div',{class:'gdi'+(has?'':' used')+(pk?' pick':''),text:'D'+s});if(pk)d.onclick=()=>gPick(s);fx.append(d)});
  // pole
  const field=el('div',{class:'gz gfield'+(GT.drag&&mine?' drop':'')},el('span',{class:'gzl',text:'FIELD'}));
  p.field.forEach(u=>{const s=gK(u);if(my&&(gCanAttack(u)||gSpendables(GME).includes(u)))s.classList.add('can');if(!s.onclick)s.onclick=()=>gUnitMenu(u,s);field.append(s)});
  if(mine){field.dataset.drop='play';if(!p.field.length&&my)field.append(el('span',{class:'gempty',text:'Przeciągnij tu kartę z ręki, żeby ją zagrać'}))}
  // legendy
  const legs=el('div',{class:'gz glegz'},el('span',{class:'gzl',text:'LEGENDS'}));
  p.legends.forEach(l=>{const s=gK(l,{back:!l.up});if(!s.onclick)s.onclick=()=>gUnitMenu(l,s);legs.append(s)});
  // eddies
  const ed=el('div',{class:'gz geddz'+(GT.drag&&mine&&!p.sold?' drop':'')},el('span',{class:'gzl',text:'EDDIES · '+p.eddies.filter(e=>!e.spent).length+'/'+p.eddies.length}));
  p.eddies.forEach(e=>{const s=el('div',{class:'gs ed'+(e.spent?' spent':'')},el('div',{class:'gk back by'}));s.dataset.gid=e.c?e.c.id:e.id;
    if(GT.mode&&GT.mode.pay&&GT.mode.src.includes(e)){s.classList.add('pick');if(GT.mode.chosen.includes(e))s.classList.add('chosen');s.onclick=()=>gPayToggle(e)}ed.append(s)});
  if(mine){ed.dataset.drop='sell';if(!p.eddies.length&&my&&!p.sold)ed.append(el('span',{class:'gempty',text:'Upuść tu kartę z SELL: +1 €$ na stałe'}))}
  const side=el('div',{class:'gz gside2'},el('div',{class:'gpile',title:'Talia'},el('div',{class:'gk back by'},el('b',{class:'gdcnt',text:p.deck.length})),el('span',{class:'gzl',text:'DECK '+p.deck.length})),
    el('div',{class:'gpile',title:'Trash'},p.trash.length?gK(p.trash[p.trash.length-1],{noid:1}):el('div',{class:'gk empty'}),el('span',{class:'gzl',text:'TRASH '+p.trash.length})));
  side.querySelectorAll('.gpile')[1].onclick=()=>gPileShow(p.trash,'Trash — '+p.name);
  const m=el('div',{class:'gmat'+(mine?' me':' op')},fx,el('div',{class:'gmain'},mine?field:el('div',{class:'gmrow'},legs,ed),mine?el('div',{class:'gmrow'},legs,ed):field),side);
  const nm=el('div',{class:'gmname'},mine&&!GT.hot&&!GT.net?el('span',{class:'grkb r'+gRank(GSV.rp).i,title:'Ranga: '+gRank(GSV.rp).n,text:gRank(GSV.rp).n}):null,!mine&&!GT.hot&&!GT.net?(l=>el('span',{class:'grkb bl'+l,title:'Poziom bota',text:['','Łatwy','Średni','Trudny','Koszmar'][l]||''}))(p.lvl||G.opt.lvl||2):null,el('b',{text:p.name+(G.act===o&&!G.win?' ◀':'')}),!mine&&G.act===o&&!G.win?el('span',{class:'gthink',text:'myśli'}):null,el('span',{text:'Ręka '+p.hand.length+' · ☆ '+(gCred(o)??0)+' · €$ '+gMoney(o)}));
  if(!mine){const oh=el('div',{class:'gophand'});p.hand.forEach((c,i)=>{const b=el('div',{class:'gs ophc',style:'--a:'+((i-(p.hand.length-1)/2)*5)+'deg'},el('div',{class:'gk back by'}));b.dataset.gid=c.id;oh.append(b)});nm.append(oh)}
  m.prepend(nm);
  return m;
}
function gMidEl(){
  const strip=o=>{const p=G.p[o],pk=GT.mode&&GT.mode.set&&GT.mode.set.has('gigs')&&o!==GME;
    const dg=p.gigs.length>=6;const s=el('div',{class:'ggs'+(pk?' pick':'')+(dg?' gdanger'+((o!==GME)?' op':''):'')},el('span',{class:'gzl',text:((o!==GME)?'RIVAL GIGS':'YOUR GIGS')+' · '+p.gigs.length+'/7'},dg?el('em',{class:'gdw',text:(p.gigs.length>=7?((o!==GME)?' — RYWAL WYGRA NA POCZĄTKU SWOJEJ TURY! Ukradnij gig!':' — wygrywasz na początku swojej tury!'):dg?((o!==GME)?' — rywalowi brakuje 1 gigu!':' — brakuje Ci 1 gigu!'):'')}):null));
    p.gigs.forEach(g=>{const hit=GT.mode&&GT.mode.set&&[...GT.mode.set].find(x=>x===g||(x&&x.g===g));
      const d=el('div',{class:'gdie gd'+g.s+(g.v===g.s?' max':g.v===1?' min':'')+(hit?' pick':''),title:'d'+g.s},el('b',{text:g.v}),el('small',{text:'d'+g.s}));
      if(!GT.gseen.has(g)){GT.gseen.add(g);d.classList.add('newgig')}if(GT.gval.get(g)!==undefined&&GT.gval.get(g)!==g.v)d.classList.add(GT.gval.get(g)<g.v?'gup':'gdn');GT.gval.set(g,g.v);
      if(hit)d.onclick=e=>{e.stopPropagation();gPick(hit)};s.append(d)});
    if(pk)s.onclick=()=>gPick('gigs');return s};
  return el('div',{class:'gmid2'},strip(1-GME),strip(GME));
}
function gFan(h,cards,my){
  const n=cards.length,mid=(n-1)/2;
  if(GT.watch){cards.forEach((c,i)=>{const a=(i-mid)*Math.min(7,40/Math.max(1,n)),y=Math.abs(i-mid)*Math.abs(i-mid)*2.2,s=el('div',{class:'gs hc gwbk'},el('div',{class:'gk back by'}));   // 1.0216: pokaz - ręka zakryta
    s.dataset.gid=c.id;s.style.setProperty('--a',a+'deg');s.style.setProperty('--y',y+'px');s.style.zIndex=10+i;h.append(s)});return}
  cards.forEach((c,i)=>{const a=(i-mid)*Math.min(7,40/Math.max(1,n)),y=Math.abs(i-mid)*Math.abs(i-mid)*2.2;
    const s=gK(c,{cls:'hc'});s.style.setProperty('--a',a+'deg');s.style.setProperty('--y',y+'px');s.style.zIndex=10+i;
    if(my&&gCanPlay(GME,c))s.classList.add('can');
    if(!(GT.mode&&GT.mode.set&&GT.mode.set.has(c))){s.onclick=e=>{e.stopPropagation();gHandMenu(c,s)};
      if(my){s.onpointerdown=e=>gDragStart(e,c,s)}}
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
  const my=G.act===GME&&!G.win&&!G.busy&&!GT.mode,k=gCost(GME,c);
  gBubble(s,[my?['Zagraj ('+k+' €$)',()=>gDo('play',c),!gCanPlay(GME,c)]:null,my&&c.d.sell?['Sprzedaj (+1 €$)',()=>gDo('sell',c),!gCanSell(GME,c)]:null,['Podgląd',()=>gPreview(c.d,c)]]);
}
function gUnitMenu(u,s){
  const mine=u.o===GME,my=mine&&G.act===GME&&!G.win&&!G.busy&&!GT.mode,it=[];
  if(u.d.t==='L'&&!u.up){if(mine&&my&&gCanCall(GME))it.push(['Odkryj tę Legendę ('+(gFreeCall(GME)?'za darmo':'1 €$')+')',()=>gDo('call',u)]);if(mine&&u.flags.seen)it.push(['Podgląd',()=>gPreview(u.d)]);return gBubble(s,it.length?it:[['Zakryta Legenda',()=>0,1]])}
  if(my){if(gCanAttack(u))it.push(['⚔ Atakuj (siła '+gPow(u,{att:1})+')',()=>gPickTarget(u)]);if(me(GME).legends.includes(u)&&gCanSolo(GME,u))it.push(['GO SOLO ('+gSoloCost(GME,u)+' €$)',()=>gDo('solo',u)]);
    if(gSpendables(GME).includes(u))it.push(['{Spend}: zdolność',()=>gDo('spend',u)]);u.gear.filter(g=>gSpendables(GME).includes(g)).forEach(g=>it.push(['{Spend} '+gName(g),()=>gDo('spend',g)]))}
  it.push(['Podgląd',()=>gPreview(u.d,u)]);u.gear.forEach(g=>it.push(['Podgląd: ⚙ '+gName(g),()=>gPreview(g.d,g)]));gBubble(s,it);
}
function gPreview(d,u){
  const ov=el('div',{class:'artov gov'}),box=el('div',{class:'gprev2'},el('div',{class:'gzc big'},gFace(d,true)),el('div',{class:'gpt'},el('h3',{text:d.name+(d.sub?': '+d.sub:'')}),
    el('p',{class:'tl',text:TYPN[d.t]+' · '+(COLN[d.col]||'')+' · koszt '+(d.cost??'–')+(d.pow!=null?' · siła '+d.pow:'')+' · RAM '+(d.ram??'–')+(d.sell?' · SELL':'')}),
    d.cls.length?el('p',{class:'gcls',text:d.cls.join(' · ')}):null,gTextEl(d),u&&u.gear&&u.gear.length?el('div',{class:'gpgear'},el('small',{text:'ZAŁOŻONY GEAR — kliknij, by powiększyć'}),...u.gear.map(g=>el('div',{class:'gpgearc',title:gName(g),onclick:()=>gPreview(g.d,g)},gFace(g.d)))):null,
    el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()})));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(box);document.body.append(ov);
}
function gPileShow(list,t){const ov=el('div',{class:'artov gov'}),b=el('div',{class:'artbox gpileov'},el('h3',{text:t}));const g=el('div',{class:'gpgrid'});list.slice().reverse().forEach(c=>{const s=gK(c);s.onclick=()=>gPreview(c.d,c);g.append(s)});b.append(g,el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()}));ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(b);document.body.append(ov)}
function gToast(t){const x=el('div',{class:'gtoast',text:t});document.body.append(x);setTimeout(()=>x.remove(),2600)}
// ---------- wybór na planszy ----------
const gOnBoard=x=>typeof x==='number'||x==='gigs'||(x&&x.d&&G.p.some(p=>p.field.includes(x)||p.legends.includes(x)||p.hand.includes(x)&&p.o===GME))||(x&&x.g&&x.g.s)||(x&&x.s&&x.v!=null);
function gUiChoose(o,opts,q,optional){
  return new Promise(res=>{
    const board=opts.every(gOnBoard);
    if(GT.hot&&o!==GME)q=G.p[o].name+' — '+q;
    GT.mode={q,optional,res,set:board?new Set(opts):null,opts,dice:opts.every(x=>typeof x==='number')};
    gZoom(null);gRender();
    const f=document.querySelector('#tab-game .gtboard .pick, #tab-game .gbanner');if(f)f.scrollIntoView({block:'nearest',behavior:'smooth'});
  });
}
function gUiBlock(o,blk,q){return new Promise(res=>{gZoom(null);gSnd('hit');   // 2.41: wyraźne pytanie o blok
  GT.mode={q:'🛡 '+(GT.hot&&o!==GME?G.p[o].name+' — ':'')+q,optional:1,skip:'Nie blokuj',block:1,res,set:new Set(blk),opts:blk.map(u=>({label:'Zablokuj: '+gName(u)+' (siła '+gPow(u)+')',v:u}))};gRender()})}
function gPeek(o,list){return new Promise(res=>{const ov=el('div',{class:'gmull gpeek'});   // podgląd zakrytych Legend (Kiroshi, T-Bug)
  ov.append(el('h2',{text:list.length>1?'Twoje zakryte Legendy':'Twoja zakryta Legenda'}),el('div',{class:'gmfan'},...list.map(l=>el('div',{class:'gmc',style:'--a:0deg;--y:0px'},el('div',{class:'gmci'},gFace(l.d,true))))),el('p',{class:'gmnote',text:list.map(gName).join(' · ')+'. Rywal jej nie widzi. Znaczek 👁 przypomni Ci, która to.'}),
    el('div',{class:'gmbtns'},el('button',{type:'button',class:'primary',text:'Zapamiętane ▶',onclick:()=>{ov.remove();res()}})));document.body.append(ov)})}
function gPick(x){const m=GT.mode;if(!m)return;gSnd('pick');GT.from=null;gArrow();GT.mode=null;gRender();m.res(x&&x.label!=null&&x.v!=null?x.v:x)}
function gBanner(){
  const m=GT.mode,o=m.o??GME,b=el('div',{class:'gbanner'+(m.dice?' dice':'')+(m.block?' def':'')},el('b',{text:m.pay?'Zapłać '+m.n+' €$ — kliknij Eddies lub Legendy do obrócenia ('+m.chosen.length+'/'+m.n+')':m.q}));
  if(m.pay){b.append(el('button',{type:'button',class:'primary',text:'Automatycznie',onclick:()=>{m.chosen=gAutoPay(o,m.n);gPayDone()}}),el('button',{type:'button',class:'mini',text:'Anuluj',onclick:()=>{GT.mode=null;gRender();m.res(null)}}));return b}
  if(!m.set||m.block){const row=el('div',{class:'gbopts'});m.opts.forEach(x=>{if(x&&x.d){const s=gK(x);s.onclick=()=>gPick(x);s.classList.add('pick');row.append(s)}else row.append(el('button',{type:'button',class:'primary',text:x&&x.label!=null?x.label:typeof x==='number'?'d'+x:String(x),onclick:()=>gPick(x)}))});b.append(row)}
  if(m.optional)b.append(el('button',{type:'button',class:'mini',text:m.skip||'Pomiń',onclick:()=>gPick(null)}));
  return b;
}
// ---------- płacenie ----------
function gAutoPay(o,n){const p=me(o),out=[];for(const e of p.eddies)if(out.length<n&&!e.spent)out.push(e);for(const l of p.legends.filter(l=>!l.up))if(out.length<n&&!l.spent)out.push(l);for(const l of p.legends)if(out.length<n&&!l.spent&&!out.includes(l))out.push(l);return out}
function gUiPay(o,n){
  const p=me(o),src=p.eddies.filter(e=>!e.spent).concat(p.legends.filter(l=>!l.spent));
  return new Promise(res=>{GT.mode={pay:1,n,src,chosen:[],res,o};gZoom(null);gRender()});
}
function gPayToggle(x){const m=GT.mode;const i=m.chosen.indexOf(x);if(i>=0)m.chosen.splice(i,1);else if(m.chosen.length<m.n)m.chosen.push(x);if(m.chosen.length===m.n)return gPayDone();gRender()}
function gPayDone(){const m=GT.mode;GT.mode=null;m.res(m.chosen)}
// ---------- zapowiedzi ruchów (bot i Ty) ----------
async function gAnnounce(o,c,what,tgt){
  if(G.fast)return;gRender();if(tgt!==undefined)return gAtkShow(o,c,what,tgt);gSnd('play');
  const ov=el('div',{class:'gann'+((o!==GME)?' bot':'')+(c.d.t==='P'?' prog c'+c.d.col:'')},c.d.t==='P'?el('div',{class:'gburst'}):null,el('div',{class:'gzc'},gFace(c.d,true)),el('div',{class:'gannt',text:G.p[o].name+' '+what}));
  document.body.append(ov);
  if(o!==GME){const h=GEL.querySelector('.gophand'),z=ov.querySelector('.gzc');if(h&&z){const hr=h.getBoundingClientRect(),zr=z.getBoundingClientRect();
    z.animate([{transform:`translate(${hr.left+hr.width/2-zr.left-zr.width/2}px,${hr.top+hr.height/2-zr.top-zr.height/2}px) scale(.25) rotateY(180deg)`},{transform:'translate(0,0) scale(1.05) rotateY(0)',offset:.8},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)'})}}
  await gSleep((o!==GME)?1500:550);ov.classList.add('out');setTimeout(()=>ov.remove(),300);
}
// ---------- start, mulligan, pętla ----------
async function gStart(deck,chal){
  if(GT.net||NET.peer)gNetLeave();GT.net=null;GT.hot=null;GT.arena=null;GT.tut=null;GT.camp=null;GT.gh=[];GME=0;GT.deck=deck;GT.chal=chal||null;  document.querySelectorAll('.gov,.gover').forEach(x=>x.remove());
  const all=gDecks().filter(d=>d.starter&&!gDeckCheck(d).length),lv=GSVlvl(),tier=all.filter(d=>lv>=3?/🏆/u.test(d.name):lv===1?!/🏆/u.test(d.name):true),pool=tier.length?tier:all,bot=chal?chal.bot:pool[Math.floor(Math.random()*pool.length)];
  const pname=(()=>{try{return accGet().nick}catch(e){return ''}})()||GSV.nick||'Ty';
  gNew({...deck,name:pname},{...bot,name:chal?chal.name:GBOTN[Math.floor(Math.random()*GBOTN.length)]},{lvl:chal?(chal.lvl||3):GSVlvl()});if(G.opt.lvl===4)gDraw(1-GME,1,true);
  G.p[1-GME].bot=true;GV.scr='table';G.ui={choose:gUiChoose,reaction:gUiReaction,pay:gUiPay,block:gUiBlock,peek:gPeek,announce:gSafe(gAnnounce),turnStart:gSafe(gTurnBanner),roll:gSafe(gRollAnim),fight:gSafe(gFightAnim),steal:gSafe(gStealAnim),toast:gToast};G.onUpd=gRender;G.onEnd=gOnEnd;G.onLog=()=>{const lg=document.querySelector('#tab-game .gtlog');if(lg){lg.append(el('div',{text:G.log[G.log.length-1]}));lg.scrollTop=lg.scrollHeight}};gQuest('games',1);
  gRender();if(GSV.mus)gMusic(true);await gVsIntro(deck,bot);gShufAnim();if(await gMulligan()){const p=G.p[GME];p.deck.push(...p.hand);p.hand=[];gShuf(p.deck);gDraw(GME,6,true);gLog('Mulligan: nowa ręka.');gRender();await gMulligan(true)}
  gLoop();
}
function gMulligan(after){
  return new Promise(res=>{
    const hand=G.p[GME].hand,ov=el('div',{class:'gmull'}),fan=el('div',{class:'gmfan'});
    hand.forEach((c,i)=>{const a=(i-(hand.length-1)/2)*8,y=Math.abs(i-(hand.length-1)/2)**2*4;const w=el('div',{class:'gmc',style:'--a:'+a+'deg;--y:'+y+'px;z-index:'+(10+i)},el('div',{class:'gmci'},gFace(c.d,true)));fan.append(w)});
    const done=v=>{ov.classList.add('out');setTimeout(()=>ov.remove(),250);res(v)};
    gApp(ov,el('h2',{text:(GT.hot?G.p[GME].name+' — ':'')+(after?'Twoja nowa ręka':'Twoja ręka startowa')}),fan,
      el('div',{class:'gmbtns'},after?el('button',{type:'button',class:'primary',text:'Gramy! ▶',onclick:()=>done(0)}):el('button',{type:'button',class:'primary',text:'Zostaw rękę ▶',onclick:()=>done(0)}),after?null:el('button',{type:'button',class:'',text:'Mulligan*',onclick:()=>done(1)})),
      after?null:el('p',{class:'gmnote',text:'* Mulligan — raz na początku gry możesz wtasować całą rękę z powrotem do talii i dobrać 6 nowych kart.'}),
      el('p',{class:'gmnote',text:(G.first===GME?'Zaczynasz Ty — Twoje 2 lewe Legendy są zużyte w 1. turze.':GT.hot||GT.net?'Zaczyna '+G.p[1-GME].name+'.':'Zaczyna bot.')+''+(matchMedia('(hover:none)').matches?' Stuknij kartę, by ją p':' Najedź na kartę, by ją p')+'rzeczytać.'}));
    document.body.append(ov);
  });
}
async function gAct(f){if(G.busy||G.win)return;G.busy=true;document.querySelectorAll('.gbub').forEach(x=>x.remove());try{await f()}catch(e){console.error(e)}G.busy=false;gRender()}
async function gPickTarget(u){GT.from=u;const t=await gUiChoose(GME,gTargets(u),'Wybierz cel ataku: '+gName(u)+' (siła '+gPow(u,{att:1})+')'+(n=>gTargets(u).includes('gigs')?' - w strefie gigów kradnie '+(n>0?Math.floor(n/10)+1:0):'')(gPow(u,{att:1})),true);if(t&&GT.tut)GT.tutAtk=1;if(t)gDo('attack',u,t)}
// 2.41: wszystkie akcje gracza idą tędy; w grze online gość wysyła je do gospodarza (89-game-net.js)
function gDo(k,c,t){if(typeof gNetDo==='function'&&gNetDo(k,c,t))return;return gExec(GME,k,c,t)}
function gExec(o,k,c,t){
  if(k==='sell'){if(!gCanSell(o,c))return;gSell(o,c);gSnd('card');gRender();if(o===GME)gFloatAt('.gmat.me .geddz','+1 €$');return}
  if(k==='end'){if(gEndResolve&&G.act===o&&!G.busy){const r=gEndResolve;gEndResolve=null;r()}return}
  if(k==='quit'){gEnd(1-o,'poddanie');if(gEndResolve){const r=gEndResolve;gEndResolve=null;r()}return}
  return gAct(()=>k==='play'?gCanPlay(o,c)&&gPlay(o,c):k==='call'?gCanCall(o)&&gCall(o,false,c):k==='solo'?gCanSolo(o,c)&&gSolo(o,c):k==='spend'?gUseSpend(o,c):k==='attack'?gCanAttack(c)&&gAttack(c,t):0)}

// ---------- tryb okna gry: partia na całe okno, strona schowana ----------
function gWinOn(on){if(!GEL)return;GEL.classList.toggle('gwin',on);document.documentElement.classList.toggle('gwin-open',on)}

// ---------- animacje ----------
const gSleep=ms=>new Promise(r=>setTimeout(r,G&&G.fast?0:ms*(GSV.spd||1))).then(()=>GT.wpause?gWPause():0);   // 1.0216: pauza pokazu, gdy ramka jest poza ekranem
function gFlipFirst(){const m={};if(!GEL)return m;GEL.querySelectorAll('[data-gid]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)m[e.dataset.gid]={r,sp:e.classList.contains('spent'),field:!!e.closest('.gfield'),mine:!!e.closest('.gmat.me'),hand:!!e.closest('.gthand'),node:e.cloneNode(true)}});return m}
function gFlipLast(m){
  if(!m||matchMedia('(prefers-reduced-motion: reduce)').matches&&false)return;
  const seen=new Set();
  GEL.querySelectorAll('[data-gid]').forEach(e=>{const id=e.dataset.gid;seen.add(id);const o=m[id],r=e.getBoundingClientRect();
    if(o&&o.sp!==e.classList.contains('spent')){const k=e.querySelector('.gk');if(k){const a=o.sp?90:0,b=o.sp?0:90;k.animate([{transform:`translate(-50%,-50%) rotate(${a}deg)`},{transform:`translate(-50%,-50%) rotate(${b}deg)`}],{duration:420,easing:'cubic-bezier(.3,1.3,.5,1)'})}}
    if(o&&!o.field&&e.closest('.gfield'))setTimeout(()=>{const f=el('span',{class:'gimpact'});e.append(f);setTimeout(()=>f.remove(),700)},380);
    if(o){const dx=o.r.left-r.left,dy=o.r.top-r.top;if(Math.abs(dx)+Math.abs(dy)>2)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)',composite:'add'})}
    else if(e.closest('.gfield')||e.closest('.glegz')){e.animate([{opacity:0,transform:'translateY(40px) scale(.6)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.3,.4,1)',composite:'add'})}
    else if(e.closest('.gthand')){if(!GT.sndDraw){GT.sndDraw=1;setTimeout(()=>{GT.sndDraw=0;gSnd('card')},60)}const dk=GEL.querySelector('.gmat.me .gpile');if(dk){const d=dk.getBoundingClientRect();e.animate([{transform:`translate(${d.left-r.left}px,${d.top-r.top}px) scale(.6)`,opacity:.3},{transform:'translate(0,0)',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)',composite:'add'})}}});
  // karty, które zniknęły z pola → lecą do trasha
  for(const id in m){const o=m[id];if(seen.has(id)||!o.field)continue;
    const tr=GEL.querySelector('.gmat.'+(o.mine?'me':'op')+' .gpile:last-child');if(!tr)continue;const t=tr.getBoundingClientRect();
    const g=o.node;g.classList.add('gghost');Object.assign(g.style,{position:'fixed',left:o.r.left+'px',top:o.r.top+'px',width:o.r.width+'px',height:o.r.height+'px',margin:0,zIndex:104,pointerEvents:'none'});document.body.append(g);
    g.animate([{transform:'none',opacity:1,filter:'brightness(2) saturate(0)'},{transform:'scale(1.1) rotate(-6deg)',opacity:1,offset:.25,filter:'brightness(1) saturate(0)'},{transform:`translate(${t.left-o.r.left}px,${t.top-o.r.top}px) scale(.55) rotate(20deg)`,opacity:.2}],{duration:800,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>g.remove()}
}
async function gTurnBanner(o){
  if(G.fast)return;gRender();gSnd('turn');const mine=o===GME;
  GT.tst=0;(GT.gh=GT.gh||[]).push([G.p[GME].gigs.length,G.p[1-GME].gigs.length]);
  if(GT.watch);else if(!mine)GT.lstart=G.log.length;else if(GT.lstart!=null){gRecap(G.log.slice(GT.lstart));GT.lstart=null}
  const b=el('div',{class:'gturn'+(mine?'':' op')},el('small',{text:'TURA '+G.turn+(G.over?' · DOGRYWKA':'')}),el('b',{text:GT.watch?G.p[o].name:mine?'TWOJA TURA':'TURA RYWALA'}));
  document.body.append(b);await gSleep(mine?1100:900);b.classList.add('out');setTimeout(()=>b.remove(),350);
}
async function gRollAnim(o,s,v){
  if(G.fast)return;
  const d=el('div',{class:'groll'+((o!==GME)?' op':'')},el('div',{class:'grd gd'+s},el('b',{text:'?'}),el('small',{text:'d'+s})),el('span',{text:G.p[o].name+' rzuca d'+s}));document.body.append(d);
  gSnd('roll');const b=d.querySelector('b');for(let i=0;i<12;i++){b.textContent=1+Math.floor(Math.random()*s);await gSleep(55+i*8)}
  b.textContent=v;d.classList.add('done');if(v===s){d.classList.add('max');d.prepend(el('i',{class:'grring'}));d.lastChild.textContent='MAX! '+G.p[o].name+' wyrzuca '+v+' na d'+s;gSnd('pick')}else if(v===1)d.classList.add('min');await gSleep(750);d.classList.add('out');setTimeout(()=>d.remove(),300);
}
async function gFightAnim(a,b,pa,pb){
  if(G.fast)return;const res=pa>pb?0:pb>pa?1:2;if(res<2)gBotSay((res===0?a:b).o!==GME?'kill':'lost');setTimeout(()=>gShake(Math.abs(pa-pb)>=4?2:1),450);
  const card=(u,p,w)=>el('div',{class:'gfc'+(w?' win':' lose')},el('div',{class:'gzc'},gFace(u.d)),el('b',{class:'gfp',text:p}));
  const ov=el('div',{class:'gfight'},card(a,pa,res===0),el('div',{class:'gvs',text:'VS'}),card(b,pb,res===1));document.body.append(ov);
  await gSleep(650);ov.classList.add('hit');gSnd('hit');await gSleep(900);ov.classList.add('out');setTimeout(()=>ov.remove(),300);
}
async function gStealAnim(att,g){
  if(G.fast)return;if(att.o===GME&&!GT.hot){GT.tst=(GT.tst||0)+1;if(GT.tst>=2)setTimeout(()=>gCombo(GT.tst),700)}gBotSay(att.o!==GME?'steal':'robbed');gShake(1);gRender();gSnd('steal');const from=[...GEL.querySelectorAll('.gmid2 .ggs')][att.o===GME?0:1],to=[...GEL.querySelectorAll('.gmid2 .ggs')][att.o===GME?1:0];if(!from||!to)return;
  const die=[...from.querySelectorAll('.gdie')].find(x=>x.textContent.startsWith(String(g.v)))||from;const r=die.getBoundingClientRect(),t=to.getBoundingClientRect();
  const f=el('div',{class:'gdie gfly'+(g.v===g.s?' max':'')},el('b',{text:g.v}),el('small',{text:'d'+g.s}));Object.assign(f.style,{position:'fixed',left:r.left+'px',top:r.top+'px',zIndex:106});document.body.append(f);
  await Promise.race([gSleep(1000),f.animate([{transform:'none'},{transform:`translate(${(t.left+t.width/2-r.left)/2}px,${(t.top-r.top)/2-60}px) scale(1.8) rotate(180deg)`},{transform:`translate(${t.left+t.width/2-r.left}px,${t.top+20-r.top}px) scale(1) rotate(360deg)`}],{duration:G.fast?1:750*(GSV.spd||1),easing:'cubic-bezier(.4,0,.2,1)'}).finished]).catch(()=>0);f.remove();gFloatAt(to,'+ GIG d'+g.s,1);
}

const gSafe=f=>async(...a)=>{document.querySelectorAll('.groll,.gann,.gfight,.gturn').forEach(x=>x.remove());try{await f(...a)}catch(e){console.error('anim',e)}};

// ---------- podpowiedź: co możesz teraz zrobić ----------
function gHint(){
  if(!G||G.act!==GME||G.win)return{n:0,t:''};const p=G.p[GME],out=[];
  const pl=p.hand.filter(c=>gCanPlay(GME,c)).length,at=p.field.filter(u=>gCanAttack(u)).length,sp=gSpendables(GME).length,so=p.legends.filter(l=>gCanSolo(GME,l)).length;
  if(pl)out.push('zagrać '+pl+(pl===1?' kartę':' karty'));if(at)out.push('zaatakować ('+at+')');if(sp)out.push('użyć {Spend} ('+sp+')');if(so)out.push('GO SOLO');
  if(gCanCall(GME))out.push('przywołać Legendę');if(!p.sold&&p.hand.some(c=>c.d.sell))out.push('sprzedać 1 kartę');
  return{n:pl+at+so,t:out.length?'Możesz: '+out.join(' · '):'Nic więcej nie zrobisz — zakończ turę ▶'};
}
// ---------- dźwięki (WebAudio, bez plików) ----------
let GAC=null;
function gSnd(k){
  if(GSV.snd===0||(G&&G.fast))return;try{GAC=GAC||new (window.AudioContext||window.webkitAudioContext)();const a=GAC,t=a.currentTime;
  const S={play:[[520,.0,.07,'triangle'],[780,.06,.09,'triangle']],card:[[300,0,.05,'square']],turn:[[392,0,.12,'sawtooth'],[587,.11,.18,'sawtooth']],
    roll:[[200,0,.03,'square'],[260,.05,.03,'square'],[320,.1,.03,'square'],[700,.2,.12,'triangle']],hit:[[110,0,.18,'sawtooth'],[70,.05,.25,'square']],
    win:[[523,0,.15,'triangle'],[659,.15,.15,'triangle'],[784,.3,.3,'triangle']],lose:[[300,0,.2,'sawtooth'],[220,.2,.35,'sawtooth']],steal:[[880,0,.06,'square'],[660,.07,.06,'square'],[990,.14,.12,'square']],pick:[[660,0,.04,'sine']],lvl:[[523,0,.1,'square'],[659,.08,.1,'square'],[784,.16,.1,'square'],[1047,.24,.35,'triangle'],[1319,.36,.4,'triangle']]}[k];
  if(!S)return;S.forEach(([f,d,l,w])=>{const o=a.createOscillator(),g=a.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(Math.max(.0002,.08*gVol()),t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+l);o.connect(g).connect(a.destination);o.start(t+d);o.stop(t+d+l+.02)})}catch(e){}
}

// ---------- ekran końca partii ----------
function gOnEnd(w){
  if(GT.net)return;
  if(GT.hot)return gHotEnd(w);
  if(GT.arena&&GSV.arena&&!(w.o<0)){const A=GSV.arena;A[w.o===GME?'w':'l']++;GSV.arbest=Math.max(GSV.arbest||0,A.w);if(A.w>=5||A.l>=3)A.done=1}
  const ed00=GSV.ed;const won=w.o===0,draw=w.o<0,ed=(won?((G.opt&&G.opt.lvl)===4?90:50):10)*(won&&gWknd()?2:1);if(!draw)GSV.stats[won?'w':'l']++;GSV.ed+=ed;if(!GT.hot){const me=G.p[GME].name+' zagrywa ';GSV.fcard=GSV.fcard||{};G.log.forEach(t=>{if(t.startsWith(me)){const n=t.slice(me.length).replace(/\.$/,'').replace(/ \(.*$/,'');if(n&&n.length<60)GSV.fcard[n]=(GSV.fcard[n]||0)+1}})}const qr0=new Set((GSV.q||[]).filter(q=>q.p>=q.n).map(q=>q.id));if(won)gQuest('win',1);
  let campNew=0;if(GT.camp!=null&&won&&GT.camp===(GSV.camp||0)){campNew=GCAMP[GT.camp][3];GSV.camp=GT.camp+1;GSV.ed+=campNew}
  let loot=null;if(won&&(campNew||Math.random()<.35)){const pool=Object.values(GDATA).filter(d=>gPlayable(d)&&d.t!=='L'),lp=Object.values(GDATA).filter(d=>gPlayable(d)&&d.t==='L');const arr=Math.random()<.15&&lp.length?lp:pool;loot=arr[Math.floor(Math.random()*arr.length)];if(loot){GSV.own=GSV.own||{};GSV.own[loot.slug]=(GSV.own[loot.slug]||0)+1}}
  const st=G.p[GME].stat||{};gQuest('play',st.units||0);gQuest('steal',st.steals||0);
  const xp0=GSV.xp||0,gain=(won?100:40)+(st.steals||0)*10+(st.units||0)*5,lv=x=>Math.floor(x/500)+1;GSV.xp=xp0+gain;const up=lv(GSV.xp)>lv(xp0);if(up)GSV.ed+=100;const lvr=up?gLvReward(lv(xp0),lv(GSV.xp)):'';const today=new Date().toISOString().slice(0,10),daily=won&&GSV.dwin!==today;if(daily){GSV.dwin=today;GSV.ed+=50}const lvG=(G.opt&&G.opt.lvl)||2,rp0=GSV.rp||0,rk0=gRank(rp0);GSV.rp=Math.max(0,rp0+(draw?0:won?[0,10,25,35,50][lvG]:-[0,5,12,15,20][lvG]));const rkUp=gRank(GSV.rp).i>rk0.i;const chalWon=won&&GT.chal&&GSV.chal!==today;if(chalWon){GSV.chal=today;GSV.ed+=150}GSV.wstreak=won?(GSV.wstreak||0)+1:0;GSV.wbest=Math.max(GSV.wbest||0,GSV.wstreak);if(GT.deck&&!draw){GSV.dst=GSV.dst||{};const x=GSV.dst[GT.deck.name]=GSV.dst[GT.deck.name]||{w:0,l:0};x[won?'w':'l']++}GSV.hist=[{r:won?'W':draw?'D':'L',d:(GT.deck&&GT.deck.name||'').replace(/^(?:⭐|🏆)\s*/u,'').replace(/ — .*/,''),b:G.p[1-GME].name.replace(/^Bot · /,''),t:G.turn,g:G.p[GME].gigs.length+':'+G.p[1-GME].gigs.length,at:Date.now()}].concat(GSV.hist||[]).slice(0,12);gsSave();gSnd(won?'win':'lose');
  const xpEl=el('div',{class:'goxp'},el('div',{class:'goxpt'},el('b',{text:'Poziom '+lv(GSV.xp)}),el('span',{text:'+'+gain+' XP'+(up?' · AWANS! +100 ED'+(lvr?' · NAGRODA: '+lvr:''):'')+(daily?' · Pierwsza wygrana dnia +50 ED':'')+(chalWon?' · WYZWANIE DNIA +150 ED':'')+(GSV.wstreak>1?' · Seria '+GSV.wstreak+' 🔥':'')})),(()=>{const bar=el('div',{class:'goxpb'}),f=el('i');f.style.width=(xp0%500)/5+'%';bar.append(f);setTimeout(()=>{f.style.width=(up?100:(GSV.xp%500)/5)+'%'},1300);if(up)setTimeout(()=>{gSnd('lvl');const L=el('div',{class:'glvup'},el('small',{text:'AWANS'}),el('b',{text:'POZIOM '+lv(GSV.xp)}),el('span',{text:'+100 ED'}));const box=bar.closest('.gobox');if(box){box.append(L);setTimeout(()=>{L.classList.add('out');f.style.transition='none';f.style.width='0%';void f.offsetWidth;f.style.transition='';f.style.width=(GSV.xp%500)/5+'%'},1900);setTimeout(()=>L.remove(),2400)}},2300);return bar})());
  const ach=gAchCheck(won,st),qnew=(GSV.q||[]).filter(q=>q.p>=q.n&&!q.c&&!qr0.has(q.id));
  setTimeout(()=>{
    const ov=el('div',{class:'gover'+(won?' won':draw?'':' lost')}),
      row=(k,v)=>el('div',{class:'gor'},el('span',{text:k}),el('b',{text:v}));
    ov.append(el('div',{class:'gobox'},el('small',{text:'TURA '+G.turn+' · '+w.why}),el('h1',{text:won?'ZWYCIĘSTWO':draw?'REMIS':'PORAŻKA'}),
      el('div',{class:'gostat'},row('Twoje gigi',G.p[GME].gigs.length+'/7'),row('Gigi rywala',G.p[1-GME].gigs.length+'/7'),row('☆ Street Cred',gCred(GME)??0),row('Zagrane jednostki',st.units||0),row('Kradzieże gigów',st.steals||0)),
      gCountUp(el('div',{class:'goed',text:'+0 ED'}),GSV.ed-ed00),xpEl,
      loot?el('div',{class:'gloot'+(loot.t==='L'?' leg':'')},el('div',{class:'glootc'},gFace(loot,true)),el('div',{},el('small',{text:'ŁUP Z PARTII'+(loot.t==='L'?' · LEGENDA!':'')}),el('b',{text:loot.name}),el('span',{text:'dodano do Kolekcji'+(GSV.own[loot.slug]===1?' · NOWA KARTA':'')}))):null,
      gGigChart(),gMvp(),
      GT.camp!=null?el('div',{class:'gork'+(campNew?' up':'')},el('span',{text:'KAMPANIA: '+GCAMP[GT.camp][0]+(campNew?(GT.camp===GCAMP.length-1?' — KAMPANIA UKOŃCZONA!':' — etap zaliczony!'):won?'':' — spróbuj jeszcze raz')}),el('b',{text:campNew?'+'+campNew+' ED':'🗺'})):null,
      GT.arena&&GSV.arena?el('div',{class:'gork up'},el('span',{text:'ARENA: '+GSV.arena.w+' wygr. · '+GSV.arena.l+' por.'+(GSV.arena.done?' — koniec! Odbierz nagrodę w zakładce Arena':'')}),el('b',{text:'⚔'})):null,
      el('div',{class:'gork'+(rkUp?' up':'')},el('span',{text:'Ranga: '+gRank(GSV.rp).n+(rkUp?' — AWANS RANGI!':'')}),el('b',{text:(GSV.rp-rp0>=0?'+':'')+(GSV.rp-rp0)+' RP'}),(()=>{const r=gRank(GSV.rp),x=el('div',{class:'goxpb'}),i=el('i');i.style.width=r.pct+'%';x.append(i);return x})()),
      !won&&!GT.hot&&(GSV.hist||[]).length>=3&&GSV.hist.slice(0,3).every(h=>h.r==='L')?el('div',{class:'goach gq'},el('div',{class:'goa'},el('b',{text:'💪 Trudna passa?'}),el('span',{text:(G.opt&&G.opt.lvl||2)>1?'Spróbuj niższego poziomu bota, innej talii albo podpowiedzi 💡 (klawisz H).':'Spróbuj innej talii albo podpowiedzi 💡 (klawisz H).'}))):null,
      (()=>{const got=GSV.ach||{};const c=GACH.filter(x=>!got[x[0]]&&GACHP[x[0]]).map(x=>{const p=GACHP[x[0]]();return [x,p,p[0]/p[1]]}).filter(x=>x[2]<1).sort((a,b)=>b[2]-a[2])[0];return c&&!GT.hot?el('div',{class:'goach gq'},el('div',{class:'goa'},el('b',{text:'🎯 Następny cel: '+c[0][1]}),el('span',{text:c[0][2]+' — '+Math.min(c[1][0],c[1][1])+' / '+c[1][1]}))):null})(),
      qnew.length?el('div',{class:'goach gq'},...qnew.map(q=>el('div',{class:'goa'},el('b',{text:'📋 Zadanie wykonane: '+q.t}),el('span',{text:'+'+q.r+' ED — odbierz w Zadaniach'})))):null,
      ach.length?el('div',{class:'goach'},...ach.map(a=>el('div',{class:'goa'},el('b',{text:'🏅 '+a.n}),el('span',{text:'+'+a.r+' ED'})))):null,
      el('div',{class:'gobtn'},GT.camp!=null?el('button',{type:'button',class:'primary',text:won&&GT.camp+1<GCAMP.length?'▶ Etap '+(GT.camp+2)+': '+GCAMP[GT.camp+1][0]:won?'🗺 Mapa kampanii':'⟳ Spróbuj ponownie',onclick:()=>{ov.remove();const n=won?GT.camp+1:GT.camp;if(n<GCAMP.length)gCampPlay(n,gCampDeck(n));else{G=null;GV.scr='camp';renderGame()}}}):GT.arena?el('button',{type:'button',class:'primary',text:GSV.arena&&!GSV.arena.done?'⚔ Następny mecz Areny':'⚔ Do Areny',onclick:()=>{ov.remove();if(GSV.arena&&!GSV.arena.done)gArPlay();else{G=null;GV.scr='arena';renderGame()}}}):el('button',{type:'button',class:'primary',text:'⟳ Rewanż',onclick:()=>{ov.remove();gStart(GT.deck,GT.chal)}}),
        el('button',{type:'button',class:'mini',text:'👁 Talia rywala',onclick:()=>{const q=G.p[1-GME];gPileShow([...q.legends,...q.field,...q.hand,...q.deck,...q.trash].filter(c=>c&&c.d).sort((a,b)=>(a.d.cost||0)-(b.d.cost||0)),'Talia rywala — '+q.name)}}),
        el('button',{type:'button',class:'mini',text:'📋 Kopiuj wynik',onclick:ev=>{const t=(won?'🏆 Wygrana':draw?'🤝 Remis':'💀 Porażka')+' w Cyberpunk TCG: Afterlife - tura '+G.turn+', gigi '+G.p[GME].gigs.length+':'+G.p[1-GME].gigs.length+', ranga '+gRank(GSV.rp).n+'. Zagraj: '+location.origin+location.pathname+'#/afterlife';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>gToast('Skopiowano wynik — wklej znajomym!'),()=>{prompt('Skopiuj wynik:',t)})}}),
        el('button',{type:'button',class:'mini',text:'Menu',onclick:()=>{ov.remove();G=null;GV.scr='menu';renderGame()}}))));
    document.body.append(ov);if(won)gConfetti(ov)},900);
}

// ---------- przeciąganie wskaźnikiem (mysz i dotyk) ----------
function gDragStart(e,c,s){
  if(e.button>0)return;const x0=e.clientX,y0=e.clientY;let gh=null;
  const mv=ev=>{
    if(!gh){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<10)return;
      GT.dr=0;GT.dx=null;gh=el('div',{class:'gdragc'},gFace(c.d));document.body.append(gh);GT.drag=c;s.classList.add('dragging');gZoom(null);
      document.querySelectorAll('#tab-game [data-drop]').forEach(z=>{const ok=z.dataset.drop==='play'?gCanPlay(GME,c):gCanSell(GME,c);z.classList.add(ok?'drop':'nodrop')})}
    gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px';GT.dr=(GT.dr||0)*.7+Math.max(-22,Math.min(22,(ev.clientX-(GT.dx??ev.clientX))*1.4))*.3;GT.dx=ev.clientX;gh.style.setProperty('--dr',GT.dr.toFixed(1)+'deg');
    const z=document.elementsFromPoint(ev.clientX,ev.clientY).find(x=>x.dataset&&x.dataset.drop);
    document.querySelectorAll('#tab-game [data-drop]').forEach(x=>x.classList.toggle('over',x===z));
  };
  const up=ev=>{
    removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    if(!gh)return;   // zwykłe kliknięcie → dymek (onclick)
    const z=document.elementsFromPoint(ev.clientX,ev.clientY).find(x=>x.dataset&&x.dataset.drop);gh.remove();GT.drag=null;
    s.addEventListener('click',k=>{k.stopPropagation()},{once:true,capture:true});
    if(z&&z.dataset.drop==='play'){if(gCanPlay(GME,c))return gDo('play',c);gToast(gMoney(GME)<gCost(GME,c)?'Za mało €$ (potrzeba '+gCost(GME,c)+').':'Tej karty nie możesz teraz zagrać.')}
    else if(z&&z.dataset.drop==='sell'){if(gCanSell(GME,c)){gRender();return gDo('sell',c)}gToast(me(GME).sold?'W tej turze karta została już sprzedana.':'Ta karta nie ma SELL.')}
    gRender();
  };
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}

// ---------- latające napisy ----------
function gFloatAt(t,txt,big){
  const e=typeof t==='string'?document.querySelector(t):t;if(!e)return;const r=e.getBoundingClientRect();
  const f=el('div',{class:'gfloat'+(big?' big':''),text:txt});f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height/2)+'px';document.body.append(f);setTimeout(()=>f.remove(),1300);
}
// ---------- strzałka ataku ----------
let GMX=0,GMY=0;
addEventListener('pointermove',e=>{GMX=e.clientX;GMY=e.clientY;if(GT.from)gArrow()},{passive:true});
function gArrow(){
  let sv=document.getElementById('garrow');
  if(!GT.from||!GT.mode||!G){if(sv)sv.remove();return}
  const a=document.querySelector('#tab-game [data-gid="'+GT.from.id+'"]');if(!a){if(sv)sv.remove();return}
  if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='garrow';sv.innerHTML='<defs><marker id="gah" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 z" fill="#fcee0a"/></marker></defs><path fill="none" stroke="#fcee0a" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 8" marker-end="url(#gah)"/>';document.body.append(sv)}
  const r=a.getBoundingClientRect(),x1=r.left+r.width/2,y1=r.top+r.height/2;let x2=GMX||x1,y2=GMY||y1-150;
  const hov=document.elementsFromPoint(x2,y2).find(x=>x.classList&&x.classList.contains('pick'));if(hov){const h=hov.getBoundingClientRect();x2=h.left+h.width/2;y2=h.top+h.height/2}
  const mx=(x1+x2)/2,my=Math.min(y1,y2)-80;sv.querySelector('path:last-child').setAttribute('d','M'+x1+','+y1+' Q'+mx+','+my+' '+x2+','+y2);
}
// ---------- klawiatura ----------
addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName||'')){const pb=document.querySelector('#tab-game .gplay');if(pb&&pb.offsetParent&&!(GEL&&GEL.classList.contains('gwin'))){e.preventDefault();pb.click();return}}
  if(!G||!GEL||!GEL.classList.contains('gwin')||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;
  if(e.key==='Escape'){document.querySelectorAll('.gbub').forEach(x=>x.remove());const m=GT.mode;if(m&&m.pay){GT.mode=null;gRender();m.res(null)}else if(m&&m.optional)gPick(null)}
  if(e.key===' '||e.code==='Space'){const b=GEL.querySelector('.gend');if(b&&!b.disabled&&!GT.mode){e.preventDefault();b.click()}}
});
// ---------- samouczek: wskazówki przy pierwszych partiach ----------
function gTip(k,txt,sel){
  GSV.tips=GSV.tips||{};if(GSV.tips[k]||G.fast)return;const t=document.querySelector(sel);if(!t)return;
  if(document.querySelector('.gtip[data-k="'+k+'"]'))return;document.querySelectorAll('.gtip').forEach(x=>x.remove());const r=t.getBoundingClientRect(),b=el('div',{class:'gtip','data-k':k},el('b',{text:'Wskazówka'}),el('span',{text:txt}),el('button',{type:'button',class:'mini',text:'Rozumiem',onclick:()=>{GSV.tips[k]=1;gsSave();b.remove()}}));
  document.body.append(b);const bw=b.offsetWidth,bh=b.offsetHeight;let top=r.top-bh-12;if(top<8)top=r.bottom+12;b.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2))+'px';b.style.top=top+'px';
}
function gTips(){
  if(!G||GT.watch||G.win||G.act!==GME)return;
  if(GT.mode&&GT.mode.dice)return gTip('dice','Na początku tury wybierasz kość z fixera. Rzut daje Ci nowy gig — kto zbierze 7 gigów (lub ma więcej po dogrywce), wygrywa. d20 zostaje na koniec.','#tab-game .gmat.me .gfix');
  if(GT.mode&&GT.mode.pay)return gTip('pay','Płacisz, obracając Eddies albo Legendy (każda = 1 €$). Kliknij, które chcesz obrócić, albo „Automatycznie”.','#tab-game .gmat.me .glegz');
  if(GT.mode)return;
  if(G.p[GME].field.some(u=>gCanAttack(u)))return gTip('attack','Kliknij swoją jednostkę i wybierz „Atakuj”. Atak w strefę gigów kradnie gig rywala, atak w jednostkę to walka na siłę.','#tab-game .gmat.me .gfield .gs.can');
  if(G.p[GME].hand.some(c=>gCanPlay(GME,c)))return gTip('play','Przeciągnij świecącą kartę z ręki na pole, żeby ją zagrać (albo kliknij ją). Kartę z SELL możesz przeciągnąć na Eddies — to +1 €$ na stałe.','#tab-game .gthand .gs.can');
  if(!G.p[GME].hand.some(c=>gCanPlay(GME,c)))gTip('end','Gdy nic więcej nie zrobisz, przycisk „Koniec tury” zacznie świecić. Skrót: spacja.','#tab-game .gend');
}

// ---------- podgląd: prawy klik / przytrzymanie ----------
const gSeeable=u=>!!u&&!(u.d.t==='L'&&!u.up&&me(u.o).legends.includes(u)&&!(u.o===GME&&u.flags.seen))&&!(u.o!==GME&&G.p[1-GME].hand.includes(u));   // zakryte Legendy i ręka rywala są niewidoczne
function gById(id){if(!G)return null;for(const p of G.p)for(const z of [p.field,p.legends,p.hand,p.trash]){for(const u of z){if(String(u.id)===id)return u;for(const g of u.gear||[])if(String(g.id)===id)return g}}return null}
document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('#tab-game [data-gid]');if(!t)return;const u=gById(t.dataset.gid);if(!gSeeable(u))return;e.preventDefault();gPreview(u.d,u)});
let GLP=null;
document.addEventListener('touchstart',e=>{const t=e.target.closest&&e.target.closest('#tab-game [data-gid]');if(!t)return;clearTimeout(GLP);GLP=setTimeout(()=>{const u=gById(t.dataset.gid);if(gSeeable(u)){GT.lp=1;gPreview(u.d,u)}},550)},{passive:true});
['touchend','touchmove','touchcancel'].forEach(k=>document.addEventListener(k,()=>clearTimeout(GLP),{passive:true}));
// ---------- menu jak ekran startowy gry ----------
function gMenu(b){
  const decks=gMyDecks();GV.deck=Math.min(GV.deck||0,decks.length-1);
  const lv=x=>Math.floor(x/500)+1,xp=GSV.xp||0;let nick='';try{nick=accGet().nick||''}catch(e){}nick=nick||GSV.nick||'';
  const hero=el('div',{class:'ghero'},
    el('div',{class:'ghl'},el('h1',{class:'gglitch',text:'AFTERLIFE','data-t':'AFTERLIFE'}),el('p',{text:'Cyberpunk TCG — pojedynki w barze legend Night City'})),
    el('div',{class:'gpl'},el('b',{text:nick||'Najemnik'}),el('span',{text:'Poziom '+lv(xp)}),
      (()=>{const x=el('div',{class:'goxpb'}),f=el('i');f.style.width=(xp%500)/5+'%';x.append(f);return x})(),
      el('small',{text:GSV.stats.w+' W · '+GSV.stats.l+' L · '+GSV.ed+' ED'}),
      el('div',{class:'grk'},el('span',{text:'Ranga: '}),el('b',{text:gRank(GSV.rp).n}),el('small',{text:' · '+(GSV.rp||0)+' RP'+(gRank(GSV.rp).next?' / '+gRank(GSV.rp).next:'')})),
      GSV.dwin!==new Date().toISOString().slice(0,10)?el('span',{class:'gdaily',text:'★ Pierwsza wygrana dziś: +50 ED'}):null,
      (GSV.wstreak||0)>1?el('span',{class:'gdaily st',text:'Seria zwycięstw: '+GSV.wstreak+' 🔥'+((GSV.wbest||0)>GSV.wstreak?' (rekord '+GSV.wbest+')':' — rekord!')}):(GSV.wbest||0)>1?el('small',{class:'gwbest',text:'Rekord serii: '+GSV.wbest}):null));
  const row=el('div',{class:'gdecks'});
  const pick=i=>{GV.deck=i;row.querySelectorAll('.gdk').forEach((x,j)=>x.classList.toggle('on',j===i))};
  decks.forEach((d,i)=>{const bad=gDeckCheck(d).length;const t=el('div',{class:'gdk'+(i===GV.deck?' on':'')+(bad?' bad':''),title:bad?gDeckCheck(d)[0]:d.name,onclick:()=>{if(!bad)pick(i)},ondblclick:()=>{if(!bad)gStart(d)}},
    el('div',{class:'gdkf'},...d.legends.slice(0,3).map((s,k)=>{const w=el('div',{class:'gdkc',style:'--k:'+(k-1)});if(GDATA[s])w.append(gFace(GDATA[s]));return w})),
    el('b',{text:d.name.replace(/ — .*/,'')}),el('small',{text:(d.name.split(' — ')[1]||'')+(bad?' · niepełna':'')}),(()=>{const x=(GSV.dst||{})[d.name];return x&&(x.w+x.l)?el('span',{class:'gdkst',text:x.w+'W '+x.l+'L · '+Math.round(x.w/(x.w+x.l)*100)+'%'}):null})());row.append(t)});
  const ch=gChal(),chDone=GSV.chal===new Date().toISOString().slice(0,10);
  const chal=ch?el('div',{class:'gchal'+(chDone?' done':'')},el('div',{},el('small',{text:'WYZWANIE DNIA'}),el('b',{text:'Pokonaj: '+ch.name+' · '+ch.bot.name.replace(/^(?:⭐|🏆)\s*/u,'').replace(/ — .*/,'')+' · poziom Trudny'}),el('span',{text:chDone?'✓ Zaliczone — wróć jutro':'Nagroda: +150 ED'})),
    el('button',{type:'button',class:chDone?'mini':'primary',text:chDone?'Zagraj ponownie':'Podejmij wyzwanie',onclick:()=>{const d=decks[GV.deck];if(!d||gDeckCheck(d).length)return gToast('Wybierz gotową talię.');gStart(d,ch)}})):null;
  const lvb=el('div',{class:'glvl'});[[1,'Łatwy'],[2,'Średni'],[3,'Trudny'],[4,'☠ Koszmar']].forEach(([v,t])=>lvb.append(el('button',{type:'button',class:GSV.lvl===v?'on':'',text:t,onclick:()=>{GSV.lvl=v;gsSave();lvb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.textContent===t))}})));
  gApp(b,hero,el('h3',{class:'gsec',text:'Wybierz talię'}),row,
    gWknd()?el('div',{class:'gwknd'},el('b',{text:'🎉 WEEKEND W AFTERLIFE'}),el('span',{text:'Podwójne ED za każdą wygraną partię z botem.'})):null,chal,(()=>{const c=GSV.camp||0;if(c>=GCAMP.length)return null;return el('div',{class:'gchal gcampc'},el('div',{},el('small',{text:'KAMPANIA · ETAP '+(c+1)+'/'+GCAMP.length}),el('b',{text:'Następny rywal: '+GCAMP[c][0]}),el('span',{text:GCAMP[c][1]+' Nagroda: +'+GCAMP[c][3]+' ED'})),el('button',{type:'button',class:'primary',text:'🗺 Do kampanii',onclick:()=>{GV.scr='camp';renderGame()}}))})(),el('div',{class:'gplayrow'},el('div',{},el('span',{class:'tl',text:'Poziom bota'}),lvb),
      el('div',{class:'gplaycol'},el('button',{type:'button',class:'primary gplay',text:'▶ GRAJ',title:'Enter',onclick:()=>gStart(decks[GV.deck])}),el('button',{type:'button',class:'mini ghotb',text:'🎲 Losowa talia',title:'Szybka partia losową, gotową talią',onclick:()=>{const ok=decks.filter(d=>!gDeckCheck(d).length);if(!ok.length)return gToast('Brak gotowych talii.');const d=ok[Math.floor(Math.random()*ok.length)];GV.deck=decks.indexOf(d);gToast('🎲 '+d.name.replace(/ — .*/,''));gStart(d)}}),el('button',{type:'button',class:'primary ghotb gnetb',text:'🌐 Graj ze znajomym online',onclick:()=>gFriends()}),el('button',{type:'button',class:'mini ghotb',text:'👥 2 graczy na jednym urządzeniu',onclick:gHotPick}),el('button',{type:'button',class:'mini ghotb'+(GSV.tutDone?'':' gnew'),text:'🎓 Samouczek'+(GSV.tutDone?'':' — zacznij tutaj!'),onclick:gTutStart}))),
    (GSV.hist&&GSV.hist.length)?el('div',{class:'ghist'},el('h3',{class:'gsec',text:'Ostatnie partie'}),el('div',{class:'ghrow'},...GSV.hist.map(h=>el('div',{class:'gh '+h.r,title:h.d+' vs '+h.b+' · tura '+h.t},el('b',{text:h.r==='W'?'W':h.r==='L'?'P':'R'}),el('span',{text:h.g}),el('small',{text:h.d}))))):null,
    el('div',{class:'gmodes2'},el('button',{type:'button',class:'gmode2 gwatchb',onclick:gWatch},el('b',{text:'📺 Tryb widza'}),el('span',{text:'partie botów na poziomie 3'})),el('div',{class:'gmode2'},el('b',{text:'Ranking'}),el('span',{text:'wkrótce'}))));
}

document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.gobtn button'))document.querySelectorAll('.gov').forEach(x=>x.remove())},true);   // okno „Talia rywala” nie zostaje po wyjściu z podsumowania
function gConfetti(box){for(let i=0;i<60;i++){const c=el('i',{class:'gconf'});c.addEventListener('animationend',()=>c.remove());c.style.left=Math.random()*100+'vw';c.style.background=['#fcee0a','#ff003c','#00e5ff','#fff'][i%4];c.style.animationDelay=(Math.random()*.8)+'s';c.style.animationDuration=(1.8+Math.random()*1.6)+'s';c.style.setProperty('--dx',(Math.random()*200-100)+'px');box.append(c)}}
// ---------- pętla tury: w czasie początku/końca tury i tury bota gracz nie może działać ----------
async function gLoop(){
  while(G&&!G.win){
    G.busy=true;await gStartTurn();G.busy=false;if(G.win)break;gRender();
    if(G.p[G.act].bot){G.busy=true;await gBotTurn(G.act);if(!G.win)await gEndTurn();G.busy=false}
    else{await new Promise(r=>gEndResolve=r);if(!G.win){G.busy=true;await gEndTurn();G.busy=false}}
    gRender();
  }
  G&&(G.busy=false);gRender();
}

// ---------- ekran VS przed partią ----------
async function gVsIntro(dA,dB){
  const side=(p,d,cls)=>el('div',{class:'gvsside '+cls},el('div',{class:'gvsleg'},...d.legends.slice(0,3).map((s,k)=>{const w=el('div',{class:'gdkc',style:'--k:'+(k-1)});if(GDATA[s])w.append(gFace(GDATA[s]));return w})),
    el('b',{text:p.name}),el('small',{text:d.name.replace(/^(?:⭐|🏆)\s*/u,'')}));
  const ov=el('div',{class:'gvsov'},side(G.p[GME],dA,'l'),el('div',{class:'gvsx',text:'VS'}),side(G.p[1-GME],dB,'r'),
    el('div',{class:'gvsf',text:GT.watch?'Zaczyna '+G.p[G.first].name:G.first===GME?'Zaczynasz Ty':'Zaczyna rywal'}));
  ov.onclick=()=>ov.dataset.skip=1;document.body.append(ov);gSnd('turn');
  for(let i=0;i<24&&!ov.dataset.skip;i++)await new Promise(r=>setTimeout(r,100));ov.classList.add('out');await new Promise(r=>setTimeout(r,300));ov.remove();
}
// ---------- Talie jako kafelki ----------
function gDecksView(b){
  b.append(el('h3',{class:'gsec',text:'Twoje talie'}),el('p',{class:'tl',text:'Twoje talie: '+GSV.decks.length+'/'+GDECK_MAX+'. ⭐ dwa startery masz od początku. Własną talię (3 Legendy + 40–50 kart) składasz z kart, które masz w Kolekcji.'}));
  const g=el('div',{class:'gdecks gdgrid'});
  const full=()=>GSV.decks.length>=GDECK_MAX&&(gToast('Masz już '+GDECK_MAX+' talii — usuń którąś.'),true);
  const copy=d=>{if(full())return;GSV.decks.push({name:'Moja — '+d.name.replace(/^(?:⭐|🏆)\s*/u,''),cards:d.cards.slice(),legends:d.legends.slice()});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()};
  gMyDecks().forEach(d=>{const err=gDeckCheck(d);
    const edit=()=>{if(d.starter)return copy(d);GV.edit=GSV.decks.indexOf(d);gDeckEdit()};
    g.append(el('div',{class:'gdk'+(err.length?' bad2':''),onclick:edit},
      el('div',{class:'gdkf'},...d.legends.slice(0,3).map((s,k)=>{const w=el('div',{class:'gdkc',style:'--k:'+(k-1)});if(GDATA[s])w.append(gFace(GDATA[s]));return w})),
      el('b',{text:d.name.replace(/ — .*/,'')}),el('small',{text:d.cards.length+' kart'+(d.name.includes(' — ')?' · '+d.name.split(' — ')[1]:'')}),
      el('small',{class:err.length?'neg':'pos',text:err.length?'⚠ '+err[0]:'✓ gotowa do gry'}),
      (()=>{const x=(GSV.dst||{})[d.name];return x&&(x.w+x.l)?el('span',{class:'gdkst',text:x.w+'W '+x.l+'L · '+Math.round(x.w/(x.w+x.l)*100)+'%'}):null})(),
      el('span',{class:'gdkbtn',text:d.starter?'Kopiuj i edytuj':'Edytuj'}),
      typeof pdList==='function'?el('button',{type:'button',class:'mini gdkreal',title:'Zapisz jako talię z prawdziwych kart (Konto → Talie): zobaczysz, czego brakuje w Twojej kolekcji',text:'📦 Do talii z kart',onclick:e=>{e.stopPropagation();const L=pdList();L.push({name:d.name.replace(/^(?:⭐|🏆)\s*/u,'').replace(/ — .*/,''),legends:d.legends.filter(s=>bySlug[s]),cards:d.cards.filter(s=>bySlug[s])});pdSave();PD.edit=L.length-1;goTab('data','deck')}}):null))});   // 2.58
  g.append(el('div',{class:'gdk gdknew',onclick:()=>{if(full())return;GSV.decks.push({name:'Nowa talia',legends:[],cards:[]});gsSave();GV.edit=GSV.decks.length-1;gDeckEdit()}},el('div',{class:'gdkplus',text:'+'}),el('b',{text:'Nowa talia'})));
  b.append(g,el('h3',{class:'gsec',text:'Gotowe talie do skopiowania'}),el('p',{class:'tl',text:'🏆 talie zwycięzców turniejów i szybkie talie w 4 kolorach. Masz wszystkie karty = kopiujesz od razu. Brakujące możesz dorobić za ED.'}));
  const lib=el('div',{class:'gdecks gdgrid'});
  gDecks().filter(d=>d.starter&&!d.demo).forEach(d=>{const m=gMissing(d),t=el('div',{class:'gdk'+(m.n?' gdlock':''),onclick:()=>m.n?gMissShow(d,m,copy,full):copy(d)},
    el('div',{class:'gdkf'},...d.legends.slice(0,3).map((s,k)=>{const w=el('div',{class:'gdkc',style:'--k:'+(k-1)});if(GDATA[s])w.append(gFace(GDATA[s]));return w})),
    el('b',{text:d.name.replace(/^Szybka talia — /,'Talia: ').replace(/ — .*/,'')}),el('small',{text:d.cards.length+' kart'+(/🏆/u.test(d.name)&&d.name.includes(' — ')?' · '+d.name.split(' — ')[1]:'')}),
    el('small',{class:m.n?'neg':'pos',text:m.n?'Masz '+(m.all-m.n)+' / '+m.all+' kart':'✓ masz wszystkie karty'}),el('span',{class:'gdkbtn',text:m.n?'Pokaż brakujące':'Kopiuj talię'}));lib.append(t)});
  b.append(lib);
}
function gMissShow(d,m,copy,full){const ov=el('div',{class:'artov gov'}),go=el('button',{type:'button',class:'primary',text:'Dorób brakujące i skopiuj ('+m.cost+' ED)',onclick:()=>{if(full())return;if(GSV.ed<m.cost)return gToast('Za mało ED.');GSV.ed-=m.cost;m.l.forEach(x=>GSV.own[x.d.slug]=gOwn(x.d.slug)+x.n);gsSave();gSnd('win');ov.remove();copy(d)}});go.disabled=GSV.ed<m.cost;
  ov.append(el('div',{class:'artbox gpileov'},el('h3',{text:'Brakuje '+m.n+' kart — '+d.name.replace(/ — .*/,'')}),el('div',{class:'gdelist gmissl'},...m.l.map(x=>el('div',{class:'gder c'+x.d.col,onclick:()=>gPreview(x.d)},el('span',{class:'gdc',text:x.d.t==='L'?'L':x.d.cost??'–'}),el('span',{text:gName({d:x.d})}),el('b',{text:'×'+x.n})))),el('p',{class:'tl',text:'Masz '+GSV.ed+' ED. Karty wypadają też z paczek i za wygrane.'}),go,el('button',{type:'button',class:'mini',text:'Zamknij',onclick:()=>ov.remove()})));
  ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}
// ---------- kreator talii (wizualny) ----------
function gDeckEdit(){
  const dk=GSV.decks[GV.edit];if(!dk)return renderGame();gWinOn(false);GEL.textContent='';
  const F=GT.def=GT.def||{col:'',t:'',q:''};
  const nm=el('input',{type:'text',value:dk.name,class:'gdename'});nm.oninput=()=>{dk.name=nm.value;gsSave()};
  const grid=el('div',{class:'gdegrid'}),side=el('div',{class:'gdeside'});
  const add=d=>{const hv=gOwn(d.slug);if(!hv)return gToast('Nie masz tej karty — zdobądź ją w paczce albo stwórz w Kolekcji.');if(d.t!=='L'&&hv<3&&dk.cards.filter(s=>s===d.slug).length>=hv)return gToast('Masz tylko '+hv+' szt. tej karty.');if(d.t==='L'){if(dk.legends.length<3&&!dk.legends.includes(d.slug))dk.legends.push(d.slug);else return gToast(dk.legends.includes(d.slug)?'Ta Legenda już jest w talii.':'Masz już 3 Legendy.')}else{const n=dk.cards.filter(s=>s===d.slug).length;if(n>=3)return gToast('Maks. 3 kopie karty.');if(dk.cards.length>=50)return gToast('Maks. 50 kart.');dk.cards.push(d.slug)}gSnd('pick');gsSave();draw()};
  const rem=d=>{if(d.t==='L')dk.legends=dk.legends.filter(s=>s!==d.slug);else{const i=dk.cards.indexOf(d.slug);if(i<0)return;dk.cards.splice(i,1)}gSnd('card');gsSave();draw()};
  const fbar=el('div',{class:'gdefil'});
  const fb=(k,v,t,c)=>{const b=el('button',{type:'button',class:'gdefb'+(F[k]===v?' on':'')+(c?' c'+c:''),text:t,onclick:()=>{F[k]=F[k]===v?'':v;gDeckEdit()}});return b};
  [['R','Czerwone'],['Y','Żółte'],['G','Zielone'],['B','Niebieskie']].forEach(([v,t])=>fbar.append(fb('col',v,t,v)));
  fbar.append(el('span',{class:'gdesep'}));[['L','Legendy'],['U','Jednostki'],['P','Programy'],['G','Gear']].forEach(([v,t])=>fbar.append(fb('t',v,t)));fbar.append(fb('own','1','Posiadane'));
  const q=el('input',{type:'search',placeholder:'Szukaj karty…',value:F.q,class:'gdeq'});q.oninput=()=>{F.q=q.value;drawGrid()};fbar.append(q);
  const drawGrid=()=>{grid.textContent='';const qq=(F.q||'').toLowerCase();
    Object.values(GDATA).filter(d=>gPlayable(d)&&(!F.col||d.col===F.col)&&(!F.t||d.t===F.t)&&(!F.own||gOwn(d.slug)>0)&&(!qq||(d.name+' '+(d.sub||'')).toLowerCase().includes(qq)))
      .sort((a,b)=>(gOwn(b.slug)?1:0)-(gOwn(a.slug)?1:0)||(a.t==='L'?0:1)-(b.t==='L'?0:1)||(a.cost||0)-(b.cost||0)||a.name.localeCompare(b.name)).forEach(d=>{
      const n=d.t==='L'?(dk.legends.includes(d.slug)?1:0):dk.cards.filter(s=>s===d.slug).length;
      const t=el('div',{class:'gdec'+(n?' in':'')+(gOwn(d.slug)?'':' gdno'),title:matchMedia('(hover:none)').matches?'Stuknij: dodaj · przytrzymaj: podgląd · −: usuń':'Klik: dodaj · prawy klik: usuń'},gFace(d),el('span',{class:'gdown',text:gOwn(d.slug)?'masz '+gOwn(d.slug):'brak'}),n?el('span',{class:'gdecn',text:'×'+n}):null,n?el('button',{type:'button',class:'gdecm',title:'Usuń 1 z talii','aria-label':'Usuń 1 z talii',text:'−',onclick:e=>{e.stopPropagation();rem(d)}}):null);
      t.onclick=()=>add(d);t.oncontextmenu=e=>{e.preventDefault();if(matchMedia('(hover:none)').matches)gPreview(d);else rem(d)};t.onmouseenter=()=>gZoom(d);t.onmouseleave=()=>gZoom(null);grid.append(t)})};
  const pill=el('button',{type:'button',class:'gdepill',onclick:()=>side.scrollIntoView({behavior:'smooth',block:'start'})});   // 2.40: telefon — licznik talii zawsze widoczny
  const draw=()=>{drawGrid();side.textContent='';const e=gDeckCheck(dk);pill.textContent='🃏 '+dk.cards.length+' / 40-50 · Legendy '+dk.legends.length+'/3 ▾';pill.classList.toggle('ok',!e.length);
    side.append(el('div',{class:'gdecount'+(e.length?'':' ok')},el('b',{text:dk.cards.length}),el('span',{text:' / 40–50 kart'})),
      el('small',{class:e.length?'neg':'pos',text:e.length?'⚠ '+e[0]:'✓ talia gotowa do gry'}),el('h4',{text:'Legendy '+dk.legends.length+'/3'}));
    const lg=el('div',{class:'gdelegs'});for(let i=0;i<3;i++){const s=dk.legends[i];const w=el('div',{class:'gdeleg'+(s?'':' empty')});if(s&&GDATA[s]){w.append(gFace(GDATA[s]));w.onclick=()=>rem(GDATA[s]);w.title='Kliknij, by usunąć'}lg.append(w)}side.append(lg);
    const curve=[0,0,0,0,0,0,0];dk.cards.forEach(s=>{const c=GDATA[s]&&GDATA[s].cost||0;curve[Math.min(6,c)]++});const mx=Math.max(1,...curve);
    side.append(el('h4',{text:'Krzywa kosztów'}),el('div',{class:'gdecurve'},...curve.map((n,i)=>el('div',{class:'gdecb'},el('i',{style:'height:'+(n/mx*100)+'%'}),el('small',{text:i===6?'6+':String(i)}),el('b',{text:n||''})))));
    side.append(el('h4',{text:'Karty'}));const cnt={};dk.cards.forEach(s=>cnt[s]=(cnt[s]||0)+1);
    const ls=el('div',{class:'gdelist'});Object.keys(cnt).map(s=>GDATA[s]).filter(Boolean).sort((a,b)=>(a.cost||0)-(b.cost||0)||a.name.localeCompare(b.name)).forEach(d=>ls.append(el('div',{class:'gder c'+d.col,onclick:()=>rem(d),title:'Kliknij, by usunąć 1'},el('span',{class:'gdc',text:d.cost??'–'}),el('span',{text:d.name}),el('b',{text:'×'+cnt[d.slug]}))));
    side.append(ls)};
  GEL.append(el('div',{class:'ghead'},el('button',{type:'button',class:'mini',text:'← Talie',onclick:()=>{gZoom(null);GV.scr='decks';renderGame()}}),nm,
    el('button',{type:'button',class:'primary',text:'⚡ Uzupełnij do 40',title:'Dobiera karty pasujące do Legend (najpierw Twoje)',onclick:()=>{const n=gAutoFill(dk);if(n<0)return gToast('Najpierw wybierz 3 Legendy.');gToast(dk.cards.length<40?'Dodano '+n+' — brakuje kart do 40. Zdobądź więcej w Sklepie albo Kolekcji.':n?'Dodano '+n+' kart.':'Talia ma już 40+ kart.');gsSave();draw()}}),
    typeof cardsImage==='function'?el('button',{type:'button',class:'mini',text:'🖼 Obrazek',title:'PNG z kartami tej talii - do wrzucenia na Discord',onclick:e=>{const n={};dk.cards.forEach(x=>n[x]=(n[x]||0)+1);cardsImage({title:(dk.name||'Talia').replace(/^(?:⭐|🏆)\s*/u,''),sub:'Talia Afterlife · '+dk.legends.length+' legendy · '+dk.cards.length+' kart',foot:'Zagraj w Afterlife na afternet.pl',file:'afterlife-'+(normS(dk.name||'talia').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'talia'),items:dk.legends.map(x=>[x,1,1]).concat(Object.keys(n).sort((a,b)=>((GDATA[a]||{}).cost||0)-((GDATA[b]||{}).cost||0)).map(x=>[x,n[x],0]))},e.currentTarget)}}):null,   // 2.81
    el('button',{type:'button',class:'mini',text:'Usuń talię',onclick:e=>{e.stopPropagation();gBubble(e.currentTarget,[['Tak, usuń talię',()=>{GSV.decks.splice(GV.edit,1);gsSave();GV.scr='decks';renderGame()}],['Anuluj',()=>0]])}})),
    fbar,el('div',{class:'gdewrap'},grid,side),pill);
  draw();
}
// ---------- otwieranie paczki ----------
function gPackShow(list){
  const seen={};const ov=el('div',{class:'gpko'}),pack=el('div',{class:'gpkpack'},el('b',{text:'CYBERPUNK'}),el('span',{text:'TCG · AFTERLIFE'}),el('small',{text:'kliknij, by otworzyć'}));
  ov.append(pack);document.body.append(ov);gSnd('turn');
  pack.onclick=async()=>{pack.classList.add('shake');gSnd('roll');await new Promise(r=>setTimeout(r,650));pack.classList.add('torn');gSnd('steal');await new Promise(r=>setTimeout(r,350));pack.remove();
    const row=el('div',{class:'gpkrow'});let left=list.length;
    list.forEach((d,i)=>{seen[d.slug]=(seen[d.slug]||0)+1;const isNew=(GSV.own[d.slug]||0)-(list.filter(x=>x.slug===d.slug).length)+seen[d.slug]===1;
      const c=el('div',{class:'gpkc'+(d.t==='L'?' leg':''),style:'animation-delay:'+(i*.07)+'s'},el('div',{class:'gpkin'},el('div',{class:'gpkb'},el('div',{class:'gk back '+(d.t==='L'?'bl':'by')})),el('div',{class:'gpkf'},gFace(d,true),isNew?el('span',{class:'gpknew',text:'NOWA'}):null)));
      c.onclick=()=>{if(c.classList.contains('open'))return gPreview(d);c.classList.add('open');gSnd(d.t==='L'?'win':'play');left--;if(!left)done.textContent='Super!'};row.append(c)});
    const done=el('button',{type:'button',class:'primary',text:'Odkryj wszystkie',onclick:()=>{const closed=row.querySelectorAll('.gpkc:not(.open)');if(closed.length){closed.forEach((c,i)=>setTimeout(()=>c.click(),i*120));return}ov.remove();renderGame()}});
    ov.append(el('h2',{text:'Twoja paczka'}),row,done)};
}
// ---------- zadania dnia z paskami ----------
function gQuests(b){
  {const st=GSV.stats||{w:0,l:0},n=st.w+st.l,dst=GSV.dst||{},fav=Object.entries(dst).sort((x,y)=>(y[1].w+y[1].l)-(x[1].w+x[1].l))[0],rk=gRank(GSV.rp);
   const tile=(k,v)=>el('div',{class:'gprt'},el('small',{text:k}),el('b',{text:v}));
   let acc='';try{acc=accGet().nick||''}catch(e){}
   gApp(b,el('h3',{class:'gsec',text:'Profil'}),acc?null:(()=>{const i=el('input',{type:'text',class:'gnick',maxlength:'20',placeholder:'Twoja ksywka (bez konta)',value:GSV.nick||''});i.onchange=()=>{GSV.nick=i.value.trim().slice(0,20);gsSave();gToast('Ksywka zapisana')};return el('label',{class:'gnickl'},el('small',{text:'KSYWKA'}),i)})(),el('div',{class:'gprof'},tile('Partie',String(n)),tile('Wygrane',n?Math.round(st.w/n*100)+'%':'–'),tile('Ranga',rk.n),tile('Poziom',String(Math.floor((GSV.xp||0)/500)+1)),
     tile('Rekord serii',String(GSV.wbest||0)),tile('Rekord Areny',(GSV.arbest||0)+'/5'),tile('Następna nagroda',(n=>n?'poz. '+n.l+': '+n.t:'wszystkie zdobyte')(gLvNext())),tile('Ulubiona talia',fav?fav[0].replace(/^(?:⭐|🏆|⚔)\s*/u,'').replace(/ — .*/,''):'–'),tile('Ulubiona karta',(f=>f?f[0]+' ×'+f[1]:'–')(Object.entries(GSV.fcard||{}).sort((a,b)=>b[1]-a[1])[0]))))}
  b.append(el('h3',{class:'gsec',text:'Zadania dnia'}));const g=el('div',{class:'gqgrid'});
  GSV.q.forEach(q=>{const pct=Math.min(100,q.p/q.n*100),ready=q.p>=q.n&&!q.c;
    g.append(el('div',{class:'gqc'+(q.c?' done':ready?' ready':'')},el('b',{text:q.t}),el('div',{class:'goxpb'},(()=>{const i=el('i');i.style.width=pct+'%';return i})()),
      el('div',{class:'gqf'},el('span',{text:Math.min(q.p,q.n)+' / '+q.n}),q.c?el('span',{class:'pos',text:'✓ odebrane'}):(()=>{const x=el('button',{type:'button',class:ready?'primary':'mini',text:'+'+q.r+' ED',onclick:()=>{q.c=1;GSV.ed+=q.r;gsSave();gSnd('win');renderGame()}});x.disabled=!ready;return x})(),!q.c&&q.p<q.n&&GSV.qr!==today()?el('button',{type:'button',class:'mini gqrr',title:'Wymień zadanie (1× dziennie)',text:'↻',onclick:()=>{const have=new Set(GSV.q.map(x=>x.id)),opt=QUESTS.filter(x=>!have.has(x[0]));if(!opt.length)return gToast('Brak innych zadań.');const [id,t,n,r]=opt[Math.floor(Math.random()*opt.length)];Object.assign(q,{id,t,n,r,p:0,c:0});GSV.qr=today();gsSave();gSnd('pick');renderGame()}}):null)))});
  b.append(g);{const n=new Date(),m=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1)-n.getTime(),h=Math.floor(m/36e5),mi=Math.floor(m%36e5/6e4);b.append(el('div',{class:'gqtimer',text:'⏳ Nowe zadania za '+h+' h '+mi+' min'}))}{const k=Math.min(7,GSV.streak||1);b.append(el('h3',{class:'gsec',text:'Seria wejść: '+(GSV.streak||1)+' '+((GSV.streak||1)===1?'dzień':'dni')}),el('div',{class:'gstrk'},...Array.from({length:7},(_,i)=>el('div',{class:'gstd'+(i<k?' got':'')+(i===k-1?' now':'')},el('small',{text:'Dzień '+(i+1)}),el('b',{text:(40+i*10)+' ED'}),el('span',{text:i<k?'✓':i===6?'👑':'·'})))))}b.append(el('p',{class:'tl',text:'Raz dziennie możesz wymienić jedno zadanie (↻). Nowe zadania co dzień. Codzienne wejście: 40 ED, każdy kolejny dzień serii +10 ED (do 100 ED).'}));gAchView(b);
}
// ---------- zasady: kroki + schemat maty ----------
function gRules(b){
  b.append(el('div',{class:'gchal gcampc'},el('div',{},el('small',{text:'NAJSZYBCIEJ NAUCZYSZ SIĘ GRAJĄC'}),el('b',{text:'Samouczek: prowadzona partia krok po kroku'})),el('button',{type:'button',class:'primary',text:'🎓 Zagraj samouczek',onclick:gTutStart})));
  b.append(el('h3',{class:'gsec',text:'Jak grać'}));
  const mat=el('div',{class:'grmat'},...[['FIXER','fx','Kości d20…d4. Co turę wybierasz jedną — rzut to nowy gig.'],['FIELD','fd','Twoje jednostki. Wchodzą gotowe, ale z LAG (w tej turze nie atakują).'],['LEGENDS','lg','3 Legendy zakryte. Każda daje 1 €$ (obrót o 90°). Przywołanie odkrywa wybraną.'],['EDDIES','ed','Sprzedane karty (1 na turę, z SELL). Każdy Eddie = 1 €$ co turę.'],['DECK / TRASH','dk','Talia i cmentarz.'],['GIGS','gg','Twoje kości-gigi. 7 gigów na początku tury = wygrana.']].map(([n,c,t])=>el('div',{class:'grz '+c},el('b',{text:n}),el('span',{text:t}))));
  const steps=[['Start','6 kart w ręce. Możesz raz zrobić mulligan (nowa ręka). Zaczynający ma 2 Legendy zużyte w 1. turze.'],
    ['Początek tury','Prostujesz zużyte karty, dobierasz 1 kartę i rzucasz kością z fixera — wynik to nowy gig.'],
    ['Pieniądze','Płacisz, obracając Eddies i Legendy (każda = 1 €$). Raz na turę możesz sprzedać kartę z SELL — zostaje Eddie na stałe.'],
    ['Zagrywanie','Przeciągnij kartę na pole. Jednostki walczą, programy działają od razu, gear podpinasz pod jednostkę.'],
    ['Atak','Jednostka bez LAG atakuje: strefę gigów (kradnie 1 gig + 1 za każde 10 siły) albo zużytą jednostkę rywala (większa siła wygrywa, remis — giną obie). BLOCKER może przejąć atak.'],
    ['Legendy','Przywołanie (1 €$, raz na turę, także w reakcji) odkrywa wybraną zakrytą Legendę. Legendy z GO SOLO wchodzą na pole jak jednostki.'],
    ['Zwycięstwo','7 gigów na początku Twojej tury. Po 7. turze obu graczy zaczyna się dogrywka — 7 gigów wygrywa od razu.']];
  const g=el('div',{class:'grsteps'});steps.forEach(([t,x],i)=>g.append(el('div',{class:'grs'},el('i',{text:i+1}),el('b',{text:t}),el('span',{text:x}))));
  b.append(mat,g,el('p',{class:'tl'},'Pełne zasady po polsku: ',el('a',{href:'https://gosolo.pl/zasady/',target:'_blank',rel:'noopener',text:'gosolo.pl/zasady'}),' · oficjalny poradnik: ',el('a',{href:'https://cyberpunktcg.com/gameplay-guide',target:'_blank',rel:'noopener',text:'cyberpunktcg.com'})));
}

// ---------- atak: strzałka od atakującego do celu ----------
async function gAtkShow(o,u,what,tgt){
  const a=GEL.querySelector('[data-gid="'+u.id+'"]'),strips=GEL.querySelectorAll('.gmid2 .ggs');
  const t=tgt==='gigs'?strips[o===GME?0:1]:GEL.querySelector('[data-gid="'+tgt.id+'"]');if(!a||!t)return;
  gSnd('hit');a.classList.add('gatk');t.classList.add('gatkt');
  const ra=a.getBoundingClientRect(),rt=t.getBoundingClientRect(),x1=ra.left+ra.width/2,y1=ra.top+ra.height/2,x2=rt.left+rt.width/2,y2=rt.top+rt.height/2;
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','gatkarr'+((o!==GME)?' op':''));
  sv.innerHTML='<defs><marker id="gah2'+o+'" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 z" fill="'+((o!==GME)?'#ff003c':'#fcee0a')+'"/></marker></defs><path fill="none" stroke="'+((o!==GME)?'#ff003c':'#fcee0a')+'" stroke-width="7" stroke-linecap="round" marker-end="url(#gah2'+o+')" d="M'+x1+','+y1+' Q'+((x1+x2)/2+60)+','+((y1+y2)/2)+' '+x2+','+y2+'"/>';
  document.body.append(sv);const cap=el('div',{class:'gatkcap'+((o!==GME)?' op':''),text:G.p[o].name+': '+gName(u)+' '+what});document.body.append(cap);
  await gSleep((o!==GME)?1400:700);sv.remove();cap.remove();a.classList.remove('gatk');t.classList.remove('gatkt');
}

const GBOTN=['Neon Wąż','Cichy Chrom','Ripper Kid','Zero Kelvin','Nomadka Iza','Kable','Szakal z Badlands','Mgła','Doktor Lutownica','Wiktoria Bit'];

const GKWH={blocker:['BLOCKER','Może przejąć atak rywala na siebie (wtedy bez kradzieży gigów).'],adren:['ADRENALINE','Może atakować już w turze zagrania (ignoruje LAG).'],solo:['GO SOLO','Legenda może wejść na pole jako jednostka (zapłać koszt z karty).'],quick:['QUICK','Możesz zagrać w reakcji na atak rywala.']};
function gKwHelp(d){const o=[];for(const k in GKWH)if(d.kw&&d.kw[k])o.push(el('span',{class:'gkwh'},el('b',{text:GKWH[k][0]}),' — '+GKWH[k][1]));if(d.sell)o.push(el('span',{class:'gkwh'},el('b',{text:'SELL'}),' — raz na turę możesz sprzedać tę kartę jako Eddie (+1 €$ na stałe).'));return o}

// ---------- muzyka tła (synteza, bez plików) ----------
let GMUS=null;
function gMusic(on){
  if(!on){if(GMUS){clearInterval(GMUS.t);GMUS.g.gain.setTargetAtTime(0,GMUS.a.currentTime,.4);const m=GMUS;setTimeout(()=>{try{m.a.close()}catch(e){}},1500);GMUS=null}return}
  if(GMUS)return;try{const a=new (window.AudioContext||window.webkitAudioContext)(),g=a.createGain();g.gain.value=0;g.gain.setTargetAtTime(.05*gVol(),a.currentTime,1.5);
    const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(g).connect(a.destination);
    const chords=[[110,164.8,220,261.6],[98,146.8,196,246.9],[87.3,130.8,174.6,220],[103.8,155.6,207.7,246.9]];let i=0;
    const play=()=>{const t=a.currentTime,c=chords[i++%chords.length];
      c.forEach(f=>{const o=a.createOscillator(),e=a.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=Math.random()*10-5;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.12,t+1.2);e.gain.linearRampToValueAtTime(0,t+4);o.connect(e).connect(lp);o.start(t);o.stop(t+4.1)});
      for(let k=0;k<8;k++){const o=a.createOscillator(),e=a.createGain(),tt=t+k*.5;o.type='square';o.frequency.value=c[k%4]*2*(k%3===2?1.5:1);e.gain.setValueAtTime(0,tt);e.gain.linearRampToValueAtTime(.035,tt+.02);e.gain.exponentialRampToValueAtTime(.0001,tt+.35);o.connect(e).connect(lp);o.start(tt);o.stop(tt+.4)}};
    play();GMUS={a,g,t:setInterval(play,4000)}}catch(e){}
}

function gHelp(){document.querySelectorAll('.ghelp').forEach(x=>x.remove());
  const rows=[['Przeciągnij kartę na FIELD','zagraj ją'],['Przeciągnij kartę z SELL na EDDIES','sprzedaj za +1 €$ na stałe'],['Kliknij swoją jednostkę','atak / GO SOLO / szczegóły'],['Prawy klik / przytrzymaj','podgląd karty'],['Spacja','koniec tury'],['H','podpowiedź ruchu (💡)'],['1–9','karta z ręki'],['Esc','anuluj wybór'],['Enter (w menu)','zacznij grę']];
  const touch=matchMedia('(hover:none)').matches;   // 2.40: na dotyku opis gestów zamiast klawiszy
  if(touch)rows.splice(0,rows.length,['Stuknij kartę w ręce','Zagraj / Sprzedaj / Podgląd'],['Stuknij swoją jednostkę','atak / GO SOLO / szczegóły'],['Przytrzymaj kartę','podgląd karty'],['Koniec tury ▶','przycisk nad ręką'],['💡','podpowiedź ruchu'],['⏭','auto-koniec tury, gdy brak ruchów']);
  const ov=el('div',{class:'ghelp',onclick:()=>ov.remove()},el('div',{class:'ghelpb'},el('h3',{text:'Sterowanie'}),...rows.map(([a,b])=>el('div',{class:'ghr'},el('b',{text:a}),el('span',{text:b}))),el('small',{text:touch?'Stuknij, aby zamknąć':'Kliknij, aby zamknąć'})));
  document.body.append(ov)}

// ---------- osiągnięcia ----------
const GACH=[
  ['first','Pierwsza krew','Wygraj pierwszą partię',100,(w)=>w],
  ['w10','Weteran baru','Wygraj 10 partii',300,()=>GSV.stats.w>=10],
  ['hard','Legenda Afterlife','Wygraj z botem Trudnym',250,(w)=>w&&G.opt&&G.opt.lvl>=3],
  ['fast','Szybka robota','Wygraj przed 10. turą',200,(w)=>w&&G.turn>=4&&G.turn<10],
  ['thief','Złodziej gigów','Ukradnij 4 gigi w jednej partii',150,(w,st)=>(st.steals||0)>=4],
  ['army','Cały gang','Zagraj 8 jednostek w jednej partii',150,(w,st)=>(st.units||0)>=8],
  ['clean','Czysta robota','Wygraj, gdy rywal ma najwyżej 3 gigi',200,(w)=>w&&G.turn>=4&&G.p[1-GME].gigs.length<=3],
  ['streak','Seria','Wygraj 3 razy z rzędu',200,()=>(GSV.wstreak||0)>=3],
  ['lvl5','Stały bywalec','Osiągnij poziom 5',300,()=>Math.floor((GSV.xp||0)/500)+1>=5],
  ['arena','Król Areny','Zdobądź 5 wygranych na Arenie',400,()=>GSV.arena&&GSV.arena.w>=5],
  ['edge','Edgerunner','Osiągnij rangę Edgerunner',300,()=>(GSV.rp||0)>=500],
  ['camp','Król Afterlife','Ukończ Kampanię',500,()=>(GSV.camp||0)>=8],
  ['night','Senny koszmar','Wygraj z botem na poziomie Koszmar',400,(w)=>w&&G.opt&&G.opt.lvl===4],
  ['coll50','Kolekcjoner','Miej 50 różnych kart',250,()=>Object.keys(GSV.own||{}).filter(k=>GSV.own[k]>0&&GDATA[k]&&gPlayable(GDATA[k])).length>=50]];
function gAchCheck(won,st){GSV.ach=GSV.ach||{};const out=[];for(const[id,n,t,r,f]of GACH){if(GSV.ach[id])continue;let ok=false;try{ok=!!f(won,st||{})}catch(e){}if(ok){GSV.ach[id]=Date.now();GSV.ed+=r;out.push({n,r})}}if(out.length)gsSave();return out}
function gAchView(b){const got=GSV.ach||{};b.append(el('h3',{class:'gsec',text:'Osiągnięcia ('+GACH.filter(a=>got[a[0]]).length+'/'+GACH.length+')'}),
  el('div',{class:'gachg'},...GACH.map(([id,n,t,r])=>{const pr=!got[id]&&GACHP[id]?GACHP[id]():null;return el('div',{class:'gach'+(got[id]?' on':'')},el('b',{text:(got[id]?'🏅 ':'🔒 ')+n}),el('span',{text:t}),pr?el('div',{class:'gachp'},el('div',{class:'goxpb'},(()=>{const i=el('i');i.style.width=Math.min(100,pr[0]/pr[1]*100)+'%';return i})()),el('small',{text:Math.min(pr[0],pr[1])+' / '+pr[1]})):null,el('small',{text:'+'+r+' ED'}))})))}
const GACHP={coll50:()=>[Object.keys(GSV.own||{}).filter(k=>GSV.own[k]>0&&GDATA[k]&&gPlayable(GDATA[k])).length,50],lvl5:()=>[Math.floor((GSV.xp||0)/500)+1,5],edge:()=>[GSV.rp||0,500],arena:()=>[GSV.arbest||0,5],camp:()=>[GSV.camp||0,8]};

// ---------- bot mówi ----------
const GSAY={steal:['Dzięki za gig, choomba.','To teraz moje.','Za wolno, chombatta.','Kolejny do kolekcji.'],robbed:['Hej! To było moje!','Zapamiętam to.','Tylko szczęście…','Grr. Nie przyzwyczajaj się.'],
  kill:['Na złom z tym.','Następny?','Preem.','Flatline.'],lost:['Ała. Dobre.','Nieźle, nieźle.','Tego nie przewidziałem.','Mój chrom…'],win:['GG. Wróć, jak podrośniesz.','Bar stawia mnie.'],lose:['Dobra gra, legendo.','Rewanż. Teraz.']};
function gBotSay(k,force){if(GT.hot||GT.net||!GEL||!force&&Math.random()<.35&&k!=='win'&&k!=='lose')return;const L=Array.isArray(k)?k:GSAY[k];if(!L)return;const t=L[Math.floor(Math.random()*L.length)];
  GEL.querySelectorAll('.gsay').forEach(x=>x.remove());const host=GEL.querySelector('.gophand')||GEL.querySelector('.gtboard');if(!host)return;
  const b=el('div',{class:'gsay'},el('small',{text:G.p[1-GME].name}),el('span',{text:t}));document.body.append(b);const r=host.getBoundingClientRect();b.style.left=Math.max(8,r.left-10)+'px';b.style.top=(r.bottom+6)+'px';
  setTimeout(()=>b.classList.add('out'),2200);setTimeout(()=>b.remove(),2600)}
// ---------- przechył 3D kart w ręce ----------
addEventListener('pointermove',e=>{const s=e.target.closest&&e.target.closest('.gthand .gs.hc');if(!s||GT.drag)return;const k=s.querySelector('.gk');if(!k)return;const r=k.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  k.style.setProperty('--ry',((x-.5)*22).toFixed(1)+'deg');k.style.setProperty('--rx',((.5-y)*22).toFixed(1)+'deg');k.style.setProperty('--gx',(x*100).toFixed(0)+'%');k.style.setProperty('--gy',(y*100).toFixed(0)+'%')},{passive:true});

function gShake(n){const t=GEL&&GEL.querySelector('.gtboard');if(!t||matchMedia('(prefers-reduced-motion: reduce)').matches)return;t.classList.remove('gshake','gshake2');void t.offsetWidth;t.classList.add(n>1?'gshake2':'gshake');setTimeout(()=>t.classList.remove('gshake','gshake2'),500)}

function gAutoFill(dk){if(dk.legends.length<3)return -1;const lim={};dk.legends.forEach(x=>{const d=GDATA[x];lim[d.col]=(lim[d.col]||0)+(d.ram||0)});
  const cnt={};dk.cards.forEach(x=>cnt[x]=(cnt[x]||0)+1);const ok=Object.values(GDATA).filter(d=>d.t!=='L'&&lim[d.col]&&(d.ram||0)<=lim[d.col]&&gPlayable(d)&&gOwn(d.slug));
  const own=d=>(GSV.own&&GSV.own[d.slug])||0;const score=d=>own(d)*10-Math.abs((d.cost||0)-2.5)+(d.t==='U'?2:0)+Math.random();
  const pool=ok.sort((a,b)=>score(b)-score(a));let added=0;
  for(let pass=0;pass<3&&dk.cards.length<40;pass++)for(const d of pool){if(dk.cards.length>=40)break;if((cnt[d.slug]||0)>pass||(cnt[d.slug]||0)>=gOwn(d.slug))continue;if((cnt[d.slug]||0)>=3)continue;dk.cards.push(d.slug);cnt[d.slug]=(cnt[d.slug]||0)+1;added++}
  return added}

function gChal(){const pool=gDecks().filter(d=>d.starter&&!gDeckCheck(d).length&&/🏆/u.test(d.name));if(!pool.length)return null;const t=new Date().toISOString().slice(0,10);let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return{bot:pool[h%pool.length],name:GBOTN[(h>>>3)%GBOTN.length]}}

// ---------- kolekcja ----------
function gColl(b){
  const F=GT.cf=GT.cf||{col:'',own:''};const all=Object.values(GDATA).filter(gPlayable).sort((a,b)=>(a.t==='L'?0:1)-(b.t==='L'?0:1)||(a.col||'').localeCompare(b.col||'')||(a.cost||0)-(b.cost||0)||a.name.localeCompare(b.name));
  const own=d=>(GSV.own&&GSV.own[d.slug])||0,got=all.filter(d=>own(d)>0).length,seen=GSV.seen||null;
  GSV.seen={};Object.keys(GSV.own||{}).forEach(k=>{if(GSV.own[k]>0)GSV.seen[k]=1});gsSave();
  const cols=[...new Set(all.map(d=>d.col).filter(Boolean))];
  const fb=(k,v,t)=>el('button',{type:'button',class:'gdefb'+(F[k]===v?' on':'')+(k==='col'&&v?' c'+v:''),text:t,onclick:()=>{F[k]=F[k]===v?'':v;renderGame()}});
  const pct=Math.round(got/Math.max(1,all.length)*100);
  b.append(el('div',{class:'gcollh'},el('div',{},el('h3',{class:'gsec',text:'Kolekcja'}),el('span',{text:got+' / '+all.length+' kart ('+pct+'%)'})),
    (()=>{const x=el('div',{class:'goxpb gcollb'}),i=el('i');i.style.width=pct+'%';x.append(i);return x})()),
    el('div',{class:'gdefil'},...cols.map(c=>fb('col',c,c)),fb('own','y','Posiadane'),fb('own','n','Brakujące'),fb('own','c','💰 Stać mnie')));
  const g=el('div',{class:'gcollg'});
  all.filter(d=>(!F.col||d.col===F.col)&&(!F.own||(F.own==='c'?own(d)<3&&GSV.ed>=gCraftCost(d):(F.own==='y')===(own(d)>0)))).forEach(d=>{const n=own(d);
    const c=el('div',{class:'gcc'+(n?'':' miss')+(d.t==='L'?' leg':''),onclick:()=>matchMedia('(hover:none)').matches?gPreview(d):gZoom(d)},gFace(d),n&&seen&&!seen[d.slug]?el('span',{class:'gpknew',text:'NOWA'}):null,n?el('b',{class:'gccn',text:'×'+n}):el('b',{class:'gccn miss',text:'brak'}),n<3?el('button',{type:'button',class:'gccraft'+(n?'':' miss'),title:'Stwórz kopię za '+gCraftCost(d)+' ED',text:(n?'+1 · ':'Stwórz · ')+gCraftCost(d)+' ED',onclick:ev=>{ev.stopPropagation();const k=gCraftCost(d);gBubble(ev.currentTarget,[['Stwórz „'+d.name+'” za '+k+' ED',()=>{if(GSV.ed<k)return gToast('Za mało ED.');GSV.ed-=k;GSV.own[d.slug]=(GSV.own[d.slug]||0)+1;gsSave();gSnd('win');gToast('Stworzono: '+d.name);renderGame()},GSV.ed<k],['Anuluj',()=>0]])}}):null);g.append(c)});
  b.append(g,el('p',{class:'tl',text:'Brakujące karty zdobędziesz w paczkach (zakładka Sklep) albo stworzysz za ED (do 3 kopii). Kliknij kartę, by ją powiększyć.'}));
}
// ---------- narzędzie deweloperskie: szybka symulacja bot-vs-bot (konsola: await gSimBots(400,3,2)) ----------
async function gSimBots(N,la,lb,filt){const ost=window.setTimeout;window.setTimeout=(f,ms,...a)=>ms?ost(f,ms,...a):(queueMicrotask(()=>f(...a)),0);
  const decks=gDecks().filter(d=>!gDeckCheck(d).length&&(filt?filt(d):/🏆/u.test(d.name)));const w=[0,0,0];const G0=G;
  try{for(let n=0;n<N;n++){const a=decks[n%decks.length],b=decks[Math.floor(n/2)%decks.length],sw=n%2;gNew(sw?b:a,sw?a:b,{lvl:2});G.p[GME].bot=G.p[1-GME].bot=true;G.p[sw].lvl=la;G.p[1-sw].lvl=lb;G.fast=true;G.ui={toast:()=>0};const g=G;let r=null;
    (async()=>{let k=0;while(!g.win&&k<300){await gStartTurn();if(g.win)break;await gBotTurn(g.act);if(!g.win)await gEndTurn();k++}return 1})().catch(()=>0).then(x=>r=x);for(let q=0;q<8000&&r===null;q++)await Promise.resolve();
    if(!g.win||g.win.o<0)w[2]++;else w[g.win.o===sw?0:1]++}}finally{window.setTimeout=ost;G=G0}return w}

// ---------- tryb 2 graczy na jednym urządzeniu (hot-seat) ----------
function gPassScreen(o,txt){return new Promise(res=>{document.querySelectorAll('.gpass').forEach(x=>x.remove());
  const ov=el('div',{class:'gpass'},el('small',{text:txt||'PRZEKAŻ URZĄDZENIE'}),el('h2',{text:G.p[o].name}),el('p',{text:'Druga osoba niech nie patrzy na ekran — zaraz pokażemy Twoją rękę.'}),
    el('button',{type:'button',class:'primary',text:'Gotowe ▶',onclick:()=>{ov.remove();res()}}));document.body.append(ov)})}
async function gHotTurn(o){GME=o;gRender();await gPassScreen(o,'TURA '+G.turn+' · PRZEKAŻ URZĄDZENIE');gRender();return gTurnBanner(o)}
async function gStartHot(d1,d2){
  if(GT.net||NET.peer)gNetLeave();GT.net=null;GT.hot={d1,d2};GT.chal=null;GT.deck=d1;GME=0;document.querySelectorAll('.gov').forEach(x=>x.remove());
  gNew({...d1,name:'Gracz 1'},{...d2,name:'Gracz 2'},{lvl:2});G.p[0].bot=G.p[1].bot=false;GV.scr='table';
  G.ui={choose:gUiChoose,reaction:gUiReaction,pay:gUiPay,block:gUiBlock,peek:gPeek,announce:gSafe(gAnnounce),turnStart:gSafe(gHotTurn),roll:gSafe(gRollAnim),fight:gSafe(gFightAnim),steal:gSafe(gStealAnim),toast:gToast};
  G.onUpd=gRender;G.onEnd=gOnEnd;G.onLog=()=>{const lg=document.querySelector('#tab-game .gtlog');if(lg)gRender()};
  gRender();if(GSV.mus)gMusic(true);await gVsIntro(d1,d2);gShufAnim();
  for(const o of [0,1]){GME=o;gRender();if(o)await gPassScreen(o,'MULLIGAN');if(await gMulligan()){const p=G.p[o];p.deck.push(...p.hand);p.hand=[];gShuf(p.deck);gDraw(o,6,true);gLog(p.name+': mulligan.');gRender();await gMulligan(true)}}
  GME=G.act;gLoop();
}
function gHotEnd(w){gWinOn(true);const draw=w.o<0;
  setTimeout(()=>{const ov=el('div',{class:'gover won'});
    ov.append(el('div',{class:'gobox'},el('small',{text:'TURA '+G.turn+' · '+w.why}),el('h1',{text:draw?'REMIS':'WYGRYWA '+G.p[w.o].name.toUpperCase()}),
      el('div',{class:'gostat'},...[0,1].map(o=>el('div',{class:'gor'},el('span',{text:G.p[o].name}),el('b',{text:G.p[o].gigs.length+'/7 gigów'})))),
      el('div',{class:'gobtn'},el('button',{type:'button',class:'primary',text:'⟳ Rewanż',onclick:()=>{ov.remove();gStartHot(GT.hot.d1,GT.hot.d2)}}),
        el('button',{type:'button',class:'mini',text:'Menu',onclick:()=>{ov.remove();G=null;GT.hot=null;GME=0;GV.scr='menu';renderGame()}}))));
    document.body.append(ov);gConfetti(ov);gSnd('win')},900)}
function gHotPick(e){const decks=gMyDecks().filter(d=>!gDeckCheck(d).length);const d1=gMyDecks()[GV.deck];if(!d1||gDeckCheck(d1).length)return gToast('Gracz 1: wybierz gotową talię.');
  document.querySelectorAll('.ghelp').forEach(x=>x.remove());
  const ov=el('div',{class:'ghelp',onclick:ev=>{if(ev.target===ov)ov.remove()}},el('div',{class:'ghelpb'},el('h3',{text:'2 graczy — jedno urządzenie'}),el('p',{class:'tl',text:'Gracz 1: '+d1.name.replace(/^(?:⭐|🏆)\s*/u,'')+'. Wybierz talię Gracza 2:'}),
    el('div',{class:'ghotl'},...decks.map(d=>el('button',{type:'button',class:'mini',text:d.name.replace(/^(?:⭐|🏆)\s*/u,''),onclick:()=>{ov.remove();gStartHot(d1,d)}})))));document.body.append(ov)}

// ---------- ranga (RP za partie z botem) ----------
const GRANKS=[[0,'Ulica'],[100,'Najemnik'],[250,'Solo'],[500,'Edgerunner'],[900,'Legenda Afterlife']];
function gRank(rp){rp=rp||0;let i=0;for(let k=0;k<GRANKS.length;k++)if(rp>=GRANKS[k][0])i=k;const lo=GRANKS[i][0],nx=GRANKS[i+1];return{i,n:GRANKS[i][1],next:nx?nx[0]:null,pct:nx?Math.round((rp-lo)/(nx[0]-lo)*100):100}}

// ---------- Arena (draft) ----------
const GAR_COST=100,GAR_PICKS=20;
function gArRand(list,n){const a=list.slice();gShuf(a);return a.slice(0,n)}
function gArOpts(){const A=GSV.arena;if(A.opts&&A.opts.length)return A.opts;
  if(A.legs.length<3){const used=new Set(A.legs.map(s=>GDATA[s].name));A.opts=gArRand(Object.values(GDATA).filter(d=>d.t==='L'&&gPlayable(d)&&!used.has(d.name)),3).map(d=>d.slug)}
  else{const lim={};A.legs.forEach(x=>{const d=GDATA[x];lim[d.col]=(lim[d.col]||0)+(d.ram||0)});const cnt={};A.cards.forEach(x=>cnt[x]=(cnt[x]||0)+1);
    A.opts=gArRand(Object.values(GDATA).filter(d=>d.t!=='L'&&gPlayable(d)&&lim[d.col]&&(d.ram||0)<=lim[d.col]&&(cnt[d.slug]||0)<=1),3).map(d=>d.slug)}
  gsSave();return A.opts}
function gArPick(slug){const A=GSV.arena;if(A.legs.length<3)A.legs.push(slug);else A.cards.push(slug,slug);A.opts=null;gSnd('pick');gsSave();renderGame()}
function gArDeck(){const A=GSV.arena;return{arena:1,name:'⚔ Arena — '+A.legs.map(s=>GDATA[s].name.split(':')[0]).join(' / '),legends:A.legs.slice(),cards:A.cards.slice()}}
function gArena(b){
  const A=GSV.arena;b.append(el('h3',{class:'gsec',text:'Arena'}));
  if(!A){b.append(el('div',{class:'garbox'},el('p',{text:'Zbuduj talię na ślepo: wybierz 3 Legendy, potem '+GAR_PICKS+' razy jedną z trzech kart (każdy wybór = 2 kopie). Graj, aż zdobędziesz 5 wygranych albo zaliczysz 3 porażki.'}),
    el('p',{class:'garrec',text:'🏆 Twój rekord: '+(GSV.arbest||0)+' / 5 wygranych'}),el('p',{class:'tl',text:'Wejście: '+GAR_COST+' ED. Nagroda: 40 ED + 60 ED za każdą wygraną (5 wygranych = 340 ED + 150 ED bonusu).'}),
    el('button',{type:'button',class:'primary gplay',text:'Wejdź na Arenę ('+GAR_COST+' ED)',onclick:()=>{if(GSV.ed<GAR_COST)return gToast('Za mało ED.');GSV.ed-=GAR_COST;GSV.arena={legs:[],cards:[],w:0,l:0};gsSave();renderGame()}})));return}
  if(A.done){const r=40+A.w*60+(A.w>=5?150:0);b.append(el('div',{class:'garbox'},el('h2',{text:A.w>=5?'ARENA ZDOBYTA!':'Koniec Areny'}),el('p',{text:'Wynik: '+A.w+' wygranych · '+A.l+' porażek'}),
    el('button',{type:'button',class:'primary gplay',text:'Odbierz '+r+' ED',onclick:()=>{GSV.ed+=r;GSV.arena=null;gsSave();gToast('+'+r+' ED');renderGame()}})));return}
  const pips=(n,m,c)=>el('div',{class:'garpips'},...Array.from({length:m},(_,i)=>el('i',{class:i<n?c:''})));
  const head=el('div',{class:'garhead'},el('div',{},el('small',{text:'WYGRANE'}),pips(A.w,5,'w')),el('div',{},el('small',{text:'PORAŻKI'}),pips(A.l,3,'l')),
    el('div',{},el('small',{text:'TALIA'}),el('b',{text:A.legs.length+'/3 Legend · '+A.cards.length+'/'+GAR_PICKS*2+' kart'})));b.append(head);
  if(A.legs.length<3||A.cards.length<GAR_PICKS*2){const o=gArOpts();
    b.append(el('p',{class:'garq',text:A.legs.length<3?'Wybierz Legendę '+(A.legs.length+1)+'/3':'Wybierz kartę '+(A.cards.length/2+1)+'/'+GAR_PICKS+' (dostajesz 2 kopie)'}),
      el('div',{class:'garopts'},...o.map(s=>{const d=GDATA[s];return el('div',{class:'garo c'+(d.col||''),onclick:e=>{const w=e.currentTarget;if(matchMedia('(hover:none)').matches&&!w.classList.contains('sel')){w.parentElement.querySelectorAll('.garo.sel').forEach(x=>x.classList.remove('sel'));w.classList.add('sel');gPreview(d);return}gArPick(s)},   /* 2.40: dotyk — 1. stuknięcie podgląd, 2. wybór */onmouseenter:()=>gZoom(d),onmouseleave:()=>gZoom(null)},gFace(d,true),el('small',{text:d.name}))})));
    if(A.legs.length)b.append(el('div',{class:'garlegs'},...A.legs.map(s=>{const w=el('div',{class:'gdkc'});w.append(gFace(GDATA[s]));return w})));return}
  const dk=gArDeck();const cnt={};dk.cards.forEach(x=>cnt[x]=(cnt[x]||0)+1);
  const list=el('div',{class:'gdelist garlist'},...Object.keys(cnt).map(x=>GDATA[x]).filter(Boolean).sort((a,b)=>(a.cost||0)-(b.cost||0)||a.name.localeCompare(b.name)).map(d=>el('div',{class:'gder c'+d.col,onclick:()=>gPreview(d),onmouseenter:()=>gZoom(d),onmouseleave:()=>gZoom(null)},el('span',{class:'gdc',text:d.cost??'–'}),el('span',{text:d.name}),el('b',{text:'×'+cnt[d.slug]}))));
  b.append(el('div',{class:'garlegs'},...A.legs.map(s=>{const w=el('div',{class:'gdkc'});w.append(gFace(GDATA[s]));return w})),list);
  b.append(el('div',{class:'garbox'},el('p',{text:'Talia gotowa: '+dk.name.replace('⚔ Arena — ','')}),
    el('button',{type:'button',class:'primary gplay',text:'▶ Graj mecz Areny ('+(A.w+A.l+1)+')',onclick:gArPlay}),
    el('button',{type:'button',class:'mini',text:'Zrezygnuj (odbierz nagrodę teraz)',onclick:e=>{e.stopPropagation();gBubble(e.currentTarget,[['Tak, zakończ Arenę',()=>{A.done=1;gsSave();renderGame()}],['Anuluj',()=>0]])}})));
}

function gArPlay(){const A=GSV.arena;if(!A)return;const all=gDecks().filter(d=>d.starter&&!gDeckCheck(d).length),strong=all.filter(d=>/🏆/u.test(d.name)),pool=A.w>=2&&strong.length?strong:all;
  gStart(gArDeck(),{bot:pool[Math.floor(Math.random()*pool.length)],name:GBOTN[Math.floor(Math.random()*GBOTN.length)],lvl:A.w>=3?3:2});GT.chal=null;GT.arena=true}

// ---------- emotki gracza ----------
const GEMO=['Cześć, choomba!','Nieźle zagrane.','Ups…','Zaraz cię załatwię.','GG'];
const GEMOR={'Cześć, choomba!':['Siema. Siadaj, przegrasz szybko.','Witaj w Afterlife.'],'Nieźle zagrane.':['Wiem.','Dzięki, ty też nie najgorzej.'],'Ups…':['Hah, widziałem.','Zdarza się najlepszym.'],'Zaraz cię załatwię.':['Spróbuj.','Słowa, słowa…'],'GG':['GG, choomba.','GG WP.']};
function gEmote(t){if(!GEL)return;const host=GEL.querySelector('.gtbar')||GEL;GEL.querySelectorAll('.gsay.me').forEach(x=>x.remove());const r=host.getBoundingClientRect();
  const b=el('div',{class:'gsay me'},el('small',{text:G.p[GME].name}),el('span',{text:t}));document.body.append(b);b.style.left=(r.left+20)+'px';b.style.top=Math.max(8,r.top-60)+'px';
  setTimeout(()=>b.classList.add('out'),2200);setTimeout(()=>b.remove(),2600);
  if(GT.net)return gNetSend({t:'emo',x:t});
  if(!GT.hot){const L=GEMOR[t]||['…'];setTimeout(()=>gBotSay(L,true),1100)}}

function gShufAnim(){if(!GEL)return;GEL.querySelectorAll('.gpile').forEach(p=>{p.classList.remove('gshuf');void p.offsetWidth;p.classList.add('gshuf');setTimeout(()=>p.classList.remove('gshuf'),1100)});gSnd('card');setTimeout(()=>gSnd('card'),180);setTimeout(()=>gSnd('card'),360)}

// ---------- samouczek: prowadzona partia ----------
const GTUT=[
  ['Cel gry','Wygrywa ten, kto na początku swojej tury ma 7 gigów (kości na pasku między matami). Zaczynamy!',()=>true,1],
  ['Wybierz kość','Na początku tury wybierasz kość z FIXERA (lewa kolumna). Rzut daje Ci nowy gig. Kliknij podświetloną kość.',()=>G.p[GME].gigs.length>0],
  ['Zagraj kartę','Przeciągnij kartę z ręki (świeci na żółto = stać Cię) na pole FIELD. Jednostki zostają na polu, programy działają od razu, sprzęt (gear) zakładasz na jednostkę. Płacisz €$ obracając Eddies albo Legendy.',()=>G.p[GME].field.length>0||G.log.some(l=>l.startsWith(G.p[GME].name+' zagrywa'))],
  ['LAG i koniec tury','Nowa jednostka ma znaczek LAG — w tej turze nie zaatakuje. Zakończ turę przyciskiem „Koniec tury” albo Spacją.',()=>G.act!==GME],
  ['Tura rywala','Bot gra swoją turę. Patrz, co robi — jego ruchy pokazujemy strzałkami i dużymi kartami.',()=>G.act===GME&&!G.busy],
  ['Atak!','Jednostki ze znaczkiem ⚔ mogą atakować. Kliknij ją i wybierz „Atakuj”, a potem cel: pasek gigów rywala (kradniesz gig) albo jego jednostkę.',()=>!!GT.tutAtk],
  ['Legendy','Za 1 €$ (raz na turę) możesz odkryć Legendę — dostajesz jej efekt, a gdy ma GO SOLO, może wejść na pole. Spróbuj „Przywołaj Legendę” na dole.',()=>G.p[GME].legends.some(l=>l.up)],
  ['Gotowe!','Znasz podstawy. Graj dalej: zagrywaj, atakuj, kradnij gigi. Podpowiedzi „Możesz: …” na dole zawsze mówią, co da się zrobić. Powodzenia, choomba!',()=>false,1]];
function gTutStart(){const decks=gDecks();const d=decks.find(x=>x.demo&&!gDeckCheck(x).length)||decks.find(x=>!gDeckCheck(x).length);if(!d)return gToast('Brak gotowej talii.');
  const keep=GSV.lvl;GSV.lvl=1;gStart(d);GSV.lvl=keep;GT.tut={i:0};GT.tutAtk=0;}
function gTutTick(){const T=GT.tut;if(!T||!G||G.win)return;let st=GTUT[T.i];
  while(st&&!st[3]&&st[2]()){T.i++;st=GTUT[T.i];if(st)gSnd('pick')}
  if(T.i>=GTUT.length-1&&!GSV.tutDone){GSV.tutDone=1;GSV.ed+=100;gsSave();gToast('🎓 Samouczek ukończony: +100 ED');gSnd('lvl')}
  document.querySelectorAll('.gtut').forEach(x=>x.remove());if(!st)return;
  const box=el('div',{class:'gtut'},el('small',{text:'SAMOUCZEK '+(T.i+1)+'/'+GTUT.length}),el('b',{text:st[0]}),el('p',{text:st[1]}),
    st[3]?el('button',{type:'button',class:'primary',text:T.i===GTUT.length-1?'Zamknij':'Dalej ▶',onclick:()=>{if(T.i===GTUT.length-1){GT.tut=null;GSV.tutDone=1;gsSave();box.remove();return}T.i++;gTutTick()}}):null,
    el('button',{type:'button',class:'mini gtutx',text:'Pomiń samouczek',onclick:()=>{GT.tut=null;GSV.tutDone=1;gsSave();box.remove()}}));
  document.body.append(box)}

// ---------- koszulki (rewersy kart) ----------
// 2.47: koszulki jako rysowany wektorowo rewers (rama ze ściętymi rogami, ścieżki obwodów, godło Afterlife, „glitch”) w wielu kolorach
const SLEEVES=[{id:'red',n:'Oryginalny rewers',c:0,bg:'var(--bky) center/100% 100%',b:'transparent'},
  {id:'crimson',n:'Crimson Ripper',c:150,a:'#ff003c',a2:'#ff7a00',d:'#1e0008'},
  {id:'neon',n:'Neon Blue',c:150,a:'#2aa8ff',a2:'#00f0ff',d:'#00162a'},
  {id:'toxic',n:'Toxic Green',c:150,a:'#3ddc6a',a2:'#c8ff00',d:'#04170a'},
  {id:'violet',n:'Netrunner Violet',c:200,a:'#b26bff',a2:'#ff4fd8',d:'#14062a'},
  {id:'chrome',n:'Chrome',c:250,a:'#d8e2ea',a2:'#7fd8ff',d:'#14181c'},
  {id:'gold',n:'Afterlife Gold',c:300,a:'#ffcf3a',a2:'#ff8a00',d:'#1a1200'},
  {id:'glitch',n:'Glitch',c:400,a:'#ff00d4',a2:'#00f0ff',d:'#10001a',gl:1},
  // 2.48: oryginalny wzór rewersu w innych kolorach
  {id:'og-red',n:'Oryginał: czerwony',c:100,og:'#ff2a55'},
  {id:'og-blue',n:'Oryginał: niebieski',c:100,og:'#2aa8ff'},
  {id:'og-cyan',n:'Oryginał: turkusowy',c:100,og:'#00f0ff'},
  {id:'og-green',n:'Oryginał: zielony',c:100,og:'#3ddc6a'},
  {id:'og-violet',n:'Oryginał: fioletowy',c:100,og:'#b26bff'},
  {id:'og-pink',n:'Oryginał: różowy',c:100,og:'#ff4fd8'},
  {id:'og-orange',n:'Oryginał: pomarańczowy',c:100,og:'#ff8a00'},
  {id:'og-white',n:'Oryginał: biały',c:100,og:'#e8eef2'}];
function gSleeveSvg(m){
  const a=m.a,b=m.a2,d=m.d,ch='M18 4H232L246 18V332L232 346H18L4 332V18Z';
  const tr=[[ 'M30 70H70L84 84V130','M220 280H180L166 266V220','M30 300H60L74 286','M220 50H192L178 64','M40 175H72','M178 175H210']].flat();
  let g='';if(m.gl)for(let k=0;k<9;k++){const y=20+((k*137)%300),h=2+(k%3)*2,x=(k*53)%120;g+='<rect x="'+x+'" y="'+y+'" width="'+(60+(k*29)%110)+'" height="'+h+'" fill="'+(k%2?a:b)+'" opacity=".55"/>'}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350"><defs><radialGradient id="r" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="'+d+'" stop-opacity="1"/><stop offset="1" stop-color="#050103"/></radialGradient>'+
    '<pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" stroke="'+a+'" stroke-width="1" opacity=".09"/></pattern>'+
    '<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
    '<filter id="gw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
    '<path d="'+ch+'" fill="url(#r)"/><path d="'+ch+'" fill="url(#p)"/>'+
    '<g fill="none" stroke="'+a+'" stroke-width="2" opacity=".55">'+tr.map(x=>'<path d="'+x+'"/>').join('')+'</g>'+
    '<g fill="'+d+'" stroke="'+b+'" stroke-width="2">'+[[30,70],[84,130],[220,280],[166,220],[30,300],[220,50],[40,175],[210,175]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.5"/>').join('')+'</g>'+g+
    '<g filter="url(#gw)"><path d="M125 110L178 175L125 240L72 175Z" fill="'+d+'" stroke="'+a+'" stroke-width="4"/><path d="M125 128L164 175L125 222L86 175Z" fill="none" stroke="'+b+'" stroke-width="1.5" opacity=".7"/>'+
    '<path d="M104 202L125 146L146 202H136L131 188H119L114 202ZM121 180H129L125 168Z" fill="'+a+'" fill-rule="evenodd"/></g>'+
    '<text x="125" y="276" text-anchor="middle" font-family="Rajdhani,Arial,sans-serif" font-weight="700" font-size="19" letter-spacing="6" fill="'+a+'">AFTERLIFE</text>'+
    '<rect x="88" y="284" width="74" height="3" fill="'+b+'"/><text x="125" y="82" text-anchor="middle" font-family="monospace" font-size="9" letter-spacing="3" fill="'+b+'" opacity=".7">// NIGHT CITY //</text>'+
    '<path d="'+ch+'" fill="url(#s)"/><path d="'+ch+'" fill="none" stroke="'+a+'" stroke-width="5"/><path d="M16 12H234L238 16V334L234 338H16L12 334V16Z" fill="none" stroke="'+b+'" stroke-width="1" opacity=".6"/>'+
    '<path d="M4 60V18L18 4H60M190 4H232L246 18V60M246 290V332L232 346H190M60 346H18L4 332V290" fill="none" stroke="'+b+'" stroke-width="3"/></svg>';
}
SLEEVES.forEach(m=>{if(m.og){try{m.bg='url('+URL.createObjectURL(new Blob([COL_BACK_SVG.yellow.split('#FCEE0A').join(m.og)],{type:'image/svg+xml'}))+') center/100% 100% no-repeat';m.b='transparent'}catch(e){m.bg=m.og;m.b=m.og}return}if(!m.a)return;try{m.bg='url('+URL.createObjectURL(new Blob([gSleeveSvg(m)],{type:'image/svg+xml'}))+') center/100% 100% no-repeat';m.b='transparent'}catch(e){m.bg=m.d;m.b=m.a}});
const gSlv=()=>SLEEVES.find(x=>x.id===GSV.slv)||SLEEVES[0];
function gSleevesShop(b){b.append(el('h3',{text:'Koszulki (rewers kart)'}));GSV.slvs=GSV.slvs||['red'];
  [['Oryginalny wzór',m=>m.id==='red'||m.og],['Wzór Afterlife',m=>m.a]].forEach(([gt,gf])=>{const r=el('div',{class:'gpacks'});b.append(el('h4',{class:'gslvh',text:gt}),r);SLEEVES.filter(gf).forEach(m=>{const own=GSV.slvs.includes(m.id),on=gSlv().id===m.id;r.append(el('div',{class:'gpack gslvp'+(on?' on':'')},el('div',{class:'gslvc',style:'background:'+m.bg+';border-color:'+m.b}),el('b',{text:m.n}),own?null:(k=>k?el('small',{class:'gslvl',text:'albo za darmo na poz. '+k}):null)(Object.keys(GLVR).find(l=>GLVR[l][1]===m.id)),
    el('button',{type:'button',class:on?'mini':'primary',text:on?'✓ używana':own?'Użyj':m.c+' ED',onclick:()=>{if(!own){if(GSV.ed<m.c)return gToast('Za mało ED.');GSV.ed-=m.c;GSV.slvs.push(m.id)}GSV.slv=m.id;gsSave();renderGame()}})))})})}

// ---------- panel dźwięku ----------
const gVol=()=>GSV.vol==null?1:GSV.vol;
function gSndPanel(btn){document.querySelectorAll('.gsndp').forEach(x=>x.remove());const r=btn.getBoundingClientRect();
  const rng=el('input',{type:'range',min:0,max:100,value:Math.round(gVol()*100)});
  rng.oninput=()=>{GSV.vol=rng.value/100;if(GMUS)GMUS.g.gain.setTargetAtTime(.05*GSV.vol,GMUS.a.currentTime,.1);gsSave()};rng.onchange=()=>gSnd('pick');
  const tg=(lab,on,f)=>el('button',{type:'button',class:'mini'+(on?' on':''),text:lab+(on?': wł.':': wył.'),onclick:()=>{f();gsSave();p.remove();gSndPanel(btn)}});
  const p=el('div',{class:'gsndp',onclick:e=>e.stopPropagation()},el('b',{text:'Dźwięk'}),
    tg('Efekty',GSV.snd!==0,()=>{GSV.snd=GSV.snd===0?1:0;btn.textContent=GSV.snd===0?'🔇':'🔊'}),
    el('label',{},el('small',{text:'Głośność'}),rng));
  document.body.append(p);p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.right-p.offsetWidth))+'px';
  setTimeout(()=>document.addEventListener('click',function c(){p.remove();document.removeEventListener('click',c)}),0)}

// ---------- podsumowanie tury rywala ----------
function gRecap(L){if(!L.length)return;const on=G.p[1-GME].name;
  const plays=L.filter(l=>l.startsWith(on+' zagrywa ')).map(l=>l.slice((on+' zagrywa ').length).replace(/\.$/,'').split(':')[0]);
  const atk=L.filter(l=>l.includes(' atakuje ')).length,st=L.filter(l=>l.includes(' kradnie gig')).length;
  const parts=[];if(plays.length){const cn={};plays.forEach(x=>cn[x]=(cn[x]||0)+1);const ks=Object.keys(cn).map(k=>k+(cn[k]>1?' ×'+cn[k]:''));parts.push('zagrane: '+ks.slice(0,4).join(', ')+(ks.length>4?' +'+(ks.length-4):''))}if(atk)parts.push(atk+(atk===1?' atak':' ataki'));if(st)parts.push('skradzione gigi: '+st);
  if(!parts.length)parts.push('bez ruchu');
  document.querySelectorAll('.grecap').forEach(x=>x.remove());const b=el('div',{class:'grecap'+(st?' bad':'')},el('small',{text:'TURA RYWALA'}),el('span',{text:parts.join(' · ')}));
  document.body.append(b);setTimeout(()=>b.classList.add('out'),4500);setTimeout(()=>b.remove(),5000)}

// ---------- MVP partii ----------
function gMvp(){try{const dk=GT.deck;if(!dk)return null;const mine={};[...dk.legends,...dk.cards].forEach(x=>{const d=GDATA[x];if(d)mine[d.name+(d.sub?': '+d.sub:'')]=d});
  const cnt={};G.log.forEach(l=>{const i=l.indexOf(' kradnie gig');if(i>0){const n=l.slice(0,i);if(mine[n])cnt[n]=(cnt[n]||0)+1}});
  const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(!best)return null;const d=mine[best[0]];
  return el('div',{class:'gmvp'},el('div',{class:'gmvpc'},gFace(d,true)),el('div',{},el('small',{text:'MVP PARTII'}),el('b',{text:d.name}),el('span',{text:'skradzione gigi: '+best[1]})))}catch(e){return null}}

function gCountUp(e,n){const t0=performance.now()+700,dur=Math.min(1600,400+n*3);let last=-1;
  const f=now=>{if(!e.isConnected&&now>t0+3000)return;const k=Math.max(0,Math.min(1,(now-t0)/dur)),v=Math.round(n*(1-Math.pow(1-k,3)));
    if(v!==last){e.textContent='+'+v+' ED';if(k>0&&k<1&&Math.floor(v/10)!==Math.floor(last/10))gSnd('pick');last=v}if(k<1)requestAnimationFrame(f);else e.classList.add('done')};requestAnimationFrame(f);return e}

// ---------- kampania: Droga do Afterlife ----------
const GCAMP=[['Szczur z Zaułka','Drobny złodziejaszek. Na rozgrzewkę.',1,60],['Dilerka Chromu','Handluje wszczepami spod lady.',1,80],['Bliźniacy Neon','Grają w parze, grają nieczysto.',2,100],
  ['Pani Fixerka','Zna każdego i każdemu coś wisi.',2,120],['Widmo z Sieci','Netrunner, którego nikt nie widział.',2,150],['Psychol z Pustkowi','Więcej chromu niż człowieka.',3,180],
  ['Korpo-Egzekutor','Garnitur, uśmiech i karabin.',3,220],['Król Afterlife','Ostatni stolik w klubie. Wygraj i zostań legendą.',3,500]];
function gCampBot(i){const all=gDecks().filter(d=>d.starter&&!gDeckCheck(d).length).sort((a,b)=>a.name.localeCompare(b.name));const weak=all.filter(d=>!/🏆/u.test(d.name)),strong=all.filter(d=>/🏆/u.test(d.name));
  const pool=i<3?(weak.length?weak:all):(strong.length?strong:all);return pool[(i<3?i:i-3)%pool.length]}
const GCAMPT=['Ej, nowy! Oddawaj portfel… znaczy gigi.','Mam chrom na wszystko. Na ciebie też.','My we dwóch, ty w pojedynkę. Uczciwie, nie?','Każdy mi coś wisi. Ty też zaraz będziesz.','Nie widzisz mnie? I nie zobaczysz.','KREW! CHROM! GIGI!','Arasaka… znaczy firma, przesyła pozdrowienia.','Siadaj. Ten stolik jest mój od lat.'];
function gCampPlay(i,deck){const c=GCAMP[i];gStart(deck,{bot:gCampBot(i),name:'👤 '+c[0],lvl:c[2]});GT.chal=null;GT.camp=i;setTimeout(()=>{if(G&&GT.camp===i&&!G.win)gBotSay([GCAMPT[i]],true)},3200);if(i===GCAMP.length-1)setTimeout(()=>{if(G&&GT.camp===i&&!G.win){const b=el('div',{class:'gcombo boss'},el('b',{text:'👑 WALKA Z BOSSEM'}),el('small',{text:'Król Afterlife nie wybacza błędów'}));document.body.append(b);gSnd('turn');setTimeout(()=>b.classList.add('out'),1800);setTimeout(()=>b.remove(),2200)}},2400)}
// 2.41: w kampanii na każdy etap dostajesz inną talię (nie musisz mieć tych kart)
const GCAMPD=['heist','arasaka','R','Y','G','berliner','mill','bbg'];
function gCampDeck(i){const k=GCAMPD[i],d=GDECKS.find(x=>x.id===k);return d?{...d,starter:true}:gStarter(k&&k.length===1?k:'B')}
function gCamp(b){const cur=GSV.camp||0;
  b.append(el('h3',{class:'gsec',text:'Kampania — Droga do Afterlife ('+Math.min(cur,GCAMP.length)+'/'+GCAMP.length+')'}));
  b.append(el('p',{class:'tl',text:'Na każdy etap fabuły dostajesz inną talię.'}));
  const path=el('div',{class:'gcpath'});
  GCAMP.forEach((c,i)=>{const st=i<cur?'done':i===cur?'cur':'lock',boss=i===GCAMP.length-1;
    const n=el('div',{class:'gcn '+st+(boss?' boss':'')+(i%2?' r':'')},el('div',{class:'gcdot',text:st==='done'?'✓':st==='lock'?'🔒':boss?'👑':String(i+1)}),
      el('div',{class:'gcinfo'},el('b',{text:c[0]}),el('small',{text:c[1]}),el('small',{class:'gcd',text:'🃏 Twoja talia na ten etap: '+gCampDeck(i).name.replace(/^Szybka talia — /,'Talia ').replace(/ — .*/,'').replace(/ \(.*\)/,'')}),el('span',{text:['','Łatwy','Średni','Trudny','Koszmar'][c[2]]+' · '+(st==='done'?'zaliczony':'+'+c[3]+' ED')})),
      st!=='lock'?el('button',{type:'button',class:st==='cur'?'primary':'mini',text:st==='cur'?'▶ Walcz':'Rewanż',onclick:()=>{gCampPlay(i,gCampDeck(i))}}):null);
    path.append(n)});
  b.append(path);if(MOB_MQ.matches)setTimeout(()=>{const n=path.querySelector('.gcn.cur');if(n&&n.getBoundingClientRect().bottom>innerHeight-20)n.scrollIntoView({block:'center',behavior:'smooth'})},350);   // 2.40: telefon — bieżący etap na ekranie
  if(cur>=GCAMP.length)b.append(el('p',{class:'gcwin',text:'👑 Jesteś Królem Afterlife! Możesz powtarzać dowolny etap.'}))}

// ---------- auto-koniec tury ----------
function gAutoEnd(){clearTimeout(GT.aeT);if(!GSV.autoend||GT.hot||GT.tut)return;const ok=()=>G&&!G.win&&G.act===GME&&!G.busy&&!GT.mode&&!GT.drag&&/^Nic/.test(gHint().t);
  if(!ok())return;GT.aeT=setTimeout(()=>{if(!ok())return;const b=GEL&&GEL.querySelector('.gend');if(b&&!b.disabled){gToast('Brak ruchów — koniec tury');b.click()}},1600)}

const gCraftCost=d=>gSellVal(d)*10;

// ---------- wykres gigów w partii ----------
function gGigChart(){const h=(GT.gh||[]).concat([[G.p[GME].gigs.length,G.p[1-GME].gigs.length]]);if(h.length<3)return null;
  const W=260,H=70,n=h.length-1,x=i=>(i/n*(W-10)+5).toFixed(1),y=v=>(H-6-v/7*(H-12)).toFixed(1),line=k=>h.map((p,i)=>(i?'L':'M')+x(i)+' '+y(p[k])).join(' ');
  const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg');sv.setAttribute('viewBox','0 0 '+W+' '+H);sv.setAttribute('class','gchart');
  sv.innerHTML='<line x1="5" x2="'+(W-5)+'" y1="'+y(7)+'" y2="'+y(7)+'" class="g7"/><path d="'+line(1)+'" class="op"/><path d="'+line(0)+'" class="me"/>';
  return el('div',{class:'gchartw'},el('small',{text:'PRZEBIEG PARTII — gigi'}),sv,el('div',{class:'gchl'},el('span',{class:'me',text:'Ty'}),el('span',{class:'op',text:'Rywal'})))}

// ---------- ekran startowy (raz na sesję) ----------
function gSplash(){if(window.__gspl||!GEL||!((typeof active!=='undefined'&&active==='game')||/afterlife/.test(location.hash)))return;window.__gspl=1;
  const ov=el('div',{class:'gsplash'},el('div',{class:'gspl1',text:'CYBERPUNK TCG'}),el('div',{class:'gspl2','data-t':'AFTERLIFE',text:'AFTERLIFE'}),el('small',{text:'kliknij, aby wejść'}));
  const close=()=>{if(!ov.isConnected)return;try{GAC=GAC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}ov.classList.add('out');setTimeout(()=>ov.remove(),400)};
  ov.onclick=()=>{gSnd('turn');close()};document.body.append(ov);setTimeout(close,1800);
  const t=setInterval(()=>{if(!ov.isConnected)return clearInterval(t);if(typeof active!=='undefined'&&active!=='game'){clearInterval(t);ov.remove()}},150)}   // 2.64: znika od razu po przejściu do innej zakładki

// ---------- podpowiedź ruchu (heurystyka bota) ----------
function gSuggest(){if(!G||G.win||G.act!==GME||G.busy||GT.mode)return gToast('Podpowiedź działa w Twojej turze.');const o=GME,p=G.p[o];
  const mark=(sel,txt)=>{const x=GEL&&GEL.querySelector(sel);if(x){x.classList.remove('ghintx');void x.offsetWidth;x.classList.add('ghintx');setTimeout(()=>x.classList.remove('ghintx'),2600)}gToast('💡 '+txt);gSnd('pick')};
  const id=u=>'[data-gid="'+u.id+'"]';
  if(gCanCall(o)&&(gMoney(o)>=3||p.hand.length<3)){const b=[...GEL.querySelectorAll('button')].find(b=>/Przywołaj Legendę/.test(b.textContent));if(b){b.classList.add('ghintx');setTimeout(()=>b.classList.remove('ghintx'),2600)}return gToast('💡 Przywołaj Legendę — dostaniesz jej efekt i więcej €$ w kolejnych turach.')}
  const c=p.hand.filter(c=>gCanPlay(o,c)).sort((a,b)=>(b.d.t==='U'?1:0)-(a.d.t==='U'?1:0)||gCost(o,b)-gCost(o,a))[0];
  if(c)return mark(id(c),'Zagraj „'+c.d.name+'” ('+gCost(o,c)+' €$) — przeciągnij ją na pole.');
  let best=null,bv=0;for(const u of p.field.filter(gCanAttack))for(const t of gTargets(u)){const ap=gPow(u,{att:1});let v;
    if(t==='gigs'){const blk=gUnits(1-o).filter(b=>!b.spent&&gHas(b,'blocker'));const bp=blk.length?Math.max(...blk.map(b=>gPow(b))):-1;v=ap<=0?-1:bp>=ap?-1:5+Math.floor(ap/10)*3}
    else{const tp=gPow(t);v=ap>tp?3+(t.d.cost||0)+tp*.5:-2}if(v>bv){bv=v;best=[u,t]}}
  if(best){const[u,t]=best;if(t!=='gigs'){const y=GEL.querySelector(id(t));if(y){y.classList.add('ghintx','tgt');setTimeout(()=>y.classList.remove('ghintx','tgt'),2600)}}
    return mark(id(u),'Zaatakuj: „'+u.d.name+'” → '+(t==='gigs'?'strefa gigów (kradniesz gig)':'„'+t.d.name+'” (wygrasz walkę)')+'.')}
  if(!p.sold&&p.hand.some(c=>c.d.sell))return gToast('💡 Możesz sprzedać kartę z SELL za +1 €$ (przeciągnij na Eddies), albo zakończ turę.');
  mark('.gend','Nic sensownego już nie zrobisz — zakończ turę.')}
document.addEventListener('keydown',e=>{if((e.key==='h'||e.key==='H')&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')&&G&&GV.scr==='table'&&!G.win)gSuggest()});

// ---------- nagrody za poziomy ----------
const GLVR={2:['ed',100,'+100 ED'],3:['slv','neon','koszulka Neon Blue'],5:['ed',300,'+300 ED'],7:['slv','toxic','koszulka Toxic Green'],10:['slv','gold','koszulka Afterlife Gold'],15:['slv','glitch','koszulka Glitch'],20:['ed',1000,'+1000 ED']};
function gLvReward(a,b){const got=[];for(let l=a+1;l<=b;l++){const r=GLVR[l];if(!r)continue;if(r[0]==='ed')GSV.ed+=r[1];else{GSV.slvs=GSV.slvs||['red'];if(!GSV.slvs.includes(r[1]))GSV.slvs.push(r[1])}got.push(r[2])}return got.join(', ')}
function gLvNext(){const l=Math.floor((GSV.xp||0)/500)+1,k=Object.keys(GLVR).map(Number).find(x=>x>l);return k?{l:k,t:GLVR[k][2]}:null}

// ---------- okno gry: zdejmij blokadę strony, gdy zakładka Afterlife nie jest widoczna ----------
(()=>{const t=document.getElementById('tab-game');if(!t||!window.MutationObserver)return;
  new MutationObserver(()=>{document.documentElement.classList.toggle('gwin-open',t.classList.contains('on')&&t.classList.contains('gwin'))}).observe(t,{attributes:true,attributeFilter:['class']})})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tab-game .gnav button');if(b&&!b.classList.contains('on'))gSnd('pick')},true);

function gCombo(n){const t=['','','PODWÓJNA KRADZIEŻ!','POTRÓJNA KRADZIEŻ!','POCZWÓRNA KRADZIEŻ!'][n]||('KRADZIEŻ ×'+n+'!');document.querySelectorAll('.gcombo').forEach(x=>x.remove());
  const b=el('div',{class:'gcombo'},el('b',{text:t}),el('small',{text:'×'+n+' w tej turze'}));document.body.append(b);gSnd('win');gShake(1);setTimeout(()=>b.classList.add('out'),1300);setTimeout(()=>b.remove(),1700)}

const gWknd=()=>{const d=new Date().getDay();return d===0||d===6};
document.addEventListener('keydown',e=>{if(!/^[1-9]$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;if(!G||G.win||GV.scr!=='table'||!GEL)return;
  const c=GEL.querySelectorAll('.gthand .gs')[+e.key-1];if(c){e.preventDefault();c.click();c.classList.add('ghintx');setTimeout(()=>c.classList.remove('ghintx'),900)}});
addEventListener('beforeunload',e=>{if(!window.WATCH&&typeof G!=='undefined'&&G&&!G.win&&GV.scr==='table'&&G.turn>1){e.preventDefault();e.returnValue=''}});

// ---------- karta dnia w sklepie ----------
function gCotd(b){const day=new Date().toISOString().slice(0,10);let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))>>>0;
  const pool=Object.values(GDATA).filter(d=>gPlayable(d)).sort((a,b)=>a.slug.localeCompare(b.slug));if(!pool.length)return;const d=pool[h%pool.length];
  const price=Math.round(gCraftCost(d)/2),n=(GSV.own||{})[d.slug]||0,done=GSV.cotd===day;
  const btn=el('button',{type:'button',class:'primary',text:done?'✓ Kupiona — wróć jutro':n>=3?'Masz już 3 kopie':'Kup za '+price+' ED (−50%)',onclick:()=>{if(done||n>=3)return;if(GSV.ed<price)return gToast('Za mało ED.');GSV.ed-=price;GSV.own=GSV.own||{};GSV.own[d.slug]=n+1;GSV.cotd=day;gsSave();gSnd('lvl');gToast('⭐ '+d.name+' w Kolekcji!');renderGame()}});
  if(done||n>=3)btn.disabled=true;
  b.append(el('h3',{class:'gsec',text:'⭐ Karta dnia'}),el('div',{class:'gcotd'},el('div',{class:'gcotdf',onclick:()=>gPreview(d),onmouseenter:()=>gZoom(d),onmouseleave:()=>gZoom(null)},gFace(d)),el('div',{},el('b',{text:d.name}),el('small',{text:'Codziennie inna karta za pół ceny tworzenia. Masz: '+n+'/3'}),el('div',{class:'gqtimer',text:'Nowa karta o północy UTC'}),btn)))}
const gApp=(b,...a)=>b.append(...a.filter(x=>x!=null&&x!==false));
// 2.41: rewersy z katalogu (te same co w szczegółach karty) jako tło CSS
try{const bu=k=>'url('+URL.createObjectURL(new Blob([COL_BACK_SVG[k]],{type:'image/svg+xml'}))+')';document.documentElement.style.setProperty('--bky',bu('yellow'));document.documentElement.style.setProperty('--bkd',bu('dark'))}catch(e){}
// 2.52: tryb widza - nagrane partie botów (te same co na stronie Start) w dużym oknie
function gWatch(){const ov=el('div',{class:'artov gwatch'}),close=()=>{document.removeEventListener('keydown',k);ov.remove()},k=e=>{if(e.key==='Escape')close()};
  ov.append(el('div',{class:'artbox gwatchbox',role:'dialog','aria-modal':'true','aria-label':'Tryb widza'},el('div',{class:'kwallh'},el('h3',{text:'📺 Tryb widza'}),el('button',{type:'button',class:'cl-x',text:'✕','aria-label':'Zamknij',onclick:close})),homeDemoEl(true)));
  ov.onmousedown=e=>{if(e.target===ov)close()};document.addEventListener('keydown',k);document.body.append(ov)}

// 1.0216: TRYB POKAZU - index.html?watch=1 w ramce (iframe) na Starcie i w „📺 Tryb widza”: prawdziwy stół gry ze wszystkimi animacjami,
// grają dwa boty (poziom 3, talie turniejowe) partie z listy HOME_GAMES (seed = ta sama partia), obie ręce zakryte (rewersy).
// Ramka nic nie zapisuje (zapisy do localStorage wyłączone w index.html), nie łączy się z Chmurą i nie gra dźwięków.
const gWPause=()=>new Promise(r=>{const t=setInterval(()=>{if(!GT.wpause){clearInterval(t);r()}},250)});
async function gWatchBoot(){
  GT.watch=true;GSV.snd=0;GSV.mus=0;GSV.autoend=0;GSV.spd=1;GSV.tips=0;
  GEL=$('tab-game');if(!GEL)return;GEL.classList.add('on');GEL.textContent='';
  window.addEventListener('message',e=>{if(e.origin!==location.origin)return;const m=e.data||{};if(m.w==='pause')GT.wpause=!!m.v});
  try{await gLoad();await gLoadPL()}catch(e){GEL.textContent='Nie udało się wczytać gry.';return}
  const ds=gDecks(),nm=d=>d.name.replace(/^(?:⭐|🏆)\s*/u,'').replace(/ — .*/,'').replace(/ \([^)]*\)/,'');
  let i=Math.abs(parseInt(new URLSearchParams(location.search).get('g'),10)||0);
  for(let guard=0;guard<500;guard++){
    const sp=HOME_GAMES[i%HOME_GAMES.length],A=ds.find(d=>d.id===sp[1]),B=ds.find(d=>d.id===sp[2]);i++;if(!A||!B)continue;
    Math.random=hRand(sp[0]);document.querySelectorAll('.gvsov,.gturn,.groll,.gwend').forEach(x=>x.remove());
    gNew({...A,name:nm(A)},{...B,name:nm(B)},{lvl:3});GME=0;G.p[0].bot=G.p[1].bot=true;G.p[0].lvl=G.p[1].lvl=3;GT.gh=[];GT.mode=null;
    GV.scr='table';G.ui={announce:gSafe(gAnnounce),turnStart:gSafe(gTurnBanner),roll:gSafe(gRollAnim),fight:gSafe(gFightAnim),steal:gSafe(gStealAnim),toast:()=>0};
    G.onUpd=gRender;G.onEnd=()=>0;G.onLog=()=>{const lg=GEL.querySelector('.gtlog');if(lg){lg.append(el('div',{text:G.log[G.log.length-1]}));lg.scrollTop=lg.scrollHeight}};
    gRender();await gVsIntro(A,B);gShufAnim();await gLoop();
    const w=G.win||{o:-1,why:''},b=el('div',{class:'gwend'},el('small',{text:'KONIEC PARTII · TURA '+G.turn}),el('b',{text:w.o<0?'REMIS':'WYGRYWA '+G.p[w.o].name}),el('span',{text:w.why||''}));
    document.body.append(b);try{parent.postMessage({w:'done',i},location.origin)}catch(e){}await gSleep(4500);b.remove();
  }
}
