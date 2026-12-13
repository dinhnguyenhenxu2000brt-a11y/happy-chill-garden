const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('dialog',dialog=>dialog.accept());
  const evaluate=source=>page.evaluate(source);
  const frame=()=>evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'happy-chill-garden-v21120.html')).href);
  await page.waitForFunction('FarmArt.loaded && document.querySelector("#boot").hidden');
  assert.match(await page.title(),/2\.11\.20/);
  const sample=await evaluate(`(()=>{
   const catalog=Object.keys(CROPS),hashes=new Set(),forms=new Set();
   for(const id of catalog){
    const profile=BotanicalArt.profile(id);
    if(profile.id!==id||!profile.form||!/^#[0-9a-f]{6}$/i.test(profile.color))throw Error('Profile '+id);
    forms.add(profile.form);
    const frames=[];
    for(let stage=-1;stage<=3;stage++){
     const canvas=renderer.cropSprite(id,stage),data=canvas.getContext('2d').getImageData(0,0,192,192).data;
     let count=0,hash=2166136261;
     for(let i=0;i<data.length;i+=4)if(data[i+3]){
      count++;hash=Math.imul(hash^i^data[i]^(data[i+1]<<8)^(data[i+2]<<16)^data[i+3],16777619);
     }
     if(count<30||renderer.cropSprite(id,stage)!==canvas)throw Error('Empty or uncached sprite '+id+' '+stage);
     frames.push(hash);
    }
    if(new Set(frames).size!==5)throw Error('Duplicate stages '+id);
    if(profile.hasProduce&&cropArt(id,'produce')===cropArt(id))throw Error('Root thumbnail '+id);
    hashes.add(frames.at(-1));
   }
   return [catalog.length,forms.size,hashes.size,renderer.sprites.size,
    [0,.045,.25,.65,1].map(BotanicalArt.stage)];
  })()`);
  assert.deepEqual(sample,[156,17,156,96,[-1,0,1,2,3]]);
  const now=Date.now();
  await page.clock.setFixedTime(new Date(now));
  await page.evaluate(now=>{
   const old=fresh(true);
   old.tiles=Array(120).fill(null);
   old.coins=400000;old.xp=5500;old.guide={step:'done'};
   old.reclaimed=Array.from({length:24},(_,i)=>plotId(i+6));
   old.livingMotion=true;old.inventory.carrot=6;old.supplies={carrot:30};
   old.home=HomeCore.fresh();old.home.name='Vườn An';
   old.tiles[0]={kind:'carrot',start:now-20000,watered:true};
   localStorage.setItem(key,JSON.stringify(old));
  },now);
  await page.reload();
  await frame();
  assert.deepEqual(await evaluate('[saveBlocked,state.tiles.length,state.tiles[0]?.kind,state.home?.name,loadWarning]'),[false,120,'carrot','Vườn An','']);
  await evaluate(`BatchFarm.open('plant');for(let i=1;i<30;i++)BatchFarm.toggle(i)`);
  const before=await evaluate('[state.coins,stock(state,"carrot")]');
  await page.click('#batchSow');
  assert.deepEqual(await evaluate('[state.coins,stock(state,"carrot"),state.tiles.filter(Boolean).length]'),[before[0],before[1]-29,30]);
  await evaluate(`BatchFarm.open('harvest');for(let i=0;i<30;i++){state.tiles[i].start=Date.now()-100000;state.tiles[i].watered=true;BatchFarm.toggle(i)}`);
  await page.click('#batchSow');
  assert(await evaluate('state.inventory.carrot>=36&&state.inventory.carrot<=156&&state.tiles.slice(0,30).every(t=>!t)'));
  assert(await page.locator('.farm-fx[data-action=harvest]').count()<=1);
  await page.click('#batchExit');
  const visualBefore=await evaluate(`(()=>{
   const kinds=['carrot','potato','lettuce','purpleCabbage','tomato','cucumber','rice','corn','rose','lotus','bonsai','fern','apple','dragonfruit','lavender'];
   for(let i=0;i<30;i++){
    const kind=kinds[i%kinds.length],q=i<15?1:(i%5)*.18;
    state.tiles[i]={kind,start:Date.now()-q*CROPS[kind].seconds*1000,watered:i%2===0};
   }
   update();
   return JSON.stringify(state.tiles);
  })()`);
  await frame();
  const render=await evaluate(`(()=>{
   const c=renderer.ctx,original=c.transform,leans=[];
   const now=Date.now();
   const drawState={...state,tiles:state.tiles.slice(0,30)};
   c.transform=function(a,b,d,e,x,y){if(a===1&&b===0&&e===1&&d!==0)leans.push(d);return original.apply(this,arguments)};
   try{
    const base=performance.now();
    for(let i=0;i<20;i++)renderer.draw(drawState,now+i*20);
    const loopMs=performance.now()-base;
    const active=leans.length;
    state.livingMotion=false;leans.length=0;
    renderer.draw(drawState,now);
    return [active,leans.length,loopMs,renderer.sprites.size,artCache.size];
   }finally{c.transform=original;state.livingMotion=true;requestDraw();}
  })()`);
  assert(render[0]>0&&render[1]===0&&render[3]<=96&&render[4]<=192,JSON.stringify(render));
  await evaluate("ExperienceUI.showFeature('shop')");
  assert.equal(await page.locator('#shopList [data-key=carrot] img').getAttribute('src'),await evaluate('cropArt("carrot","packet")'));
  await evaluate("ExperienceUI.showFeature('warehouse')");
  assert(await page.evaluate(()=>[...document.querySelectorAll('.stock-line img')].some(img=>img.src===cropArt('carrot','produce'))));
  await evaluate("ExperienceUI.showFeature('collection')");
  await page.locator('[data-plant=carrot]').click();
  assert.equal(await page.locator('#collectionGrowth option').count(),5);
  assert.equal(await page.locator('#collectionArt img').getAttribute('src'),await evaluate('cropArt("carrot")'));
  await page.selectOption('#collectionGrowth','0');
  assert.equal(await page.locator('#collectionArt img').getAttribute('src'),await evaluate('cropArt("carrot",0)'));
  await evaluate("$('featureDrawer').close()");
  for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390],[1366,768],[320,568],[1024,768],[1280,720],[2560,1080]]){
   await page.setViewportSize({width,height});await frame();
   assert(await evaluate(`renderer.hits.length===30&&renderer.hits.every(h=>{
    const p=renderer.worldToClient(h.a,h.b);
    return renderer.hit({clientX:p.x,clientY:p.y})===h.index;
   })`),width+'x'+height);
  }
  await page.setViewportSize({width:1366,height:768});await frame();
  await page.click('#zoomReset');
  for(let i=0;i<4;i++){
   assert(await evaluate(`renderer.hits.every(h=>{
    const p=renderer.worldToClient(h.a,h.b);
    return renderer.hit({clientX:p.x,clientY:p.y})===h.index;
   })`));
   if(i<3)await page.click('#zoomIn');
  }
  await page.click('#zoomReset');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert(await evaluate('!livingCanDraw()'));
  await page.emulateMedia({reducedMotion:'no-preference'});
  if(process.env.HCG_ART_PREVIEW){
   await page.screenshot({path:process.env.HCG_ART_PREVIEW+'-farm.png'});
   await evaluate(`(()=>{
    const canvas=document.createElement('canvas');canvas.width=870;canvas.height=900;
    const c=canvas.getContext('2d');c.fillStyle='#fffaf0';c.fillRect(0,0,805,900);
    c.font='13px system-ui';c.fillStyle='#324937';
    const names=['carrot','potato','lettuce','purpleCabbage','tomato','cucumber','rice','corn','rose','lotus','bonsai','fern','apple','dragonfruit','lavender'];
    BotanicalArt.stages.forEach((stage,i)=>c.fillText(stage,157+i*143,26));
    names.forEach((id,i)=>{const y=32+i*57;c.fillText(CROPS[id].name,9,y+38);
     for(let j=-1;j<=3;j++)c.drawImage(renderer.cropSprite(id,j),155+(j+1)*143,y-11,66,66);
    });
    canvas.style.cssText='position:fixed;top:0;left:0;z-index:9000';canvas.id='specimens';document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.body.append(canvas);
   })()`);
   await page.locator('#specimens').screenshot({path:process.env.HCG_ART_PREVIEW+'-specimens.png'});
  }
  await page.reload();
  assert.equal(await evaluate('JSON.stringify(state.tiles)'),visualBefore);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({profiles:sample[0],forms:sample[1],matureRenders:sample[2],viewports:9,render20Ms:Math.round(render[2]),cache:render.slice(3)}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
