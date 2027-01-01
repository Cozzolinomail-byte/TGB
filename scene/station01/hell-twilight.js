import * as T from "three";

// Sample the existing tubes, so the halo also follows each animated outline.
// Depth testing keeps it behind solid objects. No full-screen bloom pass.
function haloTexture(){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
 const c=canvas.getContext("2d"),gradient=c.createRadialGradient(32,32,0,32,32,32);
 for(const [t,a] of [[0,1],[.22,.54],[.5,.16],[1,0]])gradient.addColorStop(t,"rgba(255,255,255,"+a+")");
 c.fillStyle=gradient;c.fillRect(0,0,64,64);
 return new T.CanvasTexture(canvas);
}
export function twilight(scene,sun,fill,query,world){
 const ambient=scene.children.find(o=>o.isHemisphereLight);
 const sky=scene.getObjectByName("Cielo · gradiente desertico");
 const channels=new Set(),lamps=[],clouds=new Set(),tubes=[],logos=[],frame=[],halos=[];
 const map=haloTexture();
 function light(x,y,z,color,intensity,reach,neon=false){
  const m=new T.PointLight(color,0,reach,2);m.position.set(x,y,z);
  scene.add(m);lamps.push({m,intensity,neon});
 }
 const lenses=world.roofs.find(m=>m.userData.emitters);
 function down(x,y,z,power,reach){
  const beam=new T.SpotLight(0xffedcd,power,reach,.89,.73,2);
  beam.position.set(x,y,z);beam.target.position.set(x,y-1,z);
  scene.add(beam,beam.target);
  return {beam,power};
 }
 const beams=lenses.userData.emitters.map(pos=>down(...pos,32,8));
 const entrance=down(world.size.entry,2.7,world.size.front+.9,7,4.6);
 const prices=new Set(),headers=[],shop=new Set();
 const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const fascia=world.parts.find(m=>m.name==="Pensilina").material[0];
 light(10.75,4.2,1.1,0xff6945,5,4.3,true);
 light(5.94,2.58,-2.36,0xff5634,1.5,2.1,true);
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const mat=m.material;
  if(mat?.userData?.priceLight)prices.add(mat);
  if(mat?.isMeshBasicMaterial&&mat.fog===false&&m.geometry.type==="IcosahedronGeometry")clouds.add(mat);
  if(m.userData.hellRaisedLogo)logos.push(mat);
  const portal=/^(Goalpost v2|Portale v10) · /.test(m.name);
  const wash=m.parent?.name==="SEXY CAR WASH · neon e lettere scatolate";
  if(portal&&m.name.endsWith("struttura"))frame.push([mat,mat.color.clone()]);
  if(portal&&!m.name.endsWith("struttura"))channels.add(mat);
  if(wash&&mat.emissiveIntensity===3.6)tubes.push([mat,mat.color.clone()]);
  const leg=m.name.match(/leg([01])$/);
  if(!(portal&&/(body|hair|leg[01])$/.test(m.name)&&mat.color)&&!(wash&&mat.emissiveIntensity===3.6))return;
  const p=m.geometry.attributes.position,coords=[];
  // One sample per ring, using one shade batch on each portal tube.
  if(portal&&!mat.userData.lightFace)return;
  for(let i=0;i<p.count;i+=portal?6:9)coords.push(p.getX(i),p.getY(i),p.getZ(i));
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(coords,3));
  const red=m.name.endsWith("hair")||(wash&&mat.emissive.g<.1);
  const glow=new T.Points(g,new T.PointsMaterial({map,color:red?0xff4933:0xffaf3c,
   blending:T.AdditiveBlending,transparent:true,opacity:.115,depthWrite:false,
   size:m.parent.name.includes("Mini")?.13:.49,sizeAttenuation:true,toneMapped:false}));
  glow.name="Alone neon";halos.push({glow,parent:m,phase:leg?Number(leg[1])+1:0});
 });
 for(const {glow,parent} of halos)parent.add(glow);
 const controls=document.createElement("fieldset");
 controls.innerHTML='<legend>Illuminazione</legend><label>Luce ambiente<select id="hellTime" style="padding:7px;border-radius:8px;font-size:14px"><option value="dusk">Crepuscolo</option><option value="day">Giorno</option></select></label><label>Neon accesi<input type="checkbox" id="hellNeon" style="width:23px;height:23px;accent-color:#b52220"></label>';
 document.getElementById("configScroll").prepend(controls);
 const time=controls.querySelector("select"),neon=controls.querySelector("input");
 time.value=query.get("luce")==="giorno"?"day":"dusk";neon.checked=query.get("neon")!=="0";
 function apply(){
  const dusk=time.value==="dusk",on=neon.checked;
  sun.color.set(dusk?0xffad74:0xffffff);sun.intensity=dusk?.58:1.52;
  if(dusk)sun.position.set(-25,8,-11);else sun.position.set(-14,28,21);
  ambient.color.set(dusk?0x93bdff:0xffffff);ambient.groundColor.set(dusk?0x8895c1:0xdddddd);
  ambient.intensity=dusk?1.39:1.64;fill.color.set(dusk?0xffcfb2:0xffffff);fill.intensity=dusk?.25:.93;
  scene.fog.color.set(dusk?0xc18a86:0xe6c6a2);scene.background.copy(scene.fog.color);
  sky.material.uniforms.dusk.value=Number(dusk);
  for(const mat of clouds)mat.color.set(dusk?0xcf9390:0xfff1de);
  for(const {m,intensity,neon:linked} of lamps)m.intensity=dusk&&(!linked||on)?intensity:0;
  entrance.beam.intensity=dusk?entrance.power:0;
  lenses.material.emissive.set(dusk?0xffedcd:0);
  fascia.emissive=fascia.color;fascia.emissiveIntensity=dusk&&on?.81:0;
  for(const mat of prices)mat.emissive.set(dusk&&on?0xffffff:0);
  for(const mat of shop)mat.color.setScalar(dusk?(on?1.95:.33):1);
  for(const mat of logos){mat.emissive=mat.color;mat.emissiveIntensity=dusk&&on?1.45:0}
  for(const [mat,color] of frame)mat.color.copy(color).multiplyScalar(dusk?.45:1);
  for(const [mat,color] of tubes){
   mat.emissiveIntensity=on?(dusk?1.55:3.6):0;
   mat.color.copy(color).multiplyScalar(on?1:.24);
  }
  for(const mat of channels){mat.userData.off=!on;mat.userData.lit=dusk&&on;}
  document.documentElement.dataset.hellTime=time.value;
  document.documentElement.dataset.hellNeon=on?"on":"off";
 }
 time.onchange=neon.onchange=apply;apply();
 world.pumpReady.then(instances=>{
  instances.forEach((root,index)=>root.traverse(m=>{
   if(m.material?.name!=="Vivid yellow painted housing")return;
   const mat=m.material=m.material.clone();
   mat.emissive.copy(mat.color);headers[index]=mat;
  }));
  for(const m of world.roofs)if(m.name==="HELL'S · marchio Pump 11")shop.add(m.material);
  apply();
 });
 return seconds=>{
  const dusk=time.value==="dusk";
  for(const {beam,power} of beams)beam.intensity=dusk&&lenses.visible?power:0;
  headers.forEach((mat,i)=>{
   const power=i===1&&!still?pumpPower(seconds):1;
   mat.emissiveIntensity=neon.checked?(dusk?.91*power:.18):0;
  });

  const phase=Math.floor(seconds/.85)%4;
  for(const {glow,phase:active} of halos)glow.visible=neon.checked&&time.value==="dusk"&&(!active||active===phase);
 };
}

// Two uneven starts separated by long blackouts. Time in seconds.
export function pumpPower(seconds){
 const t=seconds%31;
 if(t<5.4)return 1;
 if(t<13.8)return 0;
 if(t<14.2)return .42;
 if(t<14.9)return .08;
 if(t<20.1)return .94;
 if(t<30.1)return 0;
 return t<30.6?.57:.19;
}
