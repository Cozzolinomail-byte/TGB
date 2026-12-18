from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':820,'height':510},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 for key in ['fossil','hell','gasino','exx']:
  p.goto('http://127.0.0.1:3000/?test&vista=esterno&modo=orbita&tetti=1&pianta='+key)
  p.wait_for_function('window.test && document.querySelector("#area").textContent')
  p.screenshot(path=key+'.png')
  p.evaluate("document.querySelector('#play').click()")
  p.wait_for_function('document.querySelector("#area").textContent.indexOf("note")<0')
  p.screenshot(path=key+'-in.png')
  print(key,errors)
 assert not errors
 b.close()
