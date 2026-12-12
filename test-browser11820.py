"""Exercise the existing valley flows plus the 1.18 UI on three viewports."""
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

base=run_path(str(Path(__file__).with_name('test-browser11720.py')))
shared=base['shared']


def check_valley(page,url):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    assert page.goto(url).ok
    expect(page.locator('#boot')).to_be_hidden()
    page.evaluate("""()=>{
      state.xp=400;update();FeatureUnlock.clear();
      state.xp=500;update();FeatureUnlock.clear();
    }""")
    expect(page.locator('#restorationNotice')).to_contain_text('mở thêm')
    page.evaluate("""()=>{
      state.xp=1200;state.coins=7000000;state.inventory.carrot=8;
      explore(state,'village');explore(state,'highland');
      for(let i=0;i<3;i++)buyField(state);
      HomeCore.upgrade(state);HomeCore.buy(state,'bed');
      update();FeatureUnlock.clear();
    }""")
    shared['feature'](page,'fieldOverview')
    expect(page.locator('#fieldOverviewList button')).to_have_count(4)
    expect(page.locator('#fieldOverviewList button').last).to_contain_text('24 đất chết')
    page.locator('#fieldOverviewList button').last.click()
    assert page.evaluate('field===3&&state.tiles.length===120')

    shared['feature'](page,'shop')
    page.locator('#shopFilters').locator('xpath=..').locator('summary').click()
    page.select_option('#shopPrice','50000')
    page.locator('#shopQuery').fill('ca rot')
    carrot=page.locator('#shopList [data-key=carrot] button')
    expect(carrot).to_be_enabled()
    page.locator('#shopQuick [data-qty="5"]').click()
    expect(carrot).to_contain_text('50.000')
    page.once('dialog',lambda dialog:dialog.accept())
    carrot.click()
    assert page.evaluate("stock(state,'carrot')===5&&state.farmProgress.total.seedCost===50000")
    page.locator('#shop [data-feature=warehouse]').click()
    page.locator('#warehouse .catalog-filters summary').click()
    page.select_option('#stockType','home')
    page.locator('#stockQuery').fill('giuong go')
    expect(page.locator('#warehouseList')).to_contain_text('Giường gỗ')
    expect(page.locator('#warehouseList button')).to_have_count(0)
    page.select_option('#stockType','wear')
    page.locator('#stockQuery').fill('ao nong dan')
    expect(page.locator('#warehouseList')).to_contain_text('Áo nông dân')
    page.select_option('#stockType','crop')
    page.locator('#stockQuery').fill('ca rot')
    page.locator('#stockMinQty').fill('9')
    expect(page.locator('#warehouseList [data-crop=carrot]')).to_have_count(0)
    page.locator('#stockMinQty').fill('8')
    page.locator('#warehouseList [data-crop=carrot] button').click()
    page.locator('#saleQty').fill('2')
    page.locator('#saleOne').click()
    assert page.evaluate("state.inventory.carrot===6&&stock(state,'carrot')===5&&state.farmProgress.total.revenue===48000")
    page.locator('#drawerClose').click()

    shared['zone'](page,'map').click()
    canvas=page.locator('#worldAtlas')
    box=canvas.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    if page.viewport_size['width']<900:
        touch=page.context.new_cdp_session(page)
        try:
            for cmd,radius in [('touchStart',20),('touchMove',40),('touchEnd',0)]:
                pts=[{'x':x-radius,'y':y,'id':0},{'x':x+radius,'y':y,'id':1}] if radius else []
                touch.send('Input.dispatchTouchEvent',{'type':cmd,'touchPoints':pts})
        finally:
            touch.detach()
        expect(page.locator('#atlasZoomReset')).to_have_text('200%')
    else:
        page.locator('#atlasZoomIn').click()
        before=page.locator('#atlasSurface').evaluate('el=>el.style.transform')
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+30,y+20,steps=3)
        page.mouse.up()
        assert page.locator('#atlasSurface').evaluate('el=>el.style.transform') != before
    page.locator('#atlasZoomReset').click()
    page.locator('#atlasZoomIn').click()
    expect(page.locator('#atlasZoomReset')).to_have_text('125%')
    page.evaluate("visitRegion('highland')")
    expect(page.locator('#regionFacts')).to_contain_text('Cao nguyên Gió')
    shared['zone'](page,'farm').click()
    shared['zone'](page,'map').click()
    expect(page.locator('#atlasZoomReset')).to_have_text('125%')
    expect(page.locator('#regionFacts')).to_contain_text('Cao nguyên Gió')
    assert page.evaluate("field===3")

    page.evaluate("ExperienceUI.switchArea('village')")
    page.locator('#npcList button').first.click()
    expect(page.locator('#npcDialogue')).to_contain_text('Trưởng làng')
    expect(page.locator('#npcDialogue')).to_contain_text('Nhiệm vụ cấp')
    assert page.evaluate("""()=>{
      const coins=state.coins;
      return villageDeliver(state,'quest','welcome')&&!villageDeliver(state,'quest','welcome')&&
       state.coins===coins+VILLAGE_QUESTS[0].reward;
    }""")
    page.evaluate("""()=>{
      const now=Date.now(),day=worldAt(now).day;
      const fair=(day+4-day%4)*WORLD_DAY;
      Date.now=()=>fair;
      $('tradePlusPanel').open=true;
      syncTradePlus();
    }""")
    expect(page.locator('#tradeRank')).to_contain_text('Phút',ignore_case=True)
    shared['feature'](page,'productionPanel')
    page.evaluate("buyMachine(state,'kitchen');update()")
    recipe=page.locator('#recipe-juice')
    expect(recipe).to_be_enabled()
    recipe.click()
    assert page.evaluate("state.inventory.carrot===0&&state.production.jobs.kitchen.product==='juice'")
    saved=page.evaluate('JSON.stringify(state)')
    page.reload()
    expect(page.locator('#boot')).to_be_hidden()
    assert page.evaluate('JSON.stringify(state)')==saved
    assert not errors,errors
    print('PASS farm overview, shop, inventory, trade, atlas, production and full save reload',flush=True)


if __name__=='__main__':
    base['main']('1.18.20','happy-chill-garden-v11820.html',check_valley)
