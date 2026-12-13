// Local region profiles and bounded transaction ledger; no timers or external services.
const REGION_PROFILES={
 village:['Quảng trường làng','Giao rau cho bếp cộng đồng','carrot','corn',2,3,0],
 forest:['Rừng ẩm, đường mòn xanh','Góp rau cho trạm nghỉ rừng','lettuce','mint',2,2,1],
 jade:['Ruộng ven suối, lễ mừng nước','Góp lúa cho kho giống','rice','heritageRice',2,1,2],
 highland:['Ruộng bậc thang, gió lạnh','Góp củ cho phiên chợ núi','potato','purpleCorn',2,1,3],
 cloud:['Vườn trà trên sườn núi','Góp trà cho nhà khách','tea','heritageTea',2,1,0],
 coast:['Vườn cam ven biển','Góp cam đón khách','orange','heritageOrange',2,1,1],
 woodhill:['Vườn lê và nghề mộc','Góp quả cho nhà mới','apple','heritagePear',2,1,2],
 silk:['Đường dệt cổ, vườn dâu','Góp quả cho ngày hội dệt','strawberry','heritageMulberry',2,1,3],
 silverpeak:['Đất đá, khí hậu núi cao','Góp rau cho trạm núi','cabbage','silverBloom',2,1,0],
 flowerhamlet:['Vườn hoa và nghề kết hoa','Góp hoa trang trí làng','rose','heritageChrysanthemum',2,1,1],
 springwharf:['Bến đò, vườn mai','Góp hoa đón khách đầu năm','daisy','heritageApricot',2,1,2],
 saltmarsh:['Đất ngập mặn, khí hậu ôn hòa','Góp rau chịu mặn cho làng','asparagus','saltCrystal',2,1,3],
 moonwharf:['Bến sông, vườn bưởi và hội trăng','Góp bưởi cho hội trăng','pomelo','heritagePomelo',2,1,0],
 riverbank:['Vườn phù sa ven đê','Góp chanh cho nhà khách','lime','heritagePomegranate',2,1,1],
 peachhill:['Vườn đào trên sườn đồi','Góp hoa cho lễ chào xuân','zinnia','heritagePeach',2,1,2]
};
const REGION_BADGE=150000;
function regionalProfile(id){return Object.hasOwn(REGION_PROFILES,id)?REGION_PROFILES[id]:null;}
function regionalEntry(s,id){return s.regional?.entries?.[id]||{quest:false,day:-1,festival:-1,seedDay:-1,trades:0,badge:false};}
function regionalOffer(s,id,type,now=Date.now()){
 const p=regionalProfile(id);if(!p)return null;
 const [land,quest,common,special,n,m,offset]=p,d=worldAt(now).day,e=regionalEntry(s,id),cycle=Math.floor(d/4),reward=(k,q,pct)=>cropPriceOffer(k,pct).unit*q;
 if(type==='quest')return {name:quest,key:common,qty:n,reward:Math.floor(CROPS[common].price*n*125/100),done:e.quest,available:true};
 if(type==='trade')return {name:'Đơn đặc sản hôm nay',key:common,qty:n,reward:reward(common,n,HARVEST_ECONOMY.rates.regionalTrade),done:e.day===d,available:true};
 if(type==='festival')return {name:'Hội chợ địa phương',key:special,qty:m,reward:cropPriceOffer(special,100,{festival:HARVEST_ECONOMY.rates.regionalFestival}).unit*m,done:e.festival===cycle,available:festivalWindowAt(now,offset).active};
 if(type==='seed')return {name:'Quầy hạt giống địa phương',key:common,qty:5,reward:Math.floor(CROPS[common].cost*5*.9),done:e.seedDay===d,available:unlocked(s,common)&&!localCrop(common)};
 if(type==='badge')return {name:'Huy hiệu bạn của địa phương',reward:REGION_BADGE,done:e.badge,available:e.quest&&e.trades>=3};
 return null;
}
function regionalAllowed(s,id,type,now=Date.now()){
 if(!regionalProfile(id)||!s.exploration?.[id]||!regionOpen(s,id))return false;
 const d=worldAt(now).day,o=regionalOffer(s,id,type,now),e=regionalEntry(s,id);if(!o||!o.available||o.done||d<(s.regional?.lastDay??-1))return false;
 if(type==='seed')return s.coins>=o.reward&&Number.isSafeInteger(stock(s,o.key)+o.qty);
 return Number.isSafeInteger(s.coins+o.reward)&&(type==='badge'||(unlocked(s,o.key)&&s.inventory[o.key]>=o.qty))&&(!(type==='trade'||type==='festival')||Number.isSafeInteger(e.trades+1));
}
function regionalAct(s,id,type,now=Date.now()){
 if(!regionalAllowed(s,id,type,now))return false;
 const o=regionalOffer(s,id,type,now),d=worldAt(now).day,e={...regionalEntry(s,id)};
 if(type==='seed'){(s.supplies||(s.supplies={}))[o.key]=stock(s,o.key)+o.qty;s.coins-=o.reward;if(typeof recordFarmProgress==='function')recordFarmProgress(s,'seedCost',o.reward,'',now);e.seedDay=d;}
 else {if(type!=='badge')s.inventory[o.key]-=o.qty;s.coins+=o.reward;if(type==='quest')e.quest=true;if(type==='trade'){e.day=d;e.trades++;}if(type==='festival'){e.festival=Math.floor(d/4);e.trades++;}if(type==='badge')e.badge=true;}
 const r=s.regional||(s.regional={version:1,lastDay:-1,entries:{}});r.lastDay=d;r.entries[id]=e;return true;
}
function regionalValid(s){const r=s.regional;if(r===undefined)return true;const num=n=>Number.isSafeInteger(n)&&n>=0,day=n=>Number.isSafeInteger(n)&&n>=-1;if(!r||r.version!==1||!num(r.lastDay)||!r.entries||typeof r.entries!=='object'||Array.isArray(r.entries))return false;return Object.entries(r.entries).every(([id,e])=>regionalProfile(id)&&s.exploration?.[id]===true&&e&&typeof e.quest==='boolean'&&typeof e.badge==='boolean'&&day(e.day)&&day(e.seedDay)&&day(e.festival)&&e.day<=r.lastDay&&e.seedDay<=r.lastDay&&e.festival<=Math.floor(r.lastDay/4)&&num(e.trades)&&(!e.badge||(e.quest&&e.trades>=3))&&e.trades>=Number(e.day>=0)+Number(e.festival>=0)&&e.trades<=r.lastDay+1+Math.floor(r.lastDay/4)+1);}
let regionalKey='',regionalLastId='';
function syncRegional(now=Date.now()){
 if(!$('mapPanel').open)return;
 const id=activeRegion,p=regionalProfile(id),root=$('regionalBody');if(id!==regionalLastId){$('regionalStatus').textContent='';regionalLastId=id;}root.hidden=!p;if(!p){regionalKey='';return;}
 const open=!!state.exploration?.[id],e=regionalEntry(state,id),types=['quest','trade','festival','seed','badge'],els=['regionalQuest','regionalTrade','regionalFestival','regionalSeed','regionalBadge'];
 const data=types.map(t=>[regionalOffer(state,id,t,now),regionalAllowed(state,id,t,now)]);const key=JSON.stringify([id,open,e,data,data.map(([o])=>o.key?state.inventory[o.key]:0),saveBlocked,state.regional?.lastDay,worldAt(now).day]);if(key===regionalKey)return;regionalKey=key;
 $('regionalTitle').textContent='Hồ sơ '+REGIONS.find(r=>r.id===id).name;$('regionalProfile').textContent=p[0]+' · Đặc sản: '+CROPS[p[3]].name;$('regionalProgress').textContent='Nhiệm vụ '+Number(e.quest)+'/1 · Giao thương '+e.trades+' · Huy hiệu '+Number(e.badge)+'/1';$('regionalGate').textContent=!open?'Khám phá địa phương để mở hoạt động.':state.regional?.lastDay>worldAt(now).day?'Đồng hồ bị lùi; chờ đến ngày giao dịch cuối.':'';$('regionalActions').hidden=!open;
 types.forEach((t,i)=>{const [o,allowed]=data[i],b=$(els[i]);b.disabled=saveBlocked||!allowed;const item=o.key?CROPS[o.key].name:'';
 const fair=t==='festival'?festivalWindowAt(now,p[6]):null;
 if(fair){b.dataset.quoteDay=String(worldAt(now).day);b.title='Hội chợ '+gameDateLabel(fair.start)+' → '+gameDateLabel(fair.end)+' · '+o.qty+' '+item+' · '+money(o.reward);}
 b.textContent=o.name+' · '+(o.done?'Đã hoàn thành':!o.available?(t==='festival'?'Chưa đến ngày hội':t==='seed'?'Chưa mở giống':'Cần nhiệm vụ + 3 giao dịch'):(t==='seed'?`${o.qty} hạt ${item} · ${money(o.reward)}`:t==='badge'?money(o.reward):`${o.qty} ${item} · Có ${state.inventory[o.key]||0} · ${money(o.reward)}`));});
}
function initRegional(){
 for(const [type,id] of [['quest','regionalQuest'],['trade','regionalTrade'],['festival','regionalFestival'],['seed','regionalSeed'],['badge','regionalBadge']]){
  $(id).onclick=()=>{
   const region=activeRegion;
   const read=()=>{
    const now=Date.now(),offer=regionalOffer(state,region,type,now);
    return {title:offer?.name||'Giao dịch địa phương',type:type==='badge'?'reward':'transaction',crop:offer?.key,
     cost:type==='seed'?offer?.reward:undefined,credit:type!=='seed'?offer?.reward:undefined,
     details:offer?.key?[[type==='seed'?'Số hạt mua':'Số nông sản giao',offer.qty]]:[],
     issue:region!==activeRegion||!regionalAllowed(state,region,type,now)?'Phiên đã đổi hoặc chưa đủ điều kiện.':'',
     token:worldAt(now).day};
   };
   GameDialog.perform(read,approved=>{
    const now=Date.now();
    if(worldAt(now).day!==approved.token||!regionalAct(state,region,type,now))return false;
    update();$('regionalStatus').textContent='Đã hoàn thành giao dịch địa phương.';return true;
   },'Đã hoàn thành giao dịch địa phương.');
  };
 }
 $('mapPanel').addEventListener('toggle',()=>{regionalKey='';syncRegional();});
}
