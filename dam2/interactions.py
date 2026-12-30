def interactions(page,url,station):
    p=page(390,844)
    p.goto(url+'#oggetti')
    for title,key in [('Cacca','wipe'),('Cubo rosso','A')]:
        p.locator('article').filter(has_text=title).get_by_text('Prova con Parker').tap()
        lab=p.frame_locator('#demo iframe')
        lab.locator('html[data-object="'+key+'"][data-action]').wait_for(state='attached')
        action=lab.locator('html').get_attribute('data-action')
        assert action=={'wipe':'wipe','A':'pickup'}[key]
        print(title,action,flush=True)
        p.locator('#leave').tap()
    p.close()
    p=page(520,360)
    p.goto(station.replace('modo=orbita','modo=gioco').replace('vista=esterno','vista=interno'))
    p.wait_for_function('window.test?.actor && !test.cameraState.review')
    distance=p.evaluate("""()=>{
        const start=test.p.clone()
        for (const code of ['KeyS','KeyW','KeyA','KeyD']){
        window.dispatchEvent(new KeyboardEvent('keydown',{code}))
        for(let i=0;i<150;i++)test.walk(.02)
        window.dispatchEvent(new KeyboardEvent('keyup',{code}))
        if(start.distanceTo(test.p)>.1)break
        }
        return start.distanceTo(test.p)
    }""")
    print('Parker movement',distance,flush=True)
    assert distance>.01
    p.close()
