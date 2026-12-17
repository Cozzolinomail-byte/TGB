import fs from 'node:fs';
let page=fs.readFileSync('Turno08.html','utf8').replace('<html ','<html data-group ').replace('Parker &amp; Co.','I commessi').replace('Turno di giorno','I quattro commessi');
page=page.replace('</style>',`#safe{position:fixed;inset:0;z-index:5;background:#f4ebdc;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}#safe img{width:100%;max-height:75vh;object-fit:contain}body.ready #safe{display:none}#safe button{margin:2px}</style><aside id="safe"><strong>Fossil Fool · HELL · GASINO · EXXHAUST</strong><img src="castlive0.png" alt="I quattro commessi"><div>${['Fronte','Vista ¾','Profilo','Retro'].map((name,i)=>`<button onclick="document.querySelector('#safe img').src='castlive${i}.png'">${name}</button>`).join('')}</div><p>Apri due dita per ingrandire</p></aside>`)

for(let i=0;i<4;i++){
 const path='castlive'+i+'.png';
 page=page.replaceAll(path,'data:image/png;base64,'+fs.readFileSync(path).toString('base64'));
}
fs.writeFileSync('Gruppo.html',page);
fs.writeFileSync('Banco.html',page.replace('<html data-group','<html data-group data-counter'));
