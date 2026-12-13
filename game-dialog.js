// Show one decision at a time and require another approval if its quote changes.
const GameDialog=(()=>{
 let pending=null,toastTimer;
 const types={confirmation:'✓',information:'ℹ',warning:'⚠',error:'!',input:'✎',reward:'🏆',transaction:'🪙'};
 const dialog=()=>$('gameDialog');
 function toast(message){
  const node=$('gameDialogToast');
  const host=$('featureDrawer').open?$('featureDrawer'):document.body;
  if(node.parentElement!==host)host.append(node);
  node.textContent=message;node.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{node.hidden=true;},3400);
 }
 function finish(value){
  const current=pending;
  if(!current)return;
  pending=null;
  if(dialog().open)dialog().close();
  if(current.focus?.isConnected&&current.focus.getClientRects().length&&!current.focus.disabled)
   current.focus.focus({preventScroll:true});
  current.resolve(value);
 }
 function read(current){
  const spec=typeof current.source==='function'?current.source():current.source;
  const {cost,credit}=spec,details=[...(spec.details||[])];
  if(Number.isSafeInteger(cost)){
   details.push(['Tổng chi',money(cost)],['Số dư trước',money(state.coins)],['Số dư dự kiến',money(state.coins-cost)]);
  }else if(Number.isSafeInteger(credit)){
   details.push(['Tổng nhận',money(credit)],['Số dư trước',money(state.coins)],['Số dư dự kiến',money(state.coins+credit)]);
  }
  const issue=spec.issue||(Number.isSafeInteger(cost)&&state.coins<cost?'Không đủ tiền.':'');
  return {...spec,details,issue};
 }
 function render(spec,changed=false){
  const type=spec.issue?'warning':spec.type||'confirmation';
  dialog().dataset.type=type;
  $('gameDialogIcon').replaceChildren(spec.crop&&Object.hasOwn(CROPS,spec.crop)?artIcon(spec.crop):spec.icon||types[type]);
  $('gameDialogTitle').textContent=spec.title;
  $('gameDialogText').textContent=spec.message||'';
  $('gameDialogDetails').replaceChildren(...spec.details.flatMap(([label,value])=>{
   const term=document.createElement('dt'),definition=document.createElement('dd');
   term.textContent=label;definition.textContent=value;
   return [term,definition];
  }));
  $('gameDialogNotice').textContent=spec.issue||(changed?'Thông tin đã thay đổi. Hãy xem lại và xác nhận lần nữa.':'');
  $('gameDialogAccept').textContent=spec.issue?'Kiểm tra lại':spec.accept||'Xác nhận';
  $('gameDialogCancel').hidden=!!spec.onlyClose;
  const input=$('gameDialogInput');
  input.parentElement.hidden=spec.type!=='input';
  input.required=spec.type==='input';
  if(!changed){
   input.value=spec.value??'';input.maxLength=spec.maxLength??120;
   $('gameDialogInputLabel').textContent=spec.inputLabel||'Nội dung';
  }
 }
 function ask(source,{allowProtected=false}={}){
  if(pending||dialog().open||saveBlocked&&!allowProtected)return Promise.resolve(null);
  const current={source,allowProtected,owner:state,focus:document.activeElement};
  const spec=read(current);
  current.signature=JSON.stringify(spec);
  return new Promise(resolve=>{
   pending={...current,resolve};render(spec);dialog().showModal();
   (spec.type==='input'?$('gameDialogInput'):spec.onlyClose?$('gameDialogAccept'):$('gameDialogCancel')).focus({preventScroll:true});
  });
 }
 function tell(title,message,type='information'){
  return ask({title,message,type,onlyClose:true,accept:'Đóng'},{allowProtected:true});
 }
 async function perform(source,action,success){
  const offer=await ask(source);
  if(!offer)return false;
  if(!action(offer)){
   tell('Chưa thể thực hiện','Điều kiện hoặc tài nguyên đã thay đổi. Hãy kiểm tra lại.','warning');
   return false;
  }
  if(success)toast(success);
  return true;
 }
 function reward(title,action,details=[]){
  return perform({title,type:'reward',details,accept:'Nhận thưởng'},action,'Đã nhận thưởng.');
 }
 function init(){
  const node=dialog();
  node.addEventListener('cancel',e=>{e.preventDefault();finish(null);});
  node.addEventListener('close',()=>{if(!node.open)finish(null);});
  $('gameDialogCancel').onclick=()=>finish(null);
  $('gameDialogForm').onsubmit=e=>{
   e.preventDefault();
   const current=pending;
   if(!current)return;
   const spec=read(current),signature=JSON.stringify(spec);
   if(spec.onlyClose){finish(spec);return;}
   if(state!==current.owner||saveBlocked&&!current.allowProtected){finish(null);return;}
   if(!current.allowProtected){
    try{
     if(localStorage.getItem(key)!==lastSaved){protectExternalSave();finish(null);return;}
    }catch{
     finish(null);tell('Chưa xác minh được bản lưu','Hãy kiểm tra quyền lưu trên thiết bị rồi thử lại.','error');return;
    }
   }
   if(signature!==current.signature||spec.issue){
    current.signature=signature;render(spec,true);return;
   }
   finish({...spec,input:$('gameDialogInput').value});
  };
 }
 return {ask,tell,perform,reward,toast,init};
})();

function farmDialogOffer(name,action,crop,selection,quote){
 const skipped=[...new Set((quote.skipped||[]).map(item=>item.reason))].join(' · ');
 const valid=quote.issue?0:quote.ids.length;
 const details=[['Ô đã chọn',selection.length],['Ô hợp lệ',valid],['Ô không xử lý',selection.length-valid]];
 if(action==='plant'){
  details.push(['Giống',CROPS[crop].name],['Hạt trong Kho',stock(state,crop)],['Hạt cần mua',quote.needed]);
  if(quote.needed)details.push(['Giá mỗi hạt',money(CROPS[crop].cost)]);
 }
 if(action==='fertilize')details.push(['Phân bón dùng',quote.fertilizer],['Phân trong Kho',stock(state,'fertilizer')]);
 return {title:name,type:quote.cost?'transaction':'confirmation',crop,details,cost:quote.cost||undefined,
  issue:quote.issue,message:skipped,accept:'Xác nhận '+name.toLocaleLowerCase('vi'),token:quote.ids.map(i=>i+':'+(state.tiles[i]?.kind||'')).join(',')};
}
