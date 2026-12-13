const WarehouseSale=(()=>{
 let key='',owner,describe=null,selling=false,selected=new Map(),onePreview,basketPreview;
 const current=()=>Number($('saleQty').value);
 function resetIfChanged(){
  if(owner===state)return;
  owner=state;key='';describe=null;selected=new Map();onePreview=null;basketPreview=null;
  $('stockItem').hidden=true;
 }
 function quote(items,now=Date.now()){
  return saveBlocked?null:cropSaleQuote(state,items,now);
 }
 async function transact(items,preview){
  if(selling)return;
  const quotedAt=Date.now(),day=worldAt(quotedAt).day,total=quote(items,quotedAt),currentState=state;
  if(preview&&(preview.day!==day||preview.total!==total)){
   setText('warehouseNotice','Phiên chợ hoặc tồn kho đã thay đổi. Xem báo giá mới trước khi bán.');sync();return;
  }
  if(total===null)return;
  selling=true;
  try{
  const approved=await GameDialog.ask(()=>{
   const now=Date.now(),pay=quote(items,now);
   return {title:'Bán nông sản',type:'transaction',credit:pay??undefined,accept:'Xác nhận bán',
    details:[...items].map(([id,n])=>[CROPS[id].name,n+' × '+money(marketCropOffer(id,now).unit)]),
    issue:pay===null?'Tồn kho hoặc số dư không còn phù hợp.':'',token:worldAt(now).day};
  });
  if(!approved)return;
  const now=Date.now();
  if(state!==currentState||worldAt(now).day!==approved.token||quote(items,now)!==approved.credit){
   $('warehouseNotice').textContent='Báo giá hoặc tồn kho đã thay đổi. Kiểm tra lại giao dịch.';
   sync();
   return;
  }
  if(!sellCrops(state,items,now))return;
  for(const item of items.keys())selected.delete(item);
  if(items.has(key))$('saleQty').value='';
  Newcomer.event('sell',false);update();
  $('message').textContent=$('warehouseNotice').textContent='Đã bán nông sản · +'+money(approved.credit);
  GameDialog.toast($('warehouseNotice').textContent);
  FarmFeedback.sale();
  }finally{selling=false;}
 }
 function sync(){
  resetIfChanged();
  const now=Date.now(),day=worldAt(now).day;
  if(describe&&!key)setText('stockItemInfo',describe());
  if(key){
   const qty=state.inventory[key];
   $('saleQty').max=qty;
   const offer=marketCropOffer(key,now);
   setText('stockItemInfo','Đang có '+qty+' · '+money(offer.unit)+'/đơn vị · '+marketPriceNames[offer.mode]+' '+offer.percent+'% giá gốc · '+(offer.mode==='standard'?'Ngày chợ thường':'Phiên đầu mùa '+SEASONS[worldAt(now).season].name));
   if($('salePriceGuide').open){
    const limits=HARVEST_ECONOMY,unit=(mode,percent)=>money(cropPriceOffer(key,100,{[mode]:percent}).unit);
    const seasonal=SEASONS.some(season=>season.crops.includes(key));
    setText('salePrices','Giá gốc '+money(offer.base)+'/đơn vị. Kho bán ngày thường theo giá gốc. '+(seasonal?
     'Phiên đầu mùa: đúng mùa '+unit('seasonal',limits.seasonal[1])+'/đơn vị, trái mùa '+unit('offSeason',limits.rates.offSeason)+'/đơn vị. ':
     'Giống này giữ giá thường trong phiên mùa vụ. ')+
     'Đơn hội chợ làng có thể trả '+unit('festival',limits.festival[1])+'/đơn vị cho đúng nông sản yêu cầu.');
    setText('auctionReference','Khung tham chiếu đấu giá '+limits.auction.join('–')+'%: '+
     limits.auction.map(percent=>unit('auction',percent)).join(' đến ')+'/đơn vị. Hiện chưa có phiên đấu giá.');
   }
   const total=quote(new Map([[key,current()]]),now);
   onePreview={day,total};
   setText('saleTotal',total===null?(qty?'Nhập số lượng từ 1 đến '+qty:'Kho đã hết loại này.'):'Dự kiến '+money(total));
   $('saleOne').disabled=$('saleAdd').disabled=total===null;
  }
  const total=quote(selected,now);
  basketPreview={day,total};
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
  $('salePriceGuide').addEventListener('toggle',sync);
  $('saleQuick').onclick=event=>{
   const percentage=Number(event.target.dataset.percent);
   if(!key||!percentage)return;
   const qty=state.inventory[key];
   $('saleQty').value=qty?Math.max(1,Math.floor(qty/100)*percentage+Math.floor((qty%100)*percentage/100)):0;
   sync();
  };
  $('saleOne').onclick=event=>{if(event.detail>1)return;transact(new Map([[key,current()]]),onePreview);};
  $('saleAdd').onclick=()=>{if(quote(new Map([[key,current()]]))!==null){selected.set(key,current());sync();}};
  $('saleClear').onclick=()=>{selected.clear();sync();};
  $('sellSelected').onclick=()=>transact(new Map(selected),basketPreview);
  $('sell').onclick=()=>transact(new Map(Object.keys(CROPS).map(id=>[id,state.inventory[id]]).filter(([,qty])=>qty>0)));
 }
 return {init,sync,show};
})();
