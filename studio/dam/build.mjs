import {build} from 'esbuild'
import fs from 'node:fs'
const js=(await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
fs.writeFileSync('render.html','<canvas></canvas><script>'+js+'</script>')
if(fs.existsSync('page.html')){
const demos=Object.fromEntries(['Fossil','Banco','Gruppo'].map(name=>[name,fs.readFileSync('../'+(name==='Fossil'?'scout':'turno')+'/'+name+'.html').toString('base64')]))
const refs=JSON.parse(fs.readFileSync('riferimenti/catalogo.json'))
refs.assets=[]; // Legacy pixel-art references are not embedded in the new DAM.
const data=JSON.parse(fs.readFileSync('cards.json'))
fs.writeFileSync('CastDAM.html',fs.readFileSync('page.html','utf8').replace('/*REFS*/',()=>JSON.stringify(refs)).replace('/*DEMOS*/',()=>JSON.stringify(demos)).replace('/*CARDS*/',()=>JSON.stringify(data)).replace('/*APP*/',()=>js))
}
