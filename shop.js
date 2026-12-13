const GOODS={...Object.fromEntries(Object.entries(CROPS).map(([k,v])=>[k,{name:'Hạt '+v.name.toLowerCase(),icon:v.icon,cost:v.cost}])),fertilizer:{name:'Phân bón',icon:'🌿',cost:8000}};
function shopValid(s){const valid=(o,keys)=>o===undefined||(o&&typeof o==='object'&&!Array.isArray(o)&&keys.every(k=>o[k]===undefined||(Number.isSafeInteger(o[k])&&o[k]>=0)));return valid(s.supplies,Object.keys(GOODS))&&s.tiles.every(t=>!t||t.fertilized===undefined||typeof t.fertilized==='boolean');}
function stock(s,k){return s.supplies?.[k]||0;}
function validShopQuantity(k,q){return k==='fertilizer'?[1,5,10].includes(q):Number.isSafeInteger(q)&&q>=1&&q<=25;}
function buyGoods(s,k,q){if(!Object.prototype.hasOwnProperty.call(GOODS,k)||!validShopQuantity(k,q))return false;if(k!=='fertilizer'&&(!unlocked(s,k)||localCrop(k)))return false;const cost=GOODS[k].cost*q,n=stock(s,k)+q;if(!Number.isSafeInteger(s.coins)||s.coins<cost||!Number.isSafeInteger(n)||n<q)return false;s.supplies=s.supplies||{};s.supplies[k]=n;s.coins-=cost;if(k!=='fertilizer'&&typeof recordFarmProgress==='function')recordFarmProgress(s,'seedCost',cost);return true;}
function fertilize(s,i,now=Date.now()){if(!plotLive(s,i))return 'Đất chưa thể canh tác.';const t=s.tiles[i];if(!t)return 'Ô đất chưa có cây.';if(progress(t,now)>=1)return 'Cây đã chín.';if(t.fertilized)return 'Cây đã được bón phân.';if(!stock(s,'fertilizer'))return 'Hết phân bón. Hãy mua trong cửa hàng.';s.supplies.fertilizer--;t.fertilized=true;soilFeed(s,i);t.start-=CROPS[t.kind].seconds*200;if(typeof recordFarmProgress==='function')recordFarmProgress(s,'fertilize',1,'',now);return 'Đã bón phân · giảm 20% thời gian sinh trưởng.';}
const shopRows=new Map();
let shopBuying=false;
function syncShop(now=Date.now()){
 if(!$('shop').open)return;
 if(!shopRows.size)buildShopRows();
 CropCatalog.shopEconomy();
 const matches=CropCatalog.shopFilter();
 const qty=$('shopQty').valueAsNumber;
 let count=0;
 for(const [key, {row, detail, button, title}] of shopRows){
  row.hidden=!matches(key);
  if(row.hidden)continue;
  if(CROPS[key]&&!title.firstElementChild)title.prepend(artIcon(key,'packet'));
  count++;
  const good=GOODS[key],local=localCrop(key), locked=key!=='fertilizer'&&!unlocked(state,key);
  const valid=validShopQuantity(key,qty), total=valid?good.cost*qty:null;
  const info='Trong kho: '+stock(state,key)+' · '+money(good.cost)+'/đơn vị'+(CROPS[key]?' · '+cropSeasonGuidance(key,now):'');
  const label=locked?'Cấp '+CROPS[key].level:local?'Mua tại '+REGIONS.find(r=>r.id===CROPS[key].region).name:
   total===null?'Số lượng không hợp lệ':'Mua '+qty+' · '+money(total);
  if(detail.textContent!==info)detail.textContent=info;
  if(button.textContent!==label)button.textContent=label;
  button.disabled=saveBlocked||locked||local||!valid||state.coins<total;
 }
 const balance=money(state.coins);
 if($('shopBalance').textContent!==balance)$('shopBalance').textContent=balance;
 $('shopEmpty').hidden=!!count;
}

function buildShopRows(){
 const rows=document.createDocumentFragment();
 for(const [key,good] of Object.entries(GOODS)){
  const row=document.createElement('div');row.className='shop-row';row.dataset.key=key;row.dataset.rarity=rarity(key);
  const info=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent=good.name;
  if(!CROPS[key])title.prepend(good.icon+' ');
  info.append(title,detail);
  const button=document.createElement('button');button.type='button';
  button.onclick=async event=>{
   const qty=$('shopQty').valueAsNumber, owner=state;
   if(shopBuying||saveBlocked||event.detail>1||button.disabled||!validShopQuantity(key,qty))return;
   shopBuying=true;
   try{
   if(!await GameDialog.ask(()=>({title:'Mua '+good.name,type:'transaction',crop:key,cost:good.cost*qty,
    details:[['Số lượng',qty],['Trong Kho',stock(state,key)]],
    issue:!validShopQuantity(key,qty)||key!=='fertilizer'&&!unlocked(state,key)?'Vượt số lượng hoặc chưa mở khóa.':'',accept:'Xác nhận mua'})))return;
   if(state!==owner||saveBlocked||!buyGoods(state,key,qty))return;
   update();$('shopStatus').textContent='Đã mua '+qty+' '+good.name.toLowerCase()+'.';GameDialog.toast($('shopStatus').textContent);
   }finally{shopBuying=false;}
  };
  row.append(info,button);rows.append(row);shopRows.set(key,{row,detail,button,title});
 }
 $('shopList').append(rows);
}
function initShop(){
 const refresh=()=>syncShop();
 $('shop').addEventListener('toggle',refresh);
 for(const id of ['shopQty','shopQuery'])$(id).addEventListener('input',refresh);
 $('shopFilters').addEventListener('change',refresh);
 $('shopQuick').onclick=event=>{
  const size=event.target.dataset.qty;
  if(size){$('shopQty').value=size;syncShop();}
 };
}
