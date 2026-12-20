import * as T from "three";
import { createParker } from "../../personaggi/parker/actor.js";
import { pose } from "../../personaggi/parker/poses.js";
import { Consuelo } from "../../personaggi/consuelo/consuelo.js";
import { surface } from "../../personaggi/consuelo/surface.js";
import { batch } from "../../personaggi/consuelo/batch.js";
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
const ground = new T.Mesh(
  new T.PlaneGeometry(10, 10),
  new T.ShadowMaterial({ opacity: 0.16 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
import { twin } from "./twins.js";
import { outfit } from "./outfit.js";
import { dress } from "./roles.js";
const tabs = [...document.querySelectorAll("section button")];
const initialRole = document.documentElement.dataset.role || location.hash;
let group = !initialRole || initialRole === "#insieme";
const actors = tabs.slice(0, 3).map((tab, i) => {
  const man = twin();
  if (i) dress(man, i === 2);
  else outfit(man);
  man.root.scale.setScalar(0.25);
  scene.add(man.root);
  man.root.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  tab.onclick = () => {
    group = false;
    role = i;
    k = man.joints;
    body = man.root;
    ui();
  };
  return man;
});
let role = Math.max(
    0,
    ["#camionista", "#ufologo", "#sceriffo"].indexOf(initialRole),
  ),
  k = actors[role].joints,
  body = actors[role].root;
// Keep the jersey print and open vest on the same breathing envelope.
const trunk = actors[0].joints;
const abdomen = [];
for (const mesh of [...trunk.body.children, ...trunk.vest.children]) {
  if (!mesh.isMesh) continue;
  const geo = mesh.geometry,
    pos = geo.attributes.position,
    target = pos.clone();
  let moves = false;
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i),
      depth = pos.getZ(i);
    const weight =
      Math.max(0, 1 - Math.pow((h - 0.94) / 1.27, 2)) * Math.max(0, depth);
    if (weight > 0) {
      target.setZ(i, depth + 0.059 * weight);
      moves = true;
    }
  }
  if (moves) {
    geo.morphAttributes.position = [target];
    mesh.updateMorphTargets();
    abdomen.push(mesh);
  }
}
const p = parker.joints;
pose(p, 0, 1);
p.eye1.scale.y = p["eye-1"].scale.y = 1;
p.head.rotation.set(0, 0, 0);
p.body.rotation.z = 0;
p.smoke.visible = false;
j.pelvis.position.y = 3.639;
update();
const black = new T.MeshBasicMaterial({ color: 0x172b32, side: T.DoubleSide });
let cast = false,
  close = false,
  sil = false,
  expression = 4,
  paused = false,
  t = 0,
  last = performance.now(),
  angle = location.hash === "#mullet" ? 2.64 : 0.45,
  idx = 0,
  x,
  angry = 0;
const keys = ["aviators", "cap", "vest"],
  buttons = [...document.querySelectorAll("nav button")];
$("all").onclick = () => {
  group = true;
  cast = false;
  ui();
};
function ui() {
  $("all").setAttribute("aria-pressed", String(group));
  actors.forEach((m, i) => {
    m.root.visible = group || i === role;
    m.root.position.x = group ? (i - 1) * (close ? 0.76 : 1.04) : 0;
    tabs[i].setAttribute("aria-pressed", String(!group && i === role));
  });
  document.querySelector("header b").textContent = group
    ? "I tre fratelli"
    : tabs[role].textContent;
  buttons[4].textContent = group
    ? "Carattere"
    : ["Bonario", "Snob", "Marziale"][role];
  buttons[1].textContent = group
    ? "Cappelli"
    : ["Berretto", "Cappello", "Cappello"][role];
  buttons[2].textContent = group || role ? "Dettagli" : "Gilet";

  buttons.forEach((b, i) =>
    b.setAttribute(
      "aria-pressed",
      String(
        i < 3
          ? k[keys[i]].visible
          : i === 3
            ? cast
            : i === 7
              ? sil
              : i === expression,
      ),
    ),
  );
  $("status").textContent = group
    ? "Gemelli"
    : cast
      ? "Parker · " + tabs[role].textContent + " · Consuelo"
      : ["Boston Green Bags", "Ufologo", "Sceriffo"][role];
  $("zoom").textContent = close ? "Intero" : "Volto";
  $("pause").textContent = paused ? "Riprendi" : "Pausa";
  scene.overrideMaterial = sil ? black : null;
  ground.visible = !sil && !close;
  pivots.forEach((g, i) => {
    g.visible = cast;
    g.position.x = (i ? 1 : -1) * (close ? 0.725 : 1.04);
  });
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i < 3) {
        const g = k[keys[i]];
        g.visible = !g.visible;
        if (group)
          actors.forEach((m) => (m.joints[keys[i]].visible = g.visible));
      } else if (i === 3) {
        group = false;
        cast = !cast;
        angle = 0;
        idx = 1;
        $("view").textContent = "Fronte";
      } else if (i === 7) sil = !sil;
      else {
        expression = i;
        paused = false;
      }
      ui();
    }),
);
$("pause").onclick = () => {
  paused = !paused;
  ui();
};
$("zoom").onclick = () => {
  close = !close;
  ui();
};
$("view").onclick = () => {
  idx = (idx + 1) % 4;
  angle = [0.45, 0, Math.PI / 2, Math.PI][idx];
  $("view").textContent = ["Vista ¾", "Fronte", "Profilo", "Retro"][idx];
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  x = e.clientX;
};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    angle += (e.clientX - x) * 0.013;
    x = e.clientX;
  }
};
new ResizeObserver(() =>
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false),
).observe(canvas);
function frame(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  if (!paused) {
    t += dt;
    angry +=
      ((expression === 5 || (expression === 6 && t % 8 > 5) ? 1 : 0) - angry) *
      (1 - Math.exp(-9 * dt));
  }
  actors.forEach(({ root: body, joints: k }, role) => {
    if (!body.visible) return;
    const phase = t + role * 1.1;

    const snob = role === 1,
      stern = role === 2;
    const breath = 0.5 - 0.5 * Math.cos(t * 1.74);
    if (!role)
      for (const mesh of abdomen) mesh.morphTargetInfluences[0] = breath;
    const lift = snob
      ? Math.pow(0.5 - 0.5 * Math.cos(t * 1.05), 4) * (1 - angry)
      : 0;
    k.body.scale.y =
      1 + (stern ? 0.001 : snob ? 0.002 : 0.004) * Math.sin(phase * 1.74);
    k.body.rotation.x = stern ? 0.042 : 0;
    k.head.position.z = 0.19 - (stern ? 0.104 : 0);
    k.head.rotation.set(
      (stern ? 0.002 : snob ? -0.118 - 0.064 * lift : -0.03) +
        angry * 0.1 +
        (stern ? 0.001 : snob ? 0.004 : 0.012) * Math.sin(2 * phase),
      (stern ? 0.003 : 0.046) * Math.sin(0.84 * phase),
      (stern ? 0 : snob ? 0.063 : -0.055) * (1 - angry),
    );
    k.mouth.scale.y = 1 - 0.8 * angry;
    for (let s of [-1, 1]) {
      k["brow" + s].rotation.z =
        s *
        ((stern ? 0.235 : snob ? (s === 1 ? -0.29 : 0.12) : -0.165) *
          (1 - angry) +
          0.4 * angry);
      k["brow" + s].position.y =
        (stern ? 0.268 : snob ? (s === 1 ? 0.4 : 0.286) : 0.337) - angry * 0.04;
      k["stache" + s].rotation.z =
        s *
        (role === 2
          ? -0.02
          : role
            ? 0.19 - angry * 0.09
            : 0.084 - angry * 0.235);
      k["eye" + s].scale.y =
        (stern ? 0.81 : snob ? 0.63 : 1) *
        (1 - 0.24 * angry) *
        (1 - 0.96 * Math.pow(Math.max(0, Math.cos(phase * 1.72 + 1)), 120));
      k["elbow" + s].rotation.x =
        (stern ? -0.19 : -0.26) +
        (stern ? 0.001 : snob ? 0.009 : 0.021) * Math.sin(phase * 1.74 + s) -
        angry * 0.084;
    }
    body.rotation.y = angle;
  });
  pivots.forEach((g) => (g.rotation.y = angle));
  const aspect = canvas.clientWidth / canvas.clientHeight,
    h = Math.max(
      close ? 0.835 : 2.22,
      (group
        ? close
          ? 2.36
          : 3.18
        : cast
          ? close
            ? 2.24
            : 3.05
          : close
            ? 0.76
            : 1.32) / aspect,
    ),
    w = h * aspect;
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  let y = close ? (group ? Math.max(1.055, 2.053 - h / 2) : 1.625) : 1.015;
  camera.position.set(0, y + 0.34, 6);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
ui();
frame(last);
