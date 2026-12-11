const artCache=new Map();
function cropArt(k){if(!artCache.has(k)){const thumb=document.createElement("canvas");thumb.width=96;thumb.height=96;thumb.getContext("2d").drawImage(renderer.cropSprite(k,3),0,0,96,96);artCache.set(k,thumb.toDataURL());}return artCache.get(k);}
function artIcon(k){const img=document.createElement('img');img.className='crop-art';img.alt='';img.loading='lazy';img.decoding='async';img.dataset.cropArt=k;img.src=cropArt(k);return img;}
function refreshCropArt(){
  artCache.clear();
  for(const img of document.querySelectorAll('img[data-crop-art]'))img.src=cropArt(img.dataset.cropArt);
}
function toolArt(k){const svg={smart:'<path d="M16 2l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#e9b84f"/>',plant:'<path d="M16 27V11M16 17Q2 18 4 5Q15 4 16 17M16 13Q17 1 29 4Q29 15 16 13" fill="#75ae58" stroke="#407a43" stroke-width="2"/>',water:'<path d="M16 3Q3 19 8 25Q16 33 24 25Q29 19 16 3" fill="#74b8d9" stroke="#427d9e" stroke-width="2"/>',harvest:'<path d="M5 13h22l-4 16H9z" fill="#c99557" stroke="#865d35" stroke-width="2"/><path d="M10 13Q10 1 16 1Q22 1 22 13M12 16v10M20 16v10" fill="none" stroke="#865d35" stroke-width="2"/>',fertilize:'<path d="M9 5h14l-2 5 6 17H5l6-17z" fill="#b7c982" stroke="#658345" stroke-width="2"/><path d="M16 24v-9m0 5l-5-4m5 4l5-4" stroke="#487b42" stroke-width="2"/> '};return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'+svg[k]+'</svg>');}
function decorateTools(){for(const b of document.querySelectorAll('#tools [data-tool]')){const k=b.dataset.tool;if(!b.querySelector('img')){const img=document.createElement('img');img.alt='';img.src=toolArt(k);img.className='tool-art';b.prepend(img);}}}
// Render inventory only when quantities change; omit empty stacks.
let inventorySignature=null;
function inventoryEntries(s){return Object.keys(CROPS).filter(k=>s.inventory[k]>0).map(k=>[k,s.inventory[k]]);}
function syncInventoryArt(s){const entries=inventoryEntries(s),signature=JSON.stringify(entries);if(signature===inventorySignature)return;const host=$('inventory'),fragment=document.createDocumentFragment();for(const [k,n] of entries){const item=document.createElement('span');item.className='inventory-stack';item.append(artIcon(k));const label=document.createElement('span');label.textContent=CROPS[k].name+' × '+n;item.append(label);fragment.append(item);}if(!entries.length)fragment.append(document.createTextNode('Kho nông sản đang trống.'));host.replaceChildren(fragment);inventorySignature=signature;}
