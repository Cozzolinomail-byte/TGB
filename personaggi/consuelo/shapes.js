import * as T from "three";
export function studio() {
  const joints = {},
    materials = new Map();
  function joint(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent?.add(g);
    joints[name] = g;
    return g;
  }
  function mesh(p, c, geometry, x = 0, y = 0, z = 0) {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          flatShading: true,
          side: T.DoubleSide,
          roughness:
            c === 0xffb519
              ? 0.31
              : [0xb9ed12, 0xe0ff45, 1579315].includes(c)
                ? 0.32
                : 0.74,
          metalness:
            c === 0xffb519
              ? 0.34
              : [0xb9ed12, 0xe0ff45, 1579315].includes(c)
                ? 0.65
                : 0,
        }),
      );
    const m = new T.Mesh(geometry, materials.get(c));
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function ball(p, c, x, y, z, a, b = a, d = a, n = 10) {
    const m = mesh(
      p,
      c,
      new T.SphereGeometry(1, n, p.name === "afro" || n <= 5 ? 5 : 8),
      x,
      y,
      z,
    );
    m.scale.set(a, b, d);
    return m;
  }
  // Sezioni ellittiche [quota, semilarghezza, profondità, centro Z, centro X]
  function form(p, c, rings, n = 12) {
    const v = [],
      idx = [];
    rings.forEach(([y, w, d, z = 0, x = 0], i) => {
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n;
        v.push(x + w * Math.sin(a), y, z + d * Math.cos(a));
        const b = i * n + j,
          k = i * n + ((j + 1) % n);
        if (i) idx.push(b - n, k - n, b, k - n, k, b);
      }
    });
    const end = v.length / 3 - n;
    for (let j = 1; j < n - 1; j++)
      idx.push(0, j + 1, j, end, end + j, end + j + 1);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return mesh(p, c, g);
  }
  function line(p, c, points, r, n = 10) {
    const curve = new T.CatmullRomCurve3(
      points.map((a) => new T.Vector3(...a)),
    );
    return mesh(
      p,
      c,
      new T.TubeGeometry(
        curve,
        p.name === "afro" ? 9 : n,
        r,
        p.name === "afro" ? 4 : 6,
        false,
      ),
    );
  }
  function ring(p, c, x, y, z, r, w) {
    return mesh(p, c, new T.TorusGeometry(r, w, 6, 16), x, y, z);
  }
  return { joint, joints, ball, form, line, ring };
}
