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
 if(f==='dam2/ceiling.json'||/\.(webp|png)$/.test(f))return 1
 if(f==='dam2/placements.json'||/\/(cash-register|hell-equipment|hell-diner-seating|safety-signs).js$/.test(f))return 2
 if(/^scene\/station01\/(hell-|skins\/|layouts|desert-)/.test(f))return 3
 return 4
}
const level=Math.max(1,...changed.map(risk))
const placements=json('dam2/placements.json'),ceiling=json('dam2/ceiling.json')
assert([placements.board64,placements.board74].every(Number.isFinite))
assert(Array.isArray(placements.objects))
for(const o of placements.objects)assert(o.id===51&&[o.x,o.z,o.angle].every(Number.isFinite)&&Math.abs(o.x)<34&&o.z>=-24&&o.z<=40)
assert(ceiling.length&&ceiling.every(([c,...rect])=>/^#[a-f0-9]{6}$/i.test(c)&&rect.length===4&&rect.every(Number.isFinite)))
const config=emit('json',JSON.stringify({placements,ceiling}))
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
const dirty=changed.filter(f=>!f.startsWith('dam2/')&&!f.startsWith('scene/station01/'))
if(full||dirty.length||!fs.existsSync(legacy)||changed.some(f=>f.startsWith('scene/station01/')&&/hell-|cash-register|safety-signs|neon/.test(f))){
 for(const cwd of ['personaggi/parker','personaggi/consuelo','personaggi/gemelli','personaggi/commessi','prove/parker15b','studio/cast','studio/hell','studio/scout','studio/turno']){
  if(full||!previous.inputs||dirty.some(f=>f.startsWith(cwd+'/')||f.startsWith('personaggi/')))run(process.execPath,['build.mjs'],{cwd})
 }
 run(process.execPath,['build.mjs'],{cwd:'studio/dam',env:{...process.env,DAM2_CATALOG:path.resolve(legacy)}})
 rebuilt.push('catalog')
}
const ui=catalog(json(legacy),emit)
const manifest={schema:1,station,config,ui,files}
const release=emit('json',JSON.stringify(manifest))
const html=read('studio/dam/page.html').toString().split('<script>')[0]
 .replace('/*BUILD_VERSION*/','2.0 · '+release.slice(0,8))+
 `<script>const stationPage="${station}"</script><script src="${ui.data}"></script><script src="${ui.view}"></script><script src="${ui.app}"></script><script>if(location.hash==='#scout03f')openCard(6)</script></html>`
fs.writeFileSync(out+'index.html',html)
fs.writeFileSync(state,JSON.stringify({inputs,modules,release,level,changed,rebuilt,index:hash(html)}))
console.log({release,level,rebuilt:rebuilt.length,files:Object.keys(files).length})
