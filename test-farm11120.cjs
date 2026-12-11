const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(['model.js','shop.js','garden.js','facilities.js','seasons.js','infrastructure-ui.js','world-map.js']
 .map(name=>fs.readFileSync(name,'utf8')).join('\n'));
let now=WORLD_DAY*500;
while(worldAt(now).weather===2)now+=WEATHER_SLOT;
const all=Array.from({length:25},(_,i)=>i);
function farm(){
 const s=fresh();s.xp=4900;s.coins=100000000;
 for(let i=0;i<3;i++)assert(upgradeTech(s));
 return s;
}
for(let n=1;n<=25;n++){
 const s=farm(),ids=all.slice(0,n);
 s.supplies={carrot:n,fertilizer:n};
 const plan=farmBatchQuote(s,'plant','carrot',ids,fieldBatchLimit(s,'plant'),now);
 assert.equal(plan.cost,0);assert.equal(plan.seeds,n);
 assert.equal(executeFarmBatch(s,'plant','carrot',ids,25,now),n);
 assert.equal(executeFarmBatch(s,'plant','carrot',ids,25,now),0);
 assert.equal(executeFarmBatch(s,'water','carrot',ids,25,now),n);
 assert.equal(executeFarmBatch(s,'water','carrot',ids,25,now),0);
 assert.equal(executeFarmBatch(s,'fertilize','carrot',ids,25,now),n);
 assert.equal(stock(s,'fertilizer'),0);
 assert.equal(executeFarmBatch(s,'harvest','carrot',ids,25,now),0);
 const xp=s.xp;
 assert.equal(executeFarmBatch(s,'harvest','carrot',ids,25,now+90000),n);
 assert.equal(s.inventory.carrot,n);assert.equal(s.xp,xp+n*10);
 assert.equal(executeFarmBatch(s,'harvest','carrot',ids,25,now+90000),0);
 const cash=s.coins;
 assert.equal(executeFarmBatch(s,'compost','carrot',ids,25,now),n);
 assert.equal(s.coins,cash-n*20000);
}
const blocked=farm();
executeFarmBatch(blocked,'plant','carrot',[0,1],25,now);
const pre=JSON.stringify(blocked);
assert.equal(executeFarmBatch(blocked,'fertilize','carrot',[0,1],25,now),0);
assert.equal(JSON.stringify(blocked),pre);
const partial=farmBatchQuote(blocked,'plant','carrot',[0,2,2],25,now);
assert.deepEqual(partial.ids,[2]);assert.equal(partial.skipped.length,1);
assert.equal(executeFarmBatch(blocked,'plant','carrot',[0,2,2],25,now),1);
blocked.tiles[0].start=now-100000;
blocked.tiles[1].start=now-100000;
blocked.inventory.carrot=Number.MAX_SAFE_INTEGER-1;
const full=JSON.stringify(blocked);
assert.equal(executeFarmBatch(blocked,'harvest','carrot',[0,1],25,now),0);
assert.equal(JSON.stringify(blocked),full);

const orchard=farm();
act(orchard,0,'plant','apple',now);
for(const expected of [2,1,0]){
 orchard.tiles[0].start=now-CROPS.apple.seconds*1000;
 assert.equal(executeFarmBatch(orchard,'harvest','apple',[0],25,now),1);
 assert.equal(orchard.tiles[0]?.remaining||0,expected);
 assert.equal(executeFarmBatch(orchard,'harvest','apple',[0],25,now),0);
}
assert.equal(orchard.inventory.apple,3);
const machine=farm();
machine.tiles=Array(100).fill(null);
assert(upgradeTech(machine));
assert.equal(techExecute(machine,'plant','carrot',-1,false,now),100);
assert.equal(techExecute(machine,'water','carrot',-1,false,now),100);
machine.tiles.forEach(tile=>{tile.start=now-100000;});
const bonus=Math.floor(machine.tiles.reduce((n,_,i)=>n+Number(soilFit(machine,'carrot',i)),0)/4);
assert.equal(techExecute(machine,'harvest','carrot',-1,false,now),100);
assert.equal(machine.inventory.carrot,100+bonus);
console.log('PASS five actions at sizes 1–25, skips, blocking resources and overflow, regrowth, and 100 plots');
