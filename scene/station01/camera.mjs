import { Scene, PerspectiveCamera, Vector3, Raycaster, Box3 } from "three";
import { master } from "./master.js";
import { followCamera } from "./camera.js";
import assert from "node:assert/strict";
const scene = new Scene(),
  world = master(scene),
  camera = new PerspectiveCamera(43, 1.6, 0.04, 320);
const follow = followCamera(world.parts);
let min = Infinity,
  count = 0;
function test(x, z) {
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
  [6.95, 3],
  [-6.96, -5.46],
  [4.12, -0.5],
  [5, -0.4],
  [0, 14.28],
  [0, 23.12],
  [3, 23.3],
  [10, -5],
  [2.5, -8.6],
  [0, 30],
])
  test(x, z);
for (let i = -12; i <= 12; i++) {
  test(2.2, 5.9 + i * 0.1);
  test(2.5, -5.9 + i * 0.1);
  test(7.4 + i * 0.1, -4.25);
  test(-3.5, -2 + i * 0.1);
  test(2.9, -2 + i * 0.1);
}
console.log(count, "inquadrature, distanza minima", min);
