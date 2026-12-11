const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
vm.runInThisContext(['model.js','shop.js','garden.js','facilities.js','seasons.js',
  'infrastructure-ui.js','world-map.js'].map(name=>fs.readFileSync(name,'utf8')).join('\n'));

const now=500*WORLD_DAY;
const ids=Array.from({length:25},(_,i)=>i);
function farm(xp=4900,tier=0){
  const s=fresh();s.xp=xp;s.coins=150000000;
  for(let i=0;i<tier;i++)assert(upgradeTech(s));
  return s;
}
assert.equal(fieldPlantLimit(farm(399)),0);
assert.equal(fieldPlantLimit(farm(400)),3);
for(const [tier,cap] of [[1,5],[2,10],[3,25],[4,25]])assert.equal(fieldPlantLimit(farm(4900,tier)),cap);

for(let n=1;n<=25;n++){
  const s=farm(4900,3),chosen=ids.slice(0,n);
  s.supplies={carrot:2};
  const prior=s.coins,cost=Math.max(0,n-2)*CROPS.carrot.cost;
  const snapshot=JSON.stringify(s);
  const quote=plantBatchQuote(s,'carrot',chosen,fieldPlantLimit(s));
  assert.equal(quote.cost,cost);
  assert.equal(JSON.stringify(s),snapshot);
  assert.equal(executePlantBatch(s,'carrot',chosen,fieldPlantLimit(s),now),n);
  assert.equal(s.tiles.filter(Boolean).length,n);
  assert.equal(s.coins,prior-cost);
  assert.equal(stock(s,'carrot'),Math.max(0,2-n));
  assert.equal(s.technology.counts.plant,n);
  const committed=JSON.stringify(s);
  assert.equal(executePlantBatch(s,'carrot',chosen,fieldPlantLimit(s),now),0);
  assert.equal(JSON.stringify(s),committed);
}
function rejected(s,k,chosen,expected){
  const limit=fieldPlantLimit(s),prior=JSON.stringify(s);
  assert.match(plantBatchQuote(s,k,chosen,limit).issue,expected);
  assert.equal(executePlantBatch(s,k,chosen,limit,now),0);
  assert.equal(JSON.stringify(s),prior);
}
const basic=farm(400);
rejected(basic,'carrot',ids.slice(0,4),/3 ô/);
basic.coins=CROPS.carrot.cost;
rejected(basic,'carrot',[0,1],/Không đủ tiền/);
basic.supplies={carrot:1};
assert.equal(executePlantBatch(basic,'carrot',[0,1,1],3,now),2);
assert.equal(basic.coins,0);
rejected(basic,'carrot',[0,2],/đã có cây/);

const special=farm(4900,3);
special.exploration={highland:true};
special.supplies={snowBloom:25};
rejected(special,'snowBloom',[0],/sinh cảnh/);
special.discovered=['heritageRice'];
rejected(special,'heritageRice',[0],/Thiếu hạt/);

const whole=farm(4900,4);
whole.tiles=Array(100).fill(null);
assert.equal(techExecute(whole,'plant','carrot',-1,false,now),100);
assert.equal(whole.technology.counts.plant,100);
console.log('PASS all 25 sizes, four tiers, quotes, no duplicate or partial spend, special habitats, 100-plot machinery');
