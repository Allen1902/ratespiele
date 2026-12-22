const {chromium}=require('playwright');const N='/tmp/t/node_modules/';const assert=require('assert');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const fehler=[];
 async function handy(url){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await c.newPage();
  await c.addInitScript(()=>{window.TEST_SERVER=['ws://localhost:8899'];
   // 3D ist fuer die Ablauftests nicht noetig, nur einzelne Bilder zeichnen
   const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>raf(f),1500)});
  await c.route('https://cdn.jsdelivr.net/npm/**',r=>r.fulfill({path:N+r.request().url().split('/npm/')[1].replace(/@[\d.]+/,''),contentType:'text/javascript'}));
  p.on('request',r=>/voices/.test(r.url())&&console.log('Ton',r.url().slice(21)));p.on('pageerror',e=>fehler.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&fehler.push(m.text()));
  await p.goto(url);return p}
 const shot=(p,n)=>p.screenshot({path:`/tmp/t/${n}.png`});
 const h=await handy('http://localhost:8084/');

 await h.click('#ab18');await h.fill('#name','Anton');await h.check('input[value=m]');await h.click('[data-spiel=lachen]');
 assert(!(await h.isVisible('#einladen')));assert.equal(await h.locator('#variante label').count(),5);
 await h.check('input[value=b]');assert(await h.isVisible('#einladen'));assert(/QR/.test(await h.textContent('#regeln')));await h.uncheck('input[value=b]');assert(!(await h.isVisible('#einladen')));
 await h.check('input[value=alle]');await h.uncheck('input[value=c]');assert(!(await h.isChecked('input[value=alle]')));await h.uncheck('input[value=e]');
 await h.click('#host');await h.waitForSelector('#link[href]');const url=await h.getAttribute('#link','href');
 const p=await handy(url);await p.click('#ab18');await p.fill('#name','Berta');await p.check('input[value=w]');await p.click('#join');await p.waitForSelector('#s-warten:not([hidden])');
 await p.waitForFunction(()=>/Lustig, Bilder und Clips/.test(wartetext.textContent)&&/QR/.test(warteregeln.textContent));await h.waitForFunction(()=>liste.children.length===2);await shot(h,'b0');
 await h.selectOption('#runden','5');await h.click('#los');await p.waitForSelector('#wasserbox:not([hidden])');assert(!(await p.isVisible('#lachlos')));await h.click('#lachlos');
 let bilder=0,witze=0;
 for(let r=1;;r++){
  await Promise.all([h,p].map(x=>x.waitForFunction(r=>lachrunde.textContent.startsWith(`Runde ${r} von`),r)));
  assert(!(await p.isVisible('#lachweiter')));
  if(await h.isVisible('#bild')){bilder++;await p.waitForSelector('#bild:not([hidden])');const q=x=>x.evaluate(()=>{const e=bild.firstChild;return[e.tagName,e.getAttribute('aria-label')||e.alt,e.muted,e.paused]});await h.waitForTimeout(500);const a=await q(h),c=await q(p);console.log(a,c);assert.equal(a[0],c[0]);if(a[0]==='VIDEO'){assert(!a[2]&&c[2]&&!a[3]&&!c[3])}await shot(p,'b'+bilder);assert(!(await p.isVisible('#aufbau')))}
  else{witze++;assert(/Hört zu/.test(await p.textContent('#aufbau')));if(witze===1)await shot(p,'b3');await h.waitForFunction(()=>pointe.textContent,null,{timeout:60000});assert.equal(await p.textContent('#pointe'),'');assert.equal(await p.evaluate(()=>bild.children.length),0)}
  const letzte=(await h.textContent('#lachweiter'))==='Fertig';await h.click('#lachweiter');if(letzte)break}
 await p.waitForSelector('#lachende:not([hidden])');assert(await h.isVisible('#neu')&&!(await p.isVisible('#neu')));assert.equal(bilder,2);
 await h.click('#ende');await p.waitForFunction(()=>/wählt ein Spiel/.test(wartetext.textContent));assert.equal(await h.evaluate(()=>bild.children.length),0);
 console.log('bilder ok',bilder,witze,'FEHLER',fehler);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
