import * as T from "three";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
const sun = new T.DirectionalLight(0xffdeae, 2.05),
  rim = new T.DirectionalLight(0xff8561, 2.7);
sun.position.set(-4, 8, 5);
rim.position.set(3, 3, -4);
scene.add(sun, rim, new T.HemisphereLight(0xffeeff, 0xb396cb, 1.48));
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
// Service yard, last light
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  yard = group(scene);
function slab(c, x, y, z, w, h, d) {
  const o = box(yard, c, x, y, z, w, h, d);
  o.receiveShadow = true;
  return o;
}
function glow(o, c) {
  o.material = new T.MeshBasicMaterial({ color: c });
  o.castShadow = false;
  return o;
}
function panel(p, x, y, z, w, h, draw) {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = Math.round((1024 * h) / w);
  let ctx = cv.getContext("2d");
  ctx.scale(cv.width / 1000, cv.height / 300);
  draw(ctx);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return add(
    p,
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: T.DoubleSide,
      }),
    ),
    x,
    y,
    z,
  );
}
function label(p, x, y, z, w, h, title, color, bg, sub = "") {
  return panel(p, x, y, z, w, h, (c) => {
    if (bg) {
      c.fillStyle = bg;
      c.fillRect(0, 0, 1000, 300);
    }
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = "italic 1000 " + (sub ? 181 : 215) + "px Arial";
    c.fillText(title, 500, sub ? 186 : 225, 930);
    if (sub) {
      c.font = "bold 64px monospace";
      c.fillText(sub, 500, 270, 920);
    }
  });
}
scene.background = new T.Color(0x573357);
panel(yard, 0, 3, -11, 28, 12, (c) => {
  let grad = c.createLinearGradient(0, 0, 0, 300);
  ["#22193e", "#663969", "#d35a64", "#ffae69", "#ffbd76"].forEach((col, i) =>
    grad.addColorStop(i / 4, col),
  );
  c.fillStyle = grad;
  c.fillRect(0, 0, 1000, 300);
});
glow(
  mesh(yard, white, new T.CircleGeometry(0.65, 32), -3.1, 2.25, -9),
  0xffda83,
);
for (let i = -9; i < 10; i++) {
  const h = 1 + 0.64 * cos(i * 2.7);
  glow(
    form(
      group(yard, i * 0.98, 0, -7.4),
      ink,
      [
        [0, 1.6, 1],
        [h * 0.57, 0.74, 0.5],
        [h, 0.44, 0.28],
      ],
      6,
    ),
    0x743852,
  );
}
slab(0x564856, 0, -0.066, 0, 28, 0.12, 22);
for (let i = -4; i <= 4; i++) slab(0x3e3243, i * 2, 0.001, 0, 0.014, 0.006, 16);
for (let z = -5; z <= 5; z += 2) slab(0x3e3243, 0, 0.001, z, 23, 0.006, 0.014);
for (const s of [-1, 1]) {
  for (let i = 0; i < 6; i++)
    slab(0xd99751, s * 3.13, 0.008, -1.7 + i * 0.606, 0.082, 0.01, 0.47);
  for (let i = 0; i < 3; i++) {
    const u = group(yard, s * (3.25 + i * 0.61), 0, -5.3);
    form(u, 0x243646, [
      [0, 0.079, 0.065],
      [1.45 + i * 0.25, 0.087, 0.078],
      [1.53 + i * 0.25, 0.04, 0.04],
    ]);
    box(u, 0x243646, 0.13, 0.8, 0, 0.28, 0.119, 0.1);
    box(u, 0x243646, 0.26, 1, 0, 0.1, 0.49, 0.09);
  }
}
for (const x of [-3.88, 3.8]) {
  slab(ink, x, 1.91, -5, 0.09, 3.82, 0.095);
  slab(ink, x, 3.52, -5, 0.79, 0.07, 0.07);
}
for (let j = 0; j < 2; j++)
  for (let n = 0; n < 12; n++) {
    const x = -4 + n * 0.66;
    slab(
      ink,
      x + 0.33,
      3.4 + j * 0.17 - 0.55 * cos(x * 0.43),
      -5,
      0.69,
      0.019,
      0.02,
    ).rotation.z = 0.235 * sin(x * 0.43);
  }
const wall = 0x287270,
  metal = 0x292a40,
  coral = 0xdf523c;
slab(wall, 0.88, 1.71, -3.47, 6.45, 3.42, 0.54);
slab(0x124451, 0.88, 0.36, -3.17, 6.46, 0.72, 0.08);
slab(coral, 0.88, 0.76, -3.155, 6.46, 0.13, 0.09);
slab(metal, 0.88, 3.45, -3.36, 6.65, 0.18, 1);
glow(slab(coral, 0.88, 3.452, -2.841, 6.63, 0.068, 0.04), 0xff7652);
slab(metal, 0, 1.29, -3.12, 3.45, 2.58, 0.15);
for (let i = 0; i < 16; i++)
  slab(
    i % 2 ? 0x455664 : 0x40525e,
    0,
    0.084 + i * 0.151,
    -3.017,
    3.18,
    0.137,
    0.08,
  );
for (let s of [-1, 1]) {
  slab(0x101f2c, s * 1.65, 1.21, -2.95, 0.099, 2.42, 0.116);
  glow(slab(white, s * 1.65, 1.89, -2.873, 0.042, 0.88, 0.05), 0x83ffeb);
}
slab(ink, 0, 2.92, -2.89, 3.61, 0.948, 0.17);
panel(yard, 0, 2.92, -2.79, 3.57, 0.91, (c) => {
  c.fillStyle = "#21172c";
  c.fillRect(0, 0, 1000, 300);
  c.lineWidth = 7;
  c.strokeStyle = "#ff5944";
  c.shadowColor = "#ff312e";
  c.shadowBlur = 15;
  c.strokeRect(10, 11, 980, 278);
  c.textAlign = "center";
  c.fillStyle = "#ffdb82";
  c.font = "italic 1000 178px Arial";
  c.fillText("FIST & FUEL", 500, 184, 918);
  c.fillStyle = "#6effdf";
  c.font = "bold 61px monospace";
  c.fillText("★  F I G H T I N G   P U B  ★", 500, 261, 860);
});
slab(0x173947, 2.86, 1.25, -3.09, 1.51, 2.51, 0.22);
label(
  yard,
  2.88,
  2.874,
  -2.951,
  1.82,
  0.596,
  "FOSSIL FOOL",
  "#ffdf9a",
  "#aa3732",
  "GAS   •   SINCE THE JURASSIC",
);
label(
  yard,
  2.88,
  1.834,
  -2.956,
  0.92,
  0.304,
  "STAFF ONLY",
  "#201c2b",
  "#ffa869",
);
slab(gold, 3.37, 1.086, -2.954, 0.199, 0.06, 0.113);
for (let x of [-2.047, 1.956]) {
  slab(coral, x, 1.28, -2.964, 0.145, 2.55, 0.19);
  glow(slab(white, x, 2.49, -2.82, 0.28, 0.119, 0.14), 0xffd484);
}
for (let s of [-1, 1]) {
  const lamp = new T.PointLight(s < 0 ? 0xff6532 : 0x22ffd7, 5, 4);
  add(yard, lamp, s * 1.96, 2.57, -1.98);
  const x = s * 3.39;
  slab(0x20454a, x, 0.52, -1.83, 1.26, 0.94, 0.867);
  slab(ink, x, 1.031, -1.83, 1.34, 0.138, 0.93);
  label(
    yard,
    x,
    0.62,
    -1.384,
    0.84,
    0.27,
    s < 0 ? "RECYCLE" : "USED OIL",
    "#ffbe65",
    "#24213a",
  );
  for (let j = 0; j < 3; j++)
    gem(yard, ink, x + 0.34 * cos(j * 2), 1.15, -1.8, 0.33, 0.32, 0.28);
}
for (let n = 0; n < 42; n++) {
  const a = (n * 2 * pi) / 42;
  slab(
    0xe4b374,
    2.15 * sin(a),
    0.011,
    1.4 * cos(a),
    0.234,
    0.01,
    0.042,
  ).rotation.y = Math.atan2(1.4 * sin(a), 2.15 * cos(a));
}
const actors = clerks(scene),
  names = ["FOSSIL FOOL", "HELL", "GASINO", "EXXHAUST"],
  colors = ["#4ce6cd", "#ff795f", "#f4bd46", "#cba4ff"];
const pairs = [
  [0, 2, 1, 3],
  [1, 3, 0, 2],
  [0, 1, 2, 3],
  [2, 3, 1, 0],
  [3, 0, 1, 2],
  [1, 2, 0, 3],
];
let round = 0,
  t = 0,
  last = 0,
  paused = false,
  sound = false,
  ac,
  freeze = 0;
for (const p of actors) {
  for (let s of [-1, 1]) {
    const r = p.root.userData[s];
    const geo = r.leg.children[0].geometry;
    r.pos = geo.attributes.position;
    r.base = r.pos.clone();
    r.hand.clear();
    gem(r.hand, p.skin, 0, -0.181, 0, 0.197, 0.238, 0.218);
    gem(r.hand, p.skin, -s * 0.145, -0.191, 0.062, 0.105, 0.156, 0.141);
    const mug = (r.beer = group(scene));
    form(
      mug,
      0xdf8122,
      [
        [-0.141, 0.088, 0.088],
        [0.12, 0.11, 0.11],
      ],
      10,
    );
    form(
      mug,
      white,
      [
        [0.104, 0.115, 0.115],
        [0.15, 0.109, 0.109],
      ],
      10,
    );
    for (let n = -1; n <= 1; n++)
      gem(mug, white, n * 0.055, 0.154, 0, 0.069, 0.043, 0.073);
    ring(mug, 0xfcc85b, 0.103, 0, 0, 0.067, 0.017).scale.y = 1.38;
  }
}
function select() {
  const q = pairs[round];
  for (let i = 0; i < 2; i++) {
    $(i ? "b" : "a").textContent = names[q[i]];
    $(i ? "right" : "left").style.setProperty("--c", colors[q[i]]);
  }
}
select();
$("swap").onclick = () => {
  round = (round + 1) % pairs.length;
  t = 0;
  freeze = 0;
  select();
};
$("pause").onclick = () => {
  $("pause").textContent = (paused = !paused) ? "Riprendi" : "Pausa";
};
$("sound").onclick = () => {
  sound = !sound;
  if (sound) {
    ac ??= new AudioContext();
    ac.resume();
  }
  $("sound").textContent = sound ? "Audio on" : "Audio off";
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.querySelector("main").requestFullscreen?.();
function note(hz, end, len, vol, kind = "sine") {
  if (!sound) return;
  const osc = ac.createOscillator(),
    gain = ac.createGain(),
    now = ac.currentTime;
  osc.type = kind;
  osc.frequency.setValueAtTime(hz, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + len);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(now + len);
}
const beats = [
  [1.35, 0],
  [2.65, 1],
  [3.3, 1],
  [4.86, 0],
  [6.36, 1],
  [7.75, 0],
  [8.46, 0],
  [10, 1],
  [11.3, 0],
  [12.68, 1],
  [13.17, 1],
  [14.65, 0],
  [15.27, 0],
  [16.29, 1],
  [17.71, 0],
];
const sparks = group(scene);
for (let i = 0; i < 11; i++) {
  const o = glow(
    box(sparks, gold, 0, 0, 0, 0.129, 0.034, 0.01),
    i % 2 ? 0xffdb53 : 0xfff9d2,
  );
  o.rotation.z = (i * 2 * pi) / 11;
}
function legs(p, s, reach, bend, hop) {
  const r = p.root.userData[s],
    { pos, base, shoe } = r;
  r.leg.rotation.z = s * 0.103;
  shoe.rotation.z = -s * 0.103;
  const z = s * reach + 0.12;
  for (let k = 0; k < pos.count; k++) {
    const y = base.getY(k),
      low = y < -2,
      mid = y < -0.8 && !low;
    pos.setY(k, y + (low ? bend + hop : mid ? bend * 0.48 : 0));
    const radial = base.getZ(k) - base.getZ(k - (k % 8) + 2);
    pos.setZ(
      k,
      low
        ? radial + z + (k < 8 ? 0.06 : 0)
        : mid
          ? radial + 0.38 + s * reach * 0.52 + bend * 0.84
          : base.getZ(k),
    );
  }
  pos.needsUpdate = true;
  shoe.position.z = z;
  shoe.position.y = -3.409 + bend + hop;
}
const pt = new T.Vector3(),
  gauss = (x, w) => Math.exp((-x * x) / (w * w));
function render(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  const prev = t;
  if (!paused) {
    if (freeze > 0) freeze -= dt;
    else t += dt;
  }
  if (t >= 20) {
    t = 0;
    round = (round + 1) % pairs.length;
    select();
  }
  const q = pairs[round],
    hp = [100, 100];
  let recoil = [0, 0],
    att = [0, 0],
    focus = 0,
    impact = 10,
    dir = 1,
    who = 0;
  for (let [moment, n] of beats) {
    const d = t - moment;
    if (d >= 0) {
      hp[1 - n] -= 12.5;
      impact = d;
      dir = n ? -1 : 1;
      who = n;
    }
    if (prev < moment && d >= 0) {
      freeze = 0.055;
      note(165, 39, 0.2, 0.29);
      note(523, 80, 0.091, 0.063, "triangle");
    }
    recoil[1 - n] += gauss(d - 0.128, 0.138);
    att[n] += gauss(d, 0.159);
    focus += gauss(d + 0.018, 0.38);
  }
  if (prev < 0.29 && t >= 0.29) {
    note(921, 920, 0.72, 0.11);
    note(1381, 1379, 0.64, 0.04);
  }
  const end = Math.min(1, Math.max(0, (t - 17.71) * 2.1));
  $("left").style.width = hp[0] + "%";
  $("right").style.width = hp[1] + "%";
  $("clock").textContent = String(Math.ceil(20 - t)).padStart(2, "0");
  $("call").textContent =
    t < 0.83 ? "TIMBRA!" : t > 18.1 && t < 19.76 ? "FINE TURNO!" : "";
  sparks.visible = impact < 0.29;
  sparks.position.set(dir * 0.345, 1.994, 0.549);
  sparks.children.forEach((o) => {
    const a = o.rotation.z;
    o.position.set(
      (0.123 + impact * 1.41) * cos(a),
      (0.115 + impact * 1.47) * sin(a),
      0,
    );
    o.scale.setScalar(Math.max(0, 1 - impact / 0.29));
  });
  q.forEach((id, index) => {
    const p = actors[id],
      { root, torso, head } = p;
    p.move(t + index);
    const fight = index < 2,
      sign = index % 2 ? -1 : 1,
      a = att[index] || 0,
      hit = recoil[index] || 0;
    const pulse = sin(5.3 * t + index * pi),
      lose = index === 1 ? end : 0,
      win = index === 0 ? end : 0;
    root.scale.set(0.199, 0.329, 0.214).multiplyScalar(fight ? 1.09 : 0.93);
    const bend = fight
      ? 0.235 + 0.064 * pulse + 0.26 * hit + 0.42 * lose
      : 0.02;
    root.position.set(
      fight
        ? -sign *
            (0.895 +
              0.153 * sin(t * 3) * (1 - Math.min(1, focus)) -
              0.267 * focus -
              0.307 * a +
              0.22 * hit +
              0.4 * lose)
        : -sign * 2.15,
      fight ? -0.359 * bend : 0.034 * Math.max(0, pulse),
      fight ? 0.16 : -1.25,
    );
    root.rotation.y =
      sign * (fight ? 1.235 - 0.64 * win : 0.47 + 0.123 * sin(t * 3));
    torso.rotation.z = fight ? sign * 0.058 : sign * 0.103 * sin(5 * t);
    torso.rotation.x = fight
      ? 0.129 + 0.201 * a - 0.32 * hit + 0.54 * lose - 0.146 * win
      : 0.052 + 0.09 * pulse;
    head.rotation.x = fight
      ? -0.096 - 0.17 * hit + 0.25 * lose
      : -0.194 + 0.095 * pulse;
    head.rotation.y = sign * (fight ? 0.211 : 0.32);
    if (!fight) p.mouth.scale.y = 0.74 + 0.25 * pulse;
    for (let s of [-1, 1]) {
      const r = root.userData[s],
        lead = s === -sign;
      r.beer.visible = !fight && lead;
      if (fight) {
        legs(p, s, 0.908 - 0.18 * win, bend, 0);
        const reach = lead ? a : 0;
        r.a.rotation.z = s * (0.166 + 0.082 * pulse);
        r.a.rotation.x =
          -0.633 -
          0.17 * (lead ? 1 : 0) -
          0.082 * pulse -
          1.42 * reach -
          2.22 * win +
          0.58 * lose;
        r.fore.rotation.set(
          -1.91 + 1.79 * reach + 1.49 * win + 1.64 * lose,
          0,
          -s * 0.106,
        );
      } else {
        legs(p, s, 0.165, 0, 0);
        const wave = sin(5 * t + index + s);
        r.a.rotation.z = s * (0.55 + 0.18 * wave);
        r.a.rotation.x = lead ? -1.31 - 0.38 * wave : -2.57 + 0.48 * wave;
        r.fore.rotation.set(lead ? -1.29 : -0.48, 0, -s * 0.112);
        if (lead) {
          r.hand.getWorldPosition(pt);
          r.beer.position.copy(pt);
          r.beer.position.y += 0.064;
          r.beer.position.z += 0.028;
          r.beer.rotation.z = 0.189 * wave;
        }
      }
    }
  });
  const aspect = canvas.clientWidth / canvas.clientHeight,
    span = Math.max(4.62, 7.36 / aspect),
    w = span * aspect;
  const shake =
    impact < 0.17 ? 0.052 * sin(impact * 125) * (1 - impact / 0.17) : 0;
  Object.assign(camera, {
    left: -w / 2,
    right: w / 2,
    top: span / 2,
    bottom: -span / 2,
  });
  const y = 1.86 + shake;
  camera.position.set(0, y + 1.68, 12);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
new ResizeObserver(() =>
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false),
).observe(canvas);
render(0);
