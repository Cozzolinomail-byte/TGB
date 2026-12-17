from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=780),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000/GameStudio.html')
 p.screenshot(path='mobile.png',full_page=True)
 for nav in ['Documenti','Produzione','Scene','Regia','DAM','LAB','Build']:
  p.tap('#menu')
  p.tap(f'nav [data-page="{nav}"]')
  p.wait_for_timeout(120)
  if nav=='Documenti':
   assert len(set(p.locator('section a').evaluate_all('(links)=>links.map(a=>a.href)')))==18
   p.screenshot(path='documenti.png',full_page=True)
  assert p.evaluate('document.body.scrollWidth')<=390,nav
 for key in ['dam','cast','parker','consuelo','twins','clerks','test','pub']:
  p.tap(f'[data-app="{key}"]')
  p.frame_locator('iframe').locator('canvas').first.wait_for(state='attached')
  p.wait_for_timeout(280)
  p.tap('#return');p.wait_for_selector('#viewer',state='hidden')
  assert not errors,(key,errors)
 p.fill('input','dialoghi')
 assert p.locator('section a').count()==2
 p.set_viewport_size(dict(width=1260,height=850))
 p.click('.brand')
 p.wait_for_timeout(300)
 p.screenshot(path='desktop.png')
 print('OK')
