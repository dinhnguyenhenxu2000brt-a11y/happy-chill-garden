/* Extends the committed farm events and existing mission and achievement panels. */
const Endless = (() => {
 const cropKeys=Object.keys(CROPS);
 const difficulty=['Dễ','Trung bình','Khó','Rất khó','Huyền thoại'];
 const rankNames={common:'Common',rare:'Rare',ultra:'Ultra Rare',heritage:'Heritage'};
 const groups={plant:'Thực vật',collection:'Sưu tầm',farm:'Canh tác',economy:'Kinh tế',
  land:'Cải tạo đất',home:'Nhà & nội thất',avatar:'Nhân vật',trade:'Giao thương',season:'Mùa vụ',time:'Gắn bó'};
 const own=(obj,key)=>Object.hasOwn(obj,key);
 const count=(s,key)=>s.farmProgress?.total[key]||0;
 const trade=s=>reputation(s)+Object.values(s.regional?.entries||{}).reduce((n,e)=>n+e.trades,0);
 const wardrobe=s=>CharacterCore.collection(CharacterCore.get(s)).owned;
 const furniture=s=>Object.values(s.home?.stock||{}).filter(n=>n>0).length;
 const supply=s=>Object.keys(s.supplies||{}).some(k=>own(CROPS,k)&&s.supplies[k]>0);
 const planted=s=>s.tiles.some(Boolean);
 const reclaimed=s=>s.reclaimed?.length||0;
 const farmActions=['plant','water','fertilize','harvest'];
 const seasonKeys=SEASONS.map(season=>new Set(season.crops));
 const typeOf=c=>c.category==='flower'?'flower':c.category==='ornamental'?'ornamental':c.category||'food';
 const localTypes=['common','rare','ultra','heritage'];
 const tiers=[
  ['sow','Gieo ô đất',10,3200,s=>count(s,'plant')],
  ['water','Tưới cây',10,2600,s=>count(s,'water'),s=>planted(s)||supply(s)],
  ['care','Bón phân cho cây',5,2400,s=>count(s,'fertilize'),s=>planted(s)&&stock(s,'fertilizer')>0],
  ['harvest','Thu hoạch theo lượt',10,3800,s=>count(s,'harvest')],
  ['flower','Thu hoạch hoa',5,3400,s=>count(s,'flower'),s=>unlocked(s,'sunflower')],
  ['ornamental','Thu hoạch cây cảnh',5,3400,s=>s.endless?.ornamental||0,s=>unlocked(s,'succulent')],
  ['grain','Thu hoạch cây lương thực',5,3100,s=>s.endless?.grain||0,s=>unlocked(s,'corn')],
  ['seeds','Mua hạt giống theo giao dịch',5,1200,s=>s.endless?.seedBuys||0],
  ['sales','Bán nông sản theo đơn vị',25,3000,s=>count(s,'sell')],
  ['trade','Hoàn tất đơn giao thương',5,3500,trade,s=>villageOpen(s)||Object.keys(s.regional?.entries||{}).length>0,[5,25,100]],
  ['savings','Tích lũy số dư cao nhất',500000,1800,s=>Math.max(s.coins,s.endless?.peak||0),null,[500000,5000000,50000000]],
  ['restore','Đưa ô đất vào canh tác',6,3200,reclaimed,s=>s.xp>=500,[6,24,96]],
  ['fields','Mở ruộng',2,2800,fieldCount,s=>s.xp>=200,[2,3,4]],
  ['level','Đạt cấp nông dân',5,2800,s=>1+Math.floor(s.xp/100),null,[5,20,50]],
  ['home','Nâng cấp Nhà',1,2600,s=>s.home?.level||0,s=>s.xp>=900,[1,3,5]],
  ['furniture','Sưu tầm loại nội thất',1,2200,furniture,s=>s.home?.level>0,[1,5,12]],
  ['wardrobe','Sưu tầm trang phục và phụ kiện',2,2200,wardrobe,s=>s.xp>=100,[2,5,10]]
 ].map(([id,label,base,reward,measure,available,targets])=>({
  id,label,measure,available,levels:(targets||[base,base*100,base*10000]).map((target,i)=>({
   target,reward:reward*10**i,difficulty:(targets?[0,1,2]:[0,2,4])[i]
  }))
 }));
 const periods=[
  {id:'day-sow',mode:'day',event:'plant',label:'Gieo trên ô đất',target:4,reward:500,difficulty:0},
  {id:'day-water',mode:'day',event:'water',label:'Tưới cây',target:4,reward:600,difficulty:0},
  {id:'day-harvest',mode:'day',event:'harvest',label:'Thu hoạch theo lượt',target:4,reward:900,difficulty:0},
  {id:'week-harvest',mode:'week',event:'harvest',label:'Thu hoạch theo lượt',target:30,reward:3400,difficulty:1},
  {id:'week-care',mode:'week',event:'care',label:'Tưới hoặc bón phân',target:25,reward:2600,difficulty:1}
 ];
 const questIds=new Map(tiers.map(q=>[q.id,q]));
 const periodIds=new Map(periods.map(q=>[q.id,q]));
 const periodId=(mode,now)=>{
  const day=Math.max(0,Math.floor(now/86400000));
  return mode==='day'?day:Math.floor((day+3)/7); // Monday, UTC
 };
 const safe=n=>Number.isSafeInteger(n)&&n>=0;
 const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const plus=(n,delta)=>Math.min(Number.MAX_SAFE_INTEGER,n+delta);
 const progress=s=>s.endless||=( {version:1,crops:{},tiers:{},badges:[],discovered:[],periods:{},ornamental:0,grain:0,seedBuys:0,activeDays:0,lastDay:0,peak:0} );
 const hasCrop=(s,key)=>unlocked(s,key)||s.endless?.discovered.includes(key);
 const grains=new Set(CropCatalog.botanicalRows.filter(row=>row.group==='grain').map(row=>row.key));

 const badges=[];
 const byCrop={};
 function add(id,group,label,target,measure,hard,icon='🏅',crop='',rank=''){
  const badge={id,group,label,target,measure,difficulty:hard,icon,crop,rank,points:[1,2,4,8,16][hard]};
  badges.push(badge);
  return badge;
 }
 for(const key of cropKeys){
  const c=CROPS[key],rank=rarity(key);
  const harvests=s=>s.endless?.crops[key]||0;
  const level=c.level||1;
  const requiresVisit=Boolean(c.region&&(c.heritage||c.ultra));
  const discoverDifficulty=requiresVisit?3:level>=15?2:level>=5?1:0;
  const growthDifficulty=c.habitat?2:c.seconds>=250?1:0;
  const steps=[['discover','Khám phá',1,s=>Number(!!hasCrop(s,key)),discoverDifficulty],
   ['grow','Người trồng',1,harvests,growthDifficulty],
   ['farmer','Nông dân',100,harvests,2],['expert','Chuyên gia',1000,harvests,3],['master','Bậc thầy',10000,harvests,4]];
  byCrop[key]=steps.map(([id,label,target,measure,hard])=>add('crop:'+key+':'+id,'plant',label+' · '+c.name,target,measure,hard,c.icon,key,rank));
 }
 const collection=[];
 function addSet(id,label,keys,rank=''){
  const members=new Set(keys);
  if(!members.size)return;
  const measure=s=>(s.collection||[]).reduce((n,key)=>n+Number(members.has(key)),0);
  collection.push(add('set:'+id,'collection',label,members.size,measure,members.size>30?4:members.size>12?3:2,'📚','',rank));
 }
 for(const rank of localTypes)addSet('rank:'+rank,'Bộ sưu tập '+rankNames[rank],cropKeys.filter(k=>rarity(k)===rank),rank);
 for(const [key,label] of Object.entries(CropCatalog.groupNames)){
  addSet('type:'+key,'Bộ sưu tập '+label.toLowerCase(),CropCatalog.botanicalRows.filter(row=>row.group===key).map(row=>row.key));
 }
 seasonKeys.forEach((set,i)=>addSet('season:'+i,'Bộ sưu tập '+SEASONS[i].name,[...set]));
 for(const region of REGIONS)addSet('region:'+region.id,'Bộ sưu tập '+region.name,cropKeys.filter(k=>(CROPS[k].region||'farm')===region.id));
 const lifetime=[
  ['harvest','farm','Thu hoạch 500 lượt',500,s=>count(s,'harvest'),2],
  ['revenue','economy','Doanh thu 5 triệu đ từ bán nông sản',5000000,s=>count(s,'revenue'),2],
  ['restoration','land','Đưa 60 ô đất trở lại canh tác',60,reclaimed,3],
  ['home','home','Sở hữu Nhà cấp 5',5,s=>s.home?.level||0,3],
  ['furniture','home','Sưu tầm 10 loại nội thất',10,furniture,3],
  ['wardrobe','avatar','Sở hữu 8 loại trang phục và phụ kiện',8,wardrobe,2],
  ['trade','trade','Hoàn tất 50 đơn giao thương',50,trade,3],
  ['collection','collection','Sưu tầm 100 giống',100,s=>s.collection?.length||0,4],
  ['seasons','season','Nhận thưởng nhiệm vụ trong 4 mùa',4,s=>new Set([...(s.endless?.seasons||[]),...(s.seasonMedals||[]),...(s.farmProgress?.periods.season?.claimed.includes('s-harvest')?[s.farmProgress.periods.season.id%4]:[])]).size,2],
  ['days','time','Canh tác trong 30 ngày khác nhau',30,s=>s.endless?.activeDays||0,3]
 ].map(([id,group,label,target,measure,hard])=>add('life:'+id,group,label,target,measure,hard));
 const badgeIds=new Map(badges.map(b=>[b.id,b]));

 function record(s,event,amount,crop,now){
  if(!farmActions.includes(event)&&event!=='seedCost')return;
  const data=progress(s),day=periodId('day',now);
  if(event==='harvest'&&own(CROPS,crop)){
   data.crops[crop]=plus(data.crops[crop]||0,amount);
   if(typeOf(CROPS[crop])==='ornamental')data.ornamental=plus(data.ornamental,amount);
   if(grains.has(crop))data.grain=plus(data.grain,amount);
   if(s===owner)dirtyCrops.add(crop);
  }
  if(event==='seedCost'){data.seedBuys=plus(data.seedBuys,1);return;}
  if(day<data.lastDay)return;
  if(day>data.lastDay||!data.activeDays){
   data.lastDay=day;
   data.activeDays=plus(data.activeDays,1);
  }
  for(const mode of ['day','week']){
   const id=periodId(mode,now);
   const p=data.periods[mode]?.id===id?data.periods[mode]:(data.periods[mode]={id,counts:{},claimed:[]});
   p.counts[event]=plus(p.counts[event]||0,amount);
  }
 }
 function recordSeason(s,now){
  const values=progress(s).seasons||=([]);
  const season=worldAt(now).season;
  if(!values.includes(season))values.push(season);
 }
 function questView(s,q,now=Date.now()){
  const data=s.endless;
  if(q.mode){
   const id=periodId(q.mode,now),p=data?.periods[q.mode];
   const locked=(data?.lastDay||0)>periodId('day',now);
   const counts=!locked&&p?.id===id?p.counts:{};
   const count=q.event==='care'?(counts.water||0)+(counts.fertilize||0):counts[q.event]||0;
   const done=!locked&&p?.id===id&&p.claimed.includes(q.id);
   return {...q,count,done,locked,stage:id};
  }
  const claimed=data?.tiers[q.id]||0;
  const count=q.measure(s);
  if(!count&&q.available&&!q.available(s))return null;
  const level=q.levels[Math.min(claimed,2)];
  return {...level,count,done:claimed===3,stage:claimed,next:q.levels[claimed+1]};
 }
 function claimQuest(s,id,stage,now=Date.now()){
  const q=questIds.get(id)||periodIds.get(id);
  const view=q&&questView(s,q,now);
  if(!view||view.stage!==stage||view.done||view.locked||view.count<view.target||!safe(s.coins+view.reward))return false;
  const data=progress(s);
  if(q.mode)data.periods[q.mode].claimed.push(id);
  else data.tiers[id]=stage+1;
  s.coins+=view.reward;
  return true;
 }
 function valid(s){
  const d=s.endless;
  if(d===undefined)return true;
  if(!object(d)||d.version!==1||!object(d.crops)||!object(d.tiers)||!object(d.periods))return false;
  const unique=(a,test)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(test);
  return ['ornamental','grain','seedBuys','activeDays','lastDay','peak'].every(k=>safe(d[k]))&&
   (d.seasons===undefined||unique(d.seasons,n=>safe(n)&&n<4))&&
   unique(d.discovered,k=>own(CROPS,k))&&
   Object.entries(d.crops).every(([k,n])=>own(CROPS,k)&&safe(n))&&
   Object.entries(d.tiers).every(([k,n])=>{
    const quest=questIds.get(k);
    return quest&&safe(n)&&n<=3&&(!n||quest.measure(s)>=quest.levels[n-1].target);
   })&&
   unique(d.badges,id=>badgeIds.has(id))&&
   Object.entries(d.periods).every(([mode,p])=>['day','week'].includes(mode)&&object(p)&&safe(p.id)&&
    p.id<=periodId(mode,d.lastDay*86400000)&&object(p.counts)&&
    Object.entries(p.counts).every(([k,n])=>farmActions.includes(k)&&safe(n))&&
    unique(p.claimed,id=>{
     const q=periodIds.get(id);
     if(q?.mode!==mode)return false;
     const value=q.event==='care'?(p.counts.water||0)+(p.counts.fertilize||0):p.counts[q.event]||0;
     return value>=q.target;
    }));
 }
 function claimBadge(s,id){
  const b=badgeIds.get(id);
  if(!b||b.measure(s)<b.target||s.endless?.badges.includes(id))return false;
  progress(s).badges.push(id);
  if(s===owner){claimed.add(id);ready.delete(id);badgeRevision++;}
  return true;
 }
 const points=s=>(s.endless?.badges||[]).reduce((n,id)=>n+(badgeIds.get(id)?.points||0),0);

 let owner=null, claimed=new Set(),ready=new Set(),dirtyCrops=new Set();
 let unlockedKeys=new Set(),openSignature='',collectionSize=-1,badgeRevision=0;
 const readyQuests=new Map();
 const observedQuests=new Map();
 function updateQuest(s,q,now){
  const v=questView(s,q,now);
  const stage=readyQuests.get(q.id);
  if(!v||v.done||v.locked||v.count<v.target){readyQuests.delete(q.id);return 0;}
  readyQuests.set(q.id,v.stage);
  return stage!==v.stage?1:0;
 }
 function watchQuest(s,id,value,now){
  if(observedQuests.get(id)===value)return 0;
  observedQuests.set(id,value);
  return updateQuest(s,questIds.get(id)||periodIds.get(id),now);
 }
 function updateBadge(s,b){
  const value=b.measure(s);
  if(!claimed.has(b.id)&&value>=b.target&&!ready.has(b.id)){ready.add(b.id);badgeRevision++;return 1;}
  return 0;
 }
 function sync(s,now){
  const initial=owner!==s;
  if(initial){
   owner=s;claimed=new Set(s.endless?.badges||[]);ready=new Set();dirtyCrops=new Set();
   unlockedKeys=new Set();openSignature='';collectionSize=-1;observedQuests.clear();readyQuests.clear();badgeRevision++;
   $('endlessNotice').textContent='';
   const proof=new Set([...(s.collection||[]),...(s.farmProgress?.varieties||[]),...s.tiles.filter(Boolean).map(t=>t.kind)]);
   for(const k of cropKeys)if(!hasCrop(s,k)&&(proof.has(k)||s.inventory[k]>0||s.supplies?.[k]>0))progress(s).discovered.push(k);
   for(const key of Object.keys(s.endless?.crops||{}))dirtyCrops.add(key);
  }
  if(s.coins>(s.endless?.peak||0))progress(s).peak=s.coins;
  let opens=0,completions=0,quests=0;
  const gate=JSON.stringify([Math.floor(s.xp/100),s.exploration,s.discovered]);
  if(gate!==openSignature){
   openSignature=gate;
   for(const key of cropKeys)if(!unlockedKeys.has(key)&&hasCrop(s,key)){
    unlockedKeys.add(key);opens++;
    completions+=updateBadge(s,byCrop[key][0]);
   }
  }
  for(const key of dirtyCrops)for(const b of byCrop[key].slice(1))completions+=updateBadge(s,b);
  dirtyCrops.clear();
  if((s.collection?.length||0)!==collectionSize){
   collectionSize=s.collection?.length||0;
   for(const b of collection)completions+=updateBadge(s,b);
  }
  for(const b of lifetime)completions+=updateBadge(s,b);
  const values={
   sow:count(s,'plant'),water:count(s,'water'),care:count(s,'fertilize'),harvest:count(s,'harvest'),
   flower:count(s,'flower'),ornamental:s.endless?.ornamental||0,grain:s.endless?.grain||0,seeds:s.endless?.seedBuys||0,
   sales:count(s,'sell'),trade:trade(s),savings:s.endless?.peak||0,restore:reclaimed(s),
   fields:fieldCount(s),level:Math.floor(s.xp/100),home:s.home?.level||0,furniture:furniture(s),wardrobe:wardrobe(s)
  };
  for(const [id,n] of Object.entries(values))quests+=watchQuest(s,id,n+':'+(s.endless?.tiers[id]||0),now);
  const date=periodId('day',now);
  for(const q of periods){
   const p=s.endless?.periods[q.mode];
   const value=q.event==='care'?(p?.counts.water||0)+(p?.counts.fertilize||0):p?.counts[q.event]||0;
   quests+=watchQuest(s,q.id,[date,value,p?.claimed.includes(q.id),p?.id].join(':'),now);
  }
  if(!initial&&(opens||completions>opens||quests)){
   const items=[];
   if(quests)items.push(quests+' nhiệm vụ hoàn thành');
   if(opens)items.push(opens+' giống đã mở khóa');
   if(completions>opens)items.push((completions-opens)+' thành tựu đạt được');
   $('endlessNotice').textContent=items.join(' · ');
  }
 }

 const numbers=new Intl.NumberFormat('vi-VN');
 const roman=['I','II','III'];
 const pageSize=12;
 let page=0,shownSignature='',questSignature='';
 function renderQuests(now){
  if(!$('endlessQuests').open||!$('missions').open)return;
  const filter=$('endlessQuestMode').value;
  $('endlessCalendar').hidden=filter==='tiers';
  const source=filter==='tiers'?tiers:periods.filter(q=>q.mode===filter);
  const views=source.map(q=>questView(state,q,now));
  const readyOnly=$('endlessReadyOnly').checked;
  const ready=views.filter(v=>v&&!v.done&&!v.locked&&v.count>=v.target).length;
  const summary=ready?ready+' nhiệm vụ có thể nhận thưởng':'Chưa có nhiệm vụ để nhận thưởng';
  if($('endlessQuestSummary').textContent!==summary)$('endlessQuestSummary').textContent=summary;
  const signature=JSON.stringify([filter,views,readyOnly,saveBlocked]);
  if(signature===questSignature)return;
  questSignature=signature;
  const focused=$('endlessQuestList').contains(document.activeElement)?document.activeElement.dataset.quest:null;
  let nextFocus;
  const fragment=document.createDocumentFragment();
  source.forEach((q,i)=>{
   const v=views[i];
   if(!v||readyOnly&&(v.done||v.locked||v.count<v.target))return;
   const [row,text,detail,bar,button]=createRow(q.label+(q.mode?'':' · Tầng '+roman[Math.min(v.stage,2)]),v.count,v.target);
   detail.textContent=difficulty[v.difficulty]+' · '+numbers.format(Math.min(v.count,v.target))+'/'+numbers.format(v.target)+
    ' · '+status(v)+' · Thưởng '+money(v.reward);
   if(v.next){
    const next=document.createElement('small');
    next.textContent='Tầng '+roman[v.stage+1]+' · '+numbers.format(v.next.target)+' · '+money(v.next.reward)+' · '+difficulty[v.next.difficulty];
    text.append(next);
   }
   button.dataset.quest=q.id;
   button.textContent=v.done?'Đã nhận':'Nhận thưởng';
   button.disabled=saveBlocked||v.done||v.locked||v.count<v.target;
   button.onclick=e=>{if(e.detail<=1)GameDialog.reward(q.label,()=>{if(!claimQuest(state,q.id,v.stage))return false;update();return true;},[['Phần thưởng',money(v.reward)]]);};
   if(focused===q.id&&!button.disabled)nextFocus=button;
   fragment.append(row);
  });
  $('endlessQuestList').replaceChildren(fragment);
  if(focused)(nextFocus||$('endlessQuestList').querySelector('button:not(:disabled)')||$('endlessReadyOnly')).focus({preventScroll:true});
 }
 function status(v){return v.locked?'Đồng hồ bị lùi':v.done?'Đã nhận':v.count>=v.target?'Có thể nhận':'Đang thực hiện';}
 function createRow(label,n,target){
  const row=document.createElement('div'),text=document.createElement('div'),title=document.createElement('strong');
  const detail=document.createElement('small'),bar=document.createElement('progress'),button=document.createElement('button');
  row.className='mission-row';
  title.textContent=label;
  bar.setAttribute('aria-label',label);
  bar.max=target;bar.value=Math.min(n,target);
  button.type='button';text.append(title,bar,detail);row.append(text,button);
  return [row,text,detail,bar,button];
 }
 let filterSignature='',filtered=[];
 function renderBadges(){
  if(!$('endlessBadges').open||!$('achievements').open)return;
  const [group,rank,hard,stage,crop]=['Group','Rank','Difficulty','Status','Crop'].map(k=>$('endless'+k).value);
  const key=[group,rank,hard,stage,crop,stage==='all'?'':badgeRevision].join('|');
  if(key!==filterSignature){
   filterSignature=key;
   const source=crop==='all'?badges:byCrop[crop];
   filtered=source.filter(b=>(group==='all'||b.group===group)&&(rank==='all'||b.rank===rank)&&
    (hard==='all'||b.difficulty===Number(hard))&&(stage==='all'||stage===(claimed.has(b.id)?'done':ready.has(b.id)?'ready':'active')));
  }
  page=Math.min(page,Math.max(0,Math.ceil(filtered.length/pageSize)-1));
  const slice=filtered.slice(page*pageSize,(page+1)*pageSize);
  const views=slice.map(b=>[b.measure(state),claimed.has(b.id)]);
  const signature=JSON.stringify([key,page,slice.map(b=>b.id),views,saveBlocked]);
  if(signature===shownSignature)return;
  shownSignature=signature;
  const fragment=document.createDocumentFragment();
  slice.forEach((b,i)=>{
   const [n,done]=views[i];
   const [row,text,detail,,button]=createRow(b.crop?b.label:b.icon+' '+b.label,n,b.target);
   if(b.crop)text.firstElementChild.prepend(artIcon(b.crop));
   detail.textContent=groups[b.group]+' · '+difficulty[b.difficulty]+' · '+numbers.format(Math.min(n,b.target))+
    '/'+numbers.format(b.target)+' · '+b.points+' điểm · '+status({count:n,target:b.target,done});
   button.textContent=done?'Đã nhận':'Nhận điểm';
   button.disabled=done||n<b.target||saveBlocked;
   button.onclick=()=>GameDialog.reward(b.label,()=>{if(!claimBadge(state,b.id))return false;update();return true;},[['Điểm',b.points]]);
   fragment.append(row);
  });
  $('endlessBadgeList').replaceChildren(fragment);
  $('endlessBadgePage').textContent=filtered.length?((page*pageSize+1)+'–'+(page*pageSize+slice.length)+' / '+filtered.length):'Không có thành tựu phù hợp';
  $('endlessBadgePrev').disabled=!page;
  $('endlessBadgeNext').disabled=(page+1)*pageSize>=filtered.length;
 }
 function init(){
  const options={Group:Object.entries(groups),Rank:Object.entries(rankNames),Difficulty:difficulty.map((x,i)=>[i,x]),
   Crop:cropKeys.map(k=>[k,CROPS[k].name]).sort((a,b)=>a[1].localeCompare(b[1],'vi'))};
  for(const [field,items] of Object.entries(options)){
   const select=$('endless'+field);
   select.append(...items.map(([value,label])=>new Option(label,value)));
  }
  for(const field of [...Object.keys(options),'Status'])$('endless'+field).onchange=()=>{page=0;renderBadges();};
  $('endlessBadgePrev').onclick=()=>{page--;renderBadges();};
  $('endlessBadgeNext').onclick=()=>{page++;renderBadges();};
  $('endlessQuestMode').onchange=$('endlessReadyOnly').onchange=()=>renderQuests(Date.now());
  $('endlessQuests').addEventListener('toggle',()=>renderQuests(Date.now()));
  $('endlessBadges').addEventListener('toggle',renderBadges);
 }
 return {tiers,periods,badges,byCrop,record,recordSeason,valid,claimQuest,claimBadge,questView,points,init,sync,
  renderQuests,renderBadges,rewardCount:()=>ready.size,questRewards:()=>readyQuests.size};
})();
