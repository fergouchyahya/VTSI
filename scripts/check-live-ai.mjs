import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {withServer,browser,root} from './browser.mjs';
await withServer(async base=>{
 const b=await browser();const context=await b.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});const page=await context.newPage();
 try{
  const model=await (await context.request.get(base+'/api/model')).json();assert.ok(model.available,'Modèle local indisponible');
  await context.request.post(base+'/api/reset',{data:{}});await context.request.post(base+'/api/prepare',{data:{act:2}});
  await page.goto(base+'/control');await page.locator('#explain-next').click();
  await page.locator('#run-classical').click();await page.waitForFunction(()=>document.querySelector('#experiment').getAttribute('aria-busy')==='false');
  await page.locator('#run-ai').click();
  const samples=[];let partial=false;const started=Date.now();
  while(Date.now()-started<150000){
   const state=await (await context.request.get(base+'/api/status')).json();
   const operation=state.operation;
   if(operation?.method==='ai'){
    samples.push({elapsed_ms:Date.now()-started,status:operation.status,characters:operation.raw_output.length});
    if(!partial&&operation.status==='running'&&operation.raw_output.length>35){
     await page.locator('#live-output').filter({hasText:'records'}).waitFor();mkdirSync(root+'/output/playwright',{recursive:true});
     await page.screenshot({path:root+'/output/playwright/ai-stream-partial.png'});partial=true;
    }
    if(operation.status!=='running')break;
   }
   await new Promise(resolve=>setTimeout(resolve,500));
  }
  const state=await (await context.request.get(base+'/api/status')).json();const result=state.runs.find(r=>r.method==='ai');
  assert.ok(result,'Aucune réponse IA finale');writeFileSync(root+'/exports/live-ai-check.json',JSON.stringify(result,null,2)+'\n');
  writeFileSync(root+'/exports/live-output-check.json',JSON.stringify({partial_observed:partial,samples,final_success:result.success},null,2)+'\n');
  assert.ok(result.success,JSON.stringify(result.errors));assert.equal(result.correct,5);assert.ok(partial,'Aucun fragment partiel observé');
  assert.equal(result.raw_output,result.provenance.raw_response.message.content);
  assert.equal(result.raw_output,result.provenance.raw_response.stream_chunks.map(c=>c.message?.content??'').join(''));
  await page.waitForFunction(()=>document.querySelector('#experiment').getAttribute('aria-busy')==='false');
  await page.screenshot({path:root+'/output/playwright/ai-stream-complete.png'});await page.locator('#table-view').click();await page.screenshot({path:root+'/output/playwright/ai-stream-table.png'});
  console.log(JSON.stringify({correct:result.correct,expected:result.expected,duration_ms:result.duration_ms,partial_observed:partial,chunks:result.provenance.raw_response.stream_chunks.length}));
 }finally{await b.close();}
},{port:8013,isolated:true});
