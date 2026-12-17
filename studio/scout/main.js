import * as T from "three";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
const sun = new T.DirectionalLight(0xffefcd, 2.4),
  rim = new T.DirectionalLight(0xffd5ec, 1.3);
sun.position.set(-4, 8, 5);
rim.position.set(3, 3, -4);
scene.add(sun, rim, new T.HemisphereLight(0xfff6ed, 0xc0aac6, 1.9));
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.enabled = true;
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -4, right: 4, bottom: -4, top: 4 });
sun.shadow.normalBias = 0.008;
const ground = new T.Mesh(
  new T.PlaneGeometry(30, 30),
  new T.ShadowMaterial({ opacity: 0.16 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
import {createParker} from "../../personaggi/parker/actor.js";
import {pose} from "../../personaggi/parker/poses.js";
const parker=createParker({auto:false});
parker.reset();
// La posa statica parte nel fotogramma di chiusura delle palpebre.
parker.joints.eye1.scale.y = parker.joints["eye-1"].scale.y = 1;
pose(parker.joints,0,1);
parker.joints.smoke.visible=false;
scene.add(parker.root);
parker.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
import {clerk} from '../../personaggi/commessi/model.js';
import {fitHands} from '../turno/hands.js';
import {inspect} from '../turno/controls.js';
parker.root.visible=false;
const team=[clerk(0,scene),clerk(0,scene,true)];
const rigs=team.map((p,i)=>{
 p.root.scale.y=.261;p.root.position.x=(i-.5)*.735;
 return fitHands(p.root,parker.joints);
});
let angle=0,view=0,time=.1,last=0,faces=false,paused=false,dirty=true;
const angles=[0,.68,Math.PI/2,Math.PI],labels=['Fronte','Vista ¾','Profilo','Retro'];
function change(i){view=i;angle=angles[i];$('view').textContent=labels[i];dirty=true}
const inspection=inspect(canvas,d=>angle+=d,()=>{change(0);faces=false;update()},()=>dirty=true);
function update(){
 inspection.reset();$('zoom').textContent=faces?'Intero':'Volti';
 team.forEach(({root},i)=>root.position.x=(i-.5)*(faces?.53:.735))
}
$('view').onclick=()=>change((view+1)%4);
$('zoom').onclick=()=>{faces=!faces;update()};
$('pause').onclick=()=>{$('pause').textContent=(paused=!paused)?'Riprendi':'Pausa'};
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);dirty=true}).observe(canvas);
function frame(now){
 requestAnimationFrame(frame);
 if(!paused)time+=Math.min(.08,(now-last)/1000);
 last=now;if(paused&&!dirty)return;
 dirty=false;
 team.forEach((p,i)=>{
   p.move(time);rigs[i](time,0,false);p.root.rotation.y=angle;
   if(i){p.head.rotation.z=-.048;p.head.rotation.y+=.034*Math.sin(time);p.mouth.scale.y=.98;}
 });
 const a=canvas.clientWidth/canvas.clientHeight,h=Math.max(faces?.91:2.16,(faces?1.09:1.55)/a),w=h*a,y=faces?1.62:.977;
 Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
 camera.position.set(0,y+.18,6);camera.lookAt(0,y,0);inspection.apply(camera);
 renderer.render(scene,camera);document.body.classList.add('ready')
}
frame(0);
