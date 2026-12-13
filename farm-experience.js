/* Short, bounded presentation feedback. Economic actions finish before these effects. */
const FarmFeedback=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const planted=new WeakMap(),live=new Map(),pulses=new Map();
 let previousState,previousLevel;
 function message(text,status=''){
  const node=$('message');if(node.dataset.status!==status)node.dataset.status=status;
  if(node.textContent!==text)node.textContent=text;
 }
 function cancel(){
  for(const animation of [...live.values(),...pulses.values()])animation.cancel();
  for(const node of live.keys())node.remove();
  live.clear();pulses.clear();
 }
 function pulse(node){
  if(reduced.matches||document.hidden||!node?.animate)return;
  pulses.get(node)?.cancel();
  const animation=node.animate([{boxShadow:'inset 0 0 0 2px #eac161'},{boxShadow:'inset 0 0 0 0 transparent'}],420);
  pulses.set(node,animation);
  const done=()=>{if(pulses.get(node)===animation)pulses.delete(node);};
  animation.finished.then(done,done);
 }
 function sale(){pulse($('coins'));$('message').dataset.status='ok';}
 function progress(s){
  const level=1+Math.floor(s.xp/100);
  if(previousState===s&&level>previousLevel)pulse($('level'));
  previousState=s;previousLevel=level;
 }
 function play(action,ids,crop){
  if(ids.length&&typeof livingReact==='function')livingReact(action,ids,typeof crop==='function'?crop(ids[0]):crop);
  if(action==='plant')for(const i of ids){const t=state.tiles[i];if(t)planted.set(t,performance.now());}
  if(reduced.matches||document.hidden||$('farmArea').hidden||!Element.prototype.animate)return;
  const rect=renderer.viewRect(),visibleFrame=$('farm').getBoundingClientRect(),dock=FarmBuildings.dock();
  const visible=ids.filter(i=>Math.floor(i/farmSlots(state))===field);
  for(const i of (action==='harvest'?visible:visible.slice(0,3))){
   const hit=renderer.hits.find(h=>h.index===i%farmSlots(state));
   const {x,y}=renderer.worldToClient(hit.a,hit.b,rect);
   if(x<visibleFrame.left||x>visibleFrame.right||y<visibleFrame.top||y>visibleFrame.bottom)continue;
   while(live.size>=3){const [old,animation]=live.entries().next().value;animation.cancel();old.remove();live.delete(old);}
   const kind=typeof crop==='function'?crop(i):crop;
   const node=document.createElement('span');node.className='farm-fx';node.dataset.action=action;
   node.style.left=x+'px';node.style.top=y+'px';node.setAttribute('aria-hidden','true');
   if(action==='harvest'&&kind)node.append(artIcon(kind,'harvest'));
   else for(let j=0;j<3;j++)node.append(document.createElement('i'));
   document.body.append(node);
   const frames=action==='water'?
    [{transform:'translate(-105%,-190%) rotate(-24deg) scale(.7)',opacity:0},
     {transform:'translate(-70%,-95%) rotate(-10deg)',opacity:1,offset:.32},
     {transform:'translate(-50%,-20%) scale(1.12,.55)',opacity:0}]:
    action==='harvest'?
    [{transform:'translate(-50%,-60%) scale(.75)',opacity:1},{transform:'translate(-50%,-100%) scale(1.1)',opacity:1,offset:.25},
     {transform:'translate('+(dock.x+dock.width/2-x)+'px,'+(dock.y+dock.height/2-y)+'px) scale(.25)',opacity:.1}]:
    [{transform:'translate(-50%,-135%) scale(.8)',opacity:0},{transform:'translate(-50%,-35%) scale(1.1)',opacity:1,offset:.48},
     {transform:'translate(-50%,-25%) scale(1.45)',opacity:0}];
   const animation=node.animate(frames,{duration:action==='harvest'?520:360,easing:'ease-out'});
   live.set(node,animation);
   const done=()=>{node.remove();live.delete(node);};
   animation.finished.then(done,done);
   if(action==='harvest')break;
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
 reduced.addEventListener('change',()=>{if(reduced.matches)cancel();});
 window.addEventListener('resize',cancel);
 return {message,sale,progress,play,cancel,isNew:t=>performance.now()-(planted.get(t)??-Infinity)<1800};
})();

const PlotDetails=(()=>{
 const labels={plant:'Gieo',water:'Tưới',fertilize:'Bón phân',harvest:'Thu hoạch'};
 const rarities={common:'Thường',rare:'Hiếm',ultra:'Cực hiếm',heritage:'Di sản'};
 let opened=false,artKey='',subject='',plotState;
 function text(id,value){if($(id).textContent!==value)$(id).textContent=value;}
 function stage(tile,q){
  if(!tile)return 'Đất trống';
  if(q>=1)return 'Đã chín';
  if(tile.remaining!==undefined&&tile.remaining<(CROPS[tile.kind].regrow||1))return 'Đang tái sinh trưởng';
  if(FarmFeedback.isNew(tile)||q<.045)return 'Vừa gieo';
  if(q<.25)return 'Đang nảy mầm';
  if(q<.8)return 'Đang sinh trưởng';
  return 'Gần trưởng thành';
 }
 function sync(now=Date.now()){
  if(plotState!==state){plotState=state;opened=false;}
  const local=renderer.selected,valid=!$('farmArea').hidden&&Number.isInteger(local);
  $('plotInfo').hidden=!valid||tool==='batch'||opened;
  $('plotCard').hidden=!valid||!opened||tool==='batch';
  $('plotInspect').setAttribute('aria-pressed',String(tool==='inspect'));
  if(!valid)return;
  const index=field*farmSlots(state)+local,tile=state.tiles[index],soil=soilAt(state,index);
  const dead=restorationQuote(state,index);
  $('restorePlot').hidden=!dead;
  if(dead){
   text('plotActionHint','');
   const status=dead.eligible?'Đủ cấp cải tạo':'Chưa đủ cấp cải tạo';
   text('plotSummary','Ô '+(local+1)+' · Đất chết');
   text('plotTime',status+' · Cấp '+dead.level);
   $('plotThumb').replaceChildren();delete $('plotThumb').dataset.crop;
   if($('plotCard').hidden)return;
   $('plotArt').replaceChildren();artKey='';
   text('plotName','Ô '+(local+1)+' · Đất chết');
   text('plotSoil',status+' · Cấp '+dead.level);
   const shortfall=dead.eligible&&!dead.affordable?' · Còn thiếu '+money(dead.cost-state.coins):'';
   text('plotGrowth','Chi phí '+money(dead.cost)+' · Số dư '+money(state.coins)+shortfall);
   for(const id of ['plotCare','plotYield','plotEffects','plotLore'])text(id,'');
   $('plotSpecies').hidden=true;
   for(const button of $('plotActions').children)button.hidden=true;
   $('restorePlot').disabled=saveBlocked||!dead.eligible||!dead.affordable;
   $('restorePlot').setAttribute('aria-describedby','plotSoil plotGrowth');
   return;
  }
  $('plotSpecies').hidden=false;
  const progressValue=progress(tile,now),condition=stage(tile,progressValue),crop=CROPS[tile?.kind||kind];
  const prefix='Ô '+(local+1)+' · ';
  const seconds=tile?Math.ceil((1-progressValue)*crop.seconds):0;
  text('plotSummary',prefix+(tile?crop.name:'Đất trống'));
  text('plotTime',tile?condition+(seconds?' · '+seconds+' giây':' · Có thể thu hoạch')+' · '+(tile.watered?'Đã tưới':'Chưa tưới'):soil.name+' · '+(stock(state,kind)?stock(state,kind)+' hạt':money(crop.cost)+'/hạt'));
  const thumb=$('plotThumb');
  if(thumb.dataset.crop!==(tile?.kind||'')){
   thumb.dataset.crop=tile?.kind||'';
   thumb.replaceChildren(...(tile?[artIcon(tile.kind)]:[]));
  }
  if($('plotCard').hidden)return;
  const fit=plantingAllowed(state,tile?.kind||kind,index)?soilFit(state,tile?.kind||kind,index)?'Đất ưu tiên':'Trồng được':'Sai sinh cảnh hoặc đất';
  const cropKey=tile?.kind||kind;
  if(artKey!==cropKey){$('plotArt').replaceChildren(artIcon(cropKey));artKey=cropKey;}
  if(subject!==index+':'+cropKey){$('plotSpecies').open=false;subject=index+':'+cropKey;}
  text('plotName',prefix+crop.name);
  text('plotSoil',soil.name+' · '+fit+' · '+rarities[rarity(cropKey)]);
  const remaining=tile?(tile.remaining??crop.regrow??1):0;
  text('plotGrowth',condition+(tile?' · '+Math.floor(progressValue*100)+'%'+(seconds?' · '+seconds+' giây':''):''));
  text('plotCare','Ẩm '+soilMoisture(state,index,now)+'%'+(tile?' · '+(tile.watered?'Đã tưới':'Chưa tưới')+' · '+(tile.fertilized?'Đã bón':'Chưa bón'):''));
  text('plotYield',tile?(crop.category==='ornamental'?'1 sản phẩm/lượt':'1–5 nông sản/lượt')+(crop.regrow?' · '+remaining+' lượt thu còn lại':''):'');
  const influences=[];
  if(hasFacility(state,field,'greenhouse'))influences.push('Nhà kính');
  if(hasFacility(state,field,'irrigation'))influences.push('Tưới tự động');
  if(seasonBonus(cropKey,now))influences.push('Mùa hiện tại hợp giống');
  if(techTier(state))influences.push('Máy: '+techCapacity(state)+' ô/lượt');
  text('plotEffects',influences.join(' · '));
  text('plotLore',crop.biography||('Giá hạt '+money(crop.cost)+' · Chu kỳ gốc '+crop.seconds+' giây'));
  const limits=[];
  for(const button of $('plotActions').children){
   const action=button.dataset.plotAction,issue=farmActionIssue(state,action,kind,index,now);
   button.hidden=!!issue&&!(action==='plant'&&!tile);
   if(button.hidden)continue;
   const resource=action==='plant'&&stock(state,kind)===0?
    (localCrop(kind)?'Mua hạt tại địa phương.':state.coins<crop.cost?'Thiếu '+money(crop.cost-state.coins)+' để mua hạt.':''):
    action==='fertilize'&&stock(state,'fertilizer')===0?'Kho hết phân bón.':
    action==='harvest'&&(!Number.isSafeInteger(state.inventory[cropKey]+harvestUnits(state,index))||
      !Number.isSafeInteger(state.xp+10))?'Kho hoặc XP đã đạt giới hạn.':'';
   const reason=saveBlocked?'Bản lưu đang được bảo vệ.':issue||resource;
   button.disabled=!!reason;button.title=reason;
   if(reason&&!limits.includes(reason))limits.push(reason);
  }
  text('plotActionHint',limits.join(' · '));
 }
 function open(){opened=true;sync();}
 function close(){opened=false;sync();}
 function init(){
  $('restorePlot').onclick=async()=>{
   if(saveBlocked||!Number.isInteger(renderer.selected))return;
   const i=field*farmSlots(state)+renderer.selected;
   const fieldAtOpen=field;
   const approved=await GameDialog.ask(()=>{
    const quote=restorationQuote(state,i);
    return {title:'Cải tạo ô đất',type:'transaction',cost:quote?.cost,
     details:[['Vị trí','Ruộng '+(fieldAtOpen+1)+' · Ô '+(i%farmSlots(state)+1)]],
     issue:field!==fieldAtOpen||!quote?.eligible?'Ô đất đã thay đổi hoặc chưa đủ cấp.':'',accept:'Xác nhận cải tạo'};
   });
   if(!approved||!restorePlot(state,i))return;
   livingReact('restore',[i]);
   const quote={cost:approved.cost};
   FarmFeedback.message('Đã cải tạo ô đất · −'+money(quote.cost),'ok');
   update();
  };
  $('plotToggle').onclick=open;
  $('plotClose').onclick=()=>{close();$('farm').focus({preventScroll:true});};
  $('plotInspect').onclick=()=>{setFarmTool(tool==='inspect'?'smart':'inspect');$('farm').focus({preventScroll:true});};
  for(const [action,name] of Object.entries(labels)){
   const button=document.createElement('button');button.type='button';button.textContent=name;button.dataset.plotAction=action;
   button.onclick=()=>tap(renderer.selected,action);
   $('plotActions').append(button);
  }
 }
 return {sync,open,close,init,stage};
})();
// Labels pass all pointer events through to the farm's gesture handling.
const FarmBuildings=(()=>{
 const buildings=()=>FarmArt.scene(state.home?.level||1).buildings;
 function bounds(object,rect=renderer.viewRect(),frame=$('farm').getBoundingClientRect()){
  const box=object.hitBounds;
  const first=renderer.worldToClient(box.left,box.top,rect),last=renderer.worldToClient(box.right,box.bottom,rect);
  const cx=(first.x+last.x)/2,cy=(first.y+last.y)/2;
  const width=Math.max(44,last.x-first.x),height=Math.max(44,last.y-first.y);
  const top=Math.max(frame.top+1,first.y-19);
  const visible=cx>=frame.left+22&&cx<=frame.right-22&&cy>=frame.top&&cy<=frame.bottom;
  return {cx,cy,width,height,top,visible};
 }
 function sync(){
  const stage=$('farm').parentElement.getBoundingClientRect();
  const level=state.home?.level||0;
  const rect=renderer.viewRect(),frame=$('farm').getBoundingClientRect();
  for(const object of buildings()){
   const key=object.id,label=$(key+'Sign'),b=bounds(object,rect,frame);
   label.hidden=!b.visible;
   if(!b.visible)continue;
   const text=key==='warehouse'?'Kho':homeDisplayName(state);
   const detail=key==='warehouse'?'Kho':level?text+' · Cấp '+level:text;
   if(label.title!==detail)label.title=detail;
   const limit=Math.max(36,Math.min(150,2*Math.min(b.cx-stage.left,stage.right-b.cx)-8));
   const maxWidth=Math.round(limit)+'px';
   if(label.style.maxWidth!==maxWidth)label.style.maxWidth=maxWidth;
   if(label.textContent!==text)label.textContent=text;
   const left=(b.cx-stage.left)+'px',top=(b.top-stage.top)+'px';
   if(label.style.left!==left)label.style.left=left;
   if(label.style.top!==top)label.style.top=top;
  }
 }
 function hit(e){
  const rect=renderer.viewRect(),frame=$('farm').getBoundingClientRect();
  for(const object of buildings()){
   const b=bounds(object,rect,frame);
   const onSprite=Math.abs(e.clientX-b.cx)<=b.width/2&&Math.abs(e.clientY-b.cy)<=b.height/2;
   const label=$(object.id+'Sign');
   const onLabel=b.visible&&!label.hidden&&Math.abs(e.clientX-b.cx)<=label.offsetWidth/2&&e.clientY>=b.top&&e.clientY<=b.top+label.offsetHeight;
   if(onSprite||onLabel)return object.id;
  }
 }
 function open(key){
  if(typeof ArchitectureArt!=='undefined'&&(key==='warehouse'||FeatureUnlock.available(key,state)))ArchitectureArt.enter(key);
  if(key==='warehouse')ExperienceUI.showFeature(key,$('farm'));
  else if(FeatureUnlock.available(key,state))ExperienceUI.switchArea(key,true);
  else{
   $('message').textContent='Nhà & Vườn mở ở cấp '+HomeCore.upgrades[1].player+'.';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('homeSign').animate([{background:'#895821'},{background:'#30593e'}],{duration:450});
  }
 }
 function dock(){
  const b=bounds(buildings().find(object=>object.id==='warehouse'));
  return b.visible?{x:b.cx,y:b.cy,width:0,height:0}:$('farmMenu').getBoundingClientRect();
 }
 return {sync,hit,open,dock};
})();
