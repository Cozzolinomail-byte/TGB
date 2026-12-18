import { Box3, Scene, Vector3 } from "three";
import assert from "node:assert/strict";
import { createParker } from "../../personaggi/parker/actor.js";
import { master } from "./master.js";
const actor = createParker({ auto: false });
actor.update(1 / 60);
actor.root.updateMatrixWorld();
const person = new Box3();
actor.root.traverseVisible((m) => {
  if (m.isMesh) person.union(new Box3().setFromObject(m, true));
});
const eye = actor.joints.eye1.getWorldPosition(new Vector3()).y;
const world = master(new Scene());
function bounds(...names) {
  const b = new Box3();
  for (const m of world.parts)
    if (names.includes(m.name)) b.expandByObject(m, true);
  assert(!b.isEmpty());
  return b;
}
function near(x, y) {
  assert(Math.abs(x - y) < 0.005, [x, y].join(" ≠ "));
}
near(person.max.y, 1.793);
near(eye, 1.548);
for (const [name, y] of Object.entries({
  "Bifacciale auto": 1.72,
  Diesel: 1.72,
  Satellite: 1.27,
  Bancone: 1.03,
  Retrobanco: 1.03,
  "Porta bagno": 3.4,
  Autoarticolato: 4.2,
}))
  near(bounds(name).max.y, y);
for (const [name, x, z] of [
  ["Pensilina", 13, 17],
  ["Tetto negozio", 15, 12],
  ["Tetto rimessa", 6, 8],
]) {
  const size = bounds(name).getSize(new Vector3());
  near(size.x, x);
  near(size.z, z);
}
near(bounds("Pensilina").min.y, 7);
near(bounds("Architrave rimessa").min.y, 3.1);
near(bounds("Tetto negozio").min.y, 3.4);
for (let i = 1; i <= 4; i++) near(bounds("Gradino " + i).max.y, -i * 0.15);
near(bounds("Sbancamento").max.y, -0.75);
for (const m of world.parts.filter(
  (m) => m.name === "Bifacciale auto" && m.scale.y === 0.23 && m.scale.x > 0.5,
))
  assert(m.position.y + 0.115 < eye);
console.log("Scala OK", person.max.y, eye);

const extreme = master(new Scene(), { layout: "03" });
function clearance(name) {
  const mesh = extreme.parts.find(m => m.name === name);
  return new Box3().setFromObject(mesh).min.y - bounds("Autoarticolato").max.y;
}
near(clearance("Pensilina"), 1.30);
near(clearance("Capitello"), 0.98);
const cover = new Box3().setFromObject(extreme.parts.find(m => m.name === "Pensilina"));
near(cover.max.x - cover.min.x, 9);
near(cover.max.z - cover.min.z, 12.5);
for (const part of extreme.parts) {
  if (!["Bifacciale auto", "Diesel", "Satellite", "Capitello"].includes(part.name)) continue;
  const box = new Box3().setFromObject(part);
  for (const axis of ["x", "z"]) {
    assert(box.min[axis] >= cover.min[axis] && box.max[axis] <= cover.max[axis], part.name);
  }
}
