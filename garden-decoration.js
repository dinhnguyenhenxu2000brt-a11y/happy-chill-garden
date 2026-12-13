/* Purchased presets keep their old flags. Layout entries only store new items and preset overrides. */
const GardenDecoration=(()=>{
 const prices=Object.freeze({
  'tree-summer':85000,'tree-spring':100000,'tree-autumn':100000,hydrangea:42000,
  'grass-texture':14000,'meadow-flowers':23000,rocks:24000,fence:28000,'stepping-stones':18000,
  flowers:DECOR.flowers.cost,bench:DECOR.bench.cost,lantern:DECOR.lantern.cost
 });
 const offerings=FarmArt.assets.filter(a=>a.placement&&Object.hasOwn(prices,a.id));
 const names=['Đồng cỏ phía bắc','Đồng cỏ phía tây','Đồng cỏ phía đông','Đồng cỏ phía nam'];
 const empty=Object.freeze({version:1,next:1,items:Object.freeze([]),overrides:Object.freeze({})});
 const data=s=>s.gardenLayout??empty;
 const safe=n=>Number.isSafeInteger(n)&&n>=0;
 const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const same=(a,b)=>a===b||!!a&&!!b&&a.field===b.field&&a.x===b.x&&a.y===b.y&&a.flip===b.flip&&a.scale===b.scale;
 const cache=new WeakMap();
 const presetId=(f,assetId)=>'p'+f+':'+assetId;
 const presetPose=(object,f)=>({field:f,x:object.x,y:object.y,flip:false,scale:1});
 function presets(s){
  const items=[];
  for(let f=0;f<fieldCount(s);f++)for(const o of FarmArt.gardenObjects){
   if(s.decor?.[f]?.[o.assetId])items.push({id:presetId(f,o.assetId),assetId:o.assetId,pose:presetPose(o,f),preset:true});
  }
  return items;
 }
 function layout(s){
  const d=data(s),signature=Array.from({length:fieldCount(s)},(_,f)=>
   FarmArt.gardenObjects.reduce((mask,o,i)=>mask|(s.decor?.[f]?.[o.assetId]?1<<i:0),0)).join('');
  const previous=cache.get(s);
  if(previous?.source===d&&previous.signature===signature)return previous;
  const items=presets(s).map(o=>Object.hasOwn(d.overrides,o.id)?{...o,pose:d.overrides[o.id]}:o).concat(d.items);
  const byId=new Map(items.map(o=>[o.id,o])),objects=[],counts=new Map(),visuals=new Map();
  for(const item of items){
   const n=counts.get(item.assetId)||{owned:0,placed:0,free:0};
   n.owned++;n[item.pose?'placed':'free']++;counts.set(item.assetId,n);
   if(!item.pose)continue;
   const {x,y,field}=item.pose,old=previous?.byId.get(item.id);
   const object=old?.assetId===item.assetId&&same(old.pose,item.pose)?previous.visuals.get(item.id):
    FarmArt.decorationVisual(item.id,item.assetId,x,y,item.pose);
   visuals.set(item.id,object);
   (objects[field]||=[]).push(object);
  }
  const layers=new Map();
  for(const [key,value] of previous?.layers||[]){
   const f=key%4,old=previous.objects[f]||[],next=objects[f]||[];
   if(old.length===next.length&&old.every((o,i)=>o===next[i]))layers.set(key,value);
  }
  const result={source:d,signature,items,byId,objects,counts,visuals,layers};
  cache.set(s,result);
  return result;
 }
 function layers(s,f,tier){
  const view=layout(s),key=tier*4+f;
  if(!view.layers.has(key)){
   const base=FarmArt.scene(tier).layers;
   const sorted=view.objects[f]?base.concat(view.objects[f]).sort((a,b)=>a.depth-b.depth||a.id.localeCompare(b.id)):base;
   view.layers.set(key,sorted);
  }
  return view.layers.get(key);
 }
 function check(s,item,pose){
  if(!safe(pose?.field)||pose.field>=fieldCount(s))return {reason:'locked'};
  return FarmArt.placementResult(item.id,item.assetId,pose.x,pose.y,pose,
   (layout(s).objects[pose.field]||[]).filter(o=>o.id!==item.id));
 }
 function buy(s,assetId){
  const d=data(s),cost=prices[assetId];
  if(!Object.hasOwn(prices,assetId)||!safe(s.coins)||s.coins<cost||!safe(d.next+1))return false;
  const item={id:'d'+d.next,assetId,pose:null};
  s.gardenLayout={...d,next:d.next+1,items:d.items.concat(item)};
  s.coins-=cost;
  return true;
 }
 function commit(s,id,pose,expected){
  const d=data(s),item=layout(s).byId.get(id);
  if(!item||!same(item.pose,expected)||same(item.pose,pose))return false;
  if(pose&&(!record(pose)||!Number.isInteger(pose.x)||!Number.isInteger(pose.y)||typeof pose.flip!=='boolean'||!Number.isFinite(pose.scale)||check(s,item,pose).reason))return false;
  const next=pose?{field:pose.field,x:pose.x,y:pose.y,flip:pose.flip,scale:pose.scale}:null;
  s.gardenLayout=item.preset?{...d,overrides:{...d.overrides,[id]:next}}:
   {...d,items:d.items.map(o=>o.id===id?{...o,pose:next}:o)};
  return true;
 }
 function valid(s){
  const d=s.gardenLayout;
  if(d===undefined)return true;
  if(!record(d)||d.version!==1||!safe(d.next)||d.next<1||!Array.isArray(d.items)||!record(d.overrides))return false;
  const known=presets(s),byId=new Map(known.map(o=>[o.id,o])),seen=new Set(),occupied=[];
  function accept(item,pose){
   if(pose===null)return true;
   if(!record(pose)||!safe(pose.field)||pose.field>=fieldCount(s)||!Number.isInteger(pose.x)||!Number.isInteger(pose.y)||
    typeof pose.flip!=='boolean'||!Number.isFinite(pose.scale))return false;
   const list=occupied[pose.field]||=([]);
   const result=FarmArt.placementResult(item.id,item.assetId,pose.x,pose.y,pose,list);
   if(result.reason)return false;
   list.push(result.object);
   return true;
  }
  for(const [id,pose] of Object.entries(d.overrides)){
   if(!byId.has(id)||!accept(byId.get(id),pose))return false;
  }
  for(const item of d.items){
   if(!record(item)||!Object.hasOwn(prices,item.assetId)||typeof item.id!=='string'||!/^d[1-9][0-9]*$/.test(item.id)||
    !safe(Number(item.id.slice(1)))||Number(item.id.slice(1))>=d.next||seen.has(item.id)||!accept(item,item.pose))return false;
   seen.add(item.id);
  }
  return true;
 }

 let enabled=false,sessionState=null,sessionField=-1,selected=null,expected=null,point=null,editing=false,busy=false;
 let pickerObjects=null;
 const active=()=>enabled&&sessionState===state&&!$('farmWorkspace').hidden;
 const placementMessage={outside:'Ngoài ranh giới bản đồ.',protected:'Chỉ đặt trong khoảng đất trang trí. Ruộng, lối đi, công trình và mặt nước được bảo vệ.',
  occupied:'Vị trí này chồng lên một vật thể.',locked:'Ruộng này chưa mở.',invalid:'Kích thước hoặc hướng không hợp lệ.'};
 function currentPlan(){
  if(!active()||!editing||!point||!selected)return null;
  return check(state,selected,point);
 }
 function text(node,value){if(node.textContent!==value)node.textContent=value;}
 function refresh(){
  if(!enabled)return;
  if(sessionState!==state){exit();return;}
  if(sessionField!==field){sessionField=field;selected=expected=point=null;editing=false;}
  const plan=currentPlan(),asset=selected&&FarmArt.assetFor(selected.assetId);
  const objects=layout(state).objects[field],picker=$('decorPlaced');
  if(pickerObjects!==objects){
   pickerObjects=objects;
   picker.replaceChildren(new Option('Vật thể đã đặt',''),...(objects||[]).map((o,i)=>
    new Option(FarmArt.assetFor(o.assetId).name+' · '+(i+1),o.id)));
  }
  picker.hidden=!objects?.length;
  if(picker.value!==(selected?.pose?selected.id:''))picker.value=selected?.pose?selected.id:'';
  const counts=asset&&layout(state).counts.get(asset.id);
  text($('decorSelected'),asset?asset.name+' · Còn '+(counts?.free||0)+' trong Kho':'Chọn vật phẩm trong Kho hoặc chạm vật thể đã đặt.');
  text($('decorStatus'),plan?placementMessage[plan.reason]||'Vị trí hợp lệ. Nhấn Xác nhận để lưu.':
   editing?'Chạm một vị trí trong khoảng đất trang trí.':selected?'Chọn Di chuyển, Đổi hướng hoặc Thu hồi.':'');
  $('decorBar').dataset.status=plan?.reason||'';
  $('decorCommit').hidden=!editing;
  $('decorCommit').disabled=saveBlocked||busy||!plan||!!plan.reason;
  $('decorMove').hidden=!selected?.pose||editing;
  $('decorRetrieve').hidden=!selected?.pose||editing;
  $('decorFlip').hidden=!selected||(editing&&!point)||asset?.placement.orientation!=='mirror-x';
  $('decorScale').hidden=!editing;
  $('decorCancel').hidden=!selected;
 }
 function enter(){
  if(saveBlocked)return;
  if(!active()){
   if(tool==='batch')setFarmTool('smart');
   PlotDetails.close();ExperienceUI.closeSeeds();
   enabled=true;sessionState=state;sessionField=field;
   $('farmArea').dataset.decor='true';$('decorBar').hidden=false;
  }
  refresh();FarmCamera.viewportChanged();$('farm').focus({preventScroll:true});
 }
 function exit(){
  if(!enabled)return;
  enabled=false;selected=expected=point=null;editing=false;
  $('farmArea').dataset.decor='false';$('decorBar').hidden=true;
  requestDraw();
 }
 function clear(){
  selected=expected=point=null;editing=false;refresh();requestDraw();
 }
 function choose(assetId){
  const item=layout(state).items.find(o=>o.assetId===assetId&&!o.pose);
  if(!item||saveBlocked)return;
  const drawer=$('featureDrawer');
  if(drawer.open)drawer.close();
  ExperienceUI.switchArea('farm');enter();selected=item;expected=null;editing=true;
  point=null;$('decorSize').value='1';
  refresh();requestDraw();
 }
 function location(x,y){
  const flip=point?.flip??expected?.flip??false;
  point={field,x:Math.round(x),y:Math.round(y),flip,scale:Number($('decorSize').value)};
  refresh();requestDraw();
 }
 function tap(event){
  if(!active())return;
  refresh();
  const p=renderer.clientToWorld(event.clientX,event.clientY);
  if(editing){location(p.x,p.y);return;}
  const objects=layout(state).objects[field]||[];
  const view=renderer.viewRect(),padX=22*renderer.frameWidth/view.width/renderer.zoom,padY=22*460/view.height/renderer.zoom;
  const found=objects.filter(o=>o.bounds.left<=p.x&&p.x<=o.bounds.right&&o.bounds.top<=p.y&&p.y<=o.bounds.bottom||
   Math.abs(o.x-p.x)<=padX&&Math.abs(o.y-p.y)<=padY).sort((a,b)=>b.depth-a.depth||a.id.localeCompare(b.id))[0];
  if(!found){clear();return;}
  selectObject(found.id);
 }
 function selectObject(id){
  selected=layout(state).byId.get(id);
  if(!selected?.pose){clear();return;}
  expected=selected.pose;point=null;editing=false;
  $('decorSize').value=String(expected.scale);
  refresh();requestDraw();
 }
 function marker(){
  const plan=currentPlan();
  if(plan)return plan;
  const object=active()&&!editing&&selected?.pose&&layout(state).visuals.get(selected.id);
  return object?{object,outlineOnly:true}:null;
 }
 async function change(){
  if(saveBlocked||busy||!selected||!point)return;
  busy=true;
  try{
   const id=selected.id,target={...point},prior=expected,name=FarmArt.assetFor(selected.assetId).name;
   if(!await GameDialog.ask(()=>({title:prior?'Di chuyển trang trí':'Đặt trang trí',
    details:[['Vật phẩm',name],['Ruộng',target.field+1]],
    issue:selected?.id!==id?'Vật phẩm đã thay đổi.':check(state,selected,target).reason}))||
    !commit(state,id,target,prior)){refresh();return;}
   const assetId=selected.assetId;
   const assigned=layout(state).byId.get(selected.id);
   if(!expected&&['fence','stepping-stones'].includes(assetId)){
    selected=layout(state).items.find(o=>o.assetId===assetId&&!o.pose)||assigned;
   }else selected=assigned;
   expected=selected.pose;editing=!expected;point=null;update();livingFeedback($('decorBar'),'item');
  }finally{busy=false;refresh();}
 }
 function key(event){
  if(!active()||!editing||event.shiftKey)return false;
  if(event.key==='Enter'||event.key===' '){
   if(!event.repeat)change();return true;
  }
  const offsets={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};
  if(!Object.hasOwn(offsets,event.key))return false;
  const view=renderer.worldViewport(),[dx,dy]=offsets[event.key];
  location((point?.x??(view.left+view.right)/2)+dx,(point?.y??(view.top+view.bottom)/2)+dy);
  return true;
 }
 const thumbnails=new Map();
 let thumbCanvas;
 function thumbnail(asset){
  const img=document.createElement('img');img.width=50;img.height=39;img.alt='';
  if(!thumbnails.has(asset.id)){
   thumbCanvas??=Object.assign(document.createElement('canvas'),{width:170,height:132});
   FarmArt.drawPreview(thumbCanvas,asset,0,1);
   thumbnails.set(asset.id,thumbCanvas.toDataURL());
  }
  img.src=thumbnails.get(asset.id);return img;
 }
 const rows={shop:new Map(),warehouse:new Map()};
 function renderPanel(kind){
  const host=$(kind==='shop'?'decorShop':'decorStock');
  if(!host.open||!$(kind).open)return;
  const list=host.querySelector('.decor-items'),group=host.querySelector('select');
  if(group.options.length===1){
   const keys=[...new Set(offerings.map(a=>a.category))];
   group.append(...keys.map(k=>new Option(FarmArt.categories[k],k)));
  }
  const counts=layout(state).counts;
  let any=false;
  for(const asset of offerings){
   const n=counts.get(asset.id)||{owned:0,placed:0,free:0};
   const show=(kind==='shop'||n.owned>0)&&(group.value==='all'||group.value===asset.category);
   if(!show&&!rows[kind].has(asset.id))continue;
   if(!rows[kind].has(asset.id)){
    const row=document.createElement('div'),body=document.createElement('div'),name=document.createElement('strong');
    const desc=document.createElement('small'),button=document.createElement('button');
    row.className='shop-row decor-row';row.dataset.asset=asset.id;button.type='button';name.textContent=asset.name;
    body.append(name,desc);row.append(thumbnail(asset),body,button);list.append(row);
    button.onclick=async e=>{
     if(e.detail>1||saveBlocked||busy)return;
     if(kind==='warehouse'){choose(asset.id);return;}
     busy=true;
     try{
      const owner=state;
      if(await GameDialog.ask({title:'Mua '+asset.name,type:'transaction',cost:prices[asset.id],accept:'Xác nhận mua'})&&state===owner&&!saveBlocked&&buy(state,asset.id)){
       update();text($('shopStatus'),'Đã mua '+asset.name+'. Vật phẩm đã vào Kho.');
      }
     }finally{busy=false;renderPanel(kind);}
    };
    rows[kind].set(asset.id,{row,desc,button});
   }
   const {row,desc,button}=rows[kind].get(asset.id);
   row.hidden=!show;if(!show)continue;
   any=true;
   text(desc,FarmArt.categories[asset.category]+' · Có '+n.owned+' · Đang đặt '+n.placed+' · Còn '+n.free);
   text(button,kind==='shop'?'Mua '+money(prices[asset.id]):'Chọn đặt');
   button.disabled=saveBlocked||busy||(kind==='shop'?state.coins<prices[asset.id]:!n.free);
  }
  host.querySelector('.decor-empty').hidden=any;
 }
 function show(kind){
  ExperienceUI.showFeature(kind);
  $(kind==='shop'?'decorShop':'decorStock').open=true;
  renderPanel(kind);
 }
 function sync(){refresh();renderPanel('shop');renderPanel('warehouse');}
 function init(){
  for(const [kind,id] of [['shop','decorShop'],['warehouse','decorStock']]){
   $(id).addEventListener('toggle',()=>renderPanel(kind));
   $(id).querySelector('select').onchange=()=>renderPanel(kind);
  }
  $('decorZone').append(...names.map((name,i)=>new Option(name,i)));
  $('decorZone').onchange=()=>{
   const p=FarmArt.terrain.clearings[$('decorZone').value];
   if(!p)return;
   FarmCamera.focusWorld((p.left+p.right)/2,(p.top+p.bottom)/2);
   $('decorZone').value='';
  };
  $('decorOpenStock').onclick=()=>show('warehouse');
  $('decorOpenShop').onclick=()=>show('shop');
  $('decorShopStock').onclick=()=>show('warehouse');
  $('decorStockShop').onclick=()=>show('shop');
  $('decorPlaced').onchange=()=>{
   selectObject($('decorPlaced').value);
   if(selected?.pose)FarmCamera.focusWorld(selected.pose.x,selected.pose.y);
  };
  $('decorMove').onclick=()=>{
   if(!selected?.pose)return;
   editing=true;point={...expected};refresh();requestDraw();
  };
  $('decorFlip').onclick=()=>{
   if(saveBlocked||busy||!selected)return;
   if(!editing&&expected){
    const flipped={...expected,flip:!expected.flip};
    if(check(state,selected,flipped).reason){editing=true;point=flipped;refresh();requestDraw();return;}
    if(commit(state,selected.id,flipped,expected)){
     selected=layout(state).byId.get(selected.id);expected=selected.pose;update();
    }
    return;
   }
   if(!point)return;
   point={...point,flip:!point.flip};refresh();requestDraw();
  };
  $('decorSize').onchange=()=>{if(point){point={...point,scale:Number($('decorSize').value)};refresh();requestDraw();}};
  $('decorRetrieve').onclick=async e=>{
   if(e.detail>1||saveBlocked||!selected?.pose)return;
   const id=selected.id,prior=expected;
   if(!await GameDialog.ask({title:'Cất vật phẩm trang trí',message:FarmArt.assetFor(selected.assetId).name})||
    !commit(state,id,null,prior))return;
   clear();update();GameDialog.toast('Đã cất vật phẩm trang trí.');
  };
  $('decorCommit').onclick=e=>{if(e.detail<=1)change();};
  $('decorCancel').onclick=()=>{
   if(editing&&expected){editing=false;point=null;refresh();requestDraw();}
   else clear();
  };
  $('decorExit').onclick=()=>{exit();$('farm').focus({preventScroll:true});};
 }
 return {active,enter,exit,clear,tap,key,marker,init,sync,layers,layout,valid,buy,commit,check,offerings,prices,show,
  escape(){if(selected)clear();else exit();}};
})();
