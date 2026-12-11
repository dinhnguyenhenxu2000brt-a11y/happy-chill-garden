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
 page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('state.xp=4900;state.coins=50000000;state.inventory.rose=2;state.inventory.succulent=1;HomeCore.upgrade(state);HomeCore.upgrade(state);update()')
 page.locator('#botanicalPanel summary').click();page.locator('#botanicalFilter').select_option('ornamental')
 assert page.locator('#botanicalList').get_by_text('Sen đá',exact=False).is_visible()
 assert page.locator('#craft-roseVase').is_enabled();page.locator('#craft-roseVase').click();assert page.evaluate('state.inventory.rose')==0
 assert page.locator('#craft-roseVase').is_disabled();page.locator('#craft-succulentPot').click()
 page.locator('#botanicalPanel summary').click();page.locator('#homePanel summary').click()
 row=page.locator('.home-item').filter(has_text='Bình hoa hồng tự trồng');row.get_by_text('Chọn đặt').click();page.locator('#homeBoard .home-slot').first.click()
 assert page.evaluate('state.home.inside[0]')=='roseVase'
 assert page.evaluate('decodeSave(localStorage.getItem(key)).home.inside[0]')=='roseVase'
 page.locator('#homePanel summary').click();page.locator('#botanicalPanel summary').click();page.locator('#botanicalFilter').select_option('flower');page.locator('#botanicalPanel summary').scroll_into_view_if_needed()
 page.screenshot(path='/mnt/data/happy-chill-garden-v01620-botanical.png',timeout=5000)
 assert not errors,errors
 print('PASS Chromium mobile: filter, material consumption, craft, Home placement and save; no JS errors')
 b.close()
