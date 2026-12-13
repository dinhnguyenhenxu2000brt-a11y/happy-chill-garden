// Validate before replacing and preserve the previous raw save for recovery.
const RESTORE_CONFLICT='Bản lưu đã thay đổi. Tải lại Game hoặc chọn lại bản sao để xác nhận.';
function storeRestored(storage,key,next,expected=storage.getItem(key)){
 const payload=JSON.stringify(next);
 if(storage.getItem(key)!==expected)throw Error(RESTORE_CONFLICT);
 if(expected!==null)storage.setItem(key+'-before-restore',expected);
 if(storage.getItem(key)!==expected)throw Error(RESTORE_CONFLICT);
 storage.setItem(key,payload);
 return payload;
}
function initRestore(){
 const input=$('restoreFile'),button=$('restoreButton'),status=$('backupStatus');
 let busy=false;
 input.addEventListener('change',()=>{button.disabled=busy||!input.files.length;});
 button.onclick=async()=>{
  if(busy||!input.files.length)return;
  busy=true;button.disabled=true;
  try{
   const file=input.files[0],owner=state,expected=localStorage.getItem(key);
   if(!saveBlocked&&expected!==lastSaved)throw Error(RESTORE_CONFLICT);
   if(file.size>1024*1024)throw Error('File vượt quá 1 MB');
   const next=migrateLand(decodeSave(await file.text()));
   if(state!==owner||localStorage.getItem(key)!==expected)throw Error(RESTORE_CONFLICT);
   if(!await GameDialog.ask({title:'Khôi phục bản sao',type:'warning',
    message:'Tiến độ hiện tại sẽ được giữ trong bản sao trước khi thay thế.',
    details:[['Tiền trong bản sao',money(next.coins)],['XP',next.xp]],accept:'Xác nhận khôi phục'},{allowProtected:true}))return;
   lastSaved=storeRestored(localStorage,key,next,expected);
   state=next;field=0;saveBlocked=false;storageOK=true;loadWarning='';
   resetTapHistory();renderer.selected=undefined;update(false);
   $('saveStatus').textContent='Đã khôi phục trên thiết bị';
   status.textContent='Đã khôi phục. Bản lưu trước được giữ riêng nếu có.';
  }catch(error){
   if(error.message===RESTORE_CONFLICT&&localStorage.getItem(key)!==lastSaved)protectExternalSave();
   status.textContent='Không khôi phục được: '+(error.message||'file không hợp lệ');
  }finally{busy=false;input.value='';button.disabled=true;}
 };
}
