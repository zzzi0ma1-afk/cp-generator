/* „Eksport wszystkiego” i „Import wszystkiego” (JSON ze wszystkimi danymi i ustawieniami). */
/* ======================= EKSPORT / IMPORT WSZYSTKIEGO ======================= */
const BK_SMALL=['cp_hl_best','cp_hl_day','cp_boxcalc','cp_recent'];   // 3.04: rekordy minigier, seria „Dzienne 10”, kalkulator boxa, ostatnio oglądane
const BK_KEYS=['cp_price_hist_cm_v1','cp_dane_v1','cp_settings_v1','cp_cards_extra','cp_art_custom_v1','cp_art_v1','cp_game_v1',...BK_SMALL];   // 2.61: + postępy Afterlife
$('exall').onclick=()=>{
  const keys={};
  for(const k of BK_KEYS){try{const v=localStorage.getItem(k);if(v!=null)keys[k]=JSON.parse(v)}catch(e){}}
  const n=(keys.cp_dane_v1&&keys.cp_dane_v1.entries||[]).length;
  const blob=new Blob([JSON.stringify({app:'cyberpunk-tcg-generator',v:1,exported:new Date().toISOString(),keys})],{type:'application/json'}),name='cyberpunk_tcg_kopia_'+stampName()+'.json',msg='Wyeksportowano kopię: '+n+' wpisów + ustawienia, talie, postępy Afterlife i własne obrazy.';
  // 2.40: na telefonie systemowe „Udostępnij” (zapis do Plików / Dysku) - pobieranie przez link w aplikacji na iPhonie często nic nie robi
  const touch=matchMedia('(hover:none)').matches;
  if(touch&&navigator.canShare&&typeof File==='function'){try{const file=new File([blob],name,{type:'application/json'});if(navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Kopia Cyberpunk TCG'}).then(()=>{dMsg(msg);askAlert(msg)}).catch(e=>{if(e&&e.name!=='AbortError'){download(blob,name);askAlert(msg+' Plik jest w Pobranych.')}});return}}catch(e){}}
  download(blob,name);dMsg(msg);if(touch)askAlert(msg+' Plik jest w Pobranych.');
};
// 2.40: obsługa pliku wydzielona, żeby arkusz „Więcej” na telefonie mógł podać plik z własnego pola (ukryte pole w schowanej zakładce nie otwiera wyboru pliku na iPhonie)
async function imAllFile(f){
  if(!f)return;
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
      for(const k of BK_SMALL)if(K[k]!==undefined&&localStorage.getItem(k)==null)localStorage.setItem(k,JSON.stringify(K[k]));   // 3.04: przy dołączaniu tylko brakujące
      {const fb=+(K.cp_hl_best||0);if(fb>+(localStorage.getItem('cp_hl_best')||0))localStorage.setItem('cp_hl_best',String(fb))}
      const seen=new Set(D.entries.map(x=>[x.pack,normS(x.name),x.price,x.ts].join('|')));
      for(const x of ents){const k=[x.pack,normS(x.name),x.price,x.ts].join('|');if(!seen.has(k)){D.entries.push(Object.assign({},x,{id:uid()}));seen.add(k)}}
      localStorage.setItem(LS,JSON.stringify(D));
      let cur=[];try{cur=JSON.parse(localStorage.getItem('cp_cards_extra')||'[]')}catch(e2){}
      const ks=new Set(cur.map(x=>normS(x.en||x.pl)));
      (K.cp_cards_extra||[]).forEach(x=>{const k=normS(x.en||x.pl);if(k&&!ks.has(k)){cur.push(x);ks.add(k)}});
      localStorage.setItem('cp_cards_extra',JSON.stringify(cur));
      localStorage.setItem(ACUS_KEY,JSON.stringify(Object.assign({},K.cp_art_custom_v1||{},artCustom)));
      localStorage.setItem(ART_KEY,JSON.stringify(Object.assign({},K.cp_art_v1||{},artCache)));
      try{if(K.cp_game_v1&&typeof gsScore==='function'&&gsScore(K.cp_game_v1)>gsScore(GSV))localStorage.setItem('cp_game_v1',JSON.stringify(K.cp_game_v1))}catch(e3){}   // 2.61: zostaje bardziej zaawansowany zapis gry
    }
    await askAlert('Zaimportowano kopię ('+ents.length+' wpisów w pliku). Strona zostanie odświeżona.');
    location.reload();
  }catch(err){askAlert('Import nie powiódł się: '+(err.message||err))}
}
$('imall').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';imAllFile(f)});
