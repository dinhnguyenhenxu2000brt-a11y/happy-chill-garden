// A batch uses the same field selection and confirmation for every farm action.
const BatchFarm=(()=>{
 const names={plant:'Gieo',water:'Tưới',fertilize:'Bón phân',harvest:'Thu hoạch',compost:'Bồi dưỡng đất'};
 const selected=new Set();
 let selectionField=-1,selectionState,busy=false,action='plant';
 const active=()=>tool==='batch';
 const plantQuote=(job,crop,selection,now)=>farmBatchQuote(state,job,crop,selection,fieldBatchLimit(state,job),now);
 const ids=()=>[...selected].sort((a,b)=>a-b).map(i=>field*farmSlots(state)+i);
 const issue=(i,now)=>farmActionIssue(state,action,kind,field*farmSlots(state)+i,now);
 const unlockedAction=key=>['plant','water','harvest'].includes(key)||fieldCareLimit(state)>0;

 function open(next){
  if(typeof next!=='string')next=action;
  if(saveBlocked||!unlockedAction(next))return;
  GardenDecoration.exit();
  const starting=!active()||action!==next;
  action=next;$('batchAction').value=action;
  if(selectionField!==field||selectionState!==state){
   selected.clear();selectionField=field;selectionState=state;
  }
  const now=Date.now();
  for(const index of selected)if(issue(index,now))selected.delete(index);
  if(starting&&!selected.size&&action==='plant'&&Number.isInteger(renderer.selected)&&!issue(renderer.selected,now))selected.add(renderer.selected);
  tool='batch';FarmCamera.farmMode();PlotDetails.close();controls();requestDraw();
 }
 function toggle(i){
  if(!active()||!fieldBatchLimit(state,action)||saveBlocked)return;
  if(selectionField!==field||selectionState!==state){selected.clear();selectionField=field;selectionState=state;}
  if(!selected.delete(i)){
   const reason=issue(i,Date.now());
   if(reason){FarmFeedback.message(reason,'blocked');requestDraw();return;}
   selected.add(i);
  }
  sync();requestDraw();
 }
 function choose(count,axis){
  const local=renderer.selected;
  if(axis&&!Number.isInteger(local)){FarmFeedback.message('Chọn một ô làm mốc cho hàng hoặc cột.','blocked');return;}
  selectionField=field;selectionState=state;selected.clear();
  const now=Date.now();
  for(let i=0;i<farmSlots(state)&&selected.size<count;i++){
   if(axis==='row'&&Math.floor(i/5)!==Math.floor(local/5)||axis==='col'&&i%5!==local%5)continue;
   if(!issue(i,now))selected.add(i);
  }
  $('batchQuick').open=false;$('batchQuick').querySelector('summary').focus({preventScroll:true});
  sync();requestDraw();
 }
 function clear(){
  selected.clear();$('batchQuick').open=false;sync();requestDraw();
 }
 function sync(now=Date.now()){
  const enabled=active()&&unlockedAction(action)&&fieldBatchLimit(state,action)>0;
  $('batchPlantControls').hidden=!enabled;
  $('farmArea').dataset.batch=String(enabled);
  if(selectionField!==field||selectionState!==state){selected.clear();selectionField=field;selectionState=state;}
  if(!enabled){
   $('batchQuick').open=false;
   renderer.batchSelection=null;renderer.batchUnavailable=null;
   return;
  }
  for(const option of $('batchAction').options){
   const locked=!unlockedAction(option.value);
   if(option.hidden!==locked)option.hidden=option.disabled=locked;
  }
  for(const button of $('batchQuick').querySelectorAll('[data-job]'))button.hidden=!unlockedAction(button.dataset.job);
  const limit=fieldBatchLimit(state,action),quote=plantQuote(action,kind,ids(),now);
  renderer.batchSelection=selected;
  renderer.batchUnavailable=new Set(Array.from({length:farmSlots(state)},(_,i)=>i).filter(i=>issue(i,now)));
  const resource=action==='plant'?CROPS[kind].name+' · Kho '+quote.available+' hạt · Bổ sung '+quote.needed
   :action==='fertilize'?quote.fertilizer+' phân · Kho '+stock(state,'fertilizer')
   :action==='water'?'Tưới tay':names[action];
  const executable=quote.issue?0:quote.ids.length;
  const costs=selected.size+' ô chọn · '+executable+' ô xử lý · '+resource+
   ' · Chi '+money(quote.cost)+' · '+(quote.issue?'Số dư '+money(state.coins):'Còn '+money(state.coins-quote.cost));
  if($('batchCosts').textContent!==costs)$('batchCosts').textContent=costs;
  const reasons=[...new Set(quote.skipped.map(item=>item.reason))];
  const note=[quote.issue||(action==='plant'?'Có thể gieo mọi ô hợp lệ trong ruộng hiện tại.':'Tối đa '+limit+' ô/lượt.'),...reasons.filter(reason=>reason!==quote.issue&&
   reason!=='Giới hạn '+limit+' ô/lượt.'),...(quote.skipped.length?[quote.skipped.length+' ô chờ hoặc bỏ qua.']:[])].join(' ');
  if($('batchIssue').textContent!==note)$('batchIssue').textContent=note;
  const submit=action==='plant'?'Gieo '+executable+' ô':names[action]+' '+quote.ids.length+' ô';
  if($('batchSow').textContent!==submit)$('batchSow').textContent=submit;
  $('batchSow').disabled=saveBlocked||busy||!!quote.issue;
 }
 function run(){
  if(!active()||saveBlocked||busy||selectionField!==field||!unlockedAction(action))return;
  const before=state,currentField=field,job=action,crop=kind,selection=ids();
  const quote=plantQuote(job,crop,selection,Date.now());
  if(quote.issue){sync();return;}
  busy=true;
  try{
   if(!confirm(names[job]+' '+quote.ids.length+' ô'+(job==='plant'?' '+CROPS[crop].name:'')+' · '+quote.seeds+' hạt kho · '+quote.needed+' hạt bổ sung · '+quote.fertilizer+' phân · '+money(quote.cost)+'?'))return;
   if(state!==before||field!==currentField||kind!==crop||job!==action||!active()||saveBlocked)return;
   const now=Date.now(),limit=fieldBatchLimit(state,job),check=plantQuote(job,crop,ids(),now);
   if(check.issue||check.ids.length!==quote.ids.length||check.ids.some((id,i)=>id!==quote.ids[i])||check.seeds!==quote.seeds||check.cost!==quote.cost||check.fertilizer!==quote.fertilizer){
    FarmFeedback.message(check.issue||'Điều kiện đã thay đổi. Hãy xem lại các ô đã chọn.','blocked');return;
   }
   const harvest=job==='harvest'?new Map(check.ids.map(i=>[state.tiles[i].kind,state.inventory[state.tiles[i].kind]])):null;
   const harvestKinds=harvest&&new Map(check.ids.map(i=>[i,state.tiles[i].kind]));
   const n=executeFarmBatch(state,job,crop,check.ids,limit,now);
   if(!n)return;
   const qty=harvest?[...harvest].reduce((total,[k,v])=>total+state.inventory[k]-v,0):0;
   FarmFeedback.play(job,check.ids,harvestKinds?i=>harvestKinds.get(i):crop);
   const done=job==='harvest'?'Thu '+qty+' nông sản · +'+n*10+' XP':'Đã '+names[job].toLowerCase()+' '+n+' ô';
   const reasons=new Map();
   for(const {reason} of quote.skipped)reasons.set(reason,(reasons.get(reason)||0)+1);
   const skipped=[...reasons].map(([reason,count])=>count+' ô: '+reason).join(' ');
   FarmFeedback.message(done+(skipped?' · Bỏ qua '+skipped:'.'),'ok');
   for(const id of check.ids)selected.delete(id-currentField*farmSlots(state));
   Newcomer.farm(job,check.ids);update();
  }finally{busy=false;sync();}
 }
 function init(){
  for(const [id,job] of [['batchWater','water'],['batchHarvest','harvest']]){
   $(id).onclick=()=>{
    $('featureDrawer').close();ExperienceUI.switchArea('farm');
    open(job);choose(farmSlots(state));
   };
  }
  $('batchAction').onchange=()=>open($('batchAction').value);
  $('batchQuick').addEventListener('click',event=>{
   const button=event.target.closest('[data-count],[data-axis],[data-job]');
   if(!button||!active()||saveBlocked)return;
   if(button.dataset.job)open(button.dataset.job);
   if(button.dataset.job&&!unlockedAction(button.dataset.job))return;
   choose(Number(button.dataset.count??farmSlots(state)),button.dataset.axis);
  });
  $('batchSow').onclick=event=>{if(event.detail<=1)run();};
  $('batchExit').onclick=()=>{tool='smart';controls();requestDraw();};
 }
 return {open,toggle,sync,clear,init};
})();
function initBatch(){BatchFarm.init();}
