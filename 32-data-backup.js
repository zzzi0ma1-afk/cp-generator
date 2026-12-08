/* Eksport/import samego spisu kart (JSON/CSV), import listy kart, czyszczenie. */
// --- kopia / eksport / import
const csvCell=s=>'"'+String(s).replace(/"/g,'""')+'"';
$('dexj').onclick=()=>download(new Blob([JSON.stringify({app:'cyberpunk-tcg-dane',v:1,exported:new Date().toISOString(),entries:D.entries},null,1)],{type:'application/json'}),'cyberpunk_tcg_dane_'+stampName()+'.json');
$('dexc').onclick=()=>{const rows=[['Paczka','Karta','Cena (€)','Data']].concat(D.entries.slice().sort((a,b)=>a.pack-b.pack||a.id-b.id).map(e=>[e.pack,e.name,e.price.toFixed(2).replace('.',','),new Date(e.ts||Date.now()).toLocaleDateString('pl-PL')]));
  download(new Blob(['\ufeff'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'cyberpunk_tcg_dane_'+stampName()+'.csv')};
async function importEntriesJson(j){
    const arr=Array.isArray(j)?j:j.entries;if(!Array.isArray(arr))throw new Error('To nie wygląda na kopię spisu.');
    const clean=arr.map(x=>({pack:Math.max(1,parseInt(x.pack,10)||1),name:String(x.name||x.card||'').trim(),slug:x.slug||null,ps:x.ps||null,rar:x.rar||null,...(parsePrice(x.p0)!=null?{p0:parsePrice(x.p0)}:{}),price:parsePrice(x.price)??0,ts:x.ts||Date.now()})).filter(x=>x.name);
    const replace=D.entries.length?await askConfirm('Wczytać '+clean.length+' wpisów.\nZastąp obecny spis albo dołącz do obecnego?','Zastąp','Dołącz'):true;
    if(replace)D.entries=[];
    clean.forEach(x=>D.entries.push({id:uid(),...x}));
    saveD();renderD();dMsg('Wczytano '+clean.length+' wpisów.');
}
$('dimj').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{await importEntriesJson(JSON.parse(await f.text()))}catch(err){dMsg(err.message||String(err),true)}
});
function parseCardList(text,isJson){
  const out=[];
  const pick=(o,keys)=>{for(const k of Object.keys(o)){if(keys.includes(k.toLowerCase().replace(/[^a-z]/g,'')))return o[k]}return''};
  if(isJson){
    let j=JSON.parse(text);
    if(!Array.isArray(j)){j=Object.entries(j.cards||j).map(([k,v])=>typeof v==='string'?{en:k,pl:v}:{en:k,...v})}
    for(const o of j){if(typeof o==='string'){out.push({en:o,pl:'',img:''});continue}
      out.push({en:String(pick(o,['en','name','english','nameen','original','eng','nazwaen','angielski'])||''),pl:String(pick(o,['pl','polish','namepl','translation','nazwa','nazwapl','polski','tlumaczenie'])||''),img:String(pick(o,['img','image','imageurl','url','art','grafika','obrazek'])||'')})}
  }else{
    const lines=text.replace(/^\ufeff/,'').split(/\r?\n/).filter(l=>l.trim());if(!lines.length)return out;
    const delim=['\t',';','|',','].find(d=>lines.slice(0,5).every(l=>l.includes(d)))||null;
    let start=0;if(delim&&/(^|[^a-z])(name|en|english|pl|polish|nazwa|angiel|polsk)/i.test(lines[0]))start=1;
    for(const l of lines.slice(start)){
      const p=delim?l.split(delim).map(s=>s.trim().replace(/^"|"$/g,'')):[l.trim()];
      const img=p.find((x,i)=>i>1&&/^https?:|^data:/.test(x))||'';
      out.push({en:p[0]||'',pl:p[1]&&!/^https?:/.test(p[1])?p[1]:'',img});
    }
  }
  return out.filter(x=>(x.en||x.pl));
}
$('dimc').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const text=await f.text();const isJson=/\.json$/i.test(f.name)||/^\s*[\[{]/.test(text);
    const list=parseCardList(text,isJson);if(!list.length)throw new Error('Nie znalazłem w pliku żadnych kart.');
    let extra=[];try{extra=JSON.parse(localStorage.getItem('cp_cards_extra')||'[]')}catch(e2){}
    const idx={};extra.forEach((x,i)=>idx[normS(x.en||x.pl)]=i);
    let matched=0,added=0;
    for(const x of list){const k=normS(x.en||x.pl);if(byNorm[k]&&!byNorm[k].custom)matched++;else if(!(k in idx))added++;
      if(k in idx)Object.assign(extra[idx[k]],Object.fromEntries(Object.entries(x).filter(([,v])=>v)));else{idx[k]=extra.length;extra.push(x)}}
    localStorage.setItem('cp_cards_extra',JSON.stringify(extra));buildDB();renderD();
    dMsg('Zaimportowano '+list.length+' pozycji: dopasowano do bazy '+matched+', nowych '+added+'.');
  }catch(err){dMsg(err.message||String(err),true)}
});
$('dclrc').onclick=async()=>{if(await askConfirm('Usunąć zaimportowane karty i tłumaczenia?','Usuń','Anuluj')){try{localStorage.removeItem('cp_cards_extra')}catch(e){}buildDB();renderD();dMsg('Usunięto zaimportowane karty.')}};
$('dclr').onclick=async()=>{if(D.entries.length&&await askConfirm('Usunąć WSZYSTKIE wpisy ('+D.entries.length+')? Tej operacji nie da się cofnąć (pobierz wcześniej kopię JSON).')){D.entries=[];D.next=1;saveD();renderD()}};
// (pierwsze wczytanie i narysowanie danych odbywa się w 99-main.js, po załadowaniu wszystkich plików)
