/* START: pierwsze wczytanie danych, przywrócenie ustawień, uruchomienie pętli, cloudBoot(), window.__ready. Ładowany ostatni. */
/* ======================= START ======================= */
// pierwsze wczytanie i narysowanie danych (wcześniej było w 32-data-backup.js; tu mamy pewność, że wszystkie pliki są już załadowane)
loadD();buildDB();$('dpack').value=D.lastPack||1;showPrev(null);renderD();
(async()=>{
  try{await Promise.all([document.fonts.load('700 100px Rajdhani'),document.fonts.load('600 24px Rajdhani'),document.fonts.load('500 17px Rajdhani')])}catch(e){}
  restoreSettings();
  readCounter();readIntro();readV2();readIcon();readPack();sizeLabels(scenes.pack);sizeLabels(scenes.counter);sizeLabels(scenes.intro);sizeLabels(scenes.v2);sizeLabels(scenes.icons);
  last=performance.now();requestAnimationFrame(loop);
  {let go=new URLSearchParams(location.search).get('u')?'public':SETT.tab;if((!go||OWN_TABS.includes(go))&&!IS_OWNER)go='data';   // 2.12: TikTok tylko dla właściciela   // ?u=… = link do profilu publicznego (1.54)
   if(go){const tb=document.querySelector('.tab[data-tab="'+go+'"]');if(tb&&!tb.classList.contains('on'))tb.click()}}
  {const cs=new URLSearchParams(location.search).get('c');   // ?c=slug = link do karty (1.91): otwiera jej szczegóły
   if(cs&&typeof bySlug!=='undefined'&&bySlug[cs])setTimeout(()=>{try{colOpen(bySlug[cs])}catch(e){}},400)}
  cloudBoot();
  window.__ready=true;
})();
