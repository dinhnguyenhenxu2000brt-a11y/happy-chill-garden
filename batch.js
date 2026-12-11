// Batch operations only affect the currently selected field; one save per batch.
function batchAct(action,now=Date.now()){if(saveBlocked)return 0;let count=0;for(let i=field*25;i<field*25+25;i++){const t=state.tiles[i];if(!t)continue;const q=progress(t,now);if(action==='water'&&!t.watered&&q<1||action==='harvest'&&q>=1){act(state,i,action,kind,now);count++;}}if(count)update();$('message').textContent=count?(action==='water'?'Đã tưới ':'Đã thu hoạch ')+count+' ô.':'Không có ô phù hợp.';return count;}
function initBatch(){$('batchWater').onclick=()=>batchAct('water');$('batchHarvest').onclick=()=>batchAct('harvest');BatchPlant.init();}

const BatchPlant=(()=>{
 const selected=new Set();
 let selectionField=-1,busy=false;
 const active=()=>tool==='batch';
 function currentIds(){return [...selected].map(i=>field*25+i);}
 function open(){
  if(saveBlocked||!FeatureUnlock.available('batchPlant',state))return;
  tool='batch';FarmCamera.farmMode();controls();
 }
 function toggle(i){
  if(!active()||!fieldPlantLimit(state)||saveBlocked)return;
  if(selectionField!==field){selected.clear();selectionField=field;}
  if(selected.delete(i)){$('message').textContent='Bỏ chọn ô '+(i+1)+'.';}
  else{
   const issue=plantPlotIssue(state,field*25+i,kind);
   if(issue){$('message').textContent=issue;return;}
   selected.add(i);
  }
  sync();requestDraw();
 }
 function choose(count){
  selectionField=field;selected.clear();
  for(let i=0;i<25&&selected.size<count;i++){
   if(!plantPlotIssue(state,field*25+i,kind))selected.add(i);
  }
  $('batchQuick').open=false;$('batchQuick').querySelector('summary').focus({preventScroll:true});
  sync();requestDraw();
 }
 function sync(){
  const enabled=active()&&fieldPlantLimit(state)>0;
  const panel=$('batchPlantControls');
  panel.hidden=!enabled;
  $('farmArea').dataset.batch=String(enabled);
  if(selectionField!==field){selected.clear();selectionField=field;}
  if(!enabled){
   selected.clear();
   $('batchQuick').open=false;
   renderer.batchSelection=null;renderer.batchUnavailable=null;
   return;
  }
  const limit=fieldPlantLimit(state),quote=plantBatchQuote(state,kind,currentIds(),limit);
  renderer.batchSelection=selected;
  renderer.batchUnavailable=new Set(Array.from({length:25},(_,i)=>i).filter(i=>plantPlotIssue(state,field*25+i,kind)));
  const eligible=[...selected].filter(i=>!renderer.batchUnavailable.has(i));
  const resources=eligible.length===selected.size?quote:plantBatchQuote(state,kind,eligible.map(i=>field*25+i),limit);
  $('batchCosts').textContent=CROPS[kind].name+' · '+eligible.length+'/'+selected.size+' ô hợp lệ · Kho '+resources.available+' · Bổ sung '+resources.needed+' · '+money(resources.cost);
  let hint=quote.issue;
  if(selected.size>limit){
   const next=TECH_TIERS.find(t=>t.limit>=selected.size);
   hint='Giới hạn '+limit+' ô/lượt. Cần '+next.name+' (cấp người chơi '+next.level+').';
  }
  $('batchIssue').textContent=hint||'Tối đa '+limit+' ô/lượt.';
  $('batchSow').disabled=saveBlocked||busy||!!quote.issue;
 }
 function run(){
  if(!active()||saveBlocked||busy||selectionField!==field)return;
  const limit=fieldPlantLimit(state),ids=currentIds(),crop=kind,originalState=state,originalField=field;
  const quote=plantBatchQuote(state,crop,ids,limit);
  if(quote.issue){sync();return;}
  busy=true;
  try{
   if(!confirm('Gieo '+CROPS[crop].name+' · '+ids.length+' ô, dùng '+quote.seeds+' hạt trong kho và '+money(quote.cost)+'?'))return;
   if(state!==originalState||field!==originalField||kind!==crop||!active()||saveBlocked)return;
   const check=plantBatchQuote(state,crop,ids,fieldPlantLimit(state));
   if(check.issue||check.seeds!==quote.seeds||check.cost!==quote.cost){$('message').textContent=check.issue||'Chi phí đã thay đổi. Hãy kiểm tra lại.';return;}
   const n=executePlantBatch(state,crop,ids,fieldPlantLimit(state));
   if(n){selected.clear();$('message').textContent='Đã gieo '+CROPS[crop].name+' trên '+n+' ô.';update();}
  }finally{busy=false;sync();}
 }
 function init(){
  $('batchQuick').addEventListener('click',event=>{
   const button=event.target.closest('[data-count]');
   if(button&&active()&&!saveBlocked)choose(Number(button.dataset.count));
  });
  $('batchSow').onclick=run;
  $('batchExit').onclick=()=>{tool='smart';controls();requestDraw();};
 }
 return {open,toggle,sync,init};
})();
