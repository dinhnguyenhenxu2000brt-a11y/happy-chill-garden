"""Check idle startup, the shared clock and persistence with isolated storage."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name('test-browser11020.py')))
server = shared['previous']['GameServer'](('127.0.0.1', 0), shared['previous']['StaticFiles'])
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium')
        page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script("""{
          const original=Storage.prototype.setItem;
          window.writes=0;
          Storage.prototype.setItem=function(k,v){
            if(k==='farm-v062'){
              if(window.rejectWrite)throw new Error('test write failure');
              writes++;
            }
            original.call(this,k,v);
          };
        }""")
        assert page.goto(url).ok
        expect(page.locator('#boot')).to_be_hidden()
        assert page.evaluate("""() => {
          if(shopRows.size||wardrobeButtons.size||writes)return false;
          const first=timer;
          startTimer();startTimer();
          if(!first||first!==timer||timerDelay!==5000)return false;
          state.guide={step:'done'};
          tap(0);save();save();
          if(writes!==1||timerDelay!==1000||!state.tiles[0])return false;
          const now=Date.now();
          Date.now=()=>now+60000;
          tick();
          if(timerDelay!==5000||progress(state.tiles[0])!==1||writes!==1)return false;
          const original=localStorage.getItem(key);
          state.coins=-1;save();
          if(localStorage.getItem(key)!==original)return false;
          state.coins=98765;window.rejectWrite=true;save();
          if(storageOK||localStorage.getItem(key)!==original)return false;
          window.rejectWrite=false;
          window.dispatchEvent(new Event('pagehide'));
          return storageOK&&writes===2&&decodeSave(localStorage.getItem(key)).coins===98765;
        }""")
        page.reload()
        expect(page.locator('#boot')).to_be_hidden()
        assert page.evaluate('state.coins===98765 && state.tiles[0].kind==="carrot" && !saveBlocked')
        page.evaluate("save(); localStorage.setItem(key,'{broken')")
        assert page.evaluate('writes===1')
        page.reload()
        expect(page.locator('#boot')).to_be_hidden()
        assert page.evaluate("save(); saveBlocked && writes===0 && localStorage.getItem(key)==='{broken'")
        assert not errors, errors
        print('PASS deferred assets, shared timer, growth, deduplication, damaged save and retry')
finally:
    server.shutdown()
