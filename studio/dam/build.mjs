import {build} from 'esbuild'
import fs from 'node:fs'
const js=(await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
fs.writeFileSync('render.html','<canvas></canvas><script>'+js+'</script>')
if(fs.existsSync('page.html')){
const demos=Object.fromEntries(['Fossil','Banco','Gruppo'].map(name=>[name,fs.readFileSync('../'+(name==='Fossil'?'scout':'turno')+'/'+name+'.html').toString('base64')]))
for (const [id,path] of Object.entries({
 Parker:'../../personaggi/parker/Parker-004-03',
 Consuelo:'../../personaggi/consuelo/Consuelo-Passerella04',
 Gemelli:'../../personaggi/gemelli/Gemelli06',
 Turno:'../turno/Turno08',
 Cast:'../cast/Cast-Studio-01'
})) demos[id]=fs.readFileSync(path+'.html').toString('base64')
const refs=JSON.parse(fs.readFileSync('riferimenti/catalogo.json'))
refs.assets=[]; // Legacy pixel-art references are not embedded in the new DAM.
const data=JSON.parse(fs.readFileSync('cards.json'))
const dist='../../scene/station01/dist/'
const archive=JSON.parse(fs.readFileSync('stazioni.json'))
for(const card of Object.values(archive).flat())card.push(fs.readFileSync('viste/'+card[0]+'.webp').toString('base64'))
archive.oggetti=JSON.parse(fs.readFileSync("oggetti.json"))
for(const card of archive.oggetti)card.push(fs.readFileSync("oggetti/"+card[0]+".webp").toString("base64"))
const game=fs.readFileSync(dist+'game.js').toString('base64')
const page=fs.readFileSync(dist+'index.html','utf8').replace('src="game.js"','src="data:text/javascript;base64,'+game+'"')
const pumpJS=(await build({entryPoints:['extra/hell-pump.mjs'],bundle:true,minify:true,write:false,define:{TGB_GLB_BASE64:JSON.stringify(fs.readFileSync('extra/hell-pump-04.glb').toString('base64'))}})).outputFiles[0].text
const pumpPage=fs.readFileSync('extra/hell-pump.page.html','utf8').replace('/*APP*/',()=>pumpJS)
const latest=[
 ['insegne','FOSSIL FOOL · Rotating Sign 01','Approvato · 20 dicembre','Insegna bifacciale rotante, logo v12 Cometa. Asset autonomo.','fossil-sign.html'],
 ['insegne','GASino · Vertical Sign 05','Approvato · 21 dicembre','Sei fiches con coreografie luminose indipendenti. Asset autonomo.','gasino-sign.html'],
 ['stazioni','HELL · Vestizione 01','Studio · 24 dicembre','Ultima vestizione archiviata nello Space. Anteprima separata dal prototipo giocabile.','hell-station.html'],
 ['stazioni','HELL · Configuratore 01','Studio · 24 dicembre','Configuratore originale della vestizione in tempo reale.','hell-config.html'],
 ['oggetti','HELL · Distributore 04','In revisione · 25 dicembre','Modello GLB originale con grafica HELL e ALFA MAIL; non ancora integrato nella stazione.','pump']
].map(([section,title,status,detail,file])=>({section,title,status,detail,html:(file==='pump'?Buffer.from(pumpPage):fs.readFileSync('extra/'+file)).toString('base64')}))
fs.writeFileSync('CastDAM.html',fs.readFileSync('page.html','utf8').replace('/*ARCHIVE*/',()=>JSON.stringify(archive)).replace('/*LATEST_ASSETS*/',()=>JSON.stringify(latest)).replace('/*LATEST_LOGO*/',()=>JSON.stringify(fs.readFileSync('extra/FOSSIL-FOOL-v12.svg','utf8'))).replace('/*STATION_PAGE*/',Buffer.from(page).toString('base64')).replace('/*REFS*/',()=>JSON.stringify(refs)).replace('/*DEMOS*/',()=>JSON.stringify(demos)).replace('/*CARDS*/',()=>JSON.stringify(data)).replace('/*APP*/',()=>js))
fs.copyFileSync('CastDAM.html',dist+'dam.html')
}
