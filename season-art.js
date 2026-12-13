// 1.7.20 — deterministic atmosphere; art only, no timers or gameplay writes.
const SeasonalArt=(()=>{
 const themes=[
 {sky:['#c7e3e2','#f1ead8'],grass:['#e6efc5','#9fbf82'],tree:['#689264','#94b47d','#c2ce96','#edb8c9'],detail:'#edc5cf99',water:['#c5e8de','#80bbbf'],path:'#e7d9b1',petal:'#f4c6d7'},
 {sky:['#b5dce1','#e9edc5'],grass:['#d9e9a9','#8db773'],tree:['#497c52','#6e9b61','#91bc76','#c1d894'],detail:'#d9e7a580',water:['#bae5df','#68b6bb'],path:'#e7d7ab',petal:'#f9e2a1'},
 {sky:['#c7dcdf','#f3dfb5'],grass:['#eedeb0','#c4a872'],tree:['#9a7047','#c18c50','#dfa95d','#f5d58d'],detail:'#d5a367aa',water:['#d3e0d6','#86b9bd'],path:'#e6cfa5',petal:'#d88e4e'},
 {sky:['#c4dbe3','#edf3ed'],grass:['#f0f5ef','#c2d7d4'],tree:['#668981','#87a7a0','#b4cbc1','#edf4ed'],detail:'#ffffffcc',water:['#d7edf0','#9abec9'],path:'#e4e3d4',petal:'#fffdf4'}];
 const lights={dawn:['#f5be9d',.15,'#819cae',.12,'Bình minh'],day:['#fff6c7',.045,'#b4c9a1',.02,'Ban ngày'],dusk:['#eeb17b',.20,'#786e9e',.14,'Hoàng hôn'],night:['#243e63',.26,'#647b96',.115,'Ban đêm']};
 const phase=h=>h<5||h>=19?'night':h<7?'dawn':h<17?'day':'dusk';
 const morningMist=w=>w.weather===1&&(phase(w.hour)==='dawn'||(w.season===3&&w.hour===7));
 const precipitation=w=>w.weather===2?(w.season===3?'snow':'rain'):w.weather===1?'cloud':'clear';
 function ground(r,season){const p=themes[season],c=r.ctx;c.save();
 // Peripheral grass texture only: no detail over interactive planting beds.
 for(let i=0;i<90;i++){const side=i%2,x=side?830+(i*37)%150:20+(i*37)%120,y=160+(i*53)%430;if((x<240&&y>340&&y<480)||(x>740&&y>365&&y<550))continue;
  if(season===3){r.ellipse(x,y,5+i%6,2+i%3,'#ffffffa0');r.ellipse(x+4,y-1,3,1,'#eaf4f6');}
  else if(season===2){r.poly([[x-4,y],[x+1,y-3],[x+5,y],[x,y+3]],i%2?'#d99b55':'#bc8050');r.line([[x-3,y+1],[x+3,y-1]],'#93674480',.7);}
  else {
   r.line([[x-3,y],[x,y-4],[x+2,y]],season===0?'#8bae74':'#719a65',1);
   if(i%3===0)r.ellipse(x,y-4,2,1.5,p.petal);
   if(season===0&&i%7===0){
    r.ellipse(x-2,y-5,1.8,1.3,'#ffe1e7');r.ellipse(x+2,y-5,1.8,1.3,'#ffe1e7');
    r.ellipse(x,y-5,1,1,'#e7bc70');
   }else if(season===1&&i%4===0)r.line([[x-4,y+2],[x+6,y+3]],'#587d4b3c',1.5);
  }}
 c.restore();}
 function roof(r){if(r.groundSeason!==3)return;r.poly([[-68,-50],[-31,-100],[36,-70],[32,-64],[-31,-93],[-61,-44]],'#f2f8f5','#d1e4e5');r.poly([[-31,-100],[38,-101],[71,-49],[65,-50],[35,-94],[-23,-94]],'#e0eeee');}
 // Crossfade in four deterministic steps on the existing game tick.
 const FADE_MS=20000;
 function atmosphere(w,now,reduced=false){
  const light=phase(w.hour),precip=precipitation(w);
  const seasonLength=SEASON_DAYS*WORLD_DAY,seasonAge=now%seasonLength;
  const seasonMix=reduced||now<seasonLength?4:Math.min(4,Math.floor(seasonAge/FADE_MS*4));
  const lightMix=reduced?4:Math.min(4,Math.floor(now%(WORLD_DAY/24)/FADE_MS*4));
  const weatherMix=reduced?4:Math.min(4,Math.floor(now%WEATHER_SLOT/FADE_MS*4));
  const oldLight=lightMix<4?phase((w.hour+23)%24):light;
  const oldPrecip=weatherMix<4?precipitation(worldAt(Math.max(0,now-now%WEATHER_SLOT-1))):precip;
  return {
   light,oldLight,lightMix:oldLight===light?4:lightMix,
   seasonMix,precip,oldPrecip,weatherMix:oldPrecip===precip?4:weatherMix
  };
 }
 function wash(c,gradient,width,height,alpha){
  if(!alpha)return;
  const g=c.createLinearGradient(0,0,760,height);
  g.addColorStop(0,rgba(gradient[0],gradient[1]*alpha));
  g.addColorStop(1,rgba(gradient[2],gradient[3]*alpha));
  c.fillStyle=g;c.fillRect(0,0,width,height);
 }
 // Reuse paths for the current canvas size while choosing the same static particle positions.
 let weatherGeometry='',weatherPaths={};
 function precipitationPath(weather,width,height,compact){
  const geometry=width+':'+height+':'+compact;
  if(geometry!==weatherGeometry){weatherGeometry=geometry;weatherPaths={};}
  if(weatherPaths[weather])return weatherPaths[weather];
  const path=new Path2D(),rain=weather==='rain';
  for(let i=0;i<(rain?(compact?24:44):(compact?21:38));i++){
   const x=(i*.61803398875+.04)%1*width,y=(i*(rain?79:73)+17)%height;
   if(rain){
    path.moveTo(x,y);path.lineTo(x-4,y+8+i%4);
   }else{
    const radius=1+i%3*.38;
    path.moveTo(x+radius,y);path.arc(x,y,radius,0,Math.PI*2);
   }
  }
  return weatherPaths[weather]=path;
 }
 function movingPrecip(c,weather,width,height,compact,time){
  const rain=weather==='rain',count=Math.round((compact?18:36)*Math.min(1.55,width/760));
  c.beginPath();
  for(let i=0;i<count;i++){
   const drift=time*(rain?198:27);
   const x=((i*.61803398875+.04)%1*width+(rain?-(drift%230)*.24:Math.sin(time+i)*9)+width)%width;
   const y=(i*79+17+drift)%height;
   if(rain){c.moveTo(x,y);c.lineTo(x-4,y+9+i%4);}
   else{
    const radius=1+i%3*.35;
    c.moveTo(x+radius,y);c.arc(x,y,radius,0,Math.PI*2);
   }
  }
  if(rain)c.stroke();else c.fill();
 }
 function driftingClouds(c,now,width,compact,night){
  if(night)return;
  const time=now/2500;
  c.fillStyle='#fffaf01b';
  c.beginPath();
  for(let i=0;i<(compact?2:3);i++){
   const x=(time+i*width/3)%(width+190)-95,y=22+i*16;
   c.moveTo(x+70,y);c.ellipse(x,y,70,14,0,0,Math.PI*2);
  }
  c.fill();
 }
 function weatherLayer(r,weather,width,height,alpha,compact,time){
  if(weather==='clear'||!alpha)return;
  const c=r.ctx;
  c.globalAlpha=alpha;
  const colors=FarmArt.assetFor(weather)?.colors;
  if(!colors)return;
  wash(c,colors.wash,width,height,1);
  if(weather==='rain'){
   c.strokeStyle=colors.particle;c.lineWidth=1.15;
   if(time===null)c.stroke(precipitationPath(weather,width,height,compact));
   else movingPrecip(c,weather,width,height,compact,time);
  }else if(weather==='snow'){
   c.fillStyle=colors.particle;
   if(time===null)c.fill(precipitationPath(weather,width,height,compact));
   else movingPrecip(c,weather,width,height,compact,time);
  }
 }
 function light(r,w,now){
  const c=r.ctx,a=atmosphere(w,now,environmentReducedMotion()),scale=r.raster||1,width=r.frameWidth||760,height=r.frameHeight||460;
  c.save();c.setTransform(scale,0,0,scale,0,0);
  wash(c,lights[a.oldLight],width,height,1-a.lightMix/4);
  wash(c,lights[a.light],width,height,a.lightMix/4);
  const compact=environmentCompact();
  const motion=typeof livingCanDraw==='function'&&livingCanDraw();
  const time=motion?now%600000/1000:null;
  if(a.seasonMix<4){
   const prior=themes[(w.season+3)%4];
   wash(c,[prior.grass[0],.15,prior.sky[0],.07],width,height,1-a.seasonMix/4);
  }
  if(morningMist(w))wash(c,['#e9f1eb',.13,'#d5e5de',.035],width,height,1);
  if(motion)driftingClouds(c,now,width,compact,w.night);
  weatherLayer(r,a.oldPrecip,width,height,1-a.weatherMix/4,compact,time);
  weatherLayer(r,a.precip,width,height,a.weatherMix/4,compact,time);
  c.restore();
 }
 function rgba(hex,a){return `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;}
 function ui(node,w){
  const data={light:phase(w.hour),precip:precipitation(w),season:String(w.season)};
  for(const [key,value] of Object.entries(data))if(node.dataset[key]!==value)node.dataset[key]=value;
 }
 return {themes,phase,morningMist,precipitation,atmosphere,ground,roof,light,ui,lights};
})();
