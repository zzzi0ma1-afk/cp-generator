/* Przeciąganie wpisów uchwytem ⠿ (zmiana kolejności w obrębie paczki), mysz i dotyk. */
// --- przeciąganie wpisów (zmiana kolejności / przeniesienie do innej paczki), działa myszą i dotykiem
const dragOK=()=>(dview==='packs'||dview==='boxes')&&!$('dfilter').value.trim();
const dragHandle=()=>dragOK()?el('span',{class:'dh',text:'⠿',title:'Przeciągnij: zmiana kolejności w tej paczce (do innej paczki: przyciski − i +)'}):null;
let drag=null;
function dragEnd(apply){
  if(!drag)return;const d=drag;drag=null;d.line.remove();d.row.classList.remove('dragging');
  if(apply&&d.tgt){pushUndo('zmiana kolejności');
    const e=D.entries.find(x=>x.id===d.id);D.entries.splice(D.entries.indexOf(e),1);
    if(d.tgt.id!=null){const t=D.entries.find(x=>x.id===d.tgt.id);e.pack=t.pack;const i=D.entries.indexOf(t);D.entries.splice(d.tgt.after?i+1:i,0,e)}
    else{e.pack=d.tgt.pack;let last=-1;D.entries.forEach((x,i)=>{if(x.pack===e.pack)last=i});D.entries.splice(last+1,0,e)}
    saveD();
  }
  renderD();
}
$('dlist').addEventListener('pointerdown',ev=>{
  const h=ev.target.closest&&ev.target.closest('.dh');if(!h)return;const row=h.closest('.row');if(!row)return;
  ev.preventDefault();drag={id:+row.dataset.id,row,pack:+row.closest('.grp').dataset.pack,line:el('div',{class:'dline'}),tgt:null};row.classList.add('dragging');document.body.append(drag.line);
  try{h.setPointerCapture(ev.pointerId)}catch(e){}
});
window.addEventListener('pointermove',ev=>{
  if(!drag)return;
  if(ev.clientY<80)window.scrollBy(0,-14);else if(ev.clientY>innerHeight-80)window.scrollBy(0,14);
  const t=document.elementFromPoint(ev.clientX,ev.clientY),r=t&&t.closest&&t.closest('#dlist .row,#dlist .grp'),L=drag.line.style;
  drag.tgt=null;L.display='none';if(!r)return;const gp=r.closest('.grp');if(!gp||+gp.dataset.pack!==drag.pack)return;
  const bb=r.getBoundingClientRect();
  if(r.classList.contains('row')){const id=+r.dataset.id;if(id===drag.id)return;const after=ev.clientY>bb.top+bb.height/2;drag.tgt={id,after};L.top=(after?bb.bottom:bb.top)-1+'px'}
  else{drag.tgt={pack:+r.dataset.pack};L.top=bb.bottom-1+'px'}
  L.display='block';L.left=bb.left+'px';L.width=bb.width+'px';
});
window.addEventListener('pointerup',()=>dragEnd(true));window.addEventListener('pointercancel',()=>dragEnd(false));
