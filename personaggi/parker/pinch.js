import { Quaternion, Matrix4, Euler } from "three";
import { V, solve, world, smooth } from "./rig.js";
const frame = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(
    V(-0.5, 0, -Math.sqrt(0.75)),
    V(Math.sqrt(0.75), 0, -0.5),
    V(0, -1, 0),
  ),
);
const pinch = V(0.084, -0.28, 0.19).multiplyScalar(1.185);
const filter = V(0.218, -0.064, 0.299).multiplyScalar(0.235);
const floorRotation = new Quaternion().setFromUnitVectors(
  V(0.251, -0.075, 0.342).normalize(),
  V(1, 0, 0),
);
export function braceKnees(root, j, f, occupied) {
  if (!f) return;
  for (const s of [-1, 1]) {
    if (s === 1 && occupied) continue;
    const sh = j["shoulder" + s],
      el = j["elbow" + s],
      wrist = j["wrist" + s];
    const pt = root
      .worldToLocal(world(j["knee" + s]))
      .add(V(s * 0.095, 0.533, 0.3));
    const old = root.worldToLocal(world(wrist));
    solve(
      sh,
      el,
      root.localToWorld(old.lerp(pt, f)),
      V(s * 0.7, -1, -0.55),
      0.89,
      0.865,
    );
    const orientation = root
      .getWorldQuaternion(new Quaternion())
      .multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), -0.54))
      .multiply(new Quaternion().setFromAxisAngle(V(0, 1, 0), s * 3.04));
    wrist.quaternion.slerp(
      el.getWorldQuaternion(new Quaternion()).invert().multiply(orientation),
      f,
    );
    for (let i = 0; i < 4; i++) j["digit" + s + "_" + i].rotation.x = -0.19;
  }
}
// Position the pinch in root space. The wrist frame follows the head near the lip,
// then stays level as the forearm lowers. The cigarette is rigid in that frame.
export function pinching({ root, j, grip, n, u, a, state, pulse, lipPos }) {
  const drop = n === "stamp",
    flick = n === "throw",
    taking = n === "take",
    put = n === "return",
    cough = n === "cough" && a.smoking;
  if (!taking && !put && !cough && !flick && !drop && state !== "hand") return;
  const lift = flick ? pulse(0.04, 0.37) : drop ? pulse(0, 0.15) : 0;
  const release = flick ? 0.46 : 0.19;
  const blend = taking
    ? pulse(0, 0.43)
    : put
      ? 1 - pulse(0.55, 1)
      : cough
        ? pulse(0, 0.16) * (1 - pulse(0.84, 1))
        : drop || flick
          ? 1 - pulse(release + 0.1, release + 0.32)
          : 1;
  const down = taking
    ? pulse(0.54, 0.98)
    : put
      ? 1 - pulse(0, 0.46)
      : cough
        ? pulse(0.19, 0.33) * (1 - pulse(0.69, 0.81))
        : 1;
  const close = taking
    ? pulse(0.33, 0.48)
    : put
      ? 1 - pulse(0.51, 0.68)
      : cough
        ? pulse(0.11, 0.18) * (1 - pulse(0.825, 0.9))
        : drop || flick
          ? 1 - pulse(release - 0.052, release + 0.01)
          : 1;
  const base = root.getWorldQuaternion(new Quaternion()),
    head = base
      .clone()
      .invert()
      .multiply(j.head.getWorldQuaternion(new Quaternion()));
  const orientation = head
    .clone()
    .slerp(new Quaternion(), down)
    .multiply(
      new Quaternion().setFromAxisAngle(
        filter.clone().normalize(),
        -1.06 * (1 - down),
      ),
    )
    .multiply(frame);
  const pt = lipPos.clone().add(filter.clone().applyQuaternion(head));
  const hang = cough ? 0 : smooth((down - 0.45) / 0.55) * (1 - lift);
  const low = V(1.03, 2.98, 0.36);
  orientation.slerp(
    new Quaternion().setFromEuler(new Euler(0.34, -1.92, 0.34, "YXZ")),
    hang,
  );
  if (flick) low.lerp(V(0.79, 4.96, 1.33), lift);
  if (drop) low.lerp(V(0.62, 3.91, 1.2), lift);
  if (cough) low.set(1.22, 4.53, 1.22);
  pt.lerp(low, down);
  pt.z += 0.39 * Math.sin(Math.PI * down);
  const wrist = j.wrist1,
    el = j.elbow1,
    sh = j.shoulder1;
  const from = root.worldToLocal(world(wrist)),
    to = pt.sub(pinch.clone().applyQuaternion(orientation));
  const old = wrist.getWorldQuaternion(new Quaternion());
  const goal = from.lerp(to, blend);
  if (hang) goal.lerp(V(1.12, 3.285, 0.185), hang);
  goal.z += 0.36 * Math.sin(Math.PI * blend);
  solve(
    sh,
    el,
    root.localToWorld(goal),
    V(0.39, -1, 0.19 - 0.84 * down),
    0.89,
    0.865,
  );
  wrist.quaternion.copy(
    el
      .getWorldQuaternion(new Quaternion())
      .invert()
      .multiply(old.slerp(base.multiply(orientation), blend)),
  );
  for (let i = 0; i < 4; i++) {
    const digit = j["digit1_" + i];
    digit.rotation.x +=
      ((i === 0 || i === 2 ? -0.38 - 0.53 * close : -1.63) - digit.rotation.x) *
      blend;
    digit.rotation.z +=
      ((i === 2 ? 0.15 * close : 0) - digit.rotation.z) * blend;
  }
  j.thumb1.rotation.set(
    -0.18 * blend,
    0,
    0.62 * (1 - blend) + blend * (0.5 - 0.65 * close),
  );
  if (j.cigarette.parent === grip) {
    const cig = j.cigarette;
    cig.quaternion.copy(frame).invert();
    cig.position
      .copy(pinch)
      .sub(grip.position.clone().multiplyScalar(1.185))
      .sub(filter.clone().applyQuaternion(cig.quaternion));
  }
}
export function toss(root, j, drop, u, flight) {
  const cig = j.cigarette;
  if (!flight) {
    root.attach(cig);
    flight = { start: cig.position.clone(), q: cig.quaternion.clone() };
  }
  const v = Math.min(
    1,
    Math.max(0, drop ? (u - 0.19) / 0.23 : (u - 0.46) / 0.51),
  );
  const end = drop ? V(0.22, 0.04, 1.02) : V(3.1, 0.04, 6.6);
  cig.position.copy(flight.start).lerp(end, v);
  cig.position.y += (flight.start.y + (drop ? 0 : 4.7)) * v * (1 - v);
  cig.quaternion.copy(flight.q).slerp(floorRotation, smooth(v));
  return flight;
}
