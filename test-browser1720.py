from playwright.sync_api import sync_playwright
from pathlib import Path
import re
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('let fixed=Date.now();while(worldAt(fixed).weather===2)fixed+=WEATHER_SLOT;Date.now=()=>fixed;state.xp=3400;state.coins=500000000;update()')
 page.locator('#techPanel summary').click();page.locator('#techUpgrade').click()
 assert page.evaluate('techTier(state)')==1
 assert page.locator('#techRun').is_disabled();page.locator('#techFit').uncheck();page.locator('#techRun').click();assert page.evaluate('state.tiles.filter(Boolean).length')==5
 page.locator('#techAction').select_option('water');page.locator('#techRun').click();assert page.evaluate('state.tiles.filter(t=>t?.watered).length')==5
 page.evaluate('state.tiles.filter(Boolean).forEach(t=>t.start-=100000);update()');page.locator('#techAction').select_option('harvest');page.locator('#techRun').click();assert page.evaluate('state.inventory.carrot')==5
 assert page.evaluate('decodeSave(localStorage.getItem(key)).technology.counts.harvest')==5
 page.locator('#techAction').select_option('plant');page.locator('#techPanel').evaluate('(el)=>el.scrollIntoView({block: "start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v01720-technology.png',timeout=5000)
 assert not errors,errors
 print('PASS Chromium mobile: upgrade, fit filter, plant, water, harvest, save; no JS errors')
 b.close()
