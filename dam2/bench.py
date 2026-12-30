import os,json,shutil,tempfile,subprocess as sp,time
from pathlib import Path
from contextlib import contextmanager
root=Path.cwd()
base=root/'.dam2'
def run(*args,cwd=root):
    sp.run(args,cwd=cwd,check=True,stdout=sp.DEVNULL)
def timed(fn):
    start=time.perf_counter()
    fn()
    return round(time.perf_counter()-start,3)
@contextmanager
def replace(file,source,target):
    old=file.read_text()
    assert old.count(source)==1,source
    file.write_text(old.replace(source,target))
    try:yield
    finally:file.write_text(old)
def build():run('node','dam2/build.mjs')
def publish():run('python','dam2/publish.py','--bench')
def check(name,old=False):
    run('python','dam2/check.py',*(['--legacy'] if old else []),'--snapshot',str(base/name))
    if old and (base/'new').exists():
        a,b=[json.loads((base/k).read_text()) for k in ('old','new')]
        assert a==b,[k for k in a if a[k]!=b[k]]
def measure(case,old):
    name='old' if old else 'new'
    result=[timed(lambda:run('npm','run','build',cwd=legacy) if old else build()),
            timed(lambda:check(name,old)),
            timed(lambda:shutil.copyfile(legacy/'studio/dam/CastDAM.html',base/'legacy.html') if old else publish())]
    print(case,name,result,flush=True)
cases=[
 ('board','placements','1.62','1.72','put(64,size.entry+1.62','put(64,size.entry+1.72'),
 ('texture','ceiling','#ad222e','#ac212d','pc.fillStyle="#ad222e"','pc.fillStyle="#ac212d"'),
 ('object','placements','"objects":[]','"objects":[{"id":51,"x":16,"z":6,"angle":0}]',' for(const [name,geometries] of batches){',' put(51,16,6,world.ground(16,6),0,true).userData.pilotInstance=true;\n for(const [name,geometries] of batches){')]
with tempfile.TemporaryDirectory() as temp:
    legacy=Path(temp)
    os.environ['LEGACY_ROOT']=temp
    archive=legacy/'original.tar'
    run('git','archive','2334e31ce517004e42d46554c4a8450d18dfd2ca','-o',archive)
    run('tar','xf',archive,cwd=legacy)
    (legacy/'node_modules').symlink_to(root/'node_modules')
    for f in [*Path('studio/dam').glob('*-thumbnail.*'),Path('studio/dam/arredi-thumbs.json')]:
        shutil.copyfile(f,legacy/f)
    build()
    if json.loads((base/'state.json').read_text())['level']>1:
        run('python','dam2/check.py')
        build()
    run('npm','run','build',cwd=legacy)
    check('new')
    check('old',True)
    publish()
    original=(base/'checked.json').read_bytes()
    print('baseline equivalent',flush=True)
    for case,file,a,b,c,d in cases:
        with replace(root/'dam2'/(file+'.json'),a,b),replace(legacy/'scene/station01/hell-furnishings.js',c,d):
            measure(case,False)
            # Compare the same two snapshots after running the original pipeline.
            measure(case,True)
        (base/'checked.json').write_bytes(original)
        build()
        assert json.loads((base/'state.json').read_text())['release']==json.loads(original)['release']
    print('restored',flush=True)
