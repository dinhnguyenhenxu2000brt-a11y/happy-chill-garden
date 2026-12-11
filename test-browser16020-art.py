from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent
html=(root.parent/'happy-chill-garden-v16020.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 result=page.evaluate('''()=>{let checked=0,min=1e9;for(const k of Object.keys(CROPS)){for(let s=0;s<4;s++){const a=renderer.cropSprite(k,s);if(a.width!==192||a.height!==192)throw Error(k);const d=a.getContext('2d').getImageData(0,0,192,192).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;min=Math.min(min,n);if(n<100)throw Error('empty '+k+s);checked++;}}return {checked,min,cache:renderer.sprites.size}}''')
 assert result['checked']==512 and result['cache']<=96,result
 page.evaluate('''()=>{let now=WORLD_DAY*400;while(worldAt(now).weather===2)now+=WEATHER_SLOT;Date.now=()=>now;state.xp=4900;state.coins=150000000;const ks=['carrot','corn','tomato','lettuce','pumpkin','strawberry','potato','eggplant','apple','orange','rice','coffee','tea','rose','sunflower','lavender','daisy','tulip','lotus','orchid','cactus','succulent','mango','grape','cosmos'];for(let i=0;i<25;i++){act(state,i,'plant',ks[i],now);if(state.tiles[i])state.tiles[i].start=now-CROPS[ks[i]].seconds*1000;}update();}''')
 assert page.evaluate('state.tiles.slice(0,25).filter(Boolean).length')==25
 page.locator('#farm').scroll_into_view_if_needed();page.locator('#farm').screenshot(path=str(root.parent/'happy-chill-garden-v16020-farm.png'))
 page.locator('#botanicalPanel summary').click(); assert page.locator('#botanicalList img').count()>20
 page.locator('#botanicalList').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v16020-botanical.png'))
 page.locator('#botanicalPanel summary').click();page.locator('#shop summary').click();assert page.locator('#shopList img').count()==128
 page.evaluate('''()=>{const before=stock(state,'carrot');if(!buyGoods(state,'carrot',1)||stock(state,'carrot')!==before+1)throw Error('buy');const old=state.inventory.carrot;act(state,0,'harvest','carrot',Date.now());if(state.inventory.carrot<=old)throw Error('harvest');update();if(!decodeSave(localStorage.getItem(key)))throw Error('save');}''')
 for w in [320,390,430]:
  page.set_viewport_size({'width':w,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
 # Diagnostic atlas: sprites are taken directly from the renderer, not concept artwork.
 page.set_viewport_size({'width':760,'height':920});page.evaluate('''()=>{document.body.replaceChildren();document.body.style.background='#f9f4e7';const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px';for(const k of ['carrot','corn','tomato','lettuce','pumpkin','strawberry','apple','banana','rose','sunflower','orchid','lotus','bonsai','saltCrystal','heritagePeach','blackTulip']){const box=document.createElement('div');box.style.cssText='background:#e3ecd8;border:1px solid #c4d0b6;border-radius:12px;text-align:center;padding:5px';const a=renderer.cropSprite(k,3);const img=document.createElement('img');img.src=a.toDataURL();img.style.cssText='width:130px;height:130px;display:block;margin:auto';const txt=document.createElement('div');txt.textContent=CROPS[k].name;txt.style.fontSize='14px';box.append(img,txt);grid.append(box)}document.body.append(grid);}''');page.screenshot(path=str(root.parent/'happy-chill-garden-v16020-atlas.png'))
 assert not errors,errors;print('PASS 512 sprites, cache, crop purchase and harvest, save, 320/390/430; no JS errors',result);b.close()
