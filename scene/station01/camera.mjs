import { Scene, PerspectiveCamera, Vector3, Raycaster, Box3 } from "three";
import { master } from "./master.js";
import { followCamera } from "./camera.js";
import assert from "node:assert/strict";
const scene = new Scene(),
  world = master(scene, { layout: process.argv[2] || "01" }),
  camera = new PerspectiveCamera(43, 1.6, 0.04, 320);
const s = world.size;
const follow = followCamera(world.parts);
let min = Infinity,
  count = 0;
function test(x, z) {
  x *= s.sign;
  const p = new Vector3(x, world.ground(x, z), z);
  world.animate(p, 1);
  if (!world.free(x, z, p.y)) return;
  const focus = p.clone();
  focus.y += 0.99;
  scene.updateMatrixWorld();
  for (let i = 0; i < 24; i++) {
    const yaw = (i * Math.PI) / 12;
    follow(camera, focus, yaw, [0.1, 0.41, 1.2][i % 3], 8, 0.05);
    const d = camera.position.distanceTo(focus);
    min = Math.min(d, min);
    const ray = new Raycaster(
      focus,
      camera.position.clone().sub(focus).normalize(),
      0,
      d,
    );
    assert(!ray.intersectObjects(world.parts, false).length, [x, z, yaw]);
    assert(
      world.parts.every(
        (m) =>
          m.visible &&
          !new Box3().setFromObject(m).containsPoint(camera.position),
      ),
    );
    count++;
  }
}
for (let [x, z] of [
  [1, 2.4],
  [6.95, s.front - 0.8],
  [-6.96, -5.46],
  [4.12, s.split + 1.5],
  [5, s.split + 1.6],
  [0, s.pumpZ - 0.72],
  [0, s.lane - 1.88],
  [3, s.lane - 1.7],
  [10, -5],
  [2.5, -8.6],
  [0, 30],
])
  test(x, z);
for (let i = -12; i <= 12; i++) {
  test(s.entry, s.front - 0.1 + i * 0.1);
  test(2.5, -5.9 + i * 0.1);
  test(7.4 + i * 0.1, -4.25);
  test(s.divider - 1.5, s.split + i * 0.1);
  test(2.9, s.split + i * 0.1);
}
console.log(count, "inquadrature, distanza minima", min);
