/* RARITY: ikony SVG, mapa slug→rarity (RAR), ściągawka po najechaniu (rarShow), rarEl(). */
// --- rarity: ikonki i ściągawka po najechaniu
const RARS=[['nova','nova rare'],['iconic','iconic rare'],['secret','secret rare'],['epic','epic rare'],['rare','rare'],['uncommon','uncommon'],['common','common']];
const RPATH={nova:'<path d="M12 1l2.4 6.6L21 5l-3 6.2L23 12l-5 .8 3 6.2-6.6-2.6L12 23l-2.4-6.6L3 19l3-6.2L1 12l5-.8L3 5l6.6 2.6z"/>',
  iconic:'<path d="M12 2l3 7h7l-5.6 4.4L18.5 21 12 16.8 5.5 21l2.1-7.6L2 9h7z"/>',
  secret:'<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><circle cx="12" cy="10" r="2.6" fill="#0a0204"/><rect x="11" y="11" width="2" height="6" fill="#0a0204"/>',
  epic:'<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/>',rare:'<path d="M12 2l9 10-9 10-9-10z"/>',
  uncommon:'<path d="M3 9l9-6 9 6-2 2-7-4.6L5 11zM3 17l9-6 9 6-2 2-7-4.6L5 19z"/>',common:'<path d="M6 6h12v12H6z"/>'};
function rarKey(t){t=String(t||'').toLowerCase();if(t.includes('nova'))return'nova';if(t.includes('iconic'))return'iconic';if(t.includes('secret'))return'secret';if(t.includes('epic'))return'epic';if(t.includes('uncommon'))return'uncommon';if(t.includes('rare'))return'rare';if(t.includes('common'))return'common';return null}
let RAR={};try{RAR=JSON.parse(localStorage.getItem('cp_rar_v1')||'{}')||{}}catch(e){}
function setRar(slug,k){if(RAR[slug]!==k){RAR[slug]=k;try{localStorage.setItem('cp_rar_v1',JSON.stringify(RAR))}catch(e){}}}
function rarIcon(k){const s=el('span',{class:'rar r-'+k});s.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor">'+RPATH[k]+'</svg>';return s}
let rtTimer=null,rtTip=null;
function rarHide(){clearTimeout(rtTimer);if(rtTip){rtTip.remove();rtTip=null}}
function rarShow(anchor,key,instant){
  rarHide();
  rtTimer=setTimeout(()=>{
    const tip=el('div',{class:'rartip'}),lines=[];
    tip.append(el('div',{class:'ln show',text:'rarity/'}));
    RARS.forEach(([k,label],i)=>{const ln=el('div',{class:'ln'+(k===key?' cur':'')},el('span',{text:i<RARS.length-1?'├──':'└──'}),rarIcon(k),el('span',{text:label}));tip.append(ln);lines.push(ln)});
    document.body.append(tip);rtTip=tip;
    const r=anchor.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';tip.style.top=(r.bottom+8+h>innerHeight?Math.max(8,r.top-h-8):r.bottom+8)+'px';
    lines.forEach((ln,i)=>setTimeout(()=>ln.classList.add('show'),380+i*70));
  },instant?0:550);
}
function rarEl(e){
  const k=e.rar||RAR[e.slug];if(!k||!RPATH[k])return null;
  const a=rarIcon(k);a.addEventListener('mouseenter',()=>rarShow(a,k));a.addEventListener('mouseleave',rarHide);a.addEventListener('click',ev=>{ev.stopPropagation();rarShow(a,k,true)});return a;
}
window.addEventListener('scroll',rarHide,{passive:true});document.addEventListener('click',rarHide);
$('goc1').onclick=()=>document.querySelector('.tab[data-tab="counter"]').click();$('gov2').onclick=()=>document.querySelector('.tab[data-tab="v2"]').click();
