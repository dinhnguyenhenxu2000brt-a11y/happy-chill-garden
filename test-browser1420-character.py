from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
html=(root.parent/'happy-chill-garden-v14020.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],timeout=8000)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<script>Object.defineProperty(window,"localStorage",{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}}})</script>'+html)
 assert page.locator('#boot').is_hidden(),errors
 page.locator('#characterPanel summary').click();assert page.locator('#characterArt svg').count()==1
 page.evaluate('state.xp=4900;state.coins=100000000;update()')
 for k in ['festival','crown']:
  btn=page.locator(f'#characterShop [data-item="{k}"]');btn.click();assert page.evaluate('(k)=>CharacterCore.get(state).owned.includes(k)',k);btn.click();assert btn.get_attribute('aria-pressed')=='true'
 before=page.locator('#characterArt').inner_html();page.locator('#characterStyle').select_option('curly');assert before!=page.locator('#characterArt').inner_html()
 page.locator('#characterName').fill('Minh');page.locator('#characterSaveName').click();assert page.evaluate('CharacterCore.get(state).name')=='Minh'
 page.locator('#characterFilter').select_option('season');assert page.locator('#characterShop button:visible').count()==4
 page.locator('#characterFilter').select_option('all');assert page.locator('#characterShop button:visible').count()==19
 assert page.evaluate('decodeSave(localStorage.getItem(key)).character.outfit')=='festival'
 page.locator('#characterPanel').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v14020-character.png'))
 page.locator('#characterShop').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v14020-wardrobe.png'))
 page.locator('#characterPanel summary').click();page.evaluate('state.exploration={...state.exploration,village:true};update()');page.locator('#villagePanel > summary').click();assert page.locator('#npcList svg').count()==3
 for i,name in enumerate(['Bác Lâm','Cô Mai','Chú Phúc']):
  btn=page.locator('#npcList button').nth(i);btn.click();assert name in page.locator('#npcDialogue').inner_text();assert btn.get_attribute('aria-pressed')=='true'
 page.locator('#npcList').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.screenshot(path=str(root.parent/'happy-chill-garden-v14020-npc.png'))
 page.locator('#villagePanel > summary').click();page.locator('#homePanel > summary').click();page.locator('#homeUpgrade').click();assert page.locator('#homeAvatar svg').count()==1
 page.locator('#homePanel > summary').click();page.locator('#characterPanel summary').click()
 for width in [320,390,430]:
  page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width;assert page.locator('#characterShop button').first.bounding_box()['height']>=48
 assert not errors,errors;print('PASS Chromium: avatar, buy/equip, filters, save, 3 NPC dialogues, Home avatar, 320/390/430, no JS errors');b.close()
