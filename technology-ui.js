// Adapter for the technology panel; uses the existing shared tick and save.
let techSelected='carrot',techAction='plant',techScope='field',techFit=true;
function syncTechnology(now=Date.now()){
 if(!$('techPanel').open)return;const tier=techTier(state),next=TECH_TIERS[tier],level=1+Math.floor(state.xp/100),set=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v;};
 set('techTier',tier?`Cấp ${tier} · ${TECH_TIERS[tier-1].name} · tối đa ${techCapacity(state)} ô/lượt`:'Chưa sở hữu công nghệ');
 set('techUpgrade',next?`Mở cấp ${tier+1} · người chơi cấp ${next.level} · ${money(next.cost)}`:'✓ Đã đạt cấp tối đa');$('techUpgrade').disabled=saveBlocked||!next||level<next.level||state.coins<next.cost;
 $('techScope').querySelector('[value="all"]').disabled=tier<4;if(tier<4&&techScope==='all'){techScope='field';$('techScope').value='field';}
 const f=techScope==='all'?-1:field;const plan=techPlan(state,techAction,techSelected,f,techFit,now);$('techCrop').disabled=techAction!=='plant';$('techFit').disabled=techAction!=='plant';
 const crop=CROPS[techSelected];set('techPreview',`${f<0?'Toàn nông trại':'Ruộng '+(field+1)} · ${plan.ids.length} ô hợp lệ có thể xử lý · tiền ${money(plan.cost)} · hạt trong kho ${plan.seeds} · phân bón ${plan.fertilizer}${techAction==='plant'?' · '+crop.name+' · đất ưu tiên '+crop.preferredSoils.map(x=>SOIL_BY_ID[x].name).join(', '):''}`);
 $('techRun').disabled=saveBlocked||!plan.ids.length;set('techRun',`Thực hiện ${plan.ids.length} ô`);const c=state.technology?.counts||{};set('techStats',`Đã gieo ${c.plant||0} · tưới ${c.water||0} · bón ${c.fertilize||0} · hái ${c.harvest||0} · bồi dưỡng ${c.compost||0} ô`);if(typeof syncIndustrialTechnology==='function')syncIndustrialTechnology(tier);
}
function initTechnology(){const select=$('techCrop');for(const [k,c] of Object.entries(CROPS)){const o=document.createElement('option');o.value=k;o.textContent=c.name;select.append(o);}select.onchange=()=>{techSelected=select.value;syncTechnology();};$('techAction').onchange=()=>{techAction=$('techAction').value;syncTechnology();};$('techScope').onchange=()=>{techScope=$('techScope').value;syncTechnology();};$('techFit').onchange=()=>{techFit=$('techFit').checked;syncTechnology();};$('techPanel').addEventListener('toggle',()=>syncTechnology());$('techUpgrade').onclick=async event=>{if(saveBlocked||event.detail>1)return;const d=TECH_TIERS[techTier(state)];if(d&&await GameDialog.ask(()=>({title:'Nâng công nghệ',type:'transaction',cost:d.cost,issue:TECH_TIERS[techTier(state)]!==d?'Cấp công nghệ đã thay đổi.':'',accept:'Xác nhận nâng cấp'}))&&upgradeTech(state)){update();$('techStatus').textContent='Đã nâng cấp công nghệ.';}};$('techRun').onclick=async event=>{
 if(saveBlocked||event.detail>1)return;
 const owner=state,action=techAction,crop=techSelected,fit=techFit,scope=techScope;
 const f=scope==='all'?-1:field;
 const plan=techPlan(owner,action,crop,f,fit);
 if(!plan.ids.length)return;
 if(!await GameDialog.ask(()=>{
  const q=techPlan(state,action,crop,f,fit),needed=action==='plant'?q.ids.length-q.seeds:0;
  return farmDialogOffer('Xử lý bằng công nghệ',action,action==='plant'?crop:undefined,q.ids,
   {...q,needed,issue:!q.ids.length?'Không còn ô hợp lệ.':''});
 }))return;
 const now=Date.now();
 const current=techPlan(state,action,crop,f,fit,now);
 if(saveBlocked||state!==owner||action!==techAction||crop!==techSelected||fit!==techFit||scope!==techScope||(f>=0&&f!==field)||
    !current.ids.length){
  syncTechnology(now);$('techStatus').textContent='Kế hoạch đã thay đổi. Hãy kiểm tra lại trước khi thực hiện.';return;
 }
 const n=techExecute(state,action,crop,f,fit,now);
 if(n)update();
 $('techStatus').textContent=`Đã xử lý ${n} ô. Không tự chạy lại.`;
};}
