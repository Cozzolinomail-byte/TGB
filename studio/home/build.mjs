import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {gzipSync} from 'node:zlib'
const paths={dam:'studio/dam/CastDAM',cast:'studio/cast/Cast-Studio-01',parker:'personaggi/parker/Parker-004-03',consuelo:'personaggi/consuelo/Consuelo-Passerella04',twins:'personaggi/gemelli/Gemelli06',clerks:'personaggi/commessi/Commessi05',test:'prove/parker15b/Parker15B',pub:'scene/fist-fuel/FistAndFuel'}
const packed=Object.fromEntries(Object.entries(paths).map(([id,path])=>[id,gzipSync(read('../../'+path+'.html')).toString('base64')]))
const template=read('page.html','utf8')
write('GameStudio.html',template.replace('/*MODELS*/',()=>read('../dam/cards.json','utf8')).replace('/*PACK*/',()=>JSON.stringify(packed)))
