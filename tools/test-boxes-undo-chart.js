const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:2400}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto((process.argv[2]||'file:///tmp/site/index.html'));await p.waitForFunction(()=>window.__ready===true);
  await p.evaluate(()=>{const E=(id,pack,n,pr)=>({id,pack,name:n,price:pr,ts:1});localStorage.setItem('cp_dane_v1',JSON.stringify({v:1,next:9,lastPack:3,meta:{},entries:[E(1,1,'Detonate',3),E(2,1,'Octant',.2),E(3,2,'Chrome Fang',.3),E(4,2,'Over the Edge',.1),E(5,2,'Sandevistan',1.2),E(6,3,'Placide',.4)]}))});
  await p.reload();await p.waitForFunction(()=>window.__ready===true);await p.click('.tab[data-tab="data"]');await p.waitForTimeout(300);
  console.log('widok domyślny (pierwszy przycisk):',await p.locator('[data-dv].on').innerText(),'| boxów:',await p.locator('.boxg').count(),'| paczek w boxie:',await p.locator('.boxg .grp').count());
  await p.selectOption('.grp[data-pack="1"] h3 select >> nth=0','topper');await p.waitForTimeout(150);
  console.log('nagłówki:',(await p.locator('.grp h3').allInnerTexts()).map(t=>t.split('\n')[0]));
  await p.fill('.boxh .pname','Welcome to Night City - Retail');await p.press('.boxh .pname','Enter');await p.waitForTimeout(150);
  await p.setInputFiles('.boxh input[type=file]','/tmp/ico.png');await p.waitForTimeout(500);
  console.log('ikonka boxu:',await p.locator('.boxicon img').count(),'| nazwa:',await p.inputValue('.boxh .pname'));
  // ± : karta z paczki #1 (pack 2) -> poprzednia (topper)
  await p.locator('.grp[data-pack="2"] .erow').first().locator('.packctl button').first().click();await p.waitForTimeout(150);
  console.log('po − :',await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_dane_v1')).entries.map(e=>e.name.slice(0,5)+'@'+e.pack).join(' ')));
  // usunięcie + cofnięcie
  await p.locator('.erow').first().locator('button[title="Usuń"]').click();await p.locator('.artbox .primary').click();await p.waitForTimeout(150);
  const n1=await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_dane_v1')).entries.length);
  console.log('po usunięciu:',n1,'| cofnij aktywny:',await p.locator('#dundo').isEnabled());
  await p.click('#dundo');await p.waitForTimeout(150);console.log('po cofnięciu:',await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_dane_v1')).entries.length));
  await p.click('#dundo');await p.waitForTimeout(150);console.log('po 2. cofnięciu (powrót przeniesienia):',await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_dane_v1')).entries.map(e=>e.name.slice(0,5)+'@'+e.pack).join(' ')));
  // wykres
  const px=async()=>p.evaluate(()=>{const c=document.getElementById('dchart'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>0)n++;return n});
  console.log('wykres: A:',await px());await p.uncheck('#chA');console.log('  oba wyłączone:',await px());await p.check('#chR');console.log('  tylko po odśw.:',await px());await p.check('#chA');console.log('  oba:',await px());
  // przełączniki widoków
  await p.click('[data-dv="packs"]');console.log('stary widok działa (grp):',await p.locator('#dlist .grp').count(),'| boxg:',await p.locator('.boxg').count());
  console.log('BŁĘDY:',errs);await b.close();
})();
