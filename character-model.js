// Portable local character core: no DOM, storage, timer or farm renderer dependencies.
const CharacterCore=(()=>{
 const items=Object.freeze({shirt:{name:'Áo nông dân',slot:'outfit',color:'#648e75',level:1,cost:0},denim:{name:'Yếm xanh',slot:'outfit',color:'#517c9b',level:3,cost:85000},rose:{name:'Áo hồng',slot:'outfit',color:'#c77d8b',level:5,cost:110000},forest:{name:'Áo rừng',slot:'outfit',color:'#516e40',level:8,cost:150000},linen:{name:'Áo vải kem',slot:'outfit',color:'#dac7a0',level:10,cost:180000},none:{name:'Không phụ kiện',slot:'accessory',level:1,cost:0},hat:{name:'Mũ rơm',slot:'accessory',level:2,cost:45000},scarf:{name:'Khăn quàng',slot:'accessory',level:4,cost:65000},glasses:{name:'Kính tròn',slot:'accessory',level:6,cost:90000},flower:{name:'Hoa cài tóc',slot:'accessory',level:9,cost:120000},spring:{name:'Áo hoa xuân',slot:'outfit',color:'#d48ca8',level:11,cost:210000,theme:'season',season:0},summer:{name:'Áo biển hè',slot:'outfit',color:'#5da9b0',level:12,cost:230000,theme:'season',season:1},autumn:{name:'Áo thu lá vàng',slot:'outfit',color:'#ba7748',level:13,cost:250000,theme:'season',season:2},winter:{name:'Áo khoác đông',slot:'outfit',color:'#8d9ec4',level:14,cost:280000,theme:'season',season:3},festival:{name:'Áo lễ hội',slot:'outfit',color:'#963d58',level:16,cost:420000,theme:'festival'},beret:{name:'Mũ beret',slot:'accessory',level:11,cost:140000},bow:{name:'Nơ cổ',slot:'accessory',level:12,cost:155000},earrings:{name:'Khuyên tai',slot:'accessory',level:14,cost:190000},crown:{name:'Vương miện lễ hội',slot:'accessory',level:16,cost:300000,theme:'festival'}});
 const skins=['#f3c9a6','#d9a077','#ad7652','#805039'],hairs=['#392b27','#865637','#c49954','#272c39'],styles=['short','long','bun','bob','ponytail','curly'];
 const initial=()=>({version:1,name:'Nông dân',skin:0,hair:0,style:'short',owned:['shirt','none'],outfit:'shirt',accessory:'none'});
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),level=s=>1+Math.floor(s.xp/100),get=s=>s.character??initial();
 const nameOK=n=>typeof n==='string'&&n.trim()===n&&n.length>=1&&n.length<=24&&!/[\u0000-\u001f\u007f]/.test(n);
 function valid(s){const c=s.character;if(c===undefined)return true;return !!c&&c.version===1&&nameOK(c.name)&&Number.isInteger(c.skin)&&c.skin>=0&&c.skin<skins.length&&Number.isInteger(c.hair)&&c.hair>=0&&c.hair<hairs.length&&styles.includes(c.style)&&Array.isArray(c.owned)&&new Set(c.owned).size===c.owned.length&&c.owned.includes('shirt')&&c.owned.includes('none')&&c.owned.every(k=>has(items,k)&&level(s)>=items[k].level)&&['outfit','accessory'].every(slot=>c.owned.includes(c[slot])&&items[c[slot]]?.slot===slot);}
 const appearanceKeys=['name','skin','hair','style'];
 function appearance(c){return Object.fromEntries(appearanceKeys.map(k=>[k,c[k]]));}
 function edit(s,patch){
  if(!patch||typeof patch!=='object'||Object.keys(patch).some(k=>!appearanceKeys.includes(k)))return false;
  const old=get(s),c={...old,...patch};
  if(!appearanceKeys.some(k=>c[k]!==old[k])||!valid({...s,character:c}))return false;
  s.character=c;return true;
 }
 function quote(s,k){
  if(!has(items,k))return null;
  const item=items[k],c=get(s);
  return {...item,owned:c.owned.includes(k),active:c[item.slot]===k,unlocked:Number.isSafeInteger(s.xp)&&level(s)>=item.level,
   affordable:Number.isSafeInteger(s.coins)&&s.coins>=item.cost};
 }
 function buy(s,k){
  const offer=quote(s,k);
  if(!offer||offer.owned||!offer.unlocked||!offer.affordable)return false;
  const c=get(s);s.character={...c,owned:[...c.owned,k]};s.coins-=offer.cost;return true;
 }
 function equip(s,k){
  const offer=quote(s,k);
  if(!offer?.owned||offer.active)return false;
  s.character={...get(s),[offer.slot]:k};return true;
 }
 function collection(c){const keys=Object.keys(items).filter(k=>k!=='none');return {owned:keys.filter(k=>c.owned.includes(k)).length,total:keys.length,seasonal:keys.filter(k=>items[k].theme==='season'&&c.owned.includes(k)).length,festival:keys.filter(k=>items[k].theme==='festival'&&c.owned.includes(k)).length};}
 return Object.freeze({items,skins,hairs,styles,initial,get,valid,appearance,edit,quote,buy,equip,collection});
})();
