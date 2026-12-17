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
import {clerks,ink,white,gold,red,add,group,mesh,box,gem,form,patch,ring} from "./model.js";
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
const people = clerks(scene),
  tabs = [...document.querySelectorAll("nav button")];
import {fitTeam} from "../turno/hands.js";
const hands = fitTeam(people, parker.joints);
let detail = location.hash === "#mani";
let active = 1,
  zoom = location.hash === "#volti",
  angle = 0,
  paused = false,
  t = 0,
  last = 0,
  drag = null,
  view = 0;
if (zoom) $("view").textContent = "Fronte";
function ui() {
  $("hands").setAttribute("aria-pressed", detail);
  parker.root.visible = !detail;
  parker.root.position.x=active<0?0:-0.36;
  people.forEach((p, i) => {
    p.root.visible = active < 0 || active === i;
    p.root.position.x = detail ? 0 : active < 0 ? [ -2,-1,1,2 ][i] * 0.68 : 0.36;
    tabs[i].setAttribute("aria-pressed", active === i);
  });
  $("caption").textContent =
    active < 0
      ? "Parker e i commessi · Trascina per ruotare"
      : [
          "Il preciso aziendalista",
          "Lo sfigato",
          "Lo strafottente",
          "L’illuminato",
        ][active];
  if(detail) $("caption").textContent = "Prova di presa · Trascina per ruotare";
  $("zoom").textContent = zoom ? "Intero" : "Volti";
  $("all").setAttribute("aria-pressed", active < 0);
  ground.visible = !zoom;
}
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      active = i;
      ui();
    }),
);
$("hands").onclick = () => {
  detail = !detail;
  if (active < 0) active = 0;
  zoom = false;
  ui();
};
$("all").onclick = () => {
  detail = false;
  active = -1;
  ui();
};
$("pause").onclick = () => {
  $("pause").textContent = (paused = !paused) ? "Riprendi" : "Pausa";
};
$("zoom").onclick = () => {
  detail = false;
  zoom = !zoom;
  ui();
};
$("view").onclick = () => {
  view = (view + 1) % 4;
  angle = [0, 0.62, 1.57, Math.PI][view];
  $("view").textContent = ["Fronte", "Vista ¾", "Profilo", "Retro"][view];
};
for (let [id, key] of [
  ["glasses", "specs"],
  ["badge", "badge"],
]) {
  $(id).setAttribute("aria-pressed", true);
  $(id).onclick = () => {
    let on = !people[0][key].visible;
    people.forEach((p) => (p[key].visible = on));
    $(id).setAttribute("aria-pressed", on);
  };
}
canvas.onpointerdown = (e) => {
  drag = e.clientX;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag != null) {
    angle += (e.clientX - drag) * 0.014;
    drag = e.clientX;
  }
};
canvas.onlostpointercapture = () => (drag = null);
new ResizeObserver(() => {
  dirty = true;
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
}).observe(canvas);
let dirty = true;
document.addEventListener("click", () => (dirty = true));
canvas.addEventListener("pointermove", () => (dirty = true));
window.addEventListener("resize", () => (dirty = true));
function frame(now) {
  if (paused && !dirty) {
    last = now;
    requestAnimationFrame(frame);
    return;
  }
  dirty = false;
  if (!paused) t += Math.min(0.08, (now - last) / 1000);
  last = now;
  hands.forEach((move,i)=>move(t,i,detail));
  parker.root.rotation.y=angle;
  for (let p of people) {
    p.move(t);
    p.root.rotation.y = angle;
  }
  let a = canvas.clientWidth / canvas.clientHeight,
    h = detail ? Math.max(.58,.88/a) : Math.max(
      zoom ? 0.855 : 2.08,
      (active < 0 ? 3.45 : 1.52) / a,
    ),
    w = h * a;
  let y = detail ? .81 : zoom ? Math.max(0.945, 1.98 - h * 0.41) : 0.945;
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  camera.position.set(0, y + 0.242, 6);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
  stage(a);renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
ui();
const hell=people[1],set=new T.Group();
scene.add(set);
const anchor=new T.Vector3(.88,1.12,-.08);
box(set,0x235151,1.16,.52,-.08,.53,1.04,.68);
box(set,0x662236,1.16,1.05,-.08,.59,.09,.75);
box(set,0xfbb64c,1.16,.96,-.08,.54,.04,.69);
ring(set,gold,.88,1.12,-.08,.052,.012);
const links=Array.from({length:17},()=>ring(set,0x766050,0,0,0,.022,.005));
let start=null,played=false,audio;
function clang(){
 if(!audio)return;
 for(const f of [635,1190,2310,3441]){
 const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
 o.frequency.value=f;v.gain.setValueAtTime(.055,now);v.gain.exponentialRampToValueAtTime(.0001,now+.39);
 o.connect(v).connect(audio.destination);o.start();o.stop(now+.4);
 }
}
$('gag').onclick=()=>{
 if(start!==null){start=null;ui();$('gag').textContent='Prova la gag ↗';return}
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 start=t;played=false;detail=zoom=paused=false;ui();$('pause').textContent='Pausa';
 $('gag').textContent='Torna al confronto';
};
function stage(a){
 set.visible=start!==null;
 const leg=hell.root.userData[1].leg;
 leg.rotation.x=0;hell.root.position.y=0;
 if(!set.visible){hell.root.position.x=detail?0:.36;parker.root.position.x=-.36;return}
 const d=t-start,u=T.MathUtils.clamp((d-2.65)/.64,0,1),step=u*u*(3-2*u);
 parker.root.rotation.y=1.07;parker.root.position.x=-.58;
 hell.root.position.x=.58-.36*step;hell.root.rotation.y=-1.05;
 leg.rotation.x=-.26*Math.sin(Math.PI*u);
 hell.root.position.y=.032*Math.sin(Math.PI*u);
 hell.head.rotation.y-=.46*T.MathUtils.smoothstep(d,3.55,4.2);
 const from=hell.root.getObjectByName('backLoop').getWorldPosition(new T.Vector3());
 const point=v=>from.clone().lerp(anchor,v).add(new T.Vector3(0,-.34*(1-step)*4*v*(1-v),.1*Math.sin(Math.PI*v)*(1-step)));
 const axis=new T.Vector3(1,0,0);
 links.forEach((link,i)=>{
 const v=(i+.5)/links.length;
 link.position.copy(point(v));
 link.quaternion.setFromUnitVectors(axis,point(v+.01).sub(point(v-.01)).normalize());
 link.rotateX(i%2?1.26:0);link.scale.x=1.08;
 });
 $('caption').textContent=d<3?'Parker  «Ma cosa ti trattiene qua, amico…?»':' ';
 if(u===1&&!played){played=true;clang()}
 const height=Math.max(2.15,2.52/a);
 Object.assign(camera,{top:height/2,bottom:-height/2,left:-height*a/2,right:height*a/2});
 camera.position.set(.28,1.22,6);camera.lookAt(.28,.92,0);camera.updateProjectionMatrix();
}
frame(0);
