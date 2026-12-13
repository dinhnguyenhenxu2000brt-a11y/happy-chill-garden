const SOIL_ART={loam:['#d2a66e','#b68753','#936039'],clay:['#c89a86','#a87361','#825342'],sandy:['#edce92','#d6b67d','#ab8957'],rocky:['#b0b8ae','#88938d','#626f68'],red:['#d99167','#b65f42','#89442f'],saline:['#d7d9c8','#a7ae9c','#7b938a'],cultivated:['#c5a478','#98734f','#6e4e36'],alluvial:['#ab9675','#817259','#5c4c39']};
const SEASON_ART=SeasonalArt.themes;
class IsoRenderer{constructor(canvas,rows=5){this.rows=rows;this.canvas=canvas;this.ctx=canvas.getContext('2d');this.raster=this.displayScale(760,460);canvas.width=Math.round(760*this.raster);canvas.height=Math.round(460*this.raster);this.hits=[];this.zoom=1;this.ox=0;this.oy=0;this.ground=document.createElement("canvas");this.world=FarmArt.world;const width=this.world.right-this.world.left,height=this.world.bottom-this.world.top;
  // Keep the expanded terrain in one bounded bitmap. Interactive sprites still use the display raster.
  this.groundScale=Math.min(this.raster,Math.sqrt(3200000/(width*height)));
  this.ground.width=Math.floor(width*this.groundScale);this.ground.height=Math.floor(height*this.groundScale);this.groundReady=false;this.sprites=new Map();this.cropProgress=new Float64Array(SIZE*rows);this.buildHits();
 if(typeof FarmArt!=='undefined')FarmArt.loaded.then(ready=>{
   if(!ready)return;
   this.groundReady=false;
   if(typeof requestDraw==='function')requestDraw();
 });} buildHits(){for(let sum=0;sum<=SIZE+this.rows-2;sum++)for(let x=0;x<SIZE;x++){let y=sum-x;if(y<0||y>=this.rows)continue;let [a,b]=this.project(x,y);this.hits.push({a,b,index:y*SIZE+x})}} project(x,y){return this.rows===6?[500+(x-y)*59,149+(x+y)*30]:[470+(x-y)*67,160+(x+y)*34]} poly(points,color,stroke){let c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke()}} ellipse(x,y,rx,ry,color){let c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()} text(t,x,y,size=35){let c=this.ctx;c.font=`${size}px system-ui`;c.textAlign='center';c.fillText(t,x,y)}
 line(points,color,width=2){let c=this.ctx;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();c.lineWidth=1}
 tree(x,y,s=1){const palette=SEASON_ART[this.groundSeason??0];let c=this.ctx;c.save();c.translate(x,y);c.scale(s,s);this.ellipse(0,6,40,14,'#3357382a');this.poly([[-6,0],[6,0],[8,-41],[-5,-41]],'#8e6945');this.line([[-1,-36],[-13,-54]],'#a07d58',2);this.line([[1,-31],[14,-49]],'#a07d58',2);this.ellipse(-20,-43,24,19,palette.tree[0]);this.ellipse(16,-46,28,22,palette.tree[1]);this.ellipse(-4,-61,30,23,palette.tree[2]);this.ellipse(12,-67,17,11,palette.tree[3]);this.ellipse(-16,-66,15,10,palette.tree[3]);if(this.groundSeason===0||this.groundSeason===3)for(let i=0;i<10;i++)this.ellipse(-24+(i*11)%48,-39-(i*8)%28,3,2,palette.detail);c.restore()}
 house(x,y){let c=this.ctx;c.save();c.translate(x,y);this.ellipse(0,6,84,25,'#3453322c');this.poly([[-60,-47],[0,-18],[0,18],[-60,-11]],'#f6e7cf','#bc996b');this.poly([[0,-18],[62,-47],[62,-13],[0,18]],'#e5bf92','#bc996b');this.poly([[-70,-49],[-31,-100],[36,-70],[0,-18]],'#7aa1b9','#587e98');this.poly([[-31,-100],[38,-101],[71,-49],[36,-70]],'#9ec2d6','#587e98');for(let i=0;i<5;i++)this.line([[-57+i*9,-58-i*9],[12+i*8,-27-i*10]],'#688eaa',1.2);this.poly([[-25,1],[-25,-27],[-7,-18],[-7,10]],'#7b5d3f');this.poly([[17,-24],[36,-34],[36,-17],[17,-7]],'#d5edf3','#faf1da');this.line([[25,-29],[25,-11]],'#fff7d0',2);this.poly([[-46,-64],[-35,-81],[-35,-98],[-47,-92]],'#bf9775');this.line([[-48,-94],[-31,-101]],'#f0dcb8',4);this.line([[-18,-7],[55,-40]],'#d7b27a',2);SeasonalArt.roof(this);c.restore()}
 fence(x,y,n,dx,dy){for(let i=0;i<n;i++){let a=x+i*dx,b=y+i*dy;this.ellipse(a,b,5,2,'#476c3440');if(i<n-1){this.line([[a,b-20],[a+dx,b+dy-20]],'#b48851',5);this.line([[a,b-9],[a+dx,b+dy-9]],'#e2b87a',4)}this.line([[a,b],[a,b-26]],'#92683e',5);this.line([[a-1,b-3],[a-1,b-25]],'#e7bf83',2)}}
 flower(x,y){const season=this.groundSeason??0,p=SEASON_ART[season];if(season===3){this.ellipse(x,y,6,2.5,'#f8fbf5');this.line([[x-2,y],[x-1,y-6],[x+2,y-8]],'#78978a',1.2);return;}this.line([[x,y],[x,y-16]],'#4f8759',2);for(let i=0;i<6;i++){let a=i*Math.PI*2/6;this.ellipse(x+Math.cos(a)*4.5,y-17+Math.sin(a)*4.2,3,3,i%2?p.petal:season===2?'#f4c985':'#fff5dc')}this.ellipse(x,y-17,3,3,'#c58f50')}
 buildGround(){const main=this.ctx;this.ctx=this.ground.getContext('2d');let c=this.ctx;const palette=SEASON_ART[this.groundSeason??0];const {left,top,right,bottom}=this.world;
 const sx=this.ground.width/(right-left),sy=this.ground.height/(bottom-top);
 c.setTransform(sx,0,0,sy,-left*sx,-top*sy);c.clearRect(left,top,right-left,bottom-top);
 if(typeof FarmArt!=='undefined'&&FarmArt.ready){FarmArt.ground(this,palette,SOIL_ART);this.ctx=main;this.groundReady=true;return;}
 c.fillStyle=palette.grass[0];c.fillRect(left,top,right-left,bottom-top);
 const sky=c.createLinearGradient(0,0,0,250);sky.addColorStop(0,palette.sky[0]);sky.addColorStop(.5,palette.sky[1]);sky.addColorStop(1,palette.grass[0]);c.fillStyle=sky;c.fillRect(0,0,1000,260);const meadow=c.createLinearGradient(0,180,0,650);meadow.addColorStop(0,palette.grass[0]);meadow.addColorStop(1,palette.grass[1]);c.fillStyle=meadow;c.fillRect(0,190,1000,460);for(let i=0;i<280;i++){let x=(i*137+39)%1000,y=(i*83+20)%650;this.ellipse(x,y,2+i%3,1.2,i%3?palette.detail:'#f7f8d480')}this.ellipse(470,322,405,220,'#7ba16b2b');this.ellipse(150,502,210,90,'#79a68a1f');this.ellipse(846,472,180,80,'#739a7e20');SeasonalArt.ground(this,this.groundSeason??0);const leftWater=c.createLinearGradient(0,0,0,120);leftWater.addColorStop(0,palette.water[0]);leftWater.addColorStop(1,palette.water[1]);this.poly([[65,357],[156,405],[229,392],[187,438],[94,473],[39,438]],leftWater,'#71aebc');this.line([[92,378],[154,406],[212,396],[173,431],[96,462]],'#e4fbff',4);const rightWater=c.createLinearGradient(0,0,0,120);rightWater.addColorStop(0,palette.water[0]);rightWater.addColorStop(1,palette.water[1]);this.poly([[792,430],[905,377],[969,421],[934,507],[807,540],[742,496]],rightWater,'#6caebc');this.line([[815,429],[887,397],[939,430],[908,494],[808,521]],'#def8ff',4);this.line([[156,406],[179,436]],'#b88c60',7);this.line([[148,406],[170,436]],'#e4c08a',3);this.line([[840,419],[861,451]],'#b88c60',7);this.line([[831,419],[852,451]],'#e4c08a',3);this.poly([[470,108],[842,300],[470,520],[98,300]],'#d8c49f','#b59a6e');this.poly([[470,122],[818,300],[470,500],[122,300]],palette.path);this.poly([[470,136],[801,300],[470,485],[139,300]],'#ede4c7','#d7caa8');this.line([[139,300],[470,136],[801,300],[470,485],[139,300]],'#f7efdc',1.2);for(let i=0;i<5;i++){this.line([[211+i*72,194+i*37],[737-i*72,194+i*37]],'#e5d4b5',1.3)}this.house(650,184);this.fence(229,126,5,36,-18);this.fence(664,433,5,32,17);this.fence(138,390,4,31,16);this.tree(145,150,0.85);this.tree(210,119,.62);this.tree(875,170,.72);this.tree(132,452,.68);this.tree(802,428,.78);this.tree(185,507,.65);for(let i=0;i<8;i++)this.flower(676+i*13,493+(i%2)*9);for(let i=0;i<7;i++)this.flower(247+i*11,111+(i%2)*5);for(let i=0;i<6;i++)this.flower(708+i*11,163+(i%2)*5);this.poly([[585,144],[652,178],[585,210],[518,176]],'#d5ead7','#9ab696');this.poly([[602,153],[632,169],[602,184],[572,169]],'#f5f2d8','#ccb377');this.line([[298,158],[345,180],[378,167],[354,194]],'#caa67d',4);this.line([[592,444],[652,475],[707,449]],'#caa67d',4);for(const h of this.hits){let {a,b,index}=h;let p=[[a,b-30],[a+61,b],[a,b+30],[a-61,b]];this.poly([[a-61,b],[a,b+30],[a,b+39],[a-61,b+9]],'#98724b');this.poly([[a,b+30],[a+61,b],[a+61,b+9],[a,b+39]],'#7a5b3c');const colors=SOIL_ART[this.groundSoils?.[index]]||SOIL_ART.loam;const soil=c.createLinearGradient(a-50,b-25,a+40,b+30);soil.addColorStop(0,colors[0]);soil.addColorStop(.55,colors[1]);soil.addColorStop(1,colors[2]);this.poly(p,soil,'#8f6d48');for(let j=0;j<18;j++){let u=((j*37+index*11)%79)-39,v=((j*17+index*7)%37)-18;if(Math.abs(u)/61+Math.abs(v)/30<.83)this.ellipse(a+u,b+v,1.6,.9,j%2?'#fff1cd80':'#65432b32');}this.line([[a-56,b-1],[a,b-28],[a+56,b-1]],'#f9edd2',1.5);this.line([[a-56,b+7],[a,b+35],[a+56,b+7]],'#dbc197',1.3);for(let k=-1;k<=1;k++){let x=a+k*14,y=b+k*7;this.line([[x-28,y-14],[x+27,y+13]],'#a17853',2.8);this.line([[x-28,y-10],[x+27,y+17]],'#dec398',1.3);}if(index%5<4){this.line([[a+61,b],[a+116,b+28]],'#bfe3ec',5);this.line([[a+61,b+4],[a+116,b+32]],'#84c8d3',16);this.line([[a+66,b+5],[a+112,b+29]],'#ecfdff',2);}if(index<20){this.line([[a,b+30],[a,b+64]],'#d5bb96',4);}if(index%5===0){this.line([[a-61,b],[a-114,b+28]],'#d5bb96',4);}}this.ctx=main;this.groundReady=true}
 cropSprite(kind,stage){stage=BotanicalArt.spriteStage(kind,stage);const key=kind+':'+stage;if(this.sprites.has(key)){const sprite=this.sprites.get(key);this.sprites.delete(key);this.sprites.set(key,sprite);return sprite;}const sprite=BotanicalArt.sprite(kind,stage);this.sprites.set(key,sprite);if(this.sprites.size>96)this.sprites.delete(this.sprites.keys().next().value);return sprite;}
 displayScale(width,height){
  const budget=globalThis.navigator?.deviceMemory<=4?2400000:4800000;
  return Math.min(2.5,Math.max(1.5,globalThis.devicePixelRatio||1),Math.sqrt(budget/(width*height)));
 }
 resizeFrame(height,width=760){
  this.raster=this.displayScale(width,height);
  const w=Math.round(width*this.raster),h=Math.round(height*this.raster);
  if(this.canvas.width===w&&this.canvas.height===h)return false;
  this.canvas.width=w;this.canvas.height=h;
  return true;
 }
 get frameWidth(){return this.canvas.width/this.raster;}
 get frameHeight(){return this.canvas.height/this.raster;}
 get frameInsetX(){return (this.frameWidth-760)/2;}
 get frameInset(){return (this.frameHeight-460)/2;}
 viewRect(){
  const rect=this.canvas.getBoundingClientRect(),sx=rect.width/this.frameWidth,sy=rect.height/this.frameHeight;
  return {left:rect.left+this.frameInsetX*sx,top:rect.top+this.frameInset*sy,width:rect.width,height:460*sy};
 }
 worldToClient(x,y,rect=this.viewRect()){
  const {originX,originY}=this.world;
  return {x:rect.left+((x-originX)*this.zoom+this.ox)*rect.width/this.frameWidth,
   y:rect.top+((y-originY)*this.zoom+this.oy)*rect.height/460};
 }
 clientToCamera(x,y,rect=this.viewRect()){
  return {x:(x-rect.left)*this.frameWidth/rect.width,y:(y-rect.top)*460/rect.height};
 }
 clientToWorld(x,y,rect=this.viewRect()){
  const p=this.clientToCamera(x,y,rect);
  const {originX,originY}=this.world;
  return {x:(p.x-this.ox)/this.zoom+originX,
   y:(p.y-this.oy)/this.zoom+originY};
 }
 worldViewport(){
  const {originX,originY}=this.world;
  const left=originX-(this.ox+this.frameInsetX)/this.zoom,top=originY-(this.oy+this.frameInset)/this.zoom;
  return {left,top,right:left+this.frameWidth/this.zoom,bottom:top+this.frameHeight/this.zoom};
 }
 draw(state,now=Date.now()){let c=this.ctx;const scale=this.raster;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,this.frameWidth,this.frameHeight);const w=worldAt(now);const palette=SEASON_ART[w.season],extended=this.frameHeight>461||this.zoom<1;const bg=c.createLinearGradient(0,0,0,this.frameHeight);bg.addColorStop(0,extended?palette.grass[0]:palette.sky[0]);bg.addColorStop(.24,extended?palette.grass[1]:palette.sky[1]);bg.addColorStop(1,extended?palette.grass[0]:palette.grass[1]);c.fillStyle=bg;c.fillRect(0,0,this.frameWidth,this.frameHeight);c.setTransform(scale*this.zoom,0,0,scale*this.zoom,scale*(this.ox+this.frameInsetX-this.world.originX*this.zoom),scale*(this.oy-this.world.originY*this.zoom+this.frameInset));const homeTier=state.home?.level||1;const soilKey=(state.soilColors||[]).join(',');if(!this.groundReady||this.groundSeason!==w.season||this.groundSoilKey!==soilKey){this.groundSeason=w.season;this.groundSoilKey=soilKey;this.groundSoils=state.soilColors;this.buildGround();}const {left,top,right,bottom}=this.world;c.drawImage(this.ground,left,top,right-left,bottom-top);
 if(typeof drawLivingGround==='function')drawLivingGround(this,w,now);
 const viewport=this.worldViewport(),layers=state.visualLayers??FarmArt.scene(homeTier,state.activeDecor).layers;
 const motion=typeof livingCanDraw==='function'&&livingCanDraw();
 let resident=typeof livingResident==='function'?livingResident(now):null;
 if(resident&&(resident.x<viewport.left-70||resident.x>viewport.right+70||
  resident.y<viewport.top-8||resident.y>viewport.bottom+142))resident=null;
 let next=0;
 const tileVisible=(a,b)=>a+65>=viewport.left&&a-65<=viewport.right&&b+40>=viewport.top&&b-78<=viewport.bottom;
 // Merge stationary foot points with the actor and the original tile order.
 const paintThrough=depth=>{
  while(next<layers.length&&layers[next].depth<=depth){
   const object=layers[next++],bounds=object.bounds;
   if(resident&&resident.y<object.depth){FarmArt.resident(this,resident);resident=null;}
   if(bounds.right+12<viewport.left||bounds.left-12>viewport.right||
    bounds.bottom+10<viewport.top||bounds.top-10>viewport.bottom)continue;
   FarmArt.drawObject(this,object,w,now,motion);
  }
  if(resident&&resident.y<=depth){FarmArt.resident(this,resident);resident=null;}
 };
 for(const h of this.hits){let {a,b,index}=h,t=state.tiles[index];
 paintThrough(b);
 if(!tileVisible(a,b))continue;
 const dead=state.deadPlots?.[index];
 if(dead)FarmArt.deadSoil(c,a,b,dead.eligible);
 else if(state.restoredPlots?.[index])FarmArt.restoredSoil(this,a,b);
 if(t&&t.watered){this.poly([[a,b-24],[a+49,b],[a,b+24],[a-49,b]],'#2c4c4035')}if(t&&t.fertilized){for(let j=0;j<4;j++)this.ellipse(a-19+j*8,b+10-(j%2)*5,2,1.5,'#ecd9a5');}if(!t)continue;const q=this.cropProgress[index]=progress(t,now);
 const stage=BotanicalArt.stage(q<1&&FarmFeedback.isNew(t)?0:q);
 const art=BotanicalArt.profile(t.kind),size=stage<0?art.size:art.size*(.93+.07*q);
 if(stage>=0)this.ellipse(a,b+3,9+14*q,2.5+2*q,'#405c3835');
 if(art.components&&stage>=0){
  const phase=now*.0018+(a+b)*.071;
  const wind=motion&&this.zoom>=.9?(Math.sin(phase)*.73+Math.sin(phase*.63)*.27)*[.58,.86,1.3][w.weather]:0;
  if((wind||w.season!==1&&(t.kind==='apple'||t.kind==='bonsai'))&&BotanicalArt.drawLayers(this,t.kind,stage,a,b,size,w,wind||0))continue;
 }
 const sprite=this.cropSprite(t.kind,stage);
 if(art.components){c.drawImage(sprite,a-size/2,b-size*art.anchor,size,size);continue;}
 if(motion&&stage>=0){
  const phase=now*.002+index*2.39996;
  const amplitude=art.sway*(w.weather===0?.65:w.weather===1?1:1.55)*(stage===0?.5:1);
  const lean=(Math.sin(phase)*.74+Math.sin(phase*.57)*.26)*amplitude;
  c.save();c.transform(1,0,lean,1,a,b);
  c.drawImage(sprite,-size/2,-size*art.anchor,size,size);c.restore();
 }else c.drawImage(sprite,a-size/2,b-size*art.anchor,size,size);
 }
 paintThrough(Infinity);
 if(typeof drawLivingWorld==='function')drawLivingWorld(this,state,now);SeasonalArt.light(this,w,now);FarmArt.drawPlacement(this,state.decorPlan,w,now);for(const {a,b,index} of this.hits){if(!tileVisible(a,b))continue;const t=state.tiles[index];
 if(this.batchSelection){
  const chosen=this.batchSelection.has(index),unavailable=this.batchUnavailable?.has(index);
  if(chosen||unavailable){
   c.save();c.lineWidth=chosen?2.3:1.1;
   if(unavailable)c.setLineDash([3,4]);
   this.poly([[a,b-28],[a+56,b],[a,b+28],[a-56,b]],chosen&&!unavailable?'#82bd4920':'#00000000',unavailable?'#88564ac2':'#d5fa8c');
   c.restore();
  }
 }
 if(this.selected===index&&!state.decorMode){c.save();c.lineWidth=2.5;const points=[[a,b-28],[a+57,b],[a,b+28],[a-57,b]];this.poly(points,'#fff8df15','#554629');c.lineWidth=1.5;this.poly(points,'#00000000','#fff4ba');c.restore();}if(!t)continue;const q=this.cropProgress[index];if(q<1){
  const close=this.zoom>=1.3||this.selected===index;
  if(close||q>=.8){
   this.line([[a-15,b+14],[a+15,b+14]],'#334735bd',3);
   if(q>0)this.line([[a-15,b+14],[a-15+30*q,b+14]],q>=.8?'#f6d583':'#d8edac',1.6);
  }
  if(close){
   if(t.remaining!==undefined&&t.remaining<(CROPS[t.kind].regrow||1)){
    c.save();c.fillStyle='#fff8cf';this.text('↻',a-22,b+10,15);c.restore();
   }
   if(t.fertilized){
    this.poly([[a+28,b+1],[a+32,b+5],[a+28,b+9],[a+24,b+5]],'#f6dfa2','#695236');
   }
  }
  if(close||!t.watered){
   const x=a+(t.fertilized&&close?16:28);
   c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+9,b+11,x,b+11);c.quadraticCurveTo(x-8,b+11,x,b);
   c.fillStyle=t.watered?'#9fd8ef':'#493c32';c.strokeStyle=t.watered?'#286279':'#fff5cd';c.lineWidth=1;c.fill();c.stroke();
   if(!t.watered)this.line([[x,b+4],[x,b+7]],'#fff5cd',1.2);
  }
 }else{
 this.ellipse(a+29,b-9,7.2,7.2,'#f7ebcbe8');
 this.line([[a+25.5,b-9],[a+28,b-6.5],[a+32.5,b-12]],'#345d43',1.8);
 }}}
 hit(event){const {x,y}=this.clientToWorld(event.clientX,event.clientY);for(let j=this.hits.length-1;j>=0;j--){let t=this.hits[j];if(Math.abs(x-t.a)/61+Math.abs(y-t.b)/30<=1)return t.index}}}


