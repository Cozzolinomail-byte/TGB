"""Structural comparison before the animation loop starts, alongside full rendered checks."""
import json,os,threading,hashlib
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
base=Path('.dam2')
stage=base/'stage'
state=json.loads((base/'state.json').read_text())
manifest=json.loads((stage/state['release']).read_text())
old=next(v['page'] for v in json.loads(Path('dam2/revisions.json').read_text())['stazioni:hell'] if v['version']=='54F')
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    def inspect(name):
        p=browser.new_page(viewport={'width':390,'height':360})
        p.on('pageerror',lambda e: print(e,flush=True))
        p.add_init_script('performance.now=()=>1700;window.requestAnimationFrame=()=>1;Math.random=(()=>{let seed=71;return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296})()')
        p.goto('http://127.0.0.1:%s/%s?test=1&pianta=hell&modo=orbita&tetti=1&vista=esterno&insegna=2'%(server.server_port,name))
        p.wait_for_function('document.documentElement.dataset.hellPumpCount==="3" && window.test?.scene?.isScene',polling=100)
        snap=p.evaluate("""()=>{
          const {scene,world,census}=test,meshes=[];
          scene.updateMatrixWorld(true);
          function digest(attr){
            if(!attr)return null;
            const a=attr.array,bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
            let sum=2166136261;
            for(const b of bytes)sum=Math.imul(sum^b,16777619);
            return [a.length,sum];
          }
          scene.traverse(m=>{
            if(!m.geometry)return;
            const g=m.geometry;
            meshes.push([m.name,m.visible,m.matrixWorld.elements,digest(g.index),
              Object.entries(g.attributes).map(([k,a])=>[k,digest(a)]),
              [m.material].flat().map(t=>[t.type,t.color?.getHex(),t.opacity,t.roughness,t.metalness,t.map?.image?.width])]);
          });
          return {meshes,blocks:world.blocks.map(b=>[b.x,b.z,b.a,b.b]),signs:census.payload().signs.map(s=>[s.asset,s.xyz,s.mount])}
        }""")
        p.close()
        return snap
    a,b=inspect(old),inspect(manifest['station'])
    for k in a:
        assert len(a[k])==len(b[k]),k
        for i,(before,after) in enumerate(zip(a[k],b[k])):
            assert before==after,(k,i,str(before)[:320],str(after)[:320])
        print(k,len(a[k]))
    browser.close()
server.shutdown()
