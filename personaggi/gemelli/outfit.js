import * as T from "three";
const denim = 0x385978,
  blue = 0x517799,
  ink = 0x22334b,
  cream = 0xfff9ec,
  green = 0x125845,
  olive = 0x958157,
  cargo = 0xb19a71,
  gold = 0xd38c31,
  brown = 0x5c3726,
  coal = 0x282633;
export function outfit({
  joints: j,
  joint: J,
  form: F,
  ball: B,
  box: X,
  line: L,
  patch: P,
}) {
  const { head, body, pelvis } = j;
  const cap = J(head, "cap", 0, 0.488, 0);
  cap.scale.set(0.985, 1, 0.993);
  cap.rotation.x = 0.021;
  F(
    cap,
    green,
    [
      [0, 0.891, 0.827],
      [0.361, 0.866, 0.78],
      [0.581, 0.678, 0.62],
      [0.686, 0.336, 0.289],
    ],
    12,
  );

  // Varsity B, projected onto the front panels of the crown.
  const badge = (a) => {
    const x = 0.178 * Math.sin(a),
      y = 0.204 + 0.178 * Math.cos(a);
    return [x, y, 0.835 - 0.13 * y - 0.24 * Math.abs(x)];
  };
  for (let i = 0; i < 16; i++)
    P(cap, cream, [
      [0, 0.204, 0.80848],
      badge((i * Math.PI) / 8),
      badge(((i + 1) * Math.PI) / 8),
    ]);
  const letter = [
    "11110",
    "11001",
    "11001",
    "11110",
    "11001",
    "11001",
    "11110",
  ];
  const point = (u, v) => {
    const x = (u - 2.5) * 0.037,
      y = 0.316 - v * 0.032;
    return [x, y, 0.842 - 0.13 * y - 0.24 * Math.abs(x)];
  };
  letter.forEach((row, v) => {
    for (let u = 0; u < row.length; u++)
      if (row[u] === "1")
        P(cap, green, [
          point(u, v),
          point(u + 1, v),
          point(u + 1, v + 1),
          point(u, v + 1),
        ]);
  });
  const bill = J(cap, "brim", 0, 0, 0.749);
  bill.rotation.x = 0.09;
  F(
    bill,
    cream,
    [
      [-0.067, 0.77, 0.636],
      [0.008, 0.799, 0.658],
    ],
    12,
  );
  const glasses = J(head, "aviators", 0, 0.186, 0.797);
  for (let s of [-1, 1]) {
    const lens = J(glasses, "lens" + s, s * 0.371, 0, -0.009);
    lens.rotation.y = s * 0.32;
    const pts = [
      [-0.237, 0.064],
      [-0.169, 0.145],
      [0.183, 0.145],
      [0.27, 0.076],
      [0.244, -0.084],
      [0.139, -0.195],
      [-0.015, -0.235],
      [-0.162, -0.153],
    ];
    const ring = (u, z) =>
      pts.map(([x, y]) => [s * x * u, (y + 0.04) * u - 0.04, z]);
    const outer = ring(1.16, 0.031),
      inner = ring(0.922, 0.031),
      back = ring(1.16, -0.036);
    for (let i = 0; i < 8; i++) {
      const n = (i + 1) % 8;
      P(lens, i === 1 ? 0xf9bd54 : 0xd98628, [
        outer[i],
        outer[n],
        inner[n],
        inner[i],
      ]);
      P(lens, 0x643821, [outer[i], outer[n], back[n], back[i]]);
    }
    P(lens, 0x532408, ring(0.94, 0.022), 0.74);
    P(
      lens,
      0xffcf87,
      [
        [s * 0.064, 0.119, 0.024],
        [s * 0.162, 0.119, 0.024],
        [-s * 0.043, -0.156, 0.024],
        [-s * 0.096, -0.119, 0.024],
      ],
      0.29,
    );
    const arm = X(
      glasses,
      0xbc691e,
      s * 0.761,
      0.087,
      -0.495,
      0.073,
      0.079,
      0.809,
    );
    arm.rotation.y = -s * 0.217;
  }
  X(glasses, gold, 0, 0.103, 0.107, 0.426, 0.054, 0.059);
  X(glasses, brown, 0, -0.015, 0.082, 0.321, 0.045, 0.054);
  F(
    pelvis,
    cargo,
    [
      [-0.696, 0.8, 0.452],
      [-0.44, 1.017, 0.652],
      [-0.03, 1.06, 0.754],
      [0.18, 1.05, 0.786],
    ],
    14,
  );

  F(
    body,
    green,
    [
      [0.332, 1.28, 1.049, 0.229],
      [0.467, 1.345, 1.098, 0.214],
      [0.94, 1.368, 1.12, 0.166],
      [1.454, 1.315, 1.04, 0.082],
      [2.133, 1.39, 0.864],
      [2.42, 1.22, 0.713],
      [2.613, 0.679, 0.573],
    ],
    16,
  );
  const vest = J(body, "vest");
  // Open front, mirrored lapels meet only at the nape.
  for (const side of [-1, 1]) {
    let prev;
    for (let i = 0; i <= 7; i++) {
      const section = [
        [2.523, 1.19, 1.055, 0.06, 0.65],
        [2.621, 1.18, 1.06, 0.06, 0.65],
        [2.794, 0.84, 0.91, 0.036, 0.57],
        [2.798, 0.552, 0.514, 0.036, 0.57],
      ].map(([y, w, d, z, start]) => {
        const angle = start + ((Math.PI - start) * i) / 7;
        const depth = z + d * Math.cos(angle);
        return [
          side * w * Math.sin(angle),
          y - 0.27 * Math.max(0, depth),
          depth,
        ];
      });
      if (!prev) P(vest, cream, section);
      else
        for (let j = 0; j < 4; j++) {
          const next = (j + 1) % 4;
          P(vest, cream, [prev[j], prev[next], section[next], section[j]]);
        }
      prev = section;
    }
  }
  const profile = [
    [0.37, 1.39, 1.155, 0.204, 0.823],
    [1.02, 1.478, 1.2, 0.14, 0.739],
    [1.78, 1.49, 1.074, 0.046, 0.591],
    [2.31, 1.53, 0.968, 0, 0.535],
    [2.48, 1.284, 0.825, 0, 0.77],
    [2.61, 0.744, 0.668, 0, 0.95],
  ];
  for (let s of [-1, 1]) {
    const rows = profile.map(([y, w, d, z, start]) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = start + ((Math.PI - start) * i) / 9;
        return [s * w * Math.sin(a), y, z + d * Math.cos(a)];
      }),
    );
    for (let r = 1; r < rows.length; r++)
      for (let i = 0; i < 9; i++) {
        const a = rows[r - 1],
          b = rows[r];
        P(vest, denim, [a[i], a[i + 1], b[i + 1], b[i]]);
      }

    const sh = j["shoulder" + s];
    F(
      sh,
      green,
      [
        [-0.682, 0.428, 0.431],
        [-0.395, 0.488, 0.478],
        [0.075, 0.496, 0.49],
        [0.288, 0.314, 0.32],
        [0.349, 0.15, 0.161],
      ],
      10,
    );
    F(
      sh,
      cream,
      [
        [-0.622, 0.443, 0.45],
        [-0.55, 0.458, 0.461],
      ],
      10,
    );
    const hip = j["hip" + s],
      k = j["knee" + s],
      boot = j["ankle" + s];
    F(
      hip,
      cargo,
      [
        [-1.184, 0.49, 0.506],
        [-0.65, 0.524, 0.546],
        [0, 0.506, 0.546],
      ],
      10,
    );
    F(
      k,
      0xdb8359,
      [
        [-1.395, 0.248, 0.273],
        [-1.064, 0.235, 0.252],
        [-0.533, 0.335, 0.37, -0.05],
        [-0.242, 0.343, 0.337],
        [0, 0.357, 0.386, 0.034],
        [0.31, 0.385, 0.417],
      ],
      10,
    );
    // High-tops: shared contours for outsole, midsole and upper.
    const bottom = [-0.485, 0.441, 0.772, 0.213],
      edge = [-0.377, 0.434, 0.765, 0.213];
    F(boot, green, [[-0.549, 0.421, 0.746, 0.213], bottom], 14);
    F(boot, cream, [bottom, edge], 14);
    const upper = F(
      boot,
      cream,
      [
        edge,
        [-0.252, 0.413, 0.735, 0.204],
        [-0.19, 0.397, 0.646, 0.152],
        [0.021, 0.369, 0.466, 0.018],
        [0.117, 0.371, 0.431, 0],
      ],
      14,
    );
    const geo = upper.geometry;
    geo.clearGroups();
    upper.material = [
      upper.material,
      new T.MeshStandardMaterial({ color: green, flatShading: true }),
    ];
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 12; i++) {
        const side = Math.min(i, 11 - i);
        const panel =
          r === 3 ||
          side >= 4 ||
          (r === 0 && side < 2) ||
          (r === 2 && side === 1);
        geo.addGroup((12 * r + i) * 6, 6, +panel);
      }
    geo.addGroup(288, geo.index.count - 288, 1);
    for (let n = 0; n < 3; n++) {
      X(
        boot,
        green,
        0,
        -0.139 + 0.069 * n,
        0.738 - 0.103 * n,
        0.319,
        0.035,
        0.057,
      ).rotation.x = 0.59;
    }
    const pouch = J(hip, "cargo" + s, s * 0.456, -0.799, 0.096);
    pouch.rotation.y = s * 1.22;
    X(pouch, olive, 0, 0, 0, 0.636, 0.504, 0.176);
    X(pouch, cargo, 0, 0.192, 0.086, 0.661, 0.161, 0.073);
    X(pouch, brown, 0, 0.156, 0.13, 0.095, 0.074, 0.02);
  }
  // The face sits on the outside of the left wrist, facing slightly forward.
  const wrist = j["elbow-1"];
  F(
    wrist,
    green,
    [
      [-0.979, 0.245, 0.242],
      [-0.826, 0.273, 0.27],
    ],
    10,
  );
  const dial = J(wrist, "dial", -0.217, -0.902, 0.138);
  dial.rotation.z = Math.PI / 2;
  dial.rotation.y = 0.56;
  F(
    dial,
    0xa88b63,
    [
      [-0.031, 0.163, 0.163],
      [0.032, 0.163, 0.163],
      [0.049, 0.135, 0.135],
    ],
    10,
  );
  F(
    dial,
    green,
    [
      [0.049, 0.135, 0.135],
      [0.053, 0.135, 0.135],
    ],
    10,
  );
  X(dial, cream, 0, 0.057, 0.04, 0.016, 0.009, 0.092);
  X(dial, cream, 0.027, 0.057, 0, 0.062, 0.009, 0.015);
  // Plain athletic number on the jersey
  for (let digit = 0; digit < 2; digit++) {
    const marks = digit
      ? ["101", "101", "111", "001", "001"]
      : ["111", "001", "111", "001", "111"];
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 3; x++)
        if (+marks[y][x]) {
          const u = (digit ? 2 : -2) + x - 1,
            v = 1.77 - y * 0.157;
          const corner = (a, b) => {
            const xx = (u + a) * 0.151,
              yy = v + b * 0.157;
            return [xx, yy, 1.162 - (yy - 1.42) * 0.29 - Math.abs(xx) * 0.175];
          };
          P(body, cream, [
            corner(-0.51, -0.51),
            corner(0.51, -0.51),
            corner(0.51, 0.51),
            corner(-0.51, 0.51),
          ]);
        }
  }
}
