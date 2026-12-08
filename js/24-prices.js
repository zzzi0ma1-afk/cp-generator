/* CENY z ripperdeck.gg: fetchHtml (+proxy), parsowanie wydań, getPrices, suggestPrice, addEntry (dodanie wpisu). */
// --- podpowiedź ceny z ripperdeck.gg (Cardmarket, trend, €)
const PRC_KEY='cp_price_cache_v1',PRC_TTL=6*3600e3;
let prcCache={};try{prcCache=JSON.parse(localStorage.getItem(PRC_KEY)||'{}')||{}}catch(e){}
const savePrc=()=>{try{localStorage.setItem(PRC_KEY,JSON.stringify(prcCache))}catch(e){}};
// najpierw bezpośrednio; jeśli przeglądarka zablokuje (CORS), próbujemy przez publiczne proxy
const PRC_PROXIES=[u=>u,u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u),u=>'https://corsproxy.io/?url='+encodeURIComponent(u)];
async function fetchHtml(url){
  let last;
  for(const px of PRC_PROXIES){
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);
    try{
      const r=await fetch(px(url),{signal:ctl.signal});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const t=await r.text();
      if(t.length<2000)throw new Error('pusta odpowiedź');
      return t;
    }catch(e){last=e}finally{clearTimeout(to)}
  }
  throw last||new Error('brak połączenia');
}
function parsePrintingsText(txt){
  const S='[\\s\\u0001]*';
  const re=new RegExp('([^\\u0001#]+?)'+S+'#([^\\s\\u0001·]+)'+S+'·'+S+'([A-Za-z ]+?)'+S+'(?:\\$([\\d,.]+)|No listing)'+S+'(?:€([\\d,.]+)|No listing)','g');
  const out=[];let m;
  while((m=re.exec(txt))){
    const set=m[1].replace(/^.*Printings\s*·\s*\d+\s*/,'').replace(/[\s·]+$/,'').trim();
    const eur=m[5]?parseFloat(m[5].replace(/,/g,'')):null;
    if(eur==null||!isFinite(eur)||/FR$|French|Historical/i.test(set))continue;
    out.push({set,num:m[2],rar:m[3].trim(),eur});
  }
  if(!out.length){const t=txt.match(/€([\d,.]+)[\s\u0001]*trend/);if(t)out.push({set:'cena główna',num:'',rar:'',eur:parseFloat(t[1].replace(/,/g,''))})}
  return out;
}
function parsePrintings(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,style,noscript').forEach(n=>n.remove());
  const parts=[],w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);
  for(let n;n=w.nextNode();){const t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)parts.push(t)}
  return parsePrintingsText(parts.join('\u0001'));
}
const pickDefaultPrinting=l=>l.find(x=>/Welcome to Night City — Retail$/.test(x.set))||l.find(x=>/Welcome to Night City — Beta$/.test(x.set))||l[0];
async function getPrices(c,src){
  src=src||psrc();
  if(src==='cm'){const l=cmList(c);if(psrc()==='cm')cmRecord(c,l);return l}
  const hit=prcCache[c.slug];
  if(hit&&Date.now()-hit.t<PRC_TTL){numIdxAdd(c.slug,hit.l);if(psrc()==='rd'&&!MK[c.slug])mkSet(c.slug,hit.l);return hit.l}
  const l=parsePrintings(await getPage(c.slug));
  if(!l.length)throw new Error('nie znaleziono cen na stronie karty');
  if(psrc()==='rd')recSnap(c.slug,l);else numIdxAdd(c.slug,l);
  prcCache[c.slug]={t:Date.now(),l};savePrc();return l;
}
const psug=$('dpsug');let psugTok=0,curPs=null,curRar=null;
function psugClear(){psugTok++;curPs=null;curRar=null;psug.textContent=''}
$('dprice').addEventListener('input',()=>{curPs=null;curRar=null});
const chipLabel=x=>(x.set==='cena główna'?'cena':x.set.replace(/^Welcome to Night City — /,'')+' '+(x.num?'#'+x.num:'')+(x.rar?' '+x.rar:''))+' · '+money(x.eur)+(x._lo?' (najniższa oferta)':'');
async function suggestPrice(c){
  const tok=++psugTok;psug.textContent='';
  if(!c||!c.slug)return;
  psug.append(el('span',{class:'tl',text:'pobieram cenę z '+psrcName()+'…'}));
  try{
    const l=await getPrices(c);
    if(tok!==psugTok)return;
    const pr=$('dprice'),def=pickDefaultPrinting(l);
    const filled=!pr.value.trim();
    const want=acNumWant&&l.find(x=>numEq(x.num,acNumWant));acNumWant=null;   // 1.46: karta wybrana po numerze (#040) → od razu to wydanie
    const pick0=want||def;
    if(filled||want){pr.value=pick0.eur.toFixed(2);curPs=pkey(pick0);curRar=rarKey(pick0.rar);if(document.activeElement===pr)pr.select()}
    if(prevCard===c)showPrev(c,true,curPs);
    psug.textContent='';
    psug.append(el('span',{class:'tl',text:psrcName()+(psrc()==='cm'?' (trend):':' (Cardmarket, trend):')}));
    const chips=[];
    l.slice(0,12).forEach(x=>{
      const b=el('button',{class:'mini pchip'+((filled||want)&&x===pick0?' on':''),type:'button',text:chipLabel(x),title:'Użyj tej ceny'});
      b.onclick=()=>{pr.value=x.eur.toFixed(2);curPs=pkey(x);curRar=rarKey(x.rar);chips.forEach(k=>k.classList.toggle('on',k===b));if(prevCard===c)showPrev(c,true,curPs);pr.focus();pr.select()};
      chips.push(b);psug.append(b);
    });
  }catch(e){
    if(tok!==psugTok)return;
    psug.textContent='';
    psug.append(el('span',{class:'tl',text:'Nie udało się pobrać ceny ('+(e&&e.message||e)+') — wpisz ją ręcznie.'}));
  }
}

function addEntry(){
  dMsg('');
  const name=dcard.value.trim();if(!name){dMsg('Wpisz nazwę karty.',true);return}
  const price=parsePrice($('dprice').value);if(price==null){dMsg('Wpisz cenę, np. 0.14',true);return}
  const pack=Math.max(1,parseInt($('dpack').value,10)||D.lastPack||1);
  const c=selCard||byNorm[normS(name)]||null;
  D.entries.push({id:uid(),pack,name:c?c.name:name,slug:c&&c.slug||null,ps:(c&&c.slug&&curPs)||null,rar:(c&&c.slug&&curRar)||null,price,ts:Date.now()});
  D.lastPack=pack;$('dpack').value=pack;saveD();renderD();
  dcard.value='';$('dprice').value='';selCard=null;psugClear();showPrev(null);dMsg('Dodano: '+(c?c.name:name)+' · paczka '+pack+' · '+money(price));dcard.focus();
  try{if(typeof MOB_MQ!=='undefined'&&MOB_MQ.matches&&navigator.vibrate)navigator.vibrate(15)}catch(e){}   // 2.08: krótka wibracja na telefonie = karta dodana
}
$('dadd').onclick=addEntry;
