// CharacterArt's native SVG coordinates. All rotations are local to the parent.
const CharacterLayers=(()=>{
 const joints={back:[60,34],torso:[60,120],clothes:[60,82],face:[60,78],eyes:[60,55],smile:[60,68],fringe:[60,25],accessory:[60,42]};
 for(const side of ['L','R']){
  const x=n=>side==='L'?n:120-n;
  Object.assign(joints,{['thigh'+side]:[x(52),120],['shin'+side]:[x(52),128],['shoe'+side]:[x(52),135],
   ['sleeve'+side]:[x(42),87],['arm'+side]:[x(34),100],['hand'+side]:[x(30),110]});
 }
 const names=Object.keys(joints);
 const ink='stroke="#665747" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"';
 const cache=new Map();
 const neckwear=c=>['bow','scarf'].includes(c.accessory);
 const order=['back','thighL','shinL','shoeL','thighR','shinR','shoeR','armL','armR','handL','handR','torso','clothes','sleeveL','sleeveR','face','eyes','smile','fringe','accessory'];
 function avatar(c){
  const art=CharacterArt.picture(c,undefined,'',true);
  return '<svg viewBox="0 0 120 156" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="146" rx="35" ry="6" fill="#4b6852" opacity=".15"/><g '+ink+'>'+
   order.map(id=>(id==='armL'?'<g class="character-upper">':'')+'<g data-part="'+id+'">'+art[id]+'</g>').join('')+'</g></g></svg>';
 }
 function sheet(c){
  const key=CharacterArt.signature(c);
  if(!cache.has(key)){
   const art=CharacterArt.picture(c,undefined,'',true),image=new Image();
   const cells=names.map((id,i)=>'<g transform="translate('+i%5*120+' '+Math.floor(i/5)*156+')">'+art[id]+'</g>');
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1248" viewBox="0 0 600 624" '+ink+'>'+cells.join('')+'</svg>';
   image.onload=()=>{if(cache.has(key))requestDraw(true);};
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
   cache.set(key,{image,art,parts:hierarchy(c)});
   if(cache.size>2)cache.delete(cache.keys().next().value);
  }
  return cache.get(key);
 }
 function part(r,id,s){
  const i=names.indexOf(id),ctx=r.ctx;
  if(s.only&&s.only!==id)return;
  if(id==='accessory'&&s.noAccessory||id==='back'&&s.noBack)return;
  if(id==='eyes'&&s.blink){
   for(const x of [48,72])r.line([[x-4,55],[x,56],[x+4,55]],'#493e36',1.8);
  }else ctx.drawImage(s.image,i%5*240,Math.floor(i/5)*312,240,312,0,0,120,156);
  if(s.pins)r.ellipse(...joints[id],2.3,2.3,'#cb3852');
 }
 function tool(r,s,side){
  if(!s.action||s.side!==side||s.only)return;
  const c=r.ctx;c.save();c.translate(...joints['hand'+side]);c.scale(s.dir,1);
  c.rotate(s.pose*.2);
  if(s.action==='water'){
   r.poly([[2,-2],[19,-2],[17,13],[3,13]],'#6ca5a0','#315a59');
   r.line([[1,5],[-3,3],[-2,-3],[4,-3],[4,0]],'#385c56',2);
   r.line([[17,8],[29,-3],[32,-2]],'#537d7a',4);
   if(s.pose>.25)for(let i=0;i<3;i++)r.line([[32,-2],[37+i*2,4],[39+i*3,14+s.pose*9]],'#9ee7f6',1.5);
  }else if(['plant','fertilize','restore'].includes(s.action)){
   const color={plant:'#e2b670',fertilize:'#704c38',restore:'#9c6b48'}[s.action];
   for(let i=0;i<4;i++)r.ellipse(4+i*3,5+(6+i*4)*s.pose,1.9,1.4,color);
  }else{
   const flower=s.action==='flower';
   r.ellipse(8,0,6,6,flower?'#ef99b1':s.action==='fruit'?'#d86942':'#e9b753');
   r.ellipse(11,-6,5,2,'#74a164');
   if(flower)r.ellipse(8,0,2,2,'#ffe5a4');
  }
  c.restore();
 }
 function hierarchy(c){
  const node=(id,angle,children=[],attrs={})=>{
   const [x,y]=joints[id];
   return {id,pivot:{x,y},angle,children,paint:(r,s)=>part(r,id,s),...attrs};
  };
  const leg=(side,d)=>node('thigh'+side,s=>s.step*d*.35,[
   node('shin'+side,s=>Math.max(0,s.step*d)*.38,[
    node('shoe'+side,s=>-s.step*d*.35-Math.max(0,s.step*d)*.38)
   ])
  ],{y:s=>-Math.max(0,s.step*d)*2.8});
  const arm=(side,d)=>node('sleeve'+side,s=>-d*(s.side===side?s.reach*.49:s.pose*.08)-d*s.step*.28,[
   node('arm'+side,s=>-d*(s.side===side?s.reach*.53:0),[
    node('hand'+side,s=>s.side===side?d*s.reach*.82:0,[{paint:(r,s)=>tool(r,s,side)}])
   ])
  ]);
  const head=s=>s.dir*(s.breath*.019-s.pose*.055);
  const hair=s=>s.wind*Math.sin(s.time*.003)*.031+s.step*.045;
  const body=s=>s.dir*s.pose*s.lean+s.step*.022;
  const lift=s=>-s.breath*1.1-Math.abs(s.step)*1.2;
  const hat=node('accessory',0);
  const face=node('face',head,[node('eyes',0,[],{x:s=>s.look}),node('smile',0,[],{x:s=>s.look*.7}),
   node('fringe',s=>hair(s)*.34),...(neckwear(c)?[]:[hat])],{x:s=>s.look*.75});
  return [
   {pivot:{x:60,y:120},angle:body,y:lift,children:[{pivot:{x:60,y:78},angle:head,x:s=>s.look*.75,children:[node('back',hair)]}]},
   leg('L',1),leg('R',-1),
   node('torso',body,[node('clothes',0),arm('L',-1),arm('R',1),face,...(neckwear(c)?[hat]:[])],{y:lift})
  ];
 }
 const actions={plant:[.24,.16],water:[.38,.11],fertilize:[.54,.14],restore:[.12,.23],harvest:[.7,.15],flower:[1.05,.06],fruit:[1.62,-.07]};
 function draw(r,c,actor,size,options={}){
  const pack=sheet(c);
  if(!pack.image.complete||!pack.image.naturalWidth)return false;
  const {x,y,flip,step=0,breath=0,action,pose=0,time=0,wind=1}=actor;
  const dir=flip?-1:1,k=size*.83/156,ctx=r.ctx;
  const [reach,lean]=actions[action]||[0,0];
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-60,-141);
  ctx.imageSmoothingQuality='high';
  FarmArt.paintParts(r,pack.parts,{...pack,...options,noAccessory:c.accessory==='none',noBack:c.style==='short',dir,step,breath,action,pose,time,wind,lean,
   side:flip?'L':'R',reach:reach*pose,blink:time>0&&time%4100>3890,look:dir*(action?2:time?1.3+Math.abs(step)*.65:0)});
  ctx.restore();return true;
 }
 return {draw,avatar,joints,names,sheet,actions};
})();
