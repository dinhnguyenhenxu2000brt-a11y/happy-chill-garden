const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
 const page=await browser.newPage({hasTouch:true}),errors=[];
 page.setDefaultTimeout(3500);
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('dialog',d=>d.accept());
 await page.route('http://garden.local/**',r=>r.fulfill({path:path.join(__dirname,new URL(r.request().url()).pathname)}));
 const ev=s=>page.evaluate(s),click=s=>page.locator(s).click();
 const wait=()=>ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
 await page.goto(process.argv[2]?require('node:url').pathToFileURL(path.resolve(process.argv[2])).href:'http://garden.local/index.html');
 assert(await ev('FarmArt.loaded'));
 await wait();









 const m=await ev(`(()=>{
  const s=fresh(true),coins=1000000,now=Date.now();
  s.coins=coins;s.reclaimed=Array.from({length:24},(_,i)=>plotId(i+6));
  s.supplies={carrot:4};
  const ids=Array.from({length:30},(_,i)=>i);
  const q=farmBatchQuote(s,'plant','carrot',ids,3,now);
  if(q.issue||q.ids.length!==30||q.seeds!==4||q.needed!==26||q.cost!==26*CROPS.carrot.cost)throw Error('quote');
  if(executeFarmBatch(s,'plant','carrot',ids,3,now)!==30||s.coins!==coins-q.cost||stock(s,'carrot')!==0)throw Error('plant');
  if(executeFarmBatch(s,'plant','carrot',ids,fieldBatchLimit(s,'plant'),now)!==0)throw Error('duplicate');
  const a=fresh(true);a.coins=10000000;a.xp=700;a.reclaimed=s.reclaimed.slice();upgradeTech(a);
  if(techPlan(a,'plant','carrot',0).ids.length!==5||fieldPlantLimit(a)!==30||fieldCareLimit(a)!==5)throw Error('technology');
  return true;
 })()`);
 assert(m);
 await ev("state.xp=6000;state.coins=2000000;state.guide={step:'done'};update();FeatureUnlock.clear()");
 await page.setViewportSize({width:1366,height:768});await wait();
 const tap=async i=>{
  const p=await page.evaluate(i=>{const h=renderer.hits.find(h=>h.index===i);return renderer.worldToClient(h.a,h.b)},i);
  await page.mouse.click(p.x,p.y);await wait();
 };
 const seed=async key=>{
  if(await page.locator('#seedRail').isHidden())await click('#seedToggle');
  await page.fill('#seedQuery',await page.evaluate(k=>CROPS[k].name,key));
  await click('#seeds [data-seed='+key+']');
 };
 await seed('purpleCabbage');assert.equal(await ev('kind'),'carrot');
 await click('#seedConfirm');assert.equal(await ev('tool'),'plant');await tap(0);
 await seed('pinkPumpkin');assert.equal(await ev('kind'),'purpleCabbage');
 await click('#seedConfirm');await tap(1);
 await seed('carrot');await click('#seedConfirm');await tap(2);
 assert.deepEqual(await ev('state.tiles.slice(0,3).map(t=>t.kind)'),['purpleCabbage','pinkPumpkin','carrot']);
 await ev("BatchFarm.open('water')");
 await seed('pinkPumpkin');await click('#seedConfirm');assert.equal(await ev("$('batchAction').value"),'plant');
 await click('#batchQuick summary');await click('#batchQuick [data-count="30"]');
 assert.match(await page.textContent('#batchCosts'),/Bí đỏ hồng/);
 await click('#batchSow');assert(await ev("state.tiles.slice(3,6).every(t=>t?.kind==='pinkPumpkin')"));
 await click('#batchExit');await click('#zoomReset');await wait();
 const previous=await ev('JSON.stringify(state)');
 for(const [w,h] of [[1366,768],[2560,1080],[390,844],[844,390],[768,1024],[320,568],[1024,768],[1280,720],[360,800]]){
  await page.setViewportSize({width:w,height:h});await wait();
  const dim=await ev(`(()=>{
   const canvas=$('farm').getBoundingClientRect(),stage=$('farm').parentElement.getBoundingClientRect(),v=renderer.worldViewport();
   return [canvas.width,stage.width,canvas.height,stage.height,v.left,v.right,v.top,v.bottom,renderer.world.left,renderer.world.right,renderer.world.top,renderer.world.bottom];
  })()`);
  assert(Math.abs(dim[0]-dim[1])<=1&&Math.abs(dim[2]-dim[3])<=1,w+'x'+h+' framing '+dim);
  assert(dim[4]>=dim[8]-.1&&dim[5]<=dim[9]+.1&&dim[6]>=dim[10]-.1&&dim[7]<=dim[11]+.1,w+'x'+h+' world bounds '+dim);
  assert(await ev(`renderer.hits.every(h=>{const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})===h.index})`));
 }
 await page.setViewportSize({width:1366,height:768});await wait();await click('#zoomReset');
 const box=await page.locator('#farm').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+80,y+36,{steps:4});await page.mouse.up();
 assert(await ev('renderer.zoom===1&&renderer.ox!==0'));
 for(const zoom of [1.25,1.5,1.75]){
  await click('#zoomIn');await wait();
  assert.equal(await ev('renderer.zoom'),zoom);
  const before=await ev('renderer.ox');
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-45,y-20,{steps:3});await page.mouse.up();
  assert.notEqual(await ev('renderer.ox'),before);
  assert(await ev(`renderer.hits.every(h=>{const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})===h.index})`));
 }
 assert.equal(await ev('JSON.stringify(state)'),previous);
 await click('#zoomReset');
 await page.setViewportSize({width:390,height:844});await wait();
 const b=await page.locator('#farm').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;
 const dev=await page.context().newCDPSession(page);
 const p=(x,y,id=1)=>({x,y,id});
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p(cx,cy)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p(cx+52,cy+28)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert(await ev('renderer.zoom===1&&renderer.ox!==0'));
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p(cx-30,cy,1),p(cx+30,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p(cx-55,cy,1),p(cx+55,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert(await ev('renderer.zoom>1'));assert.equal(await ev('JSON.stringify(state)'),previous);
 await click('#zoomReset');
 await ev(`(()=>{
  state.tiles.push(...Array(90).fill(null));
  state.home=HomeCore.fresh();state.home.level=1;state.home.name='Vườn An';
  GardenDecoration.buy(state,'fence');GardenDecoration.commit(state,'d1',{field:0,x:530,y:-106,flip:false,scale:1},null);
  update();FeatureUnlock.clear();
 })()`);
 // Toggle motion through the existing settings panel.
 await ev("ExperienceUI.showFeature('settingsPanel')");
 await click('#livingToggle');assert(await ev("document.body.classList.contains('living-ui-motion')"));
 await click('#drawerClose');await wait();
 await page.waitForFunction('livingCanDraw()');
 const living=await ev(`(()=>{
  const now=Date.now(),actor=livingResident(now);
  livingReact('water');
  const pose=livingResident(now+240);
  return [actor.breath!==0,pose.action==='water'&&pose.pose>0,livingCanvasMotion()];
  function livingCanvasMotion(){
   const canvas=document.createElement('canvas');canvas.width=180;canvas.height=170;
   const r=Object.create(renderer);r.ctx=canvas.getContext('2d');
   const tree={...FarmArt.scene(1).layers.find(o=>o.id==='west-canopy'),x:90,y:150};
   const draw=t=>{r.ctx.clearRect(0,0,180,170);FarmArt.drawObject(r,tree,{season:0,weather:2},t,true);return canvas.toDataURL()};
   return draw(1000)!==draw(1500);
  }
 })()`);
 assert.deepEqual(living,[true,true,true]);
 await ev("state.tiles[0].start=Date.now();state.tiles[0].watered=false;tap(0,'water')");
 assert(await ev("state.tiles[0].watered&&document.querySelector('.farm-fx[data-action=water]')"));
 const modalFx=await ev(`(()=>{
  ExperienceUI.showFeature('shop');
  return [livingCanDraw(),livingEffects.has($('drawerContent')),$('featureDrawer').open,livingEnabled(),
   $('drawerContent').getBoundingClientRect().toJSON()];
 })()`);
 assert(!modalFx[0]&&modalFx[1],JSON.stringify(modalFx));
 await click('#drawerClose');await wait();
 await click('#areaNav [data-area=map]');
 await page.waitForFunction("document.body.classList.contains('living-motion')");
 assert(await ev("document.querySelector('#atlasSurface .living-water')&&document.querySelector('#atlasSurface .living-tree')"));
 assert(await ev("getComputedStyle(document.querySelector('#atlasSurface .living-water')).animationName!=='none'"));
 assert(await ev("!livingCanDraw()"));
 await click('#areaNav [data-area=character]');await wait();
 await page.waitForFunction("getComputedStyle(document.querySelector('#characterArt .avatar-eyes')).animationName==='hcg-avatar-blink'");
 assert(await ev("!document.body.classList.contains('living-motion')"));
 await page.emulateMedia({reducedMotion:'reduce'});await wait();
 assert(await ev("!livingEnabled()&&!livingFrame&&!livingEffects.size"));
 assert(await ev("getComputedStyle(document.querySelector('#characterArt .avatar-eyes')).animationName==='none'"));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await click('#areaNav [data-area=farm]');await wait();
 // Camera remains consistent with the direct Home and Storage targets.
 for(const id of ['home','warehouse']){
  const q=await page.evaluate(id=>{
   const o=FarmArt.scene(1).buildings.find(o=>o.id===id),r=o.hitBounds;
   return renderer.worldToClient((r.left+r.right)/2,(r.top+r.bottom)/2);
  },id);
  await page.touchscreen.tap(q.x,q.y);await wait();
  assert(await ev(id==='home'?"$('homePanel').open":"$('warehouse').open"));
  await click(id==='home'?'#homeReturn':'#drawerClose');await wait();
 }
 for(let i=1;i<4;i++){
  await click('#nextField');await wait();
  assert.equal(await ev('field'),i);
  assert(await ev(`renderer.hits.every(h=>{const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})===h.index})`));
 }
 const snap=await ev('[state.home,state.gardenLayout,state.tiles,state.supplies,state.coins]');
 await page.reload();await wait();
 assert.deepEqual(await ev('[state.home,state.gardenLayout,state.tiles,state.supplies,state.coins]'),snap);
 assert.deepEqual(errors,[]);
 console.log('Seeds, 30 manual plots, machine caps, 9 viewports, 100% pan, Living World, Avatar and saves passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
