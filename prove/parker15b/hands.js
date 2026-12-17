import { Quaternion, Euler } from "three";
import { solve, V, smooth } from "./rig.js";

// The hand points along -Y. Local +Z is the side the fingers curl towards.
const turn = (x, y, z) =>
  new Quaternion().setFromEuler(new Euler(x, y, z, "ZYX"));
function curl(j, s, value) {
  for (let i = 0; i < 4; i++) {
    const digit = j["digit" + s + "_" + i];
    digit.rotation.x = -value * (0.84 + 0.07 * i);
    digit.rotation.z = -s * (i - 1.5) * 0.032;
  }
  j["thumb" + s].rotation.z = s * 0.32;
}
export function runArms(j, s, phase, gain) {
  const sh = j["shoulder" + s],
    el = j["elbow" + s],
    hand = j["wrist" + s];
  const swing = s * Math.cos(phase + 0.09 * s);
  // Shoulder swings opposite the ipsilateral leg. Elbow hinges in one plane.
  sh.quaternion.slerp(
    turn(0.32 + 0.56 * swing, 0, s * (0.18 + 0.035 * swing)),
    gain,
  );
  el.quaternion.slerp(turn(-1.19 + 0.085 * swing, 0, 0), gain);
  hand.quaternion.slerp(turn(-0.06, -s * 1.35, 0), gain);
  for (let i = 0; i < 4; i++) {
    const digit = j["digit" + s + "_" + i];
    digit.rotation.x += (-1.1 - digit.rotation.x) * gain;
  }
}

// Route the wrist around the garment before turning the palm inwards.
export function garment(j, n, u, w) {
  for (const s of [-1, 1]) {
    const hand = j["wrist" + s],
      sh = j["shoulder" + s],
      el = j["elbow" + s];
    hand.visible = true;
    for (const child of hand.children)
      if (
        child.isMesh ||
        child.name.startsWith("digit") ||
        child.name.startsWith("thumb")
      )
        child.visible = true;
    if (n === "watch") {
      const offset = s < 0 ? V(-0.44, 0.63, 0.94) : V(0.19, 1.01, 1.09);
      const p = V(s * 1.05, -0.525, 0.175)
        .lerp(V(1.09 * s, 0.27, 1.04), smooth(w * 1.8))
        .lerp(offset, smooth((w - 0.32) / 0.68));
      solve(
        sh,
        el,
        j.body.localToWorld(p),
        V(0.92 * s, -0.94, -0.4),
        0.89,
        0.865,
      );
      const orient = turn(-0.15, -s * 1.35, 0.08 * s).slerp(
        s < 0 ? turn(0.04, -2.18, 1.62) : turn(-0.05, -2.61, -1.08),
        w,
      );
      hand.quaternion
        .copy(sh.quaternion)
        .multiply(el.quaternion)
        .invert()
        .multiply(orient);
      curl(j, s, s < 0 ? 0.71 : 0.82);
      if (s > 0) j.digit1_0.rotation.x = -0.14;
      continue;
    }
    if (
      n !== "pocket" &&
      (s < 0 || !["scratch", "back", "adjust", "collar"].includes(n))
    )
      continue;
    const behind = n === "scratch" || n === "back",
      pocket = n === "pocket",
      collar = n === "collar";
    const progress = pocket
      ? Math.min(u / 0.26, (1 - u) / 0.16)
      : Math.min(u / 0.43, (1 - u) / 0.37);
    const lift = smooth(progress / 0.55),
      inward = smooth((progress - 0.45) / 0.55);
    const depth = pocket ? smooth((progress - 0.66) / 0.34) : 0;
    const p = V(1.05 * s, -0.525, 0.175);
    const outward = V(
      1.18 * s,
      collar ? 0.64 : pocket ? 0.27 : -0.04,
      behind ? -0.7 : 0.76,
    );
    const goal = behind
      ? V(
          0.65,
          -0.3 + (n === "scratch" ? 0.103 * Math.sin(32 * u) * w : 0),
          -0.714,
        )
      : collar
        ? V(0.59 + 0.055 * Math.sin(24 * u) * w, 1.04, 0.777)
        : pocket
          ? V(
              (0.66 - 0.08 * depth) * s,
              0.25 - depth * 0.49,
              0.47 - 0.19 * depth,
            )
          : V(0.49, 0.025 + 0.082 * Math.sin(23 * u) * w, 0.711);
    p.lerp(outward, lift).lerp(goal, inward);
    solve(
      sh,
      el,
      j.body.localToWorld(p),
      V(0.96 * s, -0.68, behind ? 0.29 : -0.6),
      0.89,
      0.865,
    );
    const start = turn(-0.15, -s * 1.35, 0.08 * s);
    const target = behind
      ? turn(0, 0.04, -1.24)
      : collar
        ? turn(Math.PI, 0, 0.61)
        : pocket
          ? turn(0.12, -s * 2.15, -s * 0.2)
          : turn(Math.PI, 0, 2.38);
    const orient = start.slerp(target, inward);
    hand.quaternion
      .copy(sh.quaternion)
      .multiply(el.quaternion)
      .invert()
      .multiply(orient);
    curl(j, s, 0.18 + (collar ? 0.65 : 0.16) * inward);
    if (pocket) {
      for (const child of hand.children) {
        if (child.name.startsWith("digit") || child.name.startsWith("thumb"))
          child.visible = depth < 0.42;
        if (child.isMesh) child.visible = depth < 0.65;
      }
    }
  }
}

// Roll about the long axis so the grip stays at the same point.
// Transfer the twist to the forearm instead of hinging at the wrist.
export function palmsDown(j, tired, smoking, occupied) {
  for (const side of [-1, 1]) {
    const weight = side === 1 && occupied ? smoking : tired;
    if (!weight) continue;
    const arm = j["elbow" + side],
      hand = j["wrist" + side];
    const angle = side * (side === 1 && occupied ? 2.68 : 2.74) * weight;
    const result = arm.quaternion
      .clone()
      .multiply(hand.quaternion)
      .multiply(turn(0, angle, 0));
    arm.rotateY(angle * 0.8);
    hand.quaternion.copy(arm.quaternion).invert().multiply(result);
  }
}
