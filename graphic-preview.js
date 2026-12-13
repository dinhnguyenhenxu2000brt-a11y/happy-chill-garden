// Isolated presentation state. No game boot, storage or second clock.
const $=id=>document.getElementById(id),state={livingMotion:true};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const environmentReducedMotion=()=>reduced.matches;
const environmentCompact=()=>innerWidth<600||navigator.deviceMemory<=4;
const canvas=$('view'),c=canvas.getContext('2d');
const r=Object.assign(Object.create(IsoRenderer.prototype),{ctx:c});
let sample=0,modern=true,night=false,wind=false,pins=false,zoom=1,baseKey='',paused=0;
const base=document.createElement('canvas');
const wave=(s,period,amount)=>Math.sin(s.time/period)*amount*s.wind;
function joint(){
 if(!pins)return;
 c.beginPath();c.arc(0,0,2,0,Math.PI*2);c.lineWidth=.8;c.strokeStyle='white';c.stroke();
}
// One small shared strip. Only rebuild a crown when its season changes.
const foliage=document.createElement('canvas'),cachedSeason=[];
foliage.width=3*320;foliage.height=224;
function crown(x,y,rx,ry,index){
 return {x,y,angle:s=>wave(s,470+index*130,.055),paint:(r,s)=>{
  const sx=index*320;
  if(cachedSeason[index]!==s.season){
   const b=foliage.getContext('2d'),brush=Object.assign(Object.create(r),{ctx:b});
   b.setTransform(1,0,0,1,0,0);b.clearRect(sx,0,320,224);
   b.setTransform(4,0,0,4,sx+160,112);
   paintCrown(brush,b,s);
   cachedSeason[index]=s.season;
  }
  c.drawImage(foliage,sx,0,320,224,-40,-28,80,56);
  joint();
 }};
 function paintCrown(r,c,s){
  const colors=SEASON_ART[s.season].tree;
  const gradient=c.createLinearGradient(-rx*.3,-ry,rx*.2,ry);
  gradient.addColorStop(0,colors[Math.min(2,index+1)]);
  gradient.addColorStop(1,colors[Math.max(0,index-1)]);
  r.ellipse(0,0,rx*.94,ry*.94,gradient);
  for(let k=0;k<36;k++){
   const angle=k*2.4,radius=Math.sqrt(k/36)*.88;
   const u=Math.cos(angle)*radius,v=Math.sin(angle)*radius;
   r.ellipse(u*rx,v*ry,rx*.22,ry*.24,gradient);
   r.ellipse(u*rx-1,v*ry-2,2.1,1.1,v<0?'#fff7bc77':'#365e3726');
   if(s.season===0||s.season===3)r.ellipse(u*rx+2,v*ry-1,1.5,1.4,colors[3]);
  }
 }
}
function branch(d,index){
 return {x:0,y:-32,angle:s=>wave(s,710+index*90,.105),
  paint:r=>{r.line([[0,0],[d*15,-17]],'#926740',3);joint();},
  children:[crown(d*16,-17,25,19,index),
   {x:d*22,y:-6,visible:s=>s.season!==3,angle:s=>wave(s,440,.23),
    paint:(r,s)=>{r.line([[0,0],[0,6]],'#705231',1);r.ellipse(0,7,3,3,s.season===0?'#ffe0e8':'#d8793e');}}]};
}
const tree=[{angle:s=>wave(s,1030,.036),paint:r=>{
 r.poly([[-10,1],[-5,-6],[-4,-21],[-8,-40],[5,-42],[4,-13],[6,-4],[10,0],[1,-1],[-3,2]],'#795135');
 r.line([[-6,-1],[-2,-9],[0,-23],[-3,-37]],'#b18250',2);
 r.line([[4,-3],[2,-11],[2,-26]],'#53371f',1);
 },
 children:[branch(-1,0),branch(1,1),crown(-4,-64,31,22,2)]}];
const bloom=[{angle:s=>wave(s,860,.12),paint:r=>r.line([[0,0],[0,-17]],'#508054',1.5),
 children:[{y:-8,angle:s=>wave(s,510,.24)-.55,paint:r=>r.ellipse(-2,0,3,1.2,'#82b458')},
 {y:-17,angle:s=>wave(s,630,.18),paint:(r,s)=>{
  for(let i=0;i<6;i++)r.ellipse(Math.cos(i*Math.PI/3)*4.5,Math.sin(i*Math.PI/3)*4.2,3,3,i%2?SEASON_ART[s.season].petal:'#fff5dc');
  r.ellipse(0,0,3,3,'#c58f50');joint();
 }}]}];
const house=[{assetId:'home'},...FarmArt.assetFor('home').parts,
 {x:26,y:-45,visible:s=>s.local>0,opacity:s=>.85+wave(s,740,.09),paint:r=>FarmArt.lampGlow(r,0,0)}];
const actor=[{assetId:'resident',angle:s=>wave(s,910,.017),children:[
 {x:22,y:-48,angle:s=>wave(s,660,.14),paint:r=>{r.line([[0,0],[4,18]],'#97613b',2);joint();},
 children:[{x:4,y:18,angle:s=>wave(s,530,.12),paint:r=>{r.ellipse(0,0,9,11,'#936238');FarmArt.lampGlow(r,0,0);}}]}]}];
const pond=[{assetId:'pond'},...[0,1,2].map(i=>({x:s=>(i-1)*16+wave(s,980+i*200,6),y:-76+i*6,
 opacity:s=>.7+wave(s,610+i*150,.2),paint:(r,s)=>FarmArt.waterRipple(r,0,0,11,s.night)}))];
const samples=[
 ['Cây','tree-summer',tree,1.89,'Thân, hai cành, ba tán và hai chùm quả hoặc hoa. Cành truyền chuyển động cho tán và quả.'],
 ['Hoa','meadow-flowers',bloom,5.3,'Thân, lá và đầu hoa xoay quanh các khớp riêng.'],
 ['Cư dân','resident',actor,1.29,'Sprite cư dân trong Atlas mang đèn thử nghiệm. Thân người vẫn là ảnh gộp.'],
 ['Nhà','home',house,1.32,'Mặt tiền gốc, hoa trước hiên và ánh đèn ban đêm.'],
 ['Ao','pond',pond,1.44,'Ba vệt phản chiếu chuyển động trên mặt ao gốc.']
];
function backdrop(w){
 const key=[w.season,w.night,canvas.width].join();
 if(key===baseKey)return;
 baseKey=key;base.width=canvas.width;base.height=canvas.height;
 const b=base.getContext('2d'),p=SEASON_ART[w.season];
 b.scale(base.width/540,base.height/300);
 const g=b.createLinearGradient(0,0,0,300);
 g.addColorStop(0,p.sky[0]);g.addColorStop(.65,p.grass[0]);g.addColorStop(1,p.grass[1]);
 b.fillStyle=g;b.fillRect(0,0,540,300);
 const bg=Object.assign(Object.create(r),{ctx:b});
 for(let i=0;i<16;i++){
  const x=i*39-18,y=93+Math.sin(i*1.8)*14;
  b.globalAlpha=.54;
  FarmArt.drawObject(bg,FarmArt.makeObject('far','vegetation','tree-summer',x,y,104+i%3*25),w,0,false);
  b.globalAlpha=1;
 }
 bg.poly([[0,225],[270,90],[540,225],[540,257],[270,122],[0,257]],p.path);
 for(let i=0;i<170;i++){
  const x=i*137%540,y=124+i*79%176;
  bg.ellipse(x,y,2,.9,i%2?'#64884432':'#ffffea70');
 }
 for(const [x,y,id,size] of [[72,186,'tree-summer',144],[470,159,'tree-summer',121],[123,237,'hydrangea',82],[418,228,'rocks',90],[65,283,'meadow-flowers',100],[480,298,'meadow-flowers',106]]){
  FarmArt.drawObject(bg,FarmArt.makeObject(id,'vegetation',id,x,y,size),w,0,false);
 }
 if(w.night){b.fillStyle='#17305a80';b.fillRect(0,0,540,300);}
}
function drawSample(time){
 if(document.hidden)return;
 const season=$('season').selectedIndex,w={season,night,weather:wind?2:0,hour:night?22:11};
 r.groundSeason=season;
 backdrop(w);
 c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);
 const [,id,parts,factor]=samples[sample],a=FarmArt.assetFor(id);
 const scale=canvas.width/540*factor*zoom;
 c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height*.77);
 c.imageSmoothingQuality='high';
 if(night)c.filter='brightness(.83)';
 const o=FarmArt.computedObject(FarmArt.makeObject('sample','decoration',id,0,0,a.size,{parts:modern?parts:null,tier:2}));
 const light=FarmArt.lighting(w);
 if(modern||sample<2)FarmArt.shadowAt(r,o,{x:.02,y:0,rx:[.24,.05,.12,.31,.36][sample],ry:sample===1?.014:.055,alpha:.21},light);
 if(!modern&&sample===0)r.tree(0,0);
 else if(!modern&&sample===1)r.flower(0,0);
 else FarmArt.drawObject(r,o,w,time,true);
 c.filter='none';
 if(pins){r.ellipse(0,0,6/factor,6/factor,'#b73926');joint();}
}
function requestDraw(){drawSample(livingCanDraw()?performance.now():paused);}
function update(){
 for(const [id,v] of Object.entries({parts:modern,old:!modern,pins,night,wind,play:livingCanDraw()}))$(id).setAttribute('aria-pressed',v);
 $('play').disabled=reduced.matches;
 $('play').textContent=reduced.matches?'Giảm chuyển động':state.livingMotion?'Tạm dừng':'Phát';
 $('zoom').textContent=Math.round(zoom*100)+'%';
 [...$('samples').children].forEach((b,i)=>b.setAttribute('aria-pressed',sample===i));
 $('detail').textContent=modern?samples[sample][4]:'Hình gốc từ '+(sample<2?'hàm vẽ vector của IsoRenderer.':'ô Atlas dùng chung.');
 requestDraw();syncLivingFrame();
}
FarmArt.loaded.then(ok=>{
 if(!ok){$('detail').textContent='Không tải được Atlas.';return;}
 samples.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{sample=i;update();};$('samples').append(b);});
 for(const [id,fn] of Object.entries({old:()=>modern=false,parts:()=>modern=true,pins:()=>pins=!pins,
  play:()=>{paused=performance.now();state.livingMotion=!state.livingMotion;},night:()=>night=!night,
  wind:()=>wind=!wind,zoom:()=>zoom=zoom===1?1.25:1}))$(id).onclick=()=>{fn();update();};
 $('season').onchange=update;reduced.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);update();
});