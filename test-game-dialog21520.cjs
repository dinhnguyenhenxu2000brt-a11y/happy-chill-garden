const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  page.setDefaultTimeout(6000);
  const errors=[],native=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('dialog',dialog=>{native.push(dialog.type());return dialog.dismiss();});
  if(!process.argv[2])await page.route('http://garden.local/**',route=>route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)}));
  await page.goto(process.argv[2]?pathToFileURL(path.resolve(process.argv[2])).href:'http://garden.local/index.html');
  const run=code=>page.evaluate(code),click=selector=>page.locator(selector).click();
  const modal=page.locator('#gameDialog[open]'),title=page.locator('#gameDialogTitle');
  const accept=()=>click('#gameDialogAccept'),cancel=()=>click('#gameDialogCancel');
  const closed=()=>page.waitForFunction("!$('gameDialog').open");
  const openTap=async action=>{await page.evaluate(action=>{tap(0,action);},action);await modal.waitFor();};
  const time=await run(`(()=>{
   const s=fresh(true);s.tiles=Array(120).fill(null);s.xp=5500;s.coins=10000000;s.guide={step:'done'};
   s.reclaimed=Array.from({length:24},(_,i)=>plotId(i+6));s.supplies={carrot:1,fertilizer:4};s.inventory.carrot=10;
   for(const order of MARKET_ORDERS)for(const crop of Object.keys(order.items))s.inventory[crop]=10;
   s.home=HomeCore.fresh();s.home.level=1;s.home.name='Nhà An';
   s.exploration={village:true};
   localStorage.setItem(key,JSON.stringify(s));
   let now=16*WORLD_DAY+25000;
   while(worldAt(now).weather===2)now+=WEATHER_SLOT;
   return now;
  })()`);
  await page.clock.setFixedTime(new Date(time));
  await page.reload();
  await page.waitForFunction("$('boot').hidden");
  assert.match(await page.title(),/2\.15\.20/);
  const before=await run('[state.coins,stock(state,"carrot"),state.tiles[0]]');
  await openTap('plant');
  assert.match(await title.textContent(),/Gieo trồng/);
  await page.keyboard.press('Escape');await closed();
  assert.deepEqual(await run('[state.coins,stock(state,"carrot"),state.tiles[0]]'),before);
  await page.waitForTimeout(380);
  await openTap('plant');
  assert.match(await page.locator('#gameDialogDetails').textContent(),/Hạt trong Kho1/);
  await run(`(()=>{
   state.supplies.carrot=0;
   $('gameDialogForm').requestSubmit();
  })()`);
  assert.match(await page.locator('#gameDialogNotice').textContent(),/xác nhận lần nữa/);
  assert.equal(await run('state.tiles[0]'),null);
  await run("$('gameDialogForm').requestSubmit();$('gameDialogForm').requestSubmit()");
  await closed();
  assert.deepEqual(await run('[state.tiles[0].kind,state.coins]'),['carrot',before[0]-await run('CROPS.carrot.cost')]);
  await openTap('water');await accept();await closed();
  assert(await run('state.tiles[0].watered'));
  const fertilizers=await run('stock(state,"fertilizer")');
  await openTap('fertilize');await accept();await closed();
  assert.equal(await run('stock(state,"fertilizer")'),fertilizers-1);
  await run('state.tiles[0].start=Date.now()-100000');
  const inventory=await run('state.inventory.carrot');
  await openTap('harvest');
  assert(!/sản lượng|\b1–5\b/i.test(await page.locator('#gameDialogDetails').textContent()));
  await accept();await closed();
  assert(await run('state.tiles[0]===null&&state.inventory.carrot>'+inventory));

  await run("renderer.selected=undefined;BatchFarm.open('plant');for(let i=0;i<30;i++)BatchFarm.toggle(i)");
  await click('#batchSow');await modal.waitFor();
  assert.match(await page.locator('#gameDialogDetails').textContent(),/Ô hợp lệ30/);
  const balance=await run('state.coins');
  await accept();await closed();
  assert.deepEqual(await run('[state.tiles.filter(Boolean).length,state.coins]'),[30,balance-30*await run('CROPS.carrot.cost')]);
  await click('#batchExit');

  await run("ExperienceUI.showFeature('shop')");
  await page.fill('#shopQty','3');
  await click('#shopList [data-key=carrot] button');await modal.waitFor();
  await cancel();await closed();
  assert.equal(await run('stock(state,"carrot")'),0);
  await click('#shopList [data-key=carrot] button');await accept();await closed();
  assert.equal(await run('stock(state,"carrot")'),3);

  await run("ExperienceUI.showFeature('warehouse');WarehouseSale.show('Cà rốt',()=>'', 'carrot')");
  await page.fill('#saleQty','2');
  await click('#saleOne');await modal.waitFor();
  const sale=await run('[state.coins,state.inventory.carrot]');
  const next=await run('17*WORLD_DAY+60000');
  await page.clock.setFixedTime(new Date(next));
  await accept();
  assert.match(await page.locator('#gameDialogNotice').textContent(),/xác nhận lần nữa/);
  assert.deepEqual(await run('[state.coins,state.inventory.carrot]'),sale);
  await accept();await closed();
  assert.deepEqual(await run('[state.coins,state.inventory.carrot]'),[sale[0]+2*await run('marketCropOffer("carrot").unit'),sale[1]-2]);

  await run("$('featureDrawer').close();ExperienceUI.switchArea('village')");
  const orderButton=page.locator('#marketList button:not(:disabled)').first();
  const beforeOrder=await run('state.village?.trades||0');
  await orderButton.click();await modal.waitFor();
  assert.match(await title.textContent(),/Giao nông sản/);
  await accept();await closed();
  assert.equal(await run('state.village.trades'),beforeOrder+1);
  await run("ExperienceUI.switchArea('home')");
  await page.fill('#homeName','Hiên mới');
  await click('#homeIdentity button');
  await modal.waitFor();
  await page.fill('#gameDialogInput','Nhà Vườn');
  await accept();await closed();
  assert.equal(await run('state.home.name'),'Nhà Vườn');
  await run("ExperienceUI.switchArea('farm');ExperienceUI.showFeature('techPanel')");
  const upgrade=await run('state.coins');
  await click('#techUpgrade');await accept();await closed();
  assert.deepEqual(await run('[techTier(state),state.coins]'),[1,upgrade-await run('TECH_TIERS[0].cost')]);

  await run("$('featureDrawer').close();state.supplies.fertilizer=0;state.tiles[0].watered=false;state.tiles[0].start=Date.now();update();resetTapHistory()");
  await openTap('fertilize');
  assert.equal(await modal.getAttribute('data-type'),'warning');
  await cancel();await closed();
  assert.equal(await run('!!state.tiles[0].fertilized'),false);

  await run(`(()=>{
   state.farmProgress={total:{plant:10},varieties:['carrot'],periods:{},claimed:[]};update();
   ExperienceUI.showFeature('missions');
  })()`);
  await click('#endlessQuestList [data-quest=sow]');await modal.waitFor();
  assert.equal(await modal.getAttribute('data-type'),'reward');
  await accept();await closed();
  assert.equal(await run('state.endless.tiers.sow'),1);
  await run("$('featureDrawer').close()");
  const sizes=[[320,568],[390,844],[844,390],[768,1024],[1366,768]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await run(`(()=>{GameDialog.tell('Thông tin','Nội dung kiểm thử '.repeat(150));})()`);
   await modal.waitFor();
   assert(await run(`(()=>{
    const box=$('gameDialog').getBoundingClientRect(),button=$('gameDialogAccept').getBoundingClientRect();
    return box.left>=0&&box.right<=innerWidth+1&&button.height>=43.99&&button.width>=43.99&&button.bottom<=innerHeight+1;
   })()`),JSON.stringify(await run(`['gameDialog','gameDialogForm','gameDialogAccept'].map(id=>[$(id).getBoundingClientRect().toJSON(),innerWidth,innerHeight])`)));
   await accept();await closed();
  }
  const beforeRestore=await run('localStorage.getItem(key)');
  await run("ExperienceUI.showFeature('settingsPanel')");
  await page.locator('#restoreFile').setInputFiles({name:'isolated.json',mimeType:'application/json',buffer:Buffer.from(beforeRestore)});
  await click('#restoreButton');
  await page.waitForFunction("$('gameDialog').open&&$('gameDialogTitle').textContent==='Khôi phục bản sao'");
  const replacement=await run(`(()=>{const s=JSON.parse(localStorage.getItem(key));s.coins+=100;
   const text=JSON.stringify(s);localStorage.setItem(key,text);return text;})()`);
  await accept();await closed();
  await page.waitForFunction("$('backupStatus').textContent.includes('đã thay đổi')");
  assert.equal(await run('localStorage.getItem(key)'),replacement);
  assert.deepEqual(native,[]);
  assert.deepEqual(errors,[]);
  console.log('Game dialog: single and 30-plot farming, cancellation, repricing, double submit, trade, names, upgrade, restore conflict, five viewports, zero browser dialogs.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
