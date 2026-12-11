from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageOps,ImageDraw,ImageFont
root=Path(__file__).resolve().parent
html=(root.parent/'happy-chill-garden-v17020.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('''()=>{window.findArtTime=(season,hour,weather)=>{for(let day=400;day<1200;day++){let n=day*WORLD_DAY+hour*WORLD_DAY/24+1000,w=worldAt(n);if(w.season===season&&w.weather===weather)return n;}throw Error('no time');};const n=findArtTime(0,12,0);Date.now=()=>n;state.xp=4900;state.coins=150000000;const ks=['carrot','corn','tomato','lettuce','pumpkin','strawberry','potato','eggplant','apple','orange','rice','coffee','tea','rose','sunflower','lavender','daisy','tulip','lotus','orchid','cactus','succulent','mango','grape','cosmos'];for(let i=0;i<25;i++){act(state,i,'plant',ks[i],n);if(state.tiles[i])state.tiles[i].start=n-CROPS[ks[i]].seconds*1000;}update();window.artDraw=(n)=>{Date.now=()=>n;syncWorld(n);syncLivingRegion(n);renderer.draw({...state,tiles:state.tiles.slice(0,25),activeDecor:state.decor?.[0],soilColors:state.tiles.slice(0,25).map((_,i)=>soilAt(state,i).soil)},n);};}''')
 assert page.evaluate('state.tiles.slice(0,25).filter(Boolean).length')==25
 # Render every season, light phase and precipitation combination; verify world status and cached ground.
 result=page.evaluate('''()=>{let count=0;const prev=JSON.stringify(state);for(let season=0;season<4;season++)for(const hour of [5,12,18,22])for(let weather=0;weather<3;weather++){let n=findArtTime(season,hour,weather);artDraw(n);if($('worldClock').dataset.light!==SeasonalArt.phase(hour))throw Error('clock');if($('worldClock').dataset.precip!==SeasonalArt.precipitation(worldAt(n)))throw Error('weather');count++;}if(prev!==JSON.stringify(state))throw Error('visual mutated state');return count;}''')
 assert result==48
 # Verify region art SVG is not regenerated for a weather/hour-only change.
 page.evaluate('''()=>{$('mapPanel').open=true;artDraw(findArtTime(0,12,0));window.sceneNode=$('livingRegion').firstElementChild;artDraw(findArtTime(0,18,2));if(window.sceneNode!==$('livingRegion').firstElementChild)throw Error('region SVG rebuilt');if($('livingRegion').dataset.light!=='dusk')throw Error('region light');artDraw(findArtTime(3,22,2));if(window.sceneNode===$('livingRegion').firstElementChild||$('livingRegion').dataset.precip!=='snow')throw Error('region season');}''')
 page.locator('#regionScene').scroll_into_view_if_needed();page.locator('#regionScene').screenshot(path=str(root.parent/'happy-chill-garden-v17020-region.png'))
 page.evaluate("$('mapPanel').open=false")
 page.locator('#farm').scroll_into_view_if_needed()
 cases=[('spring',0,5,0),('summer',1,12,0),('autumn',2,18,1),('winter',3,22,2)]
 images=[]
 for name,s,h,w in cases:
  page.evaluate('(a)=>{const n=findArtTime(...a);for(const t of state.tiles.slice(0,25))if(t)t.start=n-CROPS[t.kind].seconds*1000;artDraw(n)}',[s,h,w]);file=root.parent/f'happy-chill-garden-v17020-{name}.png';page.locator('#farm').screenshot(path=str(file));images.append(file)
 # Test actual gameplay and serialization after atmosphere changes.
 page.evaluate('''()=>{const n=findArtTime(0,12,0);for(const t of state.tiles.slice(0,25))if(t)t.start=n-CROPS[t.kind].seconds*1000;artDraw(n);const old=state.inventory.carrot;act(state,0,'harvest','carrot',n);if(state.inventory.carrot<=old)throw Error('harvest');update();if(!decodeSave(localStorage.getItem(key)))throw Error('save');}''')
 for w in [320,390,430]:
  page.set_viewport_size({'width':w,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
 assert not errors,errors
 print('PASS 48 render combinations, no state mutation, region cache, harvest and save, mobile 320/390/430; no JS errors')
 b.close()
 # Combine four real canvas screenshots, not concepts.
 ims=[Image.open(f).convert('RGB') for f in images];w,h=ims[0].size;gap=12;head=34
 out=Image.new('RGB',(2*w+gap*3,2*(h+head)+gap*3),'#f6f0df');d=ImageDraw.Draw(out);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
 for i,(im,label) in enumerate(zip(ims,['Xuân · Bình minh','Hạ · Ban ngày','Thu · Hoàng hôn','Đông · Ban đêm, tuyết'])):
  x=gap+(i%2)*(w+gap);y=gap+(i//2)*(h+head+gap);d.text((x+4,y+6),label,font=font,fill='#365c50');out.paste(im,(x,y+head))
 out.save(root.parent/'happy-chill-garden-v17020-seasons.png')
