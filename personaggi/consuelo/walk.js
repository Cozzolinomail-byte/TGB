import * as T from "three";
import { V, solve, smooth } from "./rig.js";
const { sin, cos, PI } = Math;
export function runway(root, j, cycle, bold) {
  const a = cycle * 2 * PI,
    swing = sin(a),
    stride = bold ? 1.64 : 1.52;
  const side = bold ? 0.265 : 0.226,
    roll = -(bold ? 0.063 : 0.048) * swing;
  const twist = -(bold ? 0.205 : 0.16) * cos(a - 0.09);
  const pelvis = j.pelvis;
  // A horizontal figure eight. Keep the weight on the planted heel.
  pelvis.position.set(side * swing, 0, 0.056 * sin(2 * a));
  pelvis.rotation.set(0, twist, roll, "YXZ");
  const feet = [];
  for (const s of [1, -1]) {
    const u = (cycle * 2 + (s < 0 ? 1 : 0)) % 2,
      v = Math.max(0, u - 1);
    const z =
      stride *
      (0.5 -
        u +
        2 * (smooth(v) + 0.18 * (3 * v * v * (v - 1) * (v - 1) * (2 * v - 1))));
    const arc = sin(PI * v) ** 2;
    const pitch = 0.29 * arc * (1 + cos(PI * v));
    const point = V(
      s * (0.261 + 0.066 * arc),
      0.51 +
        0.11 * arc +
        0.063 * sin(PI * v) ** 2 * (1 - cos(PI * v)) ** 2 +
        0.61 * pitch,
      z,
    );
    const h = j["hip" + s],
      k = j["knee" + s],
      ank = j["ankle" + s];
    const offset = h.position.clone().applyQuaternion(pelvis.quaternion);
    const reach = 2.911;
    const height =
      point.y -
      offset.y +
      Math.sqrt(
        reach ** 2 -
          (point.x - offset.x - pelvis.position.x) ** 2 -
          (point.z - offset.z - pelvis.position.z) ** 2,
      );
    feet.push({ s, h, k, ank, point, height, pitch });
  }
  const [l, r] = feet.map((f) => f.height);
  pelvis.position.y = (l + r - Math.hypot(l - r, 0.037)) * 0.5;
  // Keep the head steady while shoulders and wrists follow the stride.
  const shoulders = 0.092 * cos(a - 0.25);
  j.body.rotation.set(
    0.012 * sin(2 * a - 0.4),
    shoulders - twist,
    -roll + 0.066 * swing,
    "YXZ",
  );
  j.neck.rotation.z = -0.048 * swing;
  j.head.rotation.set(-0.012 * sin(2 * a - 0.4), -shoulders, -0.018 * swing);
  j.afro.rotation.set(
    0.025 * sin(2 * a - 0.92),
    0.033 * sin(a - 0.55),
    0.042 * sin(a - 0.72),
  );
  for (const { s, h, k, ank, point, pitch } of feet) {
    const pole = V(0.07 * s, 0, 1).applyQuaternion(
      pelvis.quaternion.clone().invert(),
    );
    solve(h, k, root.localToWorld(point.clone()), pole, 1.52, 1.398);
    ank.quaternion
      .copy(pelvis.quaternion)
      .multiply(h.quaternion)
      .multiply(k.quaternion)
      .invert()
      .multiply(
        new T.Quaternion().setFromEuler(
          new T.Euler(pitch, s * 0.079, 0, "YXZ"),
        ),
      );
    const drive = s * cos(a - 0.23),
      follow = s * cos(a - 0.52);
    const shoulder = j["shoulder" + s],
      elbow = j["elbow" + s],
      wrist = j["wrist" + s];
    // Counter the hip on the same side, leaving clearance at the waist.
    shoulder.rotation.set(
      0.22 + (bold ? 0.355 : 0.305) * drive,
      0,
      s * (0.205 - 0.096 * s * swing),
      "ZXY",
    );
    elbow.rotation.set(
      -0.438 + 0.128 * follow - 0.042 * sin(2 * a - 0.9),
      0,
      -s * 0.067,
    );
    wrist.rotation.set(
      0.12 + 0.093 * s * cos(a - 1.06),
      -s * (0.22 + 0.115 * s * sin(a - 0.73)),
      s * 0.032,
    );
    for (let d = 0; d < 4; d++) {
      const finger = j["digit" + s + "_" + d];
      finger.rotation.set(
        (d - 1.5) * 0.064,
        0,
        -s * (0.106 + 0.052 * d + 0.043 * s * sin(a - 1.06)),
      );
    }
  }
}
