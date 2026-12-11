from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.locator('#homePanel summary').click(); assert page.locator('#homeTierTrack svg').count()==5;assert page.locator('#homeBody').is_hidden();assert page.locator('#homeUpgrade').is_disabled()
 page.evaluate('state.xp=4900;state.coins=100000000;update()')
 for i in range(1,6):
  page.locator('#homeUpgrade').click(); assert page.evaluate('HomeCore.get(state).level')==i
 assert page.locator('#homeUpgrade').is_disabled()
 assert page.evaluate('new Set([1,2,3,4,5].map(HomeArt.exterior)).size')==5
 page.locator('#homeExterior').scroll_into_view_if_needed();page.screenshot(path='/mnt/data/happy-chill-garden-v13020-home.png')
 # buy and place real furniture via the existing controls
 row=page.locator('#homeItems .home-item').filter(has_text='Giường gỗ').first
 row.get_by_role('button',name=re.compile('Mua')).click(); page.locator('#homeBoard button').nth(0).click();assert page.evaluate('state.home.inside[0]')=='bed'
 before=page.locator('#homeRoomArt').inner_html();page.locator('#homeMode').select_option('rotate');page.locator('#homeBoard button').nth(0).click();assert page.evaluate('state.home.rotation.inside[0]')==1;assert page.locator('#homeRoomArt').inner_html()!=before
 page.locator('#homeMode').select_option('move');page.locator('#homeBoard button').nth(0).click();page.locator('#homeBoard button').nth(4).click();assert page.evaluate('state.home.inside[4]')=='bed';assert page.evaluate('state.home.rotation.inside[4]')==1
 page.locator('#homeMode').select_option('place');page.locator('#homeBoard button').nth(4).click();assert page.evaluate('HomeCore.available(state.home,"bed")')==1
 # setup a furnished room with valid ownership for screenshot and exercise all rooms
 page.evaluate('''()=>{for(const [r,d] of Object.entries(HomeCore.rooms)){let i=0;for(const k of Object.keys(HomeCore.items)){if(HomeCore.items[k].room!==r||i>=d.size)continue;if(HomeCore.items[k].crafted)HomeCore.grantCrafted(state,k);else HomeCore.buy(state,k);if(HomeCore.place(state,r,i,k))i++;}}update()}''')
 for i,count in enumerate([9,9,9,9,12,16]):
  page.locator('#homeTabs button').nth(i).click();assert page.locator('#homeBoard button').count()==count;assert page.locator('#homeRoomArt svg').count()==1
 assert page.evaluate('HomeCore.valid(state)');assert page.evaluate('decodeSave(localStorage.getItem(key)).home.level')==5
 page.locator('#homeTabs button').nth(0).click();before=page.locator('#homeRoomArt').inner_html();page.locator('#homeTheme').select_option('sage');page.locator('#homeWall').select_option('mint');assert page.locator('#homeRoomArt').inner_html()!=before
 page.locator('#homeRoomArt').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v13020-interior.png')
 page.locator('#homeTabs button').nth(1).click();page.locator('#homeRoomArt').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path='/mnt/data/happy-chill-garden-v13020-garden.png')
 for width in [320,390,430]:
  page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  assert page.locator('#homeBoard button').first.bounding_box()['height']>=48
 assert not errors,errors;print('PASS Chromium: five tiers, six rooms, buy/place/rotate/move/store, theme and wall, saves, touch targets, no overflow at 320/390/430px, no JS errors');b.close()
