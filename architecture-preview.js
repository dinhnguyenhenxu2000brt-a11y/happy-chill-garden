const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={livingMotion:!reduced.matches};
const environmentReducedMotion=()=>reduced.matches;
const environmentCompact=()=>innerWidth<700;
const canvas=$('view'),ctx=canvas.getContext('2d');
const renderer=Object.assign(Object.create(IsoRenderer.prototype),{ctx,groundSeason:1});
let mode='parts',night=false,rain=false,opened=false,zoom=1;
const demo=HomeCore.fresh();
demo.inside=['bookcase','lamp','plant','sofa','table',null,null,'chair','bed'];
function requestDraw(){
 if(document.hidden||canvas.hidden||!FarmArt.ready)return;
 const id=$('site').value,tier=$('tier').selectedIndex+1;
 const motion=livingCanDraw(),t=motion?performance.now():0;
 const w={night,season:$('season').selectedIndex,weather:rain?2:0,hour:night?21:11};
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle=night?'#425664':['#c7dbb0','#b8ce9e','#e6c79b','#dbe6ed'][w.season];
 ctx.fillRect(0,0,1200,740);
 if(mode==='split'){
  ArchitectureArt.profile.layers.forEach((part,i)=>{
   ctx.save();ctx.translate(300+i%2*600,144+Math.floor(i/2)*366);
   ctx.scale(zoom*.92,zoom*.92);
   ctx.translate(-128,-151);ArchitectureArt.layer(renderer,i);
   renderer.ellipse(...part.pivot,4,4,'#c55234');ctx.restore();
   renderer.text(part.name,300+i%2*600,338+Math.floor(i/2)*366,34);
  });
  return;
 }
 const building=FarmArt.scene(tier).buildings.find(o=>o.id===id);
 const k=zoom*2.95;
 ctx.setTransform(k,0,0,k,600,370+67*k);
 const o={...building,x:0,y:0,footX:0,depth:0,previewOpen:opened?1:motion?(1-Math.cos(t*.002))*.5:0};
 if(mode==='old')FarmArt.stamp(ctx,id,0,0,o.size,o.flip);
 else FarmArt.drawObject(renderer,o,w,t,motion);
}
function update(){
 const id=$('site').value,svg=id==='room'||id==='valley';
 canvas.hidden=svg;$('room').hidden=!svg;$('tools').hidden=svg;
 $('tier').hidden=id!=='home';$('season').hidden=$('rain').hidden=svg;
 $('night').textContent=night?'Ban đêm':'Ban ngày';
 $('rain').textContent=rain?($('season').selectedIndex===3?'Tuyết':'Mưa'):'Trời quang';
 $('room').classList.toggle('night',night);
 if(svg)$('room').innerHTML=id==='room'?HomeArt.room(demo,'inside',null):
  '<svg viewBox="0 0 320 165">'+sceneHouse(82,110,1.15,'#799998')+sceneHouse(230,107,1.15,'#bf7658',true)+'</svg>';

 livingVisible=!svg&&mode==='parts';
 for(const m of ['old','parts','split'])$(m).setAttribute('aria-pressed',mode===m);
 $('play').disabled=reduced.matches;
 $('play').textContent=state.livingMotion&&!reduced.matches?'Tạm dừng':'Chạy';
 $('door').textContent=opened?'Đóng cửa':'Mở cửa';
 $('door').hidden=$('play').hidden=mode!=='parts';
 $('zoom').textContent=Math.round(zoom*100)+'%';
 $('detail').textContent=svg?(id==='room'?'Phòng mẫu · Đồ nội thất xếp theo điểm chân':'Nhà dân và quầy giao dịch · Mẫu địa điểm'):
  mode==='split'?'Bốn lớp từ cùng ô Atlas trước khi lật. Chấm đỏ đánh dấu điểm neo.':
  mode==='old'?'Ô Atlas gốc 256 × 256 px, chưa thêm chi tiết.':'Cửa, cánh chớp và đèn hoạt động riêng. Chọn Tách lớp để xem nguồn ảnh.';
 requestDraw();syncLivingFrame();
}
FarmArt.loaded.then(ok=>{
 if(!ok||!ArchitectureArt.ready){$('detail').textContent='Không tải được lớp kiến trúc.';return;}
 for(const id of ['tier','site','season'])$(id).onchange=update;
 for(const id of ['old','parts','split'])$(id).onclick=()=>{mode=id;update();};
 $('door').onclick=()=>{opened=!opened;state.livingMotion=false;update();};
 $('play').onclick=()=>{opened=false;state.livingMotion=!state.livingMotion;update();};
 $('zoom').onclick=()=>{zoom=zoom>=1.5?1:zoom+.25;update();};
 $('night').onclick=()=>{night=!night;update();};
 $('rain').onclick=()=>{rain=!rain;update();};
 reduced.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);update();
});
