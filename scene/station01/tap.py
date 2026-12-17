from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':530},has_touch=True)
 p.on('pageerror',lambda e: print(e))
 p.set_default_timeout(60000)
 p.goto('http://127.0.0.1:3000/?test')
 p.wait_for_function('window.test && document.querySelector("#area").textContent',timeout=30000) 
 p.touchscreen.tap(540,370)
 assert p.evaluate('test.path.length>0')
 print(p.evaluate('''()=>{let goal=test.path.at(-1);for(let i=0;i<500;i++)test.walk(.02);if(test.p.distanceTo(goal)>.03)throw Error('arrival');return test.p.toArray()}'''))
 p.mouse.dblclick(340,360)
 assert p.evaluate('test.fast')
 b.close()
