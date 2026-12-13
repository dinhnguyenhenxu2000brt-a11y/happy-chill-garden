// Host adapter; render only when avatar changes, no independent animation loop.

// CharacterArt: shared layered 2D ink and wash illustrations; no state mutations.
const CharacterArt=(()=>{
 const stroke='#665747';
 const farmSprites=new Map();
 const signature=c=>[c.skin,c.hair,c.style,c.outfit,c.accessory].join(':');
 function farmSprite(c){
  const key=signature(c);
  if(!farmSprites.has(key)){
   const image=new Image(120,156);
   image.onload=()=>{if(signature(CharacterCore.get(state))===key)requestDraw(true);};
   // Explicit intrinsic size keeps the SVG crisp when decoded into the shared atlas-sized slot.
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    picture(c).replace('<svg ','<svg width="180" height="234" '));
   farmSprites.set(key,image);
   if(farmSprites.size>4)farmSprites.delete(farmSprites.keys().next().value);
  }
  const image=farmSprites.get(key);
  return image.complete&&image.naturalWidth?image:null;
 }
 const hairBack={long:'<path d="M37 34Q22 55 29 91L45 87 79 92Q96 60 84 35Z"/>',bob:'<path d="M37 32Q19 51 30 76L46 72 76 78Q98 58 82 32Z"/>',bun:'<ellipse cx="76" cy="23" rx="16" ry="15"/>',ponytail:'<path d="M80 37Q113 35 99 81Q91 94 83 78Q93 64 77 57Z"/>',curly:'<path d="M39 29Q22 30 26 51Q14 63 31 77L43 72 80 76Q101 67 91 48Q97 33 80 29Z"/>',short:''};
 function picture(c,view='0 0 120 156',npc='',parts=false){
  const skin=CharacterCore.skins[c.skin]||CharacterCore.skins[0],hair=npc==='chief'?'#a6a49a':CharacterCore.hairs[c.hair]||CharacterCore.hairs[0],cloth=CharacterCore.items[c.outfit]?.color||'#648e75';
  const outfit={shirt:'<path d="M46 84l14 10 14-10M60 94v27"/><path d="M46 106h9v10h-9z"/>',denim:'<path d="M46 82v15h28V82M46 97l-7 26h42l-7-26" fill="#547c9a"/><circle cx="46" cy="96" r="2" fill="#e2c58a"/><circle cx="74" cy="96" r="2" fill="#e2c58a"/>',rose:'<path d="M43 86q17 18 34 0M42 119q18-6 36 0"/><path d="M53 99q7-8 14 0l-7 7z" fill="#efd3c8"/>',forest:'<path d="M60 88v33M44 103h11v10H44zM65 103h11v10H65z"/><path d="M44 86l9 10 7-8 7 8 9-10" fill="#a4b17c"/>',linen:'<path d="M48 85l12 12 12-12M47 102l26 0M47 111h26" stroke-dasharray="2 3"/>',spring:'<g fill="#fbe1ad" stroke="none"><circle cx="48" cy="99" r="3"/><circle cx="72" cy="107" r="3"/><circle cx="59" cy="116" r="3"/></g><path d="M49 102l-3 5m27 3 3 5"/>',summer:'<path d="M40 99h40M40 109h40M40 119h40" stroke="#f8edcf" stroke-width="3"/>',autumn:'<path d="M46 99q2-9 9-6q0 8-9 6m17 13q2-9 9-6q0 8-9 6" fill="#edc478"/>',winter:'<path d="M60 87v35M42 91l18 8 18-8M42 116h36" stroke="#e7e9e0" stroke-width="3"/>',festival:'<path d="M43 86l17 17 17-17M43 117h34" stroke="#eed18b" stroke-width="3"/><path d="M60 103l5 7-5 7-5-7Z" fill="#eed18b"/>'}[c.outfit]||'';
  const accessory={none:'',hat:'<path d="M26 39q32-13 67-1l5 8q-39 13-77 0Z" fill="#d4a76d" stroke="#9e7951"/><path d="M39 38q-4-31 20-31t23 31q-20 7-43 0" fill="#e8c48a" stroke="#9e7951"/><path d="M40 31q20 6 42 0" stroke="#9e7951" stroke-width="5"/><path d="M45 15l-2 11m9-14-2 13m11-14v13m9-10 2 11" stroke="#f6dfad" stroke-width="2"/>',scarf:'<path d="M44 79q16 10 32 0l1 12-14 4-2 21-10-3 3-21-13-4Z" fill="#ba6659" stroke="#8d5147"/><path d="M48 86l25 2" stroke="#eab49a"/>',glasses:'<g fill="#eaf4e8" fill-opacity=".27" stroke="#72584b" stroke-width="1.8"><circle cx="48" cy="54" r="10"/><circle cx="72" cy="54" r="10"/><path d="M58 54h4M38 51l-4-3m48 3 4-3"/></g>',flower:'<g transform="translate(83 35)"><path d="M0 6q12-4 11-11q-10-2-11 11" fill="#78a17b"/><g fill="#e6a5b4" stroke="#ba778b" stroke-width=".7"><ellipse cy="-5" rx="4" ry="6"/><ellipse cx="5" rx="6" ry="4"/><ellipse cy="5" rx="4" ry="6"/><ellipse cx="-5" rx="6" ry="4"/></g><circle r="3" fill="#f1d289"/></g>',beret:'<path d="M31 35Q22 13 53 12Q89 7 89 31Q70 40 31 35Z" fill="#8c627c" stroke="#634557"/><path d="M35 29q25-10 45-2" fill="none" stroke="#ba8ca1" stroke-width="2"/><path d="M58 12V7" stroke="#634557" stroke-width="3" stroke-linecap="round"/>',bow:'<path d="M60 91l-14-9v18l14-5 14 5V82Z" fill="#9e5067" stroke="#743d52"/><circle cx="60" cy="92" r="4" fill="#df9eaa"/>',earrings:'<g stroke="#b98c4e" fill="#eacb79"><path d="M33 65v5m54-5v5"/><path d="M33 68l4 7-4 4-4-4ZM87 68l4 7-4 4-4-4Z"/></g>',crown:'<path d="M35 37l-3-22 15 10L60 8l13 17 15-10-3 22q-25 6-50 0" fill="#eac86f" stroke="#a88947"/><path d="M36 33q24 5 48 0" stroke="#fff0ad" stroke-width="2"/><circle cx="60" cy="25" r="3" fill="#ad626a"/>'}[c.accessory]||'';
  const hairTop=c.style==='curly'?'<path d="M31 48Q19 36 34 30Q28 14 46 18Q57 5 69 18Q89 12 90 29Q103 37 88 49L79 39Q70 46 60 36Q48 48 39 40Z"/>':c.style==='bob'?'<path d="M31 49Q23 17 57 17Q97 15 90 53L80 47 78 32Q59 46 41 37L39 54Z"/>':'<path d="M32 48Q22 19 51 16Q81 8 90 34L89 49Q75 46 62 32Q52 45 38 44Z"/>';
  const art={
   back:`<g class="avatar-hair-back" fill="${hair}">${hairBack[c.style]||''}</g>`,
   clothes:`<g stroke="#574c43" stroke-opacity=".65" fill="none" class="avatar-outfit">${outfit}</g><path d="M41 84q19 8 38 0M48 124q12 2 24 0" stroke="#fff5dc" stroke-width=".8" opacity=".38" fill="none"/>`,
   face:`<path d="M53 75v8q7 6 14 0v-8" fill="${skin}"/><ellipse cx="32" cy="57" rx="5" ry="8" fill="${skin}"/><ellipse cx="88" cy="57" rx="5" ry="8" fill="${skin}"/><path d="M33 41Q35 20 60 20Q85 20 87 41L86 59Q84 79 60 81Q36 79 34 59Z" fill="${skin}"/><path d="M36 50q0-21 20-25" fill="none" stroke="#fff4db" stroke-width="4" opacity=".36"/><ellipse cx="42" cy="64" rx="6" ry="3" fill="#d88979" stroke="none" opacity=".43"/><ellipse cx="78" cy="64" rx="6" ry="3" fill="#d88979" stroke="none" opacity=".43"/><path d="M43 47q5-3 10 0m14 0q5-3 10 0" fill="none" stroke="${hair}" stroke-width="1.5"/>`,
   eyes:`<g class="avatar-eyes"><ellipse cx="48" cy="55" rx="3.7" ry="4.7" fill="#493e36" stroke="none"/><ellipse cx="72" cy="55" rx="3.7" ry="4.7" fill="#493e36" stroke="none"/><circle cx="47" cy="53" r="1.2" fill="#fff9e7" stroke="none"/><circle cx="71" cy="53" r="1.2" fill="#fff9e7" stroke="none"/></g>`,
   smile:`<path d="M37 59q1 6 4 10m42-10q-1 6-4 10" stroke="#8a634e" stroke-opacity=".19" stroke-width="1.5" fill="none"/><path d="M59 60l-1 3 3 0m-6 6q5 4 10 0" stroke="#9d6256" fill="none"/>${npc==='chief'?'<path d="M48 66q7-5 12 0q5-5 12 0l-4 3-8-1-8 1Z" fill="#a6a49a" stroke="none"/>':''}`,
   fringe:`<g fill="${hair}">${hairTop}</g><path d="M38 31q10-13 28-9m3 3 10 9" fill="none" stroke="#f7dbab" stroke-width="2" opacity=".30"/>`,
   accessory:`<g class="avatar-accessory">${accessory}</g>`,
  };
  if(parts){
   art.torso=`<path d="M43 80q17 6 34 0l-2 18 5 24q-20 6-40 0l5-24Z" fill="${cloth}"/><path d="M42 119q18 6 36 0" fill="none" stroke="#fff3cd" opacity=".6"/><path d="M44 113l3-11m29 11-3-11" stroke="#493d35" opacity=".19"/>`;
   for(const side of ['L','R']){
    const mirror=side==='L'?'':'translate(120 0) scale(-1 1)';
    const add=(key,body)=>art[key+side]=`<g transform="${mirror}">${body}</g>`;
    add('thigh','<path d="M44 117L45 131H59L60 118Z" fill="#667477"/>');
    add('shin','<path d="M45 127V137H58L59 127" fill="#667477"/>');
    add('shoe','<path d="M45 133q-10 0-12 8q8 5 25 0v-8Z" fill="#896e55"/><path d="M35 141q12 3 22 0" fill="none" stroke="#563f35" stroke-width="2"/>');
    add('sleeve',`<path d="M44 81Q37 82 31 92L28 99L39 105L46 93" fill="${cloth}"/><path d="M30 96L40 102" stroke="#fff1d1" opacity=".7"/>`);
    add('arm',`<path d="M29 98Q25 102 24 110L34 114L39 103Z" fill="${skin}"/>`);
    add('hand',`<path d="M24 107q-3 6 3 9t9-5l-1-4q-2-2-4 1" fill="${skin}"/>`);
   }
   return art;
  }
  return `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="146" rx="35" ry="6" fill="#4b6852" opacity=".15"/><g stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">${art.back}<path d="M44 117l1 19 13 1 2-16 2 16 13-1 1-19Z" fill="#667477"/><path d="M45 133q-10 0-12 8q8 5 25 0v-8m17 0q10 0 12 8q-8 5-25 0v-8" fill="#896e55"/><path d="M38 87q-9 3-15 21q-1 7 7 9q6 0 9-12l7-13m36-5q9 3 15 21q1 7-7 9q-6 0-9-12l-7-13" fill="${skin}"/><path d="M43 80q17 6 34 0l12 12-9 12-5-6 5 24q-20 6-40 0l5-24-5 6-9-12Z" fill="${cloth}"/><path d="M41 85l-8 7 7 9m1 20q18 5 38 0" fill="none" stroke="#f8f2da" opacity=".65"/>${art.clothes}${art.face}${art.eyes}${art.smile}${art.fringe}${art.accessory}</g></svg>`;
 }
 function item(k,appearance){const i=CharacterCore.items[k],c={...appearance,outfit:'shirt',accessory:'none',[i.slot]:k};return picture(c,i.slot==='outfit'?'17 77 86 52':k==='scarf'||k==='bow'?'26 69 68 53':'18 0 84 84');}
 function npc(i){const a=[{skin:1,hair:0,style:'short',outfit:'linen',accessory:'glasses'},{skin:0,hair:1,style:'bun',outfit:'rose',accessory:'flower'},{skin:2,hair:0,style:'short',outfit:'forest',accessory:'hat'}][i];return picture(a,'18 0 84 91',i===0?'chief':'');}
 return Object.freeze({picture,item,npc,signature,farmSprite});
})();
function avatarSVG(c){return typeof CharacterLayers==='undefined'?CharacterArt.picture(c):CharacterLayers.avatar(c);}
const characterFields={characterName:'name',characterSkin:'skin',characterHair:'hair',characterStyle:'style'};
const wardrobeButtons=new Map();
let characterOwner,characterDraft,characterPreview=null,characterBusy=false;
let characterArtSignature='',homeAvatarSignature='',characterShopSignature='',characterOfferSignature='';
const characterFold=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');

function characterText(id,value){
 const node=$(id);
 if(node.textContent!==value)node.textContent=value;
}

function wardrobeAvailability(offer){
 if(offer.active)return offer.slot==='outfit'?'Đang mặc':'Đang dùng';
 if(offer.owned)return 'Đã sở hữu';
 return money(offer.cost)+' · Cấp '+offer.level+(offer.unlocked?'':' · Chưa mở khóa');
}

function syncWardrobe(c){
 if(!wardrobeButtons.size)buildWardrobe();
 const query=characterFold($('characterQuery').value.trim()),filter=$('characterFilter').value,ownership=$('characterOwnership').value;
 const signature=JSON.stringify([query,filter,ownership,state.coins,state.xp,c.owned,CharacterArt.signature(c),characterPreview]);
 if(signature===characterShopSignature)return;
 characterShopSignature=signature;
 let visible=0;
 for(const [k,button] of wardrobeButtons){
  const offer=CharacterCore.quote(state,k);
  const group=offer.theme==='season'?SEASONS[offer.season].name:offer.theme==='festival'?'Lễ hội':'';
  const matchesGroup=filter==='all'||filter===offer.slot||filter===offer.theme;
  const matchesStatus=ownership==='all'||(ownership==='owned'&&offer.owned)||(ownership==='equipped'&&offer.active)||
   (ownership==='available'&&!offer.owned&&offer.unlocked)||(ownership==='locked'&&!offer.unlocked);
  button.hidden=!(matchesGroup&&matchesStatus&&characterFold(offer.name+' '+group).includes(query));
  if(!button.hidden){
   visible++;
   const art=button.firstElementChild,look=[c.skin,c.hair,c.style].join(':');
   if(art.dataset.look!==look){art.dataset.look=look;art.innerHTML=CharacterArt.item(k,c);}
  }
  button.dataset.owned=String(offer.owned);
  button.dataset.equipped=String(offer.active);
  button.setAttribute('aria-pressed',String(characterPreview===k));
  button.lastElementChild.textContent=[offer.name,group,wardrobeAvailability(offer)].filter(Boolean).join(' · ');
 }
 $('characterEmpty').hidden=visible>0;
}

function syncCharacter(){
 const c=CharacterCore.get(state);
 characterText('characterNameSummary',c.name);
 if($('homePanel').open){
  const home=$('homeAvatar'),level=HomeCore.get(state).level;
  const signature=JSON.stringify([level,c.name,c.skin,c.hair,c.style,c.outfit,c.accessory]);
  if(signature!==homeAvatarSignature){
   homeAvatarSignature=signature;
   home.hidden=!level;
   if(level){
    home.querySelector('.avatar-art').innerHTML=avatarSVG(c);
    home.querySelector('span').textContent=c.name;
   }
  }
 }
 if(characterOwner!==state){
  characterOwner=state;
  characterDraft=CharacterCore.appearance(c);
  characterPreview=null;
  characterText('characterStatus','');
 }
 if(!$('characterPanel').open||$('characterPanel').hidden)return;
 const draft=characterDraft,offer=CharacterCore.quote(state,characterPreview);
 const pending=Object.values(characterFields).some(k=>c[k]!==draft[k]);
 const display={...c,...draft};
 if(offer)display[offer.slot]=characterPreview;
 const artSignature=CharacterArt.signature(display);
 if(artSignature!==characterArtSignature){
  characterArtSignature=artSignature;
  $('characterArt').innerHTML=avatarSVG(display);
  livingFeedback($('characterArt'),'item');
 }
 characterText('characterPreviewState',offer?'Đang xem trước: '+offer.name:pending?'Ngoại hình chưa lưu':'Ngoại hình đang dùng');
 const avatarLabel='Ảnh nhân vật '+c.name+(offer||pending?' · Bản xem trước':'');
 if($('characterArt').getAttribute('aria-label')!==avatarLabel)$('characterArt').setAttribute('aria-label',avatarLabel);
 for(const [id,k] of Object.entries(characterFields)){
  if($(id).value!==String(draft[k]))$(id).value=String(draft[k]);
 }
 $('characterSaveName').disabled=saveBlocked||!pending;
 $('characterReset').disabled=!pending;
 const level=1+Math.floor(state.xp/100),homeLevel=HomeCore.get(state).level;
 const stats=CharacterCore.collection(c);
 characterText('characterProfile',c.name+' · Cấp '+level+' · '+state.xp+' XP · '+achievementPoints(state)+' điểm thành tựu · '+
  (state.collection||[]).length+' giống đã nhận thưởng · '+state.tiles.length+' ô đất · '+(homeLevel?homeDisplayName(state)+' · Nhà cấp '+homeLevel:'Chưa sở hữu nhà'));
 $('characterXP').value=state.xp%100;
 $('characterHome').hidden=!FeatureUnlock.available('home',state);
 characterText('characterCount',stats.owned+'/'+stats.total+' vật phẩm · Theo mùa '+stats.seasonal+'/4 · Lễ hội '+stats.festival+'/2');
 $('characterOffer').hidden=!offer;
 if(offer){
  if(characterOfferSignature!==artSignature){
   characterOfferSignature=artSignature;
   $('characterOfferArt').innerHTML=$('characterArt').innerHTML;
  }
  characterText('characterOfferName',offer.name);
  characterText('characterOfferDetails',wardrobeAvailability(offer)+(offer.owned?'':' · Số dư '+money(state.coins)+
   (offer.unlocked&&!offer.affordable?' · Thiếu '+money(offer.cost-state.coins):'')));
  characterText('characterApply',offer.active?'Đang dùng':!offer.owned?'Mua vật phẩm':characterPreview==='none'?'Tháo phụ kiện':'Trang bị');
 }
 $('characterApply').disabled=saveBlocked||!offer||offer.active||(!offer.owned&&(!offer.unlocked||!offer.affordable));
 syncWardrobe(c);
}

function finishCharacterChange(text,event,spent=false){
 if(event)recordFarmProgress(state,event);
 if(spent)$('coins').textContent='🪙 '+money(state.coins);
 save();
 CharacterArt.farmSprite(CharacterCore.get(state));
 requestDraw();
 syncCharacter();
 characterText('characterStatus',text);GameDialog.toast(text);
}

async function applyCharacterItem(){
 if(saveBlocked||characterBusy||!characterPreview)return;
 const k=characterPreview,offer=CharacterCore.quote(state,k);
 if(!offer||offer.active)return;
 if(offer.owned){
  if(!await GameDialog.ask({title:k==='none'?'Tháo phụ kiện':'Trang bị '+offer.name,accept:'Xác nhận trang bị'})||!CharacterCore.equip(state,k))return;
  characterPreview=null;
  finishCharacterChange(k==='none'?'Đã tháo phụ kiện.':'Đã trang bị '+offer.name+'.',offer.slot==='accessory'&&k!=='none'?'avatarAccessory':null);
  return;
 }
 if(!offer.unlocked||!offer.affordable)return;
 characterBusy=true;
 try{
  if(!await GameDialog.ask(()=>({title:'Mua '+offer.name,type:'transaction',cost:offer.cost,
   issue:CharacterCore.quote(state,k)?.owned?'Vật phẩm đã thuộc sở hữu.':'',accept:'Xác nhận mua'})))return;
  if(CharacterCore.buy(state,k))finishCharacterChange('Đã mua '+offer.name+'. Chọn Trang bị để sử dụng.',null,true);
  else characterText('characterStatus','Giao dịch chưa thực hiện. Hãy kiểm tra số dư và tủ đồ.');
 }finally{characterBusy=false;}
}

function buildWardrobe(){
 for(const k of Object.keys(CharacterCore.items)){
  const button=document.createElement('button'),art=document.createElement('span'),label=document.createElement('span');
  button.type='button';
  button.dataset.item=k;
  art.className='wardrobe-art';
  label.className='wardrobe-label';
  button.append(art,label);
  wardrobeButtons.set(k,button);
  $('characterShop').append(button);
 }
}
function initCharacter(){
 $('characterShop').onclick=event=>{
  const button=event.target.closest('button[data-item]');
  if(!button)return;
  characterPreview=button.dataset.item;
  characterText('characterStatus','');
  syncCharacter();
  $('characterOffer').scrollIntoView({block:'nearest'});
 };
 $('characterCancel').onclick=()=>{
  const button=wardrobeButtons.get(characterPreview);
  characterPreview=null;
  syncCharacter();
  if(button&&!button.hidden)button.focus();
 };
 $('characterApply').onclick=applyCharacterItem;
 $('characterQuery').oninput=$('characterFilter').onchange=$('characterOwnership').onchange=syncCharacter;
 $('characterPanel').addEventListener('toggle',()=>{
  if(!$('characterPanel').open){
   characterDraft=CharacterCore.appearance(CharacterCore.get(state));
   characterPreview=null;
  }
  syncCharacter();
 });
 $('homePanel').addEventListener('toggle',syncCharacter);
 $('characterReturn').onclick=()=>ExperienceUI.switchArea('farm',true);
 $('characterHome').onclick=()=>ExperienceUI.switchArea('home',true);
 $('characterSaveName').onclick=async()=>{
  if(saveBlocked)return;
  const old=CharacterCore.get(state),draft={...characterDraft,name:characterDraft.name.trim()};
  const newLook=['skin','hair','style'].some(k=>draft[k]!==old[k]);
  const rename=draft.name!==old.name;
  const accepted=await GameDialog.ask({title:rename?'Đổi tên nhân vật':'Lưu ngoại hình',type:rename?'input':'confirmation',
   inputLabel:'Tên nhân vật',value:draft.name,maxLength:24,accept:'Lưu thay đổi'});
  if(!accepted)return;
  if(rename)draft.name=accepted.input.trim();
  if(CharacterCore.edit(state,draft)){
   characterDraft=CharacterCore.appearance(CharacterCore.get(state));
   finishCharacterChange('Đã lưu ngoại hình.',newLook?'avatarAppearance':null);
  }else if(draft.name===old.name&&!newLook){
   characterDraft=CharacterCore.appearance(old);
   syncCharacter();
  }else characterText('characterStatus','Tên cần từ 1–24 ký tự hợp lệ.');
 };
 $('characterReset').onclick=()=>{
  characterDraft=CharacterCore.appearance(CharacterCore.get(state));
  characterPreview=null;
  syncCharacter();
  characterText('characterStatus','Đã bỏ thay đổi ngoại hình chưa lưu.');
 };
 for(const [id,k] of Object.entries(characterFields)){
  $(id).oninput=()=>{characterDraft[k]=['skin','hair'].includes(k)?Number($(id).value):$(id).value;syncCharacter();};
 }
}
