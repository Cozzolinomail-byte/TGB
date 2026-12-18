import { route } from "../../personaggi/parker/navigation.js";
import { Vector3 } from "three";
export function planner(world) {
  const boxes = [];
  for (const { x, z, a, b, m } of world.blocks) {
    if (m.name === "Ribalta") continue;
    const w = a + 0.325,
      h = b + 0.325;
    if (
      boxes.some(
        ([u, v, r, s]) => Math.abs(u - x) + w <= r && Math.abs(v - z) + h <= s,
      )
    )
      continue;
    boxes.push([x, z, w, h]);
  }
  // Bordo dello sbancamento e fianchi della scala
  const { sign, ramp } = world.size;
  const stairs = 2.5 * sign;
  const passages = [[stairs - 1.15, stairs + 1.15]];
  if (ramp != null) passages.push([ramp - 1.48, ramp + 1.48]);
  let start = -60;
  for (const [left, right] of passages.sort((a, b) => a[0] - b[0])) {
    boxes.push([(start + left) / 2, -6, (left - start) / 2, 0.05]);
    start = right;
  }
  boxes.push(
    [(60 + start) / 2, -6, (60 - start) / 2, 0.05],
    [stairs - 1.2, -7.65, 0.05, 1.66],
    [stairs + 1.2, -7.65, 0.05, 1.66],
  );
  return (from, to) => {
    const flat = (p) => new Vector3(p.x, 0, p.z);
    const inside = (p, [x, z, w, h]) =>
      Math.abs(p.x - x) <= w && Math.abs(p.z - z) <= h;
    if (boxes.some((b) => inside(to, b))) return [];
    // Un joystick può lasciare Parker a filo di un angolo arrotondato.
    const path = route(
      flat(from),
      flat(to),
      boxes.filter((b) => !inside(from, b)),
    );
    return path.every((p) => Math.abs(p.x) < 59.6 && p.z < 59.6 && p.z > -33.6)
      ? path
      : [];
  };
}
