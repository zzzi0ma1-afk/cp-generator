/* AFTERLIFE — silnik gry Cyberpunk TCG (zasady wg gosolo.pl/pelne-zasady). Stan gry G, akcje graczy, walka, kradzież gigów, bot.
   Efekty konkretnych kart: js/86-game-cards.js (GC[slug]). Interfejs: js/87-game-ui.js. */
let GDATA=null;
const GKW=t=>({blocker:/(^|\n)\{Blocker\}/.test(t),adren:/(^|\n)\{Adrenaline\}/.test(t),solo:/\{Go Solo\}/.test(t),quick:/^\{Quick\}/.test(t)});
async function gLoad(){
  if(GDATA)return GDATA;
  const rows=await (await fetch('data/game-cards.json?v='+(window.APP_VER||''))).json();
  GDATA={};
  rows.forEach(([slug,name,sub,t,col,cost,pow,ram,sell,cls,text])=>{GDATA[slug]={slug,name,sub,t,col,cost,pow,ram,sell:!!sell,cls:cls?cls.toUpperCase().split('/'):[],text:text||'',kw:GKW(text||'')}});
  return GDATA;
}
const gPlayable=d=>d&&d.text&&(d.t==='L'?d.ram!=null:d.cost!=null);   // karty bez tekstu (promo) poza grą
let G=null,gUid=1;
const gInst=(d,o)=>({id:gUid++,d,o,spent:false,lag:false,gear:[],mods:[],flags:{},up:false});
const DICE=[4,6,8,10,12,20];
const gShuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const roll=s=>1+Math.floor(Math.random()*s);
function gNew(deckA,deckB,opt){
  const mk=(deck,o)=>({o,name:deck.name||'Gracz',deck:gShuf(deck.cards.map(s=>gInst(GDATA[s],o))),hand:[],field:[],legends:gShuf(deck.legends.map(s=>gInst(GDATA[s],o))),eddies:[],trash:[],fixer:DICE.slice(),gigs:[],sold:false,called:false,played:{},stat:{units:0,steals:0}});
  G={p:[mk(deckA,0),mk(deckB,1)],turn:0,act:0,log:[],win:null,over:false,overN:0,opt:opt||{},emptyRuns:0,ui:null,busy:false};
  G.first=Math.random()<.5?0:1;G.act=G.first;
  const f=G.p[G.first];f.legends[0].spent=true;f.legends[1].spent=true;   // zaczynający zużywa 2 legendy
  for(const p of G.p)gDraw(p.o,6,true);
  gLog('Zaczyna: '+G.p[G.first].name+'.');
  return G;
}
const me=o=>G.p[o],riv=o=>G.p[1-o];
function gLog(t){G.log.push(t);if(G.log.length>200)G.log.shift();if(G.onLog)G.onLog(t)}
const gName=u=>u.d.name+(u.d.sub?': '+u.d.sub:'');
// ---------- liczby ----------
function gCred(o){const g=me(o).gigs;return g.length?g.reduce((s,x)=>s+x.v,0):null}
const credCmp=(o)=>{const a=gCred(o),b=gCred(1-o);return (a==null?-1:a)-(b==null?-1:b)};
function gPow(u,ctx){
  ctx=ctx||{};let p=(u.d.pow||0)+u.gear.reduce((s,g)=>s+(g.d.pow||0),0)+u.mods.reduce((s,m)=>s+(m.fight&&!(ctx.fight&&ctx.vs&&ctx.vs.o!==u.o)?0:m.p),0);
  for(const pl of G.p)for(const x of gAllCards(pl.o)){const h=GC[x.d.slug];if(h&&h.aura)p+=h.aura(x,u,ctx||{})||0}
  const h=GC[u.d.slug];if(h&&h.selfPow)p+=h.selfPow(u,ctx||{})||0;
  return p;
}
const gEff=p=>Math.max(0,p);
const gHas=(u,k)=>u.d.kw[k]||u.gear.some(g=>g.d.kw[k])||!!u.flags[k];
const gAllCards=o=>{const p=me(o);const l=p.legends.filter(l=>l.up);return p.field.concat(l,...p.field.map(u=>u.gear),...l.map(u=>u.gear))}
const gReady=u=>{if(u.flags&&u.flags.noReadyBy!=null)return false;u.spent=false;return true};   // efekt „can't ready” blokuje też karty, które prostują
async function gSpend1(u){if(u.spent)return;u.spent=true;gLog(gName(u)+' zużyta.');await gSpentHook(u)};
const gUnits=o=>me(o).field;
const gGigsN=o=>me(o).gigs.length;
// ---------- zasoby ----------
const gMoney=o=>me(o).eddies.filter(e=>!e.spent).length+me(o).legends.filter(l=>!l.spent).length;   // oficjalny poradnik: odkrytą i zakrytą Legendę można zużyć za 1 €$
async function gPay(o,n){
  if(n<=0)return true;if(gMoney(o)<n)return false;const p=me(o);
  if(!p.bot&&!G.auto&&G.ui&&G.ui.pay){const pick=await G.ui.pay(o,n);if(!pick)return false;pick.forEach(x=>x.spent=true);gLog(p.name+' płaci '+n+' €$.');for(const x of pick)if(x.d)await gSpentHook(x);return true}   // gracz sam wybiera, co obraca
  const was=p.legends.filter(l=>l.spent);
  for(const e of p.eddies)if(n>0&&!e.spent){e.spent=true;n--}
  for(const l of p.legends.filter(l=>!l.up))if(n>0&&!l.spent){l.spent=true;n--}   // najpierw zakryte legendy
  for(const l of p.legends.filter(l=>!(GC[l.d.slug]&&GC[l.d.slug].spend)))if(n>0&&!l.spent){l.spent=true;n--}   // potem odkryte bez zdolności {Spend}
  for(const l of p.legends)if(n>0&&!l.spent){l.spent=true;n--}
  for(const l of p.legends.slice())if(l.spent&&!was.includes(l))await gSpentHook(l);   // Legenda zużyta na €$ też uruchamia „When ... is spent”
  return true;
}
function gCost(o,c){const base=c.d.cost||0;let k=base;const h=GC[c.d.slug];if(h&&h.cost)k=h.cost(o,c,k);for(const x of gAllCards(o)){const hh=GC[x.d.slug];if(hh&&hh.costMod)k=hh.costMod(o,c,k,x)}
  if(c.d.t==='P'&&me(o).progDisc)k-=me(o).progDisc;
  return base>=1?Math.max(1,k):Math.max(0,k)}   // zniżki nigdy poniżej 1 €$
function gDraw(o,n,quiet){const p=me(o);for(let i=0;i<n;i++){if(!p.deck.length){if(!quiet)gEnd(1-o,p.name+' nie ma kart w talii');return}p.hand.push(p.deck.pop())}if(!quiet&&n)gLog(p.name+' dobiera '+n+'.')}
// ---------- wybory (człowiek: okno w UI, bot: heurystyka) ----------
async function gChoose(o,opts,q,optional,score){
  if(!opts.length)return null;
  if(G.p[o].bot||G.auto){const s=score||(x=>0);let best=null,bv=-1e9;for(const x of opts){const v=s(x);if(v>bv){bv=v;best=x}}if(optional&&bv<0)return null;return best}
  return G.ui.choose(o,opts,q,optional);
}
const uScore=u=>gPow(u)*2+(u.d.cost||0);
async function gChooseRivalUnit(o,f,q,opt){return gChoose(o,gUnits(1-o).filter(f||(()=>1)),q,opt,uScore)}
async function gChooseOwnUnit(o,f,q,opt){return gChoose(o,gUnits(o).filter(f||(()=>1)),q,opt,uScore)}
// ---------- usuwanie z pola ----------
function gLeave(u,to){
  const p=me(u.o);let i=p.field.indexOf(u);
  if(i>=0)p.field.splice(i,1);else{i=p.legends.indexOf(u);if(i>=0)p.legends.splice(i,1)}
  u.gear.forEach(g=>me(g.o).trash.push(g));u.gear=[];u.mods=[];u.flags={};u.spent=false;u.lag=false;
  if(u.d.t==='L'||u.solo){gLog(gName(u)+' — usunięta z gry.');return}   // legenda poza polem = usunięta z gry
  if(to==='hand')p.hand.push(u);else if(to==='bottom')p.deck.unshift(u);else p.trash.push(u);
}
async function gDefeat(u,why){
  if(!u||(!me(u.o).field.includes(u)&&!me(u.o).legends.includes(u)))return false;
  for(const g of u.gear){const h=GC[g.d.slug];if(h&&h.saveHost){u.gear.splice(u.gear.indexOf(g),1);me(g.o).trash.push(g);gLog(gName(g)+' ginie zamiast '+gName(u)+'.');return false}}
  for(const x of gAllCards(u.o)){const h=GC[x.d.slug];if(h&&h.saveOther&&x!==u&&await h.saveOther(x,u))return false}
  gLog(gName(u)+' pokonana'+(why?' ('+why+')':'')+'.');
  const wasEq=u.gear.length>0,dg=u.gear.slice();gLeave(u,'trash');
  const h=GC[u.d.slug];if(h&&h.defeated&&!G.win)await h.defeated(u.o,u);
  for(const g of dg){const hg=GC[g.d.slug];if(hg&&hg.defeated&&!G.win)await hg.defeated(u.o,u)}   // gear z {Defeated} (The Relic)
  for(const x of gAllCards(u.o)){const hh=GC[x.d.slug];if(hh&&hh.onFriendDefeated)await hh.onFriendDefeated(x,u,wasEq)}
  for(const x of gAllCards(0).concat(gAllCards(1))){const hh=GC[x.d.slug];if(hh&&hh.onAnyDefeated)await hh.onAnyDefeated(x,u)}
  return true;
}
function gBottom(u){gLog(gName(u)+' na spód talii.');gLeave(u,'bottom')}
// ---------- gigi ----------
const gAmt=async(o,max,q)=>{if(max<=1||G.p[o].bot||G.auto)return max;const r=await G.ui.choose(o,Array.from({length:max},(_,i)=>({label:String(max-i),v:max-i})),q,false);return (r&&r.v)||r||max};   // „up to n” - gracz wybiera ile, bot zawsze maksimum
async function gGigUp(o,n,who,q){   // „Increase a Gig by up to n” - dowolny gig (bot: własny z największym zapasem)
  const all=G.p.flatMap(p=>p.gigs.map(g=>({g,o:p.o})));if(!all.length)return;
  const c=await gChoose(o,all,q||'Który gig zwiększyć (maks. o '+n+')?',false,x=>x.o===o?(x.g.s-x.g.v):-100);if(!c)return;
  const bot=G.p[o].bot||G.auto,add=bot&&c.o!==o?0:await gAmt(o,Math.min(n,c.g.s-c.g.v),'O ile zwiększyć gig d'+c.g.s+' ('+c.g.v+')?');if(!add)return;
  c.g.v+=add;gLog('Gig d'+c.g.s+' → '+c.g.v+'.');if(c.o!==o)await gigTouched(c.o);
}
async function gGigDown(o,n){const all=G.p.flatMap(p=>p.gigs.map(g=>({g,o:p.o})));if(!all.length)return;
  const c=await gChoose(o,all,'Który gig zmniejszyć (maks. o '+n+')?',false,x=>x.o!==o?x.g.v:-50);if(!c)return;
  const k=G.p[o].bot&&c.o===o?0:await gAmt(o,Math.min(n,c.g.v-1),'O ile zmniejszyć gig d'+c.g.s+' ('+c.g.v+')?');if(!k)return;
  c.g.v-=k;gLog('Gig d'+c.g.s+' → '+c.g.v+'.');if(c.o!==o)await gigTouched(c.o)}
async function gGigAdj(o,n,src){const all=G.p.flatMap(p=>p.gigs.map(g=>({g,o:p.o})));if(!all.length)return;
  const c=await gChoose(o,all,(src?src+': w':'W')+'ybierz gig (Twój albo rywala), którego wartość zmienisz o '+n,true,x=>x.o===o?(x.g.s-x.g.v):x.g.v-1);if(!c)return;
  let up=c.o===o;if(!G.p[o].bot&&!G.auto&&c.g.v>1&&c.g.v<c.g.s)up=!!(await G.ui.choose(o,[{label:'▲ Zwiększ o '+n,v:1},{label:'▼ Zmniejsz o '+n,v:0}],'Gig d'+c.g.s+' ('+c.g.v+'): w którą stronę?',false));
  c.g.v=Math.max(1,Math.min(c.g.s,c.g.v+(up?n:-n)));gLog('Gig d'+c.g.s+' → '+c.g.v+'.');if(c.o!==o)await gigTouched(c.o)}
const gMin=g=>g.v===1,gMax=g=>g.v===g.s;
const gPairs=o=>{const c={};me(o).gigs.forEach(g=>c[g.v]=(c[g.v]||0)+1);return Object.values(c).reduce((s,n)=>s+Math.floor(n/2),0)};
const g8=o=>me(o).gigs.filter(g=>g.v>=8).length;
async function gSteal(att,n){
  const o=att.o,r=riv(o);
  for(let i=0;i<n&&r.gigs.length;i++){
    const legal=r.gigs.filter(g=>gStealOk(att,g));if(!legal.length)break;
    let g=await gChoose(o,legal,'Który gig ukraść?',false,x=>x.v*2+x.s/10);
    for(const x of gAllCards(1-o)){const h=GC[x.d.slug];if(h&&h.protect&&await h.protect(x,att,g)){g=null;break}}
    if(!g)continue;
    if(G.ui&&G.ui.steal)await G.ui.steal(att,g);
    r.gigs.splice(r.gigs.indexOf(g),1);me(o).gigs.push(g);me(o).stat.steals++;att.flags.acted=1;gLog(gName(att)+' kradnie gig d'+g.s+' ('+g.v+').');
    for(const x of new Set(gAllCards(o).concat([att]))){const h=GC[x.d.slug];if(h&&h.onSteal)await h.onSteal(x,att,g)}
  }
  gOverCheck();
}
// ---------- tura ----------
async function gStartTurn(){
  const o=G.act,p=me(o);G.turn++;
  if(!G.over&&p.gigs.length>=7)return gEnd(o,'7 gigów na początku tury');
  p.field.concat(p.legends).forEach(u=>{u.mods=u.mods.filter(m=>m.until!=='next'+o);u.flags.noReady&&u.flags.noReady!==G.turn?null:0});
  for(const pl of G.p)pl.field.forEach(u=>{if(u.flags.cantAtt===o)delete u.flags.cantAtt;if(u.flags.noReadyBy===o)delete u.flags.noReadyBy;if(u.flags.mustAtt&&u.flags.mustAtt.by===o)delete u.flags.mustAtt});
  for(const x of gAllCards(o)){const h=GC[x.d.slug];if(h&&h.startTurn)await h.startTurn(x)}
  if(G.turn>1){p.field.concat(p.legends).forEach(u=>{gReady(u);u.gear.forEach(g=>g.spent=false)});p.eddies.forEach(e=>e.spent=false)}   // zaczynający nie prostuje 2 Legend w 1. turze
  p.sold=false;G.p.forEach(x=>{x.called=false;x.progDisc=0;x.soloDisc=0});p.played={};p.solo=0;
  if(p.fang&&p.fang<G.turn)p.fang=0;if(p.westb&&p.westb<G.turn)p.westb=0;
  gLog('— Tura '+G.turn+': '+p.name+' —');
  if(G.ui&&G.ui.turnStart)await G.ui.turnStart(o);
  if(!(G.turn===1))gDraw(o,1);else gDraw(o,1);
  if(G.win)return;
  if(p.fixer.length){
    const opts=p.fixer.filter(s=>s!==20||p.fixer.length===1);
    const s=await gChoose(o,opts,'Wybierz kość z fixera',false,x=>G.p[o].bot?(x===8||x===10?3:x===12?2:x===6?1:0)+Math.random():0);
    p.fixer.splice(p.fixer.indexOf(s),1);let v=roll(s);
    for(const x of gAllCards(o)){const h=GC[x.d.slug];if(h&&h.onRoll)v=await h.onRoll(x,s,v)}
    if(G.ui&&G.ui.roll)await G.ui.roll(o,s,v);
    p.gigs.push({s,v,id:gUid++});gLog(p.name+' rzuca d'+s+': '+v+'.');
  }
}
async function gEndTurn(){
  const o=G.act,p=me(o);
  for(const x of gAllCards(o)){const h=GC[x.d.slug];if(h&&h.endTurn&&!G.win)await h.endTurn(x)}
  for(const pl of G.p)for(const u of pl.field.slice())if(u.flags.psy&&u.flags.acted){delete u.flags.psy;await gDefeat(u,'Cyberpsychosis')}
  for(const pl of G.p)pl.field.concat(pl.legends).forEach(u=>{u.mods=u.mods.filter(m=>m.until!=='turn');u.lag=false;['turnBlk','wonOnce','adrTurn','attReady','lagUnits','acted','psy','spentOnce','firstSteal','gorilla','noFightDeath','stealLess'].forEach(k=>delete u.flags[k]);if(u.o===o&&u.flags.must&&u.flags.must<G.turn)delete u.flags.must});
  me(o).turnFlags={};
  if(G.pend){for(const f of G.pend)await f();G.pend=null}
  if(!G.over&&G.turn>=14){G.over=true;gLog('DOGRYWKA (po 7. turze obu graczy): kto pierwszy ma 7 gigów, wygrywa od razu.')}
  if(G.over){G.overN++;gOverCheck();if(G.win)return;
    if(G.overN>=60){const a=me(0).gigs.length,b=me(1).gigs.length;return gEnd(a===b?-1:a>b?0:1,'limit dogrywki — więcej gigów')}}
  G.act=1-o;
}
function gOverCheck(){if(!G.over||G.win)return;const w=G.p.filter(p=>p.gigs.length>=7);if(w.length===2)gEnd(-1,'obaj gracze mają 7 gigów');else if(w.length)gEnd(w[0].o,'7 gigów w dogrywce')}
function gEnd(o,why){if(G.win)return;G.win={o,why};gLog(o<0?'Remis ('+why+').':'Wygrywa '+G.p[o].name+' — '+why+'.');if(G.onEnd)G.onEnd(G.win)}
// ---------- akcje gracza ----------
function gCanPlay(o,c){
  if(G.win||G.act!==o)return false;const d=c.d;if(!gPlayable(d)||d.t==='L')return false;
  if(d.t==='G'&&!gUnits(o).length&&!me(o).legends.some(l=>l.up))return false;
  return gMoney(o)>=gCost(o,c);
}
async function gPlay(o,c,free,hostF){
  const p=me(o),d=c.d;if(!free&&!(await gPay(o,gCost(o,c))))return false;
  const i=p.hand.indexOf(c);if(i>=0)p.hand.splice(i,1);else{const j=p.trash.indexOf(c);if(j>=0)p.trash.splice(j,1)}
  p.played[d.t]=(p.played[d.t]||0)+1;if(d.t==='G'&&d.cls.includes('CYBERWARE'))p.played.cyber=1;if(d.t==='P')p.progDisc=0;
  for(const x of gAllCards(o)){const hh=GC[x.d.slug];if(hh&&hh.onPlayCard&&x!==c)await hh.onPlayCard(x,c)}
  gLog(p.name+' zagrywa '+gName(c)+'.');
  if(G.ui&&G.ui.announce)await G.ui.announce(o,c,'zagrywa');
  const h=GC[d.slug];
  if(d.t==='U'){c.lag=true;c.spent=false;c.flags.pT=G.turn;p.field.push(c);p.stat.units++;if(gHas(c,'adren'))c.flags.adrTurn=1;
    for(const x of gAllCards(o)){const hh=GC[x.d.slug];if(hh&&hh.onPlayUnit&&x!==c)await hh.onPlayUnit(x,c)}
    if(h&&h.play)await h.play(o,c)}
  else if(d.t==='P'){if(h&&h.play)await h.play(o,c);p.trash.push(c);for(const x of gAllCards(o)){const hh=GC[x.d.slug];if(hh&&hh.onProgram)await hh.onProgram(x,c)}}
  else if(d.t==='G'){
    const hosts=gUnits(o).concat(p.legends.filter(l=>l.up)).filter(hostF||(()=>1));
    const host=await gChoose(o,hosts,'Do kogo podpiąć '+gName(c)+'?',false,u=>gPow(u)+(u.spent?0:3));
    if(!host){p.trash.push(c);return true}
    host.gear.push(c);gLog(gName(c)+' → '+gName(host)+'.');if(h&&h.play)await h.play(o,c,host);
  }
  return true;
}
function gCanSell(o,c){return G.act===o&&!me(o).sold&&c.d.sell}
function gSell(o,c){const p=me(o);p.hand.splice(p.hand.indexOf(c),1);p.eddies.push({spent:false,c,id:gUid++});p.sold=true;gLog(p.name+' sprzedaje kartę (+1 €$).')}
const gFreeCall=o=>G.act===o&&gAllCards(o).some(x=>GC[x.d.slug]&&GC[x.d.slug].freeCall);
const gCanCall=(o,react)=>(react||G.act===o)&&!me(o).called&&me(o).legends.some(l=>!l.up)&&(gMoney(o)>=1||gFreeCall(o));
async function gCall(o,free,pick){
  const p=me(o),down=p.legends.filter(l=>!l.up);if(!down.length||p.called)return false;
  const l=pick&&down.includes(pick)?pick:down.length<2?down[0]:await gChoose(o,down,'Którą zakrytą Legendę odkryć?',false,()=>Math.random());if(!l)return false;   // 2.41: gracz wskazuje, którą odkrywa (treści nie zna); bot losowo
  if(!free&&!gFreeCall(o)){if(!(await gPay(o,1)))return false}
  l.up=true;p.called=true;gLog(p.name+' przywołuje legendę: '+gName(l)+'.');
  if(G.ui&&G.ui.announce)await G.ui.announce(o,l,'przywołuje Legendę');
  const h=GC[l.d.slug];if(h&&h.call)await h.call(o,l);return true;
}
const gCanSolo=(o,l)=>G.act===o&&l.up&&l.d.kw.solo&&l.d.cost!=null&&me(o).legends.includes(l)&&gMoney(o)>=gSoloCost(o,l);
const gSoloCost=(o,l)=>Math.max(1,(l.d.cost||0)+gAllCards(1-o).reduce((s,x)=>s+(x.d.slug==='riot-shield'?2:0),0)-(me(o).soloDisc||0));
async function gSolo(o,l){
  if(!(await gPay(o,gSoloCost(o,l))))return false;const p=me(o);p.legends.splice(p.legends.indexOf(l),1);l.solo=true;l.spent=false;l.lag=false;l.flags.pT=G.turn;p.soloDisc=0;p.field.push(l);
  gLog(p.name+' — GO SOLO: '+gName(l)+'.');const h=GC[l.d.slug];if(h&&h.play)await h.play(o,l);return true;
}
function gCanAttack(u){
  if(G.win||G.act!==u.o||u.spent||!me(u.o).field.includes(u))return false;
  if(u.lag&&!gAdrNow(u)&&!u.solo&&!u.flags.lagUnits&&!(GC[u.d.slug]&&GC[u.d.slug].canAttackLag&&GC[u.d.slug].canAttackLag(u))&&!(GC[u.d.slug]&&GC[u.d.slug].gigLag&&GC[u.d.slug].gigLag(u)))return false;
  if(u.flags.cantAtt!=null)return false;const h=GC[u.d.slug];if(h&&h.noAttack&&h.noAttack(u))return false;
  for(const x of gAllCards(1-u.o)){const hh=GC[x.d.slug];if(hh&&hh.rivalNoAttack&&hh.rivalNoAttack(x,u))return false}
  return gTargets(u).length>0;
}
const gAdrNow=u=>!!u.flags.adrTurn||u.gear.some(g=>GC[g.d.slug]&&GC[g.d.slug].adrIf&&GC[g.d.slug].adrIf(u));
function gStealOk(att,g){const r=riv(att.o),pw=gPow(att,{att:1});if(r.fang&&g.v>pw)return false;if(r.westb&&att.d.t==='L'&&g.v<pw)return false;return true}
async function gSpentHook(u){for(const x of gAllCards(u.o)){const h=GC[x.d.slug];if(h&&h.onAnySpent)await h.onAnySpent(x,u)}
  for(const g of (u.gear||[]).slice()){const h=GC[g.d.slug];if(h&&h.onSpent)await h.onSpent(g,u)}}   // gear „When this Unit or Legend is spent”
function gTargets(u){
  const o=u.o,h=GC[u.d.slug],t=gUnits(1-o).filter(x=>x.spent||u.flags.attReady||(h&&h.attReady&&h.attReady(u,x)));
  const onlyU=(h&&h.onlyUnits)||(u.lag&&!gAdrNow(u)&&!u.solo&&!(h&&h.gigLag&&h.gigLag(u)));
  if(u.lag&&!gAdrNow(u)&&!u.solo&&!u.flags.lagUnits&&h&&h.gigLag&&h.gigLag(u))return riv(o).gigs.length?['gigs']:[];   // Nadia: w turze zagrania tylko strefa gigów
  return onlyU||!riv(o).gigs.length?t:t.concat(['gigs']);
}
async function gAttack(u,tgt){
  const o=u.o;u.spent=true;await gSpentHook(u);gLog(gName(u)+' atakuje '+(tgt==='gigs'?'strefę gigów':gName(tgt))+'.');
  if(G.ui&&G.ui.announce)await G.ui.announce(o,u,'atakuje '+(tgt==='gigs'?'strefę gigów':gName(tgt)),tgt);
  const h=GC[u.d.slug];if(h&&h.attack)await h.attack(o,u,tgt);
  for(const x of gAllCards(o)){const hh=GC[x.d.slug];if(hh&&hh.onAttack&&x!==u)await hh.onAttack(x,u)}
  for(const g of u.gear){const hh=GC[g.d.slug];if(hh&&hh.attack)await hh.attack(o,u,tgt)}
  if(G.win||!me(o).field.includes(u))return;
  // okno reakcji obrońcy: blokada
  const unblock=GC[u.d.slug]&&GC[u.d.slug].unblockable&&GC[u.d.slug].unblockable(u);
  let redirected=false;const asked=new Set();G.atk={u,tgt};
  const tryBlock=async()=>{
    if(unblock||redirected)return;
    const blk=gUnits(1-o).filter(b=>!b.spent&&b!==tgt&&!asked.has(b)&&(gHas(b,'blocker')||b.flags.turnBlk));if(!blk.length)return;blk.forEach(b=>asked.add(b));
    const bq='Zablokować atak '+gName(u)+' (siła '+gPow(u,{att:1})+') na '+(tgt==='gigs'?'Twoje gigi':gName(tgt))+'?',b=!G.p[1-o].bot&&!G.auto&&G.ui&&G.ui.block?await G.ui.block(1-o,blk,bq):await gChoose(1-o,blk,bq,true,x=>{const ap=gPow(u,{att:1}),bp=gPow(x);return tgt==='gigs'?(bp>ap?5:bp===ap?2:(riv(1-o).gigs.length>=5?1:-1)):(bp>=ap?3:-1)});
    if(b){b.spent=true;await gSpentHook(b);tgt=b;G.atk.tgt=b;redirected=true;gLog(gName(b)+' blokuje!');const hb=GC[b.d.slug];if(hb&&hb.onBlock)await hb.onBlock(1-o,b);for(const x of gAllCards(1-o)){const hh=GC[x.d.slug];if(hh&&hh.onFriendBlock&&x!==b)await hh.onFriendBlock(x,b)}}
  };
  await tryBlock();
  if(G.ui&&G.ui.reaction&&!G.p[1-o].bot)await G.ui.reaction(1-o,u);   // szybkie programy obrońcy
  else if(G.p[1-o].bot)await gBotReact(1-o,u);
  if(!G.win&&me(o).field.includes(u))await tryBlock();   // Blocker dostany w reakcji (Goro, Mandibular Upgrade) może jeszcze zablokować
  if(G.win||!me(o).field.includes(u))return;
  if(tgt==='gigs'){const pw=gEff(gPow(u,{att:1}));let n=pw<=0?0:Math.floor(pw/10)+1;n-=(u.flags.stealLess||0);if(n>0)await gSteal(u,n);else{gLog(gName(u)+' ma siłę '+pw+' — nic nie kradnie.');if(G.ui&&G.ui.toast)G.ui.toast(gName(u)+': siła 0 — nic nie kradnie.')}return}
  if(!me(tgt.o).field.includes(tgt))return;
  await gFight(u,tgt,redirected);
}
async function gFight(a,b){
  const ctx={fight:1},pa=gEff(gPow(a,{...ctx,att:1,vs:b})),pb=gEff(gPow(b,{...ctx,vs:a}));
  const ha=GC[a.d.slug],hb=GC[b.d.slug];
  let aw=pa>pb,bw=pb>pa,tie=pa===pb;
  if(ha&&ha.winsVs&&ha.winsVs(a,b)){aw=true;bw=false;tie=false}if(hb&&hb.winsVs&&hb.winsVs(b,a)){bw=true;aw=false;tie=false}
  gLog('Walka: '+gName(a)+' ('+pa+') vs '+gName(b)+' ('+pb+').');
  if(G.ui&&G.ui.fight)await G.ui.fight(a,b,pa,pb);a.flags.acted=1;b.flags.acted=1;
  // Reboot Optics: następna walka jednostki rywala w tej turze nikogo nie zabija
  const rb=x=>{const p=me(1-x.o);if(p.reboot!==G.turn)return false;p.reboot=0;return true},rbA=rb(a),rbB=rb(b);
  const kill=[];if(bw||tie)if(!a.flags.noFightDeath&&pb>0&&!rbB)kill.push(a);if(aw||tie)if(!b.flags.noFightDeath&&pa>0&&!rbA)kill.push(b);
  if(tie&&pa===0)kill.length=0;
  for(const u of kill)await gDefeat(u,'walka');
  const win=aw?a:bw?b:null,los=aw?b:bw?a:null;
  if(win&&me(win.o).field.includes(win)){const h=GC[win.d.slug];if(h&&h.onWin)await h.onWin(win,los);for(const g of win.gear){const hg=GC[g.d.slug];if(hg&&hg.onWin)await hg.onWin(win,los)}
    const wp=win===a?pa-pb:pb-pa;if(me(win.o).appetite===G.turn&&wp>=3){me(win.o).appetite=0;await gSteal(win,1)}}
  if(los){const h=GC[los.d.slug];if(h&&h.onLose)await h.onLose(los,win);if(me(los.o).safety===G.turn&&win){me(los.o).safety=0;await gDefeat(win,'Safety Override')}}
}
// ---------- bot ----------
const gWait=ms=>new Promise(r=>setTimeout(r,G&&G.fast?0:ms));
async function gBotReact(o,att){
  const p=me(o);
  if(gCanCall(o,true)&&gMoney(o)>=2&&Math.random()<.5)await gCall(o);
  for(const u of gSpendables(o).filter(u=>GC[u.d.slug].spend.quick&&GC[u.d.slug].spend.react)){if(await GC[u.d.slug].spend.react(o,u,att,true)){await gUseSpend(o,u,att);break}}const q=p.hand.filter(c=>c.d.t==='P'&&c.d.kw.quick&&GC[c.d.slug]&&GC[c.d.slug].react&&gMoney(o)>=gCost(o,c));
  for(const c of q){if(await GC[c.d.slug].react(o,c,att,true)){await gPay(o,gCost(o,c));p.hand.splice(p.hand.indexOf(c),1);gLog(p.name+' reaguje: '+gName(c)+'.');await GC[c.d.slug].react(o,c,att,false);p.trash.push(c);break}}
}
const GBOT={km:.5,gb:0,rg:3,mg:3,bk:4};
async function gBotTurn(o){
  const p=me(o),lvl=p.lvl||G.opt.lvl||2,step=async()=>{if(G.onUpd)G.onUpd();await gWait(700)};
  // 1) przywołaj legendę, jeśli są pieniądze na coś jeszcze
  if(gCanCall(o)&&(gMoney(o)>=3||p.hand.length<3)){await gCall(o);await step()}
  // 2) sprzedaj najsłabszą kartę z Sell, jeśli mało pieniędzy
  if(!p.sold){const s=p.hand.filter(c=>c.d.sell&&!gPlayable(c.d)===false).sort((a,b)=>(a.d.cost||0)-(b.d.cost||0));const cheap=p.hand.filter(c=>gCanPlay(o,c));
    if(s.length&&(p.hand.length>3||!cheap.length)){gSell(o,s[0]);await step()}}
  // 3) zagrywaj karty od najdroższej, na którą stać
  for(let k=0;k<8&&!G.win;k++){
    const c=p.hand.filter(c=>gCanPlay(o,c)).sort((a,b)=>(b.d.t==='U'?1:0)-(a.d.t==='U'?1:0)||gCost(o,b)-gCost(o,a))[0];
    if(!c)break;if(c.d.t==='P'&&c.d.kw.quick&&lvl>1&&Math.random()<.5)break;
    await gPlay(o,c);await step();
  }
  for(const l of p.legends.filter(l=>gCanSolo(o,l)))if(gMoney(o)>=gSoloCost(o,l)&&Math.random()<.7){await gSolo(o,l);await step()}
  for(const u of (typeof gSpendables==='function'?gSpendables(o):[]))if(p.legends.includes(u)&&Math.random()<.8){await gUseSpend(o,u);await step()}
  // 4) ataki: korzystne walki, potem strefa gigów
  for(let k=0;k<12&&!G.win;k++){
    const us=p.field.filter(gCanAttack);if(!us.length)break;if(lvl===1&&Math.random()<.3)break;let best=null,bv=0;const rg=riv(o).gigs.length,mg=p.gigs.length;
    const must=us.find(u=>u.flags.must);if(must){await gAttack(must,gTargets(must).sort((x,y)=>(x==='gigs'?1:0)-(y==='gigs'?1:0))[0]);await step();continue}
    for(const u of us)for(const t of gTargets(u)){
      const ap=gPow(u,{att:1});let v;
      if(t==='gigs'){const blk=gUnits(1-o).filter(b=>!b.spent&&gHas(b,'blocker'));const bp=blk.length?Math.max(...blk.map(b=>gPow(b))):-1;v=ap<=0?-1:(bp>=ap?(lvl>2?-1:1):4+Math.floor(ap/10)*3+(lvl>2?GBOT.gb+(rg>=4?GBOT.rg:0)+(mg>=5?GBOT.mg:0):0))}
      else{const tp=gPow(t);v=ap>tp?3+(t.d.cost||0)+(lvl>2?tp*GBOT.km:0):ap===tp&&(t.d.cost||0)>(u.d.cost||0)?1:-2}
      if(lvl>2&&gHas(u,'blocker')&&mg>=4&&gUnits(1-o).some(r=>gPow(r)<=gPow(u)&&gPow(r)>0)&&!(t==='gigs'&&mg>=6))v-=GBOT.bk;
      if(v>bv){bv=v;best=[u,t]}}
    if(!best)break;await gAttack(best[0],best[1]);await step();
  }
}
