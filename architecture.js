// Architectural coordinates are in the native 256 px cell, before mirroring.
// Build one shared sheet. Every non-transparent source pixel belongs to one layer.
const ArchitectureArt=(()=>{
 const masks=[
  {id:'body',name:'Thân',pivot:[128,256]},
  {id:'roof',name:'Mái',pivot:[132,164],outline:[[0,1],[255,1],[255,130],[230,146],[132,176],[82,116],[1,173]]},
  {id:'door',name:'Cửa',pivot:[144,182],outline:[[144,182],[171,175],[171,232],[144,240]]},
  {id:'window',name:'Cửa sổ',pivot:[86,176],outline:[[86,176],[115,183],[115,210],[86,204]]}
 ];
 const profile={source:'farm-atlas.webp',cell:[0,0,256,256],anchor:[128,256],layers:masks,light:[185,185],seasonal:true};
 let sheet;
 function prepare(image){
  if(sheet)return;
  const target=document.createElement('canvas');
  target.width=1024;target.height=256;
  const c=target.getContext('2d');
  const mask=c.createImageData(1024,256);
  const shapes=masks.map(({outline})=>{
   const p=new Path2D();
   if(outline){for(const [x,y] of outline)p.lineTo(x,y);p.closePath();}
   return p;
  });
  for(let y=1;y<255;y++)for(let x=1;x<255;x++){
   const layer=shapes.findIndex(p=>c.isPointInPath(p,x+.5,y+.5));
   mask.data[4*(y*1024+Math.max(0,layer)*256+x)+3]=255;
  }
  c.putImageData(mask,0,0);
  c.globalCompositeOperation='source-in';
  // Clip each pass to its cell to preserve the other masks.
  for(let i=0;i<4;i++){
   c.save();c.beginPath();c.rect(256*i,0,256,256);c.clip();
   c.drawImage(image,0,0,256,256,256*i,0,256,256);c.restore();
  }
  sheet=target;
 }
 function layer(r,index){
  r.ctx.drawImage(sheet,index*256,0,256,256,0,0,256,256);
 }
 const polygon=(r,i,color)=>r.poly(masks[i].outline,color);
 function timber(r,x,y){
  r.poly([[x,y],[x+24,y-6],[x+24,y+14],[x,y+20]],'#ad703d','#66462d');
  r.poly([[x,y],[x-10,y-5],[x+13,y-11],[x+24,y-6]],'#efbd78','#785333');
  r.poly([[x,y],[x-10,y-5],[x-10,y+14],[x,y+20]],'#805335','#64422b');
  r.line([[x+2,y+2],[x+22,y+12]],'#edbf80',2);
  r.line([[x+22,y-4],[x+2,y+17]],'#d69b60',2);
 }
 function warehouse(r,open){
  r.poly([[135,179],[178,168],[178,233],[135,246]],'#47362b','#dfac6d');
  for(const side of [-1,1]){
   const x=156+side*open*13;
   const y=179-side*open*3;
   const panel=[[x,y],[x+side*21,y-side*6],[x+side*21,y+57-side*6],[x,y+57]];
   r.poly(panel,'#98613a','#583622');
   for(let j=1;j<=3;j++)r.line([[x+side*j*5,y-side*j*1.4],[x+side*j*5,y+55-side*j*1.4]],'#78492e',1.5);
   r.line([[x+side*18,y+3-side*5],[x+side*2,y+30],[x+side*18,y+52-side*5]],'#f2c488',3);
  }
  r.poly([[126,169],[184,153],[184,168],[126,184]],'#446153','#dec08a');
  for(let i=0;i<3;i++)r.line([[145+i*8,174-i*2],[151+i*8,166-i*2]],'#ffe8a0',2);
  timber(r,64,200);timber(r,86,210);timber(r,77,186);
 }
 function roof(r,s){
  layer(r,1);
  const snow=s.season===3&&s.weather===2;
  const tone=s.weather===2?'#7799af36':['#ffe6af10','#ffe99520','#eb914824','#cddff628'][s.season];
  const c=r.ctx;c.save();
  c.beginPath();c.moveTo(85,108);c.lineTo(196,79);c.lineTo(240,136);c.lineTo(133,167);c.closePath();c.clip();
  c.fillStyle=tone;c.fillRect(80,74,170,100);
  for(let i=0;i<9;i++){
   const x=88+i*13,y=109-i*3.35;
   r.line([[x,y],[x+45,y+56]],snow?'#edf7fcbe':'#ffefd42b',snow?8:1.6);
  }
  c.restore();
  if(snow)r.line([[82,105],[193,76],[203,82]],'#f4f8ff',5);
  if(SeasonalArt.morningMist?.(s))r.ellipse(160,126,37,7,'#edf4ff21');
  if(s.weather===2&&!snow&&s.time){
   const t=(s.time%850)/850;
   r.ellipse(228,146+t*13,1.2,2.4,'#cdf4fcbd');
  }
 }
 function hinged(r,s){
  const c=r.ctx,open=s.open;
  if(s.storage||open>0)polygon(r,2,s.night?'#ffd98c':'#382f29');
  if(s.storage)return;
  const [x,y]=masks[2].pivot;
  c.save();c.translate(x,y);
  c.transform(1-open*.85,-open*.45,0,1,0,0);
  c.translate(-x,-y);layer(r,2);c.restore();
 }
 function shutter(r,s){
  const c=r.ctx;
  if(s.night)polygon(r,3,'#ffe4a4');
  c.save();c.globalAlpha*=s.night?.25:1;
  layer(r,3);c.restore();
  if(s.night){
   r.line([[100,180],[100,207]],'#6e4733',2);
   r.line([[86,190],[115,197]],'#6e4733',2);
  }
  const width=5+8*s.open+(s.time?Math.sin(s.time*.002)*(s.weather===2?2:1):0);
  r.poly([[86,176],[86-width,176-width*.45],[86-width,204-width*.45],[86,204]],'#97633d','#65462e');
 }
 const assembly=[
  {paint:r=>layer(r,0)},{paint:roof},{paint:hinged},{paint:shutter},
  {visible:s=>s.storage,paint:(r,s)=>warehouse(r,s.open)},
  {paint:(r,s)=>{
   const [x,y]=profile.light;
   r.line([[x,y-8],[x,y+3]],'#53361e',2);
   r.poly([[x-4,y],[x+4,y],[x+3,y+10],[x-3,y+10]],s.night?'#ffe99f':'#c68b46','#693e22');
   if(s.night){
    r.ctx.globalAlpha*=.9+.09*Math.cos(s.time*.003);
    FarmArt.lampGlow(r,x,y+5);
   }
  }}
 ];
 // Composite at native resolution before scaling so complementary masks share a pixel grid.
 const buffers=new Map();
 function surface(id){
  if(!buffers.has(id)){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=256;
   buffers.set(id,{canvas,ctx:canvas.getContext('2d')});
  }
  return buffers.get(id);
 }
 let lastEntry;
 function enter(id){lastEntry={id,at:null};}
 function draw(r,o,w,now,motion){
  if(!sheet)return false;
  const c=r.ctx,k=o.size/256;
  if(lastEntry?.id===o.id&&motion&&lastEntry.at===null)lastEntry.at=now;
  const age=lastEntry?.id===o.id?now-lastEntry.at:Infinity;
  const open=o.previewOpen??(motion&&age>=0&&age<1700?Math.sin(Math.PI*age/1700):0);
  c.save();c.translate(o.x,o.y);c.scale(o.flip?-k:k,k);c.translate(-profile.anchor[0],-profile.anchor[1]);
  const target=surface(o.assetId);
  const night=w.night||['night','dusk'].includes(SeasonalArt.phase(w.hour));
  const key=[w.hour,w.season,w.weather,night,open,motion?now:0].join('/');
  if(target.key!==key){
   target.ctx.clearRect(0,0,256,256);
   const local=Object.create(r);local.ctx=target.ctx;
   FarmArt.paintParts(local,assembly,{...w,night,time:motion?now:0,open,storage:o.assetId==='warehouse'});
   target.key=key;
  }
  c.imageSmoothingQuality='high';
  c.drawImage(target.canvas,0,0);
  c.restore();return true;
 }
 return {prepare,profile,layer,draw,enter,get ready(){return !!sheet;}};
})();