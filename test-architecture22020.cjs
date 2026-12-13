const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:2,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack)&&console.error(e.stack));
 const open=async file=>{
  await page.goto(pathToFileURL(path.resolve(file)).href);
  assert.equal(await page.evaluate('FarmArt.loaded'),true);
  assert.match(await page.title(),/2\.20\.20/);
 };


 await open('preview-architecture-v22020.html');
 assert.equal(await page.evaluate('ArchitectureArt.ready'),true);
 const stats=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d'),pixels=()=>ctx.getImageData(0,0,256,256).data;
  FarmArt.stamp(ctx,'home',128,256,256);
  const original=pixels(),counts=[];
  for(let i=0;i<4;i++){
   ctx.clearRect(0,0,256,256);ArchitectureArt.layer({ctx},i);
   counts.push(pixels().filter((v,i)=>i%4===3&&v).length);
  }
  ctx.clearRect(0,0,256,256);
  for(let i=0;i<4;i++)ArchitectureArt.layer({ctx},i);
  return {counts,diff:pixels().filter((v,i)=>Math.abs(v-original[i])>1).length};
 });
 console.log(stats);assert.ok(stats.counts.every(x=>x>200));assert.equal(stats.diff,0);
 await page.click('#play');
 const hash=()=>page.evaluate('canvas.toDataURL()');
 const tiers=new Set();
 for(let index=0;index<5;index++){
  await page.selectOption('#tier',{index});tiers.add(await hash());
 }
 assert.equal(tiers.size,5);
 for(const id of ['home','warehouse']){
  await page.selectOption('#site',id);
  for(const btn of ['door','night','zoom','rain','split','old','parts']){
   const before=await hash();await page.click('#'+btn);assert.notEqual((await hash())===before,true,btn);
  }
  const seasons=new Set();
  for(let index=0;index<4;index++){await page.selectOption('#season',{index});seasons.add(await hash());}
  assert.equal(seasons.size,4);
 }
 for(const [width,height] of [[1280,800],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  for(const id of ['room','valley','home','warehouse']){
   await page.selectOption('#site',id);
   assert.ok(await page.evaluate('document.documentElement.scrollWidth<=innerWidth'));
   if(id==='room')assert.equal(await page.locator('[data-slot]').count(),7);
   if(id==='valley')assert.ok(await page.locator('#room svg path').count()>10);
  }
 }
 await page.click('#play');
 const frame=await hash();await page.waitForTimeout(550);assert.ok(frame!==await hash());
 console.log('ms/30 pairs, canvas commands',await page.evaluate(()=>{
  const list=FarmArt.scene(5).buildings,start=performance.now();
  for(let i=0;i<30;i++)for(const o of list)FarmArt.drawObject(renderer,o,{night:true,hour:20,season:3,weather:2},i*100,true);
  return performance.now()-start;
 }));
 await open('happy-chill-garden-v22020.html');

 await page.evaluate("localStorage.setItem(key,JSON.stringify({...fresh(true),guide:{step:'done'},livingMotion:true}))");
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 for(const [width,height] of [[1366,768],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  assert.equal(await page.evaluate(()=>{
   const layers=FarmArt.scene(5).layers;
   if(!ArchitectureArt.ready||layers.some((o,i)=>i&&o.depth<layers[i-1].depth))return false;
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
 await page.setViewportSize({width:1366,height:768});
 const run=code=>page.evaluate(code);
 page.setDefaultTimeout(5000);
  const time=await run(`(()=>{
   const now=8*WORLD_DAY+11*WORLD_DAY/24,s=fresh(true);
   s.tiles=Array(120).fill(null);s.coins=15000000;s.xp=5500;s.livingMotion=true;s.guide={step:'done'};
   s.home=HomeCore.fresh();s.home.level=5;s.home.name='Hiên An';s.home.stock={table:1,bed:1,lamp:1};
   s.home.inside[0]='table';s.home.inside[8]='lamp';
   s.character={...CharacterCore.initial(),name:'An',owned:['shirt','none','forest','hat','glasses'],outfit:'forest',accessory:'hat'};
   s.inventory.carrot=5;s.supplies={carrot:3};
   localStorage.setItem(key,JSON.stringify(s));
   return now;
  })()`);
  await page.clock.setFixedTime(new Date(time));
  await page.reload();
  await page.waitForFunction('FarmArt.ready&&document.querySelector("#boot").hidden');
  assert.match(await page.title(),/2\.20\.20/);
  assert(await run('!saveBlocked&&state.tiles.length===120&&state.home.inside[0]==="table"'));
  assert(await run(`(()=>{
   const legacy={version:1,level:2,theme:'sage',stock:{table:1},inside:['table',...Array(8).fill(null)],yard:Array(9).fill(null)};
   const copy=decodeSave(JSON.stringify({...state,home:legacy}));
   return copy.home.version===2&&copy.home.legacyLevel===2&&copy.home.stock.table===1&&copy.home.inside[0]==='table';
  })()`));
  // Exercise the same hit-test used for canvas taps before opening the Home zone.
  assert.equal(await run(`(()=>{
   const {x,y}=FarmArt.scene(5).buildings.find(b=>b.id==='home');
   const p=renderer.worldToClient(x,y-40);
   return FarmBuildings.hit({clientX:p.x,clientY:p.y});
  })()`),'home');
  const home=await run(`(()=>{
   const {x,y}=FarmArt.scene(5).buildings.find(b=>b.id==='home');
   return renderer.worldToClient(x,y-40);
  })()`);
  await page.mouse.click(home.x,home.y);
  await page.waitForFunction("$('homeTierTrack').children.length===5");
  const distinct=await run(`(()=>{
   const canvas=document.createElement('canvas');canvas.width=240;canvas.height=160;
   const asset=FarmArt.assetFor('home'),renders=[],previews=[];
   for(let tier=1;tier<=5;tier++){
    FarmArt.drawPreview(canvas,asset,1,tier);renders.push(canvas.toDataURL());
    previews.push(HomeArt.exterior(tier));
   }
   return [new Set(renders).size,new Set(previews).size,Object.values(HomeCore.upgrades).map(d=>d.player)];
  })()`);
  assert.deepEqual(distinct,[5,5,[10,20,30,40,50]]);
  assert.match(await page.locator('#homeNameHeading').textContent(),/Hiên An/);

 assert.ok(await run(`(()=>{
  const s=structuredClone(state);
  return HomeCore.move(s,'inside',0,2)&&!HomeCore.move(s,'inside',2,8)&&
   HomeCore.rotate(s,'inside',2)&&HomeArt.room(s.home,'inside',2).includes('data-slot="2"')&&
   HomeCore.place(s,'inside',2,null)&&HomeCore.place(s,'inside',1,'table')&&!HomeCore.place(s,'inside',2,'table');
 })()`));
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 await page.evaluate(()=>{ExperienceUI.switchArea('farm')});
 await page.waitForTimeout(300);
 const store=await run(`(()=>{const {x,y}=FarmArt.scene(5).buildings.find(b=>b.id==='warehouse');return renderer.worldToClient(x,y-40)})()`);
 await page.mouse.click(store.x,store.y);
 await page.waitForFunction("$('featureDrawer').open");
 assert.ok(await run("state.home.inside[0]==='table'&&state.home.name==='Hiên An'&&state.inventory.carrot===5"));
 assert.deepEqual(errors,[]);
 console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});