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










 const now=await ev(`(()=>{let t=Date.now();while(worldAt(t).hour!==11||worldAt(t).weather===2)t+=WORLD_DAY/24;return t})()`);
 await page.clock.setFixedTime(new Date(now));
 await ev(`(()=>{
  const s=fresh(true);s.xp=5500;s.coins=5000000;s.guide={step:'done'};
  s.tiles=Array(120).fill(null);s.reclaimed=Array.from({length:24},(_,i)=>plotId(i+6));
  s.supplies={carrot:3,fertilizer:4};s.inventory.carrot=21;
  s.home=HomeCore.fresh();s.home.level=1;s.home.name='Vườn An';
  s.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};
  GardenDecoration.buy(s,'fence');GardenDecoration.commit(s,'d1',{field:0,x:530,y:-106,flip:false,scale:1},null);
  localStorage.setItem(key,JSON.stringify(s));
 })()`);
 await page.reload();await wait();
 assert(await ev('!saveBlocked&&state.tiles.length===120'));
 await page.setViewportSize({width:1366,height:768});await wait();
 const select=async id=>{
  if(await page.locator('#seedRail').isHidden())await click('#seedToggle');
  await page.fill('#seedQuery',await page.evaluate(k=>CROPS[k].name,id));
  await click('#seeds [data-seed='+id+']');
 };
 await ev("BatchFarm.open('plant');BatchFarm.toggle(2);BatchFarm.toggle(4)");
 await select('purpleCabbage');assert.equal(await ev('kind'),'carrot');
 assert.match(await page.textContent('#seedPreviewInfo'),/Đang xem/);
 await click('#seedConfirm');
 assert.equal(await ev('kind'),'purpleCabbage');assert.deepEqual(await ev('[...renderer.batchSelection]'),[2,4]);
 await select('carrot');await click('#seedConfirm');
 await click('#batchQuick summary');await click('#batchQuick [data-job=plant]');
 const moneyBefore=await ev('state.coins');
 assert.match(await page.textContent('#batchCosts'),/30 ô xử lý/);
 await click('#batchSow');assert.equal(await ev('state.tiles.filter(Boolean).length'),30);
 assert.equal(await ev('state.coins'),moneyBefore-await ev('27*CROPS.carrot.cost'));
 await ev("state.tiles[0].watered=false;state.tiles[1].watered=false;BatchFarm.open('water');BatchFarm.toggle(0);BatchFarm.toggle(1)");
 await page.selectOption('#batchAction','fertilize');assert.deepEqual(await ev('[...renderer.batchSelection]'),[0,1]);
 await click('#batchQuick summary');await click('#batchQuick [data-job=water]');
 assert.equal(await ev('renderer.batchSelection.size'),30);
 await click('#batchSow');assert(await ev('state.tiles.slice(0,30).every(t=>t.watered)'));
 await click('#batchExit');
 await ev("renderer.selected=0;PlotDetails.open();requestDraw()");await wait();
 assert.match(await page.textContent('#plotName'),/Cà rốt/);
 assert.match(await page.textContent('#plotCare'),/Đã tưới/);
 assert.match(await page.textContent('#plotGrowth'),/giây/);
 await click('#plotClose');

 await ev("ExperienceUI.showFeature('shop')");
 await page.fill('#shopQty','2');
 const beforePurchase=await ev('[state.coins,stock(state,"carrot")]');
 await click('#shopList [data-key=carrot] button');
 assert.deepEqual(await ev('[state.coins,stock(state,"carrot")]'),[beforePurchase[0]-await ev('2*CROPS.carrot.cost'),beforePurchase[1]+2]);
 await ev("ExperienceUI.showFeature('warehouse')");
 await ev("WarehouseSale.show(CROPS.carrot.name,()=>CROPS.carrot.name,'carrot')");
 await click('#salePriceGuide summary');
 await page.waitForFunction("$('salePrices').textContent.includes('Đấu giá')");
 assert.match(await page.textContent('#salePrices'),/Giá thường.*lễ hội.*Đấu giá/);
 await page.fill('#saleQty','2');
 const beforeSale=await ev('[state.coins,state.inventory.carrot,marketCropOffer("carrot").unit]');
 await click('#saleOne');
 assert.deepEqual(await ev('[state.coins,state.inventory.carrot]'),[beforeSale[0]+2*beforeSale[2],beforeSale[1]-2]);
 assert(await page.locator('#saleOne').isDisabled());
 await click('#drawerClose');await wait();

 await ev("ExperienceUI.showFeature('missions')");
 await page.check('#endlessReadyOnly');
 const quest=page.locator('#endlessQuestList [data-quest=sow]');
 assert.equal(await quest.count(),1);
 const reward=await ev('state.coins');
 await quest.click();assert(await ev('state.endless.tiers.sow===1'));
 assert.equal(await ev('state.coins'),reward+await ev('Endless.tiers.find(t=>t.id==="sow").levels[0].reward'));
 assert.equal(await quest.count(),0);
 await ev("ExperienceUI.showFeature('achievements')");
 const badges=page.locator('#endlessBadges summary');
 if(await badges.count()&&await ev("!$('endlessBadges').open"))await badges.click();
 await page.selectOption('#endlessCrop','carrot');await page.selectOption('#endlessStatus','ready');
 assert(await page.locator('#endlessBadgeList button:not(:disabled)').count()>0);
 await page.locator('#endlessBadgeList button:not(:disabled)').first().click();
 assert(await ev('state.endless.badges.length===1'));
 await click('#drawerClose');await wait();

 await ev("ExperienceUI.showFeature('settingsPanel')");await click('#contextGuide summary');
 assert.match(await page.textContent('#contextGuide'),/cải tạo.*Kho/s);
 await click('#drawerClose');await wait();
 await ev('GardenDecoration.enter()');await wait();
 await page.selectOption('#decorPlaced','d1');await click('#decorMove');await click('#decorCancel');
 assert.equal(await page.locator('#decorPlaced').inputValue(),'d1');
 assert(await ev('GardenDecoration.layout(state).byId.get("d1").pose.x===530'));
 await click('#decorExit');await click('#zoomReset');await wait();

 const saved=await ev('[state.coins,state.home,state.tiles,state.gardenLayout,state.endless]');
 for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390],[1366,768],[320,568],[1024,768],[1280,720],[2560,1080]]){
  await page.setViewportSize({width,height});await wait();
  await page.waitForFunction(`(()=>{const a=$('farm').getBoundingClientRect(),b=$('farm').parentElement.getBoundingClientRect();
   return Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1})()`);
  const viewport=await ev(`(()=>{const a=$('farm').getBoundingClientRect(),b=$('farm').parentElement.getBoundingClientRect();
   return [a.width,a.height,b.width,b.height,renderer.hits.filter(h=>{
    const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})!==h.index;
   }).length]})()`);
  assert(Math.abs(viewport[0]-viewport[2])<=1&&Math.abs(viewport[1]-viewport[3])<=1&&!viewport[4],width+'x'+height+' '+viewport);
 }
 const rect=await page.locator('#farm').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+39,y+23,{steps:5});await page.mouse.up();
 assert(await ev('renderer.zoom===1&&renderer.ox!==0'));
 await click('#zoomReset');await wait();
 for(const id of ['home','warehouse']){
  const p=await page.evaluate(id=>{
   const o=FarmArt.scene(1).buildings.find(o=>o.id===id),b=o.hitBounds;
   return renderer.worldToClient((b.left+b.right)/2,(b.top+b.bottom)/2);
  },id);
  await page.mouse.click(p.x,p.y);await wait();
  assert(await ev(id==='home'?"$('homePanel').open":"$('warehouse').open"));
  await click(id==='home'?'#homeReturn':'#drawerClose');await wait();
 }
 await click('#areaNav [data-area=map]');assert(await ev("$('mapPanel').open"));
 await click('#areaNav [data-area=character]');assert(await ev("$('characterPanel').open"));
 await click('#areaNav [data-area=farm]');await wait();
 assert.deepEqual(await ev('[state.coins,state.home,state.tiles,state.gardenLayout,state.endless]'),saved);
 await page.reload();await wait();assert.deepEqual(await ev('[state.coins,state.home,state.tiles,state.gardenLayout,state.endless]'),saved);
 assert(await ev(`(()=>{
  const other=JSON.parse(localStorage.getItem(key));other.coins+=123;
  const payload=JSON.stringify(other);localStorage.setItem(key,payload);
  state.coins+=10;save();
  return saveBlocked&&localStorage.getItem(key)===payload;
 })()`),'external progress cannot be overwritten');
 assert.deepEqual(errors,[]);
 console.log('Farming workflow, batch, market, guide, rewards, decoration, 9 viewports and save protection OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
