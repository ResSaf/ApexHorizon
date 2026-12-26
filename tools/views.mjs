// Takes the menu's photographs of every road in every weather: needs Playwright and the game served at 127.0.0.1:4196.
import {chromium} from 'playwright';import {writeFileSync,mkdirSync} from 'fs'
// node tools/views.mjs 1280 720 models/views "0@.6;1@.12;2@.35;..." : road@where along it, as a share of its length
const [,,W,H,out,spec]=process.argv;mkdirSync(out,{recursive:true})
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,200)))
await p.addInitScript(()=>{const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return G.call(this,t,{...o,preserveDrawingBuffer:true})}})
await p.goto('http://127.0.0.1:4196/',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>/Start driving/i.test(document.body.innerText),null,{timeout:300000,polling:500})
await p.evaluate(()=>{window.__hold=1;const P=WebGL2RenderingContext.prototype;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){const o=P[k];P[k]=function(...a){if(!window.__mute)return o.apply(this,a)}}});await p.waitForTimeout(3000)
for(const part of spec.split(';')){const all=part.includes('@'),[i,ks]=part.split(/[:@]/),ns=await p.evaluate(i=>__g.moods(i)?.length||1,+i);for(let m=0;m<(all?ns:1);m++){const t=Date.now();
 await p.evaluate(async([i,m])=>{const g=__g;await g.fetchRoad(i,m);g.layRoad(i,m);await g.world().far;g.setup();g.UI.show('quick')},[+i,m]);await p.waitForTimeout(300)
 for(const k of ks.split(',')){const d=await p.evaluate(async([k])=>{const g=__g,q=g.path,a=Math.min(q.x.length-12,Math.round(q.finish*k/(q.length/q.x.length))),step=q.length/q.x.length,A=Math.round(8/step)||1,N=Math.round(40/step)||6;g.me.s=a*step;g.me.v=0;window.__mute=1;g.frame(performance.now(),1/60,true);window.__mute=0;g.me.vis.g.visible=false;const c=g.cam;c.fov=52;c.position.set(q.x[a-A]??q.x[0],(q.y[a-A]??q.y[0])+2.6,q.z[a-A]??q.z[0]);const n=Math.min(q.x.length-1,a+N);c.up.set(0,1,0);c.lookAt(q.x[n],q.y[n]+3.2,q.z[n]);c.updateProjectionMatrix();c.updateMatrixWorld();for(let z=0;z<2;z++){g.world().update(20+z/60,c.position,g.me.s,1/60);g.post.render(g.scene,c)}const u=document.getElementById('c').toDataURL('image/webp',.82);g.me.vis.g.visible=true;return u},[+k]);writeFileSync(`${out}/${i}-${m}${all?'':'-'+k}.webp`,Buffer.from(d.split(',')[1],'base64'))}
 console.log(i,m,((Date.now()-t)/1000).toFixed(0)+' s')}}
await b.close()
