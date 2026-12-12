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
 await enter('home');assert(await ev("$('homePanel').hidden&&$('message').textContent.includes('10')"));
 await ev('state.xp=5000;state.coins=500000000;update();FeatureUnlock.clear()');
 for(const [width,height] of [[390,844],[844,390],[1366,768],[320,568],[360,800],[768,1024],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  console.log(width,height);
  assert(await ev("[...document.querySelectorAll('.farm-nav button')].every(n=>!n.offsetWidth||n.offsetWidth>=44&&n.offsetHeight>=44)"));
  await enter('warehouse');assert(await ev("$('warehouse').open"));
  await click('#drawerClose');await wait();
  await enter('home');assert(await ev("$('homePanel').open&&!$('featureDrawer').open"));
  await click('#homeReturn');await wait();
 }
 await page.setViewportSize({width:390,height:844});await wait();
 assert.equal(await page.locator('.farm-nav [data-area=home],.farm-nav [data-feature=warehouse],.farm-nav [data-feature="@home"]').count(),0);
 const [x,y]=await point('home');
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+32,y+15);await page.mouse.up();
 assert(await ev("$('homePanel').hidden"));
 await ev(`const canvas=$('farm');for(const [type,id,clientX] of [['pointerdown',77,100],['pointerdown',78,240],['pointermove',78,310],['pointerup',78,310],['pointerup',77,100]])canvas.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX,clientY:300,pointerType:'touch'}))`);
 assert(await ev("renderer.zoom>1&&$('homePanel').hidden&&!$('featureDrawer').open"));
 await click('#zoomReset');await wait();
 await enter('warehouse');
 await click('#warehouse [data-feature=shop]');
 const before=await ev("stock(state,'carrot')");
 await click('#shop [data-key=carrot] button');
 const bought=await ev("stock(state,'carrot')");assert(bought>before);
 await click('#shop [data-feature=warehouse]');
 await page.fill('#stockQuery','ca rot');
 assert((await page.innerText('#warehouseList')).includes('× '+bought));
 await click('#drawerClose');await wait();
 const plot=await ev(`(()=>{const r=renderer.viewRect(),h=renderer.hits.find(t=>t.index===0);return [r.left+(h.a-90)*r.width/760,r.top+(h.b-85)*r.height/460]})()`);
 await page.touchscreen.tap(...plot);await wait();;
 assert.equal(await ev("stock(state,'carrot')"),bought-1);
 await ev("state.tiles[0].start-=3600000;tap(0,'harvest')");
 assert(await ev('state.inventory.carrot>0'));
 await enter('warehouse');
 await click('#warehouseList [data-crop=carrot] button');
 const coins=await ev('state.coins');
 await click('#saleOne');assert(await ev('state.inventory.carrot===0&&state.coins>'+coins));
 await click('#drawerClose');await wait();
 await enter('home');
 for(let i=1;i<=5;i++){
  await click('#homeUpgrade');assert.equal(await ev('HomeCore.get(state).level'),i);
 }
 await click('#homeItems [data-item=bed] button:nth-of-type(2)');
 assert(await ev('HomeCore.get(state).stock.bed>0'));
 await click('#homeReturn');await wait();
 assert.equal(await page.textContent('#homeSign'),'Nhà · 5');
 await enter('warehouse');await page.fill('#stockQuery','');await click('#warehouse .catalog-filters summary');
 await page.selectOption('#stockType','home');assert((await page.innerText('#warehouseList')).includes('Giường'));
 await click('#drawerClose');await wait();
 for(let i=0;i<5;i++)await click('#zoomIn');
 const view=()=>ev('[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,field,tool]');
 const previous=await view();
 for(const route of ['@home','warehouse']){
  await click('#farmMenu');
  await click('#featureMenu details:has([data-feature="'+route+'"]) summary');
  await click('#featureMenu [data-feature="'+route+'"]');await wait();
  await click(route==='warehouse'?'#drawerClose':'#homeReturn');await wait();
  assert.deepEqual(await view(),previous);
 }
 const snapshot=()=>ev('[state.coins,state.xp,state.home,state.inventory,state.supplies,state.reclaimed,state.tiles]');
 const saved=await snapshot();await page.reload();await wait();
 assert.deepEqual(await snapshot(),saved);
 console.log('Transactions, gestures, navigation, upgrades, inventory and save OK');
 await ev(`(()=>{const s=fresh(true);s.home={version:1,level:1,theme:'wood',stock:{bed:2},inside:['bed',...Array(8).fill(null)],yard:Array(9).fill(null)};
 s.inventory.carrot=7;localStorage.setItem(key,JSON.stringify(s))})()`);
 await page.reload();await wait();
 await enter('home');assert(await ev("$('homePanel').open&&state.home.stock.bed===2&&state.home.inside[0]==='bed'&&state.xp===0"));
 await click('#homeReturn');await wait();
 await enter('warehouse');assert(await ev("state.inventory.carrot===7&&!saveBlocked"));
 assert.deepEqual(errors,[]);console.log('Legacy home and inventory OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
