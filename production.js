// Local production: timestamps, explicit collection, no additional timer.
const FACTORIES={mill:{name:'Xưởng xay',level:3,cost:180000,upgrade:350000},kitchen:{name:'Bếp chế biến',level:4,cost:260000,upgrade:480000}};
const PRODUCTS={flour:{name:'Bột ngô',icon:'🌽',machine:'mill',inputs:{corn:2},seconds:45,price:110000},juice:{name:'Nước cà rốt',icon:'🥤',machine:'kitchen',inputs:{carrot:3},seconds:35,price:95000},sauce:{name:'Sốt cà chua',icon:'🥫',machine:'kitchen',inputs:{tomato:2},seconds:60,price:155000},riceFlour:{name:'Bột gạo',icon:'🍚',machine:'mill',inputs:{rice:2},seconds:90,price:560000},cake:{name:'Bánh ngô',icon:'🍰',machine:'kitchen',inputs:{flour:1,carrot:2},seconds:75,price:205000},jam:{name:'Mứt dâu',icon:'🍓',machine:'kitchen',inputs:{strawberry:2},seconds:100,price:350000}};
const ORDERS={market:{name:'Chợ sáng',inputs:{juice:2},reward:220000,xp:15},bakery:{name:'Tiệm bánh',inputs:{cake:2},reward:460000,xp:25},grocer:{name:'Cửa hàng đặc sản',inputs:{jam:1,riceFlour:1},reward:1010000,xp:35}};
Object.assign(FACTORIES,{beverage:{name:'Xưởng nước giải khát',level:6,cost:480000,upgrade:750000},bakery:{name:'Xưởng bánh',level:8,cost:680000,upgrade:1050000},floral:{name:'Xưởng hoa',level:10,cost:950000,upgrade:1500000},craft:{name:'Xưởng thủ công',level:12,cost:1400000,upgrade:2200000}});
Object.assign(PRODUCTS,{
 sugar:{name:'Đường mía',icon:'🧂',machine:'mill',inputs:{sugarcane:2},seconds:180,price:1180000},
 potatoChips:{name:'Khoai lát',icon:'🥔',machine:'kitchen',inputs:{potato:2},seconds:100,price:390000},
 orangeJuice:{name:'Nước cam',icon:'🍊',machine:'beverage',inputs:{orange:3},seconds:90,price:510000},
 mintTea:{name:'Trà bạc hà',icon:'🍵',machine:'beverage',inputs:{tea:2,mint:1},seconds:140,price:780000},
 syrup:{name:'Siro dâu',icon:'🍓',machine:'beverage',inputs:{strawberry:3,sugar:1},seconds:200,price:1950000},
 bread:{name:'Bánh gạo',icon:'🍞',machine:'bakery',inputs:{riceFlour:1,sugar:1},seconds:150,price:1980000},
 berryCake:{name:'Bánh mứt dâu',icon:'🍰',machine:'bakery',inputs:{cake:1,jam:1},seconds:160,price:650000},
 bouquet:{name:'Bó hoa nắng',icon:'💐',machine:'floral',inputs:{rose:1,sunflower:1},seconds:220,price:1180000},
 perfume:{name:'Tinh dầu oải hương',icon:'🪻',machine:'floral',inputs:{lavender:2},seconds:240,price:1300000},
 blueBouquet:{name:'Bó hoa lam',icon:'💐',machine:'floral',inputs:{blueRose:1,whiteSunflower:1},seconds:420,price:4300000},
 aroma:{name:'Túi thơm thảo mộc',icon:'🌿',machine:'craft',inputs:{rosemary:1,perfume:1},seconds:280,price:2200000},
 bonsaiGift:{name:'Bộ quà bonsai',icon:'🪴',machine:'craft',inputs:{bonsai:1,bouquet:1},seconds:300,price:1960000}
});
Object.assign(ORDERS,{cafe:{name:'Quán nước',inputs:{orangeJuice:2,mintTea:1},reward:2100000,xp:25},breadShop:{name:'Tiệm bánh làng',inputs:{bread:1,berryCake:1},reward:3000000,xp:35},flowerShop:{name:'Tiệm hoa',inputs:{bouquet:2,perfume:1},reward:4150000,xp:40},giftShop:{name:'Quầy quà tặng',inputs:{aroma:1,bonsaiGift:1},reward:4800000,xp:50},premiumFloral:{name:'Đơn hoa hiếm',inputs:{blueBouquet:1,syrup:1},reward:7200000,xp:65}});
const machineLimit=lv=>lv===3?10:lv===2?5:1;
const machineSpeed=lv=>lv===3?.7:lv===2?.8:1;
const machinePrice=(f,lv)=>lv===0?f.cost:lv===1?f.upgrade:f.upgrade*3;
const machineLevel=(f,lv)=>f.level+(lv===2?8:lv===1?3:0);
const recipeValue=r=>Object.entries(r.inputs).reduce((total,[k,n])=>total+n*(CROPS[k]||PRODUCTS[k]).price,0);
const batchInputs=(r,q)=>Object.fromEntries(Object.entries(r.inputs).map(([k,n])=>[k,n*q]));
const emptyProdStats=Object.freeze({made:0,batches:0,sold:0,orders:0,revenue:0});
function prodStats(s){return s.production?.stats||emptyProdStats;}
function canRecord(s,delta){return Object.entries(delta).every(([k,n])=>Number.isSafeInteger(prodStats(s)[k]+n));}
function recordProd(s,delta){const p=production(s);p.stats||={...emptyProdStats};for(const [k,n] of Object.entries(delta))p.stats[k]+=n;}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function production(s){return s.production||(s.production={machines:{},goods:{},jobs:{},orders:{}})}
function productionValid(s){if(s.production===undefined)return true;const p=s.production, obj=v=>v&&typeof v==='object'&&!Array.isArray(v),num=v=>Number.isSafeInteger(v)&&v>=0;if(!obj(p)||!['machines','goods','jobs','orders'].every(k=>obj(p[k])))return false;return Object.entries(p.machines).every(([k,v])=>own(FACTORIES,k)&&[1,2,3].includes(v))&&Object.entries(p.goods).every(([k,v])=>own(PRODUCTS,k)&&num(v))&&Object.entries(p.jobs).every(([k,v])=>own(FACTORIES,k)&&p.machines[k]&&obj(v)&&own(PRODUCTS,v.product)&&PRODUCTS[v.product].machine===k&&num(v.end)&&(v.qty===undefined||(Number.isSafeInteger(v.qty)&&[1,5,10].includes(v.qty)&&v.qty<=machineLimit(p.machines[k]))))&&Object.entries(p.orders).every(([k,v])=>own(ORDERS,k)&&num(v))&&(p.stats===undefined||(obj(p.stats)&&Object.keys(p.stats).length===5&&Object.keys(emptyProdStats).every(k=>num(p.stats[k]))));}
function productCount(s,k){return own(CROPS,k)?(s.inventory[k]||0):(s.production?.goods[k]||0)}
function enough(s,inputs){return Object.entries(inputs).every(([k,n])=>productCount(s,k)>=n)}
function consume(s,inputs){for(const [k,n] of Object.entries(inputs)){const bag=own(CROPS,k)?s.inventory:production(s).goods;bag[k]-=n;}}
function buyMachine(s,k){if(!own(FACTORIES,k))return false;const f=FACTORIES[k],p=s.production,lv=p?.machines[k]||0,cost=machinePrice(f,lv);if(lv>=3||p?.jobs[k]||!Number.isSafeInteger(s.coins)||s.coins<cost||1+Math.floor(s.xp/100)<machineLevel(f,lv))return false;s.coins-=cost;production(s).machines[k]=lv+1;return true;}
function startProduct(s,k,now=Date.now(),qty=1){if(!own(PRODUCTS,k)||![1,5,10].includes(qty)||!Number.isSafeInteger(now)||now<0)return false;const r=PRODUCTS[k],p=s.production,lv=p?.machines[r.machine],inputs=batchInputs(r,qty),end=now+Math.round(r.seconds*1000*machineSpeed(lv)*qty);if(!lv||qty>machineLimit(lv)||p.jobs[r.machine]||!enough(s,inputs)||!Number.isSafeInteger(end))return false;consume(s,inputs);p.jobs[r.machine]={product:k,end,...(qty===1?{}:{qty})};return true;}
function collectProduct(s,k,now=Date.now()){const p=s.production,j=p?.jobs[k];if(!own(FACTORIES,k)||!j||!Number.isSafeInteger(now)||now<j.end)return false;const qty=j.qty||1,n=(p.goods[j.product]||0)+qty,delta={made:qty,batches:1};if(!Number.isSafeInteger(n)||!Number.isSafeInteger(s.xp+5*qty)||!canRecord(s,delta))return false;p.goods[j.product]=n;delete p.jobs[k];s.xp+=5*qty;recordProd(s,delta);return true;}
function sellProduct(s,k){if(!own(PRODUCTS,k))return false;const p=s.production,n=p?.goods[k]||0,gain=n*PRODUCTS[k].price,delta={sold:n,revenue:gain};if(!n||!Number.isSafeInteger(s.coins+gain)||!canRecord(s,delta))return false;p.goods[k]=0;s.coins+=gain;recordProd(s,delta);return true;}
const ORDER_DELAY=300000;
function fulfillOrder(s,k,now=Date.now()){if(!own(ORDERS,k))return false;const r=ORDERS[k];if((s.production?.orders[k]||0)>now||!enough(s,r.inputs)||!Number.isSafeInteger(s.coins+r.reward)||!Number.isSafeInteger(s.xp+r.xp)||!canRecord(s,{orders:1,revenue:r.reward})||!Number.isSafeInteger(now+ORDER_DELAY)||now<0)return false;consume(s,r.inputs);s.coins+=r.reward;s.xp+=r.xp;production(s).orders[k]=now+ORDER_DELAY;recordProd(s,{orders:1,revenue:r.reward});return true;}
function productionPending(s,now=Date.now()){const p=s.production;return !!p&&(Object.values(p.jobs).some(j=>j.end>now)||Object.values(p.orders).some(t=>t>now));}
function inputText(s,inputs){
 return Object.entries(inputs).map(([k,n])=>{
  const qty=productCount(s,k);
  return (CROPS[k]||PRODUCTS[k]).name+' '+qty+'/'+n+(qty<n?' (thiếu '+(n-qty)+')':'');
 }).join(' · ');
}
function prioritizeProduction(host){
 const rows=[...host.children];
 const ready=row=>!row.hidden&&!row.lastElementChild.disabled;
 const ordered=[...rows.filter(ready),...rows.filter(row=>!ready(row))];
 ordered.forEach((row,index)=>{if(host.children[index]!==row)host.insertBefore(row,host.children[index]);});
}
function initProduction(){const make=(parent,id,title,action)=>{const row=document.createElement('div');row.className='production-row';const h=document.createElement('strong');h.textContent=title;const d=document.createElement('small');d.id=id+'Info';const b=document.createElement('button');b.id=id;b.onclick=event=>{
 if(saveBlocked||event.detail>1)return;
 const collect=b.textContent==='Nhận sản phẩm';
 GameDialog.perform(()=>{
  const collecting=b.textContent==='Nhận sản phẩm';
  return {title,type:collect?'reward':'transaction',message:d.textContent,accept:b.textContent,
   issue:collect!==collecting||b.disabled?'Điều kiện hoặc công đoạn đã thay đổi. Hãy chọn lại.':''};
 },()=>{
  if(!action()){syncProduction();return false;}
  update();$('productionStatus').textContent='Thao tác thành công.';return true;
 },'Thao tác thành công.');
};row.append(h,d,b);$(parent).append(row);};for(const [k,f] of Object.entries(FACTORIES))make('machineList','machine-'+k,f.name,()=>state.production?.jobs[k]?collectProduct(state,k):buyMachine(state,k));for(const [k,r] of Object.entries(PRODUCTS)){make('recipeList','recipe-'+k,r.icon+' '+r.name,()=>startProduct(state,k,Date.now(),Number($('productionQty').value)));make('productList','product-'+k,r.icon+' '+r.name,()=>sellProduct(state,k));}for(const [k,r] of Object.entries(ORDERS))make('orderList','order-'+k,r.name,()=>fulfillOrder(state,k));const filter=$('recipeFilter');for(const [k,name] of [['all','Tất cả xưởng'],...Object.entries(FACTORIES).map(([k,f])=>[k,f.name])]){const o=document.createElement('option');o.value=k;o.textContent=name;filter.append(o);}for(const id of ['recipeFilter','productionQty','productOwned'])$(id).addEventListener('change',syncProduction);$('productionPanel').addEventListener('toggle',()=>{syncProduction();startTimer();});}
function syncProduction(){if(!$('productionPanel').open)return;const p=state.production||{machines:{},jobs:{},goods:{},orders:{}},now=Date.now(),level=1+Math.floor(state.xp/100);const show=(id,info,label,disabled)=>{const b=$(id),d=$(id+'Info');if(d.textContent!==info)d.textContent=info;if(b.textContent!==label)b.textContent=label;b.disabled=!!disabled||saveBlocked;};for(const [k,f] of Object.entries(FACTORIES)){const lv=p.machines[k]||0,j=p.jobs[k],cost=machinePrice(f,lv);$('machine-'+k).parentElement.hidden=!lv&&level<f.level;if(j){const left=Math.max(0,Math.ceil((j.end-now)/1000));show('machine-'+k,'Cấp '+lv+' · '+PRODUCTS[j.product].name+' ×'+(j.qty||1),left?'Đang chế biến · '+left+'s':'Nhận sản phẩm',left>0);}else show('machine-'+k,'Cấp '+lv+' · '+(lv===3?'Nhanh hơn 30% · 10 sp/mẻ':(lv===2?'5 sp/mẻ · ':'')+'Yêu cầu cấp '+machineLevel(f,lv)),lv===3?'Đã tối đa':(lv?'Nâng cấp · ':'Xây · ')+money(cost),lv===3||state.coins<cost||level<machineLevel(f,lv));}for(const [k,r] of Object.entries(PRODUCTS)){const lv=p.machines[r.machine]||0,q=Number($('productionQty').value)||1,inputs=batchInputs(r,q),filter=$('recipeFilter').value;const row=$('recipe-'+k).parentElement,goodsRow=$('product-'+k).parentElement;const available=lv||level>=FACTORIES[r.machine].level;row.hidden=!available||(filter!=='all'&&filter!==r.machine);goodsRow.hidden=!p.goods[k]&&(!available||$('productOwned').checked);if(!row.hidden)show('recipe-'+k,inputText(state,inputs)+' · '+Math.round(r.seconds*machineSpeed(lv)*q)+'s · '+q+' sản phẩm · chênh lệch '+money((r.price-recipeValue(r))*q),'Chế biến ×'+q,!lv||q>machineLimit(lv)||!!p.jobs[r.machine]||!enough(state,inputs));if(!goodsRow.hidden)show('product-'+k,'Trong kho: '+(p.goods[k]||0)+' · '+money(r.price)+'/sp','Bán tất cả · '+money((p.goods[k]||0)*r.price),!p.goods[k]);}const stat=prodStats(state),summary='Từ 0.15: '+stat.made+' sản phẩm · '+stat.batches+' mẻ · '+stat.orders+' đơn · đã bán '+stat.sold+' sp · doanh thu '+money(stat.revenue);if($('productionStats').textContent!==summary)$('productionStats').textContent=summary;for(const [k,r] of Object.entries(ORDERS)){const left=Math.max(0,Math.ceil(((p.orders[k]||0)-now)/1000));$('order-'+k).parentElement.hidden=!Object.keys(r.inputs).every(id=>{
 const machine=PRODUCTS[id]?.machine;
 return !machine||p.goods[id]||p.machines[machine]||level>=FACTORIES[machine].level;
 });show('order-'+k,inputText(state,r.inputs)+' · '+money(r.reward)+' · +'+r.xp+' XP',left?'Đơn mới sau '+left+'s':'Giao hàng',left>0||!enough(state,r.inputs));}prioritizeProduction($('recipeList'));prioritizeProduction($('orderList'));if(typeof syncIndustrialProduction==='function')syncIndustrialProduction(p,now);}
