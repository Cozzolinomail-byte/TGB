import * as T from "three";
export const variants = {
  "FOSSIL FOOL": ["Ristoro", "Gommista"],
  HELL: ["Lap dance", "Sexy car wash"],
  GASino: ["Casinò", "Pegni e compravendita auto"],
  EXXAUST: ["Coffeeshop", null],
};
export function master(
  scene,
  { h = 3.4, t = 0.2, lane = 25, canopyHeight = 7 } = {},
) {
  const parts = [],
    blocks = [],
    roofs = [],
    doors = [];
  const cube = new T.BoxGeometry(),
    white = new T.MeshStandardMaterial({ color: 0xe5e5e5 }),
    glass = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      roughness: 0.08,
    });
  function box(name, x, z, w, d, height, y = 0, kind = "solid") {
    let m = new T.Mesh(cube, kind === "glass" ? glass : white);
    m.scale.set(w, height, d);
    m.position.set(x, y + height / 2, z);
    m.name = name;
    m.userData.kind = kind;
    m.castShadow = !["glass", "floor", "roof"].includes(kind);
    m.receiveShadow = true;
    scene.add(m);
    parts.push(m);
    if (kind === "roof") roofs.push(m);
    if (kind === "solid" || kind === "glass")
      blocks.push({ x, z, a: w / 2, b: d / 2, m });
    return m;
  }
  function roof(name, x, z, w, d, y = h) {
    box(name, x, z, w, d, 0.22, y, "roof");
  }
  function wall(name, x, z, length, side = false, type = "wall") {
    function piece(l, offset, height, y = 0, k = "solid", depth = t) {
      return box(
        name,
        x + (side ? 0 : offset),
        z + (side ? offset : 0),
        side ? depth : l,
        side ? l : depth,
        height,
        y,
        k,
      );
    }
    if (type === "wall") return piece(length, 0, h);
    if (type === "door") {
      piece(length, 0, h - 2.45, 2.45, "trim");
      let m = piece(length, 0, 2.45, 0, "trim", 0.065);
      doors.push({ x, z, m, side, length });
      return;
    }
    const base = type === "high" ? 2.15 : type === "entry" ? 0 : 0.32;
    if (base) piece(length, 0, base);
    piece(length, 0, h - 2.94, 2.94, "trim");
    if (type === "entry") {
      for (let sign of [-1, 1]) {
        let m = piece(length / 2, (sign * length) / 4, 2.94, 0, "glass", 0.04);
        blocks.pop();
        doors.push({
          x,
          z,
          m,
          side,
          length: length / 2,
          offset: (sign * length) / 4,
          sign,
        });
      }
    } else piece(length, 0, 2.94 - base, base, "glass", 0.045);
    const n = type === "entry" ? 1 : Math.ceil(length / 1.85);
    for (let i = 0; i <= n; i++)
      piece(0.075, length * (i / n - 0.5), 2.94 - base, base);
  }
  function bathroom() {
    wall("Bagno · retro", -4.75, -5.9, 5.5);
    wall("Bagno", -7.4, -5.25, 1.5, true);
    wall("Bagno · finestra alta", -7.4, -4, 1, true, "high");
    wall("Bagno", -7.4, -2.75, 1.5, true);
    wall("Bagno", -5.8, -2, 3.4);
    wall("Porta bagno", -3.5, -2, 1.2, false, "door");
    wall("Bagno", -2.45, -2, 0.9);
  }
  function storage() {
    wall("Divisorio", -2, -4, 4, true);
    wall("Magazzino", 0.1, -2, 4.2);
    wall("Porta magazzino", 2.9, -2, 1.4, false, "door");
    wall("Magazzino", 5.55, -2, 3.9);
    wall("Magazzino", -0.15, -5.9, 3.7);
    wall("Scarico", 2.5, -5.9, 1.6, false, "door");
    wall("Magazzino", 5.4, -5.9, 4.2);
    wall("Magazzino", 7.4, -5.5, 1, true);
    wall("Accesso rimessa", 7.4, -4.25, 1.5, true, "door");
    wall("Magazzino", 7.4, -2.75, 1.5, true);
  }
  function garage() {
    wall("Rimessa", 10.5, -5.4, 6);
    wall("Rimessa", 13.4, -1.5, 8, true);
    for (let x of [8, 13]) wall("Rimessa · portale", x, 2.4, 1);
    box("Architrave rimessa", 10.5, 2.4, 4, t, 0.3, 3.1, "trim");
    roof("Tetto rimessa", 10.5, -1.5, 6, 8);
  }
  function counter() {
    function bench(name, x, z, w, d) {
      box(name, x, z, w, d, 0.96);
      box(name, x, z, w + 0.09, d + 0.09, 0.07, 0.96);
    }
    bench("Bancone", 5.54, 1.25, 3.52, 0.68);
    bench("Bancone · ritorno", 4.12, 0.52, 0.68, 0.78);
    bench("Retrobanco", 5.57, -1.55, 3.38, 0.67);
    box("Scaldavivande", 6.45, -1.56, 1, 0.49, 0.5, 1.03);
    box(
      "Sportello scaldavivande",
      6.45,
      -1.29,
      0.83,
      0.04,
      0.37,
      1.09,
      "glass",
    );
    box("Caffè", 4.6, -1.72, 0.87, 0.27, 0.68, 1.03);
    for (let y of [1.03, 1.53]) box("Caffè", 4.6, -1.47, 0.87, 0.46, 0.09, y);
    for (let x of [4.4, 4.8])
      box("Gruppo caffè", x, -1.4, 0.11, 0.11, 0.13, 1.41);
    let flap = box("Ribalta", 4.12, -0.49, 0.68, 1.23, 0.075, 0.95);
    flap.geometry = cube.clone().translate(0, 0, -0.5);
    flap.position.z = 0.13;
    return flap;
  }
  function architecture() {
    box("Negozio", 0, 0, 15, 12, 0.18, -0.18, "floor");
    box("Rimessa", 10.5, -1.5, 6, 8, 0.18, -0.18, "floor");
    wall("Vetrata frontale", -3.15, 5.9, 8.7, false, "window");
    wall("Ingresso", 2.2, 5.9, 2, false, "entry");
    wall("Vetrata frontale", 5.35, 5.9, 4.3, false, "window");
    wall("Vetrata area tematica", -7.4, 2, 8, true, "window");
    wall("Negozio", 7.4, 0.25, 4.5, true);
    wall("Vetrata destra", 7.4, 4.25, 3.5, true, "window");
    roof("Tetto negozio", 0, 0, 15, 12);
    bathroom();
    storage();
    garage();
    return counter();
  }
  function terrain() {
    box("Piazzale", 0, 27, 120, 66, 0.25, -0.255, "floor");
    box("Sbancamento", 0, -20, 120, 28, 0.25, -1, "floor");
    box("Dislivello", 0, -5.99, 120, 0.02, 0.74, -0.75, "floor");
    box("Pianerottolo", 2.5, -6.85, 2.4, 1.7, 0.75, -0.75, "floor");
    for (let i = 0; i < 4; i++)
      box(
        "Gradino " + (i + 1),
        2.5,
        -7.9 - i * 0.4,
        2.4,
        0.4,
        0.6 - i * 0.15,
        -0.75,
        "floor",
      );
  }
  function ground(x, z) {
    if (z >= -6) return 0;
    if (Math.abs(x - 2.5) > 1.2) return -0.75;
    return -0.15 * Math.min(5, Math.max(0, 1 + Math.floor((-z - 7.7) / 0.4)));
  }
  function canopy() {
    roof("Pensilina", 0, lane - 5, 25, 19, canopyHeight);
    for (let x of [-10, 10])
      for (let z of [lane - 13, lane + 3]) {
        box("Pilastro", x, z, 0.56, 0.56, canopyHeight);
        box("Capitello", x, z, 1.4, 1.4, 0.32, canopyHeight - 0.32);
      }
  }
  function pump(name, z) {
    box(name, 0, z, 2.7, 0.92, 0.16);
    box(name, 0, z, 1.28, 0.6, 1.1, 0.16);
    box(name, 0, z, 1.45, 0.7, 0.62, 1.26);
    box(name, 0, z, 1.55, 0.77, 0.09, 1.88);
    for (let s of [-1, 1]) {
      box(name, 0, z + s * 0.362, 0.82, 0.035, 0.32, 1.43);
      let hose = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            [
              [0.7, 1.7],
              [1, 0.95],
              [0.94, 0.39],
              [0.76, 0.48],
              [0.7, 1.16],
            ].map(([x, y]) => new T.Vector3(s * x, y, z)),
          ),
          16,
          0.034,
          6,
        ),
        white,
      );
      hose.name = name;
      scene.add(hose);
      parts.push(hose);
    }
  }
  function truck(z) {
    const name = "Autoarticolato";
    function body(x, w, d, h, y) {
      box(name, x, z, w, d, h, y);
    }
    body(-6.5, 16.15, 2.59, 2.95, 1.15);
    body(-5, 18, 1.72, 0.48, 0.68);
    body(2.84, 2.44, 2.5, 3.1, 0.86);
    body(4.63, 1.14, 2.45, 1.52, 0.93);
    body(4.53, 0.91, 2.18, 0.97, 2.45);
    for (let x of [4.1, 5.13]) body(x, 0.09, 2.45, 0.97, 2.45);
    body(4.63, 1.12, 2.38, 0.78, 3.42);
    body(6.26, 2.12, 2.09, 1.22, 1);
    body(7.32, 0.19, 2.5, 0.44, 0.49);
    for (let s of [-1, 1]) {
      box("Serbatoio", 2.95, z + s * 1.03, 1.85, 0.54, 0.6, 0.45);
      box("Specchio", 5, z + s * 1.41, 0.2, 0.34, 0.5, 2.45);
      for (let x of [-12.9, -11.65, -0.95, 0.36, 5.85]) {
        let wheel = box("Ruota", x, z + s * 1.03, 1.08, 0.46, 1.08);
        wheel.geometry = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(
          Math.PI / 2,
        );
        let hub = box("Mozzo", x, z + s * 1.28, 0.59, 0.08, 0.59, 0.245);
        hub.geometry = wheel.geometry;
      }
    }
  }
  terrain();
  const flap = architecture();
  canopy();
  pump("Bifacciale auto", lane - 10);
  // Align the tractor tanks with both diesel pumps.
  let start = parts.length;
  truck(lane);
  for (let m of parts.slice(start)) m.position.x -= 2.95;
  for (let b of blocks) if (parts.indexOf(b.m) >= start) b.x -= 2.95;
  pump("Diesel", lane - 2.6);
  pump("Satellite", lane + 2.6);
  function animate(p, dt) {
    for (let { x, z, m, side, length, offset = 0, sign = 1 } of doors) {
      let k = side ? "z" : "x";
      m.position[k] = T.MathUtils.damp(
        m.position[k],
        (side ? z : x) +
          offset +
          (Math.hypot(p.x - x, p.z - z) < 1.9 ? length * sign : 0),
        10,
        dt,
      );
    }
    flap.rotation.x = T.MathUtils.damp(
      flap.rotation.x,
      Math.hypot(p.x - 4.12, p.z + 0.49) < 1.55 ? 1.57 : 0,
      9,
      dt,
    );
  }
  function free(x, z, y) {
    return (
      !doors.some(
        ({ m, side, length }) =>
          Math.abs(x - m.position.x) < (side ? 0.36 : length / 2 + 0.31) &&
          Math.abs(z - m.position.z) < (side ? length / 2 + 0.31 : 0.36),
      ) &&
      Math.abs(x) < 59.6 &&
      z < 59.6 &&
      z > -33.6 &&
      Math.abs(ground(x, z) - y) < 0.16 &&
      !blocks.some(
        (b) =>
          !(b.m === flap && flap.rotation.x > 1.3) &&
          Math.max(0, Math.abs(x - b.x) - b.a) ** 2 +
            Math.max(0, Math.abs(z - b.z) - b.b) ** 2 <
            0.32 ** 2,
      )
    );
  }
  return { blocks, parts, roofs, animate, free, ground };
}
