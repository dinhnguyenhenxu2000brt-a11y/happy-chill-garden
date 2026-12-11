from playwright.sync_api import sync_playwright
from pathlib import Path
import re
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('let t=WORLD_DAY*400;while(worldAt(t).weather===2)t+=WEATHER_SLOT;Date.now=()=>t;state.xp=3500;state.coins=100000000;state.supplies={carrot:20};state.inventory.carrot=30;update()')
 page.locator('#infraPanel summary').click();page.locator('#infra-seed').click();page.locator('#infraQty').select_option('5');page.locator('#infraDeposit').click();assert page.evaluate('infraGet(state).reserve.seed.carrot')==5
 page.locator('#infraWithdraw').click();assert page.evaluate('stock(state,"carrot")')==20
 page.locator('#infra-crop').click();page.locator('#infraKind').select_option('crop');page.locator('#infraDeposit').click();assert page.evaluate('infraGet(state).reserve.crop.carrot')==5
 page.locator('#infra-tank').click();page.locator('#infraRefill').click();page.evaluate('act(state,0,"plant","carrot",Date.now());update()');page.locator('#infraIrrigate').click();assert page.evaluate('infraGet(state).water')==9
 assert page.evaluate('decodeSave(localStorage.getItem(key)).infrastructure.water')==9
 page.locator('#infraPanel').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v01920-infrastructure.png',timeout=6000)
 assert not errors,errors;print('PASS Chromium mobile: reserve deposit/withdraw, tank, irrigation and save; no JS errors');b.close()
