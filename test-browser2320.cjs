const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||(process.platform==='win32'?'chrome':undefined)});
 try{
 const page=await browser.newPage({hasTouch:true}),errors=[];
 page.setDefaultTimeout(3500);
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('dialog',d=>d.accept());
 await page.route('http://garden.local/**',r=>r.fulfill({path:path.join(__dirname,new URL(r.request().url()).pathname)}));
 const ev=s=>page.evaluate(s),click=s=>page.locator(s).click();
 const wait=()=>ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
 await page.goto(process.argv[2]?require('node:url').pathToFileURL(path.resolve(process.argv[2])).href:'http://garden.local/index.html');
 assert(await ev('FarmArt.loaded'));
 await wait();

 const report=await ev(`(()=>{
  const day=86400000, monday=Date.UTC(2026,11,14);
  const check=(ok,label)=>{if(!ok)throw Error(label)};
  const s=fresh(true), before=s.coins;
  const q=Endless.tiers.find(q=>q.id==='harvest');
  check(JSON.stringify(q.levels.map(l=>l.target))==='[10,1000,100000]','targets');
  check(q.levels[2].reward===q.levels[0].reward*100,'reward multiplier');
  check(Endless.valid(s),'old save');
  check(Endless.byCrop.carrot[0].measure(s)===1,'old crop automatically unlocked');
  s.farmProgress={total:{harvest:99999},varieties:['carrot'],periods:{},claimed:[]};
  check(Endless.byCrop.carrot[1].measure(s)===0,'historical harvest not invented');
  check(!Endless.claimQuest(s,'harvest',1,monday),'cannot skip');
  check(Endless.claimQuest(s,'harvest',0,monday),'tier I');
  check(!Endless.claimQuest(s,'harvest',0,monday),'duplicate tier');
  check(Endless.claimQuest(s,'harvest',1,monday),'tier II');
  check(!Endless.claimQuest(s,'harvest',2,monday),'tier III too early');
  let seed=0;
  s.tiles[0]={kind:'carrot',start:monday-1e6,watered:false,harvestSeed:0};
  while(harvestUnits(s,0)!==5&&seed<10000)s.tiles[0].harvestSeed=++seed;
  check(seed<10000,'fixture yielded five units');
  act(s,0,'harvest',null,monday);
  check(s.inventory.carrot===5&&s.endless.crops.carrot===1&&s.farmProgress.total.harvest===100000,'one action five units');
  check(Endless.claimQuest(s,'harvest',2,monday)&&!Endless.claimQuest(s,'harvest',2,monday),'claim III once');
  check(s.coins===before+q.levels.reduce((n,l)=>n+l.reward,0),'exact Gold, no extra payouts');
  check(Endless.claimBadge(s,'crop:carrot:grow')&&!Endless.claimBadge(s,'crop:carrot:grow'),'badge claimed once');
  check(Endless.byCrop.carrot[2].measure(s)===1,'crop milestone independent');
  check(!Endless.claimBadge(s,'crop:carrot:farmer'),'early badge rejected');
  for(const rank of ['common','rare','ultra','heritage']){
   const badge=Endless.badges.find(b=>b.id==='set:rank:'+rank);
   s.collection=Object.keys(CROPS).filter(k=>rarity(k)===rank);
   check(badge.measure(s)===badge.target&&Endless.claimBadge(s,badge.id),'collection '+rank);
  }
  for(let i=0;i<2;i++)s.tiles[i]={kind:'carrot',start:monday-1e6,watered:false};
  executeFarmBatch(s,'harvest','carrot',[0,1],2,monday);
  check(s.endless.crops.carrot===3,'batch counts each committed plot once');
  recordFarmProgress(s,'harvest',27,'carrot',monday);
  const daily=Endless.periods.find(p=>p.id==='day-harvest');
  const weekly=Endless.periods.find(p=>p.id==='week-harvest');
  const d=Endless.questView(s,daily,monday).stage,w=Endless.questView(s,weekly,monday).stage;
  check(Endless.claimQuest(s,daily.id,d,monday)&&!Endless.claimQuest(s,daily.id,d,monday),'daily one claim');
  check(Endless.claimQuest(s,weekly.id,w,monday),'weekly claim');
  recordFarmProgress(s,'harvest',4,'carrot',monday+day);
  check(Endless.questView(s,weekly,monday+day).done,'weekly persists next day');
  check(Endless.claimQuest(s,daily.id,d+1,monday+day),'next day claim');
  recordFarmProgress(s,'harvest',4,'carrot',monday);
  check(Endless.questView(s,daily,monday).locked&&!Endless.claimQuest(s,daily.id,d,monday),'reject rollback');
  check(Endless.questView(s,weekly,monday+day*7).count===0,'next week resets');
  check(Endless.valid(JSON.parse(JSON.stringify(s))),'round trip');
  check(!Endless.valid({...s,endless:{...s.endless,tiers:{harvest:4}}}),'reject malformed claims');
  check(Endless.badges.filter(b=>b.crop).length===5*Object.keys(CROPS).length,'five badges per plant');
  check(Endless.badges.some(b=>b.id==='set:region:farm'),'farm collection includes crops without regional tag');
  check(Endless.periods.filter(p=>p.mode==='day').reduce((n,p)=>n+p.reward,0)===2000,'daily cap');
  check(Endless.periods.filter(p=>p.mode==='week').reduce((n,p)=>n+p.reward,0)===6000,'weekly cap');
  return {quests:Endless.tiers.length+Endless.periods.length,tiers:Endless.tiers.length,badges:Endless.badges.length,crops:Object.keys(CROPS).length};
 })()`);
 console.log(report);
 await ev(`(()=>{
  const s=fresh(true);s.xp=950;s.claimed=['first'];s.badges=['level5'];s.home=HomeCore.fresh();s.home.level=1;s.home.name='Nhà An';
  s.farmProgress={total:{plant:10,harvest:22},varieties:['carrot'],periods:{},claimed:[]};
  localStorage.setItem(key,JSON.stringify(s));
 })()`);
 await page.reload();await wait();
 assert(await ev("!saveBlocked&&state.home.name==='Nhà An'&&state.badges[0]==='level5'&&state.claimed[0]==='first'"));
 for(const [width,height] of [[390,844],[844,390],[1366,768],[320,568],[360,800],[768,1024],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width,height});await wait();
  await click('#farmActions [data-feature=missions]');
  await page.selectOption('#endlessQuestMode','tiers');
  const tier=page.locator('#endlessQuestList .mission-row').filter({hasText:'Gieo ô đất'});
  if(width===390)await tier.getByRole('button').click();
  assert.match(await tier.innerText(),/Tầng II/);
  await page.selectOption('#endlessQuestMode','day');assert.equal(await page.locator('#endlessQuestList .mission-row').count(),3);
  await page.selectOption('#endlessQuestMode','week');assert.equal(await page.locator('#endlessQuestList .mission-row').count(),2);
  await click('#drawerClose');await wait();
  await ev("ExperienceUI.showFeature('achievements')");await wait();
  if(!await ev("$('endlessBadges').open"))await click('#endlessBadges summary');
  await page.selectOption('#endlessCrop','all');
  assert.equal(await page.locator('#endlessBadgeList .mission-row').count(),12);
  await click('#endlessBadgeNext');assert.match(await page.textContent('#endlessBadgePage'),/13–24/);
  await page.selectOption('#endlessCrop','carrot');assert.equal(await page.locator('#endlessBadgeList .mission-row').count(),5);
  await page.selectOption('#endlessRank','heritage');assert.equal(await page.locator('#endlessBadgeList .mission-row').count(),0);
  await page.selectOption('#endlessRank','all');
  await page.selectOption('#endlessStatus','ready');assert.equal(await page.locator('#endlessBadgeList .mission-row').count(),1);
  await page.selectOption('#endlessStatus','all');
  await click('#drawerClose');await wait();
 }
 await page.reload();await wait();
 assert(await ev("state.endless.tiers.sow===1&&state.farmProgress.total.plant===10&&state.badges.includes('level5')"));
 assert.deepEqual(errors,[]);
 console.log('Endless quest model, save, and panels OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
