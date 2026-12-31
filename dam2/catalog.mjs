import fs from 'node:fs'
export function catalog({archive,latest,currentLogos,refs,demos,data,js},emit){
 const decode=s=>Buffer.from(s,'base64')
 const page=s=>emit('html',decode(s))
 function image(s){
  if(!s)return s
  const [type,b]=s.split(',')
  return emit(type.includes('svg')?'svg':type.includes('png')?'png':'webp',decode(b))
 }
 for(const item of latest){item.html=page(item.html);item.image=image(item.image)}
 for(const k in demos)demos[k]=page(demos[k])
 for(const k in archive.thumbs)archive.thumbs[k]=image(archive.thumbs[k])
 for(const row of [...archive.stazioni,...archive.oggetti])row.push(emit('webp',decode(row.pop())))
 archive.showroom=page(archive.showroom)
 const source={archive,latestAssets:latest,logoAssets:currentLogos,refs,previews:demos,pics:data.map(image)}
 let view=fs.readFileSync('studio/dam/page.html','utf8').split('<script>')[1].split('</script>')[0]
  .replace(/const (refs|logoAssets|archive|latestAssets|pics)=.*;/g,'')
  .replace('const previews=/*DEMOS*/,','const ')
  .replaceAll("data:image/webp;base64,","")
  .replace(/new TextDecoder\(\).decode\(Uint8Array.from\(atob\((.*?)\),c=>c.charCodeAt\(0\)\)\)/g,'(await loadPage($1))')
  .replaceAll('onclick=()=>','onclick=async()=>')
 view=view.replace("for(const label of signs?", "card.dataset.asset='stazioni:'+key;for(const label of signs?")
  .replace("card.querySelector('img').src=", "card.dataset.asset='oggetti:'+id;card.querySelector('img').src=")
  .replace("if(archive.thumbs[id])","card.dataset.asset='arredi:'+id;if(archive.thumbs[id])")
 if(view.includes('atob(')||view.includes('/*'))throw Error('DAM template changed')
 view=`async function loadPage(url){const r=await fetch(url);if(!r.ok)throw Error(url);return r.text()}\n`+view
 return {data:emit('js','const {archive,latestAssets,logoAssets,refs,previews,pics}='+JSON.stringify(source)),view:emit('js',view),app:emit('js',js)}
}
