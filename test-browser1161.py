"""Mobile redesign geometry, seed confirmation and existing farming regression."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

base = run_path(str(Path(__file__).with_name("test-browser11220.py")))
prior = base["prior"]
point = prior["plot_point"]


def check_layout(browser, boot, url, width, height):
    mobile = width < 900
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    boot(page, url)
    page.evaluate("""()=>{
      state.xp=350;state.guide={step:'done'};update();FeatureUnlock.clear();
    }""")
    if width in (390, 430):
        page.wait_for_function("renderer.frameHeight>650 && Math.abs($('farm').clientHeight-$('farm').parentElement.clientHeight)<=1")
        sizes = page.evaluate("[$('farm').clientHeight,$('farmWorkspace').clientHeight]")
        assert sizes[0] / sizes[1] >= .57, sizes
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    for tile in range(25):
        point(page, tile)

    if mobile and height > width:
        expect(page.locator("#farmActions button:visible")).to_have_count(3)
        expect(page.locator("#tools button:visible")).to_have_count(5)
        if page.locator("#seedRail").is_hidden():
            page.locator("#seedToggle").tap()
        expect(page.locator("#seedRail")).to_be_visible()
        page.locator("#seedQuery").fill("dau tay")
        berry = page.locator('[data-seed="strawberry"]')
        berry.tap()
        expect(berry).to_have_attribute("aria-pressed", "true")
        assert page.evaluate("kind") == "carrot"
        expect(page.locator("#seedPreviewInfo")).to_contain_text("giây")
        page.locator("#seedConfirm").tap()
        expect(page.locator("#seedRail")).to_be_hidden()
        assert page.evaluate("kind") == "strawberry"
        before = page.evaluate("state.coins")
        page.touchscreen.tap(*point(page, 12))
        assert page.evaluate("state.tiles[12].kind") == "strawberry"
        expect(page.locator("#plotSummary")).to_contain_text("Dâu tây")
        expect(page.locator("#plotTime")).to_contain_text("Còn")
        assert page.evaluate("state.coins") == before - page.evaluate("CROPS.strawberry.cost")

        for link in ("collection", "missions", "warehouse"):
            prior["feature"](page, link)
            expect(page.locator("#drawerClose")).to_be_in_viewport()
            page.locator("#drawerClose").tap()
        page.reload()
        expect(page.locator("#boot")).to_be_hidden()
        assert page.evaluate("state.tiles[12].kind==='strawberry'&&state.xp===350")
    print(f"PASS layout, all 25 hit targets {width}×{height}", flush=True)
    page.close()


def main(version="1.16.1", standalone="happy-chill-garden-v1161.html", extra_check=None):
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
        with sync_playwright() as run:
            browser = run.chromium.launch(executable_path="/usr/bin/chromium")
            for width, height in ((320, 568), (390, 844), (430, 932), (844, 390), (1366, 768)):
                check_layout(browser, boot, url, width, height)
            prior["check_desktop"](browser, boot, url)
            for width, height in ((390, 844), (844, 390)):
                prior["check_batch_and_touch"](browser, boot, url, width, height)
            base["walkthrough"](browser.new_page(viewport={"width": 390, "height": 844}), url, boot)
            if extra_check:
                extra_check(browser, boot, url)
            page = browser.new_page()
            boot(page, url + standalone)
            assert page.evaluate(r"performance.getEntriesByType('resource').every(e=>!/.(js|css|png|webp)$/.test(e.name))")
            assert not errors, errors
            print("PASS standalone and zero JavaScript/resource errors")
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
