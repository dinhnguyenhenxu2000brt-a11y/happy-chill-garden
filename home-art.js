// Home presentation only. All ownership, placement and upgrade rules stay in HomeCore.
const HomeArt=(()=>{
 const floors={wood:['#d7b28a','#c69a70'],sage:['#b7c8a7','#9daf90'],cream:['#e9dec6','#d8c9ab'],stone:['#cbd5cc','#b5c4ba'],walnut:['#a78366','#89664e']};
 const walls={linen:'#e8d7b4',mint:'#b7d3bd',rose:'#e0b7b7',slate:'#a8babe'};
 const poly=(p,f,s='#79684d',w=1)=>`<polygon points="${p}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const line=(p,s,w=1)=>`<polyline points="${p}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const ellipse=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const rect=(x,y,w,h,f,r=0,s='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}"/>`;
 const group=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const tree=(x,y,s=1)=>group(x,y,s,ellipse(0,3,23,8,'#426b4b30')+rect(-3,-28,6,31,'#93704e',2)+
  '<g class="home-leaves">'+ellipse(-10,-32,17,16,'#6d9d77')+ellipse(11,-37,17,18,'#83ae7d')+
  ellipse(0,-48,19,17,'#a8c58a')+ellipse(-5,-53,10,7,'#c7d9a2')+'</g>');
 const bloom=(x,y,c)=>group(x,y,1,line('0,0 0,-10','#5d8858',1.6)+ellipse(-3,-4,4,2,'#88ad6e')+ellipse(0,-12,4,4,c)+ellipse(0,-12,1.5,1.5,'#e9c56b'));
 function cottage(x,y,s,roof='#9c7967',wide=1){return group(x,y,s,`<g transform="scale(${wide} 1)">`+ellipse(0,10,66,20,'#42634c30')+poly('-50,-31 0,-6 0,32 -50,7','#f5e5c8')+poly('0,-6 51,-32 51,6 0,32','#d7b591')+poly('-58,-32 -20,-81 36,-53 0,-6',roof,'#725e50')+poly('-20,-81 37,-82 60,-32 36,-53','#b69581','#725e50')+Array.from({length:5},(_,i)=>line(`${-51+i*7},${-38-i*9} ${4+i*7},${-10-i*9}`,'#fff4d235',1.6)).join('')+poly('-20,17 -20,-10 -5,-2 -5,25','#9b7450')+poly('13,-1 34,-12 34,4 13,15','#90b6b6','#f9edcf',2)+'<g class="home-window-light">'+poly('14,-1 33,-11 33,4 14,14','#ffde99','none')+'</g>'+line('23,-6 23,9','#f9edcf',2)+poly('-40,-17 -28,-11 -28,2 -40,-4','#9dc4c4','#f9edcf',2)+poly('24,-69 35,-75 35,-94 24,-89','#b28b75')+line('22,-91 37,-98','#e6c7a7',3)+`</g>`);}
 const exteriorCache=new Map(),roomBackgrounds=new Map();
 function exterior(t){t=Math.max(1,Math.min(5,t));if(exteriorCache.has(t))return exteriorCache.get(t);let art=rect(0,0,360,205,'#e9eedc',12)+ellipse(180,161,150,40,'#8aaa772c')+poly('180,53 337,133 180,198 23,133','#a7bf91','#789a79')+poly('180,65 320,133 180,187 40,133','#c7d5a3','none')+poly('165,118 194,131 131,177 100,162','#e0c9a6','#c3ae8c')+tree(55,110,.85)+tree(301,118,.9);
 if(t>=2){art+=poly('38,135 90,109 129,130 78,157','#a47e58')+Array.from({length:8},(_,i)=>bloom(63+(i%4)*12,129+Math.floor(i/4)*11,['#eab1b8','#eed17e','#d4b6cf'][i%3])).join('')+line('28,140 76,166 119,145','#e9d5b3',5)+Array.from({length:5},(_,i)=>line(`${32+i*11},${138+i*6} ${32+i*11},${126+i*6}`,'#a18c6f',3)).join('');}
 if(t>=3)art+=cottage(227,111,.85,'#8ca4a7');
 if(t>=4)art+=cottage(117,113,.82,'#9d9085')+ellipse(259,155,25,11,'#bfcabf')+ellipse(259,154,20,8,'#8ac8ce')+line('259,155 259,133','#c5d5c9',4)+line('246,151 259,133 272,151','#e1f5f4',1.5);
 art+=cottage(178,120,t>=4?1.08:t===3?1:.91,t>=4?'#829ca8':'#ac806b',t===5?1.18:1);
 if(t===5)art+=cottage(223,82,.65,'#8ca4b2')+cottage(130,82,.65,'#8ca4b2')+line('106,159 150,181 205,157 252,179','#e8d4b3',4);
 art+=tree(302,167,.65)+tree(38,162,.66);
 const svg=`<svg viewBox="0 0 360 205" aria-hidden="true" focusable="false">${art}</svg>`;
 exteriorCache.set(t,svg);return svg;}
 // Small original object silhouettes. Existing 25 inventory icons remain the fallback and controls.
 const furnitureCache=new Map();
 function object(k,a){
  const key=k+':'+a;
  if(!furnitureCache.has(key))furnitureCache.set(key,drawFurniture(k,a));
  return furnitureCache.get(key);
 }
 function drawFurniture(k,a){const turn=a%2, flip=a>=2?-1:1;let art='';const wood='#bd9469',dark='#96724f',light='#e4c59b';const box=(w,h,c,side=dark)=>poly(`${-w},-8 0,${-8-w/2} ${w},-8 0,${-8+w/2}`,c)+poly(`${-w},-8 0,${-8+w/2} 0,${-8+w/2+h} ${-w},${-8+h}`,side)+poly(`0,${-8+w/2} ${w},-8 ${w},${-8+h} 0,${-8+w/2+h}`,'#ac8b69');
 if(['bed','doubleBed'].includes(k)){art=box(k==='bed'?17:23,8,'#e7cfb0')+poly('-18,-15 0,-24 21,-13 3,-4',k==='bed'?'#91b4a0':'#b7a1c5')+poly('-18,-15 -18,-27 -2,-19 -2,-7','#b28a64')+line('10,-17 -8,-9','#fff2cd',2)+poly('-14,-17 -6,-21 3,-16 -5,-12','#fff1d7');}
 else if(k==='sofa'){art=box(23,9,'#a9c2a8','#7a9f89')+poly('-23,-12 -23,-26 0,-14 0,0','#789f8a')+poly('0,-14 19,-23 19,-10 0,0','#93b39d')+poly('-17,-11 1,-20 17,-12 -1,-3','#c3d4b8');}
 else if(k==='table'){art=line('-17,-2 -17,12 16,-2 16,11',dark,3)+box(21,4,light)+line('-13,-12 7,-2 -13,-12 -8,-15 13,-5','#c59b68',1)+line('-16,-10 2,-2 16,-9','#fff0ce',1);}
 else if(k==='chair'){art=line('-12,0 -12,11 10,1 10,11',dark,3)+poly('-12,-9 -12,-28 6,-19 6,-5',wood)+line('-10,-24 4,-17 -10,-24 -10,-12','#f6d59b',1.6)+box(12,3,'#dfc39b');}
 else if(k==='bench'){art=line('-23,-8 -23,8 22,-6 22,12',dark,3)+poly('-25,-19 0,-7 24,-20 24,-11 0,2 -25,-10',wood)+box(24,4,light);}
 else if(k==='lounge'){art=poly('-22,-13 -25,-26 0,-15 2,-6','#b0bea0')+box(23,4,'#e9d6ad')+line('-19,-7 0,2 19,-7','#a8936f',1.8);}
 else if(['bookcase','nightstand','counter','stove','piano'].includes(k)){let c=k==='piano'?'#514d50':k==='stove'?'#9caeaa':k==='counter'?'#92af99':wood;art=box(20,14,c);if(k==='bookcase')art+=poly('-20,-8 -20,-42 0,-32 0,2',wood)+line('-19,-30 -1,-21 -1,-10','#e8cb9e',3)+line('-15,-35 -15,-25 -9,-32 -9,-22','#92ab87',3);else if(k==='piano')art+=poly('-17,-7 0,2 19,-8 19,-3 0,8 -17,-1','#f7ecd6')+line('-10,-4 -10,0 -3,0 -3,4 5,4 5,0','#49494b',1);else if(k==='stove')art+=ellipse(-7,-10,5,2.5,'#485b59')+ellipse(7,-10,5,2.5,'#485b59');else art+=line('-15,0 -4,5','#785a43',2);}
 else if(['plant','roseVase','sunflowerVase','lotusPot','succulentPot','flowers'].includes(k)){art=ellipse(0,7,16,6,'#45684d25')+poly('-11,-5 11,-5 7,10 -7,10','#c38d6a')+ellipse(0,-5,11,5,'#8c7150')+line('0,-5 0,-27','#608a5e',2)+ellipse(-6,-15,8,4,'#80a56e')+ellipse(7,-20,8,4,'#a0ba80');const colors={roseVase:'#d98599',sunflowerVase:'#e8c05d',lotusPot:'#e9b3cc',flowers:'#dba0ad'};if(colors[k])art+=bloom(0,-18,colors[k])+bloom(-7,-12,colors[k])+bloom(7,-14,colors[k]);else art+=ellipse(0,-26,8,9,'#81ac79');}
 else if(k==='fountain'){art=ellipse(0,5,23,11,'#a7b8aa')+ellipse(0,3,19,7,'#8ac8cf')+line('0,3 0,-22','#a7bab3',5)+line('-13,0 0,-22 13,0','#e6f8f3',2);}
 else if(k==='path'){art=poly('-25,0 0,-13 25,0 0,13','#d9d5be')+line('-12,-6 12,6 12,-6 -12,6','#a7ad9e',1);}
 else if(['fence','pergola'].includes(k)){art=line('-21,3 -21,-22 20,-2 20,22',wood,4)+line('-21,-15 20,5','#d2b085',4);if(k==='pergola')art+=poly('-21,-23 0,-34 21,-23 0,-12','#8baa73')+bloom(9,-16,'#e4a3b3');}
 else if(['lamp','lantern'].includes(k)){art=ellipse(0,8,12,5,'#9a805f')+line('0,7 0,-28','#8a795d',3)+poly('-10,-25 -7,-38 7,-38 10,-25','#f2d893','#b59a63')+ellipse(0,-22,12,5,'#f3dea275');}
 else if(k==='statue'){art=box(13,6,'#d1d8cf','#a8b9ae')+poly('-7,-6 -5,-29 4,-29 8,-6','#dce1d4')+ellipse(0,-34,7,7,'#dce1d4');}
 return `<g transform="scale(${flip} 1) ${turn?'skewY(12)':''}">${art}</g>`;
 }
 function room(h,r,selected,plan){const d=HomeCore.rooms[r],cols=d.cols,rows=d.size/cols, outdoor=['yard','terrace'].includes(r),f=floors[h.theme]||floors.wood,w=walls[h.wall]||walls.linen;const tw=cols===4?35:44,th=tw*.53,ox=180+(rows-cols)*tw/2,oy=85;const point=(x,y)=>[ox+(x-y)*tw,oy+(x+y)*th];const P=(x,y)=>point(x,y).join(',');const [ax,ay]=point(0,0),[bx,by]=point(cols,0),[cx,cy]=point(0,rows);
 const key=[r,h.theme,h.wall].join(':');
 let art=roomBackgrounds.get(key);
 if(art===undefined){
 art=rect(0,0,360,270,outdoor?'#dfead4':'#eeeade',12)+ellipse(180,222,151,25,'#55725820');
 if(!outdoor){art+=poly(`${ax},${ay-61} ${bx},${by-61} ${bx},${by} ${ax},${ay}`,w)+poly(`${ax},${ay-61} ${cx},${cy-61} ${cx},${cy} ${ax},${ay}`,'#f1dfc5')+line(`${ax},${ay-7} ${bx},${by-7}`,'#b69c79',4)+line(`${ax},${ay-7} ${cx},${cy-7}`,'#b69c79',4);let [wx,wy]=point(1.05,0);art+=poly(`${wx-22},${wy-52} ${wx+20},${wy-30} ${wx+20},${wy-6} ${wx-22},${wy-28}`,'#a4c6cb','#f9eddb',3)+line(`${wx-1},${wy-41} ${wx-1},${wy-17}`,'#f9eddb',2);
 art+=`<g class="home-window-light">${poly(`${wx-20},${wy-48} ${wx+18},${wy-28} ${wx+18},${wy-9} ${wx-20},${wy-30}`,'#ffd88d','none')}</g>`;
 art+=group(wx,wy,1,line('-24,-54 23,-30','#966747',2)+poly('-23,-53 -14,-48 -20,-35 -17,-23 -25,-27','#92ae9a')+poly('13,-34 22,-29 23,-3 16,-7 19,-16','#789984')+line('-22,-27 20,-5','#ba895e',3));
 const colors={inside:'#8eaa80',bedroom:'#c3959d',kitchen:'#8fa8ae',hall:'#b4a087'};
 const [fx,fy]=point(.0,1.17);
 art+=poly(`${fx},${fy-44} ${fx-23},${fy-33} ${fx-23},${fy-11} ${fx},${fy-22}`,'#f6e7c7','#a48764',2)+
  line(`${fx-20},${fy-18} ${fx-11},${fy-31} ${fx-2},${fy-26}`,colors[r],3);
 }
 else {art+=tree(43,89,.8)+tree(312,91,.75);}
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let i=y*cols+x;let pts=`${P(x,y)} ${P(x+1,y)} ${P(x+1,y+1)} ${P(x,y+1)}`;art+=poly(pts,outdoor?['#b6ca92','#a5bc87'][(x+y)%2]:f[(x+y)%2],'#b2a78b',.8);let [px,py]=point(x+.5,y+.5);if(!outdoor){
  if(h.theme==='stone')art+=line(`${px-12},${py-3} ${px-2},${py-8} ${px+11},${py-3}`,'#f6f3df70',1.3);
  else for(const offset of [-7,2,10]){
   const span=offset===2?18:13;
   art+=line(`${px-span},${py+offset-span*.48} ${px+span},${py+offset+span*.48}`,'#fff6db42',1.05);
  }
 }}
 if(roomBackgrounds.size>=12)roomBackgrounds.delete(roomBackgrounds.keys().next().value);
 if(!outdoor){
  const [x,y]=point(1.05,0);
  art+=group(x,y,1,'<g class="home-window-light">'+poly('-19,-5 19,12 -23,42 -61,25','#ffe5a055','none')+line('0,4 -42,34','#fff2c445',2)+'</g>');
 }
 roomBackgrounds.set(key,art);
 }
 for(const [i,color] of [[selected,'#f9edbe88'],[plan?.to,'#bce6bb77']]){
  if(!Number.isInteger(i))continue;
  const x=i%cols,y=Math.floor(i/cols);
  art+=poly(`${P(x,y)} ${P(x+1,y)} ${P(x+1,y+1)} ${P(x,y+1)}`,color,'#467c69',2);
 }
 const slots=Array.from({length:d.size},(_,i)=>i).sort((a,b)=>(Math.floor(a/cols)+a%cols)-(Math.floor(b/cols)+b%cols));for(const i of slots){const k=h[r][i];if(!k)continue;const [x,y]=point(i%cols+.5,Math.floor(i/cols)+.5);const artObject='<g data-slot="'+i+'">'+ellipse(0,7,21,7,'#435b3c24')+ellipse(0,8,13,4,'#493b2626')+object(k,h.rotation[r][i])+'</g>';
 art+=group(x,y-5,cols===4?.83:1,plan?.from===i?`<g opacity=".42">${artObject}</g>`:artObject);
 if(k==='lamp'||k==='lantern')art+=`<ellipse class="home-lamp-glow" cx="${x}" cy="${y-31}" rx="14" ry="8" fill="#fce6a6"/>`;
 }
 if(plan){
  const i=plan.to,[x,y]=point(i%cols+.5,Math.floor(i/cols)+.5);
  art+=group(x,y-5,cols===4?.83:1,`<g opacity=".68">${object(plan.item,plan.rotation)}</g>`);
 }
 if(outdoor){art+=bloom(38,194,'#e5b1c7')+bloom(48,200,'#f3d77c')+bloom(305,204,'#e5b1c7');}return `<svg viewBox="0 0 360 270" aria-hidden="true" focusable="false">${art}</svg>`;}
 function furniture(k,a=0){return `<svg viewBox="-32 -48 64 74" aria-hidden="true">${ellipse(0,9,24,7,'#435b3c30')}${object(k,a)}</svg>`;}
 return {exterior,room,furniture};
})();
