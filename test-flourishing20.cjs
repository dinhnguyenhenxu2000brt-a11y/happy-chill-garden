const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const app=fs.readFileSync('app.js','utf8');
const modules=[
 'model.js','missions.js','shop.js','land.js','facilities.js','extras.js','garden.js','production.js',
 'seasons.js','season-plus.js','season-finish.js','world-map.js','village.js','home-model.js','character-model.js',
 'botanical-art.js'
];
vm.runInThisContext(modules.map(file=>fs.readFileSync(file,'utf8')).join('\n')+'\n'+
 app.slice(app.indexOf('function validState'),app.indexOf('try{const raw=localStorage')));

const keys=Object.keys(FLOURISHING_CROPS);
assert.equal(keys.length,28);
assert.equal(Object.keys(CROPS).length,156);
assert.equal(new Set(Object.values(CROPS).map(crop=>crop.name)).size,156);
const counts={food:0,flower:0,rare:0,ultra:0,heritage:0};
const s=fresh(true);
s.xp=4900;
s.coins=100000000;
assert(explore(s,'highland'));
assert(buyField(s)&&buyField(s)&&buyField(s));
const cycle=WORLD_DAY*400;
for(const key of keys){
 const crop=CROPS[key];
 const rank=rarity(key);
 counts[rank==='common'?crop.category:rank]++;
 assert(crop.price>=crop.cost&&crop.seconds>0&&crop.level>1);
 assert(crop.preferredSoils.every(id=>Object.hasOwn(SOIL_BY_ID,id)));
 assert(BotanicalArt.profile(key).form);
 assert.equal(SEASONS.filter(season=>season.crops.includes(key)).length,1);
 let now=cycle+crop.season*SEASON_DAYS*WORLD_DAY;
 while(worldAt(now).weather===2)now+=WEATHER_SLOT;
 const before=s.coins;
 if(localCrop(key)){
  assert(!buyGoods(s,key,1));
  if(!s.exploration[crop.region])assert(explore(s,crop.region));
  assert(!buyLocalSeed(s,'farm',key,1));
  const quoted=s.coins;
  assert(buyLocalSeed(s,crop.region,key,1));
  assert.equal(s.coins,quoted-crop.cost);
 }else{
  assert(buyGoods(s,key,1));
  assert.equal(s.coins,before-crop.cost);
 }
 const index=crop.ultra?90:0;
 if(crop.ultra)assert(!plantingAllowed(s,key,0));
 act(s,index,'plant',key,now);
 assert.equal(s.tiles[index].kind,key);
 assert.equal(stock(s,key),0);
 assert.equal(decodeSave(JSON.stringify(s)).tiles[index].kind,key);
 act(s,index,'water',key,now+1);
 assert(s.tiles[index].watered);
 act(s,index,'harvest',key,now+crop.seconds*1000);
 assert(s.inventory[key]>=1);
 assert(sellCrop(s,key,1));
 assert(claimCollection(s,key)&&!claimCollection(s,key));
}
assert.deepEqual(counts,{food:12,flower:8,rare:5,ultra:2,heritage:1});
const legacy=structuredClone(s);
for(const key of keys)delete legacy.inventory[key];
assert(explore(legacy,'woodhill'));
legacy.collection=[];
legacy.discovered=legacy.discovered.filter(key=>key!=='heritageSapodilla');
const loaded=decodeSave(JSON.stringify(legacy));
assert(loaded.discovered.includes('heritageSapodilla'));
for(const key of keys)assert.equal(loaded.inventory[key],0,key);
for(const [key,value] of Object.entries(legacy.inventory))assert.equal(loaded.inventory[key],value,key);
for(const key of ['coins','xp','tiles','claimed','badges'])assert.deepEqual(loaded[key],legacy[key]);
assert.deepEqual(decodeSave(JSON.stringify(loaded)),loaded);
console.log('PASS 28 crops: quotas, schema, purchases, climate, four seasons, growth, sale, collection and legacy saves');
