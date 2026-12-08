/* Przycisk „na górę” (prawy dolny róg): pokazuje się po przewinięciu strony, strzałka z ikony Uncommon. */
(()=>{
  const b=el('button',{type:'button',id:'totop',class:'totop',title:'Na górę strony','aria-label':'Przewiń na górę strony'});
  b.innerHTML='<svg viewBox="0 40 180.5 100" width="26" height="15" fill="currentColor" aria-hidden="true">'+RPATH.uncommon+'</svg>';
  b.onclick=()=>{const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;window.scrollTo({top:0,behavior:calm?'auto':'smooth'})};
  document.body.append(b);
  const upd=()=>b.classList.toggle('show',(window.scrollY||document.documentElement.scrollTop)>300);
  window.addEventListener('scroll',upd,{passive:true});upd();
})();
