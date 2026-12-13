const artCache=new Map();
const inventoryKeys=Object.keys(CROPS);
function cropArt(k,stage=3){
 const visualStage=stage==='harvest'?'harvest':BotanicalArt.spriteStage(k,stage),key=k+':'+visualStage;
 if(artCache.has(key)){
  const url=artCache.get(key);artCache.delete(key);artCache.set(key,url);return url;
 }
 const thumb=document.createElement('canvas');thumb.width=96;thumb.height=96;
 const context=thumb.getContext('2d');context.imageSmoothingQuality='high';
 if(stage==='packet'){
  context.fillStyle='#ecd7aa';context.fillRect(17,9,62,77);
  context.fillStyle='#faf0d6';context.fillRect(20,17,56,59);
  context.drawImage(renderer.cropSprite(k,3),16,13,64,64);
  context.drawImage(renderer.cropSprite(k,-1),30,37,36,43);
 }else if(stage==='harvest'){
  if(!BotanicalArt.paintHarvest(context,k))return cropArt(k,'produce');
 }else context.drawImage(renderer.cropSprite(k,visualStage),0,0,96,96);
 const url=thumb.toDataURL();
 artCache.set(key,url);
 if(artCache.size>192)artCache.delete(artCache.keys().next().value);
 return url;
}
function artIcon(k,stage=3){
 const img=document.createElement('img');img.className='crop-art';img.alt='';img.loading='lazy';img.decoding='async';
 img.src=cropArt(k,stage);return img;
}
function toolArt(k){const svg={batch:'<path d="M3 6h26v20H3zM3 16h26M16 6v20" fill="#e2bc89" stroke="#775834" stroke-width="2"/><path d="m18 20 3 3 5-6" fill="none" stroke="#396c4c" stroke-width="2"/>',smart:'<path d="M16 2l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#e9b84f"/>',plant:'<path d="M16 27V11M16 17Q2 18 4 5Q15 4 16 17M16 13Q17 1 29 4Q29 15 16 13" fill="#75ae58" stroke="#407a43" stroke-width="2"/>',water:'<path d="M16 3Q3 19 8 25Q16 33 24 25Q29 19 16 3" fill="#74b8d9" stroke="#427d9e" stroke-width="2"/>',harvest:'<path d="M5 13h22l-4 16H9z" fill="#c99557" stroke="#865d35" stroke-width="2"/><path d="M10 13Q10 1 16 1Q22 1 22 13M12 16v10M20 16v10" fill="none" stroke="#865d35" stroke-width="2"/>',fertilize:'<path d="M9 5h14l-2 5 6 17H5l6-17z" fill="#b7c982" stroke="#658345" stroke-width="2"/><path d="M16 24v-9m0 5l-5-4m5 4l5-4" stroke="#487b42" stroke-width="2"/> '};return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'+svg[k]+'</svg>');}
function decorateTools(){for(const b of document.querySelectorAll('#tools [data-tool], #seedToggle')){const k=b.dataset.tool||'plant';if(!b.querySelector('img')){const img=document.createElement('img');img.alt='';img.src=toolArt(k);img.className='tool-art';b.prepend(img);}}}
// Render inventory only when quantities change; omit empty stacks.
let inventorySignature=null;
function inventoryEntries(s){return inventoryKeys.filter(k=>s.inventory[k]>0).map(k=>[k,s.inventory[k]]);}
function syncInventoryArt(s){
 let types=0,total=0;
 for(const k of inventoryKeys){
  if(s.inventory[k]>0){types++;total+=s.inventory[k];}
 }
 const summary=total?types+' loại · '+total+' nông sản':'Kho nông sản đang trống.';
 if(inventorySignature!==summary){$('inventory').textContent=summary;inventorySignature=summary;}
 return types>0;
}
