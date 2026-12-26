import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {portal10} from "../../scene/station01/hell-portal-v10.js";
const scene=new T.Scene();scene.background=new T.Color(0xc3d4d7);
const camera=new T.PerspectiveCamera(36,1,.1,100);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
document.querySelector("main").append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,4.2,0);
controls.enableDamping=true;controls.minDistance=7;controls.maxDistance=28;
const world={size:{entrance:{x:0,z:0,yaw:0}},parts:[],blocks:[]};
const animate=portal10(scene,world,{variant:"2"});
const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshBasicMaterial({color:0xbcb8b0}));ground.rotation.x=-Math.PI/2;ground.position.y=-.01;scene.add(ground);
function view(a){camera.position.set(13*Math.sin(a),5.0,13*Math.cos(a));controls.update();}
view(.34);
const buttons={front:0,back:Math.PI,side:Math.PI/2};
for(const [id,a] of Object.entries(buttons))document.getElementById(id).onclick=()=>view(a);
let paused=false,t=1.1,last=performance.now();document.getElementById("pause").onclick=e=>{paused=!paused;e.target.textContent=paused?"Riprendi neon":"Pausa neon";};
function frame(now){requestAnimationFrame(frame);const w=renderer.domElement.parentElement.clientWidth,h=renderer.domElement.parentElement.clientHeight;
if(renderer.domElement.clientWidth!==w||renderer.domElement.clientHeight!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}if(!paused)t+=(now-last)/1000;last=now;animate(true,t);controls.update();renderer.render(scene,camera);}
requestAnimationFrame(frame);document.documentElement.dataset.loaded="true";
