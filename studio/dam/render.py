from playwright.sync_api import sync_playwright
import json,base64
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e: print(str(e)[:100]))
 p.set_content(Path("render.html").read_text())
 pics=[]
 for i in range(10):
  url=p.evaluate(f'window.draw({i}).toDataURL("image/webp",.95)')
  pics.append(url)
  Path(f'{i}.webp').write_bytes(base64.b64decode(url.split(',')[1]))
 Path('cards.json').write_text(json.dumps(pics))
