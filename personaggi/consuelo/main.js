import * as T from "three";
import { Consuelo } from "./consuelo.js";
const canvas = document.querySelector("canvas"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 18);
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
const sun = new T.DirectionalLight(0xffefcd, 2.4),
  rim = new T.DirectionalLight(0xffd5ec, 1.3);
sun.position.set(-4, 8, 5);
rim.position.set(3, 3, -4);
scene.add(sun, rim, new T.HemisphereLight(0xfff6ed, 0xc0aac6, 1.9));
import { V, solve, smooth } from "./rig.js";
const { root, joints: j } = Consuelo(),
  stage = new T.Group(),
  floor = new T.Group();
scene.add(stage);
stage.add(root, floor);
const { sin, cos, PI } = Math,
  up = V(0, 1, 0),
  down = V(0, -1, 0);
const yaw = (a) => new T.Quaternion().setFromAxisAngle(up, a);
for (let i = -4; i <= 4; i++) {
  let m = new T.Mesh(
    new T.BoxGeometry(3, 0.006, 0.02),
    new T.MeshBasicMaterial({ color: 0xdbcdb5 }),
  );
  m.material.transparent = true;
  m.position.z = i * 1.1;
  floor.add(m);
}
for (const s of [-1, 1]) {
  // Bake the arm length into the meshes so joint rotations don't shear fingers.
  for (const [name, child] of [
    ["shoulder", "elbow"],
    ["elbow", "wrist"],
  ]) {
    let a = j[name + s],
      k = a.scale.y;
    a.scale.y = 1;
    for (const m of a.children) {
      m.position.y *= k;
      if (m !== j[child + s]) m.scale.y *= k;
    }
  }
  for (const [name, len] of [
    ["knee", 1.52],
    ["ankle", 1.398],
  ])
    j[name + s].position.set(0, -len, 0);
  const ankle = j["ankle" + s];
  for (let i = 1; i <= 9; i++) {
    const shade = new T.Mesh(
      new T.CircleGeometry(0.032 * i, 24),
      new T.MeshBasicMaterial({
        color: 0x472921,
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
      }),
    );
    shade.rotation.x = -PI / 2;
    shade.scale.y = 2;
    shade.position.set(0, -0.504, 0.235);
    ankle.add(shade);
  }
}

import { surface } from "./surface.js";
const updateSurface = surface(j);
import { batch } from "./batch.js";
batch(j);
const buttons = [...document.querySelectorAll("nav button")],
  label = document.querySelector("#status"),
  fps = document.querySelector("#fps");
floor.visible = false;
import { runway } from "./walk.js";
import { partFringe } from "./face.js";

const initialFringe=document.documentElement.dataset.mode==="ciuffo";
const rest=Object.values(j).filter(o=>o!==root).map(o=>[o,o.position.clone(),o.quaternion.clone()]);
let faceMode=false,revealAt=-Infinity,fringeAmount=0;
let selected = 0,
  slow = false,
  cycle = 0;
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if(faceMode)setFace(false);
      if (i >= 2) zoom = zoom === i ? 0 : i;
      else selected = i;
    }),
);
function compareWalk() {
  buttons.forEach((b, i) =>
    b.setAttribute(
      "aria-pressed",
      String(i >= 2 ? zoom === i : i === selected),
    ),
  );

  label.textContent =
    ["Fluida ∞ · 112", "Più decisa · 120"][selected] + " passi/min";
  runway(root, j, cycle, selected === 1);
  updateSurface();
}
let angle = initialFringe?0:0.49,
  zoom = false,
  paused = false,
  x, startX, startY;
const view = document.querySelector("#view"),
  pause = document.querySelector("#pause");
let index = 0;
view.onclick = () => {
  index = (index + 1) % 4;
  angle = [0.49, 0, PI / 2, PI][index];
  view.textContent = ["Vista ¾", "Fronte", "Profilo", "Retro"][index];
};
document.querySelector("#zoom").onclick = (e) => {
  slow = !slow;
  e.target.textContent = slow ? "½×" : "1×";
};
pause.onclick = () => (paused = !paused);
const fringeButton=document.querySelector('#fringe'), faceButton=document.querySelector('#faceMode');
function setFace(active){
 faceMode=active;revealAt=-Infinity;fringeAmount=0;
 faceButton.setAttribute('aria-pressed',String(active));faceButton.textContent=active?'Figura intera':'Volto';
 fringeButton.hidden=!active;partFringe(j,0);
 if(active){angle=0;for(const [o,v,q] of rest){o.position.copy(v);o.quaternion.copy(q)}j.pelvis.position.y=3.639;updateSurface();}
}
function reveal(){if(!faceMode)setFace(true);revealAt=performance.now()}
faceButton.onclick=()=>setFace(!faceMode);
fringeButton.onclick=reveal;
if(initialFringe){setFace(true);reveal();}

canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  x = startX = e.clientX; startY=e.clientY;
};
canvas.onpointerup=e=>{if(faceMode&&Math.hypot(e.clientX-startX,e.clientY-startY)<8)reveal()};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    angle += (e.clientX - x) * 0.014;
    x = e.clientX;
  }
};
new ResizeObserver(() =>
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false),
).observe(canvas);
let last = performance.now();
let low = 0;
document.addEventListener("visibilitychange", () => {
  last = start = performance.now();
  count = low = 0;
});
let start = last,
  count = 0;
function frame(now) {
  if (!document.hidden && now > last) count++;
  if (now - start >= 1000) {
    const rate = Math.round((count * 1000) / (now - start));
    fps.textContent = rate + " FPS";
    low = rate < 40 && !paused && !document.hidden ? low + 1 : 0;
    if (low >= 2 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.5));
      low = 0;
    }
    count = 0;
    start = now;
  }
  if (!paused && !faceMode)
    cycle =
      (cycle +
        (((slow ? 0.5 : 1) * [112, 120][selected]) / 120) *
          Math.min(0.12, (now - last) / 1000)) %
      1;
  last = now;
  pause.textContent = paused ? "Riprendi" : "Pausa";
  if(faceMode){
    const t=(now-revealAt)/1000;
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    fringeAmount=t<0||t>=2.6?0:t<.48?ease(t/.48):t<1.85?1:1-ease((t-1.85)/.75);
    partFringe(j,fringeAmount);
    label.textContent=fringeAmount>.24?'Ciuffo · un occhio visibile':'Volto · tocca il ciuffo';
    buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  }else compareWalk();
  stage.rotation.y = angle;
  const aspect = canvas.clientWidth / canvas.clientHeight,
    H = Math.max(
      faceMode ? 3.05 : zoom === 3 ? 3.94 : zoom ? 3.6 : 8.65,
      (faceMode ? 2.85 : zoom ? 3.2 : 4.35) / aspect,
    ),
    W = H * aspect;
  Object.assign(camera, {
    left: -W / 2,
    right: W / 2,
    top: H / 2,
    bottom: -H / 2,
    far: 45,
  });
  let y = faceMode ? root.worldToLocal(j.head.getWorldPosition(new T.Vector3())).y + .24 : zoom === 3 ? 1.67 : zoom ? 3.95 : 3.98;
  camera.position.set(0, y + 2.35, 20);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame(last);
