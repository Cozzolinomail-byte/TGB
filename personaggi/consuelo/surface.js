import * as T from "three";
// Bind-space profiles. One indexed surface from neck to shoe.
// A shared vertex at every colour boundary prevents cuffs and gaps.
export function surface(j) {
  const skin = j.neck.children.find((m) => m.isMesh).material;
  const lime = new T.MeshStandardMaterial({
    color: 0xb9ed12,
    roughness: 0.7,
    metalness: 0.22,
    flatShading: true,
    side: T.DoubleSide,
  });
  const vertices = [],
    faces = [[], []],
    seams = new Map(),
    identity = new T.Matrix4(),
    torso = new T.Matrix4();
  const links = [];
  function vertex(p, a, b = a, w = 0, key) {
    if (key && seams.has(key)) return seams.get(key);
    const i = vertices.push({ p, a, b, w }) - 1;
    if (key) seams.set(key, i);
    return i;
  }
  const pi = Math.PI;
  for (const s of [-1, 1]) {
    const hip = j["hip" + s],
      knee = j["knee" + s],
      ank = j["ankle" + s];
    const H = new T.Matrix4(),
      K = new T.Matrix4(),
      A = new T.Matrix4();
    links.push({ hip, knee, ank, H, K, A });
    let prev;
    function join(row, mat = 0) {
      if (prev) {
        const loop = prev.length === 10;
        for (let i = 0; i < (loop ? 10 : 8); i++) {
          let k = (i + 1) % 10;
          const tri = [prev[i], row[i], row[k], prev[i], row[k], prev[k]];
          faces[mat].push(...(s < 0 ? tri.reverse() : tri));
        }
      }
      prev = row;
    }
    // Torso, waist, then pelvis. Waist follows the same transform as the abdomen.
    const sections = [
      [2.05, 0.224, 0.2, 0, 1],
      [1.93, 0.72, 0.275, 0, 1],
      [1.81, 0.76, 0.31, 0, 1],
      [1.58, 0.7, 0.39, 0, 1],
      [1.28, 0.65, 0.412, 0, 1],
      [0.85, 0.53, 0.39, 0.035, 1],
      [0.73, 0.512, 0.403, 0.055, 0.87],
      [0.358, 0.54, 0.415, 0.035, 0.28],
      [0.156, 0.65, 0.46, 0.015, 0, 0.03],
      [-0.046, 0.735, 0.479, -0.02, 0, 0.095],
      [-0.232, 0.757, 0.441, -0.038, 0, 0.112],
      [-0.358, 0.758, 0.408, -0.04, 0, 0.057],
    ];
    sections.forEach(([y, width, depth, z, body, shape = 0], r) => {
      const row = [];
      for (let i = 0; i < (r < 10 ? 9 : 10); i++) {
        const angle = (i * pi) / 8,
          leg = ((i - 1.5) * pi) / 5;
        let x = width * Math.sin(angle),
          d = z + depth * Math.cos(angle),
          h = y;
        if (i >= 4) d -= shape * Math.sin(((i - 4) * pi) / 4) ** 2;
        if (i === 8) d += shape * 0.44;
        if (i === 9) {
          x = 0;
          d = -0.02;
          h = -0.33;
        }
        if (r === 10) {
          if (i === 0) d -= 0.078;
          if (i === 8) d += 0.084;
        }
        if (r === 11) {
          x += 0.65 * (0.39 + 0.354 * Math.sin(leg) - x);
          d += 0.65 * (-0.023 + 0.375 * Math.cos(leg) - d);
        }
        x *= s;
        if (d > 0.21 && r >= 8)
          d +=
            0.069 *
            Math.exp(
              -(
                ((x - 0.175 + 0.31 * y) / 0.262) ** 2 +
                ((y + 0.186) / 0.243) ** 2
              ),
            );
        const seam = r <= 10 && (i === 0 || i >= 8);
        const weight =
          r === 11
            ? 0.69
            : seam
              ? 0
              : ([0.03, 0.15, 0.39][r - 8] || 0) * Math.sin(angle);
        row.push(
          vertex(
            new T.Vector3(x, h, d),
            identity,
            body ? torso : H,
            body || weight,
            seam ? r + "-" + i : null,
          ),
        );
      }
      join(row, r > 6 ? 1 : 0);
    });
    // Joint profiles in the rest pose. Blend across the bend instead of
    // intersecting two capped cylinders at the pivot.
    const leg = [
      [-0.27, 0.352, 0.373, -0.023, H],
      [-0.39, 0.378, 0.405, -0.025, H],
      [-0.52, 0.348, 0.368, -0.014, H],
      [-1.23, 0.255, 0.26, 0.035, H],
      [-1.416, 0.226, 0.237, 0.026, H, K, 0.12],
      [-1.52, 0.224, 0.238, 0.012, H, K, 0.5],
      [-1.666, 0.206, 0.214, -0.029, H, K, 0.93],
      [-1.965, 0.235, 0.251, -0.11, K],
      [-2.205, 0.216, 0.219, -0.127, K],
      [-2.688, 0.143, 0.164, -0.074, K],
      [-2.812, 0.132, 0.153, -0.036, K, A, 0.12],
      [-2.918, 0.136, 0.164, 0, K, A, 0.52],
      [-3.008, 0.147, 0.206, 0.047, K, A, 0.92],
      [-3.092, 0.159, 0.265, 0.133, A],
      [-3.218, 0.203, 0.279, 0.362, A],
      [-3.318, 0.207, 0.22, 0.434, A],
    ];
    leg.forEach(([y, w, d, z, a, b, t], r) => {
      const row = [];
      for (let i = 0; i < 10; i++) {
        const u = ((i - 1.5) * pi) / 5;
        row.push(
          vertex(
            new T.Vector3(
              s * (0.39 + w * Math.sin(u)),
              y - 0.222,
              z + d * Math.cos(u),
            ),
            a,
            b,
            t,
          ),
        );
      }
      join(row, r === 0 ? 1 : 0);
    });
  }
  const meshGeo = new T.BufferGeometry(),
    pos = new T.Float32BufferAttribute(
      new Float32Array(vertices.length * 3),
      3,
    );
  meshGeo.setAttribute("position", pos);
  meshGeo.setIndex(faces.flat());
  meshGeo.addGroup(0, faces[0].length, 0);
  meshGeo.addGroup(faces[0].length, faces[1].length, 1);
  const mesh = new T.Mesh(meshGeo, [skin, lime]);
  mesh.frustumCulled = false;
  j.pelvis.add(mesh);
  const tmp = new T.Matrix4(),
    v = new T.Vector3(),
    v2 = new T.Vector3();
  return () => {
    j.body.updateMatrix();
    torso.multiplyMatrices(j.body.matrix, tmp.makeTranslation(0, -0.54, 0));
    for (const { hip, knee, ank, H, K, A } of links) {
      hip.updateMatrix();
      knee.updateMatrix();
      ank.updateMatrix();
      H.copy(hip.matrix);
      K.multiplyMatrices(H, knee.matrix);
      A.multiplyMatrices(K, ank.matrix);
      H.multiply(tmp.makeTranslation(-hip.position.x, 0.222, 0));
      K.multiply(tmp.makeTranslation(-hip.position.x, 1.742, 0));
      A.multiply(tmp.makeTranslation(-hip.position.x, 3.14, 0));
    }
    vertices.forEach(({ p, a, b, w }, i) => {
      v.copy(p).applyMatrix4(a);
      if (w) v.lerp(v2.copy(p).applyMatrix4(b), w);
      pos.setXYZ(i, v.x, v.y, v.z);
    });
    pos.needsUpdate = true;
  };
}
