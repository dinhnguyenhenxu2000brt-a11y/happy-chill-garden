// 0.8.11–0.8.15: optional seasonal milestone, read-only calendar and field overview.
const BONUS_GOAL=24, BONUS_CASH=150000, BONUS_POINTS=25;
function seasonPlusValid(s){const e=s.seasonPlus;return e===undefined||!!e&&Number.isSafeInteger(e.cycle)&&e.cycle>=0&&Number.isInteger(e.count)&&e.count>=0&&e.count<=BONUS_GOAL&&typeof e.claimed==='boolean'&&(!e.claimed||e.count===BONUS_GOAL)&&Number.isSafeInteger(e.points)&&e.points>=0;}
function plusEvent(s,now=Date.now()){const cycle=worldAt(now).cycle,e=s.seasonPlus;return e&&e.cycle>=cycle?e:{cycle,count:0,claimed:false,points:e?.points||0};}
function recordPlus(s,kind,now){const e=plusEvent(s,now);if(e.cycle!==worldAt(now).cycle||!seasonBonus(kind,now)||e.count>=BONUS_GOAL)return; s.seasonPlus={...e,count:e.count+1};}
function claimPlus(s,now=Date.now()){const e=plusEvent(s,now);if(e.cycle!==worldAt(now).cycle||e.claimed||e.count<BONUS_GOAL||!Number.isSafeInteger(s.coins+BONUS_CASH)||!Number.isSafeInteger(e.points+BONUS_POINTS))return false;s.coins+=BONUS_CASH;s.seasonPlus={...e,claimed:true,points:e.points+BONUS_POINTS};return true;}
function calendarAt(now){const w=worldAt(now);return Array.from({length:4},(_,i)=>{const cycle=w.cycle+i;return {season:cycle%4,start:cycle*SEASON_DAYS*WORLD_DAY};});}
function fieldMetrics(s,now){
 const slots=farmSlots(s);
 return Array.from({length:s.tiles.length/slots},(_,f)=>{
  let empty=0,ready=0,dry=0,value=0,live=0,eligible=0;
  for(let i=f*slots;i<(f+1)*slots;i++){
   if(!plotLive(s,i)){if(restorationQuote(s,i)?.eligible)eligible++;continue;}
   live++;
   const t=s.tiles[i];
   if(!t)empty++;
   else if(progress(t,now)>=1){ready++;value+=marketCropOffer(t.kind,now).unit*harvestUnits(s,i);}
   else if(!t.watered)dry++;
  }
  return {empty,ready,dry,growing:live-empty-ready,value,live,dead:slots-live,eligible};
 });
}
function setText(id,label){const el=$(id);if(el.textContent!==label)el.textContent=label;}
function syncSeasonPlus(now=Date.now(),farms){if($('seasonPanel').open){const e=plusEvent(state,now),w=worldAt(now);const lines=calendarAt(now).map((x,i)=>SEASONS[x.season].icon+' '+SEASONS[x.season].name+' — '+(i===0?'đang diễn ra':'sau '+Math.ceil((x.start-now)/60000)+' phút'));setText('farmCalendar',lines.join(' · '));$('plusProgress').value=e.count;setText('plusStatus',e.count+'/'+BONUS_GOAL+' · Điểm thử thách: '+e.points);$('plusClaim').disabled=saveBlocked||e.cycle!==w.cycle||e.claimed||e.count<BONUS_GOAL;setText('plusClaim',e.claimed?'Đã nhận thưởng':'Nhận '+money(BONUS_CASH)+' + '+BONUS_POINTS+' điểm');}if($('fieldOverview').open){const m=farms||fieldMetrics(state,now);
 const rewards=$('missionCount').textContent;
 setText('overviewMissions',rewards?'Nhiệm vụ · '+rewards:'Nhiệm vụ');
 const jobs=Object.values(state.production?.jobs||{});
 const ready=jobs.filter(job=>job.end<=now).length;
 setText('overviewProduction','Chế biến'+(ready?' · '+ready+' mẻ có thể nhận':'')+
  (jobs.length>ready?' · '+(jobs.length-ready)+' mẻ đang chạy':''));
 const totals=state.farmProgress?.total||{};
 setText('farmActivity','Đã gieo '+(totals.plant||0)+' · Đã hái '+(totals.harvest||0)+' · Doanh thu nông sản '+money(totals.revenue||0)+' · Sưu tầm '+(state.collection?.length||0)+'/'+Object.keys(CROPS).length);
 setText('farmExpenses','Đã ghi từ 1.18: mua hạt '+money(totals.seedCost||0)+' · trả khi gieo '+money(totals.sowCost||0)+' · cải tạo '+money(totals.restorationCost||0));
 const list=$('fieldOverviewList');while(list.children.length<m.length){const b=document.createElement('button'),f=list.children.length;b.onclick=()=>{$('featureDrawer')?.close();ExperienceUI.switchArea('farm');changeField(f);$('farm').focus({preventScroll:true});};list.append(b);}while(list.children.length>m.length)list.lastElementChild.remove();m.forEach((v,i)=>{const b=list.children[i],label='Ruộng '+(i+1)+' · '+v.ready+' chín · '+v.growing+' đang lớn · '+v.empty+' trống · '+v.dry+' cần tưới · '+v.live+'/'+farmSlots(state)+' sống · '+v.dead+' đất chết ('+v.eligible+' đủ cấp) · '+money(v.value)+' có thể thu';if(b.textContent!==label)b.textContent=label;b.setAttribute('aria-pressed',String(i===field));});}}
function initSeasonPlus(){$('seasonPanel').addEventListener('toggle',()=>syncSeasonPlus());$('fieldOverview').addEventListener('toggle',()=>syncSeasonPlus());$('plusClaim').onclick=()=>{if(!saveBlocked&&claimPlus(state)){update();$('message').textContent='Đã nhận thưởng thử thách mùa!';}};}
