from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=760))
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto("http://localhost:3000/dam.html")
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
 p.locator('#areas a[href="#stazioni"]').click()
 for section,keys in [('stazioni',['04','fossil','hell','gasino','exx']),('insegne',list('12345'))]:
  p.locator(f'#areas a[href="#{section}"]').click()
  cards=p.locator('#refs article')
  assert cards.count()==5
  p.wait_for_function('Array.from(document.querySelectorAll("#refs img")).every(x=>x.naturalWidth>0)')
  assert p.evaluate('document.body.scrollWidth')<=390
  for i,key in enumerate(keys):
   for j in range(2 if i==4 else 1):
    cards.nth(i).locator('button').nth(j).click()
    frame=p.frame_locator('#demo iframe')
    frame.locator('#layout:disabled').wait_for(state='attached')
    assert frame.locator('#layout').input_value()==(key if section=='stazioni' else 'hell')
    params=frame.locator('html').get_attribute('data-params')
    if section=='insegne': assert 'insegna='+key in params
    frame.locator('body>canvas').first.wait_for()
    p.wait_for_timeout(300)
    assert not errors,errors
    p.locator('#leave').click()
    print(params,flush=True)
 p.locator('#areas a[href="#loghi"]').click()
 assert p.locator('#refs img').count()==4
 p.wait_for_function('Array.from(document.querySelectorAll("#refs img")).every(x=>x.naturalWidth>0)')
 assert p.evaluate('document.body.scrollWidth')<=390
 assert not errors,errors
