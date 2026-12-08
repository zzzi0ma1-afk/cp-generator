/* RARITY: ikony SVG, mapa slug→rarity (RAR), ściągawka po najechaniu (rarShow), rarEl(). */
// --- rarity: ikonki i ściągawka po najechaniu
const RARS=[['nova','nova rare'],['iconic','iconic rare'],['secret','secret rare'],['epic','epic rare'],['rare','rare'],['uncommon','uncommon'],['common','common']];

const RPATH={nova:'<path d="M157.4 176.4 L114.1 176.4 L71.1 219.4 L114.4 219.4Z M219.4 157.4 L157.4 219.4 L219.4 219.4Z M49.4 154.6 L6.4 197.6 L6.4 219.4 L28.1 219.4 L71.1 176.4 L49.4 176.4Z M90.1 90.1 L90.1 135.6 L135.6 135.6 L135.6 90.1Z M219.4 71.1 L176.4 114.1 L176.4 157.4 L219.4 114.4Z M49.4 68.4 L6.4 111.4 L6.4 154.6 L49.4 111.6Z M219.4 6.4 L197.6 6.4 L154.6 49.4 L176.4 49.4 L176.4 71.1 L219.4 28.1Z M154.6 6.4 L111.4 6.4 L68.4 49.4 L111.6 49.4Z M68.4 6.4 L6.4 6.4 L6.4 68.4Z"/>',
  iconic:'<path d="M64.4 145.6 L107.7 190.5 L107.7 229.7 L132.1 254.2 L156.5 229.7 L156.5 190.5 L199.9 146.4 L199.9 145.6 L173.6 145.6 L132.1 187.1 L90.6 145.6Z M7.5 145.4 L82.7 221.5 L82.7 193.9 L34.2 145.4Z M256.7 145.4 L230.0 145.4 L181.5 193.9 L181.5 221.5Z M132.1 109.9 L109.9 132.1 L132.1 154.3 L154.3 132.1Z M181.5 42.7 L181.5 70.4 L230.0 118.9 L256.7 118.9 L256.7 118.0Z M82.7 42.7 L7.5 118.9 L34.2 118.9 L82.7 70.4Z M64.4 117.8 L64.4 118.6 L90.6 118.6 L132.1 77.1 L173.6 118.6 L199.9 118.6 L156.5 73.7 L156.5 34.5 L132.1 10.0 L107.7 34.5 L107.7 73.7Z"/>',
  secret:'<path d="M76.8 159.0 L146.2 228.4 L215.7 159.0 L187.7 159.0 L146.2 200.5 L104.7 159.0Z M146.2 124.0 L124.0 146.2 L146.2 168.4 L168.4 146.2Z M76.8 133.5 L104.7 133.5 L146.2 92.0 L187.7 133.5 L215.7 133.5 L146.2 64.0Z M195.7 57.8 L195.7 85.8 L256.2 146.2 L195.7 206.7 L195.7 234.7 L284.2 146.2Z M96.7 57.8 L8.3 146.2 L96.7 234.7 L96.7 206.7 L36.3 146.2 L96.7 85.8Z"/>',
  epic:'<path d="M17.5 100.2 L87.7 170.5 L158.0 100.2 L129.7 100.2 L87.7 142.2 L45.7 100.2Z M87.7 65.3 L65.3 87.7 L87.7 110.2 L110.2 87.7Z M17.5 75.2 L45.7 75.2 L87.7 33.2 L129.7 75.2 L158.0 75.2 L87.7 5.0Z"/>',
  rare:'<path d="M21.4 122.3 L106.9 207.8 L192.4 122.3 L158.1 122.3 L106.9 173.4 L55.8 122.3Z M21.4 91.6 L55.8 91.6 L106.9 40.4 L158.1 91.6 L192.4 91.6 L106.9 6.1Z"/>',
  uncommon:'<path d="M5.1 132.8 L39.5 132.8 L90.2 82.0 L141.0 132.8 L175.4 132.8 L90.2 47.7Z"/>',
  common:'<path d="M5.1 47.7 L90.2 132.8 L175.4 47.7 L140.7 47.7 L90.2 98.2 L39.7 47.7Z"/>'};
// każda ikona ma własny viewBox (zostały wyeksportowane w różnych rozmiarach)
const RVB={nova:'0 0 225.8 225.8',iconic:'0 0 264.2 264.2',secret:'0 0 292.4 292.4',epic:'0 0 175.4 175.4',rare:'0 0 213.9 213.9',uncommon:'0 0 180.5 180.5',common:'0 0 180.5 180.5'};

function rarKey(t){t=String(t||'').toLowerCase();if(t.includes('nova'))return'nova';if(t.includes('iconic'))return'iconic';if(t.includes('secret'))return'secret';if(t.includes('epic'))return'epic';if(t.includes('uncommon'))return'uncommon';if(t.includes('rare'))return'rare';if(t.includes('common'))return'common';return null}
let RAR={};try{RAR=JSON.parse(localStorage.getItem('cp_rar_v1')||'{}')||{}}catch(e){}
function setRar(slug,k){if(RAR[slug]!==k){RAR[slug]=k;try{localStorage.setItem('cp_rar_v1',JSON.stringify(RAR))}catch(e){}}}
function rarIcon(k,noTip){const s=el('span',{class:'rar r-'+k});s.innerHTML='<svg viewBox="'+(RVB[k]||'0 0 24 24')+'" fill="currentColor">'+RPATH[k]+'</svg>';
  if(!noTip&&RPATH[k]){s.addEventListener('mouseenter',()=>rarShow(s,k));s.addEventListener('mouseleave',rarHide)}   // ściągawka (to samo opóźnienie co w „Dodaj karty”) wszędzie, gdzie jest ikonka rarity
  return s}
let rtTimer=null,rtTip=null;
function rarHide(){clearTimeout(rtTimer);if(rtTip){rtTip.remove();rtTip=null}}
function rarShow(anchor,key,instant){
  rarHide();
  rtTimer=setTimeout(()=>{
    const tip=el('div',{class:'rartip'}),lines=[];
    tip.append(el('div',{class:'ln show',text:'rarity/'}));
    RARS.forEach(([k,label],i)=>{const ln=el('div',{class:'ln'+(k===key?' cur':'')},el('span',{text:i<RARS.length-1?'├──':'└──'}),rarIcon(k,true),el('span',{text:label}));tip.append(ln);lines.push(ln)});
    document.body.append(tip);rtTip=tip;
    const r=anchor.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';tip.style.top=(r.bottom+8+h>innerHeight?Math.max(8,r.top-h-8):r.bottom+8)+'px';
    lines.forEach((ln,i)=>setTimeout(()=>ln.classList.add('show'),380+i*70));
  },instant?0:550);
}
function rarEl(e){
  const k=e.rar||RAR[e.slug];if(!k||!RPATH[k])return null;
  const a=rarIcon(k);a.addEventListener('click',ev=>{ev.stopPropagation();rarShow(a,k,true)});return a;
}
window.addEventListener('scroll',rarHide,{passive:true});document.addEventListener('click',rarHide);
$('goc1').onclick=()=>document.querySelector('.tab[data-tab="counter"]').click();$('gov2').onclick=()=>document.querySelector('.tab[data-tab="v2"]').click();
