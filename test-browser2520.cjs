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





 await ev(`(()=>{
  const old=fresh(true);old.xp=5000;old.coins=9000000;
  old.home=HomeCore.fresh();old.home.level=1;old.home.name='Vườn An';
  old.home.inside[0]='bed';old.home.stock.bed=1;
  old.tiles=Array(120).fill(null);old.supplies={carrot:6};old.inventory.carrot=3;
  old.guide={step:'done'};old.claimed=['first'];
  old.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};Endless.claimQuest(old,'sow',0);
  localStorage.setItem(key,JSON.stringify(old));
 })()`);
 await page.reload();await wait();assert(await ev("!saveBlocked&&state.tiles.length===120"));
 const art=await ev(`(()=>{
  const t=Date.now(),r=renderer,w=worldAt(t);
  const surface=r.ground.getContext('2d'),drawImage=surface.drawImage,drawObject=FarmArt.drawObject,buildGround=r.buildGround;
  const order=[],inBuffer=[];
  let rebuilds=0;
  surface.drawImage=function(...args){
   if(args.length===9&&args[1]===0&&args[2]===0&&args[3]===256)inBuffer.push('building sprite');
   return drawImage.apply(this,args);
  };
  r.buildGround=function(){rebuilds++;return buildGround.call(this)};
  FarmArt.drawObject=(r,o,...args)=>{order.push(o.id);return drawObject(r,o,...args)};
  try{
   r.groundReady=false;
   r.draw({...state,tiles:state.tiles.slice(0,30)},t);
   const first=order.splice(0),expected=FarmArt.scene(1).layers.map(o=>o.id);
   const tier1=FarmArt.scene(1).buildings,tier5=FarmArt.scene(5).buildings;
   r.draw({...state,home:{...state.home,level:5},tiles:state.tiles.slice(0,30)},t);
   const clean=inBuffer.length===0&&rebuilds===1;
   r.draw({...state,tiles:state.tiles.slice(0,30)},t+WORLD_DAY*SEASON_DAYS);
   const seasonal=rebuilds===2;
   requestDraw();
   return {first,expected,clean,seasonal,cache:FarmArt.scene(1)===FarmArt.scene(1),
    independent:tier1[0].size<tier5[0].size&&tier1[1].size===tier5[1].size,
    vegetation:FarmArt.scene(1).layers.filter(o=>o.sway).length};
  }finally{
   surface.drawImage=drawImage;r.buildGround=buildGround;FarmArt.drawObject=drawObject;
  }
 })()`);
 assert.deepEqual(art.first,art.expected);
 assert(art.clean&&art.seasonal&&art.cache&&art.independent);
 assert.equal(art.vegetation,8);
 assert.equal(art.first.length,new Set(art.first).size);
 assert(await ev(`(()=>{
  const r=renderer,view=[r.zoom,r.ox,r.oy],draw=FarmArt.drawObject;
  let count=0;
  FarmArt.drawObject=(...args)=>{count++;return draw(...args)};
  try{
   r.zoom=2.5;r.ox=-820;r.oy=-130;
   r.draw({...state,tiles:state.tiles.slice(0,30)});
   return count< FarmArt.scene(1).layers.length;
  }finally{
   [r.zoom,r.ox,r.oy]=view;
   FarmArt.drawObject=draw;requestDraw();
  }
 })()`),'offscreen object culling');
 await wait();

 const buttonFor=id=>id==='home'?'#homeReturn':'#drawerClose';
 const snap=()=>ev('[state.coins,state.xp,state.home,state.inventory,state.supplies,state.tiles,state.endless,state.claimed]');
 const previous=await snap();
 const enter=async(id,touch)=>{
  const [x,y]=await page.evaluate(id=>{
   const o=FarmArt.scene(state.home.level).buildings.find(o=>o.id===id),b=o.hitBounds;
   const p=renderer.worldToClient((b.left+b.right)/2,(b.top+b.bottom)/2);
   if(FarmBuildings.hit({clientX:p.x,clientY:p.y})!==id)throw Error('geometry '+id);
   return [p.x,p.y];
  },id);
  if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await wait();
  assert(await ev(id==='home'?"$('homePanel').open":"$('warehouse').open"),id);
  await click(buttonFor(id));await wait();
 };
 for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390],[1366,768],[320,568],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  assert.equal(await page.textContent('#homeSign'),'Vườn An');
  assert.equal(await page.textContent('#warehouseSign'),'Kho');
  assert(await ev(`renderer.hits.every(h=>{
   const p=renderer.worldToClient(h.a,h.b),v=renderer.clientToWorld(p.x,p.y),frame=$('farm').getBoundingClientRect();
   return Math.abs(v.x-h.a)<.001&&Math.abs(v.y-h.b)<.001&&p.x>=frame.left&&p.x<=frame.right&&
    p.y>=frame.top&&p.y<=frame.bottom&&renderer.hit({clientX:p.x,clientY:p.y})===h.index;
  })`),width+'x'+height+' all plot centers');
  await enter('home',width<1000);await enter('warehouse',width<1000);
 }
 await page.setViewportSize({width:844,height:390});await wait();
 for(let f=1;f<=3;f++){
  await click('#nextField');await wait();assert.equal(await ev('field'),f);
  assert(await ev("renderer.hits.every(h=>{const p=renderer.worldToClient(h.a,h.b);return renderer.hit({clientX:p.x,clientY:p.y})===h.index})"));
 }
 await click('#zoomIn');await wait();
 await enter('home',true);
 await page.locator('#farm').focus();await page.keyboard.press('Shift+ArrowRight');await wait();
 await enter('warehouse',true);
 await click('#mapMode');await click('#zoomOut');
 const frame=await page.locator('#farm').boundingBox(),x=frame.x+frame.width/2,y=frame.y+frame.height/2;
 const camera=()=>ev('[renderer.zoom,renderer.ox,renderer.oy]');
 const before=await camera();
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-130,y+42,{steps:4});await page.mouse.up();
 assert.notDeepEqual(await camera(),before);
 await page.locator('#farm').focus();
 for(let i=0;i<20;i++)await page.keyboard.press('Shift+ArrowRight');
 assert(await ev(`(()=>{
  const {left,right}=renderer.worldViewport(),w=renderer.world;
  return left>=w.left-.01&&right<=w.right+.01;
 })()`));
 await click('#zoomReset');await click('#mapMode');await wait();
 await enter('home',true);await enter('warehouse',true);
 await ev("state.livingMotion=true;syncLivingWorld()");await wait();
 assert(await ev("livingCanDraw()&&livingResident(Date.now()).x!==livingResident(Date.now()+1000).x"));
 assert(await ev(`(()=>{
  const oldA=FarmArt.drawObject,oldB=FarmArt.resident,oldC=drawLivingGround;
  let sway=false,actor=false,water=false;
  FarmArt.drawObject=(r,o,w,t,active)=>{sway||=active&&!!o.sway;oldA(r,o,w,t,active)};
  FarmArt.resident=(r,o)=>{actor=true;oldB(r,o)};
  drawLivingGround=(r,w,t)=>{water=true;oldC(r,w,t)};
  try{renderer.draw({...state,tiles:state.tiles.slice(0,30)});return sway&&actor&&water;}
  finally{FarmArt.drawObject=oldA;FarmArt.resident=oldB;drawLivingGround=oldC;}
 })()`));
 await page.emulateMedia({reducedMotion:'reduce'});await wait();
 assert(await ev('!livingCanDraw()&&!livingFrame'));
 assert.deepEqual(await snap(),previous);
 await page.reload();await wait();assert.deepEqual(await snap(),previous);
 assert.deepEqual(errors,[]);
 console.log('Independent objects, sort/cache/seasons, 120 plots, camera, motion, 9 viewports and old save OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
