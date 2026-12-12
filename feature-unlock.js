/* Presentation gates. Existing models remain authoritative for purchases and progression. */
const FeatureUnlock=(()=>{
 const villageLevel=REGIONS.find(r=>r.id==='village').level;
 const facilityOwned=(s,key)=>s.facilities?.some(row=>row?.[key]);
 const hasHome=s=>HomeCore.get(s).level>0;
 const badgeReady=s=>BADGES.some(b=>b.test(s)&&!(s.badges||[]).includes(b.id));
 const definitions={
  decorate:{level:1},farm:{level:1},seeds:{level:1},warehouse:{level:1},shop:{level:1},character:{level:1},
  settingsPanel:{level:1},accessiblePanel:{level:1},fieldOverview:{level:1},
  landPanel:{level:LAND[1].level,keep:s=>s.tiles.length>farmSlots(s)||canRecover(s)},
  agriculturePanel:{level:1},seasonPanel:{level:1},menu:{level:1},
  collection:{level:1},missions:{level:1},batchPanel:{level:1},
  map:{level:villageLevel,keep:s=>Object.keys(s.exploration||{}).some(k=>k!=='farm'&&s.exploration[k]),
   name:'Bản đồ',icon:'🗺️',description:'Khám phá địa phương và mở đường vào làng.'},
  village:{level:villageLevel,condition:villageOpen,
   name:'Làng & Chợ',icon:'🏘️',description:'Gặp cư dân và giao thương.'},
  gardenPanel:{level:DECOR.flowers.level,keep:s=>s.decor?.some(Boolean)||s.buildUp?.some(Boolean),
   name:'Trang trí & công trình',icon:'🌿',description:'Trang trí các ruộng và nâng cấp công trình.'},
  fieldExpansion:{level:LAND[1].level,keep:s=>s.tiles.length>farmSlots(s),on:['expand']},
  facilityPanel:{level:FACILITIES.irrigation.level,keep:s=>facilityOwned(s,'irrigation')||facilityOwned(s,'greenhouse')},
  irrigation:{level:FACILITIES.irrigation.level,keep:s=>facilityOwned(s,'irrigation'),on:['facility-irrigation'],
   route:'facilityPanel',name:'Tưới tự động',icon:'💧',description:'Lắp tưới tự động trên từng ruộng.'},
  greenhouse:{level:FACILITIES.greenhouse.level,keep:s=>facilityOwned(s,'greenhouse'),on:['facility-greenhouse'],
   route:'facilityPanel',name:'Nhà kính',icon:'🌱',description:'Rút ngắn chu kỳ trồng của ruộng đã lắp.'},
  productionPanel:{level:Math.min(...Object.values(FACTORIES).map(f=>f.level)),keep:s=>Object.keys(s.production?.machines||{}).length>0,
   name:'Chế biến',icon:'🏭',description:'Mở xưởng đầu tiên và xem đơn hàng.'},
  achievements:{level:5,keep:s=>!!s.badges?.length||badgeReady(s),
   name:'Thành tựu',icon:'🏅',description:'Xem huy hiệu và nhận phần thưởng.'},
  toolUpgradePanel:{level:TOOL_UPGRADES[2].level,keep:s=>s.toolLevel>1,
   name:'Nâng cấp công cụ',icon:'🛠️',description:'Nâng cấp bình tưới.'},
  batchPlant:{level:HAND_PLANT_LEVEL,keep:s=>techTier(s)>0,on:['batchPlantTool','startBatchPlant'],
   route:'@batch',name:'Gieo hàng loạt',icon:'🌾',description:'Chọn nhiều ô và xem chi phí trước khi gieo.'},
  techPanel:{level:TECH_TIERS[0].level,keep:s=>techTier(s)>0,
   name:'Công nghệ nông nghiệp',icon:'🚜',description:'Mua công nghệ để tăng số ô xử lý mỗi lượt.'},
  home:{level:HomeCore.upgrades[1].player,keep:hasHome,
   name:'Nhà & Vườn',icon:'🏡',description:'Mở Nhà phổ thông và sắp xếp nội thất.'},
  infraPanel:{level:INFRA_TIERS.seed[0].level,keep:s=>Object.values(s.infrastructure?.tiers||{}).some(Boolean),
   name:'Kho dự trữ',icon:'📦',description:'Cất hạt giống và nông sản dự trữ.'},
  waterTank:{level:INFRA_TIERS.tank[0].level,keep:s=>!!s.infrastructure?.tiers?.tank,on:['infra-tank','waterTankControls'],
   route:'infraPanel',name:'Bể nước',icon:'💧',description:'Dự trữ nước và tưới theo lệnh.'},
  botanicalPanel:{level:15,keep:s=>Object.keys(BOTANICAL_RECIPES).some(k=>HomeCore.get(s).stock[k]>0||canBotanicalCraft(s,k)),
   name:'Vườn thực vật',icon:'🌸',description:'Xem hoa, cây cảnh và chế tác nội thất.'}
 };
 const areaKeys=new Set(['farm','map','village','character','home']);
 let session=null,seen=new Set(),pending=[];

 function available(id,s){
  const rule=definitions[id];
  if(!rule)return false;
  const level=1+Math.floor(s.xp/100);
  return !!rule.keep?.(s)||(level>=rule.level&&(!rule.condition||rule.condition(s)));
 }
 function keyForRoute(route){return route==='@batch'?'batchPlant':route.replace(/^@/,'');}
 function openRoute(id){
  const route=definitions[id]?.route||id;
  return areaKeys.has(route)?'@'+route:route;
 }
 function toast(){
  const guide=session?.guide;
  const learningMap=guide&&!guide.paused&&['level','explore'].includes(guide.step);
  const target=learningMap&&pending.includes('map')?'map':pending[0];
  const node=$('unlockToast'), rule=definitions[target];
  node.hidden=!rule;
  if(!rule)return;
  const label=pending.map(id=>definitions[id].icon+' '+definitions[id].name).join(' · ');
  $('unlockTitle').textContent='Đã mở: '+label;
  $('unlockDetail').textContent=pending.map(id=>definitions[id].description).join(' ');
  $('unlockOpen').dataset.feature=openRoute(target);
 }
 function clear(){pending=[];toast();}

 function sync(s,rewardCount){
  const current=new Set(Object.keys(definitions).filter(id=>available(id,s)));
  for(const el of document.querySelectorAll('[data-area],[data-feature]:not(#unlockOpen)')){
   const show=current.has(el.dataset.area||keyForRoute(el.dataset.feature));
   if(el.hidden===show)el.hidden=!show;
  }
  for(const [id,rule] of Object.entries(definitions)){
   for(const target of rule.on||[]){
    const el=$(target);
    if(el){
     el.hidden=!current.has(id);
     const card=el.closest('.industrial-card');
     if(card)card.hidden=el.hidden;
    }
   }
  }
  for(const group of $('featureMenu').children){
   group.hidden=!group.querySelector('[data-feature]:not([hidden])');
  }
  const queued=pending.filter(id=>current.has(id));
  if(queued.length!==pending.length){pending=queued;toast();}
  $('missionDot').hidden=saveBlocked||!(rewardCount??(missionRewards(s).length+farmMissionRewardCount(s)));
  $('badgeDot').hidden=saveBlocked||!(badgeReady(s)||(typeof Endless!=='undefined'&&Endless.rewardCount()));
  const upcoming=Object.entries(definitions).filter(([id,d])=>d.name&&!current.has(id)&&d.level>1+Math.floor(s.xp/100))
   .sort((a,b)=>a[1].level-b[1].level)[0];
  const hint=upcoming?'Cấp '+upcoming[1].level+' · '+upcoming[1].name:'';
  if($('unlockHint').textContent!==hint)$('unlockHint').textContent=hint;
  if(session!==s){session=s;seen=current;clear();return;}
  let changed=false;
  for(const id of current)if(!seen.has(id)){
   seen.add(id);
   if(definitions[id].name){pending.push(id);changed=true;}
  }
  if(changed)toast();
 }
 return {available,keyForRoute,sync,clear};
})();
