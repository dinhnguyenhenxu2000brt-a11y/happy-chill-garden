const INFRA_NAMES={seed:'Kho hạt dự trữ',crop:'Kho nông sản dự trữ',tank:'Bể nước'};
let infraKey='';
function syncInfrastructure(now=Date.now()){
 if(!$('infraPanel').open)return;const a=infraGet(state),kind=$('infraKind').value,id=$('infraCrop').value,n=Number($('infraQty').value),available=kind==='seed'?stock(state,id):state.inventory[id],stored=a.reserve[kind][id]||0,plan=infraWaterPlan(state,field,now),cost=infraRefillCost(state);
 const key=JSON.stringify([a,kind,id,n,available,state.coins,state.xp,field,plan,saveBlocked,infraFieldReady(state,field,'greenhouse'),infraFieldReady(state,field,'irrigation')]);if(key===infraKey)return;infraKey=key;
 for(const k of Object.keys(INFRA_NAMES)){const t=a.tiers[k],d=INFRA_TIERS[k][t],b=$('infra-'+k);b.textContent=INFRA_NAMES[k]+' · '+(t?'Cấp '+t:'Chưa xây')+' · '+(d?'Nâng cấp '+money(d.cost)+' / cấp '+d.level:'Tối đa');b.disabled=saveBlocked||!d||state.coins<d.cost||state.xp<(d.level-1)*100;}
 $('infraSummary').textContent='Hạt dự trữ '+infraTotal(state,'seed')+'/'+infraCap(state,'seed')+' · Nông sản '+infraTotal(state,'crop')+'/'+infraCap(state,'crop');$('infraStock').textContent='Kho dùng ngay: '+available+' · Dự trữ: '+stored;$('infraDeposit').disabled=saveBlocked||!unlocked(state,id)||!Number.isInteger(n)||n<1||n>available||infraTotal(state,kind)+n>infraCap(state,kind);$('infraWithdraw').disabled=saveBlocked||!unlocked(state,id)||!Number.isInteger(n)||n<1||n>stored||!Number.isSafeInteger(available+n);
 $('infraWater').textContent='Bể nước '+a.water+'/'+infraCap(state,'tank')+' · Tổng lượt tưới '+a.watered+' · Ruộng '+(field+1);$('infraRefill').textContent='Nạp đầy · '+money(cost);$('infraRefill').disabled=saveBlocked||cost<=0||state.coins<cost;$('infraIrrigate').textContent='Tưới / duy trì ẩm '+plan.length+' ô';$('infraIrrigate').disabled=saveBlocked||!plan.length;
 for(const [k,d] of Object.entries(INFRA_FIELD)){const b=$('infraField-'+k),owned=infraFieldOwned(state,field,k);b.textContent=(k==='greenhouse'?'Nhà kính IV · giảm 30%':'Tưới tự động III · giảm 35%')+' · '+(owned?'Đã xây':money(d.cost)+' · Cấp '+d.level);b.disabled=saveBlocked||owned||!infraFieldReady(state,field,k)||state.coins<d.cost;}
 if(typeof syncIndustrialInfrastructure==='function')syncIndustrialInfrastructure(a);
}
function initInfrastructure(){
 const sel=$('infraCrop');
 for(const [k,v] of Object.entries(CROPS))sel.append(new Option(v.name,k));
 for(const id of ['infraKind','infraCrop','infraQty'])$(id).addEventListener('change',()=>syncInfrastructure());
 const run=(read,commit,msg)=>GameDialog.perform(read,()=>{
  if(!commit())return false;
  update();$('infraStatus').textContent=msg;return true;
 },msg);
 for(const k of Object.keys(INFRA_NAMES))$('infra-'+k).onclick=()=>{
  const tier=infraGet(state).tiers[k];
  run(()=>({title:'Nâng cấp '+INFRA_NAMES[k],type:'transaction',cost:INFRA_TIERS[k][tier]?.cost,
   issue:infraGet(state).tiers[k]!==tier?'Cấp công trình đã thay đổi.':''}),()=>infraUpgrade(state,k),'Đã nâng cấp.');
 };
 for(const [id,deposit] of [['infraDeposit',true],['infraWithdraw',false]])$(id).onclick=()=>{
  const kind=$('infraKind').value,crop=sel.value,n=Number($('infraQty').value);
  run({title:deposit?'Gửi vào Kho dự trữ':'Rút từ Kho dự trữ',crop,details:[['Số lượng',n]]},
   ()=>infraMove(state,kind,crop,n,deposit),'Đã chuyển vật phẩm.');
 };
 $('infraRefill').onclick=()=>run(()=>({title:'Nạp đầy bể nước',type:'transaction',cost:infraRefillCost(state),
  details:[['Nước hiện có',infraGet(state).water]],issue:infraRefillCost(state)<=0?'Bể đã đầy hoặc chưa mở.':''}),
  ()=>infraRefill(state),'Đã nạp nước.');
 $('infraIrrigate').onclick=()=>{
  const f=field;
  run(()=>{
   const ids=infraWaterPlan(state,f);
   return farmDialogOffer('Tưới từ bể nước','water',undefined,ids,{ids,issue:ids.length?'':'Không có ô phù hợp.'});
  },()=>infraWater(state,f),'Đã tưới các ô phù hợp.');
 };
 for(const [k,d] of Object.entries(INFRA_FIELD))$('infraField-'+k).onclick=()=>{
  const f=field;
  run(()=>({title:'Nâng cấp công trình ruộng',type:'transaction',cost:d.cost,details:[['Ruộng',f+1]],
   issue:!infraFieldReady(state,f,k)||infraFieldOwned(state,f,k)?'Công trình đã đổi hoặc chưa đủ điều kiện.':''}),
   ()=>infraFieldBuy(state,f,k),'Đã nâng cấp. Áp dụng từ chu kỳ mới.');
 };
 $('infraPanel').addEventListener('toggle',()=>syncInfrastructure());
}
