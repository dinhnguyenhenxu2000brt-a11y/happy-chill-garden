// Optional per-field facilities. Old saves need no migration.
const FACILITIES={greenhouse:{name:'Nhà kính',cost:450000,level:4},irrigation:{name:'Tưới tự động',cost:250000,level:3}};
function hasFacility(s,f,k){return !!(s.facilities&&s.facilities[f]&&s.facilities[f][k]);}
function facilityValid(s){return s.facilities===undefined||(Array.isArray(s.facilities)&&s.facilities.length<=s.tiles.length/farmSlots(s)&&s.facilities.every(f=>f===null||(f&&typeof f==='object'&&!Array.isArray(f)&&Object.keys(f).every(k=>Object.hasOwnProperty.call(FACILITIES,k)&&f[k]===true))));}
function buyFacility(s,f,k){const r=FACILITIES[k];if(!Object.prototype.hasOwnProperty.call(FACILITIES,k)||!Number.isInteger(f)||f<0||f>=s.tiles.length/farmSlots(s)||hasFacility(s,f,k)||s.coins<r.cost||1+Math.floor(s.xp/100)<r.level)return false;s.facilities=s.facilities||[];while(s.facilities.length<=f)s.facilities.push(null);s.facilities[f]=s.facilities[f]||{};s.facilities[f][k]=true;s.coins-=r.cost;return true;}
function prepareCycle(s,i,now){const t=s.tiles[i];if(!t)return;const f=Math.floor(i/farmSlots(s)),ms=CROPS[t.kind].seconds*1000;if(hasFacility(s,f,'greenhouse'))t.start-=ms*(infraFieldOwned(s,f,'greenhouse')?.30:greenhouse3(s,f)?.25:gardenOwned(s,'buildUp',f,'greenhouse')?.20:.15);if(hasFacility(s,f,'irrigation')&&!t.watered){t.watered=true;t.start-=ms*(infraFieldOwned(s,f,'irrigation')?.35:gardenOwned(s,'buildUp',f,'irrigation')?.30:.25);}applySeasonCycle(s,i,now);soilCycle(s,i,now);t.start=Math.max(0,t.start);}
function syncFacilities(){for(const [k,r] of Object.entries(FACILITIES)){const b=$('facility-'+k),owned=hasFacility(state,field,k);b.textContent=owned?'✓ '+r.name:r.name+' · '+money(r.cost)+' · Cấp '+r.level;b.disabled=owned||saveBlocked||state.coins<r.cost||1+Math.floor(state.xp/100)<r.level;}if(typeof syncIndustrialFacilities==='function')syncIndustrialFacilities();}
function initFacilities(){document.querySelector('.facilities').addEventListener('toggle',()=>syncFacilities());for(const [k,r] of Object.entries(FACILITIES))$('facility-'+k).onclick=async()=>{const f=field;if(!saveBlocked&&await GameDialog.ask(()=>({title:'Mua '+r.name,type:'transaction',cost:r.cost,
 details:[['Ruộng',f+1]],issue:field!==f||hasFacility(state,f,k)?'Công trình hoặc ruộng đã thay đổi.':'',accept:'Xác nhận mua'}))&&buyFacility(state,f,k)){update();$('message').textContent='Đã lắp '+r.name+'; áp dụng từ chu kỳ trồng tiếp theo.';}};}
let restorationOwner, restorationLevel;
function syncRestorationMilestone(){
 const level=1+Math.floor(state.xp/100);
 const same=restorationOwner===state;
 const crossed=same&&LAND_RESTORATION.some(t=>restorationLevel<t.level&&level>=t.level);
 restorationOwner=state;restorationLevel=level;
 if(crossed&&state.tiles.some((_,i)=>restorationQuote(state,i)?.eligible)){
  const label='Cấp '+level+' · Đã mở thêm quyền cải tạo đất.';
  $('restorationNotice').textContent=label;
  $('message').textContent=label;
 }else if(!same)$('restorationNotice').textContent='';
}
function syncFieldSummary(now=Date.now(),farms=fieldMetrics(state,now)){
 const m=farms[field];
 const set=(id,label)=>{const node=$(id);if(node.textContent!==label)node.textContent=label;};
 set('fieldSummary',m.live+'/'+farmSlots(state)+' ô mở · '+(m.live-m.empty)+' trồng · '+m.empty+' trống · '+m.dry+' cần tưới · '+m.ready+' chín · '+m.dead+' đất chết ('+m.eligible+' đủ cấp)');
 set('allFieldsReady','Toàn nông trại: '+farms.reduce((n,f)=>n+f.ready,0)+' ô chín');
 $('batchWater').disabled=!m.dry;$('batchHarvest').disabled=!m.ready;
 const next=farms.findIndex((f,i)=>i!==field&&f.ready>0),button=$('readyField');
 button.hidden=next<0;
 if(next>=0){
  button.dataset.field=String(next);
  const label='Ruộng '+(next+1)+' có '+farms[next].ready+' ô chín';
  button.title=label;button.setAttribute('aria-label',label);
  if(button.textContent!=='✓ '+farms[next].ready)button.textContent='✓ '+farms[next].ready;
 }
}

// Infrastructure: optional reserve inventory; never limits or replaces existing stock.
const INFRA_TIERS={seed:[{level:10,cost:900000,cap:50},{level:20,cost:2500000,cap:150},{level:35,cost:6500000,cap:400}],crop:[{level:10,cost:1200000,cap:100},{level:20,cost:3500000,cap:300},{level:35,cost:8500000,cap:800}],tank:[{level:12,cost:1500000,cap:10},{level:24,cost:4000000,cap:25},{level:36,cost:10000000,cap:50}]};
const INFRA_FIELD={greenhouse:{level:25,cost:4500000},irrigation:{level:22,cost:3200000}};
function infraGet(s){return s.infrastructure||{version:1,tiers:{seed:0,crop:0,tank:0},reserve:{seed:{},crop:{}},water:0,fields:{},watered:0};}
function infraWrite(s){return s.infrastructure||(s.infrastructure=infraGet(s));}
function infraCap(s,k){return INFRA_TIERS[k]?.[infraGet(s).tiers[k]-1]?.cap||0;}
function infraTotal(s,k){return Object.values(infraGet(s).reserve[k]||{}).reduce((a,b)=>a+b,0);}
function infraUpgrade(s,k){if(!Object.hasOwn(INFRA_TIERS,k))return false;const d=INFRA_TIERS[k][infraGet(s).tiers[k]];if(!d||s.xp<(d.level-1)*100||s.coins<d.cost)return false;const a=infraWrite(s);a.tiers[k]++;s.coins-=d.cost;return true;}
function infraMove(s,k,id,n,deposit){if(!['seed','crop'].includes(k)||!Object.hasOwn(CROPS,id)||!Number.isSafeInteger(n)||n<=0||typeof deposit!=='boolean'||!infraCap(s,k)||!unlocked(s,id))return false;const a=infraGet(s),r=a.reserve[k],old=r[id]||0,available=k==='seed'?stock(s,id):s.inventory[id];if(deposit?(available<n||infraTotal(s,k)+n>infraCap(s,k)):old<n||!Number.isSafeInteger(available+n))return false;const dst=infraWrite(s).reserve[k];if(k==='seed')s.supplies||(s.supplies={});const live=k==='seed'?s.supplies:s.inventory;live[id]=available+(deposit?-n:n);dst[id]=old+(deposit?n:-n);if(!dst[id])delete dst[id];return true;}
function infraRefillCost(s){return (infraCap(s,'tank')-infraGet(s).water)*2000;}
function infraRefill(s){const cost=infraRefillCost(s);if(cost<=0||s.coins<cost)return false;const a=infraWrite(s);a.water=infraCap(s,'tank');s.coins-=cost;return true;}
function infraWaterPlan(s,f,now=Date.now()){if(!Number.isInteger(f)||f<0||f>=s.tiles.length/farmSlots(s))return [];const ids=[];for(let i=f*farmSlots(s);i<(f+1)*farmSlots(s)&&ids.length<infraGet(s).water;i++){const t=s.tiles[i];if(t&&progress(t,now)<1&&(!t.watered||soilMoisture(s,i,now)<45))ids.push(i);}return ids;}
function infraWater(s,f,now=Date.now()){const ids=infraWaterPlan(s,f,now);if(!ids.length||!Number.isSafeInteger(infraGet(s).watered+ids.length))return 0;let n=0;for(const i of ids){const t=s.tiles[i];if(t.watered){if(soilRefreshWater(s,i,now))n++;}else{act(s,i,'water',t.kind,now);if(t.watered)n++;}}const a=infraWrite(s);a.water-=n;a.watered+=n;return n;}
function infraFieldOwned(s,f,k){return infraGet(s).fields[f]?.[k]===true;}
function infraFieldReady(s,f,k){const d=INFRA_FIELD[k];return !!d&&Object.hasOwn(INFRA_FIELD,k)&&Number.isInteger(f)&&f>=0&&f<s.tiles.length/farmSlots(s)&&s.xp>=(d.level-1)*100&&(k==='greenhouse'?greenhouse3(s,f):gardenOwned(s,'buildUp',f,'irrigation'));}
function infraFieldBuy(s,f,k){if(!infraFieldReady(s,f,k)||infraFieldOwned(s,f,k)||s.coins<INFRA_FIELD[k].cost)return false;const a=infraWrite(s);(a.fields[f]||(a.fields[f]={}))[k]=true;s.coins-=INFRA_FIELD[k].cost;return true;}
function infrastructureValid(s){const a=s.infrastructure;if(a===undefined)return true;const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),num=x=>Number.isSafeInteger(x)&&x>=0;if(!obj(a)||a.version!==1||!obj(a.tiers)||!obj(a.reserve)||!obj(a.fields)||!num(a.water)||!num(a.watered)||!['seed','crop','tank'].every(k=>num(a.tiers[k])&&a.tiers[k]<=3&&(!a.tiers[k]||s.xp>=(INFRA_TIERS[k][a.tiers[k]-1].level-1)*100))||a.water>infraCap(s,'tank'))return false;return ['seed','crop'].every(k=>obj(a.reserve[k])&&Object.entries(a.reserve[k]).every(([id,n])=>Object.hasOwn(CROPS,id)&&num(n)&&n>0&&unlocked(s,id))&&infraTotal(s,k)<=infraCap(s,k))&&Object.entries(a.fields).every(([f,v])=>/^(0|[1-9]\d*)$/.test(f)&&obj(v)&&Object.entries(v).every(([k,x])=>x===true&&infraFieldReady(s,Number(f),k)));}
