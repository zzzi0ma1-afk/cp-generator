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
const newPackId=()=>Math.max(0,...allPackIds())+1;
function packOrd(p){const b=boxOf(p);if(!b)return p;const t=ptype(p),i=packsOfBox(b).filter(x=>ptype(x)===t).indexOf(p);return i<0?p:i+1}
const boxName=(b,i)=>bxs()[b].name||('Box '+(i+1));
function updPackHint(){const p=+$('dpack').value,h=$('dpackhint');if(!h)return;const b=p?boxOf(p):null;h.textContent=p?' → '+plabel(p)+(b?' · '+boxName(b,Object.keys(bxs()).indexOf(b)):'')+(()=>{const E=D.entries.filter(e=>e.pack===p);if(!E.length)return '';const v=E.reduce((s,e)=>s+e.price,0),bal=v*rate()-pcost(p);return ' · '+E.length+' '+(E.length===1?'karta':E.length%10>=2&&E.length%10<=4&&(E.length%100<12||E.length%100>14)?'karty':'kart')+', '+money(v)+' ('+(bal>=0?'+':'−')+Math.abs(bal).toFixed(2)+' zł)'})():''}
$('dpack').addEventListener('input',updPackHint);
async function iconFromBlob(blob,size){const bm=await createImageBitmap(blob),c=document.createElement('canvas');c.width=c.height=size;const k=Math.max(size/bm.width,size/bm.height),w=bm.width*k,h=bm.height*k;c.getContext('2d').drawImage(bm,(size-w)/2,(size-h)/2,w,h);let u=c.toDataURL('image/webp',.85);if(!u.startsWith('data:image/webp'))u=c.toDataURL('image/png');return u}
function ensureBoxes(){const B=bxs();if(!Object.keys(B).length){const ids=allPackIds();if(ids.length){const id=String(uid());B[id]={name:'',icon:null};ids.forEach(p=>{pmeta(p).box=id});saveD()}}}
function addPackTo(b,type){const np=newPackId(),m=pmeta(np);m.box=b;m.type=type;saveD();$('dpack').value=np;renderD()}
function typBtn(p){return el('button',{type:'button',class:'mini pchg',title:'Zmień rodzaj: '+(ptype(p)==='topper'?'box topper → paczka':'paczka → box topper'),text:'Zmień',onclick:()=>{pmeta(p).type=ptype(p)==='topper'?'pack':'topper';saveD();renderD()}})}
function packBlock2(p,rows){
  const mm=D.meta[p]||{},s=rows.reduce((x,e)=>x+e.price,0),bal=s*rate()-pcost(p),ids=Object.keys(bxs());
  const typ=typBtn(p);   // 2.13: „Zmień” (paczka ⇄ box topper) zamiast listy wyboru
  const cs=el('input',{class:'pcost',type:'text',inputmode:'decimal',value:String(pcost(p)),title:'koszt tej paczki (zł)'});
  cs.onchange=()=>{const v=parsePrice(cs.value),mt=pmeta(p);if(cs.value.trim()===''||v==null)delete mt.cost;else mt.cost=v;saveD();renderD()};
  const sel=el('select',{title:'Przenieś do innego boxu'},...ids.map((id,i)=>el('option',{value:id,text:boxName(id,i)})),el('option',{value:'',text:'bez boxu'}));sel.value=boxOf(p)||'';
  sel.onchange=()=>{pushUndo('przeniesienie paczki');const m=pmeta(p);if(sel.value)m.box=sel.value;else delete m.box;saveD();renderD()};
  return el('div',{class:'grp','data-pack':p},el('h3',{class:'ph1'},el('span',{class:'pt',text:plabel(p)}),el('span',{class:'phr'},el('span',{class:'pk'},el('span',{class:'tl',text:'koszt'}),cs,el('span',{class:'tl',text:'zł'})),typ)),
    el('div',{class:'ph2'},el('span',{class:'tl',text:rows.length+' kart'}),sel,el('span',{class:'sp'}),el('span',{class:'psum'},money(s),el('span',{class:bal>=0?'pos':'neg',text:' ('+(bal>=0?'+':'')+bal.toFixed(2)+' zł)'})),
      el('button',{class:'mini',type:'button',text:'+ dodaj do tej paczki',onclick:()=>{$('dpack').value=p;updPackHint();dcard.focus();smoothTo(0)}}),
      IS_OWNER?el('button',{class:'mini',type:'button',text:genOpen[p]?'▲ Licznik':'⚙ Wygeneruj licznik',onclick:()=>{genOpen[p]=!genOpen[p];renderD()}}):null),
    genPanel(p),rows.length?rows.map(entryRow):el('div',{class:'empty',text:'Pusta — dodaj tu karty (przycisk „+ dodaj do tej paczki”).'}));
}
function boxBlock(b,byPack,idx){
  const bx=bxs()[b],packs=packsOfBox(b);
  const ib=el('button',{class:'boxicon',type:'button',title:'Dodaj lub zmień ikonkę setu'});if(bx.icon){const im=new Image();im.src=bx.icon;ib.append(im)}else ib.textContent='🖼';
  const fi=el('input',{type:'file',accept:'image/*'});fi.hidden=true;ib.onclick=()=>fi.click();
  fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;try{bx.icon=await iconFromBlob(f,64);saveD();renderD()}catch(e){dMsg('Nie udało się wczytać obrazu.',true)}};
  const nm=el('input',{class:'pname',type:'text',placeholder:'nazwa setu, np. Welcome to Night City - Retail',value:bx.name||''});nm.onchange=()=>{bx.name=nm.value.trim();saveD();renderD()};
  let sum=0,cost=0,n=0;packs.forEach(p=>{const r=byPack[p]||[];n+=r.length;sum+=r.reduce((t,e)=>t+e.price,0);cost+=pcost(p)});const bal=sum*rate()-cost;
  const head=el('div',{class:'boxh'},ib,nm,el('span',{class:'tl',text:n+' kart · '+money(sum)+' · koszt '+cost.toFixed(0)+' zł'}),el('b',{class:bal>=0?'pos':'neg',text:(bal>=0?'+':'')+bal.toFixed(2)+' zł'}),fi);
  const bar=el('div',{class:'ph2 boxbar'},el('button',{class:'mini',type:'button',text:'+ box topper',onclick:()=>addPackTo(b,'topper')}),el('button',{class:'mini',type:'button',text:'+ paczka',onclick:()=>addPackTo(b,'pack')}),el('span',{class:'sp'}),
    el('button',{class:'mini',type:'button',text:'✕ usuń box',onclick:async()=>{if(await askConfirm('Usunąć box „'+boxName(b,idx)+'”? Paczki i karty zostają (jako „bez boxu”).','Usuń','Anuluj')){pushUndo('usunięcie boxu');packs.forEach(p=>{delete pmeta(p).box});delete bxs()[b];saveD();renderD()}}}));
  return el('div',{class:'boxg'},head,bar,el('div',{class:'boxbody'},...packs.map(p=>packBlock2(p,byPack[p]||[]))));
}
function renderBoxes(out,list){
  ensureBoxes();const byPack={};list.forEach(e=>(byPack[e.pack]=byPack[e.pack]||[]).push(e));
  Object.keys(bxs()).forEach((b,i)=>out.append(boxBlock(b,byPack,i)));
  const loose=allPackIds().filter(p=>!boxOf(p));
  if(loose.length)out.append(el('div',{class:'boxg'},el('div',{class:'boxh'},el('b',{text:'Bez boxu'}),el('span',{class:'tl',text:'(przenieś paczki do boxu wyborem na ich nagłówku)'})),el('div',{class:'boxbody'},...loose.map(p=>packBlock2(p,byPack[p]||[])))));
  out.append(el('div',{class:'ph2'},el('button',{class:'primary',type:'button',text:'➕ Nowy box',onclick:()=>{bxs()[String(uid())]={name:'',icon:null};saveD();renderD()}})));
}
