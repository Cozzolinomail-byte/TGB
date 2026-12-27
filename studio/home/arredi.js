function arredi(root){
 const groups=[
 ['Bancone e retrobanco','Registratore di cassa con display cliente','POS per carte',null,'Gomme, caramelle e accendini',null,'Macchina per hot dog','Monitor di sorveglianza','Telefono con cavo a spirale','Cestino sotto il banco','Insegna luminosa rossa HELL’S'],
 ['Area vendita','Frigorifero Squirt',null,'Scaffale snack · altezza 1,80 m','Gondola bifacciale auto · vuota','Espositore girevole di occhiali','Cappellini e merchandising','Granite rosse e gialle','Bancomat ATM'],
 ['Nightclub','Pedana circolare','Palo cromato','Banquette diner a ferro di cavallo · vinile rosso','Tavolini cocktail · nero lucido',null,null,'Specchi fumé','Sfera da discoteca','Faretti orientabili','Jukebox'],
 ['Bagno','WC classico in ceramica · seduta ovale','Triplo lavandino e specchi · zona trucco','Asciugamani elettrico','Dispenser di sapone e carta','Distributore di preservativi','Piastrelle bianche con fascia rossa','Graffiti satirici da scrivere insieme'],
 ['Magazzino e personale','Scaffali industriali','Scatoloni e casse di bibite','Armadietto del personale','Carrello pulizie americano · mocio e detergenti','Scrivania amministrativa','Calendario HELL’S','Orologio timbracartellini'],
 ['Autolavaggio','Guide per le ruote','Semaforo di avanzamento','Consolle di comando','Bidoni di detergente','Tubi e lance','Griglie di scolo','Insegna SEXY CAR WASH','Animazione dei tre rulli'],
 ['Piazzale ed esterni','Cestini alle pompe','Secchi con tergivetro','Estintori rossi','Aria compressa','Aspirapolvere a gettoni','Distributore di ghiaccio','Cassonetto sul retro','Posacenere a colonna','Telecamere esterne','Segnaletica dei parcheggi']
 ]
 const key='tgb.hell.arredi.1'
 let n=0, saved=[]
 try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))saved=a}catch{}
 root.innerHTML=`<div id="arredi"><small>HELL’S　/　DIREZIONE ARTISTICA</small>
 <h1>Arredi da scegliere</h1>
 <p>Tocca le voci che approvi. Le altre restano da discutere insieme.</p>
 <div class="scelte"><div><strong id="totale"></strong><br><small id="salvate"></small></div>
 <button id="copia">Copia scelte</button>
 <div role="status" id="esito"></div>
 <textarea hidden readonly aria-label="Scelte da copiare"></textarea></div>
 ${groups.map(([title,...items],i)=>`<details ${i===0?'open':''}><summary>${title} <small></small></summary>${items.map(item=>{n++;if(!item)return '';return `<label><input type="checkbox" value="${n}" ${saved.includes(n)?'checked':''}><b>${String(n).padStart(2,'0')}</b>${item}</label>`}).join('')}</details>`).join('')}</div>`
 const form=root.querySelector('#arredi'),copy=form.querySelector('#copia'),result=form.querySelector('#esito'),fallback=form.querySelector('textarea')
 let ids=[]
 function update(){
  ids=Array.from(form.querySelectorAll(':checked'),el=>Number(el.value))
  for(const d of form.querySelectorAll('details'))d.querySelector('small').textContent=d.querySelectorAll(':checked').length+' / '+d.querySelectorAll('input').length
  form.querySelector('#totale').textContent=ids.length+' di '+form.querySelectorAll('input').length+' approvate'
  copy.disabled=!ids.length
  fallback.hidden=true
  result.textContent=''
  const status=form.querySelector('#salvate')
  try{localStorage.setItem(key,JSON.stringify(ids));status.textContent='Salvate sul dispositivo'}catch{status.textContent='Salvataggio non disponibile'}
 }
 form.onchange=update
 copy.onclick=async()=>{
  const text='HELL’S · Approvo gli arredi '+ids.map(i=>String(i).padStart(2,'0')).join(', ')+'. Le altre voci restano da discutere.'
  try{await navigator.clipboard.writeText(text);result.textContent='Copiato! Incolla il testo nella chat.'}
  catch{fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();result.textContent='Copia il testo selezionato e incollalo nella chat.'}
 }
 update()
}
