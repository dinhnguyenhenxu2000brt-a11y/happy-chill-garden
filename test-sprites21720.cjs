const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:2,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const open=async file=>{
  await page.goto(pathToFileURL(path.resolve(file)).href);
  assert.equal(await page.evaluate('FarmArt.loaded'),true);
  assert.match(await page.title(),/2\.17\.20/);
 };
 await open('preview-sprites-v21720.html');
 await page.waitForSelector('#samples button');
 await page.click('#play');
 const report=await page.evaluate(()=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  ctx.canvas.width=ctx.canvas.height=256;
  const r={ctx},results=[];
  for(const id of ids){
   const p=FarmArt.separatedSprite(id);ctx.setTransform(1,0,0,1,128,256);
   const bounds=ctx=>ctx.getImageData(-0,0,256,256).data;
   const clear=()=>ctx.clearRect(-128,-256,256,256);
   clear();FarmArt.stamp(ctx,id,0,0,256);const original=bounds(ctx);
   clear();FarmArt.paintParts(r,[p.base],{});const fixed=bounds(ctx);
   clear();FarmArt.paintParts(r,[p.moving],{});const moving=bounds(ctx);
   clear();FarmArt.paintParts(r,[p.base,p.moving],{});const joined=bounds(ctx);
   const delta=original.reduce((m,v,i)=>Math.max(m,Math.abs(v-joined[i])),0);
   const same=original.every((v,i)=>i%4===3?v===joined[i]:Math.abs(v-joined[i])<=1);
   const count=a=>a.filter((v,i)=>i%4===3&&v).length;
   clear();FarmArt.paintParts(r,[p.base,{...p.moving,angle:.026}],{});
   const changed=bounds(ctx).some((v,i)=>v!==joined[i]);
   results.push([id,same,count(fixed),count(moving),changed,count(joined),delta]);
  }
  const ms=[];
  for(const variant of ['old','parts','parts','old']){
   mode=variant;id='tree-summer';
   drawSample(0);
   const t=performance.now();
   const previewContext=document.getElementById('view').getContext('2d');
   for(let i=0;i<30;i++){
    drawSample(i*70);
    previewContext.getImageData(600,380,1,1);
   }
   ms.push(Math.round((performance.now()-t)*10)/10);
  }
  return {results,ms};
 });
 console.log(report);
 for(const [id,same,fixed,moving,changed,joined] of report.results){
  assert(same,id);assert(fixed>100&&moving>100&&changed,id);assert.equal(fixed+moving,joined,id);
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction('!livingFrame');
 for(const [width,height] of [[1366,768],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  await page.click('#split');await page.click('#zoom');await page.click('#parts');await page.click('#pins');
  assert(await page.evaluate('document.documentElement.scrollWidth<=innerWidth'));
 }
 await open('happy-chill-garden-v21720.html');
 await page.evaluate("localStorage.setItem(key,JSON.stringify({...fresh(true),guide:{step:'done'},livingMotion:true}))");
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 for(const [width,height] of [[1366,768],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  assert.equal(await page.evaluate(()=>{
   const layers=FarmArt.scene(5).layers;
   if(FarmArt.lifted.length!==5||layers.some((o,i)=>i&&o.depth<layers[i-1].depth))return false;
   if(!FarmArt.lifted.every(o=>layers.filter(x=>x.id===o.id).length===1))return false;
   const old=renderer.zoom;
   try{
    for(const z of [1,1.25,2.5]){
     renderer.zoom=z;
     for(const {a,b,index} of renderer.hits){
      const p=renderer.worldToClient(a,b);
      if(renderer.hit({clientX:p.x,clientY:p.y})!==index)return false;
     }
     for(const o of FarmArt.scene(state.home?.level||1).buildings){
      const b=o.hitBounds,p=renderer.worldToClient((b.left+b.right)/2,(b.top+b.bottom)/2);
      if(FarmBuildings.hit({clientX:p.x,clientY:p.y})!==o.id)return false;
     }
    }
   }finally{renderer.zoom=old;}
   return Object.keys(CROPS).length===156&&key==='farm-v062';
  }),true);
 }
 await page.evaluate(()=>{tap(0,'plant')});
 await page.click('#gameDialogCancel');assert.equal(await page.evaluate('state.tiles[0]'),null);
 await page.waitForTimeout(450);
 await page.evaluate(()=>{tap(0,'plant')});
 await page.click('#gameDialogAccept');await page.waitForFunction('state.tiles[0]?.kind==="carrot"');
 const saved=await page.evaluate('JSON.stringify([state.tiles[0],state.coins,state.supplies])');
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 assert.equal(await page.evaluate('JSON.stringify([state.tiles[0],state.coins,state.supplies])'),saved);
 assert.deepEqual(errors,[]);
 console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});