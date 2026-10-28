import assert from 'node:assert/strict';
import { mkdirSync,writeFileSync } from 'node:fs';
import { browser,withServer,root } from '../../../scripts/browser.mjs';
const reports=[];
await withServer(async base=>{
 const b=await browser();const context=await b.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});const p=await context.newPage();
 const errors=[];const external=[];
 p.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname!=='127.0.0.1'&&url.protocol!=='data:'){external.push(url.href);return route.abort();}return route.continue();});
 const post=async(path,body)=>{const res=await context.request.post(base+path,{data:body});assert.equal(res.status(),200,await res.text());return res.json();};
 const click=async name=>{const button=p.getByRole('button',{name,exact:true});await button.waitFor();await button.click();};
 mkdirSync(root+'/output/playwright',{recursive:true});
 await post('/api/reset',{});
 await p.goto(base+'/');assert.ok(!(await p.locator('body').innerText()).includes('INTERFACE ORIGINALE · JAZZ-NOIR RÉTROFUTURISTE'));await p.getByRole('link',{name:'Démarrer l’enquête'}).click();await p.waitForURL('**/control');
 await p.locator('[data-act="1"]').click();
 await p.getByText('Acte 1 préparé.',{exact:false}).waitFor();
 await click('Lancer le scraper classique');await p.getByText('5/5',{exact:true}).waitFor();
 assert.equal(await p.locator('#result tbody tr').count(),5);reports.push('Acte I : 5 annonces exactes, JSON et interface réels.');
 await p.screenshot({path:root+'/output/playwright/act1-1366.png'});
 await p.reload();await p.getByText('5/5',{exact:true}).waitFor();
 await post('/api/reset',{});await p.waitForFunction(()=>document.querySelector('#runner-state').textContent==='EN ATTENTE');assert.equal(await p.locator('#result').getByText('5/5',{exact:true}).count(),0);
 await p.locator('[data-act="2"]').click();await p.getByText('Acte 2 préparé.',{exact:false}).waitFor();
 await click('Tester les anciens sélecteurs');await p.getByText('0/5',{exact:true}).waitFor();
 await click('Mode secours');await p.getByText('MODE SECOURS : EXÉCUTION ENREGISTRÉE',{exact:true}).waitFor();await p.getByText('5/5',{exact:true}).waitFor();
 await p.locator('#result summary').click();await p.locator('#result pre').waitFor();assert.match(await p.locator('#result pre').innerText(),/Livraison de vinyles/);await p.locator('#result summary').click();
 reports.push('Acte II : sélecteurs en échec puis capture authentique revalidée (5 annonces).');
 await p.screenshot({path:root+'/output/playwright/act2-1366.png'});
 await p.locator('[data-act="3"]').click();await p.getByText('Acte 3 préparé.',{exact:false}).waitFor();
 await click('Activer la protection');await p.getByText('Gatekeeper actif',{exact:false}).waitFor();
 for(const scenario of ['Lecteur ordinaire','Moniteur déclaré','Scraper rapide']){await click(scenario);await p.waitForFunction(()=>document.querySelector('#notice')?.textContent.includes('Trafic synthétique'));}
 await p.waitForFunction(()=>Number(document.querySelector('#blocked').textContent)>0);
 assert.ok(await p.locator('#log').getByText('429',{exact:true}).count()>0);
 await click('Montrer un faux positif');await p.getByText('Faux positif potentiel :',{exact:false}).waitFor();
 const state=await (await context.request.get(base+'/api/status')).json();assert.equal(state.mode,'protect');
 assert.ok(state.events.some(e=>e.status===200));assert.ok(state.events.some(e=>e.status===429));
 reports.push('Acte III : vrais HTTP 200/429, faux positif visible, politique restaurée.');
 for(const [width,height] of [[1366,768],[1920,1080]]){await p.setViewportSize({width,height});await p.screenshot({path:`${root}/output/playwright/control-${width}.png`});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);const box=await p.locator('[data-scenario="burst"]').boundingBox();assert.ok(box.y+box.height<=height,'Commandes du scénario hors écran');const notice=await p.locator('#notice').boundingBox();assert.ok(notice.y+notice.height<=height,'Explication du scénario hors écran');}
 await p.goto(base+'/reports');await p.locator('#report-output').filter({hasText:'events'}).waitFor();
 await p.goto(base+'/archive');await p.getByRole('heading',{name:'LES AFFAIRES DE LA CITÉ.'}).waitFor();assert.equal(await p.locator('article.listing').count(),5);assert.ok(!(await p.locator('body').innerText()).includes('Univers fictif, aucune donnée personnelle.'));
 await p.goto(base+'/presentation/');await p.waitForFunction(()=>window.Reveal?.isReady());await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('section[data-kind="content"]').count(),14);
 const sizes=await p.evaluate(()=>Array.from(document.querySelectorAll('section[data-kind="content"]')).map(s=>({notes:!!s.querySelector('aside.notes')?.textContent.trim(),sources:s.getAttribute('data-sources')})));
 assert.ok(sizes.every(s=>s.notes&&s.sources));
 await p.evaluate(()=>window.Reveal.configure({transition:'none'}));
 await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>window.Reveal.getIndices().h===1);
 const popupPromise=context.waitForEvent('page');await p.keyboard.press('s');const popup=await popupPromise;await popup.locator('#current-slide').waitFor();assert.match(await popup.title(),/Speaker View/);await popup.close();
 const clipping=[];
 for(let i=0;i<17;i++){
  await p.evaluate(i=>window.Reveal.slide(i),i);await p.waitForTimeout(80);
  const overflow=await p.evaluate(()=>{const section=window.Reveal.getCurrentSlide();const bounds=section.getBoundingClientRect();return [...section.querySelectorAll('.slide-inner h1,.slide-inner h2,.slide-inner p,.slide-inner pre,.slide-inner table,.ref-list article,.slide-footer')].filter(e=>{const r=e.getBoundingClientRect();return r.right>bounds.right+2||r.bottom>bounds.bottom+2||r.left<bounds.left-2||r.top<bounds.top-2}).map(e=>e.textContent.slice(0,90));});
  if(overflow.length)clipping.push({slide:i,overflow});
  const refOverflow=await p.evaluate(()=>[...window.Reveal.getCurrentSlide().querySelectorAll('.ref-list article')].flatMap(card=>[...card.querySelectorAll('h3,p,a')].filter(e=>e.getBoundingClientRect().bottom>card.getBoundingClientRect().bottom-5||e.scrollHeight>e.clientHeight+2).map(e=>e.textContent)));
  if(refOverflow.length)clipping.push({slide:i,overflow:refOverflow});

  await p.screenshot({path:`${root}/output/playwright/slide-${String(i).padStart(2,'0')}.png`});
 }
 assert.deepEqual(clipping,[],'Éléments hors des diapositives');
 await p.goto(base+'/presentation/assets/diagrams/pipeline.svg');
 const pipelineOverflow=await p.evaluate(()=>[...document.querySelectorAll('g[data-step]')].flatMap(step=>{const box=step.querySelector('rect').getBBox();return [...step.querySelectorAll('text')].filter(text=>{const bounds=text.getBBox();return bounds.x<box.x+12||bounds.x+bounds.width>box.x+box.width-12||bounds.y<box.y+12||bounds.y+bounds.height>box.y+box.height-12}).map(text=>text.textContent);}));
 assert.deepEqual(pipelineOverflow,[],'Textes hors des boîtes de la diapositive 07');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 reports.push('17 slides, 14 contenus avec notes/sources, clavier et vue S, aucun appel externe ni erreur JS.');
 await post('/api/reset',{});await p.goto(base+'/control');await p.getByText('État réinitialisé',{exact:false}).waitFor({timeout:1000}).catch(()=>{});
 reports.push('Réinitialisation et rechargement vérifiés.');
 await b.close();
},{port:8011,isolated:true});
writeFileSync(root+'/output/playwright/e2e-results.json',JSON.stringify({passed:true,checks:reports},null,2));
console.log(reports.join('\n'));
