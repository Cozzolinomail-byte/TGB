import {pumpGraphics} from "../../../scene/station01/hell-palette.js";
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const host=document.querySelector('#stage'), status=document.querySelector('#status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xece7db);
const camera=new THREE.PerspectiveCamera(38,1,.05,100);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
host.append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.autoRotate=!document.documentElement.hasAttribute('data-thumbnail');controls.autoRotateSpeed=1.3;
scene.add(new THREE.HemisphereLight(0xfff7e6,0x948474,2.1));
for(const [x,y,z,p] of [[3,5,4,2.3],[-3,3,-4,1.4]]){const l=new THREE.DirectionalLight(0xffffff,p);l.position.set(x,y,z);scene.add(l);}
const floor=new THREE.Mesh(new THREE.CircleGeometry(4,64),new THREE.MeshStandardMaterial({color:0xcac1b2,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;scene.add(floor);
let center=new THREE.Vector3(0,1.1,0),radius=1.25;
function view(x,z,y=.3){camera.position.copy(center).add(new THREE.Vector3(x,y,z).normalize().multiplyScalar(radius*3.1));controls.target.copy(center);controls.update();}
view(1,2);
document.querySelector('#front').onclick=()=>{controls.autoRotate=false;sync();view(0,1,.08)};
document.querySelector('#back').onclick=()=>{controls.autoRotate=false;sync();view(0,-1,.08)};
document.querySelector('#side').onclick=()=>{controls.autoRotate=false;sync();view(1,0,.08)};
function sync(){document.querySelector('#rotate').textContent=controls.autoRotate?'Pausa':'Ruota';}
document.querySelector('#rotate').onclick=()=>{controls.autoRotate=!controls.autoRotate;sync();};
controls.addEventListener('start',()=>{controls.autoRotate=false;sync()});
const data=Uint8Array.from(atob(TGB_GLB_BASE64),c=>c.charCodeAt(0));
new GLTFLoader().parse(data.buffer,'',g=>{pumpGraphics(g.scene);scene.add(g.scene);const box=new THREE.Box3().setFromObject(g.scene);box.getCenter(center);radius=box.getSize(new THREE.Vector3()).length()/2;controls.minDistance=radius*1.1;controls.maxDistance=radius*6;view(1,2);sync();renderer.render(scene,camera);status.textContent='HELL Pump 11 · Modello GLB originale · Ruota e zoom con due dita';document.documentElement.dataset.loaded='true';},e=>{status.textContent='Errore caricamento modello: '+e.message;console.error(e);});
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
new ResizeObserver(resize).observe(host);resize();
renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});
