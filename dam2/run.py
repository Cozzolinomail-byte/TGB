"""Run from repository root. Only successful releases enter the local KPI log."""
import json,subprocess,time,sys
from pathlib import Path
root=Path('.dam2')
def read(p):return json.loads(p.read_text())
def timed(*cmd):
    start=time.monotonic()
    subprocess.run(cmd,check=True)
    return round(time.monotonic()-start,3)
if sys.argv[1:] not in ([],["--full"]):raise SystemExit("Use run.py [--full]")
build=timed('node','dam2/build.mjs')
state=read(root/'state.json')
stage=root/'stage'
release=state['release']
files=read(stage/release)['files']
public=root/'public'
test=timed(sys.executable,'-u','dam2/check.py',*sys.argv[1:])
publish=timed(sys.executable,'dam2/publish.py')
log=public/'metrics.json'
rows=read(log) if log.exists() else []
rows.append(dict(date=time.strftime('%Y-%m-%d %H:%M',time.gmtime()),release=release[:8],
 level=4 if '--full' in sys.argv else state['level'],build=build,test=test,publish=publish,
 rebuilt=len(state['rebuilt']),reuse=round(100*(1-read(root/'published-count.json')/len(files)),2),
 mb=round(sum((stage/f).stat().st_size for f in files)/1e6,2),frames=read(root/'frame.json'),ready=read(root/'ready.json')))
tmp=log.with_suffix('.tmp')
tmp.write_text(json.dumps(rows))
tmp.replace(log)
print(rows[-1])
