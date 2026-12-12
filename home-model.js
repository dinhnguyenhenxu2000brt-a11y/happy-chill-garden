// Portable offline HomeCore v2: no DOM, storage, timers or farm renderer.
const HomeCore=(()=>{
 const items=Object.freeze({bed:{name:'Giường gỗ',cost:90000,room:'inside',level:1},table:{name:'Bàn gỗ',cost:65000,room:'inside',level:1},chair:{name:'Ghế tựa',cost:35000,room:'inside',level:1},plant:{name:'Chậu cây',cost:45000,room:'inside',level:1},lamp:{name:'Đèn ấm',cost:70000,room:'inside',level:2},fence:{name:'Hàng rào',cost:30000,room:'yard',level:2},path:{name:'Lối đá',cost:25000,room:'yard',level:2},flowers:{name:'Bồn hoa',cost:55000,room:'yard',level:2},bench:{name:'Ghế sân',cost:85000,room:'yard',level:3},lantern:{name:'Đèn sân',cost:95000,room:'yard',level:3},sofa:{name:"Sofa",cost:140000,room:"inside",level:3},bookcase:{name:"Kệ sách",cost:115000,room:"inside",level:3},nightstand:{name:"Tủ đầu giường",cost:60000,room:"bedroom",level:3},doubleBed:{name:"Giường đôi",cost:180000,room:"bedroom",level:3},stove:{name:"Bếp nấu",cost:160000,room:"kitchen",level:3},counter:{name:"Tủ bếp",cost:110000,room:"kitchen",level:3},fountain:{name:"Đài phun nước",cost:260000,room:"yard",level:4},pergola:{name:"Giàn hoa",cost:220000,room:"terrace",level:4},lounge:{name:"Ghế thư giãn",cost:160000,room:"terrace",level:4},piano:{name:"Đàn piano",cost:650000,room:"hall",level:5},roseVase:{name:'Bình hoa hồng tự trồng',cost:0,room:'inside',level:1,crafted:true},sunflowerVase:{name:'Bình hướng dương',cost:0,room:'inside',level:1,crafted:true},lotusPot:{name:'Chậu sen',cost:0,room:'yard',level:2,crafted:true},succulentPot:{name:'Chậu sen đá',cost:0,room:'inside',level:1,crafted:true},statue:{name:"Tượng trang trí",cost:380000,room:"hall",level:5}});
 const upgrades=Object.freeze({1:{cost:0,player:10,name:'Phổ thông'},2:{cost:250000,player:20,name:'Nhà + Sân vườn'},3:{cost:650000,player:30,name:'Nhà nâng cao'},4:{cost:2500000,player:40,name:'Biệt thự'},5:{cost:6500000,player:50,name:'Biệt phủ'}});
 const rooms=Object.freeze({inside:{name:'Phòng khách',level:1,size:9,cols:3},yard:{name:'Sân vườn',level:2,size:9,cols:3},bedroom:{name:'Phòng ngủ',level:3,size:9,cols:3},kitchen:{name:'Nhà bếp',level:3,size:9,cols:3},terrace:{name:'Sân hiên',level:4,size:12,cols:3},hall:{name:'Đại sảnh',level:5,size:16,cols:4}});
 const themes=['wood','sage','cream','stone','walnut'],walls=['linen','mint','rose','slate'];
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),int=n=>Number.isSafeInteger(n)&&n>=0,record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const fresh=()=>({version:2,level:0,legacyLevel:0,theme:'wood',wall:'linen',stock:{},rotation:Object.fromEntries(Object.entries(rooms).map(([k,d])=>[k,Array(d.size).fill(0)])),...Object.fromEntries(Object.entries(rooms).map(([k,d])=>[k,Array(d.size).fill(null)]))});
 function legacyValid(s){const h=s.home;if(!h||h.version!==1||![1,2,3].includes(h.level)||!['wood','sage','cream'].includes(h.theme)||!record(h.stock)||h.level>1&&s.xp<({2:200,3:500}[h.level]))return false;const counts={};for(const room of ['inside','yard']){if(!Array.isArray(h[room])||h[room].length!==9||!h[room].every(k=>k===null||own(items,k)&&['bed','table','chair','plant','lamp','fence','path','flowers','bench','lantern'].includes(k)&&items[k].room===room&&items[k].level<=h.level))return false;for(const k of h[room])if(k!==null)counts[k]=(counts[k]||0)+1;}return Object.entries(h.stock).every(([k,n])=>['bed','table','chair','plant','lamp','fence','path','flowers','bench','lantern'].includes(k)&&int(n)&&n<=9&&items[k].level<=h.level&&(counts[k]||0)<=n)&&Object.entries(counts).every(([k,n])=>own(h.stock,k)&&h.stock[k]>=n);}
 function migrate(s){if(s.home?.version!==1)return;if(!legacyValid(s))throw Error('invalid legacy home');const old=s.home;s.home={...fresh(),level:old.level,legacyLevel:old.level,theme:old.theme,stock:{...old.stock},inside:[...old.inside],yard:[...old.yard]};}
 const get=s=>s.home??fresh();
 function normalizeName(value){
  if(typeof value!=='string')return '';
  return value.normalize('NFC').replace(/\s+/gu,' ').trim();
 }
 function nameValid(value){
  return typeof value==='string'&&value===normalizeName(value)&&value.length>0&&
   Array.from(value).length<=30&&!/[\p{Cc}\p{Cf}\p{Cs}]/u.test(value);
 }
 function rename(s,value){
  const name=normalizeName(value);
  if(!nameValid(name))return false;
  const home=get(s);
  home.name=name;
  s.home=home;
  return true;
 }
 const roomOpen=(h,r)=>own(rooms,r)&&h.level>=rooms[r].level;
 const itemFits=(k,r)=>own(items,k)&&(items[k].room===r||r==='bedroom'&&['bed','chair','plant','lamp'].includes(k)||r==='hall'&&['sofa','table','chair','plant','lamp','bookcase'].includes(k));
 function valid(s){if(s.home===undefined)return true;const h=s.home;if(h?.version===1)return legacyValid(s);if(!h||h.version!==2||(h.name!==undefined&&!nameValid(h.name))||!int(h.level)||h.level>5||!int(h.legacyLevel)||h.legacyLevel>3||h.legacyLevel>h.level||!themes.includes(h.theme)||!walls.includes(h.wall)||!record(h.stock)||!record(h.rotation))return false;if(h.legacyLevel>1&&s.xp<({2:200,3:500}[h.legacyLevel]))return false;if(h.level>h.legacyLevel&&s.xp<(upgrades[h.level].player-1)*100)return false;const counts={};for(const [r,d] of Object.entries(rooms)){if(!Array.isArray(h[r])||h[r].length!==d.size||!Array.isArray(h.rotation[r])||h.rotation[r].length!==d.size)return false;for(let i=0;i<d.size;i++){const k=h[r][i],a=h.rotation[r][i];if(![0,1,2,3].includes(a))return false;if(k===null){if(a!==0)return false;continue;}if(!roomOpen(h,r)||!itemFits(k,r)||items[k].level>h.level)return false;counts[k]=(counts[k]||0)+1;}}return Object.entries(h.stock).every(([k,n])=>own(items,k)&&int(n)&&n<=20&&items[k].level<=h.level&&(counts[k]||0)<=n)&&Object.entries(counts).every(([k,n])=>own(h.stock,k)&&h.stock[k]>=n);}
 function available(h,k){return (h.stock[k]||0)-Object.keys(rooms).reduce((n,r)=>n+h[r].filter(x=>x===k).length,0);}
 function buy(s,k){const h=get(s),d=own(items,k)&&items[k];if(!d||d.crafted||h.level<d.level||!int(s.coins)||s.coins<d.cost||(h.stock[k]||0)>=20)return false;h.stock[k]=(h.stock[k]||0)+1;s.home=h;s.coins-=d.cost;return true;}
 function grantCrafted(s,k){const h=get(s),d=own(items,k)&&items[k];if(!d?.crafted||h.level<d.level||(h.stock[k]||0)>=20)return false;h.stock[k]=(h.stock[k]||0)+1;s.home=h;return true;}
 function upgradeQuote(s){
  const tier=get(s).level+1,details=upgrades[tier];
  if(!details)return null;
  return {...details,tier,eligible:int(s.xp)&&s.xp>=(details.player-1)*100,affordable:int(s.coins)&&s.coins>=details.cost};
 }
 function upgrade(s,expectedTier){
  const q=upgradeQuote(s);
  if(!q?.eligible||!q.affordable||(expectedTier!==undefined&&expectedTier!==q.tier))return false;
  const h=get(s);h.level=q.tier;s.home=h;s.coins-=q.cost;return true;
 }
 function slot(h,r,i){return roomOpen(h,r)&&Number.isInteger(i)&&i>=0&&i<rooms[r].size;}
 function place(s,r,i,k){const h=get(s);if(!slot(h,r,i))return false;if(k===null){if(h[r][i]===null)return false;}else if(!itemFits(k,r)||items[k].level>h.level||h[r][i]!==null||available(h,k)<1)return false;h[r][i]=k;h.rotation[r][i]=0;s.home=h;return true;}
 function move(s,r,from,to){const h=get(s);if(!slot(h,r,from)||!slot(h,r,to)||from===to||h[r][from]===null||h[r][to]!==null)return false;h[r][to]=h[r][from];h.rotation[r][to]=h.rotation[r][from];h[r][from]=null;h.rotation[r][from]=0;s.home=h;return true;}
 function rotate(s,r,i){const h=get(s);if(!slot(h,r,i)||h[r][i]===null)return false;h.rotation[r][i]=(h.rotation[r][i]+1)%4;s.home=h;return true;}
 function theme(s,t){const h=get(s);if(!h.level||!themes.includes(t))return false;h.theme=t;s.home=h;return true;}
 function wall(s,t){const h=get(s);if(!h.level||!walls.includes(t))return false;h.wall=t;s.home=h;return true;}
 return {rename,items,upgrades,rooms,themes,walls,fresh,get,valid,migrate,roomOpen,itemFits,available,buy,grantCrafted,upgradeQuote,upgrade,place,move,rotate,theme,wall};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=HomeCore;
