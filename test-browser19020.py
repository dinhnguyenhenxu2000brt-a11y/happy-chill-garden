"""Responsive and gameplay smoke checks. Requires Playwright with Chromium."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class GameServer(ThreadingHTTPServer):
    request_queue_size = 128


class StaticFiles(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=Path(__file__).resolve().parent, **kwargs)

    def log_message(self, *_):
        pass


DIMENSIONS = (
    (320, 568), (390, 844), (430, 932), (844, 390), (932, 430),
    (768, 1024), (1024, 768), (1366, 768), (1920, 1080),
)
NAV_IDS = {
    "farm": "farmArea", "map": "mapPanel", "village": "villagePanel",
    "character": "characterPanel", "home": "homePanel",
}


def open_feature(page, key):
    drawer = page.locator("#featureDrawer")
    if drawer.is_visible():
        page.keyboard.press("Escape")
        expect(drawer).to_be_hidden()
    direct = page.locator(f'#farmActions [data-feature="{key}"]')
    if direct.count():
        direct.click()
    else:
        page.locator('#farmActions [data-feature="menu"]').click()
        button = page.locator(f'#featureMenu [data-feature="{key}"]')
        if not button.is_visible():
            button.locator("xpath=ancestor::details/summary").click()
        button.click()
    expect(page.locator(f"#{key}")).to_be_visible()


def prepare_capture(page):
    page.evaluate("""() => {
      let noon;
      for(let day=400;day<1200;day++){
        const candidate=day*WORLD_DAY+WORLD_DAY/2+1000;
        const w=worldAt(candidate);
        if(w.season===0&&w.hour===12&&w.weather===0){noon=candidate;break;}
      }
      Date.now=()=>noon;
      const crops=['lettuce','corn','tomato','sunflower','tomato','strawberry','eggplant',
        'corn','apple','rose','carrot','lettuce','tomato','pumpkin','sunflower','lavender',
        'eggplant','watermelon','strawberry','orchid','rose','carrot','pumpkin','succulent','lettuce'];
      state.xp=4900;state.coins=150000000;
      crops.forEach((key,i)=>{
        act(state,i,'plant',key,noon);
        state.tiles[i].start=noon-CROPS[key].seconds*1000;
      });
      update(false);
    }""")
    page.evaluate("() => new Promise(requestAnimationFrame)")


def check_layout(browser, boot, url, screenshots):
    for width, height in DIMENSIONS:
        page = browser.new_page(viewport={"width": width, "height": height},
                                is_mobile=width < 950, has_touch=width < 950)
        boot(page, url)
        sizes = page.evaluate("""() => {
          const rect=id=>$(id).getBoundingClientRect();
          return [document.documentElement.scrollWidth,document.documentElement.scrollHeight,
            rect('farm').height,rect('farmActions').bottom,rect('toolRail').bottom,
            rect('areaNav').bottom,rect('farm').width];
        }""")
        assert sizes[0] <= width and sizes[1] <= height + 1, (width, height, sizes)
        assert min(sizes[2], sizes[6]) >= 135, (width, height, sizes)
        assert max(sizes[3:6]) <= height + 1, (width, height, sizes)
        assert all(button.bounding_box()["height"] >= 44 for button in page.locator("#areaNav button").all())
        if screenshots and width in (390, 844, 1366):
            prepare_capture(page)
            page.screenshot(path=screenshots / f"unified-19020-{width}.png")
        print(f"PASS {width}×{height}, canvas {sizes[6]:.0f}×{sizes[2]:.0f}")
        page.close()


def check_desktop(browser, boot, url):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    boot(page, url)
    page.locator("#seedQuery").fill("ca rot")
    expect(page.locator('[data-seed="carrot"]')).to_be_visible()
    assert page.locator('#seeds [data-seed="tomato"]').count() == 0
    page.locator("#seedRail .catalog-filters summary").click()
    page.locator("#seedQuery").fill("ca chua")
    page.locator("#cropCategory").select_option("vegetable")
    page.locator("#seedRarity").select_option("common")
    page.locator("#seedSoil").select_option("loam")
    page.locator("#seedSeason").select_option("1")
    expect(page.locator('[data-seed="tomato"]')).to_be_visible()
    assert page.locator('#seeds [data-rarity]:not([data-rarity="common"])').count() == 0
    page.locator("#seedOwned").select_option("owned")
    expect(page.locator("#seeds button")).to_have_count(0)
    page.evaluate("state.supplies={...state.supplies,tomato:5};update(false)")
    expect(page.locator('[data-seed="tomato"] small')).to_contain_text("5")
    predicate = "window.sameSeed === document.querySelector('[data-seed=tomato]')"
    page.evaluate("window.sameSeed=document.querySelector('[data-seed=tomato]');state.coins++;update(false)")
    assert page.evaluate(predicate)
    page.locator("#farm").press("ArrowDown")
    expect(page.locator("#plotInfo")).to_contain_text("Đất thịt")
    page.locator("#fitPlot").check()
    expect(page.locator('[data-seed="tomato"]')).to_be_visible()
    page.locator("#seedSoil").select_option("sandy")
    expect(page.locator("#seeds button")).to_have_count(0)
    page.locator("#seedQuery").fill("")
    for id in ("cropCategory", "seedRarity", "seedSoil", "seedSeason", "seedOwned"):
        page.locator("#" + id).select_option("all")
    page.locator("#fitPlot").uncheck()
    page.locator("#seedSort").select_option("name")
    page.locator("#seedRail .catalog-filters summary").click()
    expect(page.locator("#seeds button")).to_have_count(24)
    page.locator("#seedMore").click()
    expect(page.locator("#seeds button")).to_have_count(48)
    page.locator("#seedPanel").evaluate("(el)=>el.scrollTop=0")
    page.locator("#seeds button").first.hover()
    camera = page.evaluate("renderer.zoom")
    page.mouse.wheel(0, 450)
    page.wait_for_function("$('seedPanel').scrollTop>0")
    assert page.evaluate("renderer.zoom") == camera
    page.locator("#farm").hover()
    page.mouse.wheel(0, -220)
    page.wait_for_function("renderer.zoom>1")
    box = page.locator("#farm").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    old_x = page.evaluate("renderer.ox")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 45, y, steps=6)
    page.mouse.up()
    assert page.evaluate("renderer.ox") != old_x
    saved = page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]")
    for area, panel in NAV_IDS.items():
        page.locator(f'[data-area="{area}"]').click()
        expect(page.locator(f"#{panel}")).to_be_visible()
        for other in NAV_IDS.values():
            if other != panel:
                expect(page.locator(f"#{other}")).to_be_hidden()
    page.locator('[data-area="farm"]').click()
    assert page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]") == saved
    page.locator("#toolsToggle").click()
    expect(page.locator("#tools")).to_be_hidden()
    page.locator("#toolsToggle").click()
    page.locator("#seedClose").click()
    expect(page.locator("#seedRail")).to_be_hidden()
    page.locator("#seedToggle").click()
    expect(page.locator("#seedRail")).to_be_visible()
    print("PASS desktop search, combined filters, sorting, pagination, scroll isolation, mouse and navigation")
    page.close()


def check_mobile(browser, boot, url):
    context = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page = context.new_page()
    boot(page, url)
    page.locator("#seedToggle").tap()
    expect(page.locator("#seedRail")).to_be_visible()
    page.touchscreen.tap(20, 70)
    expect(page.locator("#seedRail")).to_be_hidden()
    page.locator("#seedToggle").tap()
    page.locator("#seedQuery").fill("ca rot")
    page.locator('[data-seed="carrot"]').tap()
    expect(page.locator("#seedRail")).to_be_hidden()

    page.evaluate("""() => {
      let n=Date.now();while(worldAt(n).weather===2)n+=WEATHER_SLOT;
      Date.now=()=>n;
      state.supplies={...state.supplies,fertilizer:1};
      update();
    }""")
    x, y = page.evaluate("""() => {
      const r=$('farm').getBoundingClientRect(),h=renderer.hits.find(h=>h.index===0);
      return [r.left+(h.a-90)*r.width/760,r.top+(h.b-85)*r.height/460];
    }""")
    page.touchscreen.tap(x, y)
    page.wait_for_function("state.tiles[0]?.kind==='carrot'")
    page.wait_for_function("performance.now()-lastTapTime>=360")
    page.touchscreen.tap(x, y)
    page.wait_for_function("state.tiles[0].watered")
    page.locator('[data-tool="fertilize"]').tap()
    page.wait_for_function("performance.now()-lastTapTime>=360")
    page.touchscreen.tap(x, y)
    page.wait_for_function("state.tiles[0].fertilized")
    page.locator('[data-tool="harvest"]').tap()
    page.evaluate("state.tiles[0].start-=200000;update()")
    page.wait_for_function("performance.now()-lastTapTime>=360")
    page.touchscreen.tap(x, y)
    page.wait_for_function("state.inventory.carrot>0")
    count = page.evaluate("state.inventory.carrot")
    expect(page.locator("#plotInfo")).to_contain_text("Ô 1")
    page.locator("#mapMode").tap()
    box = page.locator("#farm").bounding_box()
    x, y = box["x"]+box["width"]/2, box["y"]+box["height"]/2
    cdp = context.new_cdp_session(page)

    def touch(kind, positions):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
            {"id": i, "x": px, "y": py} for i, (px, py) in enumerate(positions)
        ]})

    touch("touchStart", [(x-25, y), (x+25, y)])
    touch("touchMove", [(x-57, y), (x+57, y)])
    touch("touchEnd", [])
    assert page.evaluate("renderer.zoom") > 1
    offset = page.evaluate("renderer.ox")
    touch("touchStart", [(x, y)])
    touch("touchMove", [(x+29, y)])
    touch("touchEnd", [])
    assert page.evaluate("renderer.ox") != offset
    before = page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]")
    for width, height in ((844, 390), (932, 430), (390, 844)):
        page.set_viewport_size({"width": width, "height": height})
        expect(page.locator("#farm")).to_be_visible()
        assert page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,renderer.selected,JSON.stringify(state)]") == before
        expect(page.locator("#mapMode")).to_be_visible()
    page.reload()
    page.wait_for_function("FarmArt.ready && renderer.groundReady")
    assert page.evaluate("state.inventory.carrot") == count
    open_feature(page, "warehouse")
    expect(page.locator('[data-crop="carrot"] button')).to_be_visible()
    page.locator('#stockTabs [data-stock="unowned"]').tap()
    expect(page.locator("#warehouseList button:visible")).to_have_count(0)
    page.locator('#stockTabs [data-stock="locked"]').tap()
    expect(page.locator("#warehouseList button:visible")).to_have_count(0)
    page.locator('#stockTabs [data-stock="owned"]').tap()
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.locator("#sell").tap()
    assert page.evaluate("state.inventory.carrot") == count
    page.locator("#stockQuery").fill("ca rot")
    page.locator('[data-crop="carrot"] button').tap()
    assert page.evaluate("state.inventory.carrot") == 0
    expect(page.locator("#warehouseNotice")).not_to_be_empty()
    page.locator("#warehouseMenu").tap()
    expect(page.locator("#featureMenu")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#featureDrawer")).to_be_hidden()
    page.locator('#farmActions [data-feature="menu"]').tap()
    page.touchscreen.tap(5, 5)
    expect(page.locator("#featureDrawer")).to_be_hidden()
    open_feature(page, "shop")
    expect(page.locator("#shopList .shop-row").first).to_be_visible()
    if page.locator("#shopQuick").count():
        page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#shopList .shop-row").first.locator("button").tap()
    expect(page.locator("#shopStatus")).not_to_be_empty()
    open_feature(page, "productionPanel")
    expect(page.locator("#machineList")).not_to_be_empty()
    open_feature(page, "collection")
    expect(page.locator("#collectionList")).not_to_be_empty()
    page.locator("#drawerClose").tap()
    expect(page.locator("#featureDrawer")).to_be_hidden()
    page.locator('[data-area="character"]').tap()
    expect(page.locator("#characterArt svg").first).to_be_visible()
    page.locator('[data-area="home"]').tap()
    expect(page.locator("#homeTierTrack svg")).to_have_count(5)
    print("PASS mobile farming, save/reload, rotation, pinch/drag, drawer, warehouse, sale, shop, production, collection and personalization")
    context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url")
    parser.add_argument("--chrome")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    server = None
    if args.url:
        url = args.url.rstrip("/") + "/"
    else:
        server = GameServer(("127.0.0.1", 0), StaticFiles)
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chrome)
            errors = []

            def boot(page, url):
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda response: errors.append(response.url)
                        if response.status >= 400 else None)
                page.on("requestfailed", lambda request: errors.append(f"{request.url}: {request.failure}"))
                assert page.goto(url).status == 200
                expect(page.locator("#boot")).to_be_hidden()
                assert "1.9.20" in page.title()
                page.wait_for_function("FarmArt.ready && renderer.groundReady")

            check_layout(browser, boot, url, args.screenshots)
            check_desktop(browser, boot, url)
            check_mobile(browser, boot, url)
            standalone = browser.new_page()
            boot(standalone, url + "happy-chill-garden-v19020.html")
            assert standalone.evaluate(r"""performance.getEntriesByType('resource')
              .every(e=>!/\.(js|css|webp)$/.test(e.name))""")
            assert not errors, errors
            print("PASS standalone, no browser or resource errors")
    finally:
        if server:
            server.shutdown()


if __name__ == "__main__":
    main()
