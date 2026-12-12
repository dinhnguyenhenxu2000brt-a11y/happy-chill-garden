const MISSIONS=[{id:'first',xp:30,reward:30000,label:'Thu hoạch 3 ô đất'},{id:'grow',xp:100,reward:75000,label:'Thu hoạch 10 ô đất'},{id:'expert',xp:250,reward:150000,label:'Thu hoạch 25 ô đất'},{id:'master',xp:500,reward:280000,label:'Thu hoạch 50 lượt'},{id:'orchard',xp:1000,reward:500000,label:'Thu hoạch 100 lượt'},{id:'legend',xp:2000,reward:850000,label:'Thu hoạch 200 lượt'}];
function missionValid(s){return s.claimed===undefined||(Array.isArray(s.claimed)&&new Set(s.claimed).size===s.claimed.length&&s.claimed.every(id=>MISSIONS.some(m=>m.id===id&&s.xp>=m.xp)));}
function claimMission(s,id){const m=MISSIONS.find(m=>m.id===id);if(!m||s.xp<m.xp||(s.claimed||[]).includes(id)||!Number.isSafeInteger(s.coins+m.reward))return false;if(!s.claimed)s.claimed=[];s.claimed.push(id);s.coins+=m.reward;return true;}
function missionStatus(s,m){
 if(s.claimed?.includes(m.id))return 'done';
 return s.xp>=m.xp?'ready':'active';
}
function missionAvailable(s,m){return FeatureUnlock.available(m.feature||'farm',s);}
function missionRewards(s){return MISSIONS.filter(m=>missionAvailable(s,m)&&missionStatus(s,m)==='ready');}
function syncMissions(){
 const visible=MISSIONS.filter(m=>missionAvailable(state,m));
 const rewards=missionRewards(state);
 const next=rewards[0]||visible.find(m=>missionStatus(state,m)==='active');
 const brief=$('missionBrief');
 brief.hidden=!next;
 const caption=next?'🏆 '+next.label+' · '+(rewards.length?'Có thưởng':Math.floor(state.xp/10)+'/'+next.xp/10):'';
 if(brief.textContent!==caption)brief.textContent=caption;
 brief.title=caption;
 const count=rewards.length+' thưởng có thể nhận';
 if($('missionCount').textContent!==count)$('missionCount').textContent=count;
 if(!$('missions').open)return;
 const nextLevel=2+Math.floor(state.xp/100);
 $('xpProgress').textContent='Còn '+(100-state.xp%100)+' XP để lên cấp '+nextLevel+'.';
 const list=$('missionList');
 if(!list.children.length)for(const m of MISSIONS){
  const row=document.createElement('div');row.className='mission-row';
  const label=document.createElement('div');
  const title=document.createElement('strong');
  const route=document.createElement('a');
  route.textContent=m.label;
  route.onclick=event=>{
   if(!route.hasAttribute('href'))return;
   event.preventDefault();
   $('featureDrawer').close();ExperienceUI.switchArea('farm',true);
  };
  title.append(route);
  const bar=document.createElement('progress');bar.max=m.xp;bar.setAttribute('aria-label',m.label);
  const status=document.createElement('small');label.append(title,bar,status);
  const button=document.createElement('button');button.type='button';
  button.onclick=()=>{
   if(saveBlocked||!missionAvailable(state,m))return;
   if(claimMission(state,m.id)){
    update();$('message').textContent='Nhận thưởng +'+money(m.reward);
   }
  };
  row.append(label,button);list.append(row);
 }
 MISSIONS.forEach((m,i)=>{
  const row=list.children[i],label=row.firstElementChild,button=row.lastElementChild;
  const status=missionStatus(state,m),xp=Math.min(state.xp,m.xp);
  row.hidden=!visible.includes(m);
  const route=label.firstElementChild.firstElementChild;
  if(status==='active')route.setAttribute('href','#farm');
  else route.removeAttribute('href');
  if(label.children[1].value!==xp)label.children[1].value=xp;
  label.children[2].textContent={active:'Đang thực hiện',ready:'Có thể nhận thưởng',done:'Đã hoàn thành'}[status]+
   ' · '+Math.floor(xp/10)+'/'+m.xp/10;
  button.textContent=status==='done'?'Đã nhận':'Nhận '+money(m.reward);
  button.disabled=status!=='ready'||saveBlocked;
 });
}
