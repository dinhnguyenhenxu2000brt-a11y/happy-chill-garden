// Offline calendar. No new interval; world updates through the existing scheduler.
const WORLD_DAY=720000, SEASON_DAYS=4, WEATHER_SLOT=180000;
const SEASONS=[{name:'Xuân',icon:'🌸',crops:['carrot','lettuce','strawberry','whiteStrawberry','tea','radish','onion','heritageTea'],tint:'#f7c6d8'},{name:'Hạ',icon:'☀️',crops:['corn','tomato','eggplant','rice','coffee','cucumber','blackTomato','heritageRice','pepper','goldenTomato'],tint:'#ffe3a1'},{name:'Thu',icon:'🍂',crops:['pumpkin','apple','potato','goldenCarrot','purpleCorn','purplePotato','blueberry'],tint:'#df9b55'},{name:'Đông',icon:'❄️',crops:['orange','carrot','lettuce','cabbage','purpleCabbage','beet','broccoli','cauliflower'],tint:'#c4e4f5'}];
SEASONS[0].crops.push('garlic','spinach');SEASONS[1].crops.push('okra');SEASONS[3].crops.push('snowBloom');SEASONS[2].crops.push('sweetPotato','blackCarrot','pinkPumpkin');SEASONS[3].crops.push('goldenBeet','heritageOrange');
SEASONS[0].crops.push('turnip');SEASONS[1].crops.push('greenBean','goldenPepper','heritageMulberry');SEASONS[2].crops.push('purpleCarrot','whitePumpkin');
SEASONS[0].crops.push('celery','pea','leek');SEASONS[1].crops.push('zucchini');SEASONS[1].crops.push('whiteEggplant');SEASONS[2].crops.push('redCorn','heritagePear');SEASONS[3].crops.push('purpleCauliflower');
SEASONS[0].crops.push('mint','asparagus','basil','bokChoy');SEASONS[1].crops.push('stripedEggplant','blackPepper');SEASONS[2].crops.push('bluePotato');SEASONS[3].crops.push('silverBloom');
SEASONS[0].crops.push('rose');SEASONS[2].crops.push('bonsai');
SEASONS[0].crops.push('lavender','blackTulip','blueRose','rosemary');SEASONS[1].crops.push('sugarcane','sunflower','whiteSunflower');SEASONS[2].crops.push('heritageChrysanthemum');
const WEATHERS=[{name:'Nắng',icon:'☀️'},{name:'Mây',icon:'☁️'},{name:'Mưa',icon:'🌧️'}];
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
function seasonBonus(kind,now){return SEASONS[worldAt(now).season].crops.includes(kind)?.10:0;}
function applySeasonCycle(s,i,now){const t=s.tiles[i],w=worldAt(now),ms=CROPS[t.kind].seconds*1000;t.start=Math.max(0,t.start-ms*seasonBonus(t.kind,now));if(w.weather===2&&!t.watered){t.watered=true;t.start=Math.max(0,t.start-ms*.25);}}
function eventFor(s,now=Date.now()){const w=worldAt(now),e=s.seasonEvent;return e&&e.cycle===w.cycle?e:{cycle:w.cycle,count:0,claimed:false,points:e?.points||0};}
function recordSeasonHarvest(s,kind,now=Date.now()){if(typeof recordPlus==='function')recordPlus(s,kind,now);if(s.seasonEvent&&s.seasonEvent.cycle>worldAt(now).cycle)return;if(!seasonBonus(kind,now))return;const e=eventFor(s,now);if(e.count<SEASON_GOAL){e.count++;s.seasonEvent=e;}}
function claimSeason(s,now=Date.now()){if(s.seasonEvent&&s.seasonEvent.cycle>worldAt(now).cycle)return false;const e=eventFor(s,now);if(e.claimed||e.count<SEASON_GOAL||!Number.isSafeInteger(s.coins+SEASON_REWARD)||!Number.isSafeInteger(e.points+SEASON_POINTS))return false;e.claimed=true;e.points+=SEASON_POINTS;s.seasonEvent=e;s.coins+=SEASON_REWARD;return true;}
let seasonalFilter=false;
function syncSeasonSeeds(now=Date.now()){const suitable=SEASONS[worldAt(now).season].crops;for(const b of $('seeds').children){const yes=suitable.includes(b.dataset.seed);b.hidden=seasonalFilter&&!yes;b.classList.toggle('in-season',yes);}}
let lastWorldKey='';
function syncWorld(now=Date.now()){const w=worldAt(now),season=SEASONS[w.season],weather=WEATHERS[w.weather],key=[w.cycle,w.hour,w.weather].join(':');if(key!==lastWorldKey){lastWorldKey=key;syncSeasonSeeds(now);$('worldClock').textContent=`${season.icon} ${season.name} · ngày ${w.day%SEASON_DAYS+1}/4 · ${String(w.hour).padStart(2,'0')}:00 · ${weather.icon} ${weather.name}`;$('farm').dataset.season=w.season;$('farm').dataset.night=String(w.night);$('farm').dataset.weather=w.weather;if(typeof SeasonalArt!=='undefined'){SeasonalArt.ui($('worldClock'),w);$('worldClock').textContent+=' · '+SeasonalArt.lights[SeasonalArt.phase(w.hour)][4]+(SeasonalArt.precipitation(w)==='snow'?' · Tuyết (minh họa)':'');}requestDraw();}if(!$('seasonPanel').open)return;const forecast=WEATHERS[worldAt(nextWeatherAt(now)).weather];const mins=Math.ceil(Math.max(0,seasonEndsAt(now)-now)/60000);const label=`Thời tiết kế tiếp: ${forecast.icon} ${forecast.name} · Đổi mùa sau ${mins} phút`;if($('worldForecast').textContent!==label)$('worldForecast').textContent=label;const e=eventFor(state,now);$('seasonCrops').textContent=season.crops.map(k=>CROPS[k].name).join(', ');$('seasonProgress').value=e.count;$('seasonStatus').textContent=`Thu hoạch đúng mùa: ${e.count}/${SEASON_GOAL} · Điểm mùa tích lũy: ${e.points}`;$('seasonClaim').disabled=saveBlocked||state.seasonEvent?.cycle>w.cycle||e.claimed||e.count<SEASON_GOAL;$('seasonClaim').textContent=e.claimed?'Đã nhận thưởng mùa này':'Nhận '+money(SEASON_REWARD)+' + '+SEASON_POINTS+' điểm';}
function initSeasons(){$('seasonFilter').onclick=()=>{seasonalFilter=!seasonalFilter;$('seasonFilter').setAttribute('aria-pressed',String(seasonalFilter));$('seasonFilter').textContent=seasonalFilter?'✓ Chỉ giống hợp mùa':'🌱 Chỉ xem giống hợp mùa';syncSeasonSeeds();};$('seasonPanel').addEventListener('toggle',()=>syncWorld());$('seasonClaim').onclick=()=>{if(!saveBlocked&&claimSeason(state)){update();$('message').textContent='Đã nhận thưởng mùa!';}};syncWorld();}
// Decorative screen-space overlay; no animation loop, never intercepts gestures.
function drawSeasonOverlay(renderer,now){const w=worldAt(now),c=renderer.ctx;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.045;c.fillStyle=SEASONS[w.season].tint;c.fillRect(0,0,760,460);if(w.season===3||w.season===1){c.globalAlpha=.05;c.fillStyle=w.season===3?'#edf7ff':'#fff1a5';c.fillRect(0,0,760,460);}if(w.night){c.globalAlpha=.23;c.fillStyle='#172c59';c.fillRect(0,0,760,460);}if(w.weather===1){c.globalAlpha=.10;c.fillStyle='#72879c';c.fillRect(0,0,760,460);}if(w.weather===2){c.globalAlpha=.19;c.strokeStyle='#d9edff';c.lineWidth=1.5;c.beginPath();for(let i=0;i<30;i++){const x=(i*137+41)%760,y=(i*79+23)%460;c.moveTo(x,y);c.lineTo(x-5,y+12);}c.stroke();}c.restore();}

SEASONS[0].crops.push("gerbera","peony","goldOrchid");SEASONS[1].crops.push("lime","cantaloupe","stripedTomato");SEASONS[2].crops.push("heritagePomegranate");

SEASONS[0].crops.push("zinnia","purpleBasil","heritagePeach");SEASONS[1].crops.push("avocado","soursop","blackLily");SEASONS[2].crops.push("cosmos");
