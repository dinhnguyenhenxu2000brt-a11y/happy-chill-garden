/* Optional walkthrough. Save only its step and the plot used for the lesson. */
const Newcomer=(()=>{
 const steps={
  welcome:['Hạt giống ở cạnh bản đồ. Chạm Bắt đầu để chọn giống.','#seedToggle'],
  seed:['Mở Hạt giống, chọn một giống rồi nhấn Chọn trồng.','#seedToggle, #seeds [data-seed="carrot"], #seedConfirm'],
  supply:['Kiểm tra số hạt đang có. Mua ở Cửa hàng hoặc tiếp tục để Game bổ sung đúng số hạt phổ thông cần gieo.','#seedToggle, #farmMenu'],
  select:['Chạm một ô đất sống đang trống để chọn. Dùng phím mũi tên và Enter trên máy tính.','#farm, #plotInspect'],
  plant:['Chạm lại ô để gieo giống đã xác nhận. Dùng Gieo hàng loạt để chọn nhiều ô hợp lệ trong ruộng.','#farm'],
  water:['Chạm cây với công cụ Tự động hoặc Tưới.','#farm, #tools [data-tool="water"]'],
  fertilize:['Có sẵn phân. Chọn Bón phân rồi chạm cây.','#farm, #tools [data-tool="fertilize"]'],
  growing:['Theo dõi cây trên ruộng. Khi hiện dấu chín, hãy thu hoạch.','#farm'],
  harvest:['Cây đã chín. Chạm để hái bằng Tự động hoặc Hái.','#farm, #tools [data-tool="harvest"]'],
  warehouse:['Chạm Kho trên ruộng hoặc mở Kho từ ☰ Tiện ích.','#farm, #farmMenu'],
  sell:['Bán nông sản để kiếm tiền mua hạt, chăm cây và mở rộng ruộng.','#warehouseList button:not([hidden]), #sell'],
  restore:['Từ cấp 6, chạm ô đất chết để xem cấp yêu cầu và phí cải tạo. Chọn Cải tạo khi đủ điều kiện.','#farm, #plotInspect'],
  buildings:['Chạm Kho để xem vật phẩm. Chạm Nhà để vào Nhà & Vườn từ cấp 10. Có thể mở cả hai qua Tiện ích.','#farm, #farmMenu'],
  goals:['Mở Nhiệm vụ hoặc Tiện ích → Thành tựu. Nhận thưởng khi tiến trình đạt mục tiêu.','#farmActions [data-feature="missions"], #farmMenu'],
  level:['Mỗi lượt hái cho 10 XP. Tiếp tục thu hoạch để lên cấp 2.','#level'],
  explore:['Bản đồ đã mở. Mở Bản đồ để khám phá địa phương.','#areaNav [data-area="map"]']
 };
 const current=()=>saveBlocked?null:state.guide;
 let highlighted=[];
 function step(next){current().step=next;}
 function selectPlot(index){
  const guide=current();
  if(guide?.paused||guide?.step!=='select'||plantPlotIssue(state,index,kind))return false;
  guide.plot=index;
  step('plant');sync();save();
  return true;
 }
 function farm(action,ids){
  const guide=current();
  if(!guide||guide.paused)return;
  if(action==='plant'&&guide.step==='plant'){
   guide.plot=ids[0];step('water');
  }else if(ids.includes(guide.plot)&&action==='water'&&guide.step==='water'){
   step(stock(state,'fertilizer')?'fertilize':'growing');
  }else if(ids.includes(guide.plot)&&action==='fertilize'&&['water','fertilize'].includes(guide.step)){
   step('growing');
  }else if(action==='harvest'&&ids.includes(guide.plot)&&['water','fertilize','growing'].includes(guide.step)){
   step('warehouse');
  }
 }
 function event(name,persist=true){
  const guide=current();
  if(!guide||guide.paused)return;
  const next={seed:'supply',warehouse:'sell',sell:'restore',explore:'done'};
  if(guide.step===name){step(next[name]);sync();if(persist)save();}
 }
 function sync(){
  const guide=current(),tile=state.tiles[guide?.plot];
  if(guide?.step==='level'&&FeatureUnlock.available('map',state))step('explore');
  let active=guide&&!guide.paused?guide.step:'';
  if(['water','fertilize','growing'].includes(active)&&progress(tile)>=1)active='harvest';
  else if(active==='water'&&tile?.watered)active=stock(state,'fertilizer')?'fertilize':'growing';
  else if(active==='fertilize'&&!stock(state,'fertilizer'))active='growing';
  const lesson=steps[active];
  $('guideLesson').hidden=!lesson;
  $('guideWarehouse').hidden=active!=='sell';
  $('guideSettings').disabled=saveBlocked;
  $('guideReplay').hidden=!guide||guide.step==='done';
  $('guideSettings').textContent=guide&&guide.step!=='done'?'Tiếp tục hướng dẫn':'Xem lại hướng dẫn';
  $('guideStart').hidden=active!=='welcome';
  $('guideShop').hidden=active!=='supply';
  $('guideNext').hidden=!['supply','restore','buildings','goals'].includes(active);
  const text=active==='supply'?lesson[0]+' Kho: '+stock(state,kind)+' hạt '+CROPS[kind].name+'.':lesson?.[0]||'';
  if($('guideText').textContent!==text){
   $('guideText').textContent=text;
   livingFeedback($('guideText'));
  }
  const targets=lesson?[...document.querySelectorAll(lesson[1])]:[];
  for(const node of highlighted)if(!targets.includes(node))node.classList.remove('guide-target');
  for(const node of targets)if(!highlighted.includes(node))node.classList.add('guide-target');
  highlighted=targets;
 }
 function init(){
  $('guideStart').onclick=()=>{step('seed');sync();save();};
  $('guideShop').onclick=()=>ExperienceUI.showFeature('shop',$('guideShop'));
  $('guideNext').onclick=()=>{
   const next={supply:'select',restore:'buildings',buildings:'goals',goals:'done'}[current()?.step];
   if(!next)return;
   step(next);sync();save();
   (next==='done'?$('farm'):$('guideText')).focus({preventScroll:true});
  };
  $('guidePause').onclick=()=>{const guide=current();if(!guide)return;guide.paused=true;sync();save();};
  function resume(restart){
   if(saveBlocked)return;
   if(restart||!current()||current().step==='done')state.guide={step:'welcome'};
   state.guide.paused=false;
   $('featureDrawer').close();
   ExperienceUI.switchArea('farm');
   sync();save();
   $('guideText').focus({preventScroll:true});
  }
  $('guideSettings').onclick=()=>resume(false);
  $('guideReplay').onclick=()=>resume(true);
 }
 return {init,sync,selectPlot,farm,event,valid:s=>(
  s.guide&&Object.hasOwn({...steps,done:true},s.guide.step)&&
  (s.guide.paused===undefined||typeof s.guide.paused==='boolean')&&
  (s.guide.plot===undefined||(Number.isInteger(s.guide.plot)&&s.guide.plot>=0&&s.guide.plot<s.tiles.length))
 )};
})();
