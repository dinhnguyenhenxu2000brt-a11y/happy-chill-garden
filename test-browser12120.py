"""Deterministic seasonal transitions through the game and its existing UI."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name('test-browser11020.py')))


def check_environment(page, url):
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.wait_for_function('FarmArt.ready && renderer.groundReady')
    page.evaluate("""() => {
      window.boundary=1604*WORLD_DAY;
      window.gameTime=boundary-500;
      Date.now=()=>gameTime;
      state.guide={step:'done'};
      state.coins=1000000;
      state.xp=1900;
      act(state,0,'plant','carrot',gameTime);
      stopTimer();
      update();
      FeatureUnlock.clear();
    }""")
    clock = page.locator('#worldClock')
    expect(clock).to_contain_text('Xuân · 4/4')
    expect(clock).to_have_attribute('data-light', 'night')
    page.evaluate("""() => {
      stopTimer();
      window.preTransition=JSON.stringify(state);
      window.plant=JSON.stringify(state.tiles[0]);
      gameTime=boundary+100;
      tick();
    }""")
    expect(clock).to_contain_text('Hạ · 1/4')
    page.wait_for_function('renderer.groundSeason===1')
    assert page.evaluate('JSON.stringify(state)===preTransition && JSON.stringify(state.tiles[0])===plant')
    assert page.evaluate('progress(state.tiles[0],gameTime)<1')

    page.evaluate("""() => {
      for(let i=0;i<20;i++){
       const at=boundary+i*WEATHER_SLOT;
       if(worldAt(at-1).weather!==worldAt(at).weather){window.weatherChange=at;break;}
      }
      gameTime=weatherChange+5600;
      const w=worldAt(gameTime);
      const a=SeasonalArt.atmosphere(w,gameTime);
      if(a.weatherMix!==1 || a.oldPrecip===a.precip)throw Error('Weather fade');
      if(SeasonalArt.atmosphere(w,gameTime,true).weatherMix!==4)throw Error('Reduced fade');
      gameTime=boundary+5*WORLD_DAY/24+5600;
      const atDawn=SeasonalArt.atmosphere(worldAt(gameTime),gameTime);
      if(atDawn.oldLight!=='night'||atDawn.light!=='dawn'||atDawn.lightMix!==1)throw Error('Dawn fade');
      gameTime=boundary+12*WORLD_DAY/24;
      tick();
    }""")
    expect(clock).to_have_attribute('data-light', 'day')
    assert page.evaluate("stopTimer(); JSON.stringify(state)===preTransition")
    page.evaluate("""() => {
      const w=worldAt(gameTime),season=w.season;
      const at=boundary+8*WORLD_DAY;
      let winter=at;
      while(worldAt(winter).weather!==2)winter+=WEATHER_SLOT;
      gameTime=winter+21000;
      tick();
      if(worldAt(gameTime).season!==3||season!==1)throw Error('Season order');
    }""")
    expect(clock).to_contain_text('Đông')
    expect(clock).to_contain_text('Tuyết (mưa mùa đông)')
    expect(clock).to_have_attribute('data-precip', 'snow')
    assert page.evaluate("""() => {
      const before=state.coins;
      act(state,1,'plant','carrot',gameTime);
      return state.tiles[1].watered && state.tiles[1].start===gameTime-6300 && state.coins<before;
    }""")

    clock.click()
    expect(page.locator('#worldForecast')).to_contain_text('Kỳ thời tiết tiếp theo')
    expect(page.locator('#farmCalendar')).to_contain_text('Đông — đang diễn ra')
    expect(page.locator('#seasonClaim')).to_be_disabled()
    page.evaluate("""() => {
      for(let i=0;i<12;i++){
       recordSeasonHarvest(state,'carrot',gameTime);
       recordFarmProgress(state,'harvest',1,'carrot',gameTime);
      }
      syncWorld(gameTime);
    }""")
    page.locator('#seasonClaim').click()
    expect(page.locator('#seasonClaim')).to_be_disabled()
    page.locator('#drawerClose').click()
    shared['feature'](page, 'missions')
    mission = page.locator('#farmMissionList .mission-row').filter(has_text='Thu hoạch 12 lượt trong mùa')
    expect(mission).to_contain_text('Mùa Đông')
    mission.locator('button').click()
    expect(mission.locator('button')).to_be_disabled()
    page.locator('#drawerClose').click()
    shared['feature'](page, 'settingsPanel')
    page.locator('#livingToggle').click()
    expect(page.locator('#livingToggle')).to_have_attribute('aria-pressed', 'true')
    assert page.evaluate('!livingFrame')
    page.locator('#drawerClose').click()
    page.wait_for_function('livingVisible && livingFrame>0')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function('!livingFrame')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function('livingFrame>0')
    page.locator('#landscapeButton').click()
    expect(page.locator('#landscapeButton')).to_have_attribute('aria-pressed', 'true')
    expect(clock).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.locator('#landscapeButton').click()
    expect(page.locator('#landscapeButton')).to_have_attribute('aria-pressed', 'false')
    saved_time = page.evaluate('gameTime')
    saved = page.evaluate('localStorage.getItem(key)')
    page.add_init_script(f'Date.now=()=>{saved_time}')
    page.reload()
    expect(clock).to_have_attribute('data-precip', 'snow')
    assert page.evaluate('JSON.stringify(state)') == saved
    assert not errors, errors
    print('PASS transitions, rain, crops, rewards, save, motion and fullscreen', page.viewport_size)


def main():
    server = shared['previous']['GameServer'](('127.0.0.1', 0), shared['previous']['StaticFiles'])
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/chromium')
            for width, height in ((1366, 768), (390, 844), (844, 390)):
                page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=width < 900, has_touch=width < 900)
                check_environment(page, url)
                page.close()
            page = browser.new_page()
            assert page.goto(url+'happy-chill-garden-v12120.html').ok
            expect(page.locator('#boot')).to_be_hidden()
            assert '1.21.20' in page.title()
            assert page.evaluate("performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
    finally:
        server.shutdown()


if __name__ == '__main__':
    main()
