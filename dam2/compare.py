"""Re-run the same edits on a disposable, verified copy. No public checkout edits."""
import json,shutil,subprocess as sp,tempfile,time
from pathlib import Path
src=Path.cwd()
base=src/'.dam2'
def jsonread(p):return json.loads(p.read_bytes())
def run(*args):
    start=time.monotonic()
    sp.run(args,cwd=d,check=True)
    return round(time.monotonic()-start,3)
cases=[
 ('board','placements','1.62','1.72',2),
 ('texture','ceiling','#ad222e','#ac212d',1),
 ('object','placements','"objects":[]','"objects":[{"id":51,"x":16,"z":6,"angle":0}]',2)]
with tempfile.TemporaryDirectory() as temp:
    d=Path(temp)
    run('git','init','-q')
    root=d/'.dam2'
    shutil.copytree(base,root,ignore=shutil.ignore_patterns('bench','pages-*'))
    state=jsonread(root/'state.json')
    assert state==jsonread(root/'checked.json')
    for f in state['inputs']:
        if (src/f).is_file():
            (d/f).parent.mkdir(exist_ok=True,parents=True)
            shutil.copyfile(src/f,d/f)
    shutil.copyfile(src/'.gitignore',d/'.gitignore')
    run('git','add','-f','--',*state['inputs'])
    (d/'node_modules').symlink_to(src/'node_modules',target_is_directory=True)
    run('python','dam2/publish.py','--bench')
    for name,file,old,new,level in cases:
        cfg=d/'dam2'/(file+'.json')
        original=cfg.read_text()
        assert original.count(old)==1
        cfg.write_text(original.replace(old,new))
        build=run('node','dam2/build.mjs')
        result=jsonread(root/'state.json')
        assert result['pending']==['dam2/'+cfg.name] and result['level']==level and not result['rebuilt'],result['pending']
        check=run('python','-u','dam2/check.py')
        pub=run('python','dam2/publish.py','--bench')
        print(name,build,check,pub,round(build+check+pub,3),flush=True)
        cfg.write_text(original)
        shutil.copyfile(base/'checked.json',root/'checked.json')
        run('node','dam2/build.mjs')
        assert jsonread(root/'state.json')['release']==state['release']
    print('restored',state['release'])
