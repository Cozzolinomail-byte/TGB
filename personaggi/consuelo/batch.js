import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Mesh } from "three";
// Merge only rigid details sharing the same material and parent.
export function batch(j) {
  let removed = 0;
  for (const parent of [j.afro, j.locks, j.body, j.head]) {
    const groups = new Map();
    for (const m of parent.children) {
      if (!m.isMesh || m.material.color.getHex() === 12673336) continue;
      const list = groups.get(m.material) ?? [];
      list.push(m);
      groups.set(m.material, list);
    }
    for (const [mat, items] of groups) {
      if (items.length < 3) continue;
      const geometries = items.map((m) => {
        m.updateMatrix();
        const g = m.geometry.index
          ? m.geometry.toNonIndexed()
          : m.geometry.clone();
        g.deleteAttribute("uv");
        return g.applyMatrix4(m.matrix);
      });
      const merged = mergeGeometries(geometries);
      if (!merged) continue;
      parent.remove(...items);
      parent.add(new Mesh(merged, mat));
      removed += items.length - 1;
    }
  }
  return removed;
}
