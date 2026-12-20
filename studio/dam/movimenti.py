from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=760),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto('http://localhost:3000/dam.html#personaggi')
 for i in range(10):
  p.locator('.card').nth(i).click()
  for btn in p.locator('#motion button').all():
   print(i,btn.inner_text(),flush=True)
   btn.click()
   f=p.frame_locator('#demo iframe')
   f.locator('canvas').first.wait_for()
   p.wait_for_timeout(450)
   assert not errors,errors
   if i in (2,3,4): assert f.locator('section button').nth(i-2).get_attribute('aria-pressed')=='true'
   if btn.inner_text()=='Prova il turno': assert f.locator('nav button').nth(0 if i==5 else i-6).get_attribute('aria-pressed')=='true'
   p.locator('#leave').click()
   p.wait_for_function('!document.querySelector("#demo iframe").hasAttribute("srcdoc")')
  p.locator('#exit').click()
 assert not errors,errors
