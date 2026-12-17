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
import {clerks,ink,white,gold,red,add,group,mesh,box,gem,form,patch,ring} from "../../personaggi/commessi/model.js";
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
import {fitTeam} from "./hands.js";
const hands = fitTeam(people, parker.joints);
let detail = location.hash === "#mani";
let active = detail ? 0 : location.hash === "#exx" ? 3 : -1,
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
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
ui();
frame(0);
