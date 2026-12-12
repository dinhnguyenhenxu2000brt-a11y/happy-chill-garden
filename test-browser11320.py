"""Economy panels and transaction checks using the 1.12 regression runner."""
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

regression = run_path(str(Path(__file__).with_name("test-browser11220.py")))
prior = regression["prior"]


def check_economy(page, url):
    page.evaluate("state.coins=2000000;state.xp=900;update()")
    prior["dismiss"](page)
    if not page.locator("#seedRail").is_visible():
        page.locator("#seedToggle").click()
    panel = page.locator("#seedRail .crop-economy")
    panel.locator("summary").click()
    expect(panel.locator("dl")).to_contain_text("Lợi nhuận dự kiến")
    filters = page.locator("#seedRail .catalog-filters")
    filters.locator("summary").click()
    page.select_option("#seedSort", "profit")
    assert page.evaluate("""()=>{
      const keys=[...document.querySelectorAll('#seeds [data-seed]')].map(n=>n.dataset.seed);
      return keys.length>1&&keys.slice(1).every((k,i)=>cropEconomics(keys[i]).profit>=cropEconomics(k).profit);
    }""")
    if page.locator("#seedClose").is_visible():
        page.locator("#seedClose").click()
    prior["feature"](page, "shop")
    shop = page.locator("#shop .crop-economy")
    shop.locator("summary").click()
    shop.locator("select").select_option("apple")
    expect(shop.locator("dl")).to_contain_text("Số lần thu hoạch")
    shop.locator("select").select_option("carrot")
    expect(shop.locator("dl")).to_contain_text("Giá hạt")

    if page.locator("#shopQuick").count():
        page.once("dialog", lambda dialog: dialog.accept())
    page.evaluate("""()=>{
      const button=$('shopList').firstElementChild.lastElementChild;
      button.dispatchEvent(new MouseEvent('click',{detail:1}));
      button.dispatchEvent(new MouseEvent('click',{detail:2}));
    }""")
    assert page.evaluate("stock(state,'carrot')") == 1
    assert page.evaluate("state.coins===2000000-CROPS.carrot.cost")
    page.reload()
    expect(page.locator("#boot")).to_be_hidden()
    assert page.evaluate("stock(state,'carrot')===1&&state.coins===2000000-CROPS.carrot.cost")
    prior["feature"](page, "warehouse")
    warehouse = page.locator("#warehouse .crop-economy")
    warehouse.locator("summary").click()
    expect(warehouse.locator("dl")).to_contain_text("Giá bán")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print("PASS economy panels, sorting, repeat purchase and reload", flush=True)


if __name__ == "__main__":
    regression["main"]("1.13.20", "happy-chill-garden-v11320.html", check_economy)
