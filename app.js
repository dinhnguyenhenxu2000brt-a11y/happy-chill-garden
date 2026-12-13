const key='farm-v062';let state=fresh(true),storageOK=true,saveBlocked=false,loadWarning='';
function validState(v){const num=n=>Number.isSafeInteger(n)&&n>=0;return !!v&&num(v.coins)&&num(v.xp)&&landLayoutValid(v)&&v.tiles.every(t=>t===null||(t&&Object.prototype.hasOwnProperty.call(CROPS,t.kind)&&Number.isFinite(t.start)&&t.start>=0&&typeof t.watered==='boolean'&&(t.harvestSeed===undefined||(num(t.harvestSeed)&&t.harvestSeed<=0xffffffff))&&(t.remaining===undefined||(Number.isInteger(t.remaining)&&t.remaining>=1&&t.remaining<=(CROPS[t.kind].regrow||1)))))&&v.inventory&&typeof v.inventory==='object'&&!Array.isArray(v.inventory)&&Object.keys(CROPS).every(k=>num(v.inventory[k])||(CROPS[k].level&&v.inventory[k]===undefined));}
function checkSave(parsed){if(!validState(parsed)||!missionValid(parsed)||!farmProgressValid(parsed)||!Endless.valid(parsed)||!GardenDecoration.valid(parsed)||(parsed.guide!==undefined&&!Newcomer.valid(parsed))||!shopValid(parsed)||!facilityValid(parsed)||(parsed.infrastructure!==undefined&&!infrastructureValid(parsed)))throw Error('invalid save');if((parsed.character!==undefined&&!CharacterCore.valid(parsed))||(parsed.home!==undefined&&!HomeCore.valid(parsed))||(parsed.regional!==undefined&&!regionalValid(parsed))||!technologyValid(parsed)||!agricultureValid(parsed)||!soilPlanValid(parsed)||!ultraSaveValid(parsed)||!discoveryValid(parsed)||!explorationValid(parsed)||!collectionValid(parsed)||!toolsValid(parsed)||!gardenValid(parsed)||!productionValid(parsed)||!seasonValid(parsed)||!seasonPlusValid(parsed)||!seasonMedalsValid(parsed)||(parsed.village!==undefined&&!villageValid(parsed))||(parsed.tradePlus!==undefined&&!tradePlusValid(parsed)))throw Error('invalid extras');}
function decodeSave(raw){const parsed=JSON.parse(raw);
 const heritage=CROPS.heritageSapodilla;
 // Previously explored Bến Trăng saves already qualify for its additional seed.
 if(parsed?.xp>=(heritage.level-1)*100&&parsed.exploration?.[heritage.region]===true&&
  Array.isArray(parsed.discovered)&&parsed.discovered.includes('heritagePomelo')&&!parsed.discovered.includes('heritageSapodilla')){
  parsed.discovered.push('heritageSapodilla');
 }
 checkSave(parsed);if(parsed.currencyVersion===undefined){if(!Number.isSafeInteger(parsed.coins*1000))throw Error('currency overflow');parsed.coins*=1000;parsed.currencyVersion=1;}else if(parsed.currencyVersion!==1)throw Error('currency version');for(const k of Object.keys(CROPS))if(parsed.inventory[k]===undefined)parsed.inventory[k]=0;if(parsed.home!==undefined)HomeCore.migrate(parsed);return parsed;}
let lastSaved=null;
try{const raw=localStorage.getItem(key);lastSaved=raw;const source=raw??localStorage.getItem('farm-v01');if(source!==null)state=migrateLand(decodeSave(source));else state.guide={step:"welcome"};}catch(e){storageOK=false;saveBlocked=true;loadWarning='Không đọc được tiến độ cũ. Đang chơi tạm; dữ liệu cũ không bị ghi đè. Chọn Chơi lại để tạo tiến độ mới.';}
let hadGrowing=false,lastVisibleGrowth=false;let tool='smart',kind='carrot';const $=id=>document.getElementById(id),renderer=new IsoRenderer($('farm'),FIELD_SLOTS/SIZE);
let drawFrame=0;
let buildingLayoutDirty=false,drawState,drawOwner,drawField;
function requestDraw(sceneOnly=false){
 if(!sceneOnly)buildingLayoutDirty=true;
 if(drawFrame||document.hidden||$('farmArea').hidden)return;
 drawFrame=requestAnimationFrame(()=>{
  drawFrame=0;
  if(document.hidden||$('farmArea').hidden)return;
  if(!drawState||buildingLayoutDirty||drawOwner!==state||drawField!==field){
   const slots=farmSlots(state),start=field*slots,tiles=state.tiles.slice(start,start+slots);
   drawState={...state,tiles,visualLayers:GardenDecoration.layers(state,field,state.home?.level||1),
    decorPlan:GardenDecoration.marker(),decorMode:GardenDecoration.active(),
    deadPlots:tiles.map((_,i)=>restorationQuote(state,start+i)),
    restoredPlots:tiles.map((_,i)=>state.reclaimed?.includes(plotId(start+i))),
    soilColors:tiles.map((_,i)=>soilAt(state,start+i).soil)};
   drawOwner=state;drawField=field;
  }
  renderer.draw(drawState);
  if(buildingLayoutDirty){buildingLayoutDirty=false;FarmBuildings.sync();}
 });
}
function save(){
 if(saveBlocked)return;
 let payload;
 try{
  payload=JSON.stringify(state);
  if(storageOK&&payload===lastSaved)return;
  checkSave(state);
  if(state.currencyVersion!==1)throw Error('invalid currency version');
 }catch(error){
  console.error('Dữ liệu tiến độ không hợp lệ',error);
  $('message').textContent=$('saveStatus').textContent='Dữ liệu không hợp lệ. Đã giữ bản lưu trước.';
  return;
 }
 try{
  const onDisk=localStorage.getItem(key);
  if(onDisk!==lastSaved){protectExternalSave();return;}
  localStorage.setItem(key,payload);
  lastSaved=payload;storageOK=true;
  $('saveStatus').textContent='Đã lưu trên thiết bị';
 }catch(error){
  console.error('Lỗi ghi tiến độ',error);
  storageOK=false;
  $('message').textContent=$('saveStatus').textContent='Chưa lưu được trên thiết bị. Hãy tải bản sao trong Kho.';
 }
}
function update(persist=true){
 const now=Date.now(),farms=fieldMetrics(state,now);
 lastMissionDay=worldAt(now).day;
 hadGrowing=farms.some(f=>f.growing>0);
 lastVisibleGrowth=farms[field].growing>0;
 $('coins').textContent='🪙 '+money(state.coins);$('level').textContent='⭐ Cấp '+(1+Math.floor(state.xp/100))+' · '+state.xp+' XP';$('sell').disabled=!syncInventoryArt(state);requestDraw();syncTiles();const rewardCount=syncMissions(now);syncShop();syncSupplies();syncLand();syncWarehouse();GardenDecoration.sync();syncFacilities();syncFieldSummary(now,farms);syncRestorationMilestone();syncCollection();syncToolUpgrade();syncGarden();syncProduction();syncWorld(now);syncSeasonPlus(now,farms);syncSeasonFinish(now);syncMap();syncVillage();syncHome();syncCharacter();syncAgriculture();syncBotanical();syncTechnology();syncInfrastructure();syncLivingWorld();ExperienceUI.plot();ExperienceUI.brief();BatchFarm.sync();FeatureUnlock.sync(state,rewardCount);Newcomer.sync();if(persist)save();FarmFeedback.progress(state);startTimer()}function controls(){
 $('mode').textContent=tool==='smart'?'Chạm để gieo / tưới / hái':tool==='batch'?'Chọn các ô cần xử lý':tool==='inspect'?'Chọn ô để xem':tool==='plant'?'Gieo '+CROPS[kind].name:tool==='water'?'Tưới nước':tool==='fertilize'?'Bón phân':'Thu hoạch';
 if(!$('tools').querySelector('[data-tool]')){
  for(const [id,name,title] of [
   ['smart','Tự động','Tự động gieo, tưới hoặc thu hoạch theo trạng thái ô'],
   ['plant','Gieo','Gieo giống đang chọn'],['water','Tưới','Tưới cây đang lớn'],
   ['harvest','Hái','Thu hoạch cây đã chín'],['fertilize','Bón phân','Dùng phân bón trong kho'],['batch','Hàng loạt','Canh tác nhiều ô đã chọn']
  ]){
   const b=document.createElement('button'),caption=document.createElement('span');
   b.type='button';b.title=title;b.dataset.tool=id;caption.textContent=name;caption.className='tool-caption';
   b.append(caption);
   if(id==='batch'){b.id='batchPlantTool';b.hidden=true;b.onclick=()=>BatchFarm.open();}
   else b.onclick=()=>setFarmTool(id);
   $('tools').append(b);
  }
  decorateTools();
 }
 for(const b of $('tools').children){
  if(b.id==='seedToggle')continue;
  const active=tool===b.dataset.tool;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
 }
 syncFertilizerCaption();
 syncCropCategory();
 ExperienceUI.plot();ExperienceUI.brief();BatchFarm.sync();
}
function selectPlantingSeed(key){
 if(saveBlocked||!unlocked(state,key))return false;
 kind=key;
 if(tool==='batch')BatchFarm.open('plant');
 else setFarmTool('plant');
 return true;
}
function setFarmTool(next){
 GardenDecoration.exit();
 if(next==='batch'){BatchFarm.open();return;}
 FarmCamera.farmMode();tool=next;
 if(next!=='inspect')PlotDetails.close();
 controls();requestDraw();
}
function syncFertilizerCaption(){
 const label=$('tools').querySelector('[data-tool="fertilize"] .tool-caption');
 const caption='Bón ('+stock(state,'fertilizer')+')';
 if(label&&label.textContent!==caption)label.textContent=caption;
}
let lastTapTime=-Infinity,tapOwner;
const recentTaps=new Map();
function resetTapHistory(){recentTaps.clear();lastTapTime=-Infinity;tapOwner=state;}
function protectExternalSave(){
 if(saveBlocked)return;
 saveBlocked=true;
 loadWarning='Bản lưu đã thay đổi ở tab khác. Tải lại Game để tiếp tục với bản đã lưu.';
 $('saveStatus').textContent=loadWarning;
 FarmFeedback.message(loadWarning,'blocked');
}
window.addEventListener('storage',event=>{
 if(!event.storageArea||event.storageArea===localStorage){
  if(event.key===key&&event.newValue!==lastSaved||event.key===null&&lastSaved!==null)protectExternalSave();
 }
});
async function tap(local,explicit){
 if(!Number.isInteger(local)||local<0||local>=farmSlots(state))return;
 const selected=renderer.selected!==local;
 renderer.selected=local;
 const index=field*farmSlots(state)+local;
 if(!explicit&&tool!=='batch'&&Newcomer.selectPlot(index)){setFarmTool('plant');return;}
 if(!explicit&&tool==='inspect'){PlotDetails.open();CropCatalog.seed();requestDraw();return;}
 if(saveBlocked){FarmFeedback.message('Bản lưu đang được bảo vệ. Xem Hướng dẫn, lưu & cài đặt trong Kho.','blocked');return;}
 if(!explicit&&tool==='batch'){BatchFarm.toggle(local);ExperienceUI.plot();return;}
 const i=index,time=performance.now(),mode=explicit||tool;
 if(tapOwner!==state)resetTapHistory();
 const target=i+':'+mode;
 if(time-(recentTaps.get(target)??-Infinity)<350)return;
 recentTaps.set(target,time);lastTapTime=time;
 if(!plotLive(state,i)){PlotDetails.open();requestDraw();return;}
 const original=state.tiles[i],chosen=kind,fieldAtOpen=field;
 const action=explicit||(tool==='smart'?(!original?'plant':progress(original)>=1?'harvest':'water'):tool);
 const crop=action==='plant'?chosen:original?.kind||chosen;
 const names={plant:'Gieo trồng',water:'Tưới nước',harvest:'Thu hoạch',fertilize:'Bón phân'};
 if(!names[action])return;
 const read=()=>{
  const quote=farmBatchQuote(state,action,chosen,[i],1);
  if(field!==fieldAtOpen||state.tiles[i]!==original||chosen!==kind)quote.issue='Ô đất hoặc giống đã thay đổi. Hãy chọn lại thao tác.';
  const offer=farmDialogOffer(names[action],action,crop,[i],quote);
  offer.details.unshift(['Vị trí','Ruộng '+(fieldAtOpen+1)+' · Ô '+(local+1)]);
  return offer;
 };
 const approved=await GameDialog.ask(read);
 if(!approved)return;
 const tile=state.tiles[i],now=Date.now(),owned=state.inventory[crop];
 const xp=state.xp,coins=state.coins,watered=tile?.watered,fertilized=tile?.fertilized;
 const message=action==='fertilize'?fertilize(state,i,now):act(state,i,action,kind,now);
 const changed=coins!==state.coins||xp!==state.xp||tile!==state.tiles[i]||
  (tile&&(watered!==tile.watered||fertilized!==tile.fertilized));
 if(changed){
  const delta=state.inventory[crop]-owned;
  FarmFeedback.message(action==='harvest'?'Đã thu '+delta+' '+CROPS[crop].name+' · Kho '+state.inventory[crop]+' · +'+(state.xp-xp)+' XP'+
   (state.coins>coins?' · Thưởng '+money(state.coins-coins):''):message,'ok');
  FarmFeedback.play(action,[i],crop);Newcomer.farm(action,[i]);update();GameDialog.toast($('message').textContent);
 }else{
  FarmFeedback.message(message,/Không đủ|Thiếu|Hết phân/.test(message)?'resource':'blocked');
  ExperienceUI.plot();if(selected)CropCatalog.seed();requestDraw();
 }
}
  $('accessible').addEventListener('click',e=>{let b=e.target.closest('button[data-tile]');if(b)tap(Number(b.dataset.tile))});$('backup').onclick=()=>{if(saveBlocked){$('backupStatus').textContent='Không thể xuất tiến độ đã xác minh. Dữ liệu gốc vẫn được giữ nguyên.';return;}const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='happy-chill-garden-save.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('backupStatus').textContent='Đã yêu cầu tải bản sao JSON. Có thể nhập lại bằng nút Khôi phục bên dưới.';};$('reset').onclick=async()=>{const expected=localStorage.getItem(key);if(await GameDialog.ask({title:'Chơi lại',type:'warning',message:'Xóa tiến độ hiện tại?',accept:'Xóa tiến độ'},{allowProtected:true})&&localStorage.getItem(key)===expected){state=fresh(true);state.guide={step:"welcome"};field=0;tool='smart';saveBlocked=false;loadWarning='';resetTapHistory();renderer.selected=undefined;PlotDetails.close();$('message').textContent='Đã bắt đầu nông trại mới.';update()}};function syncTiles(){if(!$('accessible').parentElement.open)return;let now=Date.now(),buttons=$('accessible').querySelectorAll('button');buttons.forEach((b,i)=>{let t=state.tiles[field*farmSlots(state)+i];let q=t?progress(t,now):0;let label=!plotLive(state,field*farmSlots(state)+i)?'Đất chết':t?(q>=1?CROPS[t.kind].icon+' ✓':(t.watered?'💧':'🌱')+' '+Math.ceil((1-q)*CROPS[t.kind].seconds)+'s'):'＋';if(b.textContent!==label)b.textContent=label;let aria='Ô '+(i+1)+(t?' '+CROPS[t.kind].name+(q>=1?' đã chín':' đang lớn'):plotLive(state,field*farmSlots(state)+i)?' đất trống':' đất chết');if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);b.classList.toggle('ripe',!!t&&q>=1);});} for(let i=0;i<farmSlots(state);i++){let b=document.createElement('button');b.dataset.tile=i;$('accessible').appendChild(b)} let timer=0,timerDelay=0,lastMissionDay=-1;function stopTimer(){clearInterval(timer);timer=0;timerDelay=0}function tick(){
 if(document.hidden)return;
 const now=Date.now();
 if(hadGrowing){
  const farms=fieldMetrics(state,now);
  const visibleGrowth=farms[field].growing>0;
  if(visibleGrowth||lastVisibleGrowth){requestDraw();syncTiles();}
  syncFieldSummary(now,farms);
  hadGrowing=farms.some(f=>f.growing>0);
  lastVisibleGrowth=visibleGrowth;
  syncSeasonPlus(now,farms);
 }else syncSeasonPlus(now);
 const day=worldAt(now).day;
 if(day!==lastMissionDay){
  lastMissionDay=day;
  syncWarehouse();
  if(!hadGrowing)syncFieldSummary(now);
  FeatureUnlock.sync(state,syncMissions(now));
 }
 syncProduction();syncWorld(now);syncSeasonFinish(now);syncVillage(now);
 syncAgriculture(now);syncTechnology(now);syncRegional(now);syncInfrastructure(now);
 syncLivingWorld(now);ExperienceUI.plot(now);ExperienceUI.brief();Newcomer.sync();
 if(tool==='batch')BatchFarm.sync(now);
 startTimer();
}
function startTimer(growing=hadGrowing){if(document.hidden)return;const delay=growing||($('productionPanel').open&&productionPending(state))?1000:5000;if(timer&&timerDelay===delay)return;stopTimer();timerDelay=delay;timer=setInterval(tick,delay)}document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!storageOK&&!saveBlocked)save();stopTimer();if(drawFrame){cancelAnimationFrame(drawFrame);drawFrame=0}}else{tick();requestDraw();syncTiles()}});$('accessible').parentElement.addEventListener('toggle',syncTiles);GameDialog.init();CropCatalog.init();WarehouseSale.init();initShop();initLand();initBatch();initFacilities();initExtras();initGarden();Endless.init();initProduction();initSeasons();initSeasonPlus();initSeasonFinish();initRestore();initMap();initVillage();initHome();initCharacter();initAgriculture();initBotanical();initTechnology();initRegional();initInfrastructure();initLivingWorld();FarmArt.initPreview();GardenDecoration.init();PlotDetails.init();Newcomer.init();ExperienceUI.init();controls();update(false);if(loadWarning){$('saveStatus').textContent=loadWarning;$('message').textContent=loadWarning;}$('boot').hidden=true;window.addEventListener('pagehide',()=>{if(!saveBlocked&&!storageOK)save()});

function syncSupplies(){
 if(!unlocked(state,kind)){kind='carrot';controls();}
 syncFertilizerCaption();
 syncCropCategory();
}
