/* Pole „Karta” w formularzu dodawania: podpowiedzi (acSearch/acRender/acPick) i podgląd (showPrev). */
// --- podpowiedzi
const dcard=$('dcard'),dac=$('dac');let acItems=[],acIdx=-1,selCard=null;
function acSearch(q){
  const toks=normS(q).split(' ').filter(Boolean);if(!toks.length)return[];
  const out=[];
  for(const c of DB){let ok=true,score=0;for(const t of toks){const i=c.s.indexOf(t);if(i<0){ok=false;break}score+=i===0?0:(c.s[i-1]===' '?1:3)}if(ok)out.push([score,c])}
  out.sort((a,b)=>a[0]-b[0]||a[1].name.localeCompare(b[1].name));return out.slice(0,8).map(x=>x[1]);
}
function showPrev(c,doFetch){
  const p=$('dprev');p.textContent='';prevCard=c||null;
  if(!c){p.append(el('div',{class:'th'},el('span',{class:'ph',text:'?'})),el('div',{class:'tl',text:'podgląd karty'}));return}
  p.append(thumb(c,{edit:true,fetch:!!doFetch}),el('div',{class:'tl',text:'kliknij obraz, aby zmienić okładkę'}),el('div',{text:c.name}),c.pl?el('div',{class:'tl',text:c.pl}):null,
    el('div',{class:'tl',text:(c.type?TYPE_PL[c.type]:'własna karta')+(c.cost!=null?' · '+c.cost+' €$':'')}),
    c.slug?el('a',{href:'https://ripperdeck.gg/cards/'+c.slug,target:'_blank',rel:'noopener',text:'ripperdeck.gg ↗'}):null);
}
function acRender(){
  dac.textContent='';
  if(!acItems.length){dac.style.display='none';return}
  acItems.forEach((c,i)=>{
    const it=el('div',{class:'it'+(i===acIdx?' on':'')},thumb(c,{fetch:false}),el('div',null,c.name,el('small',{text:[c.pl,c.type?TYPE_PL[c.type]:'własna'].filter(Boolean).join(' · ')})));
    it.onmousedown=e=>{e.preventDefault();acPick(c)};
    it.onmouseenter=()=>showPrev(c);
    dac.append(it);
  });
  dac.style.display='block';
}
function acPick(c){selCard=c;dcard.value=c.name;acItems=[];acIdx=-1;acRender();showPrev(c,true);$('dprice').focus();suggestPrice(c)}
dcard.addEventListener('input',()=>{selCard=null;psugClear();acItems=acSearch(dcard.value);acIdx=-1;acRender();showPrev(acItems[0]||null)});
dcard.addEventListener('focus',()=>{if(dcard.value){acItems=acSearch(dcard.value);acRender()}});
dcard.addEventListener('blur',()=>{setTimeout(()=>{acItems=[];acRender()},120)});
dcard.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'&&acItems.length){e.preventDefault();acIdx=Math.min(acItems.length-1,acIdx+1);acRender();showPrev(acItems[acIdx])}
  else if(e.key==='ArrowUp'&&acItems.length){e.preventDefault();acIdx=Math.max(0,acIdx-1);acRender();showPrev(acItems[acIdx])}
  else if(e.key==='Enter'){e.preventDefault();if(acItems.length)acPick(acItems[Math.max(0,acIdx)]);else $('dprice').focus()}
  else if(e.key==='Escape'){acItems=[];acRender()}
});
$('dprice').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addEntry()}});
$('dpack').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dcard.focus()}});
