/* One workspace mounts the existing panels, regardless of viewport size. */
const ExperienceUI = (() => {
 const areas={farm:'farmArea',map:'mapPanel',village:'villagePanel',character:'characterPanel',home:'homePanel'};
 const groups=[
  ['Canh tác',[['@seeds','Hạt giống'],['batchPanel','Canh tác hàng loạt'],['toolUpgradePanel','Nâng cấp công cụ'],['techPanel','Công nghệ nông nghiệp'],['accessiblePanel','Canh tác bằng nút']]],
  ['Quản lý nông trại',[['fieldOverview','Tổng quan các ruộng'],['landPanel','Mở rộng ruộng'],['agriculturePanel','Đất đai & cải tạo'],['facilityPanel','Nhà kính & tưới tiêu'],['infraPanel','Hạ tầng, bể nước & dự trữ']]],
  ['Kinh tế & sản xuất',[['warehouse','Kho vật phẩm & bán nông sản'],['shop','Cửa hàng'],['productionPanel','Chế biến & đơn hàng'],['@village','Làng & giao thương']]],
  ['Khám phá & sưu tầm',[['@map','Bản đồ, địa phương & di sản'],['collection','Bách khoa thực vật'],['seasonPanel','Lịch mùa vụ & sự kiện']]],
  ['Cá nhân hóa',[['@decorate','Trang trí ngoại cảnh'],['@character','Nhân vật & trang phục'],['@home','Nhà, sân vườn & nội thất'],['botanicalPanel','Vườn thực vật & chế tác Home']]],
  ['Tiến độ & tiện ích',[['missions','Nhiệm vụ'],['achievements','Thành tựu & huy hiệu'],['gardenPanel','Công trình & trang trí'],['settingsPanel','Hướng dẫn, lưu & cài đặt']]]
 ];
 const featureNames=new Map(groups.flatMap(([,entries])=>entries));
 const portrait=matchMedia('(orientation: portrait) and (max-width: 850px), (max-width: 540px)');
 const autoSeeds=matchMedia('(min-width: 1050px) and (min-height: 550px)');
 const seedPreference={portrait:null,side:null};
 const drawerScroll=new Map();
 let area='farm',feature='',opener=null,toolsShown=true;

 function switchArea(next,focus=false){
  if(!Object.hasOwn(areas,next)||!FeatureUnlock.available(next,state))return;
  const changed=next!==area;
  if(next!=='farm')GardenDecoration.exit();
  if(next!==area&&$('featureDrawer').open)$('featureDrawer').close();
  if(area!==next){FarmFeedback.cancel();if(next!=='home'&&area!=='home')PlotDetails.close();}
  area=next;
  $('farmWorkspace').hidden=area!=='farm';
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
  syncSeeds();
  if(area==='farm')requestDraw();
  else if(changed)livingFeedback($(areas[area]));
  plot();
  syncLivingWorld();
  if(focus){
   const target=$('areaNav').querySelector('[aria-current]');
   (target?.getClientRects().length?target:$('areaNav').querySelector('[data-area="farm"]'))?.focus({preventScroll:true});
  }
 }

 function syncSeeds(){
  const sheet=portrait.matches, rail=$('seedRail');
  const host=$(sheet?'experience':'farmArea');
  const scroll=$('seedPanel').scrollTop;
  const wasOpen=!rail.hidden;
  if(rail.parentElement!==host){host.append(rail);$('seedPanel').scrollTop=scroll;}
  const open=area==='farm'&&(seedPreference[sheet?'portrait':'side']??autoSeeds.matches);
  $('farmArea').dataset.seeds=String(open);
  rail.hidden=!open;
  $('seedShade').hidden=!(open&&sheet);
  $('seedToggle').setAttribute('aria-expanded',String(open));
  if(open){if(!wasOpen)CropCatalog.beginSeedPick();CropCatalog.seed();}
 }
 function syncViewport(){
  const viewport=window.visualViewport;
  const shell=document.querySelector('.shell');
  const height=viewport?.scale===1?Math.min(innerHeight,viewport.height+viewport.offsetTop):innerHeight;
  if(height<innerHeight-1)shell.style.setProperty('--play-height',height+'px');
  else shell.style.removeProperty('--play-height');
 }
 function setSeeds(open,focus=false){
  seedPreference[portrait.matches?'portrait':'side']=open;
  syncSeeds();
  if(focus)$(open?(portrait.matches?'seedClose':'seedQuery'):'seedToggle').focus({preventScroll:true});
 }

 function showFeature(key,source=document.activeElement){
  if((!featureNames.has(key)&&key!=='menu')||!FeatureUnlock.available(key,state))return;
  const drawer=$('featureDrawer');
  if(drawer.open&&feature)drawerScroll.set(feature,$('drawerContent').scrollTop);
  if(!drawer.open){opener=source;drawer.showModal();}
  if(portrait.matches&&!$('seedRail').hidden)setSeeds(false);
  if(feature===key){$('drawerClose').focus({preventScroll:true});return;}
  if(feature&&feature!=='menu'){
   const prior=$(feature);
   prior.hidden=true;
   if(prior.tagName==='DETAILS')prior.open=false;
  }
  feature=key;
  $('featureMenu').hidden=key!=='menu';
  $('warehouseMenu').hidden=key==='menu';
  $('drawerTitle').textContent=key==='menu'?'Tiện ích':key==='warehouse'?'Kho vật phẩm':featureNames.get(key);
  if(key!=='menu'){
   const node=$(key);
   node.hidden=false;
   if(node.tagName==='DETAILS')node.open=true;
   if(key==='fieldOverview')syncSeasonPlus();
   if(key==='warehouse'){syncWarehouse();Newcomer.event('warehouse');}
   if(key==='missions')syncMissions();
   if(key==='collection')syncCollection();
   if(key==='achievements')syncGarden();
  }
  GardenDecoration.sync();
  $('drawerContent').scrollTop=drawerScroll.get(key)||0;
  $('drawerClose').focus({preventScroll:true});
  livingFeedback($('drawerContent'));
  syncLivingWorld();
 }

 function plot(now=Date.now()){PlotDetails.sync(now);}

 function brief(){
  const crop=CROPS[kind],qty=stock(state,kind);
  const summary=$('fieldSummary').textContent;
  if($('briefSummary').textContent!==summary)$('briefSummary').textContent=summary;
  const label=crop.name+' · '+(qty?'Có '+qty+' hạt':localCrop(kind)?'Mua ở địa phương':money(crop.cost)+'/hạt');
  if($('briefSeed').textContent!==label)$('briefSeed').textContent=label;
  const art=$('briefArt');
  if(art.dataset.crop!==kind){art.dataset.crop=kind;art.replaceChildren(artIcon(kind));}
  const seedLabel='Chọn hạt giống. Đang chọn '+label;
  if($('seedToggle').title!==seedLabel){
   $('seedToggle').title=seedLabel;
   $('seedToggle').setAttribute('aria-label',seedLabel);
  }
 }

 const screenRoot=document.documentElement;
 const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
 function fullscreenRequest(){
  if(document.fullscreenEnabled&&screenRoot.requestFullscreen)return ()=>screenRoot.requestFullscreen();
  if(document.webkitFullscreenEnabled&&screenRoot.webkitRequestFullscreen)return ()=>screenRoot.webkitRequestFullscreen();
  return null;
 }
 function syncFullscreen(){
  const full=!!fullscreenElement(), expanded=document.body.classList.contains('play-expanded');
  const label=full?'Thoát toàn màn hình':expanded?'Thoát mở rộng vùng chơi':fullscreenRequest()?'Toàn màn hình':'Mở rộng vùng chơi';
  for(const id of ['landscapeButton','characterFullscreen']){
   const button=$(id);
   button.title=label;
   button.setAttribute('aria-label',label);
   button.setAttribute('aria-pressed',String(full||expanded));
   button.textContent=id==='characterFullscreen'?label:full||expanded?'×':'⛶';
  }
 }
 function expandPlay(on){
  document.body.classList.toggle('play-expanded',on);
  syncFullscreen();
  if(on)$('message').textContent='Đã mở rộng trong cửa sổ. iPhone: Safari → Chia sẻ → Thêm vào MH chính.';
 }
 async function fullscreen(){
  if(fullscreenElement()){
   const exit=document.exitFullscreen||document.webkitExitFullscreen;
   try{await exit?.call(document);}catch{syncFullscreen();}
   return;
  }
  if(document.body.classList.contains('play-expanded')){expandPlay(false);return;}
  const enter=fullscreenRequest();
  if(enter){
   try{await enter();return;}catch{expandPlay(true);return;}
  }
  expandPlay(true);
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
   if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});
   else if(opener)$('areaNav').querySelector('[aria-current]')?.focus({preventScroll:true});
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
   if(key==='@decorate'){switchArea('farm');setSeeds(false);GardenDecoration.enter();}
   else if(key==='@seeds'){GardenDecoration.exit();switchArea('farm');setSeeds(true,true);}
   else if(key==='@batch'){GardenDecoration.exit();switchArea('farm');BatchFarm.open('plant');$('farm').focus({preventScroll:true});}
   else switchArea(key.slice(1),true);
  });
  $('seedToggle').onclick=()=>{GardenDecoration.exit();setSeeds($('seedRail').hidden,true);};
  $('seedClose').onclick=$('seedShade').onclick=()=>setSeeds(false,true);
  document.addEventListener('keydown',event=>{
   if(drawer.open||$('gameDialog').open)return;
   if(event.key==='Escape'){
    if(area==='home'){event.preventDefault();switchArea('farm',true);return;}
    if(area==='farm'){
    if(GardenDecoration.active()){event.preventDefault();GardenDecoration.escape();return;}

    if(!$('plotCard').hidden){event.preventDefault();PlotDetails.close();return;}
    if(!$('seedRail').hidden){event.preventDefault();setSeeds(false,true);return;}
    if(tool==='batch'){event.preventDefault();BatchFarm.clear();return;}
    }
    if(document.body.classList.contains('play-expanded')){event.preventDefault();expandPlay(false);}
    return;
   }
   if(event.defaultPrevented||area!=='farm'||event.repeat||event.altKey||event.ctrlKey||event.metaKey||
    event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable=false])'))return;
   const next={1:'plant',2:'water',3:'fertilize',4:'harvest',5:'batch',i:'inspect'}[event.key];
   if(next&&(next!=='batch'||FeatureUnlock.available('batchPlant',state))){event.preventDefault();setFarmTool(next);}
  });
  window.visualViewport?.addEventListener('resize',syncViewport);
  window.visualViewport?.addEventListener('scroll',syncViewport);
  window.addEventListener('resize',syncViewport);
  syncViewport();
  for(const media of [portrait,autoSeeds])media.addEventListener('change',syncSeeds);
  $('toolsToggle').onclick=()=>{
   toolsShown=!toolsShown;$('tools').hidden=!toolsShown;
   $('farmArea').dataset.tools=String(toolsShown);
   $('toolsToggle').setAttribute('aria-expanded',String(toolsShown));
   $('toolsToggle').textContent=toolsShown?'Thu gọn':'Công cụ';
  };
  const stage=$('farm').parentElement;
  const fitFrame=()=>{
   if(!stage.clientWidth||!stage.clientHeight)return;
   const ratio=stage.clientWidth/stage.clientHeight;
   const {left,right,top,bottom}=renderer.world;
   const baseWidth=Math.max(760,460*ratio);
   const width=Math.min(baseWidth,right-left-72,(bottom-top-36)*ratio);
   renderer.resizeFrame(width/ratio,width);
   if(typeof FarmCamera!=='undefined')FarmCamera.viewportChanged();
   else requestDraw();
  };
  new ResizeObserver(fitFrame).observe(stage);
  portrait.addEventListener('change',fitFrame);
  $('experience').append($('seedShade'));
  $('landscapeButton').onclick=$('characterFullscreen').onclick=fullscreen;
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenerror',()=>expandPlay(true));
  syncFullscreen();
  switchArea('farm');
 }

 return {init,switchArea,showFeature,plot,brief,closeSeeds:()=>setSeeds(false),seedChosen:()=>{if(portrait.matches){setSeeds(false);$('farm').focus({preventScroll:true});}}};
})();
