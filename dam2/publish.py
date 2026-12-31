"""Publish only the tested release. Old content URLs remain valid."""
import hashlib,json,os,sys
from pathlib import Path
if not __debug__:raise RuntimeError('Enable assertions')
base=Path('.dam2')
stage=base/'stage'
state=json.loads((base/'checked.json').read_text())
assert state==json.loads((base/'state.json').read_text()),'Run check.py first'
dest=base/('bench' if '--bench' in sys.argv else 'public')
dest.mkdir(exist_ok=True)
def digest(b):return hashlib.sha256(b).hexdigest()
def write(path,data):
    temp=path.with_suffix('.tmp')
    temp.write_bytes(data)
    os.replace(temp,path)
release=state['release']
manifest=json.loads((stage/release).read_text())
changed=0
fresh=not (dest/release).exists()
for name in [release,*manifest['files']]:
    data=(stage/name).read_bytes()
    assert digest(data)==name.split('.')[0]
    target=dest/name
    if not target.exists() or digest(target.read_bytes())!=digest(data):
        write(target,data)
        changed+=1
if '--bench' not in sys.argv:(base/'published-count.json').write_text(str(changed-int(fresh)))
index=(stage/'index.html').read_bytes()
assert digest(index)==state['index']
write(dest/(release+'.html'),index)
write(dest/'index.html',index)
print('published',release,changed,'new or repaired assets')
