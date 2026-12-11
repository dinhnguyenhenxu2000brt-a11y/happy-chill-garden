"""The existing device matrix plus focused plot, feedback and multi-action tests."""
import argparse
import json
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


prior = run_path(str(Path(__file__).with_name("test-browser11020.py")))
point = prior["plot_point"]
feature = prior["feature"]


def check_core(browser, boot, url):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    boot(page, url)
    page.evaluate("""()=>{
      let n=Date.now();while(worldAt(n).weather===2)n+=WEATHER_SLOT;
      Date.now=()=>n;state.supplies={carrot:2,fertilizer:1};update(false);
    }""")
    page.keyboard.press("1")
    xy = point(page, 12)
    page.mouse.click(*xy)
    assert page.evaluate("state.tiles[12]?.kind")== "carrot"
    page.mouse.click(*xy)
    assert page.evaluate("stock(state,'carrot')") == 1
    page.keyboard.press("2")
    page.mouse.click(*xy)
    assert page.evaluate("state.tiles[12].watered")
    page.keyboard.press("3")
    page.mouse.click(*xy)
    assert page.evaluate("state.tiles[12].fertilized")
    page.keyboard.press("i")
    before = page.evaluate("JSON.stringify(state)")
    page.mouse.click(*xy)
    expect(page.locator("#plotCard")).to_be_visible()
    expect(page.locator("#plotName")).to_contain_text("Cà rốt")
    expect(page.locator("#plotSoil")).to_contain_text("Đất thịt")
    expect(page.locator("#plotCare")).to_contain_text("Đã tưới · Đã bón")
    expect(page.locator("#plotActions button:visible")).to_have_count(0)
    assert page.evaluate("JSON.stringify(state)") == before
    page.keyboard.press("Escape")
    expect(page.locator("#plotCard")).to_be_hidden()
    page.locator("#seedQuery").press("5")
    assert page.evaluate("tool") == "inspect"

    page.locator("#seedQuery").blur()
    page.evaluate("""()=>{
      state.xp=900;state.tiles.push(...Array(25).fill(null));
      act(state,37,'plant','apple');state.tiles[37].start=Date.now()-2000000;
      update();FeatureUnlock.clear();
    }""")
    expect(page.locator("#readyField")).to_have_attribute("aria-label", "Ruộng 2 có 1 ô chín")
    page.locator("#readyField").click()
    assert page.evaluate("field") == 1
    page.mouse.click(*point(page, 12))
    expect(page.locator("#plotGrowth")).to_contain_text("100%")
    expect(page.locator("#plotYield")).to_contain_text("3 lượt thu còn lại")
    page.locator('[data-plot-action="harvest"]').click()
    assert page.evaluate("state.inventory.apple") == 1
    expect(page.locator("#plotGrowth")).to_contain_text("tái sinh trưởng")
    expect(page.locator("#plotYield")).to_contain_text("2 lượt thu còn lại")
    expect(page.locator("#message")).to_contain_text("+10 XP")
    expect(page.locator('[data-plot-action="harvest"]')).to_be_hidden()
    page.keyboard.press("Escape")
    page.locator("#prevField").click()
    assert page.evaluate("state.tiles[12].fertilized && state.tiles[37].remaining===2")
    page.emulate_media(reduced_motion="reduce")
    page.keyboard.press("1")
    page.mouse.click(*point(page, 0))
    expect(page.locator(".farm-fx")).to_have_count(0)
    for _ in range(4):
        page.locator('[data-area="map"]').click()
        page.locator('[data-area="farm"]').click()
        feature(page, "warehouse")
        page.keyboard.press("Escape")
    expect(page.locator(".farm-fx")).to_have_count(0)
    assert page.evaluate("renderer.sprites.size<=96")
    saved=page.evaluate("JSON.stringify(state)")
    feature(page,"warehouse")
    page.locator("#warehouseMenu").click()
    settings=page.locator('#featureMenu [data-feature="settingsPanel"]')
    settings.locator("xpath=ancestor::details/summary").click()
    settings.click()
    old=json.loads(saved);old["coins"]+=23_000
    page.locator("#restoreFile").set_input_files({"name":"garden.json","mimeType":"application/json",
                                                 "buffer":json.dumps(old).encode()})
    page.once("dialog",lambda d:d.accept())
    page.locator("#restoreButton").click()
    expect(page.locator("#backupStatus")).to_contain_text("Đã khôi phục")
    assert page.evaluate("state.coins")==old["coins"]
    assert page.evaluate("JSON.parse(localStorage.getItem(key+'-before-restore')).coins")==json.loads(saved)["coins"]
    page.close()
    print("PASS immediate tool changes, plot details and quick actions, perennial regrowth, field shortcut, feedback and restore")


def check_batches(browser,boot,url):
    context=browser.new_context(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    page=context.new_page()
    boot(page,url)
    page.evaluate("""()=>{
      let n=Date.now();while(worldAt(n).weather===2)n+=WEATHER_SLOT;
      Date.now=()=>n;state.xp=4900;state.coins=90000000;state.supplies={fertilizer:25};
      for(let i=0;i<3;i++)upgradeTech(state);
      update();FeatureUnlock.clear();window.saves=0;const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key)saves++;return original.call(this,k,v);};
    }""")
    page.locator("#batchPlantTool").tap()
    before=page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,JSON.stringify(state)]")
    page.touchscreen.tap(*point(page,12))
    page.locator("#batchQuick summary").tap()
    page.locator('[data-axis="row"]').tap()
    assert page.evaluate("[...renderer.batchSelection]")==[10,11,12,13,14]
    page.locator("#batchQuick summary").tap()
    page.locator('[data-axis="col"]').tap()
    assert page.evaluate("[...renderer.batchSelection]")==[2,7,12,17,22]
    assert page.evaluate("[renderer.zoom,renderer.ox,renderer.oy,JSON.stringify(state)]")==before
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("[...renderer.batchSelection]")==[2,7,12,17,22]
    page.once("dialog",lambda d:d.accept())
    page.locator("#batchSow").tap()
    assert page.evaluate("state.tiles.filter(Boolean).length") == 5
    assert page.evaluate("saves")==1
    for action in ("water","fertilize","harvest","compost"):
        page.locator("#batchAction").select_option(action)
        if action=="harvest":
            page.locator("#batchQuick summary").tap()
            page.get_by_role("button",name="Tất cả hợp lệ").tap()
            expect(page.locator("#batchSow")).to_be_disabled()
            page.evaluate("state.tiles.filter(Boolean).forEach(t=>{t.start=Date.now()-100000;});update(false)")
        page.locator("#batchQuick summary").tap()
        page.get_by_role("button",name="Tất cả hợp lệ").tap()
        page.once("dialog",lambda d:d.accept())
        page.locator("#batchSow").tap()
    assert page.evaluate("saves")==5
    assert page.evaluate("state.inventory.carrot===5 && state.xp===4950 && state.supplies.fertilizer===20")
    assert page.evaluate("state.tiles.every(t=>!t) && state.coins>=0")
    print("PASS five batch actions, row/column, orientation, and exactly one save per confirmed command")
    context.close()


def check_small_details(browser,boot,url):
    page=browser.new_page(viewport={"width":320,"height":568},is_mobile=True,has_touch=True)
    boot(page,url)
    page.locator("#plotInspect").tap()
    page.touchscreen.tap(*point(page,12))
    map_box=page.locator("#farm").bounding_box()
    card=page.locator("#plotCard").bounding_box()
    assert card["y"]>=map_box["y"]+map_box["height"]
    assert card["y"]+card["height"]<=568 and card["width"]<=320
    expect(page.locator('[data-plot-action="plant"]')).to_be_visible()
    page.locator('[data-plot-action="plant"]').tap()
    assert page.evaluate("state.tiles[12]?.kind")=="carrot"
    page.close()
    print("PASS compact plot card and quick action below the map at 320×568")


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
        server=prior["previous"]["GameServer"](("127.0.0.1",0),prior["previous"]["StaticFiles"])
        Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
    if args.screenshots:
        args.screenshots.mkdir(parents=True,exist_ok=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chrome)
            errors=[]

            def boot(page, address):
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.on("requestfailed",lambda request:errors.append(request.url+" "+str(request.failure)))
                page.on("response",lambda response:errors.append(response.url) if response.status>=400 else None)
                assert page.goto(address).status==200
                expect(page.locator("#boot")).to_be_hidden()
                assert "1.11.20" in page.title()
                page.wait_for_function("FarmArt.ready && renderer.groundReady")

            prior["check_layout"](browser,boot,url,None)
            prior["check_desktop"](browser,boot,url)
            prior["check_progression"](browser,boot,url)
            for width,height in ((390,844),(844,390)):
                prior["check_batch_and_touch"](browser,boot,url,width,height)
            check_core(browser,boot,url)
            check_batches(browser,boot,url)
            check_small_details(browser,boot,url)
            page=browser.new_page()
            boot(page,url+"happy-chill-garden-v11120.html")
            assert page.evaluate(r"performance.getEntriesByType('resource').every(e=>!/.(js|css|webp)$/.test(e.name))")
            page.close()
            if args.screenshots:
                for width,height in ((1366,768),(390,844),(844,390)):
                    page=browser.new_page(viewport={"width":width,"height":height},is_mobile=width<950,has_touch=width<950)
                    boot(page,url)
                    prior["previous"]["prepare_capture"](page)
                    page.evaluate("state.exploration={village:true};update(false);FeatureUnlock.clear()")
                    page.locator("#plotInspect").click()
                    page.mouse.click(*point(page,12))
                    expect(page.locator("#plotCard")).to_be_visible()
                    page.screenshot(path=args.screenshots/f"core-11120-{width}.png")
                    page.close()
            assert not errors,errors
            print("PASS standalone and zero JavaScript/resource errors")
    finally:
        if server:
            server.shutdown()


if __name__=="__main__":
    main()
