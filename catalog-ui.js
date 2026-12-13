/* Display metadata and catalog controls. Crop economics and unlocks come from the model. */
const CropCatalog = (() => {
 const foodGroups={
  fruit:'strawberry whiteStrawberry blueberry watermelon cantaloupe pineapple dragonfruit grape passionfruit',
  perennial:'apple orange coffee tea heritageTea heritageOrange heritagePear heritageMulberry mango papaya guava pear banana pomelo lychee longan jackfruit coconut heritagePomelo lime heritagePomegranate avocado soursop heritagePeach',
  grain:'corn purpleCorn redCorn rice heritageRice sugarcane soybean'
 };
 const groupNames={vegetable:'Rau củ',fruit:'Cây ăn quả',grain:'Ngũ cốc',perennial:'Cây lâu năm',flower:'Hoa',ornamental:'Cây cảnh'};
 const badges={common:'Common · Thường',rare:'Rare · Hiếm',ultra:'Ultra Rare · Cực hiếm',heritage:'Heritage · Di sản'};
 const byFood=Object.fromEntries(Object.entries(foodGroups).flatMap(([g,keys])=>keys.split(' ').map(k=>[k,g])));
 const fold=value=>String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 const names=new Intl.Collator('vi',{sensitivity:'base'});
 const regions=Object.fromEntries(REGIONS.map(r=>[r.id,r.name]));
 const rows=Object.entries(CROPS).map(([key,crop])=>{
  const group=crop.category==='flower'||crop.category==='ornamental'?crop.category:byFood[key]||'vegetable';
  const rank=Object.keys(badges).indexOf(rarity(key));
  const soils=[...new Set([...crop.preferredSoils,...(crop.habitat?[crop.habitat.soil]:[])])];
  const seasons=SEASONS.map((s,i)=>s.crops.includes(key)?String(i):null).filter(s=>s!==null);
  const region=regions[crop.region]||'Nông trại';
  const search=fold([crop.name,key,groupNames[group],group==='perennial'?'Cây ăn quả':groupNames[group],
   badges[rarity(key)],region,...soils.map(s=>SOIL_BY_ID[s].name),...seasons.map(i=>SEASONS[i].name),
   'cấp '+(crop.level||1)].join(' '));
  return {key,crop,group,rank,soils,seasons,region,search};
 });
 const ingredients=new Set(Object.values(PRODUCTS).flatMap(recipe=>Object.keys(recipe.inputs)));
 const categories={home:'Nhà cửa',wear:'Trang phục & phụ kiện',flower:'Hoa',ornamental:'Cây cảnh',crop:'Nông sản',seed:'Hạt giống',ingredient:'Nguyên liệu',care:'Chăm sóc',product:'Chế biến',special:'Đặc biệt'};
 const stockRows=[
  ...rows.map(row=>({...row,type:'crop',types:['crop',...(['flower','ornamental'].includes(row.group)?[row.group]:[]),...(ingredients.has(row.key)?['ingredient']:[]),...(localCrop(row.key)?['special']:[])]})),
  ...rows.map(row=>({...row,type:'seed',types:['seed'],search:row.search+' hat giong'})),
  {key:'fertilizer',crop:{...GOODS.fertilizer,price:GOODS.fertilizer.cost},type:'care',types:['care'],search:'phan bon cham soc',rank:0,region:regions.farm},
  ...Object.entries(PRODUCTS).map(([key,item])=>({
   key,crop:item,type:'product',types:['product',...(ingredients.has(key)?['ingredient']:[])],
   search:fold(item.name+' chế biến'),rank:0,region:regions.farm
  }))
 ];
 function ownershipRows(items,type,icon){
  return Object.entries(items).filter(([key])=>key!=='none').map(([key,item])=>({
   key,crop:{...item,icon,price:item.cost},type,types:[type],rank:0,region:regions.farm,
   search:fold(item.name+' '+categories[type]+' '+key+' '+(item.slot||''))
  }));
 }
 stockRows.push(...ownershipRows(HomeCore.items,'home','🏡'),...ownershipRows(CharacterCore.items,'wear','👕'));
 function stockDetail(row,qty){
  const category=row.type==='crop'&&['flower','ornamental'].includes(row.group)?groupNames[row.group]:categories[row.type];
  const price=unitPrice(row);
  return qty+' · '+category+(row.group?' · '+badges[rarity(row.key)]:'')+
   (Number.isFinite(price)?' · '+money(price)+'/đơn vị':'');
 }
 const unitPrice=row=>row.type==='seed'?row.crop.cost:['crop','flower'].includes(row.type)?marketCropOffer(row.key).unit:row.crop.price;
 function inventoryQty(row){
  if(row.type==='home')return HomeCore.get(state).stock[row.key]||0;
  if(row.type==='wear')return Number(CharacterCore.get(state).owned.includes(row.key));
  return row.type==='seed'||row.type==='care'?stock(state,row.key):productCount(state,row.key);
 }
 const byKey=new Map(rows.map(row=>[row.key,row]));
 const profits=Object.fromEntries(rows.map(({key})=>[key,cropEconomics(key).profit]));
 const economy={};
 let seedPreview=null,seedOwner;
 const pageSize=24;
 const ui={seed:{limit:pageSize,nodes:new Map(),keys:''},stock:{limit:pageSize,nodes:new Map(),keys:'',tab:'owned'}};

 function selector(host,id,label,options){
  const wrap=document.createElement('label'),select=document.createElement('select');
  wrap.htmlFor=id;wrap.append(label);select.id=id;
  for(const [value,text] of options)select.add(new Option(text,value));
  wrap.append(select);host.append(wrap);
 }
 const all=(label,items)=>[['all',label],...items];
 const sorts=[['default','Ưu tiên sử dụng'],['name','Tên A–Z'],['level','Cấp mở khóa'],['cost','Giá hạt'],
  ['rarity','Độ hiếm'],['time','Thời gian lớn'],['profit','Lợi nhuận dự kiến'],['quantity','Số lượng giảm dần'],['fit','Độ phù hợp đất']];
 function init(){
  economy.seed=CropEconomyUI.init($('seedCount'),false);
  economy.stock=CropEconomyUI.init($('stockCount'),true);
  economy.shop=CropEconomyUI.init($('shopList'),true);
  const seed=$('seedFilters'),stock=$('stockFilters');
  const types=all('Tất cả nhóm',Object.entries(groupNames));
  const ranks=all('Tất cả độ hiếm',Object.entries(badges));
  const locations=all('Tất cả địa phương',Object.entries(regions));
  selector(seed,'cropCategory','Nhóm cây',types);
  for(const [id,label] of [['all','Tất cả'],['vegetable','Rau củ'],['grain','Ngũ cốc'],['fruit','Quả'],['flower','Hoa']]){
   const button=document.createElement('button');button.type='button';button.dataset.group=id;button.textContent=label;
   button.onclick=()=>{$('cropCategory').value=id;ui.seed.limit=pageSize;render('seed');};
   $('seedGroups').append(button);
  }
  $('seedConfirm').onclick=()=>{
   if(!selectPlantingSeed(seedPreview||kind))return;
   seedPreview=kind;
   render('seed');
   ExperienceUI.seedChosen();Newcomer.event('seed');
  };
  selector(seed,'seedRarity','Độ hiếm',ranks);
  selector(seed,'seedSoil','Loại đất',all('Tất cả loại đất',SOIL_TYPES.map(s=>[s.soil,s.name])));
  selector(seed,'seedRegion','Địa phương',locations);
  selector(seed,'seedSeason','Mùa phù hợp',all('Tất cả mùa',SEASONS.map((s,i)=>[String(i),s.name])));
  selector(seed,'seedOwned','Trạng thái',all('Tất cả trạng thái',[
   ['owned','Đã có hạt'],['unowned','Đã mở khóa, chưa có hạt'],['locked','Chưa mở khóa']]));
  selector(seed,'seedSort','Sắp xếp',sorts);
  selector(stock,'stockType','Nhóm vật phẩm',all('Tất cả vật phẩm',Object.entries(categories)));
  selector(stock,'stockGroup','Nhóm cây',types);
  const shop=$('shopFilters');
  selector(shop,'shopGroup','Nhóm cây',types);
  selector(shop,'shopRarity','Độ hiếm',ranks);
  selector(shop,'shopRegion','Địa phương',locations);
  selector(shop,'shopSoil','Loại đất',all('Tất cả loại đất',SOIL_TYPES.map(s=>[s.soil,s.name])));
  selector(stock,'stockRarity','Độ hiếm',ranks);
  selector(stock,'stockRegion','Địa phương',locations);
  selector(stock,'stockSeason','Mùa vụ',all('Tất cả mùa',SEASONS.map((s,i)=>[String(i),s.name])));
  for(const [id,label] of [['stockMinQty','Số lượng tối thiểu'],['stockMinValue','Giá trị tối thiểu']]){
   const wrap=document.createElement('label'),input=document.createElement('input');
   input.id=id;input.type='number';input.min='0';input.step='1';input.placeholder='0';
   input.addEventListener('input',()=>{ui.stock.limit=pageSize;render('stock');});
   wrap.append(label,input);stock.append(wrap);
  }
  selector(stock,'stockDirection','Thứ tự',[['default','Mặc định'],['asc','Tăng dần'],['desc','Giảm dần']]);
  selector(shop,'shopPrice','Giá mỗi hạt',[['all','Mọi mức giá'],['50000','Tối đa 50.000 đ'],['200000','Tối đa 200.000 đ'],['1000000','Tối đa 1.000.000 đ']]);
  selector(stock,'stockSort','Sắp xếp',[['default','Ưu tiên đang có'],['name','Tên A–Z'],['group','Loại nông sản'],
   ['rarity','Độ hiếm'],['quantity','Số lượng giảm dần'],['price','Đơn giá'],['value','Tổng giá trị giảm dần'],['region','Địa phương']]);
  for(const side of ['seed','stock']){
   const refresh=()=>{ui[side].limit=pageSize;render(side);};
   $(side+'Query').addEventListener('input',refresh);
   $(side+'Filters').addEventListener('change',refresh);
   $(side+'More').onclick=()=>{ui[side].limit+=pageSize;render(side,true);};
  }
  $('fitPlot').addEventListener('change',()=>{ui.seed.limit=pageSize;render('seed');});
  $('stockTabs').addEventListener('click',event=>{
   const b=event.target.closest('[data-stock]');
   if(!b)return;
   ui.stock.tab=b.dataset.stock;ui.stock.limit=pageSize;
   for(const tab of $('stockTabs').children)tab.setAttribute('aria-pressed',String(tab===b));
   render('stock');
  });
 }

 function item(row,isSeed){
  const {key,crop}=row;
  const node=document.createElement(isSeed?'button':'div');
  node.dataset.rarity=rarity(key);
  node.className=isSeed?'seed-line':'shop-row stock-line';
  const text=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent=crop.name;text.append(title,detail);
  if(Object.hasOwn(CROPS,key)&&!['home','wear'].includes(row.type))node.append(artIcon(key,isSeed||row.type==='seed'?'packet':'produce'));
  else {const icon=document.createElement('span');icon.textContent=crop.icon;node.append(icon);}
  node.append(text);
  let sell;
  if(isSeed){
   node.type='button';
   node.dataset.seed=key;
   node.onclick=()=>{
    seedPreview=key;
    render('seed',true);
   };
  }else{
   const description=()=>stockDetail(row,'Đang có '+inventoryQty(row));
   if(row.type==='crop'){
    node.dataset.crop=key;
    sell=document.createElement('button');
    sell.type='button';sell.setAttribute('aria-label','Chọn bán '+crop.name);
    sell.textContent='Chọn bán';node.append(sell);
    sell.onclick=()=>WarehouseSale.show(crop.name,description,key);
   }
   const link=document.createElement('a');link.href='#stockItem';link.textContent=title.textContent;
   title.replaceChildren(link);
   link.onclick=event=>{event.preventDefault();WarehouseSale.show(crop.name,description,row.type==='crop'?key:'');};
  }
  return {node,detail,sell};
 }

 function render(side,keepScroll=false,now=Date.now()){
  const isSeed=side==='seed';
  if(isSeed&&seedOwner!==state){seedOwner=state;seedPreview=kind;}
  if(isSeed?$('seedRail').hidden:!$('warehouse').open)return;
  const view=ui[side],selected=renderer.selected;
  const index=field*farmSlots(state)+(Number.isInteger(selected)?selected:0);
  const tokens=fold($(side+'Query').value).split(/\s+/).filter(Boolean);
  const group=$(isSeed?'cropCategory':'stockGroup').value;
  const rank=$(side+'Rarity').value,location=$(side+'Region').value;
  const soil=isSeed?$('seedSoil').value:'all',season=$(isSeed?'seedSeason':'stockSeason').value;
  const seasonal=isSeed&&seasonalFilter?String(worldAt(now).season):null;
  const fitOnly=isSeed&&$('fitPlot').checked;
  if(isSeed)$('fitPlot').disabled=!Number.isInteger(selected);
  const status=isSeed?$('seedOwned').value:view.tab, sort=$(side+'Sort').value;
  const level=1+Math.floor(state.xp/100);
  const groupOpen=row=>row.type==='home'?FeatureUnlock.available('home',state):
   row.type==='wear'?FeatureUnlock.available('character',state):
   row.type!=='product'||FeatureUnlock.available('productionPanel',state)||inventoryQty(row)>0;
  if(!isSeed){
   const enabled=new Set(['crop','seed','care']);
   if(FeatureUnlock.available('home',state))enabled.add('home');
   if(FeatureUnlock.available('character',state))enabled.add('wear');
   for(const group of ['flower','ornamental'])if(rows.some(row=>row.group===group&&(unlocked(state,row.key)||state.inventory[row.key])))enabled.add(group);
   if(FeatureUnlock.available('productionPanel',state)){enabled.add('ingredient');enabled.add('product');}
   if(rows.some(({key})=>localCrop(key)&&(unlocked(state,key)||state.inventory[key])))enabled.add('special');
   for(const option of $('stockType').options)option.hidden=option.value!=='all'&&!enabled.has(option.value);
   if($('stockType').selectedOptions[0]?.hidden)$('stockType').value='all';
  }
  const type=isSeed?'all':$('stockType').value;
  const minQty=isSeed?0:Math.max(0,$('stockMinQty').valueAsNumber||0);
  const minValue=isSeed?0:Math.max(0,$('stockMinValue').valueAsNumber||0);
  const entries=[];
  for(const row of isSeed?rows:stockRows){
   const {key,crop}=row;
   if(!isSeed&&(!groupOpen(row)||(type!=='all'&&!row.types.includes(type))))continue;
   if(!tokens.every(token=>row.search.includes(token))||
      (group!=='all'&&row.group!==group&&!(group==='fruit'&&row.group==='perennial'))||
      (rank!=='all'&&rarity(key)!==rank)||(location!=='all'&&(crop.region||'farm')!==location)||
      (soil!=='all'&&!row.soils.includes(soil))||(season!=='all'&&!row.seasons?.includes(season))||
      (seasonal!==null&&!row.seasons.includes(seasonal)))continue;
   const qty=isSeed?stock(state,key):inventoryQty(row);
   if(!isSeed&&(qty<minQty||qty*unitPrice(row)<minValue))continue;
   const open=row.type==='home'?HomeCore.get(state).level>=crop.level:row.type==='wear'?level>=crop.level:row.type==='care'||(row.type==='product'?level>=FACTORIES[crop.machine].level||!!state.production?.machines[crop.machine]:unlocked(state,key)), ownership=qty?'owned':open?'unowned':'locked';
   if(status!=='all'&&status!==ownership)continue;
   const allowed=isSeed&&plantingAllowed(state,key,index);
   const fit=allowed?(soilFit(state,key,index)?2:1):0;
   if(fitOnly&&Number.isInteger(selected)&&fit!==2)continue;
   const canPlant=open&&allowed&&(qty>0||(!localCrop(key)&&state.coins>=crop.cost));
   const priority=qty&&canPlant?0:qty?1:canPlant?2:open?3:4;
   entries.push({row,qty,open,fit,priority,ownership});
  }
  economy[side]();
  if(isSeed){
   const crop=CROPS[seedPreview||kind], key=seedPreview||kind;
   const preview=$('seedPreviewArt');
   if(preview.dataset.crop!==key){preview.dataset.crop=key;preview.replaceChildren(artIcon(key));}
   const info=(key===kind?'Đang chọn trồng · ':'Đang xem · ')+stock(state,key)+' hạt trong Kho · '+money(crop.cost)+'/hạt · '+crop.seconds+' giây · '+badges[rarity(key)]+
    (unlocked(state,key)?'':' · '+(!crop.heritage&&!crop.ultra?'Cần cấp '+(crop.level||1):'Cần mở khóa giống ở địa phương'));
   setText('seedSeasonHint',cropSeasonGuidance(key,now));
   if($('seedPreviewName').textContent!==crop.name)$('seedPreviewName').textContent=crop.name;
   if($('seedPreviewInfo').textContent!==info)$('seedPreviewInfo').textContent=info;
   $('seedConfirm').disabled=!unlocked(state,key);
   for(const button of $('seedGroups').children)button.setAttribute('aria-pressed',String(button.dataset.group===group));
  }
  const compare={
   profit:(a,b)=>profits[b.row.key]-profits[a.row.key],
   name:()=>0,level:(a,b)=>(a.row.crop.level||1)-(b.row.crop.level||1),
   rarity:(a,b)=>a.row.rank-b.row.rank,time:(a,b)=>a.row.crop.seconds-b.row.crop.seconds,
   value:(a,b)=>b.qty*unitPrice(b.row)-a.qty*unitPrice(a.row),
   cost:(a,b)=>a.row.crop.cost-b.row.crop.cost,price:(a,b)=>unitPrice(a.row)-unitPrice(b.row),
   quantity:(a,b)=>b.qty-a.qty,fit:(a,b)=>b.fit-a.fit,group:(a,b)=>names.compare(a.row.group||'',b.row.group||''),
   region:(a,b)=>names.compare(a.row.region,b.row.region),
   default:isSeed?(a,b)=>a.priority-b.priority:(a,b)=>b.qty-a.qty
  }[sort];
  const direction=isSeed?'default':$('stockDirection').value;
  const defaultDescending=['value','quantity','default'].includes(sort);
  const order=direction==='default'||sort==='name'?1:(direction==='desc')===defaultDescending?1:-1;
  entries.sort((a,b)=>order*compare(a,b)||names.compare(a.row.crop.name,b.row.crop.name)*(sort==='name'&&direction==='desc'?-1:1));
  const shown=entries.slice(0,view.limit),host=$(isSeed?'seeds':'warehouseList');
  for(const entry of shown){
   const {row,open,qty,ownership}=entry,{key,crop}=row;
   const itemKey=isSeed?key:row.type+':'+key;
   if(!view.nodes.has(itemKey))view.nodes.set(itemKey,item(row,isSeed));
   const card=view.nodes.get(itemKey),id=rarity(key);
   const availability=qty?(isSeed?'Có '+qty+' hạt':'× '+qty):open?(isSeed?'Chưa có hạt':'Chưa sở hữu'):'Chưa mở khóa';
   const label=isSeed?money(crop.cost)+' · '+crop.seconds+' giây · '+(open?(qty?'Có '+qty+' · ':'')+badges[rarity(key)]:'Cấp '+(crop.level||1)+' · '+badges[rarity(key)])
    :stockDetail(row,availability);
   if(card.detail.textContent!==label)card.detail.textContent=label;
   const title=badges[id]+' · '+row.region+(row.soils?' · '+row.soils.map(s=>SOIL_BY_ID[s].name).join(', '):'');
   if(card.node.dataset.stock!==ownership)card.node.dataset.stock=ownership;
   if(card.node.title!==title)card.node.title=title;
   if(isSeed){
    const active=key===(seedPreview||kind);
    if(card.node.disabled===open)card.node.disabled=!open;
    card.node.classList.toggle('active',active);
    card.node.classList.toggle('seed-current',key===kind);
    if(card.node.getAttribute('aria-pressed')!==String(active))card.node.setAttribute('aria-pressed',String(active));
   }else if(card.sell){
    card.sell.hidden=!qty;
    card.sell.disabled=saveBlocked||!qty||!Number.isSafeInteger(state.coins+qty*unitPrice(row));

   }
  }
  const keyOf=({row})=>isSeed?row.key:row.type+':'+row.key;
  const keys=shown.map(keyOf).join(',');
  if(keys!==view.keys){
   const scroll=host.closest('#seedPanel,#drawerContent'),top=scroll.scrollTop;
   const focus=document.activeElement,focusWithin=host.contains(focus);
   const nodes=shown.map(x=>view.nodes.get(keyOf(x)).node);
   const wanted=new Set(nodes);
   for(const child of Array.from(host.children))if(!wanted.has(child))child.remove();
   for(const [i,node] of nodes.entries()){
    if(host.children[i]!==node)host.insertBefore(node,host.children[i]||null);
   }
   if(keepScroll||focusWithin)scroll.scrollTop=top;
   if(focusWithin&&focus.isConnected)focus.focus({preventScroll:true});
   view.keys=keys;
  }
  $(side+'More').hidden=shown.length>=entries.length;
  const summary=entries.length?shown.length+' / '+entries.length+(isSeed?' giống':' vật phẩm'):'Không tìm thấy kết quả phù hợp.';
  if($(side+'Count').textContent!==summary)$(side+'Count').textContent=summary;
 }

 function shopFilter(){
  const unlockedOnly=$('shopUnlocked').checked,price=$('shopPrice').value;
  const tokens=fold($('shopQuery').value).split(/\s+/).filter(Boolean);
  const group=$('shopGroup').value,soil=$('shopSoil').value,region=$('shopRegion').value,rank=$('shopRarity').value;
  return key=>{
   if(unlockedOnly&&key!=='fertilizer'&&!unlocked(state,key))return false;
   const row=byKey.get(key),search=row?row.search:fold(GOODS[key].name);
   return (price==='all'||GOODS[key].cost<=Number(price))&&tokens.every(token=>search.includes(token))&&
    (group==='all'||row?.group===group)&&
    (soil==='all'||row?.soils.includes(soil))&&
    (region==='all'||(row?.crop.region||'farm')===region)&&
    (rank==='all'||rarity(key)===rank);
  };
 }
 return {init,beginSeedPick:()=>{seedPreview=kind;},shopFilter,botanicalRows:rows,groupNames,rarityNames:badges,regions,fold,selector,shopEconomy:()=>economy.shop(),seed:(now)=>render('seed',false,now),warehouse:()=>render('stock')};
})();
