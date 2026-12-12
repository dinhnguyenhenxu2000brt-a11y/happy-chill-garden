// Camera only: no changes to game state or save format.
const FarmCamera=(()=>{
 const canvas=$('farm'), points=new Map();let dragged=false,origin=null,mapMode=false;const extra=new Set();const mode=$('mapMode');function syncMode(){canvas.classList.toggle("map-mode",canExplore()||renderer.zoom!==1);mode.setAttribute("aria-pressed",String(mapMode));mode.classList.toggle("active",mapMode);mode.textContent=mapMode?"✓ Kéo bản đồ":"🖐 Kéo bản đồ";}mode.onclick=()=>{mapMode=!mapMode;cancelGesture();clamp();};
 function redraw(){requestDraw();}
 function landscapeLimits(min,max,origin,inset,size,zoom){
  const start=(origin-min)*zoom-inset,end=size-(max-origin)*zoom-inset;
  if(end<=start)return [end,start];
  // Center the full world on this axis when the viewport is larger than the map.
  const rest=(start+end)/2;
  return [rest,rest];
 }
 function overviewZoom(){
  const {left,top,right,bottom}=renderer.world;
  return Math.min(1,renderer.frameWidth/(right-left),renderer.frameHeight/(bottom-top));
 }
 const canExplore=()=>mapMode||GardenDecoration.active();
 const minZoom=()=>canExplore()?overviewZoom():Math.min(renderer.zoom,1);
 function clamp(){
  syncMode();
  const z=renderer.zoom;
  const {left,top,right,bottom,originX,originY}=renderer.world;
  const [minX,maxX]=landscapeLimits(left,right,originX,renderer.frameInsetX,renderer.frameWidth,z);
  const [minY,maxY]=landscapeLimits(top,bottom,originY,renderer.frameInset,renderer.frameHeight,z);
  renderer.ox=Math.max(minX,Math.min(maxX,renderer.ox));
  renderer.oy=Math.max(minY,Math.min(maxY,renderer.oy));
  $('zoomReset').textContent=Math.round(z*100)+'%';
  $('zoomOut').disabled=z<=minZoom()+1e-8;
  $('zoomIn').disabled=z>=2.5;
  redraw();
 }
 function pos(e){const r=renderer.viewRect();return {x:(e.clientX-r.left)*renderer.frameWidth/r.width,y:(e.clientY-r.top)*460/r.height,cx:e.clientX,cy:e.clientY};}
 function zoomTo(z,x,y,nx=x,ny=y){z=Math.max(minZoom(),Math.min(2.5,z));const ratio=z/renderer.zoom;renderer.ox=nx-(x-renderer.ox)*ratio;renderer.oy=ny-(y-renderer.oy)*ratio;renderer.zoom=z;clamp();}
 function pair(){const a=Array.from(points.values());return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].cx-a[1].cx,a[0].cy-a[1].cy)};}
 canvas.addEventListener('pointerdown',e=>{if((e.pointerType==='mouse'&&e.button!==0)||points.has(e.pointerId))return;if(points.size>=2||extra.size){extra.add(e.pointerId);dragged=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}return;}if(!points.size){dragged=false;buildingTap=false;origin=pos(e);}else dragged=true;points.set(e.pointerId,pos(e));try{canvas.setPointerCapture(e.pointerId)}catch(_){} });
 canvas.addEventListener('pointermove',e=>{if(extra.size||!points.has(e.pointerId))return;const next=pos(e),old=points.get(e.pointerId);if(points.size>=2){const before=pair();points.set(e.pointerId,next);const after=pair();dragged=true;if(before.d>=12&&after.d>=12)zoomTo(renderer.zoom*after.d/before.d,before.x,before.y,after.x,after.y);}else{points.set(e.pointerId,next);if(!dragged&&Math.hypot(next.cx-origin.cx,next.cy-origin.cy)>8){dragged=true;renderer.ox+=next.x-origin.x;renderer.oy+=next.y-origin.y;clamp();}else if(dragged){renderer.ox+=next.x-old.x;renderer.oy+=next.y-old.y;clamp();}}});
 // Touch taps already run on pointerup. Suppress the synthetic click on the newly opened panel.
 let buildingTap=false;
 canvas.addEventListener('touchend',e=>{
  if(buildingTap&&e.cancelable)e.preventDefault();
  buildingTap=false;
 },{passive:false});
 function activate(i){
  if(GardenDecoration.active())return;
  if(mapMode){$('message').textContent='Đang kéo bản đồ. Chọn hạt hoặc công cụ để canh tác.';return;}
  tap(i);
 }
 function finish(e,cancel){if(extra.delete(e.pointerId)){dragged=true;return;}if(!points.has(e.pointerId))return;const single=points.size===1;points.delete(e.pointerId);if(cancel)dragged=true;if(single&&!extra.size&&origin&&!dragged&&!cancel&&Math.hypot(e.clientX-origin.cx,e.clientY-origin.cy)<=8){const r=canvas.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){if(GardenDecoration.active()){
   buildingTap=e.pointerType==='touch';
   GardenDecoration.tap(e);
  }else{
   const i=renderer.hit(e);if(i!==undefined){
    if(renderer.hit({clientX:origin.cx,clientY:origin.cy})===i)activate(i);
   }
   else if(!mapMode){
    const key=FarmBuildings.hit(e);
    if(key&&FarmBuildings.hit({clientX:origin.cx,clientY:origin.cy})===key){
     buildingTap=e.pointerType==='touch';
     FarmBuildings.open(key);
    }
   }}}}if(!points.size)origin=null;}
 canvas.addEventListener('pointerup',e=>finish(e,false));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));window.addEventListener('blur',cancelGesture);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();});
 function cancelGesture(){points.clear();extra.clear();origin=null;dragged=true;buildingTap=false;}
 canvas.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||event.deltaY===0)return;
  event.preventDefault();
  if(points.size)dragged=true;
  const {x,y}=pos(event);
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?120:1);
  zoomTo(renderer.zoom*Math.exp(-Math.max(-200,Math.min(200,delta))*.0025),x,y);
 },{passive:false});
 const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 canvas.addEventListener('keydown',event=>{
  if(GardenDecoration.key(event)){event.preventDefault();return;}
  const cursor=renderer.selected,step=arrows[event.key];
  if(step){
   event.preventDefault();
   if(event.shiftKey){
    renderer.ox-=step[0]*40;renderer.oy-=step[1]*40;clamp();
   }else{
    const limit=(n,max)=>Math.max(0,Math.min(max,n));
    renderer.selected=Number.isInteger(cursor)?limit(cursor%5+step[0],4)+5*limit(Math.floor(cursor/5)+step[1],renderer.rows-1):0;
    ExperienceUI.plot();CropCatalog.seed();requestDraw();
   }
  }else if(event.key==='Enter'||event.key===' '){
   event.preventDefault();
   if(Number.isInteger(cursor)&&!event.repeat)activate(cursor);
  }else if(event.key==='+'||event.key==='='||event.key==='-'){
   event.preventDefault();zoomTo(renderer.zoom+(event.key==='-'?-.25:.25),380,230);
  }else if(event.key==='0'){
   event.preventDefault();$('zoomReset').click();
  }
 });
 const centerZoom=delta=>zoomTo(renderer.zoom+delta,380,230);
 $('zoomIn').onclick=()=>centerZoom(.25);
 $('zoomOut').onclick=()=>centerZoom(-.25);
 $('zoomReset').onclick=()=>{
  cancelGesture();mapMode=false;
  renderer.zoom=1;renderer.ox=0;renderer.oy=0;clamp();
 };
 let lastOverview=overviewZoom();
 function viewportChanged(){
  cancelGesture();
  const nextOverview=overviewZoom();
  if(canExplore()&&Math.abs(renderer.zoom-lastOverview)<1e-8)renderer.zoom=nextOverview;
  else if(canExplore()&&renderer.zoom<nextOverview)renderer.zoom=nextOverview;
  lastOverview=nextOverview;
  clamp();
 }
 clamp();
 return {viewportChanged,focusWorld(x,y){
  cancelGesture();
  const {originX,originY}=renderer.world;
  renderer.ox=380-(x-originX)*renderer.zoom;renderer.oy=230-(y-originY)*renderer.zoom;
  clamp();
 },farmMode(){mapMode=false;if(points.size)dragged=true;syncMode();}};
})();
