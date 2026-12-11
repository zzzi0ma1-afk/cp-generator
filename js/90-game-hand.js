/* AFTERLIFE — najeżdżanie na karty w ręce i w ręce startowej (2.42).
   Karta pod kursorem jest liczona z położenia kursora (najbliższy środek karty), a nie z :hover - uniesiona karta nie może więc uciec spod kursora i drżeć.
   Działa też w pasie pod kartami aż do dolnej krawędzi okna. Uniesienie rysuje klasa .hov (css/game.css), pole karty (.gs.hc / .gmc) stoi w miejscu. */
const HOV={x:-1,y:-1,tgt:null};
function gHovPick(items,x,y,cur,low){
  if(!items.length)return -1;
  let bi=-1,bd=1e9;const rs=items.map(s=>s.getBoundingClientRect());
  rs.forEach((r,i)=>{const d=Math.abs((r.left+r.right)/2-x)-(i===cur?4:0);if(d<bd){bd=d;bi=i}});   // 4 px „przyklejenia” do obecnej karty
  const half=items[bi].offsetWidth/2,c=(rs[bi].left+rs[bi].right)/2;
  if(Math.abs(x-c)<=half+14&&y>=rs[bi].top+6&&y<=low(rs[bi]))return bi;
  if(cur>=0){const k=items[cur].firstElementChild.getBoundingClientRect();if(x>=k.left&&x<=k.right&&y>=k.top&&y<=rs[cur].bottom)return cur}   // kursor na uniesionej części
  return -1;
}
function gHovSet(items,i,inst){
  items.forEach((s,j)=>{const on=j===i;if(s.classList.contains('hov')===on)return;if(on&&inst){s.classList.add('hovi');requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('hovi')))}s.classList.toggle('hov',on)});
}
function gHovRun(inst){
  const m=document.querySelector('.gmull:not(.out) .gmfan');
  if(m){const it=[...m.querySelectorAll('.gmc')],cur=it.findIndex(s=>s.classList.contains('hov'));gHovSet(it,gHovPick(it,HOV.x,HOV.y,cur,r=>r.bottom+50),inst);return}
  const h=GEL&&GEL.querySelector('.gthand');if(!h)return;
  const it=[...h.querySelectorAll('.gs.hc')],cur=it.findIndex(s=>s.classList.contains('hov'));
  const t=HOV.tgt,blocked=t&&t.isConnected&&t.closest&&!t.closest('.gthand')&&t.closest('button,.gbub,.gov,.gover,.gmull,.ghelp,.gbanner,.gvs,input,label');
  const drag=h.querySelector('.dragging'),i=blocked||drag||HOV.x<0?-1:gHovPick(it,HOV.x,HOV.y,cur,()=>innerHeight+5);
  if(i!==cur){gHovSet(it,i,inst);const c=i>=0&&G&&G.p&&G.p[GME].hand.find(q=>String(q.id)===it[i].dataset.gid);gZoom(c?c.d:null,c||undefined)}
}
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;HOV.x=e.clientX;HOV.y=e.clientY;HOV.tgt=e.target;if(HOV.raf)return;HOV.raf=requestAnimationFrame(()=>{HOV.raf=0;gHovRun()})},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){HOV.x=-1;HOV.tgt=null}},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{HOV.x=-1;HOV.y=-1;gHovRun()});
// po każdym przerysowaniu stołu ta sama karta zostaje uniesiona od razu, bez animacji od zera
{const r0=gRender;gRender=function(){r0.apply(this,arguments);if(!GEL)return;GEL.querySelectorAll('.gthand .gs.hc>.gk').forEach(k=>{k.onmouseenter=k.onmouseleave=null});if(HOV.x>=0)gHovRun(true)}}
