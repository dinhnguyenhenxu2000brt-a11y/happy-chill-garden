/* Original painted game sprites and materials, packed into one 256px-cell atlas. */
const FarmArt = (() => {
  const image = new Image();
  const script = document.currentScript;
  const textures=new Map();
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
    ['tree',-206,-88,151],['tree',-169,6,125,true],['meadow-flowers',-208,88,59],['rocks',-218,151,81],
    ['tree',136,-104,148],['tree',214,-142,126,true],['hydrangea',190,-27,58],['rocks',266,-23,62],
    ['fence',364,-105,70],['meadow-flowers',391,-83,49],['meadow-flowers',687,-81,51],
    ['tree',764,-101,158],['tree',893,-148,154,true],['rocks',925,-76,64],['meadow-flowers',868,-29,51],
    ['tree',938,74,110],['fence',1045,85,71,true],['meadow-flowers',1125,47,54],['rocks',1195,124,67],
    ['tree',1207,184,115,true],['hydrangea',1217,198,52],['meadow-flowers',1120,167,45],
    ['fence',-221,265,77],['meadow-flowers',-169,302,54],['rocks',-210,530,92],['tree',-174,560,150],
    ['meadow-flowers',-97,537,49],['rocks',-204,670,72],['tree',-186,746,134,true],
    ['tree',110,805,154],['rocks',78,858,81],['fence',142,667,72],['hydrangea',285,653,54],
    ['meadow-flowers',415,695,53],['tree',326,874,156,true],['rocks',243,886,79],['hydrangea',471,878,67],
    ['meadow-flowers',762,863,66],['rocks',923,821,91],['tree',1056,776,162],['meadow-flowers',1126,722,56],
    ['tree',1190,719,149,true],['hydrangea',1228,797,74],['rocks',1106,866,69],['fence',1022,879,82]
  ];
  const anchor=Object.freeze({x:.5,y:1});
  const buildingHit=Object.freeze({left:.10,top:.29,right:.90,bottom:.96});
  const categories=Object.freeze({
    tree:'Cây xanh',bush:'Bụi cây',grass:'Thảm cỏ',flower:'Hoa trang trí',building:'Công trình',
    fence:'Hàng rào',path:'Đường đi và đất',water:'Mặt nước',bridge:'Cầu',rock:'Đá trang trí',
    light:'Đèn',decoration:'Ghế và vật trang trí',character:'Nhân vật',crop:'Cây trồng',effect:'Hiệu ứng môi trường'
  });
  const placement=Object.freeze({zones:Object.freeze(['decoration']),scale:Object.freeze([.8,1.2]),
    orientation:'mirror-x',overlap:'reject'});
  const surfaceSeason=Object.freeze(['spring','summer','autumn','winter']);
  const homeLevels=Object.freeze([
    {size:146,tint:''},{size:150,tint:'sepia(.18) saturate(1.25)'},{size:154,tint:'hue-rotate(322deg) saturate(1.18)'},
    {size:158,tint:'hue-rotate(23deg) saturate(.82)'},{size:162,tint:'hue-rotate(42deg) saturate(.58)'}
  ].map(Object.freeze));
  // Logical passes share the same bitmap and depth merge in IsoRenderer.
  const layers=Object.freeze({
    cached:['terrain','path','water','soil'],
    world:['shadow','vegetation','building','character','decoration'],
    overlay:['environment','lighting','weather','labels']
  });
  const groundShadow=Object.freeze({x:.06,y:-3,rx:.29,ry:.067,alpha:.169,layer:'shadow'});
  // Masks use the original 256px cell coordinates. Each polygon follows the
  // visible silhouette and stops at a joint or seam. The rest is the base.
  const separationMasks=Object.freeze({
    'tree-summer':[['Tán và cành ngoài',128,179,[[0,0],[256,0],[256,219],[177,219],[158,186],[140,177],[124,186],[104,179],[83,213],[0,226]]]],
    'hydrangea':[['Cụm hoa trên',169,139,[[130,55],[241,55],[215,113],[192,127],[169,133],[147,116],[135,93]]]],
    'meadow-flowers':[['Ngọn cỏ và bông',112,183,[[4,45],[169,45],[167,122],[143,160],[130,179],[111,183],[94,166],[67,179],[28,161],[4,158]]]],
    'crop:sunflower':[['Đầu hoa',91,112,[[19,19],[162,16],[158,71],[139,105],[104,114],[83,113],[58,108],[27,91]]]],
    'crop:lettuce':[['Lá ngoài bên trái',95,205,[[5,110],[52,113],[68,154],[77,174],[105,188],[103,210],[85,229],[52,243],[5,229]]]],
    'crop:carrot':[['Chùm lá',130,178,[[6,13],[249,13],[248,143],[209,166],[188,184],[163,176],[128,177],[103,188],[82,182],[61,173],[9,179]]]],
    'crop:tomato':[['Chùm quả phía trên',161,96,[[125,83],[162,87],[184,103],[192,130],[216,145],[221,153],[208,167],[185,169],[152,160],[146,143],[127,133],[116,111]]]],
    'crop:corn':[['Bông ngô bên trái',69,126,[[37,24],[104,25],[116,51],[88,68],[80,80],[73,104],[73,126],[65,128],[64,100],[53,78],[37,57]]]],
    'resident':[['Giỏ đan',158,155,[[157,140],[186,139],[215,147],[235,171],[231,196],[218,213],[180,211],[156,190],[150,168]]]],
    'home':[['Cửa sổ',202,194,[[180,186],[218,171],[222,187],[221,202],[196,215],[180,215]]]],
    'pond':[['Mặt ao',125,175,[[49,167],[72,147],[110,141],[145,142],[182,151],[204,169],[207,189],[184,203],[148,213],[101,214],[69,200],[51,186]]]]
  });
  const registry=new Map();
  function addAsset(id,name,category,ref,size,options={}){
    const {decorate=false,width=size*.45,depth=size*.2,...display}=options;
    const region=Number.isInteger(ref.cell)?Object.freeze([...cell(ref.cell),256,256]):null;
    const shadow=['building','tree'].includes(category)?groundShadow:null;
    registry.set(id,Object.freeze({
      region,nativeSize:region?256:null,pivot:anchor,shadow,parts:null,
      architecture:['home','warehouse'].includes(id)&&typeof ArchitectureArt!=='undefined'?ArchitectureArt.profile:null,
      composition:region?'atlas-cell':ref.kind,
      separation:separationMasks[id]??(id==='warehouse'?separationMasks.home:null),
      id,get name(){return typeof name==='function'?name():name;},category,ref:Object.freeze(ref),size,anchor,foot:anchor,
      footprint:Object.freeze({width,depth}),interaction:null,animation:null,seasonal:null,
      placement:decorate?(decorate===true?placement:decorate):null,...display
    }));
  }
  function atlas(id,name,category,cell,size,options){
    addAsset(id,name,category,{kind:'atlas',cell},size,options);
  }
  function surface(id,name,category,cell,mirror=false,animation=null,options={}){
    addAsset(id,name,category,{kind:'material',cell,mirror},256,{seasonal:surfaceSeason,animation,...options});
  }
  const sway=Object.freeze({kind:'sway',period:830,strength:.022});
  const ripple=Object.freeze({kind:'flow',period:1720});
  const glow=Object.freeze({kind:'glow',mode:'night'});
  const seasonalTrees=Object.freeze(['tree-spring','tree-summer','tree-autumn','tree-summer']);
  atlas('home','Nhà','building',0,146,{interaction:buildingHit,levels:homeLevels,composition:'atlas+parts',
    parts:[{assetId:'meadow-flowers',x:-45,y:-2,size:38,
      visible:s=>s.tier>=2,skew:s=>.036*Math.sin(s.time/810)*s.wind},
      {assetId:'meadow-flowers',x:43,y:1,size:34,flip:true,visible:s=>s.tier>=3},
      {assetId:'stepping-stones',x:-52,y:8,size:51,visible:s=>s.tier>=4},
      {assetId:'rocks',x:47,y:11,size:56,visible:s=>s.tier>=5}]});
  atlas('warehouse','Kho','building',0,146,{interaction:buildingHit,flip:true,tint:'sepia(.62) saturate(.85)'});
  atlas('market','Quầy nông sản','building',1,120);
  atlas('bridge','Cầu gỗ','bridge',2,144);
  atlas('tree-summer','Cây quả tán xanh','tree',3,146,{decorate:true,animation:sway,seasonal:seasonalTrees});
  atlas('tree-spring','Cây hoa xuân','tree',4,146,{decorate:true,animation:sway});
  atlas('tree-autumn','Cây lá vàng','tree',5,146,{decorate:true,animation:sway});
  atlas('hydrangea','Bụi cẩm tú cầu','bush',6,67,{decorate:true,animation:sway,seasonal:surfaceSeason});
  atlas('meadow-flowers','Cỏ hoa dại','flower',7,52,{decorate:true,animation:sway,seasonal:surfaceSeason});
  atlas('rocks','Cụm đá ven cỏ','rock',8,73,{decorate:true});
  atlas('fence','Hàng rào gỗ','fence',9,82,{decorate:true,width:57,depth:13});
  atlas('stepping-stones','Phiến đá lối đi','path',10,51,{decorate:true});
  atlas('pond','Ao nhỏ viền đá','water',11,161,{animation:ripple});
  surface('grass-texture','Thảm cỏ','grass',28,true,null,{
    decorate:Object.freeze({...placement,orientation:'fixed'}),placementSize:58,width:55,depth:27
  });
  surface('soil-texture','Nền đất nâu','path',29);
  surface('trail-texture','Mặt đường lát đá','path',30);
  surface('water-texture','Vân mặt nước','water',31,true,ripple);
  atlas('resident','Cư dân nông trại','character',47,138,{get joints(){return typeof CharacterLayers==='undefined'?null:CharacterLayers.joints;},animation:Object.freeze({kind:'walk'})});
  atlas('sprout','Mầm hai lá','crop',12,32);
  atlas('seedling','Cây non','crop',13,42);
  atlas('sprout-alt','Mầm nhú','crop',46,32);
  addAsset('flowers',()=>DECOR.flowers.name,'flower',{kind:'vector'},80,{decorate:true,width:66,depth:18});
  addAsset('bench',()=>DECOR.bench.name,'decoration',{kind:'vector'},58,{decorate:true,width:52,depth:22});
  addAsset('lantern',()=>DECOR.lantern.name,'light',{kind:'vector'},68,{decorate:true,animation:glow,width:18,depth:12});
  addAsset('ripple','Gợn nước','effect',{kind:'effect'},24,{animation:ripple});
  addAsset('lamp-glow','Ánh đèn ấm','effect',{kind:'effect'},20,{animation:glow});
  const weatherColors=Object.freeze({
    rain:Object.freeze({wash:['#94b0c3',.18,'#a9bec1',.08],particle:'#e5f4ff91'}),
    snow:Object.freeze({wash:['#dbeaf3',.21,'#d6e4eb',.09],particle:'#f4fcffad'})
  });
  for(const [id,name] of [['rain','Mưa'],['snow','Tuyết']]){
    addAsset(id,name,'effect',{kind:'effect'},48,{colors:weatherColors[id],animation:Object.freeze({kind:'precipitation'})});
  }
  const ripe = {
    carrot: 14, corn: 15, lettuce: 16, tomato: 17, eggplant: 18,
    strawberry: 19, pumpkin: 20, watermelon: 21, apple: 22, sunflower: 23,
    rose: 24, lavender: 25, orchid: 26, succulent: 27,
    potato: 32, purpleCabbage: 33, rice: 34, sugarcane: 35, orange: 36,
    banana: 37, grape: 38, lotus: 39, cactus: 40, fern: 41, bonsai: 42,
    heritageApricot: 43, blackTulip: 44, heritageChrysanthemum: 45
  };
  for(const [key,crop] of Object.entries(CROPS)){
    const ref=Object.hasOwn(ripe,key)?{kind:'atlas',cell:ripe[key]}:{kind:'botanical'};
    addAsset('crop:'+key,crop.name,'crop',ref,96,{crop:key});
  }
  const assets=Object.freeze([...registry.values()]);
  const assetFor=id=>registry.get(id)||null;
  function assetVariant(id,season){
    const base=assetFor(id),variant=assetFor(base?.seasonal?.[season]);
    return variant?.category===base?.category&&variant?variant:base;
  }
  const atlasAvailable=asset=>asset?.ref.kind==='atlas'&&Number.isInteger(asset.ref.cell)&&asset.ref.cell>=0&&asset.ref.cell<48;
  const makeObject=(id,type,assetId,x,y,size,options={})=>{
    const visual=assetFor(assetId);
    const pivot=visual?.anchor??anchor;
    const foot=visual?.foot??anchor;
    return {id,type,assetId,x,y,size:size??visual?.size??48,anchor:pivot,
      foot,interaction:visual?.interaction??null,
      flip:visual?.flip===true,...options};
  };
  const objects = [
    makeObject('home','building','home',276,197,146),
    makeObject('warehouse','building','warehouse',777,254,146),
    makeObject('path-flowers','decoration','meadow-flowers',341,185,46),
    makeObject('west-canopy','vegetation','tree-summer',158,158,146,{sway:.022}),
    makeObject('north-canopy','vegetation','tree-summer',798,172,132,{sway:.017}),
    makeObject('south-canopy','vegetation','tree-summer',202,487,137,{sway:.019}),
    makeObject('west-flowers','vegetation','rocks',120,373,80,{sway:.028}),
    makeObject('east-flowers','vegetation','rocks',793,405,73,{sway:.024}),
    makeObject('west-grass','vegetation','hydrangea',201,219,60,{sway:.026}),
    makeObject('bank-grass','vegetation','meadow-flowers',535,552,67,{sway:.028}),
    makeObject('pond-flowers','vegetation','meadow-flowers',429,531,52,{sway:.030}),
    makeObject('west-meadow-grass','vegetation','hydrangea',-168,514,66,{sway:.024}),
    makeObject('north-path-flowers','vegetation','meadow-flowers',416,-24,57,{sway:.027}),
    makeObject('north-birch','vegetation','tree-summer',744,-48,125,{sway:.018}),
    makeObject('east-bank-flowers','vegetation','rocks',1151,177,72,{sway:.022}),
    makeObject('south-path-grass','vegetation','meadow-flowers',476,728,64,{sway:.021}),
    makeObject('south-bank-flowers','vegetation','meadow-flowers',807,856,66,{sway:.026})
  ];
  // Use the saved IDs and the established garden placements as-is.
  const gardenObjects=[
    makeObject('garden-flowers','decoration','flowers',280,142),
    makeObject('garden-bench','decoration','bench',189,337),
    makeObject('garden-lantern','decoration','lantern',736,395)
  ];
  const lifted=[
    makeObject('courtyard-tree','vegetation','tree-summer',565,135,113,{flip:true,fixedSeason:true}),
    makeObject('courtyard-flowers','vegetation','meadow-flowers',227,265,44),
    makeObject('outer-pond','water','pond',300,579,161),
    makeObject('south-tree','vegetation','tree-summer',132,563,149,{flip:true,seasonal:true}),
    makeObject('harvest-tree','vegetation','tree-autumn',526,585,132)
  ];
  const sceneCache=new Map();
  function computedObject(object){
    const {foot,anchor,size,x,y}=object;
    const footX=x+(foot.x-anchor.x)*size,depth=y+(foot.y-anchor.y)*size;
    const layer=layers.world.includes(object.type)?object.type:'decoration';
    return {...object,layer,footX,depth,bounds:objectBounds(object),hitBounds:object.interaction?objectHitBounds(object):null};
  }
  function scene(tier=1,decor){
    const level=Math.max(1,Math.min(5,Math.trunc(tier)||1));
    const flags=gardenObjects.reduce((mask,o,i)=>mask|(decor?.[o.assetId]?1<<i:0),0);
    const key=level*8+flags;
    if(!sceneCache.has(key)){
      const layers=objects.concat(lifted,gardenObjects.filter((_,i)=>flags&(1<<i))).map(object=>{
        const sized=object.id==='home'?{...object,tier:level,size:homeLevels[level-1].size}:object;
        return computedObject(sized);
      });
      layers.sort((a,b)=>a.depth-b.depth||a.id.localeCompare(b.id));
      sceneCache.set(key,{layers,buildings:layers.filter(object=>object.interaction)});
    }
    return sceneCache.get(key);
  }
  function objectFootprint(asset,x,y,scale){
    const {width,depth}=asset.footprint;
    return {left:x-width*scale/2,top:y-depth*scale/2,right:x+width*scale/2,bottom:y+depth*scale/2};
  }
  const scenicObstacles=objects.concat(edgeScenery.map(([asset,x,y,size],i)=>
    makeObject('edge-'+i,'decoration',asset==='tree'?'tree-summer':asset,x,y,size)))
    .map(o=>({id:o.id,footprint:objectFootprint(assetFor(o.assetId),o.x,o.y,o.size/assetFor(o.assetId).size)}));
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  function decorationVisual(id,assetId,x,y,{scale=1,flip=false}={}){
    const asset=assetFor(assetId);
    if(!asset?.placement)return null;
    return computedObject(makeObject(id,'decoration',assetId,x,y,(asset.placementSize??asset.size)*scale,
      {flip,footprint:objectFootprint(asset,x,y,scale)}));
  }
  function placementResult(id,assetId,x,y,{scale=1,flip=false}={},occupied=[]){
    const asset=assetFor(assetId),policy=asset?.placement;
    if(!policy||typeof id!=='string'||!id||!Number.isFinite(x)||!Number.isFinite(y)||
      !Number.isFinite(scale)||scale<policy.scale[0]||scale>policy.scale[1]||typeof flip!=='boolean'||
      (flip&&policy.orientation!=='mirror-x'))return {reason:'invalid'};
    const object=decorationVisual(id,assetId,x,y,{scale,flip}),p=object.footprint;
    const inside=box=>p.left>=box.left&&p.right<=box.right&&p.top>=box.top&&p.bottom<=box.bottom;
    if(!inside(world))return {reason:'outside',object};
    if(!terrain.clearings.some(inside))return {reason:'protected',object};
    if(scenicObstacles.some(o=>overlaps(p,o.footprint))||
      occupied.some(o=>o.id===id||(o.footprint&&overlaps(p,o.footprint))))return {reason:'occupied',object};
    return {reason:'',object};
  }
  function placementPreview(...args){
    const result=placementResult(...args);
    return result.reason?null:result.object;
  }
  function drawPlacement(r,plan,w,now){
    if(!plan?.object)return;
    const {object,reason}=plan,{left,top,right,bottom}=object.footprint,c=r.ctx;
    const color=reason==='occupied'?'#ebba53':reason?'#e67662':'#c2ed86';
    c.save();c.globalAlpha=.63;
    if(!plan.outlineOnly)drawObject(r,object,w,now,false);
    c.globalAlpha=1;c.lineWidth=2;
    r.poly([[(left+right)/2,top],[right,(top+bottom)/2],[(left+right)/2,bottom],[left,(top+bottom)/2]],color+'48',color);
    c.restore();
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
      for(const asset of assets){
        if(asset.ref.kind!=='material')continue;
        const {cell:index,mirror:mirrored}=asset.ref;
        const tile = document.createElement('canvas');
        tile.width=tile.height=mirrored?512:256;
        const paint=tile.getContext('2d'),[sx,sy]=cell(index);
        // Trim the atlas gutters and reflect the large terrain patterns across each seam.
        for(let row=0;row<(mirrored?2:1);row++)for(let col=0;col<(mirrored?2:1);col++){
          paint.setTransform(col?-1:1,0,0,row?-1:1,col*512,row*512);
          paint.drawImage(image,sx+5,sy+5,246,246,0,0,256,256);
        }
        textures.set(asset.id,tile);
      }
      if(typeof ArchitectureArt!=='undefined'){
        try{ArchitectureArt.prepare(image);}catch(error){console.warn('Atlas fallback',error);}
      }
      ready = true;
      resolve(true);
    };
    image.onerror = () => resolve(false);
    image.src = script?.dataset.atlas || 'assets/farm-atlas.webp';
  });

  // One shared native-resolution buffer, lazily filled for the comparison.
  // Source-over at rest uses complementary binary masks, with no fading at
  // the joint. Animated angles stay small because hidden pixels are absent.
  const separated=new Map();
  let partSheet;
  function separatedSprite(id){
    const asset=assetFor(id),mask=asset?.separation?.[0];
    if(!ready||!mask)return null;
    const cellId=asset.ref.cell;
    if(separated.has(cellId))return separated.get(cellId);
    if(!partSheet){
      partSheet=document.createElement('canvas');
      partSheet.width=512;partSheet.height=Object.keys(separationMasks).length*256;
    }
    const row=separated.size*256;
    const context=partSheet.getContext('2d');
    const [sx,sy]=asset.region,[name,x,y,points]=mask;
    // Threshold the mask alone so local file previews need no Atlas pixel reads.
    context.save();
    context.translate(0,row);
    const maskCanvas=document.createElement('canvas');maskCanvas.width=maskCanvas.height=256;
    const maskContext=maskCanvas.getContext('2d');
    maskContext.beginPath();points.forEach(([a,b],i)=>i?maskContext.lineTo(a,b):maskContext.moveTo(a,b));
    maskContext.closePath();maskContext.fill();
    const binary=maskContext.getImageData(0,0,256,256);
    for(let i=3;i<binary.data.length;i+=4)binary.data[i]=binary.data[i]>=128?255:0;
    context.putImageData(binary,0,row);
    context.putImageData(binary,256,row);
    context.save();context.beginPath();context.rect(0,0,256,256);context.clip();
    context.globalCompositeOperation='source-in';
    context.drawImage(image,sx+1,sy+1,254,254,1,1,254,254);
    context.restore();
    context.save();context.beginPath();context.rect(256,0,256,256);context.clip();
    context.globalCompositeOperation='source-out';
    context.drawImage(image,sx+1,sy+1,254,254,257,1,254,254);
    context.restore();context.restore();
    const draw=(r,side)=>r.ctx.drawImage(partSheet,side*256,row,256,256,-128,-256,256,256);
    const base={paint:r=>draw(r,1)};
    const moving={pivot:{x:x-128,y:y-256},paint:r=>draw(r,0)};
    const result={name,base,moving};separated.set(cellId,result);return result;
  }
  function stamp(c,id,x,y,size,flip=false,pivot=anchor) {
    const asset=assetFor(id);
    if(!ready||!atlasAvailable(asset))return false;
    const [sx,sy,native]=asset.region,inset=size/native;
    c.save();
    c.translate(x,y);
    if(flip)c.scale(-1,1);
    c.imageSmoothingQuality='high';
    c.drawImage(image,sx+1,sy+1,native-2,native-2,-size*pivot.x+inset,-size*pivot.y+inset,size-2*inset,size-2*inset);
    c.restore();
    return true;
  }

  function crop(c, kind, stage) {
    if (!ready) return false;
    const id='crop:'+kind;
    const asset=assetFor(id);
    if(!asset||(stage>0&&!atlasAvailable(asset)))return false;
    c.beginPath();
    c.ellipse(48, 77, [21, 24, 27, 30][stage], 4 + stage * .7, 0, 0, Math.PI * 2);
    c.fillStyle = '#38462d36';
    c.fill();
    if (stage === 0) {
      const sprout = (kind.length + kind.charCodeAt(0)) % 2 ? 'sprout' : 'sprout-alt';
      stamp(c, sprout, 38, 75, 27);
      stamp(c, sprout, 56, 77, 31, true);
      return true;
    }
    if (stage === 1) {
      stamp(c, 'seedling', 40, 77, 42);
      stamp(c, 'sprout', 64, 77, 26, true);
      return true;
    }
    c.save();
    if (stage === 2) c.filter = 'saturate(.76)';
    stamp(c, id, 48, 77, stage === 2 ? 64 : 82);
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
    const texture=textures.get(key);
    if(!texture){c.restore();return;}
    const pattern=c.createPattern(texture,'repeat');
    pattern.setTransform(new DOMMatrix(transform));
    c.fillStyle = pattern;
    c.fill(path);
    c.restore();
  }

  let waterPath;
  function clipWater(c){
    if(!waterPath){
      waterPath=new Path2D();
      for(const points of terrain.water)waterPath.addPath(outline(points,.22));
    }
    c.clip(waterPath);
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
    material(c, 'water-texture', path, winter ? .36 : .88, [.9, 0, 0, .67, 0, 0]);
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
    material(c, 'soil-texture', top, .33, [.43, .22, -.45, .23, index * 27, index * 9]);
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
    material(c,'trail-texture',path,.74,[.58,.28,-.55,.29,0,0]);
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
    material(c, 'grass-texture', land, winter ? .19 : .58, [.92, -.06, .08, .68, 0, 0]);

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
    material(c, 'trail-texture', plot, .87, [.57, .29, -.57, .29, 16, 12]);
    const trails = [
      [[127, 278], [163, 253], [238, 216], [380, 136], [408, 150], [250, 241], [171, 286], [147, 303]],
      [[492, 138], [558, 96], [654, 123], [768, 192], [805, 261], [778, 280], [735, 211], [642, 155], [561, 123], [520, 154]],
      [[253, 205], [276, 190], [302, 186], [321, 195], [295, 208], [266, 218]],
      [[731, 232], [755, 230], [779, 242], [789, 265], [765, 271], [746, 254]],
      [[659, 391], [681, 376], [752, 407], [814, 417], [825, 441], [749, 430]]
    ];
    for(const points of [...trails,...terrain.courtyards])trail(c,points,palette,winter);

    for (const h of r.hits) bed(r, h, soils[r.groundSoils?.[h.index]] || soils.loam);

    const tree=seasonalTrees[season];
    const props = [
      ['market', 650, 184, 120],
      ['rocks', 95, 226, 71], ['stepping-stones', 345, 158, 50],
      ['bridge', 141, 292, 144], ['hydrangea', 168, 351, 68],
      ['rocks', 143, 403, 48], ['meadow-flowers', 181, 382, 50], ['meadow-flowers', 760, 309, 63],
      ['fence', 209, 356, 86, true], ['fence', 261, 383, 82, true], ['fence', 314, 411, 82, true],
      ['fence', 626, 427, 84], ['fence', 682, 400, 82], ['fence', 737, 374, 82],
      ['hydrangea', 228, 401, 77], ['meadow-flowers', 280, 433, 58], ['meadow-flowers', 730, 417, 52],
      ['bridge', 806, 465, 132, true], ['rocks', 713, 485, 95], ['rocks', 660, 530, 72, true], ['meadow-flowers', 692, 468, 48],
      ['hydrangea', 345, 474, 70], ['hydrangea', 613, 478, 78],

    ];
    for(const [sprite,...placement] of edgeScenery)props.push([sprite==='tree'?tree:sprite,...placement]);
    props.sort((a,b)=>a[2]-b[2]);
    c.filter = propFilter[season];
    for (const prop of props) {
      const [id, x, y, size] = prop;
      if(['building','bridge','tree','fence'].includes(assetFor(id)?.category)) r.ellipse(x + size * .06, y - 3, size * .29, size * .067, '#3b47302b');
      stamp(c,...prop);
    }
    c.filter = 'none';
  }

  function waterRipple(r,x,y,width,night=false){
    r.ellipse(x,y,width,1.1,night?'#ceddeb38':'#fff9d668');
  }
  function lampGlow(r,x,y){
    r.ellipse(x,y,10,8,'#ffce6b32');
    r.ellipse(x,y,2.6,3.8,'#ffe2a5');
  }
  function vectorDecor(r,id,w){
    if(id==='flowers'){
      for(let i=0;i<5;i++)r.flower(-30+i*15,-i*7);
    }else if(id==='bench'){
      r.poly([[-27,-25],[11,-6],[26,-15],[-12,-34]],'#b9824d','#795338');
      r.line([[-22,-25],[-22,-14]],'#785134',4);
      r.line([[16,-11],[16,0]],'#785134',4);
      r.line([[-23,-33],[15,-14]],'#e5b47b',5);
    }else if(id==='lantern'){
      r.line([[0,0],[0,-45]],'#70533b',4);
      r.ellipse(0,-47,10,12,'#f9dc80');
      r.poly([[-12,-56],[0,-66],[12,-56]],'#59634e');
      if(w.night)lampGlow(r,0,-47);
    }
  }
  function fallbackObject(r,object,asset){
    const {type,x,y,size}=object,c=r.ctx;
    if(type==='building'){
      c.save();c.translate(x,y);c.scale(size/176,size/176);r.house(0,-18);c.restore();
    }else if(asset?.category==='tree')r.tree(x,y,size/146);
    else r.flower(x,y);
  }
  function homeFacade(r,x,y,size,tier,w,motion,now){
    const c=r.ctx,unit=size/150;
    c.save();c.translate(x,y);c.scale(unit,unit);
    r.poly([[-28,-8],[-9,-16],[7,-8],[-13,1]],'#c7b799','#7e775e');
    r.line([[-24,-6],[-13,0],[5,-8]],'#e8d9b8',1.4);
    if(tier>=2){
      r.poly([[-31,-26],[-20,-31],[-5,-24],[-16,-18]],'#b69062','#856246');
      r.line([[-27,-21],[-27,-10],[-13,-15],[-13,-19]],'#8e7557',1.8);
    }
    if(tier>=3){
      r.line([[-41,-21],[-21,-11],[-10,-16]],'#fff0bf',2);
      for(let i=0;i<5;i++)r.line([[-41+i*5,-21+i*2.5],[-41+i*5,-14+i*2.5]],'#dfa574',1.7);
    }
    if(tier>=4){
      r.poly([[-33,-27],[-12,-37],[11,-27],[-10,-16]],tier===5?'#668e8e':'#a88672','#5e675b');
      r.line([[-30,-24],[-30,-8]],'#ead1a6',2.7);
      r.line([[-10,-17],[-10,1]],'#ead1a6',2.7);
    }
    if(tier===5){
      r.poly([[-13,-70],[2,-77],[11,-68],[-5,-60]],'#d9c7a2','#7c7862');
      r.poly([[-17,-72],[-5,-85],[6,-81],[3,-74],[-10,-65]],'#5e7e87','#54656a');
      r.poly([[-9,-72],[-3,-75],[-3,-68],[-9,-65]],'#b9d4c7','#e6d8b9');
    }
    const phase=SeasonalArt.phase(w.hour),night=phase==='dusk'||phase==='night';
    if(night){
      const alpha=motion?.54+Math.sin(now/1050)*.08:.62;
      c.globalAlpha=alpha;
      r.ellipse(19,-29,12,7,'#ffe5a1');
      r.poly([[14,-29],[22,-32],[22,-26],[14,-22]],'#ffdf9c');
      if(tier>=2)lampGlow(r,-29,-26);
    }
    c.restore();
  }

  // Coordinates are local to the parent's origin. Pivot is an offset
  // from the part's anchor, in local pixels. Parts never own gameplay hits.
  const value=(v,s,fallback)=>typeof v==='function'?v(s):v??fallback;
  function usable(parts){
    return !!parts?.length&&parts.every(p=>
      (p.paint||(p.frames?.length?p.frames.every(id=>atlasAvailable(assetFor(id))):
       p.assetId?atlasAvailable(assetFor(p.assetId)):p.children?.length))&&
      (!p.children||usable(p.children)));
  }
  function paintParts(r,parts,s){
    const c=r.ctx;
    for(const p of parts){
      if(!value(p.visible,s,true))continue;
      const {x:px,y:py}=p.pivot||{x:0,y:0};
      c.save();
      c.translate(value(p.x,s,0)+px,value(p.y,s,0)+py);
      c.rotate(value(p.angle,s,0));
      const scale=value(p.scale,s,1);
      c.scale(p.flip?-scale:scale,scale);
      if(p.skew)c.transform(1,0,value(p.skew,s,0),1,0,0);
      c.translate(-px,-py);
      c.globalAlpha*=Math.max(0,Math.min(1,value(p.opacity,s,1)));
      if(p.paint)p.paint(r,s);
      else if(p.assetId||p.frames){
        const id=p.frames?.[value(p.frame,s,0)]??p.assetId??p.frames[0];
        const a=assetVariant(id,s.season);
        stamp(c,a.id,0,0,p.size??a.size,false,p.anchor??a.anchor);
      }
      if(p.children)paintParts(r,p.children,s);
      c.restore();
    }
  }
  function lighting(w){
    const night=!!w.night;
    return {ambient:propFilter[w.season],night,weather:w.weather,
      wind:w.weather===2?1.45:1,shadowAlpha:night?.55:w.weather===2?.72:1,
      local:night?1:0};
  }
  function shadowAt(r,o,shadow,light){
    const c=r.ctx;c.save();c.globalAlpha*=shadow.alpha*(light?.shadowAlpha??1);
    r.ellipse((o.footX??o.x)+o.size*shadow.x,(o.depth??o.y)+shadow.y,
      o.size*shadow.rx,o.size*shadow.ry,'#3b4730');
    c.restore();
  }
  function drawObject(r,object,w,now,motion){
    const {type,assetId,x,y,size,flip,anchor,tier}=object,c=r.ctx;
    const asset=assetFor(assetId);
    if(assetId==='grass-texture'){
      c.save();c.translate(x,y-size*.13);
      const patch=new Path2D();
      patch.ellipse(0,0,size*.47,size*.23,0,0,2*Math.PI);
      c.fillStyle=SEASON_ART[w.season].grass[0];c.fill(patch);
      material(c,assetId,patch,.78,[.54,0,0,.48,0,0]);c.restore();
      return;
    }
    if(asset?.ref.kind==='vector'){
      c.save();c.translate(x,y);c.scale((flip?-1:1)*size/asset.size,size/asset.size);
      vectorDecor(r,assetId,w);c.restore();
      return;
    }
    if(!ready||!atlasAvailable(asset)){
      fallbackObject(r,object,asset);
      return;
    }
    c.save();
    if(object.parts&&usable(object.parts)){
      const light=lighting(w);
      if(object.shadow)shadowAt(r,object,object.shadow,light);
      c.translate(x,y);
      const ratio=size/asset.size;c.scale(flip?-ratio:ratio,ratio);
      paintParts(r,object.parts,{...w,...light,time:motion?now:0,tier});
      c.restore();return;
    }
    if(type==='building'){
      shadowAt(r,object,asset.shadow,lighting(w));
      c.filter=lighting(w).ambient;
      const tint=asset.levels?.[(tier||1)-1]?.tint||asset.tint;
      c.save();
      if(tint)c.filter+=' '+tint;
      if(assetId==='home'&&tier>=3){
        stamp(c,'home',x-37,y-10,size*.64);
        if(tier===5)stamp(c,'home',x-20,y-43,size*.62);
      }
      if(!asset.architecture||!ArchitectureArt.draw(r,object,w,now,motion))stamp(c,assetId,x,y,size,flip,anchor);
      c.restore();
      if(assetId==='home'){
        homeFacade(r,x,y,size,tier||1,w,motion,now);
        c.save();c.translate(x,y);
        paintParts(r,asset.parts,{...lighting(w),season:w.season,tier,time:motion?now:0});
        c.restore();
      }else if(assetId==='warehouse')stamp(c,'stepping-stones',x+40,y+4,42);
    }else{
      const season=asset.seasonal?.[w.season];
      const variant=object.fixedSeason?assetId:object.seasonal?seasonalTrees[w.season]:assetVariant(assetId,w.season).id;
      if(asset.category==='tree')shadowAt(r,object,asset.shadow);
      if(object.fixedSeason||object.type==='water'||season&&variant===assetId)c.filter=propFilter[w.season];
      c.translate(x,y);
      if(motion&&asset.animation?.kind==='sway'){
        const {period,strength}=asset.animation;
        c.transform(1,0,(Math.sin(now/(period+x%67)+x)+.22*Math.sin(now/1390+y))*(object.sway??strength)*(w.weather===2?1.28:w.season===3 ? .78 : 1),1,0,0);
      }
      stamp(c,variant,0,0,size,flip,anchor);
      if(assetId==='pond'&&motion){
        const pulse=(now/1000*.52)%1,u=size/161;
        r.line([[(-6-pulse*6)*u,-37*u],[6*u,(-35+pulse*2)*u],[(18+pulse*6)*u,-37*u]],'#e2f8ef81',1);
      }
    }
    c.restore();
  }

  function restoredSoil(r, x, y) {
    r.line([[x-29,y+9],[x,y+23],[x+29,y+9]],'#edd09caa',1.6);
  }

  function resident(r, actor) {
    const {x,y,flip,step,action,breath=0,pose=0}=actor,c=r.ctx;
    r.ellipse(x,y-2,15,4,actor.night?'#38483026':'#38483040');
    if(typeof CharacterLayers!=='undefined'&&CharacterLayers.draw(r,CharacterCore.get(state),actor,assetFor('resident').size))return;
    c.save();
    c.translate(x,y);
    c.scale(1+breath*.009,1-breath*.012);
    const tilt=action==='plant' ? .11 : action==='water' ? .085 : action==='harvest' ? -.055 : 0;
    c.rotate(step*.012+pose*tilt);
    const sprite=CharacterArt.farmSprite(CharacterCore.get(state));
    const size=assetFor('resident').size;
    if(sprite){
      if(flip)c.scale(-1,1);
      const height=size*.83;
      c.drawImage(sprite,-height*120/156/2,-height*141/156-Math.abs(step)*1.45,height*120/156,height);
    }else stamp(c,'resident',0,-Math.abs(step)*1.45,size,flip);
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

  function drawPreview(canvas,asset,season,tier){
    const c=canvas.getContext('2d');
    const w={season,hour:11,night:false};
    const r=Object.create(renderer);
    r.ctx=c;r.groundSeason=season;
    c.clearRect(0,0,canvas.width,canvas.height);
    const center=canvas.width/2,feet=canvas.height-10;
    const {kind}=asset.ref;
    if(asset.crop){
      c.drawImage(renderer.cropSprite(asset.crop,3),center-50,10,100,100);
    }else if(kind==='material'&&textures.has(asset.id)){
      c.drawImage(textures.get(asset.id),center-46,12,92,92);
    }else if(kind==='effect'){
      if(asset.id==='lamp-glow')lampGlow(r,center,feet-40);
      else if(asset.id==='ripple'){
        for(let i=0;i<4;i++)waterRipple(r,center+(i%2)*10-5,35+i*12,10+i*2,true);
      }else{
        c.fillStyle='#688ea2';c.fillRect(center-44,12,88,82);
        for(let i=0;i<10;i++){
          const x=center-37+(i*17)%76,y=23+(i*13)%60;
          if(asset.id==='rain')r.line([[x,y],[x-3,y+8]],asset.colors.particle,1.4);
          else r.ellipse(x,y,2,2,asset.colors.particle);
        }
      }
    }else{
      const type=asset.category==='building'?'building':'decoration';
      const o=makeObject('preview',type,asset.id,center,feet,Math.min(114,asset.levels?.[tier-1]?.size??asset.size),{tier});
      drawObject(r,o,w,0,false);
    }
  }
  function initPreview(){
    const panel=$('assetPreview'),group=$('assetGroup'),item=$('assetItem'),season=$('assetSeason');
    const level=$('assetTier'),canvas=$('assetCanvas'),facts=$('assetFacts');
    let initialized=false;
    function show(){
      const asset=assetFor(item.value);
      if(!panel.open||!asset)return;
      level.parentElement.hidden=!asset.levels;
      const tier=Number(level.value),size=asset.crop?BotanicalArt.profile(asset.crop).size:asset.levels?.[tier-1]?.size??asset.size;
      const variant=assetVariant(asset.id,Number(season.value));
      facts.textContent=asset.name+' · '+categories[asset.category]+' · '+size+' đơn vị'+
        (variant.id!==asset.id?' · '+variant.name:'')+
        (asset.placement?' · Có thông số bố trí':'');
      canvas.setAttribute('aria-label',facts.textContent);
      drawPreview(canvas,asset,Number(season.value),tier);
    }
    function list(){
      item.replaceChildren(...assets.filter(asset=>asset.category===group.value).map(asset=>new Option(asset.name,asset.id)));
      show();
    }
    panel.addEventListener('toggle',()=>{
      if(!panel.open)return;
      if(!initialized){
        initialized=true;
        group.append(...Object.entries(categories).map(([id,name])=>new Option(name,id)));
        group.onchange=list;item.onchange=season.onchange=level.onchange=show;
        list();
      }else show();
    });
    loaded.then(show);
  }

  return {loaded,world,layers,makeObject,computedObject,paintParts,lighting,shadowAt,terrain,landscapeZone,scene,assets,categories,assetFor,assetVariant,placementPreview,placementResult,decorationVisual,drawPlacement,gardenObjects,drawPreview,
    initPreview,stamp,separatedSprite,lifted,clipWater,waterRipple,lampGlow,objectBounds,objectHitBounds,drawObject, get ready() { return ready; }, ground, crop, resident, deadSoil, restoredSoil};
})();
