const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

vm.runInThisContext([
 'model', 'shop', 'land', 'extras', 'garden', 'facilities', 'seasons',
 'infrastructure-ui', 'world-map', 'home-model', 'production', 'missions', 'crop-economy'
].map(name => fs.readFileSync(__dirname + '/' + name + '.js', 'utf8')).join('\n'));

function plot(key, improved) {
 const crop = CROPS[key], s = fresh();
 const index = crop.habitat?.climate === 'alpine' ? 75 : 0;
 if (index) s.tiles.push(...Array(75).fill(null));
 s.xp = 4900;
 s.coins = 1000000000;
 s.exploration = {[crop.region]: true, highland: true};
 s.discovered = [key];
 const soil = crop.habitat?.soil || (improved ? crop.preferredSoils[0] :
  SOIL_TYPES.find(d => d.soil !== 'saline' && !crop.preferredSoils.includes(d.soil))?.soil);
 if (soil) soilConfigWrite(s).fields[Math.floor(index/25)] = soil;
 return [s,index];
}

function simulate(key, mode) {
 const crop = CROPS[key];
 const matching = mode === 'improved';
 const [s,index] = plot(key, matching);
 const field = Math.floor(index/25);
 let now = WORLD_DAY * 500;
 if (matching) {
  s.facilities = Array(field+1).fill(null);
  s.facilities[field] = {greenhouse:true, irrigation:true};
 }
 if (mode === 'fertilized') assert(buyGoods(s,'fertilizer',5));
 const boughtFertilizer = stock(s,'fertilizer');
 const initial = s.coins;
 if (localCrop(key)) {
  assert((crop.heritage ? buyHeritage : buyUltra)(s,crop.region,1));
 }
 const xp = s.xp, start = now;
 const planting = act(s,index,'plant',key,now);
 assert(s.tiles[index], key+' '+mode+' '+planting+' '+soilAt(s,index).soil);
 let harvests = 0;
 while (s.tiles[index]) {
  if (mode === 'fertilized') fertilize(s,index,now);
  now = Math.max(now, Math.ceil(s.tiles[index].start + crop.seconds*1000));
  act(s,index,'harvest',key,now);
  assert(++harvests <= (crop.regrow || 1), key);
 }
 const yieldUnits = s.inventory[key], bonus = s.coins - initial + crop.cost;
 const care = (boughtFertilizer-stock(s,'fertilizer')) * GOODS.fertilizer.cost;
 assert(sellCrop(s,key,yieldUnits));
 assert(!sellCrop(s,key,yieldUnits));
 return {seconds:(now-start)/1000, harvests, yieldUnits, xp:s.xp-xp,
  cost:crop.cost+care, bonus, profit:s.coins-initial-care};
}

const audit = Object.entries(CROPS).map(([key,crop]) => {
 for (const value of [crop.cost,crop.price,crop.seconds,crop.regrow || 1,crop.level || 1])
  assert(Number.isSafeInteger(value) && value>0,key);
 assert(CROP_CATEGORIES[crop.category],key);
 const baseline = cropEconomics(key), actual = simulate(key,'baseline');
 const fertilized = simulate(key,'fertilized'), improved = simulate(key,'improved');
 assert.equal(actual.harvests, baseline.harvests,key);
 assert.equal(actual.xp, 10*baseline.harvests,key);
 assert.equal(actual.profit, baseline.profit+actual.bonus,key);
 assert.equal(fertilized.profit,cropEconomics(key,true).profit+fertilized.bonus,key);
 return {key,name:crop.name,rarity:rarity(key),category:crop.category,
  level:crop.level||1,seed:crop.cost,unitPrice:crop.price,profitPerMinute:baseline.profit*60/baseline.seconds,
  baseline,actual,fertilized,improved};
});

const milestones = Array.from({length:50},(_,i) => {
 const level = i+1;
 const available = audit.filter(c => c.level<=level && !localCrop(c.key));
 const best = available.reduce((a,b)=>a.profitPerMinute>b.profitPerMinute?a:b);
 return {level,xp:i*100,harvests:i*10,crops:available.length,
  crop:best.key,profitPerMinute:best.profitPerMinute,
  cropProfitAtTenHarvests:10*best.baseline.profit/best.baseline.harvests};
});

const firstFarm = fresh(), startCoins = firstFarm.coins;
assert(buyGoods(firstFarm,'carrot',5));
const now = WORLD_DAY*500;
assert.equal(executeFarmBatch(firstFarm,'plant','carrot',[0,0,1,2,3,4],5,now),5);
assert.equal(executeFarmBatch(firstFarm,'plant','carrot',[0,1,2,3,4],5,now),0);
assert.equal(executeFarmBatch(firstFarm,'harvest','carrot',[0,1,2,3,4],5,now+100000),5);
assert(firstFarm.inventory.carrot>=5);
assert(sellCrop(firstFarm,'carrot',firstFarm.inventory.carrot));
assert(firstFarm.coins>startCoins);
assert(claimMission(firstFarm,'first'));
assert(!claimMission(firstFarm,'first'));
assert(!buyField(firstFarm));

const funds = fresh();
funds.coins=0;
assert(!buyGoods(funds,'carrot',1));
assert.equal(executeFarmBatch(funds,'plant','carrot',[0],5,now),0);
assert(recover(funds));
assert.equal(executeFarmBatch(funds,'plant','carrot',[0],5,now),1);
assert.equal(funds.coins,0);

const s = fresh();
s.xp=4900;s.coins=10000000;
assert(upgradeTool(s));
assert(upgradeTool(s));
assert(!upgradeTool(s));
assert(buyField(s));
assert(buyFacility(s,0,'greenhouse'));
const before = s.coins;
assert(!buyFacility(s,0,'greenhouse'));
assert.equal(s.coins,before);
assert(gardenBuy(s,'buildUp',0,'greenhouse'));
assert(!gardenBuy(s,'buildUp',0,'greenhouse'));
const badge = BADGES.find(b=>b.test(s));
assert(claimBadge(s,badge.id));
assert(!claimBadge(s,badge.id));

const cap = fresh();
cap.tiles[0]={kind:'carrot',start:0,watered:false};
cap.tiles[1]={kind:'tomato',start:0,watered:false};
soilConfigWrite(cap).yield={carrot:3,tomato:3};
soilConfigWrite(cap).plots={0:CROPS.carrot.preferredSoils[0],1:CROPS.tomato.preferredSoils[0]};
soilConfigWrite(cap).extra=Number.MAX_SAFE_INTEGER-1;
cap.inventory.tomato=Number.MAX_SAFE_INTEGER-1;
assert.equal(executeFarmBatch(cap,'harvest','carrot',[0,1],25,now),2);
assert.equal(cap.inventory.tomato,Number.MAX_SAFE_INTEGER);

if (process.argv.includes('--json')) {
 console.log(JSON.stringify({audit,milestones,costs:{LAND,TOOL_UPGRADES,TECH_TIERS,SOIL_REBUILD_COST,
  FACILITIES,BUILD_UP,FACTORIES,home:HomeCore.upgrades}},null,2));
} else {
 console.log(`PASS ${audit.length} crops, ${milestones.length} level checkpoints and transactions`);
}
