import { clearSleeves } from "./sleeves.js";
import { createParker as createActor } from "./actor.js";
import { pose } from "./poses.js";
import { legs } from "./rig.js";
// Legacy owns root travel and applies overrides after walker().
export function createParker(options) {
  const actor = createActor(options),
    j = actor.joints,
    sides = [-1, 1];
  return {
    root: actor.root,
    pelvis: j.pelvis,
    spine: j.body,
    head: j.head,
    cig: j.cigarette,
    lids: sides.map((s) => j["eye" + s]),
    arms: sides.map((s) => ({ s, sh: j["shoulder" + s], el: j["elbow" + s] })),
    legs: sides.map((s) => ({
      s,
      hip: j["hip" + s],
      knee: j["knee" + s],
      foot: j["ankle" + s],
    })),
    actor,
  };
}
export function createWalker(p) {
  let phase = 0,
    t = 0,
    g = 0;
  return (dt, dist) => {
    t += dt;
    const run = +(Math.abs(dist) > dt * 1.6);
    g +=
      (Math.min(1, Math.abs(dist) / Math.max(0.0001, dt)) - g) *
      (1 - Math.exp(-12 * dt));
    phase += (Math.PI * Math.abs(dist)) / (0.515 + 0.17 * run);
    const j = p.actor.joints;
    pose(j, t, 1, 0, g);
    legs(p.root, j, 0, 0, phase, g, run, 0.44);
    for (const { s, sh } of p.arms)
      sh.rotation.x += s * 0.56 * Math.cos(phase) * g;
    clearSleeves(j);
  };
}
