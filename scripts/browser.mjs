import { chromium } from 'playwright';
import { existsSync, readdirSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
export const root=resolve(import.meta.dirname,'..');
export async function browser(){
 let executablePath=process.env.CHROMIUM_PATH;
 const cache=resolve(homedir(),'.cache/ms-playwright');
 if(!executablePath&&!existsSync(chromium.executablePath())&&existsSync(cache)){
   for(const entry of readdirSync(cache).filter(n=>/^chromium-\d+$/.test(n)).sort((a,b)=>Number(b.split('-')[1])-Number(a.split('-')[1]))){
    const found=resolve(cache,entry,'chrome-linux64/chrome');if(existsSync(found)){executablePath=found;break;}
   }
 }
 return chromium.launch({headless:true,executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
}
export async function withServer(fn,{port=8000,isolated=false}={}){
 const base=`http://127.0.0.1:${port}`;
 let child;let logs='';
 try{
  let running=false;
  try{const r=await fetch(base+'/api/health',{signal:AbortSignal.timeout(700)});running=r.ok&&(await r.json()).synthetic===true;}catch{}
  if(isolated&&running)throw Error(`Le port de test ${port} est déjà occupé. Arrêter le processus concerné.`);
  if(!running){
   mkdirSync(resolve(root,'output'),{recursive:true});
   child=spawn(resolve(root,'demo/backend/.venv/bin/python'),[resolve(root,'scripts/serve.py'),'--demo-mode','--port',String(port)],{cwd:root,env:{...process.env,BEBOP_DB:resolve(root,`output/${isolated?'isolated':'export'}-${port}-events.sqlite3`),BEBOP_PORT:String(port)},stdio:['ignore','pipe','pipe']});
   child.stdout.on('data',b=>logs+=b);child.stderr.on('data',b=>logs+=b);
   let ready=false;
   for(let i=0;i<60;i++){try{const r=await fetch(base+'/api/health');if(r.ok){ready=true;break;}}catch{}if(child.exitCode!==null)break;await new Promise(r=>setTimeout(r,150));}
   if(!ready)throw Error('Serveur non démarré : '+logs);
  }
  return await fn(base);
 }finally{if(child){child.kill('SIGTERM');await new Promise(resolve=>{child.once('exit',resolve);setTimeout(()=>{child.kill('SIGKILL');resolve();},3000).unref();});}}
}
