from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':850,'height':530},has_touch=True)
 p.on('pageerror',lambda e: print(e))
 p.set_default_timeout(60000)
 p.goto('http://127.0.0.1:3000/?test')
 p.wait_for_function('window.test && document.querySelector("#area").textContent',timeout=30000)
 p.evaluate("""()=>{window.advance=(n)=>{for(let i=0;i<n;i++)test.walk(1/60)}
 window.gesture=(id,n)=>{document.querySelector('[data-action='+id+']').click();advance(n)}
 }""")
 p.tap('#gestures summary')
 p.tap('[data-action=glasses]')
 p.evaluate('advance(100)')
 p.wait_for_selector('#remove')
 p.tap('#remove')
 p.evaluate('advance(100)')
 p.wait_for_selector('#remove',state='hidden')
 assert p.evaluate("""()=>{gesture('cig',100);if(test.actor.getState().state!=='hand')return false
 gesture('stamp',150);if(test.actor.getState().state!=='absent')return false
 gesture('cig',360);return test.actor.getState().state==='mouth'}""")
 print('Station OK')
 p.close()
 p=b.new_page()
 p.set_content(__import__("pathlib").Path("../../personaggi/parker/Parker-004-03.html").read_text())
 p.evaluate("""document.querySelector('[data-act=glasses]').click()""")
 p.wait_for_selector('#remove',state='visible')
 print('Prove 03 OK')
 b.close()
