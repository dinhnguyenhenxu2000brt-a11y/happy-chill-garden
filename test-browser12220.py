"""Rendering, hit areas and responsive controls for Visual Evolution."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).parent
shared = run_path(str(root/'test-browser11020.py'))
enter_home = run_path(str(root/'test-browser11920.py'))['enter_home']


def check_visuals(page, url):
    page.set_default_timeout(9000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.wait_for_function('FarmArt.ready && renderer.groundReady')
    page.evaluate("""() => {
      state.xp=4900; state.coins=100000000;
      state.guide={step:'done'};
      state.exploration={...state.exploration,highland:true};
      for(let i=0;i<3;i++)if(!buyField(state))throw Error('Missing field');
      for(const i of [0,4])act(state,i,'plant','carrot',Date.now()-20000);
      HomeCore.upgrade(state);
      update();FeatureUnlock.clear();
    }""")
    held_save = page.evaluate('JSON.stringify(state)')
    expect(page.locator('#fieldLabel')).to_contain_text('120 ô')
    ids = set()
    for field in range(4):
        expect(page.locator('#fieldLabel')).to_contain_text(f'Ruộng {field + 1} / 4')
        for index in range(30):
            shared['plot_point'](page, index)
            ids.add(page.evaluate('i=>plotId(field*30+i)', index))
        if field < 3:
            page.locator('#nextField').click()
    assert len(ids) == 120
    assert page.evaluate('JSON.stringify(state)') == held_save
    page.evaluate('changeField(0)')
    assert page.evaluate("""() => {
      const local={...state,tiles:state.tiles.slice(0,30),deadPlots:state.tiles.slice(0,30).map((_,i)=>restorationQuote(state,i)),
        soilColors:state.tiles.slice(0,30).map((_,i)=>soilAt(state,i).soil)};
      const captured=[];
      const drawResident=FarmArt.resident,drawCrop=renderer.cropSprite;
      FarmArt.resident=(...args)=>{captured.push('resident');return drawResident(...args);};
      renderer.cropSprite=function(...args){captured.push('crop');return drawCrop.apply(this,args);};
      const time=1604*WORLD_DAY+5*WEATHER_SLOT+25000;
      try{renderer.draw(local,time);}finally{FarmArt.resident=drawResident;renderer.cropSprite=drawCrop;}
      if(captured.join(',')!=='crop,resident,crop')throw Error('Painter order '+captured);
      const ground=renderer.ground, ctx=renderer.ctx;
      const buffer=document.createElement('canvas');
      buffer.width=232;buffer.height=56;
      const sample=buffer.getContext('2d');
      FarmArt.deadSoil(sample,56,28,true);FarmArt.deadSoil(sample,172,28,false);
      const gold=sample.getImageData(82,28,1,1).data,gray=sample.getImageData(198,28,1,1).data;
      if(!(gold[0]>gray[0]+50&&gold[1]>gray[1]+30))throw Error('Unreadable soil eligibility');
      let rebuilds=0;
      const build=renderer.buildGround;
      renderer.buildGround=function(){rebuilds++;return build.call(this);};
      try{
        for(let i=0;i<30;i++)renderer.draw(local,time+i*100);
        if(rebuilds||renderer.ground!==ground||renderer.ctx!==ctx)throw Error('Redundant terrain work');
      }finally{renderer.buildGround=build;}
      for(let season=0;season<4;season++){
        let snowOrRain=(1600+season*4)*WORLD_DAY;
        while(worldAt(snowOrRain).weather!==2)snowOrRain+=WEATHER_SLOT;
        renderer.draw(local,snowOrRain+25000);
        if(renderer.groundSeason!==season)throw Error('Wrong palette');
      }
      return true;
    }""")
    assert page.evaluate('JSON.stringify(state)') == held_save
    if page.viewport_size['width'] < 900:
        page.touchscreen.tap(*shared['plot_point'](page, 6))
    else:
        page.mouse.click(*shared['plot_point'](page, 6))
    expect(page.locator('#plotName')).to_contain_text('Đất chết')
    assert page.evaluate('JSON.stringify(state)') == held_save
    page.evaluate('PlotDetails.close()')

    fullscreen = page.locator('#landscapeButton')
    brand_logo = page.get_by_text('Veyracosm Social Media', exact=True)
    expect(brand_logo).to_be_visible()
    assert brand_logo.evaluate("""el=>['131, 230, 255','193, 164, 255','255, 182, 236']
      .every(rgb=>getComputedStyle(el).backgroundImage.includes(rgb))""")
    fullscreen.click()
    expect(fullscreen).to_have_attribute('aria-pressed','true')
    expect(brand_logo).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    fullscreen.click()
    expect(fullscreen).to_have_attribute('aria-pressed','false')
    enter_home(page)
    expect(page.locator('#homeExterior svg')).to_be_visible()
    expect(page.locator('#homeAvatar svg')).to_be_visible()
    page.locator('#homeAvatar button').click()
    expect(page.locator('#characterArt svg')).to_be_visible()
    page.locator('#characterReturn').click()
    expect(page.locator('#farmArea')).to_be_visible()
    assert page.evaluate('JSON.stringify(state)') == held_save
    assert not errors, errors
    print('PASS visual depth, soils, cached terrain, 120 hits, four seasons, house, avatar and fullscreen',page.viewport_size)


def main():
    server = shared['previous']['GameServer'](('127.0.0.1',0),shared['previous']['StaticFiles'])
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/chromium')
            for w,h in ((1366,768),(390,844),(844,390)):
                page=browser.new_page(viewport={'width':w,'height':h},is_mobile=w<900,has_touch=w<900)
                check_visuals(page,url)
                page.close()
            page=browser.new_page()
            assert page.goto(url+'happy-chill-garden-v12220.html').ok
            expect(page.locator('#boot')).to_be_hidden()
            assert '1.22.20' in page.title()
            page.wait_for_function('FarmArt.ready && renderer.groundReady')
            assert page.evaluate("performance.getEntriesByType('resource').every(e=>e.name.startsWith('data:'))")
    finally:
        server.shutdown()


if __name__=='__main__':
    main()
