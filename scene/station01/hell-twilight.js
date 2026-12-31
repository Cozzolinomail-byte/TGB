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
 for(const z of [world.size.pumpZ,world.size.lane-2.6,world.size.lane+2.6])
  light(0,world.size.canopyHeight-.37,z,0xffe6ba,20,6.6);
 light(world.size.entry,2.7,world.size.front+.9,0xffdb9c,7,4.6);
 light(10.75,4.2,1.1,0xff6945,5,4.3,true);
 light(5.94,2.58,-2.36,0xff5634,1.5,2.1,true);
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const mat=m.material;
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
  ambient.color.set(dusk?0xb7c9ff:0xffffff);ambient.groundColor.set(dusk?0xc19791:0xdddddd);
  ambient.intensity=dusk?1.12:1.64;fill.color.set(dusk?0xffcfb2:0xffffff);fill.intensity=dusk?.25:.93;
  scene.fog.color.set(dusk?0xc18a86:0xe6c6a2);scene.background.copy(scene.fog.color);
  sky.material.uniforms.dusk.value=Number(dusk);
  for(const mat of clouds)mat.color.set(dusk?0xcf9390:0xfff1de);
  for(const {m,intensity,neon:linked} of lamps)m.intensity=dusk&&(!linked||on)?intensity:0;
  for(const mat of logos){mat.emissive=mat.color;mat.emissiveIntensity=dusk&&on?.76:0}
  for(const [mat,color] of frame)mat.color.copy(color).multiplyScalar(dusk?.45:1);
  for(const [mat,color] of tubes){
   mat.emissiveIntensity=on?(dusk?1.55:3.6):0;
   mat.color.copy(color).multiplyScalar(on?1:.24);
  }
  for(const mat of channels)mat.userData.off=!on;
  document.documentElement.dataset.hellTime=time.value;
  document.documentElement.dataset.hellNeon=on?"on":"off";
 }
 time.onchange=neon.onchange=apply;apply();
 return seconds=>{
  const phase=Math.floor(seconds/.85)%4;
  for(const {glow,phase:active} of halos)glow.visible=neon.checked&&time.value==="dusk"&&(!active||active===phase);
 };
}
