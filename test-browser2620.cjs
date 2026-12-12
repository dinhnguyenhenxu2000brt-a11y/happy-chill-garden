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






 const overview=async()=>{
  if(await page.getAttribute('#mapMode','aria-pressed')==='false')await click('#mapMode');
  while(await page.locator('#zoomOut').isEnabled())await click('#zoomOut');
  await wait();
 };

 const t=await ev(`(()=>{
  let t=Date.now();
  while(worldAt(t).hour!==11||worldAt(t).weather===2||worldAt(t).season!==0)t+=WORLD_DAY/24;
  return t;
 })()`);
 await page.clock.setFixedTime(new Date(t));
 await ev(`(()=>{
  const old=fresh(true);old.xp=5000;old.coins=9000000;old.tiles=Array(120).fill(null);
  old.home=HomeCore.fresh();old.home.level=1;old.home.name='Vườn An';old.home.inside[0]='bed';old.home.stock.bed=1;
  old.supplies={carrot:6};old.inventory.carrot=3;old.guide={step:'done'};old.claimed=['first'];
  old.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};
  Endless.claimQuest(old,'sow',0);
  localStorage.setItem(key,JSON.stringify(old));
 })()`);
 await page.reload();await wait();assert(await ev('!saveBlocked'));
 const content=await ev(`(()=>{
  const {world:w,terrain,landscapeZone:z}=FarmArt,r=renderer,g=r.ground,c=g.getContext('2d');
  const samples=[];
  for(const [xa,ya,xb,yb] of [[-240,10,-165,125],[110,680,250,870],[1030,44,1220,165],[457,-164,610,-47]]){
   const pixels=new Set();
   for(let x=xa;x<xb;x+=13)for(let y=ya;y<yb;y+=11){
    const [red,green,blue,alpha]=c.getImageData(Math.floor((x-w.left)*g.width/(w.right-w.left)),Math.floor((y-w.top)*g.height/(w.bottom-w.top)),1,1).data;
    if(alpha!==255)return null;
    pixels.add(red+':'+green+':'+blue);
   }
   samples.push(pixels.size);
  }
  return {width:w.right-w.left,height:w.bottom-w.top,samples,bitmap:g.width*g.height,
   clearings:terrain.clearings.map(p=>z((p.left+p.right)/2,(p.top+p.bottom)/2)),
   zones:[[500,210],[276,197],[1065,82],[-90,840],[760,-100],[-300,0]].map(([x,y])=>z(x,y)),
   dryRipples:terrain.ripples.filter(([x,y,dx,dy])=>z(x+dx*.5,y+dy*.5)!=='water'),
   dynamic:FarmArt.scene(1).layers.filter(o=>o.sway&&((o.x<0||o.x>1000)||(o.y<0||o.y>650))).length};
 })()`);
 assert(content&&content.samples.every(n=>n>20));
 assert.deepEqual([content.width,content.height],[1520,1100]);
 assert(content.bitmap<=3200000&&content.dynamic===6);
 assert.deepEqual(content.clearings,['decoration','decoration','decoration','decoration']);
 assert.deepEqual(content.zones,['farm','buildings','path','water','vegetation','outside']);
 assert.deepEqual(content.dryRipples,[],'ripple anchors follow the extended water polygon');
 const readSave=()=>ev('[state.coins,state.xp,state.home,state.inventory,state.supplies,state.tiles,state.endless,state.claimed]');
 const original=await readSave();
 const camera=()=>ev('[renderer.zoom,renderer.ox,renderer.oy]');
 const hit=()=>ev(`renderer.hits.every(h=>{
  const p=renderer.worldToClient(h.a,h.b),r=$('farm').getBoundingClientRect();
  return p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom&&renderer.hit({clientX:p.x,clientY:p.y})===h.index;
 })`);
 const fits=()=>ev(`(()=>{
  const a=renderer.worldViewport(),b=renderer.world,tol=.01;
  return a.left<=b.left+tol&&a.right>=b.right-tol&&a.top<=b.top+tol&&a.bottom>=b.bottom-tol;
 })()`);
 const enter=async(id,touch)=>{
  const [x,y]=await page.evaluate(key=>{
   const o=FarmArt.scene(state.home.level).buildings.find(o=>o.id===key),p=o.hitBounds;
   const c=renderer.worldToClient((p.left+p.right)/2,(p.top+p.bottom)/2);
   if(FarmBuildings.hit({clientX:c.x,clientY:c.y})!==key)throw Error('building hit '+key);
   return [c.x,c.y];
  },id);
  if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await wait();
  assert(await ev(id==='home'?"$('homePanel').open":"$('warehouse').open"),id);
  await click(id==='home'?'#homeReturn':'#drawerClose');await wait();
 };
 await ev(`globalThis.terrainBuilds=0;const build=renderer.buildGround;renderer.buildGround=function(){terrainBuilds++;return build.call(this)}`);
 for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390],[1366,768],[320,568],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  assert(await hit(),width+'x'+height+' plot centers');
  assert.equal(await page.textContent('#homeSign'),'Vườn An');
  assert.equal(await page.textContent('#warehouseSign'),'Kho');
  await enter('home',width<1000);await enter('warehouse',width<1000);
  await overview();assert(await fits(),width+'x'+height+' full terrain');
  await click('#zoomReset');
  assert.deepEqual(await camera(),[1,0,0]);
  assert.equal(await page.getAttribute('#mapMode','aria-pressed'),'false');
 }
 assert.equal(await ev('terrainBuilds'),0,'camera and layout never rebuild the terrain');
 for(let i=1;i<4;i++){await click('#nextField');await wait();assert.equal(await ev('field'),i);assert(await hit());}
 await page.setViewportSize({width:390,height:844});await wait();
 await overview();await click('#zoomIn');await wait();
 const {x,y,width,height}=await page.locator('#farm').boundingBox(),cx=x+width/2,cy=y+height/2;
 const dev=await page.context().newCDPSession(page);
 const touchPoint=(x,y,id=1)=>({x,y,id});
 let prior=await camera();
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint(cx,cy)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[touchPoint(cx+72,cy-54)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.notDeepEqual(await camera(),prior);
 prior=await camera();
 await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint(cx-34,cy,1),touchPoint(cx+34,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[touchPoint(cx-65,cy,1),touchPoint(cx+65,cy,2)]});
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert((await camera())[0]>prior[0]);
 assert.deepEqual(await readSave(),original,'touch and pinch never change gameplay');
 await page.setViewportSize({width:1366,height:768});await wait();
 const b=await page.locator('#farm').boundingBox();
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);prior=await camera();await page.mouse.wheel(0,-120);
 await page.waitForFunction(before=>renderer.zoom>before,prior[0]);
 prior=await camera();
 await page.mouse.down();await page.mouse.move(b.x+b.width/2-90,b.y+b.height/2+45,{steps:5});await page.mouse.up();
 assert.notDeepEqual(await camera(),prior);
 await page.locator('#farm').focus();
 for(const key of ['Shift+ArrowLeft','Shift+ArrowUp','Shift+ArrowRight','Shift+ArrowDown']){
  for(let i=0;i<60;i++)await page.keyboard.press(key);
  assert(await ev(`(()=>{
   const a=renderer.worldViewport(),b=renderer.world,tol=.01;
   return a.left>=b.left-tol&&a.right<=b.right+tol&&a.top>=b.top-tol&&a.bottom<=b.bottom+tol;
  })()`),key+' world bounds');
 }
 await page.keyboard.press('0');await wait();assert.deepEqual(await camera(),[1,0,0]);
 assert.deepEqual(await readSave(),original);
 assert(await ev("!document.getElementById('featureDrawer').open&&$('homePanel').hidden&&field===3"));
 await ev('state.livingMotion=true;syncLivingWorld()');await wait();
 assert(await ev("livingCanDraw()&&livingResident(Date.now()).x!==livingResident(Date.now()+1000).x"));
 await page.emulateMedia({reducedMotion:'reduce'});await wait();assert(await ev('!livingCanDraw()&&!livingFrame'));
 // A direct farm tap still spends exactly one seed after returning from exploration.
 const p=await ev(`(()=>{const h=renderer.hits.find(h=>h.index===0);return renderer.worldToClient(h.a,h.b)})()`);
 await page.mouse.click(p.x,p.y);await wait();
 assert(await ev("state.tiles[90]?.kind==='carrot'&&stock(state,'carrot')===5"));
 const after=await readSave();await page.reload();await wait();
 assert.deepEqual(await readSave(),after);
 assert(await ev("!JSON.stringify(state).includes('north-meadow')"));
 assert.deepEqual(errors,[]);
 console.log(content);
 console.log('Expanded terrain, 120 plots, 9 viewports, wheel, mouse drag, touch pan/pinch, cache and legacy save OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
