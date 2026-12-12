// Garden UI adapter; HomeCore remains host-independent.
let homeRoom='inside',homeSelected=null,homeSignature='',homeMode='place',homeFrom=null;
let homeExteriorSignature='',homeRoomArtSignature='';
const HOME_ART={bed:'<rect x="8" y="13" width="48" height="38" rx="5" fill="#92633e"/><rect x="11" y="17" width="42" height="29" rx="4" fill="#eac999"/><rect x="13" y="18" width="14" height="11" rx="3" fill="#fff3d8"/><rect x="28" y="18" width="23" height="26" rx="3" fill="#8cad93"/>',table:'<path d="M12 28v24m40-24v24" stroke="#855836" stroke-width="5"/><rect x="7" y="14" width="50" height="21" rx="6" fill="#b98a56" stroke="#805537" stroke-width="2"/><path d="M13 20h38" stroke="#e7bb80" stroke-width="2"/>',chair:'<path d="M20 31v23m24-23v23" stroke="#8a5e3d" stroke-width="5"/><rect x="17" y="9" width="30" height="28" rx="5" fill="#bb905f"/><rect x="17" y="31" width="30" height="12" rx="3" fill="#e5c28e"/>',plant:'<path d="M21 36h22l-4 18H25z" fill="#b87350"/><path d="M32 38V11" stroke="#397748" stroke-width="3"/><ellipse cx="23" cy="19" rx="12" ry="6" transform="rotate(35 23 19)" fill="#74ad58"/><ellipse cx="42" cy="15" rx="12" ry="6" transform="rotate(-35 42 15)" fill="#4b8e53"/>',lamp:'<path d="M32 25v27m-12 2h24" stroke="#8a6c40" stroke-width="4"/><path d="M21 9h22l8 22H13z" fill="#f4d188" stroke="#b18a51" stroke-width="2"/>',fence:'<path d="M9 26h46M9 42h46" stroke="#c59b65" stroke-width="7"/><path d="M13 16v38m19-38v38m19-38v38" stroke="#92643e" stroke-width="7" stroke-linecap="round"/>',path:'<rect x="8" y="8" width="48" height="48" rx="10" fill="#d9d4be" stroke="#9caa9e" stroke-width="2"/><path d="M32 8v48M8 32h48" stroke="#b0b5a8" stroke-width="2"/>',flowers:'<ellipse cx="32" cy="45" rx="24" ry="12" fill="#95754c"/><path d="M18 42V22m14 20V13m14 29V25" stroke="#568648" stroke-width="3"/><circle cx="18" cy="22" r="8" fill="#e9a1ad"/><circle cx="32" cy="13" r="8" fill="#f4d475"/><circle cx="46" cy="25" r="8" fill="#dba6e4"/>',bench:'<path d="M13 30v23m38-23v23" stroke="#76523b" stroke-width="5"/><rect x="9" y="14" width="46" height="17" rx="3" fill="#b98c59"/><rect x="8" y="34" width="48" height="10" rx="3" fill="#dcb985"/>',lantern:'<path d="M32 28v27" stroke="#5d6656" stroke-width="5"/><rect x="21" y="12" width="22" height="24" rx="3" fill="#f5d88b" stroke="#62705b" stroke-width="3"/><path d="M17 12l15-9 15 9z" fill="#62705b"/>'};

Object.assign(HOME_ART,{
 sofa:'<rect x="5" y="16" width="54" height="32" rx="8" fill="#779a8b"/><rect x="12" y="29" width="40" height="18" rx="4" fill="#aac5ad"/><path d="M12 48v7m40-7v7" stroke="#79583d" stroke-width="4"/>',
 bookcase:'<rect x="11" y="5" width="42" height="54" rx="3" fill="#96623b"/><path d="M15 23h34M15 42h34" stroke="#e4bd80" stroke-width="4"/><path d="M19 10v11m7-11v11m8-11v11m9 5v13m-10-13v13m-12 5v10" stroke="#b8cf8e" stroke-width="5"/>',
 nightstand:'<rect x="14" y="18" width="36" height="37" rx="4" fill="#c28c5d"/><path d="M18 34h28M27 27h10m-10 16h10" stroke="#78553d" stroke-width="3"/>',
 doubleBed:'<rect x="5" y="10" width="54" height="45" rx="5" fill="#94694b"/><rect x="9" y="14" width="46" height="35" rx="3" fill="#b29bca"/><rect x="12" y="15" width="17" height="11" rx="3" fill="#fff4de"/><rect x="35" y="15" width="17" height="11" rx="3" fill="#fff4de"/>',
 stove:'<rect x="9" y="12" width="46" height="44" rx="5" fill="#9ca7a4"/><circle cx="22" cy="23" r="7" fill="#455955"/><circle cx="43" cy="23" r="7" fill="#455955"/><rect x="16" y="35" width="32" height="15" rx="3" fill="#47595b"/>',
 counter:'<rect x="8" y="20" width="48" height="35" rx="3" fill="#8cad93"/><rect x="5" y="13" width="54" height="11" rx="4" fill="#d9d5bf"/><path d="M32 25v30M23 32v8m18-8v8" stroke="#556e5c" stroke-width="3"/>',
 fountain:'<ellipse cx="32" cy="48" rx="27" ry="10" fill="#b4c1bb"/><ellipse cx="32" cy="45" rx="22" ry="7" fill="#78bfd2"/><path d="M32 42V18" stroke="#92a29a" stroke-width="7"/><path d="M32 15Q15 13 13 38M32 15Q49 13 51 38" fill="none" stroke="#76cbe0" stroke-width="3"/>',
 pergola:'<path d="M9 13v43m46-43v43M7 13h50M7 23h50" stroke="#98633f" stroke-width="6"/><path d="M7 12Q30 28 57 10" fill="none" stroke="#66974b" stroke-width="7"/><circle cx="16" cy="16" r="5" fill="#e7a1b4"/><circle cx="45" cy="17" r="5" fill="#e7a1b4"/>',
 lounge:'<path d="M12 45L22 12l10 23h22v10z" fill="#e9d4a5" stroke="#94704c" stroke-width="3"/><path d="M14 46v9m36-9v9" stroke="#94704c" stroke-width="4"/>',
 piano:'<path d="M9 13h46v39H9z" fill="#403c3b"/><rect x="12" y="31" width="40" height="12" fill="#f5efd9"/><path d="M20 31v7m9-7v7m9-7v7m9-7v7" stroke="#333" stroke-width="3"/><path d="M15 52v7m34-7v7" stroke="#403c3b" stroke-width="5"/>',
 statue:'<rect x="13" y="47" width="38" height="10" rx="2" fill="#aeb9b1"/><path d="M25 46l3-16-8-9 8-6 7 8 10-3 2 7-12 7 5 12z" fill="#d5d9d1"/><circle cx="31" cy="11" r="7" fill="#d5d9d1"/>'
});
Object.assign(HOME_ART,Object.fromEntries(Object.entries({roseVase:'#d65475',sunflowerVase:'#eec54c',lotusPot:'#e7a2bc',succulentPot:'#8eae9f'}).map(([k,c])=>[k,`<path d="M17 39h30l-5 17H22z" fill="#b78461"/><path d="M32 39V12m0 19l-12-9m12 5l12-8" stroke="#548b55" stroke-width="3"/><circle cx="32" cy="13" r="10" fill="${c}"/><circle cx="32" cy="13" r="4" fill="#c6a14c"/><ellipse cx="21" cy="25" rx="7" ry="4" fill="#78a86a"/><ellipse cx="43" cy="22" rx="7" ry="4" fill="#78a86a"/>`])));
function homeArt(k,a=0){return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g transform="rotate('+(a*90)+' 32 32)">'+HOME_ART[k]+'</g></svg>';}
let homeOwner,homePreviewTier=null,homePreviewItem=null,homeBusy=false;
const homeCatalogRows=new Map();
const homeText=(id,value)=>{const node=$(id);if(node.textContent!==value)node.textContent=value;};

function homeTransaction(action,message,eventName){
 if(saveBlocked||homeBusy)return;
 homeBusy=true;
 try{
  const result=action();
  if(result===null)return;
  if(result){
   recordFarmProgress(state,eventName);
   update();homeText('homeStatus',message);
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

function applyHomeSlot(i,event){
 if(saveBlocked||event.detail>1)return;
 const h=HomeCore.get(state),k=h[homeRoom][i];
 if(homeMode==='move'&&k){
  homeFrom=i;syncHome();homeText('homeStatus','Chọn ô trống để chuyển '+HomeCore.items[k].name+'.');return;
 }
 let ok=false,message='';
 if(homeMode==='move'&&homeFrom!==null){
  ok=HomeCore.move(state,homeRoom,homeFrom,i);
  if(ok)homeFrom=null;
  message='Đã chuyển đồ.';
 }else if(homeMode==='rotate'){
  ok=HomeCore.rotate(state,homeRoom,i);message='Đã xoay 90°.';
 }else if(homeMode==='remove'||homeMode==='place'){
  ok=HomeCore.place(state,homeRoom,i,homeMode==='remove'||k?null:homeSelected);
  message=k?'Đã cất vào kho.':'Đã đặt nội thất.';
  if(ok&&!k)recordFarmProgress(state,'homePlace');
 }
 if(ok){save();syncHome();}
 homeText('homeStatus',ok?message:'Chọn vật phẩm và ô phù hợp cho thao tác hiện tại.');
}

function syncHomeRoom(h){
 const tabs=$('homeTabs');
 if(!tabs.children.length)for(const [room,d] of Object.entries(HomeCore.rooms)){
  const button=document.createElement('button');
  button.type='button';button.dataset.room=room;
  button.onclick=()=>{homeRoom=room;homeFrom=null;homeSelected=null;syncHome();};tabs.append(button);
 }
 for(const tab of tabs.children){
  const d=HomeCore.rooms[tab.dataset.room],open=HomeCore.roomOpen(h,tab.dataset.room);
  tab.textContent=d.name+(open?'':' · Nhà '+d.level);
  tab.disabled=!open;tab.setAttribute('aria-pressed',String(tab.dataset.room===homeRoom));
 }
 const items=h[homeRoom],rotations=h.rotation[homeRoom];
 const artKey=JSON.stringify([homeRoom,h.theme,h.wall,items,rotations,homeFrom]);
 if(artKey!==homeRoomArtSignature){
  homeRoomArtSignature=artKey;$('homeRoomArt').innerHTML=HomeArt.room(h,homeRoom,homeFrom);
  livingFeedback($('homeRoomArt'),'item');
  $('homeRoomArt').setAttribute('aria-label',HomeCore.rooms[homeRoom].name+' · '+items.filter(Boolean).length+' vật phẩm đang đặt');
 }
 for(const id of ['homeTheme','homeWall','homeMode'])$(id).disabled=saveBlocked;
 $('homeTheme').value=h.theme;$('homeWall').value=h.wall;$('homeMode').value=homeMode;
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
   b.innerHTML=(k?homeArt(k,rotations[i]):'<span class="home-empty">＋</span>')+'<small class="home-slot-number">'+(i+1)+'</small>';
  }
  b.title=label;b.setAttribute('aria-label','Ô '+(i+1)+': '+label);
  b.setAttribute('aria-pressed',String(homeFrom===i));b.disabled=saveBlocked;
 });
 homeText('homeRoomSummary',HomeCore.rooms[homeRoom].name+' · '+items.filter(Boolean).length+'/'+items.length+' ô đang dùng');
}

function homeCatalogRow(k,d){
 let entry=homeCatalogRows.get(k);
 if(entry)return entry;
 const row=document.createElement('div');row.className='home-item';row.dataset.item=k;
 const art=document.createElement('button'),info=document.createElement('div'),buy=document.createElement('button'),select=document.createElement('button');
 for(const button of [art,buy,select])button.type='button';
 art.className='home-item-preview';art.setAttribute('aria-label','Xem '+d.name);art.innerHTML=homeArt(k);
 art.onclick=()=>{homePreviewItem=k;syncHome();};
 buy.textContent=d.crafted?'Chế tác tại vườn':'Mua '+money(d.cost);
 buy.onclick=event=>{
  if(event.detail>1||buy.disabled)return;
  const owner=state;
  homeTransaction(()=>{
   if(!confirm('Mua '+d.name+' với '+money(d.cost)+'?'))return null;
   if(state!==owner||saveBlocked)return false;
   if(!HomeCore.buy(state,k))return false;
   if(HomeCore.itemFits(k,homeRoom)){homeSelected=k;homeMode='place';homeFrom=null;}
   return true;
  },'Đã mua '+d.name+'.','homeBuy');
 };
 select.textContent='Chọn đặt';
 select.onclick=()=>{homeSelected=k;homeMode='place';homeFrom=null;syncHome();homeText('homeStatus','Chạm ô trống để đặt '+d.name+'.');};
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
  if(art.dataset.item!==homePreviewItem){art.dataset.item=homePreviewItem;art.innerHTML=homeArt(homePreviewItem);}
  homeText('homePreviewDetails',d.name+' · '+HomeCore.rooms[d.room].name+' · Nhà '+d.level+' · '+(d.crafted?'Chế tác tại vườn':money(d.cost)));
 }
 homeText('homeCollection','Sưu tầm '+Object.values(h.stock).filter(n=>n>0).length+'/'+Object.keys(HomeCore.items).length+' loại nội thất.');
}

function syncHome(){
 if(!$('homePanel').open)return;
 const h=HomeCore.get(state);
 if(homeOwner!==state){
  $('homeName').value=h.name||'';
  $('homeNameStatus').textContent='';
  homeOwner=state;homeRoom='inside';homeSelected=null;homeFrom=null;homePreviewTier=null;homePreviewItem=null;homeMode='place';}
 if(!HomeCore.roomOpen(h,homeRoom)){homeRoom='inside';homeFrom=null;}
 if(homeSelected&&!HomeCore.itemFits(homeSelected,homeRoom))homeSelected=null;
 const sig=JSON.stringify([h,homeDisplayName(state),state.coins,state.xp,saveBlocked,homeRoom,homeSelected,homeMode,homeFrom,homePreviewTier,homePreviewItem,$('homeQuery').value,$('homeCatalog').value,$('homeStock').value]);
 if(sig===homeSignature)return;homeSignature=sig;
 syncHomeOverview(h);
 $('homeBody').hidden=!h.level;
 if(h.level){syncHomeRoom(h);syncHomeCatalog(h);}
}

function initHome(){
 $('homePanel').addEventListener('toggle',syncHome);
 $('homeIdentity').onsubmit=event=>{
  event.preventDefault();
  if(saveBlocked)return;
  if(!HomeCore.rename(state,$('homeName').value)){
   homeText('homeNameStatus','Nhập tên từ 1 đến 30 ký tự, bỏ ký tự điều khiển.');
   return;
  }
  $('homeName').value=state.home.name;
  save();
  syncHome();
  homeText('homeNameStatus','Đã lưu tên Nhà.');
 };
 $('homeReturn').onclick=()=>ExperienceUI.switchArea('farm',true);
 $('homeUpgrade').onclick=event=>{
  if(event.detail>1)return;
  const owner=state,q=HomeCore.upgradeQuote(state);
  if(!q?.eligible||!q.affordable)return;
  homeTransaction(()=>{
   if(q.cost&&!confirm('Nâng cấp lên '+q.name+' với '+money(q.cost)+'?'))return null;
   if(state!==owner||saveBlocked||!HomeCore.upgrade(state,q.tier))return false;
   homePreviewTier=q.tier;return true;
  },'Đã mở '+q.name+'.','homeUpgrade');
 };
 $('homeTheme').onchange=()=>{if(!saveBlocked&&HomeCore.theme(state,$('homeTheme').value)){save();syncHome();}};
 $('homeWall').onchange=()=>{if(!saveBlocked&&HomeCore.wall(state,$('homeWall').value)){save();syncHome();}};
 $('homeMode').onchange=()=>{homeMode=$('homeMode').value;homeFrom=null;syncHome();};
 $('homeQuery').oninput=syncHome;$('homeCatalog').onchange=$('homeStock').onchange=syncHome;
}
