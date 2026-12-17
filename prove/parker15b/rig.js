import { Vector3, Quaternion } from "three";
export const V = (...a) => new Vector3(...a),
  clamp = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const world = (o) => o.getWorldPosition(V());
// Analytic two-link solution in parent space, with a preferred bend plane.
export function solve(a, b, end, pole, L, M) {
  const d = a.parent.worldToLocal(end.clone()).sub(a.position);
  const r = Math.max(
    Math.abs(L - M) + 0.001,
    Math.min(L + M - 0.0001, d.length()),
  );
  d.normalize();
  const along = (L * L + r * r - M * M) / (2 * r);
  const joint = pole
    .addScaledVector(d, -pole.dot(d))
    .normalize()
    .multiplyScalar(Math.sqrt(Math.max(0, L * L - along * along)))
    .addScaledVector(d, along);
  const aim = (p) =>
    new Quaternion().setFromUnitVectors(V(0, -1, 0), p.normalize());
  const lower = aim(d.multiplyScalar(r).sub(joint));
  a.quaternion.copy(aim(joint));
  b.quaternion.copy(a.quaternion).invert().multiply(lower);
}
export function legs(
  root,
  j,
  sit,
  crouch,
  phase,
  gait,
  run,
  height,
  stamp = 0,
) {
  const foot = groundStep(stamp);
  const stride = (1.03 + 0.34 * run) * gait;
  const y = 3.78 - 0.18 * stride * stride - 0.045 * gait * Math.cos(phase * 2);
  j.pelvis.position.y =
    y +
    (height * 4 + 0.49 - y) * sit +
    (1.84 - y) * crouch -
    0.106 * foot.forward;
  for (const s of [-1, 1]) {
    const hip = j["hip" + s],
      k = j["knee" + s],
      f = j["ankle" + s];
    f.position.y = -1.56;
    const p = (phase / (2 * Math.PI) + (s < 0 ? 0.5 : 0)) % 1;
    const z =
      (p < 0.5 ? 1 - 4 * p : -Math.cos((p - 0.5) * 2 * Math.PI)) * stride;
    const ankle = root.localToWorld(
      V(
        0.34 * s,
        0.41 +
          Math.max(0, -Math.sin(p * 2 * Math.PI)) * (0.31 + 0.46 * run) * gait,
        z + 0.28 * crouch,
      ),
    );
    if (s === 1 && stamp) {
      root.worldToLocal(ankle);
      ankle.y += foot.lift;
      ankle.z += foot.forward * 0.74;
      ankle.x += foot.forward * 0.08;
      root.localToWorld(ankle);
    }
    solve(hip, k, ankle, V(0.16 * s, 0, 1), 1.62, 1.56);
    f.quaternion
      .copy(k.quaternion)
      .invert()
      .multiply(hip.quaternion.clone().invert());
  }
}

// Reusable plant and return, in normalized action time.
export function groundStep(t) {
  const ramp = (a, b) => smooth((t - a) / (b - a));
  return {
    forward: ramp(0.43, 0.62) * (1 - ramp(0.81, 0.985)),
    lift:
      0.49 * ramp(0.41, 0.54) * (1 - ramp(0.55, 0.655)) +
      0.23 * ramp(0.79, 0.85) * (1 - ramp(0.85, 0.99)),
  };
}
