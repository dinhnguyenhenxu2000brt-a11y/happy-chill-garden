const MISSIONS=[{id:'first',xp:30,reward:30000,label:'Thu hoạch 3 ô đất'},{id:'grow',xp:100,reward:75000,label:'Thu hoạch 10 ô đất'},{id:'expert',xp:250,reward:150000,label:'Thu hoạch 25 ô đất'},{id:'master',xp:500,reward:280000,label:'Thu hoạch 50 lượt'},{id:'orchard',xp:1000,reward:500000,label:'Thu hoạch 100 lượt'},{id:'legend',xp:2000,reward:850000,label:'Thu hoạch 200 lượt'}];
function missionValid(s){return s.claimed===undefined||(Array.isArray(s.claimed)&&new Set(s.claimed).size===s.claimed.length&&s.claimed.every(id=>MISSIONS.some(m=>m.id===id&&s.xp>=m.xp)));}
function claimMission(s,id){const m=MISSIONS.find(m=>m.id===id);if(!m||s.xp<m.xp||(s.claimed||[]).includes(id)||!Number.isSafeInteger(s.coins+m.reward))return false;if(!s.claimed)s.claimed=[];s.claimed.push(id);s.coins+=m.reward;return true;}
function missionStatus(s,m){
 if(s.claimed?.includes(m.id))return 'done';
 return s.xp>=m.xp?'ready':'active';
}
function missionAvailable(s,m){return FeatureUnlock.available(m.feature||'farm',s);}
function missionRewards(s){return MISSIONS.filter(m=>missionAvailable(s,m)&&missionStatus(s,m)==='ready');}
function syncMissions(now=Date.now()){
 if(typeof Endless!=='undefined')Endless.sync(state,now);
 const visible=MISSIONS.filter(m=>missionAvailable(state,m));
 const rewards=missionRewards(state), newRewards=farmMissionRewardCount(state,now)+(typeof Endless==='undefined'?0:Endless.questRewards());
 const next=rewards[0]||visible.find(m=>missionStatus(state,m)==='active');
 const brief=$('missionBrief');
 brief.hidden=!next&&!newRewards;
 const caption=newRewards&&!rewards.length?'🏆 '+newRewards+' thưởng Thung Lũng Xanh':next?'🏆 '+next.label+' · '+(rewards.length?'Có thưởng':Math.floor(state.xp/10)+'/'+next.xp/10):'';
 if(brief.textContent!==caption)brief.textContent=caption;
 brief.title=caption;
 const count=(rewards.length+newRewards)+' thưởng có thể nhận';
 if($('missionCount').textContent!==count)$('missionCount').textContent=count;
 if(!$('missions').open)return rewards.length+newRewards;
 syncFarmMissions(now);
 if(typeof Endless!=='undefined')Endless.renderQuests(now);
 const nextLevel=2+Math.floor(state.xp/100);
 $('xpProgress').textContent='Còn '+(100-state.xp%100)+' XP để lên cấp '+nextLevel+'.';
 const list=$('missionList');
 if(!list.children.length)for(const m of MISSIONS){
  const row=document.createElement('div');row.className='mission-row';
  const label=document.createElement('div');
  const title=document.createElement('strong');
  const route=document.createElement('a');
  route.textContent=m.label;
  route.onclick=event=>{
   if(!route.hasAttribute('href'))return;
   event.preventDefault();
   $('featureDrawer').close();ExperienceUI.switchArea('farm',true);
  };
  title.append(route);
  const bar=document.createElement('progress');bar.max=m.xp;bar.setAttribute('aria-label',m.label);
  const status=document.createElement('small');label.append(title,bar,status);
  const button=document.createElement('button');button.type='button';
  button.onclick=()=>GameDialog.reward(m.label,()=>{
   if(!missionAvailable(state,m)||!claimMission(state,m.id))return false;
   update();$('message').textContent='Nhận thưởng +'+money(m.reward);return true;
  },[['Phần thưởng',money(m.reward)]]);
  row.append(label,button);list.append(row);
 }
 MISSIONS.forEach((m,i)=>{
  const row=list.children[i],label=row.firstElementChild,button=row.lastElementChild;
  const status=missionStatus(state,m),xp=Math.min(state.xp,m.xp);
  row.hidden=!visible.includes(m);
  const route=label.firstElementChild.firstElementChild;
  if(status==='active')route.setAttribute('href','#farm');
  else route.removeAttribute('href');
  if(label.children[1].value!==xp)label.children[1].value=xp;
  label.children[2].textContent={active:'Đang thực hiện',ready:'Có thể nhận thưởng',done:'Đã hoàn thành'}[status]+
   ' · '+Math.floor(xp/10)+'/'+m.xp/10;
  button.textContent=status==='done'?'Đã nhận':'Nhận '+money(m.reward);
  button.disabled=status!=='ready'||saveBlocked;
 });
 return rewards.length+newRewards;
}

// New missions use events that have already committed and the existing game calendar.
const FARM_EVENTS=['plant','water','fertilize','harvest','flower','restore','sell','revenue','soil','daily','collect','seedCost','sowCost','restorationCost','homeUpgrade','homeBuy','homePlace','avatarAppearance','avatarAccessory'];
const FARM_PERIODS=['day','week','season'];
function farmPeriod(mode,now){
 const w=worldAt(now);
 return mode==='day'?w.day:mode==='week'?Math.floor(w.day/7):w.cycle;
}
function farmProgressValid(s){
 const b=s.farmProgress;
 if(b===undefined)return true;
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const number=x=>Number.isSafeInteger(x)&&x>=0;
 const counts=x=>record(x)&&Object.entries(x).every(([k,v])=>FARM_EVENTS.includes(k)&&number(v));
 const set=(x,keys)=>Array.isArray(x)&&new Set(x).size===x.length&&x.every(k=>keys.includes(k));
 const ids=mode=>FARM_MISSIONS.filter(m=>m.mode===mode).map(m=>m.id);
 if(!record(b)||!counts(b.total)||!set(b.varieties,Object.keys(CROPS))||
  !record(b.periods)||!set(b.claimed,ids('once')))return false;
 return Object.entries(b.periods).every(([mode,p])=>FARM_PERIODS.includes(mode)&&record(p)&&number(p.id)&&
  counts(p.counts)&&set(p.varieties,Object.keys(CROPS))&&set(p.claimed,ids(mode)));
}
function recordFarmProgress(s,event,amount=1,crop='',now=Date.now()){
 if(s.landVersion!==1||!FARM_EVENTS.includes(event)||!Number.isSafeInteger(amount)||amount<=0)return;
 const b=s.farmProgress||=( {total:{},varieties:[],periods:{},claimed:[]} );
 const add=(counts,key,n)=>{counts[key]=Math.min(Number.MAX_SAFE_INTEGER,(counts[key]||0)+n);};
 const variety=list=>{if(event==='plant'&&Object.hasOwn(CROPS,crop)&&!list.includes(crop))list.push(crop);};
 add(b.total,event,amount);variety(b.varieties);
 if(typeof Endless!=='undefined')Endless.record(s,event,amount,crop,now);
 if(event.endsWith('Cost')||event.startsWith('home')||event.startsWith('avatar'))return;
 for(const mode of FARM_PERIODS){
  const id=farmPeriod(mode,now),old=b.periods[mode];
  if(old&&old.id>id)continue;
  const p=old?.id===id?old:(b.periods[mode]={id,counts:{},varieties:[],claimed:[]});
  add(p.counts,event,amount);variety(p.varieties);
 }
}
const farmMissionGroups={
 day:'Hằng ngày',week:'Hằng tuần',journey:'Hành trình',season:'Mùa vụ',village:'Dân làng',special:'Đặc biệt'
};
const farmTotal=(s,key)=>s.farmProgress?.total[key]||0;
const landRestored=s=>farmTotal(s,'restore');
const FARM_MISSIONS=[
 ['d-plant','day','day','Gieo 6 ô',6,18000,'plant'],
 ['d-water','day','day','Tưới 6 cây',6,16000,'water'],
 ['d-variety','day','day','Gieo 2 giống khác nhau',2,18000,'varieties',s=>s.coins>=CROPS.tomato.cost||s.xp>=100],
 ['d-sell','day','day','Bán 6 nông sản',6,18000,'sell'],
 ['d-land','day','day','Hồi sinh một ô đất',1,15000,'restore',s=>s.tiles.some((_,i)=>restorationQuote(s,i)?.eligible)],
 ['w-care','week','week','Chăm sóc 24 cây',24,60000,p=>(p.counts.water||0)+(p.counts.fertilize||0)],
 ['w-trade','week','week','Thu 240.000 đ từ bán nông sản',240000,65000,'revenue'],
 ['w-variety','week','week','Gieo 3 giống khác nhau',3,55000,'varieties',s=>s.xp>=100],
 ['w-land','week','week','Cải tạo 3 ô đất',3,45000,'restore',s=>s.tiles.some((_,i)=>restorationQuote(s,i)?.eligible)],
 ['w-collection','week','week','Sưu tầm 2 giống mới',2,35000,'collect',s=>Object.keys(CROPS).filter(k=>unlocked(s,k)&&!(s.collection||[]).includes(k)).length>=2],
 ['w-daily','week','week','Nhận thưởng 3 nhiệm vụ ngày',3,55000,'daily'],
 ['j-land','journey','once','Hồi sinh 6 ô đất',6,55000,landRestored,s=>s.xp>=500],
 ['j-fields','journey','once','Mở ruộng thứ hai',2,60000,s=>s.tiles.length/farmSlots(s),s=>s.xp>=200||s.tiles.length>farmSlots(s)],
 ['j-soil','journey','once','Cải thiện thổ nhưỡng',1,25000,s=>farmTotal(s,'soil'),s=>s.xp>=200||farmTotal(s,'soil')>0],
 ['j-collection','journey','once','Sưu tầm 5 giống',5,35000,s=>s.collection?.length||0,s=>Object.keys(CROPS).filter(k=>unlocked(s,k)).length>=5],
 ['j-home','journey','once','Sở hữu Nhà phổ thông',1,50000,s=>s.home?.level||0,s=>s.xp>=900||s.home?.level>0],
 ['s-harvest','season','season','Thu hoạch 12 lượt trong mùa',12,45000,'harvest'],
 ['v-explore','village','once','Khám phá Làng Thung Lũng Xanh',1,30000,s=>Number(!!s.exploration?.village),s=>s.xp>=100],
 ['v-trade','village','once','Giao 2 lần tại làng',2,45000,s=>s.village?.trades||0,s=>!!s.exploration?.village],
 ['x-production','special','once','Nhận 3 sản phẩm từ xưởng',3,45000,s=>s.production?.stats?.made||0,s=>Object.values(s.production?.machines||{}).some(Boolean)],
 ['x-character','special','once','Phát triển nhân vật đến cấp 5',400,35000,s=>s.xp]
].map(([id,group,mode,label,target,reward,metric,available])=>({id,group,mode,label,target,reward,metric,available}));
function farmMissionView(s,m,now=Date.now()){
 if(s.landVersion!==1)return null;
 const b=s.farmProgress;
 const saved=b?.periods[m.mode], id=m.mode==='once'?null:farmPeriod(m.mode,now);
 if(saved&&saved.id>id)return null;
 const p=saved?.id===id?saved:{counts:{},varieties:[],claimed:[]};
 const count=m.mode==='once'?m.metric(s):typeof m.metric==='function'?m.metric(p):
  m.metric==='varieties'?p.varieties.length:p.counts[m.metric]||0;
 const done=(m.mode==='once'?b?.claimed:p.claimed)?.includes(m.id)||false;
 return !count&&!done&&m.available&&!m.available(s)?null:{count,done};
}
function claimFarmMission(s,id,now=Date.now()){
 const m=FARM_MISSIONS.find(item=>item.id===id);
 if(!m)return false;
 const view=farmMissionView(s,m,now);
 if(!view||view.done||view.count<m.target||!Number.isSafeInteger(s.coins+m.reward))return false;
 const b=s.farmProgress||={total:{},varieties:[],periods:{},claimed:[]};
 if(m.mode==='once')b.claimed.push(id);else b.periods[m.mode].claimed.push(id);
 s.coins+=m.reward;
 if(m.mode==='day')recordFarmProgress(s,'daily',1,'',now);
 if(m.mode==='season'&&typeof Endless!=='undefined')Endless.recordSeason(s,now);
 return true;
}
function farmMissionRewardCount(s,now=Date.now()){
 if(s.landVersion!==1)return 0;
 return FARM_MISSIONS.filter(m=>{const p=farmMissionView(s,m,now);return p&&!p.done&&p.count>=m.target;}).length;
}
let farmMissionSignature='';
function homeActivity(s){
 const total=s.farmProgress?.total||{};
 return 'Mở/nâng '+(total.homeUpgrade||0)+' lần · Mua '+(total.homeBuy||0)+' món · Đặt '+(total.homePlace||0)+' lượt';
}
function avatarActivity(s){
 const c=CharacterCore.get(s),stats=CharacterCore.collection(c),total=s.farmProgress?.total||{};
 return 'Tủ đồ '+stats.owned+'/'+stats.total+' · '+CharacterCore.items[c.accessory].name+' · Lưu ngoại hình '+
  (total.avatarAppearance||0)+' lần · Trang bị phụ kiện '+(total.avatarAccessory||0)+' lần';
}
function syncFarmMissions(now=Date.now()){
 const host=$('farmMissionList');
 if(!host||!$('missions').open)return;
 if(!host.children.length)for(const m of FARM_MISSIONS){
  const row=document.createElement('div');row.className='mission-row';
  const info=document.createElement('div'),label=document.createElement('strong'),bar=document.createElement('progress');
  label.textContent=farmMissionGroups[m.group]+' · '+m.label;
  bar.max=m.target;bar.setAttribute('aria-label',label.textContent);
  const status=document.createElement('small'),claim=document.createElement('button');
  claim.type='button';claim.onclick=()=>GameDialog.reward(m.label||'Thưởng nhiệm vụ',()=>{if(!claimFarmMission(state,m.id))return false;update();return true;});
  info.append(label,bar,status);row.append(info,claim);host.append(row);
 }
 const views=FARM_MISSIONS.map(m=>farmMissionView(state,m,now));
 const season=SEASONS[worldAt(now).season].name;
 const signature=JSON.stringify([saveBlocked,views,homeActivity(state),avatarActivity(state),season]);
 if(signature===farmMissionSignature)return;
 farmMissionSignature=signature;
 FARM_MISSIONS.forEach((m,i)=>{
  const row=host.children[i],view=views[i];
  row.hidden=!view;
  if(!view)return;
  const ready=view.count>=m.target;
  row.firstElementChild.children[1].value=Math.min(view.count,m.target);
  row.firstElementChild.lastElementChild.textContent=(view.done?'Đã nhận':ready?'Hoàn thành':'Đang thực hiện')+' · '+Math.min(view.count,m.target)+'/'+m.target+(m.id==='j-home'?' · '+homeActivity(state):m.id==='x-character'?' · '+avatarActivity(state):m.mode==='season'?' · Mùa '+season:'');
  row.lastElementChild.textContent=view.done?'Đã nhận':(ready?'Nhận ':'Thưởng ')+money(m.reward);
  row.lastElementChild.disabled=saveBlocked||view.done||!ready;
 });
}
