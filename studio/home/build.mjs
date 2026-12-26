import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {gzipSync} from 'node:zlib'
const paths={dam:'studio/dam/CastDAM',cast:'studio/cast/Cast-Studio-01',parker:'personaggi/parker/Parker-004-03',consuelo:'personaggi/consuelo/Consuelo-Passerella04',twins:'personaggi/gemelli/Gemelli06',clerks:'studio/turno/Turno08',test:'prove/parker15b/Parker15B',pub:'scene/fist-fuel/FistAndFuel'}
const packed=Object.fromEntries(Object.entries(paths).map(([id,path])=>[id,gzipSync(read('../../'+path+'.html')).toString('base64')]))
const template=read('page.html','utf8').replace('/*ARREDI*/',()=>read('arredi.js','utf8'))
// Optional private text snapshot for the personal preview only.
const readings=process.env.TGB_READINGS ? JSON.parse(read(process.env.TGB_READINGS,'utf8')) : {}
write('GameStudio.html',template.replace('/*READINGS*/{}',()=>JSON.stringify(readings).replaceAll('<','\\u003c')).replace('/*MODELS*/',()=>read('../dam/cards.json','utf8')).replace('/*PACK*/',()=>JSON.stringify(packed)))
