/* Przycisk „na górę” (prawy dolny róg): pokazuje się po przewinięciu strony, strzałka z ikony Uncommon. */
(()=>{
  const b=el('button',{type:'button',id:'totop',class:'totop',title:'Na górę strony','aria-label':'Przewiń na górę strony'});
  b.innerHTML='<svg viewBox="0 40 180.5 100" width="26" height="15" fill="currentColor" aria-hidden="true">'+RPATH.uncommon+'</svg>';
  // 2.12: na telefonie natywne płynne przewijanie (przerywa „rozpęd” palca, własna animacja potrafiła wtedy nie ruszyć) + dociągnięcie na koniec
  b.onclick=()=>{const touch=matchMedia('(hover:none)').matches;if(touch){try{scrollTo({top:0,behavior:'smooth'})}catch(e){scrollTo(0,0)}}else smoothTo(0);
    setTimeout(()=>{if((window.scrollY||0)>40)scrollTo(0,0);upd()},1100)};
  document.body.append(b);
  // widoczny tylko, gdy jest dokąd wrócić: strona przewinięta >300 px, da się ją przewijać i nie jest otwarte okno ani arkusz „Więcej”
  const upd=()=>{const d=document.documentElement,y=window.scrollY||d.scrollTop,can=d.scrollHeight>innerHeight+60,ov=!!document.querySelector('.artov')||document.body.classList.contains('msopen');
    b.classList.toggle('show',y>300&&can&&!ov)};
  window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);
  new MutationObserver(upd).observe(document.body,{childList:true,attributes:true,attributeFilter:['class']});upd();
  // 2.42: po zmianie zakładki zaczynamy od góry (wcześniej zostawało przewinięcie z poprzedniej)
  document.addEventListener('click',e=>{const t=e.isTrusted&&e.target.closest&&e.target.closest('.tabs .tab,.fnav button');if(t&&!t.classList.contains('stab'))setTimeout(()=>scrollTo({top:0,behavior:'instant'}),0)});
})();
