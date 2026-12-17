import { Quaternion } from "three";
import { V } from "./rig.js";
// Work in the jacket frame. Swing the elbow out first, then recover the
// intended wrist direction without scaling either bone.
export function clearSleeves(j) {
  for (const s of [-1, 1]) {
    const shoulder = j["shoulder" + s],
      elbow = j["elbow" + s],
      wrist = j["wrist" + s];
    const start = shoulder.position;
    const upper = elbow.position.clone().applyQuaternion(shoulder.quaternion);
    const q = shoulder.quaternion.clone().multiply(elbow.quaternion);
    const lower = wrist.position.clone().applyQuaternion(q);
    const hand = q.clone().multiply(wrist.quaternion);
    const goal = start.clone().add(upper).add(lower);
    function swing(origin, dir, arm) {
      const length = dir.length();
      for (let pass = 0; pass < 6; pass++) {
        let shift = 0;
        for (let k = 1; k <= 10; k++) {
          const t = k / 10,
            y = origin.y + t * dir.y;
          if (y < -0.65 || y > 1.55) continue;
          const r = arm
            ? Math.min(0.255, 0.12 + 0.23 * t)
            : k <= 5
              ? 0.25
              : 0.16;
          const z = (origin.z + t * dir.z) / (0.425 + r);
          const min = (0.655 + r) * Math.sqrt(Math.max(0, 1 - z * z));
          shift = Math.max(shift, (min - s * (origin.x + t * dir.x)) / t);
        }
        if (shift < 0.00001) break;
        dir.x += s * shift;
        dir.setLength(length);
      }
      return dir;
    }
    const next = swing(start, upper.clone(), true);
    const pivot = start.clone().add(next);
    const fore = swing(pivot, goal.sub(pivot).setLength(lower.length()), false);
    const turn = (from, to) =>
      new Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
    shoulder.quaternion.premultiply(turn(upper, next));
    q.premultiply(turn(lower, fore));
    elbow.quaternion.copy(shoulder.quaternion).invert().multiply(q);
    wrist.quaternion.copy(q).invert().multiply(hand);
  }
}
