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
 page.evaluate('state.xp=4900;state.coins=50000000;state.inventory.sugarcane=30;update()')
 page.locator('#productionPanel summary').click()
 page.locator('#machine-mill').click();page.locator('#machine-mill').click();page.locator('#machine-mill').click()
 page.locator('#recipeFilter').select_option('mill');page.locator('#productionQty').select_option('10')
 assert page.locator('#recipe-syrup').is_hidden();assert page.locator('#recipe-sugar').is_enabled()
 page.locator('#recipe-sugar').click();assert page.evaluate('state.production.jobs.mill.qty')==10
 page.evaluate('state.production.jobs.mill.end=Date.now()-1;update()');page.locator('#machine-mill').click()
 assert page.evaluate('state.production.goods.sugar')==10
 page.locator('#productOwned').check();assert page.locator('#product-flour').is_hidden();assert page.locator('#product-sugar').is_visible()
 page.locator('#product-sugar').click();assert page.evaluate('prodStats(state).sold')==10
 assert page.evaluate('decodeSave(localStorage.getItem(key)).production.stats.made')==10
 page.locator('#productionPanel summary').scroll_into_view_if_needed();page.screenshot(path=str(root/'production-preview.png'),timeout=5000)
 assert not errors,errors
 print('PASS Chromium 390x844: upgrade III, recipe filter, batch 10, collect, inventory filter, sale, save; no JS errors')
 b.close()
