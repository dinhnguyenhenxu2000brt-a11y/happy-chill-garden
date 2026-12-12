const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
for(const file of ['model','missions','shop','land','garden','facilities','seasons','world-map','season-plus'])
 vm.runInThisContext(fs.readFileSync(file+'.js','utf8'),{filename:file+'.js'});

const freshSave=fresh(true);
assert(landLayoutValid(freshSave));
assert.equal(freshSave.tiles.filter((_,i)=>plotLive(freshSave,i)).length,6);
assert.equal(restorePlot(freshSave,6),false);
freshSave.xp=500;freshSave.coins=34999;
assert.equal(restorePlot(freshSave,6),false);
assert.equal(freshSave.coins,34999);
freshSave.coins=15000000;
assert(restorePlot(freshSave,6));
assert.equal(restorePlot(freshSave,6),false);
assert.equal(restorationQuote(freshSave,12).eligible,false);
assert.equal(fieldRebuildCost(freshSave,0,'red'),null);
assert.equal(soilChangeCost(freshSave,8,'clay'),null);
freshSave.xp=3400;freshSave.exploration={highland:true};
for(let f=1;f<4;f++)assert(buyField(freshSave));
assert.equal(freshSave.tiles.length,120);
for(const [level,first] of [[6,6],[11,12],[16,18],[21,24]]){
 for(let row=0;row<4;row++){
  const checkpoint=fresh(true);
  checkpoint.tiles=Array(120).fill(null);
  checkpoint.xp=(level-1)*100-1;
  const index=row*30+first;
  assert.equal(restorationQuote(checkpoint,index).eligible,false);
  checkpoint.xp++;
  assert.equal(restorationQuote(checkpoint,index).eligible,true);
  assert(!plotLive(checkpoint,index));
 }
}
const ids=freshSave.tiles.map((_,i)=>plotId(i));
assert.equal(new Set(ids).size,120);
assert.equal(freshSave.tiles.filter((_,i)=>plotLive(freshSave,i)).length,25);
for(let i=0;i<120;i++)if(!plotLive(freshSave,i))assert(restorePlot(freshSave,i));
assert.equal(fieldRebuildCost(freshSave,0,'red'),SOIL_REBUILD_COST.red);
assert(landLayoutValid(freshSave));
assert(farmProgressValid(freshSave));

const old=fresh();
old.xp=2300;old.coins=987654;old.tiles=Array(100).fill(null);
old.tiles[76]={kind:'carrot',start:123456,watered:true,wetAt:123500,fertilized:true};
old.inventory.carrot=18;old.supplies={tomato:4};old.guide={step:'growing',plot:76};
soilWrite(old,76,{fertility:72,last:'root'});
soilConfigWrite(old).plots[51]='clay';
const previous=structuredClone(old);
migrateLand(old);
assert.deepEqual(old.tiles[91],previous.tiles[76]);assert.equal(plotId(91),76);
assert.equal(old.coins,previous.coins);assert.equal(old.xp,previous.xp);
assert.deepEqual(old.inventory,previous.inventory);assert.deepEqual(old.supplies,previous.supplies);
assert.equal(old.guide.plot,91);assert.equal(old.agriculture.plots[91].fertility,72);
assert.equal(old.agriculture.soilPlan.plots[61],'clay');
assert.equal(old.tiles.filter((_,i)=>plotLive(old,i)).length,100);
assert(!plotLive(old,29)); assert(soilPlanValid(old));assert(agricultureValid(old));assert(landLayoutValid(old));
const encoded=JSON.stringify(old);assert.equal(JSON.stringify(migrateLand(old)),encoded);

const planting=fresh(true);
const now=WORLD_DAY*301;
assert.equal(executeFarmBatch(planting,'plant','carrot',[0,1,2,3,4,5,6],30,now),6);
assert.equal(planting.tiles[6],null);
assert.equal(planting.farmProgress.total.plant,6);
assert(claimFarmMission(planting,'d-plant',now));
assert(!claimFarmMission(planting,'d-plant',now));
assert(!claimFarmMission(planting,'d-plant',now-WORLD_DAY));
assert.equal(farmMissionView(planting,FARM_MISSIONS[0],now+WORLD_DAY).count,0);
assert(claimBadge(planting,'valley-sprout'));assert(!claimBadge(planting,'valley-sprout'));
assert(gardenValid(planting));assert(farmProgressValid(planting));
console.log('PASS model: 4×30, prices and gates, stable IDs, old saves, batch, periods and reward guards');
