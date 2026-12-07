/* Zakładka DANE – lista: przenoszenie ± (movePack), wiersz karty (entryRow), wykres bilansu (drawChart), renderD/renderD0 i przełączniki widoków. */
// --- lista
let dview='boxes';
function movePack(e,dir){
  const b=boxOf(e.pack),ids=b?packsOfBox(b):[...new Set(D.entries.map(x=>x.pack))].sort((a,c)=>a-c),i=ids.indexOf(e.pack)+dir;if(i<0)return;
  pushUndo('przeniesienie karty „'+e.name+'”');
  let np;if(i>=ids.length){np=newPackId();if(b){const m=pmeta(np);m.box=b;m.type='pack'}}else np=ids[i];
  D.entries.splice(D.entries.indexOf(e),1);e.pack=np;
  if(dir>0){const j=D.entries.findIndex(x=>x.pack===np);j<0?D.entries.push(e):D.entries.splice(j,0,e)}
  else{let last=-1;D.entries.forEach((x,k)=>{if(x.pack===np)last=k});D.entries.splice(last+1,0,e)}
  saveD();renderD();
}
function entryRow(e){
  const c=cardOf(e);
  const pr=el('input',{type:'text',inputmode:'decimal',value:e.price.toFixed(2),title:'cena €'});
  pr.onchange=()=>{const v=parsePrice(pr.value);if(v!=null){e.price=v;saveD()}renderD()};
  const idx=D.entries.filter(x=>x.pack===e.pack).indexOf(e)+1;
  const dup=el('button',{class:'mini',type:'button',title:'Duplikuj (dodaj kolejną sztukę)',text:'⧉',onclick:()=>{pushUndo('duplikat karty');const i=D.entries.indexOf(e),nid=uid();if(artCustom['e:'+e.id]){artCustom['e:'+nid]=artCustom['e:'+e.id];saveArtCustom()}D.entries.splice(i+1,0,{id:nid,pack:e.pack,name:e.name,slug:e.slug,ps:e.ps,rar:e.rar||null,price:e.price,ts:Date.now()});saveD();renderD()}});
  const del=el('button',{class:'mini',type:'button',title:'Usuń',text:'✕',onclick:async()=>{if(await askConfirm('Usunąć: '+e.name+' (paczka '+e.pack+', '+money(e.price)+')?','Usuń','Anuluj')){pushUndo('usunięcie karty „'+e.name+'”');D.entries.splice(D.entries.indexOf(e),1);if(artCustom['e:'+e.id]){delete artCustom['e:'+e.id];saveArtCustom()}saveD();renderD()}}});
  const ctl=el('div',{class:'packctl'},el('button',{class:'mini',type:'button',title:'Przenieś do poprzedniej paczki',text:'−',onclick:()=>movePack(e,-1)}),el('span',{class:'tl',text:(ptype(e.pack)==='topper'?'TOPPER ':'PACZKA ')+packOrd(e.pack)}),el('button',{class:'mini',type:'button',title:'Przenieś do następnej paczki (na końcu: nowa paczka)',text:'+',onclick:()=>movePack(e,1)}));
  return el('div',{class:'row erow','data-id':e.id},dragHandle()||el('span'),el('span',{class:'idx',text:idx+'.'}),thumb(c||{name:e.name},{edit:true,fetch:true,eid:e.id}),el('div',{class:'nm'},rarEl(e),e.name,c&&c.pl?el('small',{text:c.pl}):null),ctl,el('label',{class:'pricebox'},'€',pr),deltaBadge(e)||el('span'),dup,del);
}
const packCost=()=>{const v=parsePrice($('dpackcost').value);return v==null?22:v},rate=()=>{const v=parsePrice($('drate').value);return v&&v>0?v:4.25};
function drawChart(){
  const cv=$('dchart'),W=cv.clientWidth||600,H=240,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;
  const x=cv.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,H);
  const RT=rate(),A=$('chA').checked,R=$('chR').checked,g={};D.entries.forEach(e=>(g[e.pack]=g[e.pack]||[]).push(e));
  const ids=Object.keys(g).map(Number).sort((a,b)=>a-b),marks=[];
  const pr=(e,m)=>{if(m==='a')return e.price;const h=e.slug&&PH[hkey(e)];return h&&h.length?h[h.length-1][1]:e.price};
  const build=m=>{let v=0;const pts=[[0,0]];ids.forEach(p=>{if(m==='a')marks.push([pts.length,p]);v-=pcost(p);pts.push([pts.length,v]);g[p].forEach(e=>{v+=pr(e,m)*RT;pts.push([pts.length,v])})});return pts};
  const series=[];if(R)series.push({m:'r',pts:build('r'),lw:2,dash:[6,4],al:.95});if(A)series.push({m:'a',pts:build('a'),lw:2.8,dash:[],al:1});
  if(!A&&R)ids.forEach((p,i)=>{});
  x.font='13px Rajdhani,sans-serif';x.fillStyle='#f3ecd0';x.fillText('Bilans sesji (zł): paczka spada o swój koszt, każda karta podnosi o swoją cenę'+(A&&R?' · ciągła: z dodania, przerywana: po odświeżeniu':R?' · ceny po odświeżeniu':''),10,16);
  if(!series.length||D.entries.length<1){x.globalAlpha=.6;x.fillText(series.length?'Dodaj karty, aby zobaczyć wykres.':'Zaznacz, które ceny pokazać na wykresie.',10,40);return}
  const ys=series.flatMap(s_=>s_.pts.map(p=>p[1])),lo=Math.min(0,...ys),hi=Math.max(0,...ys),pad=(hi-lo)*.12||1,mn=lo-pad,mx=hi+pad,L=44,Rr=14,T=26,B=24,N=series[0].pts.length;
  const X=i=>L+(W-L-Rr)*i/(N-1),Y=val=>T+(H-T-B)*(1-(val-mn)/(mx-mn));
  x.strokeStyle='rgba(252,238,10,.35)';x.setLineDash([5,4]);x.beginPath();x.moveTo(L,Y(0));x.lineTo(W-Rr,Y(0));x.stroke();x.setLineDash([]);
  x.fillStyle='rgba(243,236,208,.7)';x.textAlign='right';[mn+pad*.3,0,mx-pad*.3].forEach(t=>x.fillText(t.toFixed(0),L-5,Y(t)+4));x.textAlign='left';
  marks.forEach(([i,p])=>{x.strokeStyle='rgba(252,238,10,.15)';x.beginPath();x.moveTo(X(i),T);x.lineTo(X(i),H-B);x.stroke();x.fillStyle='rgba(252,238,10,.8)';x.fillText(plabel(p).replace('PACZKA ','P').replace('BOX TOPPER ','T'),X(i)+3,H-8)});
  for(const S of series){
    const seg=(x0,y0,x1,y1,c)=>{x.globalAlpha=S.al;x.strokeStyle=c;x.lineWidth=S.lw;x.setLineDash(S.dash);x.beginPath();x.moveTo(X(x0),Y(y0));x.lineTo(X(x1),Y(y1));x.stroke();x.setLineDash([]);x.globalAlpha=1};
    for(let i=1;i<S.pts.length;i++){const[a,ya]=S.pts[i-1],[b,yb]=S.pts[i];
      if((ya<0&&yb>0)||(ya>0&&yb<0)){const t=-ya/(yb-ya),xm=a+(b-a)*t;seg(a,ya,xm,0,ya<0?'#ff3c5a':'#39ff6a');seg(xm,0,b,yb,yb<0?'#ff3c5a':'#39ff6a')}
      else seg(a,ya,b,yb,(ya+yb)/2<0?'#ff3c5a':'#39ff6a')}
  }
  let ly=T-6;x.textAlign='right';x.font='700 16px Rajdhani,sans-serif';
  series.slice().reverse().forEach((S_,k)=>{const last=S_.pts[S_.pts.length-1][1];x.fillStyle=last<0?'#ff3c5a':'#39ff6a';x.fillText((S_.m==='r'&&A?'po odśw.: ':'')+(last>=0?'+':'')+last.toFixed(2)+' zł',W-Rr-(k?170:0),ly)});x.textAlign='left';
}
$('chA').addEventListener('change',()=>drawChart());$('chR').addEventListener('change',()=>drawChart());
window.addEventListener('resize',()=>{try{drawChart()}catch(e){}});
$('dpackcost').addEventListener('input',()=>renderD());$('drate').addEventListener('input',()=>renderD());
$('drfetch').onclick=async()=>{try{const r=await fetch('https://api.nbp.pl/api/exchangerates/rates/a/eur/?format=json');const j=await r.json();const m=j.rates[0].mid;$('drate').value=m.toFixed(4);$('drate').dispatchEvent(new Event('input',{bubbles:true}));dMsg('Kurs EUR z NBP: '+m.toFixed(4)+' zł ('+j.rates[0].effectiveDate+').')}catch(e){dMsg('Nie udało się pobrać kursu z NBP — wpisz go ręcznie.',true)}};
// spis treści po lewej (jak w Wiedzy): skok do boxu / paczki; widoczny w widokach „wg boxów” i „wg paczek”
let dnObs=null;
// szuflada spisu na telefonie: przycisk „☰ Spis” (lewy dolny róg) wysuwa spis z lewej; na komputerze spis wisi poza głównym obrysem strony
const dnMob=()=>window.matchMedia&&matchMedia('(max-width:640px)').matches;
function dnSet(open){const n=$('dnav'),k=$('dnbk');if(n)n.classList.toggle('open',!!open);if(k)k.classList.toggle('show',!!open)}
function dnBtnUpd(){
  const b=$('dnbtn'),w=$('dwrap');if(!b||!w)return;
  let show=false;
  if(dnMob()&&w.offsetParent!==null&&!w.classList.contains('nonav')){const r=w.getBoundingClientRect();show=r.top<innerHeight*.7&&r.bottom>80}
  b.classList.toggle('show',show);if(!dnMob())dnSet(false);
}
(()=>{
  const b=el('button',{type:'button',id:'dnbtn',class:'dnbtn',title:'Spis boxów i paczek','aria-label':'Otwórz spis boxów i paczek',text:'☰ Spis'}),k=el('div',{id:'dnbk',class:'dnbk'});
  b.onclick=()=>dnSet(true);k.onclick=()=>dnSet(false);document.body.append(k,b);
  window.addEventListener('scroll',dnBtnUpd,{passive:true});window.addEventListener('resize',dnBtnUpd);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dnSet(false)});
})();
// spis treści (jak w Wiedzy): skok do boxu / paczki; widoczny w widokach „wg boxów” i „wg paczek”
function buildDNav(){
  const nav=$('dnav'),wrap=$('dwrap'),out=$('dlist');if(!nav)return;
  nav.textContent='';if(dnObs){dnObs.disconnect();dnObs=null}dnSet(false);
  const items=[];
  if(dview==='boxes')out.querySelectorAll(':scope > .boxg').forEach((g,i)=>{
    const inp=g.querySelector('.boxh .pname');items.push([g,inp?(inp.value||'Box '+(i+1)):'Bez boxu','kwb']);
    g.querySelectorAll('.grp[data-pack]').forEach(q=>{const p=+q.dataset.pack;items.push([q,(ptype(p)==='topper'?'Topper ':'Paczka ')+packOrd(p),'kwp'])});
  });
  else if(dview==='packs')out.querySelectorAll(':scope > .grp[data-pack]').forEach(q=>items.push([q,plabel(+q.dataset.pack),'kwp']));
  wrap.classList.toggle('nonav',!items.length);if(!items.length){dnBtnUpd();return}
  const inner=el('div',{class:'kwin'});nav.append(inner);
  inner.append(el('h4',{text:'Spis'}));const links=new Map();
  items.forEach(([t,label,cls],i)=>{t.id='dn-'+i;
    const l=el('a',{href:'#dn-'+i,class:'kwl '+cls,text:label,onclick:e=>{e.preventDefault();dnSet(false);t.scrollIntoView({behavior:'smooth',block:'start'})}});links.set(t,l);inner.append(l)});
  dnBtnUpd();
  if(!('IntersectionObserver'in window))return;
  dnObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){inner.querySelectorAll('.kwl.on').forEach(x=>x.classList.remove('on'));const l=links.get(en.target);l.classList.add('on');
    const r=l.getBoundingClientRect(),n=inner.getBoundingClientRect();if(r.top<n.top)inner.scrollTop-=n.top-r.top+8;else if(r.bottom>n.bottom)inner.scrollTop+=r.bottom-n.bottom+8}}),{rootMargin:'-10% 0px -75% 0px'});
  items.forEach(([t])=>dnObs.observe(t));
}
function renderD(){try{renderD0()}finally{try{buildDNav()}catch(e){}try{drawChart()}catch(e){}try{updPackHint();updUndo()}catch(e){}}}
function renderD0(){
  const ents=D.entries,n=ents.length,sum=ents.reduce((s,e)=>s+e.price,0);
  const packs=new Set(ents.map(e=>e.pack)).size,top=ents.reduce((m,e)=>(!m||e.price>m.price)?e:m,null);
  const st=$('dstats');st.textContent='';
  const stat=(b,s)=>st.append(el('div',{class:'stat'},el('b',{text:b}),el('span',{text:s})));
  const RT=rate(),totC=[...new Set(ents.map(e=>e.pack))].reduce((t,p)=>t+pcost(p),0),bal=sum*RT-totC;stat(String(n),'kart w spisie');stat(money(sum),'wartość razem');stat(String(packs),'paczek (koszt '+totC.toFixed(0)+' zł)');st.append(el('div',{class:'stat'},el('b',{class:bal>=0?'pos':'neg',text:(bal>=0?'+':'')+bal.toFixed(2)+' zł'}),el('span',{text:'bilans po kosztach paczek'})));stat(n?money(sum/n):'—','średnia cena');stat(top?money(top.price):'—',top?'najdroższa: '+top.name:'najdroższa');
  const q=normS($('dfilter').value);
  let list=ents.filter(e=>{if(!q)return true;const c=cardOf(e);return normS(e.name+' '+(c?c.pl:'')).includes(q)});
  const out=$('dlist');out.textContent='';
  if(!list.length){out.append(el('div',{class:'empty',text:n?'Brak wyników dla tego filtra.':'Spis jest pusty — dodaj pierwszą kartę powyżej.'}));return}
  if(dview==='boxes'){renderBoxes(out,list);return}
  if(dview==='packs'){
    const g={};list.forEach(e=>(g[e.pack]=g[e.pack]||[]).push(e));
    Object.keys(g).map(Number).sort((a,b)=>a-b).forEach(p=>{
      const rows=g[p],s=rows.reduce((x,e)=>x+e.price,0);
      const mm=D.meta[p]||{},bal=s*rate()-pcost(p);
      const typ=el('select',{title:'Rodzaj'},el('option',{value:'pack',text:'Paczka'}),el('option',{value:'topper',text:'Box topper'}));typ.value=ptype(p);
      typ.onchange=()=>{pmeta(p).type=typ.value;saveD();renderD()};
      const nm=el('input',{class:'pname',type:'text',placeholder:'nazwa setu, np. Welcome to Night City Retail',value:mm.name||''});nm.onchange=()=>{pmeta(p).name=nm.value.trim();saveD();renderD()};
      const cs=el('input',{class:'pcost',type:'text',inputmode:'decimal',value:String(pcost(p)),title:'koszt tej paczki (zł)'});
      cs.onchange=()=>{const v=parsePrice(cs.value),mt=pmeta(p);if(cs.value.trim()===''||v==null)delete mt.cost;else mt.cost=v;saveD();renderD()};
      out.append(el('div',{class:'grp','data-pack':p},el('h3',null,plabel(p),typ,nm,el('span',{class:'tl',text:'koszt'}),cs,el('span',{class:'tl',text:'zł'})),
        el('div',{class:'ph2'},el('span',{class:'tl',text:rows.length+' kart'}),el('span',{class:'sp'}),money(s),el('span',{class:bal>=0?'pos':'neg',text:' ('+(bal>=0?'+':'')+bal.toFixed(2)+' zł)'}),
          el('button',{class:'mini',type:'button',text:'+ dodaj do tej paczki',onclick:()=>{$('dpack').value=p;dcard.focus();window.scrollTo({top:0,behavior:'smooth'})}}),el('button',{class:'mini',type:'button',text:genOpen[p]?'▲ Licznik':'⚙ Wygeneruj licznik',onclick:()=>{genOpen[p]=!genOpen[p];renderD()}})),genPanel(p),rows.map(entryRow)));
    });
  }else if(dview==='list'){
    out.append(el('div',{class:'grp'},list.slice().reverse().map(entryRow)));
  }else{
    const g={};list.forEach(e=>{const k=normS(e.name);(g[k]=g[k]||{name:e.name,e:[]}).e.push(e)});
    const arr=Object.values(g).map(x=>({...x,sum:x.e.reduce((s,e)=>s+e.price,0)})).sort((a,b)=>b.sum-a.sum);
    out.append(el('div',{class:'grp'},arr.map(x=>{
      const c=cardOf(x.e[0]);
      return el('div',{class:'row'},thumb(c||{name:x.name},{edit:true,fetch:true}),el('div',{class:'nm'},x.name+'  ×'+x.e.length,el('small',{text:x.e.map(e=>'p.'+e.pack+': '+money(e.price)).join(' · ')})),el('b',{text:money(x.sum)}),el('span',{class:'tl',text:'śr. '+money(x.sum/x.e.length)}));
    })));
  }
}
document.querySelectorAll('[data-dv]').forEach(b=>b.onclick=()=>{dview=b.dataset.dv;document.querySelectorAll('[data-dv]').forEach(x=>x.classList.toggle('on',x===b));renderD()});
$('dfilter').addEventListener('input',renderD);
