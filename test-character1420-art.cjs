const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(['character-model.js','character-ui.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'));
const c=CharacterCore.initial(),before=JSON.stringify(c),images=new Set();
for(const skin of CharacterCore.skins.keys())for(const hair of CharacterCore.hairs.keys())for(const style of CharacterCore.styles)for(const outfit of Object.keys(CharacterCore.items).filter(k=>CharacterCore.items[k].slot==='outfit'))for(const accessory of Object.keys(CharacterCore.items).filter(k=>CharacterCore.items[k].slot==='accessory')){const svg=avatarSVG({...c,skin,hair,style,outfit,accessory});assert(svg.startsWith('<svg'));assert(!svg.includes('undefined'));images.add(svg);}
assert.equal(images.size,8640);assert.equal(JSON.stringify(c),before);assert.equal(new Set([0,1,2].map(CharacterArt.npc)).size,3);for(const k of Object.keys(CharacterCore.items))assert(CharacterArt.item(k).startsWith('<svg'));
console.log('PASS 8640 distinct avatar combinations, all item previews, three NPC portraits, no state mutations');
