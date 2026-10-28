import assert from 'node:assert/strict';
import { statSync,mkdirSync } from 'node:fs';
import { browser,withServer,root } from './browser.mjs';
await withServer(async base=>{
 const b=await browser();try{
 const p=await b.newPage({viewport:{width:1600,height:900},reducedMotion:'reduce'});
 await p.goto(base+'/presentation/?print-pdf',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.Reveal?.isReady()&&document.querySelectorAll('.pdf-page').length===17);
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('.pdf-page').count(),17);
 assert.equal(await p.locator('.speaker-notes-pdf').count(),0);
 mkdirSync(root+'/exports',{recursive:true});
 await p.pdf({path:root+'/exports/presentation.pdf',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false,margin:{top:0,right:0,bottom:0,left:0}});
 const bytes=statSync(root+'/exports/presentation.pdf').size;
 console.log(`PDF : ${bytes} octets, 17 pages attendues.`);assert.ok(bytes<2_000_000,'PDF trop lourd');
 }finally{await b.close();}
});
