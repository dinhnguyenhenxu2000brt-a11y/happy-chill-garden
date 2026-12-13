const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:2,hasTouch:true});
 const errors=[],native=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>{native.push(d.type());return d.dismiss()});
 const open=async f=>{
  await page.goto(pathToFileURL(path.resolve(f)).href);
  assert.match(await page.title(),/2\.18\.20/);
  assert.equal(await page.evaluate('FarmArt.loaded'),true);
 };
 await open('preview-botanical-v21820.html');
 await page.click('#play');
 const art=await page.evaluate(()=>{
  const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  c.canvas.width=c.canvas.height=192;
  const r={ctx:c};
  const image=()=>c.getImageData(0,0,192,192).data;
  const clear=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,192,192);};
  const colors=a=>a.reduce((n,x,i)=>i%4===3?n:n+x,0);
  return BotanicalArt.layeredKinds.map(kind=>{
   const signatures=[];
   for(let s=-1;s<=3;s++)signatures.push(colors(BotanicalArt.sprite(kind,s).getContext('2d').getImageData(0,0,192,192).data));
   const weather={season:1};
   clear();BotanicalArt.drawLayers(r,kind,3,96,146,192,weather,0);const calm=image();
   clear();BotanicalArt.drawLayers(r,kind,3,96,146,192,weather,1.3);const gale=image();
   clear();BotanicalArt.drawLayers(r,kind,3,96,146,192,{season:3},0);const winter=image();
   const parts=BotanicalArt.cropParts(kind,3).parts.map(part=>{
    clear();c.setTransform(2,0,0,2,96,146);part.paint(r);return colors(image())>0;
   });
   return {kind,growth:new Set(signatures).size,motion:colors(calm)!==colors(gale),
    season:colors(calm)!==colors(winter),parts};
  });
 });
 assert.equal(art.length,7);
 for(const a of art){
  assert.equal(a.growth,5,a.kind);
  assert(a.motion&&a.parts.every(Boolean),a.kind);
  assert.equal(a.season,['apple','bonsai'].includes(a.kind),a.kind);
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction('!livingFrame');
 for(const [width,height] of [[1366,768],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  await page.click('#split');await page.selectOption('#growth',{index:3});
  await page.selectOption('#season',{index:2});await page.selectOption('#weather',{index:2});
  await page.click('#old');await page.click('#parts');await page.click('#pins');await page.click('#zoom');
  assert(await page.evaluate('document.documentElement.scrollWidth<=innerWidth'));
 }
 await open('happy-chill-garden-v21820.html');
 const fixture=await page.evaluate(()=>{
  const now=Date.now(),s=fresh(true);
  s.guide={step:'done'};s.coins=10000000;s.xp=5500;s.livingMotion=true;
  s.reclaimed=Array.from({length:120},(_,i)=>i).filter(i=>i%30>=6).map(i=>plotId(i));
  s.tiles=Array.from({length:120},(_,i)=>({kind:BotanicalArt.layeredKinds[i%7],at:0,
    start:now-20*WORLD_DAY,watered:true,fertilized:false}));
  checkSave(s);
  localStorage.setItem(key,JSON.stringify(s));return key;
 });
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 const density=await page.evaluate(()=>{
  const now=Date.now();
  const s={tiles:Array.from({length:30},(_,i)=>({kind:BotanicalArt.layeredKinds[i%7],start:0,watered:true}))};
  const raw=JSON.stringify(state);
  const timings=[];
  const measure=(wind)=>{
   const start=performance.now();
   for(let loop=0;loop<20;loop++){
    for(const {a,b,index} of renderer.hits){
     const k=s.tiles[index].kind;
     if(wind)BotanicalArt.drawLayers(renderer,k,3,a,b,86,{season:1},Math.sin(loop+index));
     else renderer.ctx.drawImage(renderer.cropSprite(k,3),a-43,b-65,86,86);
    }
    renderer.ctx.getImageData(10,10,1,1);
   }
   timings.push(Math.round((performance.now()-start)*10)/10);
  };
  for(const k of BotanicalArt.layeredKinds){BotanicalArt.cropParts(k,3);renderer.cropSprite(k,3);}
  measure(false);measure(true);measure(true);measure(false);
  const positions=renderer.hits.filter(({a,b,index})=>{
   const p=renderer.worldToClient(a,b);return renderer.hit({clientX:p.x,clientY:p.y})===index;
  }).length;
  renderer.draw(s,now);
  return {timings,positions,plants:Object.keys(CROPS).length,tiles:state.tiles.length,same:raw===JSON.stringify(state)};
 });
 console.log({art,density});
 assert.deepEqual([density.positions,density.plants,density.tiles,density.same],[30,156,120,true]);
 assert.equal(fixture,'farm-v062');
 await page.emulateMedia({reducedMotion:'no-preference'});
 const outcome=await page.evaluate(()=>{
  const k='sunflower';
  const t=state.tiles[0];t.kind=k;t.watered=true;
  return {k,q:progress(t,Date.now()),stock:state.inventory[k]||0};
 });
 assert.equal(outcome.q,1);
 await page.evaluate(()=>{tap(0,'harvest')});
 await page.click('#gameDialogCancel');
 assert.equal(await page.evaluate('state.tiles[0].kind'),'sunflower');
 await page.waitForTimeout(420);
 await page.evaluate(()=>{tap(0,'harvest')});
 await page.click('#gameDialogAccept');
 await page.waitForFunction("!$('gameDialog').open");
 const after=await page.evaluate("state.inventory.sunflower||0");
 assert(after-outcome.stock>=1&&after-outcome.stock<=5);
 const data=await page.evaluate('JSON.stringify([state.inventory.sunflower,state.coins,state.xp,state.tiles])');
 await page.reload();await page.waitForFunction("$('boot').hidden");
 assert.equal(await page.evaluate('JSON.stringify([state.inventory.sunflower,state.coins,state.xp,state.tiles])'),data);
 assert.deepEqual(errors,[]);assert.deepEqual(native,[]);
 console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});