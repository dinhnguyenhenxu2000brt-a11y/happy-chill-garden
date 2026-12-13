// Decorative world layer. No gameplay state changes or new interval.
let livingHomeVisible=true,livingVisible=true,livingRegionVisible=true,livingAtlasVisible=true,livingAvatarVisible=true,livingFrame=0,livingLast=0,livingRegionKey='';
const livingEffects=new Map();
function livingEnabled(){return state.livingMotion===true&&!environmentReducedMotion()&&!document.hidden;}
function livingFeedback(node,kind='panel'){
 if(!livingEnabled()||!node?.animate||!node.getClientRects().length)return;
 const rect=node.getBoundingClientRect();
 if(rect.bottom<=0||rect.top>=innerHeight||rect.right<=0||rect.left>=innerWidth)return;
 livingEffects.get(node)?.cancel();
 if(livingEffects.size>=4){
  const [old,animation]=livingEffects.entries().next().value;
  animation.cancel();livingEffects.delete(old);
 }
 const frames=kind==='reward'?
  [{boxShadow:'inset 0 0 0 2px #d6ad55'},{boxShadow:'inset 0 0 0 0 transparent'}]:
  kind==='item'?[{opacity:.65,scale:'.985'},{opacity:1,scale:'1'}]:[{opacity:.78},{opacity:1}];
 const animation=node.animate(frames,{duration:kind==='reward'?420:220,easing:'ease-out'});
 livingEffects.set(node,animation);
 const finish=()=>{if(livingEffects.get(node)===animation)livingEffects.delete(node);};
 animation.finished.then(finish,finish);
}
function livingClearEffects(){
 for(const effect of livingEffects.values())effect.cancel();
 livingEffects.clear();
}
function livingPhase(now){return now%60000/250;}
function livingBird(r,x,y,s=1){r.line([[x-8*s,y+2*s],[x-4*s,y-2*s],[x,y+1*s],[x+4*s,y-2*s],[x+8*s,y+2*s]],'#567469',1.6*s);}
function livingPerson(r,x,y,color){r.ellipse(x,y+2,8,3,'#354b3840');r.line([[x-2,y-8],[x-3,y],[x+1,y]],'#524c48',2);r.line([[x+2,y-8],[x+3,y]],'#524c48',2);r.ellipse(x,y-10,5,7,color);r.ellipse(x,y-20,4.5,5,'#f1cc9f');r.ellipse(x,y-23,5,2,'#866243');}
const residentPath=[[777,345],[765,373],[736,389]];
let livingGesture=null;
function livingReact(action,ids=[],crop){
 if(!livingCanDraw()||!FarmArt.ready||!['plant','water','harvest','fertilize','restore','compost'].includes(action))return;
 if(action==='harvest'&&crop){
  if(CROPS[crop]?.category==='flower')action='flower';
  else if(['tree','climber','fruit'].includes(BotanicalArt.profile(crop)?.form))action='fruit';
 }
 if(action==='compost')action='restore';
 const now=Date.now();
 const hit=renderer.hits.find(tile=>tile.index===ids[0]%farmSlots(state));
 const actor=livingResident(now);
 livingGesture={action,at:now,actor,flip:hit?hit.a<actor.x:actor.flip};
}
function livingResident(now){
 if(typeof FarmArt==='undefined'||!FarmArt.ready)return null;
 const motion=livingCanDraw();
 const seconds=now/1000;
 const environment=worldAt(now);
 const walk=motion?(1-Math.cos(seconds*.52)):0;
 const i=Math.min(residentPath.length-2,Math.floor(walk));
 const t=walk-i,amt=t;
 const [a,b]=[residentPath[i],residentPath[i+1]];
 const actor={x:a[0]+(b[0]-a[0])*amt,y:a[1]+(b[1]-a[1])*amt,
  flip:motion&&Math.sin(seconds*.52)>0,step:motion?Math.sin(walk*Math.PI*2):0,
  time:motion?now:0,wind:motion&&environment.weather===2?1.4:1,night:environment.night,
  breath:motion?Math.sin(seconds*2.2):0};
 if(motion&&livingGesture){
  const age=now-livingGesture.at,still=livingGesture.actor;
  if(age>=0&&age<500){
   const pose=Math.sin(Math.PI*age/500);
   return {...still,time:actor.time,flip:livingGesture.flip,step:0,breath:actor.breath,
    action:livingGesture.action,pose};
  }
  if(age>=500&&age<820){
   const t=(age-500)/320,ease=t*t*(3-2*t);
   return {...actor,x:still.x+(actor.x-still.x)*ease,y:still.y+(actor.y-still.y)*ease,step:actor.step*ease};
  }
 }
 livingGesture=null;
 return actor;
}
function livingView(r){
 const {left,top,right,bottom}=r.worldViewport();
 return (x,y,size=16)=>x+size>=left&&x-size<=right&&y+size>=top&&y-size<=bottom;
}
function drawLivingGround(r,w,now){
 const visible=livingView(r),motion=livingCanDraw();
 if(!FarmArt.ready||!motion)return;
 const time=now/1000,compact=environmentCompact();
 const streams=FarmArt.terrain.ripples,flowPeriod=FarmArt.assetFor('ripple').animation.period;
 r.ctx.save();FarmArt.clipWater(r.ctx);
 for(let i=0;i<streams.length;i++){
  if(compact&&i%2)continue;
  const [x,y,dx,dy]=streams[i];
  if(!visible(x,y,32))continue;
  const mix=(time*1000/flowPeriod+i*.31)%1;
  const size=4+Math.sin(mix*Math.PI)*9;
  FarmArt.waterRipple(r,x+dx*mix,y+dy*mix,size,w.night);
  if(w.weather===2&&i%3===0)r.ellipse(x-dx*.45,y-dy*.25,2+mix*6,.65,'#d9f2ed58');
  if(!compact&&i%3===1)r.line([[x+dx*mix-3,y+dy*mix+4],[x+dx*mix+2,y+dy*mix+3],[x+dx*mix+7,y+dy*mix+5]],
   w.season===1&&!w.night&&w.weather===0?'#ffedc88c':w.season===3?'#e0f6fc76':'#e8f6df63',1);
 }
 r.ctx.restore();
 if((w.season===0||w.season===2)&&!w.night){
  for(let i=0;i<(compact?3:6);i++){
   const x=103+(time*8+i*15)%125,y=171+i*19+Math.sin(time+i)*7;
   if(!visible(x,y))continue;
   if(w.season===0){
    r.ellipse(x,y,2.7,1.2,'#f4bdc6a0');r.ellipse(x+1.5,y-1.2,1.7,1,'#ffedf1a0');
   }else r.poly([[x-3,y],[x+1,y-2],[x+4,y],[x,y+2]],'#c68e54a8');
  }
 }
}
function drawLivingWorld(r,s,now){const w=worldAt(now),phase=livingCanDraw()?livingPhase(now):0;
 const night=SeasonalArt.phase(w.hour)==='night';
 if(typeof FarmArt!=='undefined'&&FarmArt.ready){
  if(night){
   const buildings=FarmArt.scene(s.home?.level||1).buildings;
   const lamps=[[650,153],...buildings.map(o=>[o.x,o.y-o.size*.26])];
   const visible=livingView(r);
   for(const [x,y] of lamps)if(visible(x,y,12)){
    if(livingCanDraw())r.ellipse(x,y,12+Math.sin(now/900+x)*1.7,9,'#ffce6b19');
    FarmArt.lampGlow(r,x,y);
   }
  }
  return;
 }
 // Outside the 25 interactive plots, aligned to the existing camera.
 r.line([[745,225],[785,245],[825,225]],'#d2bc83',13);r.line([[745,225],[785,245],[825,225]],'#ebd6a8',8);
 for(let i=0;i<4;i++){const x=765+i*18,y=230+i*8;r.ellipse(x,y+2,8,3,'#456b3d35');r.line([[x,y],[x,y-9]],'#477b4d',2);r.ellipse(x-3,y-9,3,3,w.season===3?'#d8e9eb':'#e4bd63');r.ellipse(x+3,y-10,3,3,w.season===0?'#e9a8c2':'#f4dda2');}
 // Resident path above crop rows, avatar is decorative (no tile interactions).
 livingPerson(r,700+Math.sin(phase*Math.PI/24)*17,220+Math.sin(phase*Math.PI/24)*8,'#8ca56a');
 if(night){for(const [x,y] of [[745,225],[825,225]]){r.line([[x,y],[x,y-24]],'#715b42',3);r.ellipse(x,y-25,12,10,'#ffdb6d35');r.ellipse(x,y-25,4,5,'#ffdf87');}}
 else if(w.weather!==2){for(let i=0;i<3;i++)livingBird(r,310+i*26+Math.sin(phase*Math.PI/30)*14,90+i%2*9,.85);}
}
// Original vector illustrations for the existing regions. Static, cached by syncLivingRegion.
const REGION_SCENES={
 farm:['#86aa76','#a9c78a','farm','#829e65'],village:['#89ad79','#c5d29a','market','#c78d61'],forest:['#648c69','#a3bf8b','forest','#87a46b'],jade:['#86ac83','#c2d2a2','rice','#c1b16a'],highland:['#91aa91','#b6c39b','terrace','#a6b76c'],cloud:['#779d86','#bfd0ac','tea','#71965a'],coast:['#92bbaa','#e0d2a5','orchard','#edab53'],woodhill:['#8fac78','#c8d5a0','orchard','#c4d17b'],silk:['#8fab85','#d2d8b0','silk','#a68aab'],silverpeak:['#a1b6bc','#dce5dd','alpine','#b8d7de'],flowerhamlet:['#8db17e','#d4dba7','flowers','#d39da8'],springwharf:['#98b58a','#d4d6a5','orchard','#e6c861'],saltmarsh:['#9fbdb2','#dfe5d5','salt','#a2d3cf'],moonwharf:['#88a997','#c4d2ab','orchard','#d1be6a'],riverbank:['#8daa81','#c5d1a2','orchard','#be7571'],peachhill:['#9fb88b','#d6d6af','orchard','#dba4b2']
};
function sceneTree(x,y,s=1,fruit='',season=1){const leaf=['#91b783','#6f9e70','#c3a268','#99b4ad'][season]||'#6f9e70',light=['#c1d7a0','#a1c18c','#e4c18c','#d5dfd4'][season]||'#a1c18c';return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="5" rx="23" ry="8" fill="#365b4e" opacity=".15"/><path d="M-4 3L-2 -34 4 -33 5 2Z" fill="#977858"/><path d="M0 -11l-12 -20M1 -19l13 -18" stroke="#977858" stroke-width="2"/><g class="living-tree" style="--tree-delay:-${(x+y)%9/2}s"><path d="M-22 -22Q-34 -36 -19 -48Q-22 -64 -4 -64Q12 -76 23 -58Q41 -49 29 -35Q32 -19 14 -19Q-4 -10 -22 -22Z" fill="${leaf}" stroke="#5d8969" stroke-width="1"/><path d="M-21 -41Q-28 -53 -9 -56Q-3 -70 12 -60Q29 -59 25 -44Q16 -32 6 -40Q-9 -30 -21 -41Z" fill="${light}"/><path d="M-17 -44q8 -8 14 -2m11 -7q8 -4 12 3m-24 19q8 -6 13 -3" stroke="#edf1ce" opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>${fruit?Array.from({length:7},(_,i)=>`<circle cx="${-18+i*6}" cy="${-34-(i*13)%21}" r="3.3" fill="${fruit}" stroke="#725a49" stroke-opacity=".22"/>`).join(''):''}</g></g>`;}
function sceneHouse(x,y,s=1,roof='#b88464',stall=false){return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="12" rx="52" ry="14" fill="#455e45" opacity=".14"/><path d="M-44 -33L0 -11 47 -34V8L0 30 -44 9Z" fill="#d9bf92" stroke="#9f8969"/><path d="M-44 -33L0 -11V30L-44 9Z" fill="#f2dfb7"/><path d="M-52 -32L-11 -77 40 -52 0 -7Z" fill="${roof}" stroke="#9e795f"/><path d="M-11 -77L39 -78 55 -33 40 -52Z" fill="#976b55"/><path d="M-46 -33L-10 -72 36 -50 0 -12" fill="none" stroke="#f2d1ad" stroke-width="2" opacity=".6"/>${Array.from({length:4},(_,i)=>`<path d="M${-39+i*9} ${-42-i*8}l47 24" stroke="#785a48" stroke-opacity=".25" fill="none"/>`).join('')}<path d="M-28 -10l15 8v23l-15 -8Z" fill="#83654d"/><path d="M10 -9l18 -9v14L10 5Z" fill="#a5d1d0" stroke="#f7e8cb" stroke-width="2"/><path d="M19 -14v14" stroke="#f7e8cb"/><path d="M-42 5l41 20 46 -22" fill="none" stroke="#aa8a64" stroke-width="2"/>${stall?'<path d="M-49 -12L-8 9 -8 22 -49 1Z" fill="#f4df9f"/><path d="M-49 -12l9 4v13l-9 -4m18 -4l9 4v13l-9 -4m18 -4l5 2v13l-5 -2" fill="#c78678"/><path d="M-48 0v19M-9 20v18" stroke="#927557" stroke-width="2"/>':''}<g pointer-events="none"><path d="M-44 8L0 30 46 7" stroke="#8b654c" stroke-width="3" fill="none"/><path d="M7 6L30 -6" stroke="#956d4e" stroke-width="3"/>${stall?'<path d="M5 10L36 -6V6L5 22Z" fill="#416d60" stroke="#ffdb9d"/><path d="M15 14q0 -9 11 -10q0 8 -11 10" fill="#e5ecad"/>':'<path d="M-31 15L-12 24 -18 28 -37 19Z" fill="#b59675"/><path d="M-32 -12L-11 -2" stroke="#895741" stroke-width="3"/><circle cx="-17" cy="10" r="1.6" fill="#f7cb6e"/>'}</g></g>`;}
function sceneBed(x,y,mode,color){let rows='';for(let j=0;j<3;j++)for(let i=0;i<5;i++){const a=-34+i*13+j*8,b=-8-i*6+j*7;rows+=`<g transform="translate(${a} ${b})"><path d="M0 2Q-8 -7 -5 -10Q0 -9 1 -2Q6 -12 9 -7Q6 0 0 2" fill="#6c9862"/><path d="M0 1v-8" stroke="#557f55" stroke-width="1"/>${mode==='flowers'?`<circle cy="-9" r="4" fill="${color}"/><circle cy="-9" r="1.3" fill="#e6c678"/>`:mode==='rice'||mode==='tea'||mode==='terrace'?`<path d="M0 -7l-3 -5m3 5l3 -6" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`:`<ellipse cx="3" cy="-2" rx="3" ry="2.5" fill="${color}"/>`}</g>`;}return `<g transform="translate(${x} ${y})"><path d="M-60 -3L12 -39 64 -13 -7 23Z" fill="#8b7556" stroke="#b9a27b" stroke-width="3"/><path d="M-60 -3L-7 23 64 -13V-8L-7 29 -60 2Z" fill="#aa8f6a"/>${rows}</g>`;}
function sceneLantern(x,y){return `<g transform="translate(${x} ${y})"><path d="M0 4V-30l8 -4" stroke="#927457" stroke-width="2.7" fill="none"/><rect x="4" y="-35" width="8" height="12" rx="2" fill="#edc77d" stroke="#a88956"/><path d="M3 -35h10" stroke="#987755" stroke-width="2"/></g>`;}
function livingRegionArt(id,season=1,appearance){const [grass,light,mode,accent]=REGION_SCENES[id]||REGION_SCENES.farm;const water=['jade','coast','springwharf','saltmarsh','moonwharf','riverbank'].includes(id),mountain=['highland','silverpeak','cloud'].includes(id),orchard=mode==='orchard',snow=season===3||mode==='alpine',pal=snow?'#dce5db':season===2?'#d6c69a':light;
 let out=`<svg viewBox="0 0 640 310" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="640" height="310" fill="${pal}"/><path d="M0 70Q70 10 145 42T310 24T470 39T640 14V150H0Z" fill="${grass}" opacity=".82"/><path d="M0 120Q96 45 190 96T390 70T640 70V310H0Z" fill="${grass}"/><g class="living-clouds" fill="#fff8e1" opacity=".3"><ellipse cx="115" cy="36" rx="57" ry="13"/><ellipse cx="497" cy="42" rx="68" ry="15"/></g><path d="M-20 222L337 40 676 211 320 387Z" fill="${pal}" stroke="#b5c3a0" stroke-width="3"/>`;
 if(mountain)out+=`<path d="M-30 93L70 5 127 51 185 -8 279 88 350 19 450 100Z" fill="#799c9b"/><path d="M70 5l-25 39 28 -12 20 11zM185 -8l-39 40 39 -13 33 19zM350 19l-27 33 26 -10 27 10z" fill="#e4ebe2"/>`;
 if(water)out+=`<path d="M-25 147Q90 190 160 133T333 102Q430 112 484 65T655 48L665 110Q560 91 492 122T332 155Q236 159 166 191T-25 212Z" fill="#8bbfc2" stroke="#d7e3c5" stroke-width="7"/><path class="living-water" d="M-10 174Q90 209 170 157T330 128Q430 138 489 90T648 79" fill="none" stroke="#e1f2e5" stroke-width="2" stroke-dasharray="22 14 7 19"/>`;
 out+=`<path d="M-20 297L430 71 670 192M102 40L540 263" fill="none" stroke="#b6a07c" stroke-width="29" stroke-linejoin="round"/><path d="M-20 297L430 71 670 192M102 40L540 263" fill="none" stroke="#e5d5ae" stroke-width="24" stroke-linejoin="round"/>`;
 for(let i=0;i<110;i++){const x=12+(i*97)%614,y=12+(i*43)%284;out+=`<path d="M${x} ${y}l4 -3 4 2" fill="none" stroke="#f0edc8" stroke-opacity=".52" stroke-width="1.7" stroke-linecap="round"/>`;}
 // Small engraved paving stones and layered plants give depth without filters or raster assets.
 for(let j=0;j<2;j++)for(let i=0;i<24;i++){const t=i/24,x=j===0?(-20+450*t):(102+438*t),y=j===0?(297-226*t):(40+223*t);out+=`<path d="M${x-6} ${y+3}l10 -5 9 4 -10 5Z" fill="${i%3===0?'#cbb995':'#ead9b5'}" stroke="#b9a687" stroke-width=".6" opacity=".68"/>`;}
 for(let i=0;i<38;i++){const x=8+(i*67)%624,y=21+(i*71)%274;if((x>105&&x<535)&&(y>65&&y<260))continue;out+=`<g transform="translate(${x} ${y})"><ellipse cy="2" rx="10" ry="4" fill="#637e5933"/><path d="M-9 1q-3 -8 4 -8q3 -8 9 -3q9 -1 9 8q-6 4 -22 3Z" fill="${snow?'#a8c0ae':'#7f9f70'}"/><path d="M-5 -3q2 -5 7 -3m2 1l4 3" stroke="#c8d4a1" stroke-width="1.5" fill="none"/>${i%3===0?`<circle cx="-4" cy="-5" r="2" fill="${accent}"/><circle cx="5" cy="-7" r="2" fill="#f5e4ba"/>`:''}</g>`;}
 if(water)out+=`<g transform="translate(305 136)"><path d="M-36 -4L-8 -18 35 4 7 19Z" fill="#c6a37a" stroke="#967657" stroke-width="2"/>${Array.from({length:6},(_,i)=>`<path d="M${-33+i*7} ${-5+i*3.7}l27 -13" stroke="#987857" stroke-width="1.3"/>`).join('')}<path d="M-35 -5v-13l27 -13 44 22v13M7 19V5l29 -14" fill="none" stroke="#ac8962" stroke-width="3"/></g>`;
 const objects=[];const add=(y,svg)=>objects.push([y,svg]);
 for(const [x,y,s] of [[23,94,.9],[89,73,.8],[544,63,.9],[602,112,1],[45,246,1.1],[586,268,.9],[110,287,.75]])add(y,sceneTree(x,y,s,'',snow?3:season));
 if(mode==='forest'){for(let i=0;i<11;i++){const x=100+i%4*49,y=118+Math.floor(i/4)*40;add(y,sceneTree(x,y,.8+i%3*.13,'',season));}}
 else if(mode==='salt'||mode==='alpine'){for(let i=0;i<6;i++){const x=100+i%3*64,y=190+Math.floor(i/3)*37;add(y,`<g transform="translate(${x} ${y})"><ellipse rx="27" ry="12" fill="${mode==='salt'?'#ecede1':'#a4b5b5'}" stroke="#b1c3b7"/><path d="M-13 3l-5 -10 13 -7 11 7 -2 10Z" fill="#91a9ab"/><path d="M4 5q-12 -18 -2 -16q10 -13 12 2q10 -4 9 5Z" fill="${accent}" stroke="#829e95"/></g>`);}}
 else if(orchard){for(let i=0;i<8;i++){const x=126+(i%4)*54+(Math.floor(i/4)*19),y=147+Math.floor(i/4)*61-(i%4)*5;add(y,sceneTree(x,y,.72,accent,season));}}
 else if(mode==='market'||mode==='silk'){for(const [x,y,s] of [[205,95,.75],[370,107,.86],[465,158,.8]])add(y,sceneHouse(x,y,s,mode==='silk'?'#a38cab':'#bb8464',true));for(let i=0;i<4;i++){const x=180+i*42,y=210-i*10;add(y,`<g transform="translate(${x} ${y})"><ellipse rx="17" ry="7" fill="#a68a63"/><path d="M-13 -3l3 13h20l3 -13" fill="#bf9d72" stroke="#987957"/><ellipse cy="-3" rx="13" ry="5" fill="#e2c58a"/><circle cx="-4" cy="-5" r="4" fill="#c48765"/><circle cx="5" cy="-5" r="4" fill="#8faa69"/></g>`);}}
 else {for(let i=0;i<6;i++){const x=123+i%3*92+Math.floor(i/3)*42,y=170-i%3*18+Math.floor(i/3)*62;add(y,sceneBed(x,y,mode,accent));}}
 if(mode==='market'||mode==='silk')for(const [x,y,c] of [[148,229,'#c68c80'],[249,247,'#83aaa2'],[392,206,'#c8a866']])add(y,`<g transform="translate(${x} ${y})"><ellipse cy="7" rx="27" ry="10" fill="#546e5030"/><path d="M-22 -7L4 6 22 -3V12L4 22 -22 9Z" fill="#bf9b72" stroke="#8e765a"/><path d="M-22 -7L4 6 22 -3 0 -16Z" fill="#e3c69c"/><path d="M-20 2V-27M20 -2V-31M3 15V-15" stroke="#927759" stroke-width="2"/><path d="M-30 -27L-8 -43 29 -24 4 -8Z" fill="${c}" stroke="#a68a6a"/><path d="M-22 -32L12 -14M-12 -39L23 -20" stroke="#f2e2b9" stroke-width="4" opacity=".8"/><circle cx="-10" cy="-3" r="3" fill="#d48660"/><circle cx="0" cy="1" r="3" fill="#90aa67"/></g>`);
 add(83,sceneHouse(485,83,.83,mode==='alpine'?'#8ea6b7':'#b58061'));add(124,sceneHouse(416,124,.75,'#83a9a8'));if(mode!=='market'&&mode!=='silk')add(218,sceneHouse(505,218,.65,'#bd9871'));
 for(const [x,y] of [[356,163],[475,233]])add(y,sceneLantern(x,y));
 add(244,`<g class="living-walker" transform="translate(339 244)"><g>${appearance?avatarSVG(appearance).replace('<svg ','<svg data-player x="-17" y="-42" width="34" height="44" '):'<ellipse cy="3" rx="9" ry="4" fill="#48674733"/><path d="M-3 -7l-2 10M3 -7l2 10" stroke="#65584b" stroke-width="3"/><rect x="-6" y="-20" width="12" height="16" rx="5" fill="#b78b70"/><circle cy="-24" r="6" fill="#efcfa8"/><path d="M-9 -28H9" stroke="#957351" stroke-width="4"/>'}</g></g>`);
 out+=objects.sort((a,b)=>a[0]-b[0]).map(o=>o[1]).join('');
 if(id==='village')out+=festivalBunting(331,192);
 out+=`<g class="living-bird" fill="none" stroke="#59796c" stroke-width="1.8" stroke-linecap="round"><path d="M245 37q6 -5 12 0q6 -5 12 0M280 28q5 -4 10 0q5 -4 10 0"/></g></svg>`;return out;}
function festivalBunting(x,y){
 const flags=['#cf826d','#e4b858','#6ca693','#a795bc'];
 return `<g class="atlas-festival" transform="translate(${x} ${y})">
 <path d="M-43 21v-43m86 43v-43M-43 -20Q0 3 43 -20" fill="none" stroke="#81674d" stroke-width="2.7"/>
 <g class="festival-flags">${flags.map((color,i)=>`<path d="M${-36+i*19} ${-17+(i===1||i===2?7:0)}l14 4-8 10Z" fill="${color}" stroke="#fff1cc" stroke-width=".75"/>`).join('')}</g>
 <ellipse cx="-43" cy="-21" rx="4.5" ry="6" fill="#ffe0a1"/><ellipse cx="43" cy="-21" rx="4.5" ry="6" fill="#ffe0a1"/>
 </g>`;
}
function atlasLandscape(season){
 const p=SeasonalArt.themes[season],cold=season===3;
 const river='M633 -40C616 41 557 97 563 186S607 285 572 352S578 459 626 524S615 632 560 721';
 const roads='M96 240Q146 184 241 169Q321 169 392 122Q468 116 513 163M241 169Q262 239 369 289L583 289Q675 283 757 273T921 331M185 438Q218 371 369 289Q430 341 428 430L611 507Q703 519 774 512T913 456M96 574Q141 530 185 438M270 591Q318 527 428 430M463 613Q498 567 611 507M698 609Q722 565 774 512M757 273Q800 227 878 153M921 331Q931 382 913 456';
 const bridges=[[583,289,-3],[611,507,19]];
 const mark=(d,stroke,width,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
 const tree=(x,y,scale,fruit='')=>{
  const svg=sceneTree(x,y,scale,fruit,season);
  return scale>=.69||Math.round(x+y)%5===0?svg.replace('class="living-tree"',`class="living-tree" data-atlas-x="${x}" data-atlas-y="${y}"`):svg.replace('class="living-tree"','');
 };
 const terrace=(x,y,w,h)=>`<path d="M${x-w} ${y}l${w} ${-h} ${w} ${h} ${-w} ${h}Z" fill="${p.grass[1]}" stroke="${p.grass[0]}" stroke-width="3"/>`;
 let ground='';
 for(let i=0;i<108;i++){
  const x=(23+i*173)%1000,y=(21+i*107)%680;
  ground+=cold?`<ellipse cx="${x}" cy="${y}" rx="${3+i%6}" ry="2" fill="${p.detail}"/>`:
   mark(`M${x-4} ${y}q3 -6 4 0q2 -6 5 -2`,i%3?p.tree[1]:p.petal,1.4,'opacity=".42"');
 }
 const accents=[[65,195,21],[235,306,30],[350,401,34],[475,476,27],[692,317,37],[861,430,26],[705,568,20],[166,616,30],[315,523,22]];
 ground+=accents.map(([x,y,r],i)=>`<g transform="translate(${x} ${y})">
 <ellipse rx="${r}" ry="${Math.round(r*.37)}" fill="${p.tree[2]}" opacity=".43"/>
 <ellipse cx="-6" cy="-3" rx="${Math.round(r*.63)}" ry="${Math.round(r*.25)}" fill="${p.grass[0]}" opacity=".55"/>
 ${[-1,0,1].map(j=>`<path d="M${j*r*.58-7} ${j-2}q5 -7 13 0m-8 4q3 -3 7 -1" fill="none" stroke="${cold?'#fffdf8':p.tree[1]}" stroke-width="1.4" opacity=".65"/>`).join('')}
 ${i%2?`<circle cx="8" cy="1" r="2.7" fill="${p.petal}"/>`:''}</g>`).join('');
 const objects=[];
 const add=(depth,art)=>objects.push([depth,art]);
 for(const [cx,cy,n] of [[52,115,8],[134,326,7],[329,216,9],[464,264,8],[706,106,8],[834,210,6],[893,573,9],[61,476,9],[363,665,8],[766,398,9],[944,641,7]]){
  for(let i=0;i<n;i++){
   const x=cx+(i*37)%84-42,y=cy+(i*25)%63-31;
   if(Object.values(ATLAS_POS).some(([px,py])=>Math.hypot(px-x,py-y)<54))continue;
   add(y,tree(x,y,.38+(i%5)*.06));
  }
 }
 for(const [id,[x,y]] of Object.entries(ATLAS_POS)){
  const [, ,mode,accent]=REGION_SCENES[id];
  const foot=y-15;
  let art='';
  switch(mode){
   case 'alpine':
    art=`<path d="M${x-63} ${foot+3}l41 -66 20 21 25 -48 34 93Z" fill="#899f9a" stroke="#637f75" stroke-width="2"/><path d="M${x-37} ${foot-29}l15 -34 16 18-12 -3-10 9ZM${x+10} ${foot-64}l13 -23 14 38-15 -13-8 5Z" fill="#f0f3e2"/>`;break;
   case 'forest':
    art=tree(x-24,foot-9,.79)+tree(x+22,foot-7,.89)+tree(x-4,foot+4,.96);break;
   case 'salt':
    art=[[-22,-23],[12,-33],[-5,-4],[29,-15]].map(([dx,dy],i)=>`<path d="M${x+dx-20} ${foot+dy}l20 -10 21 11-20 11Z" fill="${i%2?'#a4c8bc':'#dde5ce'}" stroke="#779d8d" stroke-width="2"/>`).join('');break;
   case 'terrace':
   case 'tea':
    art=[-43,-27,-10].map((dy,i)=>terrace(x+i*6,foot+dy,43+i*6,16)).join('')+
     sceneHouse(x+30,foot-19,.42,mode==='tea'?'#668a80':'#626f79');break;
   case 'market':
   case 'silk':
    art=sceneHouse(x-30,foot-16,.71,mode==='silk'?'#9583a3':'#bd7257',true)+
     sceneHouse(x+31,foot-6,.59,mode==='silk'?'#789d9a':'#b9824e',true)+sceneLantern(x+58,foot+14);break;
   case 'orchard':
    art=tree(x-32,foot-1,.56,accent)+tree(x+19,foot-7,.69,accent)+tree(x+37,foot+1,.42,accent);
    if(['coast','springwharf','moonwharf'].includes(id)){
     art=sceneHouse(x-2,foot-16,.48,id==='moonwharf'?'#7e8ba7':'#b38d5f')+art+
      `<path d="M${x+36} ${foot+12}l37 -6 16 9-37 7Z" fill="#c29b72" stroke="#936d4d" stroke-width="2"/>`;
    }
    break;
   default:
    art=`<g transform="translate(${x-11} ${foot-2}) scale(.66)">${sceneBed(0,0,mode,accent)}</g>`+
     sceneHouse(x+31,foot-18,mode==='farm'?.65:.44,mode==='farm'?'#628695':mode==='rice'?'#a78b59':'#bf8197');
  }
  const windows=['farm','village','silk','coast','moonwharf','springwharf'].includes(id)?
   `<ellipse class="atlas-lamp" cx="${x+(id==='farm'?42:id==='village'||id==='silk'?41:7)}" cy="${foot-12}" rx="6" ry="3" fill="#ffe3a0"/>`:'';
  add(foot,`<g data-landmark="${id}">${art}${windows}</g>`);
 }
 const bridge=([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-40" y="-12" width="80" height="24" rx="3" fill="#9b7852"/><path d="M-39 -9h78v15h-78Z" fill="#c8a57a"/><path d="M-31 -9v15m10 -15v15m10 -15v15m10 -15v15m10 -15v15m10 -15v15m10 -15v15" stroke="#937451" opacity=".67"/><path d="M-41 -13h82M-41 8h82" stroke="#866747" stroke-width="3"/></g>`;
 const waterRipples=Array.from({length:12},(_,i)=>`<ellipse cx="${492+i%4*13}" cy="${570+Math.floor(i/4)*9}" rx="${5+i%4*3}" ry="2" fill="none" stroke="#e1f4eb" opacity=".42"/>`).join('');
 const drift=Array.from({length:18},(_,i)=>cold?`<circle cx="${(i*79+35)%1000}" cy="${(i*51+15)%680}" r="${2+i%3}" fill="#fffdf1"/>`:
  mark(`M${(i*79+35)%1000} ${(i*51+15)%680}l-6 14`,'#eaf8f7',2.3)).join('');
 const leaves=Array.from({length:13},(_,i)=>`<path d="M${(i*103+20)%1000} ${(i*71+36)%680}q7 -5 11 0q-5 6 -11 0" fill="${p.petal}"/>`).join('');
 return `<svg viewBox="0 0 ${ATLAS_WORLD.width} ${ATLAS_WORLD.height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><linearGradient id="valley-meadow" x2=".72" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${p.grass[0]}"/><stop offset="1" stop-color="${p.grass[1]}"/></linearGradient><linearGradient id="valley-stream" x2=".86" y2="1"><stop stop-color="${p.water[0]}"/><stop offset="1" stop-color="${p.water[1]}"/></linearGradient></defs>
 <g class="atlas-terrain"><rect width="1000" height="680" fill="url(#valley-meadow)"/><path d="M0 220Q120 185 180 100T405 31Q570 4 625 -20H0Z" fill="${p.tree[1]}" opacity=".48"/><path d="M0 163Q88 141 166 59T406 7L448 -15H0Z" fill="${p.tree[0]}" opacity=".36"/><path d="M690 0Q726 32 821 69T1000 81V0Z" fill="#7e9b95" opacity=".43"/><path d="M-15 672Q125 551 302 639T690 685M750 655Q857 555 1020 554" fill="none" stroke="${p.tree[1]}" stroke-width="53" opacity=".30"/>${ground}</g>
 <g class="atlas-roads">${mark(roads,'#977e53',20,'opacity=".38"')}${mark(roads,p.path,16)}${mark(roads,'#faf1d7',1.4,'stroke-dasharray="2 8" opacity=".68"')}</g>
 <g class="atlas-water"><path d="M541 520Q496 517 471 550T486 607Q527 616 577 588T624 537Z" fill="url(#valley-stream)" stroke="${p.grass[0]}" stroke-width="8"/>${mark(river,p.grass[0],66)}${mark(river,'url(#valley-stream)',55)}${mark(river,'#f0ffec',41,'opacity=".13"')}${mark(river,'#e4f7ef',2.3,'stroke-dasharray="21 47 9 32" class="living-water" opacity=".74"')}${waterRipples}</g>
 <g class="atlas-structures">${bridges.map(bridge).join('')}${objects.sort((a,b)=>a[0]-b[0]).map(([,svg])=>svg).join('')}</g>
 ${festivalBunting(428,404)}
 <g class="living-clouds atlas-clouds" fill="#fcf9e6"><ellipse cx="210" cy="78" rx="57" ry="14"/><ellipse cx="685" cy="216" rx="53" ry="12"/><ellipse cx="916" cy="83" rx="63" ry="14"/></g>
 <g class="atlas-precip">${drift}</g>${season===0||season===2?`<g class="atlas-drift">${leaves}</g>`:''}
 </svg>`;
}
function syncLivingRegion(now=Date.now()){
 const node=$('livingRegion');
 if(!node||!$('mapPanel').open)return;
 const id=activeRegion,w=worldAt(now),appearance=CharacterCore.get(state),key=id+':'+w.season+':'+CharacterArt.signature(appearance);
 if(key!==livingRegionKey){
  livingRegionKey=key;
  node.innerHTML=livingRegionArt(id,w.season,appearance);
 }
 SeasonalArt.ui(node,w);
 if(id==='village'){
  const festival=String(festivalWindowAt(now).active);
  if(node.dataset.festival!==festival)node.dataset.festival=festival;
 }else if(node.dataset.festival)delete node.dataset.festival;
 const name=REGIONS.find(v=>v.id===id).name,phase=SeasonalArt.lights[SeasonalArt.phase(w.hour)][4];
 setText('livingRegionInfo',name+' · '+SEASONS[w.season].name+' · '+phase+' · '+worldWeatherLabel(w));
}
function livingActive(){
 return livingEnabled()&&!$('featureDrawer')?.open;
}
function livingCanDraw(){
 return livingActive()&&livingVisible&&!$('farmArea').hidden;
}
// The standalone comparison runs on the same bounded clock as the farm.
function livingLoop(t){
 livingFrame=0;
 if(!livingCanDraw())return;
 if(t-livingLast>=(environmentCompact()?250:100)){livingLast=t;requestDraw(true);}
 livingFrame=requestAnimationFrame(livingLoop);
}
function syncLivingFrame(){
 if(livingCanDraw()){
  if(!livingFrame)livingFrame=requestAnimationFrame(livingLoop);
 }else if(livingFrame){
  cancelAnimationFrame(livingFrame);livingFrame=0;
 }
}
function syncLivingWorld(now=Date.now()){
 const motion=state.livingMotion===true;
 const mapOpen=livingActive()&&$('mapPanel').open&&!$('mapPanel').hidden;
 document.body.classList.toggle('living-motion',mapOpen&&livingAtlasVisible);
 if($('mapPanel').open&&!$('mapPanel').hidden)syncAtlasEnvironment(now);
 document.body.classList.toggle('living-region-motion',mapOpen&&livingRegionVisible);
 document.body.classList.toggle('living-ui-motion',livingEnabled());
 document.body.classList.toggle('living-avatar-motion',livingActive()&&livingAvatarVisible);
 const homeOpen=$('homePanel').open&&!$('homePanel').hidden;
 document.body.classList.toggle('living-home-motion',homeOpen&&livingEnabled()&&livingHomeVisible);
 if(homeOpen)syncHomeEnvironment(now);
 if(!livingEnabled())livingClearEffects();
 else for(const [node,animation] of livingEffects)if(!node.getClientRects().length){animation.cancel();livingEffects.delete(node);}
 const toggle=$('livingToggle');
 if(toggle.getAttribute('aria-pressed')!==String(motion))toggle.setAttribute('aria-pressed',String(motion));
 if(toggle.disabled!==saveBlocked)toggle.disabled=saveBlocked;
 setText('livingToggle',motion?'Tắt chuyển động trong Game':'Bật chuyển động trong Game');
 setText('livingStatus',environmentReducedMotion()?'Thiết bị yêu cầu giảm chuyển động.':motion?
  'Chuyển động khi thấy cảnh. Tối đa '+(environmentCompact()?4:10)+' lần vẽ/giây cho hiệu ứng ở ruộng.':
  'Chế độ tĩnh · tiết kiệm pin');
 const village=$('livingVillage'),locked=!regionOpen(state,'village');
 if(village.disabled!==locked)village.disabled=locked;
 syncLivingRegion(now);
 syncLivingFrame();
}
function initLivingWorld(){
 $('livingToggle').onclick=()=>{
  if(saveBlocked)return;
  state.livingMotion=state.livingMotion!==true;
  save();syncLivingWorld();requestDraw();
 };
 $('livingVillage').onclick=()=>{
  if(!regionOpen(state,'village'))return;
  ExperienceUI.switchArea('map',true);visitRegion('village');
 };
 if('IntersectionObserver' in window){
  livingHomeVisible=false;livingVisible=false;livingRegionVisible=false;livingAtlasVisible=false;livingAvatarVisible=false;
  const obs=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(e.target===$('farm'))livingVisible=e.isIntersecting;
    else if(e.target===$('worldAtlas'))livingAtlasVisible=e.isIntersecting;
    else if(e.target===$('characterArt'))livingAvatarVisible=e.isIntersecting;
    else if(e.target===$('homeRoomArt'))livingHomeVisible=e.isIntersecting;
    else livingRegionVisible=e.isIntersecting;
   }
   syncLivingWorld();
  });
  obs.observe($('farm'));obs.observe($('regionScene'));obs.observe($('worldAtlas'));obs.observe($('characterArt'));obs.observe($('homeRoomArt'));
 }
 document.addEventListener('visibilitychange',()=>syncLivingWorld());
 environmentMotionQuery?.addEventListener?.('change',()=>{syncLivingWorld();requestDraw();});
}
