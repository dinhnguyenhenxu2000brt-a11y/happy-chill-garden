// Expansion rules: each field retains the existing isometric renderer and camera.
const LAND=[{level:1,cost:0},{level:3,cost:350000},{level:5,cost:800000},{level:8,cost:1500000}];
let field=0;
function fieldCount(s){return s.tiles.length/farmSlots(s);}
function buyField(s){const n=fieldCount(s),r=LAND[n];if(!r||(n===3&&!s.exploration?.highland)||1+Math.floor(s.xp/100)<r.level||s.coins<r.cost)return false;s.coins-=r.cost;s.tiles.push(...Array(farmSlots(s)).fill(null));return true;}
function cropSaleQuote(s,items,now=Date.now()){
 let total=0;
 if(!items.size)return null;
 for(const [k,q] of items){
  if(!Object.hasOwn(CROPS,k)||!Number.isSafeInteger(q)||q<=0||!Number.isSafeInteger(s.inventory[k])||q>s.inventory[k])return null;
  total+=q*marketCropOffer(k,now).unit;
  if(!Number.isSafeInteger(s.coins+total))return null;
 }
 return total;
}
function sellCrops(s,items,now=Date.now()){
 const total=cropSaleQuote(s,items,now);
 if(total===null)return false;
 for(const [key,qty] of items)s.inventory[key]-=qty;
 s.coins+=total;
 if(typeof recordFarmProgress==='function'){recordFarmProgress(s,'sell',[...items.values()].reduce((a,b)=>a+b,0),'',now);recordFarmProgress(s,'revenue',total,'',now);}
 return true;
}
function sellCrop(s,k,q,now=Date.now()){return sellCrops(s,new Map([[k,q]]),now);}
function canRecover(s){return s.coins<CROPS.carrot.cost&&!s.tiles.some(Boolean)&&!Object.keys(CROPS).some(k=>s.inventory[k]>0||stock(s,k)>0||s.infrastructure?.reserve?.seed?.[k]>0||s.infrastructure?.reserve?.crop?.[k]>0);}
function recover(s){if(!canRecover(s))return false;s.supplies=s.supplies||{};s.supplies.carrot=1;return true;}
function syncLand(){const n=fieldCount(state),r=LAND[n];const fieldTitle='Ruộng '+(field+1)+'/'+n;
const soilTitle=SOIL_BY_ID[fieldSoilId(state,field)].name+(field===3?' · Khí hậu lạnh':'');
$('fieldLabel').textContent=fieldTitle+' · '+soilTitle;
$('fieldLabel').title='Tổng quan '+fieldTitle.toLowerCase()+' · '+n*farmSlots(state)+' ô · '+soilTitle;$('prevField').disabled=field===0;$('nextField').disabled=field>=n-1;$('expand').disabled=!r||(n===3&&!state.exploration?.highland)||saveBlocked||state.coins<r.cost||1+Math.floor(state.xp/100)<r.level;$('expand').textContent=r?'Mở ruộng · Cấp '+r.level+' · '+money(r.cost)+(n===3?' · Khám phá Cao nguyên Gió':''):'Đã mở đủ 4 ruộng';$('recover').hidden=!canRecover(state)||saveBlocked;}
function changeField(n){if(n<0||n>=fieldCount(state))return;field=n;renderer.selected=undefined;FarmFeedback.cancel();PlotDetails.close();syncLand();syncTiles();syncFacilities();syncFieldSummary();syncGarden();syncAgriculture();syncCropCategory();ExperienceUI.plot();BatchFarm.sync();GardenDecoration.sync();syncTechnology();syncInfrastructure();requestDraw();$('message').textContent='Đang xem ruộng '+(field+1);}
function initLand(){$('readyField').onclick=()=>changeField(Number($('readyField').dataset.field));$('prevField').onclick=()=>changeField(field-1);$('nextField').onclick=()=>changeField(field+1);$('expand').onclick=async event=>{if(saveBlocked||event.detail>1)return;const r=LAND[fieldCount(state)];if(r&&await GameDialog.ask(()=>({title:'Mở ruộng mới',type:'transaction',cost:r.cost,
 details:[['Cấp yêu cầu',r.level]],issue:LAND[fieldCount(state)]!==r?'Ruộng cần mở đã thay đổi.':'',accept:'Xác nhận mở ruộng'}))&&buyField(state)){field=fieldCount(state)-1;renderer.selected=undefined;update();$('message').textContent='Đã mở thêm '+farmSlots(state)+' ô đất!';}};$('recover').onclick=()=>{if(!saveBlocked&&recover(state)){update();$('message').textContent='Đã nhận 1 hạt cà rốt hỗ trợ.';}};$('warehouse').addEventListener('toggle',syncWarehouse);}
function syncWarehouse(){
 if(!$('warehouse').open)return;
 const label='Phân bón: '+stock(state,'fertilizer')+' · Chi phí 8.000 đ/lần';
 if($('fertStock').textContent!==label)$('fertStock').textContent=label;
 CropCatalog.warehouse();WarehouseSale.sync();
}
