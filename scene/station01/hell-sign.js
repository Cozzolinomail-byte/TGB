import * as T from "three";

// Custom channel letters. The contours are specified in metres before slant.
function contour(letter, i) {
  const w = letter === "H" ? 1.5 : 1.32,
    h = 1.86,
    s = 0.49,
    m = 0.92;
  if (letter === "H")
    return [
      [i, i],
      [s - i, i],
      [s - i, m - s / 2 + i],
      [w - s + i, m - s / 2 + i],
      [w - s + i, i],
      [w - i, i],
      [w - i, h - i],
      [w - s + i, h - i],
      [w - s + i, m + s / 2 - i],
      [s - i, m + s / 2 - i],
      [s - i, h - i],
      [i, h - i],
    ];
  if (letter === "E")
    return [
      [i, i],
      [w - i, i],
      [w - i, s - i],
      [s - i, s - i],
      [s - i, m - 0.2 + i],
      [w - 0.14 - i, m - 0.2 + i],
      [w - 0.14 - i, m + 0.2 - i],
      [s - i, m + 0.2 - i],
      [s - i, h - s + i],
      [w - i, h - s + i],
      [w - i, h - i],
      [i, h - i],
    ];
  return [
    [i, i],
    [w - i, i],
    [w - i, s - i],
    [s - i, s - i],
    [s - i, h - i],
    [i, h - i],
  ];
}
function outline(letter, inset) {
  const points = contour(letter, inset).map(
    ([x, y]) => new T.Vector2(x + 0.23 * y, y),
  );
  const shape = new T.Shape();
  points.forEach((v, j) => {
    const prev = points[(j + points.length - 1) % points.length],
      next = points[(j + 1) % points.length];
    const radius = Math.min(
      0.09,
      v.distanceTo(prev) * 0.42,
      v.distanceTo(next) * 0.42,
    );
    const start = v.clone().lerp(prev, radius / v.distanceTo(prev)),
      end = v.clone().lerp(next, radius / v.distanceTo(next));
    if (j === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(v.x, v.y, end.x, end.y);
  });
  shape.closePath();
  return shape;
}
export function hellSign(scene, world, dusk, classic = false, fused = false) {
  const steel = new T.MeshStandardMaterial({
    color: 0x492f3b,
    metalness: 0.45,
  });
  const side = new T.MeshStandardMaterial({ color: 0x76132c, roughness: 0.36 });
  const red = new T.MeshBasicMaterial({ color: 0xef103d });
  const tube = new T.MeshBasicMaterial({ color: 0xffe6d9 });
  const face = new T.MeshBasicMaterial({ color: dusk ? 0xff241a : 0xe31912 });
  const rim = new T.MeshBasicMaterial({ color: 0xffcc18 });
  const group = [];
  function mount(geo, material, x, y, z, name = "HELL · supporto") {
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.name = name;
    mesh.userData.kind = "roof";
    scene.add(mesh);
    world.parts.push(mesh);
    world.roofs.push(mesh);
    return mesh;
  }
  for (const x of [0.32, 1.33, 2.1, 3.54, 5.08]) {
    mount(new T.BoxGeometry(0.074, 1.48, 0.085), steel, x, 5.025, 1.73);
    mount(new T.BoxGeometry(0.23, 0.05, 0.44), steel, x, 4.303, 1.73);
  }
  for (const y of [4.67, 5.69])
    mount(new T.BoxGeometry(4.99, 0.058, 0.068), steel, 2.71, y, 1.8);
  for (const [letter, x] of [
    ["H", -0.19],
    ["E", 1.45],
    ["L", 2.92],
    [fused ? "fork" : "L", 4.39],
  ]) {
    const name =
      letter === "fork" ? "HELL · L a forcone" : "Insegna HELL · " + letter;
    if (classic) {
      // Square-cut red faces with a narrow yellow return around each letter.
      const shape =
        letter === "fork"
          ? tridentL()
          : new T.Shape(
              contour(letter, 0).map(([u, v]) => new T.Vector2(u, v * 0.92)),
            );
      const geometry = new T.ExtrudeGeometry(shape, {
        depth: 0.23,
        bevelSegments: 1,
        bevelSize: 0.038,
        bevelThickness: 0.022,
      });
      mount(geometry, [face, rim], x + 0.2, 4.55, 1.86, name);
      continue;
    }
    mount(
      new T.ExtrudeGeometry(outline(letter, 0), {
        depth: 0.2,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 2,
      }),
      [red, side],
      x,
      4.49,
      1.86,
      name,
    );
    const knots = outline(letter, 0.098)
      .getPoints(7)
      .slice(0, -1)
      .map((v) => new T.Vector3(v.x, v.y, 0));
    const line = new T.CatmullRomCurve3(knots, true);
    const neon = mount(
      new T.TubeGeometry(line, 360, 0.027, 6, true),
      tube,
      x,
      4.49,
      2.106,
      name,
    );
    group.push(neon);
    if (dusk)
      for (const radius of [0.065, 0.13, 0.25]) {
        const halo = mount(
          new T.TubeGeometry(line, 220, radius, 6, true),
          new T.MeshBasicMaterial({
            color: 0xff153d,
            transparent: true,
            opacity: 0.018 / radius,
            blending: T.AdditiveBlending,
            depthWrite: false,
          }),
          x,
          4.49,
          2.1,
          name,
        );
        halo.raycast = () => {};
      }
  }
  if (dusk) {
    document.querySelector("header").style.color = "white";
    document.querySelector("footer").style.color = "white";
    scene.background.setHex(0x302944);
    for (const light of scene.children) {
      if (light.isHemisphereLight) {
        light.color.setHex(0xb1b5ef);
        light.groundColor.setHex(0x98798c);
        light.intensity = 0.59;
      }
      if (light.isDirectionalLight) {
        light.intensity *= 0.24;
        light.color.setHex(0xffc5b6);
      }
    }
    for (const x of [1.1, 4.45]) {
      const light = new T.PointLight(0xff0935, 6.8, 4);
      light.position.set(x, 4.86, 2.46);
      scene.add(light);
      group.push(light);
    }
  }
  return (on) => {
    for (const m of group) m.visible = on;
  };
}

// A single extruded outline. The 49 cm stem carries through from the baseline.
function tridentL() {
  const path = new T.Shape();
  path.moveTo(0, 0);
  path.lineTo(1.32, 0);
  path.lineTo(1.32, 0.49 * 0.92);
  path.lineTo(0.49, 0.49 * 0.92);
  path.lineTo(0.49, 3.04);
  path.lineTo(1.21, 3.26);
  path.lineTo(1.53, 3.67);
  function tip(center, base) {
    path.lineTo(center + 0.17, base);
    path.lineTo(center + 0.37, base - 0.12);
    path.lineTo(center, base + 0.6);
    path.lineTo(center - 0.37, base - 0.12);
    path.lineTo(center - 0.17, base);
  }
  tip(1.36, 4.84);
  path.lineTo(1.19, 3.84);
  path.lineTo(1.01, 3.61);
  path.lineTo(0.415, 3.44);
  tip(0.245, 5.22);
  path.lineTo(0.075, 3.44);
  path.lineTo(-0.52, 3.61);
  path.lineTo(-0.7, 3.84);
  tip(-0.87, 4.84);
  path.lineTo(-1.04, 3.67);
  path.lineTo(-0.72, 3.26);
  path.lineTo(0, 3.04);
  path.closePath();
  return path;
}
