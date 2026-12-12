/* One workspace mounts the existing panels, regardless of viewport size. */
const ExperienceUI = (() => {
 const areas={farm:'farmArea',map:'mapPanel',village:'villagePanel',character:'characterPanel',home:'homePanel'};
 const groups=[
  ['Canh tác',[['@seeds','Hạt giống'],['batchPanel','Canh tác hàng loạt'],['toolUpgradePanel','Nâng cấp công cụ'],['techPanel','Công nghệ nông nghiệp'],['accessiblePanel','Canh tác bằng nút']]],
  ['Quản lý nông trại',[['fieldOverview','Tổng quan các ruộng'],['landPanel','Mở rộng ruộng'],['agriculturePanel','Đất đai & cải tạo'],['facilityPanel','Nhà kính & tưới tiêu'],['infraPanel','Hạ tầng, bể nước & dự trữ']]],
  ['Kinh tế & sản xuất',[['warehouse','Kho và bán từng loại'],['shop','Cửa hàng'],['productionPanel','Chế biến & đơn hàng'],['@village','Làng & giao thương']]],
  ['Khám phá & sưu tầm',[['@map','Bản đồ, địa phương & di sản'],['collection','Bộ sưu tập'],['seasonPanel','Lịch mùa vụ & sự kiện']]],
  ['Cá nhân hóa',[['@character','Nhân vật & trang phục'],['@home','Nhà, sân vườn & nội thất'],['botanicalPanel','Vườn thực vật & chế tác Home']]],
  ['Tiến độ & tiện ích',[['missions','Nhiệm vụ'],['achievements','Thành tựu & huy hiệu'],['gardenPanel','Công trình & trang trí'],['settingsPanel','Hướng dẫn, lưu & cài đặt']]]
 ];
 const featureNames=new Map(groups.flatMap(([,entries])=>entries));
 const portrait=matchMedia('(orientation: portrait) and (max-width: 850px), (max-width: 540px)');
 const autoSeeds=matchMedia('(min-width: 1050px) and (min-height: 550px), (orientation: landscape) and (min-width: 820px) and (max-height: 510px)');
 const seedPreference={portrait:null,side:null};
 const drawerScroll=new Map();
 let area='farm',feature='',opener=null,toolsShown=true;

 function switchArea(next,focus=false){
  if(!Object.hasOwn(areas,next)||!FeatureUnlock.available(next,state))return;
  if(next!==area&&$('featureDrawer').open)$('featureDrawer').close();
  if(area!==next){FarmFeedback.cancel();PlotDetails.close();}
  area=next;
  if(area==='map')Newcomer.event('explore');
  for(const [key,id] of Object.entries(areas)){
   const node=$(id),active=key===next;
   node.hidden=!active;
   if(key!=='farm'&&node.open!==active)node.open=active;
  }
  for(const button of $('areaNav').querySelectorAll('[data-area]')){
   if(button.dataset.area===area)button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
  for(const button of $('farmActions').querySelectorAll('[data-feature="@home"]')){
   if(area==='home')button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
  if(area==='farm'){requestDraw();syncSeeds();}
  plot();
  syncLivingWorld();
  if(focus)$('areaNav').querySelector('[aria-current]').focus({preventScroll:true});
 }

 function syncSeeds(){
  const open=seedPreference[portrait.matches?'portrait':'side']??autoSeeds.matches;
  $('farmArea').dataset.seeds=String(open);
  $('seedRail').hidden=!open;
  $('seedShade').hidden=!(open&&portrait.matches);
  $('seedToggle').setAttribute('aria-expanded',String(open));
  if(open&&portrait.matches)positionSeedSheet();
  if(open&&area==='farm')CropCatalog.seed();
 }
 function positionSeedSheet(){
  const dock=$('farmActions').getBoundingClientRect();
  $('seedRail').style.setProperty('--seed-dock-bottom',Math.max(0,innerHeight-dock.top)+'px');
 }
 function setSeeds(open,focus=false){
  seedPreference[portrait.matches?'portrait':'side']=open;
  syncSeeds();
  if(focus)$(open?'seedQuery':'seedToggle').focus({preventScroll:true});
 }

 function showFeature(key,source=document.activeElement){
  if((!featureNames.has(key)&&key!=='menu')||!FeatureUnlock.available(key,state))return;
  const drawer=$('featureDrawer');
  if(drawer.open&&feature)drawerScroll.set(feature,$('drawerContent').scrollTop);
  if(!drawer.open){opener=source;drawer.showModal();}
  if(portrait.matches&&!$('seedRail').hidden)setSeeds(false);
  if(feature&&feature!=='menu'){
   const prior=$(feature);
   prior.hidden=true;
   if(prior.tagName==='DETAILS')prior.open=false;
  }
  feature=key;
  $('featureMenu').hidden=key!=='menu';
  $('warehouseMenu').hidden=key==='menu';
  $('drawerTitle').textContent=key==='menu'?'Tiện ích':key==='warehouse'?'Kho nông sản':featureNames.get(key);
  if(key!=='menu'){
   const node=$(key);
   node.hidden=false;
   if(node.tagName==='DETAILS')node.open=true;
   if(key==='warehouse'){syncWarehouse();Newcomer.event('warehouse');}
   if(key==='missions')syncMissions();
   if(key==='achievements')syncGarden();
  }
  $('drawerContent').scrollTop=drawerScroll.get(key)||0;
  $('drawerClose').focus({preventScroll:true});
  syncLivingWorld();
 }

 function plot(now=Date.now()){PlotDetails.sync(now);}

 function brief(){
  const crop=CROPS[kind],qty=stock(state,kind);
  const summary=$('fieldSummary').textContent;
  if($('briefSummary').textContent!==summary)$('briefSummary').textContent=summary;
  const label=crop.name+' · '+(qty?'Có '+qty+' hạt':localCrop(kind)?'Mua ở địa phương':money(crop.cost)+'/hạt');
  if($('briefSeed').textContent!==label)$('briefSeed').textContent=label;
  const seedLabel='Chọn hạt giống. Đang chọn '+label;
  if($('seedToggle').title!==seedLabel){
   $('seedToggle').title=seedLabel;
   $('seedToggle').setAttribute('aria-label',seedLabel);
  }
 }

 async function fullscreen(){
  const status=$('message');
  if(document.fullscreenElement){await document.exitFullscreen();return;}
  try{
   await document.documentElement.requestFullscreen();
   if(portrait.matches&&screen.orientation?.lock)await screen.orientation.lock('landscape');
  }catch{
   status.textContent='Bạn có thể xoay ngang điện thoại để mở rộng bản đồ.';
  }
 }

 function init(){
  for(const [name,entries] of groups){
   const block=document.createElement('details'),title=document.createElement('summary');
   block.name='features';title.textContent=name;block.append(title);
   const links=document.createElement('div');links.className='feature-links';
   for(const [key,label] of entries){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.dataset.feature=key;links.append(button);
   }
   block.append(links);$('featureMenu').append(block);
  }
  $('featureMenu').firstElementChild.open=true;
  const drawer=$('featureDrawer');
  for(const panel of $('drawerContent').children)panel.hidden=true;
  $('drawerClose').onclick=()=>drawer.close();
  $('unlockDismiss').onclick=FeatureUnlock.clear;
  drawer.addEventListener('click',event=>{if(event.target===drawer)drawer.close();});
  $('drawerContent').addEventListener('scroll',event=>{
   if(drawer.open&&feature)drawerScroll.set(feature,event.target.scrollTop);
  });
  drawer.addEventListener('close',()=>{
   if(drawer.open)return;
   if(feature&&feature!=='menu'){
    const node=$(feature);node.hidden=true;
    if(node.tagName==='DETAILS')node.open=false;
   }
   feature='';
   syncLivingWorld();
   if(opener?.isConnected&&!opener.closest('[hidden]'))opener.focus({preventScroll:true});
   opener=null;
  });
  $('areaNav').addEventListener('click',event=>{
   const button=event.target.closest('[data-area]');if(button)switchArea(button.dataset.area);
  });
  document.addEventListener('click',event=>{
   const button=event.target.closest('[data-feature]');
   if(!button)return;
   const key=button.dataset.feature;
   if(!FeatureUnlock.available(FeatureUnlock.keyForRoute(key),state))return;
   if(button.id==='unlockOpen')FeatureUnlock.clear();
   if(key[0]!=='@'){showFeature(key,button);return;}
   opener=null;
   if(drawer.open)drawer.close();
   if(key==='@seeds'){switchArea('farm');setSeeds(true,true);}
   else if(key==='@batch'){switchArea('farm');BatchFarm.open('plant');$('farm').focus({preventScroll:true});}
   else switchArea(key.slice(1),true);
  });
  $('seedToggle').onclick=()=>setSeeds($('seedRail').hidden,true);
  $('seedClose').onclick=$('seedShade').onclick=()=>setSeeds(false,true);
  document.addEventListener('keydown',event=>{
   if(drawer.open||area!=='farm')return;
   if(event.key==='Escape'){
    if(!$('plotCard').hidden){event.preventDefault();PlotDetails.close();return;}
    if(!$('seedRail').hidden){event.preventDefault();setSeeds(false,true);return;}
    if(tool==='batch'){event.preventDefault();BatchFarm.clear();}
    return;
   }
   if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||
    event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable=false])'))return;
   const next={1:'plant',2:'water',3:'fertilize',4:'harvest',5:'batch',i:'inspect'}[event.key];
   if(next&&(next!=='batch'||FeatureUnlock.available('batchPlant',state))){event.preventDefault();setFarmTool(next);}
  });
  const dockObserver=new ResizeObserver(()=>{if(portrait.matches&&!$('seedRail').hidden)positionSeedSheet();});
  dockObserver.observe($('farmActions'));
  window.addEventListener('resize',()=>{if(portrait.matches&&!$('seedRail').hidden)positionSeedSheet();});
  for(const media of [portrait,autoSeeds])media.addEventListener('change',syncSeeds);
  $('toolsToggle').onclick=()=>{
   toolsShown=!toolsShown;$('tools').hidden=!toolsShown;
   $('farmArea').dataset.tools=String(toolsShown);
   $('toolsToggle').setAttribute('aria-expanded',String(toolsShown));
   $('toolsToggle').textContent=toolsShown?'Thu gọn':'Công cụ';
  };
  const button=$('landscapeButton');
  if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
   button.hidden=false;button.onclick=fullscreen;
   document.addEventListener('fullscreenchange',()=>{
    button.textContent=document.fullscreenElement?'⛶ Thoát toàn màn hình':'⛶ Toàn màn hình';
   if(!document.fullscreenElement&&screen.orientation?.unlock){
    try{screen.orientation.unlock();}catch{} // Some fullscreen implementations cannot lock rotation.
   }
   });
  }
  switchArea('farm');
 }

 return {init,switchArea,plot,brief,seedChosen:()=>{if(portrait.matches){setSeeds(false);$('farm').focus({preventScroll:true});}}};
})();
