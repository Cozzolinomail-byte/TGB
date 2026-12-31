"""Exercise the actual lighting controls with touch input."""
import json,os,threading
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
base=Path('.dam2')
stage=base/'stage'
state=json.loads((base/'state.json').read_text())
manifest=json.loads((stage/state['release']).read_text())
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
station=f"http://127.0.0.1:{server.server_port}/{manifest['station']}?test=1&pianta=hell&modo=orbita&tetti=1&vista=esterno&insegna=2"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.set_default_timeout(90000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(station)
    p.wait_for_function('document.documentElement.dataset.hellTime==="dusk"&&document.documentElement.dataset.hellNeon==="on"')
    p.locator('#configToggle').tap()
    p.locator('#hellNeon').uncheck()
    p.wait_for_function('test.scene.getObjectsByProperty("name","Alone neon").every(m=>!m.visible)')
    assert p.evaluate('test.scene.getObjectsByProperty("name","Alone neon").length')>=10
    p.locator('#hellTime').select_option('day')
    p.wait_for_function('test.scene.getObjectByName("Cielo · gradiente desertico").material.uniforms.dusk.value===0')
    p.locator('#hellNeon').check()
    p.locator('#hellTime').select_option('dusk')
    p.wait_for_function('test.scene.getObjectsByProperty("name","Alone neon").some(m=>m.visible)')
    p.locator('#closeConfig').tap()
    assert not errors,errors
    print('Mobile lighting controls OK')
    browser.close()
server.shutdown()
