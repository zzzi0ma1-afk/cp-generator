/* Zapamiętywanie ustawień pól formularzy w przeglądarce (SETT) i przycisk „Przywróć domyślne”. */
/* ======================= ZAPAMIĘTYWANIE USTAWIEŃ ======================= */
const SET_KEY='cp_settings_v1';
const SET_SKIP=new Set(['v2end','dcard','dprice','dfilter','dpack','dbox','dpsel','dboxnew','sfile','dimj','dimc','bsq']);
const setOK=e=>!!(e&&e.id&&(e.tagName==='SELECT'||e.tagName==='INPUT')&&e.type!=='file'&&e.type!=='button'&&!e.readOnly&&!SET_SKIP.has(e.id)&&!/seek$/.test(e.id));
let SETT={};try{SETT=JSON.parse(localStorage.getItem(SET_KEY)||'{}')||{}}catch(e){}
function persistSettings(){cloudDirty();try{localStorage.setItem(SET_KEY,JSON.stringify(SETT))}catch(e){}}
function restoreSettings(){
  for(const[id,v]of Object.entries(SETT.f||{})){
    const e=document.getElementById(id);if(!setOK(e))continue;
    if(e.type==='checkbox')e.checked=!!v;
    else if(e.tagName==='SELECT'){if([...e.options].some(o=>o.value===String(v)))e.value=String(v)}
    else e.value=String(v);
  }
}
const onSetChange=ev=>{const e=ev.target;if(!setOK(e))return;(SETT.f=SETT.f||{})[e.id]=e.type==='checkbox'?e.checked:e.value;persistSettings()};
document.addEventListener('input',onSetChange);document.addEventListener('change',onSetChange);
$('resetset').onclick=async()=>{
  if(!(await askConfirm('Przywrócić wszystkie ustawienia generatora do domyślnych?','Przywróć','Anuluj')))return;
  document.querySelectorAll('input,select').forEach(e=>{
    if(!setOK(e))return;
    if(e.type==='checkbox')e.checked=e.defaultChecked;
    else if(e.tagName==='SELECT'){const o=[...e.options].find(x=>x.defaultSelected)||e.options[0];if(o)e.value=o.value}
    else e.value=e.defaultValue;
    e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));
  });
  SETT={};try{localStorage.removeItem(SET_KEY)}catch(e){}
};
