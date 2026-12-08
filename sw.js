/* 1.58: service worker — tylko po to, żeby strona była instalowalna jak aplikacja (PWA) i otwierała się bez internetu.
   Zawsze najpierw sieć (świeże wersje), kopia z pamięci tylko gdy sieci brak. Nie cache'uje danych z innych domen; jedna kopia na plik (bez ?v=). */
const C='cpgen-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();const u=new URL(r.url);u.search='';caches.open(C).then(c=>c.put(u.href,cp)).catch(()=>{})}return res})
    .catch(async()=>{const m=await caches.match(r,{ignoreSearch:true});if(m)return m;
      if(r.mode==='navigate'){const i=await caches.match(new URL('./index.html',self.registration.scope).href);if(i)return i}
      return Response.error()}));
});
