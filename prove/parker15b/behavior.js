import { runArms } from "./hands.js";
import { V, smooth } from "./rig.js";
export const duration = {
  cough: 2.55,
  pocket: 3.2,
  scratch: 2.2,
  adjust: 1.75,
  collar: 1.95,
  glance: 2.3,
  back: 1.75,
};
export function spontaneous(random, last) {
  const list = [
    "glance",
    "watch",
    "collar",
    "cough",
    "scratch",
    "adjust",
    "pocket",
    "glance",
    "collar",
    "cough",
  ].filter((n) => n !== last);
  return list[Math.floor(random() * list.length)];
}
export function body({ j, n, u, w, phase, sprint, tired, anger, double }) {
  const beat = Math.cos(phase),
    roll = Math.sin(phase);
  const bump = (center, width) => smooth(1 - Math.abs(u - center) / width);
  const hack =
    n === "cough"
      ? bump(0.413, 0.088) + (double ? 0.81 * bump(0.56, 0.084) : 0)
      : 0;
  j.body.rotation.y = 0.135 * beat * sprint;
  j.body.rotation.z += sprint * (0.125 * roll - 0.044);
  j.head.rotation.x +=
    -0.19 * sprint + 0.09 * Math.sin(2 * phase) * sprint - 0.34 * tired;
  j.head.rotation.z += 0.105 * beat * sprint;
  j.body.rotation.x += 0.045 * sprint + 0.42 * hack;
  j.head.rotation.x += 0.28 * hack;
  if (n === "back") {
    j.body.rotation.y += w * (0.44 + 0.12 * anger);
    j.head.rotation.y -= w * 0.19;
    j.head.rotation.z += 0.16 * w * anger;
  }
  if (n === "scratch" || n === "adjust") {
    j.body.rotation.z += (n === "scratch" ? -0.17 : 0.12) * w;
    j.head.rotation.y += w * (n === "scratch" ? -0.67 : 1.11 * Math.sin(7 * u));
    j.head.rotation.x += w * 0.18;
  }
  if (n === "glance") {
    j.head.rotation.y += w * (0.92 - 1.8 * smooth((u - 0.39) / 0.28));
    j.head.rotation.z -= 0.19 * w;
  }
  if (n === "collar") j.head.rotation.x -= 0.33 * w;
  if (n === "cough") j.head.rotation.y += 0.59 * bump(0.68, 0.115);
  return hack;
}
export function arms({
  j,
  at,
  n,
  w,
  u,
  sprint,
  phase,
  tired,
  reach,
  free,
  anger,
  hack,
}) {
  for (const s of [-1, 1]) {
    const eye = j["eye" + s],
      brow = j["brow" + s];
    eye.scale.y *= 1 - 0.88 * hack - (n === "back" ? 0.12 * w * anger : 0);
    brow.rotation.z +=
      s * (0.28 * hack + (n === "back" ? 0.18 * w * anger : 0));
    if (s === 1 && !free) continue;
    if (sprint) runArms(j, s, phase, sprint);
  }
  if (n === "back" && anger > 1) reach(-1, V(-1.37, 4.7, 0.76), w);
}
