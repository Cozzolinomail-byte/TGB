from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=760))
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_content(Path("CastDAM.html").read_text())
 assert not errors,errors
 p.screenshot(path='mobile.png',full_page=True)
 for i in range(10):
  p.evaluate(f'openCard({i});document.getElementById("face").click()')
  p.locator('canvas').screenshot(path=f'f{i}.png')
  p.evaluate('modal.close()')
 for i,count in enumerate([10,2,3,5]):
  p.locator('nav button').nth(i).click()
  assert p.locator('.card:visible').count()==count
 assert not errors,errors
