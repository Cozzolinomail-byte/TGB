from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':530},has_touch=True)
 p.on('pageerror',lambda e: print(e))
 p.set_default_timeout(60000)
 p.goto('http://127.0.0.1:3000/?test')
 p.wait_for_function('window.test && document.querySelector("#area").textContent',timeout=30000)
 p.set_viewport_size({'width':390,'height':750})
 for key in ['02','03','01']:
  with p.expect_navigation():p.select_option('#layout',key)
  p.wait_for_function('document.querySelector("#area").textContent')
  assert p.evaluate('test.world.size.width')=={'01':15,'02':12,'03':10}[key]
  p.screenshot(path='layout'+key+'.png')
  if key=='03':
   p.tap('#review')
   p.tap('#plan')
  if key=='01':assert p.locator('#plan').inner_text()=='Orbita'
 b.close()
