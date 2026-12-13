// Garden UI adapter; HomeCore remains host-independent.
let homeRoom='inside',homeSelected=null,homeSignature='',homeMode='place',homeFrom=null;
let homeExteriorSignature='',homeRoomArtSignature='';
let homePlan=null,homeFinish=null;
let homeOwner,homePreviewTier=null,homePreviewItem=null,homeBusy=false;
const homeCatalogRows=new Map();
const homeText=(id,value)=>{const node=$(id);if(node.textContent!==value)node.textContent=value;};

async function homeTransaction(action,message,eventName){
 if(saveBlocked||homeBusy)return;
 homeBusy=true;
 try{
  const result=await action();
  if(result===null)return;
  if(result){
   recordFarmProgress(state,eventName);
   update();homeText('homeStatus',message);GameDialog.toast(message);
  }else homeText('homeStatus','Điều kiện đã thay đổi. Hãy kiểm tra và thử lại.');
 }finally{homeBusy=false;}
}

function homeDisplayName(s){
 return s.home?.name??'Nhà của '+CharacterCore.get(s).name;
}

function syncHomeOverview(h){
 const name=homeDisplayName(state);
 homeText('homeNameHeading',name);
 $('homeName').placeholder='Nhà của '+CharacterCore.get(state).name;
 $('homeIdentity').querySelector('button').disabled=saveBlocked;
 const tier=homePreviewTier||h.level||1, key=tier+':'+h.level;
 if(key!==homeExteriorSignature){
  homeExteriorSignature=key;
  livingFeedback($('homeExterior'),'item');
  $('homeExterior').innerHTML=HomeArt.exterior(tier)+'<p>'+(h.level===tier?'Nhà của bạn · ':'Xem trước · ')+HomeCore.upgrades[tier].name+'</p>';
 }
 const track=$('homeTierTrack');
 if(!track.children.length)for(const [n,d] of Object.entries(HomeCore.upgrades)){
  const button=document.createElement('button');
  button.type='button';button.className='home-tier';button.dataset.tier=n;
  button.innerHTML=HomeArt.exterior(Number(n))+'<strong>'+d.name+'</strong><small></small>';
  button.onclick=()=>{homePreviewTier=Number(n);syncHome();};
  track.append(button);
 }
 for(const button of track.children){
  const n=Number(button.dataset.tier),d=HomeCore.upgrades[n];
  const rights=Object.values(HomeCore.rooms).filter(room=>room.level===n).map(room=>room.name).join(', ');
  button.className='home-tier '+(n===h.level?'current':n<h.level?'owned':'locked');
  button.setAttribute('aria-pressed',String(tier===n));
  button.lastElementChild.textContent=(n<=h.level?'Đã sở hữu':'Cấp '+d.player+' · '+money(d.cost))+' · '+rights;
 }
 const q=HomeCore.upgradeQuote(state);
 homeText('homeLevel',(h.level?'Nhà '+h.level+'/5 · '+HomeCore.upgrades[h.level].name:'Chưa sở hữu nhà'));
 homeText('homeUpgrade',q?(h.level?'Nâng lên ':'Mở khóa ')+q.name:'Đã đạt cấp 5 · Biệt phủ');
 const rights=q?Object.values(HomeCore.rooms).filter(room=>room.level===q.tier).map(room=>room.name).join(', '):'';
 homeText('homeUpgradeHint',q?'Cấp '+q.player+' · '+(q.cost?money(q.cost):'Miễn phí')+' · Mở '+rights+
  (!q.eligible?' · Còn '+((q.player-1)*100-state.xp)+' XP':!q.affordable?' · Thiếu '+money(q.cost-state.coins):''):'Đã mở đủ phòng.');
 $('homeUpgrade').disabled=saveBlocked||!q?.eligible||!q.affordable;
 homeText('homeLegacy',h.legacyLevel?'Giữ cấp nhà đã sở hữu từ bản cũ. Cấp tiếp theo áp dụng mốc mới.':'');
}

function syncHomeEnvironment(now=Date.now()){
 const panel=$('homePanel');
 if(!panel.open||panel.hidden)return;
 const world=worldAt(now),phase=SeasonalArt.phase(world.hour);
 if(panel.dataset.phase!==phase)panel.dataset.phase=phase;
}
function applyHomeSlot(i,event){
 if(saveBlocked||event.detail>1)return;
 const h=HomeCore.get(state),k=h[homeRoom][i];
 homePlan=null;
 if(homeMode==='move'&&k){
  homeFrom=i;syncHome();homeText('homeStatus','Chọn ô trống để chuyển '+HomeCore.items[k].name+'.');return;
 }
 if((homeMode==='move'&&homeFrom!==null&&!k)||(homeMode==='place'&&!k&&homeSelected&&HomeCore.available(h,homeSelected)>0)){
  const from=homeMode==='move'?homeFrom:null,item=from===null?homeSelected:h[homeRoom][from];
  if(item){
   homePlan={to:i,from,item,rotation:from===null?0:h.rotation[homeRoom][from]};
   syncHome();homeText('homeStatus','Xem trước '+HomeCore.items[item].name+' tại ô '+(i+1)+'.');return;
  }
 }
 let ok=false,message='';
 if(homeMode==='rotate'&&k){
  ok=HomeCore.rotate(state,homeRoom,i);message='Đã xoay 90°.';
 }else if(homeMode==='remove'&&k){
  ok=HomeCore.place(state,homeRoom,i,null);message='Đã cất vào kho.';
 }
 if(ok)save();
 syncHome();
 homeText('homeStatus',ok?message:homeMode==='place'&&k?'Ô đã có đồ. Chọn ô trống, hoặc đổi thao tác để thu hồi.':'Chọn vật phẩm và ô phù hợp.');
}
async function confirmHomePlan(){
 const plan=homePlan;
 if(!plan||saveBlocked)return;
 const moving=plan.from!==null;
 if(!await GameDialog.ask({title:moving?'Chuyển nội thất':'Đặt nội thất',
  details:[['Vật phẩm',HomeCore.items[plan.item].name],['Vị trí',HomeCore.rooms[homeRoom].name+' · Ô '+(plan.to+1)]],
  accept:moving?'Xác nhận chuyển':'Xác nhận đặt'})||homePlan!==plan)return;
 const current=HomeCore.get(state);
 const ok=moving?current[homeRoom][plan.from]===plan.item&&HomeCore.move(state,homeRoom,plan.from,plan.to):
  HomeCore.place(state,homeRoom,plan.to,plan.item);
 homePlan=null;homeFrom=null;
 if(ok){if(!moving)recordFarmProgress(state,'homePlace');save();}
 syncHome();homeText('homeStatus',ok?(moving?'Đã chuyển đồ.':'Đã đặt nội thất.'):'Ô hoặc vật phẩm đã thay đổi. Chọn lại để tiếp tục.');
}
function syncHomeRoom(h){
 const tabs=$('homeTabs');
 if(!tabs.children.length)for(const [room,d] of Object.entries(HomeCore.rooms)){
  const button=document.createElement('button');
  button.type='button';button.dataset.room=room;
  button.onclick=()=>{homeRoom=room;homeFrom=null;homeSelected=null;homePlan=null;syncHome();};tabs.append(button);
 }
 for(const tab of tabs.children){
  const d=HomeCore.rooms[tab.dataset.room],open=HomeCore.roomOpen(h,tab.dataset.room);
  tab.textContent=d.name+(open?'':' · Nhà '+d.level);
  tab.disabled=!open;tab.setAttribute('aria-pressed',String(tab.dataset.room===homeRoom));
 }
 const items=h[homeRoom],rotations=h.rotation[homeRoom];
 const finish=homeFinish||h;
 const artKey=JSON.stringify([homeRoom,finish.theme,finish.wall,items,rotations,homeFrom,homePlan]);
 if(artKey!==homeRoomArtSignature){
  homeRoomArtSignature=artKey;$('homeRoomArt').innerHTML=HomeArt.room({...h,theme:finish.theme,wall:finish.wall},homeRoom,homeFrom,homePlan);
  livingFeedback($('homeRoomArt'),'item');
  $('homeRoomArt').setAttribute('aria-label',HomeCore.rooms[homeRoom].name+' · '+items.filter(Boolean).length+' vật phẩm đang đặt');
 }
 for(const id of ['homeTheme','homeWall','homeMode'])$(id).disabled=saveBlocked;
 $('homeTheme').value=finish.theme;$('homeWall').value=finish.wall;$('homeMode').value=homeMode;
 $('homeFinishActions').hidden=!homeFinish;
 $('homePlanActions').hidden=!homePlan&&homeFrom===null;
 $('homeConfirmPlan').disabled=!homePlan||saveBlocked;
 $('homeApplyFinish').disabled=saveBlocked;
 $('homeConfirmPlan').textContent=homeMode==='move'?'Xác nhận chuyển':'Xác nhận đặt';
 const board=$('homeBoard');
 board.dataset.room=homeRoom;board.dataset.theme=h.theme;board.dataset.wall=h.wall;
 board.style.setProperty('--home-cols',HomeCore.rooms[homeRoom].cols);
 while(board.children.length>items.length)board.lastElementChild.remove();
 while(board.children.length<items.length){
  const i=board.children.length,button=document.createElement('button');
  button.type='button';button.className='home-slot';button.onclick=event=>applyHomeSlot(i,event);
  board.append(button);
 }
 items.forEach((k,i)=>{
  const b=board.children[i], key=(k||'')+':'+rotations[i],label=k?HomeCore.items[k].name:'Ô trống';
  if(b.dataset.art!==key){
   b.dataset.art=key;
   b.innerHTML=(k?HomeArt.furniture(k,rotations[i]):'<span class="home-empty">＋</span>')+'<small class="home-slot-number">'+(i+1)+'</small>';
  }
  b.title=label;b.setAttribute('aria-label','Ô '+(i+1)+': '+label);
  b.setAttribute('aria-pressed',String(homeFrom===i||homePlan?.to===i));b.disabled=saveBlocked;
 });
 homeText('homeRoomSummary',HomeCore.rooms[homeRoom].name+' · '+items.filter(Boolean).length+'/'+items.length+' ô đang dùng');
}

function homeCatalogRow(k,d){
 let entry=homeCatalogRows.get(k);
 if(entry)return entry;
 const row=document.createElement('div');row.className='home-item';row.dataset.item=k;
 const art=document.createElement('button'),info=document.createElement('div'),buy=document.createElement('button'),select=document.createElement('button');
 for(const button of [art,buy,select])button.type='button';
 art.className='home-item-preview';art.setAttribute('aria-label','Xem '+d.name);art.innerHTML=HomeArt.furniture(k);
 art.onclick=()=>{homePreviewItem=k;syncHome();};
 buy.textContent=d.crafted?'Chế tác tại vườn':'Mua '+money(d.cost);
 buy.onclick=event=>{
  if(event.detail>1||buy.disabled)return;
  const owner=state;
  homeTransaction(async ()=>{
   if(!await GameDialog.ask(()=>({title:'Mua '+d.name,type:'transaction',cost:d.cost,
    details:[['Trong Kho',HomeCore.get(state).stock[k]||0]],accept:'Xác nhận mua'})))return null;
   if(state!==owner||saveBlocked)return false;
   if(!HomeCore.buy(state,k))return false;
   if(HomeCore.itemFits(k,homeRoom)){homeSelected=k;homeMode='place';homeFrom=null;homePlan=null;}
   return true;
  },'Đã mua '+d.name+'.','homeBuy');
 };
 select.textContent='Chọn đặt';
 select.onclick=()=>{homeSelected=k;homeMode='place';homeFrom=null;homePlan=null;syncHome();homeText('homeStatus','Chạm ô trống để đặt '+d.name+'.');};
 row.append(art,info,buy,select);
 entry={row,info,buy,select};homeCatalogRows.set(k,entry);return entry;
}

function syncHomeCatalog(h){
 const query=CropCatalog.fold($('homeQuery').value.trim()),scope=$('homeCatalog').value,filter=$('homeStock').value;
 const list=$('homeItems');
 let count=0;
 for(const [k,d] of Object.entries(HomeCore.items)){
  const owned=h.stock[k]||0,free=HomeCore.available(h,k),fits=HomeCore.itemFits(k,homeRoom);
  const locked=h.level<d.level,item=homeCatalogRow(k,d);
  if(!item.row.parentElement)list.append(item.row);
  item.row.hidden=(scope==='room'&&!fits)||!CropCatalog.fold(d.name).includes(query)||
   (filter==='owned'&&!owned)||(filter==='free'&&!free)||(filter==='locked'&&!locked);
  if(item.row.hidden)continue;
  count++;
  item.info.textContent=d.name+' · '+HomeCore.rooms[d.room].name+' · Có '+owned+' · Dùng '+(owned-free)+' · Rảnh '+free+(locked?' · Nhà '+d.level:'');
  item.buy.disabled=d.crafted||saveBlocked||locked||state.coins<d.cost||owned>=20;
  item.select.disabled=saveBlocked||locked||!fits||free<1;
  item.select.setAttribute('aria-pressed',String(homeSelected===k));
 }
 homeText('homeCatalogCount',count?count+' vật phẩm phù hợp':'Không có vật phẩm phù hợp.');
 const preview=$('homeFurniturePreview'),d=HomeCore.items[homePreviewItem];preview.hidden=!d;
 if(d){
  const art=$('homePreviewArt');
  if(art.dataset.item!==homePreviewItem){art.dataset.item=homePreviewItem;art.innerHTML=HomeArt.furniture(homePreviewItem);}
  homeText('homePreviewDetails',d.name+' · '+HomeCore.rooms[d.room].name+' · Nhà '+d.level+' · '+(d.crafted?'Chế tác tại vườn':money(d.cost)));
 }
 homeText('homeCollection','Sưu tầm '+Object.values(h.stock).filter(n=>n>0).length+'/'+Object.keys(HomeCore.items).length+' loại nội thất.');
}

function syncHome(){
 if(!$('homePanel').open||$('homePanel').hidden)return;
 syncHomeEnvironment();
 const h=HomeCore.get(state);
 if(homeOwner!==state){
  $('homeName').value=h.name||'';
  $('homeNameStatus').textContent='';
  homeOwner=state;homeRoom='inside';homeSelected=null;homeFrom=null;homePreviewTier=null;homePreviewItem=null;homeMode='place';homePlan=null;homeFinish=null;}
 if(!HomeCore.roomOpen(h,homeRoom)){homeRoom='inside';homeFrom=null;}
 if(homeSelected&&!HomeCore.itemFits(homeSelected,homeRoom))homeSelected=null;
 const sig=JSON.stringify([h,homeDisplayName(state),state.coins,state.xp,saveBlocked,homeRoom,homeSelected,homeMode,homeFrom,homePlan,homeFinish,homePreviewTier,homePreviewItem,$('homeQuery').value,$('homeCatalog').value,$('homeStock').value]);
 if(sig===homeSignature)return;homeSignature=sig;
 syncHomeOverview(h);
 $('homeBody').hidden=!h.level;
 if(h.level){syncHomeRoom(h);syncHomeCatalog(h);}
}

function initHome(){
 $('homePanel').addEventListener('toggle',()=>{
  if(!$('homePanel').open){homePlan=null;homeFrom=null;homeFinish=null;}
  syncHome();
 });
 $('homeIdentity').onsubmit=async event=>{
  event.preventDefault();
  if(saveBlocked)return;
  const result=await GameDialog.ask({title:'Đổi tên Nhà',type:'input',value:$('homeName').value,
   inputLabel:'Tên Nhà mới',maxLength:30,accept:'Lưu tên'});
  if(!result)return;
  if(!HomeCore.rename(state,result.input)){
   GameDialog.tell('Tên Nhà chưa hợp lệ','Dùng từ 1 đến 30 ký tự, bỏ ký tự điều khiển.','warning');
   homeText('homeNameStatus','Nhập tên từ 1 đến 30 ký tự, bỏ ký tự điều khiển.');
   return;
  }
  $('homeName').value=state.home.name;
  save();requestDraw();
  syncHome();
  homeText('homeNameStatus','Đã lưu tên Nhà.');GameDialog.toast('Đã lưu tên Nhà.');
 };
 $('homeReturn').onclick=()=>ExperienceUI.switchArea('farm',true);
 $('homeUpgrade').onclick=event=>{
  if(event.detail>1)return;
  const owner=state,q=HomeCore.upgradeQuote(state);
  if(!q?.eligible||!q.affordable)return;
  homeTransaction(async ()=>{
   if(!await GameDialog.ask(()=>({title:'Mở '+q.name,type:'transaction',cost:q.cost,
    details:[['Cấp Nhà',q.tier],['Cấp người chơi yêu cầu',q.player]],
    issue:HomeCore.upgradeQuote(state)?.tier!==q.tier?'Cấp Nhà đã thay đổi.':'',accept:'Xác nhận nâng cấp'})))return null;
   if(state!==owner||saveBlocked||!HomeCore.upgrade(state,q.tier))return false;
   homePreviewTier=q.tier;return true;
  },'Đã mở '+q.name+'.','homeUpgrade');
 };
 $('homeTheme').onchange=$('homeWall').onchange=()=>{
  const h=HomeCore.get(state),theme=$('homeTheme').value,wall=$('homeWall').value;
  homeFinish=theme===h.theme&&wall===h.wall?null:{theme,wall};syncHome();
 };
 $('homeApplyFinish').onclick=()=>{
  if(saveBlocked||!homeFinish)return;
  const {theme,wall}=homeFinish;
  if(HomeCore.themes.includes(theme)&&HomeCore.walls.includes(wall)&&HomeCore.theme(state,theme)&&HomeCore.wall(state,wall)){
   homeFinish=null;save();syncHome();homeText('homeStatus','Đã lưu sàn và tường.');
  }
 };
 $('homeCancelFinish').onclick=()=>{homeFinish=null;syncHome();};
 $('homeMode').onchange=()=>{homeMode=$('homeMode').value;homeFrom=null;homePlan=null;syncHome();};
 $('homeConfirmPlan').onclick=confirmHomePlan;
 $('homeCancelPlan').onclick=()=>{homePlan=null;homeFrom=null;syncHome();homeText('homeStatus','Đã hủy xem trước.');};
 $('homeInspect').onclick=()=>{
  const art=$('homeRoomArt'),zoom=art.dataset.zoom!=='true';
  art.dataset.zoom=String(zoom);$('homeInspect').setAttribute('aria-pressed',String(zoom));
  if(zoom){art.scrollLeft=(art.scrollWidth-art.clientWidth)/2;art.scrollTop=(art.scrollHeight-art.clientHeight)/2;}
 };
 $('homeQuery').oninput=syncHome;$('homeCatalog').onchange=$('homeStock').onchange=syncHome;
}
