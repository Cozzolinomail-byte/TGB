"""Create a HELL review snapshot or record a decision already made by the director."""
import argparse,hashlib,gzip,json,re
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('version')
parser.add_argument('state',choices=['In revisione','Approvato','Definitivo','Archiviato'])
parser.add_argument('--decision',help='Reference to the creative director’s explicit decision')
args=parser.parse_args()
root=Path('dam2')
ledger=root/'revisions.json'
archive=root/'history.json.gz'
log=json.loads(ledger.read_text())
rows=log['stazioni:hell']
if not re.fullmatch('[A-Za-z0-9.-]{1,30}',args.version):parser.error('Invalid version')
def save(path,data):
    temp=path.with_suffix('.tmp')
    temp.write_bytes(data)
    temp.replace(path)
if args.state=='In revisione':
    if any(r['version']==args.version for r in rows):parser.error('Create a new version')
    base=Path('.dam2')
    state=json.loads((base/'checked.json').read_text())
    if state!=json.loads((base/'state.json').read_text()):parser.error('Unverified build')
    def read(name):
        data=(base/'stage'/name).read_bytes()
        if hashlib.sha256(data).hexdigest()!=name[:64]:raise ValueError(name)
        return data.decode()
    page=json.loads(read(state['release']))['station']
    files=json.loads(gzip.decompress(archive.read_bytes()))
    files[page]=read(page)
    for name in re.findall(r'[0-9a-f]{64}\.(?:json|js|txt)',files[page]):files[name]=read(name)
    save(archive,gzip.compress(json.dumps(files,ensure_ascii=False,sort_keys=True).encode(),mtime=0))
    rows.insert(0,dict(version=args.version,status=args.state,page=page))
else:
    row=next((r for r in rows if r['version']==args.version),None)
    if not row or not (args.decision or '').strip():parser.error('Known version and decision required')
    if args.state not in {'In revisione':['Approvato','Archiviato'],'Approvato':['Definitivo','Archiviato'],'Definitivo':['Archiviato']}.get(row['status'],[]):parser.error('Invalid transition')
    row.setdefault('decisions',[]).append(dict(state=args.state,reference=args.decision))
    row.update(status=args.state,authorization=args.decision)
save(ledger,json.dumps(log,indent=2,ensure_ascii=False).encode()+b'\n')
