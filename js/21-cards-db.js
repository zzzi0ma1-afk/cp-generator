/* Baza kart w pamięci (DB, bySlug, byNorm), buildDB() łączy CARDS_RAW + karty własne (cp_cards_extra). */
let DB=[],bySlug={},byNorm={};
function buildDB(){
  DB=CARDS_RAW.map(([slug,name,type,cost])=>({slug,name,type,cost,img:ARTS[slug]||(typeof artCache[slug]==='string'?artCache[slug]:null),pl:'',n:normS(name)}));
  bySlug={};byNorm={};DB.forEach(c=>{bySlug[c.slug]=c;byNorm[c.n]=c});
  let extra=[];try{extra=JSON.parse(localStorage.getItem('cp_cards_extra')||'[]')}catch(e){}
  for(const x of extra){
    const key=normS(x.en||x.pl);if(!key)continue;let c=byNorm[key];
    if(!c){c={slug:null,name:x.en||x.pl,type:null,cost:null,img:null,pl:'',n:key,custom:true};DB.push(c);byNorm[key]=c}
    if(x.pl)c.pl=x.pl;if(x.img)c.img=x.img;
  }
  DB.forEach(c=>{c.s=c.n+' '+normS(c.pl)});
  const ex=DB.filter(c=>c.custom).length,pl=DB.filter(c=>c.pl).length;
  $('dbinfo').textContent='Baza: '+DB.length+' kart ('+CARDS_RAW.length+' z ripperdeck.gg'+(ex?' + '+ex+' dodanych':'')+'), polskie nazwy: '+pl+'.';
}
