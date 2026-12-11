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
 const profits=Object.fromEntries(rows.map(({key})=>[key,cropEconomics(key).profit]));
 const economy={};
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
  selector(seed,'seedRarity','Độ hiếm',ranks);
  selector(seed,'seedSoil','Loại đất',all('Tất cả loại đất',SOIL_TYPES.map(s=>[s.soil,s.name])));
  selector(seed,'seedRegion','Địa phương',locations);
  selector(seed,'seedSeason','Mùa phù hợp',all('Tất cả mùa',SEASONS.map((s,i)=>[String(i),s.name])));
  selector(seed,'seedOwned','Trạng thái',all('Tất cả trạng thái',[
   ['owned','Đã có hạt'],['unowned','Đã mở khóa, chưa có hạt'],['locked','Chưa mở khóa']]));
  selector(seed,'seedSort','Sắp xếp',sorts);
  selector(stock,'stockGroup','Nhóm nông sản',types);
  selector(stock,'stockRarity','Độ hiếm',ranks);
  selector(stock,'stockRegion','Địa phương',locations);
  selector(stock,'stockSort','Sắp xếp',[['default','Ưu tiên đang có'],['name','Tên A–Z'],['group','Loại nông sản'],
   ['rarity','Độ hiếm'],['quantity','Số lượng giảm dần'],['price','Giá bán'],['region','Địa phương']]);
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
  node.append(artIcon(key),text);
  let sell;
  if(isSeed){
   node.type='button';
   node.dataset.seed=key;
   node.onclick=()=>{
    kind=key;
    if(tool!=='batch'&&tool!=='smart')tool='plant';
    FarmCamera.farmMode();
    PlotDetails.close();controls();
    ExperienceUI.seedChosen();Newcomer.event("seed");
   };
  }else{
   node.dataset.crop=key;
   sell=document.createElement('button');
   sell.type='button';sell.setAttribute('aria-label','Bán '+crop.name);node.append(sell);
   sell.onclick=()=>{
    const q=state.inventory[key];
    if(!saveBlocked&&sellCrop(state,key,q)){
     Newcomer.event("sell",false);
     update();
     $('message').textContent=$('warehouseNotice').textContent='Đã bán '+crop.name+' · +'+money(q*crop.price);
     FarmFeedback.sale();
    }
   };
  }
  return {node,detail,sell};
 }

 function render(side,keepScroll=false,now=Date.now()){
  const isSeed=side==='seed';
  if(isSeed?$('seedRail').hidden:!$('warehouse').open)return;
  const view=ui[side],selected=renderer.selected;
  const index=field*25+(Number.isInteger(selected)?selected:0);
  const tokens=fold($(side+'Query').value).split(/\s+/).filter(Boolean);
  const group=$(isSeed?'cropCategory':'stockGroup').value;
  const rank=$(side+'Rarity').value,location=$(side+'Region').value;
  const soil=isSeed?$('seedSoil').value:'all',season=isSeed?$('seedSeason').value:'all';
  const seasonal=isSeed&&seasonalFilter?String(worldAt(now).season):null;
  const fitOnly=isSeed&&$('fitPlot').checked;
  if(isSeed)$('fitPlot').disabled=!Number.isInteger(selected);
  const status=isSeed?$('seedOwned').value:view.tab, sort=$(side+'Sort').value;
  const entries=[];
  for(const row of rows){
   const {key,crop}=row;
   if(!tokens.every(token=>row.search.includes(token))||
      (group!=='all'&&row.group!==group&&!(group==='fruit'&&row.group==='perennial'))||
      (rank!=='all'&&rarity(key)!==rank)||(location!=='all'&&(crop.region||'farm')!==location)||
      (soil!=='all'&&!row.soils.includes(soil))||(season!=='all'&&!row.seasons.includes(season))||
      (seasonal!==null&&!row.seasons.includes(seasonal)))continue;
   const qty=isSeed?stock(state,key):state.inventory[key]||0;
   const open=unlocked(state,key), ownership=qty?'owned':open?'unowned':'locked';
   if(status!=='all'&&status!==ownership)continue;
   const allowed=isSeed&&plantingAllowed(state,key,index);
   const fit=allowed?(soilFit(state,key,index)?2:1):0;
   if(fitOnly&&Number.isInteger(selected)&&fit!==2)continue;
   const canPlant=open&&allowed&&(qty>0||(!localCrop(key)&&state.coins>=crop.cost));
   const priority=qty&&canPlant?0:qty?1:canPlant?2:open?3:4;
   entries.push({row,qty,open,fit,priority,ownership});
  }
  economy[side]();
  const compare={
   profit:(a,b)=>profits[b.row.key]-profits[a.row.key],
   name:()=>0,level:(a,b)=>(a.row.crop.level||1)-(b.row.crop.level||1),
   rarity:(a,b)=>a.row.rank-b.row.rank,time:(a,b)=>a.row.crop.seconds-b.row.crop.seconds,
   cost:(a,b)=>a.row.crop.cost-b.row.crop.cost,price:(a,b)=>a.row.crop.price-b.row.crop.price,
   quantity:(a,b)=>b.qty-a.qty,fit:(a,b)=>b.fit-a.fit,group:(a,b)=>names.compare(a.row.group,b.row.group),
   region:(a,b)=>names.compare(a.row.region,b.row.region),
   default:isSeed?(a,b)=>a.priority-b.priority:(a,b)=>b.qty-a.qty
  }[sort];
  entries.sort((a,b)=>compare(a,b)||names.compare(a.row.crop.name,b.row.crop.name));
  const shown=entries.slice(0,view.limit),host=$(isSeed?'seeds':'warehouseList');
  for(const entry of shown){
   const {row,open,qty,ownership}=entry,{key,crop}=row;
   if(!view.nodes.has(key))view.nodes.set(key,item(row,isSeed));
   const card=view.nodes.get(key),id=rarity(key);
   const availability=qty?(isSeed?'Có '+qty+' hạt':'× '+qty):open?(isSeed?'Chưa có hạt':'Chưa sở hữu'):'Chưa mở khóa';
   const label=isSeed?availability+' · Cấp '+(crop.level||1)+(open&&!qty?(localCrop(key)?' · '+row.region:' · '+money(crop.cost)):'')
    :availability+' · '+money(crop.price)+'/đơn vị · '+row.region;
   if(card.detail.textContent!==label)card.detail.textContent=label;
   const title=badges[id]+' · '+row.region+' · '+row.soils.map(s=>SOIL_BY_ID[s].name).join(', ');
   if(card.node.dataset.stock!==ownership)card.node.dataset.stock=ownership;
   if(card.node.title!==title)card.node.title=title;
   if(isSeed){
    const active=key===kind&&(tool==='smart'||tool==='plant'||tool==='batch');
    if(card.node.disabled===open)card.node.disabled=!open;
    card.node.classList.toggle('active',active);
    if(card.node.getAttribute('aria-pressed')!==String(active))card.node.setAttribute('aria-pressed',String(active));
   }else{
    card.sell.hidden=!qty;
    card.sell.disabled=saveBlocked||!qty||!Number.isSafeInteger(state.coins+qty*crop.price);
    const sale='Bán · '+money(qty*crop.price);
    if(card.sell.textContent!==sale)card.sell.textContent=sale;
   }
  }
  const keys=shown.map(x=>x.row.key).join(',');
  if(keys!==view.keys){
   const scroll=host.closest('#seedPanel,#drawerContent'),top=scroll.scrollTop;
   const focus=document.activeElement,focusWithin=host.contains(focus);
   host.replaceChildren(...shown.map(x=>view.nodes.get(x.row.key).node));
   if(keepScroll||focusWithin)scroll.scrollTop=top;
   if(focusWithin&&focus.isConnected)focus.focus({preventScroll:true});
   view.keys=keys;
  }
  $(side+'More').hidden=shown.length>=entries.length;
  const summary=entries.length?shown.length+' / '+entries.length+' giống':'Không tìm thấy giống phù hợp.';
  if($(side+'Count').textContent!==summary)$(side+'Count').textContent=summary;
 }

 return {init,shopEconomy:()=>economy.shop(),seed:(now)=>render('seed',false,now),warehouse:()=>render('stock')};
})();
