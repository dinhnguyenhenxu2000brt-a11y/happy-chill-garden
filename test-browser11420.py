"""Marketplace checks using the existing three-size farm regression."""
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

economy = run_path(str(Path(__file__).with_name("test-browser11320.py")))
regression = economy["regression"]
prior = regression["prior"]


def swipe_up(page, locator, distance):
    box = locator.bounding_box()
    x = box["x"] + box["width"] / 2
    y = box["y"] + min(box["height"] / 2, 100)
    touch = page.context.new_cdp_session(page)
    try:
        touch.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        for i in range(1, 7):
            touch.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - distance*i/6}]})
        touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    finally:
        touch.detach()


def check_marketplace(page, url):
    viewport = page.viewport_size
    if viewport["width"] == 390:
        scroll_id = "farmWorkspace" if page.locator("#farmWorkspace").count() else "experience"
        page.set_viewport_size({"width": 390, "height": 440 if scroll_id == "farmWorkspace" else 650})
        scroll = f"$('{scroll_id}')"
        assert page.evaluate(f"{scroll}.scrollHeight>{scroll}.clientHeight")
        swipe_up(page, page.locator("#farmStatus" if scroll_id == "farmWorkspace" else "#toolRail"), 100)
        page.wait_for_function(f"{scroll}.scrollTop>0")
        page.locator("#farmBrief button").scroll_into_view_if_needed()
        assert page.evaluate("""()=>{
          const brief=$('farmBrief').getBoundingClientRect(),dock=$('farmActions').getBoundingClientRect();
          return brief.bottom<=dock.top;
        }""")
        page.evaluate(f"{scroll}.scrollTop=0")
        page.locator("#seedToggle").tap()
        expect(page.locator("#seedRail")).to_be_visible()
        assert page.evaluate("$('seedRail').getBoundingClientRect().bottom<=$('farmActions').getBoundingClientRect().top+1")
        farm_scroll_before = page.evaluate(f"{scroll}.scrollTop")
        swipe_up(page, page.locator("#seedPanel"), 90)
        page.wait_for_function("$('seedPanel').scrollTop>0")
        assert page.evaluate(f"{scroll}.scrollTop==={farm_scroll_before}")
        page.locator("#seedMore").scroll_into_view_if_needed()
        if scroll_id == "farmWorkspace":
            more = page.locator("#seedMore")
            for _ in range(6):
                if not more.is_visible():
                    break
                more.tap()
            expect(more).to_be_hidden()
            last = page.locator("#seeds [data-seed]").last
            last.scroll_into_view_if_needed()
            assert last.bounding_box()["y"] + last.bounding_box()["height"] <= page.locator("#farmActions").bounding_box()["y"]
        page.locator("#seedClose").tap()
        before = page.evaluate("JSON.stringify(state)")
        page.set_viewport_size({"width": 844, "height": 390})
        assert page.evaluate("JSON.stringify(state)") == before
        page.set_viewport_size(viewport)

    page.evaluate("state.coins=2000000;state.xp=900;state.inventory.carrot=8;state.inventory.tomato=4;update()")
    prior["dismiss"](page)
    prior["feature"](page, "shop")
    page.locator("#shopQuery").fill("ca rot")
    row = page.locator('#shopList [data-key="carrot"]:visible')
    expect(row).to_have_count(1)
    expect(row).to_contain_text("cà rốt")
    page.locator('#shopQuick [data-qty="25"]').click()
    expect(row.locator("button")).to_contain_text("250")
    page.once("dialog", lambda dialog: dialog.accept())
    row.locator("button").click()
    assert page.evaluate("stock(state,'carrot')===25 && state.coins===1750000")
    page.locator("#shopQty").fill("26")
    expect(row.locator("button")).to_be_disabled()
    page.locator("#shopQty").fill("3")
    page.once("dialog", lambda dialog: dialog.dismiss())
    row.locator("button").click()
    assert page.evaluate("stock(state,'carrot')===25")
    page.locator("#shopQuery").fill("cà rốt")
    expect(row).to_have_count(1)

    page.locator('#shop [data-feature="warehouse"]').click()
    page.locator("#warehouse .catalog-filters summary").click()
    page.select_option("#stockType", "seed")
    page.locator("#stockQuery").fill("ca rot")
    expect(page.locator("#warehouseList .stock-line:visible")).to_have_count(1)
    expect(page.locator("#warehouseList")).to_contain_text("× 25")
    page.select_option("#stockType", "crop")
    first = page.locator('#warehouseList [data-crop="carrot"] button')
    first.click()
    assert page.evaluate("state.inventory.carrot") == 8
    page.locator('#saleQuick [data-percent="50"]').click()
    expect(page.locator("#saleQty")).to_have_value("4")
    page.locator("#saleOne").click()
    expect(page.locator("#saleOne")).to_be_disabled()
    assert page.evaluate("state.inventory.carrot===4&&state.coins===1750000+4*CROPS.carrot.price")
    first.click()
    page.locator("#saleAdd").click()
    page.locator("#stockQuery").fill("cà chua")
    page.locator('#warehouseList [data-crop="tomato"] button').click()
    page.locator("#saleQty").fill("5")
    expect(page.locator("#saleAdd")).to_be_disabled()
    page.locator("#saleQty").fill("2")
    page.locator("#saleAdd").click()
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.locator("#sellSelected").click()
    assert page.evaluate("state.inventory.carrot===4&&state.inventory.tomato===4")
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("#sellSelected").click()
    expect(page.locator("#saleBasket")).to_be_hidden()
    assert page.evaluate("state.inventory.carrot===0&&state.inventory.tomato===2")
    assert page.evaluate("state.coins===1750000+8*CROPS.carrot.price+2*CROPS.tomato.price")
    page.reload()
    expect(page.locator("#boot")).to_be_hidden()
    assert page.evaluate("state.inventory.tomato===2&&stock(state,'carrot')===25")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print("PASS marketplace, stock quantities, cancel, buy, sell and reload", flush=True)


if __name__ == "__main__":
    regression["main"]("1.14.20", "happy-chill-garden-v11420.html", check_marketplace)
