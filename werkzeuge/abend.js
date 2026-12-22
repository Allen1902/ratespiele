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
 const h=await handy('http://localhost:8080/');await shot(h,'0');
 await h.click('#ab18');await h.fill('#name','Anton');await h.check('input[value=m]');await shot(h,'1');
 await h.click('[data-spiel=nie]');assert(await h.isDisabled('#los'));assert(!(await h.locator('select:visible').count()>1));
 await h.click('#host');await h.waitForSelector('#hostbox:not([hidden])');const url=await h.textContent('#link');console.log(url.length);
 const g=[];for(const [n,s] of [['Berta','w'],['Carla','w']]){const p=await handy(url);await p.click('#ab18');await p.fill('#name',n);await p.check(`input[value=${s}]`);await p.click('#join');await p.waitForSelector('#s-warten:not([hidden])');g.push(p)}
 await h.waitForFunction(()=>document.querySelectorAll('#liste li').length===3);await h.waitForTimeout(300);
 console.log('warten:',await g[0].textContent('#s-warten'));await shot(h,'2');assert.equal(await h.textContent('#gruppe'),'Gemischte Gruppe');
 await h.check('input[value=e]');await g[0].waitForFunction(()=>/Variante: Erotisch/.test(wartetext.textContent));await h.selectOption('#runden','5');await h.click('#los');
 let gez=0;const alle=[h,...g];
 for(let i=1;i<=5;i++){
  for(const p of alle)await p.waitForFunction(i=>document.querySelector('#nierunde').textContent===`Runde ${i} von 5`&&document.querySelector('#nieergebnis').hidden,i);
  const f=await h.textContent('#niefuer');const erw=/Frauen/.test(f)?[0,1,1]:/Männer/.test(f)?[1,0,0]:[1,1,1];if(f)gez++;
  for(let k=0;k<3;k++)assert.equal(await alle[k].isVisible('#nieja'),!!erw[k]);
  if(i===1){await shot(g[0],'3')};
  if(i===2)await h.click('#nieaufloesen');
  else for(let k=0;k<3;k++)if(erw[k])await alle[k].click(k===1?'#nieja':k===2?'#nieweiss':'#nienein');
  for(const p of alle)await p.waitForSelector('#nieergebnis:not([hidden])');
  const t=await g[1].textContent('#nietrinkt');assert(!/Anton|Carla/.test(t),t);if(i===1){console.log(t);await shot(h,'4')}
  await h.click('#nieweiter');}
 await h.waitForSelector('#neu:not([hidden])');console.log('gezielt',gez,'|',await g[0].textContent('#niesatz'));await shot(h,'5');
 await h.click('#ende');await g[0].waitForSelector('#s-warten:not([hidden])');assert(/wählt/.test(await g[0].textContent('#wartetext')));
 // Nicht lachen
 await h.click('[data-spiel=lachen]');for(const [p,l] of [[h,'#regeln'],[g[0],'#warteregeln']]){await p.waitForFunction(l=>/kleinen Schluck/.test(document.querySelector(l).textContent),l);assert.equal(await p.locator(l+' li:visible').count(),4)}await shot(h,'x1');await shot(g[0],'x2');await h.check('input[value=l]');await h.selectOption('#runden','5');await h.click('#los');
 for(const p of alle)await p.waitForSelector('#wasserbox:not([hidden])');await shot(h,'l1');assert(!(await g[0].isVisible('#lachlos')));
 for(const p of alle)await p.click('#wasser');
 for(const p of alle)await p.waitForFunction(()=>/Witz 1 von 5/.test(lachrunde.textContent)&&aufbau.textContent);
 assert.equal(await g[0].textContent('#pointe'),'');assert(await h.isDisabled('#lachweiter'));
 await g[1].click('#lachliste button:has-text("Berta")');await g[0].waitForSelector('#alarm:not([hidden])');assert(!(await h.isVisible('#alarm')));
 await g[0].click('#getrunken');await g[0].waitForSelector('#alarm',{state:'hidden'});
 await h.click('#ichlache');await h.waitForSelector('#alarm:not([hidden])');await h.click('#getrunken');
 // versehentlich gemeldet und zurueckgenommen
 await h.click('#lachliste button:has-text("Carla")');await g[1].waitForSelector('#alarm:not([hidden])');await h.click('#lachliste button:has-text("Carla")');await g[1].waitForSelector('#alarm',{state:'hidden'});
 for(const p of alle)await p.waitForFunction(()=>pointe.textContent,null,{timeout:40000});await shot(g[1],'l2');console.log(await h.textContent('#aufbau'),'|',await h.textContent('#pointe'));
 await h.click('#lachweiter');await h.waitForSelector('#wasserbox:not([hidden])');assert.equal(await h.textContent('#lachstand'),'1 von 3 sind bereit');assert(await g[1].isDisabled('#wasser'));
 await h.click('#wasser');await g[0].click('#wasser');
 for(let i=2;i<=5;i++){await h.waitForFunction(i=>lachrunde.textContent===`Witz ${i} von 5`&&pointe.textContent,i,{timeout:40000});await h.click('#lachweiter')}
 await g[0].waitForSelector('#lachende:not([hidden])');assert.equal(await g[0].textContent('#lachende'),'Am standhaftesten: Carla.');console.log(await g[0].locator('#lachpunkte li').allTextContents());await shot(g[0],'l3');
 await h.click('#ende');
 // Wer bin ich
 await h.click('[data-spiel=wer]');await h.waitForTimeout(300);assert(/Wer bin/.test(await g[0].textContent('#wartetext')));await shot(h,'6');
 await h.click('#los');
 await g[0].waitForFunction(()=>!document.querySelector('#buzz').disabled&&!document.querySelector('#s-spiel').hidden,null,{timeout:90000});
 await shot(g[0],'8'); await g[0].click('#buzz');await g[0].fill('#text','Quatsch');await g[0].click('#antwort .zeile button');
 await h.waitForFunction(()=>/Berta trinkt 1 Schluck/.test(document.querySelector('#trinkt').textContent));console.log('falsch ok');
 await h.waitForSelector('#gilt:not([hidden])');await shot(h,'7');
 await h.click("#gilt");for(const [k,w] of [[0,'Berta'],[1,'Du'],[2,'Berta']]){const p=[h,...g][k];await p.waitForSelector('#treffer:not([hidden])',{timeout:3000});assert.equal(await p.textContent('#trefferwer'),`${w} ${w==='Du'?'hast':'hat'} es gewusst`)}assert(!(await g[0].isVisible('#verteilen')));await h.waitForTimeout(900);await shot(h,'r1');await shot(g[0],'r2');console.log('treffer ok');
 await g[1].waitForFunction(()=>/Berta verteilt 3 Schlucke/.test(document.querySelector('#trinkt').textContent));console.log('gilt ok');
 // Verteilen: Berta waehlt Carla, danach Zufall mit nur einer moeglichen Runde
 await g[1].evaluate(()=>{window.vib=[];Object.defineProperty(navigator,'vibrate',{value:x=>{vib.push(x);return true},configurable:true})});
 assert(!(await h.isVisible('#verteilen')));assert(!(await h.isVisible('#treffer')));await g[0].waitForSelector('#verteilen:not([hidden])');await shot(g[0],'v1');
 await g[0].click('#verteilenliste button:has-text("Carla")');
 await g[1].waitForSelector('#alarm:not([hidden])');assert.equal(await g[1].evaluate(()=>vib.length),1);assert(!(await h.isVisible('#alarm'))&&!(await g[0].isVisible('#alarm')));
 await g[1].waitForTimeout(1700);await shot(g[1],'v2');console.log(await g[1].textContent('#alarmtext'));
 await g[1].click('#getrunken');await g[1].waitForSelector('#alarm',{state:'hidden'});
 await g[1].waitForFunction(()=>/Runde 2/.test(document.querySelector('#runde').textContent)&&!document.querySelector('#buzz').disabled,null,{timeout:60000});
 await g[1].click('#buzz');await g[1].fill('#text','x');await g[1].click('#antwort .zeile button');await h.waitForSelector('#gilt:not([hidden])');await h.click('#gilt');
 await h.evaluate(()=>Object.defineProperty(navigator,'vibrate',{value:undefined}));await g[0].evaluate(()=>Object.defineProperty(navigator,'vibrate',{value:undefined}));
 await g[1].click('#zufall');await h.waitForFunction(()=>/(Anton|Berta) trinkt 3/.test(document.querySelector('#trinkt').textContent));
 const wer=/Anton/.test(await h.textContent('#trinkt'))?h:g[0];await wer.waitForSelector('#alarm.blinkt:not([hidden])');console.log('zufall ok');
 if(wer===h)await h.click('#getrunken'); // sonst verlaesst Berta gleich das Spiel und es muss trotzdem weitergehen
 await g[0].close();await h.waitForFunction(()=>document.querySelectorAll('#punkte li').length===2,null,{timeout:60000});console.log('weg ok');await h.waitForFunction(()=>/Runde 3/.test(document.querySelector('#runde').textContent),null,{timeout:30000});console.log('weiter ok');
 await h.click('#ende');await h.click('[data-spiel=wer]');assert(await h.isEnabled('#los'));
 console.log('FEHLER',fehler);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
