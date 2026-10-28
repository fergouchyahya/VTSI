import { browser,withServer,root } from './browser.mjs';
import { mkdirSync } from 'node:fs';
await withServer(async base=>{
 const b=await browser();const p=await b.newPage({viewport:{width:1600,height:900}});
 mkdirSync(root+'/output/playwright',{recursive:true});
 await p.goto(base+'/presentation/');await p.waitForFunction(()=>window.Reveal?.isReady());await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>window.Reveal.configure({transition:"none"}));
 for(let i=0;i<17;i++){await p.evaluate(i=>window.Reveal.slide(i),i);await p.waitForTimeout(100);await p.screenshot({path:`${root}/output/playwright/slide-${String(i).padStart(2,'0')}.png`});}
 await p.goto(base+'/');await p.screenshot({path:root+'/output/playwright/landing.png'});
 for(const [width,height] of [[1366,768],[1920,1080]]){await p.setViewportSize({width,height});await p.goto(base+'/control');await p.waitForTimeout(900);await p.screenshot({path:`${root}/output/playwright/control-${width}.png`,fullPage:true});}
 await b.close();
});
