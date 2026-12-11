/* GENEROWANIE LICZNIKÓW dla paczki: genPack, genPanel, ZIP (zipFiles), nazwy plików. */
// --- generowanie liczników dla paczki (każda karta = osobny licznik na bazie kwoty po poprzedniej)
const GEN={},genOpen={};let genCancel=false,genBusy=false;
const safeName=n=>n.replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim();
async function zipFiles(items){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  for(const it of items){
    const data=new Uint8Array(await it.blob.arrayBuffer()),nm=enc.encode(it.file),crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+data.length;
  }
  let cdl=0;cd.forEach(x=>cdl+=x.length);
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,items.length,true);e.setUint16(10,items.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'});
}
async function genPack(p){
  const mt=pmeta(p),start=mt.gstart==null?null:parseSigned(mt.gstart);
  if(start==null){dMsg('Wpisz cenę początkową (zł) dla tej paczki.',true);return}
  if(exporting||genBusy){dMsg('Trwa inny eksport - poczekaj chwilę.',true);return}
  const v1=mt.gscene==='v1',sc=v1?scenes.counter:scenes.v2,fmtId=mt.gfmt||'mp4';
  const fn={mp4:exportMP4,webm:exportWEBM,mov:exportMOV,gif:exportGIF,png:exportPNG,apng:exportAPNG}[fmtId],ext={mp4:'mp4',webm:'webm',mov:'mov',gif:'gif'}[fmtId]||'png';   // 2.12: + WebM i MOV
  const cards=D.entries.filter(e=>e.pack===p),RT=rate();
  const steps=[{label:'Opłata za paczkę',d:-pcost(p),name:'0 - Koszt paczki'},...cards.map((e,i)=>({label:e.name,d:e.price*RT,name:(i+1)+' - '+e.name}))];
  GEN[p]={items:steps.map(x=>({label:x.label,name:x.name,state:'wait'}))};genBusy=true;genCancel=false;renderD();
  const keep=v1?[$('a').value,$('b').value]:[$('v2a').value,$('v2d').value];let amt=start;
  try{
    for(let i=0;i<steps.length&&!genCancel;i++){
      const st=steps[i],it=GEN[p].items[i];it.state='work';renderD();
      const a=amt,d=st.d;
      if(v1){$('a').value=a.toFixed(2);$('b').value=(a+d).toFixed(2);readCounter()}else{$('v2a').value=a.toFixed(2);$('v2d').value=d.toFixed(2);readV2()}
      let got=null;dlHook=(b)=>{got=b};
      await run(sc,fn);dlHook=null;
      if(got){it.blob=got;it.file=safeName(st.name)+'.'+ext;it.state='done'}else{it.state='err';it.msg=$(sc.p+'msg').textContent}
      amt=a+d;renderD();
    }
  }finally{
    dlHook=null;genBusy=false;
    if(v1){$('a').value=keep[0];$('b').value=keep[1];readCounter()}else{$('v2a').value=keep[0];$('v2d').value=keep[1];readV2()}
    GEN[p].items.forEach(it=>{if(it.state==='wait'||it.state==='work')it.state='skip'});renderD();
  }
}
function genPanel(p){
  if(!genOpen[p]||!IS_OWNER)return null;
  const mt=D.meta[p]||{},g=GEN[p];
  const st=el('input',{type:'text',inputmode:'decimal',placeholder:'np. 150',value:mt.gstart!=null?String(mt.gstart):'',style:'width:110px'});
  st.onchange=()=>{const v=parseSigned(st.value),m=pmeta(p);if(v==null)delete m.gstart;else{m.gstart=v;st.value=String(v)}saveD()};
  const sel=el('select',null,el('option',{value:'v2',text:'Licznik v2'}),el('option',{value:'v1',text:'Licznik v1'}));sel.value=mt.gscene||'v2';sel.onchange=()=>{pmeta(p).gscene=sel.value;saveD()};
  const fm=el('select',null,...['mp4','webm','mov','gif','png','apng'].map(x=>el('option',{value:x,text:x.toUpperCase()})));fm.value=mt.gfmt||'mp4';fm.onchange=()=>{pmeta(p).gfmt=fm.value;saveD()};
  const list=el('div',{class:'genl'});
  if(g)g.items.forEach(it=>{
    const r={wait:el('span',{class:'tl',text:'oczekuje'}),work:el('span',{},el('span',{class:'spin'}),'generuję…'),skip:el('span',{class:'tl',text:'pominięto'}),err:el('span',{class:'neg',text:'błąd: '+(it.msg||'')}),
      done:el('button',{class:'mini',type:'button',text:'⬇ '+it.file,onclick:()=>download(it.blob,it.file)})}[it.state];
    list.append(el('div',{class:'gi'},el('span',{text:it.name}),r));
  });
  const done=g?g.items.filter(x=>x.state==='done'):[];
  return el('div',{class:'genp'},
    el('div',{class:'gf'},el('label',{},'Cena początkowa (zł)',st),el('label',{},'Licznik',sel),el('label',{},'Format',fm),
      genBusy?el('button',{class:'mini',type:'button',text:'■ Anuluj',onclick:()=>{genCancel=true;cancel=true}}):el('button',{class:'primary',type:'button',text:'▶ Generuj',onclick:()=>genPack(p)}),
      done.length>1&&!genBusy?el('button',{class:'mini',type:'button',text:'⬇ Pobierz wszystkie (ZIP)',onclick:async()=>{download(await zipFiles(done),safeName(plabel(p).replace('#',''))+'.zip')}}):null),
    el('small',{class:'tl',text:'Najpierw odliczy się koszt paczki od ceny początkowej, potem każda karta dolicza swoją cenę (w zł, wg kursu). Wygląd, czasy i ustawienia eksportu bierze z wybranego licznika.'}),list);
}
