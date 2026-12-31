"""Reproduce the 54B pair on isolated checkouts, followed by the current pilot."""
from pathlib import Path
import shutil,subprocess as sp,tempfile
src=Path.cwd()
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    def run(*cmd):sp.run(cmd,cwd=d,check=True)
    sp.run(['git','archive','08f915b','-o',d/'pilot.tar'],check=True)
    run('tar','xf','pilot.tar')
    git=Path(sp.check_output(['git','rev-parse','--absolute-git-dir'],text=True).strip())
    run('git','init','-q')
    run('git','add','-f','scene','studio','personaggi','prove','dam2','package.json','package-lock.json')
    (d/'.git/objects/info/alternates').write_text(str(git/'objects')+'\n')
    shutil.copytree(src/'node_modules',d/'node_modules',symlinks=True)
    for f in [*(src/'studio/dam').glob('*-thumbnail.*'),src/'studio/dam/arredi-thumbs.json']:
        shutil.copyfile(f,d/'studio/dam'/f.name)
    run('python','-u','dam2/bench.py')
sp.run(['python','-u','dam2/compare.py'],check=True)
