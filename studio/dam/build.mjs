import {build} from 'esbuild'
import fs from 'node:fs'
const js=(await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
fs.writeFileSync('render.html','<canvas></canvas><script>'+js+'</script>')
if(fs.existsSync('page.html')){
const data=JSON.parse(fs.readFileSync('cards.json'))
fs.writeFileSync('CastDAM.html',fs.readFileSync('page.html','utf8').replace('/*CARDS*/',()=>JSON.stringify(data)).replace('/*APP*/',()=>js))
}
