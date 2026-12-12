// Optional additions; existing save key and crop prices remain unchanged.
const BUILD_UP={greenhouse:{name:'Nhà kính cấp 2',cost:700000,level:7},irrigation:{name:'Tưới tự động cấp 2',cost:550000,level:6}};
const DECOR={flowers:{name:'Bồn hoa',cost:45000,level:2},bench:{name:'Ghế gỗ',cost:90000,level:3},lantern:{name:'Đèn vườn',cost:140000,level:4}};
const BADGES=[{id:'level5',label:'Nông dân cấp 5',test:s=>s.xp>=400,points:20,reward:100000},{id:'fields3',label:'Sở hữu 3 ruộng',test:s=>s.tiles.length>=3*farmSlots(s),points:30,reward:150000},{id:'collection10',label:'Nhận thưởng 10 giống cây',test:s=>(s.collection||[]).length>=10,points:30,reward:150000},{id:'builder',label:'Nâng cấp một công trình',test:s=>(s.buildUp||[]).some(f=>f&&Object.keys(f).length),points:20,reward:100000}];
BADGES.push({id:'highlandExplorer',label:'Khám phá Cao nguyên Gió',test:s=>!!s.exploration?.highland,points:25,reward:180000},{id:'fields4',label:'Sở hữu 4 ruộng',test:s=>s.tiles.length>=4*farmSlots(s),points:30,reward:200000});
const VALLEY_TIERS=['Đồng','Bạc','Vàng','Bạch Kim','Kim Cương'];
const valleyCounts={
 'Canh tác':s=>s.farmProgress?.total.plant||0,
 'Chăm sóc':s=>(s.farmProgress?.total.water||0)+(s.farmProgress?.total.fertilize||0),
 'Hồi sinh':s=>s.farmProgress?.total.restore||0,
 'Kinh doanh':s=>s.farmProgress?.total.revenue||0,
 'Thực vật':s=>s.farmProgress?.varieties.length||0,
 'Sưu tầm':s=>s.collection?.length||0,
 'Khám phá':s=>Object.keys(s.exploration||{}).length,
 'Sản xuất':s=>s.production?.stats?.made||0,
 'Nhà cửa':s=>s.home?.level||0,
 'Nhân vật':s=>s.xp
};
for(const [id,group,label,icon,goals] of [
 ['sprout','Canh tác','Mầm sống đầu tiên','🌱',[1]],
 ['rain','Chăm sóc','Người gọi mưa','💧',[6,30,90,200,400]],
 ['revival','Hồi sinh','Hồi sinh đất chết','🌿',[1,6,18,48,96]],
 ['flowers','Thực vật','Thung lũng ngàn hoa','🌸',[20]],
 ['green-farm','Hồi sinh','Phủ xanh nông trại','🌾',[30]],
 ['green-valley','Hồi sinh','Hồi sinh Thung Lũng Xanh','🌳',[120]],
 ['merchant','Kinh doanh','Triệu phú nông thôn','🪙',[1000000]],
 ['botanist','Thực vật','Nhà thực vật học','🌻',[12]],
 ['collector','Sưu tầm','Người gìn giữ di sản','📚',[1]],
 ['explorer','Khám phá','Nhà thám hiểm','🧭',[6]],
 ['maker','Sản xuất','Nhà sản xuất','🏭',[15]],
 ['home','Nhà cửa','An cư lạc nghiệp','🏡',[1]],
 ['legend','Nhân vật','Huyền thoại thung lũng','⭐',[1900]]
]){
 const measure=id==='collector'?s=>(s.collection||[]).filter(k=>rarity(k)==='heritage').length:id==='flowers'?s=>s.farmProgress?.total.flower||0:id.startsWith('green-')?s=>s.tiles.filter((_,i)=>plotLive(s,i)).length:valleyCounts[group];
 goals.forEach((goal,i)=>{
  const tier=goals.length>1?VALLEY_TIERS[i]:'';
  BADGES.push({id:'valley-'+id+(tier?'-'+(i+1):''),group,icon,tier,label,goal,measure,
   description:group+' · Mục tiêu '+goal.toLocaleString('vi-VN'),
   test:s=>s.landVersion===1&&measure(s)>=goal,points:10+i*5,reward:20000+i*12000});
 });
}
function gardenValid(s){const validRows=(rows,defs,check)=>rows===undefined||(Array.isArray(rows)&&rows.length<=s.tiles.length/farmSlots(s)&&rows.every((r,i)=>r===null||(r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>Object.prototype.hasOwnProperty.call(defs,k)&&r[k]===true&&check(i,k)))));return validRows(s.buildUp,BUILD_UP,(i,k)=>hasFacility(s,i,k))&&validRows(s.decor,DECOR,()=>true)&&(s.badges===undefined||(Array.isArray(s.badges)&&new Set(s.badges).size===s.badges.length&&s.badges.every(k=>BADGES.some(b=>b.id===k&&b.test(s)))));}
function gardenOwned(s,group,f,k){return !!(s[group]&&s[group][f]&&s[group][f][k]);}
function gardenBuy(s,group,f,k){const defs=group==='buildUp'?BUILD_UP:group==='decor'?DECOR:null;if(!defs||!Object.prototype.hasOwnProperty.call(defs,k)||!Number.isInteger(f)||f<0||f>=s.tiles.length/farmSlots(s))return false;const r=defs[k];if(gardenOwned(s,group,f,k)||s.coins<r.cost||1+Math.floor(s.xp/100)<r.level||(group==='buildUp'&&!hasFacility(s,f,k)))return false;const rows=s[group]||(s[group]=[]);while(rows.length<=f)rows.push(null);(rows[f]||(rows[f]={}))[k]=true;s.coins-=r.cost;return true;}
function claimBadge(s,id){const b=BADGES.find(x=>x.id===id);if(!b||!b.test(s)||(s.badges||[]).includes(id)||!Number.isSafeInteger(s.coins+b.reward))return false;(s.badges||(s.badges=[])).push(id);s.coins+=b.reward;return true;}
function badgePoints(s){return BADGES.reduce((n,b)=>n+((s.badges||[]).includes(b.id)?b.points:0),0);}
function syncGarden(){
 const level=1+Math.floor(state.xp/100);$('xpBar').value=state.xp%100;$('xpDetail').textContent=(state.xp%100)+'/100 XP · còn '+(100-state.xp%100)+' XP lên cấp '+(level+1);
 if(!$('gardenPanel').open&&!$('achievements')?.open)return;
 $('badgeCount').textContent=achievementPoints(state)+' điểm · '+(BADGES.filter(b=>b.test(state)&&!(state.badges||[]).includes(b.id)).length+(typeof Endless==='undefined'?0:Endless.rewardCount()))+' thưởng';if($('gardenPanel').open)for(const [group,defs] of [['buildUp',BUILD_UP],['decor',DECOR]])for(const [k,r] of Object.entries(defs)){const b=$(group+'-'+k),owned=gardenOwned(state,group,field,k);b.textContent=owned?'✓ '+r.name:r.name+' · '+money(r.cost)+' · Cấp '+r.level;b.disabled=owned||saveBlocked||state.coins<r.cost||level<r.level||(group==='buildUp'&&!hasFacility(state,field,k));}const score=$('badgeScore');if(score)score.textContent=$('badgeCount').textContent;if(!$('achievements')?.open)return;
 if(typeof Endless!=='undefined')Endless.renderBadges();
 let next=null;
 for(const b of BADGES){const el=$('badge-'+b.id),done=(state.badges||[]).includes(b.id);const ready=b.test(state),filter=$('badgeGroup')?.value||'all',status=$('badgeStatus')?.value||'all';
 el.hidden=(filter!=='all'&&filter!==(b.group||'Cũ'))||(status!=='all'&&status!==(done?'done':ready?'ready':'active'));
 el.disabled=done||saveBlocked||!ready;
 if(!el.hidden&&!done&&(!next||ready&&!next.ready))next={badge:b,ready};
 const value=done?'Đã nhận':(ready?'Có thể nhận · ':'Phần thưởng · ')+money(b.reward)+' +'+b.points+' điểm';
 if(!b.goal){el.textContent=b.label+' · '+value;continue;}
 const progress=el.querySelector('progress'),text=el.querySelector('span'),count=Math.min(b.measure(state),b.goal);
 progress.value=count;progress.max=b.goal;
 text.textContent=b.icon+' '+b.label+(b.tier?' · '+b.tier:'')+' · '+value;
 el.querySelector('small').textContent=b.description+' · '+count+'/'+b.goal+(b.id==='valley-home'?' · '+homeActivity(state):b.id==='valley-legend'?' · '+avatarActivity(state):'');}
 $('badgeNext').hidden=!next;
 if(next)setText('badgeNext',(next.ready?'Có thể nhận · ':'Mục tiêu tiếp theo · ')+next.badge.label);
}
function initGarden(){for(const [group,defs] of [['buildUp',BUILD_UP],['decor',DECOR]])for(const [k,r] of Object.entries(defs))$(group+'-'+k).onclick=()=>{if(!saveBlocked&&gardenBuy(state,group,field,k)){update();$('message').textContent='Đã mua '+r.name+' cho ruộng '+(field+1);}};for(const b of BADGES){const el=document.createElement('button');el.id='badge-'+b.id;
 if(b.goal){const progress=document.createElement('progress');progress.setAttribute('aria-label',b.label);el.append(document.createElement('span'),document.createElement('small'),progress);}
 el.onclick=()=>{if(!saveBlocked&&claimBadge(state,b.id)){update();$('message').textContent='Đã nhận thành tựu '+b.label;}};$('badgeList').append(el);}for(const g of ['Cũ',...Object.keys(valleyCounts)])$('badgeGroup').append(new Option(g,g));
 $('badgeGroup').onchange=$('badgeStatus').onchange=syncGarden;
 $('gardenPanel').addEventListener('toggle',syncGarden);$('achievements')?.addEventListener('toggle',syncGarden);}
// Decorations occupy margins, not crop hit areas. No continuous animation.
function drawGardenDecor(r,d){if(!d)return;if(d.flowers){for(let i=0;i<5;i++)r.flower(250+i*15,142-i*7);}if(d.bench){r.poly([[175,285],[213,304],[228,295],[190,276]],'#b9824d','#795338');r.line([[180,285],[180,296]],'#785134',4);r.line([[218,299],[218,310]],'#785134',4);r.line([[179,277],[217,296]],'#e5b47b',5);}if(d.lantern){r.line([[736,395],[736,350]],'#70533b',4);r.ellipse(736,348,10,12,'#f9dc80');r.poly([[724,339],[736,329],[748,339]],'#59634e');}}
