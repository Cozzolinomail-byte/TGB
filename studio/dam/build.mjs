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
const stationThumbs=JSON.parse(fs.readFileSync('../station-preview/rendered-thumbnails.json','utf8'))
const showroom=(await build({entryPoints:[dist+'../hell-showroom.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
const showroomPage='<!doctype html><html lang="it"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow:hidden}</style><body><script>'+showroom.replaceAll('</script','<\\/script')+'</script></body></html>'
fs.writeFileSync('arredi-render.html',showroomPage)
archive.showroom=Buffer.from(showroomPage).toString('base64')
archive.props=JSON.parse(fs.readFileSync('../../scene/station01/hell-approved.json'))
archive.thumbs=fs.existsSync('arredi-thumbs.json')?JSON.parse(fs.readFileSync('arredi-thumbs.json')):{}
archive.insegne=[]
for(const card of archive.stazioni){
 card[2]=card[0]==='04'?'Master 04 · V04':card[0]==='hell'?'Vestizione 54B · V04':'Ambiente V04';
 if(card[0]==='04')card[3]='Base comune · proporzioni V03 approvate: autoarticolato 14,99 × 2,33 × 3,65 m; pensilina quota 4,95 m.';
 if(card[0]==='hell'){card[1]="HELL'S";card[3]='Patch 54B · segnaletica a terra ricostruita dalla pianta annotata: stalli contrapposti a ovest, frecce e scritte, raccordo libero. Mantiene i 43 cartelli e tutte le correzioni della Vestizione 54.'}
 const updatedThumb=card[0]+'-station-thumbnail.webp';const image=fs.existsSync(updatedThumb)?'data:image/webp;base64,'+fs.readFileSync(updatedThumb).toString('base64'):stationThumbs[card[0]];if(!image?.startsWith('data:image/webp;base64,'))throw Error('Missing current station thumbnail '+card[0]);
 card.push(image.split(',')[1])
}
archive.oggetti=JSON.parse(fs.readFileSync("oggetti.json"))
for(const card of archive.oggetti)card.push(fs.readFileSync("oggetti/"+card[0]+".webp").toString("base64"))
const game=process.env.DAM2_CATALOG?'':fs.readFileSync(dist+'game.js').toString('base64')
const page=process.env.DAM2_CATALOG?'':fs.readFileSync(dist+'index.html','utf8').replace('src="game.js"','src="data:text/javascript;base64,'+game+'"')
const pumpJS=(await build({entryPoints:['extra/hell-pump.mjs'],bundle:true,minify:true,write:false,define:{TGB_GLB_BASE64:JSON.stringify(fs.readFileSync('extra/hell-pump-11.glb').toString('base64'))}})).outputFiles[0].text
const pumpPage=fs.readFileSync('extra/hell-pump.page.html','utf8').replace('/*APP*/',()=>pumpJS)
fs.writeFileSync('pump-render.html',pumpPage.replace('<html lang="it">','<html lang="it" data-thumbnail>'))
const pumpThumb=fs.existsSync('pump-thumbnail.png')?'data:image/png;base64,'+fs.readFileSync('pump-thumbnail.png').toString('base64'):''
const goalpostJS=(await build({entryPoints:['hell-goalpost-viewer.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
const goalpostPage='<!doctype html><html lang="it"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HELL’S · Goalpost v2</title><style>*{box-sizing:border-box}body{margin:0;background:#17242d;color:#fff4db;font:14px system-ui}header{padding:12px;font-weight:700;color:#ffdf00}main{height:calc(100dvh - 106px);min-height:180px}canvas{width:100%;height:100%;display:block;touch-action:none}nav{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;padding:8px}button{border:1px solid #718288;border-radius:20px;background:#283d44;color:#fff4db;padding:8px 12px}</style><header>HELL’S / GOALPOST V2</header><main></main><nav><button id="front">Fronte</button><button id="side">Profilo</button><button id="back">Retro</button><button id="pause">Pausa neon</button></nav><script>'+goalpostJS.replaceAll('</script','<\\/script')+'</script></html>'
fs.writeFileSync('goalpost-render.html',goalpostPage)
const goalpostThumb=fs.existsSync('goalpost-thumbnail.webp')?'data:image/webp;base64,'+fs.readFileSync('goalpost-thumbnail.webp').toString('base64'):''
const currentLogos=[
 ['FOSSIL-FOOL-v12 Cometa','extra/FOSSIL-FOOL-v12.svg'],
 ['GASINO-v04','loghi/GASINO-v04.svg'],
 ['HELLS-v10 derivato dal master','extra/HELLS-v10-derivato.svg'],
 ['EXXHAUST-v13','loghi/EXXHAUST-v13.svg']
].map(([name,file])=>[name,fs.readFileSync(file,'utf8')])
const latest=[
 ['insegne','FOSSIL FOOL · Rotating Sign 01','Approvato','Insegna bifacciale rotante, logo v12 Cometa.','fossil-sign.html',0],
 ['insegne','GASino · Vertical Sign 05','Approvato','Sei fiches con coreografie luminose indipendenti.','gasino-sign.html',1],
 ['insegne',"HELL'S · Portal Sign v10",'Approvato','Portale C04 bifacciale e neon centrale animato.','hell-portal.html',2],
 ['insegne',"HELL'S · Goalpost Sign v2",'Variante in revisione','Palo a T, lettering e neon originali. Modello condiviso con la stazione.','goalpost',2],
 ['insegne','EXXHAUST · Totem v14','Approvato','Totem ocra, fiori rotanti e scariche localizzate.','exx-totem.html',3],
 ['oggetti',"HELL'S · Distributore 11",'In revisione',"Piede grigio più chiaro, fiamme avvolgenti, testata gialla e bordo rosso. Modello originale presente su tutte e tre le isole della stazione HELL’S.",'pump',-1]
].map(([section,title,status,detail,file,logo])=>({section,title,status,detail,html:(file==='pump'?Buffer.from(pumpPage):file==='goalpost'?Buffer.from(goalpostPage):fs.readFileSync('extra/'+file)).toString('base64'),image:file==='goalpost'&&goalpostThumb?goalpostThumb:logo<0?pumpThumb:'data:image/svg+xml;base64,'+Buffer.from(currentLogos[logo][1]).toString('base64')}))
const version=(process.env.GITHUB_SHA||'locale').slice(0,8)
if(process.env.DAM2_CATALOG){
 fs.writeFileSync(process.env.DAM2_CATALOG,JSON.stringify({archive,latest,currentLogos,refs,demos,data,js}))
}else{
fs.writeFileSync('CastDAM.html',fs.readFileSync('page.html','utf8').replace('/*ARCHIVE*/',()=>JSON.stringify(archive)).replace('/*LATEST_ASSETS*/',()=>JSON.stringify(latest)).replace('/*CURRENT_LOGOS*/',()=>JSON.stringify(currentLogos)).replace('/*BUILD_VERSION*/',()=>version).replace('/*STATION_PAGE*/',Buffer.from(page).toString('base64')).replace('/*REFS*/',()=>JSON.stringify(refs)).replace('/*DEMOS*/',()=>JSON.stringify(demos)).replace('/*CARDS*/',()=>JSON.stringify(data)).replace('/*APP*/',()=>js))
fs.copyFileSync('CastDAM.html',dist+'dam.html')
}
}
