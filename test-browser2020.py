from playwright.sync_api import sync_playwright
from pathlib import Path
import re
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('state.xp=3700;state.coins=100000000;update()')
 page.locator('#livingToggle').click();assert page.locator('#livingToggle').get_attribute('aria-pressed')=='true'
 page.locator('#livingToggle').click();assert page.locator('#livingToggle').get_attribute('aria-pressed')=='false'
 page.locator('#livingVillage').click();assert page.evaluate('activeRegion')=='village';assert page.locator('#livingRegion svg').count()==1
 page.evaluate('visitRegion("peachhill");update()');assert 'Đồi Đào' in page.locator('#livingRegionInfo').inner_text()
 page.locator('#exploreRegion').click();page.locator('#heritageBuy').click();assert page.evaluate('stock(state,"heritagePeach")')==1
 assert page.evaluate('decodeSave(localStorage.getItem(key)).exploration.peachhill')
 page.locator('#mapPanel').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v02020-living.png',timeout=6000)
 assert not errors,errors;print('PASS Chromium mobile living toggle, village, regional scene, heritage purchase/save; no page errors');b.close()
