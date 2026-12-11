/* RDZEŃ: skróty ($, el), stałe, pomocnicze funkcje (clamp, money, normS, uid). Ładowany pierwszy. */
const YEL='#FCEE0A',RED='#FF003C',CY='#00F0FF';
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const num=s=>{const v=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isFinite(v)?v:0};
const GL='#%&@$*+=?/<>0123456789XZ';

const normS=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/[^a-z0-9]+/g,' ').trim();
const TYPE_PL={legends:'Legenda',units:'Jednostka',gears:'Sprzęt',programs:'Program'};
const TYPE_L={legends:'L',units:'U',gears:'G',programs:'P'};
const money=v=>'€'+(Math.round(v*100)/100).toFixed(2);
// 2.42: na całej stronie zwykłe myślniki „-” (nazwy zestawów i talii z danych mają w środku długie, więc czyścimy je przy wyświetlaniu)
const DASHX=/[\u2012-\u2015]/g,undash=s=>typeof s==='string'?s.replace(DASHX,'-'):s;
{const P=CanvasRenderingContext2D.prototype,f=P.fillText,m=P.measureText;P.fillText=function(t,...r){return f.call(this,undash(t),...r)};P.measureText=function(t){return m.call(this,undash(t))}}
function el(t,a,...k){const e=document.createElement(t);if(a)for(const[n,v]of Object.entries(a)){if(n==='class')e.className=v;else if(n==='text')e.textContent=undash(v);else if(n.startsWith('on'))e[n]=v;else e.setAttribute(n,n==='title'||n==='placeholder'||n==='aria-label'?undash(v):v)}for(const c of k.flat())if(c!=null)e.append(c&&c.nodeType?c:document.createTextNode(undash(String(c))));return e}
// unikalny numer (czas*1000 + losowa), używany jako id wpisów i boxów; musi być w core, bo wołany podczas ładowania
function uid(){let t=Date.now()*1000+Math.floor(Math.random()*1000);if(t<=lastUidV)t=lastUidV+1;lastUidV=t;return t}
// znacznik czasu do nazw plików, np. 5-12-2026-20-01 (dzień-miesiąc-rok-godzina-minuta)
function stampName(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getDate()+'-'+(d.getMonth()+1)+'-'+d.getFullYear()+'-'+p(d.getHours())+'-'+p(d.getMinutes())}

/* 1.47: płynne przewijanie do miejsca (kotwice, „na górę”, spisy treści) - własna animacja, bo przeglądarka przy wyłączonych animacjach systemu skacze */
let _scrA=0;
function smoothTo(y){
  const d=document.documentElement,max=Math.max(0,d.scrollHeight-innerHeight);y=Math.max(0,Math.min(max,y));
  const y0=scrollY,dy=y-y0;if(Math.abs(dy)<2){scrollTo(0,y);return}
  const T=Math.min(900,Math.max(320,Math.abs(dy)*.45)),t0=performance.now(),id=++_scrA,ez=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  d.style.scrollBehavior='auto';
  const stop=()=>{_scrA++;removeEventListener('wheel',stop);removeEventListener('touchstart',stop)};
  addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',stop,{passive:true});
  (function f(now){if(id!==_scrA)return;const u=Math.min(1,(now-t0)/T);scrollTo(0,y0+dy*ez(u));if(u<1)requestAnimationFrame(f);else stop()})(t0);
}
function smoothEl(e,off){if(!e)return;const m=parseFloat(getComputedStyle(e).scrollMarginTop)||0;smoothTo(e.getBoundingClientRect().top+scrollY-m-(off||0))}
