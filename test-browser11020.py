"""Chrome desktop, touch, unlock and batch coverage for the 1.10 release."""
import argparse
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


previous = run_path(str(Path(__file__).with_name("test-browser19020.py")))
DIMENSIONS = previous["DIMENSIONS"]


def plot_point(page, index):
    return page.evaluate("""i=>{
      const r=renderer.viewRect?renderer.viewRect():$('farm').getBoundingClientRect(),h=renderer.hits.find(hit=>hit.index===i);
      const x=r.left+((h.a-90)*renderer.zoom+renderer.ox)*r.width/760;
      const y=r.top+((h.b-85)*renderer.zoom+renderer.oy)*r.height/460;
      if(document.elementFromPoint(x,y)!==$('farm')||renderer.hit({clientX:x,clientY:y})!==i)
        throw Error('Plot '+i+' not reachable at '+x+','+y);
      return [x,y];
    }""", index)


def dismiss(page):
    if page.locator("#unlockToast").is_visible():
        page.locator("#unlockDismiss").click()


def level(page, n):
    page.evaluate("n=>{state.xp=(n-1)*100;update()}", n)


def zone(page, id):
    return page.locator(f'#areaNav [data-area="{id}"]')


def dock(page, id):
    return page.locator(f'#farmActions [data-feature="{id}"]')


def feature(page, id):
    drawer = page.locator("#featureDrawer")
    if drawer.is_visible():
        page.keyboard.press("Escape")
        expect(drawer).to_be_hidden()
    link = dock(page, id)
    if link.count() and link.is_visible():
        link.click()
    else:
        dock(page, "warehouse").click()
        page.locator("#warehouseMenu").click()
        link = page.locator(f'#featureMenu [data-feature="{id}"]')
        if not link.is_visible():
            link.locator("xpath=ancestor::details/summary").click()
        link.click()
    expect(page.locator("#" + id)).to_be_visible()


def check_layout(browser, boot, url, directory):
    for width, height in DIMENSIONS:
        mobile = width < 950
        page = browser.new_page(viewport={"width": width, "height": height},
                                is_mobile=mobile, has_touch=mobile)
        boot(page, url)
        for stage in (1, 50):
            if stage == 50:
                level(page, stage)
                page.evaluate("state.exploration={village:true};update(false)")
                dismiss(page)
            limits = page.evaluate("""()=>{
              const canvas=$('farm').getBoundingClientRect();
              const dock=$('farmActions').getBoundingClientRect();
              const nav=$('areaNav').getBoundingClientRect();
              return [document.documentElement.scrollWidth,document.documentElement.scrollHeight,
                canvas.height,dock.bottom,nav.bottom,dock.top,canvas.bottom];
            }""")
            assert limits[0] <= width and limits[1] <= height + 1, (width, height, stage, limits)
            assert limits[2] > (155 if height > 510 else 125)
            assert limits[3] <= height + 1 and limits[6] <= limits[5], limits
            for selector in ("#areaNav button:visible", "#farmActions button:visible"):
                for button in page.locator(selector).all():
                    box = button.bounding_box()
                    assert min(box["width"], box["height"]) >= 44, (width, height, stage, box)
        if directory and width in (390, 844, 1366):
            previous["prepare_capture"](page)
            page.screenshot(path=directory / f"progressive-11020-{width}.png")
        print(f"PASS {width}×{height} at levels 1 and 50")
        page.close()


def check_desktop(browser, boot, url):
    for dpr in (1, 2):
        page = browser.new_page(viewport={"width": 1366 if dpr == 1 else 1920, "height": 768 if dpr == 1 else 1080},
                                device_scale_factor=dpr)
        boot(page, url)
        page.evaluate("state.supplies={carrot:3};update(false)")
        for idx, zoom in zip((12, 11, 13), (1, 1.5, 2.25)):
            for _ in range(round((zoom-page.evaluate("renderer.zoom"))/.25)):
                page.locator("#zoomIn").click()
            page.locator("#mapMode").click()
            if zoom > 1:
                x,y=plot_point(page,idx)
                page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+18,y+12,steps=4);page.mouse.up()
            assert page.evaluate("state.tiles.filter(Boolean).length") == (12,11,13).index(idx)
            camera = page.evaluate("[renderer.zoom,renderer.ox,renderer.oy]")
            page.locator("#seedQuery").fill("ca rot")
            page.locator('[data-seed="carrot"]').click()
            if page.locator('#seedConfirm').is_visible():
                page.locator('#seedConfirm').click()
            expect(page.locator("#mapMode")).to_have_attribute("aria-pressed", "false")
            assert page.evaluate("[renderer.zoom,renderer.ox,renderer.oy]") == camera
            page.mouse.click(*plot_point(page, idx))
            assert page.evaluate("(i)=>state.tiles[i]?.kind", idx) == "carrot"
        assert page.evaluate("stock(state,'carrot')") == 0
        page.locator('[data-tool="plant"]').click()
        page.evaluate("state.coins=0;update(false)")
        page.mouse.click(*plot_point(page,12))
        page.wait_for_timeout(370)
        page.mouse.click(*plot_point(page,12))
        expect(page.locator("#message")).to_contain_text("Ô đất đã có cây")
        page.locator("#zoomReset").click()
        page.mouse.click(*plot_point(page,0))
        expect(page.locator("#message")).to_contain_text("Không đủ tiền")
        assert page.evaluate("state.tiles.filter(Boolean).length") == 3
        page.close()
    print("PASS left click at 100/150/225%, DPR 1/2, pan isolation, one seed per click and errors")


def check_progression(browser, boot, url):
    page = browser.new_page(viewport={"width":1366,"height":768})
    boot(page,url)
    for key in ("map","village","home"):
        expect(zone(page,key)).to_be_hidden()
    expect(dock(page,"achievements")).to_be_hidden()
    expect(page.locator("#batchPlantTool")).to_be_hidden()
    expect(page.locator("#unlockToast")).to_be_hidden()
    feature(page,"missions")
    expect(page.locator("#missionList button").first).to_be_disabled()
    page.keyboard.press("Escape")
    page.evaluate("state.xp=30;update()")
    expect(page.locator("#missionDot")).to_be_visible()
    feature(page,"missions")
    page.locator("#missionList button").first.click()
    expect(page.locator("#missionDot")).to_be_hidden()
    page.keyboard.press("Escape")
    level(page,2)
    expect(zone(page,"map")).to_be_visible()
    expect(zone(page,"village")).to_be_hidden()
    expect(page.locator("#unlockTitle")).to_contain_text("Bản đồ")
    page.locator("#unlockOpen").click()
    expect(page.locator("#mapPanel")).to_be_visible()
    page.locator('#worldAtlas [data-region="village"]').click()
    page.locator("#exploreRegion").click()
    expect(zone(page,"village")).to_be_visible()
    expect(page.locator("#unlockTitle")).to_contain_text("Làng & Chợ")
    dismiss(page)
    page.reload()
    expect(zone(page,"village")).to_be_visible()
    expect(page.locator("#unlockToast")).to_be_hidden()
    for n, key, el in ((3,"irrigation","facility-irrigation"),(4,"greenhouse","facility-greenhouse"),
                       (5,"batchPlant","batchPlantTool"),(8,"techPanel",None),
                       (10,"home",None),(10,"infraPanel",None),(12,"waterTank",None),(15,"botanicalPanel",None)):
        level(page,n)
        assert page.evaluate("key=>FeatureUnlock.available(key,state)",key)
        if el=="batchPlantTool":
            expect(page.locator("#"+el)).to_be_visible()
        dismiss(page)
    dock(page,"@home").click()
    expect(page.locator("#homePanel")).to_be_visible()
    expect(zone(page,"home")).to_have_attribute("aria-current","page")
    zone(page,"farm").click()
    zone(page,"home").click()
    expect(page.locator("#homeTierTrack svg")).to_have_count(5)
    page.evaluate("""()=>{
      const old=fresh();old.xp=200;
      old.home={version:1,level:2,theme:'wood',stock:{bed:1},inside:['bed',...Array(8).fill(null)],yard:Array(9).fill(null)};
      old.tiles[0]={kind:'carrot',start:Date.now(),watered:false};
      localStorage.setItem(key,JSON.stringify(old));
    }""")
    page.reload()
    expect(page.locator("#unlockToast")).to_be_hidden()
    expect(zone(page,"home")).to_be_visible()
    zone(page,"home").click()
    assert page.evaluate("[HomeCore.get(state).level,HomeCore.get(state).inside[0],state.tiles[0].kind]") == [2,"bed","carrot"]
    print("PASS progressive and grouped notifications, reward dots, shared Home, reload and legacy assets")
    page.close()


def check_batch_and_touch(browser, boot, url, width, height):
    context=browser.new_context(viewport={"width":width,"height":height},is_mobile=True,has_touch=True)
    page=context.new_page()
    boot(page,url)
    if page.locator("#seedRail").is_hidden():
        page.locator("#seedToggle").tap()
    page.locator("#seedQuery").fill("ca rot")
    page.locator('[data-seed="carrot"]').tap()
    if page.locator('#seedConfirm').is_visible():
        page.locator('#seedConfirm').tap()
    page.evaluate("""()=>{
      let time=Date.now();while(worldAt(time).weather===2)time+=WEATHER_SLOT;
      Date.now=()=>time;state.supplies={fertilizer:1};update(false);
    }""")
    page.touchscreen.tap(*plot_point(page,12))
    assert page.evaluate("state.tiles[12]?.kind")=="carrot"
    page.locator('[data-tool="water"]').tap()
    page.wait_for_function("performance.now()-lastTapTime>=360")
    page.touchscreen.tap(*plot_point(page,12))
    assert page.evaluate("state.tiles[12].watered")
    page.locator('[data-tool="fertilize"]').tap()
    page.wait_for_function("performance.now()-lastTapTime>=360")
    page.touchscreen.tap(*plot_point(page,12))
    assert page.evaluate("state.tiles[12].fertilized")
    before=page.evaluate("JSON.stringify(state)")
    page.locator("#mapMode").tap()
    cdp=context.new_cdp_session(page)
    x,y=plot_point(page,12)

    def touch(kind,points):
        cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[
            {"id":i,"x":px,"y":py} for i,(px,py) in enumerate(points)
        ]})

    touch("touchStart",[(x-24,y),(x+24,y)])
    touch("touchMove",[(x-53,y),(x+53,y)])
    touch("touchEnd",[])
    assert page.evaluate("renderer.zoom")>1
    offset=page.evaluate("renderer.ox")
    touch("touchStart",[(x,y)])
    touch("touchMove",[(x+25,y)])
    touch("touchEnd",[])
    assert page.evaluate("renderer.ox")!=offset
    assert page.evaluate("JSON.stringify(state)")==before
    page.locator("#zoomReset").tap()
    level(page,5);dismiss(page)
    if page.locator("#batchPlantTool").is_visible():
        page.locator("#batchPlantTool").tap()
    else:
        feature(page, "batchPanel")
        page.locator("#startBatchPlant").tap()
    page.locator("#batchQuick summary").tap()
    page.locator('#batchQuick [data-count="5"]').tap()
    expect(page.locator("#batchIssue")).to_contain_text("Giới hạn 3")
    expect(page.locator("#batchSow")).to_be_disabled()
    page.locator("#batchQuick summary").tap()
    page.locator('#batchQuick [data-count="0"]').tap()
    page.touchscreen.tap(*plot_point(page,12))
    expect(page.locator("#message")).to_contain_text("đã có cây")
    for i in (11,13,11,17):
        page.touchscreen.tap(*plot_point(page,i))
    expect(page.locator("#batchCosts")).to_contain_text("2/2")
    before=page.evaluate("JSON.stringify(state)")
    page.once("dialog",lambda d:d.dismiss())
    page.locator("#batchSow").tap()
    assert page.evaluate("JSON.stringify(state)")==before
    page.once("dialog",lambda d:d.accept())
    page.locator("#batchSow").tap()
    assert page.evaluate("state.tiles.filter(Boolean).length")==3
    expect(page.locator("#batchSow")).to_be_disabled()
    page.evaluate("state.xp=4900;state.coins=90000000;for(let t=0;t<3;t++)upgradeTech(state);state.tiles.fill(null);update()")
    dismiss(page)
    page.locator("#batchQuick summary").tap()
    page.locator('#batchQuick [data-count="25"]').first.tap()
    expect(page.locator("#batchCosts")).to_contain_text("25/25")
    before=page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]")
    page.set_viewport_size({"width":height,"height":width})
    expect(page.locator("#batchSow")).to_be_visible()
    assert page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]")==before
    expect(page.locator("#batchCosts")).to_contain_text("25/25")
    page.once("dialog",lambda d:d.accept())
    page.locator("#batchSow").tap()
    assert page.evaluate("state.tiles.filter(Boolean).length")==25
    assert page.evaluate("state.technology.counts.plant")==25
    page.reload()
    assert page.evaluate("state.tiles.filter(Boolean).length")==25
    page.evaluate("state.tiles[0].start=Math.max(0,Date.now()-200000);update(false)")
    page.locator('[data-tool="harvest"]').tap()
    page.touchscreen.tap(*plot_point(page,0))
    count=page.evaluate("state.inventory.carrot")
    assert count>0
    feature(page,"warehouse")
    page.locator("#stockQuery").fill("ca rot")
    coins=page.evaluate("state.coins")
    page.locator('[data-crop="carrot"] button').tap()
    if page.locator('#saleOne').is_visible():
        page.locator('#saleOne').tap()
    assert page.evaluate("state.inventory.carrot")==0
    assert page.evaluate("state.coins")-coins==count*page.evaluate("CROPS.carrot.price")
    page.locator("#warehouseMenu").tap()
    expect(page.locator("#featureMenu")).to_be_visible()
    page.keyboard.press("Escape")
    feature(page,"shop")
    expect(page.locator("#shopList .shop-row").first).to_be_visible()
    page.keyboard.press("Escape")
    feature(page,"achievements")
    expect(page.locator("#badge-level5")).to_be_enabled()
    page.locator("#badge-level5").tap()
    expect(page.locator("#badge-level5")).to_be_disabled()
    print(f"PASS touch {width}×{height}, pinch/drag, select/deselect, batch cap and 25 plots, rotate, save, shop and achievements")
    context.close()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--url")
    parser.add_argument("--chrome")
    parser.add_argument("--screenshots",type=Path)
    args=parser.parse_args()
    server=None
    if args.url:
        url=args.url.rstrip("/")+"/"
    else:
        server=previous["GameServer"](("127.0.0.1",0),previous["StaticFiles"])
        Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
    if args.screenshots:
        args.screenshots.mkdir(parents=True,exist_ok=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chrome)
            errors=[]

            def boot(page,address):
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.on("requestfailed",lambda request:errors.append(request.url+" "+str(request.failure)))
                page.on("response",lambda response:errors.append(response.url) if response.status>=400 else None)
                assert page.goto(address).status==200
                expect(page.locator("#boot")).to_be_hidden()
                assert "1.10.20" in page.title()
                page.wait_for_function("FarmArt.ready && renderer.groundReady")

            check_layout(browser,boot,url,args.screenshots)
            check_desktop(browser,boot,url)
            check_progression(browser,boot,url)
            for width,height in ((390,844),(844,390)):
                check_batch_and_touch(browser,boot,url,width,height)
            standalone=browser.new_page()
            boot(standalone,url+"happy-chill-garden-v11020.html")
            assert standalone.evaluate(r"performance.getEntriesByType('resource').every(e=>!/.(js|css|webp)$/.test(e.name))")
            assert not errors,errors
            print("PASS standalone, no JavaScript or resource errors")
    finally:
        if server:
            server.shutdown()


if __name__=="__main__":
    main()
