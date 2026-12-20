from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
from PIL import Image
from io import BytesIO
objects=json.loads(Path('oggetti.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=480,height=310))
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 if '--render' in sys.argv:
  src=Path('../../personaggi/parker/Parker-004-03.html').read_text()
  p.route('**/model',lambda r:r.fulfill(content_type='text/html',body=src.replace('<html lang="it"',f'<html lang="it" data-object="{key}" data-model')))
  for key,*_ in objects:
   p.goto('http://localhost:3000/model')
   p.wait_for_timeout(240)
   assert not errors,errors
   Image.open(BytesIO(p.screenshot())).save('oggetti/'+key+'.webp',quality=90)
   print(key,flush=True)
 else:
  p.set_viewport_size(dict(width=390,height=760))
  p.goto('http://localhost:3000/dam.html#oggetti')
  cards=p.locator('#refs article')
  assert cards.count()==len(objects)
  assert p.evaluate('document.body.scrollWidth')<=390
  for i,(key,*_) in enumerate(objects):
   for j in ([1,0] if not i else [0]):
    cards.nth(i).locator('button').nth(j).click()
    f=p.frame_locator('#demo iframe')
    f.locator('canvas').wait_for()
    if not j:
     expect={'A':'pickup','dock0':'receive','low':'sit','high':'sit'}.get(key,key)
     f.locator(f'html[data-action="{expect}"]').wait_for(state='attached',timeout=12000)
    if not i:p.screenshot(path=f'/tmp/obj{j}.png')
    assert not errors,errors
    p.locator('#leave').click()
    p.wait_for_function('!document.querySelector("#demo iframe").hasAttribute("srcdoc")')
   print(key,flush=True)
  assert p.evaluate('localStorage.getItem("TGB.parker.inventory.1")') is None
