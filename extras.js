// Collection rewards are independent of XP. All money is fictional in-game VND.
function collectionValid(s){return s.collection===undefined||(Array.isArray(s.collection)&&new Set(s.collection).size===s.collection.length&&s.collection.every(k=>Object.prototype.hasOwnProperty.call(CROPS,k)&&unlocked(s,k)));}
function toolsValid(s){return s.toolLevel===undefined||[1,2,3].includes(s.toolLevel);}
function collectionReward(k){return CROPS[k].heritage?{coins:500000,points:80}:CROPS[k].ultra?{coins:350000,points:60}:CROPS[k].rare?{coins:150000,points:30}:{coins:25000,points:10};}
function achievementPoints(s){return (s.collection||[]).reduce((n,k)=>n+collectionReward(k).points,0)+badgePoints(s)+(typeof Endless==='undefined'?0:Endless.points(s));}
function claimCollection(s,k){if(!unlocked(s,k)||(s.collection||[]).includes(k))return false;const r=collectionReward(k);if(!Number.isSafeInteger(s.coins+r.coins))return false;(s.collection||(s.collection=[])).push(k);s.coins+=r.coins;if(typeof recordFarmProgress==='function')recordFarmProgress(s,'collect');return true;}
const TOOL_UPGRADES={2:{level:5,cost:300000},3:{level:9,cost:750000}};
function upgradeTool(s){const next=(s.toolLevel||1)+1,r=TOOL_UPGRADES[next];if(!r||1+Math.floor(s.xp/100)<r.level||s.coins<r.cost)return false;s.coins-=r.cost;s.toolLevel=next;return true;}
function syncCollection(){BotanicalEncyclopedia.sync();}
function syncToolUpgrade(){const l=state.toolLevel||1,r=TOOL_UPGRADES[l+1];$('toolInfo').textContent='Bình tưới cấp '+l+' · giảm '+(25+5*(l-1))+'% thời gian sinh trưởng khi tưới tay.';$('upgradeTool').textContent=r?'Nâng cấp · '+money(r.cost)+' · Cấp '+r.level:'Đã đạt tối đa';$('upgradeTool').disabled=!r||saveBlocked||state.coins<r.cost||1+Math.floor(state.xp/100)<r.level;}
function initExtras(){BotanicalEncyclopedia.init();$('collection').addEventListener('toggle',syncCollection);$('missions').addEventListener('toggle',()=>syncMissions());$('upgradeTool').onclick=event=>{
 if(event.detail>1)return;
 const level=(state.toolLevel||1)+1,r=TOOL_UPGRADES[level];if(!r)return;
 GameDialog.perform(()=>({title:'Nâng cấp bình tưới',type:'transaction',cost:r.cost,
  details:[['Cấp sau nâng',level]],issue:(state.toolLevel||1)+1!==level?'Cấp bình tưới đã thay đổi.':''}),()=>{
  if(!upgradeTool(state))return false;update();return true;
 },'Đã nâng cấp bình tưới.');
};}
