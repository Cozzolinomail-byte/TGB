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
  const stairs = (world.size.stairsX??2.5) * sign, extra=(world.size.landingDepth??1.7)-1.7;
  const passages = [[stairs - 1.15, stairs + 1.15]];
  if (ramp != null) passages.push([ramp - 1.48, ramp + 1.48]);
  if (world.walk) {
    const {left,width,gw}=world.size, w=world.walk, right=left+width;
    for (const [a,b] of [[left-w,right],[right+gw,right+gw+w]]) {
      passages.push([a,b]);
      for (const x of [a,b]) boxes.push([x,-6-w/2,.05,w/2]);
      for (const [l,r] of (b===right ? [[a,stairs-1.15],[world.size.landingDepth?5.4:stairs+1.15,b]] : [[a,b]]))
        boxes.push([(l+r)/2,-6-w,(r-l)/2,.05]);
    }
    passages.shift(); // landing is included in the rear walkway
  }
  let start = -60;
  for (const [left, right] of passages.sort((a, b) => a[0] - b[0])) {
    boxes.push([(start + left) / 2, -6, (left - start) / 2, 0.05]);
    start = right;
  }
  boxes.push(
    [(60 + start) / 2, -6, (60 - start) / 2, 0.05],
    [stairs - 1.2, -7.65-world.walk/2-extra, .05,1.66-world.walk/2],
    [stairs + 1.2, -7.65-world.walk/2-extra, .05,1.66-world.walk/2],
    ...(world.size.landingDepth?[[4.8,-8.55,.60,.05],[5.4,-7.875,.05,.675],[1.55,-8.55,.25,.05]]:[]),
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
    return path.every((p) => world.inBounds(p.x,p.z))
      ? path
      : [];
  };
}
