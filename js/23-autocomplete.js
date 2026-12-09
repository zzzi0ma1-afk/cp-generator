/* Pole „Karta” w formularzu dodawania: podpowiedzi (acSearch/acRender/acPick) i podgląd (showPrev). */
// --- podpowiedzi
const dcard=$('dcard'),dac=$('dac');let acItems=[],acIdx=-1,selCard=null;
// 1.46: wpisanie numeru karty (#040, #β149 / #b149, 149) szuka po numerach wydań — z cen ripperdeck (rdMk), obrazków wydań (PA) i indeksu NUM
let acNumWant=null,acHint={};
const numNorm=s=>String(s||'').trim().toLowerCase().replace(/^#/,'').replace(/^b(?=\d)/,'β');
const numEq=(a,b)=>numNorm(a)===numNorm(b);
function acNumSearch(q){
  const n=numNorm(q);if(!n)return[];const hits=[],seen={};
  const add=(slug,num,set,exact)=>{const c=bySlug[slug];if(!c)return;const pr=/^Welcome to Night City — Retail$/.test(set)?0:/^Welcome to Night City/.test(set)?1:2,sc=exact*3-pr,k=slug;if(seen[k]&&seen[k].sc>=sc)return;seen[k]={sc,h:(set?String(set).replace(/^Welcome to Night City — /,''):'')+' #'+num};hits.push([sc,c])};   // wynik: dokładny numer > końcówka, Retail > Beta > inne zestawy
  const chk=(slug,num,set)=>{const m=numNorm(num);if(m===n)add(slug,num,set,2);else if(m.replace(/^[^\d]*/,'')===n.replace(/^[^\d]*/,'')&&/\d/.test(n))add(slug,num,set,1)};
  try{const R=rdMk();for(const[slug,v]of Object.entries(R))(v.l||[]).forEach(x=>chk(slug,x[1],x[0]))}catch(e){}
  for(const[slug,m]of Object.entries(PA))for(const k of Object.keys(m)){const i=k.indexOf('|');chk(slug,k.slice(0,i),k.slice(i+1))}
  for(const[k,slug]of Object.entries(NUM))chk(slug,k,'Welcome to Night City — Retail');
  const best={};hits.forEach(([ex,c])=>{if(!best[c.slug]||best[c.slug]<ex)best[c.slug]=ex});
  acHint={};const out=Object.keys(best).sort((a,b)=>best[b]-best[a]||bySlug[a].name.localeCompare(bySlug[b].name)).slice(0,8);
  out.forEach(s=>acHint[s]=seen[s].h);return out.map(s=>bySlug[s]);
}
function acSearch(q){
  acHint={};if(/^\s*#/.test(q)||/^\s*[bβ]?\d{2,3}\s*$/i.test(q)){const r=acNumSearch(q);if(r.length||/^\s*#/.test(q))return r}
  const toks=normS(q).split(' ').filter(Boolean);if(!toks.length)return[];
  const out=[];
  for(const c of DB){let ok=true,score=0;for(const t of toks){const i=c.s.indexOf(t);if(i<0){ok=false;break}score+=i===0?0:(c.s[i-1]===' '?1:3)}if(ok)out.push([score,c])}
  out.sort((a,b)=>a[0]-b[0]||a[1].name.localeCompare(b[1].name));return out.slice(0,8).map(x=>x[1]);
}
function showPrev(c,doFetch,ps){   // ps = wybrane wydanie (numer|zestaw) → okładka tego wydania (od 1.46)
  const p=$('dprev');p.textContent='';prevCard=c||null;p.classList.toggle('pvempty',!c);
  if(!c){p.append(el('div',{class:'th'},el('span',{class:'ph',text:'?'})),el('div',{class:'tl',text:'podgląd karty'}));return}
  p.append(thumb(c,{edit:true,fetch:!!doFetch,ps}),el('div',{class:'tl',text:'kliknij obraz, aby zmienić okładkę'}),el('div',{text:c.name}),c.pl?el('div',{class:'tl',text:c.pl}):'',
    el('div',{class:'tl',text:(c.type?TYPE_PL[c.type]:'własna karta')+(c.cost!=null?' · '+c.cost+' €$':'')}),
    c.slug?el('a',{href:'https://ripperdeck.gg/cards/'+c.slug,target:'_blank',rel:'noopener',text:'ripperdeck.gg ↗'}):null);
}
function acRender(){
  dac.textContent='';
  if(!acItems.length){dac.style.display='none';return}
  acItems.forEach((c,i)=>{
    const it=el('div',{class:'it'+(i===acIdx?' on':'')},thumb(c,{fetch:false}),el('div',null,c.name,el('small',{text:[acHint[c.slug],c.pl,c.type?TYPE_PL[c.type]:'własna',(()=>{try{const p=typeof colMinPrice==='function'&&colMinPrice(c);return p!=null&&p!==false?'od '+money(p):''}catch(e){return ''}})()].filter(Boolean).join(' · ')})));
    it.onmousedown=e=>{e.preventDefault();acPick(c)};
    it.onmouseenter=()=>showPrev(c);
    dac.append(it);
  });
  dac.style.display='block';
}
function acPick(c){acNumWant=/^\s*#|^\s*[bβ]?\d{2,3}\s*$/i.test(dcard.value)?dcard.value:null;selCard=c;dcard.value=c.name;acItems=[];acIdx=-1;acRender();showPrev(c,true);$('dprice').focus();suggestPrice(c)}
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
