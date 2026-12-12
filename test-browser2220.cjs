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
 const point=key=>page.evaluate(k=>{
  const [,x,y,size]=FarmArt.buildings[k],r=renderer.viewRect();
  return [r.left+((x-90)*renderer.zoom+renderer.ox)*r.width/760,r.top+((y-size*.38-85)*renderer.zoom+renderer.oy)*r.height/460];
 },key);
 const enter=async key=>{await wait();const p=await point(key);await (page.viewportSize().width<1000?page.touchscreen.tap(...p):page.mouse.click(...p));await wait()};
 await ev(`(()=>{const s=fresh(true);s.xp=5000;s.coins=500000000;
   s.home={version:1,level:1,theme:'wood',stock:{bed:2},inside:['bed',...Array(8).fill(null)],yard:Array(9).fill(null)};
   s.reclaimed.push(plotId(6));localStorage.setItem(key,JSON.stringify(s))})()`);
 await page.reload();await wait();
 assert(await ev("!saveBlocked&&state.home.stock.bed===2&&state.home.inside[0]==='bed'&&plotLive(state,6)"));
 assert.equal(await page.textContent('#homeSign'),'Nhà của Nông dân');
 for(const [width,height] of [[390,844],[844,390],[1366,768],[320,568],[360,800],[768,1024],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  assert(await ev(`[...document.querySelectorAll('.farm-nav button:not([hidden]),#zoomIn,#zoomOut,#fieldLabel')].every(n=>!n.offsetWidth||n.offsetWidth>=44&&n.offsetHeight>=44)`),width+'x'+height);
  assert(await page.locator('.cosmic-brand').isVisible());
  await enter('warehouse');assert(await ev("$('warehouse').open"));
  await click('#drawerClose');await wait();
  await enter('home');assert(await ev("$('homePanel').open&&!$('featureDrawer').open"));
  await click('#homeReturn');await wait();
 }
 await page.setViewportSize({width:390,height:844});await wait();
 await click('#landscapeButton');await page.waitForFunction("document.fullscreenElement||document.body.classList.contains('play-expanded')");
 await enter('warehouse');await click('#drawerClose');await wait();
 await click('#landscapeButton');await page.waitForFunction("!document.fullscreenElement&&!document.body.classList.contains('play-expanded')");
 await click('[data-area=character]');
 await click('#characterCustom summary');
 await page.fill('#characterName','Linh');await click('#characterSaveName');
 await click('[data-area=farm]');await wait();
 assert.equal(await page.textContent('#homeSign'),'Nhà của Linh');
 await enter('home');
 const rename=async value=>{await page.fill('#homeName',value);await click('#homeIdentity button')};
 const before=await ev('state.coins');
 await rename(' '.repeat(2));assert(await ev('state.home.name===undefined'));
 await rename('a'.repeat(31));assert(await ev('state.home.name===undefined'));
 await rename('  Vườn   An  <3  ');
 assert.equal(await page.textContent('#homeNameHeading'),'Vườn An <3');
 assert.equal(await ev('state.coins'),before);
 await rename('Linh '.repeat(5)+'Êm');
 await click('#homeReturn');await wait();
 assert(await ev("$('homeSign').scrollWidth>$('homeSign').clientWidth"));
 const ground=()=>ev('renderer.ground.toDataURL()');
 const tiers=new Set([await ground()]);
 for(let tier=2;tier<=5;tier++){
  await enter('home');await click('#homeUpgrade');
  assert.equal(await ev('state.home.level'),tier);
  await click('#homeReturn');await wait();tiers.add(await ground());
 }
 assert.equal(tiers.size,5);
 await click('[data-area=character]');
 await page.fill('#characterName','Vy');await click('#characterSaveName');
 await ev("CharacterCore.buy(state,'denim');CharacterCore.equip(state,'denim');save()");
 assert(await ev("state.character.outfit==='denim'"));
 await click('[data-area=farm]');await wait();
 assert.equal(await page.textContent('#homeSign'),'Linh Linh Linh Linh Linh Êm');
 await ev(`(()=>{const kinds=['carrot','corn','rose','bonsai'];const age=[.1,.35,.7,1];
   kinds.forEach((kind,i)=>{state.tiles[i]={kind,start:Date.now()-CROPS[kind].seconds*1000*age[i],watered:false}});update()})()`);
 await wait();
 assert.equal(await ev('new Set(Array.from(renderer.cropProgress.slice(0,4),p=>p>=1?3:p>=.65?2:p>=.25?1:0)).size'),4);
 const cachedGround=await ground();
 assert(await ev(`new Promise(resolve=>{
  const build=renderer.buildGround;
  let builds=0;
  renderer.buildGround=function(){builds++;return build.call(this)};
  requestDraw();
  requestAnimationFrame(()=>{
   requestDraw();
   requestAnimationFrame(()=>{
    renderer.buildGround=build;
    resolve(builds===0&&renderer.sprites.size<=96);
   });
  });
 })`));
 assert.equal(await ground(),cachedGround);
 const snapshot=()=>ev('[state.home,state.character,state.coins,state.xp,state.reclaimed,state.tiles]');
 const saved=await snapshot();
 await page.reload();await wait();
 assert.deepEqual(await snapshot(),saved);
 if(process.env.GARDEN_SCREENSHOT)await page.screenshot({path:process.env.GARDEN_SCREENSHOT});
 assert.deepEqual(errors,[]);
 console.log('2.2 identity, 5 home levels, 4 crop stages, legacy save, fullscreen and 9 viewports OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
