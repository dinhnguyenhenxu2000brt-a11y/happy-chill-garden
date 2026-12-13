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
let activeRegion='farm',atlasSelected='farm';
let centerAtlas=()=>{},clipAtlasTrees=()=>{},drawAtlas=()=>{};
function visitRegion(id){if(!regionOpen(state,id))return false;activeRegion=id;atlasSelected=id;syncMap();return true;}
function syncMap(){const panel=$('mapPanel');if(!panel.open)return;if(!regionOpen(state,activeRegion))activeRegion='farm';const list=$('regionList');if(!list.children.length){for(const r of REGIONS){const b=document.createElement('button');b.onclick=()=>{if(visitRegion(r.id))centerAtlas(r.id);};list.append(b);}}REGIONS.forEach((r,i)=>{const b=list.children[i],open=regionOpen(state,r.id);b.disabled=!open;const label=r.icon+' '+r.name+(open?(state.exploration?.[r.id]?' · Đã khám phá':''):' · Cấp '+r.level);if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(activeRegion===r.id));});const r=REGIONS.find(r=>r.id===activeRegion);$('regionDetail').textContent=r.name+' — '+r.description;syncLocalityFacts(r);$('regionScene').dataset.region=r.id;$('regionScene').setAttribute('aria-label',r.name);$('returnFarm').hidden=r.id==='farm';const e=$('exploreRegion'),h=$('heritageBuy');e.hidden=r.id==='farm';e.disabled=saveBlocked||!!state.exploration?.[r.id];e.textContent=state.exploration?.[r.id]?'Đã khám phá':'Khám phá · '+money(EXPLORE_REWARDS[r.id]||0);syncLocalSeedShop(r.id,h);syncAtlas();if(typeof syncLivingRegion==='function')syncLivingRegion();syncHighland();syncVillage();syncRegional();$('exploreCount').textContent=Object.keys(state.exploration||{}).length+'/'+(REGIONS.length-1)+' địa điểm';}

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

function initMap(){initAtlasControls();$('localSeedChoice').onchange=()=>syncLocalSeedShop(activeRegion,$('heritageBuy'));$('highlandEvent').onclick=()=>GameDialog.perform(()=>({title:'Hội chợ cao nguyên',type:'transaction',crop:'purpleCorn',
 credit:highlandReward(),details:[['Cần giao','2 ngô tím'],['Trong Kho',state.inventory.purpleCorn]],
 issue:state.highlandEvent||state.inventory.purpleCorn<2?'Đơn đã giao hoặc thiếu ngô tím.':''}),()=>{
 if(!highlandEvent(state))return false;update();return true;
},'Đã giao ngô tím.');$('exploreRegion').onclick=()=>{
 const region=activeRegion,r=REGIONS.find(r=>r.id===region);if(!r||!EXPLORE_REWARDS[region])return;
 GameDialog.reward('Khám phá '+r.name,()=>{if(activeRegion!==region||!explore(state,region))return false;update();return true;},
 [['Phần thưởng',money(EXPLORE_REWARDS[region])]]);
};$('heritageBuy').onclick=event=>{
 if(event.detail>1)return;
 const region=activeRegion,crop=$('localSeedChoice').value;
 if(!CROPS[crop])return;
 GameDialog.perform(()=>({title:'Mua hạt '+CROPS[crop].name,type:'transaction',crop,cost:CROPS[crop].cost,
  details:[['Số lượng',1],['Trong Kho',stock(state,crop)]],
  issue:activeRegion!==region||!unlocked(state,crop)?'Địa phương hoặc quyền mua đã thay đổi.':''}),()=>{
  if(!buyLocalSeed(state,region,crop,1))return false;update();return true;
 },'Đã mua hạt địa phương.');
};$('mapPanel').addEventListener('toggle',syncMap);$('returnFarm').onclick=()=>{visitRegion('farm');ExperienceUI.switchArea('farm',true);};}

const highlandReward=()=>2*cropPriceOffer('purpleCorn',100,{festival:HARVEST_ECONOMY.festival[1]}).unit;
function highlandEvent(s){if(!s.exploration?.highland||s.highlandEvent===true||s.inventory.purpleCorn<2||!Number.isSafeInteger(s.coins+highlandReward()))return false;s.inventory.purpleCorn-=2;s.coins+=highlandReward();s.highlandEvent=true;return true;}
function syncHighland(){const b=$('highlandEvent');b.hidden=activeRegion!=='highland';b.disabled=saveBlocked||!state.exploration?.highland||state.highlandEvent===true||state.inventory.purpleCorn<2;b.textContent=state.highlandEvent?'Đã hoàn thành hội chợ cao nguyên':'Hội chợ: giao 2 ngô tím ('+state.inventory.purpleCorn+'/2) · '+money(highlandReward())+' · Lễ hội '+HARVEST_ECONOMY.festival[1]+'%';}

const ATLAS_WORLD={width:1000,height:680};
const ATLAS_POS={
 peachhill:[96,240],highland:[241,169],cloud:[392,122],silverpeak:[513,163],
 flowerhamlet:[369,289],woodhill:[757,273],forest:[492,289],coast:[921,331],
 farm:[185,438],village:[428,430],riverbank:[774,512],jade:[913,456],
 saltmarsh:[96,574],silk:[270,591],moonwharf:[463,613],springwharf:[698,609]
};
let atlasSeason=-1,atlasTrees=[];
function syncAtlasEnvironment(now=Date.now()){
 const world=worldAt(now),root=$('worldAtlas'),land=$('atlasSurface').firstElementChild;
 if(!land)return;
 if(atlasSeason!==world.season){
  land.innerHTML=atlasLandscape(world.season);atlasSeason=world.season;
  atlasTrees=Array.from(land.querySelectorAll('[data-atlas-x]'),node=>[node,+node.dataset.atlasX,+node.dataset.atlasY]);
  clipAtlasTrees();
 }
 const phase=SeasonalArt.phase(world.hour),weather=SeasonalArt.precipitation(world);
 const festival=String(festivalWindowAt(now).active),mist=String(SeasonalArt.morningMist(world));
 if(root.dataset.festival!==festival)root.dataset.festival=festival;
 if(root.dataset.mist!==mist)root.dataset.mist=mist;
 const {seasonMix}=SeasonalArt.atmosphere(world,now,environmentReducedMotion());
 const mixKey=world.season+':'+seasonMix;
 if(root.dataset.seasonMix!==mixKey){
  root.dataset.seasonMix=mixKey;
  const prior=SeasonalArt.themes[(world.season+3)%4].grass[0];
  root.style.setProperty('--atlas-season-wash',prior+['26','1d','13','0a','00'][seasonMix]);
 }
 if(root.dataset.phase!==phase)root.dataset.phase=phase;
 if(root.dataset.weather!==weather)root.dataset.weather=weather;
 const label=SEASONS[world.season].name+' · '+SeasonalArt.lights[phase][4]+' · '+worldWeatherLabel(world);
 if($('atlasWeather').textContent!==label)$('atlasWeather').textContent=label;
}
function syncAtlas(){
 const root=$('atlasSurface');
 if(!root.children.length){
  const picture=document.createElement('div');
  picture.className='atlas-land';picture.setAttribute('aria-hidden','true');root.append(picture);
  for(const r of REGIONS){
   const b=document.createElement('button'),icon=document.createElement('span'),label=document.createElement('span');
   const [x,y]=ATLAS_POS[r.id];
   b.type='button';b.style.left=x+'px';b.style.top=y+'px';b.dataset.region=r.id;
   icon.className='atlas-icon';icon.textContent=r.icon;icon.setAttribute('aria-hidden','true');
   label.className='atlas-label';label.textContent=r.name;b.append(icon,label);
   b.onclick=()=>{
    atlasSelected=r.id;
    if(!visitRegion(r.id))syncAtlas();
   };
   root.append(b);
  }
  drawAtlas();
 }
 const selected=REGIONS.find(r=>r.id===atlasSelected);
 const open=regionOpen(state,selected.id);
 const status=!open?'Mở ở cấp '+selected.level:state.exploration?.[selected.id]||selected.id==='farm'?'Đã khám phá':'Chưa khám phá';
 const caption=selected.name+' · '+status+(!open?' — '+selected.description:'');
 if($('atlasSelection').textContent!==caption)$('atlasSelection').textContent=caption;
 for(const b of root.querySelectorAll('button')){
  const r=REGIONS.find(v=>v.id===b.dataset.region);
  const stateName=!regionOpen(state,r.id)?'locked':state.exploration?.[r.id]||r.id==='farm'?'visited':'open';
  if(b.dataset.status!==stateName){
   b.dataset.status=stateName;
   b.title=r.name+' · '+(stateName==='locked'?'Mở ở cấp '+r.level:stateName==='visited'?'Đã khám phá':'Chưa khám phá');
   b.setAttribute('aria-label',b.title);
  }
  const pressed=String(atlasSelected===r.id);
  if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
 }
 syncAtlasEnvironment();
}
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
 const {width,height}=ATLAS_WORLD,home=[330,388];
 surface.style.width=width+'px';surface.style.height=height+'px';
 let zoom=1,center=[...home],scale=1,x=0,y=0,moved=false,suppress=false,origin;
 clipAtlasTrees=()=>{
  const left=-x/scale,top=-y/scale,right=left+root.clientWidth/scale,bottom=top+root.clientHeight/scale;
  for(const [node,px,py] of atlasTrees){
   node.classList.toggle('atlas-outside',px<left-40||px>right+40||py<top-10||py>bottom+60);
  }
 };
 function fit(){return 1.18*Math.max(root.clientWidth/width,root.clientHeight/height);}
 function draw(){
  if(!root.clientWidth||!root.clientHeight)return;
  scale=zoom*fit();
  const w=root.clientWidth,h=root.clientHeight;
  const limit=(value,min,max)=>Math.max(min,Math.min(max,value));
  center=[limit(center[0],w/2/scale,width-w/2/scale),limit(center[1],h/2/scale,height-h/2/scale)];
  x=w/2-center[0]*scale;y=h/2-center[1]*scale;
  surface.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  surface.style.setProperty('--atlas-inverse',1/scale);
  root.dataset.compact=String(scale<.68||w<510);
  clipAtlasTrees();
  $('atlasZoomReset').textContent=Math.round(zoom*100)+'%';
  $('atlasZoomOut').disabled=zoom<=1;
  $('atlasZoomIn').disabled=zoom>=2.5;
 }
 function magnify(next,ax,ay,bx=ax,by=ay){
  if(!root.clientWidth)return;
  const worldX=(ax-x)/scale,worldY=(ay-y)/scale;
  zoom=Math.max(1,Math.min(2.5,next));
  const nextScale=zoom*fit();
  center=[worldX+(root.clientWidth/2-bx)/nextScale,worldY+(root.clientHeight/2-by)/nextScale];
  draw();
 }
 function pan(dx,dy){center=[center[0]-dx/scale,center[1]-dy/scale];draw();}
 const fromCenter=delta=>magnify(zoom+delta,root.clientWidth/2,root.clientHeight/2);
 centerAtlas=id=>{center=[...ATLAS_POS[id]];draw();};
 $('atlasZoomIn').onclick=()=>fromCenter(.25);
 $('atlasZoomOut').onclick=()=>fromCenter(-.25);
 $('atlasZoomReset').onclick=()=>{zoom=1;center=[...home];draw();};
 const pos=e=>{const r=root.getBoundingClientRect();return [e.clientX-r.left-root.clientLeft,e.clientY-r.top-root.clientTop];};
 const measure=()=>{
  const [a,b]=points.values();
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
 };
 root.addEventListener('pointerdown',e=>{
  if(e.button!==0||points.size>=2)return;
  const point=pos(e);
  if(!points.size){moved=false;suppress=false;origin=point;}
  points.set(e.pointerId,point);
  if(points.size===2)moved=suppress=true;
 });
 root.addEventListener('pointermove',e=>{
  const old=points.get(e.pointerId);
  if(!old)return;
  const next=pos(e);
  if(points.size===2){
   const [ax,ay,d]=measure();
   points.set(e.pointerId,next);
   const [bx,by,nextD]=measure();
   if(d>8&&nextD>8)magnify(zoom*nextD/d,ax,ay,bx,by);
  }else if(moved||Math.hypot(next[0]-origin[0],next[1]-origin[1])>6){
   const previous=moved?old:origin;
   moved=suppress=true;points.set(e.pointerId,next);
   pan(next[0]-previous[0],next[1]-previous[1]);
  }
  if(moved)for(const id of points.keys())if(!root.hasPointerCapture(id)){
   try{root.setPointerCapture(id);}catch{}
  }
 });
 const release=e=>{points.delete(e.pointerId);};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,release);
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 window.addEventListener('blur',()=>points.clear());
 root.addEventListener('click',e=>{
  if(suppress&&e.detail){e.preventDefault();e.stopPropagation();}
 },true);
 root.addEventListener('wheel',e=>{
  if(!e.deltaY)return;
  e.preventDefault();
  if(points.size)moved=suppress=true;
  const unit=e.deltaMode===1?16:e.deltaMode===2?root.clientHeight:1;
  magnify(zoom*Math.exp(Math.max(-.25,Math.min(.25,-e.deltaY*unit*.002))),...pos(e));
 },{passive:false});
 root.addEventListener('focusin',e=>{
  const target=e.target,region=target.dataset.region;
  if(!region||!target.matches(':focus-visible'))return;
  if(root.scrollLeft||root.scrollTop){root.scrollLeft=0;root.scrollTop=0;}
  const bounds=root.getBoundingClientRect(),pin=target.getBoundingClientRect();
  if(pin.left<bounds.left||pin.right>bounds.right||pin.top<bounds.top||pin.bottom>bounds.bottom)centerAtlas(region);
 });
 root.addEventListener('keydown',e=>{
  const direction={ArrowLeft:[46,0],ArrowRight:[-46,0],ArrowUp:[0,46],ArrowDown:[0,-46]}[e.key];
  if(direction)pan(...direction);
  else if(e.key==='+'||e.key==='-'||e.key==='=')fromCenter(e.key==='-'?-.25:.25);
  else if(e.key==='Home')$('atlasZoomReset').click();
  else return;
  e.preventDefault();
 });
 drawAtlas=draw;
 new ResizeObserver(()=>{points.clear();draw();}).observe(root);
 draw();
}
