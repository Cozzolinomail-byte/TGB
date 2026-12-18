import { master } from "./master.js";
import { Scene } from "three";
import assert from "node:assert/strict";
const w = master(new Scene(), { layout: process.argv[2] || "01" });
const { size } = w;

function route(points) {
  let [x, z] = points[0];
  for (let [u, v] of points.slice(1)) {
    let n = Math.ceil(Math.hypot(u - x, v - z) * 50),
      dx = (u - x) / n,
      dz = (v - z) / n;
    for (let i = 0; i < n; i++) {
      w.animate({ x, z }, 0.02);
      assert(
        w.free(x + dx, z + dz, w.ground(x, z)),
        JSON.stringify([x, z, u, v]),
      );
      x += dx;
      z += dz;
    }
  }
}
if (size.width === 15) {
  route([
    [1, 2.4],
    [2.2, 4],
    [2.2, 8],
    [4, 12],
    [4, 20],
    [6, 25],
  ]);
  route([
    [1, 2.4],
    [-3.5, 1],
    [-3.5, -4],
  ]);
  route([
    [1, 2.4],
    [2.9, 0],
    [2.9, -4.25],
    [10, -4.25],
    [10, 5],
  ]);
  route([
    [2.9, -4],
    [2.5, -4],
    [2.5, -11],
    [2.5, -4],
  ]);
  route([
    [2.9, 0],
    [2.9, -0.51],
    [5, -0.51],
  ]);
  for (let [x, z] of [
    [0, 5.9],
    [0, 15],
    [0, 22.4],
    [0, 27.6],
    [5, 1.25],
    [0, 25],
    [7.4, 0],
    [0, -6.1],
  ])
    assert(!w.free(x, z, 0));
  console.log("Percorsi e ostacoli OK");
}
// Low-speed articulated vehicle. Rear bogie follows two tangent 20 m arcs.
// Fifth wheel at tractor rear axle group. Trailer axle group 12 m aft.
let x = -53,
  z = 60,
  a = -Math.PI / 2,
  b = a,
  minGap = Infinity;
const obstacles = w.blocks.filter(
  (o) =>
    !["Autoarticolato", "Serbatoio", "Ruota", "Mozzo", "Specchio"].includes(
      o.m.name,
    ),
);
function check(angle, offset, half, width) {
  let c = Math.cos(angle),
    s = Math.sin(angle);
  let X = x + offset * c,
    Z = z + offset * s;
  for (let o of obstacles) {
    let dx = o.x - X,
      dz = o.z - Z;
    let gap = Math.max(
      Math.abs(dx) - o.a - half * Math.abs(c) - width * Math.abs(s),
      Math.abs(dz) - o.b - half * Math.abs(s) - width * Math.abs(c),
      Math.abs(dx * c + dz * s) - half - o.a * Math.abs(c) - o.b * Math.abs(s),
      Math.abs(dz * c - dx * s) - width - o.a * Math.abs(s) - o.b * Math.abs(c),
    );
    minGap = Math.min(gap, minGap);
    assert(gap > 0, o.m.name);
  }
}
for (let [length, k] of [
  [40 - size.lane, 0],
  [10 * Math.PI, 0.05],
  [66, 0],
  [10 * Math.PI, 0.05],
  [40 - size.lane, 0],
]) {
  let steps = Math.ceil(length / 0.025),
    ds = length / steps;
  for (let i = 0; i < steps; i++) {
    b += (ds * Math.sin(a - b)) / 12;
    a += (ds * k) / 2;
    x += Math.cos(a) * ds;
    z += Math.sin(a) * ds;
    a += (ds * k) / 2;
    check(a, 3, 4.8, 1.58);
    check(b, -6.2, 8.08, 1.3);
  }
}
console.log(
  "Margine minimo conservativo (m)",
  minGap,
  "sterzo (°)",
  (Math.atan(6.15 / 20) * 180) / Math.PI,
);
import { planner } from "./navigation.js";
const plan = planner(w);
const start = [size.sign, size.front - 1.6];
for (const [x, z] of [
  [size.divider - 1.5, -4],
  [10, -4],
  [2.5, -11],
  [6, size.lane],
  [5, size.split + 1.49],
  [0, size.lane + 5],
  [6, size.front - (size.identity === "fossil" ? 1.4 : 0.8)],
  [1.35, size.pumpZ],
  [10, size.garageFront + 1],
]) {
  const path = plan({ x: start[0], z: start[1] }, { x: x * size.sign, z });
  assert(path.length, JSON.stringify({ x, z }));
  route([start, ...path.map((p) => [p.x, p.z])]);
}
if (size.identity === "fossil") {
  for (const z of [0.62, 2.85]) {
    const path = plan({ x: start[0], z: start[1] }, { x: 6.34, z });
    assert(path.length);
    route([start, ...path.map((p) => [p.x, p.z])]);
  }
}
console.log("Navigazione OK", size.width, size.depth);
if (size.ramp != null)
  route([
    [size.ramp, 3],
    [size.ramp, -16],
  ]);
