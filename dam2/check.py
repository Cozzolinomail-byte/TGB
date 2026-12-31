import json,sys,hashlib,threading,os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from playwright.sync_api import sync_playwright
sys.path.insert(0,'studio/dam')
from check54 import check54
from interactions import interactions
if not __debug__:raise RuntimeError("Enable assertions")

base=Path('.dam2')
stage=base/'stage'
state=json.loads((base/'state.json').read_text())
manifest=json.loads((stage/state['release']).read_text())
level=4 if '--full' in sys.argv else state['level']
legacy='--legacy' in sys.argv
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
if not legacy:
    assert digest(stage/'index.html')==state['index']
    for name in [state['release'],*manifest['files']]:
        assert digest(stage/name)==name.split('.')[0],name
class Handler(SimpleHTTPRequestHandler):
    protocol_version="HTTP/1.1"
    def log_message(self,*args):pass
ThreadingHTTPServer.request_queue_size=128
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(Path(os.getenv('LEGACY_ROOT','.'))/'scene/station01/dist') if legacy else str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
params='?test=1&pianta=hell&modo=orbita&tetti=1&vista=esterno&insegna=2'
station=url+manifest['station']+params
if legacy:station=url+'stations/hell.html?test=1'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    errors=[]
    def page(w=1050,h=720):
        p=browser.new_page(viewport={'width':w,'height':h},has_touch=True)
        p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        p.set_default_timeout(90000)
        return p
    if not legacy:
        ui=page(390,844)
        ui.goto(url+'#stazioni')
        log=json.loads(Path('dam2/revisions.json').read_text())['stazioni:hell']
        ui.locator('#workflow select').select_option(log[0]['status'])
        assert ui.locator('[data-asset="stazioni:hell"]:visible').count()==1
        ui.locator('.versions summary').first.click()
        assert ui.locator('[data-asset="stazioni:hell"] .versions a').count()>=6
        ui.locator('#workflow select').select_option('Archiviato')
        assert ui.locator('.versions a').first.is_visible()
        if level>=4:
            ui.get_by_role('button',name='Confronta',exact=True).click()
            dialog=ui.locator('dialog[open]')
            assert dialog.locator('iframe').get_attribute('src').startswith(manifest['station'])
            dialog.get_by_role('button',name=log[1]['version'],exact=True).click()
            assert dialog.locator('iframe').get_attribute('src').startswith(log[1]['page'])
            dialog.get_by_role('button',name='Chiudi',exact=True).click()
            assert not dialog.count()
        ui.locator('#workflow select').select_option('Definitivo')
        assert ui.locator('[data-asset="stazioni:hell"]').is_visible()==any(r['status']=='Definitivo' for r in log)
        ui.close()
    p=page(390,360) if level<3 else page()
    if '--snapshot' in sys.argv and level<3:
        p.add_init_script('performance.now=()=>1700')
    still=not legacy and level<3
    if still:p.add_init_script('globalThis.__damStill=true')
    p.goto(station)
    if still:p.wait_for_function("document.documentElement.dataset.rendered==='yes'")
    p.wait_for_function('document.documentElement.dataset.hellPumpCount==="3" && window.test?.scene?.isScene && document.documentElement.dataset.signCensusCount==="44"')
    ready=p.evaluate("performance.now()/1000")
    frame_ms=None if still else p.evaluate("""async()=>{const t=[];for(let i=0;i<5;i++)t.push(await new Promise(requestAnimationFrame));return Math.round((t[4]-t[0])/4)}""")
    snap=p.evaluate("""()=>{
      const {scene,world,census,actor}=test, geometry={},materials={},extra=[],boards=[];
      let texture;
      scene.traverse(m=>{
        if(m.geometry){
          const k=m.geometry.type+':'+m.geometry.attributes.position?.count;
          geometry[k]=(geometry[k]||0)+1;
        }
        for(const mat of [m.material].flat().filter(Boolean)){
          const key=[mat.type,mat.color?.getHex(),mat.roughness,mat.metalness,!!mat.map].join('/');
          materials[key]=(materials[key]||0)+1;
          const im=mat.map?.image;
          if(im?.width===128&&im.height===128&&im.getContext && mat.map.repeat.x>2){
            const ctx=im.getContext('2d');
            if(ctx&&ctx.getImageData(0,0,1,1).data[0]===103)texture=Array.from(ctx.getImageData(10,10,1,1).data);
          }
        }
      });
      for(const b of world.blocks){
        if(b.m?.userData.pilotInstance)extra.push([b.x,b.z,b.a,b.b]);
        if(b.m?.userData.id===64)boards.push(b.m.position.x)
      }
      return {geometry,materials,extra,boards,texture,actor:!!actor,blocks:world.blocks.length,signs:census.payload().signs.map(s=>[s.asset,s.xyz,s.mount])}
    }""")
    print('L',level,'texture',snap.get('texture'),'board',snap['boards'],'extra',snap['extra'],'blocks',snap['blocks'],flush=True)
    assert snap['actor'] and snap['geometry'] and snap['materials']
    cfg=json.loads((stage/manifest['config']).read_text())
    assert snap['texture']==list(bytes.fromhex(cfg['ceiling'][1][0][1:]))+[255]
    assert len(snap['extra'])==len(cfg['placements']['objects'])
    if not legacy:
        assert all(abs(a[0]-o['x'])<.5 and abs(a[1]-o['z'])<.5 for a,o in zip(snap['extra'],cfg['placements']['objects']))
    assert abs(snap['boards'][0]-2.95-cfg['placements']['board64'])<1e-5
    if '--snapshot' in sys.argv:Path(sys.argv[-1]).write_text(json.dumps(snap,sort_keys=True))
    if not legacy:
        if level>=3:
            assert len(snap['signs'])==44
        inventory=p.evaluate('dam54.inventory')
        for group,entries in inventory.items():
            assert set(cfg['layout'][group])<=entries.keys(),group
        for group in cfg['layout'].keys()-{'pumpX','paint'}:
            assert group in inventory
        assert set(inventory)=={'furniture','plants','posts','markings'}
        (base/'inventory.json').write_text(json.dumps(inventory,indent=2))
        registry=json.loads((stage/manifest['registry']).read_text())
        assert len(registry)==133 and all(m['version'] for m in registry.values())
        assert p.evaluate('test.scene.children.filter(m=>m.userData.hellPumpInstance).length')==3
        expected=cfg['instances']['HELL-PALMA-001']
        actual=p.evaluate("""()=>{
          const get=n=>test.scene.getObjectByName(n),palm=get("Palma autolavaggio"),curb=get("Cordolo aiuola lavaggio");
          const {x,y,z}=palm.position;
          if(get("Vascone palma")||!curb||y!==get("Terra aiuola lavaggio").position.y)throw Error("Palm planting");
          if(test.world.free(x,z,0)||!test.world.free(14.55,-4.75,.115))throw Error("Bed collision or sidewalk");
          return [x,z,palm.scale.x,palm.rotation.y,test.world.blocks.some(b=>b.m===curb&&Math.abs(b.x-x)<b.a&&Math.abs(b.z-z)<=b.b)]}""")
        assert actual==[expected[k] for k in ['x','z','scale','angle']]+[True]
    if level>=2:
        assert all(w>0 and h>0 for x,z,w,h in snap['extra'])
        assert len(snap['signs'])==44
        assert p.evaluate('test.world.blocks.every(b=>[b.x,b.z,b.a,b.b].every(Number.isFinite))')
        if level==2:p.evaluate('test.census.open();test.census.close()')
    if level>=3:check54(p,errors)
    p.close()
    if level>=4:
        for identity in ['04','fossil','gasino','exx']:
            p=page(520,360)
            target=url+'stations/'+identity+'.html' if legacy else station.replace('pianta=hell','pianta='+identity)
            p.goto(target)
            p.wait_for_function("document.documentElement.dataset.trafficTruck==='exit' && document.documentElement.dataset.trafficFlow==='right-in-left-out'")
            p.close()
            print(identity,'OK',flush=True)
        p=page(390,844)
        p.goto((url+'dam.html' if legacy else url)+'#stazioni')
        p.locator('article').filter(has_text='54F' if legacy else log[0]['version']).get_by_text('Vista 3D').tap()
        p.frame_locator('#demo iframe').locator('html[data-sign-census-count="44"]').wait_for()
        p.locator('#leave').tap()
        p.evaluate("location.hash='oggetti'")
        p.locator('[id^=arredo-]').first.wait_for(state='attached')
        assert p.locator('[id^=arredo-]').count()==132
        p.close()
        print('Touch DAM OK',flush=True)
        if not legacy:interactions(page,url,station)
    browser.close()
    assert not errors,errors
if not legacy:
    (base/'frame.json').write_text(json.dumps(frame_ms))
    (base/'ready.json').write_text(json.dumps(round(ready,2)))
    (base/'checked.json').write_text(json.dumps(state))
