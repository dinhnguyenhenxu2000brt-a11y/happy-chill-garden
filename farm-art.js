/* Original painted game sprites and materials, packed into one 256px-cell atlas. */
const FarmArt = (() => {
  const image = new Image();
  const script = document.currentScript;
  const textures = [];
  const world = {left:-260,top:-200,right:1260,bottom:900,originX:90,originY:85};
  const terrain = {
    farm:[[500,112],[810,269],[441,457],[131,299]],
    courtyards:[
      [[236,203],[272,180],[321,184],[333,198],[286,226],[250,224]],
      [[730,222],[772,216],[804,236],[810,257],[782,282],[746,266]]
    ],
    paths:[
      [[-207,200],[-123,208],[-64,238],[4,256],[62,251],[130,264],[146,290]],
      [[286,-146],[326,-76],[377,-30],[448,15],[504,65],[562,112]],
      [[786,201],[834,172],[911,143],[995,114],[1065,82],[1154,71]],
      [[659,393],[607,437],[523,459],[465,507],[416,579],[420,624],[448,680],[466,749],[497,846]]
    ],
    water:[
      [[-144,-226],[-43,-226],[31,-95],[142,0],[102,147],[155,221],[182,279],[152,361],[78,440],[110,537],[93,650],[66,725],[8,795],[-36,924],[-141,924],[-89,811],[-35,717],[22,650],[30,539],[0,458],[66,333],[93,279],[64,234],[15,162],[22,0],[-35,-92]],
      [[1268,207],[1284,484],[1200,523],[1100,562],[1017,640],[919,712],[812,779],[715,823],[650,910],[515,924],[531,775],[559,650],[584,571],[705,518],[786,447],[823,343],[927,265],[1000,237],[1108,184]]
    ],
    pond:{left:244,top:489,right:360,bottom:578},
    clearings:[
      {id:'north-meadow',left:462,top:-155,right:680,bottom:-57},
      {id:'west-meadow',left:-220,top:340,right:-58,bottom:490},
      {id:'east-meadow',left:1001,top:-105,right:1185,bottom:22},
      {id:'south-meadow',left:168,top:692,right:399,bottom:808}
    ],
    groves:[
      {left:-247,top:-186,right:-159,bottom:175},
      {left:101,top:-180,right:261,bottom:-29},
      {left:718,top:-165,right:970,bottom:9},
      {left:1048,top:653,right:1255,bottom:893},
      {left:22,top:719,right:146,bottom:886}
    ],
    ripples:[[-22,-116,8,12],[107,176,7,13],[135,243,7,12],[148,323,-6,13],
      [88,415,-6,10],[33,731,-9,16],[-61,851,-8,13],[872,330,-13,10],
      [823,409,-14,11],[771,485,-13,10],[680,563,-13,8],
      [1174,279,-15,8],[1060,419,-14,10],[996,525,-13,11],[750,753,-11,12]]
  };
  const inBox=(p,x,y)=>x>=p.left&&x<=p.right&&y>=p.top&&y<=p.bottom;
  function inPolygon(points,x,y){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [ax,ay]=points[i],[bx,by]=points[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
    }
    return inside;
  }
  function pathEdges(points,width){
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[1]-a[1])/length*width/2,dy=(a[0]-b[0])/length*width/2;
      left.push([x+dx,y+dy]);right.push([x-dx,y-dy]);
    }
    return left.concat(right.reverse());
  }
  const outerTrails=terrain.paths.map(points=>pathEdges(points,24));
  function landscapeZone(x,y){
    if(!inBox(world,x,y))return 'outside';
    if(terrain.courtyards.some(points=>inPolygon(points,x,y)))return 'buildings';
    if(inPolygon(terrain.farm,x,y))return 'farm';
    if(inBox(terrain.pond,x,y)||terrain.water.some(points=>inPolygon(points,x,y)))return 'water';
    if(outerTrails.some(points=>inPolygon(points,x,y)))return 'path';
    if(terrain.groves.some(p=>inBox(p,x,y)))return 'vegetation';
    if(terrain.clearings.some(p=>inBox(p,x,y)))return 'decoration';
    return 'meadow';
  }
  const edgeScenery=[
    ['tree',-206,-88,151],['tree',-169,6,125,true],[7,-208,88,59],[8,-218,151,81],
    ['tree',136,-104,148],['tree',214,-142,126,true],[6,190,-27,58],[8,266,-23,62],
    [9,364,-105,70],[7,391,-83,49],[7,687,-81,51],
    ['tree',764,-101,158],['tree',893,-148,154,true],[8,925,-76,64],[7,868,-29,51],
    ['tree',938,74,110],[9,1045,85,71,true],[7,1125,47,54],[8,1195,124,67],
    ['tree',1207,184,115,true],[6,1217,198,52],[7,1120,167,45],
    [9,-221,265,77],[7,-169,302,54],[8,-210,530,92],['tree',-174,560,150],
    [7,-97,537,49],[8,-204,670,72],['tree',-186,746,134,true],
    ['tree',110,805,154],[8,78,858,81],[9,142,667,72],[6,285,653,54],
    [7,415,695,53],['tree',326,874,156,true],[8,243,886,79],[6,471,878,67],
    [7,762,863,66],[8,923,821,91],['tree',1056,776,162],[7,1126,722,56],
    ['tree',1190,719,149,true],[6,1228,797,74],[8,1106,866,69],[9,1022,879,82]
  ];
  const anchor = {x:.5,y:1};
  const makeObject = (id,type,sprite,x,y,size,options={})=>({
    id,type,sprite,x,y,size,anchor,depth:y,...options
  });
  const buildingHit = {left:.10,top:.29,right:.90,bottom:.96};
  const objects = [
    makeObject('home','building',0,276,197,146,{interaction:buildingHit}),
    makeObject('warehouse','building',0,777,254,146,{flip:true,interaction:buildingHit}),
    makeObject('path-flowers','decoration',7,341,185,46),
    makeObject('west-canopy','vegetation',3,158,158,146,{seasons:[4,3,5,3],sway:.022}),
    makeObject('north-canopy','vegetation',3,798,172,132,{seasons:[4,3,5,3],sway:.017}),
    makeObject('south-canopy','vegetation',3,202,487,137,{seasons:[4,3,5,3],sway:.019}),
    makeObject('west-flowers','vegetation',8,120,373,80,{sway:.028}),
    makeObject('east-flowers','vegetation',8,793,405,73,{sway:.024}),
    makeObject('west-grass','vegetation',6,201,219,60,{sway:.026}),
    makeObject('bank-grass','vegetation',6,535,552,67,{sway:.028}),
    makeObject('pond-flowers','vegetation',7,429,531,52,{sway:.030}),
    makeObject('west-meadow-grass','vegetation',6,-168,514,66,{sway:.024}),
    makeObject('north-path-flowers','vegetation',7,416,-24,57,{sway:.027}),
    makeObject('north-birch','vegetation',3,744,-48,125,{seasons:[4,3,5,3],sway:.018}),
    makeObject('east-bank-flowers','vegetation',8,1151,177,72,{sway:.022}),
    makeObject('south-path-grass','vegetation',6,476,728,71,{sway:.021}),
    makeObject('south-bank-flowers','vegetation',7,807,856,66,{sway:.026})
  ];
  const sceneCache=new Map();
  function scene(tier=1){
    if(!sceneCache.has(tier)){
      const layers=objects.map(object=>{
        const item=object.id==='home'?{...object,tier,size:object.size+(tier-1)*4}:{...object};
        return {...item,bounds:objectBounds(item),hitBounds:item.interaction?objectHitBounds(item):null};
      });
      layers.sort((a,b)=>a.depth-b.depth||a.id.localeCompare(b.id));
      sceneCache.set(tier,{layers,buildings:layers.filter(object=>object.interaction)});
    }
    return sceneCache.get(tier);
  }
  function objectBounds(object){
    return {left:object.x-object.size*object.anchor.x,top:object.y-object.size*object.anchor.y,
      right:object.x+object.size*(1-object.anchor.x),bottom:object.y+object.size*(1-object.anchor.y)};
  }
  function objectHitBounds(object){
    const {left,top}=objectBounds(object),{size,interaction}=object;
    return {left:left+size*interaction.left,top:top+size*interaction.top,
      right:left+size*interaction.right,bottom:top+size*interaction.bottom};
  }
  const homeTints=['','', 'sepia(.18) saturate(1.25)', 'hue-rotate(322deg) saturate(1.18)',
    'hue-rotate(23deg) saturate(.82)', 'hue-rotate(42deg) saturate(.58)'];
  const ripe = {
    carrot: 14, corn: 15, lettuce: 16, tomato: 17, eggplant: 18,
    strawberry: 19, pumpkin: 20, watermelon: 21, apple: 22, sunflower: 23,
    rose: 24, lavender: 25, orchid: 26, succulent: 27,
    potato: 32, purpleCabbage: 33, rice: 34, sugarcane: 35, orange: 36,
    banana: 37, grape: 38, lotus: 39, cactus: 40, fern: 41, bonsai: 42,
    heritageApricot: 43, blackTulip: 44, heritageChrysanthemum: 45
  };
  let ready = false;
  const soilSprites = new Map();
  const propFilter = ['saturate(1.04) brightness(1.04)', 'saturate(1.12)', 'sepia(.12) saturate(.94)', 'saturate(.56) brightness(1.11)'];

  function cell(index) {
    return [index % 8 * 256, Math.floor(index / 8) * 256];
  }

  const loaded = new Promise(resolve => {
    image.onload = () => {
      if (image.naturalWidth !== 2048 || image.naturalHeight !== 1536) {
        resolve(false);
        return;
      }
      for (let index = 28; index < 32; index++) {
        const tile = document.createElement('canvas');
        const mirrored=index===28||index===31;
        tile.width=tile.height=mirrored?512:256;
        const paint=tile.getContext('2d'),[sx,sy]=cell(index);
        // Trim the atlas gutters and reflect the large terrain patterns across each seam.
        for(let row=0;row<(mirrored?2:1);row++)for(let col=0;col<(mirrored?2:1);col++){
          paint.setTransform(col?-1:1,0,0,row?-1:1,col*512,row*512);
          paint.drawImage(image,sx+5,sy+5,246,246,0,0,256,256);
        }
        textures.push(tile);
      }
      ready = true;
      resolve(true);
    };
    image.onerror = () => resolve(false);
    image.src = script?.dataset.atlas || 'assets/farm-atlas.webp';
  });

  function stamp(c,index,x,y,size,flip=false,pivot=anchor) {
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.imageSmoothingQuality = "high";
    c.drawImage(image, ...cell(index), 256, 256, -size*pivot.x, -size*pivot.y, size, size);
    c.restore();
  }

  function crop(c, kind, stage) {
    if (!ready) return false;
    if (stage > 0 && !Object.hasOwn(ripe, kind)) return false;
    c.beginPath();
    c.ellipse(48, 77, [21, 24, 27, 30][stage], 4 + stage * .7, 0, 0, Math.PI * 2);
    c.fillStyle = '#38462d36';
    c.fill();
    if (stage === 0) {
      const sprout = (kind.length + kind.charCodeAt(0)) % 2 ? 12 : 46;
      stamp(c, sprout, 38, 75, 27);
      stamp(c, sprout, 56, 77, 31, true);
      return true;
    }
    if (stage === 1 && Object.hasOwn(ripe, kind)) {
      stamp(c, 13, 40, 77, 42);
      stamp(c, 12, 64, 77, 26, true);
      return true;
    }
    c.save();
    if (stage === 2) c.filter = 'saturate(.76)';
    stamp(c, ripe[kind], 48, 77, stage === 2 ? 64 : 82);
    c.restore();
    return true;
  }

  function deadSoil(c, x, y, eligible) {
    let tile = soilSprites.get(eligible);
    if (!tile) {
      tile = document.createElement('canvas');
      tile.width = 224;
      tile.height = 112;
      const paint = tile.getContext('2d');
      paint.setTransform(2, 0, 0, 2, 112, 56);
      const top = outline([[0, -25], [53, 0], [0, 25], [-53, 0]], .07);
      const shade = paint.createLinearGradient(0, -25, 0, 25);
      shade.addColorStop(0, eligible ? '#61594b' : '#52534e');
      shade.addColorStop(1, '#393a34');
      paint.fillStyle = shade;
      paint.fill(top);
      paint.lineWidth = 1.5;
      paint.strokeStyle = eligible ? '#b8a374' : '#30342f';
      paint.stroke(top);
      paint.beginPath();
      paint.moveTo(-35, 0);
      paint.lineTo(-19, 4);
      paint.lineTo(-5, -5);
      paint.lineTo(9, 7);
      paint.lineTo(22, 5);
      paint.moveTo(-19, 4);
      paint.lineTo(-15, 13);
      paint.moveTo(-5, -5);
      paint.lineTo(-1, -13);
      paint.strokeStyle = '#aba38caa';
      paint.stroke();
      paint.beginPath();
      paint.arc(26, -5, 8.5, 0, Math.PI * 2);
      paint.fillStyle = eligible ? '#f1dc96' : '#323732';
      paint.fill();
      paint.beginPath();
      if (eligible) {
        paint.moveTo(22, -5);
        paint.lineTo(30, -5);
        paint.moveTo(26, -9);
        paint.lineTo(26, -1);
      } else {
        paint.rect(23, -6, 6, 5);
        paint.moveTo(24, -6);
        paint.lineTo(24, -8);
        paint.quadraticCurveTo(26, -12, 28, -8);
        paint.lineTo(28, -6);
      }
      paint.lineWidth = 1.25;
      paint.strokeStyle = eligible ? '#3b502b' : '#f4eddf';
      paint.stroke();
      soilSprites.set(eligible, tile);
    }
    c.drawImage(tile, x - 56, y - 28, 112, 56);
  }

  function outline(points, corner = 0) {
    const path = new Path2D();
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      const before = points[(i + points.length - 1) % points.length];
      const after = points[(i + 1) % points.length];
      const start = [x + (before[0] - x) * corner, y + (before[1] - y) * corner];
      const end = [x + (after[0] - x) * corner, y + (after[1] - y) * corner];
      if (i === 0) path.moveTo(...start);
      else path.lineTo(...start);
      path.quadraticCurveTo(x, y, ...end);
    }
    path.closePath();
    return path;
  }

  function material(c, key, path, opacity, transform) {
    c.save();
    c.globalAlpha = opacity;
    const pattern = c.createPattern(textures[key], 'repeat');
    pattern.setTransform(new DOMMatrix(transform));
    c.fillStyle = pattern;
    c.fill(path);
    c.restore();
  }

  function creek(c, points, palette, winter) {
    const path = outline(points, .22);
    c.lineJoin = 'round';
    c.strokeStyle = winter ? '#c5d8d0' : '#9c9d6f';
    c.lineWidth = 17;
    c.stroke(path);
    c.strokeStyle = winter ? '#edf4e9' : '#dad5a2';
    c.lineWidth = 9;
    c.stroke(path);
    const water = c.createLinearGradient(40, 90, 880, 550);
    water.addColorStop(0, palette.water[0]);
    water.addColorStop(1, palette.water[1]);
    c.fillStyle = water;
    c.fill(path);
    material(c, 3, path, winter ? .36 : .88, [.9, 0, 0, .67, 0, 0]);
    c.save();
    c.clip(path);
    c.beginPath();
    for (let i = 0; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const a = x + (nx - x) * .38, b = y + (ny - y) * .38;
      c.moveTo(a - 13, b);
      c.quadraticCurveTo(a, b + 4, a + 14, b);
    }
    c.lineWidth = 1.4;
    c.strokeStyle = winter ? '#ecfff199' : '#e7f7eb78';
    c.stroke();
    c.restore();
    c.strokeStyle = '#edfff0b0';
    c.lineWidth = 2;
    c.stroke(path);
  }

  function bed(r, h, colors) {
    const c = r.ctx, {a, b, index} = h;
    const diamond = [[a, b - 26], [a + 54, b], [a, b + 26], [a - 54, b]];
    const top = outline(diamond, .09);
    const edge = new Path2D();
    edge.addPath(top, new DOMMatrix().translate(0, 6));
    c.save();
    c.translate(1, 2.5);
    c.fillStyle = '#49372235';
    c.fill(edge);
    c.restore();
    c.fillStyle = colors[2];
    c.fill(edge);
    c.lineWidth = 1.4;
    c.strokeStyle = '#62442e';
    c.stroke(edge);
    const light = c.createLinearGradient(a - 35, b - 23, a + 30, b + 23);
    light.addColorStop(0, colors[0]);
    light.addColorStop(1, colors[1]);
    c.fillStyle = light;
    c.fill(top);
    material(c, 1, top, .33, [.43, .22, -.45, .23, index * 27, index * 9]);
    c.lineWidth = 1;
    c.strokeStyle = colors[0];
    c.stroke(top);
    for (const x of [-17, 0, 17]) {
      const y = x * -.5;
      const drift = (index + x + 18) % 3 - 1;
      r.line([[a + x - 19, b + y - 10], [a + x - 5, b + y - 3 + drift], [a + x + 8, b + y + 3], [a + x + 19, b + y + 10]], colors[2], 2.2);
      r.line([[a + x - 16, b + y - 6], [a + x, b + y + 2 + drift], [a + x + 16, b + y + 11]], colors[0], 1);
    }
  }

  function trail(c,points,palette,winter){
    const path=outline(points,.17);
    c.lineWidth=2;
    c.strokeStyle=winter?'#f2eee2':'#a7976270';
    c.stroke(path);
    c.fillStyle=palette.path;
    c.fill(path);
    material(c,2,path,.74,[.58,.28,-.55,.29,0,0]);
  }

  function ground(r, palette, soils) {
    const c = r.ctx, season = r.groundSeason, winter = season === 3;
    const land = new Path2D();
    land.rect(world.left,world.top,world.right-world.left,world.bottom-world.top);
    const wash = c.createLinearGradient(85, 80, 825, 560);
    wash.addColorStop(0, palette.grass[0]);
    wash.addColorStop(.52, palette.grass[1]);
    wash.addColorStop(1, palette.grass[0]);
    c.fillStyle = wash;
    c.fill(land);
    material(c, 0, land, winter ? .19 : .58, [.92, -.06, .08, .68, 0, 0]);

    for(const grove of terrain.groves){
      const x=(grove.left+grove.right)/2,y=(grove.top+grove.bottom)/2;
      const radius=Math.max(grove.right-grove.left,grove.bottom-grove.top)*.67;
      const shade=c.createRadialGradient(x,y,0,x,y,radius);
      shade.addColorStop(0,winter?'#5f868d27':'#42633428');
      shade.addColorStop(1,'#45653700');
      c.fillStyle=shade;
      c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    for(const clearing of terrain.clearings){
      const x=(clearing.left+clearing.right)/2,y=(clearing.top+clearing.bottom)/2;
      const rx=(clearing.right-clearing.left)*.65,ry=(clearing.bottom-clearing.top)*.72;
      r.ellipse(x,y,rx,ry,winter?'#fff7dd1e':'#e8edac38');
    }
    for(const points of outerTrails)trail(c,points,palette,winter);
    for(const points of terrain.water)creek(c,points,palette,winter);
    const plot = outline([r.project(-.62, -.62), r.project(4.63, -.62), r.project(4.63, (r.rows||5)-.37), r.project(-.62, (r.rows||5)-.37)], .025);
    c.lineWidth = 6;
    c.strokeStyle = '#74664c78';
    c.stroke(plot);
    c.fillStyle = palette.path;
    c.fill(plot);
    material(c, 2, plot, .87, [.57, .29, -.57, .29, 16, 12]);
    const trails = [
      [[127, 278], [163, 253], [238, 216], [380, 136], [408, 150], [250, 241], [171, 286], [147, 303]],
      [[492, 138], [558, 96], [654, 123], [768, 192], [805, 261], [778, 280], [735, 211], [642, 155], [561, 123], [520, 154]],
      [[253, 205], [276, 190], [302, 186], [321, 195], [295, 208], [266, 218]],
      [[731, 232], [755, 230], [779, 242], [789, 265], [765, 271], [746, 254]],
      [[659, 391], [681, 376], [752, 407], [814, 417], [825, 441], [749, 430]]
    ];
    for(const points of [...trails,...terrain.courtyards])trail(c,points,palette,winter);

    for (const h of r.hits) bed(r, h, soils[r.groundSoils?.[h.index]] || soils.loam);

    const tree = season === 2 ? 5 : season === 0 ? 4 : 3;
    const props = [
      [3, 565, 135, 113, true],
      [1, 650, 184, 120],
      [8, 95, 226, 71], [10, 345, 158, 50],
      [2, 141, 292, 144], [7, 227, 265, 44], [6, 168, 351, 68],
      [8, 143, 403, 48], [7, 181, 382, 50], [7, 760, 309, 63],
      [9, 209, 356, 86, true], [9, 261, 383, 82, true], [9, 314, 411, 82, true],
      [9, 626, 427, 84], [9, 682, 400, 82], [9, 737, 374, 82],
      [6, 228, 401, 77], [7, 280, 433, 58], [7, 730, 417, 52],
      [2, 806, 465, 132, true], [8, 713, 485, 95], [8, 660, 530, 72, true], [7, 692, 468, 48],
      [6, 345, 474, 70], [6, 613, 478, 78],
      [11, 300, 579, 161], [tree, 132, 563, 149, true], [5, 526, 585, 132]
    ];
    for(const [sprite,...placement] of edgeScenery)props.push([sprite==='tree'?tree:sprite,...placement]);
    props.sort((a,b)=>a[2]-b[2]);
    c.filter = propFilter[season];
    for (const prop of props) {
      const [id, x, y, size] = prop;
      if (id <= 5 || id === 9) r.ellipse(x + size * .06, y - 3, size * .29, size * .067, '#3b47302b');
      stamp(c,...prop);
    }
    c.filter = 'none';
  }

  function drawObject(r,object,w,now,motion){
    const {id,type,sprite,x,y,size,flip,anchor,tier}=object,c=r.ctx;
    if(!ready){
      if(type==='building'){
        c.save();c.translate(x,y);c.scale(size/176,size/176);
        r.house(0,-18);c.restore();
      }
      else if(type==='decoration')r.flower(x,y);
      return;
    }
    c.save();
    if(type==='building'){
      r.ellipse(x+size*.06,y-3,size*.29,size*.067,'#3b47302b');
      c.filter=propFilter[w.season];
      if(id==='home'){
        c.save();
        if(homeTints[tier])c.filter+=' '+homeTints[tier];
        stamp(c,sprite,x,y,size,flip,anchor);
        c.restore();
        if (tier >= 2) stamp(c, 7, x - 45, y - 2, 38);
        if (tier >= 3) stamp(c, 7, x + 43, y + 1, 34, true);
        if (tier >= 4) stamp(c, 10, x - 52, y + 8, 51);
        if (tier >= 5) stamp(c, 8, x + 47, y + 11, 56);
      }else{
        c.save();
        c.filter += ' sepia(.62) saturate(.85)';
        stamp(c,sprite,x,y,size,flip,anchor);
        c.restore();
        stamp(c,10,x+40,y+4,42);
      }
    }else{
      const variant=object.seasons?.[w.season]??sprite;
      if(type==='vegetation'&&sprite===3)r.ellipse(x+size*.06,y-3,size*.29,size*.067,'#3b47302b');
      c.translate(x,y);
      if(motion&&object.sway)c.transform(1,0,Math.sin(now/830+x)*object.sway,1,0,0);
      stamp(c,variant,0,0,size,flip,anchor);
    }
    c.restore();
  }

  function restoredSoil(r, x, y) {
    r.line([[x-29,y+9],[x,y+23],[x+29,y+9]],'#edd09caa',1.6);
  }

  function resident(r, actor) {
    const {x,y,flip,step,action}=actor,c=r.ctx;
    r.ellipse(x,y-2,15,4,'#38483040');
    c.save();
    c.translate(x,y);
    c.rotate(step*.012+(action==='plant' ? .08 : 0));
    stamp(c,47,0,-Math.abs(step)*3,138,flip);
    c.restore();
    const d=flip?-1:1;
    if(action==='water'){
      r.line([[x+d*12,y-25],[x+d*20,y-17],[x+d*24,y-8]],'#96dcea',2);
    }else if(action==='plant'){
      r.ellipse(x+d*18,y-3,2,1.5,'#ccaa69');
    }else if(action==='harvest'){
      r.ellipse(x+d*12,y-22,5,4,'#e0b074');
    }
  }

  return {loaded,world,terrain,landscapeZone,scene,objectBounds,objectHitBounds,drawObject, get ready() { return ready; }, ground, crop, resident, deadSoil, restoredSoil};
})();
