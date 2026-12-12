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
 const foliage={
  waterSpinach:[8,.16],amaranth:[10,.34],swissChard:[9,.48],chicory:[16,.22],artichoke:[11,.23]
 };
 const type=Object.fromEntries(Object.entries(groups).flatMap(([g,ks])=>ks.split(' ').map(k=>[k,g])));
 const profile=k=>({form:type[k]||CROPS[k]?.botanicalArt?.form,color:palette[k]||CROPS[k]?.botanicalArt?.color||'#91b66c'});
 const color=(h,d)=>{const n=parseInt(h.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+d)).toString(16).padStart(2,'0')).join('')};
 function paint(c,k,s){if(!Object.hasOwn(FLOURISHING_CROPS,k)&&typeof FarmArt!=='undefined'&&FarmArt.crop(c,k,s))return;const p=profile(k),tone=p.color;let seed=Array.from(k).reduce((n,x)=>(n*31+x.charCodeAt(0))>>>0,17);const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const ellipse=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};const line=(pts,col,w=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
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
  fruit(x,y,rx,ry,col,texture==='speckled'?'dots':'');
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
 const added=Object.hasOwn(FLOURISHING_CROPS,k);
 if(added){const shade=Math.round(rand()*20)-10;for(let j=0;j<greens.length;j++)greens[j]=color(greens[j],shade);}c.save();c.translate(48,73);ellipse(0,3,28,7,'#405c3830');ellipse(0,2,19,4,'#435b3924');if(s===0){for(let i=-1;i<=1;i++){let x=i*10,y=Math.abs(i)*3;stem(x,y,12+rand()*5);leaf(x,y-7,-9,-8,greens[1]);leaf(x,y-9,10,-10,greens[2]);}c.restore();return;}
 const h=18+s*10+(added?rand()*5-2.5:0),ripe=s===3,fc=ripe?tone:color('#9bb66e',8);const form=p.form;
 if(['tree','bonsai'].includes(form)||k==='heritageApricot'){let tall=/banana|coconut|papaya/.test(k),height=tall?h+5:h;line([[0,3],[-2,-height*.56],[1,-height]],'#8c6848',tall?6:5);line([[-1,-height*.5],[-15,-height*.76]],'#987451',2);line([[0,-height*.55],[17,-height*.79]],'#987451',2);if(form==='bonsai'){for(let j=0;j<4;j++){let x=(j%2?1:-1)*(10+j*3),y=-height+9+j*5;line([[0,-height*.48],[x,y]],'#886a48',3);for(let z=0;z<7;z++){let a=z*2.4;ellipse(x+Math.cos(a)*6,y+Math.sin(a)*4,8,4.5,grad(x-5,y-5,x+6,y+5,greens[z%3]));}}}else if(tall){for(let i=0;i<9;i++){let a=i*6.28/9;leaf(0,-height,Math.cos(a)*30,Math.sin(a)*13-5,greens[i%3],.20)}}else{for(let i=0;i<20;i++){let a=i*2.4,r=6+rand()*16;let x=Math.cos(a)*r,y=-height+Math.sin(a)*r*.58;ellipse(x,y,8+rand()*5,6+rand()*4,grad(x-6,y-6,x+8,y+8,greens[i%3]));leaf(x-3,y+2,8,-5,greens[(i+1)%3]);}}if(s>=2&&form!=='bonsai')for(let i=0;i<6;i++){let x=tall?(i%3-1)*6:(i%3-1)*13+rand()*5,y=-height+10+Math.floor(i/3)*11;if(k==='heritageApricot')bloom(x,y,5,fc,5);else if(!drawFruit(x,y,fc))fruit(x,y,/jackfruit|pomelo|Pomelo|coconut/.test(k)?7:4.7,/pear|mango|banana|papaya|avocado|soursop/i.test(k)?8:5.8,fc,/jackfruit|soursop/.test(k)?'dots':'');}}
 else if(form==='root'||form==='bulb'){for(let i=-1;i<=1;i++){let x=i*15,y=Math.abs(i)*4;if(s>=2){if(/carrot/i.test(k)){c.beginPath();c.moveTo(x-6,y-4);c.bezierCurveTo(x+9,y-7,x+5,y+7,x-1,y+15);c.quadraticCurveTo(x-6,y+3,x-6,y-4);c.fillStyle=grad(x-7,y,x+7,y,fc);c.fill();line([[x-3,y+2],[x+2,y+4]],color(fc,-25),.7);}else if(!drawFruit(x,y,fc))fruit(x,y,8,form==='bulb'?9:6,fc,/potato|ginger|turmeric/i.test(k)?'dots':'');}for(let j=-1;j<=1;j++)leaf(x,y-3,j*11,-h*.73-Math.abs(j)*3,greens[(j+3)%3],form==='bulb'?.12:.22);}}
 else if(form==='grain'||form==='spear'||form==='spike'){for(let i=-1;i<=1;i++){let x=i*14,y=Math.abs(i)*4,hh=h+(i===0?6:0);stem(x,y,hh,form==='grain'?3.5:3);for(let j=0;j<s+1;j++)leaf(x,y-5-j*8,(j%2?1:-1)*(12+j),-16,greens[j%3],.16);if(s>=2){if(form==='grain'&&k!=='sugarcane'){if(/rice/i.test(k)){for(let j=0;j<8;j++)fruit(x+Math.sin(j*1.7)*5,y-hh+j*2,1.8,3,fc);}else{fruit(x+4,y-hh*.63,5.5,12,fc,'dots');leaf(x+3,y-hh*.5,8,-14,greens[0]);}}else if(form==='spike'){
   if(k==='celosia')drawFlower(x,y-hh,fc);
   else for(let j=0;j<6;j++){
    const xx=x+(j%2?3:-3),yy=y-hh+j*3;
    if(flowerShapes[k]){c.save();c.translate(xx,yy);c.scale(.46,.46);drawFlower(0,0,fc);c.restore();}
    else fruit(xx,yy,2.8,3.5,fc);
   }
  }else if(form==='spear')fruit(x,y-hh,3.5,6,fc);else for(let j=1;j<4;j++)line([[x-2,y-j*10],[x+2,y-j*10]],'#d5ce87',1.2);}}}
 else if(form==='leaf'||form==='crown'||form==='rosette'||form==='fern'){const col=/purple/i.test(k)||form==='rosette'?tone:'#78a65f';for(let j=0;j<(foliage[k]?.[0]||12);j++){let a=j*2.4;let rr=12+s*5;leaf(Math.sin(a)*3,0,Math.cos(a)*rr,-h*.42+Math.sin(a)*rr*.45,j%3===0?color(col,-23):j%3===1?col:color(col,22),foliage[k]?.[1]??(form==='fern'?.18:.43));if(k==='swissChard'||k==='amaranth')line([[0,0],[Math.cos(a)*rr*.8,(-h*.42+Math.sin(a)*rr*.45)*.88]],color(tone,18),1.5);}if(form==='crown'&&s>=2)for(let j=0;j<13;j++){let a=j*2.4;fruit(Math.cos(a)*10,-h*.5+Math.sin(a)*6,5,4,fc,'dots');}if(form==='fern')for(let j=0;j<4;j++){let x=(j-1.5)*9;stem(x,0,h*.78);for(let z=0;z<6;z++){leaf(x,-z*5,-10,-6,greens[z%3]);leaf(x,-z*5,10,-7,greens[(z+1)%3]);}}}
 else if(form==='cactus'){for(let j=-1;j<=1;j++){let x=j*12;line([[x,2],[x,-h+Math.abs(j)*10]],'#609660',11);line([[x-2,0],[x-2,-h+Math.abs(j)*10]],'#a1c18a',1.5);if(s>=2&&k==='dragonfruit')fruit(x,-h+12,6,9,fc);else for(let z=0;z<5;z++)ellipse(x+3,-z*6,.8,1,'#e1d7ad');}}
 else if(form==='melon'){for(let j=0;j<7;j++){let a=j*2.4;leaf(0,1,Math.cos(a)*27,-9+Math.sin(a)*13,greens[j%3],.45);}if(s>=2){if(k==='pineapple'){fruit(0,-13,12,17,fc,'dots');for(let j=-2;j<=2;j++)leaf(0,-27,j*6,-16,greens[(j+3)%3],.16);}else{fruit(0,-9,21,13,fc,'stripe');line([[0,-20],[3,-26]],greens[0],3);}}}
 else if(form==='flower'){for(let i=-1;i<=1;i++){let x=i*16,y=Math.abs(i)*5,hh=h-Math.abs(i)*5;stem(x,y,hh);leaf(x,y-9,-12,-12,greens[1]);leaf(x,y-15,12,-11,greens[2]);if(s>=2){if(drawFlower(x,y-hh,fc))continue;if(/tulip/i.test(k)){fruit(x,y-hh,7,10,fc);ellipse(x-3,y-hh-2,3.5,8,grad(x-7,y-hh-10,x+2,y-hh+6,fc));}else if(/hydrangea|bougainvillea|carnation/i.test(k)){for(let j=0;j<6;j++){let a=j*2.4;bloom(x+Math.cos(a)*5,y-hh+Math.sin(a)*5,4,fc,5);}}else if(/lotus/i.test(k)){ellipse(x,y-3,12,4,'#75a781');for(let j=-2;j<=2;j++){c.save();c.translate(x+j*3,y-hh+Math.abs(j)*2);c.rotate(j*.29);ellipse(0,0,3.8,9,grad(-3,-8,3,8,fc));c.restore()}ellipse(x,y-hh+1,3.5,3,'#e5c46d');}else if(/orchid/i.test(k)){bloom(x,y-hh,8,fc,5);ellipse(x,y-hh+4,4,3,color(fc,-25));ellipse(x,y-hh+2,1.7,1.5,'#f7dd9b');}else if(/rose|peony/i.test(k)){bloom(x,y-hh,9,fc,9);for(let j=0;j<7;j++){let a=j*2.4;ellipse(x+Math.cos(a)*3.8,y-hh+Math.sin(a)*3.8,3.3,2.6,grad(x-5,y-hh-5,x+5,y-hh+5,fc));}}else bloom(x,y-hh,ripe?8.5:6,fc,/rose|peony|chrysanthemum/i.test(k)?12:/orchid|lily|lotus|Bloom/i.test(k)?6:9,/lily|lotus|Bloom/i.test(k)?'point':'round');}}}
 else {for(let i=-1;i<=1;i++){let x=i*15,y=Math.abs(i)*4;stem(x,y,h);for(let j=0;j<3;j++){leaf(x,y-7-j*8,-11,-10,greens[j]);leaf(x,y-8-j*8,12,-9,greens[(j+1)%3]);}if(s>=2){let berry=form==='berry';for(let j=0;j<(berry?5:2);j++){let xx=x+(j%2?5:-4),yy=y-h*.55+j*4;if(!drawFruit(xx,yy,fc))fruit(xx,yy,berry?4:5,berry?4.5:/eggplant|bean|okra|cucumber|zucchini|pea|Melon/i.test(k)?10:6,fc,/strawberry/i.test(k)?'dots':/striped/i.test(k)?'stripe':'');}}}}
 c.restore();}
 function sprite(k,s){const canvas=document.createElement('canvas');canvas.width=192;canvas.height=192;const c=canvas.getContext('2d');c.scale(2,2);paint(c,k,s);return canvas;}
 return Object.freeze({profile,paint,sprite});
})();
