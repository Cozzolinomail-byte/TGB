import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {prop} from "./hell-furnishings.js";
import approved from "./hell-approved.json";
const renderer=new T.WebGLRenderer({antialias:true});
document.body.append(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.005,150);
scene.background=new T.Color(0xece7db);
const key=new T.DirectionalLight(0xfff9dd,2.25);
key.position.set(4,8,7);
scene.add(key,new T.HemisphereLight(0xffffff,0xaaa1a0,1.9));
const controls=new OrbitControls(camera,renderer.domElement);
const id=Number(document.documentElement.dataset.item);
const render=()=>renderer.render(scene,camera);
function show(n){
 const model=prop(n);scene.add(model);
 scene.background.set([20,34,43,60,64].includes(n)?0x555e61:0xece7db);
 const bounds=new T.Box3().setFromObject(model);
 if(!Number.isFinite(bounds.min.x))throw Error('Missing prop '+n);
 const radius=bounds.getBoundingSphere(new T.Sphere()).radius;
 model.position.sub(bounds.getCenter(new T.Vector3()));
 controls.minDistance=.5*radius;controls.maxDistance=8*radius;
 const up=[43,48,60,19].includes(n)?1.65:.46;
 camera.position.set((n===64||n===63)?0:n===1?-.7:n===21?1.1:.56,n===64?.36:n===63?.36:n===1?1.06:n===21?1.15:up,n===1?-1.35:1.35).normalize().multiplyScalar((n===64?2.95:n===63?3.15:n===11?3.33:3.55)*radius/Math.min(1,camera.aspect*(n===11?2.45:1)));
 controls.update();render();
 return model;
}
if(id){
 const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render()};
 resize();window.addEventListener("resize",resize);
 const model=show(id);
 controls.addEventListener("change",render);
 if(id===1){
  const distance=camera.position.length();
  const bar=document.createElement('div');
  bar.style.cssText='position:fixed;bottom:12px;left:0;right:0;display:flex;justify-content:center;flex-wrap:wrap;gap:4px';
  for(const [name,x,y,z] of [['Cassa',-.7,1.06,-1.35],['Tasti',0,1.8,-.52],['Cliente',0,.35,1],['Lato',1,.26,0]]){
   const b=document.createElement('button');b.textContent=name;
   b.style.cssText='background:#173533;color:white;border:0;border-radius:12px;padding:12px 10px;font:bold 13px system-ui';
   b.onclick=()=>{
    controls.target.set(0,0,0);
    camera.position.set(x,y,z).normalize().multiplyScalar(distance*(name==='Tasti'?.76:1));
    controls.update();render();
   };
   bar.append(b);
  }
  document.body.append(bar);
 }
 if(id===50||id===11||id===63||id===10)renderer.setAnimationLoop(time=>{
  model.userData.animateNeon?.(true,time/1000);
  model.traverse(o=>{if(o.userData.rpm)o.rotation.y=time*o.userData.rpm*Math.PI/30000});
  render();
 });
 if(id===15)renderer.setAnimationLoop(time=>{model.rotation.y=time*.00032;render()});
}else{
 renderer.setSize(300,300);
 window.thumbnails=()=>{
  const results={};
  for(const key of Object.keys(approved)){
   const model=show(Number(key));
   results[key]=renderer.domElement.toDataURL('image/webp',.86);
   scene.remove(model);
  }
  return results;
 };
}
