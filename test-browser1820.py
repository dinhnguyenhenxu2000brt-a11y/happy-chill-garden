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
 page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('Date.now=()=>WORLD_DAY*400;state.xp=3200;state.coins=20000000;state.inventory.pomelo=12;state.inventory.heritagePomelo=2;update()')
 page.locator('#mapPanel summary').click();page.locator('#regionList button').filter(has_text='Bến Trăng').click();assert page.locator('#regionalActions').is_hidden();page.locator('#exploreRegion').click();assert page.locator('#regionalActions').is_visible();page.locator('#regionalQuest').click();assert page.evaluate('regionalEntry(state,"moonwharf").quest');page.locator('#regionalTrade').click();assert page.locator('#regionalTrade').is_disabled();page.locator('#regionalFestival').click();page.locator('#regionalSeed').click();assert page.evaluate('stock(state,"pomelo")')==5
 assert page.evaluate('decodeSave(localStorage.getItem(key)).regional.entries.moonwharf.trades')==2
 page.locator('#regionalBody').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v01820-regions.png',timeout=5000)
 assert not errors,errors
 print('PASS Chromium mobile: map, discover, quest, trade, festival, seed shop, save; no JS errors')
 b.close()
