// Offline village and market. No timers beyond the existing game scheduler.
const VILLAGERS=[{name:'Bác Lâm',role:'Trưởng làng',icon:'🏡',text:'Chào mừng đến làng! Hãy mang cà rốt đến bếp cộng đồng.'},{name:'Cô Mai',role:'Thương nhân',icon:'🧺',text:'Chợ đổi đơn mỗi ngày game. Nhớ giữ một ít nông sản cho đơn hàng!'},{name:'Chú Phúc',role:'Thợ làm vườn',icon:'🌿',text:'Quầy vật tư có phân bón giá ưu đãi, mỗi ngày chỉ mua một lần.'}];
const VILLAGE_QUESTS=[{id:'welcome',npc:'Bác Lâm',level:2,items:{carrot:3},reward:100000,xp:20},{id:'kitchen',npc:'Cô Mai',level:4,items:{corn:2,tomato:2},reward:240000,xp:30},{id:'garden',npc:'Chú Phúc',level:7,items:{cabbage:2,garlic:1},reward:520000,xp:40},{id:'greens',npc:'Chú Phúc',level:8,items:{spinach:2,sweetPotato:1},reward:820000,xp:35},{id:'okra',npc:'Cô Mai',level:9,items:{okra:3},reward:900000,xp:35}];
const MARKET_ORDERS=[{id:'vegetables',level:2,items:{carrot:4,corn:2},reward:210000,xp:10},{id:'salad',level:3,items:{lettuce:3,tomato:2},reward:390000,xp:15},{id:'roots',level:5,items:{radish:2,onion:2},reward:520000,xp:20},{id:'rare',level:10,items:{purpleCorn:1,goldenCarrot:1},reward:1250000,xp:25}];
function villageOpen(s){return s.xp>=100&&s.exploration?.village===true;}
function villageValid(s){const v=s.village;if(v===undefined)return true;const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);const num=n=>Number.isSafeInteger(n)&&n>=0;if(!v||typeof v!=='object'||Array.isArray(v)||!villageOpen(s)||!num(v.day)||!num(v.trades)||!num(v.earned)||!Array.isArray(v.quests)||!Array.isArray(v.orders)||typeof v.supply!=='boolean')return false;return new Set(v.quests).size===v.quests.length&&v.quests.every(id=>VILLAGE_QUESTS.some(q=>q.id===id&&s.xp>=(q.level-1)*100))&&new Set(v.orders).size===v.orders.length&&v.orders.every(id=>MARKET_ORDERS.some(q=>q.id===id&&s.xp>=(q.level-1)*100));}
function villageView(s,now=Date.now()){const day=worldAt(now).day,v=s.village;return v&&v.day>=day?v:{day,trades:v?.trades||0,earned:v?.earned||0,quests:v?.quests||[],orders:[],supply:false};}
function cropOrderOffer(order,festival=false){
 const percent=festival?HARVEST_ECONOMY.festival[1]:HARVEST_ECONOMY.standard[1];
 const reward=Object.entries(order.items).reduce((sum,[key,qty])=>
  sum+qty*cropPriceOffer(key,percent,festival?{festival:percent}:{}).unit,0);
 return {...order,reward,pricePercent:percent};
}
function marketOffers(day){
 return [MARKET_ORDERS[day%MARKET_ORDERS.length],MARKET_ORDERS[(day+1)%MARKET_ORDERS.length]].map(order=>cropOrderOffer(order));
}
function canDeliver(s,q){return !!q&&s.xp>=(q.level-1)*100&&Object.entries(q.items).every(([k,n])=>s.inventory[k]>=n)&&Number.isSafeInteger(s.coins+q.reward)&&Number.isSafeInteger(s.xp+q.xp);}
function villageDeliver(s,type,id,now=Date.now()){if(!villageOpen(s)||!['quest','order'].includes(type))return false;const v=villageView(s,now);if(v.day>worldAt(now).day)return false;const list=type==='quest'?VILLAGE_QUESTS:marketOffers(v.day),key=type==='quest'?'quests':'orders',q=list.find(q=>q.id===id);if(!canDeliver(s,q)||v[key].includes(id)||!Number.isSafeInteger(v.trades+1)||!Number.isSafeInteger(v.earned+q.reward))return false;for(const [k,n] of Object.entries(q.items))s.inventory[k]-=n;s.coins+=q.reward;s.xp+=q.xp;s.village={...v,[key]:[...v[key],id],trades:v.trades+1,earned:v.earned+q.reward};return true;}
function villageSupply(s,now=Date.now()){if(!villageOpen(s))return false;const v=villageView(s,now),n=stock(s,'fertilizer')+5;if(v.day>worldAt(now).day||v.supply||s.coins<35000||!Number.isSafeInteger(n))return false;s.coins-=35000;(s.supplies||(s.supplies={})).fertilizer=n;s.village={...v,supply:true};return true;}
let villageSignature='';
function syncVillage(now=Date.now()){if(!$('villagePanel').open)return;const open=villageOpen(state),v=villageView(state,now),rollback=v.day>worldAt(now).day;const sig=JSON.stringify([open,saveBlocked,rollback,v,state.coins,state.xp,...Object.values(state.inventory)]);if(sig===villageSignature){syncTradePlus(now);return;}villageSignature=sig;$('villageGate').textContent=open?'Chào mừng đến Thung Lũng Xanh!':'Đạt cấp 2 và khám phá làng trên bản đồ để mở chợ.';$('villageBody').hidden=!open;if(!open)return;const draw=(host,list,type,done)=>{
 const rows=new Map([...host.children].map(row=>[row.dataset.order,row]));
 const level=1+Math.floor(state.xp/100);
 const offers=list.filter(q=>q.level<=level||done.includes(q.id));
 const ordered=offers.map(q=>{
  let row=rows.get(q.id);
  if(!row){
   row=document.createElement('div');row.className='shop-row';row.dataset.order=q.id;
   const info=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('small'),button=document.createElement('button');
   title.textContent=q.npc||'Đơn chợ · cấp '+q.level;
   button.onclick=()=>{
    const read=()=>{
     const now=Date.now(),view=villageView(state,now),day=worldAt(now).day;
     const offer=(type==='quest'?VILLAGE_QUESTS:marketOffers(day)).find(item=>item.id===q.id);
     return {title:'Giao nông sản',type:'transaction',credit:offer?.reward,token:day,
      details:Object.entries(offer?.items||{}).map(([k,n])=>[CROPS[k].name,n+' · Kho '+state.inventory[k]]),
      issue:view.day!==day||!canDeliver(state,offer)||(type==='quest'?view.quests:view.orders).includes(q.id)?'Đơn hết hạn, đã giao hoặc thiếu nông sản.':''};
    };
    GameDialog.perform(read,result=>{
     const now=Date.now();
     if(worldAt(now).day!==result.token||!villageDeliver(state,type,q.id,now))return false;
     update();$('villageStatus').textContent='Đã giao nông sản: +'+money(result.credit);return true;
    },'Đã giao nông sản.');
   };
   info.append(title,desc);row.append(info,button);
  }
  rows.delete(q.id);
  const desc=row.firstElementChild.lastElementChild,button=row.lastElementChild;
  const items=inputText(state,q.items),label=done.includes(q.id)?'Đã giao':'Giao · '+money(q.reward)+' + '+q.xp+' XP'+(q.pricePercent?' · '+q.pricePercent+'% giá gốc':'');
  if(desc.textContent!==items)desc.textContent=items;
  if(button.textContent!==label)button.textContent=label;
  button.disabled=saveBlocked||rollback||done.includes(q.id)||!canDeliver(state,q);
  return row;
 });
 for(const row of rows.values())row.remove();
 ordered.sort((a,b)=>Number(a.lastElementChild.disabled)-Number(b.lastElementChild.disabled));
 ordered.forEach((row,index)=>{if(host.children[index]!==row)host.insertBefore(row,host.children[index]||null);});
};draw($('villageQuests'),VILLAGE_QUESTS,'quest',v.quests);draw($('marketList'),marketOffers(v.day),'order',v.orders);$('marketClock').textContent=rollback?'Đồng hồ bị lùi; giao dịch tạm khóa.':'Ngày game '+v.day+' · 2 đơn mỗi ngày';const b=$('localGoods').firstElementChild;b.textContent=v.supply?'Đã mua hôm nay':'Mua 5 phân bón · 35.000 đ';b.disabled=saveBlocked||rollback||v.supply||state.coins<35000;$('villageStats').textContent='Đã giao '+v.trades+' đơn · Doanh thu '+money(v.earned);syncTradePlus(now);}
function initVillage(){const art=$('villageArt');if(art&&typeof livingRegionArt==='function')art.innerHTML=livingRegionArt('village',1);for(const [i,npc] of VILLAGERS.entries()){const b=document.createElement('button');const art=document.createElement('span');art.className='npc-portrait';art.innerHTML=CharacterArt.npc(i);const label=document.createElement('span');label.textContent=npc.name+' · '+npc.role;b.append(art,label);b.setAttribute('aria-pressed','false');b.onclick=()=>{for(const other of $('npcList').querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));const quests=VILLAGE_QUESTS.filter(q=>q.npc===npc.name);
 $('npcDialogue').textContent=npc.name+' · '+npc.role+' — '+npc.text+
 (quests.length?' · '+quests.map(q=>'Nhiệm vụ cấp '+q.level+' · '+money(q.reward)).join(' | '):'');};$('npcList').append(b);}const b=document.createElement('button');b.onclick=()=>GameDialog.perform(()=>({title:'Mua phân bón tại làng',type:'transaction',cost:35000,
 details:[['Số lượng',5]],token:worldAt(Date.now()).day,issue:villageView(state).supply?'Hôm nay đã mua.':''}),approved=>{
 if(worldAt(Date.now()).day!==approved.token||!villageSupply(state))return false;
 update();$('villageStatus').textContent='Đã mua 5 phân bón.';return true;
},'Đã mua 5 phân bón.');$('localGoods').append(b);$('villagePanel').addEventListener('toggle',()=>{villageSignature='';syncVillage();});$('tradePlusPanel').addEventListener('toggle',()=>{tradePlusSignature='';syncTradePlus();});}

// 0.11.11–20: festival, merchant and reputation; uses the shared calendar.
const FAIR_ORDERS=[{id:'fairHarvest',level:8,items:{sweetPotato:2,garlic:2},reward:1010000,xp:30},{id:'fairGreens',level:9,items:{spinach:2,okra:2},reward:1140000,xp:35}];
const SPECIAL_ORDERS=[{id:'merchantRare',level:14,items:{blackCarrot:1,purpleCorn:1},reward:1640000,xp:35},{id:'merchantGold',level:15,items:{goldenBeet:1,blackTomato:1},reward:1800000,xp:40}];
const TRADE_REWARDS=[{id:'friend',count:5,coins:150000},{id:'partner',count:15,coins:450000},{id:'master',count:30,coins:1000000}];
function tradePlusView(s,now=Date.now()){const day=worldAt(now).day,cycle=Math.floor(day/FAIR_SPAN),p=s.tradePlus;return p&&p.cycle>=cycle?p:{cycle,lastDay:day,done:[],trades:p?.trades||0,earned:p?.earned||0,claimed:p?.claimed||[]};}
function reputation(s){return (s.village?.trades||0)+(s.tradePlus?.trades||0);}
function fairOffers(now=Date.now()){const day=worldAt(now).day,cycle=Math.floor(day/FAIR_SPAN);return festivalWindowAt(now).active?[FAIR_ORDERS[cycle%FAIR_ORDERS.length],SPECIAL_ORDERS[cycle%SPECIAL_ORDERS.length]].map(order=>cropOrderOffer(order,true)):[];}
function fairSchedule(now){
 const fair=festivalWindowAt(now),offers=fairOffers(fair.start);
 const crops=[...new Set(offers.flatMap(order=>Object.keys(order.items)))].map(key=>CROPS[key].name).join(', ');
 return 'Hội chợ Thung Lũng · '+(fair.active?'Đang mở, còn '+timeUntil(fair.end,now):'Sắp mở sau '+timeUntil(fair.start,now))+
  ' · '+gameDateLabel(fair.start)+' → '+gameDateLabel(fair.end)+' · '+crops+' · Cần khám phá Làng, đủ cấp và nông sản.';
}
function tradePlusBlocked(s,p,now){const day=worldAt(now).day;return p.lastDay>day||(s.village?.day??0)>day;}
function tradePlusValid(s){const p=s.tradePlus;if(p===undefined)return true;const num=n=>Number.isSafeInteger(n)&&n>=0;if(!p||typeof p!=='object'||Array.isArray(p)||!villageOpen(s)||![p.cycle,p.lastDay,p.trades,p.earned].every(num)||Math.floor(p.lastDay/FAIR_SPAN)!==p.cycle||!Array.isArray(p.done)||!Array.isArray(p.claimed))return false;return new Set(p.done).size===p.done.length&&p.trades>=p.done.length&&p.done.every(id=>[FAIR_ORDERS[p.cycle%FAIR_ORDERS.length],SPECIAL_ORDERS[p.cycle%SPECIAL_ORDERS.length]].some(q=>q.id===id&&s.xp>=(q.level-1)*100))&&new Set(p.claimed).size===p.claimed.length&&p.claimed.every(id=>TRADE_REWARDS.some(r=>r.id===id&&reputation(s)>=r.count));}
function fairDeliver(s,id,now=Date.now(),quotedDay=worldAt(now).day){if(!villageOpen(s)||quotedDay!==worldAt(now).day)return false;const p=tradePlusView(s,now),q=fairOffers(now).find(q=>q.id===id);if(tradePlusBlocked(s,p,now)||!canDeliver(s,q)||p.done.includes(id)||!Number.isSafeInteger(p.trades+1)||!Number.isSafeInteger(p.earned+q.reward))return false;for(const [k,n] of Object.entries(q.items))s.inventory[k]-=n;s.coins+=q.reward;s.xp+=q.xp;s.tradePlus={...p,lastDay:worldAt(now).day,done:[...p.done,id],trades:p.trades+1,earned:p.earned+q.reward};return true;}
function claimTradeReward(s,id,now=Date.now()){if(!villageOpen(s))return false;const p=tradePlusView(s,now),r=TRADE_REWARDS.find(r=>r.id===id);if(tradePlusBlocked(s,p,now)||!r||p.claimed.includes(id)||reputation(s)<r.count||!Number.isSafeInteger(s.coins+r.coins))return false;s.coins+=r.coins;s.tradePlus={...p,lastDay:worldAt(now).day,claimed:[...p.claimed,id]};return true;}
let tradePlusSignature='';
function syncTradePlus(now=Date.now()){if(!$('villagePanel').open||!$('tradePlusPanel').open||!villageOpen(state))return;const p=tradePlusView(state,now),offers=fairOffers(now),rep=reputation(state),blocked=saveBlocked||tradePlusBlocked(state,p,now),signature=JSON.stringify([worldAt(now).day,p,rep,blocked,state.xp,state.coins,offers.map(q=>[q.id,...Object.keys(q.items).map(k=>state.inventory[k])])]);const day=worldAt(now).day;const fair=festivalWindowAt(now);const rank='Danh tiếng: '+rep+' · '+(rep>=30?'Bậc thầy':rep>=15?'Đối tác':rep>=5?'Bạn của làng':'Người mới')+' · Doanh thu hội chợ '+money(p.earned)+(blocked?' · Tạm khóa giao dịch':'')+' · '+(offers.length?'Phiên hiện tại đóng sau '+timeUntil(fair.end,now)+' · '+offers.filter(q=>p.done.includes(q.id)).length+'/'+offers.length+' đơn đã giao':'Hội chợ mở sau '+timeUntil(fair.start,now));if($('tradeRank').textContent!==rank)$('tradeRank').textContent=rank;if(signature===tradePlusSignature)return;tradePlusSignature=signature;const frag=document.createDocumentFragment();function row(title,desc,label,disabled,action){const el=document.createElement('div'),info=document.createElement('div'),t=document.createElement('strong'),d=document.createElement('small'),b=document.createElement('button');el.className='shop-row';t.textContent=title;d.textContent=desc;info.append(t,d);b.textContent=label;b.disabled=disabled;b.onclick=()=>GameDialog.perform(()=>({title,message:desc,accept:label,type:title.startsWith('Mốc')?'reward':'transaction',
 issue:worldAt(Date.now()).day!==day?'Phiên này đã kết thúc. Hãy mở phiên hiện tại.':'',token:day}),()=>{
  if(!action()){syncTradePlus();return false;}
  update();setText('tradePlusStatus','Đã hoàn thành giao dịch / nhận thưởng.');return true;
 },'Đã hoàn thành giao dịch.');el.append(info,b);frag.append(el);}for(const q of offers){const done=p.done.includes(q.id);row(q.id.startsWith('merchant')?'Thương nhân đặc biệt':'Đơn hội chợ',Object.entries(q.items).map(([k,n])=>CROPS[k].name+' '+state.inventory[k]+'/'+n).join(' · ')+' · Cấp '+q.level,done?'Đã giao':'Giao · '+money(q.reward)+' + '+q.xp+' XP · '+q.pricePercent+'% giá gốc',blocked||done||!canDeliver(state,q),()=>fairDeliver(state,q.id,Date.now(),day));}for(const r of TRADE_REWARDS){const done=p.claimed.includes(r.id);row('Mốc danh tiếng '+r.count,rep+'/'+r.count+' giao dịch hoàn thành',done?'Đã nhận':'Nhận '+money(r.coins),blocked||done||rep<r.count,()=>claimTradeReward(state,r.id));}$('tradePlusList').replaceChildren(frag);}
