const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const entry=process.argv[2]||'index.html',failures=[];
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  if(entry==='index.html')await page.route('http://garden.local/**',route=>route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)}));
  await page.goto(entry==='index.html'?'http://garden.local/index.html':pathToFileURL(path.resolve(entry)).href);
  const run=source=>page.evaluate(source);
  const frame=()=>run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  const check=(name,actual,expected)=>{
   if(!Object.is(actual,expected))failures.push({name,actual,expected});
  };
  await run(`(()=>{
   const s=fresh(true);s.tiles=Array(120).fill(null);s.xp=5500;s.coins=2000000;s.guide={step:'done'};
   s.exploration={village:true};localStorage.setItem(key,JSON.stringify(s));
  })()`);
  await page.reload();await frame();

  await run("ExperienceUI.showFeature('shop')");
  await page.fill('#shopQuery','ca rot');
  await frame();
  check('Shop filters render without exceptions',errors.length,0);
  await run("$('featureDrawer').close()");

  await run("selectPlantingSeed('purpleCabbage');CropCatalog.beginSeedPick();ExperienceUI.showFeature('settingsPanel')");
  await page.locator('#restoreFile').setInputFiles({
   name:'isolated-save.json',mimeType:'application/json',
   buffer:Buffer.from(await run(`(()=>{const s=fresh(true);s.guide={step:'done'};return JSON.stringify(s)})()`))
  });
  const restoreConflict=await run(`new Promise(resolve=>{
   const original=window.confirm;
   const newer=JSON.stringify({...JSON.parse(localStorage.getItem(key)),coins:7654321});
   window.confirm=()=>{localStorage.setItem(key,newer);return true;};
   const button=$('restoreButton');
   const observer=new MutationObserver(()=>{
    if($('restoreFile').files.length)return;
    observer.disconnect();window.confirm=original;
    resolve([localStorage.getItem(key)===newer,$('backupStatus').textContent]);
   });
   observer.observe($('backupStatus'),{childList:true});
   button.click();
  })`);
  check('Restore preserves a newer save that arrived during confirmation',restoreConflict[0],true);
  await page.reload();await frame();

  await run("selectPlantingSeed('purpleCabbage');CropCatalog.beginSeedPick();ExperienceUI.showFeature('settingsPanel')");
  await page.locator('#restoreFile').setInputFiles({
   name:'isolated-save.json',mimeType:'application/json',
   buffer:Buffer.from(await run(`(()=>{const s=fresh(true);s.guide={step:'done'};return JSON.stringify(s)})()`))
  });
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#restoreButton').click();
  await page.waitForFunction('state.xp===0');
  check('Restoring a lower-level farm selects an unlocked seed',await run('unlocked(state,kind)'),true);
  await run("$('featureDrawer').close();ExperienceUI.showFeature('@seeds');CropCatalog.seed()");
  check('Restoring a lower-level farm resets seed preview',await run("$('seedPreviewName').textContent===CROPS[kind].name"),true);
  await run("$('featureDrawer').close();state.xp=5500;state.exploration={village:true};update();ExperienceUI.switchArea('map')");
  await page.waitForFunction("$('atlasSurface').querySelector('[data-region=village]')");
  await run(`(()=>{
   centerAtlas('village');
   const pin=$('atlasSurface').querySelector('[data-region=village]'),b=pin.getBoundingClientRect();
   const event={clientX:b.x+b.width/2,clientY:b.y+b.height/2,bubbles:true,button:0,pointerId:4};
   pin.dispatchEvent(new PointerEvent('pointerdown',event));
   pin.dispatchEvent(new WheelEvent('wheel',{...event,deltaY:-120,cancelable:true}));
   pin.dispatchEvent(new PointerEvent('pointerup',event));
   pin.dispatchEvent(new MouseEvent('click',{...event,detail:1,cancelable:true}));
  })()`);
  check('Wheel zoom during a held pointer does not open a map landmark',await run('activeRegion'),'farm');

  await run("ExperienceUI.switchArea('farm');requestDraw()");
  await frame();
  const terrainCalls=await run(`new Promise(resolve=>{
   const original=restorationQuote;
   let calls=0;
   restorationQuote=(...args)=>{calls++;return original(...args);};
   requestDraw(true);
   requestAnimationFrame(()=>{restorationQuote=original;resolve(calls);});
  })`);
  check('Animation-only frame reuses the prepared plot state',terrainCalls,0);

  const currentRules=await run(`(()=>{
   const s=fresh(true);s.coins=100000000;s.xp=5500;s.exploration={highland:true};
   while(buyField(s)){}
   const count=s.tiles.length,first=restorationQuote(s,6);
   if(!first?.eligible||!restorePlot(s,6))throw Error('Restoration');
   for(let n=0;n<4;n++){
    if(!upgradeTech(s))throw Error('Technology '+n);
   }
   const now=17*WORLD_DAY+11*WORLD_DAY/24;
   const fee=s.coins,plan=techPlan(s,'plant','carrot',-1,false,now);
   const planted=techExecute(s,'plant','carrot',-1,false,now);
   if(planted!==plan.ids.length||s.coins!==fee-plan.cost||s.technology.counts.plant!==planted)throw Error('Technology sow');
   for(const i of plan.ids){s.tiles[i].start=now-100000;s.tiles[i].watered=true;}
   const harvested=techExecute(s,'harvest','carrot',-1,false,now);
   const again=techExecute(s,'harvest','carrot',-1,false,now);
   if(harvested!==planted||again!==0||s.inventory.carrot<planted||s.inventory.carrot>planted*5)throw Error('Harvest');
   const base=CROPS.carrot.price,market=marketCropOffer('carrot',17*WORLD_DAY);
   const special=cropPriceOffer('carrot',120,{seasonal:75,festival:150,auction:200});
   if(market.unit!==base||special.unit!==base*2)throw Error('Price rule');
   return [count,planted,harvested,techCapacity(s),technologyValid(s)].join(',');
  })()`);
  check('Four fields, restored plot, tier IV, no duplicate harvest, unchanged prices',currentRules,'120,25,25,120,true');
  await run("localStorage.setItem(key,'{invalid')");
  await page.reload();
  check('Invalid stored bytes survive startup and an attempted save',await run(`(()=>{
   state.coins++;
   save();
   return saveBlocked&&localStorage.getItem(key)==='{invalid';
  })()`),true);
  for(const failure of failures)console.log(JSON.stringify(failure));
  assert.equal(failures.length,0);
  console.log('Shop, restore conflict, seed selection, map gesture and animation-frame regressions passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
