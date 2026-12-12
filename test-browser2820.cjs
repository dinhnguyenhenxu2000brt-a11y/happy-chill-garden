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








 let accept=true,dialogs=0;
 page.removeAllListeners('dialog');
 page.on('dialog',d=>{dialogs++;return accept?d.accept():d.dismiss()});
 const report=await ev(`(()=>{
  const D=GardenDecoration,s=fresh(true),p=(x,y,field=0,flip=false)=>({x,y,field,flip,scale:1});
  s.coins=250000;s.decor=[{bench:true}];
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  check(D.valid(s)&&D.layout(s).counts.get('bench').placed===1,'legacy flags');
  check(!D.buy(s,'home')&&!D.buy({...s,coins:0},'fence'),'invalid purchase');
  check(D.buy(s,'fence')&&D.buy(s,'fence')&&D.buy(s,'grass-texture')&&s.coins===180000,'exact prices');
  const item=D.layout(s).byId.get('d1');
  for(const [pose,reason] of [[p(500,200),'protected'],[p(276,195),'protected'],[p(777,254),'protected'],[p(-300,0),'outside'],[p(530,-100,1),'locked']]){
   check(D.check(s,item,pose).reason===reason,reason);
  }
  check(D.commit(s,'d1',p(530,-106),null),'place');
  check(D.check(s,D.layout(s).byId.get('d2'),p(530,-106)).reason==='occupied','overlap');
  check(!D.commit(s,'d2',p(530,-106),null)&&!D.commit(s,'d1',p(602,-105),null),'reject overlap and stale action');
  check(D.commit(s,'d1',p(602,-105,0,true),p(530,-106)),'move and rotate');
  const visual=D.layout(s).visuals.get('d1');
  check(D.commit(s,'d2',p(530,-106),null)&&D.layout(s).visuals.get('d1')===visual,'reuse unchanged geometry');
  check(!D.commit(s,'d3',p(551,-69,0,true),null),'grass fixed orientation');
  check(D.commit(s,'d1',null,p(602,-105,0,true))&&!D.commit(s,'d1',null,p(602,-105,0,true)),'retrieve once');
  const legacy=D.layout(s).byId.get('p0:bench');
  check(D.commit(s,legacy.id,null,legacy.pose)&&s.decor[0].bench&&!D.layout(s).visuals.has(legacy.id),'legacy not duplicated');
  check(D.layout(s).counts.get('fence').free===1&&D.layout(s).counts.get('fence').owned===2&&s.coins===180000,'conservation');
  check(D.valid(JSON.parse(JSON.stringify(s))),'layout round trip');
  const hacked=JSON.parse(JSON.stringify(s));hacked.gardenLayout.items[0].pose=p(530,-106);
  check(!D.valid(hacked),'reject overlapping save entries');
  return {items:D.offerings.length,groups:new Set(D.offerings.map(a=>a.category)).size};
 })()`);
 assert.deepEqual(report,{items:12,groups:9});console.log(report);
 await ev(`(()=>{
  const s=fresh(true);s.xp=5000;s.coins=9000000;s.tiles=Array(120).fill(null);s.guide={step:'done'};
  s.home=HomeCore.fresh();s.home.level=1;s.home.name='Vườn An';s.home.inside[0]='bed';s.home.stock.bed=1;
  s.inventory.carrot=3;s.supplies={carrot:6};s.claimed=['first'];s.decor=[{flowers:true,bench:true,lantern:true}];
  s.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};Endless.claimQuest(s,'sow',0);
  localStorage.setItem(key,JSON.stringify(s));
 })()`);
 await page.reload();await wait();assert(await ev('!saveBlocked'));
 await page.setViewportSize({width:390,height:844});await wait();
 const tap=async(x,y)=>{
  await wait();
  const p=await page.evaluate(([x,y])=>renderer.worldToClient(x,y),[x,y]);
  await page.touchscreen.tap(p.x,p.y);await wait();
 };
 const snap=()=>ev('[state.coins,state.xp,state.home,state.inventory,state.supplies,state.tiles,state.endless,state.claimed,state.decor,state.gardenLayout]');
 await click('#farmMenu');
 await click('#featureMenu details:has([data-feature="@decorate"]) summary');await click('#featureMenu [data-feature="@decorate"]');
 assert(await ev('GardenDecoration.active()'));
 await click('#decorOpenShop');await page.waitForSelector('#decorShop [data-asset=fence]');
 const funds=await ev('state.coins'),buy='#decorShop [data-asset=fence] button';
 accept=false;await click(buy);accept=true;assert.equal(await ev('state.coins'),funds);
 await click(buy);await click(buy);assert.equal(await ev('state.coins'),funds-56000);assert.equal(dialogs,3);
 await click('#decorShopStock');await page.waitForSelector('#decorStock [data-asset=fence]');
 assert.match(await page.locator('#decorStock [data-asset=fence]').innerText(),/Có 2 · Đang đặt 0 · Còn 2/);
 await click('#decorStock [data-asset=fence] button');await wait();
 await tap(500,149);assert.match(await page.textContent('#decorStatus'),/được bảo vệ/);
 assert(await ev('state.tiles.every(t=>t===null)'));
 await page.selectOption('#decorZone','0');await wait();
 await tap(530,-106);assert.match(await page.textContent('#decorStatus'),/Vị trí hợp lệ/);
 assert.equal(await ev('GardenDecoration.layout(state).counts.get("fence").placed'),0);
 await click('#decorCommit');
 await tap(530,-106);assert.match(await page.textContent('#decorStatus'),/chồng lên/);
 assert(await page.locator('#decorCommit').isDisabled());
 await tap(601,-108);await click('#decorCommit');
 assert.equal(await ev('GardenDecoration.layout(state).counts.get("fence").placed'),2);
 const old=await ev('GardenDecoration.layout(state).byId.get("d1").pose');
 await page.selectOption('#decorPlaced','d1');await wait();
 await click('#decorMove');await tap(535,-72);await click('#decorCancel');
 assert.deepEqual(await ev('GardenDecoration.layout(state).byId.get("d1").pose'),old);
 await page.selectOption('#decorPlaced','d1');await wait();
 await click('#decorMove');await tap(535,-72);await click('#decorFlip');assert.match(await page.textContent('#decorStatus'),/Vị trí hợp lệ/);await click('#decorCommit');
 assert(await ev('GardenDecoration.layout(state).byId.get("d1").pose.flip'));
 await click('#decorRetrieve');assert(await ev('GardenDecoration.layout(state).byId.get("d1").pose===null'));
 assert.equal(await ev('state.coins'),funds-56000);
 const saved=await snap();await page.reload();await wait();assert.deepEqual(await snap(),saved);
 assert(await ev("$('decorBar').hidden&&GardenDecoration.layout(state).counts.get('fence').placed===1"));
 await page.setViewportSize({width:1366,height:768});await wait();
 assert(await ev(`(()=>{
  const r=renderer,build=r.buildGround,paint=FarmArt.drawObject,t=Date.now();let builds=0,ids=[];
  r.buildGround=function(){builds++;return build.call(this)};
  FarmArt.drawObject=(r,o,...args)=>{ids.push(o.id);return paint(r,o,...args)};
  try{
   const s={...state,soilColors:r.groundSoils,tiles:state.tiles.slice(0,30),visualLayers:GardenDecoration.layers(state,0,1)};
   r.draw(s,t);r.draw(s,t+10);
   return builds===0&&!ids.includes('d2')&&ids.filter(id=>id==='p0:bench').length===2&&r.ground.width*r.ground.height<=3200000;
  }finally{r.buildGround=build;FarmArt.drawObject=paint;}
 })()`),'cache, offscreen culling and no duplicate legacy');
 await page.setViewportSize({width:390,height:844});await wait();
 await ev('GardenDecoration.enter()');await wait();
 await page.selectOption('#decorZone','0');await wait();
 const touchFrame=await page.locator('#farm').boundingBox();
 const cx=touchFrame.x+touchFrame.width/2,cy=touchFrame.y+touchFrame.height/2;
 const dev=await page.context().newCDPSession(page);
 const pt=(x,y,id=1)=>({x,y,id});
 const initialView=await ev('[renderer.ox,renderer.oy]');
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt(cx,cy)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt(cx+54,cy+27)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.notDeepEqual(await ev('[renderer.ox,renderer.oy]'),initialView);
 const initialZoom=await ev('renderer.zoom');
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt(cx-32,cy,1),pt(cx+32,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt(cx-60,cy,1),pt(cx+60,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert((await ev('renderer.zoom'))>initialZoom);
 assert.deepEqual(await snap(),saved);
 await click('#decorExit');await click('#zoomReset');await wait();
 for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390],[1366,768],[320,568],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  await ev('GardenDecoration.enter()');await wait();
  await page.selectOption('#decorZone','0');await wait();
  const b=await page.locator('#farm').boundingBox();
  assert(b.width>=120&&b.height>=100,width+'x'+height+' '+JSON.stringify(b));
  const x=b.x+b.width/2,y=b.y+b.height/2,before=await ev('[renderer.ox,renderer.oy]');
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-45,y+25,{steps:3});await page.mouse.up();
  assert.notDeepEqual(await ev('[renderer.ox,renderer.oy]'),before,width+'x'+height);
  assert.deepEqual(await snap(),saved);
  await click('#decorExit');await click('#zoomReset');await wait();
 }
 for(const id of ['home','warehouse']){
  const p=await page.evaluate(id=>{
   const o=FarmArt.scene(1).buildings.find(o=>o.id===id),r=o.hitBounds;
   return renderer.worldToClient((r.left+r.right)/2,(r.top+r.bottom)/2);
  },id);
  await page.mouse.click(p.x,p.y);await wait();assert(await ev(id==='home'?"$('homePanel').open":"$('warehouse').open"));
  await click(id==='home'?'#homeReturn':'#drawerClose');await wait();
 }
 assert.deepEqual(await snap(),saved);assert.deepEqual(errors,[]);
 console.log('Purchases, placement, moves, rotation, retrieval, nine viewports, snapshots and legacy save OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
