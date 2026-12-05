/* „Eksport wszystkiego” i „Import wszystkiego” (JSON ze wszystkimi danymi i ustawieniami). */
/* ======================= EKSPORT / IMPORT WSZYSTKIEGO ======================= */
const BK_KEYS=['cp_price_hist_v1','cp_dane_v1','cp_settings_v1','cp_cards_extra','cp_art_custom_v1','cp_art_v1'];
$('exall').onclick=()=>{
  const keys={};
  for(const k of BK_KEYS){try{const v=localStorage.getItem(k);if(v!=null)keys[k]=JSON.parse(v)}catch(e){}}
  const n=(keys.cp_dane_v1&&keys.cp_dane_v1.entries||[]).length;
  download(new Blob([JSON.stringify({app:'cyberpunk-tcg-generator',v:1,exported:new Date().toISOString(),keys})],{type:'application/json'}),'cyberpunk_tcg_kopia_'+new Date().toISOString().slice(0,10)+'.json');
  dMsg('Wyeksportowano kopię: '+n+' wpisów + ustawienia i własne obrazy.');
};
$('imall').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const j=JSON.parse(await f.text());
    if(!j||!j.keys){   // kopia samego spisu z zakładki DANE
      if(Array.isArray(j)||Array.isArray(j&&j.entries)){await importEntriesJson(j);askAlert('Wczytano kopię samego spisu kart (bez ustawień i obrazów).');return}
      throw new Error('To nie wygląda na kopię wyeksportowaną z tego generatora.');
    }
    const K=j.keys,ents=(K.cp_dane_v1&&K.cp_dane_v1.entries)||[];
    let replace=true;
    if(D.entries.length)replace=await askConfirm('W tej przeglądarce jest już '+D.entries.length+' wpisów w DANE, a w pliku '+ents.length+'.\n\nZastąp wszystko danymi z pliku (dane, ustawienia, obrazy) albo dołącz wpisy i obrazy z pliku do obecnych (ustawienia bez zmian)?','Zastąp wszystko','Dołącz');
    if(replace){
      for(const k of BK_KEYS)if(K[k]!==undefined)localStorage.setItem(k,JSON.stringify(K[k]));
    }else{
      const seen=new Set(D.entries.map(x=>[x.pack,normS(x.name),x.price,x.ts].join('|')));
      for(const x of ents){const k=[x.pack,normS(x.name),x.price,x.ts].join('|');if(!seen.has(k)){D.entries.push(Object.assign({},x,{id:uid()}));seen.add(k)}}
      localStorage.setItem(LS,JSON.stringify(D));
      let cur=[];try{cur=JSON.parse(localStorage.getItem('cp_cards_extra')||'[]')}catch(e2){}
      const ks=new Set(cur.map(x=>normS(x.en||x.pl)));
      (K.cp_cards_extra||[]).forEach(x=>{const k=normS(x.en||x.pl);if(k&&!ks.has(k)){cur.push(x);ks.add(k)}});
      localStorage.setItem('cp_cards_extra',JSON.stringify(cur));
      localStorage.setItem(ACUS_KEY,JSON.stringify(Object.assign({},K.cp_art_custom_v1||{},artCustom)));
      localStorage.setItem(ART_KEY,JSON.stringify(Object.assign({},K.cp_art_v1||{},artCache)));
    }
    await askAlert('Zaimportowano kopię ('+ents.length+' wpisów w pliku). Strona zostanie odświeżona.');
    location.reload();
  }catch(err){askAlert('Import nie powiódł się: '+(err.message||err))}
});
