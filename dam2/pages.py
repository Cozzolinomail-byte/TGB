"""Generate an offline Pages candidate. Never deploy from this command."""
import hashlib,json,re,shutil,tempfile
from pathlib import Path
base=Path('.dam2')
stage=base/'stage'
state=json.loads((base/'checked.json').read_text())
if state!=json.loads((base/'state.json').read_text()):raise ValueError('Unverified build')
release=state['release']
manifest=json.loads((stage/release).read_text())
folder=Path(tempfile.mkdtemp(prefix='pages-',dir=base))
for name in [release,*manifest['files'],'index.html']:
    if name!='index.html' and not re.fullmatch(r'[0-9a-f]{64}\.[a-z0-9]+',name):raise ValueError(name)
    data=(stage/name).read_bytes()
    if hashlib.sha256(data).hexdigest()!=(state['index'] if name=='index.html' else name[:64]):raise ValueError(name)
    (folder/('dam.html' if name=='index.html' else name)).write_bytes(data)
(folder/'.nojekyll').touch()
(folder/'metrics.json').write_text('[]')
print(folder)
