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
// okienko z trzema wyborami: zwraca 'yes' | 'no' | 'cancel' (Esc i kliknięcie poza okienkiem = anuluj)
function askThree(msg,yes,no,cancel){
  return new Promise(res=>{
    const ov=el('div',{class:'artov'}),box=el('div',{class:'artbox',tabindex:'-1'});
    const done=v=>{document.removeEventListener('keydown',kk);ov.remove();res(v)};const kk=e=>{if(e.key==='Escape')done('cancel')};
    box.append(el('p',{style:'white-space:pre-line;margin:0 0 14px',text:msg}),el('div',{class:'btns'},el('button',{type:'button',class:'primary',text:yes||'Tak',onclick:()=>done('yes')}),el('button',{type:'button',text:no||'Nie',onclick:()=>done('no')}),el('button',{type:'button',text:cancel||'Anuluj',onclick:()=>done('cancel')})));
    ov.append(box);ov.onmousedown=e=>{if(e.target===ov)done('cancel')};document.addEventListener('keydown',kk);document.body.append(ov);box.focus();
  });
}
