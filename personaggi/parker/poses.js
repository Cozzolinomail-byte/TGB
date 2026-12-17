import { Vector3 as P, Quaternion as He, Euler as De } from "three";
var hg = new P(0, -1, 0),
  wn = (i, t, e) => new He().setFromUnitVectors(hg, new P(i, t, e).normalize()),
  mr = (i, t, e) => new He().setFromEuler(new De(i, t, e, "ZYX"));
function Pl(i, t, e) {
  return t === 1
    ? [
        wn(0.164 * i, -0.88, 0),
        wn(0.07 * i, -0.83, 0.183),
        mr(-0.15, -i * 1.35, 0.08 * i),
        0.36,
      ]
    : i < 0 || !t
      ? [
          wn(0.304 * i, -0.825, -0.115),
          wn(-i * 0.537, -0.62, 0.319),
          mr(0.85, -i * 0.19, -i * 0.99),
          0.09,
        ]
      : t === 2
        ? [
            wn(0.32, -0.81, 0.171),
            wn(0.32, 0.566 + 0.053 * Math.sin(e * 2), 0.59),
            mr(-0.37, 0.32, 1.897),
            0.48,
          ]
        : [
            wn(0.395, -0.25, 0.76),
            wn(-0.535, 0.65, 0.083),
            mr(-0.28, -2.97, -2.77),
            0.79,
          ];
}
export function pose(i, t, e = 0, n = e, s = 1) {
  let r = +(n === 2) * (1 - s) + +(e === 2) * s;
  (i.head.rotation.set(
    -0.053 + 0.022 * Math.sin(t * 2),
    0.14 + 0.047 * Math.sin(t),
    -0.073,
  ),
    (i.body.rotation.z = 0.034 + 0.008 * Math.sin(t * 3)),
    (i.mouth.scale.y = 1 + r * (2 + Math.sin(t * 7))),
    (i.smoke.rotation.z = 0.123 * Math.sin(t * 2)));
  for (let o of [-1, 1]) {
    let a = Pl(o, n, t),
      c = Pl(o, e, t),
      [l, h, u] = a.slice(0, 3).map((d, f) => d.slerp(c[f], s));
    (i["shoulder" + o].quaternion.copy(l),
      i["elbow" + o].quaternion.copy(l.invert().multiply(h)),
      i["wrist" + o].quaternion.copy(h.invert().multiply(u)),
      (i["brow" + o].rotation.z = -o * (0.274 + 0.112 * r)),
      (i["thumb" + o].rotation.z = o * (0.62 + r * 0.42)));
    for (let d = 0; d < 4; d++) {
      let f = i["digit" + o + "_" + d];
      ((f.rotation.x = -(a[3] * (1 - s) + c[3] * s) * (0.62 + 0.23 * d)),
        (f.rotation.z = -o * (d - 1.5) * (0.045 + 0.091 * r)));
    }
  }
}
