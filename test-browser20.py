"""Mega Update crop artwork and shop integration."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name('test-browser11020.py')))
server_type = shared['previous']['GameServer']
handler = shared['previous']['StaticFiles']
with server_type(('127.0.0.1', 0), handler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/chromium')
            page = browser.new_page(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url)
            expect(page.locator('#boot')).to_be_hidden()
            page.wait_for_function('FarmArt.ready && renderer.groundReady')
            arts = page.evaluate("""() => {
              const keys=Object.keys(FLOURISHING_CROPS);
              const allStages=keys.flatMap(k=>[0,1,2,3].map(stage=>BotanicalArt.sprite(k,stage).toDataURL()));
              const oldRipe=Object.keys(CROPS).filter(k=>!Object.hasOwn(FLOURISHING_CROPS,k))
                .map(k=>BotanicalArt.sprite(k,3).toDataURL());
              return [new Set(allStages).size, allStages.map((art,i)=>i%4===3&&oldRipe.includes(art)?keys[i>>2]:null).filter(Boolean), allStages[0].length];
            }""")
            assert arts[:2] == [112, []], arts
            page.evaluate("""()=>{
              state.guide={step:'done'};state.xp=4900;state.coins=20000000;
              explore(state,'moonwharf');explore(state,'highland');update();FeatureUnlock.clear();
            }""")
            shared['feature'](page, 'shop')
            page.locator('#shopQuery').fill('rau muong')
            page.once('dialog', lambda dialog: dialog.accept())
            page.locator('#shopList [data-key=waterSpinach] button').click()
            assert page.evaluate("stock(state,'waterSpinach')") == 1
            page.locator('#drawerClose').click()
            shared['zone'](page,'map').click()
            for region,key,legacy in [('highland','edelweiss','snowBloom'),('moonwharf','heritageSapodilla','heritagePomelo')]:
                assert page.evaluate('visitRegion', region)
                page.select_option('#localSeedChoice',key)
                page.locator('#heritageBuy').click()
                assert page.evaluate('key=>stock(state,key)',key) == 1
                page.select_option('#localSeedChoice',legacy)
                expect(page.locator('#heritageBuy')).to_be_enabled()
            page.reload()
            expect(page.locator('#boot')).to_be_hidden()
            assert page.evaluate("stock(state,'edelweiss')===1 && stock(state,'heritageSapodilla')===1 && !saveBlocked")
            assert not errors, errors

            page.goto(url+'happy-chill-garden-v200.html')
            expect(page.locator('#boot')).to_be_hidden()
            page.wait_for_function('FarmArt.ready && renderer.groundReady')
            assert '2.0' in page.title()
            assert page.evaluate("Object.keys(CROPS).length===156 && performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
            print('PASS 112 distinct sprites, seed shop, local selection, save reload and standalone 2.0')
    finally:
        server.shutdown()
