import * as T from "three";
import { studio } from "../consuelo/shapes.js";
const skin = 0xdb8359,
  red = 0xc96143,
  beard = 0x9b5936,
  hair = 0xae743d,
  light = 0xd49b57,
  dark = 0x452a24,
  cream = 0xffecc4;
export function twin() {
  const kit = studio();
  const base = kit.form;
  kit.form = (p, c, r, n = 10) =>
    base(p, c, r, n >= 14 ? 12 : n >= 10 ? 8 : n <= 7 ? 5 : 6);
  kit.ball = (p, c, x, y, z, w, h, d) => {
    const m = new T.Mesh(
      new T.IcosahedronGeometry(1, 0),
      new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };
  const { form: F, ball: B, joint: J, joints: j } = kit;
  const root = J(null, "root"),
    pelvis = J(root, "pelvis", 0, 3.18),
    body = J(pelvis, "body"),
    head = J(body, "head", 0, 3.32, 0.19);
  function box(p, c, x, y, z, w, h, d) {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function patch(p, c, points, alpha = 1) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
    const indices = [];
    for (let i = 1; i < points.length - 1; i++) indices.push(0, i, i + 1);
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: c,
        side: T.DoubleSide,
        flatShading: true,
        transparent: alpha < 1,
        opacity: alpha,
        depthWrite: alpha === 1,
      }),
    );
    p.add(m);
    return m;
  }
  F(
    body,
    skin,
    [
      [0.09, 1.04, 0.815, 0.11],
      [0.23, 1.21, 0.99, 0.23],
      [0.47, 1.3, 1.04, 0.22],
      [0.69, 1.28, 1, 0.2],
    ],
    16,
  );
  F(body, skin, [
    [2.29, 0.65, 0.59],
    [2.65, 0.6, 0.54],
    [3.16, 0.52, 0.52, 0.11],
  ]);
  // Single eight-sided skull, broad jaw and cheek planes. Stubble is a band of faces.
  const skull = base(
    head,
    skin,
    [
      [-0.766, 0.54, 0.43, 0.2],
      [-0.589, 0.748, 0.606, 0.151],
      [-0.27, 0.803, 0.697, 0.065],
      [0.013, 0.825, 0.706, 0.006],
      [0.495, 0.778, 0.657, 0],
      [0.79, 0.675, 0.584, 0],
      [0.972, 0.412, 0.391],
    ],
    8,
  );
  j.skull = skull;
  const g = skull.geometry,
    pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = i % 8;
    if (v === 1 || v === 7) pos.setZ(i, pos.getZ(i) + 0.094);
    if (v === 2 || v === 6) pos.setZ(i, pos.getZ(i) + 0.19);
  }
  g.clearGroups();
  g.addGroup(0, 96, 0);
  g.addGroup(96, g.index.count - 96, 1);
  skull.material = [
    new T.MeshStandardMaterial({ color: 0xb76a46, flatShading: true }),
    skull.material,
  ];
  base(
    head,
    skin,
    [
      [-0.144, 0.201, 0.137, 0.787],
      [-0.039, 0.266, 0.196, 0.802],
      [0.083, 0.177, 0.142, 0.74],
      [0.319, 0.093, 0.083, 0.639],
    ],
    6,
  );
  const mouth = J(head, "mouth", 0, -0.316, 0.806);
  const flat = (p, c, z, xy) =>
    patch(
      p,
      c,
      xy.map(([x, y]) => [x, y, z]),
    );
  flat(mouth, 0x54211d, 0, [
    [-0.401, 0.092],
    [0.398, 0.092],
    [0.258, -0.084],
    [0.048, -0.136],
    [-0.194, -0.113],
  ]);
  flat(mouth, cream, 0.014, [
    [-0.332, 0.079],
    [0.102, 0.069],
    [0.093, -0.012],
    [-0.27, 0.008],
  ]);
  flat(mouth, cream, 0.014, [
    [0.171, 0.067],
    [0.314, 0.078],
    [0.26, 0.012],
    [0.173, 0.003],
  ]);
  const mane = J(head, "hair");
  F(
    mane,
    hair,
    [
      [-1.02, 0.52, 0.257, -0.582],
      [-0.72, 0.795, 0.352, -0.505],
      [-0.14, 0.822, 0.469, -0.378],
      [0.49, 0.76, 0.476, -0.229],
      [0.69, 0.699, 0.395, -0.297],
      [0.808, 0.561, 0.263, -0.366],
    ],
    12,
  );
  for (let i = -2; i <= 2; i++) {
    // Lower locks rest on the shoulders while the head tilts.
    const k = i / 2,
      edge = k * k;
    const lock = J(body, "lock" + i, k * 0.307 * 2, 0, 0);
    F(
      lock,
      [hair, light, 0xbd8145, light, hair][i + 2],
      [
        [
          2.01 + 0.19 * edge + 0.055 * Math.sin(i * 3.7),
          0.102,
          0.085,
          -1.084 + 0.095 * edge,
          0.075 * k,
        ],
        [2.23 + 0.14 * edge, 0.213, 0.157, -1.018 + 0.087 * edge, 0.056 * k],
        [2.48, 0.235, 0.19, -0.934 + 0.082 * edge, 0.04 * k],
        [2.79, 0.226, 0.199, -0.79 + 0.085 * edge],
        [3.23, 0.202, 0.169, -0.536 + 0.171 * edge, -0.067 * k],
      ],
      6,
    );
  }
  for (const s of [-1, 1]) {
    B(head, red, s * 0.806, -0.046, 0.072, 0.163, 0.279, 0.191);
    const eye = J(head, "eye" + s, s * 0.302, 0.157, 0.678);
    eye.rotation.y = s * 0.21;
    flat(eye, dark, 0.007, [
      [-0.171, -0.009],
      [-0.09, 0.097],
      [0.101, 0.088],
      [0.185, -0.013],
      [0, -0.091],
    ]);
    flat(eye, cream, 0.012, [
      [-0.157, -0.012],
      [-0.078, 0.066],
      [0.091, 0.055],
      [0.163, -0.015],
      [0, -0.084],
    ]);
    flat(eye, 0x233d38, 0.017, [
      [-0.055, 0.052],
      [0.039, 0.054],
      [0.053, -0.028],
      [0.018, -0.068],
      [-0.049, -0.054],
    ]);
    const brow = J(head, "brow" + s, s * 0.308, 0.326, 0.655);
    brow.rotation.y = s * 0.31;
    patch(brow, beard, [
      [-s * 0.218, -0.044, 0.04],
      [-s * 0.177, 0.077, 0.05],
      [s * 0.088, 0.08, 0.037],
      [s * 0.257, -0.024, -0.032],
      [s * 0.133, -0.021, 0.038],
    ]);
    const moustache = J(head, "stache" + s, s * 0.012, -0.146, 0.84);
    const tufts = [
      [
        [-0.014, 0.055, 0.051],
        [-0.015, -0.029, 0.124],
        [-0.016, -0.124, 0.041],
      ],
      [
        [0.208, 0.089, 0.056],
        [0.246, -0.01, 0.106],
        [0.238, -0.132, 0.016],
      ],
      [
        [0.409, 0.007, -0.048],
        [0.445, -0.086, 0.006],
        [0.493, -0.24, -0.09],
      ],
    ].map((row) => row.map(([x, y, z]) => [s * x, y, z]));
    for (let i = 0; i < 2; i++) {
      let [a, b, c] = tufts[i],
        [d, e, f] = tufts[i + 1];
      patch(moustache, 0xa35d2c, [a, d, e, b]);
      patch(moustache, 0x763a21, [b, e, f, c]);
      patch(moustache, 0x623319, [a, c, f, d]);
    }
    patch(moustache, 0x623319, tufts[0]);
    patch(moustache, 0x623319, tufts[2]);
    j["sideburn" + s] = box(
      head,
      hair,
      s * 0.76,
      0.105,
      0.29,
      0.14,
      0.563,
      0.194,
    );
    j["sideburn" + s].rotation.z = s * 0.07;
    const hip = J(pelvis, "hip" + s, s * 0.535, -0.063),
      knee = J(hip, "knee" + s, 0, -1.318),
      ankle = J(knee, "ankle" + s, 0, -1.25);
    ankle.rotation.y = s * 0.19;
    const shoulder = J(body, "shoulder" + s, s * 1.277, 2.185, 0);
    shoulder.rotation.z = s * 0.254;
    const elbow = J(shoulder, "elbow" + s, 0, -1.156);
    F(
      shoulder,
      skin,
      [
        [-1.26, 0.293, 0.29],
        [-0.955, 0.364, 0.35],
        [-0.624, 0.401, 0.398],
        [0, 0.354, 0.373],
      ],
      10,
    );
    elbow.rotation.set(-0.263, 0, -s * 0.19);
    F(
      elbow,
      skin,
      [
        [-1.042, 0.231, 0.222],
        [-0.69, 0.294, 0.306],
        [-0.262, 0.375, 0.352],
        [0, 0.31, 0.316],
        [0.089, 0.247, 0.257],
      ],
      10,
    );
    const wrist = J(elbow, "wrist" + s, 0, -0.983);
    wrist.rotation.y = -s * 0.18;
    F(
      wrist,
      skin,
      [
        [-0.36, 0.137, 0.22],
        [-0.239, 0.172, 0.252],
        [0.03, 0.203, 0.203],
      ],
      8,
    );
    for (let d = 0; d < 4; d++) {
      const finger = J(
        wrist,
        "finger" + s + "_" + d,
        0,
        -0.305,
        0.164 - d * 0.11,
      );
      finger.rotation.z = -s * (0.22 + 0.1 * d);
      const len = [0.295, 0.321, 0.296, 0.233][d];
      box(finger, skin, -s * 0.014, -len * 0.44, 0, 0.141, len, 0.102);
    }
    B(
      wrist,
      skin,
      -s * 0.088,
      -0.21,
      0.222,
      0.102,
      0.193,
      0.113,
      7,
    ).rotation.x = -0.48;
  }
  return { ...kit, root, box, patch };
}
