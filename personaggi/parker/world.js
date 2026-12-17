import { palette } from "./materials.js";
import { cue } from "./cues.js";
import * as T from "three";
import { V, world, smooth, solve } from "./rig.js";
const pi = Math.PI,
  ramp = (u, a, b) => smooth((u - a) / (b - a)),
  wave = (u, a, b, c, d) => ramp(u, a, b) * (1 - ramp(u, c, d));
const storageKey = "TGB.parker.inventory.1";
export function inventory() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (
      data &&
      Number.isInteger(data.total) &&
      data.total >= 0 &&
      data.total <= 10 &&
      Array.isArray(data.items)
    )
      return data;
  } catch {}
  return { total: 10, lit: true, items: [] };
}
export function laboratory({
  scene,
  box,
  actor,
  targets,
  objects,
  block,
  boxes,
  hinge,
  knob,
  door,
  save,
  items,
  notify,
}) {
  const green = 0x307b72,
    ink = 0x203b40,
    red = 0xc63b2c,
    cream = 0xffebc6,
    gold = 0xf5b246;
  const stations = {};
  const group = (x, y, z, parent = scene) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  function place(id, g, approach, yaw, seconds, perform, view = 1.04) {
    const t =
      (stations[id] =
      targets[id] =
        { id, kind: "station", approach, yaw, seconds, perform, view });
    g.userData.target = t;
    return t;
  }
  function solid(g, c, geo, x, y, z) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    g.add(m);
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
  }
  function round(g, c, x, y, z, r, h) {
    return solid(g, c, new T.CylinderGeometry(r, r, h, 12), x, y, z);
  }
  function hand(ctx, s, pos, f, curl = 0.65) {
    ctx.reach(s, ctx.local(pos), f);
    for (let i = 0; i < 4; i++)
      ctx.j["digit" + s + "_" + i].rotation.x -= curl * f * (0.85 + 0.08 * i);
    ctx.j["thumb" + s].rotation.z -= s * f * 0.3;
  }
  function stride(j, f) {
    for (const s of [-1, 1]) {
      j["hip" + s].rotation.x += s * 0.19 * f;
      j["knee" + s].rotation.x += 0.22 * Math.abs(f);
    }
  }
  // A shoe plants, lifts for inspection and wipes three times.
  const mess = group(0.56, 0, 2.24);
  for (const [x, y, z, r, h] of [
    [0, 0.032, 0, 0.135, 0.064],
    [0.016, 0.082, 0, 0.091, 0.052],
    [-0.004, 0.126, 0.012, 0.05, 0.04],
  ])
    round(mess, 0x714029, x, y, z, r, h);
  const print = group(0.56, 0.006, 2.24);
  print.visible = false;
  print.userData.ignore = true;
  // Raised edges and a recessed tread in the flattened material.
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const lump = round(
        print,
        0x714029,
        side * (0.077 + 0.013 * Math.sin(i * 3)),
        0.013,
        -0.118 + i * 0.045,
        0.051,
        0.035 + 0.01 * Math.sin(i * 2),
      );
      lump.scale.x = 0.84;
    }
  for (let i = 0; i < 8; i++)
    for (const side of [-1, 1]) {
      const rib = box(
        0x482519,
        0.026 * side,
        0.006,
        -0.119 + i * 0.033,
        0.059,
        0.009,
        0.014,
        print,
      );
      rib.rotation.y = side * 0.38;
    }
  const tracks = [];
  for (let i = 0; i < 3; i++) {
    const m = box(
      0x976541,
      1.17 + i * 0.026,
      0.005 + i * 0.0005,
      2.26,
      0.019,
      0.004,
      0.37 - i * 0.038,
    );
    m.visible = false;
    m.userData.ignore = true;
    tracks.push(m);
  }
  const wipe = place(
    "wipe",
    mess,
    V(0.475, 0, 2.11),
    0,
    5.25,
    ({ u, j, w, root, a }) => {
      if (!a.hit) {
        a.hit = true;
        mess.scale.y = 0.068;
        print.visible = true;
        notify("Ma proprio con le scarpe nuove?", 2300);
      }
      const inspect = wave(u, 0.045, 0.155, 0.235, 0.32),
        rub = wave(u, 0.485, 0.54, 0.935, 0.995);
      const right = ramp(u, 0.245, 0.37),
        left = ramp(u, 0.365, 0.485);
      root.position.x = 0.475 + 0.27 * (right + left);
      j.head.rotation.x += 0.85 * w;
      j.body.rotation.x += 0.24 * w;
      j.body.rotation.z += 0.13 * w;
      const t = Math.min(1, Math.max(0, (u - 0.51) / 0.428)),
        slide = Math.sin(6 * pi * t);
      for (const side of [1, -1]) {
        const hip = j["hip" + side],
          k = j["knee" + side],
          foot = j["ankle" + side];
        const ankle = V(0.34 * side + side * 0.79 * (right - left), 0.41, 0);
        if (side === 1) {
          ankle.x += 0.24 * inspect + 0.38 * rub;
          ankle.y +=
            0.67 * inspect +
            0.44 * Math.sin(pi * right) +
            rub * 0.18 * Math.max(0, -Math.cos(6 * pi * t));
          ankle.z = 0.39 * inspect + rub * (0.19 + 0.83 * slide);
        } else ankle.y += 0.39 * Math.sin(pi * left);
        solve(
          hip,
          k,
          root.localToWorld(ankle),
          V(0.2 * side, 0, 1),
          1.62,
          1.56,
        );
        foot.quaternion
          .copy(k.quaternion)
          .invert()
          .multiply(hip.quaternion.clone().invert());
        if (side === 1) foot.rotation.x += 0.68 * inspect;
      }
      tracks.forEach((m, i) => {
        if (t > i / 3) {
          m.visible = true;
          m.scale.z = ramp(t, i / 3, i / 3 + 0.12);
        }
      });
    },
    0.78,
  );
  // Locations are explicit targets. No global, freely callable toilet gesture.
  for (const desert of [true, false]) {
    const x = desert ? -4.6 : -4.8,
      z = desert ? 3.5 : -2.32,
      g = group(x, 0, z);
    let button, basin;
    const birds = group(0, 0, 0, g);
    birds.visible = false;
    if (desert) {
      for (let i = 0; i < 2; i++) {
        const bird = group(0, 0, 0, birds);
        for (const side of [-1, 1]) {
          const wing = box(
            0x32242b,
            side * 0.206,
            0,
            0,
            0.444,
            0.048,
            0.118,
            bird,
          );
          wing.rotation.z = 0.21 * side;
          box(
            0x32242b,
            side * 0.518,
            0.038,
            0.035,
            0.231,
            0.04,
            0.083,
            bird,
          ).rotation.y = -0.32 * side;
        }
        box(0x32242b, 0, 0, 0, 0.09, 0.08, 0.33, bird);
      }
      box(0xe4b467, 0, 0.006, 0, 2.6, 0.012, 2.65, g);
      for (const s of [-1, 1]) {
        const h = s < 0 ? 0.95 : 0.63;
        round(g, green, 0.83 * s, h / 2, -0.55, 0.085, h);
        box(green, 0.83 * s + 0.11, 0.39, -0.55, 0.27, 0.11, 0.115, g);
        round(g, green, 0.83 * s + 0.23, 0.49, -0.55, 0.06, 0.24);
        block(x + 0.83 * s, z - 0.55, 0.17, 0.17);
      }
    } else {
      box(0xaccac3, 0, 1, -0.38, 1.6, 2, 0.1, g);
      block(x, z - 0.38, 1.6, 0.1);
      for (let i = 0; i < 7; i++)
        box(cream, 0, 0.18 + i * 0.28, -0.32, 1.59, 0.01, 0.01, g);
      box(cream, 0, 0.68, -0.22, 0.47, 0.68, 0.23, g);
      round(g, cream, 0, 0.43, -0.11, 0.27, 0.15);
      basin = round(g, 0x79a9a7, 0, 0.51, -0.11, 0.205, 0.012);
      button = box(gold, -0.15, 1.08, -0.075, 0.135, 0.09, 0.12, g);
      box(ink, -0.15, 1.08, -0.205, 0.18, 0.13, 0.17, g);
    }
    const water = group(0, 0, 0, g);
    for (let i = 0; i < 19; i++) {
      const p = i / 18;
      round(
        water,
        0xffcb55,
        0,
        0.81 - (desert ? 0.79 : 0.3) * p * p,
        0.46 - (desert ? 0.66 : 0.56) * p,
        0.006,
        0.052,
      ).rotation.x = Math.atan2(0.58, (desert ? 1.58 : 0.6) * p);
    }
    water.visible = false;
    const gag = place(
      desert ? "desert" : "wc",
      g,
      V(x, 0, z + (desert ? 0.63 : 0.53)),
      pi,
      17,
      (ctx) => {
        const { j, u, a } = ctx,
          sec = u * 17;
        const look = wave(sec, 5, 6.17, 7.53, 8.35),
          f = wave(sec, 0, 1, 16.3, 17);
        const flush = desert ? 0 : wave(sec, 8.44, 9.12, 9.49, 10.31);
        const stream = wave(sec, 10.91, 11.1, 16.02, 16.27);
        gag.sky = desert ? wave(sec, 1.35, 2.95, 4.23, 5.6) : 0;
        birds.visible = gag.sky > 0;
        birds.children.forEach((b, i) => {
          const t = sec * (0.54 - 0.1 * i) + pi * i;
          b.position.set(
            -5.4 + 2.25 * Math.cos(t),
            7.3 + i * 0.8 + 0.17 * Math.sin(t),
            -8.8 + 1.66 * Math.sin(t),
          );
          b.rotation.set(0.26, -t, 0.12 * Math.sin(t));
        });
        if (desert && sec > 2.9 && !a.call) {
          a.call = true;
          cue("eagle");
        }
        j.body.rotation.y -= 0.53 * look;
        j.head.rotation.y = -1.52 * look;
        j.head.rotation.x += 0.29 * f - 0.35 * look - 0.23 * stream;
        j.body.rotation.x += 0.29 * flush - 0.07 * stream;
        for (const side of [-1, 1]) {
          const dest = V(0.39 * side, 3.33, 0.68);
          if (side === 1 && button)
            dest.lerp(ctx.local(world(button)).add(V(0, 0, -0.31)), flush);
          ctx.reach(side, dest, f);
        }
        if (sec > 6 && !a.look) {
          notify("Se mi guardi, non ci riesco.", 2240);
          a.look = true;
        }
        if (button) {
          const press = wave(sec, 9.11, 9.28, 9.38, 9.56);
          button.position.z = -0.075 - 0.052 * press;
          if (sec > 9.2 && !a.flush) {
            a.flush = true;
            cue("flush");
          }
          basin.position.y =
            0.51 +
            wave(sec, 9.23, 9.58, 10.26, 11.6) *
              (0.028 + 0.008 * Math.sin(sec * 28));
        }
        water.visible = stream > 0;
        water.scale.x = stream * (1 + 0.1 * Math.sin(sec * 23));
        if (sec > 11.32 && !a.sigh) {
          a.sigh = true;
          cue("relief");
        }
      },
      0.58,
    );
  }
  // A counter and a wall share a braced pose.
  for (const wall of [false, true]) {
    const x = wall ? 4.94 : 0.53,
      z = wall ? 0.1 : -0.81;
    const g = group(x, 0, z);
    if (wall) {
      box(green, 0, 0.95, -0.47, 1.48, 1.9, 0.12, g);
      box(gold, 0, 1.86, -0.4, 1.5, 0.075, 0.05, g);
      block(x, z - 0.47, 1.48, 0.12);
    } else box(green, -0.28, 0.61, -0.48, 1.46, 0.11, 0.085, g);
    place(
      wall ? "wall" : "lean",
      g,
      V(x, 0, z),
      pi,
      4,
      (ctx) => {
        const f = wave(ctx.u, 0, 0.23, 0.79, 1);
        ctx.j.body.rotation.x += f * (wall ? 0.26 : 0.86);
        for (const s of [-1, 1])
          hand(
            ctx,
            s,
            V(x - s * 0.22, wall ? 1.31 : 0.737, wall ? z - 0.39 : z - 0.53),
            f,
            0.08,
          );
      },
      -1.08,
    );
  }
  // Reversible door. The actor follows the moving handle.
  const doorIndex = boxes.findIndex((b) => b[0] === 1.98);
  const swing = place(
    "door",
    hinge,
    V(2.5, 0, -3.01),
    pi,
    2.85,
    (ctx) => {
      const { u, a, root, j } = ctx;
      a.from ??= hinge.rotation.y;
      a.touch ??= world(knob).add(V(0, 0.026, 0.13));
      if (a.from) {
        a.origin ??= root.position.clone();
        const retreat = ramp(u, 0.305, 0.77);
        root.position.copy(a.origin).lerp(V(2.5, 0, -3.01), retreat);
        stride(j, -Math.sin(retreat * pi * 4));
      }
      const touch = wave(u, 0.025, 0.285, 0.32, 0.49);
      hand(ctx, 1, a.touch, touch, 0.025);
      j.wrist1.rotation.z += 0.12 * wave(u, 0.23, 0.31, 0.34, 0.44);
      hinge.rotation.y = T.MathUtils.lerp(
        a.from,
        a.from ? 0 : 1.04,
        ramp(u, 0.32, 0.89),
      );
      if (u >= 1) {
        swing.view = hinge.rotation.y ? 1.17 : -1.12;
        swing.approach
          .copy(world(knob))
          .setY(0)
          .add(V(0.18, 0, 0.43));
        boxes[doorIndex] = hinge.rotation.y
          ? [1.72, -3.95, 0.42, 0.67]
          : [1.98, -3.55, 0.755, 0.325];
      }
    },
    -1.12,
  );
  door.userData.target = knob.userData.target = swing;
  // Two-handed reversible trolley.
  const trolley = group(3.84, 0, 3.41);
  box(green, 0, 0.44, 0, 0.84, 0.64, 0.59, trolley);
  for (const s of [-1, 1]) {
    box(gold, s * 0.36, 0.57, 0.29, 0.05, 0.87, 0.05, trolley);
    for (const k of [-1, 1])
      round(trolley, ink, s * 0.31, 0.11, k * 0.18, 0.105, 0.065).rotation.z =
        pi / 2;
  }
  round(trolley, ink, 0, 1, 0.29, 0.026, 0.84).rotation.z = pi / 2;
  // Curled distal segments wrap the round handle when the wrists reach it.
  const fists = [];
  for (const side of [-1, 1]) {
    const fist = group(-side * 0.21, 1, 0.29, trolley);
    fists.push(fist);
    fist.visible = false;
    const skin = palette.skin;
    function link(from, to, r) {
      const mid = from.clone().lerp(to, 0.5);
      const m = round(
        fist,
        skin,
        ...mid.toArray(),
        r,
        from.distanceTo(to) + 0.009,
      );
      m.quaternion.setFromUnitVectors(
        V(0, 1, 0),
        to.clone().sub(from).normalize(),
      );
    }
    for (let i = 0; i < 4; i++) {
      const x = side * (1.5 - i) * 0.024;
      const points = [
        V(x, 0.036, 0.027),
        V(x, 0.031, -0.025),
        V(x, -0.012, -0.039),
        V(x, -0.035, -0.007),
      ];
      for (let k = 1; k < 4; k++) link(points[k - 1], points[k], 0.0125);
    }
    link(V(side * 0.042, 0.026, 0.059), V(side * 0.059, 0.042, 0.016), 0.017);
    link(V(side * 0.059, 0.042, 0.016), V(side * 0.029, 0.055, -0.008), 0.016);
  }
  const ti = boxes.length;
  block(3.84, 3.41, 0.84, 0.59);
  const cart = place(
    "cart",
    trolley,
    V(3.84, 0, 4.14),
    pi,
    3.2,
    (ctx) => {
      const { u, a, root, j } = ctx;
      a.from ??= trolley.position.z;
      const f = ramp(u, 0.21, 0.78);
      trolley.position.z = T.MathUtils.lerp(
        a.from,
        a.from > 3 ? 2.54 : 3.41,
        f,
      );
      root.position.z = trolley.position.z + 0.73;
      stride(j, (a.from > 3 ? 1 : -1) * Math.sin(f * 4 * pi));
      const amount = wave(u, 0, 0.2, 0.79, 1);
      for (const s of [-1, 1]) {
        const wrist = j["wrist" + s],
          elbow = j["elbow" + s],
          sh = j["shoulder" + s];
        const before = sh.quaternion.clone(),
          fore = elbow.quaternion.clone();
        const target = V(3.84 - s * 0.21, 1.041, root.position.z - 0.356);
        solve(sh, elbow, target, V(s, -1, -0.38), 0.89, 0.865);
        sh.quaternion.copy(before.slerp(sh.quaternion, amount));
        elbow.quaternion.copy(fore.slerp(elbow.quaternion, amount));
        const palm = new T.Quaternion().setFromEuler(
          new T.Euler(pi / 2, 0, 0, "ZYX"),
        );
        wrist.quaternion.slerp(
          elbow.getWorldQuaternion(new T.Quaternion()).invert().multiply(palm),
          amount,
        );
        const closed = amount > 0.963;
        fists[s === 1 ? 1 : 0].visible = closed;
        for (let i = 0; i < 4; i++) {
          const finger = j["digit" + s + "_" + i];
          finger.visible = !closed;
          finger.rotation.x = -0.3 - 0.62 * amount;
        }
        j["thumb" + s].visible = !closed;
      }
      if (u >= 1) {
        cart.approach.copy(root.position);
        boxes[ti][1] = trolley.position.z;
      }
    },
    -1.16,
  );
  // Open bin with a recessed parcel.
  const bin = group(-4.24, 0, 0.49);
  for (const s of [-1, 1]) {
    box(cream, s * 0.32, 0.4, 0, 0.045, 0.8, 0.55, bin);
    box(cream, 0, 0.4, s * 0.25, 0.64, 0.8, 0.045, bin);
  }
  box(ink, 0, 0.56, 0, 0.61, 0.05, 0.48, bin);
  const parcel = box(red, 0, 0.65, 0.07, 0.12, 0.13, 0.12, bin);
  box(gold, 0, 0.02, 0, 0.125, 0.02, 0.125, parcel);
  block(-4.24, 0.49, 0.66, 0.55, 0.18);
  parcel.visible = !items.includes("bin");
  place(
    "bin",
    bin,
    V(-4.06, 0, 1.03),
    pi,
    3.2,
    (ctx) => {
      const { u, a, j, grip } = ctx,
        f = wave(u, 0, 0.28, 0.9, 1),
        dip = wave(u, 0.27, 0.47, 0.52, 0.71);
      j.body.rotation.x += 0.76 * f + 0.38 * dip;
      const pos = V(-4.24, 1.01 - 0.36 * dip, 0.56).lerp(
        world(actor.getAnchor("pocket")),
        ramp(u, 0.72, 0.9),
      );
      hand(ctx, 1, pos, f, 0.15 + 0.86 * wave(u, 0.42, 0.49, 0.81, 0.94));
      if (!a.grab && u >= 0.47) {
        a.grab = true;
        if (!parcel.visible) notify("È vuoto.", 1500);
        else {
          grip.attach(parcel);
          parcel.position.set(0, 0, 0);
        }
      }
      if (u >= 0.9 && parcel.visible) {
        parcel.visible = false;
        items.push("bin");
        save();
        notify("Pacchetto raccolto", 1400);
      }
    },
    1.08,
  );
  // Coin, spring button, delivery tray.
  const vending = group(4.44, 0, -2.62);
  block(4.44, -2.62, 1, 0.48, 0.18);
  box(ink, 0, 0.84, 0, 1, 1.68, 0.46, vending);
  box(red, 0, 1.51, 0.24, 0.92, 0.24, 0.035, vending);
  for (let i = -2; i <= 2; i++) {
    box(cream, 0.154 * i, 1.245, 0.24, 0.12, 0.19, 0.04, vending);
    box(red, 0.154 * i, 1.27, 0.267, 0.12, 0.057, 0.015, vending);
  }
  box(cream, 0, 0.94, 0.241, 0.91, 0.29, 0.03, vending);
  box(ink, -0.19, 0.96, 0.265, 0.123, 0.02, 0.025, vending);
  const button = round(vending, gold, 0.17, 0.96, 0.28, 0.072, 0.062);
  button.rotation.x = pi / 2;
  box(0x121e20, 0, 0.636, 0.24, 0.59, 0.19, 0.07, vending);
  const pack = box(cream, 0, 0.63, 0.3, 0.135, 0.17, 0.06, vending);
  box(red, 0, 0.035, 0, 0.14, 0.065, 0.063, pack);
  const coin = round(scene, gold, 0, 0, 0, 0.045, 0.013);
  coin.visible = pack.visible = false;
  place(
    "vending",
    vending,
    V(4.48, 0, -1.92),
    pi,
    4.7,
    (ctx) => {
      const { u, j, grip, a } = ctx;
      const press = wave(u, 0.37, 0.52, 0.56, 0.67);
      j.body.rotation.x += 0.7 * wave(u, 0.6, 0.75, 0.86, 1);
      button.position.z = 0.29 - 0.034 * press;
      const target = V(4.25, 0.96, -2.31)
        .lerp(V(4.61, 0.96, -2.28), ramp(u, 0.32, 0.49))
        .lerp(V(4.44, 0.63, -2.3), ramp(u, 0.58, 0.76))
        .lerp(world(actor.getAnchor("pocket")), ramp(u, 0.78, 0.9));
      hand(ctx, 1, target, wave(u, 0, 0.29, 0.9, 1), 0.83);
      j.digit1_0.rotation.x *= 1 - press;
      coin.visible = u > 0.08 && u < 0.31;
      coin.position
        .copy(world(grip))
        .lerp(V(4.25, 0.96, -2.36), ramp(u, 0.25, 0.31));
      if (u >= 0.56 && !a.dispense) {
        a.dispense = true;
        vending.add(pack);
        pack.scale.setScalar(1);
        pack.rotation.set(0, 0, 0);
        pack.visible = true;
        pack.position.set(0, 0.63, 0.3);
      }
      if (u >= 0.76 && !a.taken) {
        a.taken = true;
        grip.attach(pack);
        pack.position.set(0, 0, 0);
      }
      if (u >= 0.9 && !a.done) {
        a.done = true;
        pack.visible = false;
        const missing = 10 - actor.getState().remaining;
        if (missing > 0) actor.restock(missing);
        save();
        notify("Scorta completa · 10 sigarette", 1800);
      }
    },
    -0.89,
  );
  // Open-top car, local +Z is forward.
  const car = group(-2.87, 0, -3.61);
  block(-2.87, -3.61, 1.68, 2.64, 0.18);
  const paint = 0xba382b;
  box(ink, 0, 0.24, 0, 1.66, 0.14, 2.62, car);
  for (const s of [-1, 1]) {
    box(paint, 0, 0.48, s * 0.98, 1.69, 0.49, 0.79, car);
    box(cream, 0, 0.29, s * 1.39, 1.74, 0.095, 0.07, car);
    box(cream, s * 0.58, 0.56, 1.385, 0.27, 0.15, 0.035, car);
    box(ink, s * 0.37, 0.39, -0.21, 0.57, 0.15, 0.55, car);
    box(ink, s * 0.37, 0.74, -0.49, 0.57, 0.79, 0.13, car);
    box(cream, s * 0.37, 1.16, -0.49, 0.33, 0.18, 0.13, car);
    for (const k of [-1, 1]) {
      round(
        car,
        0x231e26,
        s * 0.822,
        0.252,
        k * 0.935,
        0.247,
        0.16,
      ).rotation.z = pi / 2;
      round(car, cream, s * 0.913, 0.252, k * 0.935, 0.13, 0.04).rotation.z =
        pi / 2;
    }
    box(cream, s * 0.772, 1.1, 0.572, 0.05, 0.83, 0.055, car).rotation.x =
      -0.19;
  }
  box(cream, 0, 1.5, 0.493, 1.59, 0.05, 0.06, car);
  box(paint, -0.79, 0.511, 0, 0.11, 0.44, 1.19, car);
  const wheel = solid(
    car,
    ink,
    new T.TorusGeometry(0.178, 0.024, 6, 20),
    0.37,
    0.91,
    0.233,
  );
  wheel.rotation.x = -0.34;
  box(ink, 0.37, 0.91, 0.23, 0.336, 0.035, 0.038, car);
  const panel = group(0.79, 0.52, 0.58, car);
  box(paint, 0, 0, -0.58, 0.108, 0.438, 1.15, panel);
  box(cream, 0, 0.222, -0.58, 0.122, 0.034, 1.14, panel);
  const handle = box(gold, 0.07, 0.126, -0.934, 0.054, 0.047, 0.18, panel);
  const inside = box(ink, -0.094, 0.135, -0.63, 0.085, 0.064, 0.3, panel);
  const parking = V(-1.65, 0, -4.18);
  const drive = place(
    "car",
    car,
    parking,
    0,
    4.4,
    (ctx) => {
      const { j, root, n } = ctx;
      const t = n === "stand" ? 1 - ctx.u : n === "car" ? ctx.u : 1;
      const doorGrip =
        wave(t, 0.005, 0.12, 0.27, 0.36) + wave(t, 0.57, 0.67, 0.83, 0.94);
      const outside = t < 0.46;
      j.body.rotation.x += outside ? 0.52 * doorGrip : 0;
      j.body.rotation.z -= outside ? 0 : 0.24 * doorGrip;
      hand(ctx, 1, world(outside ? handle : inside), doorGrip, 0.93);
      const steering = ramp(t, 0.83, 0.979);
      for (const s of [-1, 1])
        if (n !== "glasses" || s === -1)
          hand(
            ctx,
            s,
            wheel.localToWorld(V(0.171 * s, 0.04, 0)),
            steering,
            1.12,
          );
      j.body.rotation.x += 0.32 * wave(t, 0.27, 0.42, 0.54, 0.67);
      if (t > 0.3 && t < 0.465) stride(j, Math.sin(((t - 0.3) * pi) / 0.32));
    },
    1.94,
  );
  drive.driving = true;
  drive.depth = 0.414;
  drive.seat = V(-2.5, 0.46, -3.82);
  const tires = car.children.filter(
    (m) => m.geometry?.type === "CylinderGeometry",
  );
  const undercarriage = group(0, 0, 0);
  for (const m of tires) undercarriage.attach(m);
  drive.prepare = ({ root, n, u, a, j }) => {
    const exit = n === "stand",
      t = exit ? 1 - u : n === "car" ? u : 1,
      seated = t >= 0.465;
    drive.cut = (exit || n === "car") && seated;
    drive.inside = seated;
    panel.rotation.y = -0.89 * wave(t, 0.13, 0.32, 0.65, 0.85);
    if (seated) {
      root.position.set(-2.5, 0, -3.406);
      root.rotation.y = 0;
    } else {
      const pull = ramp(t, 0.13, 0.32),
        step = ramp(t, 0.32, 0.52);
      root.position
        .copy(parking)
        .add(V(0.205 * pull, 0, -0.17 * pull))
        .lerp(V(-2.23, 0, -3.96), step);
      root.rotation.y =
        -0.99 * wave(t, 0.01, 0.126, 0.18, 0.32) +
        1.18 * wave(t, 0.33, 0.51, 0.53, 0.646);
    }
    if (n === "car" || exit) {
      if (u > 0.13 && !a.opened) {
        a.opened = true;
        cue("latch");
      }
      if (u > 0.838 && !a.closed) {
        a.closed = true;
        cue("shut");
      }
    }
    const age = Math.max(0, (u - (exit ? 0.535 : 0.465)) * 4.4);
    const settle = 1 - Math.exp(-5.4 * age) * Math.cos(age * 14);
    car.position.y = -0.033 * (n === "car" ? settle : exit ? 1 - settle : 1);
    root.position.y = seated ? car.position.y : 0;
    return +seated;
  };
  return { stations, wipe };
}
