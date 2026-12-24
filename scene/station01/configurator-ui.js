export function mountSkinConfigurator(skin){
const $=s=>document.querySelector(s);
if(!skin){$("#configToggle").hidden=true;return;}
const configPanel=$('#configPanel'), inputs=[...configPanel.querySelectorAll('[data-key]')], preset=$('#preset'), status=$('#status');
const readKey=(o,key)=>key.split('.').reduce((a,k)=>a[k],o);
function sync(){const c=skin.get();for(const e of inputs){const v=readKey(c,e.dataset.key);if(e.type==='checkbox')e.checked=v;else e.value=e.type==='range'?Math.round(v*100):v}$('#logoPct').value=Math.round(c.logoScale*100)+'%';$('#flamePct').value=Math.round(c.flames.height*100)+'%';preset.value=JSON.stringify(c,null,2)}
function toggleConfig(open){configPanel.hidden=!open;$('#configToggle').classList.toggle('on',open);$('#configToggle').setAttribute('aria-expanded',String(open))}
$('#configToggle').onclick=()=>toggleConfig(configPanel.hidden);$('#closeConfig').onclick=()=>toggleConfig(false);
for(const e of inputs)e.oninput=()=>{const c=skin.get(),a=e.dataset.key.split('.'),v=e.type==='checkbox'?e.checked:e.type==='range'?Number(e.value)/100:e.value;if(a.length===1)c[a[0]]=v;else c[a[0]][a[1]]=v;skin.apply(c);sync();status.textContent='Modificato in tempo reale'};
$('#swap').onclick=()=>{const c=skin.get();[c.flames.outer,c.flames.inner]=[c.flames.inner,c.flames.outer];skin.apply(c);sync()};
$('#default').onclick=()=>{skin.reset();sync();status.textContent='Preset iniziale ripristinato'};
$('#copyJSON').onclick=async()=>{preset.focus();preset.select();try{await navigator.clipboard.writeText(preset.value);status.textContent='JSON copiato'}catch{status.textContent='JSON selezionato: usa Copia del dispositivo'}};
$('#importJSON').onclick=()=>{try{const p=JSON.parse(preset.value);if(!p||p.schema!==1||p.station!=='hell')throw Error('Preset HELL schema 1 richiesto');skin.apply(p);sync();status.textContent='Preset applicato'}catch(e){status.textContent='JSON non valido: '+e.message}};
$('#saveLocal').onclick=()=>{try{localStorage.setItem('tgb.hell.skin.v1',JSON.stringify(skin.get()));status.textContent='Salvato su questo dispositivo'}catch{status.textContent='Salvataggio locale bloccato: copia il JSON'}};
$('#loadLocal').onclick=()=>{try{const v=localStorage.getItem('tgb.hell.skin.v1');if(!v){status.textContent='Nessun preset locale';return}skin.apply(JSON.parse(v));sync();status.textContent='Preset locale caricato'}catch{status.textContent='Preset locale non disponibile'}};
sync();


}
