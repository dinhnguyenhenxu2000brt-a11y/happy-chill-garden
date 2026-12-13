const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',dialog=>dialog.accept());
  const run=code=>page.evaluate(code),click=selector=>page.locator(selector).click();
  const open=id=>page.evaluate(id=>ExperienceUI.switchArea(id),id);
  const wait=()=>run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  const item=id=>page.locator('#characterShop [data-item='+id+']');
  const slot=i=>page.locator('#homeBoard button').nth(i);
  const act=mode=>page.selectOption('#homeMode',mode);
  const entry=process.argv[2]||'happy-chill-garden-v21320.html';
  if(entry==='index.html')await page.route('http://garden.local/**',route=>{
   return route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)});
  });
  await page.goto(entry==='index.html'?'http://garden.local/index.html':pathToFileURL(path.resolve(entry)).href);
  await page.waitForFunction('FarmArt.ready');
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
  assert.match(await page.title(),/2\.13\.20/);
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
  await page.fill('#homeName','Nhà bên suối');
  await click('#homeIdentity button');
  assert.equal(await run('state.home.name'),'Nhà bên suối');
  assert.equal(await page.locator('#homeTabs button:not(:disabled)').count(),6);
  assert.equal(await page.locator('#homeBoard button').count(),9);

  await page.selectOption('#homeTheme','walnut');
  await page.selectOption('#homeWall','mint');
  assert.deepEqual(await run('[state.home.theme,state.home.wall]'),['wood','linen']);
  await click('#homeCancelFinish');
  assert.equal(await page.locator('#homeTheme').inputValue(),'wood');
  await page.selectOption('#homeTheme','walnut');
  await page.selectOption('#homeWall','mint');
  await click('#homeApplyFinish');
  assert.deepEqual(await run('[state.home.theme,state.home.wall]'),['walnut','mint']);
  await click('#homeInspect');
  assert(await run("$('homeRoomArt').scrollWidth>$('homeRoomArt').clientWidth"));
  await click('#homeInspect');

  await click('#homeItems [data-item=bed] button:last-child');
  await slot(0).click();
  assert.equal(await run('homePlan'),null);
  assert.equal(await run('state.home.inside[0]'),'table');
  await slot(1).click();
  assert.equal(await run('state.home.inside[1]'),null);
  await click('#homeCancelPlan');
  assert.equal(await run('state.home.inside[1]'),null);
  await slot(1).click();
  await click('#homeConfirmPlan');
  assert.equal(await run('state.home.inside[1]'),'bed');
  await act('rotate');await slot(1).click();
  await act('move');await slot(1).click();await slot(4).click();
  assert.deepEqual(await run('[state.home.inside[1],state.home.inside[4]]'),['bed',null]);
  await click('#homeConfirmPlan');
  assert.deepEqual(await run('[state.home.inside[1],state.home.inside[4],state.home.rotation.inside[4]]'),[null,'bed',1]);
  await act('remove');await slot(4).click();
  assert.deepEqual(await run('[state.home.inside[4],HomeCore.available(state.home,"bed"),state.home.stock.bed]'),[null,1,1]);
  await page.clock.setFixedTime(new Date(await run('8*WORLD_DAY+21*WORLD_DAY/24')));
  await run(`(()=>{
   const scene=$('homeRoomArt').firstElementChild;
   syncHomeEnvironment(8*WORLD_DAY+21*WORLD_DAY/24);
   if(scene!==$('homeRoomArt').firstElementChild||$('homePanel').dataset.phase!=='night')throw Error('Home phase');
  })()`);

  await open('character');await page.waitForFunction("$('characterArt').querySelector('svg')");
  assert.match(await page.locator('#characterProfile').textContent(),/Nhà bên suối/);
  await click('#characterCustom summary');
  await page.selectOption('#characterStyle','long');
  assert.equal(await run('state.character.style'),'short');
  await click('#characterReset');
  assert.equal(await page.locator('#characterStyle').inputValue(),'short');
  await page.fill('#characterQuery','kinh tron');
  assert.equal(await page.locator('#characterShop button:visible').count(),1);
  await item('glasses').click();
  const preview=await page.locator('#characterArt').innerHTML();
  assert.equal(await run('state.character.accessory'),'hat');
  await click('#characterCancel');
  assert.notEqual(await page.locator('#characterArt').innerHTML(),preview);
  await item('glasses').click();await click('#characterApply');
  assert.equal(await run('state.character.accessory'),'glasses');
  await page.selectOption('#characterStyle','long');
  await click('#characterSaveName');
  assert.equal(await run('state.character.style'),'long');
  const avatar=await page.locator('#characterArt').innerHTML();
  assert(await run("!$('characterApply').disabled||!characterPreview"));
  await open('home');await wait();
  assert.equal(await page.locator('#homeAvatar .avatar-art').innerHTML(),avatar);
  await open('map');await wait();
  assert(await run(`(()=>{
   const svg=$('livingRegion').querySelector('[data-player]');
   return svg&&svg.innerHTML===document.querySelector('#characterArt svg').innerHTML;
  })()`));
  await open('farm');await wait();
  await page.waitForFunction('CharacterArt.farmSprite(CharacterCore.get(state))');
  assert(await run(`(()=>{
   const c=CharacterCore.get(state),sprite=CharacterArt.farmSprite(c);
   const text=decodeURIComponent(sprite.src.split(',')[1]);
   return sprite===CharacterArt.farmSprite(c)&&text.includes('#516e40')&&text.includes('48" cy="54" r="10"');
  })()`));
  assert.match(await page.locator('#homeSign').textContent(),/Nhà bên suối/);
  await page.locator('#farm').scrollIntoViewIfNeeded();
  await page.waitForFunction('livingCanDraw()');
  await run(`(()=>{
   const now=Date.now(),before=stock(state,'carrot');
   const result=act(state,1,'plant','carrot',now);
   FarmFeedback.play('plant',[1],'carrot');
   if(!state.tiles[1]||stock(state,'carrot')!==before-1||livingResident(now+120).action!=='plant')throw Error(JSON.stringify([result,before,stock(state,'carrot'),state.tiles[1],livingCanDraw(),livingResident(now+120)]));
   const second=2;
   act(state,second,'plant','carrot',now);
   act(state,second,'water','carrot',now);
   FarmFeedback.play('water',[second],'carrot');
   if(!state.tiles[second]?.watered||livingResident(now+120).action!=='water')throw Error('Water pose');
   state.tiles[second].start=now-100000;
   const cropBefore=state.inventory.carrot;
   act(state,second,'harvest','carrot',now);
   FarmFeedback.play('harvest',[second],'carrot');
   if(state.tiles[second]||state.inventory.carrot<=cropBefore||livingResident(now+120).action!=='harvest')throw Error('Harvest pose');
   update();
  })()`);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert(await run('!livingCanDraw()&&!livingResident(Date.now()).action'));
  await page.emulateMedia({reducedMotion:'no-preference'});

  const sizes=[[320,568],[360,800],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1366,768],[2560,1080]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   for(const area of ['home','character']){
    await open(area);await wait();
    assert(await run('document.documentElement.scrollWidth<=innerWidth+1'),area+' '+width+'x'+height);
   }
  }
  if(process.env.HCG_HOME_PREVIEW){
   await page.setViewportSize({width:1366,height:768});await open('home');
   await page.locator('#homeExterior').screenshot({path:process.env.HCG_HOME_PREVIEW+'-home.png'});
   await page.locator('#homeRoomArt').screenshot({path:process.env.HCG_HOME_PREVIEW+'-room.png'});
   await open('farm');await wait();
   await page.locator('#farm').screenshot({path:process.env.HCG_HOME_PREVIEW+'-farm.png'});
  }
  const persisted=await run('JSON.stringify([state.home,state.character,state.coins,state.tiles[1]])');
  await page.reload();
  assert.equal(await run('JSON.stringify([state.home,state.character,state.coins,state.tiles[1]])'),persisted);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({tiers:5,rooms:6,viewports:sizes.length,avatarContexts:4,save:true}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
