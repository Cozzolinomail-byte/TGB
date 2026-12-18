import { master } from "./master.js";
import { Box3, Scene, Raycaster, Vector3 } from "three";
import assert from "node:assert/strict";
const box = (m) => new Box3().setFromObject(m, true);
const near = (a, b) => assert(Math.abs(a - b) < 0.001, [a, b].join(" != "));
for (const [layout, foot, seat, n] of [
  ["gasino", "Palo fiche", "Appoggio fiche", 1],
  ["exx", "Montante centrale", "Trave di colmo rovesciato", 2],
  ["fossil", "Fusto a Y", "Piastra a Y", 2],
  ["hell", "Pilastro", "Capitello", 4],
]) {
  const scene = new Scene(),
    w = master(scene, { layout });
  scene.updateMatrixWorld();
  const named = (name) => w.parts.filter((m) => m.name === name);
  const ground = box(named("Piazzale")[0]).max.y;
  assert.equal(named(foot).length, n);
  for (const m of named(foot)) {
    near(box(m).min.y, ground);
    for (const name of ["Bifacciale auto", "Diesel", "Satellite"])
      for (const pump of named(name)) assert(!box(m).intersectsBox(box(pump)));
  }
  const roofs = w.roofs.filter((m) => box(m).min.y > 5);
  assert.equal(
    named(seat).length,
    layout === "exx" ? 1 : layout === "fossil" ? 4 : n,
  );
  for (const m of named(seat)) {
    const bounds = box(m);
    near(bounds.max.y, w.size.canopyHeight);
    for (const x of [bounds.min.x, m.position.x, bounds.max.x])
      for (const z of [bounds.min.z, m.position.z, bounds.max.z]) {
        const ray = new Raycaster(
          new Vector3(x, bounds.max.y - 0.15, z),
          new Vector3(0, 1, 0),
        );
        const hit = ray.intersectObjects(roofs, false)[0];
        assert(hit, JSON.stringify({ layout, x, z }));
        near(hit.point.y, bounds.max.y);
      }
  }
  if (layout === "gasino") {
    const disc = named("Fiche · base")[0];
    near(disc.position.x, named(foot)[0].position.x);
    near(disc.position.z, named(foot)[0].position.z);
    for (const name of ["Bifacciale auto", "Diesel", "Satellite"])
      for (const m of named(name)) {
        const b = box(m);
        for (const x of [b.min.x, b.max.x])
          for (const z of [b.min.z, b.max.z])
            assert(
              Math.hypot(x - disc.position.x, z - disc.position.z) <
                6.25 * Math.cos(Math.PI / 64),
            );
      }
  }
  console.log(layout, n, "appoggi a terra OK");
}
