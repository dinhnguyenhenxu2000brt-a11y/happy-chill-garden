"""Home & Garden flows in the existing game shell."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared=run_path(str(Path(__file__).with_name('test-browser11020.py')))


def enter_home(page):
    direct=page.locator('#areaNav [data-area="home"]')
    if direct.is_visible():
        direct.click()
    else:
        page.locator('#farmActions [data-feature="warehouse"]').click()
        page.locator('#warehouseMenu').click()
        link=page.locator('#featureMenu [data-feature="@home"]')
        if not link.is_visible():
            link.locator("xpath=ancestor::details/summary").click()
        link.click()
    expect(page.locator('#homePanel')).to_be_visible()


def check_home(page,url):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.wait_for_function("FarmArt.ready&&renderer.groundReady")
    page.evaluate("""()=>{
      state.xp=1899;state.coins=1000000;state.guide={step:'done'};
      tap(0);update();FeatureUnlock.clear();
    }""")
    farm=page.evaluate("JSON.stringify(state.tiles)")
    enter_home(page)
    tier=page.locator('[data-tier="5"]')
    tier.click()
    expect(page.locator('#homeExterior')).to_contain_text('Biệt phủ')
    expect(page.locator('#homeTierTrack button')).to_have_count(5)
    page.locator('#homeUpgrade').click()
    expect(page.locator('#homeUpgrade')).to_be_disabled()
    page.evaluate("state.xp=1900;update();FeatureUnlock.clear()")
    page.once('dialog',lambda dialog:dialog.dismiss())
    page.locator('#homeUpgrade').click()
    assert page.evaluate("state.home.level===1")
    funds=page.evaluate("state.coins")
    page.once('dialog',lambda dialog:dialog.accept())
    page.locator('#homeUpgrade').click()
    assert page.evaluate("state.home.level===2")
    assert page.evaluate("state.coins") == funds-250000
    assert page.evaluate("!HomeCore.upgrade({...state,xp:4900},2)")

    page.locator('#homeQuery').fill('giuong go')
    bed=page.locator('.home-item[data-item="bed"]')
    expect(bed).to_be_visible()
    bed.locator('button').first.click()
    expect(page.locator('#homePreviewDetails')).to_contain_text('90.000')
    page.once('dialog',lambda dialog:dialog.accept())
    bed.get_by_text('Mua').click()
    expect(bed).to_contain_text('Có 1')
    slots=page.locator('#homeBoard button')
    slots.nth(0).click()
    expect(bed).to_contain_text('Dùng 1')
    assert page.evaluate("!HomeCore.place(state,'yard',0,'bed')")
    page.select_option('#homeMode','move')
    slots.nth(0).click()
    slots.nth(1).click()
    assert page.evaluate("state.home.inside[0]===null&&state.home.inside[1]==='bed'")
    page.select_option('#homeMode','rotate')
    slots.nth(1).click()
    assert page.evaluate("state.home.rotation.inside[1]===1")
    page.select_option('#homeMode','remove')
    slots.nth(1).click()
    expect(bed).to_contain_text('Rảnh 1')
    page.locator('#homeTabs [data-room=yard]').click()
    expect(page.locator('#homeRoomSummary')).to_contain_text('Sân vườn')
    page.select_option('#homeTheme','sage')

    page.locator('#homeReturn').click()
    expect(page.locator('#farmArea')).to_be_visible()
    assert page.evaluate('JSON.stringify(state.tiles)')==farm
    shared['feature'](page,'missions')
    mission=page.locator('#farmMissionList .mission-row').filter(has_text='Sở hữu Nhà phổ thông')
    expect(mission).to_contain_text('Mua 1 món · Đặt 1 lượt')
    mission.locator('button').click()
    expect(mission.locator('button')).to_be_disabled()
    page.locator('#drawerClose').click()
    shared['feature'](page,'achievements')
    badge=page.locator('#badge-valley-home')
    badge.click()
    expect(badge).to_be_disabled()
    saved=page.evaluate('JSON.stringify(state)')
    page.reload()
    expect(page.locator('#boot')).to_be_hidden()
    assert page.evaluate('JSON.stringify(state)')==saved
    assert page.evaluate('HomeCore.valid(state)')
    assert not errors,errors
    print('PASS upgrades, catalog, placement, return, awards and save',page.viewport_size,flush=True)


def main():
    server=shared['previous']['GameServer'](('127.0.0.1',0),shared['previous']['StaticFiles'])
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/chromium')
            for w,h in ((1366,768),(390,844),(844,390)):
                page=browser.new_page(viewport={'width':w,'height':h},is_mobile=w<900,has_touch=w<900)
                check_home(page,url)
                page.close()
            page=browser.new_page()
            assert page.goto(url+'happy-chill-garden-v11920.html').ok
            expect(page.locator('#boot')).to_be_hidden()
            assert '1.19.20' in page.title()
            assert page.evaluate("performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
    finally:
        server.shutdown()


if __name__=='__main__':
    main()
