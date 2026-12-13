/* Presentation only: all artwork in logical 96x96 coordinates, 2x raster cache. */
const BotanicalArt=(()=>{
 const groups={
 root:'carrot goldenCarrot blackCarrot purpleCarrot radish beet goldenBeet turnip potato purplePotato bluePotato sweetPotato ginger turmeric',
 bulb:'onion garlic leek',grain:'corn purpleCorn redCorn rice heritageRice sugarcane',
 leaf:'lettuce cabbage purpleCabbage spinach bokChoy celery tea heritageTea mint basil purpleBasil',
 crown:'broccoli cauliflower purpleCauliflower',vine:'tomato goldenTomato blackTomato stripedTomato pepper goldenPepper blackPepper eggplant whiteEggplant stripedEggplant cucumber zucchini okra pea greenBean soybean bitterMelon',
 berry:'strawberry whiteStrawberry blueberry grape lychee longan passionfruit heritageMulberry',
 melon:'pumpkin pinkPumpkin whitePumpkin watermelon cantaloupe pineapple',
 tree:'apple orange coffee heritageOrange heritagePear mango papaya guava pear banana pomelo jackfruit coconut heritagePomelo lime heritagePomegranate avocado soursop heritagePeach',
 spear:'asparagus purpleAsparagus snakePlant',cactus:'cactus dragonfruit',rosette:'succulent saltCrystal',fern:'fern monstera',bonsai:'bonsai ficus',
 spike:'lavender rosemary',flower:'rose blueRose sunflower whiteSunflower blackTulip heritageChrysanthemum snowBloom silverBloom daisy tulip marigold lotus jasmine orchid hydrangea blackOrchid hibiscus carnation lily bougainvillea whiteLotus gerbera peony goldOrchid zinnia cosmos blackLily heritageApricot'};
 const palette={carrot:'#e99540',goldenCarrot:'#ecca56',blackCarrot:'#50364d',purpleCarrot:'#9462b0',radish:'#ede7d4',beet:'#ab4167',goldenBeet:'#dfa53f',turnip:'#f0e5d5',potato:'#c5a065',purplePotato:'#6e4a8c',bluePotato:'#516fa6',sweetPotato:'#ba6b58',onion:'#d3a478',garlic:'#ede0cc',leek:'#d8e5c2',corn:'#ecc75a',purpleCorn:'#80529d',redCorn:'#bd5750',rice:'#d6bc75',heritageRice:'#e4ba51',sugarcane:'#b5be70',purpleCabbage:'#9472b1',purpleCauliflower:'#ae83c4',cauliflower:'#eee4ce',broccoli:'#568d50',tomato:'#d95d4e',goldenTomato:'#eaba48',blackTomato:'#654251',pepper:'#d86650',goldenPepper:'#dda240',blackPepper:'#564255',eggplant:'#785198',whiteEggplant:'#f4e8d5',stripedEggplant:'#bd94c3',cucumber:'#57924f',zucchini:'#3e8050',okra:'#80a45a',pea:'#9ab95e',greenBean:'#6b9d56',strawberry:'#df5e63',whiteStrawberry:'#f7e9d9',blueberry:'#637eab',heritageMulberry:'#664065',pumpkin:'#df9146',pinkPumpkin:'#d89c97',whitePumpkin:'#efe5d3',apple:'#d96650',orange:'#eaaa49',coffee:'#b64d50',heritageOrange:'#eeb746',heritagePear:'#c8ca77',rose:'#d96f86',blueRose:'#789ed3',sunflower:'#f0c759',whiteSunflower:'#f4ead1',blackTulip:'#54375f',heritageChrysanthemum:'#e9ba4e',snowBloom:'#f0f1df',silverBloom:'#a9d2dd',lavender:'#9e83c2',rosemary:'#7d9f7f',bonsai:'#71975e'};
 const fruitShapes={
  tomato:[6,5,'calyx'],goldenTomato:[6,5,'calyx'],blackTomato:[6,5,'calyx'],stripedTomato:[6,5,'stripe'],
  pepper:[4.5,7,'calyx'],goldenPepper:[4.5,7,'calyx'],blackPepper:[4.5,7,'calyx'],
  cucumber:[3.8,12,'speckled'],eggplant:[5.8,9,'calyx'],whiteEggplant:[5.8,9,'calyx'],
  banana:[2.3,8,'speckled'],papaya:[4.8,8,'speckled'],lychee:[4.2,4.2,'speckled'],
  coffee:[3.4,4.3,'speckled'],guava:[5.8,5.3,'calyx'],heritagePomegranate:[5.8,5.8,'calyx'],
  kohlrabi:[8,6,'calyx'],jicama:[9,6,'ridges'],taro:[7,9,'speckled'],wasabi:[5,9,'ridges'],
  chayote:[5,8,'ridges'],luffa:[3.5,12,'ridges'],starfruit:[4,8,'star'],persimmon:[6,5,'calyx'],
  jujube:[3.3,5,'speckled'],mangosteen:[6,6,'calyx'],rambutan:[5,5,'hairs'],
  durian:[7.6,9,'spines'],heritageSapodilla:[5,7,'speckled']
 };
 const flowerShapes={
  pansy:[5,8],snapdragon:'bell',calendula:[14,8],bluebell:'bell',celosia:'comb',
  petunia:'trumpet',californiaPoppy:[4,8],nasturtium:[5,7],
  edelweiss:[7,7],alpineGentian:'trumpet'
 };
 const flowerColors={daisy:'#efe4c8',tulip:'#db7768',marigold:'#e2ab41',lotus:'#e7a3b1',whiteLotus:'#ece9d6',
  jasmine:'#f1ead6',orchid:'#ba86b7',blackOrchid:'#523c5d',goldOrchid:'#e9bc56',hydrangea:'#899dca',
  hibiscus:'#d66d73',carnation:'#dc8e9b',lily:'#e8b16c',blackLily:'#63415b',bougainvillea:'#c977a7',
  heritageApricot:'#efc858',gerbera:'#df8d52',peony:'#db9eb5',zinnia:'#d96e70',cosmos:'#d88eb4'};
 const cropColors={lychee:'#c97060',longan:'#cba15f',grape:'#775889',passionfruit:'#896178',banana:'#e9c562',
  papaya:'#dcab4d',mango:'#e2a356',avocado:'#637f4c',jackfruit:'#98a05b',coconut:'#ae875a',watermelon:'#60894a',
  cantaloupe:'#cbac72',pineapple:'#cea050',stripedTomato:'#d98b56',dragonfruit:'#cb668e',
  heritagePomegranate:'#b65457',heritagePeach:'#df987c'};
 const foliage={
  lettuce:[15,.47],cabbage:[16,.61],purpleCabbage:[16,.61],spinach:[9,.31],bokChoy:[8,.40],celery:[13,.20],tea:[11,.21],heritageTea:[11,.21],mint:[13,.32],basil:[10,.38],purpleBasil:[10,.38],waterSpinach:[8,.16],amaranth:[10,.34],swissChard:[9,.48],chicory:[16,.22],artichoke:[11,.23]
 };
 const type=Object.fromEntries(Object.entries(groups).flatMap(([g,ks])=>ks.split(' ').map(k=>[k,g])));
 const stages=Object.freeze(['Gieo hạt','Nảy mầm','Sinh trưởng','Phát triển hoàn thiện','Trưởng thành']);
 const stage=q=>q>=1?3:q>=.65?2:q>=.25?1:q>=.045?0:-1;
 const climbing=/cucumber|pea|greenBean|bitterMelon|chayote|luffa|grape|passionfruit|jicama/i;
 const woody=/lychee|longan|heritageMulberry|heritageApricot/i;
 const layeredKinds=Object.freeze(['lettuce','carrot','apple','sunflower','bonsai','corn','grape']);
 const componentNames=Object.freeze({
  lettuce:['Gốc','Lá sau','Lá ngoài','Lá non'],
  carrot:['Cổ củ','Lá sau','Cuống lá','Lá trước'],
  apple:['Gốc','Tán sau','Thân và cành','Hoa hoặc quả'],
  sunflower:['Gốc','Lá sau','Thân và lá trước','Nụ hoặc bông'],
  bonsai:['Gốc','Tán sau','Thân uốn','Tán trước'],
  corn:['Gốc','Lá sau','Thân và lá trước','Bông và bắp'],
  grape:['Giàn và gốc','Tán sau','Dây và lá trước','Hoa hoặc chùm quả']
 });
 const profileById=Object.fromEntries(Object.keys(CROPS).map(id=>{
  const form=woody.test(id)?'tree':type[id]||CROPS[id].botanicalArt?.form;
  const kind=climbing.test(id)?'climber':form;
  const low=['root','leaf','crown','melon','rosette'].includes(kind);
  return [id,Object.freeze({id,form:kind,category:CROPS[id].category,
   assetId:'crop:'+id,foot:{x:48,y:73},components:componentNames[id]||null,
   color:palette[id]||flowerColors[id]||cropColors[id]||CROPS[id].botanicalArt?.color||'#91b66c',
   size:low?91:86,anchor:73/96,sway:low?.013:kind==='tree'?.018:.029,
   hasProduce:['root','bulb'].includes(form)})];
 }));
 const profile=k=>profileById[k];
 const spriteStage=(k,s)=>s==='produce'&&!profile(k).hasProduce?3:s;
 const color=(h,d)=>{const n=parseInt(h.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+d)).toString(16).padStart(2,'0')).join('')};
 function paint(c,k,s,component){const p=profile(k),tone=p.color;let seed=Array.from(k).reduce((n,x)=>(n*31+x.charCodeAt(0))>>>0,17);const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const ellipse=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};const line=(pts,col,w=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const grad=(x,y,xx,yy,col)=>{let g=c.createLinearGradient(x,y,xx,yy);g.addColorStop(0,color(col,35));g.addColorStop(.46,col);g.addColorStop(1,color(col,-37));return g};
 const leaf=(x,y,dx,dy,col='#6fa05d',width=.28)=>{const nx=-dy*width,ny=dx*width;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+dx*.25+nx,y+dy*.25+ny,x+dx*.8+nx,y+dy*.8+ny,x+dx,y+dy);c.bezierCurveTo(x+dx*.65-nx,y+dy*.65-ny,x+dx*.2-nx,y+dy*.2-ny,x,y);c.fillStyle=grad(x+nx,y+ny,x-nx,y-ny,col);c.fill();line([[x,y],[x+dx*.83,y+dy*.83]],color(col,-22),.55);if(Math.hypot(dx,dy)>17)for(let j=1;j<4;j++){
   const a=j/5,root=[x+dx*a,y+dy*a];
   for(const side of [-1,1])line([root,[x+dx*(a+.13)+side*nx*.48,y+dy*(a+.13)+side*ny*.48]],color(col,side>0?16:-10),.54);
   if(s>=2)for(let brush=0;brush<3;brush++){
     const shift=(rand()-.5)*.8,travel=a+rand()*.18;
     const tx=x+dx*travel+nx*shift,ty=y+dy*travel+ny*shift;
     ellipse(tx,ty,.35+rand()*.6,.26+rand()*.24,brush%2?'#223b233d':'#f9e8aa50');
   }
 }};
 const fruit=(x,y,rx,ry,col,style='')=>{ellipse(x,y,rx,ry,grad(x-rx,y-ry,x+rx,y+ry,col));ellipse(x-rx*.28,y-ry*.33,Math.max(1,rx*.26),Math.max(1,ry*.18),'#fff4cf65');if(style==='stripe')for(let i=-1;i<=1;i++)line([[x+i*rx*.45,y-ry*.7],[x+i*rx*.6,y+ry*.72]],color(col,-31),1.3);if(style==='dots')for(let i=0;i<8;i++){let a=rand()*6.28,r=Math.sqrt(rand())*.75;ellipse(x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,.65,.65,'#f9edbaaa')} };
 const stem=(x,y,h,w=2)=>line([[x,y],[x-1,y-h*.5],[x+2,y-h]],'#477e4e',w);
 const bloom=(x,y,r,col,n=8,shape='round')=>{for(let j=0;j<n;j++){let a=j*6.283/n;c.save();c.translate(x,y);c.rotate(a);ellipse(0,-r*.57,shape==='point'?r*.29:r*.42,r*.67,grad(-r*.35,-r,r*.3,0,col));c.restore()}ellipse(x,y,r*.34,r*.3,grad(x-r*.3,y-r*.3,x+r*.3,y+r*.3,/sunflower/i.test(k)?'#805737':'#d8b453'));for(let j=0;j<5;j++)ellipse(x+(rand()-.5)*r*.46,y+(rand()-.5)*r*.38,.7,.65,'#f5e2a0');};
 // Botanical silhouettes for the additions, drawn with the existing brush primitives.
 const drawFruit=(x,y,col)=>{
  const shape=fruitShapes[k];
  if(!shape)return false;
  const [rx,ry,texture]=shape;
  fruit(x,y,rx,ry,col,texture==='speckled'?'dots':texture==='stripe'?'stripe':'');
  if(texture==='ridges'||texture==='star'){
   for(let j=-1;j<=1;j++){
    const offset=j*rx*.45;
    line([[x+offset*.7,y-ry*.8],[x+offset,y-1],[x+offset*.66,y+ry*.8]],color(col,28),1);
   }
  }
  if(texture==='spines'||texture==='hairs'){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a);
    line([[x+dx*rx*.83,y+dy*ry*.84],[x+dx*(rx+2),y+dy*(ry+2)]],color(col,texture==='spines'?22:-28),1);
   }
  }
  if(texture==='calyx'){
   for(let j=-1;j<=1;j++)leaf(x,y-ry+2,j*4,-3,'#658451',.48);
  }
  if(texture==='star'&&s===3){
   for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    leaf(x+rx*.8,y+ry*.5,Math.cos(a)*4.6,Math.sin(a)*4.6,color(col,36),.54);
   }
  }
  return true;
 };
 const drawFlower=(x,y,col)=>{
  const shape=flowerShapes[k];
  if(!shape)return false;
  if(shape==='bell'||shape==='trumpet'){
   c.beginPath();c.moveTo(x-3,y-7);
   c.bezierCurveTo(x-2,y-1,x-7,y+1,x-7,y+5);
   c.quadraticCurveTo(x,y+8,x+7,y+5);
   c.bezierCurveTo(x+7,y+1,x+2,y-1,x+3,y-7);
   c.closePath();c.fillStyle=grad(x-6,y,x+7,y+6,col);c.fill();
   ellipse(x,y+5,4.2,1.8,color(col,shape==='bell'?32:-28));
  }else if(shape==='comb'){
   for(let j=-3;j<=3;j++)ellipse(x+j*2.3,y+Math.abs(j)*.8,2.9,5,grad(x-4,y-4,x+6,y+4,col));
   line([[x-8,y+2],[x,y+4],[x+7,y+3]],color(col,30),1);
  }else{
   const [petals,size]=shape;
   bloom(x,y,size,col,petals,k==='edelweiss'||k==='alpineGentian'?'point':'round');
   if(k==='pansy')for(let j=-1;j<=1;j++)ellipse(x+j*2.5,y+2,2.3,2.7,'#48315e');
   if(k==='calendula')bloom(x,y,size*.6,color(col,20),10);
   if(k==='californiaPoppy')ellipse(x,y+2,4.5,1.6,'#e58430');
  }
  return true;
 };
 const greens=['#548650','#79a966','#97b977'];
 const shade=Math.round(rand()*20)-10;
 for(let j=0;j<greens.length;j++)greens[j]=color(greens[j],shade);
 c.save();c.translate(48,73);
 const form=p.form;
 if(s===-1){
  for(let i=-1;i<=1;i++){
   const x=i*8,y=Math.abs(i)*3;
   ellipse(x,y+1,5,2.7,'#674832b0');
   fruit(x,y-1,form==='grain'?2.6:1.8,1.35,'#cfaa6c');
  }
  c.restore();return;
 }
 if(s==='produce'){
  if(/carrot/i.test(k)){
   c.beginPath();c.moveTo(-9,-22);c.bezierCurveTo(1,-29,13,-22,12,-15);
   c.quadraticCurveTo(9,-2,-7,12);c.quadraticCurveTo(-12,-7,-9,-22);
   c.fillStyle=grad(-10,-22,12,7,tone);c.fill();
   for(let i=0;i<4;i++)line([[-8,-17+i*5],[-2,-16+i*5]],color(tone,-32),1);
   leaf(1,-23,-9,-20,greens[1],.17);leaf(1,-23,12,-17,greens[2],.17);
  }else if(!drawFruit(0,-12,tone)){
   fruit(0,-12,13,11,tone,/potato|ginger|turmeric/i.test(k)?'dots':'');
   if(!/potato|ginger|turmeric/i.test(k))leaf(0,-22,6,-17,greens[1],.21);
  }
  c.restore();return;
 }
 if(p.components&&s>=0&&s<=3&&component!=='legacy'){
  const h=[12,24,37,49][s],m=h/49;
  const green=greens[1],dark=greens[0],light=greens[2];
  const layer=(index,draw)=>{if(component===undefined||index===component)draw();};
  if(k==='lettuce'){
   layer(0,()=>ellipse(0,0,6*m+2,2.3,'#879068'));
   layer(1,()=>{for(let j=-2;j<=2;j++)leaf(0,-2,j*12*m,-h*.56,dark,.52);});
   layer(2,()=>{for(let j=-2;j<=2;j++)leaf(0,1,j*10*m,-h*.31+Math.abs(j)*4*m,green,.63);});
   layer(3,()=>{for(let j=-1;j<=1;j++)leaf(0,-3,j*6*m,-h*.44,light,.58);});
  }else if(k==='carrot'){
   layer(0,()=>{if(s>=2)ellipse(0,0,4,1.7,tone);});
   layer(1,()=>{for(const d of [-1,1])for(let j=1;j<=4;j++)
    leaf(d*j*2*m,-j*h*.125,d*(3+j)*m,-h*.19,dark,.24);});
   layer(2,()=>{for(const d of [-1,0,1])line([[0,0],[d*8*m,-h*.49],[d*15*m,-h*.71]],green,1.4);});
   layer(3,()=>{for(let j=1;j<=5;j++)for(const d of [-1,1])
    leaf(0,-h*j*.15,d*(3+j)*m,-h*.16,light,.22);});
  }else if(k==='apple'||k==='bonsai'){
   const miniature=k==='bonsai';
   const trunk=miniature?[[0,0],[-6*m,-h*.31],[5*m,-h*.59],[1*m,-h*.83]]:[[0,0],[-2*m,-h*.37],[0,-h*.86]];
   const heads=miniature?[[-19*m,-h*.59],[16*m,-h*.74],[1*m,-h*.87]]:[[-17*m,-h*.75],[16*m,-h*.76],[0,-h*.94]];
   const cluster=(x,y,count,col)=>{
    for(let j=0;j<count;j++){
     const a=j*2.4,u=x+Math.cos(a)*9*m,v=y+Math.sin(a)*5*m;
     ellipse(u,v,4+6*m,2+4*m,grad(u-5,v-4,u+5,v+4,col));
     leaf(u-2*m,v,5*m,-3*m,color(col,9));
    }
   };
   layer(0,()=>line([[-5*m,1],[0,-4],[6*m,1]],'#856344',2.5));
   layer(1,()=>{if(s>0)for(const [x,y] of heads)cluster(x,y-2,5,dark);});
   layer(2,()=>{
    line(trunk,'#79573f',2+3*m);
    line(trunk.map(([x,y])=>[x-1,y]),'#b48759',1);
    for(const [x,y] of heads)line([[0,-h*.41],[x*.56,y*.86],[x,y]],'#967047',2*m+1);
    for(const [x,y] of heads)cluster(x,y,s===0?2:7,green);
   });
   layer(3,()=>{
    if(miniature){for(const [x,y] of heads)cluster(x,y-2,4,light);}
    else if(s>=2)for(const [x,y] of heads){
     if(s===2)bloom(x+3,y+3,3.7,'#f0c4ce',5);
     else {line([[x,y],[x+2,y+5]],'#725837',1);fruit(x+2,y+8,4.6,4.4,tone);}
    }
   });
  }else{
   const vine=k==='grape',grain=k==='corn';
   const x=vine?12*m:0,y=-h*.87;
   layer(0,()=>{
    if(vine&&s>0){
     line([[-19*m,0],[-19*m,-h],[20*m,-h],[20*m,0]],'#947451',2);
     line([[-19*m,-h*.61],[20*m,-h*.61]],'#bf9a6d',1.4);
    }else ellipse(0,0,3,1.5,'#6d8254');
   });
   layer(1,()=>{for(let j=1;j<=3;j++)leaf(0,-j*h*.21,-(7+j*4)*m,-h*.19,dark,grain?.16:.49);});
   layer(2,()=>{
    line([[0,0],[-3*m,-h*.41],[x,y]],dark,2+m*1.5);
    line([[1,0],[-2*m,-h*.41],[x+1,y]],light,1);
    for(let j=1;j<=3;j++)leaf(x*j/3,-j*h*.22,(9+j*3)*m,-h*.15,green,grain?.14:.40);
   });
   layer(3,()=>{
    if(s<2)return;
    if(grain){
     for(let j=-2;j<=2;j++)line([[x,y+5],[x+j*3,y-Math.abs(j)-5]],'#c7a45d',1.15);
     if(s===3){
      leaf(2,y+23,9,-20,green,.29);fruit(8,y+16,4.5,9,tone,'dots');
     }
    }else if(vine){
     if(s===2)bloom(x,y+9,3,'#f0e3b0',5);
     else for(let j=0;j<9;j++)fruit(x+(j%3-1)*(4.5-j*.25),y+7+Math.floor(j/3)*4,3.2,3.2,tone);
    }else if(s===2)fruit(x,y,5,6,dark);
    else bloom(x,y,11,tone,12,'point');
   });
  }
  c.restore();return;
 }
 if(s===0){
  const blade=['grain','bulb','spear','spike'].includes(form);
  for(let i=-1;i<=1;i++){
   const x=i*8,y=Math.abs(i)*3,h=7+rand()*5;
   stem(x,y,h,1.4);
   leaf(x,y-h*.7,blade?-4:-7,-7,greens[1],blade?.12:.35);
   leaf(x,y-h*.8,blade?5:8,-9,greens[2],blade?.14:.35);
  }
  c.restore();return;
 }
 const h=18+s*10+rand()*5-2.5,ripe=s===3,fc=ripe?tone:color('#9bb66e',8);
 if(['tree','bonsai'].includes(form)||k==='heritageApricot'){let tall=/banana|coconut|papaya/.test(k),height=tall?h+5:h;line([[0,3],[-2,-height*.56],[1,-height]],'#8c6848',tall?6:5);line([[-1,-height*.5],[-15,-height*.76]],'#987451',2);line([[0,-height*.55],[17,-height*.79]],'#987451',2);if(form==='bonsai'){for(let j=0;j<4;j++){let x=(j%2?1:-1)*(10+j*3),y=-height+9+j*5;line([[0,-height*.48],[x,y]],'#886a48',3);for(let z=0;z<7;z++){let a=z*2.4;ellipse(x+Math.cos(a)*6,y+Math.sin(a)*4,8,4.5,grad(x-5,y-5,x+6,y+5,greens[z%3]));}}}else if(tall){for(let i=0;i<9;i++){let a=i*6.28/9;leaf(0,-height,Math.cos(a)*30,Math.sin(a)*13-5,greens[i%3],.20)}}else{for(let i=0;i<20;i++){let a=i*2.4,r=6+rand()*16;let x=Math.cos(a)*r,y=-height+Math.sin(a)*r*.58;ellipse(x,y,8+rand()*5,6+rand()*4,grad(x-6,y-6,x+8,y+8,greens[i%3]));leaf(x-3,y+2,8,-5,greens[(i+1)%3]);}}if(s>=2&&form!=='bonsai')for(let i=0;i<6;i++){let x=tall?(i%3-1)*6:(i%3-1)*13+rand()*5,y=-height+10+Math.floor(i/3)*11;if(k==='heritageApricot')bloom(x,y,5,fc,5);else if(!drawFruit(x,y,fc))fruit(x,y,/jackfruit|pomelo|Pomelo|coconut/.test(k)?7:4.7,/pear|mango|banana|papaya|avocado|soursop/i.test(k)?8:5.8,fc,/jackfruit|soursop/.test(k)?'dots':'');}}
 else if(form==='root'||form==='bulb'){
  const feather=/carrot|wasabi/i.test(k),compound=/potato/i.test(k)&&!/^sweet/i.test(k),broad=/taro|sweetPotato|jicama/i.test(k);
  for(let i=-1;i<=1;i++){
   const x=i*14,y=Math.abs(i)*4;
   if(k==='kohlrabi'&&s>=2)fruit(x,y-4,7,5,fc);
   for(let j=-2;j<=2;j++){
    const dx=j*(broad?7:5),dy=-h*(broad?.69:.76)+Math.abs(j)*3;
    const col=/beet|radish/.test(k)?'#678753':greens[(j+3)%3];
    if(feather){
     line([[x,y],[x+dx,y+dy]],color(col,-14),1.3);
     for(let z=2;z<=5;z++){
      const t=z/6;
      leaf(x+dx*t,y+dy*t,-7*(1.25-t),-4,col,.25);
      leaf(x+dx*t,y+dy*t,7*(1.25-t),-4,greens[2],.25);
     }
    }else if(compound){
     line([[x,y],[x+dx,y+dy]],color(col,-16),1.3);
     for(let z=2;z<=5;z++){
      const t=z/6,xx=x+dx*t,yy=y+dy*t;
      leaf(xx,yy,-6,-5,greens[1],.48);leaf(xx,yy,6,-6,col,.48);
     }
     leaf(x+dx,y+dy,2,-7,greens[2],.46);
    }else{
     if(broad)line([[x,y],[x+dx*.64,y+dy*.64]],color(col,-14),1.3);
     leaf(x+(broad?dx*.64:0),y+(broad?dy*.64:0),dx*(broad?.62:1),dy*(broad?.62:1),col,form==='bulb'?.10:broad?.62:.28);
    }
   }
  }
 }
 else if(form==='grain'||form==='spear'||form==='spike'){for(let i=-1;i<=1;i++){let x=i*14,y=Math.abs(i)*4,hh=h+(i===0?6:0);stem(x,y,hh,form==='grain'?3.5:3);for(let j=0;j<s+1;j++)leaf(x,y-5-j*8,(j%2?1:-1)*(12+j),-16,greens[j%3],.16);if(s>=2){if(form==='grain'&&k!=='sugarcane'){if(/rice/i.test(k)){for(let j=0;j<8;j++)fruit(x+Math.sin(j*1.7)*5,y-hh+j*2,1.8,3,fc);}else{fruit(x+4,y-hh*.63,5.5,12,fc,'dots');leaf(x+3,y-hh*.5,8,-14,greens[0]);}}else if(form==='spike'){
   if(k==='celosia')drawFlower(x,y-hh,fc);
   else for(let j=0;j<6;j++){
    const xx=x+(j%2?3:-3),yy=y-hh+j*3;
    if(flowerShapes[k]){c.save();c.translate(xx,yy);c.scale(.46,.46);drawFlower(0,0,fc);c.restore();}
    else fruit(xx,yy,2.8,3.5,fc);
   }
  }else if(form==='spear')fruit(x,y-hh,3.5,6,fc);else for(let j=1;j<4;j++)line([[x-2,y-j*10],[x+2,y-j*10]],'#d5ce87',1.2);}}}
 else if(form==='leaf'||form==='crown'||form==='rosette'||form==='fern'){const col=/purple/i.test(k)||form==='rosette'?tone:'#78a65f';for(let j=0;j<(foliage[k]?.[0]||12);j++){let a=j*2.4;let rr=12+s*5;leaf(Math.sin(a)*3,0,Math.cos(a)*rr,-h*.42+Math.sin(a)*rr*.45,j%3===0?color(col,-23):j%3===1?col:color(col,22),foliage[k]?.[1]??(form==='fern'?.18:.43));if(k==='swissChard'||k==='amaranth')line([[0,0],[Math.cos(a)*rr*.8,(-h*.42+Math.sin(a)*rr*.45)*.88]],color(tone,18),1.5);}if(/cabbage/i.test(k)&&s>=2){
  for(let j=0;j<8;j++){
   const a=j*2.4;
   leaf(Math.cos(a)*4,-h*.3,Math.cos(a)*10,-8+Math.sin(a)*9,color(col,j%2?14:-12),.57);
  }
 }if(form==='crown'&&s>=2)for(let j=0;j<13;j++){let a=j*2.4;fruit(Math.cos(a)*10,-h*.5+Math.sin(a)*6,5,4,fc,'dots');}if(form==='fern')for(let j=-2;j<=2;j++){
  const dx=j*10,dy=-h*.84+Math.abs(j)*5;
  if(k==='monstera'){
   line([[0,0],[dx,dy]],greens[0],2);
   leaf(dx,dy,dx*.5,-13,greens[(j+3)%3],.54);
  }else{
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(dx*.35,dy*.72,dx,dy);
   c.strokeStyle=greens[0];c.lineWidth=1.4;c.stroke();
   for(let z=2;z<8;z++){
    const t=z/8,x=dx*(.7*t+.3*t*t),y=dy*(1.44*t-.44*t*t),width=12*(1.12-t);
    leaf(x,y,-width,-5,greens[z%3],.23);leaf(x,y,width,-6,greens[(z+1)%3],.23);
   }
  }
 }}
 else if(k==='dragonfruit'){
  const y=-h*.80;
  line([[0,3],[0,y-4]],'#8f7453',4);
  for(let i=-1;i<=1;i++){
   const x=i*13;
   line([[0,y+3],[x*.7,y],[x,y+8],[x+i*5,y+20]],greens[(i+3)%3],6);
   line([[0,y+2],[x*.7,y-1],[x,y+7]],greens[2],1);
   if(ripe){fruit(x+i*5,y+18,4.5,6,tone);leaf(x+i*5-2,y+18,-3,-5,greens[1],.22);}
   else if(s===2)bloom(x+i*5,y+19,4,'#efe5c1',6);
  }
 }
 else if(form==='cactus'){for(let j=-1;j<=1;j++){let x=j*12;line([[x,2],[x,-h+Math.abs(j)*10]],'#609660',11);line([[x-2,0],[x-2,-h+Math.abs(j)*10]],'#a1c18a',1.5);if(s>=2&&k==='dragonfruit')fruit(x,-h+12,6,9,fc);else for(let z=0;z<5;z++)ellipse(x+3,-z*6,.8,1,'#e1d7ad');}}
 else if(form==='melon'){for(let j=0;j<7;j++){let a=j*2.4;leaf(0,1,Math.cos(a)*27,-9+Math.sin(a)*13,greens[j%3],.45);}if(s>=2){if(k==='pineapple'){fruit(0,-13,12,17,fc,'dots');for(let j=-2;j<=2;j++)leaf(0,-27,j*6,-16,greens[(j+3)%3],.16);}else{fruit(0,-9,21,13,fc,'stripe');line([[0,-20],[3,-26]],greens[0],3);}}}
 else if(form==='flower'){for(let i=-1;i<=1;i++){let x=i*16,y=Math.abs(i)*5,hh=h-Math.abs(i)*5;stem(x,y,hh);leaf(x,y-9,-12,-12,greens[1]);leaf(x,y-15,12,-11,greens[2]);if(s===2){fruit(x,y-hh,4.1,6.4,color(tone,-12));leaf(x,y-hh+4,-5,-4,greens[0],.24);}if(ripe){if(drawFlower(x,y-hh,fc))continue;if(/tulip/i.test(k)){fruit(x,y-hh,7,10,fc);ellipse(x-3,y-hh-2,3.5,8,grad(x-7,y-hh-10,x+2,y-hh+6,fc));}else if(/hydrangea|bougainvillea|carnation/i.test(k)){for(let j=0;j<6;j++){let a=j*2.4;bloom(x+Math.cos(a)*5,y-hh+Math.sin(a)*5,4,fc,5);}}else if(/lotus/i.test(k)){ellipse(x,y-3,12,4,'#75a781');for(let j=-2;j<=2;j++){c.save();c.translate(x+j*3,y-hh+Math.abs(j)*2);c.rotate(j*.29);ellipse(0,0,3.8,9,grad(-3,-8,3,8,fc));c.restore()}ellipse(x,y-hh+1,3.5,3,'#e5c46d');}else if(/orchid/i.test(k)){bloom(x,y-hh,8,fc,5);ellipse(x,y-hh+4,4,3,color(fc,-25));ellipse(x,y-hh+2,1.7,1.5,'#f7dd9b');}else if(/rose|peony/i.test(k)){bloom(x,y-hh,9,fc,9);for(let j=0;j<7;j++){let a=j*2.4;ellipse(x+Math.cos(a)*3.8,y-hh+Math.sin(a)*3.8,3.3,2.6,grad(x-5,y-hh-5,x+5,y-hh+5,fc));}}else bloom(x,y-hh,ripe?8.5:6,fc,/rose|peony|chrysanthemum/i.test(k)?12:/orchid|lily|lotus|Bloom/i.test(k)?6:9,/lily|lotus|Bloom/i.test(k)?'point':'round');}}}
 else if(form==='climber'){
  const top=-h-5;
  for(const x of [-20,20])line([[x,4],[x,top]],'#906e4b',2.5);
  for(const y of [top,top*.62])line([[-20,y],[20,y]],'#aa8a61',1.6);
  for(let i=0;i<2;i++){
   const x=i?13:-13,dir=i?-1:1;
   c.beginPath();c.moveTo(x,2);c.bezierCurveTo(x+dir*22,-14,x-dir*9,top+8,x+dir*17,top+1);
   c.strokeStyle=greens[0];c.lineWidth=2;c.stroke();
   for(let j=0;j<5;j++){
    const y=top*(j+1)/6,dx=(j%2?-1:1)*dir;
    leaf(x+dir*3,y,dx*12,-7,greens[j%3],/pea|greenBean/.test(k)?.27:.50);
   }
   if(s===2)bloom(x+dir*5,top*.64,3.8,'#efdb9d',5);
   if(ripe&&!drawFruit(x+dir*4,top*.60,tone)){
    if(k==='grape'){
     for(let j=0;j<8;j++)fruit(x+dir*4+(j%3-1)*Math.max(2,5-j*.4),top*.62+j*1.7,2.9,3,'#775889');
    }else fruit(x+dir*4,top*.59,/passionfruit/.test(k)?6:3.6,/passionfruit/.test(k)?6:10,tone,/cucumber|Melon/.test(k)?'dots':'');
   }
  }
 }
 else {for(let i=-1;i<=1;i++){let x=i*15,y=Math.abs(i)*4;stem(x,y,h);for(let j=0;j<3;j++){leaf(x,y-7-j*8,-11,-10,greens[j]);leaf(x,y-8-j*8,12,-9,greens[(j+1)%3]);}if(s===2)bloom(x+5,y-h*.56,4.2,/eggplant/i.test(k)?'#cbb2db':'#f1dfa9',5);if(ripe){let berry=form==='berry';for(let j=0;j<(berry?5:2);j++){let xx=x+(j%2?5:-4),yy=y-h*.55+j*4;if(!drawFruit(xx,yy,fc))fruit(xx,yy,berry?4:5,berry?4.5:/eggplant|bean|okra|cucumber|zucchini|pea|Melon/i.test(k)?10:6,fc,/strawberry/i.test(k)?'dots':/striped/i.test(k)?'stripe':'');}}}}
 c.restore();}
 // One sheet per representative species. Stages are populated on demand.
 const sheets=new Map();
 function cropParts(kind,stage){
  if(!profile(kind).components||stage<0||stage>3)return null;
  if(!sheets.has(kind)){
   const sheet=document.createElement('canvas');sheet.width=sheet.height=768;
   sheets.set(kind,{sheet,stages:[]});
  }
  const {sheet,stages}=sheets.get(kind);
  if(!stages[stage]){
   const ctx=sheet.getContext('2d');
   const parts=profile(kind).components.map((name,i)=>{
    ctx.save();ctx.translate(i*192,stage*192);
    ctx.beginPath();ctx.rect(0,0,192,192);ctx.clip();ctx.scale(2,2);paint(ctx,kind,stage,i);ctx.restore();
    return {name,paint:r=>r.ctx.drawImage(sheet,i*192,stage*192,192,192,-48,-73,96,96)};
   });
   const trunk={...parts[2],angle:s=>s.wind*.012,children:[{...parts[3],pivot:{x:0,y:-[10,21,33,44][stage]},angle:s=>s.wind*.024}]};
   stages[stage]={parts,tree:[parts[0],{...parts[1],angle:s=>s.wind*-.013},trunk]};
  }
  return stages[stage];
 }
 const harvestParts=new Set(['apple','grape','sunflower']);
 function paintHarvest(ctx,kind){
  if(!harvestParts.has(kind))return false;
  const {parts}=cropParts(kind,3);
  ctx.save();ctx.translate(48,73);parts[3].paint({ctx});ctx.restore();
  return true;
 }
 function drawLayers(r,kind,stage,x,y,size,world,wind){
  const layers=cropParts(kind,stage);
  if(!layers)return false;
  const ctx=r.ctx,scale=size/96;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  if(kind==='apple'||kind==='bonsai'){
   const filter=['brightness(1.08)','none','sepia(.20) saturate(1.12)','saturate(.65) brightness(1.08)'][world.season];
   if(filter&&filter!=='none')ctx.filter=filter;
  }
  FarmArt.paintParts(r,layers.tree,{wind});
  ctx.restore();return true;
 }
 function sprite(k,s){const canvas=document.createElement('canvas');canvas.width=192;canvas.height=192;const c=canvas.getContext('2d');c.scale(2,2);paint(c,k,spriteStage(k,s));return canvas;}
 return Object.freeze({profile,paint,sprite,stage,stages,spriteStage,layeredKinds,cropParts,drawLayers,paintHarvest});
})();
