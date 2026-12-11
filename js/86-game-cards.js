/* AFTERLIFE — efekty kart (GC[slug]). Haki: play, attack, defeated, call, spend{cost,quick,fn,ok}, aura, selfPow, cost, costMod,
   onSteal, onWin, onLose, onBlock, onFriendBlock, onFriendDefeated, onSpent, startTurn, endTurn, onRoll, protect, saveHost, saveOther,
   noAttack, onlyUnits, attReady, unblockable, winsVs, react (szybki program w obronie). Karty bez wpisu = sama siła i słowa kluczowe. */
const buff=(u,n,until)=>{if(u){u.mods.push({p:n,until:until||'turn'});gLog(gName(u)+' '+(n>=0?'+':'')+n+' siły.')}};
const discardR=async(o,n)=>{const r=riv(o);for(let i=0;i<n&&r.hand.length;i++){const c=await gChoose(r.o,r.hand,'Odrzuć kartę',false,x=>-(x.d.cost||0));r.hand.splice(r.hand.indexOf(c),1);r.trash.push(c);gLog(r.name+' odrzuca '+gName(c)+'.')}};
const discardMe=async(o,n,f)=>{const p=me(o);const l=p.hand.filter(f||(()=>1));if(!l.length)return null;const c=await gChoose(o,l,'Odrzuć kartę',false,x=>-(x.d.cost||0));p.hand.splice(p.hand.indexOf(c),1);p.trash.push(c);gLog(p.name+' odrzuca '+gName(c)+'.');return c};
const trashTop=(o,n)=>{const p=me(o),out=[];for(let i=0;i<n&&p.deck.length;i++){const c=p.deck.pop();p.trash.push(c);out.push(c)}if(out.length)gLog(p.name+' odkłada na cmentarz '+out.length+'.');return out};
const toHandFrom=async(o,list,q,f)=>{const l=list.filter(f||(()=>1));if(!l.length)return null;const c=await gChoose(o,l,q||'Weź kartę do ręki',false,x=>(x.d.cost||0)+(x.d.t==='U'?2:0));const p=me(o);[p.trash,p.deck].forEach(a=>{const i=a.indexOf(c);if(i>=0)a.splice(i,1)});p.hand.push(c);gLog(me(o).name+' bierze '+gName(c)+' do ręki.');return c};
const searchTop=async(o,n,f,max,q)=>{const p=me(o),top=p.deck.splice(Math.max(0,p.deck.length-n));let took=0;for(let i=0;i<max;i++){const l=top.filter(f||(()=>1));if(!l.length)break;const c=await gChoose(o,l,q||'Weź kartę',true,x=>(x.d.cost||0)+1);if(!c)break;top.splice(top.indexOf(c),1);p.hand.push(c);took++;gLog(p.name+' bierze '+gName(c)+'.')}gShuf(top).forEach(c=>p.deck.unshift(c));return took};
const defR=async(o,f,q,opt)=>{const u=await gChooseRivalUnit(o,f,q||'Pokonaj jednostkę rywala',opt);if(u)await gDefeat(u);return u};
const spendR=async(o,f,q)=>{const u=await gChooseRivalUnit(o,u=>!u.spent&&(!f||f(u)),q||'Zużyj jednostkę rywala');if(u)await gSpend1(u);return u};
const cmpCred=o=>credCmp(o);
const hasCls=(u,c)=>u.d.cls.includes(c);
const oneOf=async(o,opts,labels)=>{if(G.p[o].bot||G.auto)return opts[0]();const i=await G.ui.choose(o,labels.map((t,i)=>({label:t,i})),'Wybierz efekt',false);return opts[i?i.i:0]()};
const giveSpend=(cost,fn,quick,react)=>({spend:{cost,fn,quick,react}});
const once=(x,k)=>{if(x.flags['o_'+k]===G.turn)return false;x.flags['o_'+k]=G.turn;return true};   // „pierwszy raz w turze”
const hostOf=g=>G.p.flatMap(p=>p.field.concat(p.legends)).find(u=>u.gear.includes(g));
const yes=async(o,q,bot)=>G.p[o].bot||G.auto?!!bot:!!(await G.ui.choose(o,[{label:'Tak',v:1},{label:'Nie',v:0}],q,false));
// wszystkie geary gracza (na jednostkach i odkrytych Legendach) + zniszczenie geara
const gearsOf=o=>gUnits(o).concat(me(o).legends).flatMap(u=>u.gear);
const killGear=g=>{const h=hostOf(g);if(!h)return;h.gear.splice(h.gear.indexOf(g),1);me(g.o).trash.push(g);gLog(gName(g)+' zniszczony.')};
// zamiana gigów: gracz wskazuje oba, bot bierze najwyższy rywala za swój najniższy
const gigSwap=async(o,opt)=>{const a=me(o).gigs,b=riv(o).gigs;if(!a.length||!b.length)return;const top=Math.max(...b.map(g=>g.v)),low=Math.min(...a.map(g=>g.v));if((G.p[o].bot||G.auto)&&top<=low)return;
  const x=await gChoose(o,a,'Który swój gig oddać?',opt,g=>20-g.v);if(!x)return;const y=await gChoose(o,b,'Który gig rywala wziąć?',opt,g=>g.v);if(!y)return;
  a[a.indexOf(x)]=y;b[b.indexOf(y)]=x;gLog('Zamiana gigów: '+x.v+' ↔ '+y.v+'.');await gigTouched(1-o)};
const readyEddies=(o,n)=>{let k=0;for(const e of me(o).eddies)if(e.spent&&k<n){e.spent=false;k++}if(k)gLog('Gotowe Eddies: '+k+'.')};
const gigTouched=async(owner)=>{for(const x of gAllCards(owner)){const h=GC[x.d.slug];if(h&&h.onGigTouched)await h.onGigTouched(x)}};
const plac=async o=>{if(me(o).hand.some(c=>c.d.t==='P')&&gUnits(1-o).length&&await yes(o,'Placide: odrzucić program, by odesłać jednostkę rywala na spód talii?',1)){await discardMe(o,1,c=>c.d.t==='P');const u=await gChooseRivalUnit(o);if(u)gBottom(u)}};
const GC={
  // ===== CZERWONE =====
  'v-streetkid':{call:async o=>{trashTop(o,3);await toHandFrom(o,me(o).trash,'Weź program BRAINDANCE',c=>c.d.t==='P'&&hasCls(c,'BRAINDANCE'))}},
  'royce-psycho-on-the-edge':{selfPow:u=>G.act===u.o?2*u.gear.length:0},
  'adam-smasher-ender-of-legends':{play:async o=>{await defR(o)}},
  'dexter-deshawn-off-the-grid':{call:async o=>{const a=async()=>buff(await gChooseOwnUnit(o,null,'+2 siły dla'),2),b=async()=>gDraw(o,1);return gUnits(o).length?oneOf(o,[a,b],['+2 siły jednostce','Dobierz 1']):oneOf(o,[b,a],['Dobierz 1','+2 siły jednostce'])},...giveSpend(0,async o=>gGigUp(o,2))},
  'johnny-silverhand-rocking-renegade':{spend:{cost:o=>Math.max(0,2-g8(o)),fn:async o=>{const u=await gChooseOwnUnit(o,u=>u.lag,'Która jednostka?');if(u){u.flags.lagUnits=1;if(hasCls(u,'ROCKER'))buff(u,2)}}}},
  'yorinobu-arasaka-embracing-destruction':{onAttack:async(x,u)=>{if(hasCls(u,'ARASAKA')&&!x.flags.yor){x.flags.yor=1;gDraw(x.o,1);if((gCred(x.o)||0)<20)await discardMe(x.o,1)}},startTurn:x=>{delete x.flags.yor}},
  'japantown-jonin':{play:async o=>buff(await gChooseOwnUnit(o,null,'+2 siły dla'),2)},
  'ruthless-lowlife':{onlyUnits:1},
  'la-llorona-ghost-of-the-past':{onBlock:async o=>gGigUp(o,3)},
  'swordwise-huscle':{attack:async(o,u)=>{if(gPow(u)>=5)gDraw(o,1)}},
  'valentino-guerrera':{attReady:(u,t)=>cmpCred(u.o)>0&&gHas(t,'blocker')},
  '6th-street-recruits':{onSteal:async(x,att,g)=>{if(g.s===6)await gGigUp(x.o,6)}},
  'kerry-eurodyne-the-last-rockerboy':giveSpend(0,async o=>{if(g8(o))gDraw(o,2)}),
  'meredith-stout-stone-cold-corpo':{selfPow:(u,c)=>c.vs&&c.vs.d.t==='L'?2:0,onGigTouched:async x=>{if(me(x.o).trash.length&&await yes(x.o,'Meredith: wziąć kartę z trasha do ręki?',1))await toHandFrom(x.o,me(x.o).trash,'Weź kartę z trasha')}},
  'chrome-fang':{play:async o=>{me(o).fang=G.turn+1;gLog('Do Twojej następnej tury rywal nie kradnie gigów wyższych niż jego siła.')}},
  'el-sombrero-n-la-venganza-lenta':{attack:async(o,u)=>{const l=me(o).gigs.filter(gMax);if(l.length&&gMoney(o)>=2&&await yes(o,'El Sombrerón: zapłacić 2 €$ za +'+Math.max(...l.map(g=>g.v))+' siły?',1)&&await gPay(o,2))buff(u,Math.max(...l.map(g=>g.v)))}},
  'royce-don-t-call-me-simon':{play:async o=>{const n=cmpCred(o)>0?3:2;await defR(o,u=>gPow(u)<=n)}},
  'screw-lovelorn-fool':{defeated:async(o,u)=>toHandFrom(o,me(o).trash,'Weź jednostkę',c=>c.d.t==='U'&&c!==u)},
  'v-roamer-of-the-badlands':{onSteal:async(x,att,g)=>{if(att!==x)return;const k=await gAmt(x.o,Math.min(5,g.s-g.v),'V: o ile zwiększyć skradziony gig d'+g.s+' ('+g.v+')?');if(k)g.v+=k},endTurn:async x=>{if(g8(x.o)>=2)gDraw(x.o,1)}},
  'johnny-silverhand-never-stop-fighting':{onWin:async w=>{if(!w.flags.wonOnce){w.flags.wonOnce=1;if(gReady(w))gLog(gName(w)+' gotowa ponownie.')}},winsVs:(a,b)=>hasCls(b,'CORPO')},
  'minotaur':{play:async o=>{if(cmpCred(o)>0)await defR(o,u=>gPow(u)<=5)}},
  'octant':{cost:(o,c,k)=>k-g8(o)},
  'yorinobu-arasaka-steel-dragon':{play:async o=>{const p=me(o);const l=p.hand.concat(p.trash).filter(c=>c.d.t==='U'&&(c.d.cost||0)<=4);const c=await gChoose(o,l,'Zagraj za darmo jednostkę (koszt ≤4)',true,x=>x.d.cost);if(c){await gPlay(o,c,true);c.flags.lagUnits=1}},onAnyDefeated:async(x,u)=>{if(hasCls(u,'ARASAKA')&&once(x,'ara'))gDraw(x.o,1)}},
  'satori-sword-of-saburo':{onWin:async(w,l)=>gDraw(w.o,1)},
  'deadman-transmitter':{saveHost:1},
  'arasaka-emergency-radioport':{onSpent:async(x,u)=>{const p=me(x.o),l=await gChoose(x.o,p.legends.filter(l=>!l.up),'Podejrzyj zakrytą Legendę',true,l=>(hasCls(l,'ARASAKA')||l.d.kw.solo)?1:0);if(!l)return;
    const ok=hasCls(l,'ARASAKA')||l.d.kw.solo;if(!p.bot&&!G.auto){l.flags.seen=1;if(G.ui.peek)await G.ui.peek(x.o,[l])}
    if(ok&&!p.called&&await yes(x.o,'Przywołać za darmo '+gName(l)+'?',1))await gCall(x.o,true,l)}},
  'all-is-lost':{play:async o=>{const t=trashTop(o,3);await toHandFrom(o,t,'Weź jednostkę',c=>c.d.t==='U')}},
  'detonate':{play:async o=>{const g=await gChoose(o,gearsOf(1-o).filter(g=>(g.d.pow||0)<=2),'Zniszcz gear (siła maks. 2)',false,x=>x.d.cost);if(g)killGear(g)},react:async(o,c,att,test)=>test?att.gear.some(g=>(g.d.pow||0)>0&&g.d.pow<=2):GC.detonate.play(o)},
  'industrial-assembly':{play:async o=>{await gGigUp(o,4);if(g8(o))gDraw(o,1)}},
  'appetite-for-destruction':{play:async o=>{me(o).appetite=G.turn}},
  'bonnie-and-clyde':{play:async o=>{await defR(o,u=>gPow(u)<=4);if(gGigsN(1-o)-gGigsN(o)>=2)await defR(o,u=>gPow(u)<=4,null,true)}},
  'over-the-edge':{play:async o=>{const d=me(o).gigs.filter(g=>g.s===20).map(g=>g.v);if(d.length)await defR(o,u=>gPow(u)<=Math.max(...d))}},
  'gunpoint-diplomacy':{play:async o=>{const u=await gChooseOwnUnit(o,null,'Która jednostka?');if(!u)return;if(cmpCred(o)>=0){u.flags.attReady=1;buff(u,3);return}
    const c=await gChoose(1-o,[{label:'Może atakować gotowe jednostki',v:1},{label:'+3 siły',v:2}],'Rywal wybiera jeden efekt dla '+gName(u),false,x=>x.v===1?1:0);if((c&&c.v||c)===1)u.flags.attReady=1;else buff(u,3)}},
  'shattered-memories':{play:async o=>{let n=0;for(const p of G.p){n+=p.hand.length;p.trash.push(...p.hand);p.hand=[];gDraw(p.o,Math.min(5,p.deck.length))}if(me(o).gigs.some(g=>g.v===n))gDraw(o,2)}},
  'carnage-at-the-colosseum':{cost:(o,c,k)=>k-g8(o),play:async o=>{const mx=Math.max(-1,...gUnits(o).map(u=>gPow(u)));await defR(o,u=>gPow(u)<mx)}},
  // ===== ŻÓŁTE =====
  'rogue-amendiares-preem-solo':{onSteal:async(x,att,g)=>{if(att.d.t==='L'){if(g.v%2===0)gDraw(x.o,1);else await discardR(x.o,1)}}},
  'dum-dum-maelstrom-triggerman':{call:async o=>{const all=gearsOf(o);const g=all.length?await gChoose(o,all,'Pokonać swój Gear, by dobrać 2?',true,()=>-1):null;if(g){const h=hostOf(g);h.gear.splice(h.gear.indexOf(g),1);me(o).trash.push(g);gDraw(o,2)}else gDraw(o,1)},...giveSpend(1,async o=>{const u=await gChooseOwnUnit(o,u=>u.gear.length,'Komu?');if(u)buff(u,u.gear.length)},1)},
  'kerry-eurodyne-axe-attitude-audience':{onRoll:async(x,s,v)=>{if(await yes(x.o,'Wypadło '+v+' na d'+s+'. Rzucić ponownie?',v<s/2)){v=roll(s);gLog('Przerzut: '+v+'.')}if(v===1||v===s)gDraw(x.o,s===20?3:1);return v}},
  'muamar-reyes-el-capita-n':{call:async o=>oneOf(o,[async()=>gDraw(o,1),async()=>{const u=await gChooseOwnUnit(o);if(u)u.flags.noFightDeath=1}],['Dobierz 1','Jednostka nie ginie w walce']),...giveSpend(0,async o=>gGigAdj(o,1,'Muamar Reyes'))},
  'river-ward-detective-on-the-hunt':{...giveSpend(0,async o=>{const c=await gChoose(o,me(o).hand.filter(c=>c.d.t==='G'&&(c.d.cost||0)<=2),'Zagraj gear za darmo',true,x=>x.d.cost);if(c)await gPlay(o,c,true)},1),onFriendDefeated:async(x,u,eq)=>{if(!eq)return;const p=me(x.o),top=p.deck.slice(-2);if(!top.length)return;const c=await gChoose(x.o,top,'Wyrzuć 1 do trasha',false,y=>-(y.d.cost||0));p.deck.splice(p.deck.indexOf(c),1);p.trash.push(c);gLog(gName(c)+' do trasha.')}},
  'viktor-vektor-sit-down-and-relax':{call:async o=>searchTop(o,5,c=>c.d.t==='G'&&(c.d.cost||0)<=2,2,'Weź gear (koszt ≤2)')},
  'sketchy-ripper':{attack:async o=>searchTop(o,3,c=>c.d.t==='G',1,'Weź gear')},
  'augmented-negotiators':{onBlock:async o=>discardR(o,1)},
  'dexter-deshawn-one-last-chance':{play:async o=>gGigAdj(o,1,'Dexter DeShawn'),attack:async o=>gGigAdj(o,1,'Dexter DeShawn'),defeated:async o=>{if(Math.abs((gCred(o)||0)-(gCred(1-o)||0))>=10)gDraw(o,2)}},
  'maelstrom-goons':{onSteal:async(x,att)=>{if(att===x&&x.gear.length)await discardR(x.o,1)}},
  'viktor-vektor-you-might-feel-a-little-pinch':{play:async(o,u)=>{const c=await gChoose(o,me(o).trash.filter(c=>c.d.t==='G'&&hasCls(c,'CYBERWARE')&&(c.d.cost||0)<=2),'Zagraj cyberware z cmentarza',true,x=>x.d.cost);if(c&&gUnits(o).length>1)await gPlay(o,c,true,x=>x!==u&&x.d.slug&&gUnits(o).includes(x))}},
  'gilded-mato-n':{play:async o=>{const all=gearsOf(o);if(!all.length||!gUnits(1-o).some(u=>(u.d.cost||0)<=3))return;const g=await gChoose(o,all,'Poświęcić swój gear, by pokonać jednostkę rywala (koszt maks. 3)?',true,x=>5-(x.d.cost||0));if(g){killGear(g);await defR(o,u=>(u.d.cost||0)<=3)}}},
  'hanako-arasaka-in-a-gilded-cage':{play:async o=>{const vs=me(o).gigs.map(g=>g.v);await searchTop(o,4,c=>vs.includes(c.d.cost),4)}},
  'offduty-malfini':{play:async(o,u)=>{await gSpend1(u);await spendR(o)}},
  't-bug-amateur-philosopher':{defeated:async o=>{const l=me(o).legends.filter(l=>!l.up);if(!l.length)return;if(!G.p[o].bot&&!G.auto){l.forEach(x=>x.flags.seen=1);if(G.ui.peek)await G.ui.peek(o,l)}if(!me(o).called&&await yes(o,'T-Bug: przywołać Legendę za darmo?',1))await gCall(o,true)}},
  'caliber-totentanz-s-top-dog':{play:async o=>defR(o,u=>(u.d.cost||0)<=2),defeated:async o=>{const r=riv(o),n=r.trash.length;await discardR(o,1);const c=r.trash[n];if(c&&me(o).gigs.some(g=>g.v===(c.d.cost||0)))await discardR(o,1)}},
  'maxtac-suppression-team':{rivalNoAttack:(x,u)=>u.lag||u.flags.pT===G.turn},
  'viktor-vektor-drop-your-illusions':{costMod:(o,c,k,x)=>c.d.t==='G'&&hasCls(c,'CYBERWARE')&&!me(o).played.cyber?k-3:k},
  'heywood-ripperdoc':{play:async o=>{const g=await gChoose(o,gearsOf(1-o).concat(gearsOf(o)),'Zniszcz gear',true,x=>x.o===o?-1:x.d.cost||0);if(g){killGear(g);if(me(o).gigs.some(x=>x.v===g.d.cost))gDraw(o,1)}}},
  'jackie-welles-ride-or-die-choom':{attack:async(o,u)=>buff(u,2*me(o).gigs.filter(g=>g.v%2===0).length),defeated:async o=>gDraw(o,me(o).gigs.filter(g=>g.v%2===1).length)},
  'trauma-team-operatives':{cost:(o,c,k)=>k-me(o).trash.filter(c=>c.d.t==='U').length},
  'alt-cunningham-mother-of-daemons':{onAnySpent:async(x,u)=>{if(u.gear.length)gDraw(x.o,1)},protect:async(x,att,g)=>{const p=me(x.o),l=p.hand.filter(c=>(c.d.cost||0)===g.v);if(!l.length||!await yes(x.o,'Odrzucić kartę o koszcie '+g.v+', by ocalić gig?',g.v>=4))return false;const c=await gChoose(x.o,l,'Odrzuć',false,y=>-(y.d.cost||0));p.hand.splice(p.hand.indexOf(c),1);p.trash.push(c);gLog('Gig ocalony.');return true}},
  'adam-smasher-metal-over-meat':{play:async(o,me_)=>{for(const p of G.p)for(const u of p.field.slice())if(u!==me_)await gDefeat(u)}},
  'mandibular-upgrade':{},
  'kiroshi-optics':{attack:async o=>{const l=await gChoose(o,me(o).legends.filter(l=>!l.up),'Kiroshi Optics: którą swoją zakrytą Legendę podejrzeć?',true,()=>-1);if(l){l.flags.seen=1;gLog(me(o).name+' podgląda swoją Legendę.');if(G.ui&&G.ui.peek)await G.ui.peek(o,[l])}}},
  'adrenaline-converter':{adrIf:u=>gGigsN(1-u.o)-gGigsN(u.o)>=2},
  'zetatech-faceplate':{onSpent:async x=>{await gGigAdj(x.o,1,'Zetatech Faceplate');if(new Set(me(x.o).gigs.map(g=>g.v)).size>=3)gDraw(x.o,1)}},
  'gorilla-arms':{onSteal:async(x,att)=>{if(hostOf(x)!==att||!once(x,'gor'))return;const mine=me(att.o).gigs.map(g=>g.v);const l=riv(att.o).gigs.filter(g=>!mine.includes(g.v));if(!l.length)return;const g=await gChoose(att.o,l,'Gorilla Arms: ukradnij gig',false,y=>y.v);const r=riv(att.o);r.gigs.splice(r.gigs.indexOf(g),1);me(att.o).gigs.push(g);gLog('Gorilla Arms kradnie gig '+g.v+'.')}},
  'the-relic-experimental-biochip':{defeated:async(o,u)=>{const p=me(o);const c=await gChoose(o,p.trash.filter(c=>c.d.t==='U'&&c!==u&&(c.d.cost||0)<=9),'Zagraj Unit z trasha za darmo',true,x=>x.d.cost);if(c)await gPlay(o,c,true);const i=p.trash.indexOf(u);if(i>=0){p.trash.splice(i,1);p.deck.unshift(u)}}},
  'afterparty-at-lizzie-s':{play:async o=>{await gGigAdj(o,1,'Afterparty at Lizzie\'s');if(new Set(me(o).gigs.map(g=>g.v)).size>=2)gDraw(o,1)}},
  'safety-override':{play:async o=>{me(o).safety=G.turn},react:async(o,c,att,test)=>test?!!(G.atk&&G.atk.tgt&&G.atk.tgt.d&&gPow(att,{att:1})>gPow(G.atk.tgt)):(me(o).safety=G.turn)},
  'the-heist':{play:async o=>{const t=trashTop(o,4);const c=await toHandFrom(o,t,'Weź gear',c=>c.d.t==='G');if(c&&me(o).gigs.some(g=>g.v===(c.d.cost||0))&&(gUnits(o).length||me(o).legends.some(l=>l.up))&&await yes(o,'Zagrać '+gName(c)+' za darmo?',1))await gPlay(o,c,true)}},
  'cyberpsychosis':{play:async o=>{const u=await gChoose(o,gUnits(o).concat(gUnits(1-o)).filter(u=>u.gear.length),'Komu?',false,x=>x.o===o?uScore(x):-1);if(u){buff(u,3*u.gear.length);u.flags.psy=1}},react:async(o,c,att,test)=>test?false:GC.cyberpsychosis.play(o)},
  'live-with-the-aftermath':{play:async o=>{for(const p of [me(o),riv(o)]){const u=await gChoose(p.o,p.field,'Pokonaj swoją jednostkę',false,x=>-uScore(x));if(u)await gDefeat(u)}}},
  'bootleg-black-sapphire-show':{play:async o=>{const p=me(o);if(p.deck.length){p.eddies.push({spent:false,c:p.deck.pop(),id:gUid++})}const gs=p.gigs.map(g=>g.v%2);if(gs.includes(0)&&gs.includes(1))gDraw(o,2)}},
  // ===== ZIELONE =====
  'jackie-welles-mama-s-favorite':{saveOther:async(x,u)=>{if(u.o!==x.o||gMoney(x.o)<1)return false;const fld=me(x.o).field.includes(x);if(!await yes(x.o,'Jackie Welles: zapłacić 1 €$, żeby zginął zamiast '+gName(u)+'?',fld?gPow(u)>gPow(x):uScore(u)>=14)||!await gPay(x.o,1))return false;await gDefeat(x);return true}},
  'goro-takemura-vengeful-bodyguard':{...giveSpend(1,async o=>{const u=await gChooseOwnUnit(o,u=>(u.d.cost||0)<=4,'Komu dać Blocker?');if(u){u.flags.turnBlk=1;if(gPairs(o))buff(u,1)}},1,async(o,u,att,test)=>test?gUnits(o).some(x=>!x.spent&&(x.d.cost||0)<=4&&!gHas(x,'blocker')):true),onFriendBlock:async x=>{if(me(x.o).hand.length&&await yes(x.o,'Odrzucić 1 i dobrać 1?',1)){await discardMe(x.o,1);gDraw(x.o,1)}}},
  'hanako-arasaka-daughter-of-the-emperor':{...giveSpend(0,async o=>gigSwap(o)),startTurn:async x=>gDraw(x.o,gPairs(x.o))},
  'padre-man-of-the-cross':{call:async o=>oneOf(o,[async()=>gUnits(1-o).some(u=>!u.spent)?spendR(o):gDraw(o,1),async()=>gDraw(o,1)],['Zużyj jednostkę rywala','Dobierz 1']),
    ...giveSpend(0,async o=>{const all=G.p.flatMap(p=>p.gigs.map(g=>({g,o:p.o})));if(!me(o).gigs.length||!riv(o).gigs.length)return;const bm=Math.max(...riv(o).gigs.map(g=>g.v));
      const c=await gChoose(o,all,'Który gig ustawić (swój albo rywala)?',false,x=>x.o===o?Math.min(bm,x.g.s)-x.g.v:-50);const t=await gChoose(o,me(1-c.o).gigs,'Na wartość którego giga?',false,x=>Math.min(x.v,c.g.s));
      if(G.p[o].bot&&Math.min(c.g.s,t.v)<=c.g.v)return;c.g.v=Math.min(c.g.s,t.v);gLog('Gig d'+c.g.s+' → '+c.g.v+'.');if(c.o!==o)await gigTouched(c.o)})},
  'panam-palmer-nomad-cavalry':{...giveSpend(2,async(o,x)=>{if(!x.gear.length)return;const u=await gChooseOwnUnit(o,u=>!u.gear.length,'Na którą jednostkę przenieść Gear?');if(!u)return;const g=await gChoose(o,x.gear,'Który gear przenieść?',false,y=>y.d.pow||0);x.gear.splice(x.gear.indexOf(g),1);u.gear.push(g);gReady(u);gLog(gName(g)+' → '+gName(u)+', gotowa.')}),endTurn:async x=>{const l=gUnits(x.o).concat(me(x.o).legends).filter(u=>u.gear.length);if(l.length>=5){l.forEach(gReady);gLog('Panam: wyposażone gotowe.')}}},
  'saburo-arasaka-stubborn-patriarch':{aura:(x,u,c)=>c.att&&u.o===x.o&&hasCls(u,'ARASAKA')?1:0},
  'corpo-security':{noAttack:()=>1},
  'tyger-s-whisper':{play:async o=>{if(!me(o).called&&me(o).legends.some(l=>!l.up)&&await yes(o,'Przywołać Legendę za darmo?',1))await gCall(o,true)}},
  'field-operator':{play:async o=>{if((gCred(o)||0)%2===0)gDraw(o,1)}},
  'maxtac-squadron':{endTurn:async x=>{if(!x.spent)return;const l=await gChoose(x.o,me(x.o).legends.filter(l=>l.up&&l.spent),'Którą Legendę przygotować?',true,()=>1);if(l&&gReady(l))gLog(gName(l)+' gotowa.')}},
  'valentino-street-racer':{play:async(o,u)=>{const t=await gChooseOwnUnit(o,x=>x!==u&&(x.d.cost||0)<=5&&x.lag,'Komu Adrenaline?');if(t)t.flags.adrTurn=1}},
  'goro-takemura-losing-his-way':{attack:async(o,u)=>{if(me(o).legends.every(l=>l.up))buff(u,5)}},
  'maelstrom-zealots':{onLose:async(l,w)=>{if(w)await gDefeat(w,'Maelstrom Zealots')}},
  'pacifica-netrunner':{play:async o=>{if((gCred(o)||0)%2===0){const u=await gChooseRivalUnit(o,u=>u.spent);if(u)u.flags.noReadyBy=o}}},
  'pepe-najarro-working-doubles':{attack:async o=>{if(gPairs(o))me(o).legends.filter(l=>hasCls(l,'MERC')).filter(l=>l.spent).slice(0,2).forEach(gReady)}},
  'maxtac-av':{play:async o=>gigSwap(o,true)},
  'riding-nomad':{},
  'wraith-marauders':{onSteal:async(x,att,g)=>{if(att===x){const u=gUnits(x.o).find(u=>u!==x&&u.spent&&gPow(u)===g.v);if(u)gReady(u)}}},
  'nadia-fighting-through-grief':{gigLag:u=>gGigsN(1-u.o)>gGigsN(u.o)},
  'panam-palmer-strength-through-family':{freeCall:1,attack:async o=>{if(await discardMe(o,1))gDraw(o,me(o).legends.filter(l=>l.up).length)}},
  'maxtac-heavy':{cost:(o,c,k)=>k-gUnits(1-o).length},
  'sandayu-oda-hanako-s-guardian':{play:async o=>{for(let i=0;i<gPairs(o);i++)await spendR(o)},canAttackLag:()=>1,onlyUnitsLag:1},
  'saul-bright-stormrider':{aura:(x,u,c)=>c.att&&u.o===x.o&&u!==x?2:0,endTurn:async x=>gUnits(x.o).filter(u=>u.spent&&u.flags.noReadyBy==null).sort((a,b)=>uScore(b)-uScore(a)).slice(0,3).forEach(gReady)},
  'sandevistan':{endTurn:async x=>{const h=gUnits(x.o).concat(me(x.o).legends).find(u=>u.gear.includes(x));if(h)gReady(h)}},
  'overwatch-panam-s-gift':giveSpend(1,async o=>{const p=me(o);if(!p.hand.length)return;const c=await discardMe(o,1);if(c)await defR(o,u=>u.spent&&(u.d.cost||0)<=(c.d.cost||0),null,true)},1),
  'zetatech-berserk':{cost:(o,c,k)=>k-me(o).legends.filter(l=>l.up).length},
  'peace-offering':{play:async o=>{const all=G.p.flatMap(p=>p.gigs.map(g=>({g,o:p.o})));if(all.length>1){const mx=Math.max(...all.map(x=>x.g.v)),c=await gChoose(o,all,'Któremu gigowi zmienić wartość?',true,x=>x.o===o?Math.min(mx,x.g.s)-x.g.v:-50);if(c){const t=await gChoose(o,all.filter(x=>x!==c),'Na wartość którego giga?',true,x=>Math.min(x.g.v,c.g.s));if(t&&!(G.p[o].bot&&c.o!==o)){c.g.v=Math.min(c.g.s,t.g.v);gLog('Gig d'+c.g.s+' → '+c.g.v+'.');if(c.o!==o)await gigTouched(c.o)}}}if(gPairs(o))gDraw(o,1)}},
  'synapse-burnout':{play:async o=>{const t=G.act!==o&&G.atk&&G.atk.tgt&&G.atk.tgt.d?G.atk.tgt:null,u=await gChoose(o,gUnits(o),'Komu dać siłę w walce?',false,x=>x===t?999:uScore(x));if(u){const n=me(o).legends.filter(l=>l.up).length;u.mods.push({p:n,until:'turn',fight:1});gLog(gName(u)+' +'+n+' siły w walce z jednostkami rywala.')}},react:async(o,c,att,test)=>{if(!test)return GC['synapse-burnout'].play(o);const t=G.atk&&G.atk.tgt,n=me(o).legends.filter(l=>l.up).length;return !!(t&&t.d&&n&&gPow(t)<=gPow(att,{att:1})&&gPow(t)+n>=gPow(att,{att:1}))}},
  'corporate-surveillance':{play:async o=>spendR(o,u=>(u.d.cost||0)<=4)},
  'fool-on-the-hill':{play:async o=>{const p=me(o),t=p.deck.splice(-2);gLog('Odkryte: '+t.map(gName).join(', ')+'.');const c=await gChoose(1-o,[{label:'Do ręki rywala',v:1},{label:'Do trasha (rywal dobiera 2)',v:2}],'Ty decydujesz: '+t.map(gName).join(', '),false,x=>x.v===2?t.reduce((s,y)=>s+(y.d.cost||0),0)-4:0);if((c&&c.v||c)===1){p.hand.push(...t);gLog('Karty trafiają do ręki.')}else{p.trash.push(...t);gDraw(o,2)}}},
  'take-control':{play:async o=>{const u=await gChooseRivalUnit(o);if(u)await GC['take-control'].react(o,null,u,false)},react:async(o,c,att,test)=>{if(test)return gPow(att,{att:1})>=1&&G.atk&&G.atk.tgt==='gigs';att.flags.stealLess=(att.flags.stealLess||0)+1;gLog(gName(att)+' kradnie o 1 gig mniej w tej turze.');if(['AI','DRONE','VEHICLE'].some(k=>hasCls(att,k)))gDraw(o,1)}},
  'memory-relapse':{play:async o=>{const u=await spendR(o);if(u)u.flags.noReadyBy=o;if((gCred(o)||0)%2===0)gDraw(o,1)}},
  'we-gotta-live-together':{cost:(o,c,k)=>gGigsN(1-o)-gGigsN(o)>=2?3:k,play:async o=>{for(let i=0;i<2;i++){const c=await gChoose(o,me(o).trash.filter(c=>c.d.t==='U'&&(c.d.cost||0)<=3),'Zagraj z cmentarza',true,x=>x.d.cost);if(c)await gPlay(o,c,true)}}},
  'wild-in-the-streets':{play:async o=>defR(o,u=>u.spent)},
  'don-t-fear-the-reaper':{play:async o=>{for(const u of gUnits(1-o).slice())await gSpend1(u);await defR(o,u=>u.spent)}},
  // ===== NIEBIESKIE =====
  'sasha-yakovleva-won-t-let-you-down':{attack:async(o,u)=>{const p=me(o);if(p.deck.length){const c=p.deck.pop();p.hand.push(c);buff(u,c.d.cost||0)}},defeated:async o=>discardR(o,1)},
  'alt-cunningham-soulkiller-architect':giveSpend(0,async o=>{const p=me(o);const tr=p.trash.filter(c=>c.d.t==='P');const opt=[async()=>{p.progDisc=p.gigs.filter(gMin).length;gLog('Następny Program tańszy o '+p.progDisc+' €$.')}];const lab=['Następny Program −1 €$ za każdy min Gig'];
    if(tr.length&&gMoney(o)>=2){opt.unshift(async()=>{await gPay(o,1);const c=await gChoose(o,tr.filter(c=>gMoney(o)>=gCost(o,c)),'Zagraj Program z trasha',true,x=>x.d.cost);if(c){await gPlay(o,c);const i=p.trash.indexOf(c);if(i>=0){p.trash.splice(i,1);p.deck.unshift(c)}}});lab.unshift('1 €$: zagraj Program z trasha')}
    await oneOf(o,opt,lab)}),
  'evelyn-parker-beautiful-enigma':{onSteal:async(x,att)=>{if(att.o===x.o&&(hasCls(att,'CORPO')||hasCls(att,'GANGER'))&&once(x,'st'+att.id))readyEddies(x.o,1)},...giveSpend(1,async o=>{const u=await gChooseRivalUnit(o,null,'Która jednostka rywala musi zaatakować?');if(u){u.flags.must=G.turn;gLog(gName(u)+' musi zaatakować w następnej turze.')}})},
  'jackie-welles-pour-one-out-for-me':{onPlayCard:async(x,c)=>{if(c.d.col!=='B'||(c.d.t!=='U'&&c.d.t!=='G')||!once(x,'j'))return;const l=me(x.o).gigs.filter(g=>g.v>1);if(!l.length)return;const g=await gChoose(x.o,l,'Zmniejszyć swój gig (maks. o 2)?',true,y=>y.v<=3?1:-1);if(!g)return;g.v-=await gAmt(x.o,Math.min(2,g.v-1),'O ile zmniejszyć gig d'+g.s+' ('+g.v+')?');gLog('Gig d'+g.s+' → '+g.v+'.');if(gMin(g))gDraw(x.o,1)}},
  'judy-a-lvarez-braindance-maestro':{onProgram:async(x,c)=>{if(hasCls(c,'BRAINDANCE')){const u=await gChooseOwnUnit(x.o,null,'Judy: +1 siły dla');if(u)buff(u,1)}},...giveSpend(0,async o=>{const t=trashTop(o,1);if(t[0]&&t[0].d.t==='P'){me(o).trash.pop();me(o).hand.push(t[0])}})},
  'lucyna-kushinada-fresh-beginnings':{call:async o=>gDraw(o,me(o).gigs.filter(gMin).length>=2?2:1)},
  'wakako-okada-peace-and-harmony':{call:async o=>oneOf(o,[async()=>gUnits(1-o).length?buff(await gChooseRivalUnit(o),-2):gDraw(o,1),async()=>gDraw(o,1)],['-2 siły jednostce rywala','Dobierz 1']),...giveSpend(0,async o=>gGigDown(o,2))},
  'evelyn-parker-scheming-siren':{attack:async o=>{gDraw(o,1);if(cmpCred(o)>0)await discardMe(o,1)}},
  'jacked-in-voodoo-boy':{noAttack:u=>!me(u.o).played.P},
  'delamain-rideshare-ai':{play:async o=>gDraw(o,2)},
  'misty-olszewski-mender-of-broken-spirits':{noAttack:()=>1,endTurn:async x=>{const p=me(x.o);if(!p.deck.length)return;let t='U';if(!p.bot&&!G.auto){const r=await G.ui.choose(x.o,[{label:'Unit',v:'U'},{label:'Gear',v:'G'},{label:'Program',v:'P'}],'Misty: jaki typ ma karta na wierzchu talii?',false);t=(r&&r.v)||r||'U'}const c=p.deck.pop();gLog('Misty odkrywa: '+gName(c)+'.');if(c.d.t===t){p.hand.push(c);readyEddies(x.o,1)}else p.trash.push(c)}},
  'mox-inciters':{play:async o=>{const u=await gChooseRivalUnit(o,null,'Która jednostka rywala musi zaatakować?');if(u){u.flags.must=G.turn;gLog(gName(u)+' musi zaatakować w następnej turze.')}}},
  'delamain-cab':{onSteal:async(x,att)=>{if(att===x)x.flags.stole=1},endTurn:async x=>{if(x.flags.stole){delete x.flags.stole;const e=me(x.o).eddies.find(e=>e.spent);if(e)e.spent=false}}},
  'hacked-corpo':{play:async o=>{const t=trashTop(o,3);await toHandFrom(o,t,'Weź program',c=>c.d.t==='P')}},
  'rita-wheeler-no-stupid-questions':{onAnySpent:async(x,u)=>{if(u===x&&once(x,'sp')){gDraw(x.o,1);await discardMe(x.o,1)}}},
  'westbrook-netrunner':{play:async o=>{me(o).westb=G.turn+1}},
  'lizzy-wizzy-delicate-weapon':{play:async o=>{const p=me(o);const c=await gChoose(o,p.hand.concat(p.trash).filter(c=>c.d.t==='P'&&(c.d.cost||0)<=3),'Zagraj program za darmo',true,x=>x.d.cost);if(c){await gPlay(o,c,true);const i=p.trash.indexOf(c);if(i>=0){p.trash.splice(i,1);p.deck.unshift(c)}}}},
  'maman-brigitte-spirit-of-death':{play:async o=>{const pr=me(o).hand.filter(c=>c.d.t==='P');if(pr.length>=2&&gUnits(1-o).some(u=>!u.gear.length)&&await yes(o,'Odrzucić 2 programy, by odesłać jednostkę rywala bez geara na spód talii?',1)){await discardMe(o,1,c=>c.d.t==='P');await discardMe(o,1,c=>c.d.t==='P');const u=await gChooseRivalUnit(o,u=>!u.gear.length);if(u)gBottom(u)}}},
  'modded-muramasa':{endTurn:async x=>{if(cmpCred(x.o)<0)gReady(x)}},
  'mt0d12-flathead':{unblockable:u=>cmpCred(u.o)<0},
  'rogue-amendiares-queen-of-the-afterlife':{onSteal:async(x,att,g)=>{if(att!==x&&att.o===x.o&&g.v<gPow(att)&&once(x,'q'))readyEddies(x.o,2)},...giveSpend(2,async(o,x,att)=>{const u=att||await gChooseRivalUnit(o);if(u)buff(u,-gPow(x))},1,async(o,x,att,test)=>test?gPow(att,{att:1})<=gPow(x)+4:true)},
  'judy-a-lvarez-nothing-to-doubt':giveSpend(1,async o=>{const p=me(o);if(!p.deck.length)return;const c=p.deck.pop();p.hand.push(c);gLog('Judy odkrywa: '+gName(c)+'.');if(gPlayable(c.d)&&(c.d.t!=='G'||gUnits(o).length||p.legends.some(l=>l.up))&&await yes(o,'Zagrać '+gName(c)+' za darmo?',1))await gPlay(o,c,true)}),
  'modded-kusanagi':{endTurn:async x=>{if(me(x.o).field.includes(x)){gLeave(x,'hand');gLog('Modded Kusanagi wraca do ręki.')}}},
  'placide-voodoo-sentinel':{play:async o=>plac(o),attack:async o=>plac(o)},
  'tetratronic-rippler':{onSpent:async x=>{const p=me(x.o);if(!p.deck.length)return;const c=p.deck[p.deck.length-1];if(!p.bot&&!G.auto&&await yes(x.o,'Na wierzchu Twojej talii: '+gName(c)+'. Odrzucić ją do trasha?',0))trashTop(x.o,1)}},
  'dying-night-v-s-pistol':{attack:async o=>gGigDown(o,2),endTurn:async x=>{const h=hostOf(x);if(h&&h.d.name==='V')readyEddies(x.o,2)}},
  'netwatch-netdriver':{onSpent:async x=>gDraw(x.o,1)},
  'floor-it':{play:async o=>{const u=await gChooseRivalUnit(o);if(u)buff(u,-1);gDraw(o,1)},react:async(o,c,att,test)=>test?gPow(att,{att:1})%10===0&&gPow(att,{att:1})>0:(buff(att,-1),gDraw(o,1))},
  'trust-no-one':{play:async o=>{await gGigDown(o,3);if(me(o).gigs.some(gMin))gDraw(o,1)}},
  'reboot-optics':{play:async o=>{me(o).reboot=G.turn},react:async(o,c,att,test)=>test?!!(G.atk&&G.atk.tgt&&G.atk.tgt.d&&gPow(att,{att:1})>=gPow(G.atk.tgt)):(me(o).reboot=G.turn)},
  'three-mouths-one-desire':{play:async o=>searchTop(o,3,null,1+me(o).gigs.filter(gMin).length)},
  'chrome-reverie':{play:async o=>{const u=await gChooseRivalUnit(o);if(u)u.flags.cantAtt=o;if(me(o).gigs.some(gMin)&&!me(o).called&&me(o).legends.some(l=>!l.up)&&await yes(o,'Przywołać Legendę za darmo?',1))await gCall(o,true)}},
  'nocturne-op55-n1':{cost:(o,c,k)=>me(o).fixer.length?k:1,play:async o=>oneOf(o,[async()=>gDraw(o,2),async()=>{const u=await gChooseRivalUnit(o);if(u)u.flags.cantAtt=o},async()=>{me(o).soloDisc=2;gLog('GO SOLO tańsze o 2 €$ w tej turze.')}],['Dobierz 2','Jednostka nie atakuje do Twojej tury','GO SOLO −2 €$'])},
  'pyramid-song':{play:async o=>{const a=async()=>{const u=await gChooseRivalUnit(o);if(u)buff(u,-4)},b=async()=>{const z=await gChooseRivalUnit(o,u=>gPow(u)<=0);if(z)gBottom(z)};if(me(o).gigs.some(g=>g.s===4&&gMin(g))){await a();await b()}else await oneOf(o,gUnits(1-o).some(u=>gPow(u)<=0)?[b,a]:[a,b],gUnits(1-o).some(u=>gPow(u)<=0)?['Na spód: jednostka z siłą 0','−4 siły']:['−4 siły','Na spód: jednostka z siłą 0'])}},
  'unlikely-bond':{play:async o=>{const a=await gChooseOwnUnit(o,u=>!u.spent,'Twoja gotowa jednostka na spód',true);const b=gUnits(1-o).filter(u=>u.spent);if(a&&b.length){gBottom(a);gBottom(await gChooseRivalUnit(o,u=>u.spent))}}},
  'les-e-le-mens':{play:async o=>{const l=gUnits(1-o);if(l.length){const m=Math.min(...l.map(u=>gPow(u))),u=await gChooseRivalUnit(o,u=>gPow(u)===m,'Która jednostka na spód talii?');if(u)gBottom(u)}}},
  'towerfall':{play:async o=>{const a=async()=>{gUnits(1-o).forEach(u=>u.mods.push({p:-5,until:'turn'}));gLog('Jednostki rywala −5 siły.')},b=async()=>gUnits(1-o).filter(u=>gPow(u)<=0).forEach(gBottom);if(cmpCred(o)<0){await a();await b()}else await oneOf(o,[a,b],['−5 siły wszystkim jednostkom rywala','Na spód: jednostki rywala z siłą 0'])}}
};
// Spend-zdolności legend i jednostek: lista dostępnych dla UI i bota
function gSpendables(o){
  const out=[];const p=me(o);
  const sc=u=>{const c=GC[u.d.slug].spend.cost;return typeof c==='function'?c(o):c};
  for(const u of p.field.concat(p.legends.filter(l=>l.up))){const h=GC[u.d.slug];if(h&&h.spend&&!u.spent&&!(u.lag&&!u.solo&&p.field.includes(u))&&gMoney(o)>=sc(u))out.push(u)
    for(const g of u.gear){const hg=GC[g.d.slug];if(hg&&hg.spend&&!g.spent&&gMoney(o)>=sc(g))out.push(g)}}
  return out;
}
async function gUseSpend(o,u,att){const h=GC[u.d.slug],c=typeof h.spend.cost==='function'?h.spend.cost(o):h.spend.cost;if(!(await gPay(o,c)))return;u.spent=true;gLog(gName(u)+' — {Spend}.');if(u.d.t!=='G')await gSpentHook(u);await h.spend.fn(o,u,att);}
