// Offline calendar. No new interval; world updates through the existing scheduler.
const WORLD_DAY=720000, SEASON_DAYS=4, WEATHER_SLOT=180000, FAIR_SPAN=4;
const SEASONS=[{name:'Xuân',icon:'🌸',crops:['carrot','lettuce','strawberry','whiteStrawberry','tea','radish','onion','heritageTea'],tint:'#f7c6d8'},{name:'Hạ',icon:'☀️',crops:['corn','tomato','eggplant','rice','coffee','cucumber','blackTomato','heritageRice','pepper','goldenTomato'],tint:'#ffe3a1'},{name:'Thu',icon:'🍂',crops:['pumpkin','apple','potato','goldenCarrot','purpleCorn','purplePotato','blueberry'],tint:'#df9b55'},{name:'Đông',icon:'❄️',crops:['orange','carrot','lettuce','cabbage','purpleCabbage','beet','broccoli','cauliflower'],tint:'#c4e4f5'}];
SEASONS[0].crops.push('garlic','spinach');SEASONS[1].crops.push('okra');SEASONS[3].crops.push('snowBloom');SEASONS[2].crops.push('sweetPotato','blackCarrot','pinkPumpkin');SEASONS[3].crops.push('goldenBeet','heritageOrange');
SEASONS[0].crops.push('turnip');SEASONS[1].crops.push('greenBean','goldenPepper','heritageMulberry');SEASONS[2].crops.push('purpleCarrot','whitePumpkin');
SEASONS[0].crops.push('celery','pea','leek');SEASONS[1].crops.push('zucchini');SEASONS[1].crops.push('whiteEggplant');SEASONS[2].crops.push('redCorn','heritagePear');SEASONS[3].crops.push('purpleCauliflower');
SEASONS[0].crops.push('mint','asparagus','basil','bokChoy');SEASONS[1].crops.push('stripedEggplant','blackPepper');SEASONS[2].crops.push('bluePotato');SEASONS[3].crops.push('silverBloom');
SEASONS[0].crops.push('rose');SEASONS[2].crops.push('bonsai');
SEASONS[0].crops.push('lavender','blackTulip','blueRose','rosemary');SEASONS[1].crops.push('sugarcane','sunflower','whiteSunflower');SEASONS[2].crops.push('heritageChrysanthemum');
const WEATHERS=[{name:'Nắng',icon:'☀️'},{name:'Nhiều mây',icon:'☁️'},{name:'Mưa',icon:'🌧️'}];
const environmentMotionQuery=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const environmentCompactQuery=globalThis.matchMedia?.('(pointer: coarse), (max-width: 850px)');
const environmentReducedMotion=()=>!!environmentMotionQuery?.matches;
const environmentCompact=()=>!!environmentCompactQuery?.matches||environmentReducedMotion();
const SEASON_GOAL=12, SEASON_REWARD=90000, SEASON_POINTS=15;
SEASONS[1].crops.push("watermelon");
SEASONS[1].crops.push("pineapple");
SEASONS[2].crops.push("daisy");
SEASONS[0].crops.push("tulip");
SEASONS[2].crops.push("marigold");
SEASONS[1].crops.push("lotus");
SEASONS[1].crops.push("jasmine");
SEASONS[0].crops.push("orchid");
SEASONS[1].crops.push("hydrangea");
SEASONS[1].crops.push("cactus");
SEASONS[0].crops.push("succulent");
SEASONS[0].crops.push("fern");
SEASONS[0].crops.push("blackOrchid");
SEASONS[0].crops.push("heritageApricot");
SEASONS[0].crops.push("carnation","snakePlant","purpleAsparagus");
SEASONS[1].crops.push("mango","papaya","guava","dragonfruit","soybean","hibiscus","saltCrystal");
SEASONS[2].crops.push("grape","pear","ginger","turmeric");
SEASONS[0].crops.push("lily","monstera");
SEASONS[1].crops.push("banana","lychee","longan","jackfruit","coconut","passionfruit","bitterMelon","bougainvillea","whiteLotus");
SEASONS[2].crops.push("pomelo","ficus","heritagePomelo");
function worldAt(now=Date.now()){const day=Math.max(0,Math.floor(now/WORLD_DAY)),cycle=Math.floor(day/SEASON_DAYS),season=cycle%4,hour=Math.floor((now%WORLD_DAY)/WORLD_DAY*24),slot=Math.floor(now/WEATHER_SLOT),weather=((slot%7)*3+Math.floor(slot/7)%3)%7;return {day,cycle,season,hour,weather:weather<3?0:weather<5?1:2,night:hour<6||hour>=19};}
function seasonValid(s){const e=s.seasonEvent;return e===undefined|| (!!e&&Number.isSafeInteger(e.cycle)&&e.cycle>=0&&Number.isSafeInteger(e.count)&&e.count>=0&&e.count<=SEASON_GOAL&&typeof e.claimed==='boolean'&&(!e.claimed||e.count===SEASON_GOAL)&&Number.isSafeInteger(e.points)&&e.points>=0);}
function nextWeatherAt(now=Date.now()){return (Math.floor(now/WEATHER_SLOT)+1)*WEATHER_SLOT;}
function seasonEndsAt(now=Date.now()){return (worldAt(now).cycle+1)*SEASON_DAYS*WORLD_DAY;}
function worldWeatherLabel(w){
 const weather=WEATHERS[w.weather];
 return w.weather===2&&w.season===3?'❄️ Tuyết (mưa mùa đông)':weather.icon+' '+weather.name;
 }
function festivalWindowAt(now=Date.now(),offset=0){
 const day=worldAt(now).day,wait=(offset-day%FAIR_SPAN+FAIR_SPAN)%FAIR_SPAN;
 const start=(day+wait)*WORLD_DAY;
 return {active:wait===0,day:day+wait,start,end:start+WORLD_DAY};
}
function gameDateLabel(at){
 const w=worldAt(at);
 return SEASONS[w.season].name+' '+(w.day%SEASON_DAYS+1)+'/'+SEASON_DAYS+' · '+String(w.hour).padStart(2,'0')+':00';
}
function timeUntil(at,now){
 const seconds=Math.max(0,Math.ceil((at-now)/1000));
 return seconds>=60?Math.floor(seconds/60)+' phút '+seconds%60+' giây':seconds+' giây';
}
function cropSeasonGuidance(kind,now=Date.now()){
 const season=SEASONS[worldAt(now).season],crop=CROPS[kind];
 const boost=season.crops.includes(kind),eligible=SEASONS.some(s=>s.crops.includes(kind));
 return (boost?season.name+': giảm 10% thời gian khi bắt đầu chu kỳ':
  eligible?season.name+': sinh trưởng theo thời gian cơ bản ngoài mùa ưu tiên':'Sinh trưởng theo thời gian cơ bản quanh năm')+
  (crop.habitat?' · Cần đúng sinh cảnh':'');
}
function seasonBonus(kind,now){return SEASONS[worldAt(now).season].crops.includes(kind)?.10:0;}
function applySeasonCycle(s,i,now){const t=s.tiles[i],w=worldAt(now),ms=CROPS[t.kind].seconds*1000;t.start=Math.max(0,t.start-ms*seasonBonus(t.kind,now));if(w.weather===2&&!t.watered){t.watered=true;t.start=Math.max(0,t.start-ms*.25);}}
function eventFor(s,now=Date.now()){const w=worldAt(now),e=s.seasonEvent;return e&&e.cycle===w.cycle?e:{cycle:w.cycle,count:0,claimed:false,points:e?.points||0};}
function recordSeasonHarvest(s,kind,now=Date.now()){if(typeof recordPlus==='function')recordPlus(s,kind,now);if(s.seasonEvent&&s.seasonEvent.cycle>worldAt(now).cycle)return;if(!seasonBonus(kind,now))return;const e=eventFor(s,now);if(e.count<SEASON_GOAL){e.count++;s.seasonEvent=e;}}
function claimSeason(s,now=Date.now()){if(s.seasonEvent&&s.seasonEvent.cycle>worldAt(now).cycle)return false;const e=eventFor(s,now);if(e.claimed||e.count<SEASON_GOAL||!Number.isSafeInteger(s.coins+SEASON_REWARD)||!Number.isSafeInteger(e.points+SEASON_POINTS))return false;e.claimed=true;e.points+=SEASON_POINTS;s.seasonEvent=e;s.coins+=SEASON_REWARD;return true;}
let seasonalFilter=false;
function syncSeasonSeeds(now=Date.now()){if(typeof CropCatalog!=='undefined')CropCatalog.seed(now);}
let lastWorldKey='',lastAtmosphere='',lastSeedSeason=-1,lastCalendarSeason=-1;
let noticeDay=-1,noticeType='',noticeUntil=0;
function syncSeasonNotice(w,now){
 const fair=festivalWindowAt(now),upcoming=now>=seasonEndsAt(now)-WORLD_DAY/8;
 const type=fair.active?'active':upcoming?'upcoming':'';
 if(w.day>noticeDay||(w.day===noticeDay&&type==='upcoming'&&!noticeType)){
  const rollover=noticeDay>=0&&w.day>noticeDay&&w.day%SEASON_DAYS===0;
  noticeDay=w.day;noticeType=type;noticeUntil=now+45000;
  const status=fair.active?'Hội chợ Thung Lũng đang mở.':upcoming?'Sắp sang mùa '+SEASONS[(w.season+1)%4].name+' và mở hội chợ.':'';
  setText('seasonNotice',(rollover?'Đã sang mùa '+SEASONS[w.season].name+'. ':'')+status);
 }
 const node=$('seasonNotice');
 node.hidden=!node.textContent||now>=noticeUntil||w.day<noticeDay;
}
function syncWorld(now=Date.now()){
 const w=worldAt(now),season=SEASONS[w.season],phase=SeasonalArt.phase(w.hour);
 const clock=$('worldClock'),key=[w.day,w.hour,w.weather].join(':');
 syncSeasonNotice(w,now);
 if(key!==lastWorldKey){
  lastWorldKey=key;
  clock.textContent=season.icon+' '+season.name+' · '+(w.day%SEASON_DAYS+1)+'/'+SEASON_DAYS+' · '+
   String(w.hour).padStart(2,'0')+':00 · '+worldWeatherLabel(w)+' · '+SeasonalArt.lights[phase][4];
  clock.title=clock.textContent+' · Mở lịch mùa vụ';
  SeasonalArt.ui(clock,w);
  const data=$('farm').dataset;
  data.season=w.season;data.night=String(phase==='night');data.weather=w.weather;
 }
 if(w.season!==lastSeedSeason){
  lastSeedSeason=w.season;
  syncSeasonSeeds(now);syncShop(now);
 }
 const a=SeasonalArt.atmosphere(w,now,environmentReducedMotion());
 const frame=[w.season,a.seasonMix,a.light,a.oldLight,a.lightMix,a.precip,a.oldPrecip,a.weatherMix,environmentCompact()].join(':');
 if(frame!==lastAtmosphere){lastAtmosphere=frame;requestDraw();}
 const fair=festivalWindowAt(now),event=eventFor(state,now);
 if($('missions').open)setText('seasonQuestContext',season.name+' · Thu hoạch đúng mùa '+event.count+'/'+SEASON_GOAL+
  ' · '+(fair.active?'Hội chợ đang diễn ra':'Hội chợ kế tiếp: '+gameDateLabel(fair.start)));
 if($('achievements').open)setText('seasonAchievementContext',season.name+' · Huy hiệu mùa này: '+
  (state.seasonMedals?.includes(w.season)?'đã nhận':'chưa nhận')+' · Xem tiến độ tại Lịch mùa vụ.');
 if(!$('seasonPanel').open)return;
 setText('festivalSchedule',fairSchedule(now));
 const next=nextWeatherAt(now),forecast=worldAt(next),e=eventFor(state,now);
 setText('worldForecast','Kỳ thời tiết tiếp theo sau '+Math.ceil((next-now)/60000)+' phút · '+worldWeatherLabel(forecast)+
  ' · Còn '+timeUntil(seasonEndsAt(now),now)+' tới mùa '+SEASONS[(w.season+1)%4].name);
 if(w.season!==lastCalendarSeason){
  lastCalendarSeason=w.season;
  setText('seasonCrops',season.crops.map(k=>CROPS[k].name).join(', '));
 }
 if($('seasonProgress').value!==e.count)$('seasonProgress').value=e.count;
 setText('seasonStatus','Thu hoạch đúng mùa: '+e.count+'/'+SEASON_GOAL+' · Điểm mùa tích lũy: '+e.points+' · Hết hạn sau '+timeUntil(seasonEndsAt(now),now));
 $('seasonClaim').disabled=saveBlocked||state.seasonEvent?.cycle>w.cycle||e.claimed||e.count<SEASON_GOAL;
 setText('seasonClaim',e.claimed?'Đã nhận thưởng mùa này':'Nhận '+money(SEASON_REWARD)+' + '+SEASON_POINTS+' điểm');
}
function initSeasons(){
 $('seasonFilter').onclick=()=>{
  seasonalFilter=!seasonalFilter;
  $('seasonFilter').setAttribute('aria-pressed',String(seasonalFilter));
  $('seasonFilter').textContent=seasonalFilter?'✓ Chỉ giống hợp mùa':'🌱 Chỉ xem giống hợp mùa';
  syncSeasonSeeds();
 };
 $('seasonPanel').addEventListener('toggle',()=>syncWorld());
 environmentCompactQuery?.addEventListener?.('change',()=>syncWorld());
 environmentMotionQuery?.addEventListener?.('change',()=>syncWorld());
 $('seasonClaim').onclick=()=>GameDialog.reward('Thưởng nhiệm vụ mùa',()=>{if(!claimSeason(state))return false;update();return true;});
 syncWorld();
}

SEASONS[0].crops.push("gerbera","peony","goldOrchid");SEASONS[1].crops.push("lime","cantaloupe","stripedTomato");SEASONS[2].crops.push("heritagePomegranate");

SEASONS[0].crops.push("zinnia","purpleBasil","heritagePeach");SEASONS[1].crops.push("avocado","soursop","blackLily");SEASONS[2].crops.push("cosmos");

for(const [key,crop] of Object.entries(FLOURISHING_CROPS))SEASONS[crop.season].crops.push(key);
