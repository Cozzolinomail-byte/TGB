import { master } from "./master.js";
import { mirrorPanes } from "./identities.js";
import { Scene, PerspectiveCamera } from "three";
import assert from "node:assert/strict";
const scene = new Scene();
const hell = master(scene, { layout: "hell" });
const update = mirrorPanes(scene, hell),
  camera = new PerspectiveCamera();
const mirrors = scene.children.filter((m) => m.isReflector);
assert(mirrors.length >= 5);
camera.position.set(1, 1.55, 0);
update(camera);
assert(mirrors.every((m) => !m.visible));
camera.position.z = 4;
update(camera);
assert(mirrors.filter((m) => m.visible).length === 4);
const original = master(new Scene(), { layout: "04" }),
  reverse = master(new Scene(), { layout: "exx" });
assert.deepEqual(
  reverse.blocks.filter(b=>b.m.name!=="Montante centrale").map((b) => [b.x, b.z, b.a, b.b]),
  original.blocks.filter(b=>b.m.name!=="Pilastro").map((b) => [-b.x, b.z, b.a, b.b]),
);
const casino = master(new Scene(), { layout: "gasino" });
assert(
  !casino.parts.some(
    (m) => m.userData.kind === "glass" && !m.name.includes("scaldavivande"),
  ),
);
const diner = master(new Scene(), { layout: "fossil" });
const hatch = diner.parts.find((m) => m.name === "Ritiro al finestrino");
diner.animate({ x: -2, z: -0.8 }, 1);
assert(hatch.position.y < 1.6);
const counter = diner.parts.find((m) => m.name === "Banco ritiro");
assert.equal(hatch.position.x, counter.position.x);
for (const z of [0.66, 2.84]) {
  assert(diner.free(6.34, z, 0));
  diner.animate({ x: 6.34, z }, 1);
  assert(hatch.position.y > 2.62);
  diner.animate({ x: 1, z: 0 }, 1);
}
for (const station of [diner, hell, reverse]) {
  for (const m of station.parts.filter(
    (m) => m.name.startsWith("Vetrata") && m.userData.kind === "glass",
  )) {
    assert(Math.abs(m.position.y - m.scale.y / 2 - (station === hell ? 0 : 1.45)) < 0.001);
    if (station === hell) assert.equal(m.scale.y, 3.4);
  }
}
console.log("Specchi, inversione, oscuramento e ritiro OK");
