const WarehouseSale=(()=>{
 let key='', owner, describe=null, selling=false, selected=new Map();
 const current=()=>Number($('saleQty').value);
 function resetIfChanged(){
  if(owner===state)return;
  owner=state;key='';describe=null;selected=new Map();
  $('stockItem').hidden=true;
 }
 function quote(items){
  return saveBlocked?null:cropSaleQuote(state,items);
 }
 function transact(items,confirmBatch){
  if(selling)return;
  const total=quote(items), currentState=state;
  if(total===null)return;
  selling=true;
  try{
  if(confirmBatch&&!confirm('Bán '+items.size+' loại nông sản lấy '+money(total)+'?'))return;
  if(state!==currentState||quote(items)!==total||!sellCrops(state,items))return;
  for(const item of items.keys())selected.delete(item);
  if(items.has(key))$('saleQty').value='';
  Newcomer.event('sell',false);update();
  $('message').textContent=$('warehouseNotice').textContent='Đã bán nông sản · +'+money(total);
  FarmFeedback.sale();
  }finally{selling=false;}
 }
 function sync(){
  resetIfChanged();
  if(describe&&!key)$('stockItemInfo').textContent=describe();
  if(key){
   const qty=state.inventory[key];
   $('saleQty').max=qty;
   $('stockItemInfo').textContent='Đang có '+qty+' · '+money(CROPS[key].price)+'/đơn vị';
   const total=quote(new Map([[key,current()]]));
   $('saleTotal').textContent=total===null?'Nhập số lượng từ 1 đến '+qty:('Dự kiến '+money(total));
   $('saleOne').disabled=$('saleAdd').disabled=total===null;
  }
  const total=quote(selected);
  $('saleBasket').hidden=!selected.size;
  $('saleBasketInfo').textContent=selected.size?[...selected].map(([id,n])=>CROPS[id].name+' ×'+n).join(' · ')+(total===null?' · Kiểm tra tồn kho':' · '+money(total)):'';
  $('sellSelected').disabled=total===null;
 }
 function show(name,description,crop=''){
  resetIfChanged();key=crop;describe=description;
  $('stockItem').hidden=false;$('stockItemTitle').textContent=name;
  $('stockItemInfo').textContent=description();
  $('saleControls').hidden=!key;
  if(key)$('saleQty').value=state.inventory[key]||'';
  sync();
  $('stockItem').scrollIntoView({block:'nearest'});
  $('stockItemTitle').focus({preventScroll:true});
 }
 function init(){
  $('saleQty').oninput=sync;
  $('saleQuick').onclick=event=>{
   const percentage=Number(event.target.dataset.percent);
   if(!key||!percentage)return;
   const qty=state.inventory[key];
   $('saleQty').value=qty?Math.max(1,Math.floor(qty/100)*percentage+Math.floor((qty%100)*percentage/100)):0;
   sync();
  };
  $('saleOne').onclick=()=>transact(new Map([[key,current()]]),false);
  $('saleAdd').onclick=()=>{if(quote(new Map([[key,current()]]))!==null){selected.set(key,current());sync();}};
  $('saleClear').onclick=()=>{selected.clear();sync();};
  $('sellSelected').onclick=()=>transact(new Map(selected),true);
  $('sell').onclick=()=>transact(new Map(Object.keys(CROPS).map(id=>[id,state.inventory[id]]).filter(([,qty])=>qty>0)),true);
 }
 return {init,sync,show};
})();
