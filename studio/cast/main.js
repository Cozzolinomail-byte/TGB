import * as T from "three";
import { createParker } from "../../personaggi/parker/actor.js";
import { pose } from "../../personaggi/parker/poses.js";
import { Consuelo } from "../../personaggi/consuelo/consuelo.js";
import { surface } from "../../personaggi/consuelo/surface.js";
import { batch } from "../../personaggi/consuelo/batch.js";
import { runway } from "../../personaggi/consuelo/walk.js";
import { partFringe } from "../../personaggi/consuelo/face.js";
import { lab } from "./lab.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50),
  game = new T.PerspectiveCamera(39, 1, 0.03, 80);
const sun = new T.DirectionalLight(0xffefcd, 2.4),
  rim = new T.DirectionalLight(0xffd5ec, 1.3);
sun.position.set(-4, 8, 5);
rim.position.set(3, 3, -4);
scene.add(sun, rim, new T.HemisphereLight(0xfff6ed, 0xc0aac6, 1.9));
const set = new T.Group();
lab(set);
scene.add(set);
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.enabled = true;
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -4, right: 4, bottom: -4, top: 4 });
sun.shadow.normalBias = 0.008;
const parker = createParker({ auto: false }),
  { root, joints: j } = Consuelo();
root.scale.setScalar(0.25);
const pivots = [parker.root, root].map((obj) => {
  const group = new T.Group();
  group.add(obj);
  scene.add(group);
  obj.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  return group;
});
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
}
const update = surface(j);
batch(j);
const rest = Object.values(j)
  .filter((x) => x !== root)
  .map((o) => [o, o.position.clone(), o.quaternion.clone()]);
const black = new T.MeshBasicMaterial({ color: 0x183237, side: T.DoubleSide }),
  wire = new T.MeshBasicMaterial({
    wireframe: true,
    color: 0x193e40,
    side: T.DoubleSide,
  });
const ground = new T.Mesh(
  new T.PlaneGeometry(10, 10),
  new T.ShadowMaterial({ opacity: 0.16 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
let mode = 0,
  steps = false,
  playing = false,
  angle = 0,
  swapped = false,
  near = false,
  faces = false,
  look = 0,
  cycle = 0,
  dirty = true;
const tabs = [...$("modes").children],
  labels = document.querySelectorAll("footer span"),
  angles = ["Fronte", "Vista ¾", "Profilo", "Retro"];
function still() {
  parker.reset();
  const p = parker.joints;
  p.eye1.scale.y = p["eye-1"].scale.y = 1;
  pose(p, 0, 1);
  p.head.rotation.set(0, 0, 0);
  p.body.rotation.z = 0;
  p.smoke.visible = false;
  for (const [o, v, q] of rest) {
    o.position.copy(v);
    o.quaternion.copy(q);
  }
  j.pelvis.position.y = 3.639;
  for (let s of [-1, 1]) {
    j["ankle" + s].rotation.z = -j["hip" + s].rotation.z;
  }
  update();
}
function start(m) {
  mode = m;
  steps = playing = m === 1;
  cycle = 0;
  faces = near = swapped = false;
  look = 0;
  angle = 0;
  still();
  if (steps) begin();
  ui();
}
function begin() {
  steps = playing = true;
  parker.reset();
  parker.moveTo(new T.Vector3(0, 0, 100));
  for (let i = 0; i < 42; i++) parker.update(1 / 60);
  parker.root.position.z = 0;
  runway(root, j, cycle, false);
  update();
}
let open = false;
$("lock").onclick = () => {
  open = !open;
  ui();
};
function ui() {
  if (!faces) open = false;
  partFringe(j, open ? 1 : 0);
  $("lock").hidden = !faces;
  $("lock").setAttribute("aria-pressed", String(open));
  dirty = true;
  const press = (b, v) => b.setAttribute("aria-pressed", String(v));
  tabs.forEach((b, i) => press(b, mode === i));
  for (const [id, val] of Object.entries({
    faces,
    near,
    swap: swapped,
    sil: look === 1,
    mesh: look === 2,
  }))
    press($(id), val);
  $("play").textContent = !steps ? "Cammina" : playing ? "Pausa" : "Riprendi";
  $("near").textContent = near ? "Allontana" : "Avvicina";
  $("hint").textContent = faces
    ? "Volti · stessa scala · trascina per ruotare"
    : mode === 2
      ? "Prove 03 · prospettiva 39° · distanza simulata"
      : steps
        ? "Passi sul posto · trascina per ruotare"
        : "Scala comune · trascina per ruotare";
  labels[0].textContent = swapped ? "Consuelo · 04" : "Parker · v14";
  labels[2].textContent = swapped ? "Parker · v14" : "Consuelo · 04";
  $("angle").textContent =
    angles[views.findIndex((x) => Math.abs(x - angle) < 0.001)] || "Fronte";
  scene.overrideMaterial = [null, black, wire][look];
  set.visible = mode === 2 && !look && !faces;
  ground.visible = !look && !set.visible && !faces;
  sun.castShadow = !look && !faces;
  rim.visible = !set.visible;
  scene.background = set.visible ? new T.Color(0xe4ddca) : null;
}
tabs.forEach((b, i) => (b.onclick = () => start(i)));
$("play").onclick = () => {
  if (!steps) begin();
  else playing = !playing;
  ui();
};
$("reset").onclick = () => start(mode);
$("swap").onclick = () => {
  swapped = !swapped;
  ui();
};
$("near").onclick = () => {
  near = !near;
  ui();
};
$("faces").onclick = () => {
  faces = !faces;
  ui();
};
$("sil").onclick = () => {
  look = look === 1 ? 0 : 1;
  ui();
};
$("mesh").onclick = () => {
  look = look === 2 ? 0 : 2;
  ui();
};
const views = [0, Math.PI / 4, Math.PI / 2, Math.PI];
$("angle").onclick = () => {
  angle = views[(views.findIndex((a) => Math.abs(a - angle) < 0.001) + 1) % 4];
  ui();
};
let x;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  x = e.clientX;
};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    angle += (e.clientX - x) * 0.014;
    x = e.clientX;
    ui();
  }
};
new ResizeObserver(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  dirty = true;
}).observe(canvas);
const depth = new T.MeshBasicMaterial({
  side: T.DoubleSide,
  colorWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 2,
});
function render(cam) {
  if (look !== 2) return renderer.render(scene, cam);
  scene.overrideMaterial = depth;
  renderer.render(scene, cam);
  scene.overrideMaterial = wire;
  renderer.autoClear = false;
  renderer.render(scene, cam);
  renderer.autoClear = true;
}
function draw() {
  const aspect = canvas.clientWidth / canvas.clientHeight,
    wide = mode === 2 && !faces;
  const gap = faces ? (near ? 0.379 : 0.456) : near ? 0.409 : 0.548;
  pivots.forEach((g, i) => {
    g.position.x = (i === +swapped ? -1 : 1) * gap;
    g.rotation.y = angle;
  });
  if (wide) {
    const d = Math.max(3.95, ((gap + 0.47) * 3.1) / aspect);
    game.aspect = aspect;
    game.position.set(0.12 * d, 0.95 + 0.19 * d, 0.975 * d);
    game.lookAt(0, 0.95, 0);
    game.updateProjectionMatrix();
    render(game);
  } else {
    const h = Math.max(
        faces ? 1.09 : 2.29,
        (2 * gap + (faces ? 0.79 : 0.87)) / aspect,
      ),
      w = h * aspect;
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    camera.position.set(0, faces ? 1.598 : 1.027, 6);
    camera.updateProjectionMatrix();
    render(camera);
  }
}
let last = performance.now(),
  since = last,
  frames = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(0.11, (now - last) / 1000));
  last = now;
  if (playing) {
    cycle = (cycle + (dt * 112) / 120) % 1;
    parker.update(dt);
    parker.root.position.z = 0;
    runway(root, j, cycle, false);
    update();
    dirty = true;
  }
  if (dirty) {
    draw();
    dirty = false;
    frames++;
  }
  if (!playing) {
    $("fps").textContent = "";
    frames = 0;
    since = now;
  } else if (now - since >= 1000) {
    $("fps").textContent = Math.round((1000 * frames) / (now - since)) + " FPS";
    frames = 0;
    since = now;
  }
  requestAnimationFrame(frame);
}
start(0);
frame(last);
