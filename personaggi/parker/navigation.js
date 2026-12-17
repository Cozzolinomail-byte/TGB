import { V } from "./rig.js";
// Visibility graph around expanded footprints, shortest path in XZ.
export function route(a, b, boxes) {
  const nodes = [a, b];
  for (const [x, z, w, h] of boxes)
    for (const i of [-1, 1])
      for (const k of [-1, 1])
        nodes.push(V(x + i * (w + 0.025), 0, z + k * (h + 0.025)));
  function clear(a, b) {
    return !boxes.some(([x, z, w, h]) => {
      let lo = 0,
        hi = 1;
      for (const [p, d, r] of [
        [a.x - x, b.x - a.x, w],
        [a.z - z, b.z - a.z, h],
      ]) {
        if (Math.abs(d) < 1e-8) {
          if (Math.abs(p) > r) return false;
          continue;
        }
        const u = (-r - p) / d,
          v = (r - p) / d;
        lo = Math.max(lo, Math.min(u, v));
        hi = Math.min(hi, Math.max(u, v));
      }
      return lo <= hi;
    });
  }
  const dist = nodes.map(() => Infinity),
    prev = [],
    seen = new Set();
  dist[0] = 0;
  for (;;) {
    let k = -1;
    dist.forEach((v, i) => {
      if (!seen.has(i) && v < (dist[k] ?? Infinity)) k = i;
    });
    if (k < 0) return [];
    if (k === 1) {
      const out = [];
      while (k) {
        out.unshift(nodes[k]);
        k = prev[k];
      }
      return out;
    }
    seen.add(k);
    nodes.forEach((p, i) => {
      const d = dist[k] + nodes[k].distanceTo(p);
      if (d < dist[i] && clear(nodes[k], p)) {
        dist[i] = d;
        prev[i] = k;
      }
    });
  }
}
