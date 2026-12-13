const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'happy-chill-garden-v21220.html')).href);
  const run=code=>page.evaluate(code);
  const wait=()=>run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  const open=id=>page.evaluate(id=>ExperienceUI.switchArea(id),id);
  const atlas=page.locator('#worldAtlas'),pin=id=>atlas.locator('[data-region='+id+']');
  const center=async target=>{
   const r=await target.boundingBox();
   return {x:r.x+r.width/2,y:r.y+r.height/2};
  };
  const translate=()=>run("$('atlasSurface').style.transform");
  const coverage=()=>run(`(()=>{
   const v=$('worldAtlas'),r=v.getBoundingClientRect(),s=$('atlasSurface').getBoundingClientRect();
   return s.left<=r.left+1.5&&s.top<=r.top+1.5&&s.right>=r.right-1.5&&s.bottom>=r.bottom-1.5;
  })()`);
  const frameTime=await run(`(()=>{
   const now=8*WORLD_DAY+11*WORLD_DAY/24;
   const old=fresh(true);old.tiles=Array(120).fill(null);
   old.coins=2000000;old.xp=500;old.guide={step:'done'};old.livingMotion=true;
   old.exploration={village:true};old.supplies={carrot:7};
   old.tiles[0]={kind:'carrot',start:now,watered:false};
   localStorage.setItem(key,JSON.stringify(old));
   return now;
  })()`);
  await page.clock.setFixedTime(new Date(frameTime));
  await page.reload();
  assert.match(await page.title(),/2\.12\.20/);
  assert(await run('!saveBlocked&&state.tiles.length===120&&stock(state,"carrot")===7&&state.exploration.village'));
  await open('map');
  await page.waitForFunction("$('atlasSurface').style.transform.includes('scale')");
  await wait();
  assert.equal(await atlas.locator('button').count(),16);
  assert.equal(await atlas.locator('svg [data-landmark]').count(),16);
  const buildings=await atlas.locator('[data-landmark] path[d="M-44 -33L0 -11 47 -34V8L0 30 -44 9Z"]').count();
  assert.equal(buildings,12);
  assert(await coverage(),JSON.stringify(await run("['worldAtlas','atlasSurface'].map(id=>{const n=$(id);return [n.style.cssText,n.getBoundingClientRect().toJSON(),n.clientWidth,n.clientHeight]})")));
  assert.equal(await pin('village').getAttribute('data-status'),'visited');
  assert.equal(await pin('cloud').getAttribute('data-status'),'locked');
  await pin('cloud').focus();await page.keyboard.press('Enter');
  assert.match(await page.locator('#atlasSelection').textContent(),/Vân Sơn · Mở ở cấp 15/);
  assert.equal(await run('activeRegion'),'farm');

  const regions=await run(`(()=>{
   for(let i=0;i<REGIONS.length;i++){
    const r=REGIONS[i],pin=$('atlasSurface').querySelector('[data-region='+r.id+']');
    centerAtlas(r.id);
    const b=pin.getBoundingClientRect(),v=$('worldAtlas').getBoundingClientRect();
    if(b.width<43||b.height<43||b.left<v.left+1||b.right>v.right-1||b.top<v.top+1||b.bottom>v.bottom-1)throw Error(r.id+' target');
    if(!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')?.isSameNode(pin))throw Error(r.id+' hit');
   }
   return REGIONS.length;
  })()`);
  assert.equal(regions,16);
  await page.locator('#atlasZoomReset').click();
  const point=await center(pin('village')),before=await translate();
  await page.mouse.move(point.x,point.y);await page.mouse.down();
  await page.mouse.move(point.x-82,point.y-39,{steps:8});await page.mouse.up();
  assert.notEqual(await translate(),before);
  assert.equal(await page.locator('#atlasZoomReset').textContent(),'100%');
  assert.equal(await run('activeRegion'),'farm');
  assert(await coverage());
  const moved=await translate();
  await open('farm');await open('map');await wait();
  assert.equal(await translate(),moved);
  await run('centerAtlas("village")');
  await pin('village').click();
  assert.equal(await run('activeRegion'),'village');
  await page.locator('#mapPanel [data-feature="@village"]').click();
  assert(await page.locator('#villagePanel').isVisible());
  const marketView=await translate();
  await open('map');await page.locator('#worldAtlas').scrollIntoViewIfNeeded();await wait();
  assert.equal(await translate(),marketView);
  await page.locator('#atlasZoomReset').click();
  const wheel=await center(atlas);
  await page.mouse.move(wheel.x,wheel.y);await page.mouse.wheel(0,-130);
  await page.waitForFunction("$('atlasZoomReset').textContent!=='100%'");
  assert(await coverage());
  for(let i=0;i<8;i++)await page.locator('#atlasZoomIn').evaluate(b=>b.click());
  assert.equal(await page.locator('#atlasZoomReset').textContent(),'250%');
  for(let i=0;i<3;i++)await page.locator('#atlasZoomOut').click();
  assert.equal(await page.locator('#atlasZoomReset').textContent(),'175%');
  assert(await coverage());

  await page.setViewportSize({width:390,height:844});await wait();
  await atlas.scrollIntoViewIfNeeded();
  await page.locator('#atlasZoomReset').tap();
  const p=await center(atlas),client=await page.context().newCDPSession(page);
  const touch=(type,points=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const xy=(x,y,id)=>({x,y,id});
  const touchBefore=await translate();
  await touch('touchStart',[xy(p.x,p.y,1)]);
  await touch('touchMove',[xy(p.x-67,p.y-36,1)]);
  await touch('touchEnd');
  assert.notEqual(await translate(),touchBefore);
  assert.equal(await page.locator('#atlasZoomReset').textContent(),'100%');
  const active=await run('activeRegion');
  await touch('touchStart',[xy(p.x-30,p.y,1),xy(p.x+30,p.y,2)]);
  await touch('touchMove',[xy(p.x-68,p.y,1),xy(p.x+68,p.y,2)]);
  await touch('touchEnd');
  assert(Number.parseInt(await page.locator('#atlasZoomReset').textContent(),10)>100);
  assert.equal(await run('activeRegion'),active);
  assert(await coverage());
  await run('centerAtlas("forest")');await pin('forest').tap();
  assert.equal(await run('activeRegion'),'forest');
  const coins=await run('state.coins');
  await page.locator('#exploreRegion').tap();
  assert(await run('state.exploration.forest&&stock(state,"carrot")===7'));
  assert.equal(await run('state.coins'),coins+await run('EXPLORE_REWARDS.forest'));
  await page.locator('#exploreRegion').evaluate(button=>button.click());
  assert.equal(await run('state.coins'),coins+await run('EXPLORE_REWARDS.forest'));

  const environments=await run(`(()=>{
   const seen=[],root=$('worldAtlas'),art=()=>root.querySelector('svg');
   for(let season=0;season<4;season++){
    const base=(season*SEASON_DAYS+2)*WORLD_DAY;
    const day=base+11*WORLD_DAY/24;
    syncAtlasEnvironment(day);
    const old=art();
    if(root.dataset.phase!=='day'||old.querySelectorAll('[data-landmark]').length!==16)throw Error('Invalid day');
    syncAtlasEnvironment(day+3500);
    if(old!==art())throw Error('Unexpected scene rebuild');
    seen.push(old.querySelector('#valley-meadow stop').getAttribute('stop-color'));
    const night=base+21*WORLD_DAY/24;
    syncAtlasEnvironment(night);
    if(root.dataset.phase!=='night'||old!==art())throw Error('Invalid night');
    let rain=base;
    for(let i=0;i<20&&worldAt(rain).weather!==2;i++)rain+=WEATHER_SLOT;
    syncAtlasEnvironment(rain);
    if(root.dataset.weather!==(season===3?'snow':'rain')||old!==art())throw Error('Invalid precipitation '+season+' '+root.dataset.weather);
   }
   return new Set(seen).size;
  })()`);
  assert.equal(environments,4);
  await page.emulateMedia({reducedMotion:'reduce'});await wait();
  assert(await run("!document.body.classList.contains('living-motion')&&getComputedStyle(document.querySelector('#worldAtlas .living-tree')).animationName==='none'"));
  await page.emulateMedia({reducedMotion:'no-preference'});
  const sizes=[[320,568],[360,800],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1366,768],[2560,1080]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await wait();
   await page.locator('#atlasZoomReset').evaluate(b=>b.click());
   assert(await coverage(),width+'x'+height);
   assert(await run("document.documentElement.scrollWidth<=innerWidth+1"),'Overflow at '+width+'x'+height);
  }
  if(process.env.HCG_VALLEY_PREVIEW){
   await page.setViewportSize({width:1366,height:768});await wait();
   await page.locator('#atlasZoomReset').evaluate(b=>b.click());
   await run('syncAtlasEnvironment(8*WORLD_DAY+11*WORLD_DAY/24)');
   await atlas.screenshot({path:process.env.HCG_VALLEY_PREVIEW+'-desktop.png'});
   await page.setViewportSize({width:390,height:844});await wait();
   await atlas.screenshot({path:process.env.HCG_VALLEY_PREVIEW+'-mobile.png'});
  }
  await open('farm');await wait();
  assert(await run("!document.body.classList.contains('living-motion')"));
  await page.reload();
  assert(await run('!saveBlocked&&state.tiles[0].kind==="carrot"&&state.exploration.forest&&state.exploration.village&&stock(state,"carrot")===7'));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({landmarks:regions,buildings,viewports:sizes.length,seasons:environments,zoom:[100,175,250],gestures:['drag','swipe','wheel','pinch'],save:true}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
