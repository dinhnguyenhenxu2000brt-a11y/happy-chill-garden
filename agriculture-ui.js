// UI adapter: no separate timer; soil inspection only runs with panel open.
function syncAgriculture(now=Date.now()){
 if(!$('agriculturePanel').open)return;const i=field*farmSlots(state)+Number($('soilPlot').value||0),d=soilAt(state,i),r=soilRecord(state,i),t=state.tiles[i];
 const family={root:'Củ',leaf:'Lá',fruit:'Quả',grain:'Ngũ cốc',legume:'Họ đậu',flower:'Hoa'};
 const text=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v;};
 text('soilField',`Ruộng ${field+1} · Nền ${SOIL_BY_ID[fieldSoilId(state,field)].name} · Ô ${d.name} · ${d.climate==='alpine'?'Núi cao lạnh':'Ôn hòa'} · giữ ẩm ${d.retention}s`);
 text('soilDetails',`Ô ${i%farmSlots(state)+1} · Màu mỡ ${r.fertility}/100 · Độ ẩm ${soilMoisture(state,i,now)}% · Vụ trước: ${family[r.last]||'Chưa ghi nhận'}${t?' · '+CROPS[t.kind].name:''}`);
 $('soilFertility').value=r.fertility;$('soilCompost').disabled=saveBlocked||!!t||r.fertility>=100||state.coins<20000;
 $('soilRefresh').disabled=saveBlocked||!t?.watered||soilMoisture(state,i,now)>=45;
 const owned=greenhouse3(state,field);$('greenhouse3').disabled=saveBlocked||owned||state.xp<1100||state.coins<1200000||!gardenOwned(state,'buildUp',field,'greenhouse');text('greenhouse3',owned?'✓ Nhà kính cấp 3 · giảm 25% thời gian':'Nhà kính cấp 3 · Cấp 12 + nhà kính 2 · 1.200.000 đ');
 const q=state.agriculture?.quality||{standard:0,basic:0,premium:0,bonus:0};text('soilQuality',`Chất lượng: ${q.basic} cơ bản · ${q.standard} tiêu chuẩn · ${q.premium} cao · Thưởng ${money(q.bonus)}`);syncSoilOptions(i,d,text);
}
function initAgriculture(){initSoilOptions();const select=$('soilPlot');for(let i=0;i<FIELD_SLOTS;i++){const option=document.createElement('option');option.value=i;option.textContent='Ô '+(i+1);select.append(option);}select.onchange=()=>syncAgriculture();$('agriculturePanel').addEventListener('toggle',()=>syncAgriculture());$('soilCompost').onclick=async()=>{const i=field*farmSlots(state)+Number(select.value);if(await GameDialog.ask({title:'Bồi dưỡng đất',type:'transaction',cost:20000,details:[['Ô được chọn',i%farmSlots(state)+1]]})&&soilCompost(state,i)){update();$('soilStatus').textContent='Đã cải tạo đất +25 độ màu mỡ (tối đa 100).';}};$('soilRefresh').onclick=async()=>{const i=field*farmSlots(state)+Number(select.value);if(await GameDialog.ask({title:'Duy trì độ ẩm',details:[['Ô được chọn',i%farmSlots(state)+1]]})&&soilRefreshWater(state,i)){update();$('soilStatus').textContent='Đã duy trì độ ẩm; không cộng thêm tốc độ sinh trưởng.';}};$('greenhouse3').onclick=async()=>{const f=field;if(await GameDialog.ask({title:'Nâng nhà kính cấp 3',type:'transaction',cost:1200000,details:[['Ruộng',f+1]]})&&buyGreenhouse3(state,f)){update();$('soilStatus').textContent='Đã nâng nhà kính. Áp dụng từ chu kỳ trồng tiếp theo.';}};}

function syncSoilOptions(i,d,text){const target=$('soilTarget').value,p=soilConfig(state),cost=soilChangeCost(state,i,target),whole=fieldRebuildCost(state,field,target),crop=CROPS[kind];text('soilTrait',SOIL_TRAITS[d.soil]);text('soilRecommendation',`${crop.name}: ${plantingAllowed(state,kind,i)?soilFit(state,kind,i)?'Đúng đất · +15% giá trị khi hái, thêm 1 sản phẩm mỗi 4 lượt':'Có thể trồng · năng suất cơ bản':'Không thể trồng tại sinh cảnh này'} · Ưu tiên ${crop.preferredSoils.map(k=>SOIL_BY_ID[k].name).join(', ')}`);text('soilChangeHint',cost!==null?'Có thể đổi ô này với '+money(cost):whole!==null?'Cải tạo toàn ruộng: '+money(whole):'Đổi ô chỉ áp dụng 4 đất cơ bản; cải tạo ruộng đặc biệt cần đủ 30 ô trống và loại đất khác.');const b=$('changePlotSoil'),w=$('rebuildFieldSoil');text('changePlotSoil',cost===null?'Đổi đất ô đang chọn':`Đổi ô · ${money(cost)}`);text('rebuildFieldSoil',whole===null?'Cải tạo toàn ruộng':`Cải tạo 30 ô · ${money(whole)}`);b.disabled=saveBlocked||cost===null||state.coins<cost;w.disabled=saveBlocked||whole===null||state.coins<whole;const available=state.tiles.slice(field*farmSlots(state),(field+1)*farmSlots(state)).filter((t,j)=>!t&&soilRecord(state,field*farmSlots(state)+j).fertility<100).length;text('batchCompost',`Bồi dưỡng ${available} ô trống · ${money(available*20000)}`);$('batchCompost').disabled=saveBlocked||!available||state.coins<available*20000;text('soilFitStats',`Thưởng đúng đất: ${p.extra} sản phẩm · ${money(p.bonus)} · ${crop.name}: ${p.yield[kind]||0}/4 lượt tới sản phẩm thưởng`);}
function syncCropCategory(){CropCatalog.seed();const crop=CROPS[kind],n=Array.from({length:farmSlots(state)},(_,j)=>field*farmSlots(state)+j).filter(i=>plotLive(state,i)&&soilFit(state,kind,i)&&plantingAllowed(state,kind,i)).length;const msg=crop.name+' · Đất ưu tiên: '+crop.preferredSoils.map(k=>SOIL_BY_ID[k].name).join(', ')+' · '+n+'/'+farmSlots(state)+' ô phù hợp';if($('seedSoilHint').textContent!==msg)$('seedSoilHint').textContent=msg;}
function initSoilOptions(){const target=$('soilTarget');for(const d of SOIL_TYPES){const o=document.createElement('option');o.value=d.soil;o.textContent=d.name+(BASIC_SOILS.includes(d.soil)?' · cơ bản':' · đặc biệt');target.append(o);}target.onchange=()=>syncAgriculture();$('cropCategory').onchange=syncCropCategory;$('seeds').addEventListener('click',()=>{syncCropCategory();syncAgriculture();});$('changePlotSoil').onclick=()=>{
 const i=field*farmSlots(state)+Number($('soilPlot').value),k=target.value;
 GameDialog.perform(()=>{const cost=soilChangeCost(state,i,k);return {title:'Đổi đất ô đang chọn',type:'transaction',cost,
   details:[['Loại đất',SOIL_BY_ID[k].name]],issue:cost===null?'Không thể đổi loại đất của ô.':''};},
  ()=>{if(!changePlotSoil(state,i,k))return false;update();return true;},'Đã đổi loại đất của ô.');
};
$('rebuildFieldSoil').onclick=()=>{
 const f=field,k=target.value;
 GameDialog.perform(()=>{const cost=fieldRebuildCost(state,f,k);return {title:'Cải tạo toàn ruộng '+(f+1),type:'transaction',cost,
   details:[['Loại đất',SOIL_BY_ID[k].name],['Số ô',farmSlots(state)]],
   message:'Độ màu mỡ về 80 và lịch sử luân canh được đặt lại.',issue:cost===null?'Ruộng không còn đủ điều kiện.':''};},
  ()=>{if(!rebuildFieldSoil(state,f,k))return false;update();return true;},'Đã cải tạo toàn ruộng.');
};
$('batchCompost').onclick=()=>{
 const f=field;
 const selection=()=>Array.from({length:farmSlots(state)},(_,j)=>f*farmSlots(state)+j)
  .filter(i=>plotLive(state,i)&&!state.tiles[i]&&soilRecord(state,i).fertility<100);
 GameDialog.perform(()=>{
  const ids=selection();
  return farmDialogOffer('Bồi dưỡng đất','compost',undefined,ids,
   {ids,cost:ids.length*20000,issue:ids.length?'':'Không có ô phù hợp.'});
 },()=>{
  const ids=selection();
  if(!ids.length||state.coins<ids.length*20000)return false;
  for(const i of ids)soilCompost(state,i);
  update();return true;
 },'Đã bồi dưỡng các ô hợp lệ.');
};
}
