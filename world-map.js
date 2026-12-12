// Local fictional world; no GPS, online service or real travel required.
const REGIONS=[{id:'farm',name:'Nông trại',icon:'🌱',level:1,description:'Canh tác và sản xuất.'},{id:'village',name:'Làng Thung Lũng Xanh',icon:'🏘️',level:2,description:'Quảng trường làng, chợ nông sản và nhiệm vụ cư dân.'},{id:'forest',name:'Rừng Lá Non',icon:'🌳',level:4,description:'Đường mòn khám phá. Tài nguyên sẽ được bổ sung sau.'}];
function regionOpen(s,id){const r=REGIONS.find(r=>r.id===id);return !!r&&1+Math.floor(s.xp/100)>=r.level;}
REGIONS.push({id:'jade',name:'Suối Ngọc',icon:'🌾',level:13,description:'Địa phương hư cấu bảo tồn lúa di sản. Hạt chỉ bán tại đây.'});
REGIONS.push({id:'highland',name:'Cao nguyên Gió',icon:'⛰️',level:8,description:'Vùng cao nguyên hư cấu, có ruộng bậc thang. Khám phá để mở quyền mua ruộng IV, đất đá và khí hậu núi cao lạnh quanh năm. Tuyết hoa cực hiếm mở ở cấp 18.'});
REGIONS.push({id:'cloud',name:'Vân Sơn',icon:'🍃',level:15,description:'Địa phương hư cấu bảo tồn trà Di sản Vân Sơn.'});
REGIONS.push({id:'coast',name:'Hải Vân',icon:'🍊',level:17,description:'Địa phương hư cấu có vườn cam Di sản, chỉ bán hạt tại đây.'});
REGIONS.push({id:'woodhill',name:'Đồi Mộc',icon:'🍐',level:20,description:'Địa phương hư cấu gìn giữ lê Di sản Đồi Mộc.'});
REGIONS.push({id:'silk',name:'Làng Tơ',icon:'🧵',level:23,description:'Làng hư cấu gìn giữ dâu tằm Di sản và truyền thống dệt vải.'});
REGIONS.push({id:'silverpeak',name:'Đỉnh Sương',icon:'❄️',level:26,description:'Đỉnh núi hư cấu không có giống Di sản; Hoa bạc cực hiếm chỉ thích hợp đất đá và khí hậu núi cao lạnh của ruộng IV.'});
REGIONS.push({id:'flowerhamlet',name:'Làng Hoa',icon:'🌼',level:29,description:'Làng hư cấu gìn giữ cúc Di sản và nghề kết hoa truyền thống.'});
REGIONS.push({id:'springwharf',name:'Bến Xuân',icon:'🌼',level:30,description:'Bến đò hư cấu gìn giữ mai vàng Di sản; hạt chỉ bán tại đây.'});
REGIONS.push({id:'saltmarsh',name:'Đầm Muối',icon:'💧',level:31,description:'Địa phương hư cấu không có Di sản. Cỏ pha lê Cực hiếm cần đất ngập mặn và khí hậu ôn hòa.'});
REGIONS.push({id:'moonwharf',name:'Bến Trăng',icon:'🌙',level:33,description:'Bến sông hư cấu gìn giữ bưởi Di sản và hội trăng thu.'});
REGIONS.push({id:'riverbank',name:'Bãi Bồi',icon:'🌳',level:36,description:'Vùng phù sa hư cấu giữ giống lựu Di sản và nghề chăm vườn ven đê.'});
REGIONS.push({id:'peachhill',name:'Đồi Đào',icon:'🌸',level:38,description:'Đồi vườn hư cấu gìn giữ đào Di sản và lễ chào xuân.'});
const EXPLORE_REWARDS={village:20000,forest:50000,jade:100000,highland:80000,cloud:120000,coast:150000,woodhill:180000,silk:200000,silverpeak:220000,flowerhamlet:250000,springwharf:280000,saltmarsh:300000,moonwharf:320000,riverbank:350000,peachhill:380000};
function explore(s,id){if(!regionOpen(s,id)||!Object.prototype.hasOwnProperty.call(EXPLORE_REWARDS,id)||s.exploration?.[id])return false;const reward=EXPLORE_REWARDS[id];if(!Number.isSafeInteger(s.coins+reward))return false;s.exploration={...s.exploration,[id]:true};s.coins+=reward;for(const [k,c] of Object.entries(CROPS))if(c.heritage&&c.region===id)s.discovered=[...new Set([...(s.discovered||[]),k])];return true;}
function localSeeds(region){
 return Object.keys(CROPS).filter(key=>localCrop(key)&&CROPS[key].region===region);
}
function buyLocalSeed(s,region,key,q){
 const crop=CROPS[key];
 if(!localCrop(key)||crop.region!==region||!unlocked(s,key)||![1,5,10].includes(q))return false;
 const cost=crop.cost*q,next=stock(s,key)+q;
 if(s.coins<cost||!Number.isSafeInteger(next))return false;
 (s.supplies||(s.supplies={}))[key]=next;s.coins-=cost;
 if(typeof recordFarmProgress==='function')recordFarmProgress(s,'seedCost',cost);
 return true;
}
function buyHeritage(s,id,q){return buyLocalSeed(s,id,localSeeds(id).find(key=>CROPS[key].heritage),q);}
function buyUltra(s,id,q){return buyLocalSeed(s,id,localSeeds(id).find(key=>CROPS[key].ultra),q);}
let activeRegion='farm';
function visitRegion(id){if(!regionOpen(state,id))return false;activeRegion=id;syncMap();return true;}
function syncMap(){const panel=$('mapPanel');if(!panel.open)return;if(!regionOpen(state,activeRegion))activeRegion='farm';const list=$('regionList');if(!list.children.length){for(const r of REGIONS){const b=document.createElement('button');b.onclick=()=>visitRegion(r.id);list.append(b);}}REGIONS.forEach((r,i)=>{const b=list.children[i],open=regionOpen(state,r.id);b.disabled=!open;const label=r.icon+' '+r.name+(open?(state.exploration?.[r.id]?' · Đã khám phá':''):' · Cấp '+r.level);if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(activeRegion===r.id));});const r=REGIONS.find(r=>r.id===activeRegion);$('regionDetail').textContent=r.name+' — '+r.description;syncLocalityFacts(r);$('regionScene').dataset.region=r.id;$('regionScene').setAttribute('aria-label',r.name);$('returnFarm').hidden=r.id==='farm';const e=$('exploreRegion'),h=$('heritageBuy');e.hidden=r.id==='farm';e.disabled=saveBlocked||!!state.exploration?.[r.id];e.textContent=state.exploration?.[r.id]?'Đã khám phá':'Khám phá · '+money(EXPLORE_REWARDS[r.id]||0);syncLocalSeedShop(r.id,h);syncAtlas();if(typeof syncLivingRegion==='function')syncLivingRegion();syncHighland();syncVillage();syncRegional();$('exploreCount').textContent=Object.keys(state.exploration||{}).length+'/'+(REGIONS.length-1)+' địa điểm';}

function syncLocalSeedShop(region,buy){
 const keys=localSeeds(region),select=$('localSeedChoice'),label=select.parentElement;
 label.hidden=keys.length<2;
 if(select.dataset.region!==region){
  select.dataset.region=region;
  select.replaceChildren(...keys.map(key=>new Option(CROPS[key].name,key)));
 }
 const key=select.value,crop=CROPS[key];
 buy.hidden=!crop;
 buy.disabled=!crop||saveBlocked||!unlocked(state,key)||state.coins<crop.cost;
 if(crop)buy.textContent='Mua 1 hạt '+crop.name+' · '+money(crop.cost)+
  (unlocked(state,key)?'':' · Cấp '+crop.level+' và khám phá địa phương');
}

function initMap(){initAtlasControls();$('localSeedChoice').onchange=()=>syncLocalSeedShop(activeRegion,$('heritageBuy'));$('highlandEvent').onclick=()=>{if(!saveBlocked&&highlandEvent(state))update();};$('exploreRegion').onclick=()=>{if(!saveBlocked&&explore(state,activeRegion))update();};$('heritageBuy').onclick=event=>{if(!saveBlocked&&event.detail<2&&buyLocalSeed(state,activeRegion,$('localSeedChoice').value,1))update();};$('mapPanel').addEventListener('toggle',syncMap);$('returnFarm').onclick=()=>{visitRegion('farm');ExperienceUI.switchArea('farm',true);};}

const highlandReward=()=>2*cropPriceOffer('purpleCorn',100,{festival:HARVEST_ECONOMY.festival[1]}).unit;
function highlandEvent(s){if(!s.exploration?.highland||s.highlandEvent===true||s.inventory.purpleCorn<2||!Number.isSafeInteger(s.coins+highlandReward()))return false;s.inventory.purpleCorn-=2;s.coins+=highlandReward();s.highlandEvent=true;return true;}
function syncHighland(){const b=$('highlandEvent');b.hidden=activeRegion!=='highland';b.disabled=saveBlocked||!state.exploration?.highland||state.highlandEvent===true||state.inventory.purpleCorn<2;b.textContent=state.highlandEvent?'Đã hoàn thành hội chợ cao nguyên':'Hội chợ: giao 2 ngô tím ('+state.inventory.purpleCorn+'/2) · '+money(highlandReward())+' · Lễ hội '+HARVEST_ECONOMY.festival[1]+'%';}

const ATLAS_POS={peachhill:[13,13],highland:[38,13],cloud:[62,13],silverpeak:[87,13],flowerhamlet:[13,37],woodhill:[38,37],forest:[62,37],coast:[87,37],farm:[13,63],village:[38,63],riverbank:[62,63],jade:[87,63],saltmarsh:[13,87],silk:[38,87],moonwharf:[62,87],springwharf:[87,87]};
function syncAtlas(){const root=$('atlasSurface');if(!root.children.length){const picture=document.createElement('div');picture.className='atlas-land';picture.setAttribute('aria-hidden','true');if(typeof atlasLandscape==='function')picture.innerHTML=atlasLandscape();root.append(picture);for(const r of REGIONS){const b=document.createElement('button');const [x,y]=ATLAS_POS[r.id];b.style.left=x+'%';b.style.top=y+'%';b.dataset.region=r.id;b.textContent=r.icon;b.setAttribute('aria-label',r.name);b.onclick=()=>visitRegion(r.id);root.append(b);}}for(const b of root.querySelectorAll('button')){const r=REGIONS.find(v=>v.id===b.dataset.region);b.disabled=!regionOpen(state,r.id);b.setAttribute('aria-pressed',String(activeRegion===r.id));b.title=r.name+' · '+(!regionOpen(state,r.id)?'Mở ở cấp '+r.level:state.exploration?.[r.id]||r.id==='farm'?'Đã khám phá':'Chưa khám phá');}}

function syncLocalityFacts(region){
 const crops=Object.entries(CROPS).filter(([key,crop])=>crop.region===region.id&&localCrop(key));
 const specialties=regionalProfile(region.id);
 const details=['Mở ở cấp '+region.level];
 if(specialties)details.push(specialties[0]+' · Đặc sản '+CROPS[specialties[3]].name);
 for(const [key,crop] of crops){
  const soil=crop.habitat?[crop.habitat.soil]:crop.preferredSoils;
  details.push((rarity(key)==='heritage'?'Di sản':'Cực hiếm')+' · '+crop.name+
   ' · '+soil.map(id=>SOIL_BY_ID[id].name).join(', ')+(crop.habitat?' · '+(crop.habitat.climate==='alpine'?'Núi cao lạnh':'Ôn hòa'):'')+
   ' · Cấp '+crop.level+' và khám phá '+region.name);
 }
 const node=$('regionFacts'),text=details.join(' | ');
 if(node.textContent!==text)node.textContent=text;
}

function initAtlasControls(){
 const root=$('worldAtlas'),surface=$('atlasSurface'),points=new Map();
 let zoom=1,x=0,y=0,moved=false,suppress=false;
 function draw(){
  x=Math.max(-(zoom-1)*root.clientWidth,Math.min(0,x));
  y=Math.max(-(zoom-1)*root.clientHeight,Math.min(0,y));
  surface.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
  $('atlasZoomReset').textContent=Math.round(zoom*100)+'%';
  $('atlasZoomOut').disabled=zoom<=1;
  $('atlasZoomIn').disabled=zoom>=2.5;
 }
 function magnify(next,ax,ay,bx=ax,by=ay){
  const z=Math.max(1,Math.min(2.5,next)),ratio=z/zoom;
  x=bx-(ax-x)*ratio;y=by-(ay-y)*ratio;zoom=z;draw();
 }
 const fromCenter=delta=>magnify(zoom+delta,root.clientWidth/2,root.clientHeight/2);
 $('atlasZoomIn').onclick=()=>fromCenter(.25);
 $('atlasZoomOut').onclick=()=>fromCenter(-.25);
 $('atlasZoomReset').onclick=()=>{zoom=1;x=y=0;draw();};
 const pos=e=>{const r=root.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 const measure=()=>{
  const [a,b]=points.values();
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
 };
 root.addEventListener('pointerdown',e=>{
  if(e.button!==0||points.size>=2)return;
  if(!points.size){moved=false;suppress=false;}
  points.set(e.pointerId,pos(e));
 });
 root.addEventListener('pointermove',e=>{
  const old=points.get(e.pointerId);
  if(!old)return;
  const next=pos(e);
  if(points.size===2){
   const [ax,ay,d]=measure();
   points.set(e.pointerId,next);
   const [bx,by,nextD]=measure();
   moved=true;
   if(d>8&&nextD>8)magnify(zoom*nextD/d,ax,ay,bx,by);
  }else if(zoom>1&&(moved||Math.hypot(next[0]-old[0],next[1]-old[1])>5)){
   moved=true;points.set(e.pointerId,next);
   x+=next[0]-old[0];y+=next[1]-old[1];draw();
  }
  if(moved&&!root.hasPointerCapture(e.pointerId))try{root.setPointerCapture(e.pointerId);}catch{}
 });
 const release=e=>{if(points.delete(e.pointerId)&&moved)suppress=true;};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,release);
 window.addEventListener('pointerup',release);
 root.addEventListener('click',e=>{
  if(suppress&&e.detail){e.preventDefault();e.stopPropagation();}
 },true);
 root.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();magnify(zoom*Math.exp(Math.max(-.25,Math.min(.25,-e.deltaY*.002))),...pos(e));
 },{passive:false});
 new ResizeObserver(()=>{if(root.clientWidth)draw();}).observe(root);
 draw();
}
