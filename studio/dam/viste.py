from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=720,height=440))
 p.on('pageerror',lambda e: print(e))
 for key in ['04','fossil','hell','gasino','exx','1','2','3','4','5']:
  params='hell&vista=insegna&luce=sera&insegna='+key if len(key)==1 else key+'&vista=esterno'
  p.goto( 'http://localhost:3000/'+'?modo=orbita&tetti=1&pianta='+params)
  p.add_style_tag(content='body>*:not(canvas){display:none!important}')
  p.wait_for_timeout(900)
  Image.open(BytesIO(p.screenshot())).save('viste/'+key+'.webp',quality=87)
