import {
  Shape as Mi,
  ExtrudeGeometry as sr,
  ShapeGeometry as rr,
  CatmullRomCurve3 as Yi,
  Vector3 as P,
  TubeGeometry as or,
} from "three";
export function accessories(
  i,
  { joint: t, mesh: e, rod: n, oval: s },
  { trim: r, dark: o, ivory: a },
) {
  let c = t(i, "glasses", 0, 1.108, 0.447);
  ((c.rotation.x = -0.31),
    n(c, r, [-0.108, 0.081, 0], [0.108, 0.081, 0], 0.041));
  for (let d of [-1, 1]) {
    let f = t(c, "lens" + d, d * 0.266, 0, 0);
    f.rotation.y = d * 0.31;
    let g = new Mi(),
      v = [
        [-0.235, 0.155],
        [0.257, 0.155],
        [0.257, 0.088],
        [0.209, -0.118],
        [0.158, -0.163],
        [-0.133, -0.163],
        [-0.194, -0.118],
        [-0.235, 0.064],
      ];
    for (let [p, [w, M]] of v.entries()) g[p ? "lineTo" : "moveTo"](d * w, M);
    (g.closePath(),
      e(f, r, new sr(g, { depth: 0.059, bevelEnabled: !1 }), 0, 0, -0.024),
      e(f, o, new rr(g), 0, -0.009, 0.037).scale.set(0.805, 0.732, 1),
      n(f, r, [d * 0.231, 0.119, 0], [d * 0.231, 0.119, -0.405], 0.039));
  }
  let l = t(i, "cigarette", 0.114, 0.201, 0.604);
  (n(l, a, [0, 0, 0], [0.218, -0.064, 0.299], 0.031),
    n(
      t(l, "ember", 0, 0, 0),
      16409116,
      [0.218, -0.064, 0.299],
      [0.251, -0.075, 0.342],
      0.035,
    ));
  let h = t(l, "smoke", 0.251, -0.075, 0.342),
    u = new Yi(
      [
        [0, 0.05, 0],
        [0.054, 0.171, 0.035],
        [-0.047, 0.333, 0],
        [0.069, 0.49, 0.032],
        [0.033, 0.612, 0],
      ].map((d) => new P(...d)),
    );
  e(h, 15518398, new or(u, 17, 0.014, 5), 0, 0, 0);
}
