const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(fs.readFileSync('industrial-art.js','utf8'));
for(const k of ['mill','kitchen','beverage','bakery','floral','craft','seed','crop','tank','greenhouse','irrigation','tech']){
 const max=['greenhouse','tech'].includes(k)?4:3;
 const set=new Set();for(let i=0;i<=max;i++){const svg=IndustrialArt.render(k,i);assert(svg.startsWith('<svg'));assert(!/undefined|NaN/.test(svg));set.add(svg);}assert.equal(set.size,max+1,k);
}
assert.equal(IndustrialArt.render('unknown',1),'');const recipe={seconds:100},j={end:80000,qty:1};assert.equal(IndustrialArt.completion(j,recipe,2,0),0);assert.equal(IndustrialArt.completion(j,recipe,2,40000),.5);assert.equal(IndustrialArt.completion(j,recipe,2,90000),1);assert.equal(IndustrialArt.completion(j,recipe,2,-1000),0);
console.log('PASS 12 illustration families, distinct tiers and job progress bounds');
