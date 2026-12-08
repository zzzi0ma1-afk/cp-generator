/* Przycisk „na górę” (prawy dolny róg): pokazuje się po przewinięciu strony, strzałka z ikony Uncommon. */
(()=>{
  const b=el('button',{type:'button',id:'totop',class:'totop',title:'Na górę strony','aria-label':'Przewiń na górę strony'});
  b.innerHTML='<svg viewBox="0 40 180.5 100" width="26" height="15" fill="currentColor" aria-hidden="true">'+RPATH.uncommon+'</svg>';
  b.onclick=()=>smoothTo(0);
  document.body.append(b);
  const upd=()=>b.classList.toggle('show',(window.scrollY||document.documentElement.scrollTop)>300);
  window.addEventListener('scroll',upd,{passive:true});upd();
})();
