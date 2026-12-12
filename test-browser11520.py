"""Fullscreen, botanical encyclopedia and existing marketplace/farm regression."""
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

market = run_path(str(Path(__file__).with_name("test-browser11420.py")))
regression = market["regression"]
prior = regression["prior"]


def check_screen(page):
    before = page.evaluate("[JSON.stringify(state),kind,tool,renderer.zoom,renderer.ox,renderer.oy]")
    button = page.locator("#landscapeButton")
    expect(button).to_be_visible()
    if page.locator("#seedRail").is_visible() and page.viewport_size["width"] < 950:
        page.locator("#seedClose").click()
    if page.evaluate("document.fullscreenEnabled"):
        button.click()
        page.wait_for_function("!!document.fullscreenElement")
        expect(button).to_have_attribute("aria-label", "Thoát toàn màn hình")
        button.click()
        page.wait_for_function("!document.fullscreenElement")
    page.evaluate("""()=>{
      for(const key of ['fullscreenEnabled','webkitFullscreenEnabled'])
        Object.defineProperty(document,key,{value:false,configurable:true});
    }""")
    button.click()
    expect(button).to_have_attribute("aria-label", "Thoát mở rộng vùng chơi")
    assert page.evaluate("!document.fullscreenElement&&document.body.classList.contains('play-expanded')")
    expect(page.locator("#farmActions")).to_be_visible()
    if page.locator("#seedRail").is_visible():
        page.locator("#seedClose").click()
    page.keyboard.press("Escape")
    expect(button).to_have_attribute("aria-pressed", "false")
    assert page.evaluate("[JSON.stringify(state),kind,tool,renderer.zoom,renderer.ox,renderer.oy]") == before
    if page.viewport_size["width"] == 844:
        assert page.evaluate("""()=>{
          const farm=$('farm').getBoundingClientRect();
          return farm.height>=210&&[...$('tools').querySelectorAll('button:not([hidden])'),$('landscapeButton')].every(button=>{
            const b=button.getBoundingClientRect(),t=button.querySelector('.tool-caption')?.getBoundingClientRect();
            return b.width>=44&&b.height>=44&&b.bottom<=$('farmActions').getBoundingClientRect().top&&(!t||t.bottom<=b.bottom+1);
          });
        }""")


def check_encyclopedia(page, url):
    before = page.evaluate("state.coins")
    prior["feature"](page, "collection")
    expect(page.locator("#collectionMatches")).to_contain_text("128/128")
    page.locator("#collectionQuery").fill("ca rot")
    expect(page.locator('#collectionList [data-plant="carrot"]')).to_be_visible()
    page.locator("#collectionQuery").fill("cà rốt")
    page.locator('#collectionList [data-plant="carrot"]').click()
    expect(page.locator("#collectionPlant")).to_have_text("Cà rốt")
    expect(page.locator("#collectionFacts")).to_contain_text("14.000")
    expect(page.locator("#collectionStatus")).to_have_text("Chưa sưu tầm")
    page.locator("#collectionClaim").click()
    expect(page.locator("#collectionClaim")).to_be_disabled()
    assert page.evaluate("state.coins") == before + 25000
    page.locator("#collectionBack").click()
    expect(page.locator("#collectionQuery")).to_have_value("cà rốt")
    page.locator("#collectionQuery").fill("")
    page.locator("#collectionFilters").locator("xpath=..").locator("summary").click()
    page.select_option("#collectionRarity", "heritage")
    expect(page.locator("#collectionMatches")).to_contain_text("10/128")
    page.locator('#collectionList [data-plant="heritageRice"]').click()
    assert page.locator("#collectionLore").inner_text() == page.evaluate("CROPS.heritageRice.biography")
    expect(page.locator("#collectionStatus")).to_have_text("Chưa mở khóa")
    expect(page.locator("#collectionFacts")).to_contain_text("Suối Ngọc")
    page.locator("#collectionBack").click()
    page.select_option("#collectionRarity", "ultra")
    page.locator('#collectionList [data-plant="snowBloom"]').click()
    expect(page.locator("#collectionLore")).to_be_hidden()
    expect(page.locator("#collectionFacts")).to_contain_text("núi cao lạnh")
    page.reload()
    expect(page.locator("#boot")).to_be_hidden()
    assert page.evaluate("state.collection.includes('carrot')")
    manifest = page.request.get(url + "manifest.webmanifest").json()
    assert manifest["display"] == "standalone"
    assert all(page.request.get(url + icon["src"]).ok for icon in manifest["icons"])


def check_release(page, url):
    check_screen(page)
    market["check_marketplace"](page, url)
    check_encyclopedia(page, url)
    print("PASS fullscreen and fallback, encyclopedia filters, profile and saved reward", flush=True)


if __name__ == "__main__":
    regression["main"]("1.15.20", "happy-chill-garden-v11520.html", check_release)
