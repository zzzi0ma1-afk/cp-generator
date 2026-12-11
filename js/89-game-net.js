/* AFTERLIFE — gra ze znajomymi online (2.41). Połączenie bezpośrednie (WebRTC przez PeerJS z CDN, bez konta).
   Gospodarz prowadzi silnik (85-game-core.js), gość dostaje stan bez zakrytych kart i odsyła ruchy oraz wybory.
   gFriends() = okno pokoju, gNetDo() = przechwycenie akcji gościa, gNetPush() = wysyłka stanu po każdym gRender. */
const NET={c:null,peer:null,role:null,reg:new Map(),wait:{},n:0,deck:null,my:'',op:'',odeck:null,again:0,oagain:0};
const NET_PRE='cpgen-afterlife-';
async function gNetLib(){if(!window.Peer)await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js')}
const gNetSend=m=>{try{if(NET.c&&NET.c.open)NET.c.send(m)}catch(e){console.error(e)}};
// ---------- zapis stanu (widok gościa, o=1) ----------
const gSer=(c,hide)=>hide?{i:c.id,o:c.o,h:c.d.t==='L'?2:1,sp:c.spent,up:false}:{i:c.id,s:c.d.slug,o:c.o,sp:c.spent,lg:c.lag,up:c.up,so:!!c.solo,f:JSON.parse(JSON.stringify(c.flags||{})),m:c.mods,g:(c.gear||[]).map(g=>gSer(g))};
function gNetSnap(){
  return{turn:G.turn,act:G.act,log:G.log.slice(-80),win:G.win,over:G.over,overN:G.overN,first:G.first,busy:G.busy,
    p:G.p.map(p=>{const o={};for(const k in p){if(!['deck','hand','field','legends','eddies','trash','gigs'].includes(k))o[k]=p[k]}
      return{o,deck:p.deck.length,hand:p.hand.map(c=>gSer(c,p.o===0)),field:p.field.map(c=>gSer(c)),legends:p.legends.map(l=>gSer(l,!l.up&&!(p.o===1&&l.flags.seen))),
        eddies:p.eddies.map(e=>({id:e.id,spent:e.spent,c:e.c?{id:e.c.id}:null})),trash:p.trash.map(c=>gSer(c)),gigs:p.gigs.map(g=>({s:g.s,v:g.v,id:g.id}))}})}
}
const NHID=t=>({slug:'?',name:'Zakryta karta',sub:'',t,col:'',cls:[],kw:{},text:'',cost:0});
function gMat1(j){let u=NET.reg.get(j.i);if(!u){u={id:j.i};NET.reg.set(j.i,u)}
  u.d=j.h?NHID(j.h===2?'L':'U'):GDATA[j.s]||NHID('U');u.o=j.o;u.spent=!!j.sp;u.lag=!!j.lg;u.up=!!j.up;u.solo=!!j.so;u.flags=j.f||{};u.mods=j.m||[];u.gear=(j.g||[]).map(gMat1);return u}
const gMatObj=(j,k)=>{const key=k+j.id;let x=NET.reg.get(key);if(!x){x={};NET.reg.set(key,x)}return Object.assign(x,j)};
function gNetApply(s){
  if(!G)G={ui:null};
  Object.assign(G,{turn:s.turn,act:s.act,log:s.log,win:s.win,over:s.over,overN:s.overN,first:s.first,busy:s.busy,opt:{lvl:2}});
  G.p=s.p.map(x=>({...x.o,deck:Array.from({length:x.deck},()=>({d:NHID('U')})),hand:x.hand.map(gMat1),field:x.field.map(gMat1),legends:x.legends.map(gMat1),trash:x.trash.map(gMat1),eddies:x.eddies.map(e=>gMatObj(e,'e')),gigs:x.gigs.map(g=>gMatObj(g,'g'))}));
}
function gNetPush(now){if(GT.net!=='host'||!G||!G.p)return;clearTimeout(NET.pt);
  const go=()=>{const j=JSON.stringify(gNetSnap());if(j===NET.lastS)return;NET.lastS=j;gNetSend({t:'s',s:j})};if(now)go();else NET.pt=setTimeout(go,40)}
const gNetResync=()=>{NET.lastS='';gNetPush()};
// ---------- opcje wyboru: odnośniki ----------
const gRef=x=>x==null?null:typeof x==='number'?{n:x}:x==='gigs'?{z:1}:x.label!=null?{l:x.label}:x.g&&x.g.s?{gg:x.g.id,o:x.o}:x.s&&x.v!=null?{gg:x.id}:x.d?{c:gSer(x,x.d.t==='L'&&!x.up&&me(x.o).legends.includes(x)&&!x.flags.seen)}:{l:String(x)};
const gDeref=r=>!r?null:'n' in r?r.n:r.z?'gigs':'l' in r?{label:r.l}:'gg' in r?('o' in r?{g:NET.reg.get('g'+r.gg),o:r.o}:NET.reg.get('g'+r.gg)):gMat1(r.c);
function gNetAsk(k,o){gNetPush(1);return new Promise(res=>{const id=++NET.n;NET.wait[id]=res;gNetSend({t:'ask',id,k,...o})})}
async function gNetChoose(o,opts,q,optional){if(o===0)return gUiChoose(o,opts,q,optional);
  const i=await gNetAsk('choose',{opts:opts.map(gRef),q,optional:!!optional}),x=i==null||!opts[i]&&opts[i]!==0?null:opts[i];
  return x&&x.label!=null&&x.v!=null?x.v:x}
async function gNetPay(o,n){if(o===0)return gUiPay(o,n);const p=me(o),src=p.eddies.filter(e=>!e.spent).concat(p.legends.filter(l=>!l.spent));
  const ids=await gNetAsk('pay',{n});if(!ids)return null;const pick=src.filter(x=>ids.includes(x.id));return pick.length===n?pick:gAutoPay(o,n)}
async function gNetBlock(o,blk,q){if(o===0)return gUiBlock(o,blk,q);const id=await gNetAsk('block',{ids:blk.map(u=>u.id),q});return blk.find(u=>u.id===id)||null}
async function gNetPeek(o,l){if(o===0)return gPeek(o,l);await gNetAsk('peek',{l:l.map(x=>gSer(x))})}
const gFx=(k,f)=>async(...a)=>{gNetPush(1);gNetSend({t:'fx',k,a:a.map(x=>x&&x.d?{c:gSer(x)}:x&&x.s&&x.v!=null?{gg:x.id}:{v:x===undefined?null:x,u:x===undefined})});await gSafe(f)(...a)};
const NFX={ann:()=>gAnnounce,turn:()=>gTurnBanner,roll:()=>gRollAnim,fight:()=>gFightAnim,steal:()=>gStealAnim};
// ---------- gospodarz: partia ----------
async function gNetStart(){
  gNetReset();GT.net='host';GME=0;const d1=NET.deck,d2=NET.odeck;GT.deck=d1;NET.lastS='';NET.again=NET.oagain=0;NET.wait={};
  gNew({...d1,name:NET.my},{...d2,name:NET.op===NET.my?NET.op+' 2':NET.op},{lvl:2});G.p[0].bot=G.p[1].bot=false;GV.scr='table';
  G.ui={choose:gNetChoose,reaction:gUiReaction,pay:gNetPay,block:gNetBlock,peek:gNetPeek,announce:gFx('ann',gAnnounce),turnStart:gFx('turn',gTurnBanner),roll:gFx('roll',gRollAnim),fight:gFx('fight',gFightAnim),steal:gFx('steal',gStealAnim),toast:t=>{gToast(t);gNetSend({t:'toast',x:t})}};
  G.onUpd=gRender;G.onEnd=w=>{gNetPush(1);gNetSend({t:'end',w});gNetEnd(w)};G.onLog=()=>gNetPush();G.busy=true;
  const g=G;gNetSend({t:'start',d:{name:d2.name,op:{name:d1.name,legends:d1.legends}}});gNetPush(1);gRender();await gVsIntro(d1,d2);if(G!==g)return;
  const redo=o=>{const p=G.p[o];p.deck.push(...p.hand);p.hand=[];gShuf(p.deck);gDraw(o,6,true);gLog(p.name+': mulligan.');gRender()};
  await Promise.all([(async()=>{if(await gMulligan()){redo(0);await gMulligan(true)}})(),(async()=>{if(await gNetAsk('mull',{})){redo(1);await gNetAsk('mull',{after:1})}})()]);
  if(G===g&&!G.win)gLoop();
}
function gNetReset(){GT.hot=GT.arena=GT.tut=GT.chal=GT.mode=GT.from=null;GT.camp=null;GT.gh=[];GT.lstart=null;document.querySelectorAll('.gov,.gover,.gmull,.ghelp').forEach(x=>x.remove())}
function gNetLeave(){const c=NET.c,p=NET.peer;NET.c=NET.peer=null;GT.net=null;GME=0;NET.reg.clear();NET.wait={};NET.odeck=null;try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}}
function gNetMenu(){gNetLeave();GT.mode=null;G=null;GV.scr='menu';document.querySelectorAll('.gover,.gmull').forEach(x=>x.remove());renderGame()}
function gNetEnd(w){if(GT.netEnd===w)return;GT.netEnd=w;GT.mode=null;gRender();const won=w.o===GME,draw=w.o<0,ed=won?30:10;GSV.ed+=ed;gsSave();gSnd(won?'win':'lose');
  setTimeout(()=>{if(!GT.net||!G||!G.win)return;const st=el('p',{class:'tl',id:'netst'}),ov=el('div',{class:'gover'+(won?' won':draw?'':' lost')},el('div',{class:'gobox'},el('small',{text:'TURA '+G.turn+' · '+w.why}),el('h1',{text:draw?'REMIS':won?'ZWYCIĘSTWO':'PORAŻKA'}),
    el('div',{class:'gostat'},...[GME,1-GME].map(o=>el('div',{class:'gor'},el('span',{text:G.p[o].name}),el('b',{text:G.p[o].gigs.length+'/7 gigów'})))),el('div',{class:'goed',text:'+'+ed+' ED'}),st,
    el('div',{class:'gobtn'},el('button',{type:'button',class:'primary',text:'⟳ Rewanż',onclick:()=>{NET.again=1;st.textContent='Czekamy na rywala…';gNetSend({t:'again'});gNetAgain()}}),el('button',{type:'button',class:'mini',text:'Menu',onclick:gNetMenu}))));
    document.body.append(ov);if(NET.oagain)st.textContent='Rywal chce rewanżu!';if(won)gConfetti(ov)},900)}
function gNetAgain(){if(NET.again&&NET.oagain&&NET.role==='host')gNetStart()}
// ---------- gość: akcje ----------
function gNetDo(k,c,t){if(GT.net!=='guest')return false;if(G.busy&&k!=='quit')return true;gNetSend({t:'do',k,i:c&&c.id,to:t==='gigs'?'gigs':t&&t.id});if(k!=='quit'){G.busy=true;gRender()}return true}
function gNetExec(m){if(!G||G.win)return;if(m.k==='quit')return gExec(1,'quit');if(G.act!==1||G.busy)return gNetResync();
  const p=G.p[1],all=[...p.hand,...p.field,...p.legends,...p.field.concat(p.legends).flatMap(u=>u.gear)],c=all.find(u=>u.id===m.i);
  if(['play','sell'].includes(m.k)&&!p.hand.includes(c)||['solo','spend','attack'].includes(m.k)&&!c||m.k==='spend'&&!gSpendables(1).includes(c))return gNetResync();
  let t=m.to;if(m.k==='attack'){t=t==='gigs'?'gigs':G.p[0].field.find(u=>u.id===t);if(!gCanAttack(c)||!gTargets(c).includes(t))return gNetResync()}
  NET.lastS='';gExec(1,m.k,c,t);gNetPush()}
async function gNetAnswer(m){let v=null;
  if(m.k==='choose'){const opts=m.opts.map(gDeref);v=await gUiChoose(1,opts,m.q,m.optional);v=v==null?null:opts.indexOf(v);if(v<0)v=null}
  else if(m.k==='pay'){v=await gUiPay(1,m.n);v=v&&v.map(x=>x.id)}
  else if(m.k==='block'){v=await gUiBlock(1,m.ids.map(i=>NET.reg.get(i)).filter(Boolean),m.q);v=v?v.id:null}
  else if(m.k==='peek')await gPeek(1,m.l.map(gMat1));
  else if(m.k==='mull'){while(NET.vs)await new Promise(r=>setTimeout(r,120));v=await gMulligan(m.after)}
  gNetSend({t:'ans',id:m.id,v});gNetFlushQ()}
function gNetFlushQ(){if(NET.q){const s=NET.q;NET.q=null;gNetApply(s);gRender()}}
// ---------- wiadomości ----------
function gNetMsg(m){
  if(!m||!m.t)return;
  if(m.t==='again'){NET.oagain=1;const e=document.getElementById('netst');if(e&&!NET.again)e.textContent='Rywal chce rewanżu!';return gNetAgain()}
  if(m.t==='emo'){if(G&&G.p)gNetEmo(m.x);return}
  if(NET.role==='host'){
    if(m.t==='hello'){if(NET.odeck)return;const dk=m.deck||{},demo=GDECKS.find(d=>d.demo&&d.id===dk.id);
      const fine=demo||Array.isArray(dk.legends)&&Array.isArray(dk.cards)&&dk.legends.concat(dk.cards).every(s=>GDATA[s])&&!gDeckCheck({legends:dk.legends,cards:dk.cards,starter:true}).length;
      if(!fine)return gNetSend({t:'bad',x:'Talia jest niepoprawna — wybierz inną.'});
      NET.odeck=demo?{...demo}:{name:String(dk.name||'Talia').slice(0,40),legends:dk.legends,cards:dk.cards};NET.op=String(m.nick||'Gość').slice(0,20);gNetStart()}
    else if(m.t==='do')gNetExec(m);
    else if(m.t==='ans'){const r=NET.wait[m.id];if(r){delete NET.wait[m.id];r(m.v)}}
    return}
  if(m.t==='bad'){gToast(m.x);gNetMenu()}
  else if(m.t==='start'){gNetReset();GT.net='guest';GME=1;GT.deck=NET.deck;NET.reg.clear();NET.q=null;NET.again=NET.oagain=0;NET.op=m.d.op;NET.vs=1;G=null}
  else if(m.t==='s'){const s=JSON.parse(m.s);if(GT.mode){NET.q=s;return}NET.q=null;const first=!G;gNetApply(s);
    if(first){GV.scr='table';gRender();gVsIntro(NET.deck,NET.op).then(()=>{NET.vs=0;gShufAnim()})}else gRender()}
  else if(m.t==='ask'){GT.mode=null;gNetFlushQ();gNetAnswer(m)}
  else if(m.t==='fx'){const f=NFX[m.k]&&NFX[m.k]();if(f&&G&&G.p){gNetFlushQ();gSafe(f)(...m.a.map(x=>x.c?gMat1(x.c):'gg' in x?NET.reg.get('g'+x.gg):x.u?undefined:x.v))}}
  else if(m.t==='toast')gToast(m.x);
  else if(m.t==='end'){G.win=m.w;gNetEnd(m.w)}
}
function gNetEmo(t){const h=GEL&&(GEL.querySelector('.gophand')||GEL);if(!h)return;const r=h.getBoundingClientRect(),b=el('div',{class:'gsay'},el('small',{text:G.p[1-GME].name}),el('span',{text:String(t).slice(0,60)}));document.body.append(b);b.style.left=Math.max(8,r.left-60)+'px';b.style.top=(r.bottom+6)+'px';setTimeout(()=>b.remove(),3000)}
function gNetConn(c,onOpen){NET.c=c;c.on('open',()=>onOpen&&onOpen());c.on('data',m=>{try{gNetMsg(m)}catch(e){console.error('net',e)}});
  const lost=()=>{if(NET.c!==c)return;if(!GT.net){NET.c=null;NET.odeck=null;const s=document.getElementById('netinfo');if(s)s.textContent='Połączenie przerwane - spróbuj ponownie.';return}
    const fin=G&&G.win;gToast(fin?'Rywal wyszedł z pokoju.':'Rywal się rozłączył — koniec partii.');if(fin){const e=document.getElementById('netst');if(e)e.textContent='Rywal wyszedł.';return}gNetMenu()};c.on('close',lost);c.on('error',lost)}
// ---------- okno pokoju ----------
function gFriends(code){
  const my=gMyDecks(),decks=my.filter(d=>!gDeckCheck(d).length);document.querySelectorAll('.ghelp').forEach(x=>x.remove());if(!decks.length)return gToast('Brak gotowej talii.');
  let nick='';try{nick=accGet().nick||''}catch(e){}nick=nick||GSV.nick||'';
  NET.deck=decks.includes(my[GV.deck])?my[GV.deck]:decks[0];
  const inp=el('input',{type:'text',maxlength:'20',placeholder:'Twoja ksywka',value:nick}),info=el('p',{class:'tl',id:'netinfo',text:''}),body=el('div',{class:'gfrb'}),dl=el('div',{class:'ghotl'});
  decks.forEach(d=>{const b=el('button',{type:'button',class:'mini'+(d===NET.deck?' on':''),text:d.name,onclick:()=>{NET.deck=d;dl.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}});dl.append(b)});
  const close=()=>{if(!GT.net)gNetLeave();ov.remove()};
  const lock=v=>{inp.disabled=v;dl.querySelectorAll('button').forEach(x=>x.disabled=v)};
  const ready=()=>{NET.my=inp.value.trim()||'Gracz';if(!nick){GSV.nick=NET.my;gsSave()}lock(true);body.textContent=''};
  const perr=e=>{if(GT.net)return;const p=NET.peer;NET.peer=NET.c=null;try{p&&p.destroy()}catch(x){}
    info.textContent=({'peer-unavailable':'Nie ma takiego pokoju - sprawdź kod.','network':'Brak połączenia z serwerem pokojów.','unavailable-id':'Ten kod jest zajęty - spróbuj ponownie.','browser-incompatible':'Ta przeglądarka nie obsługuje gry online.','lib':'Nie udało się wczytać modułu gry online.'}[e.type]||'Błąd połączenia: '+(e.type||e.message));form()};
  const host=async()=>{ready();info.textContent='Tworzę pokój…';try{await gNetLib()}catch(e){return perr({type:'lib'})}
    const kod=Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');NET.role='host';NET.odeck=null;const p=NET.peer=new Peer(NET_PRE+kod);
    p.on('error',perr);p.on('open',()=>{if(NET.peer!==p)return;const url=location.origin+location.pathname+'?room='+kod+'#/afterlife';body.textContent='';
      body.append(el('div',{class:'gfrk'},el('small',{text:'KOD POKOJU'}),el('b',{text:kod})),el('button',{type:'button',class:'primary',text:'📋 Kopiuj link dla znajomego',onclick:()=>(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>gToast('Skopiowano link.'),()=>{info.textContent=url})}));
      info.textContent='Czekamy na znajomego… Zostaw to okno otwarte.'});
    p.on('connection',c=>{if(NET.c&&NET.c.open){c.on('open',()=>{c.send({t:'bad',x:'Pokój jest już zajęty.'});setTimeout(()=>c.close(),500)});return}gNetConn(c)})};
  const join=async kod=>{kod=String(kod||'').trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(kod)){info.textContent='Kod ma 5 znaków.';return}ready();info.textContent='Łączę z pokojem '+kod+'…';try{await gNetLib()}catch(e){return perr({type:'lib'})}
    NET.role='guest';const p=NET.peer=new Peer();p.on('error',perr);p.on('open',()=>{const c=p.connect(NET_PRE+kod,{reliable:true});gNetConn(c,()=>{info.textContent='Połączono - zaczynamy!';const d=NET.deck;gNetSend({t:'hello',nick:NET.my,deck:{id:d.demo?d.id:'',name:d.name,legends:d.legends,cards:d.cards}})});
      setTimeout(()=>{if(!c.open&&NET.c===c&&!GT.net)perr({message:'sprawdź kod albo spróbujcie przez inną sieć'})},15000)})};
  const form=()=>{lock(false);const ci=el('input',{type:'text',class:'gfrc',maxlength:'5',placeholder:'KOD',value:code||''});body.textContent='';
    body.append(el('div',{class:'gfrj'},ci,el('button',{type:'button',class:code?'primary':'mini',text:'Dołącz',onclick:()=>join(ci.value)})),el('button',{type:'button',class:code?'mini':'primary',text:'+ Stwórz pokój',onclick:host}))};
  const ov=el('div',{class:'ghelp',onclick:e=>{if(e.target===ov&&!NET.peer)close()}},el('div',{class:'ghelpb gfr'},el('h3',{text:'👥 Graj ze znajomym online'}),inp,el('small',{text:'TWOJA TALIA'}),dl,body,info,el('button',{type:'button',class:'mini',text:'Anuluj',onclick:close})));
  form();document.body.append(ov)}
(()=>{const r=new URLSearchParams(location.search).get('room');if(!r)return;let k=0;const t=setInterval(()=>{if(++k>60)return clearInterval(t);if(!window.__ready||!GDATA||!GDECKS.length||!GEL||document.querySelector('.gsplash'))return;clearInterval(t);
  history.replaceState(history.state,'',location.pathname+location.hash);document.querySelectorAll('.gov').forEach(x=>x.remove());GSV.welcome=1;gsSave();gFriends(r.toUpperCase())},300)})();
