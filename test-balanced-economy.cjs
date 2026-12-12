const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const app=fs.readFileSync('app.js','utf8');
const modules=['model.js','missions.js','shop.js','land.js','facilities.js','extras.js','garden.js',
 'production.js','seasons.js','season-plus.js','season-finish.js','world-map.js','village.js','home-model.js','character-model.js'];
vm.runInThisContext(modules.map(file=>fs.readFileSync(file,'utf8')).join('\n')+'\n'+
 app.slice(app.indexOf('function validState'),app.indexOf('try{const raw=localStorage')));

const histogram=Array(5).fill(0);
for(let draw=0;draw<100;draw++)histogram[harvestQuantity(draw)-1]++;
assert.deepEqual(histogram,[45,30,20,4,1]);
assert.equal(meanCropYield,1.86);
const now=WORLD_DAY*400;
assert.equal(marketCropOffer('carrot',now).percent,75);
assert.equal(marketCropOffer('corn',now).percent,95);
assert.equal(marketCropOffer('carrot',now+WORLD_DAY).percent,100);
assert.equal(cropPriceOffer('carrot',999).percent,120);
assert.deepEqual(cropPriceOffer('carrot',120,{seasonal:75,festival:150,auction:250}),{
 base:CROPS.carrot.price,unit:2*CROPS.carrot.price,percent:200,mode:'auction'
});
assert.equal(cropPriceOffer('carrot',100,{seasonal:70,festival:120}).percent,120);
assert.equal(fairOffers(now+WORLD_DAY).length,0);
assert(fairOffers(now).every(order=>order.pricePercent===150&&order.reward===Object.entries(order.items)
 .reduce((sum,[k,q])=>sum+q*Math.floor(CROPS[k].price*1.5),0)));

const s=fresh(true);
s.coins=CROPS.carrot.cost;
for(let i=0;i<12;i++){
 const at=now+i*30000;
 act(s,0,'plant','carrot',at);
 assert(s.tiles[0]?.harvestSeed!==undefined);
 const recovered=decodeSave(JSON.stringify(s)),units=harvestUnits(s,0);
 assert.equal(harvestUnits(recovered,0),units);
 act(s,0,'water','carrot',at+1);
 assert.equal(harvestUnits(s,0),units);
 // A worst-case one-unit sale still funds the next seed.
 assert(marketCropOffer('carrot',now).unit>=CROPS.carrot.cost);
 act(s,0,'harvest','carrot',at+20000);
 assert.equal(s.inventory.carrot,units);
 act(s,0,'harvest','carrot',at+20000);
 assert.equal(s.inventory.carrot,units);
 assert(sellCrop(s,'carrot',units,now));
 assert(!sellCrop(s,'carrot',units,now));
}
s.xp=2000;
s.coins=10000000;
act(s,0,'plant','apple',now);
const seed=s.tiles[0].harvestSeed;
act(s,0,'harvest','apple',now+300000);
assert.equal(s.tiles[0].remaining,2);
assert.equal(s.tiles[0].harvestSeed,seed);
assert.equal(harvestUnits(s,0),harvestUnits(decodeSave(JSON.stringify(s)),0));
act(s,1,'plant','bonsai',now);
assert.equal(harvestUnits(s,1),1);
const legacy=JSON.parse(JSON.stringify(s));
delete legacy.tiles[0].harvestSeed;
const restored=decodeSave(JSON.stringify(legacy));
assert.deepEqual(restored,legacy);
assert.equal(harvestUnits(restored,0),harvestUnits(legacy,0));
const price=cropSaleQuote(s,new Map([['apple',s.inventory.apple]]),now);
assert.equal(price,s.inventory.apple*marketCropOffer('apple',now).unit);
const snapshot=JSON.stringify(s);
assert(!sellCrops(s,new Map([['apple',s.inventory.apple+1]]),now));
assert.equal(JSON.stringify(s),snapshot);
const ready=now+1000000;
const appleCount=s.inventory.apple,bonsaiCount=s.inventory.bonsai;
const expectedApples=harvestUnits(s,0);
assert.equal(executeFarmBatch(s,'harvest','apple',[0,1,1],30,ready),2);
assert.equal(s.inventory.apple,appleCount+expectedApples);
assert.equal(s.inventory.bonsai,bonsaiCount+1);
s.inventory.carrot=Number.MAX_SAFE_INTEGER;
assert.equal(cropSaleQuote(s,new Map([['carrot',s.inventory.carrot]]),now),null);
assert.equal(Object.keys(CROPS).length,156);
assert(Object.values(CROPS).every(c=>c.price*(c.regrow||1)>=c.cost));
console.log('PASS distribution, saved harvests, cultivation floor, market caps, orders, atomic inventory and legacy saves');
