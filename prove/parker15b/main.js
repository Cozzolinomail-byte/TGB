import * as T from "three";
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
import { createParker } from "./actor.js";
import { trousers } from "./trousers.js";
let grabbed = false,
  stored = false;
const p = createParker({
    emit: (e) => {
      if (e.type === "store") stored = true;
      if (e.type === "contact") grabbed = true;
    },
    auto: false,
    random: () => 0.65,
    fatigue: 2.4,
    recovery: 2.6,
  }),
  pants = trousers(p.joints),
  group = new T.Group();
group.add(p.root);
scene.add(group);
function box(color, x, y, z, w, h, d) {
  const m = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color }),
  );
  m.position.set(x, y, z);
  group.add(m);
  return m;
}
const chair = new T.Group();
group.add(chair);
for (const m of [
  box(0xf5b246, 0, 0.406, -0.47, 0.65, 0.105, 0.55),
  box(0x38847c, 0, 0.75, -0.74, 0.65, 0.73, 0.081),
])
  chair.add(m);
for (let x of [-0.25, 0.25])
  for (let z of [-0.67, -0.27])
    chair.add(box(0x274448, x, 0.18, z, 0.06, 0.36, 0.06));
const prop = box(0xe25131, 0.34, 0.09, 0.39, 0.16, 0.18, 0.16);
const ground = new T.Mesh(
  new T.PlaneGeometry(10, 10),
  new T.ShadowMaterial({ opacity: 0.2 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
renderer.shadowMap.enabled = true;
sun.castShadow = true;
sun.shadow.mapSize.set(512, 512);
Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
sun.shadow.normalBias = 0.008;
group.traverse((m) => {
  if (m.isMesh) m.castShadow = true;
});
const buttons = [...document.querySelectorAll("nav button")],
  label = document.querySelector("#status");
let mode = 4,
  newFit = true,
  close = false,
  paused = false,
  slow = false,
  age = 0,
  angle = 0.73,
  x;
function action(i) {
  mode = i;
  age = 0;
  grabbed = stored = false;
  paused = false;
  p.reset();
  chair.visible = i === 6;
  if (i === 4 || i === 5) p.moveTo(V(0, 0, 100), i === 5);
  if (i === 6)
    p.interact({
      kind: "sit",
      id: "s",
      seat: V(0, 0.46, -0.47),
      depth: 0.47,
      approach: V(),
      yaw: 0,
    });
  if (i === 7)
    p.interact({
      kind: "pickup",
      id: "floor",
      floorPick: true,
      point: V(0.34, 0.18, 0.39),
      approach: V(),
      yaw: 0,
    });
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i <= 1) newFit = i === 1;
      else if (i === 2) close = !close;
      else action(i);
    }),
);
const view = document.querySelector("#view"),
  pause = document.querySelector("#pause");
let idx = 0;
view.onclick = () => {
  idx = (idx + 1) % 4;
  angle = [0.73, Math.PI / 2, Math.PI, 0][idx];
  view.textContent = ["Vista ¾", "Profilo", "Retro", "Fronte"][idx];
};
document.querySelector("#zoom").onclick = (e) => {
  slow = !slow;
  e.target.textContent = slow ? "½×" : "1×";
};
pause.onclick = () => (paused = !paused);
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  x = e.clientX;
};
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
function frame(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)) * (slow ? 0.5 : 1);
  last = now;
  if (!paused) {
    age += dt;
    if (mode === 6 && age > 2.25 && age - dt <= 2.25) p.moveTo(V(0, 0, 0.01));
    if ((mode === 6 && age > 4) || (mode === 7 && age > 3.5)) action(mode);
    group.rotation.y = 0;
    group.updateMatrixWorld();
    p.update(dt);
    p.root.position.z = 0;
  }
  prop.visible = mode === 7 && !stored;
  if (grabbed)
    prop.position.copy(
      group
        .worldToLocal(p.getAnchor("grip").getWorldPosition(V()))
        .add(V(0, -0.09, 0)),
    );
  else prop.position.set(0.34, 0.09, 0.39);
  pants(newFit);
  group.rotation.y = angle;
  buttons.forEach((b, i) =>
    b.setAttribute(
      "aria-pressed",
      String(i === +newFit || i === mode || (i === 2 && close)),
    ),
  );
  pause.textContent = paused ? "Riprendi" : "Pausa";
  label.textContent =
    (newFit ? "v15B" : "v14") +
    " · " +
    (p.getState().breath ? "Affanno" : buttons[mode].textContent);
  const aspect = canvas.clientWidth / canvas.clientHeight,
    h = Math.max(close ? 1.27 : 2.05, (mode === 6 ? 1.94 : 1.55) / aspect),
    w = h * aspect;
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  let y = close ? 0.54 : 0.9;
  camera.position.set(0, y + 0.61, 6);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
action(6);
frame(last);
