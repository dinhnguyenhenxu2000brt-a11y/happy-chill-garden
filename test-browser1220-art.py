from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 assert page.evaluate('Object.keys(CROPS).length')==128
 page.evaluate('state.xp=3700;state.coins=100000000;update()')
 page.locator('#livingVillage').click();assert page.evaluate('activeRegion')=='village'
 assert page.locator('#worldAtlas button').count()==16
 assert page.locator('#worldAtlas .atlas-land svg').count()==1
 page.locator('#worldAtlas button[data-region="peachhill"]').click();assert page.evaluate('activeRegion')=='peachhill'
 assert 'Đồi Đào' in page.locator('#livingRegionInfo').inner_text()
 page.locator('#exploreRegion').click();page.locator('#heritageBuy').click();assert page.evaluate('stock(state,"heritagePeach")')==1
 assert page.evaluate('decodeSave(localStorage.getItem(key)).exploration.peachhill')
 for id in page.evaluate('REGIONS.map(r=>r.id)'):
  page.evaluate('(id)=>visitRegion(id)',id);assert page.locator('#livingRegion svg').count()==1
 assert page.evaluate('new Set(REGIONS.map(r=>livingRegionArt(r.id,1))).size')>=15
 page.evaluate('visitRegion("village")');page.locator('#exploreRegion').click();page.locator('#mapPanel').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v12020-map.png')
 page.locator('#mapPanel summary').first.click();page.locator('#villagePanel summary').first.click();page.locator('#npcList button').first.click();assert 'Bác Lâm' in page.locator('#npcDialogue').inner_text()
 page.locator('#villagePanel').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v12020-village.png')
 for width in [320,390,430]:
  page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
 assert not errors,errors;print('PASS Chromium: 16 map pins, all regional scenes, discovery, purchase/save, NPC dialogue, 320/390/430px, no JS errors');b.close()
