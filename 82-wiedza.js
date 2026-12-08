/* WIEDZA: poradniki o TCG. Lewy spis jest przyklejony (sticky) i podświetla czytany poradnik.
   JAK DODAĆ PORADNIK: dopisz obiekt do tablicy KW poniżej.
   Format: {id:'krótki-id-bez-spacji', title:'Tytuł w spisie', html:'<p>Treść…</p>'}
   Gdy html jest null, w tym miejscu pokaże się „Wkrótce”. Kolejność w tablicy = kolejność w spisie i na stronie. */
const KW=[
  {id:'ochrona',title:'Rodzaje ochrony kart',html:null},
  {id:'sleeves',title:'Rodzaje sleeves’ów',html:null}
  /* przykład gotowego poradnika:
  ,{id:'toploadery',title:'Toploadery i one-touche',html:'<p>Treść…</p><h3>Podtytuł</h3><ul><li>punkt</li></ul>'} */
];
let kwObs=null;
function renderWiedza(){
  const nav=$('kwnav'),main=$('kwmain');nav.textContent='';main.textContent='';
  if(kwObs){kwObs.disconnect();kwObs=null}
  const links={};
  if(KW.length)nav.append(el('h4',{text:'Poradniki'}));
  KW.forEach(a=>{
    const l=el('a',{href:'#kw-'+a.id,class:'kwl',text:a.title,onclick:e=>{e.preventDefault();$('kw-'+a.id).scrollIntoView({behavior:'smooth',block:'start'})}});
    links[a.id]=l;nav.append(l);
    const sec=el('article',{class:'kwart',id:'kw-'+a.id},el('h2',{text:a.title}));
    if(a.html){const d=el('div',{class:'kwbody'});d.innerHTML=a.html;sec.append(d)}
    else sec.append(el('p',{class:'kwsoon',text:'Wkrótce'}));
    main.append(sec);
  });
  if(!KW.length||!('IntersectionObserver'in window))return;
  // podświetlanie w spisie tego poradnika, który jest teraz na ekranie
  kwObs=new IntersectionObserver(es=>{
    es.forEach(en=>{if(en.isIntersecting){Object.values(links).forEach(x=>x.classList.remove('on'));links[en.target.id.slice(3)].classList.add('on')}});
  },{rootMargin:'-15% 0px -70% 0px'});
  main.querySelectorAll('.kwart').forEach(a=>kwObs.observe(a));
  links[KW[0].id].classList.add('on');
}
renderWiedza();
