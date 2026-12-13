const $=id=>document.getElementById(id);
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const state={livingMotion:!motionPreference.matches};
const environmentReducedMotion=()=>motionPreference.matches;
const environmentCompact=()=>innerWidth<700;
const canvas=$('view'),ctx=canvas.getContext('2d');
const renderer=Object.assign(Object.create(IsoRenderer.prototype),{ctx});
let kind='lettuce',mode='parts',zoom=1,pins=false;
let original,originalKey;
function drawSample(time){
 const season=$('season').selectedIndex,weather=$('weather').selectedIndex;
 const stage=$('growth').selectedIndex-1;
 const palette=SEASON_ART[season],art=BotanicalArt.profile(kind);
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle=palette.sky[0];ctx.fillRect(0,0,1200,640);
 renderer.poly([[30,445],[600,270],[1170,445],[600,627]],palette.grass[1],palette.grass[0]);
 ctx.imageSmoothingQuality='high';
 const scale=(mode==='split'?2:5.5)*zoom, wind=time?Math.sin(time/360)*[.6,.9,1.3][weather]:0;
 ctx.setTransform(scale,0,0,scale,600,480);
 if(mode==='atlas'){
  const separated=FarmArt.separatedSprite(art.assetId);
  if(separated){
   ctx.save();ctx.scale(.35,.35);
   FarmArt.paintParts(renderer,[separated.base,{...separated.moving,angle:wind*.016}],{wind});
   ctx.restore();
  }
 }else if(mode==='old'){
  const key=kind+':'+stage;
  if(originalKey!==key){
   originalKey=key;
   original??=document.createElement('canvas');original.width=original.height=192;
   const c=original.getContext('2d');c.scale(2,2);BotanicalArt.paint(c,kind,stage,'legacy');
  }
  ctx.drawImage(original,-48,-73,96,96);
 }else if(stage===-1){
  ctx.save();ctx.translate(-48,-73);BotanicalArt.paint(ctx,kind,stage);ctx.restore();
 }else if(mode==='split'){
  const {parts}=BotanicalArt.cropParts(kind,stage);
  for(let i=0;i<parts.length;i++){
   const x=(i-1.5)*91/zoom;
   FarmArt.paintParts(renderer,[{...parts[i],x,angle:i?wind*.025:0}],{wind});
   if(pins)renderer.ellipse(x,0,2,2,'#a93227');
  }
 }else{
  renderer.ellipse(0,2,16,3,'#42543c40');
  BotanicalArt.drawLayers(renderer,kind,stage,0,0,96,{season,weather},wind);
 }
 if(pins&&mode!=='split'){
  renderer.ellipse(0,0,1.5,1.5,'#a93227');
  if(stage>=0&&mode==='parts'){
   const p=BotanicalArt.cropParts(kind,stage).tree[2].children[0].pivot;
   ctx.beginPath();ctx.arc(p.x,p.y,1.4,0,Math.PI*2);ctx.strokeStyle='white';ctx.lineWidth=.6;ctx.stroke();
  }
 }
}
function requestDraw(){if(!document.hidden)drawSample(livingCanDraw()?performance.now():0);}
function update(){
 const atlas=FarmArt.assetFor('crop:'+kind);
 $('atlas').hidden=!atlas.separation;
 if(mode==='atlas'&&!atlas.separation)mode='parts';
 for(const key of ['old','atlas','parts','split'])$(key).setAttribute('aria-pressed',mode===key);
 $('pins').setAttribute('aria-pressed',pins);
 $('zoom').textContent=Math.round(zoom*100)+'%';
 $('play').textContent=motionPreference.matches?'Giảm chuyển động':state.livingMotion?'Tạm dừng':'Phát';
 $('play').disabled=motionPreference.matches;
 $('growth').disabled=mode==='atlas';
 for(const b of $('samples').children)b.setAttribute('aria-pressed',kind===b.dataset.crop);
 $('detail').textContent=mode==='atlas'?'Ảnh Atlas trưởng thành dùng để đối chiếu với phần tách 2.17.':mode==='split'?
  BotanicalArt.profile(kind).components.join(' · '):CROPS[kind].name;
 requestDraw();syncLivingFrame();
}
for(const key of BotanicalArt.layeredKinds){
 const b=document.createElement('button');b.textContent=CROPS[key].name;b.dataset.crop=key;
 b.onclick=()=>{kind=key;update();};$('samples').append(b);
}
for(const name of BotanicalArt.stages)$('growth').append(new Option(name));
$('growth').selectedIndex=4;
for(const key of ['old','atlas','parts','split'])$(key).onclick=()=>{mode=key;update();};
for(const key of ['growth','season','weather'])$(key).onchange=update;
$('pins').onclick=()=>{pins=!pins;update();};
$('play').onclick=()=>{state.livingMotion=!state.livingMotion;update();};
$('zoom').onclick=()=>{zoom=zoom===1?1.25:zoom===1.25?1.5:1;update();};
motionPreference.addEventListener('change',update);
document.addEventListener('visibilitychange',update);
FarmArt.loaded.then(update);