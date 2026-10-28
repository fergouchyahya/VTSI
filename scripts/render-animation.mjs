import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync,statSync} from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {browser,withServer,root} from './browser.mjs';
const checkOnly=process.argv.includes('--check-only');
const preview=checkOnly||process.argv.includes('--verify-export');
const timeline=JSON.parse(readFileSync(root+'/assets/animation/timeline.json','utf8'));
assert.equal(createHash('sha256').update(readFileSync(root+'/assets/animation/narration-fr.mp3')).digest('hex'),timeline.provenance.audio_sha256,'Narration différente de la chronologie');
const work=root+'/output/animation';mkdirSync(work,{recursive:true});mkdirSync(root+'/output/playwright',{recursive:true});
await withServer(async base=>{
 const b=await browser();const p=await b.newPage({viewport:{width:1920,height:1080},reducedMotion:'no-preference'});const errors=[];p.on('pageerror',error=>errors.push(error.message));
 try{
 await p.goto(base+'/presentation/animation.html?export=1');await p.waitForFunction(()=>window.animationReady===true);
 await p.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));
 for(const scene of timeline.scenes){
  await p.evaluate(time=>window.renderAt(time),Math.min(scene.start+5,scene.end-.2));
  assert.equal(await p.evaluate(()=>window.currentScene),scene.id);
  const overflow=await p.evaluate(()=>[...document.querySelectorAll('#stage h1,#stage h2,#stage p,#stage pre,#subtitle,.mapping,.traffic-row')].filter(e=>{const r=e.getBoundingClientRect();return r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||e.scrollHeight>e.clientHeight+2;}).map(e=>e.textContent));
  assert.deepEqual(overflow,[],`Débordement ${scene.id}`);
  await p.screenshot({path:root+`/output/playwright/animation-${scene.id}.png`});
 }
 assert.deepEqual(errors,[]);
 const expected=timeline.cues.map(c=>c.text);
 for(const cue of timeline.cues){await p.evaluate(time=>window.renderAt(time),cue.start+.01);assert.equal(await p.locator('#subtitle').innerText(),cue.text);}
 await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(time=>window.renderAt(time),timeline.scenes[1].start+.01);assert.equal(await p.locator('[data-enter]').first().evaluate(e=>e.style.opacity),'1');await p.emulateMedia({reducedMotion:'no-preference'});
 const player=await b.newPage({viewport:{width:1366,height:768}});player.on('pageerror',error=>errors.push(error.message));
 await player.goto(base+'/presentation/animation.html');await player.waitForFunction(()=>window.animationReady&&Number.isFinite(document.querySelector('audio').duration));
 assert.ok(Math.abs(await player.locator('audio').evaluate(e=>e.duration)-timeline.duration)<.2);
 await player.getByRole('button',{name:'Lire le film',exact:true}).focus();await player.keyboard.press('Space');
 await player.waitForFunction(()=>document.querySelector('audio').currentTime>.3&&!document.querySelector('audio').paused);
 await player.getByRole('button',{name:'Mettre en pause'}).click();assert.equal(await player.locator('audio').evaluate(e=>e.paused),true);
 const slider=await player.locator('#seek').boundingBox();await player.locator('#seek').click({position:{x:slider.width*.7,y:slider.height/2}});assert.equal(await player.evaluate(()=>window.currentScene),'protection');await player.close();assert.deepEqual(errors,[]);
 if(!preview){
 const fps=24;const frames=Math.ceil(timeline.duration*fps);const path=root+'/exports/bebop-explainer-fr.mp4';
 const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-i',root+'/assets/animation/narration-fr.mp3','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-af','apad','-t',String(frames/fps),'-metadata','title=THE BEBOP PROTOCOL — Explication en français','-metadata','comment=Voix Piper fr_FR-siwis-medium ; données SIWIS, Yamagishi, Honnet, Garner, Lazaridis (2016), CC BY 4.0, https://doi.org/10.7488/ds/1705 ; reconstitution explicative.','-movflags','+faststart',path],{stdio:['pipe','ignore','pipe']});
 let logs='';encoder.stderr.on('data',chunk=>logs+=chunk);let pipeError;encoder.stdin.on('error',error=>pipeError=error);const finished=once(encoder,'close');
 for(let frame=0;frame<frames;frame++){
  await p.evaluate(time=>window.renderAt(time),Math.min(frame/fps,timeline.duration-.001));
  const image=await p.screenshot({type:'jpeg',quality:91});
  if(pipeError)throw pipeError;if(!encoder.stdin.write(image))await once(encoder.stdin,'drain');
  if(frame%240===0)console.log(`Rendu : ${Math.floor(frame/fps)} / ${Math.ceil(timeline.duration)} s`);
 }
 encoder.stdin.end();const [code]=await finished;assert.equal(code,0,logs);
 writeFileSync(root+'/exports/animation-verification.json',JSON.stringify({duration_seconds:frames/fps,frames,fps,bytes:statSync(path).size,resolution:[1920,1080],language:'fr-FR',voice:timeline.provenance,scenes:timeline.scenes.map(({id,start,end})=>({id,start,end})),subtitle_count:expected.length,checks:['six scènes rendues sans débordement','sous-titres identiques au script','mouvement réduit vérifié','lecture audio et pause au clavier vérifiées','déplacement dans la chronologie vérifié','aucune erreur JavaScript'],human_listening_required:true},null,2)+'\n');
 console.log('Créé : exports/bebop-explainer-fr.mp4');
 }
 }finally{await b.close();}
},{port:8014,isolated:true});

if(!checkOnly){
 const path=root+'/exports/bebop-explainer-fr.mp4';
 const probe=spawnSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path],{encoding:'utf8'});assert.equal(probe.status,0,probe.stderr);
 const media=JSON.parse(probe.stdout);const video=media.streams.find(stream=>stream.codec_type==='video');const audio=media.streams.find(stream=>stream.codec_type==='audio');
 assert.equal(video.codec_name,'h264');assert.equal(video.width,1920);assert.equal(video.height,1080);assert.equal(audio?.codec_name,'aac');assert.ok(Math.abs(Number(media.format.duration)-timeline.duration)<.2);
 const decoded=spawnSync('ffmpeg',['-v','error','-i',path,'-f','null','-'],{encoding:'utf8'});assert.equal(decoded.status,0,decoded.stderr);assert.equal(decoded.stderr.trim(),'');
 const volume=spawnSync('ffmpeg',['-hide_banner','-i',path,'-vn','-af','volumedetect','-f','null','-'],{encoding:'utf8'});assert.equal(volume.status,0,volume.stderr);
 const mean=Number(volume.stderr.match(/mean_volume: (-?[\d.]+) dB/)?.[1]);const peak=Number(volume.stderr.match(/max_volume: (-?[\d.]+) dB/)?.[1]);assert.ok(Number.isFinite(mean)&&mean>-45);assert.ok(Number.isFinite(peak)&&peak<0);
 const report=JSON.parse(readFileSync(root+'/exports/animation-verification.json','utf8'));report.media={duration_seconds:Number(media.format.duration),video_codec:video.codec_name,audio_codec:audio.codec_name,mean_volume_db:mean,peak_volume_db:peak,decoded_without_errors:true};
 writeFileSync(root+'/exports/animation-verification.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.media));
}else console.log('Six scènes, quatorze sous-titres, lecteur audio et mouvement réduit vérifiés.');
