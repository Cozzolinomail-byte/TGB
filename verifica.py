from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    failures=[]
    docs=[f for f in Path('.').glob('*/*/*.html') if f.name not in ['page.html','Space.html','render.html','GameStudio.html'] and 'node_modules' not in f.parts]
    assert len(docs)==8
    for f in docs:
        page=browser.new_page(viewport=dict(width=390,height=740))
        page.on('pageerror',lambda err:failures.append((str(f),str(err)[:160])))
        page.set_content(f.read_text())
        page.wait_for_timeout(240)
        if f.name=='CastDAM.html':
            assert page.locator('.card').count()==10
            page.evaluate("openCard(7)")
        assert page.locator('canvas').count(),f
        page.close()
    assert not failures,failures
    print('8/8 OK')
