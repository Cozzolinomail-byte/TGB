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
import {clerks} from "./cast.js";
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
const groupOnly = document.documentElement.hasAttribute("data-group");
const people = clerks(scene),
  tabs = [...document.querySelectorAll("nav button")];
import {fitTeam} from "./hands.js";
const hands = fitTeam(people, parker.joints);
let detail = location.hash === "#mani";
let active = document.documentElement.dataset.role !== undefined ? Number(document.documentElement.dataset.role) : detail ? 0 : location.hash === "#gasino" ? 2 : location.hash === "#exx" ? 3 : -1,
  zoom = location.hash === "#volti",
  angle = 0,
  paused = false,
  t = 0,
  last = 0,

  view = 0;
if (zoom) $("view").textContent = "Fronte";
function ui() {
  inspection.reset();
  $("hands").setAttribute("aria-pressed", detail);
  parker.root.visible = !detail && !groupOnly;
  parker.root.position.x=active<0?0:-0.36;
  people.forEach((p, i) => {
    p.root.visible = active < 0 || active === i;
    p.root.position.x = detail ? 0 : groupOnly ? (active < 0 ? (i-1.5)*.705 : 0) : active < 0 ? [ -2,-1,1,2 ][i] * 0.68 : 0.36;
    tabs[i].setAttribute("aria-pressed", active === i);
  });
  $("caption").textContent =
    active < 0
      ? (groupOnly ? "Un dito per ruotare · Due per zoom e spostamento" : "Parker e i commessi · Trascina per ruotare")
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
  zoom = false;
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
import {inspect} from "./controls.js";
const inspection=inspect(canvas,delta=>{angle+=delta},()=>{
  if(groupOnly) active=-1;
  angle=view=0;
  detail=zoom=false;
  $("view").textContent="Fronte";
  ui();
},()=>{dirty=true});
new ResizeObserver(() => {
  dirty = true;
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
}).observe(canvas);
let dirty = true;
document.addEventListener("click", () => (dirty = true));
canvas.addEventListener("pointermove", () => (dirty = true));
window.addEventListener("resize", () => (dirty = true));
import {shift} from "./shift.js";
const animateShift=shift(scene,people);
let mode=document.documentElement.hasAttribute("data-counter") || location.hash==='#banco'?'counter':'auto', since=0;
for(const button of document.querySelectorAll('[data-shift]')){
  button.setAttribute('aria-pressed',mode===button.dataset.shift);
  button.onclick=()=>{
    mode=button.dataset.shift;
    since=t;
    paused=detail=zoom=false;
    $("pause").textContent="Pausa";
    if(mode==='gum'&&active>=0)active=2;
    for(const b of document.querySelectorAll('[data-shift]'))b.setAttribute('aria-pressed',b===button);
    ui();
  };
}
function frame(now) {
  if (paused && !dirty) {
    last = now;
    requestAnimationFrame(frame);
    return;
  }
  dirty = false;
  if (!paused) t += Math.min(0.18, (now - last) / 1000);
  last = now;
  parker.root.rotation.y=angle;
  animateShift(t,mode,t-since,hands,detail,zoom,angle);
  let a = canvas.clientWidth / canvas.clientHeight,
    h = detail ? Math.max(.58,.88/a) : Math.max(
      zoom ? 0.855 : 2.08,
      (groupOnly ? (active<0 ? 2.88 : .84) : (active < 0 ? 3.45 : 1.52)) / a,
    ),
    w = h * a;
  let y = detail ? .81 : zoom ? Math.max(0.945, 1.98 - h * 0.41) : 0.945;
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  camera.position.set(0, y + (mode==="counter" && !detail ? 1.56 : .242), 6);
  camera.lookAt(0, y, 0);
  inspection.apply(camera);
  renderer.render(scene, camera);
  document.body.classList.add("ready");
  requestAnimationFrame(frame);
}
ui();
frame(0);
