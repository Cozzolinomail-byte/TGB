import * as T from "three";
import { V } from "../../personaggi/parker/rig.js";
export function lab(scene) {
  const ink = 0x274448,
    green = 0x38847c,
    gold = 0xf5b246,
    red = 0xe25131,
    cream = 0xffedcd;
  function box(c, x, y, z, w, h, d, parent = scene) {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color: c }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const floor = box(0xc0c6b6, 0, -0.08, 0, 12, 0.16, 10);
  for (let i = -5; i <= 5; i++)
    box(0xa6b29f, i, 0.001, 0, 0.009, 0.002, 10).userData.ignore = true;
  for (let i = -4; i <= 4; i++)
    box(0xa6b29f, 0, 0.001, i, 12, 0.002, 0.009).userData.ignore = true;
  const boxes = [],
    targets = {},
    objects = {};
  function block(x, z, w, d, p = 0.255) {
    boxes.push([x, z, w / 2 + p, d / 2 + p]);
  }
  block(0.25, -1.62, 1.48, 0.65);
  box(ink, 0.25, 0.32, -1.62, 1.48, 0.64, 0.65);
  box(green, 0.25, 0.66, -1.62, 1.49, 0.08, 0.66);
  function item(id, x, z, h) {
    if (h) {
      block(x, z - 0.18, 0.75, 0.54);
      box(ink, x, h / 2, z - 0.18, 0.57, h, 0.43);
      box(green, x, h - 0.04, z - 0.18, 0.75, 0.08, 0.54);
    }
    const point = V(x, h + 0.09, z),
      o = {
        id,
        kind: "pickup",
        point,
        yaw: Math.PI,
        approach: V(x + 0.18, 0, z + 0.43),
      };
    const m = box(red, ...point.toArray(), 0.16, 0.18, 0.16);
    box(cream, 0, 0.025, 0, 0.165, 0.04, 0.165, m);
    objects[id] = m;
    targets[id] = o;
    m.userData.target = o;
  }
  item("A", -1.42, 0.56, 0);
  item("B", 1.72, 1.06, 0);
  item("C", -2.65, -1.08, 0.53);
  item("D", 2.52, -1.17, 0.92);
  function chair(id, x, z, h, auto = false) {
    const o = (targets[id] = {
      id,
      kind: "sit",
      seat: V(x, h, z),
      depth: 0.47,
      approach: V(x, 0, z + 0.47),
      yaw: 0,
    });
    block(x, z - 0.04, 0.64, 0.56, 0.18);
    const part = (...a) => {
      const m = box(...a);
      m.userData.target = o;
      return m;
    };
    part(auto ? red : gold, x, h - 0.056, z, 0.63, 0.112, 0.56);
    if (auto || h > 0.4)
      part(auto ? red : green, x, h + 0.29, z - 0.28, 0.64, 0.66, 0.095);
    for (const i of [-1, 1])
      for (const k of [-1, 1])
        part(
          ink,
          x + i * 0.24,
          h / 2 - 0.05,
          z + k * 0.2,
          0.062,
          h - 0.1,
          0.062,
        );
    if (auto) {
      part(ink, x, h / 2 - 0.06, z, 0.55, h - 0.1, 0.5);
      part(ink, x - 0.35, h + 0.08, z, 0.08, 0.22, 0.59);
    }
  }
  chair("low", -2.48, 1.86, 0.38);
  chair("high", 2.91, 0.92, 0.51);
}
