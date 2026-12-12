/* Zakładka DANE - lista: przenoszenie ± (movePack), wiersz karty (entryRow), wykres bilansu (drawChart), renderD/renderD0 i przełączniki widoków. */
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
  pr.onchange=()=>{const v=parsePrice(pr.value);if(v!=null){e.price=v;delete e.p0;saveD()}renderD()};
  const idx=D.entries.filter(x=>x.pack===e.pack).indexOf(e)+1;
  const dup=el('button',{class:'mini',type:'button',title:'Duplikuj (dodaj kolejną sztukę)',text:'⧉',onclick:()=>{pushUndo('duplikat karty');const i=D.entries.indexOf(e),nid=uid();if(artCustom['e:'+e.id]){artCustom['e:'+nid]=artCustom['e:'+e.id];saveArtCustom()}D.entries.splice(i+1,0,{id:nid,pack:e.pack,name:e.name,slug:e.slug,ps:e.ps,rar:e.rar||null,price:e.price,...(e.p0!=null?{p0:e.p0}:{}),ts:Date.now()});saveD();renderD()}});
  const del=el('button',{class:'mini',type:'button',title:'Usuń',text:'✕',onclick:async()=>{if(await askConfirm('Usunąć: '+e.name+' (paczka '+e.pack+', '+money(e.price)+')?','Usuń','Anuluj')){pushUndo('usunięcie karty „'+e.name+'”');D.entries.splice(D.entries.indexOf(e),1);if(artCustom['e:'+e.id]){delete artCustom['e:'+e.id];saveArtCustom()}saveD();renderD()}}});
  const ctl=el('div',{class:'packctl'},el('button',{class:'mini',type:'button',title:'Przenieś do poprzedniej paczki',text:'−',onclick:()=>movePack(e,-1)}),el('span',{class:'tl',text:(ptype(e.pack)==='topper'?'TOPPER ':'PACZKA ')+packOrd(e.pack)}),el('button',{class:'mini',type:'button',title:'Przenieś do następnej paczki (na końcu: nowa paczka)',text:'+',onclick:()=>movePack(e,1)}));
  return el('div',{class:'row erow','data-id':e.id},dragHandle()||el('span'),el('span',{class:'idx',text:idx+'.'}),thumb(c||{name:e.name},{edit:true,fetch:true,eid:e.id}),el('div',{class:'nm'},rarEl(e),e.name,c&&c.pl?el('small',{text:c.pl}):null),ctl,el('label',{class:'pricebox'},'€',pr),deltaBadge(e)||el('span'),dup,del);
}
const packCost=()=>{const v=parsePrice($('dpackcost').value);return v==null?22:v};
// kurs € z NBP: raz dziennie (2.42), zapamiętany w przeglądarce
const NBP_KEY='cp_nbp_v1';let NBP={};try{NBP=JSON.parse(localStorage.getItem(NBP_KEY)||'{}')||{}}catch(e){}
const rate=()=>NBP.r>0?NBP.r:4.25,nbpDay=()=>new Date().toLocaleDateString('sv-SE');
const nbpShow=()=>{const s=$('drateinfo');if(s)s.textContent='Kurs NBP: 1 € = '+rate().toFixed(4)+' zł'};
async function nbpLoad(force){
  if(!force&&NBP.t===nbpDay())return true;
  try{const j=await(await fetch('https://api.nbp.pl/api/exchangerates/rates/a/eur/?format=json')).json(),r=j.rates[0];if(!(r.mid>0))return false;
    NBP={r:r.mid,d:r.effectiveDate,t:nbpDay()};try{localStorage.setItem(NBP_KEY,JSON.stringify(NBP))}catch(e){}nbpShow();try{renderD()}catch(e){}return true}catch(e){return false}
}
// drawChart (wykres bilansu, zoom, wybór punktu) → js/33-chart.js
$('chA').addEventListener('change',()=>drawChart());$('chR').addEventListener('change',()=>drawChart());
window.addEventListener('resize',()=>{try{drawChart()}catch(e){}});
$('dpackcost').addEventListener('input',()=>renderD());
nbpShow();window.addEventListener('load',()=>nbpLoad());
// spis treści po lewej (jak w Wiedzy): skok do boxu / paczki; widoczny w widokach „wg boxów” i „wg paczek”
let dnObs=null;
// szuflada spisu na telefonie: przycisk „☰ Spis” (lewy dolny róg) wysuwa spis z lewej; na komputerze spis wisi poza głównym obrysem strony
let dnLock=0; // po kliknięciu w spis przez chwilę ignorujemy automatyczne podświetlanie (żeby zostało zaznaczone to, co kliknięto)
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
// 1.0215: przesuwanie boxów w spisie - przeciągnij za ⠿ (mysz i dotyk) albo strzałki ↑↓ na klawiaturze
let DNRE=false;
function dnReorder(inner){
  const ids=boxIds(),list=el('div',{class:'dnrl'});
  const save=()=>{const o=[...list.children].map(x=>x.dataset.id);if(o.join()!==boxIds().join()){pushUndo('kolejność boxów');D.meta._boxord=o;saveD();renderD()}};
  ids.forEach((id,i)=>{const h=el('span',{class:'dnrh',text:'⠿',tabindex:'0',role:'button','aria-label':'Przesuń box '+boxName(id,i)+' (strzałki góra/dół)'}),r=el('div',{class:'dnrr','data-id':id},h,el('span',{text:boxName(id,i)}));
    h.onkeydown=e=>{if(e.key==='ArrowUp'&&r.previousElementSibling){e.preventDefault();list.insertBefore(r,r.previousElementSibling);h.focus();save()}else if(e.key==='ArrowDown'&&r.nextElementSibling){e.preventDefault();list.insertBefore(r.nextElementSibling,r);h.focus();save()}};
    h.onpointerdown=e=>{e.preventDefault();r.classList.add('drag');
      const mv=ev=>{const ch=[...list.children],ir=ch.indexOf(r);let t=ch.length;for(let k=0;k<ch.length;k++){if(ch[k]===r)continue;const bb=ch[k].getBoundingClientRect();if(ev.clientY<bb.top+bb.height/2){t=k;break}}
        // przesuwamy sąsiadów, nie sam wiersz - przeniesienie przeciąganego elementu zerwałoby przechwycenie wskaźnika
        if(t>ir+1)for(let k=0;k<t-ir-1;k++)list.insertBefore(r.nextElementSibling,r);else if(t<ir)for(let k=0;k<ir-t;k++)list.insertBefore(r.previousElementSibling,r.nextSibling)};
      let done=0;const up=()=>{if(done++)return;window.removeEventListener('pointermove',mv);['pointerup','pointercancel'].forEach(k=>window.removeEventListener(k,up));r.classList.remove('drag');save()};
      window.addEventListener('pointermove',mv);['pointerup','pointercancel'].forEach(k=>window.addEventListener(k,up))};
    list.append(r)});
  inner.append(el('p',{class:'tl dnrt',text:ids.length>1?'Złap ⠿ i przeciągnij box w górę lub w dół. Kolejność zapisuje się od razu.':'Masz jeden box - dodaj kolejny, żeby zmieniać kolejność.'}),list,
    el('button',{type:'button',class:'mini',text:'✓ Gotowe',onclick:()=>{DNRE=false;buildDNav()}}))}
// spis treści (jak w Wiedzy): skok do boxu / paczki; widoczny w widokach „wg boxów” i „wg paczek”
function buildDNav(){
  try{dpDraw()}catch(e){}   // 1.0217: listy boxów i paczek w formularzu dodawania
  const nav=$('dnav'),wrap=$('dwrap'),out=$('dlist');if(!nav)return;
  nav.textContent='';if(dnObs){dnObs.disconnect();dnObs=null}dnSet(false);if(dview!=='boxes'&&out)out.style.paddingBottom='';
  const items=[];
  if(dview==='boxes')out.querySelectorAll(':scope > .boxg').forEach((g,i)=>{
    const inp=g.querySelector('.boxh .pname');items.push([g,inp?(inp.value||'Box '+(i+1)):'Bez boxu','kwb',g.dataset.box]);
    g.querySelectorAll('.grp[data-pack]').forEach(q=>{const p=+q.dataset.pack;items.push([q,(ptype(p)==='topper'?'Box Topper #':'Paczka #')+packOrd(p),'kwp',null,g.dataset.box])});
  });
  else if(dview==='packs')out.querySelectorAll(':scope > .grp[data-pack]').forEach(q=>items.push([q,plabel(+q.dataset.pack),'kwp']));
  wrap.classList.toggle('nonav',!items.length);if(!items.length){dnBtnUpd();return}
  const inner=el('div',{class:'kwin'});nav.append(inner);
  // 1.0215: nagłówek spisu - „⇊” rozwija wszystkie boxy, „⠿” włącza przesuwanie boxów
  const bx=dview==='boxes'&&typeof boxIds==='function';
  inner.append(el('div',{class:'dnh'},el('h4',{text:'Spis'}),bx?el('span',{class:'dnhb'},
    el('button',{type:'button',class:'mini dnall',text:'⇊',title:'Rozwiń wszystkie boxy',onclick:()=>{bxAll()}}),
    el('button',{type:'button',class:'mini dnre'+(DNRE?' on':''),text:'⠿',title:DNRE?'Zakończ przesuwanie boxów':'Przesuń boxy (zmień kolejność)','aria-pressed':DNRE?'true':'false',onclick:()=>{DNRE=!DNRE;buildDNav();if(DNRE&&dnMob())dnSet(true)}})):null));
  if(bx&&DNRE){dnReorder(inner);return}
  const links=new Map();
  items.forEach(([t,label,cls,bid,pb],i)=>{t.id='dn-'+i;
    const l=el('a',{href:'#dn-'+i,class:'kwl '+cls,text:label,onclick:e=>{e.preventDefault();dnSet(false);dnLock=Date.now()+1300;inner.querySelectorAll('.kwl.on').forEach(x=>x.classList.remove('on'));l.classList.add('on');
      const g=t.closest&&t.closest('.boxg[data-box]');if(g&&typeof bxSetAct==='function')bxSetAct(g.dataset.box,true);smoothEl(t)}});links.set(t,l);if(pb)l.dataset.bxp=pb;
    inner.append(bid&&typeof bxTgBtn==='function'?el('div',{class:'kwbrow'},l,bxTgBtn(bid)):l)});
  if(bx)boxIds().concat('_loose').forEach(id=>{try{bxTgUpd(id)}catch(e){}});
  dnBtnUpd();
  if(!('IntersectionObserver'in window))return;
  dnObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&Date.now()>dnLock){inner.querySelectorAll('.kwl.on').forEach(x=>x.classList.remove('on'));const l=links.get(en.target);l.classList.add('on');
    const r=l.getBoundingClientRect(),n=inner.getBoundingClientRect();if(r.top<n.top)inner.scrollTop-=n.top-r.top+8;else if(r.bottom>n.bottom)inner.scrollTop+=r.bottom-n.bottom+8}}),{rootMargin:'-10% 0px -75% 0px'});
  items.forEach(([t])=>dnObs.observe(t));
}
function renderD(){try{renderD0()}finally{try{buildDNav()}catch(e){}try{drawChart()}catch(e){}try{updPackHint();updUndo()}catch(e){}try{colRefresh()}catch(e){}}}
function renderD0(){
  const ents=D.entries,n=ents.length,sum=ents.reduce((s,e)=>s+e.price,0);
  const packs=new Set(ents.map(e=>e.pack)).size,top=ents.reduce((m,e)=>(!m||e.price>m.price)?e:m,null);
  const st=$('dstats');st.textContent='';
  const stat=(b,s)=>st.append(el('div',{class:'stat'},el('b',{text:b}),el('span',{text:s})));
  const RT=rate(),totC=[...new Set(ents.map(e=>e.pack))].reduce((t,p)=>t+pcost(p),0),bal=sum*RT-totC;stat(String(n),'kart w spisie');stat(money(sum),'wartość razem');stat(String(packs),'paczek (koszt '+totC.toFixed(0)+' zł)');st.append(el('div',{class:'stat'},el('b',{class:bal>=0?'pos':'neg',text:(bal>=0?'+':'')+bal.toFixed(2)+' zł'}),el('span',{text:'bilans po kosztach paczek'})));stat(n?money(sum/n):'-','średnia cena');stat(top?money(top.price):'-',top?'najdroższa: '+top.name:'najdroższa');
  const q=normS($('dfilter').value);
  let list=ents.filter(e=>{if(!q)return true;const c=cardOf(e);return normS(e.name+' '+(c?c.pl:'')).includes(q)});
  const out=$('dlist');out.textContent='';
  if(!list.length){out.append(el('div',{class:'empty',text:n?'Brak wyników dla tego filtra.':'Spis jest pusty - dodaj pierwszą kartę powyżej.'}));return}
  if(dview==='boxes'){renderBoxes(out,list);return}
  if(dview==='packs'){
    const g={};list.forEach(e=>(g[e.pack]=g[e.pack]||[]).push(e));
    Object.keys(g).map(Number).sort((a,b)=>a-b).forEach(p=>{
      const rows=g[p],s=rows.reduce((x,e)=>x+e.price,0);
      const mm=D.meta[p]||{},bal=s*rate()-pcost(p);
      const typ=typBtn(p);
      const nm=el('input',{class:'pname',type:'text',placeholder:'np. Welcome to Night City Retail',value:mm.name||''});nm.onchange=()=>{pmeta(p).name=nm.value.trim();saveD();renderD()};
      const cs=el('input',{class:'pcost',type:'text',inputmode:'decimal',value:String(pcost(p)),title:'koszt tej paczki (zł)'});
      cs.onchange=()=>{const v=parsePrice(cs.value),mt=pmeta(p);if(cs.value.trim()===''||v==null)delete mt.cost;else mt.cost=v;saveD();renderD()};
      out.append(el('div',{class:'grp','data-pack':p},el('h3',{class:'ph1'},el('span',{class:'pt',text:plabel(p)}),nm,el('span',{class:'phr'},el('span',{class:'pk'},el('span',{class:'tl',text:'koszt'}),cs,el('span',{class:'tl',text:'zł'})),typ)),
        el('div',{class:'ph2'},el('span',{class:'tl',text:rows.length+' kart'}),el('span',{class:'sp'}),money(s),el('span',{class:bal>=0?'pos':'neg',text:' ('+(bal>=0?'+':'')+bal.toFixed(2)+' zł)'}),
          el('button',{class:'mini',type:'button',text:'+ dodaj do tej paczki',onclick:()=>{$('dpack').value=p;dcard.focus();smoothTo(0)}}),IS_OWNER?el('button',{class:'mini',type:'button',text:genOpen[p]?'▲ Licznik':'⚙ Wygeneruj licznik',onclick:()=>{genOpen[p]=!genOpen[p];renderD()}}):null),genPanel(p),rows.map(entryRow)));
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
