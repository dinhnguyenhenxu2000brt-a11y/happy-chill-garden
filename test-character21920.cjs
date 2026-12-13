const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
  const standalone=process.argv.includes('--standalone');
  const run=code=>page.evaluate(code);
  await page.route('http://garden.local/**',route=>route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)}));
  const load=async file=>{
   await page.goto('http://garden.local/'+file);
   await page.waitForFunction('FarmArt.ready');
   assert.match(await page.title(),/2\.20\.20/);
  };
  await load(standalone?'preview-character-v22020.html':'character-preview.html');
  await page.click('#play');
  const report=await run(async()=>{
   const rig=CharacterLayers,pack=rig.sheet(person);
   await pack.image.decode();
   const c=document.createElement('canvas');c.width=240;c.height=312;
   const ctx=c.getContext('2d'),r=Object.assign(Object.create(IsoRenderer.prototype),{ctx});
   const actor={x:120,y:282,time:700,step:.76,pose:1,breath:.8,action:'water'};
   const draw=(a,opts)=>{ctx.clearRect(0,0,240,312);rig.draw(r,person,a,312/.83,opts);return c.toDataURL()};
   const visible=[],moved=[];
   const blank=c.toDataURL();
   for(const only of rig.names){
    const first=draw({x:120,y:282},{only});
    if(first!==blank)visible.push(only);
    if(first!==draw(actor,{only}))moved.push(only);
   }
   const local=new Set();
   function inspect(parts){
    for(const part of parts){
     if(part.id&&(typeof part.angle==='function'||typeof part.x==='function'))local.add(part.id);
     if(part.children)inspect(part.children);
    }
   }
   inspect(pack.parts);
   for(const only of ['shoeL','shoeR']){
    const idle=draw({x:120,y:282},{only});
    if(idle!==draw({...actor,step:0},{only}))throw Error('foot moved '+only);
   }
   const clips=new Set();
   for(const action of [null,'walk',...Object.keys(rig.actions)]){
    const a={...actor,step:action==='walk'?.75:0,action:action==='walk'?null:action};
    if(!a.action)a.pose=0;
    clips.add(draw(a));
    if(draw(a)===draw({...a,flip:true}))throw Error('direction '+action);
   }
   const start=performance.now();
   for(let i=0;i<100;i++)rig.draw(r,person,{...actor,time:i*100},138);
   const ms=performance.now()-start;
   const fits={outfit:0,accessory:0,style:0};
   for(const [k,v] of [...Object.entries(CharacterCore.items),...CharacterCore.styles.map(id=>[id,{slot:'style'}])]){
    if(k==='none')continue;
    const look={...person,[v.slot]:k},layer=rig.sheet(look);
    await layer.image.decode();
    if(!rig.avatar(look).includes(layer.art.face)||!rig.draw(r,look,actor,138))throw Error(k);
    fits[v.slot]++;
   }
   return {visible,moved,local:local.size,clips:clips.size,fits,ms};
  });
  console.log({...report,visible:report.visible.length,moved:report.moved.length});
  assert.equal(report.local,18);assert.equal(report.visible.length,20);assert.equal(report.clips,9);
  assert.deepEqual(report.fits,{outfit:10,accessory:8,style:6});
  const sizes=[[390,844],[844,390],[768,1024],[1280,800]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await page.tap('#side');await page.tap('#pins');await page.tap('#zoom');
   assert.ok(await run('document.documentElement.scrollWidth<=innerWidth'));
  }
  await page.tap('#play');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction('!livingFrame');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await load(standalone?'happy-chill-garden-v22020.html':'index.html');
  await run(()=>{
   const s=fresh(true);
   s.tiles=Array(120).fill(null);s.xp=5500;s.livingMotion=true;s.guide={step:'done'};
   s.character={...CharacterCore.initial(),name:'An',style:'long',owned:['shirt','none','forest','hat','glasses'],outfit:'forest',accessory:'hat'};
   localStorage.setItem(key,JSON.stringify(s));
  });
  await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
  assert.ok(await run('!saveBlocked&&state.tiles.length===120&&Object.keys(CROPS).length===156&&CharacterCore.valid(state)'));
  const compared=await run(async()=>{
   const avatar=CharacterCore.get(state);
   await CharacterLayers.sheet(avatar).image.decode();
   CharacterArt.farmSprite(avatar);
   await new Promise((resolve,reject)=>{
    let tries=0;
    function ready(){
     if(CharacterArt.farmSprite(avatar))resolve();
     else if(++tries>=60)reject(Error('Ảnh dự phòng không tải'));
     else requestAnimationFrame(ready);
    }
    ready();
   });
   const c=document.createElement('canvas');
   c.width=164;c.height=164;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   const r=Object.assign(Object.create(IsoRenderer.prototype),{ctx});
   const actor={x:82,y:141,action:'water',pose:.7,step:0,breath:.4};
   const layered=CharacterLayers.draw;
   const times={sprite:[],layers:[]};
   try{
    for(const mode of ['sprite','layers','layers','sprite','sprite','layers']){
     CharacterLayers.draw=mode==='sprite'?()=>false:layered;
     const start=performance.now();
     for(let i=0;i<120;i++){
      ctx.clearRect(0,0,164,164);
      FarmArt.resident(r,{...actor,time:200*i});
      ctx.getImageData(0,0,164,164);
     }
     times[mode].push(performance.now()-start);
    }
   }finally{CharacterLayers.draw=layered;}
   return Object.fromEntries(Object.entries(times).map(([k,t])=>[k,t.sort((a,b)=>a-b)[1]]));
  });
  console.log('Median ms / 120 frames, including pixel readback',compared);
  assert.ok(await run(`(()=>{
   if(!ArchitectureArt.ready)return false;
   const scene=FarmArt.scene(5);
   return ['home','warehouse'].every(id=>scene.buildings.some(o=>o.id===id&&FarmArt.assetFor(o.assetId).architecture.layers.length===4));
  })()`));
  const before=await run('JSON.stringify([state.character,state.coins,state.xp])');
  assert.ok(await run(()=>{
   const old=renderer.zoom;
   try{
    for(const zoom of [1,1.25,2.5]){
     renderer.zoom=zoom;
     for(const {a,b,index} of renderer.hits){
      const p=renderer.worldToClient(a,b);
      if(renderer.hit({clientX:p.x,clientY:p.y})!==index)return false;
     }
    }
    for(const [job,crop,expected] of [['water'],['fertilize'],['restore'],['harvest','rose','flower'],['harvest','apple','fruit'],['harvest','carrot']]){
     livingReact(job,[0],crop);
     if(livingResident(Date.now()+220)?.action!==(expected||job))throw Error(job+crop);
    }
    const layers=FarmArt.scene(1).layers;
    if(layers.some((o,i)=>i&&o.depth<layers[i-1].depth))return false;
    livingGesture=null;
    return true;
   }finally{renderer.zoom=old}
  }));
  await run(()=>{tap(0,'plant')});
  await page.click('#gameDialogCancel');
  assert.ok(await run('!state.tiles[0]&&!livingGesture'));
  assert.equal(await run('JSON.stringify([state.character,state.coins,state.xp])'),before);
  await page.waitForTimeout(450);await run(()=>{tap(0,'plant')});
  await page.click('#gameDialogAccept');
  await page.waitForFunction("state.tiles[0]?.kind==='carrot'&&livingGesture?.action==='plant'");
  await run("ExperienceUI.switchArea('character')");
  await page.waitForSelector('#characterArt svg');
  await page.fill('#characterQuery','kinh tron');
  await page.click('#characterShop [data-item=glasses]');
  assert.equal(await run('state.character.accessory'),'hat');
  await page.click('#characterApply');await page.click('#gameDialogAccept');
  await page.waitForFunction("state.character.accessory==='glasses'");
  assert.ok(await run("document.querySelector('#characterArt svg').innerHTML===new DOMParser().parseFromString(avatarSVG(state.character),'text/html').querySelector('svg').innerHTML"));
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   assert.ok(await run("document.documentElement.scrollWidth<=innerWidth&&$('characterArt').clientWidth>0"));
  }
  const saved=await run('JSON.stringify([state.character,state.coins,state.tiles[0],state.xp])');
  await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
  assert.equal(await run('JSON.stringify([state.character,state.coins,state.tiles[0],state.xp])'),saved);
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
