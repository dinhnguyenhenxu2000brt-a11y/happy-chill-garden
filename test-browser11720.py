"""The valley release on desktop and Chromium mobile viewports."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name('test-browser11020.py')))
point = shared['plot_point']


def check_farm(page, url):
    errors=[]
    page.on('pageerror', lambda error: errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.wait_for_function('FarmArt.ready&&renderer.groundReady')
    assert page.evaluate("state.tiles.length===30&&renderer.hits.length===30&&state.tiles.filter((_,i)=>plotLive(state,i)).length===6")
    for i in range(30):
        point(page,i)
    logo=page.get_by_text('Veyracosm Social Media',exact=True)
    expect(logo).to_be_visible()
    assert logo.evaluate("""el=>['131, 230, 255','193, 164, 255','255, 182, 236'].every(
      rgb=>getComputedStyle(el).backgroundImage.includes(rgb))""")
    before=page.evaluate('JSON.stringify(state)')
    page.locator('#mapMode').click()
    x,y=point(page,12)
    if page.viewport_size['width']<900:
        cdp=page.context.new_cdp_session(page)
        try:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'id':0,'x':x-20,'y':y},{'id':1,'x':x+20,'y':y}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'id':0,'x':x-42,'y':y},{'id':1,'x':x+42,'y':y}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        finally:
            cdp.detach()
    else:
        page.locator('#zoomIn').click()
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+20,y+10,steps=4)
        page.mouse.up()
    assert page.evaluate('renderer.zoom>1')
    assert page.evaluate('JSON.stringify(state)')==before
    page.locator('#zoomReset').click()
    page.locator('#mapMode').click()
    if page.viewport_size["width"]<900:
        page.touchscreen.tap(*point(page,6))
    else:
        page.mouse.click(*point(page,6))
    expect(page.locator('#plotName')).to_contain_text('Đất chết')
    expect(page.locator('#restorePlot')).to_be_disabled()
    page.evaluate("state.xp=500;state.coins=34999;update();FeatureUnlock.clear()")
    expect(page.locator('#restorePlot')).to_be_disabled()
    page.evaluate("state.coins=1000000;update()")
    page.locator('#restorePlot').click()
    assert page.evaluate("plotLive(state,6)&&state.coins===965000&&!restorePlot(state,6)")
    expect(page.locator('#restorePlot')).to_be_hidden()
    page.reload()
    expect(page.locator('#boot')).to_be_hidden()
    assert page.evaluate("plotLive(state,6)&&!plotLive(state,7)&&state.coins===965000")
    page.evaluate("""()=>{
      let now=Date.now();
      while(worldAt(now).weather===2)now+=WEATHER_SLOT;
      Date.now=()=>now;
      executeFarmBatch(state,'plant','carrot',[0,1,2,3,4,5,7],30,now);
      update();
    }""")
    assert page.evaluate("state.tiles.filter(Boolean).length===6")
    shared['feature'](page,'missions')
    row=page.locator('#farmMissionList .mission-row').first
    expect(row).to_contain_text('6/6')
    row.locator('button').click()
    expect(row.locator('button')).to_be_disabled()
    page.locator('#drawerClose').click()
    shared['feature'](page,'achievements')
    first=page.locator('#badge-valley-sprout')
    expect(first).to_be_enabled()
    first.click()
    expect(first).to_be_disabled()
    page.reload()
    expect(page.locator('#boot')).to_be_hidden()
    assert page.evaluate("state.badges.includes('valley-sprout')&&state.farmProgress.total.plant===6")
    assert not errors, errors


def main(version="1.17.20", standalone="happy-chill-garden-v11720.html", extra_check=None):
    server = shared['previous']['GameServer'](('127.0.0.1',0),shared['previous']['StaticFiles'])
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/chromium')
            for w,h in ((1366,768),(390,844),(844,390)):
                page=browser.new_page(viewport={'width':w,'height':h}, is_mobile=w<900, has_touch=w<900)
                check_farm(page,url)
                if extra_check:
                    extra_check(page,url)
                print(f'PASS 30 hit areas, restoration, batch, mission, achievement and reload at {w}×{h}',flush=True)
                page.close()
            page=browser.new_page()
            assert page.goto(url).ok
            page.evaluate("""()=>{
              const old=fresh();old.xp=500;old.coins=1234567;
              old.tiles=Array(100).fill(null);
              old.tiles[26]={kind:'carrot',start:100000,watered:true,wetAt:100001};
              old.inventory.carrot=16;
              localStorage.setItem(key,JSON.stringify(old));
            }""")
            page.reload()
            expect(page.locator('#boot')).to_be_hidden()
            assert page.evaluate("""state.tiles.length===120&&state.tiles[31].start===100000&&
              state.tiles[31].wetAt===100001&&plotId(31)===26&&state.inventory.carrot===16&&
              state.coins===1234567&&state.tiles.filter((_,i)=>plotLive(state,i)).length===100""")
            page.evaluate('save()')
            saved=page.evaluate('localStorage.getItem(key)')
            page.reload()
            expect(page.locator('#boot')).to_be_hidden()
            assert page.evaluate('JSON.stringify(state)')==saved
            page.close()
            print('PASS migration from a real 100-tile localStorage save and repeated reload',flush=True)
            page=browser.new_page()
            assert page.goto(url+standalone).ok
            expect(page.locator('#boot')).to_be_hidden()
            assert version in page.title()
            assert page.evaluate("renderer.hits.length===30&&performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
    finally:
        server.shutdown()


if __name__=='__main__':
    main()
