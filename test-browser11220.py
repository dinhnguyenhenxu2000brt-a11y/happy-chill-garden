"""New-player flow and the existing farm regression on three viewports."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

core = run_path(str(Path(__file__).with_name("test-browser11120.py")))
prior = core["prior"]
sizes = ((1366, 768), (390, 844), (844, 390))


def walkthrough(page, url, boot):
    boot(page, url)
    guide = page.locator("#guideLesson")
    expect(guide).to_be_visible()
    page.locator("#guideStart").click()
    page.locator("#guidePause").click()
    page.reload()
    expect(guide).to_be_hidden()
    prior["feature"](page, "settingsPanel")
    page.locator("#guideSettings").click()
    expect(page.locator("#guideText")).to_contain_text("chọn một giống")
    if not page.locator("#seedRail").is_visible():
        page.locator("#seedToggle").click()
    page.locator('[data-seed="carrot"]').click()
    if page.locator('#seedConfirm').is_visible():
        page.locator('#seedConfirm').click()

    page.evaluate("""()=>{
      let now=Date.now();while(worldAt(now).weather===2)now+=WEATHER_SLOT;
      window.advanceFarm=ms=>now+=ms;
      Date.now=()=>now;
      state.supplies={fertilizer:1};
    }""")
    tap_plot = lambda: page.mouse.click(*core["point"](page, 12))
    tap_plot()
    expect(page.locator("#guideText")).to_contain_text("Tưới")
    page.locator('[data-tool="water"]').click()
    tap_plot()
    expect(page.locator("#guideText")).to_contain_text("Bón phân")
    page.locator('[data-tool="fertilize"]').click()
    tap_plot()
    expect(page.locator("#guideText")).to_contain_text("Theo dõi")
    page.evaluate("advanceFarm(1000*CROPS.carrot.seconds);tick()")
    expect(page.locator("#guideText")).to_contain_text("đã chín")
    page.locator('[data-tool="harvest"]').click()
    tap_plot()
    expect(page.locator("#missionBrief")).to_contain_text("1/3")
    prior["dock"](page, "warehouse").click()
    expect(page.locator("#guideWarehouse")).to_be_visible()
    page.locator('#warehouseList [data-crop="carrot"] button').click()
    if page.locator('#saleOne').is_visible():
        page.locator('#saleOne').click()
    assert page.evaluate("state.inventory.carrot") == 0
    page.locator("#drawerClose").click()
    expect(page.locator("#guideText")).to_contain_text("10 XP")

    page.evaluate("state.xp=30;update()")
    expect(page.locator("#missionDot")).to_be_visible()
    page.locator("#missionBrief").click()
    rows = page.locator("#missionList .mission-row")
    expect(rows.first.locator("small")).to_contain_text("Có thể nhận")
    coins = page.evaluate("state.coins")
    rows.first.locator("button").click()
    expect(rows.first.locator("button")).to_be_disabled()
    expect(page.locator("#missionDot")).to_be_hidden()
    assert not page.evaluate("claimMission(state,'first')")
    assert page.evaluate("state.coins") == coins + 30000
    page.locator("#drawerClose").click()

    map_button = prior["zone"](page, "map")
    page.evaluate("state.xp=99;update()")
    expect(map_button).to_be_hidden()
    page.evaluate("state.xp=100;update()")
    expect(map_button).to_be_visible()
    expect(page.locator("#unlockToast")).to_be_visible()
    page.locator("#unlockOpen").click()
    expect(page.locator("#mapPanel")).to_be_visible()
    assert page.evaluate("state.guide.step") == "done"
    page.reload()
    expect(guide).to_be_hidden()
    expect(page.locator("#unlockToast")).to_be_hidden()
    assert page.evaluate("state.claimed.includes('first') && state.xp===100")

    page.evaluate("""()=>{
      delete state.guide;
      save();
    }""")
    page.reload()
    expect(guide).to_be_hidden()
    assert page.evaluate("state.claimed.includes('first') && state.xp===100")
    prior["feature"](page, "settingsPanel")
    page.locator("#guideSettings").click()
    expect(guide).to_be_visible()


def main(version="1.12.20", standalone="happy-chill-garden-v11220.html", extra_check=None):
    server = prior["previous"]["GameServer"](("127.0.0.1", 0), prior["previous"]["StaticFiles"])
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    errors = []

    def boot(page, address):
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("requestfailed", lambda request: errors.append(request.url))
        page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
        assert page.goto(address).status == 200
        expect(page.locator("#boot")).to_be_hidden()
        assert version in page.title()
        page.wait_for_function("FarmArt.ready && renderer.groundReady")

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path="/usr/bin/chromium")
            for width, height in sizes:
                page = browser.new_page(viewport={"width": width, "height": height},
                                        is_mobile=width < 950, has_touch=width < 950)
                walkthrough(page, url, boot)
                if extra_check:
                    extra_check(page, url)
                page.close()
                print(f"PASS walkthrough {width}×{height}", flush=True)
            prior["check_layout"].__globals__["DIMENSIONS"] = sizes
            prior["check_layout"](browser, boot, url, None)
            prior["check_desktop"](browser, boot, url)
            prior["check_progression"](browser, boot, url)
            for width, height in sizes[1:]:
                prior["check_batch_and_touch"](browser, boot, url, width, height)
            for name in ("check_core", "check_batches", "check_small_details"):
                core[name](browser, boot, url)
            page = browser.new_page()
            boot(page, url + standalone)
            assert page.evaluate(r"performance.getEntriesByType('resource').every(e=>!/.(js|css|webp)$/.test(e.name))")
            assert not errors, errors
            print("PASS standalone and zero JavaScript/resource errors")
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
