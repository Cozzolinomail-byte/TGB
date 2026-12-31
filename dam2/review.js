;(()=>{
 const bar=document.createElement('section')
 bar.id='workflow'
 bar.innerHTML=`<style>
 #workflow{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:16px 0}
 #workflow select,#workflow summary,.versions summary{cursor:pointer;background:#fffdf7;border:1px solid #ccc6b8;color:#29271e;border-radius:12px;padding:12px;font:600 14px Arial}
 #workflow details[open]{width:100%}
 #workflow p{line-height:1.55;margin:9px 0}
 .phase{display:block;width:fit-content;padding:5px 9px;border-radius:12px;background:#efe9dd;font:600 12px Arial;margin:8px 0}
 .phase[data-i="1"]{background:#dcecff;color:#14446c}
 .phase[data-i="2"],.phase[data-i="3"]{background:#deeedc;color:#255834}
 #refs .versions{padding:0;border:none}
 .versions a{display:block;padding:12px 4px;color:#25496a}
 .excluded,#refs details.excluded{display:none!important}
 </style><select aria-label="Stato di produzione"><option value="">Tutti gli stati</option></select>
 <details><summary>Tempi di produzione</summary><div></div></details><output></output>`
 document.querySelector('#areas').after(bar)
 const library=document.createElement('a')
 library.href=modelLibrary;library.download='libreria-HELL.json';library.textContent='Libreria JSON'
 library.style.cssText='font-size:13px;color:#265354'
 bar.append(library)
 const filter=bar.querySelector('select'),host=document.querySelector('#refs')
 for(const s of statuses)filter.add(new Option(s,s))
 function update(){
  const nodes=host.hidden?[...document.querySelectorAll('#grid .card')]:[...host.querySelectorAll('article')]
  for(const node of nodes){
   if(!node.querySelector('.phase')){
    const name=node.querySelector('h2,b')?.textContent
    const key=node.dataset.asset||((host.hidden?'personaggi':location.hash.slice(1))+':'+name)
    const log=revisions[key]
    const meta=node.querySelector('small:not(.art small),.meta span')?.textContent||''
    const status=log?.[0].status||(/approvat[oa]/i.test(meta)?statuses[2]:/in revisione/i.test(meta)?statuses[1]:statuses[0])
    const badge=document.createElement('span')
    badge.className='phase';badge.dataset.i=statuses.indexOf(status);badge.textContent=status
    ;(node.querySelector('.meta')||node).append(badge)
    if(log?.length){
     const history=document.createElement('details')
     history.className='versions'
     history.innerHTML='<summary>Storico · '+log.length+'</summary>'
     for(const r of log){
      const a=document.createElement(r.page?'a':'p')
      if(r.page){a.href=r.page+'?pianta=hell&modo=orbita&tetti=1&vista=esterno&insegna=2';a.target='_blank';a.rel='noopener'}
      a.textContent=r.version+' · '+r.status+(r.page?' ↗':'');history.append(a)
     }
     if(key==='stazioni:hell'){
      const choose=document.createElement('select')
      choose.setAttribute('aria-label','Revisione da confrontare')
      for(const row of log)if(row.page)choose.add(new Option(row.version,row.page))
      if(choose.options.length>1)choose.selectedIndex=1
      const compare=document.createElement('button')
      compare.textContent='Confronta'
      compare.onclick=()=>{
       const panel=document.createElement('dialog')
       panel.style.cssText='width:96vw;height:92dvh;background:#f9f6ec;padding:8px;max-width:none;max-height:none'
       const viewer=document.createElement('iframe')
       viewer.style.cssText='width:100%;height:calc(100% - 62px);border:0;display:block;margin-top:8px'
       const load=url=>viewer.src=url+'?pianta=hell&modo=orbita&tetti=0&vista=esterno&insegna=2&camera=2.48,0.46,22,12,3,-6'
       for(const [label,url] of [['Attuale',stationPage],[choose.selectedOptions[0].text,choose.value],['Chiudi',null]]){
        const button=document.createElement('button')
        button.textContent=label;button.style.cssText='padding:10px;font-size:14px;margin:2px'
        button.onclick=()=>url?load(url):panel.close()
        panel.append(button)
       }
       viewer.title='Confronto HELL'
       panel.append(viewer);document.body.append(panel)
       panel.onclose=()=>panel.remove();panel.showModal();load(stationPage)
      }
      history.append(choose,compare)
     }
     node.append(history)
    }
   }
   const historical=filter.value&&[...node.querySelectorAll('.versions a,.versions p')].some(a=>a.textContent.includes(' · '+filter.value))
   const match=node.querySelector('.phase').textContent===filter.value
   node.classList.toggle('excluded',!!filter.value&&!match&&!historical)
   if(node.querySelector('.versions'))node.querySelector('.versions').open=!!historical&&!match
  }
  for(const group of host.querySelectorAll('details:not(.versions)'))group.classList.toggle('excluded',!!filter.value&&!group.querySelector('article:not(.excluded)'))
  const n=nodes.filter(c=>!c.hidden&&!c.classList.contains('excluded')).length
  bar.querySelector('output').textContent=n?'':'Nessun elemento in questo stato'
 }
 filter.onchange=update
 document.querySelectorAll('#areas a,nav button').forEach(b=>b.addEventListener('click',update))
 update()
 const box=bar.querySelector('details div')
 box.textContent='Nessuna misura disponibile'
 fetch('metrics.json',{cache:'no-store'}).then(r=>r.json()).then(rows=>{
  box.textContent=rows.length?'':'Nessuna misura disponibile'
  for(const r of rows.slice(-10).reverse()){
   const p=document.createElement('p')
   p.textContent=`${r.date} UTC · ${r.release} · L${r.level} · Build ${r.build} s · Test ${r.test} s · Pubblicazione locale ${r.publish} s · ${r.rebuilt} componenti ricompilati · ${r.reuse}% file riusati · ${r.mb} MB · Scena pronta ${r.ready} s · Fotogramma ${r.frames??"—"} ms`
   box.append(p)
  }
 }).catch(()=>{})
})()
