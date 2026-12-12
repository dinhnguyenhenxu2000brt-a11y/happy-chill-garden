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







 const inventory=await ev(`(()=>{
  const {assets,categories}=FarmArt,groups={};
  for(const a of assets){
   if(!a.name||!categories[a.category]||!a.ref.kind||a.size<=0||a.anchor.y!==1||a.foot.y!==1||a.footprint.depth<=0)throw Error(a.id);
   if(FarmArt.assetFor(a.id)!==a)throw Error('reference '+a.id);
   groups[a.category]=(groups[a.category]||0)+1;
  }
  const first=FarmArt.scene(1,{bench:true}),last=FarmArt.scene(5,{bench:true});
  const home=last.buildings.find(o=>o.id==='home'),store=last.buildings.find(o=>o.id==='warehouse');
  const valid=FarmArt.placementPreview('bench-a','bench',550,-106,{scale:1.1,flip:true});
  if(!valid||valid.assetId!=='bench'||valid.depth!==-106||
   FarmArt.placementPreview('bench-b','bench',550,-106,{},[valid])||
   FarmArt.placementPreview('bench-c','bench',500,230)||
   FarmArt.placementPreview('house','home',550,-106)||
   FarmArt.placementPreview('oversize','bench',550,-106,{scale:2}))throw Error('placement readiness');
  return {groups,ids:new Set(assets.map(a=>a.id)).size,total:assets.length,
   cells:new Set(assets.map(a=>a.ref.cell).filter(Number.isInteger)).size,
   levels:FarmArt.assetFor('home').levels.map(l=>l.size),
   seasonal:[0,1,2,3].map(i=>FarmArt.assetVariant('tree-summer',i).id),
   shared:FarmArt.assetFor('home').ref.cell===FarmArt.assetFor('warehouse').ref.cell,
   cache:first===FarmArt.scene(1,{bench:true}),depth:last.layers.every((o,i,a)=>!i||o.depth>=a[i-1].depth),
   placement:{home:home.size,store:store.size}};
 })()`);
 console.log(inventory);
 assert.deepEqual(inventory.groups,{building:3,bridge:1,tree:3,bush:1,flower:2,rock:1,fence:1,path:3,water:2,grass:1,character:1,crop:159,decoration:1,light:1,effect:4});
 assert.equal(inventory.ids,inventory.total);assert.equal(inventory.total,184);assert.equal(inventory.cells,48);
 assert(inventory.shared&&inventory.cache&&inventory.depth);
 assert.deepEqual(inventory.levels,[146,150,154,158,162]);
 assert.deepEqual(inventory.seasonal,['tree-spring','tree-summer','tree-autumn','tree-summer']);
 assert.deepEqual(inventory.placement,{home:162,store:146});
 await ev(`(()=>{
  const old=fresh(true);old.xp=5000;old.coins=9000000;old.tiles=Array(120).fill(null);
  old.home=HomeCore.fresh();old.home.level=5;old.home.name='Vườn An';old.home.inside[0]='bed';old.home.stock.bed=1;
  old.supplies={carrot:6};old.inventory.carrot=3;old.guide={step:'done'};old.claimed=['first'];
  old.decor=[{flowers:true,bench:true,lantern:true}];
  old.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};Endless.claimQuest(old,'sow',0);
  localStorage.setItem(key,JSON.stringify(old));
 })()`);
 await page.reload();await wait();assert(await ev('!saveBlocked'));
 const snap=()=>ev('[state.coins,state.xp,state.home,state.inventory,state.supplies,state.tiles,state.endless,state.claimed,state.decor]');
 const save=await snap();
 await ev("ExperienceUI.showFeature('settingsPanel')");
 assert.equal(await page.locator('#assetGroup option').count(),0,'preview deferred');
 await click('#assetPreview summary');
 await page.waitForFunction("$('assetGroup').options.length===15");
 assert.equal(await page.locator('#assetGroup option').count(),15);
 const picture=()=>ev("$('assetCanvas').toDataURL()");
 await page.selectOption('#assetGroup','tree');await page.selectOption('#assetSeason','0');
 const spring=await picture();
 await page.selectOption('#assetSeason','2');assert.notEqual(await picture(),spring);
 assert.match(await page.textContent('#assetFacts'),/Cây lá vàng/);
 await page.selectOption('#assetGroup','building');
 const home1=await picture();await page.selectOption('#assetTier','5');
 assert.notEqual(await picture(),home1);assert.match(await page.textContent('#assetFacts'),/162 đơn vị/);
 await page.selectOption('#assetItem','warehouse');assert(await page.locator('#assetTier').isHidden());
 await page.selectOption('#assetGroup','crop');assert.equal(await page.locator('#assetItem option').count(),159);
 await page.selectOption('#assetItem','crop:carrot');
 await page.selectOption('#assetGroup','light');assert.match(await page.textContent('#assetFacts'),/Đèn vườn/);
 await page.selectOption('#assetGroup','effect');await page.selectOption('#assetItem','snow');
 assert.match(await page.textContent('#assetFacts'),/Tuyết/);
 await click('#drawerClose');await wait();

 const render=await ev(`(()=>{
  const r=renderer,t=Math.floor(Date.now()/WEATHER_SLOT)*WEATHER_SLOT+1000,c=r.ctx,draw=c.drawImage,build=r.buildGround,drawWorld=FarmArt.drawObject;
  const images=new Set(),seen=new Map();
  let builds=0,decor=0;
  c.drawImage=function(image,...args){if(image instanceof HTMLImageElement)images.add(image);return draw.call(this,image,...args)};
  r.buildGround=function(){builds++;return build.call(this)};
  FarmArt.drawObject=(r,o,...args)=>{seen.set(o.id,(seen.get(o.id)||0)+1);if(o.id.startsWith('garden-'))decor++;return drawWorld(r,o,...args)};
  try{
   const sample={...state,tiles:state.tiles.slice(0,30),activeDecor:state.decor[0],soilColors:r.groundSoils};
   r.draw(sample,t);r.draw(sample,t+100);
   const bounded=r.ground.width*r.ground.height<=3200000;
   r.draw({...sample,home:{...sample.home,level:1}},t);
   return {images:images.size,builds,decor,bounded,home:seen.get('home'),warehouse:seen.get('warehouse')};
  }finally{c.drawImage=draw;r.buildGround=build;FarmArt.drawObject=drawWorld;}
 })()`);
 assert.deepEqual(render,{images:1,builds:0,decor:9,bounded:true,home:3,warehouse:3});
 assert(await ev(`(()=>{
  const canvas=document.createElement('canvas');canvas.width=180;canvas.height=150;
  const r=Object.create(renderer);r.ctx=canvas.getContext('2d');
  const tree={...FarmArt.scene(1).layers.find(o=>o.id==='west-canopy'),x:90,y:145};
  const draw=(time,motion)=>{
   r.ctx.clearRect(0,0,180,150);
   FarmArt.drawObject(r,tree,{season:1,night:false},time,motion);
   return canvas.toDataURL();
  };
  return draw(1000,true)!==draw(1600,true)&&draw(1000,false)===draw(1600,false);
 })()`),'trees animate only when motion is enabled');
 const openObject=async(id,touch,p=page)=>{
  const location=await p.evaluate(id=>{
   const o=FarmArt.scene(state.home?.level||1).buildings.find(o=>o.id===id),h=o.hitBounds;
   return renderer.worldToClient((h.left+h.right)/2,(h.top+h.bottom)/2);
  },id);
  if(touch)await p.touchscreen.tap(location.x,location.y);else await p.mouse.click(location.x,location.y);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert(await p.evaluate(id=>id==='home'?$('homePanel').open:$('warehouse').open,id),id);
  await p.locator(id==='home'?'#homeReturn':'#drawerClose').click();
 };
 for(const [width,height] of [[390,844],[844,390],[1366,768],[320,568],[360,800],[768,1024],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  assert(await ev(`renderer.hits.every(h=>{const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})===h.index})`));
  await openObject('home',width<1000);await openObject('warehouse',width<1000);
 }
 await click('#mapMode');await click('#zoomOut');await wait();
 const view=await page.locator('#farm').boundingBox(),x=view.x+view.width/2,y=view.y+view.height/2;
 const start=await ev('[renderer.ox,renderer.oy]');
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+79,y+28,{steps:4});await page.mouse.up();
 assert.notDeepEqual(await ev('[renderer.ox,renderer.oy]'),start);
 await click('#zoomReset');await wait();
 assert.deepEqual(await snap(),save);
 await page.reload();await wait();assert.deepEqual(await snap(),save);

 const bad=await browser.newPage();
 const fallbackErrors=[];
 bad.on('pageerror',e=>fallbackErrors.push(e.message));
 await bad.route('http://garden.local/**',r=>r.fulfill({path:path.join(__dirname,new URL(r.request().url()).pathname)}));
 await bad.addInitScript(()=>{
  const Original=window.Image;
  window.Image=class extends Original{
   set src(url){super.src=url.endsWith('farm-atlas.webp')||url.startsWith('data:image/webp;')?'data:image/webp;base64,AAAA':url;}
   get src(){return super.src;}
  };
 });
 await bad.goto(page.url());
 assert.equal(await bad.evaluate('FarmArt.loaded'),false);
 await bad.evaluate("state.xp=950;update();FeatureUnlock.clear()");
 await openObject('home',false,bad);
 await openObject('warehouse',false,bad);
 await bad.evaluate(`FarmArt.drawObject(renderer,{id:'missing',assetId:'invalid-id',type:'decoration',x:350,y:120,size:40},worldAt(Date.now()),Date.now(),false)`);
 assert.deepEqual(fallbackErrors,[]);
 assert.deepEqual(errors,[]);
 console.log('Registry, preview, single atlas, depth, geometry, 9 viewports, saves and invalid atlas fallback OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
