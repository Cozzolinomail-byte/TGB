import * as T from "three";
import {signSpecs} from "./safety-signs.js";

// Census of actual scene instances, not the catalogue of unique models.
// Position is captured once for stable IDs; moving doors are framed at their current world transform.
export function mountSignCensus({scene,world,layout,canvas,store,focus,showPlan,leave,canShow}){
 if(layout!=="hell")return null;
 const names={64:"Lavagna promozionale",74:"Lavagna promozionale",81:"KEEP OFF LANDSCAPING",95:"ENTER",96:"EXIT",97:"ONE WAY",98:"STOP",99:"DIESEL ONLY",100:"NO PARKING",101:"CAR WASH",109:"SPEED LIMIT 5 MPH",110:"TRUCK PARKING",113:"ROUTE 69 · dismesso",114:"MOTOR OIL · dismesso",115:"AUTO PARTS · dismesso",116:"LUBE CHANGE · dismesso",117:"SQUIRT · dismesso",118:"Tabellone prezzi"};
 const isSign=id=>Object.hasOwn(names,id)||Object.hasOwn(signSpecs,id);
 const entries=[],counts={};
 scene.updateMatrixWorld(true);
 scene.traverse(m=>{
  const id=m.userData.id;
  if(!isSign(id)||!m.isGroup)return;
  // Only top-level prop instances; do not count nested copies or separate pole geometry.
  for(let p=m.parent;p&&p!==scene;p=p.parent)if(isSign(p.userData.id))return;
  const pos=m.getWorldPosition(new T.Vector3()),box=new T.Box3().setFromObject(m),spec=signSpecs[id];
  const road=[95,96,97,98,99,101,110].includes(id);
  const target=box.getCenter(new T.Vector3());
  if(road){target.copy(pos);target.y+=id===98?1.66:1.61;target.add(new T.Vector3(0,0,.075).applyQuaternion(m.getWorldQuaternion(new T.Quaternion())));}
  if(id===118){target.copy(pos);target.y+=2.32;target.add(new T.Vector3(0,0,.075).applyQuaternion(m.getWorldQuaternion(new T.Quaternion())));}
  const local=m.worldToLocal(target.clone()),key=layout+"-"+id+"-"+(counts[id]=(counts[id]||0)+1);
  const zone=pos.z>=20.1?"Spartitraffico / strada":pos.z<-6?"Retro":pos.x>7.5&&pos.z<1?"Lavaggio":pos.x>=world.size.left&&pos.x<=7.5&&pos.z<world.size.front?(pos.z<world.size.split?(pos.x<(world.size.bathEnd??world.size.divider)?"Bagno":"Magazzino"):"Negozio"):"Piazzale";
  entries.push({key,id,m,local,zone,name:names[id]||[spec.head,...spec.lines].join(" "),initial:pos.toArray().map(n=>+n.toFixed(3)),road:road||!!m.userData.roadPost});
 });
 entries.sort((a,b)=>a.zone.localeCompare(b.zone,"it")||a.id-b.id||a.initial[0]-b.initial[0]||a.initial[2]-b.initial[2]);
 entries.forEach((e,i)=>e.number=i+1);
 if(!entries.length)return null;
 const storageKey="tgb.sign-census."+layout+".54";
 let decisions={};try{decisions=JSON.parse(store.getItem(storageKey)||"{}")||{}}catch{}
 let selected=0,opened=false,overview=false,auditRun=0;
 const audits=new Map();
 const el=(tag,txt)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;return a;};
 const button=(txt,fn)=>{const b=el("button",txt);b.type="button";b.onclick=fn;return b;};
 const css=el("style");css.textContent=`
 #signCensus[hidden],#censusPins[hidden],#censusExport[hidden]{display:none!important}
 #signCensus{position:fixed;z-index:45;bottom:12px;left:8px;right:8px;max-width:620px;margin:auto;background:#fffdf6;color:#242321;padding:10px 12px;border:1px solid #c9c4b8;border-radius:14px;box-shadow:0 3px 20px #0004;font:13px/1.35 Arial,sans-serif}
 #signCensus .cRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
 #signCensus button{font:600 12px/1.2 Arial;padding:7px 9px;border:1px solid #ccc6b8;border-radius:8px;background:#fff;color:#222;min-height:32px}
 #signCensus button.active{background:#242321;color:white;border-color:#242321}
 #signCensus select,#signCensus textarea{min-width:0;width:100%;font:13px Arial;color:#222;background:white;border:1px solid #cbc5b7;border-radius:7px;padding:7px;box-sizing:border-box}
 #signCensus select{flex:1}
 #signCensus textarea{height:44px;resize:vertical}
 #signCensus .cTitle{font-weight:bold;font-size:14px;flex:1}
 #signCensus .cInfo{font-size:12px;color:#625b50;margin:3px 0}
 #censusPins{position:fixed;inset:0;pointer-events:none;z-index:35;overflow:hidden}
 #censusPins button{position:absolute;pointer-events:auto;min-width:28px;height:28px;border-radius:50%;border:2px solid white;background:#353331;color:white;font:700 11px Arial;transform:translate(-50%,-50%);box-shadow:0 1px 5px #0007;padding:0}
 #censusPins button.done{background:#326b53}\n #censusPins button[hidden]{display:none!important}
 #censusExport{height:100px!important}
 @media(max-width:600px){#signCensus{bottom:8px;left:5px;right:5px;padding:7px 9px}#signCensus button{font-size:11px;padding:6px;min-height:30px}}
 `;document.head.append(css);
 const panel=el("section");panel.id="signCensus";panel.hidden=true;panel.setAttribute("aria-label","Censimento segnaletica");
 const row=()=>{const r=el("div");r.className="cRow";panel.append(r);return r;};
 const header=row(),title=el("div");title.className="cTitle";header.append(title,button("Pianta",()=>{overview=true;showPlan();refresh();}),button("Chiudi",close));
 const picker=row(),select=el("select");select.setAttribute("aria-label","Seleziona cartello");
 for(const e of entries){const opt=el("option",String(e.number).padStart(2,"0")+" · "+e.name+" · "+e.zone);opt.value=e.key;select.append(opt);}
 select.onchange=()=>choose(entries.findIndex(e=>e.key===select.value));
 picker.append(button("‹",()=>choose((selected+entries.length-1)%entries.length)),select,button("›",()=>choose((selected+1)%entries.length)));
 const info=el("div");info.className="cInfo";panel.append(info);
 const audit=el("div");audit.className="cInfo";panel.append(audit);
 const actions=row(),statuses=["OK","Spostare","Modificare","Eliminare"],statusButtons=statuses.map(s=>button(s,()=>{const e=entries[selected],d=decisions[e.key]||{};decisions[e.key]={...d,status:d.status===s?"":s};save();refresh();}));actions.append(...statusButtons);
 const note=el("textarea");note.placeholder="Nota: posizione, orientamento, testo…";note.setAttribute("aria-label","Nota sul cartello");panel.append(note);
 note.oninput=()=>{const e=entries[selected];decisions[e.key]={...decisions[e.key],note:note.value};save();};
 const footer=row(),progress=el("span");progress.style.flex="1";const auditButton=button("Controlla tutti",auditAll);footer.append(progress,auditButton,button("Inquadra",()=>choose(selected)),button("Esporta",exportNotes));
 const output=el("textarea");output.id="censusExport";output.readOnly=true;output.hidden=true;panel.append(output);
 document.body.append(panel);
 const pins=el("div");pins.id="censusPins";pins.hidden=true;document.body.append(pins);
 const markers=entries.map((e,i)=>{const b=button(String(e.number),()=>choose(i));b.title=e.name;b.setAttribute("aria-label","Cartello "+e.number+" "+e.name);pins.append(b);return b;});
 const trigger=button("Cartelli ("+entries.length+")",open);trigger.id="signCensusOpen";document.getElementById("tools").append(trigger);
 const ray=new T.Raycaster(),V=T.Vector3;
 const parentVisible=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true;};
 function targetFor(e){return e.m.localToWorld(e.local.clone());}
 function normalFor(e){return new V(0,0,1).applyQuaternion(e.m.getWorldQuaternion(new T.Quaternion())).normalize();}
 function occluders(e){
  const list=[];
  scene.traverse(m=>{if(!m.isMesh||!parentVisible(m)||m===e.m)return;for(let p=m.parent;p;p=p.parent)if(p===e.m)return;
   if(m.userData.kind==="glass"||m.type==="Reflector"||m.name==="Vetrata curva · interno trasparente")return;
   const mats=Array.isArray(m.material)?m.material:[m.material];if(mats.every(a=>a?.transparent&&(a.opacity<.85||a.depthWrite===false)))return;
   list.push(m);
  });return list;
 }
 function viewFor(e){
  const t=targetFor(e),n=normalFor(e),side=new V(n.z,0,-n.x),out=e.road?5:2.1, eye=e.road?1.4:1.65;
  const list=occluders(e),options=[];
  for(const [d,offset] of [[out,0],[out*.65,0],[out,.7],[out,-.7],[out*1.35,0]]){
   const p=t.clone().addScaledVector(n,d).addScaledVector(side,offset);p.y=world.ground(p.x,p.z)+eye;
   const delta=t.clone().sub(p);ray.set(p,delta.clone().normalize());ray.far=Math.max(.02,delta.length()-.08);
   const hit=ray.intersectObjects(list,false).find(h=>h.distance>.04);
   options.push({p,t,hit,walkable:e.road||world.free(p.x,p.z,world.ground(p.x,p.z))});
  }
  const best=options.find(o=>!o.hit&&o.walkable)||options.find(o=>!o.hit)||options[0];
  const obstruction=options[0].hit;
  return {point:best.p,target:t,report:obstruction?("Vista frontale: ostacolo rilevato · "+(obstruction.object.name||obstruction.object.parent?.name||"geometria")+(best.hit?" · nessuna vista libera campionata":" · vista alternativa disponibile")):"Vista frontale: raggio libero al centro del cartello",blocked:!!obstruction};
 }
 function save(){store.setItem(storageKey,JSON.stringify(decisions));}
 function refresh(){
  const e=entries[selected],d=decisions[e.key]||{};
  title.textContent="Cartello "+e.number+" / "+entries.length;select.value=e.key;
  info.textContent=e.name+" · "+e.zone+" · "+(e.m.userData.mount|| (e.road?"su palo":"supporto proprio"));
  note.value=d.note||"";statusButtons.forEach((b,i)=>b.classList.toggle("active",d.status===statuses[i]));
  progress.textContent=entries.filter(e=>decisions[e.key]?.status).length+"/"+entries.length+" valutati";
  markers.forEach((b,i)=>b.classList.toggle("done",!!decisions[entries[i].key]?.status));
  pins.hidden=!opened||!overview;
 }
 function choose(i){if(i<0)return;selected=i;overview=false;output.hidden=true;scene.updateMatrixWorld(true);
  const v=viewFor(entries[i]);audits.set(entries[i].key,{report:v.report,blocked:v.blocked});audit.textContent=v.report+" (stima geometrica, non verifica del testo)";
  focus(v.target,v.point);refresh();
 }
 function open(){opened=true;overview=false;panel.hidden=false;choose(selected);}
 function close(){auditRun++;auditButton.textContent="Controlla tutti";auditButton.onclick=auditAll;opened=false;overview=false;panel.hidden=true;pins.hidden=true;leave();}
 function auditAll(){
  const run=++auditRun;let i=0,blocked=0;auditButton.textContent="Interrompi";
  auditButton.onclick=()=>{auditRun++;auditButton.textContent="Controlla tutti";auditButton.onclick=auditAll;};
  function next(){
   if(run!==auditRun||!opened){auditButton.onclick=auditAll;return;}
   scene.updateMatrixWorld(true);
   const e=entries[i],v=viewFor(e);audits.set(e.key,{report:v.report,blocked:v.blocked});if(v.blocked)blocked++;
   markers[i].style.outline=v.blocked?"2px solid #d88a26":"";
   i++;audit.textContent="Controllo "+i+"/"+entries.length+" · "+blocked+" possibili ostacoli";
   if(i<entries.length){requestAnimationFrame(next);return;}
   auditButton.textContent="Controlla tutti";auditButton.onclick=auditAll;
   audit.textContent="Controllo preliminare: "+blocked+" viste frontali con ostacoli su "+entries.length+". Inquadra per verificare.";
  }
  requestAnimationFrame(next);
 }
 function payload(){return {version:"HELL 54 · censimento",layout,units:"m",signs:entries.map(e=>({number:e.number,key:e.key,asset:e.id,name:e.name,zone:e.zone,xyz:e.initial,mount:e.m.userData.mount||null,visibility:audits.get(e.key)||null,...(decisions[e.key]||{})}))};}
 async function exportNotes(){const json=JSON.stringify(payload(),null,2);output.value=json;output.hidden=false;output.focus();output.select();try{await navigator.clipboard.writeText(json);progress.textContent="JSON copiato"}catch{progress.textContent="Seleziona e copia il JSON";}}
 function frame(camera,plan){
  if(!opened)return;
  if(!canShow()){close();return;}
  pins.hidden=!plan;
  if(!plan)return;
  const rect=canvas.getBoundingClientRect(),placed=[];
  for(let i=0;i<entries.length;i++){
   const e=entries[i],v=targetFor(e).project(camera),m=markers[i];
   if(v.x<-1||v.x>1||v.y<-1||v.y>1||Math.abs(v.z)>1){m.hidden=true;continue;}
   const x=rect.left+(v.x+1)*rect.width/2,y=rect.top+(1-v.y)*rect.height/2;
   let dx=0,dy=0;for(let j=0;j<20&&placed.some(([a,b])=>Math.hypot(a-x-dx,b-y-dy)<29);j++){const r=31+Math.floor(j/8)*29,a=j*Math.PI/4;dx=r*Math.cos(a);dy=r*Math.sin(a);}
   placed.push([x+dx,y+dy]);m.hidden=false;m.style.left=(x+dx)+"px";m.style.top=(y+dy)+"px";
  }
 }
 document.documentElement.dataset.signCensusCount=String(entries.length);
 return {frame,payload,open,close,get opened(){return opened;}};
}
