import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {desertProp} from "./desert-props.js";

function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// One draw call per stack, with three runners and open fork channels.
export function palletStack(count,seed){
 const rand=random(seed),bits=[];
 for(let n=0;n<count;n++){
  const yaw=(rand()-.5)*.24,dx=(rand()-.5)*.105,dz=(rand()-.5)*.08;
  function board(x,y,z,w,h,d,shade){
   const g=new T.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position;
   const c=new T.Color(shade).multiplyScalar(.82+.28*rand()),colors=[];
   const chip=rand()<.25?.035:0;
   for(let i=0;i<p.count;i++){
    if(p.getZ(i)>0&&p.getX(i)>0)p.setX(i,p.getX(i)-chip);
    colors.push(c.r,c.g,c.b);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   bits.push(g.translate(x,y,z).rotateY(yaw).translate(dx,n*.155,dz));
  }
  for(const z of [-.42,0,.42])board(0,.014,z,1.22,.028,.14,0x927151);
  for(const x of [-.54,0,.54])board(x,.077,0,.085,.098,.98,0x977453);
  for(let i=0;i<7;i++){
   const z=(i-3)*.143;
   board(0,.1405,z,1.21+rand()*.04,.029,.121,rand()<.28?0x9e8369:0xba966e);
   for(const x of [-.54,.54])board(x,.156,z,.014,.002,.014,0x584638);
  }
 }
 const mesh=new T.Mesh(mergeGeometries(bits),new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));
 mesh.name="Pallet usati";mesh.userData.pallets=count;
 return mesh;
}

export function serviceYard(scene,world){
 function place(m,x,z,yaw){
  m.rotation.y=yaw;
  m.position.set(x,0,z);
  m.position.y=world.ground(x,z)-new T.Box3().setFromObject(m,true).min.y;
  m.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  const box=new T.Box3().setFromObject(m,true),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3());
  if(box.max.z> -8.65||box.max.x>8.6||box.min.x< -3.68||
     (box.max.x>1.45&&box.min.x<4.55))throw Error("Service route obstructed");
  scene.add(m);world.parts.push(m);
  world.blocks.push({x:c.x,z:c.z,a:s.x/2,b:s.z/2,m});
 }
 place(palletStack(6,271),-2.72,-9.41,.03);
 place(palletStack(3,62),-1.10,-9.56,-.16);
 function tyres(count,scale,standing=false){
  const g=new T.Group();g.name="Copertoni esausti";g.userData.tyres=count;
  for(let i=0;i<count;i++){
   const tire=desertProp('bare-tyre');
   tire.scale.setScalar(scale);
   tire.position.set(i*.025,i*.402*scale,0);
   tire.rotation.y=i*.79;
   if(standing)tire.rotation.x=Math.PI/2-.14;
   g.add(tire);
  }
  return g;
 }
 place(tyres(3,.77),5.64,-9.43,.2);
 place(tyres(1,.73,true),6.93,-9.16,-.12);
 place(tyres(1,.64),6.97,-10.14,.51);
}

export function agedExterior(world,wall){
 const rand=random(5431);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;
 const ctx=canvas.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,0,512);
 for(const [at,color] of [[0,'#e6e3df'],[.065,'#fffefd'],[.71,'#ffffff'],[.95,'#f1e7d9'],[1,'#c7b49c']])grad.addColorStop(at,color);
 ctx.fillStyle=grad;ctx.fillRect(0,0,768,512);
 for(let i=0;i<120;i++){
  const x=rand()*768,w=1+rand()*7,h=12+rand()**3*108;
  const drip=ctx.createLinearGradient(x,0,x,h);
  drip.addColorStop(0,'rgba(87,70,50,.12)');drip.addColorStop(1,'rgba(87,70,50,0)');
  ctx.fillStyle=drip;ctx.fillRect(x,0,w,h);
 }
 for(let i=0;i<2800;i++){
  const x=rand()*768,y=512*(1-rand()**4),w=rand()**3*8+1;
  ctx.fillStyle=rand()<.5?'rgba(130,92,55,.16)':'rgba(70,62,54,.09)';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y-2);ctx.lineTo(x+w*.6,y+w*.5);ctx.lineTo(x-1,y+1);ctx.fill();
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;
 const used=wall.clone();used.color=wall.color;used.map=tex;
 for(const m of world.parts){
  if(m.material!==wall||m.geometry.type!=='BoxGeometry'||m.scale.y<1.4)continue;
  const {x,z}=m.position;
  const face=z< -5.75&&m.scale.z<.35?5:x< -2.25&&m.scale.x<.35?1:x>13.65&&m.scale.x<.35?0:-1;
  if(face<0)continue;
  // Only the outward face gets weathering. Keep the configurator's shared tint.
  m.geometry=m.geometry.clone();
  const uv=m.geometry.attributes.uv,offset=rand();
  for(let i=4*face;i<4*face+4;i++)uv.setX(i,offset+uv.getX(i)*Math.max(m.scale.x,m.scale.z)/5);
  m.material=Array(6).fill(wall);m.material[face]=used;m.userData.weathered=true;
 }
}

// Blend wind deposits directly into the pavement texture.
export function dust(c){
 const rand=random(735);
 for(const [x,y,w,h] of [[8,223,105,260],[1014,170,103,278],[156,4,180,52],[705,8,212,51],[502,140,132,22],[351,74,108,22],[620,207,76,15],[905,415,130,31]]){
  c.save();c.translate(x,y);c.rotate(-.12);c.scale(w,h);
  const falloff=c.createRadialGradient(0,0,0,0,0,1);
  falloff.addColorStop(0,'rgba(211,171,120,.31)');falloff.addColorStop(1,'rgba(211,171,120,0)');
  c.fillStyle=falloff;c.fillRect(-1,-1,2,2);
  c.restore();
  for(let i=0;i<125;i++){
   c.fillStyle=rand()<.68?'rgba(220,177,123,.22)':'rgba(95,69,50,.16)';
   c.fillRect(x+(rand()-rand())*w,y+(rand()-rand())*h,rand()*4+1,1.4);
  }
 }
}
