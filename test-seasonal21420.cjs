const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  const run=source=>page.evaluate(source),click=selector=>page.locator(selector).click();
  const entry=process.argv[2]||'happy-chill-garden-v21420.html';
  if(entry==='index.html')await page.route('http://garden.local/**',route=>route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)}));
  await page.goto(entry==='index.html'?'http://garden.local/index.html':pathToFileURL(path.resolve(entry)).href);
  const {time,day}=await run(`(()=>{
   const time=16*WORLD_DAY+24000,s=fresh(true);
   s.tiles=Array(120).fill(null);s.coins=4000000;s.xp=5500;s.guide={step:'done'};
   s.exploration={village:true};s.inventory.carrot=27;s.supplies={carrot:8};
   s.tiles[0]={kind:'carrot',start:time-1000,watered:false};
   for(const offer of fairOffers(time))for(const k of Object.keys(offer.items))s.inventory[k]=12;
   s.seasonEvent={cycle:4,count:SEASON_GOAL,claimed:false,points:0};
   s.seasonPlus={cycle:4,count:BONUS_GOAL,claimed:false,points:0};
   localStorage.setItem(key,JSON.stringify(s));return {time,day:WORLD_DAY};
  })()`);
  await page.clock.setFixedTime(new Date(time));
  await page.reload();
  await page.waitForFunction("FarmArt.ready&&$('boot').hidden");
  assert.match(await page.title(),/2\.14\.20/);
  assert(await run('!saveBlocked&&state.tiles.length===120&&stock(state,"carrot")===8'));
  const coverage=await run(`(()=>{
   const ids=Object.keys(CROPS);
   if(!ids.every(k=>[0,1,2,3].every(i=>cropSeasonGuidance(k,i*SEASON_DAYS*WORLD_DAY).length>0)))throw Error('Plant guidance');
   const p=[marketCropOffer('carrot',17*WORLD_DAY),marketCropOffer('carrot',16*WORLD_DAY),
    marketCropOffer('carrot',20*WORLD_DAY),cropPriceOffer('carrot',120,{festival:150,auction:200})];
   if(p[3].unit!==CROPS.carrot.price*2)throw Error('Stacked premium');
   return [ids.length,p.map(o=>o.mode),p.map(o=>o.percent)];
  })()`);
  assert.deepEqual(coverage,[156,['standard','seasonal','offSeason','auction'],[100,75,95,200]]);
  await run("ExperienceUI.showFeature('seasonPanel')");
  const schedule=page.locator('#festivalSchedule');
  await schedule.waitFor({state:'visible'});
  assert.match(await schedule.textContent(),/Hội chợ Thung Lũng · Đang mở/);
  assert.match(await page.locator('#worldForecast').textContent(),/tới mùa Hạ/);
  await click('#seasonClaim');await click('#plusClaim');await click('#medalClaim');
  const claims=await run(`(()=>{
   const q=Endless.tiers.find(x=>x.id==='sales');
   recordFarmProgress(state,'sell',q.levels[0].target);
   const completed=Endless.claimQuest(state,q.id,0,Date.now());
   const next=Endless.questView(state,q,20*WORLD_DAY);
   return [!claimSeason(state)&&!claimPlus(state)&&!claimSeasonMedal(state),completed,next.stage,next.count,next.target];
  })()`);
  assert.deepEqual(claims,[true,true,1,25,2500]);
  await run("ExperienceUI.showFeature('warehouse')");
  await run("WarehouseSale.show('Cà rốt',()=>'', 'carrot')");
  await click('#salePriceGuide summary');
  await page.waitForFunction("$('auctionReference').textContent.includes('101–200%')");
  assert.match(await page.locator('#auctionReference').textContent(),/101–200%.*chưa có phiên/);
  const stale=await run(`(()=>{
   const before=[state.inventory.carrot,state.coins],now=Date.now;
   Date.now=()=>17*WORLD_DAY;
   try{$('saleOne').click();return [JSON.stringify(before)===JSON.stringify([state.inventory.carrot,state.coins]),$('warehouseNotice').textContent];}
   finally{Date.now=now;WarehouseSale.sync();}
  })()`);
  assert(stale[0]);assert.match(stale[1],/Phiên chợ hoặc tồn kho đã thay đổi/);
  await page.fill('#saleQty','2');
  const saleBefore=await run('[state.inventory.carrot,state.coins,marketCropOffer("carrot").unit]');
  await click('#saleOne');
  assert.deepEqual(await run('[state.inventory.carrot,state.coins]'),[saleBefore[0]-2,saleBefore[1]+2*saleBefore[2]]);
  await run("ExperienceUI.switchArea('village');$('tradePlusPanel').open=true;syncTradePlus()");
  assert.match(await page.locator('#tradeRank').textContent(),/Phiên hiện tại đóng/);
  const fair=await run(`(()=>{
   const now=Date.now(),q=fairOffers(now)[0],before=state.coins,n=state.inventory[Object.keys(q.items)[0]];
   const accepted=fairDeliver(state,q.id,now);
   const blocked=!fairDeliver(state,q.id,now)&&!fairDeliver(state,q.id,17*WORLD_DAY,16)&&!fairDeliver(state,q.id,24*WORLD_DAY,16);
   const resolved=state.coins-before===q.reward&&state.inventory[Object.keys(q.items)[0]]===n-Object.values(q.items)[0];
   update();
   return [accepted,blocked,resolved,fairOffers(17*WORLD_DAY).length];
  })()`);
  assert.deepEqual(fair,[true,true,true,0]);
  await run("ExperienceUI.switchArea('map');visitRegion('village')");
  await page.waitForFunction("$('worldAtlas').dataset.festival==='true'&&document.querySelector('#worldAtlas .atlas-festival')");
  if(process.env.HCG_FESTIVAL_PREVIEW)await page.locator('#worldAtlas').screenshot({path:process.env.HCG_FESTIVAL_PREVIEW});
  assert.deepEqual(await run(`[regionalOffer(state,'forest','festival',16*WORLD_DAY).available,
   regionalOffer(state,'forest','festival',17*WORLD_DAY).available,
   regionalOffer(state,'forest','festival',18*WORLD_DAY).available]`),[false,true,false]);
  const weather=await run(`(()=>{
   const root=$('worldAtlas'),original=root.querySelector('svg');
   syncAtlasEnvironment(17*WORLD_DAY);
   if(root.dataset.festival!=='false'||original!==root.querySelector('svg'))throw Error('Festival display or scene rebuild');
   const seen=[];
   for(let i=0;i<4;i++){
    const start=(16+i*SEASON_DAYS)*WORLD_DAY,then=start+11*WORLD_DAY/24;
    syncWorld(then);syncAtlasEnvironment(then);
    seen.push(root.querySelector('#valley-meadow stop').getAttribute('stop-color'));
    if(Number($('farm').dataset.season)!==i||root.dataset.phase!=='day')throw Error('Season synchronization');
    const w=worldAt(start+2000);
    if(SeasonalArt.atmosphere(w,start+2000).seasonMix!==0||SeasonalArt.atmosphere(w,start+2000,true).seasonMix!==4)throw Error('Season transition');
    let wet=start;
    for(let j=0;j<16&&worldAt(wet).weather!==2;j++)wet+=WEATHER_SLOT;
    if(SeasonalArt.precipitation(worldAt(wet))!==(i===3?'snow':'rain'))throw Error('Rain/snow');
   }
   return [new Set(seen).size,['dawn','day','dusk','night'].every((phase,i)=>SeasonalArt.phase([6,12,18,23][i])===phase)];
  })()`);
  assert.deepEqual(weather,[4,true]);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert(await run("getComputedStyle(document.querySelector('.festival-flags')).animationName==='none'"));
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.clock.setFixedTime(new Date(time+day*4));
  await run('tick()');
  const before=await run('JSON.stringify([state.inventory,state.coins,state.tiles,state.seasonMedals,state.tradePlus,state.endless?.tiers])');
  await page.reload();
  assert.equal(await run('JSON.stringify([state.inventory,state.coins,state.tiles,state.seasonMedals,state.tradePlus,state.endless?.tiers])'),before);
  const sizes=[[320,568],[360,800],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1366,768],[2560,1080]];
  await run("ExperienceUI.showFeature('seasonPanel')");
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   assert(await schedule.isVisible());
   assert(await run('document.documentElement.scrollWidth<=innerWidth+1'),width+'x'+height);
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({plantProfiles:156,seasons:4,viewports:9,warehouse:true,festival:true,auction:'price reference',legacySave:true}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
