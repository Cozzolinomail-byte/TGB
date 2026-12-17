import * as T from "three";
// All coordinates relative to the original thigh. Never write into the rig.
export function trousers(j) {
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = j["hip" + s],
      k = j["knee" + s],
      a = j["ankle" + s];
    const old = [hip, k].map((g) => g.children.find((m) => m.isMesh));
    const color = new T.Color().fromBufferAttribute(
      old[0].geometry.attributes.color,
      0,
    );
    const mat = new T.MeshStandardMaterial({
      color,
      flatShading: true,
      side: T.DoubleSide,
    });
    // y relative to knee, transverse radii, rotation weight, cuff weight
    const rows = [
      [1.62, 0.36, 0.359, 0],
      [1.18, 0.373, 0.354, 0],
      [0.57, 0.338, 0.329, 0],
      [0.29, 0.317, 0.318, 0.14],
      [0.13, 0.31, 0.312, 0.31],
      [0, 0.305, 0.31, 0.5],
      [-0.13, 0.299, 0.307, 0.69],
      [-0.29, 0.302, 0.309, 0.86],
      [-0.57, 0.314, 0.314, 1],
      [-1.18, 0.34, 0.327, 1],
      [-1.32, 0.314, 0.317, 1, 0.16],
      [-1.44, 0.364, 0.375, 1, 0.59],
      [-1.56, 0.369, 0.36, 1, 0.9],
    ];
    const n = 10,
      indices = [],
      g = new T.BufferGeometry(),
      pos = new T.Float32BufferAttribute(
        new Float32Array(rows.length * n * 3),
        3,
      );
    for (let r = 1; r < rows.length; r++)
      for (let i = 0; i < n; i++) {
        let u = r * n + i,
          v = r * n + ((i + 1) % n);
        indices.push(u - n, u, v, u - n, v, v - n);
      }
    const end = (rows.length - 1) * n;
    for (let i = 1; i < n - 1; i++)
      indices.push(0, i, i + 1, end, end + i + 1, end + i);
    g.setIndex(indices);
    g.setAttribute("position", pos);
    const mesh = new T.Mesh(g, mat);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    hip.add(mesh);
    const q = new T.Quaternion(),
      offset = new T.Vector3(),
      v = new T.Vector3();
    legs.push((active) => {
      old.forEach((m) => (m.visible = !active));
      mesh.visible = active;
      if (!active) return;
      const flex = Math.sin(k.quaternion.angleTo(new T.Quaternion()) * 0.5);
      rows.forEach(([y, w, d, b, cuff = 0], r) => {
        q.identity().slerp(k.quaternion, b);
        offset.set(0, y, 0);
        if (y < 0) offset.applyQuaternion(k.quaternion);
        if (cuff) q.multiply(new T.Quaternion().slerp(a.quaternion, cuff));
        for (let i = 0; i < n; i++) {
          const theta = (2 * Math.PI * i) / n,
            depth = d * Math.cos(theta);
          v.set(w * Math.sin(theta), 0, depth).applyQuaternion(q);
          // Round the outside and shorten the inside of a bent knee.
          const spread = 4 * b * (1 - b);
          v.addScaledVector(offset, 1 - spread * 0.45 * flex);
          if (spread) v.z += spread * 0.045 * flex;
          v.add(k.position);
          pos.setXYZ(r * n + i, v.x, v.y, v.z);
        }
      });
      pos.needsUpdate = true;
    });
  }
  return (active) => legs.forEach((update) => update(active));
}
