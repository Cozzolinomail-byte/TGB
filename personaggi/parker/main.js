import { laboratory, inventory } from "./world.js";
import * as T from "three";
import { createParker } from "./actor.js";
import { V, world } from "./rig.js";
import { route } from "./navigation.js";
const renderer = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  }),
  canvas = renderer.domElement;

document.body.append(canvas);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(39, 1, 0.03, 80);
scene.background = new T.Color(0xe4ddca);
scene.add(new T.HemisphereLight(0xfff6ed, 0xc0aac6, 1.9));
const sun = new T.DirectionalLight(0xffefcd, 2.4);
sun.position.set(-4, 8, 5);
scene.add(sun);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
sun.shadow.normalBias = 0.012;
const ink = 0x274448,
  green = 0x38847c,
  gold = 0xf5b246,
  red = 0xe25131,
  cream = 0xffedcd;
function box(c, x, y, z, w, h, d, parent = scene) {
  const m = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color: c }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const floor = box(0xc0c6b6, 0, -0.08, 0, 12, 0.16, 10);
for (let i = -5; i <= 5; i++)
  box(0xa6b29f, i, 0.001, 0, 0.009, 0.002, 10).userData.ignore = true;
for (let i = -4; i <= 4; i++)
  box(0xa6b29f, 0, 0.001, i, 12, 0.002, 0.009).userData.ignore = true;
const boxes = [],
  targets = {},
  objects = {};
function block(x, z, w, d, p = 0.255) {
  boxes.push([x, z, w / 2 + p, d / 2 + p]);
}
block(0.25, -1.62, 1.48, 0.65);
box(ink, 0.25, 0.32, -1.62, 1.48, 0.64, 0.65);
box(green, 0.25, 0.66, -1.62, 1.49, 0.08, 0.66);
function item(id, x, z, h) {
  if (h) {
    block(x, z - 0.18, 0.75, 0.54);
    box(ink, x, h / 2, z - 0.18, 0.57, h, 0.43);
    box(green, x, h - 0.04, z - 0.18, 0.75, 0.08, 0.54);
  }
  const point = V(x, h + 0.09, z),
    o = {
      id,
      kind: "pickup",
      point,
      yaw: Math.PI,
      approach: V(x + 0.18, 0, z + 0.43),
    };
  const m = box(red, ...point.toArray(), 0.16, 0.18, 0.16);
  box(cream, 0, 0.025, 0, 0.165, 0.04, 0.165, m);
  objects[id] = m;
  targets[id] = o;
  m.userData.target = o;
}
item("A", -1.42, 0.56, 0);
item("B", 1.72, 1.06, 0);
item("C", -2.65, -1.08, 0.53);
item("D", 2.52, -1.17, 0.92);
function chair(id, x, z, h, auto = false) {
  const o = (targets[id] = {
    id,
    kind: "sit",
    seat: V(x, h, z),
    depth: 0.47,
    approach: V(x, 0, z + 0.47),
    yaw: 0,
  });
  block(x, z - 0.04, 0.64, 0.56, 0.18);
  const part = (...a) => {
    const m = box(...a);
    m.userData.target = o;
    return m;
  };
  part(auto ? red : gold, x, h - 0.056, z, 0.63, 0.112, 0.56);
  if (auto || h > 0.4)
    part(auto ? red : green, x, h + 0.29, z - 0.28, 0.64, 0.66, 0.095);
  for (const i of [-1, 1])
    for (const k of [-1, 1])
      part(ink, x + i * 0.24, h / 2 - 0.05, z + k * 0.2, 0.062, h - 0.1, 0.062);
  if (auto) {
    part(ink, x, h / 2 - 0.06, z, 0.55, h - 0.1, 0.5);
    part(ink, x - 0.35, h + 0.08, z, 0.08, 0.22, 0.59);
  }
}
chair("low", -2.48, 1.86, 0.38);
chair("high", 2.91, 0.92, 0.51);

// Amber token can travel between both docks. Scene owns the token.
const docks = [-0.14, 0.64].map((x, i) => {
  const pad = box(gold, x, 0.713, -1.37, 0.28, 0.026, 0.23);
  const target = {
    id: "dock" + i,
    kind: i ? "give" : "receive",
    approach: V(x + 0.18, 0, -0.94),
    point: V(x, 0.795, -1.37),
    yaw: Math.PI,
  };
  pad.userData.target = target;
  return target;
});
const token = box(cream, ...docks[0].point.toArray(), 0.13, 0.14, 0.13);
token.userData.target = docks[0];
objects.dock0 = token;
const hinge = new T.Group();
scene.add(hinge);
hinge.position.set(1.48, 0, -3.55);
const door = box(green, 0.5, 1, 0, 1, 2, 0.1, hinge),
  knob = box(gold, 0.84, 1, 0.11, 0.14, 0.08, 0.13, hinge);
box(ink, 1.44, 1, -3.55, 0.1, 2.1, 0.16);
block(1.98, -3.55, 1, 0.14);
const stock = inventory(),
  items = stock.items;
for (const id of items)
  if (objects[id] && /^[A-D]$/.test(id)) objects[id].visible = false;
let timeout;
function notify(msg, ms = 2000) {
  const toast = document.querySelector("#toast");
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => (toast.hidden = true), ms);
}
let previousSave = "",
  volatile = false;
function save() {
  const s = actor.getState();
  if (s.state === "preparing" && !s.remaining) return;
  const data = JSON.stringify({
    total: s.remaining,
    lit: s.remaining > s.reserve,
    items,
  });
  if (data === previousSave) return;
  previousSave = data;
  try {
    localStorage.setItem("TGB.parker.inventory.1", data);
  } catch {
    volatile = true;
  }
}
const butts = [];
function leaveButt(lit) {
  const c = actor.joints.cigarette,
    butt = c.clone();
  butt.userData.ignore = true;
  butt.position.copy(world(c));
  butt.quaternion.copy(c.getWorldQuaternion(new T.Quaternion()));
  butt.scale.copy(c.getWorldScale(V()));
  butt.getObjectByName("ember").visible = lit;
  butt.getObjectByName("smoke").visible = lit;
  scene.add(butt);
  butts.push({ butt, life: lit ? 5 : 0 });
  if (butts.length > 12) scene.remove(butts.shift().butt);
}
let dirty = false;
let path = [],
  goal,
  fast,
  attached;
const actor = createParker({
  cigarettes: stock.total,
  litAtStart: stock.lit,
  fatigue: 1.32,
  recovery: 2.65,
  emit(e) {
    if (e.type === "land") leaveButt(e.action === "throw");
    if (e.type === "reset" && attached) {
      scene.attach(attached);
      attached.visible = false;
      attached = null;
    }
    if (
      e.type === "release" &&
      e.id?.startsWith("dock") &&
      attached === token
    ) {
      const dock = docks.find((d) => d.id === e.id);
      scene.attach(token);
      token.position.copy(dock.point);
      token.rotation.set(0, 0, 0);
      token.userData.target = dock;
      objects[dock.id] = token;
      dock.kind = "receive";
      attached = null;
    }
    if (e.type === "contact" && objects[e.id]) {
      attached = objects[e.id];
      if (attached === token) {
        delete objects[e.id];
        docks.forEach((d) => (d.kind = "give"));
      }
      e.grip.attach(attached);
      attached.position.set(0, 0, 0);
      delete attached.userData.target;
    }
    if (e.type === "store" && attached) {
      if (!items.includes(e.id)) items.push(e.id);
      scene.attach(attached);
      attached.visible = false;
      attached = null;
    }
  },
});
scene.add(actor.root);
const { stations, wipe } = laboratory({
  scene,
  box,
  actor,
  targets,
  objects,
  block,
  boxes,
  hinge,
  knob,
  door,
  save,
  items,
  notify,
});
const exitCar = document.querySelector("#exitCar");
exitCar.onclick = () => actor.playAction("stand");

actor.root.traverse((m) => {
  if (m.isMesh && !m.userData.hot) m.castShadow = true;
});
function next(continuation = true) {
  const p = path.shift();
  if (!path.length && goal) actor.interact(goal);
  else actor.moveTo(p, fast, null, continuation);
}
let ring,
  age = 0;
function go(p, o, run) {
  if (actor.getState().seat === "car") {
    actor.playAction("stand");
    return;
  }
  if (actor.getState().action && stations[actor.getState().action]) return;
  if (o?.perform && actor.getState().held)
    return notify("Prima posa il cubo sulla base.");
  if (o?.perform && !pov) {
    yaw = o.view;
    pitch = 0.24;
    zoom = o.id === "car" ? 4.7 : 3.85;
  }
  const steps = route(actor.root.position, p, boxes);
  if (!steps.length) return notify("Qui non ci arrivo.");
  if (o?.kind === "give" && !actor.getState().held) return;
  // Transfer free look to the body once, keeping the view heading continuous.
  if (pov && pan) {
    actor.root.rotation.y += pan;
    pan = 0;
  }
  goal = o;
  path = steps;
  fast = run;
  next(false);
  if (ring) {
    scene.remove(ring);
    ring.geometry.dispose();
    ring.material.dispose();
  }
  ring = new T.Mesh(
    new T.RingGeometry(0.135, 0.16, o ? 4 : 48),
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      side: T.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  if (o) ring.rotation.z = 0.785;
  ring.position.copy(o?.point || o?.seat || p);
  ring.position.y += o?.point?.y ? 0.11 : 0.014;
  ring.userData.ignore = true;
  scene.add(ring);
  age = 0;
}
let yaw = 0.12,
  pitch = 0.19,
  zoom = 3.95,
  down,
  last,
  drag;
const ray = new T.Raycaster();
let tapTimer,
  pov = false,
  pan = 0,
  tilt = 0;
const lenses = document.querySelector("#lenses"),
  removeButton = document.querySelector("#remove");
removeButton.onclick = () => actor.touch("glasses");

function tap(x, y) {
  if (
    pov &&
    (x < 26 || x > canvas.clientWidth - 26 || y > canvas.clientHeight - 24)
  )
    return removeButton.onclick();
  const { left, top, width, height } = canvas.getBoundingClientRect();
  ray.setFromCamera(
    new T.Vector2((2 * (x - left)) / width - 1, 1 - (2 * (y - top)) / height),
    camera,
  );
  for (const hit of ray.intersectObjects(scene.children, true)) {
    let m = hit.object,
      body = false,
      o,
      hot,
      skip = false;
    for (; m; m = m.parent) {
      if (!m.visible || m.userData.ignore) skip = true;
      if (m === actor.root) {
        body = true;
        if (pov) skip = true;
      }
      hot ||= m.userData.hot;
      o ||= m.userData.target;
    }
    if (skip) continue;
    if (body) {
      if (
        (hot === "hand" || hot === "cig") &&
        actor.getState().state === "hand"
      ) {
        if (tapTimer) {
          clearTimeout(tapTimer);
          tapTimer = null;
          actor.playAction("stamp");
        } else
          tapTimer = setTimeout(() => {
            tapTimer = null;
            actor.playAction("throw");
          }, 325);
      } else if (hot) actor.touch(hot);
      else if (actor.getState().seat) actor.playAction("stand");
      return;
    }
    if (o) {
      if (actor.getState().seat === o.id) actor.playAction("stand");
      else go(o.approach, o, false);
      return;
    }
    if (hit.object === floor) {
      const now = performance.now(),
        run =
          last && now - last.t < 355 && Math.hypot(last.x - x, last.y - y) < 34;
      last = { t: now, x, y };
      go(hit.point.setY(0), null, !!run);
    }
    return;
  }
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  down = { x: e.clientX, y: e.clientY, yaw, pitch, pan, tilt };
  drag = false;
};
canvas.onpointermove = (e) => {
  if (!down) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 7) drag = true;
  if (drag) {
    if (pov) {
      pan = down.pan - dx * 0.007;
      tilt = T.MathUtils.clamp(down.tilt + dy * 0.006, -0.95, 1.22);
      return;
    }
    yaw = down.yaw - dx * 0.009;
    pitch = Math.max(-0.04, Math.min(1.3, down.pitch + dy * 0.008));
  }
};
canvas.onpointerup = (e) => {
  if (down && !drag) tap(e.clientX, e.clientY);
  down = null;
};
canvas.onpointercancel = () => (down = null);
function scale(d) {
  zoom = Math.max(1.05, Math.min(12, zoom * d));
}
canvas.onwheel = (e) => scale(Math.exp(e.deltaY * 0.001));
document.querySelector("button").onclick = () =>
  (zoom = zoom > 4 ? 3.95 : zoom > 2 ? 1.18 : 6.9);
document.querySelector("#center").onclick = () => {
  pan = tilt = 0;
  yaw = actor.root.rotation.y + 0.18;
  pitch = 0.16;
  zoom = 3.95;
  document.querySelector("details").open = false;
};
function fitPreview() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
new ResizeObserver(fitPreview).observe(canvas);
fitPreview();
function frame(dt) {
  for (const entry of butts)
    if (entry.life > 0 && (entry.life -= dt) <= 0) {
      entry.butt.getObjectByName("ember").visible = false;
      entry.butt.getObjectByName("smoke").visible = false;
    }
  actor.update(dt);
  if (path.length && !actor.getState().moving) next();
  save();
  const status = actor.getState();
  exitCar.hidden = status.seat !== "car" || !!status.action;
  if (
    status.moving &&
    !status.action &&
    !status.seat &&
    !status.held &&
    goal !== wipe &&
    actor.root.position.distanceTo(wipe.approach) < 0.15 &&
    !dirty
  ) {
    dirty = true;
    path = [];
    goal = wipe;
    actor.interact(wipe);
  }
  if (actor.root.position.distanceTo(wipe.approach) > 0.6) dirty = false;
  if (status.action === "wipe") dirty = true;
  if (status.action === "wc" || status.action === "desert") {
    yaw = 0.58;
    pitch = 0.12;
  }

  if (ring) ring.material.opacity = Math.max(0, 1 - (age += dt) * 1.3);
  const focus = actor.root.position.clone();
  focus.y = zoom < 2 ? world(actor.joints.head).y + 0.1 : zoom < 4 ? 0.9 : 0.63;
  const d =
    zoom *
    (zoom > 5
      ? Math.max(1, Math.min(1.65, 1 / camera.aspect))
      : Math.max(1, (zoom < 2 ? 0.54 : 0.49) / camera.aspect));
  camera.position
    .copy(focus)
    .add(
      V(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      ).multiplyScalar(d),
    );
  camera.lookAt(focus);
  const cut =
    (status.action === "car" ||
      (status.action === "stand" && status.seat === "car")) &&
    stations.car.cut;
  const gag = status.action === "desert" || status.action === "wc";
  const worn = status.worn && !gag && !cut;
  if (cut) {
    camera.position.set(
      -2.87,
      1.88,
      -3.61 + Math.max(3.95, 4.03 / camera.aspect),
    );
    camera.lookAt(-2.87, 0.85, -3.61);
  }
  const near = cut ? camera.position.z + 3.61 - 1.67 : 0.03;
  if (camera.near !== near) {
    camera.near = near;
    camera.updateProjectionMatrix();
  }
  if (status.action === "desert" && stations.desert.sky) {
    const sky = stations.desert.sky;
    const dir = focus.clone().sub(camera.position).normalize();
    dir.lerp(V(-5.4, 4.65, -9.43).normalize(), sky);
    camera.lookAt(camera.position.clone().add(dir));
  }
  if (pov !== worn) {
    pov = worn;
    pan = tilt = 0;
    lenses.hidden = removeButton.hidden = !pov;
    camera.fov = pov ? 78 : 39;
    camera.updateProjectionMatrix();
  }
  if (pov) {
    camera.position
      .copy(world(actor.joints["eye1"]))
      .lerp(world(actor.joints["eye-1"]), 0.5);
    const heading = actor.root.rotation.y + pan;
    // Keep head turns and side-to-side gait out of first-person travel.
    if (!status.seat && status.action !== "car" && status.action !== "stand") {
      camera.position.x = actor.root.position.x;
      camera.position.z = actor.root.position.z;
    }
    camera.lookAt(
      camera.position
        .clone()
        .add(V(Math.sin(heading), -Math.tan(0.16 + tilt), Math.cos(heading))),
    );
    actor.joints.head.visible = false;
  }
  const inside =
    (status.action === "car" || status.seat === "car") && stations.car.inside;
  for (const s of [-1, 1]) actor.joints["hip" + s].visible = !inside;
  renderer.render(scene, camera);
  for (const s of [-1, 1]) actor.joints["hip" + s].visible = true;
  actor.joints.head.visible = true;
}
let old = performance.now();
function tick(now) {
  frame(Math.min(0.05, (now - old) / 1000));
  old = now;
  requestAnimationFrame(tick);
}
tick(old);
if (typeof CHECK !== "undefined" && CHECK) {
  window.lab = {
    advance() {
      actor.update(1 / 60);
      if (path.length && !actor.getState().moving) next();
    },
    camera,
    actor,
    targets,
    go,
    cam: (a, b, c) => {
      yaw = a;
      pitch = b;
      zoom = c;
      frame(0);
    },
    step(n) {
      for (let i = 0; i < n; i++) actor.update(1 / 60);
      frame(0);
    },
    xy(p) {
      const v = p.clone().project(camera);
      return [
        ((v.x + 1) * canvas.clientWidth) / 2,
        ((1 - v.y) * canvas.clientHeight) / 2,
      ];
    },
    V,
    world,
  };
}
// Optional rehearsal controls, separate from normal input.
const panel = document.querySelector("details");
panel.querySelectorAll("button").forEach(
  (button) =>
    (button.onclick = () => {
      const name = button.dataset.act;
      const status = actor.getState();
      if (name === "stock") {
        notify(
          status.remaining +
            " sigarette · " +
            items.length +
            " oggetti" +
            (volatile ? " · solo sessione" : ""),
          3200,
        );
        panel.open = false;
        return;
      }
      if (status.seat && name === "glasses") {
        actor.playAction("glasses");
        panel.open = false;
        return;
      }
      if (status.seat === "car") {
        exitCar.onclick();
        panel.open = false;
        return;
      }
      const busy = () =>
        (panel.querySelector("output").textContent =
          "Finisci il gesto, alzati o libera la mano.");
      if (
        status.held ||
        status.seat ||
        (status.action && status.action !== "pocket") ||
        status.breath ||
        status.moving
      )
        return busy();
      if (stations[name]) {
        const station = stations[name];
        go(station.approach, station, false);
        yaw = station.view;
        pitch = 0.24;
        zoom = name === "car" ? 4.7 : 3.85;
      } else if (name === "cig") {
        if (!actor.touch(status.state === "hand" ? "mouth" : "cig"))
          return busy();
        zoom = 3.45;
        pitch = 0.12;
        yaw = actor.root.rotation.y + 0.37;
      } else if (name === "run") {
        const z = actor.root.position.z > 0 ? -4.1 : 4.1;
        const x = actor.root.position.x > 0 ? -4.35 : 4.35;
        go(V(x, 0, z), null, true);
        yaw =
          Math.atan2(x - actor.root.position.x, z - actor.root.position.z) +
          0.68;
        pitch = 0.24;
        zoom = 4.7;
      } else {
        if (!actor.playAction(name)) return busy();
        yaw =
          actor.root.rotation.y +
          (["back", "scratch"].includes(name) ? 2.63 : 0.49);
        pitch = 0.12;
        zoom = 3.35;
      }
      panel.querySelector("output").textContent = "";
      panel.open = false;
    }),
);
