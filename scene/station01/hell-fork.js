import * as T from "three";

// Hand-traced from the supplied mudflap silhouette. Fixed tubes and three
// independently switched leg circuits, sharing the same two hip terminals.
const profile = [
  [548, 809],
  [537, 742],
  [541, 698],
  [586, 650],
  [581, 612],
  [511, 577],
  [489, 548],
  [497, 519],
  [528, 522],
  [544, 506],
  [554, 476],
  [566, 469],
  [555, 437],
  [585, 403],
  [586, 357],
  [539, 313],
  [472, 295],
  [408, 306],
  [369, 349],
  [346, 412],
  [319, 432],
  [278, 421],
  [296, 450],
  [337, 468],
  [284, 522],
  [225, 549],
  [182, 543],
  [158, 526],
  [170, 558],
  [216, 581],
  [303, 580],
  [269, 600],
  [227, 609],
  [245, 629],
  [315, 635],
  [258, 769],
  [210, 902],
  [171, 933],
  [125, 960],
  [160, 958],
  [207, 945],
  [244, 975],
  [239, 920],
  [260, 861],
  [321, 771],
  [396, 667],
  [413, 679],
  [446, 784],
  [443, 829],
  [419, 901],
  [437, 949],
  [493, 982],
  [558, 975],
];
const poses = [
  [
    [680, 719],
    [787, 664],
    [841, 665],
    [894, 726],
    [1019, 849],
    [1154, 917],
    [1127, 930],
    [1055, 919],
    [1009, 926],
    [997, 876],
    [876, 806],
    [798, 756],
    [742, 786],
    [674, 877],
  ],
  [
    [671, 665],
    [760, 596],
    [801, 586],
    [946, 619],
    [1082, 645],
    [1183, 644],
    [1202, 651],
    [1170, 679],
    [1117, 690],
    [1063, 725],
    [1021, 696],
    [894, 709],
    [797, 683],
    [716, 844],
  ],
  [
    [647, 622],
    [725, 540],
    [805, 459],
    [850, 386],
    [883, 300],
    [942, 228],
    [962, 225],
    [957, 264],
    [930, 323],
    [935, 371],
    [901, 385],
    [857, 498],
    [782, 610],
    [700, 822],
  ],
];
export function forkSign(scene, world, dusk, vertical = true, fused = false) {
  const steel = new T.MeshStandardMaterial({ color: 0x492432, roughness: 0.5 });
  const unlit = new T.MeshBasicMaterial({
    color: dusk ? 0x351b34 : 0x73565c,
    transparent: true,
    opacity: dusk ? 0.6 : 0.47,
    depthWrite: false,
  });
  const groups = [[], [], []];
  const refs = [];
  function install(geo, mat, name, x = 0, y = 0, z = 2.06) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.name = name;
    mesh.userData.kind = "roof";
    scene.add(mesh);
    world.parts.push(mesh);
    world.roofs.push(mesh);
    return mesh;
  }
  if (vertical) {
    if (!fused)
      install(
        new T.BoxGeometry(0.09, 5.67, 0.09),
        steel,
        "Staffa forcone",
        6.48,
        7.115,
        1.94,
      );
    install(
      new T.BoxGeometry(5.36, 0.06, 0.085),
      steel,
      "Guida neon",
      fused ? 0.3 : 2.66,
      6.52,
      1.95,
    );
  }
  for (const x of fused ? [0.32, 1.33, 2.1] : [0.32, 2.1, 5.08])
    install(
      new T.BoxGeometry(0.061, 2.31, 0.075),
      steel,
      "Staffa forcone",
      x,
      5.435,
      1.68,
    );
  function neon(points, name, pink = true, phase = -1, sharp = false) {
    const line = new T.CatmullRomCurve3(
      points.map(([x, y]) => new T.Vector3(x, y, 0)),
      false,
      sharp ? "catmullrom" : "centripetal",
      sharp ? 0 : 0.5,
    );
    if (vertical && name.startsWith("Forcone")) {
      // Rotate the shaft and match the fork head to the height of the sign.
      for (const v of line.points) {
        const x = v.x;
        v.x = 6.48 - (v.y - 6.68) * 1.25;
        v.y = x < 5.44 ? 4.44 : 7.49 + (x - 5.44) * 1.13;
      }
      line.updateArcLengths();
    }
    const steps = Math.max(16, points.length * 7);
    const accent = pink ? 0xff167c : 0xff1622;
    const layers = [
      [0.056, accent, 1],
      [0.024, pink ? 0xffe6f4 : 0xffd692, 1],
    ];
    if (dusk) layers.push([0.103, accent, 0.19], [0.165, accent, 0.065]);
    for (const [radius, color, opacity] of layers) {
      const glow = opacity < 1;
      const mat = new T.MeshBasicMaterial({
        color,
        opacity,
        transparent: glow,
        depthWrite: !glow,
        blending: glow ? T.AdditiveBlending : T.NormalBlending,
      });
      const mesh = install(
        new T.TubeGeometry(line, steps, radius, 7),
        mat,
        name,
        0,
        0,
        radius === 0.024 ? 2.135 : 2.08,
      );
      if (glow) mesh.raycast = () => {};
      if (phase >= 0)
        groups[phase].push({
          mesh,
          lit: mat,
          glass: vertical && radius === 0.056,
        });
    }
  }
  const map = ([x, y]) => [
    (fused ? -2.33 : vertical ? 0.04 : -1.27) + (x - 123) * 0.005,
    (vertical ? 6.58 : 6.85) + (985 - y) * 0.005,
  ];
  neon(profile.map(map), "HELL · profilo");
  neon(
    [
      [371, 435],
      [436, 407],
      [509, 412],
      [575, 390],
    ].map(map),
    "HELL · capelli",
  );
  poses.forEach((pose, i) =>
    neon(
      [profile[0], ...pose, profile.at(-1)].map(map),
      "HELL · gamba " + (i + 1),
      true,
      i,
    ),
  );
  if (!fused) {
    const y = 6.68;
    neon(
      [
        [-1.54, y],
        [7.87, y],
      ],
      "Forcone · asta",
      false,
    );
    for (const dir of [-1, 1]) {
      neon(
        [
          [5.44, y],
          [5.83, y + dir * 0.14],
          [6.17, y + dir * 0.68],
          [6.51, y + dir * 0.84],
          [7.56, y + dir * 0.84],
        ],
        "Forcone · curva",
        false,
      );
    }
    for (const dir of [-1, 0, 1]) {
      const x = dir ? 7.53 : 7.85,
        b = y + dir * 0.84;
      neon(
        [
          [x - 0.15, b + 0.205],
          [x + 0.43, b],
          [x - 0.15, b - 0.205],
          [x, b],
          [x - 0.15, b + 0.205],
        ],
        "Forcone · punta",
        false,
        -1,
        true,
      );
    }
  }
  if (dusk) {
    const light = new T.PointLight(0xff174e, 4, 3.8);
    light.position.set(fused ? 0.15 : vertical ? 2.45 : 1, 7, 2.2);
    scene.add(light);
    refs.push(light);
  }
  return (on, seconds) => {
    const phase = seconds % 2.8;
    const active = phase < 1.15 ? 0 : phase < 1.46 ? 1 : phase < 2.46 ? 2 : 1;
    groups.forEach((group, i) =>
      group.forEach(({ mesh, lit, glass }) => {
        mesh.visible = on && (glass || i === active);
        mesh.material = glass && i !== active ? unlit : lit;
      }),
    );
    for (const light of refs) light.visible = on;
  };
}
