const {chromium}=require('playwright');
const URL=process.argv[2]||'file:///tmp/site/index.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:1000}})).newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,150))});
p.on('requestfailed',r=>{if(/\/(js|css)\//.test(r.url()))errs.push('BRAK PLIKU '+r.url())});
await p.goto(URL);await p.waitForTimeout(2500);
console.log('ready:',await p.evaluate(()=>window.__ready),'| wersja:',await p.evaluate(()=>document.querySelector('.appver').textContent));
console.log('BŁĘDY:',errs.slice(0,6));await b.close()})();
