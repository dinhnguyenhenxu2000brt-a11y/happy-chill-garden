"""Targeted regression for the farmer profile, wardrobe and saved progress."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name('test-browser11020.py')))
enter_home = run_path(str(Path(__file__).with_name('test-browser11920.py')))['enter_home']


def check_character(page, url):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.evaluate("""() => {
      state.xp=1900; state.coins=80000; state.guide={step:'done'};
      HomeCore.upgrade(state); tap(0); update(); FeatureUnlock.clear();
    }""")
    farm = page.evaluate('JSON.stringify([state.tiles,state.home,state.xp])')
    page.locator('#areaNav [data-area="character"]').click()
    expect(page.locator('#characterProfile')).to_contain_text('Cấp 20')
    page.locator('#characterCustom summary').click()
    page.locator('#characterName').fill('An')
    before = page.locator('#characterArt').inner_html()
    page.locator('#characterStyle').select_option('curly')
    assert before != page.locator('#characterArt').inner_html()
    assert page.evaluate("CharacterCore.get(state).style") == 'short'
    page.locator('#characterCustom summary').click()
    page.locator('#characterReturn').click()
    page.locator('#areaNav [data-area="character"]').click()
    page.locator('#characterCustom summary').click()
    expect(page.locator('#characterName')).to_have_value('An')
    expect(page.locator('#characterStyle')).to_have_value('curly')
    page.locator('#characterSaveName').click()
    expect(page.locator('#characterProfile')).to_contain_text('An · Cấp 20')
    expect(page.locator('#characterSaveName')).to_be_disabled()

    page.select_option('#characterFilter', 'season')
    expect(page.locator('#characterShop button:visible')).to_have_count(4)
    page.select_option('#characterFilter', 'accessory')
    query = page.locator('#characterQuery')
    query.fill('mu rom')
    hat = page.locator('#characterShop [data-item="hat"]')
    expect(page.locator('#characterShop button:visible')).to_have_count(1)
    funds = page.evaluate('state.coins')
    hat.click()
    expect(page.locator('#characterOfferArt svg')).to_be_visible()
    assert page.evaluate('state.coins') == funds
    page.once('dialog', lambda dialog: dialog.dismiss())
    page.locator('#characterApply').click()
    assert page.evaluate('state.coins') == funds
    page.once('dialog', lambda dialog: dialog.accept())
    page.locator('#characterApply').click()
    assert page.evaluate('state.coins') == funds - 45000
    assert page.evaluate("!CharacterCore.buy(state,'hat')")
    expect(page.locator('#characterApply')).to_have_text('Trang bị')
    page.locator('#characterApply').click()
    expect(hat).to_have_attribute('data-equipped', 'true')
    expect(page.locator('#characterOffer')).to_be_hidden()
    query.fill('khong phu kien')
    page.locator('#characterShop [data-item="none"]').click()
    page.locator('#characterApply').click()
    assert page.evaluate("state.character.accessory==='none'")

    query.fill('khan quang')
    page.locator('#characterShop [data-item="scarf"]').click()
    expect(page.locator('#characterOfferDetails')).to_contain_text('Thiếu')
    expect(page.locator('#characterApply')).to_be_disabled()
    assert page.evaluate("!CharacterCore.buy(state,'scarf')&&!CharacterCore.buy({...state,coins:NaN},'scarf')")
    page.locator('#characterCancel').click()
    page.select_option('#characterOwnership', 'locked')
    expect(page.locator('#characterEmpty')).to_be_visible()

    page.locator('#characterFullscreen').click()
    expect(page.locator('#characterFullscreen')).to_have_attribute('aria-pressed', 'true')
    page.locator('#characterFullscreen').click()
    expect(page.locator('#characterFullscreen')).to_have_attribute('aria-pressed', 'false')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    assert hat.evaluate('(button) => button.offsetParent === null')
    page.locator('#characterHome').click()
    expect(page.locator('#homeAvatar')).to_contain_text('An')
    page.locator('#homeAvatar button').click()
    expect(page.locator('#characterPanel')).to_be_visible()
    page.locator('#characterReturn').click()
    expect(page.locator('#farmArea')).to_be_visible()
    assert page.evaluate('JSON.stringify([state.tiles,state.home,state.xp])') == farm

    shared['feature'](page, 'missions')
    mission = page.locator('#farmMissionList .mission-row').filter(has_text='Phát triển nhân vật')
    expect(mission).to_contain_text('Lưu ngoại hình 1 lần · Trang bị phụ kiện 1 lần')
    mission.locator('button').click()
    expect(mission.locator('button')).to_be_disabled()
    page.locator('#drawerClose').click()
    shared['feature'](page, 'achievements')
    badge = page.locator('#badge-valley-legend')
    expect(badge).to_contain_text('Tủ đồ 2/18')
    badge.click()
    expect(badge).to_be_disabled()
    saved = page.evaluate('localStorage.getItem(key)')
    page.reload()
    expect(page.locator('#boot')).to_be_hidden()
    assert page.evaluate('JSON.stringify(state)') == saved
    enter_home(page)
    expect(page.locator('#homeAvatar')).to_contain_text('An')
    assert not errors, errors
    print('PASS profile, draft, preview, purchase guards, fullscreen, navigation, awards and save', page.viewport_size)


def main():
    server = shared['previous']['GameServer'](('127.0.0.1', 0), shared['previous']['StaticFiles'])
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/chromium')
            for w, h in ((1366, 768), (390, 844), (844, 390)):
                page = browser.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 900, has_touch=w < 900)
                check_character(page, url)
                page.close()
            page = browser.new_page()
            assert page.goto(url+'happy-chill-garden-v12020.html').ok
            expect(page.locator('#boot')).to_be_hidden()
            assert '1.20.20' in page.title()
            assert page.evaluate("performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
    finally:
        server.shutdown()


if __name__ == '__main__':
    main()
