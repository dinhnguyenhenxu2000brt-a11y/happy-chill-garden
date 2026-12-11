from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parent
html=(root.parent/'happy-chill-garden-v15020.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.evaluate('let t=WORLD_DAY*400;while(worldAt(t).weather===2)t+=WEATHER_SLOT;Date.now=()=>t;state.xp=4900;state.coins=150000000;state.inventory.sugarcane=30;state.supplies={carrot:20};update()')
 page.locator('#productionPanel summary').click();expect(page.locator('#machineList svg')).to_have_count(6)
 for i in range(3):page.locator('#machine-mill').click()
 assert page.evaluate('state.production.machines.mill')==3
 for k in ['kitchen','beverage','bakery','floral','craft']:page.locator('#machine-'+k).click()
 page.locator('#recipeFilter').select_option('mill');page.locator('#productionQty').select_option('10');page.locator('#recipe-sugar').click()
 assert page.evaluate('state.production.jobs.mill.qty')==10
 meter=page.locator('#machine-mill').locator('..').locator('progress');assert meter.is_visible();assert meter.evaluate('(e)=>e.value')==0
 page.evaluate('state.production.jobs.mill.end=Date.now()-1;update()');assert meter.evaluate('(e)=>e.value')==1;page.locator('#machine-mill').click();assert page.evaluate('state.production.goods.sugar')==10
 page.locator('#machineList').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v15020-factories.png'))
 page.locator('#productionPanel summary').click();page.locator('#infraPanel summary').click();expect(page.locator('#infraPanel svg')).to_have_count(5)
 page.locator('#infra-seed').click();page.locator('#infraQty').select_option('5');page.locator('#infraDeposit').click();assert page.evaluate('infraGet(state).reserve.seed.carrot')==5;page.locator('#infraWithdraw').click();assert page.evaluate('stock(state,"carrot")')==20
 page.locator('#infra-tank').click();page.locator('#infraRefill').click();assert page.locator('#infra-tank').locator('..').locator('progress').evaluate('(e)=>e.value')==1
 page.evaluate('act(state,0,"plant","carrot",Date.now());update()');page.locator('#infraIrrigate').click();assert page.evaluate('infraGet(state).water')==9
 page.locator('#infra-tank').locator('..').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v15020-infrastructure.png'))
 page.locator('#infraPanel summary').click();page.locator('#techPanel summary').click();page.locator('#techUpgrade').click();assert page.evaluate('techTier(state)')==1;assert page.locator('#techPanel svg').count()==1
 page.locator('#techPanel').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v15020-technology.png'))
 page.locator('#techPanel summary').click();page.locator('.facilities summary').click();expect(page.locator('.facilities svg')).to_have_count(2);page.locator('#facility-greenhouse').click();assert page.evaluate('hasFacility(state,field,"greenhouse")')
 assert page.evaluate('decodeSave(localStorage.getItem(key)).infrastructure.water')==9
 page.locator('#productionPanel summary').click()
 for w in [320,390,430]:
  page.set_viewport_size({'width':w,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w;assert page.locator('#machine-mill').bounding_box()['height']>=48
 assert not errors,errors;print('PASS Chromium: factories, batch, progress, reserves, tank, irrigation, machine, greenhouse, save, 320/390/430; no JS errors');b.close()
