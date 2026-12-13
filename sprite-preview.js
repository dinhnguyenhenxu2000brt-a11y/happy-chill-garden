const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={livingMotion:!reduced.matches};
const environmentReducedMotion=()=>reduced.matches;
const environmentCompact=()=>innerWidth<700;
const canvas=$('view'),ctx=canvas.getContext('2d');
const renderer=Object.assign(Object.create(IsoRenderer.prototype),{ctx,groundSeason:1});
const ids=['tree-summer','hydrangea','meadow-flowers','crop:sunflower','crop:lettuce','crop:carrot','crop:tomato','crop:corn','resident','home','warehouse','pond'];
let id=ids[0],mode='parts',pins=false,zoom=1;
const weather={season:1,hour:11,weather:0,night:false};
function drawSample(time){
 const asset=FarmArt.assetFor(id),parts=FarmArt.separatedSprite(id);
 const position=mode==='split'?360:600;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#bacd9e';ctx.fillRect(0,0,1200,640);
 renderer.poly([[30,444],[600,258],[1170,444],[600,624]],'#d7dfb6','#adb98f');
 ctx.setTransform(1.65*zoom,0,0,1.65*zoom,position,526);
 ctx.imageSmoothingQuality='high';
 renderer.ellipse(0,2,77,12,'#48613a30');
 if(mode==='old')FarmArt.stamp(ctx,id,0,0,256,asset.flip,asset.anchor);
 else {
  const angle=['home','warehouse','pond'].includes(id)?0:Math.sin(time/460)*.027;
  ctx.save();
  if(asset.flip)ctx.scale(-1,1);
  FarmArt.paintParts(renderer,[parts.base],weather);
  const moving={...parts.moving,angle};
  if(mode==='split')moving.x=285/zoom*(asset.flip?-1:1);
  FarmArt.paintParts(renderer,[moving],weather);
  if(time&&mode==='parts'&&angle===0){
   const {x,y}=moving.pivot;
   const pulse=.5+Math.sin(time/520)*.35;
   ctx.save();
   ctx.globalAlpha=pulse;
   if(id==='pond')FarmArt.waterRipple(renderer,x+Math.sin(time/420)*22,y+13,14);
   else FarmArt.lampGlow(renderer,x,y);
   ctx.restore();
  }
  if(pins){
   ctx.strokeStyle='white';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.arc(moving.pivot.x+(moving.x||0),moving.pivot.y,3,0,2*Math.PI);ctx.stroke();
  }
  ctx.restore();
 }
 if(pins)renderer.ellipse(0,0,3,3,'#a63326');
}
function requestDraw(){if(!document.hidden)drawSample(livingCanDraw()?performance.now():0);}
function update(){
 for(const key of ['old','parts','split'])$(key).setAttribute('aria-pressed',mode===key);
 $('pins').setAttribute('aria-pressed',pins);
 $('zoom').textContent=Math.round(zoom*100)+'%';
 $('play').textContent=reduced.matches?'Giảm chuyển động':state.livingMotion?'Tạm dừng':'Phát';
 $('play').disabled=reduced.matches;
 for(const b of $('samples').children)b.setAttribute('aria-pressed',id===b.dataset.asset);
 const asset=FarmArt.assetFor(id);
 $('detail').textContent=asset.name+' · Ô Atlas '+asset.ref.cell+' · 256 × 256 px · '+FarmArt.separatedSprite(id).name;
 requestDraw();syncLivingFrame();
}
FarmArt.loaded.then(ready=>{
 if(!ready){$('detail').textContent='Không tải được Atlas.';return;}
 for(const id of ids){
  const button=document.createElement('button');
  button.textContent=FarmArt.assetFor(id).name;button.dataset.asset=id;
  button.onclick=()=>{selectSample(id);};$('samples').append(button);
 }
 for(const key of ['old','parts','split'])$(key).onclick=()=>{mode=key;update();};
 $('pins').onclick=()=>{pins=!pins;update();};
 $('play').onclick=()=>{state.livingMotion=!state.livingMotion;update();};
 $('zoom').onclick=()=>{zoom=zoom===1?1.25:zoom===1.25?1.5:1;update();};
 reduced.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);update();
});
function selectSample(assetId){id=assetId;update();}