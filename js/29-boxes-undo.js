/* BOXY (nazwa setu, ikonka, numeracja topper/paczki w boxie), widok „wg boxów” (renderBoxes) i COFANIE (pushUndo/undo). */
// --- boxy (zestaw: nazwa setu + ikonka; box topper #1, paczki #1, #2…) i cofanie zmian
const UNDO=[];
function pushUndo(label){UNDO.push({label,e:JSON.stringify(D.entries),m:JSON.stringify(D.meta)});if(UNDO.length>25)UNDO.shift();updUndo()}
function updUndo(){const b=$('dundo');if(b){b.disabled=!UNDO.length;b.title=UNDO.length?'Cofnij: '+UNDO[UNDO.length-1].label:'Nic do cofnięcia'}}
function undo(){const u=UNDO.pop();if(!u)return;D.entries=JSON.parse(u.e);D.meta=JSON.parse(u.m);saveD();renderD();updUndo();dMsg('Cofnięto: '+u.label)}
$('dundo').onclick=undo;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')&&document.querySelector('#tab-data.on')&&!$('kt-add').hidden){e.preventDefault();undo()}});
const bxs=()=>D.meta._boxes||(D.meta._boxes={}),isPk=k=>/^\d+$/.test(k);
const allPackIds=()=>[...new Set([...D.entries.map(e=>e.pack),...Object.keys(D.meta).filter(isPk).map(Number)])].sort((a,b)=>a-b);
const boxOf=p=>{const b=(D.meta[p]||{}).box;return b!=null&&bxs()[b]?String(b):null};
const boxOrder=(a,b)=>(ptype(a)==='topper'?0:1)-(ptype(b)==='topper'?0:1)||a-b;
const packsOfBox=b=>allPackIds().filter(p=>boxOf(p)===String(b)).sort(boxOrder);
// 1.0217: kolejność otwierania = boxy w kolejności ze spisu (boxIds), w boxie topper i paczki jak na liście, na końcu paczki bez boxu
const packsOpenOrder=()=>{const o=[];try{boxIds().forEach(b=>o.push(...packsOfBox(b)))}catch(e){}allPackIds().forEach(p=>{if(!o.includes(p))o.push(p)});return o};
// 1.0215: kolejność boxów (D.meta._boxord - zapisuje się też w Chmurze) i zwijanie: rozwinięty jest box, który właśnie oglądasz,
// boxy przypięte strzałką ▾ i wszystkie po „⇊” w spisie; zwijanie/rozwijanie jest animowane, a strona nie skacze (korekta przewinięcia)
const boxIds=()=>{const B=bxs(),o=(D.meta._boxord||[]).filter(id=>B[id]);Object.keys(B).forEach(id=>{if(!o.includes(id))o.push(id)});return o};
// 1.0217: boxy przypięte strzałką (pin) i zwinięte ręcznie (shut) pamiętają się na tym urządzeniu (cp_boxui) - zwinięty box nie rozwija się sam po odświeżeniu ani przy przewijaniu
const BXUI=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('cp_boxui')||'{}')}catch(e){}return{act:null,pin:new Set(o.pin||[]),shut:new Set(o.shut||[])}})();
const bxUiSave=()=>{try{localStorage.setItem('cp_boxui',JSON.stringify({pin:[...BXUI.pin],shut:[...BXUI.shut]}))}catch(e){}};
const bxOpen=id=>BXUI.pin.has(id)||(BXUI.act===id&&!BXUI.shut.has(id));
const bxAllIds=()=>[...document.querySelectorAll('#dlist>.boxg[data-box]')].map(g=>g.dataset.box);
const bxG=id=>document.querySelector('#dlist>.boxg[data-box="'+id+'"]');
function bxTgUpd(id){const o=bxOpen(id);document.querySelectorAll('#dnav .kwl.kwp[data-bxp="'+id+'"]').forEach(l=>l.classList.toggle('shut',!o));   // 1.0217: zwinięty box zwija też swoje paczki w spisie
  document.querySelectorAll('[data-bxtg="'+id+'"]').forEach(b=>{b.textContent=o?'▾':'▸';b.setAttribute('aria-expanded',o?'true':'false');b.title=o?'Zwiń ten box':'Rozwiń ten box'});
  const a=document.querySelector('.dnall');if(a){const all=bxAllIds().every(bxOpen);a.textContent=all?'⇈':'⇊';a.title=all?'Zwiń boxy (zostaje ten, który oglądasz)':'Rozwiń wszystkie boxy'}}
function bxAnim(g,open,instant,comp){
  const c=g&&g.querySelector(':scope>.boxcol');if(!c)return;bxTgUpd(g.dataset.box);
  const shut=g.classList.contains('shut');if(!c._an&&open===!shut)return;
  if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){cancelAnimationFrame(c._an||0);c._an=0;g.classList.toggle('shut',!open);c.style.height='';c.style.overflow='';bxSpacer();return}
  if(comp===undefined)comp=g.getBoundingClientRect().bottom<innerHeight*.3;   // box nad linią czytania: korygujemy przewinięcie, żeby oglądana treść stała w miejscu
  const from=c._an?c.getBoundingClientRect().height:(open?0:c.scrollHeight);cancelAnimationFrame(c._an||0);
  g.classList.remove('shut');c.style.overflow='hidden';c.style.height='auto';const to=open?c.scrollHeight:0;c.style.height=from+'px';
  const root=document.documentElement,oa=root.style.overflowAnchor;root.style.overflowAnchor='none';
  const t0=performance.now(),DUR=320;let prev=from;
  const step=t=>{const p=Math.min(1,(t-t0)/DUR),e=1-Math.pow(1-p,3),h=from+(to-from)*e;c.style.height=h+'px';if(comp)window.scrollBy({top:h-prev,behavior:'instant'});prev=h;
    if(p<1){c._an=requestAnimationFrame(step);return}c._an=0;c.style.height='';c.style.overflow='';root.style.overflowAnchor=oa;if(!open)g.classList.add('shut');bxSpacer()};
  c._an=requestAnimationFrame(step)}
function bxSetAct(id,instant){if(!id||id===BXUI.act)return;const prev=BXUI.act;BXUI.act=id;const a=bxG(prev),b=bxG(id);bxSpacer(1);
  if(a&&!bxOpen(prev))bxAnim(a,false,instant,!!(b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)));bxAnim(b,true,instant,false)}
function bxToggle(id){if(bxOpen(id)){BXUI.pin.delete(id);BXUI.shut.add(id)}else{BXUI.pin.add(id);BXUI.shut.delete(id)}bxUiSave();const g=bxG(id);bxSpacer(1);bxAnim(g,bxOpen(id),false,!!g&&g.getBoundingClientRect().bottom<0)}
function bxAll(){const ids=bxAllIds(),all=ids.every(bxOpen);if(all)BXUI.pin.clear();else ids.forEach(id=>{BXUI.pin.add(id);BXUI.shut.delete(id)});bxUiSave();bxSpacer(1);ids.forEach(id=>bxAnim(bxG(id),bxOpen(id)))}
const bxTgBtn=id=>{const b=el('button',{type:'button',class:'mini boxtg','data-bxtg':id,onclick:e=>{e.stopPropagation();e.preventDefault();bxToggle(id)}});return b};
// miejsce pod listą: tyle, żeby nagłówek ostatniego boxu mógł dojechać do linii czytania (30% wysokości okna); grow=1 - przed animacją (tylko powiększa)
function bxSpacer(grow){const out=$('dlist');if(!out)return;const gs=out.querySelectorAll(':scope>.boxg[data-box]');if(gs.length<2||typeof dview!=='undefined'&&dview!=='boxes'){out.style.paddingBottom='';return}
  const cur=parseFloat(out.style.paddingBottom)||0,last=gs[gs.length-1],H=document.documentElement.scrollHeight-cur,need=Math.max(0,Math.round(last.getBoundingClientRect().top+scrollY-innerHeight*.3+8-(H-innerHeight)));
  if(grow&&need<cur)return;out.style.paddingBottom=need?need+'px':''}
window.addEventListener('resize',()=>{try{bxSpacer()}catch(e){}});
let bxObs=null;
function bxObserve(out){if(bxObs){bxObs.disconnect();bxObs=null}const gs=[...out.querySelectorAll(':scope>.boxg[data-box]')];if(!gs.length)return;
  if(!BXUI.act||!gs.some(g=>g.dataset.box===BXUI.act))BXUI.act=gs[0].dataset.box;
  gs.forEach(g=>{g.classList.toggle('shut',!bxOpen(g.dataset.box));bxTgUpd(g.dataset.box)});requestAnimationFrame(()=>bxSpacer());
  if(!('IntersectionObserver'in window))return;
  bxObs=new IntersectionObserver(es=>{if(typeof dnLock!=='undefined'&&Date.now()<dnLock)return;es.forEach(en=>{if(en.isIntersecting)bxSetAct(en.target.dataset.box)})},{rootMargin:'-30% 0px -69% 0px'});
  gs.forEach(g=>bxObs.observe(g))}
const newPackId=()=>Math.max(0,...allPackIds())+1;
function packOrd(p){const b=boxOf(p);if(!b)return p;const t=ptype(p),i=packsOfBox(b).filter(x=>ptype(x)===t).indexOf(p);return i<0?p:i+1}
const boxName=(b,i)=>bxs()[b].name||('Box '+(i+1));
function updPackHint(){const p=+$('dpack').value,h=$('dpackhint');if(!h)return;if(!p&&DPF.pack){h.textContent=' → '+(DPF.box==='new'?'nowy box i ':'')+(DPF.pack==='newtop'?'nowy box topper':'nowa paczka')+' - '+(DPF.box==='new'?'powstaną':'powstanie')+' po kliknięciu „Dodaj kartę”';return}const b=p?boxOf(p):null;h.textContent=p?' → '+plabel(p)+(b?' · '+boxName(b,boxIds().indexOf(b)):'')+(()=>{const E=D.entries.filter(e=>e.pack===p);if(!E.length)return '';const v=E.reduce((s,e)=>s+e.price,0),bal=v*rate()-pcost(p);return ' · '+E.length+' '+(E.length===1?'karta':E.length%10>=2&&E.length%10<=4&&(E.length%100<12||E.length%100>14)?'karty':'kart')+', '+money(v)+' ('+(bal>=0?'+':'−')+Math.abs(bal).toFixed(2)+' zł)'})():''}
$('dpack').addEventListener('input',updPackHint);
// 1.0217: dodawanie kart - wybór boxu (lub „➕ Utwórz nowy box” z polem na nazwę) i paczki z tego boxu (domyślnie najnowsza).
// #dpack zostaje jako ukryte pole z numerem paczki: kod, który ustawia $('dpack').value (np. „+ dodaj do tej paczki”), od razu przestawia obie listy.
// Nowy box / nowa paczka powstają dopiero po kliknięciu „Dodaj kartę” (dpResolve w addEntry).
var DPF={box:null,pack:null};
const dpE=$('dpack'),dpDesc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
Object.defineProperty(dpE,'value',{configurable:true,get(){return dpDesc.get.call(this)},set(v){dpDesc.set.call(this,v);try{dpFrom(+v)}catch(e){}}});
const dpKart=n=>n===1?'karta':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'karty':'kart';
const dpLoose=()=>allPackIds().filter(p=>!boxOf(p));
function dpFrom(p){if(p&&allPackIds().includes(p)){DPF.box=boxOf(p)||'_loose';DPF.pack=p}else DPF.pack=null;dpDraw()}
function dpDraw(){
  const bs=$('dbox'),ps=$('dpsel'),nw=$('dboxnew');if(!bs||!ps)return;const ids=boxIds(),loose=dpLoose();
  if(DPF.box!=='new'&&!(DPF.box==='_loose'&&loose.length)&&!ids.includes(DPF.box))DPF.box=ids.length?ids[ids.length-1]:loose.length?'_loose':'new';
  // 1.0218: najnowszy box na górze, „➕ Nowy box” jako druga pozycja, starsze niżej
  bs.textContent='';const bo=b=>el('option',{value:b,text:boxName(b,ids.indexOf(b))}),nb=el('option',{value:'new',text:'➕ Nowy box'}),rv=ids.slice().reverse();
  if(rv.length){bs.append(bo(rv[0]),nb);rv.slice(1).forEach(b=>bs.append(bo(b)))}else bs.append(nb);if(loose.length)bs.append(el('option',{value:'_loose',text:'Bez boxu'}));bs.value=DPF.box;nw.hidden=DPF.box!=='new';bs.classList.toggle('dpnew',DPF.box==='new');
  const pk=DPF.box==='new'?[]:DPF.box==='_loose'?loose:packsOfBox(DPF.box),reg=pk.filter(p=>ptype(p)!=='topper'),newest=reg.length?Math.max(...reg):pk.length?Math.max(...pk):null;
  if(DPF.pack!=='new'&&DPF.pack!=='newtop'&&!pk.includes(DPF.pack))DPF.pack=newest!=null?newest:'new';
  // 1.0218: najnowsza paczka na górze, „➕ Nowa paczka” jako druga pozycja, starsze niżej, „➕ Nowy topper” na końcu
  ps.textContent='';const po=p=>{const n=D.entries.filter(e=>e.pack===p).length;return el('option',{value:String(p),text:(p===newest?'★ ':'')+(ptype(p)==='topper'?'Box topper #':'Paczka #')+packOrd(p)+' · '+n+' '+dpKart(n)})},np=el('option',{value:'new',text:'➕ Nowa paczka'});
  const pr=newest!=null?[newest,...pk.filter(p=>p!==newest).reverse()]:[];if(pr.length){ps.append(po(pr[0]),np);pr.slice(1).forEach(p=>ps.append(po(p)))}else ps.append(np);ps.append(el('option',{value:'newtop',text:'➕ Nowy topper'}));ps.value=String(DPF.pack);ps.classList.toggle('dpnew',typeof DPF.pack!=='number');
  dpDesc.set.call(dpE,typeof DPF.pack==='number'?DPF.pack:'');updPackHint()}
{const o=updPackHint;updPackHint=function(){o();const p=+dpDesc.get.call(dpE),h=$('dpackhint');if(!h||!p)return;const b=boxOf(p),pk=b?packsOfBox(b):dpLoose(),reg=pk.filter(x=>ptype(x)!=='topper');if(pk.length>1&&p===Math.max(...(reg.length?reg:pk)))h.textContent+=' · ★ najnowsza w tym boxie'}}
function dpResolve(){
  let b=DPF.box;if(b==='new'){const id=String(uid());bxs()[id]={name:($('dboxnew').value||'').trim(),icon:null};$('dboxnew').value='';b=DPF.box=id;try{BXUI.act=id}catch(e){}}
  if(typeof DPF.pack!=='number'){const np=newPackId(),m=pmeta(np);if(b&&b!=='_loose')m.box=b;m.type=DPF.pack==='newtop'?'topper':'pack';DPF.pack=np}
  dpDesc.set.call(dpE,DPF.pack);return true}
$('dbox').addEventListener('change',e=>{DPF.box=e.target.value;DPF.pack=null;dpDraw();if(DPF.box==='new')$('dboxnew').focus()});
$('dpsel').addEventListener('change',e=>{const v=e.target.value;DPF.pack=/^new/.test(v)?v:+v;dpDraw()});
$('dboxnew').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dcard.focus()}});
async function iconFromBlob(blob,size){const bm=await createImageBitmap(blob),c=document.createElement('canvas');c.width=c.height=size;const k=Math.max(size/bm.width,size/bm.height),w=bm.width*k,h=bm.height*k;c.getContext('2d').drawImage(bm,(size-w)/2,(size-h)/2,w,h);let u=c.toDataURL('image/webp',.85);if(!u.startsWith('data:image/webp'))u=c.toDataURL('image/png');return u}
function ensureBoxes(){const B=bxs();if(!Object.keys(B).length){const ids=allPackIds();if(ids.length){const id=String(uid());B[id]={name:'',icon:null};ids.forEach(p=>{pmeta(p).box=id});saveD()}}}
function addPackTo(b,type){const np=newPackId(),m=pmeta(np);m.box=b;m.type=type;saveD();$('dpack').value=np;renderD()}
function typBtn(p){return el('button',{type:'button',class:'mini pchg',title:'Zmień rodzaj: '+(ptype(p)==='topper'?'box topper → paczka':'paczka → box topper'),text:'Zmień',onclick:()=>{pmeta(p).type=ptype(p)==='topper'?'pack':'topper';saveD();renderD()}})}
function packBlock2(p,rows){
  const mm=D.meta[p]||{},s=rows.reduce((x,e)=>x+e.price,0),bal=s*rate()-pcost(p),ids=boxIds();
  const typ=typBtn(p);   // 2.13: „Zmień” (paczka ⇄ box topper) zamiast listy wyboru
  const cs=el('input',{class:'pcost',type:'text',inputmode:'decimal',value:String(pcost(p)),title:'koszt tej paczki (zł)'});
  cs.onchange=()=>{const v=parsePrice(cs.value),mt=pmeta(p);if(cs.value.trim()===''||v==null)delete mt.cost;else mt.cost=v;saveD();renderD()};
  const sel=el('select',{title:'Przenieś do innego boxu'},...ids.map((id,i)=>el('option',{value:id,text:boxName(id,i)})),el('option',{value:'',text:'bez boxu'}));sel.value=boxOf(p)||'';
  sel.onchange=()=>{pushUndo('przeniesienie paczki');const m=pmeta(p);if(sel.value)m.box=sel.value;else delete m.box;saveD();renderD()};
  return el('div',{class:'grp','data-pack':p},el('h3',{class:'ph1'},el('span',{class:'pt',text:plabel(p)}),el('span',{class:'phr'},el('span',{class:'pk'},el('span',{class:'tl',text:'koszt'}),cs,el('span',{class:'tl',text:'zł'})),typ)),
    el('div',{class:'ph2'},el('span',{class:'tl',text:rows.length+' kart'}),sel,el('span',{class:'sp'}),el('span',{class:'psum'},money(s),el('span',{class:bal>=0?'pos':'neg',text:' ('+(bal>=0?'+':'')+bal.toFixed(2)+' zł)'})),
      el('button',{class:'mini',type:'button',text:'+ dodaj do tej paczki',onclick:()=>{$('dpack').value=p;updPackHint();dcard.focus();smoothTo(0)}}),
      IS_OWNER?el('button',{class:'mini',type:'button',text:genOpen[p]?'▲ Licznik':'⚙ Wygeneruj licznik',onclick:()=>{genOpen[p]=!genOpen[p];renderD()}}):null),
    genPanel(p),rows.length?rows.map(entryRow):el('div',{class:'empty',text:'Pusta - dodaj tu karty (przycisk „+ dodaj do tej paczki”).'}));
}
function boxBlock(b,byPack,idx){
  const bx=bxs()[b],packs=packsOfBox(b);
  const ib=el('button',{class:'boxicon',type:'button',title:'Dodaj lub zmień ikonkę setu'});if(bx.icon){const im=new Image();im.src=bx.icon;ib.append(im)}else ib.textContent='🖼';
  const fi=el('input',{type:'file',accept:'image/*'});fi.hidden=true;ib.onclick=()=>fi.click();
  fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;try{bx.icon=await iconFromBlob(f,64);saveD();renderD()}catch(e){dMsg('Nie udało się wczytać obrazu.',true)}};
  const nm=el('input',{class:'pname',type:'text',placeholder:'np. Welcome to Night City - Retail',value:bx.name||''});nm.onchange=()=>{bx.name=nm.value.trim();saveD();renderD()};
  let sum=0,cost=0,n=0;packs.forEach(p=>{const r=byPack[p]||[];n+=r.length;sum+=r.reduce((t,e)=>t+e.price,0);cost+=pcost(p)});const bal=sum*rate()-cost;
  const head=el('div',{class:'boxh'},bxTgBtn(b),ib,nm,el('span',{class:'tl',text:n+' kart · '+money(sum)+' · koszt '+cost.toFixed(0)+' zł'}),el('b',{class:bal>=0?'pos':'neg',text:(bal>=0?'+':'')+bal.toFixed(2)+' zł'}),fi);
  const bar=el('div',{class:'ph2 boxbar'},el('button',{class:'mini',type:'button',text:'+ box topper',onclick:()=>addPackTo(b,'topper')}),el('button',{class:'mini',type:'button',text:'+ paczka',onclick:()=>addPackTo(b,'pack')}),el('span',{class:'sp'}),
    el('button',{class:'mini',type:'button',text:'✕ usuń box',onclick:async()=>{if(await askConfirm('Usunąć box „'+boxName(b,idx)+'”? Paczki i karty zostają (jako „bez boxu”).','Usuń','Anuluj')){pushUndo('usunięcie boxu');packs.forEach(p=>{delete pmeta(p).box});delete bxs()[b];saveD();renderD()}}}));
  return el('div',{class:'boxg','data-box':b},head,el('div',{class:'boxcol'},bar,el('div',{class:'boxbody'},...packs.map(p=>packBlock2(p,byPack[p]||[])))));
}
function renderBoxes(out,list){
  ensureBoxes();const byPack={};list.forEach(e=>(byPack[e.pack]=byPack[e.pack]||[]).push(e));
  boxIds().forEach((b,i)=>out.append(boxBlock(b,byPack,i)));
  const loose=allPackIds().filter(p=>!boxOf(p));
  if(loose.length)out.append(el('div',{class:'boxg','data-box':'_loose'},el('div',{class:'boxh'},bxTgBtn('_loose'),el('b',{text:'Bez boxu'}),el('span',{class:'tl',text:'(przenieś paczki do boxu wyborem na ich nagłówku)'})),el('div',{class:'boxcol'},el('div',{class:'boxbody'},...loose.map(p=>packBlock2(p,byPack[p]||[]))))));
  out.append(el('div',{class:'ph2'},el('button',{class:'primary',type:'button',text:'➕ Nowy box',onclick:()=>{const id=String(uid());bxs()[id]={name:'',icon:null};BXUI.act=id;saveD();renderD();setTimeout(()=>{const g=bxG(id);g&&smoothEl(g)},50)}})));
  bxObserve(out);
}
