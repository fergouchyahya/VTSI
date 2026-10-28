import assert from 'node:assert/strict';
import {withServer} from './browser.mjs';
const post=async(base,path,body)=>{const response=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);return response.json();};
await withServer(async first=>{
 await post(first,'/api/prepare',{act:1});await post(first,'/api/run',{method:'classical'});
 const before=await (await fetch(first+'/api/status')).json();assert.equal(before.totals.requests,1);
 await withServer(async second=>{await post(second,'/api/reset',{});},{port:8042,isolated:true});
 const after=await (await fetch(first+'/api/status')).json();
 assert.deepEqual(after.totals,before.totals,'Le reset du second serveur a effacé les mesures du premier');
 assert.equal(after.runs.length,1);
},{port:8041,isolated:true});
console.log('Isolation SQLite entre deux serveurs réels vérifiée.');
