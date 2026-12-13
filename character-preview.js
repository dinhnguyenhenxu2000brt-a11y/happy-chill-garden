const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={livingMotion:!reduced.matches};
const environmentReducedMotion=()=>reduced.matches;
const environmentCompact=()=>innerWidth<700;
const canvas=$('view'),ctx=canvas.getContext('2d');
const renderer=Object.assign(Object.create(IsoRenderer.prototype),{ctx,groundSeason:1});
const person={...CharacterCore.initial(),style:'ponytail',outfit:'denim',accessory:'hat'};
state.character=person;
const actions={idle:'Đứng yên',walk:'Đi bộ',plant:'Gieo hạt',water:'Tưới nước',fertilize:'Bón phân',harvest:'Thu hoạch',flower:'Hái hoa',fruit:'Hái quả',restore:'Cải tạo'};
const labels=['Tóc sau','Thân','Trang phục','Đầu','Mắt','Biểu cảm','Tóc mái','Phụ kiện'];
for(const side of ['trái','phải'])for(const limb of ['Đùi','Cẳng chân','Giày','Bắp tay áo','Cẳng tay','Bàn tay'])labels.push(limb+' '+side);
for(const [id,label] of Object.entries(actions))$('action').add(new Option(label,id));
$('action').value='water';
$('part').add(new Option('Tái hợp',''));
CharacterLayers.names.forEach((id,i)=>$('part').add(new Option(labels[i],id)));
CharacterCore.styles.forEach((id,i)=>$('style').add(new Option(['Tóc ngắn','Tóc dài','Tóc búi','Tóc bob','Đuôi ngựa','Tóc xoăn'][i],id)));
for(const [id,item] of Object.entries(CharacterCore.items))$(item.slot).add(new Option(item.name,id));
let flip=false,pins=false,zoom=1,paused=0;
function requestDraw(){
 if(document.hidden)return;
 const t=livingCanDraw()?performance.now():paused;
 const action=$('action').value,walk=action==='walk',work=!!CharacterLayers.actions[action];
 const actor={x:900,y:405+60*zoom*2.48,flip,step:walk?Math.sin(t*.006):0,breath:Math.sin(t*.0022),
  action:work?action:null,pose:work?(1-Math.cos(t*.004))*.5:0,time:t};
 const size=156*zoom*2.48/.83;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#dae7cb';ctx.fillRect(0,0,1200,790);
 for(const x of [300,900]){
  if(x===900&&!$('part').value)renderer.ellipse(x,actor.y,88*zoom,14*zoom,'#3a533b2e');
  ctx.fillStyle='#264f40';ctx.font='bold 39px system-ui';ctx.textAlign='center';
  ctx.fillText(x===300?'Gốc':'Đa lớp',x,68);
 }
 const old=CharacterArt.farmSprite(person),k=zoom*2.48;
 if(old)ctx.drawImage(old,300-60*k,actor.y-141*k,120*k,156*k);
 CharacterLayers.draw(renderer,person,actor,size,{pins,only:$('part').value});
}
function update(){
 $('play').disabled=reduced.matches;
 $('play').textContent=livingCanDraw()?'Tạm dừng':'Chạy';
 $('side').textContent=flip?'Nhìn trái':'Nhìn phải';
 $('zoom').textContent=zoom*100+'%';
 $('pins').setAttribute('aria-pressed',pins);
 $('pins').textContent=pins?'Ẩn khớp':'Hiện khớp';
 requestDraw();syncLivingFrame();
}
for(const k of ['style','outfit','accessory']){
 $(k).value=person[k];$(k).onchange=()=>{person[k]=$(k).value;update();};
}
$('action').onchange=()=>{paused=750;update();};
$('part').onchange=update;
$('play').onclick=()=>{paused=performance.now();state.livingMotion=!state.livingMotion;update();};
$('side').onclick=()=>{flip=!flip;update();};
$('pins').onclick=()=>{pins=!pins;update();};
$('zoom').onclick=()=>{zoom=zoom===1.5?1:zoom+.25;update();};
reduced.addEventListener('change',update);
document.addEventListener('visibilitychange',update);
FarmArt.loaded.then(update);
