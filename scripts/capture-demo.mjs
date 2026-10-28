import assert from 'node:assert/strict';
import {mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {browser,withServer,root} from './browser.mjs';
const quick=process.argv.includes('--quick');const scale=quick?.1:1;
await withServer(async base=>{
 const b=await browser();mkdirSync(root+'/output/video',{recursive:true});mkdirSync(root+'/exports',{recursive:true});
 const ctx=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:'no-preference',recordVideo:{dir:root+'/output/video',size:{width:1920,height:1080}}});
 const p=await ctx.newPage();const started=Date.now();const steps=[];
 const at=async(seconds,label)=>{const remaining=seconds*1000*scale-(Date.now()-started);if(remaining>0)await new Promise(r=>setTimeout(r,remaining));steps.push({label,actual_ms:Date.now()-started});console.log(label);};
 const prepare=async()=>{const response=await ctx.request.post(base+'/api/reset',{data:{}});assert.equal(response.status(),200);await p.goto(base+'/control');await p.locator('#server-status').filter({hasText:'CONNECTÉE'}).waitFor();};
 const click=async id=>{await p.locator(id).click();await p.waitForFunction(()=>document.querySelector('#experiment')?.getAttribute('aria-busy')==='false');await p.mouse.move(10,10);};
 await prepare();
 await p.evaluate(quick=>{const banner=document.createElement('div');banner.textContent=quick?'CAPTURE CONDENSÉE / SECOURS : VRAIE EXÉCUTION IA ENREGISTRÉE':'RÉPÉTITION 5 MIN / ACTE II : VRAIE EXÉCUTION IA ENREGISTRÉE';banner.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:100;padding:7px;text-align:center;background:#f0c36a;color:#10111b;font:12px monospace';document.body.append(banner);},quick);
 await at(30,'00:30 · Acte I : JSON réel');await click('#run-classical');await p.locator('#live-verdict').filter({hasText:'5/5'}).waitFor();
 await at(50,'00:50 · Tableau vérifié');await click('#table-view');await p.getByText('5/5',{exact:true}).waitFor();
 await at(95,'01:35 · Acte II : changement HTML');await click('#next');await p.locator('#code-comparison pre').first().waitFor();
 await at(105,'01:45 · Sélecteurs inchangés');await click('#explain-next');await click('#run-classical');await p.locator('#live-verdict').filter({hasText:'0/5'}).waitFor();
 await at(115,'01:55 · Réponse authentique en secours');await click('#backup');await p.locator('#live-caption').filter({hasText:'aucune nouvelle inférence'}).waitFor();
 await at(135,'02:15 · Comparaison des cinq annonces');await click('#table-view');await p.getByText('MODE SECOURS : EXÉCUTION ENREGISTRÉE',{exact:true}).waitFor();await p.getByText('5/5',{exact:true}).waitFor();
 await at(155,'02:35 · Provenance');await p.locator('#technical-details>summary').click();
 await at(170,'02:50 · Fermer les détails');await p.locator('#technical-details>summary').click();
 await at(175,'02:55 · Acte III');await click('#next');await p.locator('#scenario').waitFor();await click('#protection');await p.locator('#policy-state').filter({hasText:'Protection · 5'}).waitFor();
 for(const [seconds,scenario] of [[185,'reader'],[202,'monitor'],[220,'burst'],[245,'false-positive']]){await at(seconds,`Trafic ${scenario} : sorties HTTP`);await p.locator('#scenario').selectOption(scenario);await click('#run-scenario');await at(seconds+9,`Mesures ${scenario}`);await click('#table-view');}
 await at(270,'04:30 · Conclusion');
 const state=await (await ctx.request.get(base+'/api/export')).json();assert.ok(state.events.some(e=>e.status===429));assert.equal(state.act,3);assert.equal(state.mode,'protect');assert.equal(state.runs.length,0);assert.equal(state.totals.requests,21,'Les trois extractions et les quatre trafics doivent rester dans l’historique');assert.equal(state.totals.blocked,6);assert.equal(state.last_scenario.requests,3);assert.equal(state.last_scenario.blocked,2);
 await at(300,'05:00 · Fin');
 const video=p.video();await ctx.close();const source=await video.path();const destination=root+'/exports/demo-backup.mp4';
 const conversion=spawnSync('ffmpeg',['-y','-i',source,'-an','-c:v','libx264','-preset','veryfast','-crf','27','-pix_fmt','yuv420p','-r','20','-movflags','+faststart',destination],{encoding:'utf8'});
 let format='mp4';if(conversion.status!==0){format='webm';copyFileSync(source,root+'/exports/demo-backup.webm');console.log('Conversion MP4 indisponible ; WebM conservé. ffmpeg -i exports/demo-backup.webm -c:v libx264 -pix_fmt yuv420p exports/demo-backup.mp4');}
 writeFileSync(root+'/exports/demo-recording.json',JSON.stringify({format,quick,mode:'Capture navigateur réelle ; Acte II enregistrement authentique, pas une nouvelle inférence',steps,state},null,2));
 await b.close();console.log('Vidéo créée : exports/demo-backup.'+format);
},{port:8012,isolated:true});
