import { Scene } from "three";
import { forkSign } from "./hell-fork.js";
import assert from "node:assert/strict";
for (const dusk of [true, false]) {
  const w = { parts: [], roofs: [] };
  const run = forkSign(new Scene(), w, dusk);
  const legs = w.parts.filter((m) => m.name.includes("gamba"));
  const shaft = w.parts.find((m) => m.name === "Forcone · asta").geometry
    .parameters.path.points;
  assert.equal(shaft[0].x, shaft[1].x);
  assert(shaft[1].y > shaft[0].y);
  const geometries = legs.map((m) => m.geometry);
  for (const [t, i] of [
    [0, 1],
    [1.2, 2],
    [2, 3],
    [2.6, 2],
    [2.81, 1],
  ]) {
    run(true, t);
    const visible = legs.filter((m) => m.visible);
    assert.equal(new Set(visible.map((m) => m.name)).size, 3);
    const lit = visible.filter((m) => !m.material.transparent);
    assert(lit.length > 0 && lit.every((m) => m.name.endsWith(String(i))));
    assert(legs.every((m, j) => m.geometry === geometries[j]));
  }
}
console.log("OK");

import { hellSign } from "./hell-sign.js";
import { Box3 } from "three";
const scene = new Scene(),
  world = { parts: [], roofs: [] };
hellSign(scene, world, false, true, true);
const animate = forkSign(scene, world, false, true, true);
const stem = world.parts.find((m) => m.name === "HELL · L a forcone");
assert(stem && !world.parts.some((m) => m.name === "Forcone · asta"));
const limit = new Box3().setFromObject(stem, true);
assert(limit.max.y > 10 && limit.min.y < 4.6);
for (const time of [0, 1.2, 2]) {
  animate(true, time);
  for (const m of world.parts.filter(
    (m) => m.visible && m.name.includes("gamba") && !m.material.transparent,
  )) {
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      assert(pos.getX(i) < (y < 7.54 ? 4.55 : y < 7.8 ? 3.77 : 3.3));
    }
  }
}
