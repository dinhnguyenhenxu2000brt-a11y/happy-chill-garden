"""Integrated stability checks for the end of the 1.16 cycle."""
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect

root = Path(__file__).resolve().parent
mobile = run_path(str(root / "test-browser1161.py"))
previous = run_path(str(root / "test-browser11520.py"))


def stability(browser, boot, url):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    boot(page, url)
    assert page.evaluate("""()=>{
      state.guide={step:'done'};
      tap(0);tap(1);tap(0);
      if(!state.tiles[0]||!state.tiles[1]||state.tiles[0].watered!==state.tiles[1].watered)return false;
      let writes=0;
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(...args){writes++;return write.apply(this,args);};
      try{save();save();return writes===0;}finally{Storage.prototype.setItem=write;}
    }""")
    page.evaluate("state.xp=900;state.coins=5000000;upgradeTech(state);techFit=false;update();FeatureUnlock.clear()")
    mobile["prior"]["feature"](page, "techPanel")
    expect(page.locator("#techRun")).to_be_enabled()
    result = page.evaluate("""()=>{
      const coins=state.coins,original=confirm;
      window.confirm=()=>{$('techFit').checked=true;$('techFit').dispatchEvent(new Event('change'));return true;};
      try{$('techRun').click();return [state.coins,coins,$('techStatus').textContent,techTier(state),techFit,techPlan(state,techAction,techSelected,field,techFit)];}
      finally{window.confirm=original;}
    }""")
    assert result[0] == result[1] and "thay đổi" in result[2], result
    page.close()

    mobile["prior"]["check_progression"](browser, boot, url)
    for width, height in ((1366, 768), (390, 844), (844, 390)):
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=width < 900, has_touch=width < 900)
        boot(page, url)
        mark = page.get_by_text("Veyracosm Social Media", exact=True)
        expect(mark).to_be_visible()
        assert mark.evaluate("""el=>['131, 230, 255','193, 164, 255','255, 182, 236'].every(
          rgb=>getComputedStyle(el).backgroundImage.includes(rgb))""")
        previous["check_screen"](page)
        page.close()

    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    boot(page, url)
    previous["market"]["check_marketplace"](page, url)
    previous["check_encyclopedia"](page, url)
    page.close()
    print("PASS stable farm input, save writes, stale quotes, rewards, map, Home, fullscreen and Veyracosm")


if __name__ == "__main__":
    mobile["main"]("1.16.20", "happy-chill-garden-v11620.html", stability)
