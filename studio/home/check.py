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
   links=p.locator('section a')
   expected=["page_36ecc76c95088191a87c02162c900519","page_a0827a40b8308191bf2a26c1584b8b20","page_6620ab295e948191b1be3c0813ba6c95","page_36051d964f3c81919cc1e45950b2b032","page_1680b478c9ac8191aa4454a6b63d91a2","page_ed2538f7c49c8191a9b7fb8fbb0de5be","page_4f1cd6d307b88191a780ba73f985eca8","page_0c9ce445d31c8191ae1ae2dfcf320ed2","page_e4ef2ba78d048191b67ff3cc567f876e","page_c054d7a7f2d88191aa4d3c053e6303b4","page_396d41efd45881919c641ca8f7282262","page_38f444b07f248191a615848f33249777","page_d5d5506a06188191adb7281add6c92a6","page_57b83a58c7cc8191b73fa8b97cae3309","page_e10aab3712bc81918510862c8548e4a0","page_cc72e30e35a081919c09bda22a316f0f","page_d046888a69bc8191a8eb36ac362b195d","page_7bab0c28c85c819196193a5059995a99"]
   assert set(links.evaluate_all('(links)=>links.map(a=>a.href)'))=={'https://chatgpt.com/space/'+i for i in expected}
   if p.locator('#reader').count():
    for a in links.all():
     a.tap()
     assert p.locator('#reader').is_visible()
     assert p.locator('#reader a').get_attribute('href')==a.get_attribute('href')
     assert len(p.locator('#reader article').inner_text())>200
     p.tap('#reader button')
    p.evaluate('window.scrollTo(0,0)')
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
