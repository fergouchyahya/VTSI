import {writeFileSync} from 'node:fs';
import {withServer,root} from './browser.mjs';
await withServer(async base=>{
 let response=await fetch(base+'/api/model');console.log('Modèle :',await response.text());
 await fetch(base+'/api/prepare',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({act:2})});
 response=await fetch(base+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({method:'ai'}),signal:AbortSignal.timeout(85000)});
 const result=await response.json();writeFileSync(root+'/exports/live-ai-check.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(Object.fromEntries(Object.entries(result).filter(([key])=>key!=='provenance')),null,2));
 if(!result.success)process.exitCode=1;
},{port:8013,isolated:true});
