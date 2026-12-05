/* Własne okienka potwierdzeń askConfirm/askAlert (zamiast confirm/alert przeglądarki). */
// --- własne okienka potwierdzeń (działają nawet po zablokowaniu okienek przez przeglądarkę)
function askConfirm(msg,ok,no){
  return new Promise(res=>{
    const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox',tabindex:'-1'});
    const done=v=>{document.removeEventListener('keydown',kk);ov.remove();res(v)};const kk=e=>{if(e.key==='Escape')done(false)};
    box.append(el('p',{style:'white-space:pre-line;margin:0 0 14px',text:msg}),el('div',{class:'btns'},el('button',{type:'button',class:'primary',text:ok||'OK',onclick:()=>done(true)}),no===null?null:el('button',{type:'button',text:no||'Anuluj',onclick:()=>done(false)})));
    ov.append(box);ov.onmousedown=e=>{if(e.target===ov)done(false)};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
  });
}
const askAlert=m=>askConfirm(m,'OK',null);
