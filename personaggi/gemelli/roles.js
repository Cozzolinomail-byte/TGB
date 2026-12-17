import * as T from "three";
export function dress({ joints: j, joint: J, form: F, box: X, patch: P }, law) {
  const { head, body: b, pelvis } = j,
    dark = 0x34262a,
    gold = 0xefad3e,
    ivory = 0xffeed0,
    wine = 0x882c34,
    suit = law ? 0xc2a276 : 0x89503c,
    pants = law ? 0x49332b : 0x374850;
  const hat = J(head, "cap", 0, 0.49, 0),
    specs = J(head, "aviators", 0, 0.16, 0.82),
    details = J(b, "vest");
  function star(g, x, y, z, r) {
    for (let i = 0; i < 2; i++)
      P(
        g,
        gold,
        [0, 2, 4].map((n) => [
          x + r * Math.sin(((i + n) * Math.PI) / 3),
          y + r * Math.cos(((i + n) * Math.PI) / 3),
          z + i * 0.0002,
        ]),
      );
  }
  j.skull.material[0].color.copy(j.skull.material[1].color);
  j.hair.visible = false;
  for (let i = -2; i <= 2; i++) j["lock" + i].visible = false;
  if (!law) {
    F(
      head,
      0x56372b,
      [
        [-0.99, 0.179, 0.144, 0.593],
        [-0.813, 0.348, 0.227, 0.612],
        [-0.555, 0.376, 0.174, 0.674],
        [-0.491, 0.234, 0.145, 0.69],
      ],
      10,
    );
    for (const s of [-1, 1])
      P(head, 0x654130, [
        [s * 0.21, -0.205, 0.855],
        [s * 0.364, -0.27, 0.819],
        [s * 0.342, -0.609, 0.793],
        [s * 0.195, -0.566, 0.828],
      ]);
  }
  for (const s of [-1, 1]) {
    j["sideburn" + s].visible = false;
    const m = j["stache" + s];
    m.position.y = -0.183;
    if (!law) {
      m.scale.set(0.81, 0.8, 1);
      m.traverse((o) => {
        if (o.isMesh) o.material.color.setHex(0x56372b);
      });
    } else {
      m.clear();
      const path = [
        [0, 0.006, 0.078, 0.063],
        [0.172, 0.023, 0.074, 0.096],
        [0.353, -0.036, 0.025, 0.077],
        [0.506, -0.053, -0.048, 0.058],
        [0.602, 0.008, -0.104, 0.043],
        [0.598, 0.096, -0.111, 0.028],
        [0.536, 0.113, -0.085, 0.005],
      ];
      const curve = new T.CatmullRomCurve3(
        path.map(([x, y, z]) => new T.Vector3(s * x, y, z)),
      );
      const frames = curve.computeFrenetFrames(18, false);
      let prev;
      for (let i = 0; i <= 18; i++) {
        const center = curve.getPointAt(i / 18),
          u = i / 3,
          n = Math.min(5, Math.floor(u)),
          r = T.MathUtils.lerp(path[n][3], path[n + 1][3], u - n);
        const ring = Array.from({ length: 6 }, (_, k) =>
          center
            .clone()
            .addScaledVector(frames.normals[i], r * Math.cos((k * Math.PI) / 3))
            .addScaledVector(
              frames.binormals[i],
              r * Math.sin((k * Math.PI) / 3),
            )
            .toArray(),
        );
        if (prev)
          for (let k = 0; k < 6; k++) {
            let l = (k + 1) % 6;
            P(m, 0x582e1c, [prev[k], prev[l], ring[l], ring[k]]);
          }
        prev = ring;
      }
    }
  }
  j.mouth.clear();
  j.mouth.position.y = law ? -0.361 : -0.352;
  const lip = law
    ? [
        [-0.302, -0.039],
        [-0.182, 0.016],
        [0.182, 0.016],
        [0.302, -0.039],
        [0.16, -0.028],
        [-0.16, -0.028],
      ]
    : [
        [-0.225, 0.03],
        [-0.035, -0.01],
        [0.153, 0.014],
        [0.222, 0.063],
        [0.183, -0.01],
        [0.02, -0.049],
        [-0.142, -0.03],
      ];
  P(
    j.mouth,
    0x522721,
    lip.map(([x, y]) => [x, y, 0.019]),
  );
  hat.scale.set(law ? 0.936 : 0.947, 1, 0.933);
  hat.position.y = 0.463;
  if (law) {
    const stetson = F(
      hat,
      0xfffdf3,
      [
        [-0.055, 1.641, 1.4],
        [0.038, 1.65, 1.42],
        [0.071, 0.91, 0.85],
        [0.66, 0.758, 0.696],
        [0.78, 0.584, 0.518],
      ],
      16,
    );
    const brim = stetson.geometry.attributes.position;
    for (let i = 0; i < 24; i++)
      brim.setY(i, brim.getY(i) + 0.165 * Math.pow(brim.getX(i) / 1.65, 4));
    stetson.geometry.computeVertexNormals();
    F(
      hat,
      dark,
      [
        [0.064, 0.931, 0.87],
        [0.25, 0.875, 0.823],
      ],
      16,
    );
    star(hat, 0, 0.24, 0.887, 0.22);
  } else {
    F(
      hat,
      0x19181d,
      [
        [-0.05, 1.076, 0.991],
        [0.032, 1.085, 0.999],
        [0.056, 0.875, 0.817],
        [0.569, 0.831, 0.769],
        [0.628, 0.762, 0.713],
        [0.587, 0.645, 0.59],
      ],
      16,
    );
    F(
      hat,
      0x39343a,
      [
        [0.064, 0.883, 0.831],
        [0.235, 0.875, 0.818],
      ],
      16,
    );
  }
  for (const s of [-1, 1]) {
    const lens = J(specs, "lens" + s, s * 0.364, 0, 0);
    lens.rotation.y = s * 0.3;
    const pt = (i, r) => [
      Math.cos((i * Math.PI) / 6) * r,
      Math.sin((i * Math.PI) / 6) * r * (law ? 0.8 : 1),
      0.028,
    ];
    for (let i = 0; i < 12; i++)
      P(lens, dark, [
        pt(i, 0.318),
        pt(i + 1, 0.318),
        pt(i + 1, 0.26),
        pt(i, 0.26),
      ]);
    P(
      lens,
      law ? 0x192f35 : 0xb9e8ea,
      Array.from({ length: 12 }, (_, i) => pt(i, 0.265)),
      law ? 0.91 : 0.16,
    );
    X(specs, dark, s * 0.747, 0.055, -0.457, 0.054, 0.06, 0.795).rotation.y =
      -s * 0.18;
  }
  X(specs, dark, 0, 0.048, 0.12, 0.19, 0.05, 0.058);
  function cloth(g, rows) {
    const mesh = F(g, suit, rows, 16);
    if (!law)
      mesh.material.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 clothPos;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nclothPos=position;",
          );
        shader.fragmentShader =
          "varying vec3 clothPos;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `#include <color_fragment>
 vec2 grid=vec2(clothPos.x+clothPos.z*.25,clothPos.y)*2.65;
 vec2 d=abs(fract(grid)-.5);
 float line=min(d.x,d.y);
 diffuseColor.rgb*=1.-.53*(1.-smoothstep(.07,.105,line));
 diffuseColor.rgb+=vec3(.18,.117,.057)*(1.-smoothstep(.017,.045,min(.5-d.x,.5-d.y)));`,
          );
      };
  }
  cloth(b, [
    [0.16, 1.27, 1.13, 0.205],
    [0.61, 1.421, 1.198, 0.185],
    [1.23, 1.407, 1.18, 0.108],
    [2.2, 1.47, 0.949],
    [2.46, 1.245, 0.78],
    [2.62, 0.65, 0.611],
  ]);
  F(
    pelvis,
    pants,
    [
      [-0.7, 0.79, 0.462],
      [-0.324, 1.06, 0.72],
      [0.218, 1.15, 0.88, 0.12],
    ],
    14,
  );
  if (law) {
    F(
      b,
      dark,
      [
        [0.035, 1.216, 1.047, 0.182],
        [0.305, 1.365, 1.176, 0.21],
      ],
      16,
    );
    // Costume accessories follow the torso and belt.
    const holster = J(b, "holster", -1.02, 0.08, 0.891);
    holster.rotation.y = -0.738;
    F(
      holster,
      0x302129,
      [
        [-0.62, 0.175, 0.094],
        [-0.516, 0.226, 0.139],
        [-0.054, 0.257, 0.152],
        [0.131, 0.246, 0.14],
      ],
      10,
    );
    X(holster, 0x19191e, -0.141, 0.267, 0.079, 0.218, 0.44, 0.173).rotation.z =
      0.62;
    X(holster, 0x583835, -0.158, 0.297, 0.168, 0.161, 0.286, 0.031).rotation.z =
      0.62;
    X(holster, 0x684437, 0, -0.074, 0.146, 0.424, 0.133, 0.037);
    X(holster, gold, 0, -0.076, 0.176, 0.057, 0.057, 0.024);
    const cuffs = J(b, "cuffs", 0.806, 0.071, 1.087);
    cuffs.rotation.y = 0.587;
    X(cuffs, dark, 0, 0.084, 0, 0.19, 0.298, 0.128);
    X(cuffs, gold, 0, 0.122, 0.069, 0.056, 0.056, 0.021);
    const steel = new T.MeshStandardMaterial({
      color: 0xcad3d6,
      metalness: 0.28,
      roughness: 0.36,
      flatShading: true,
    });
    function loop(x, y, z, r, w) {
      const o = new T.Mesh(new T.TorusGeometry(r, w, 6, 16), steel);
      o.position.set(x, y, z);
      cuffs.add(o);
      return o;
    }
    loop(0, -0.049, 0.09, 0.059, 0.015);
    for (const t of [-1, 1]) {
      const z = 0.101 + t * 0.017;
      loop(t * 0.088, -0.076, z, 0.05, 0.014).scale.x = 1.36;
      const ring = loop(t * 0.184, -0.327, z, 0.149, 0.027);
      ring.scale.y = 1.114;
      ring.rotation.z = t * 0.23;
      X(cuffs, 0x859299, t * 0.157, -0.147, z, 0.109, 0.137, 0.067).rotation.z =
        t * 0.364;
      X(cuffs, 0x34383d, t * 0.156, -0.145, z + 0.036, 0.032, 0.037, 0.008);
    }
    for (const sign of [-1, 1]) {
      const tee = [
        [0, 2.52, 0.793],
        [0.26, 2.566, 0.721],
        [0.478, 2.543, 0.736],
        [0.362, 2.322, 0.917],
        [0, 2.002, 1.078],
      ];
      P(
        b,
        0xfffcf4,
        tee.map(([x, y, z]) => [sign * x, y, z]),
      );
    }
    X(b, gold, 0, 0.18, 1.346, 0.442, 0.238, 0.084);
    for (let i = 0; i < 5; i++)
      X(
        b,
        dark,
        0,
        0.57 + 0.353 * i,
        1.389 - i * 0.049 - Math.max(0, i - 2) * 0.076,
        0.06,
        0.067,
        0.05,
      );
  } else {
    P(b, ivory, [
      [-0.62, 2.52, 0.83],
      [0.62, 2.52, 0.83],
      [0.3, 1.8, 1.114],
      [-0.3, 1.8, 1.114],
    ]);
    P(b, ivory, [
      [-0.3, 1.8, 1.114],
      [0.3, 1.8, 1.114],
      [0, 1.06, 1.331],
    ]);
    for (const s of [-1, 1])
      X(
        details,
        wine,
        s * 0.165,
        2.223,
        1.018,
        0.304,
        0.254,
        0.098,
      ).rotation.z = s * 0.19;
    X(details, 0x552130, 0, 2.22, 1.09, 0.161, 0.16, 0.094);
  }
  for (const s of [-1, 1]) {
    const patch = (color, points) =>
      P(
        details,
        color,
        points.map(([x, y, z]) => [x * s, y, z]),
      );
    patch(law ? 0x927048 : 0x603829, [
      [law ? 0.332 : 0.01, law ? 2.237 : 1.04, law ? 0.956 : 1.331],
      [0.57, 2.601, 0.748],
      [0.84, 2.299, 0.806],
    ]);
    if (law) {
      const tab = J(details, "tab" + s, s * 1.092, 2.547, 0.056);
      tab.rotation.z = -s * 0.078;
      X(tab, dark, 0, 0, 0, 0.81, 0.083, 0.302);
      X(tab, gold, -s * 0.275, 0.04, 0.014, 0.078, 0.023, 0.078);
      const badge = J(j["shoulder" + s], "badge" + s, s * 0.427, -0.297, 0.222);
      badge.rotation.order = "YXZ";
      badge.rotation.y = s * 1.09;
      badge.rotation.x = 0.079;
      const shape = [
        [-0.232, 0.244],
        [0, 0.3],
        [0.232, 0.244],
        [0.21, -0.091],
        [0, -0.275],
        [-0.21, -0.091],
      ];
      for (const [size, col, z] of [
        [1, gold, 0.016],
        [0.87, dark, 0.026],
      ])
        P(
          badge,
          col,
          shape.map(([x, y]) => [x * size, y * size, z]),
        );
      star(badge, 0, 0.052, 0.034, 0.149);
      for (const y of [-0.365, -0.483])
        for (const sign of [-1, 1])
          X(
            badge,
            gold,
            sign * 0.096,
            y,
            0.014,
            0.225,
            0.053,
            0.025,
          ).rotation.z = sign * 0.41;
      // Bend the sewn patches over the faceted sleeve.
      for (const piece of badge.children) {
        piece.updateMatrix();
        const g = piece.geometry;
        g.applyMatrix4(piece.matrix);
        piece.position.set(0, 0, 0);
        piece.rotation.set(0, 0, 0);
        const a = g.attributes.position;
        for (let i = 0; i < a.count; i++)
          a.setZ(i, a.getZ(i) - 0.48 * a.getX(i) ** 2);
        g.computeVertexNormals();
      }
      const pocket = J(details, "pocket" + s, s * 0.675, 1.568, 1.028);
      pocket.rotation.order = "YXZ";
      pocket.rotation.set(-0.31, s * 0.415, 0);
      X(pocket, 0xa38158, 0, 0, 0, 0.589, 0.527, 0.064);
      X(pocket, 0xd4b68b, 0, 0.193, 0.04, 0.606, 0.151, 0.057);
      if (s === 1) star(pocket, 0, 0.215, 0.084, 0.35);
      else X(pocket, dark, 0, 0.455, 0.041, 0.456, 0.107, 0.041);
    } else
      X(
        details,
        gold,
        0,
        s * 0.175 + 0.84,
        1.348 - s * 0.029,
        0.108,
        0.107,
        0.074,
      );
    cloth(j["shoulder" + s], [
      [-1.24, 0.381, 0.398],
      [-0.67, 0.459, 0.469],
      [0.02, 0.512, 0.51],
      [0.314, 0.395, 0.395],
      [0.36, 0.18, 0.18],
    ]);
    cloth(j["elbow" + s], [
      [-0.94, 0.298, 0.303],
      [-0.316, 0.421, 0.407],
      [0.089, 0.384, 0.394],
    ]);
    F(
      j["hip" + s],
      pants,
      [
        [-2.334, 0.428, 0.431],
        [-1.32, 0.409, 0.439],
        [-0.61, 0.511, 0.53],
        [0, 0.524, 0.546],
      ],
      10,
    );
    if (law) {
      const stripe = [
        [-2.334, 0.428],
        [-1.32, 0.409],
        [-0.61, 0.511],
        [0, 0.524],
      ];
      for (let i = 1; i < stripe.length; i++) {
        const edge = (n, t) => [
          s * (stripe[n][1] + 0.005),
          stripe[n][0],
          t * 0.069,
        ];
        P(j["hip" + s], 0xe9b754, [
          edge(i - 1, -1),
          edge(i - 1, 1),
          edge(i, 1),
          edge(i, -1),
        ]);
      }
    }
    if (law) {
      const boot = j["ankle" + s],
        leather = 0x663821;
      F(
        boot,
        leather,
        [
          [-0.486, 0.407, 0.739, 0.238],
          [-0.353, 0.401, 0.703, 0.209],
          [-0.121, 0.382, 0.461, 0.048],
          [0.272, 0.471, 0.49],
          [0.787, 0.492, 0.526],
        ],
        10,
      );
      F(
        boot,
        dark,
        [
          [-0.549, 0.418, 0.753, 0.232],
          [-0.483, 0.418, 0.753, 0.232],
        ],
        10,
      );
      F(
        boot,
        0x96552c,
        [
          [0.717, 0.5, 0.534],
          [0.81, 0.499, 0.536],
        ],
        10,
      );
      for (const t of [-1, 1])
        P(boot, 0xdfa658, [
          [0, 0.326, 0.518],
          [t * 0.264, 0.62, 0.416],
          [t * 0.264, 0.523, 0.416],
          [0, 0.226, 0.509],
        ]);
    } else
      F(
        j["ankle" + s],
        dark,
        [
          [-0.549, 0.44, 0.74, 0.205],
          [-0.317, 0.436, 0.728, 0.199],
          [-0.113, 0.396, 0.47, 0.087],
          [0.316, 0.387, 0.396],
        ],
        10,
      );
  }
}
