import {gunzipSync} from 'node:zlib'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync as run} from 'node:child_process'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {catalog} from './catalog.mjs'

const cache='.dam2/', out=cache+'stage/', state=cache+'state.json'
const read=f=>fs.readFileSync(f), json=f=>JSON.parse(read(f))
const hash=b=>createHash('sha256').update(b).digest('hex')
const previous=fs.existsSync(state)?json(state):{}
fs.mkdirSync(out,{recursive:true})
const files={}, modules={}, inputs={}, rebuilt=[]
function emit(ext,b){
 const digest=hash(b), name=digest+'.'+ext
 if(!fs.existsSync(out+name)||hash(read(out+name))!==digest)fs.writeFileSync(out+name,b)
 files[name]=digest
 return name
}
const tracked=run('git',['ls-files','-z','--cached','--others','--exclude-standard']).toString().split('\0')
for(const f of tracked.filter(f=>/^(scene\/station01|studio|personaggi|prove|dam2)\/|^package.*json$/.test(f)&&!f.endsWith('.md')))
 inputs[f]=fs.existsSync(f)?hash(read(f)):null
const changed=Object.keys({...previous.inputs,...inputs}).filter(f=>inputs[f]!==previous.inputs?.[f])
function risk(f){
 if(f==='dam2/revisions.json')return 1
 if(f==='dam2/layout.json')return 3
 if(f==='dam2/instances.json')return 2
 if(f==='dam2/ceiling.json'||/\.(webp|png)$/.test(f))return 1
 if(f==='dam2/placements.json'||/\/(cash-register|hell-equipment|hell-diner-seating|safety-signs).js$/.test(f))return 2
 if(/^scene\/station01\/(hell-|skins\/|layouts|desert-)/.test(f))return 3
 return 4
}
// A second build cannot lower the test tier of an unverified change.
const checked=fs.existsSync(cache+'checked.json')?json(cache+'checked.json').inputs:{}
const pending=Object.keys({...checked,...inputs}).filter(f=>inputs[f]!==checked[f])
let level=Math.max(1,...pending.map(risk))
const placements=json('dam2/placements.json'),ceiling=json('dam2/ceiling.json')
assert([placements.board64,placements.board74].every(Number.isFinite))
assert(Array.isArray(placements.objects))
for(const o of placements.objects)assert(o.id===51&&[o.x,o.z,o.angle].every(Number.isFinite)&&Math.abs(o.x)<34&&o.z>=-24&&o.z<=40)
assert(ceiling.length===3&&ceiling.every(([c,...rect])=>/^#[a-f0-9]{6}$/i.test(c)&&rect.length===4&&rect.every(Number.isFinite)))
const instances=json('dam2/instances.json'),library=json('dam2/library.json')
assert.deepEqual(Object.keys(instances),['HELL-PALMA-001'])
const palm=instances['HELL-PALMA-001']
assert(palm.model===108&&library[palm.model].factory==='desertProp')
assert([palm.x,palm.z,palm.angle,palm.scale].every(Number.isFinite))
assert(palm.x>=15.8&&palm.x<=16.15&&palm.z>=-6.44&&palm.z<=-6.1&&palm.scale>0&&palm.scale<=4)
const layout=json('dam2/layout.json')
assert.deepEqual(Object.keys(layout).sort(),['furniture','markings','paint','plants','posts','pumpX'])
for(const group of ['furniture','markings','plants','posts']){
 for(const [key,override] of Object.entries(layout[group])){
  assert(/^[a-zA-Z0-9 ]+-[1-9][0-9]*$/.test(key))
  for(const [field,value] of Object.entries(override)){
   assert(['x','z','angle'].includes(field)&&Number.isFinite(value)&&Math.abs(value)<=60)
  }
 }
}
assert(layout.pumpX.length===3&&layout.pumpX.every(x=>Number.isFinite(x)&&Math.abs(x)<=.25))
assert([layout.paint.line,layout.paint.text].every(c=>/^#[a-f0-9]{6}$/i.test(c)))
assert(Number.isFinite(layout.paint.wear)&&layout.paint.wear>=0&&layout.paint.wear<=2)
for(const group of ['furniture','markings','plants','posts']){
 assert(layout[group]&&typeof layout[group]==='object'&&!Array.isArray(layout[group]))
 for(const row of Object.values(layout[group]))assert(row&&typeof row==='object'&&!Array.isArray(row)&&Object.keys(row).length)
}
const config=emit('json',JSON.stringify({placements,ceiling,instances,layout}))
const full=changed.some(f=>/^package|^dam2\/.*mjs$/.test(f))
const require=createRequire(import.meta.url)
const entry='scene/station01/main.js'
const queue=new Set([entry]),imports={}
for(const f of queue){
 const old=previous.modules?.[f], source=read(f), key=hash(source)
 let record=old
 if(full||key!==old?.key||!fs.existsSync(out+old.file)||hash(read(out+old.file))!==filesDigest(old.file)){
  const deps=[]
  const result=await build({entryPoints:[f],bundle:true,format:'esm',minify:true,write:false,
   plugins:[{name:'links',setup(ctx){
    ctx.onResolve({filter:/.*/},arg=>{
     if(arg.kind==='entry-point')return
     const target=arg.path==='three'?'node_modules/three/build/three.module.js':path.relative('.',require.resolve(arg.path.startsWith('.')?path.resolve(arg.resolveDir,arg.path):arg.path))
     assert(!target.startsWith('..'))
     deps.push(target)
     return {path:'tgb/'+target,external:true}
    })
   }}]})
  record={key,deps,file:emit('js',result.outputFiles[0].contents)}
  rebuilt.push(f)
 }
 modules[f]=record
 files[record.file]=filesDigest(record.file)
 imports['tgb/'+f]='./'+record.file
 for(const dep of record.deps)queue.add(dep)
}
function filesDigest(name){return name.split('.')[0]}
const pump=emit('txt',read('studio/dam/extra/hell-pump-11.glb').toString('base64'))
const loader=`<script type="importmap">${JSON.stringify({imports})}</script>
<script type="module">
const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return r};
globalThis.dam54=await (await get("${config}")).json();
globalThis.TGB_HELL_PUMP_BASE64=await (await get("${pump}")).text();
await import("tgb/${entry}");
</script>`
const station=emit('html',read('scene/station01/page.html').toString().replace('<script src="game.js"></script>',()=>loader))
const legacy=cache+'catalog.json'
// Follow imports of reusable models into the legacy showroom adapter.
function closure(roots,graph){
 const seen=new Set(roots)
 for(const name of seen)for(const dep of graph[name]?.deps??[])seen.add(dep)
 return seen
}
const consumers=new Set(pending)
for(const name of consumers){
 for(const [parent,m] of Object.entries(modules)){
  if(m.deps.includes(name))consumers.add(parent)
 }
}
const shared=closure(['scene/station01/hell-furnishings.js','scene/station01/hell-portal-v10.js'],modules)
// Models used outside the HELL-specific graph require regression coverage.
for(const f of pending){
 const parents=Object.keys(modules).filter(name=>modules[name].deps.includes(f))
 if(parents.some(name=>/\/(master|navigation|camera|identities)\.js$/.test(name)))level=4
}
const dirty=changed.filter(f=>!f.startsWith('dam2/')&&!f.startsWith('scene/station01/'))
const validCatalog=fs.existsSync(legacy)&&hash(read(legacy))===previous.catalogHash
if(full||dirty.length||!validCatalog||changed.some(f=>shared.has(f)||f.endsWith('/hell-showroom.js'))){
 for(const cwd of ['personaggi/parker','personaggi/consuelo','personaggi/gemelli','personaggi/commessi','prove/parker15b','studio/cast','studio/hell','studio/scout','studio/turno']){
  if(full||!previous.inputs||!validCatalog||dirty.some(f=>f.startsWith(cwd+'/')||f.startsWith('personaggi/')))run(process.execPath,['build.mjs'],{cwd})
 }
 run(process.execPath,['build.mjs'],{cwd:'studio/dam',env:{...process.env,DAM2_CATALOG:path.resolve(legacy)}})
 rebuilt.push('catalog')
}
// One content-addressed copy per historical dependency, shared with live modules.
const historyFiles=JSON.parse(gunzipSync(read('dam2/history.json.gz')))
for(const [name,body] of Object.entries(historyFiles)){
 assert(/^[a-f0-9]{64}\.(html|js|json|txt)$/.test(name))
 assert.equal(emit(name.split('.')[1],body),name)
}
const revisions=json('dam2/revisions.json')
const statuses=['In lavorazione','In revisione','Approvato','Definitivo','Archiviato']
for(const rows of Object.values(revisions)){
 assert(rows.length&&new Set(rows.map(r=>r.version)).size===rows.length)
 for(const r of rows){
  assert(statuses.includes(r.status)&&r.version)
  if(['Approvato','Definitivo'].includes(r.status))assert(r.authorization?.trim())
  if(r.page){
   assert(/^[a-f0-9]{64}\.html$/.test(r.page)&&files[r.page])
   for(const name of read(out+r.page).toString().match(/[0-9a-f]{64}\.(json|js|txt)/g)??[])assert(files[name])
  }
 }
}
const models={}
for(const [id,[zone,name]] of Object.entries(json('scene/station01/hell-approved.json'))){
 const source=library[id]?.source??([82,83,84,102,103,104,105,106,107].includes(+id)?'scene/station01/desert-props.js':'scene/station01/hell-furnishings.js')
 assert(inputs[source])
 models[id]={name,zone,source,version:inputs[source],module:modules[source].file}
}
models['pump-11']={name:'Pump 11',source:'studio/dam/extra/hell-pump-11.glb',version:inputs['studio/dam/extra/hell-pump-11.glb'],file:pump}
const registry=emit('json',JSON.stringify(models))
const sourceCatalog=json(legacy)
const current=revisions['stazioni:hell'][0]
const hell=sourceCatalog.archive.stazioni.find(row=>row[0]==='hell')
hell[2]='Vestizione '+current.version+' · V04'
if(current.version!=='54F')hell[3]=current.description??('Vestizione '+current.version)
const ui=catalog(sourceCatalog,emit)
ui.review=emit('js','const revisions='+JSON.stringify(revisions)+',statuses='+JSON.stringify(statuses)+';\n'+read('dam2/review.js'))
const manifest={schema:1,station,config,registry,ui,files,template:inputs['studio/dam/page.html']}
const release=emit('json',JSON.stringify(manifest))
const html=read('studio/dam/page.html').toString().split('<script>')[0]
 .replace('/*BUILD_VERSION*/','2.1 · '+release.slice(0,8))+
 `<script>const stationPage="${station}",modelLibrary="${registry}"</script><script src="${ui.data}"></script><script src="${ui.view}"></script><script src="${ui.app}"></script><script src="${ui.review}"></script><script>if(location.hash==='#scout03f')openCard(6)</script></html>`
fs.writeFileSync(out+'index.html',html)
fs.writeFileSync(out+'metrics.json','[]')
fs.writeFileSync(state,JSON.stringify({inputs,modules,catalogHash:hash(read(legacy)),release,level,changed,pending,affected:[...consumers],rebuilt,index:hash(html)}))
console.log({release,level,rebuilt:rebuilt.length,files:Object.keys(files).length})
