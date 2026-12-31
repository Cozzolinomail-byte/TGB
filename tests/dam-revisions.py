"""Work on a copy of the ledger. Real decisions remain untouched."""
import json,shutil,tempfile,subprocess
from pathlib import Path
src=Path.cwd()
with tempfile.TemporaryDirectory() as temp:
    root=Path(temp)
    (root/'dam2').mkdir()
    (root/'.dam2').symlink_to(src/'.dam2',target_is_directory=True)
    for name in ['revisions.json','history.json.gz']:
        shutil.copyfile(src/'dam2'/name,root/'dam2'/name)
    ledger=root/'dam2/revisions.json'
    def read():return json.loads(ledger.read_text())['stazioni:hell']
    def run(*args,ok=True):
        r=subprocess.run(['python',src/'dam2/revision.py',*args],cwd=root,capture_output=True)
        assert (r.returncode==0)==ok,r.stderr
    orig=read()
    run('54F','In revisione',ok=False)
    run('54F','Approvato',ok=False)
    run('PROVA','In revisione')
    run('PROVA','Definitivo','--decision','test',ok=False)
    run('PROVA','Approvato','--decision','test')
    run('PROVA','Definitivo','--decision','test')
    run('PROVA2','In revisione')
    assert read()[1]['status']=='Definitivo' and read()[2:]==orig
    print('OK · duplicate, missing decision, invalid transition, reopening')
