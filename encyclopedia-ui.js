/* The existing collection owns rewards and persistence. This panel reads the crop catalog. */
const BotanicalEncyclopedia=(()=>{
 const rows=CropCatalog.botanicalRows;
 const {groupNames,rarityNames,regions,fold,selector}=CropCatalog;
 const statuses={owned:'Đã sưu tầm',open:'Chưa sưu tầm',locked:'Chưa mở khóa'};
 const buttons=new Map();
 let selected=null, lastState, signature='', visibleKeys='', listTop=0, drawerTop=0;
 const assign=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
 const status=(row,claimed)=>claimed.has(row.key)?'owned':unlocked(state,row.key)?'open':'locked';
 function options(host,id,label,entries){
  selector(host,id,label,[['all','Tất cả'],...entries]);
 }
 function init(){
  const host=$('collectionFilters');
  options(host,'collectionRarity','Độ hiếm',Object.entries(rarityNames));
  options(host,'collectionGroup','Nhóm cây',Object.entries(groupNames));
  options(host,'collectionRegion','Địa phương',Object.entries(regions));
  options(host,'collectionSoil','Đất',SOIL_TYPES.map(d=>[d.soil,d.name]));
  options(host,'collectionSeason','Mùa vụ',SEASONS.map((d,i)=>[String(i),d.name]));
  options(host,'collectionState','Tiến độ',Object.entries(statuses));
  host.addEventListener('change',refreshList);
  $('collectionQuery').addEventListener('input',refreshList);
  $('collectionProgress').addEventListener('toggle',()=>{
   if($('collectionProgress').open)renderProgress(new Set(state.collection));
  });
  $('collectionBack').onclick=()=>{
   const previous=selected;selected=null;
   $('collectionProfile').hidden=true;$('collectionCatalog').hidden=false;
   refreshList(false);
   $('collectionList').scrollTop=listTop;
   $('drawerContent').scrollTop=drawerTop;
   buttons.get(previous.key)?.focus({preventScroll:true});
  };
  $('collectionClaim').onclick=()=>{
   if(!selected)return;
   const key=selected.key,reward=collectionReward(key);
   GameDialog.reward(CROPS[key].name,()=>{
    if(!claimCollection(state,key))return false;
    update();assign('collectionNotice','Đã nhận thưởng bộ sưu tập.');return true;
   },[['Tiền thưởng',money(reward.coins)],['Điểm',reward.points]]);
  };
 }
 function refreshList(reset=true){
  const claimed=new Set(state.collection);
  const group=$('collectionGroup').value,region=$('collectionRegion').value,soil=$('collectionSoil').value;
  const season=$('collectionSeason').value,rank=$('collectionRarity').value,wanted=$('collectionState').value;
  const tokens=fold($('collectionQuery').value).split(/\s+/).filter(Boolean);
  const shown=rows.filter(row=>
   tokens.every(token=>row.search.includes(token)) &&
   (group==='all'||group===row.group||(group==='fruit'&&row.group==='perennial')) &&
   (region==='all'||region===(row.crop.region||'farm')) &&
   (soil==='all'||row.soils.includes(soil)) &&
   (season==='all'||row.seasons.includes(season)) &&
   (rank==='all'||rank===rarity(row.key)) &&
   (wanted==='all'||wanted===status(row,claimed)));
  const list=$('collectionList');
  const keys=shown.map(row=>row.key).join(',');
  if(visibleKeys!==keys){
   list.replaceChildren(...shown.map(row=>{
    if(!buttons.has(row.key)){
     const button=document.createElement('button');
     button.type='button';button.dataset.plant=row.key;
     const title=document.createElement('strong'), tag=document.createElement('small');
     title.textContent=row.crop.icon+' '+row.crop.name;
     button.append(title,tag);
     button.onclick=()=>open(row);
     buttons.set(row.key,button);
    }
    return buttons.get(row.key);
   }));
   visibleKeys=keys;
  }
  for(const row of shown){
   const label=rarityNames[rarity(row.key)]+' · '+statuses[status(row,claimed)];
   const tag=buttons.get(row.key).lastElementChild;
   if(tag.textContent!==label)tag.textContent=label;
  }
  if(reset!==false)list.scrollTop=0;
  assign('collectionMatches',shown.length?shown.length+'/'+rows.length+' giống':'Không tìm thấy giống phù hợp.');
 }
 function renderProgress(claimed){
  const groups=[
   ['Độ hiếm',Object.entries(rarityNames),row=>rarity(row.key)],
   ['Nhóm cây',Object.entries(groupNames),row=>row.group],
   ['Địa phương',Object.entries(regions),row=>row.crop.region||'farm']
  ];
  const host=$('collectionStats');
  const values=groups.map(([heading,bins,group])=>[heading,bins.flatMap(([id,name])=>{
   const groupRows=rows.filter(row=>group(row)===id);
   return groupRows.length?[[name,groupRows.filter(row=>claimed.has(row.key)).length,groupRows.length]]:[];
  })]);
  const next=JSON.stringify(values);
  if(host.dataset.values===next)return;
  host.dataset.values=next;
  host.replaceChildren(...values.map(([heading,items])=>{
   const section=document.createElement('section'), title=document.createElement('h4'),list=document.createElement('ul');
   title.textContent=heading;
   for(const [name,count,total] of items){
    const item=document.createElement('li');item.textContent=name+' · '+count+'/'+total;list.append(item);
   }
   section.append(title,list);return section;
  }));
 }
 function open(row){
  listTop=$('collectionList').scrollTop;drawerTop=$('drawerContent').scrollTop;
  selected=row;
  $('collectionCatalog').hidden=true;$('collectionProfile').hidden=false;
  const {key,crop}=row, estimate=cropEconomics(key), reward=collectionReward(key);
  const stagePicker=$('collectionGrowth');
  const showStage=()=>{$('collectionArt').replaceChildren(artIcon(key,Number(stagePicker.value)));};
  stagePicker.replaceChildren(...BotanicalArt.stages.map((label,index)=>new Option(label,index-1)));
  stagePicker.value='3';stagePicker.onchange=showStage;showStage();
  assign('collectionPlant',crop.name);
  const lore=$('collectionLore');lore.hidden=!crop.biography;lore.textContent=crop.biography||'';
  const facts=[
   ['Nhóm cây',groupNames[row.group]],['Độ hiếm',rarityNames[rarity(key)]],['Địa phương',row.region],
   ['Đất phù hợp',crop.preferredSoils.map(id=>SOIL_BY_ID[id].name).join(', ')],
   ['Mùa được tăng tốc',row.seasons.map(id=>SEASONS[id].name).join(', ')||'Không có mùa ưu tiên'],
   ['Mở khóa','Cấp '+(crop.level||1)+(localCrop(key)?' · Khám phá '+row.region:'')],
   ['Sinh trưởng cơ bản',crop.seconds+' giây/lần hái'],
   ['Ưu đãi đúng mùa',row.seasons.length?'Giảm 10% thời gian khi bắt đầu chu kỳ. Điều kiện sinh cảnh vẫn áp dụng.':'Dùng thời gian sinh trưởng cơ bản.'],
   ['Sản lượng cơ bản',estimate.yieldEstimate.toLocaleString('vi-VN',{maximumFractionDigits:2})+' đơn vị trung bình/cả vòng đời'],
   ['Giá hạt',money(crop.cost)],['Giá gốc',money(crop.price)+'/đơn vị'],
   ['Lợi nhuận dự kiến',money(estimate.profit)+'/cả vòng đời, chưa tính chăm sóc và thưởng đất'],
   ['Thưởng sưu tầm',money(reward.coins)+' · '+reward.points+' điểm']
  ];
  if(crop.habitat)facts.splice(4,0,['Sinh cảnh bắt buộc',SOIL_BY_ID[crop.habitat.soil].name+' · '+(crop.habitat.climate==='alpine'?'núi cao lạnh':'ôn hòa')]);
  if(crop.regrow)facts.splice(7,0,['Số lần thu hoạch',String(estimate.harvests)]);
  $('collectionFacts').replaceChildren(...facts.flatMap(([label,value])=>{
   const dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=label;dd.textContent=value;return [dt,dd];
  }));
  assign('collectionNotice','');
  sync(true);
  $('drawerContent').scrollTop=0;$('collectionPlant').focus({preventScroll:true});
 }
 function sync(force=false){
  const claimed=new Set(state.collection);
  assign('collectionCount',claimed.size+'/'+rows.length+' giống đã sưu tầm · '+achievementPoints(state)+' điểm');
  if(!$('collection').open)return;
  const next=JSON.stringify([1+Math.floor(state.xp/100),state.discovered,state.exploration,state.collection,saveBlocked]);
  if(!force&&lastState===state&&signature===next)return;
  lastState=state;signature=next;
  if($('collectionProgress').open)renderProgress(claimed);
  if(!selected){refreshList(false);return;}
  const label=status(selected,claimed);
  assign('collectionStatus',statuses[label]);
  const button=$('collectionClaim');
  button.disabled=label!=='open'||saveBlocked;
  button.textContent=label==='owned'?'Đã nhận':label==='locked'?'Chưa mở khóa':'Nhận thưởng';
 }
 return {init,sync};
})();
