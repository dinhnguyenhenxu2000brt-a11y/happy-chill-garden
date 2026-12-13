const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:2,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 page.setDefaultTimeout(5000);
 if(!process.argv[2])await page.route('http://garden.local/**',route=>route.fulfill({path:path.join(__dirname,new URL(route.request().url()).pathname)}));
 const open=async f=>{await page.goto(process.argv[2]?pathToFileURL(path.resolve(f)).href:'http://garden.local/'+f);await page.evaluate('FarmArt.loaded');assert.deepEqual(errors,[])};
 await open(process.argv[2]||'graphic-preview.html');
 await page.waitForSelector('#samples button');
 await page.click('#play');
 if(process.env.SNAPSHOT)await page.locator('#view').screenshot({path:'sample216.png',scale:'css'});
 const result=await page.evaluate(()=>{
  const hashes=[],timing=[];
  function hash(){
   const a=c.getImageData(0,0,canvas.width,canvas.height).data;
   let h=1;for(let i=0;i<a.length;i+=68)h=(h*31+a[i])|0;return h;
  }
  for(sample=0;sample<5;sample++){
   night=true;
   modern=false;drawSample(0);const before=hash();
   modern=true;drawSample(0);const after=hash();drawSample(1100);
   hashes.push([before!==after,hash()!==after]);
  }
  sample=0;night=false;drawSample(0);
  for(const mode of [false,true,true,false]){
   modern=mode;drawSample(0);
   const start=performance.now();
   for(let i=0;i<30;i++)drawSample(i*100);
   c.getImageData(0,0,1,1);
   timing.push(Math.round((performance.now()-start)*10)/10);
  }
  const positions=[];
  FarmArt.paintParts(r,[{x:10,y:12,pivot:{x:2,y:0},angle:Math.PI/2,children:[
   {x:4,paint:()=>positions.push(c.getTransform().transformPoint(new DOMPoint()).toJSON())}
  ]}],{});
  const p=c.getTransform().inverse().transformPoint(positions[0]);
  let fallback=false;
  const o=FarmArt.makeObject('probe','vegetation','tree-summer',0,0,80,{parts:[{paint:()=>fallback=true},{assetId:'missing'}]});
  FarmArt.drawObject(r,o,{season:0},0,false);
  if(fallback)throw Error('partial composite');
  return {hashes,timing,point:[p.x,p.y].map(Math.round),frame:livingFrame};
 });
 console.log(result);assert.deepEqual(result.point,[12,14]);assert(result.hashes.flat().every(Boolean));assert.equal(result.frame,0);
 await page.click('#zoom');await page.click('#wind');await page.click('#pins');
 await page.selectOption('#season',{index:2});await page.click('#night');
 await page.click('#play');await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction('!livingFrame');
 await open(process.argv[3]||'index.html');
 await page.evaluate("localStorage.setItem(key,JSON.stringify({...fresh(true),guide:{step:'done'},livingMotion:true}))");
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 assert.match(await page.title(),/2\.16\.20/);
 for(const [width,height] of [[1366,768],[390,844],[844,390],[412,915],[768,1024],[1024,768],[1920,1080],[1280,720],[360,740]]){
  console.log(width,height);await page.setViewportSize({width,height});await page.waitForTimeout(120);
  const failure=await page.evaluate(()=>{
   const r=renderer,old=[r.zoom,r.ox,r.oy];
   const snapshot=JSON.stringify(state);
   for(const z of [1,1.25,1.75,2.5]){
    r.zoom=z;r.ox=-27;r.oy=34;
    for(const {a,b,index} of r.hits){
     const p=r.worldToClient(a,b);
     if(r.hit({clientX:p.x,clientY:p.y})!==index)return 'plot '+index;
    }
    for(let level=1;level<=5;level++){
     const {layers,buildings}=FarmArt.scene(level);
     if(buildings.length!==2||layers.some((o,i)=>!Number.isFinite(o.depth)||i&&o.depth<layers[i-1].depth))return 'depth';
     for(const o of buildings){
      const b=o.hitBounds,x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;
      const p=r.worldToClient(x,y),q=r.clientToWorld(p.x,p.y);
      if(level===1&&FarmBuildings.hit({clientX:p.x,clientY:p.y})!==o.id)return 'hit '+o.id;
      if(Math.hypot(q.x-x,q.y-y)>1e-6)return 'building';
      FarmArt.drawObject(r,o,worldAt(Date.now()),1000,true);
     }
    }
   }
   [r.zoom,r.ox,r.oy]=old;requestDraw();
   if(snapshot!==JSON.stringify(state))return 'state';
   if(r.canvas.width*r.canvas.height>4810000||r.hits.length!==30||Object.keys(CROPS).length!==156)return 'budget';
   return null;
  });assert.equal(failure,null,width+' '+failure);
 }
 await page.evaluate(()=>{tap(0,'plant')});
 await page.waitForSelector('#gameDialog[open]');await page.click('#gameDialogCancel');
 assert.equal(await page.evaluate('state.tiles[0]'),null);
 await page.setViewportSize({width:1366,height:768});
 await page.waitForTimeout(450);
 await page.evaluate(()=>{tap(0,'plant')});
 await page.click('#gameDialogAccept');
 await page.waitForFunction('state.tiles[0]?.kind==="carrot"');
 const saved=await page.evaluate('JSON.stringify([state.tiles[0],state.coins,state.supplies])');
 await page.reload();await page.waitForFunction("$('boot').hidden&&FarmArt.ready");
 assert.equal(await page.evaluate('JSON.stringify([state.tiles[0],state.coins,state.supplies])'),saved);
 await page.evaluate("$('mapMode').click()");
 const box=await page.locator('#farm').boundingBox();
 const x=box.x+box.width/2,y=box.y+box.height/2;
 const from=await page.evaluate('[renderer.zoom,renderer.ox,renderer.oy]');
 assert.equal(from[0],1);
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+62,y+23,{steps:5});await page.mouse.up();
 assert.notDeepEqual(await page.evaluate('[renderer.zoom,renderer.ox,renderer.oy]'),from);
 await page.mouse.wheel(0,-120);await page.waitForFunction('renderer.zoom>1');
 assert.equal(await page.evaluate("$('gameDialog').open"),false);
 assert.deepEqual(errors,[]);console.log('PASS 9 viewports, camera, layers, dialog, save');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});