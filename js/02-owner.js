/* WŁAŚCICIEL STRONY i NICKI (2.12).
   Właściciel = zalogowany w Chmurze z UID z OWNER_UIDS albo z e-mailem, którego skrót SHA-256 jest w OWNER_EH
   (sam e-mail nie trafia do kodu). Klasa html.owner pokazuje narzędzia twórcy (TikTok, liczniki, pobieranie cen).
   To tylko ukrycie w przeglądarce - prawdziwą blokadę (zajęte i zarezerwowane nicki) robią reguły Firestore: docs/firestore.rules. */
const OWNER_UIDS=['4Bbh2AK99bXtTQyBdjFe0EOQN4g1'];   // UID właściciela (Konto → Ustawienia konta → „Twój UID”); wpisać też w docs/firestore.rules
const OWNER_EH=['4dd36a534972f8f5e484082ac48f03c7ded08cb2b3eda8f2b8a1797170a8ebaf'];
// nicki zarezerwowane - może je wziąć tylko właściciel (ta sama lista jest w regułach Firestore)
const OWN_RESERVED=['zzzi0ma1','zzziomal','zzzioma1','zzzi0mal','zzzi0ma1 tcg','zzziomal tcg','zziomaltcg','zziomal','zziomal tcg','admin','administrator','owner','wlasciciel','właściciel','moderator','mod','support','cpgenerator','cp generator','cp-generator'];
const OWN_TABS=['tiktok'];   // zakładki tylko dla właściciela
let IS_OWNER=document.documentElement.classList.contains('owner');
async function ownSha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function ownCheck(u){
  let ok=false;
  if(u){if(OWNER_UIDS.includes(u.uid))ok=true;else if(u.email&&window.crypto&&crypto.subtle){try{ok=OWNER_EH.includes(await ownSha(u.email.trim().toLowerCase()))}catch(e){}}}
  ownSet(ok);
}
function ownSet(ok){
  const was=IS_OWNER;IS_OWNER=ok;
  try{ok?localStorage.setItem('cp_own','1'):localStorage.removeItem('cp_own')}catch(e){}
  document.documentElement.classList.toggle('owner',ok);
  if(!ok){ownLeave();try{privReset()}catch(e){}}
  if(was!==ok){try{renderD()}catch(e){}try{mobSync()}catch(e){}}
}
// zwykły użytkownik nie może zostać na zakładce właściciela
function ownLeave(){const on=document.querySelector('.tabs .tab.on:not(.stab)');if(on&&OWN_TABS.includes(on.dataset.tab)){const d=document.querySelector('.tab[data-tab="data"]');if(d)d.click()}}
// ---- nicki: klucz = nick małymi literami (bez rozróżniania wielkości liter), dokument nicks/{klucz} = {uid}
const nickNorm=n=>String(n||'').trim().replace(/\s+/g,' ');
const nickKey=n=>nickNorm(n).toLowerCase();
function nickBad(n){const k=nickKey(n);if(!k)return '';
  if(k.length<2||k.length>24)return 'Nick musi mieć od 2 do 24 znaków.';
  if(/[\/\\]/.test(k)||/^\.+$/.test(k)||/^__.*__$/.test(k))return 'Nick nie może zawierać „/” ani „\\”.';
  if(!IS_OWNER&&OWN_RESERVED.includes(k))return 'Ten nick jest zarezerwowany.';
  return ''}
// czy nick jest wolny (albo już mój); gdy chmura niedostępna lub reguły jeszcze nie wgrane - nie blokujemy
async function nickFree(n){const k=nickKey(n);if(!k||!CL.db)return true;
  try{const d=await CL.db.collection('nicks').doc(k).get();return!d.exists||!!(CL.user&&d.data().uid===CL.user.uid)}catch(e){return true}}
// rezerwuje nick dla zalogowanego (transakcja) i zwalnia poprzedni; rzuca {code:'nick-taken'}, gdy zajęty
async function nickClaim(n,old){
  if(!CL.db||!CL.user)return;const k=nickKey(n),ok=old?nickKey(old):'',uid=CL.user.uid;
  try{
    if(k)await CL.db.runTransaction(async t=>{const r=CL.db.collection('nicks').doc(k),d=await t.get(r);
      if(d.exists&&d.data().uid!==uid)throw{code:'nick-taken'};if(!d.exists)t.set(r,{uid,t:Date.now()})});
    if(ok&&ok!==k){try{const r=CL.db.collection('nicks').doc(ok),d=await r.get();if(d.exists&&d.data().uid===uid)await r.delete()}catch(e){}}
  }catch(e){if(e&&e.code==='nick-taken')throw e;if(e&&e.code==='permission-denied'&&OWN_RESERVED.includes(k)&&!IS_OWNER)throw{code:'nick-taken'};
    console.warn('nicks:',e&&(e.code||e.message))}   // reguły bez „nicks” (stare) - profil i tak się zapisze
}
