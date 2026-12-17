import { smokingProps, lightUp, holdLighter } from "./lighting.js";
import { pinching, braceKnees, toss } from "./pinch.js";
import { garment } from "./hands.js";
import { clearSleeves } from "./sleeves.js";
import { duration, spontaneous, body, arms } from "./behavior.js";
import * as T from "three";
import { Parker } from "./parker.js";
import { pose } from "./poses.js";
import { V, world, legs, solve, smooth, clamp } from "./rig.js";
export function createParker({
  random = Math.random,
  auto = true,
  cigarettes = 10,
  litAtStart = true,
  emit = () => {},
  fatigue = 4,
  recovery = 2,
  motions = {},
  ...options
} = {}) {
  const { root, joints: j } = Parker(options),
    sides = [-1, 1];
  root.scale.setScalar(0.25);
  const cig = j.cigarette,
    lip = cig.position.clone();
  function anchor(parent, name, ...xyz) {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    g.position.set(...xyz);
    return g;
  }
  // A single, low-contrast stitch follows the fabric without a raised welt.
  for (const s of sides) {
    const seam = anchor(j.body, "welt" + s, s * 0.66, -0.335, 0.336);
    seam.rotation.set(0, 0.61 * s, 0.47 * s, "YXZ");
    const cloth = new T.Color(options.colors?.coat ?? 0xffdfba);
    const stitch = new T.Mesh(
      new T.PlaneGeometry(0.36, 0.017),
      new T.MeshStandardMaterial({
        color: cloth.multiplyScalar(0.77),
        side: T.DoubleSide,
      }),
    );
    seam.add(stitch);
  }
  const grip = anchor(j.wrist1, "grip", 0, -0.25, 0),
    left = anchor(j["wrist-1"], "left", 0, -0.25, 0),
    mouth = anchor(j.head, "lip", ...lip.toArray()),
    pocket = anchor(j.body, "pocket", 0.53, 0.08, 0.36);
  for (const g of [grip, left]) {
    const k = 1 / g.parent.scale.y;
    g.position.multiplyScalar(k);
    g.scale.setScalar(k);
  }
  const props = smokingProps(root),
    { pack, lighter, flame } = props;
  let reserve;
  const spots = [];
  function spot(parent, id, r, ...xyz) {
    const g = new T.Mesh(
      new T.SphereGeometry(r, 10, 8),
      new T.MeshBasicMaterial({ visible: false }),
    );
    parent.add(g);
    g.position.set(...xyz);
    g.userData.hot = id;
    spots.push(g);
    return g;
  }
  spot(j.head, "mouth", 0.195, 0.06, 0.2, 0.624);
  spot(cig, "cig", 0.153, 0.214, -0.06, 0.31);
  const pinchSpot = spot(grip, "hand", 0.315, 0, -0.1, 0.11);
  spot(j.pelvis, "back", 0.39, 0, -0.18, -0.277);
  spot(pocket, "pocket", 0.22, 0, 0, 0);
  j.glasses.userData.hot = "glasses";
  spot(j.glasses, "glasses", 0.34, 0, 0, 0);
  spot(j["elbow-1"], "watch", 0.18, 0, -0.68, 0);
  let winded;
  let idle, wait, last, anger, previous, afterRun;
  let dest,
    seat,
    act,
    t,
    phase,
    gait,
    run,
    speed,
    breath,
    effort,
    state,
    sit,
    flight,
    queued,
    held;
  const local = (p) => root.worldToLocal(p.clone()),
    at = (o) => local(world(o)),
    W = (p) => root.localToWorld(p.clone());
  function mount(o, p, v = V()) {
    p.add(o);
    o.position.copy(v);
    o.rotation.set(0, 0, 0);
  }
  let worn = false;
  function reset() {
    worn = false;
    if (act || held) event("reset");
    t = phase = gait = run = speed = breath = effort = sit = 0;
    dest = act = seat = flight = queued = null;
    held = false;
    idle = anger = 0;
    winded = false;
    previous = -100;
    last = null;
    afterRun = false;
    wait = 8 + random() * 6;
    const total = Math.max(0, Math.floor(cigarettes));
    reserve = Math.max(0, total - Number(litAtStart));
    state = total && litAtStart ? "mouth" : "absent";
    mount(cig, j.head, lip);
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    update(0);
  }
  function event(type, a = act) {
    emit({ type, id: a?.target?.id, action: a?.name, grip });
  }
  function moveTo(p, fast = false, target = null, continuation = false) {
    if (fast || target) idle = 0;
    if (act?.name === "pocket") {
      act.u = Math.max(act.u, 1 - Math.min(1, act.u / 0.26) * 0.16);
      act.duration = 1.65;
    } else if (act?.spontaneous && act.name !== "cough") act.duration = 0.21;
    if (act || breath > 0) {
      queued = () => moveTo(p, fast, target, continuation);
      return;
    }
    if (state === "hand" && (target || fast)) {
      if (dest) {
        event("cancel", dest);
        dest = null;
      }
      start("return", null, 0.72);
      queued = () => moveTo(p, fast, target, continuation);
      return;
    }
    if (dest) event("cancel", dest);
    if (!continuation) {
      winded = false;
      effort = 0;
    }
    dest = { p: p.clone(), fast, target, name: "move" };
    if (seat) start("stand", seat, seat.driving ? 4.4 : 1);
  }
  function interact(o) {
    if (o.kind === "sit") {
      const dir = V(Math.sin(o.yaw), 0, Math.cos(o.yaw));
      const offset = o.approach.clone().sub(o.seat).setY(0);
      const depth = dir.dot(offset);
      if (
        depth < 0.32 ||
        depth > 0.49 ||
        offset.addScaledVector(dir, -depth).length() > 0.015
      ) {
        event("cancel", { target: o, name: "sit" });
        return;
      }
      o = { ...o, depth };
    }
    moveTo(o.approach, false, o);
  }
  function start(name, target, duration = 1.5) {
    act = { name, target, duration, u: 0 };
    if (name === "back") {
      anger = t - previous < 9 ? Math.min(3, anger + 1) : 1;
      previous = t;
    }
    if (name === "cough") {
      act.smoking = state === "mouth";
      act.double = random() < 0.62;
    }
    idle = 0;
    event("start");
  }
  function playAction(n, o) {
    if (act?.name === "pocket") {
      act.u = Math.max(act.u, 1 - Math.min(1, act.u / 0.26) * 0.16);
      act.duration = 1.65;
      queued = n === "pocket" ? null : () => playAction(n, o);
      return true;
    }
    if (
      act ||
      breath > 0 ||
      dest ||
      (seat && n !== "stand" && n !== "back" && n !== "glasses")
    )
      return false;
    if (held) return false;
    if (
      state === "hand" &&
      [
        "adjust",
        "scratch",
        "collar",
        "pocket",
        "watch",
        "back",
        "glasses",
        "point",
        "thumb",
        "refuse",
        "surprise",
        "annoyed",
      ].includes(n)
    ) {
      start("return", null, 0.72);
      queued = () => playAction(n, o);
      return true;
    }
    if (["take", "return", "throw", "stamp", "prepare"].includes(n)) {
      if (
        {
          take: "mouth",
          return: "hand",
          throw: "hand",
          stamp: "hand",
          prepare: "absent",
        }[n] !== state ||
        held
      )
        return false;
      if (n === "prepare") {
        if (reserve === 0) {
          start("empty", null, 2.38);
          return true;
        }
        state = "preparing";
      }
    } else if (
      ![
        "back",
        "pocket",
        "watch",
        "glasses",
        "stand",
        "point",
        "thumb",
        "refuse",
        "surprise",
        "look",
        "annoyed",
        "bend",
        "squat",
      ].includes(n) &&
      !duration[n] &&
      !motions[n]
    )
      return false;
    start(
      n,
      n === "stand" ? seat : o,
      n === "stand" && seat?.driving
        ? 4.4
        : n === "stamp"
          ? 2.24
          : n === "prepare"
            ? 5.85
            : (duration[n] ?? 1.45),
    );
    return true;
  }
  function touch(id) {
    if (id === "hand") return playAction("throw");
    if (id === "cig" || id === "mouth")
      return playAction(
        state === "hand"
          ? id === "mouth"
            ? "return"
            : "throw"
          : state === "mouth"
            ? "take"
            : "prepare",
      );
    return playAction(id);
  }
  function update(dt) {
    t += dt;
    if (
      auto &&
      !act &&
      !breath &&
      !seat &&
      !held &&
      !queued &&
      state !== "hand"
    ) {
      if (!dest || (!dest.fast && !dest.target)) idle += dt;
      if (idle > wait) {
        const name = dest || afterRun ? "cough" : spontaneous(random, last);
        afterRun = false;
        last = name;
        wait = 13 + random() * 19;
        start(name, null, duration[name] ?? 1.7);
        act.spontaneous = true;
      }
    }
    const mix = 1 - Math.exp(-11 * dt),
      r = root.rotation;
    let walking = false,
      fast = false;
    if (breath > 0) breath = Math.max(0, breath - dt);
    else if (dest && (!act || act.name === "cough")) {
      const d = dest.p.clone().sub(root.position),
        dist = d.length(),
        o = dest.target;
      const yaw = dist > 0.008 ? Math.atan2(d.x, d.z) : (o?.yaw ?? r.y);
      const delta = Math.atan2(Math.sin(yaw - r.y), Math.cos(yaw - r.y));
      r.y += Math.sign(delta) * Math.min(Math.abs(delta), dt * 5);
      fast = dest.fast;
      walking = Math.abs(delta) < 0.47 && dist > 0.008;
      speed +=
        ((walking ? Math.min(fast ? 3.48 : 1.03, Math.sqrt(dist * 8)) : 0) -
          speed) *
        mix;
      if (walking) {
        const step = Math.min(dist, speed * dt);
        root.position.addScaledVector(d.normalize(), step);
        phase += (Math.PI * step) / (0.515 + 0.17 * run);
        if (fast && !winded && (effort += dt) >= fatigue) {
          winded = true;
          breath = recovery;
          speed = 0;
          afterRun = random() < 0.65;
          if (afterRun) wait = 0.75;
          effort = 0;
        }
      } else if (dist <= 0.008 && Math.abs(delta) < 0.025) {
        dest = null;
        speed = 0;
        if (o) {
          if (o.perform && !held) {
            start(o.id, o, o.seconds);
          } else if (o.kind === "sit" && o.seat.y >= 0.36 && o.seat.y <= 0.54) {
            seat = o;
            start("sit", o, 1);
          } else if (
            o.kind !== "sit" &&
            o.point &&
            state !== "hand" &&
            held === ["drop", "give"].includes(o.kind)
          )
            start(o.kind, o, 2.1);
          else event("cancel", { target: o, name: o.kind });
        } else event("end", { name: "move" });
      }
    }
    if (!fast) effort = Math.max(0, effort - dt * 0.3);
    gait += ((walking ? Math.min(1, speed) : 0) - gait) * mix;
    run += (+fast - run) * mix;
    const a = act,
      n = a?.name,
      o = a?.target,
      u = a ? clamp((a.u += dt / a.duration)) : 0;
    const pulse = (x, y) => smooth((u - x) / (y - x)),
      w = pulse(0, 0.44) * (1 - pulse(0.62, 1));
    if (n === "sit") sit = smooth(u);
    if (n === "stand") sit = 1 - smooth(u);
    const station = o?.perform ? o : seat?.perform ? seat : null;
    const context = { a, u, n, root, j, pulse, w, dt };
    if (station?.prepare) sit = station.prepare(context) ?? sit;
    const floorPick = n === "pickup" && o?.floorPick;
    const point = !station && o?.point && local(o.point),
      low = point && n !== "look" ? clamp((4.55 - point.y) / 4.05) : 0;
    const tired =
      breath > 0
        ? smooth((recovery - breath) / 0.38) * smooth(breath / 0.68)
        : 0;
    pose(j, t, 1, 1, 1);
    j["thumb-1"].rotation.x = 0;
    j.thumb1.rotation.x = 0;
    j.pelvis.position.z =
      -sit * (seat?.depth ?? 0.39) * 4 - (floorPick ? 0.05 : 0.52) * w * low;
    legs(
      root,
      j,
      sit,
      n === "squat" ? w : low * w * (floorPick ? 0.89 : 1) + 0.29 * tired,
      phase,
      gait,
      run,
      seat?.seat.y || 0.44,
      n === "stamp" ? u : 0,
    );
    if (floorPick) {
      const h = j.hip1,
        k = j.knee1,
        f = j.ankle1;
      solve(
        h,
        k,
        W(V(0.34 + 0.22 * w, 0.41 + 0.22 * w, -1.62 * w)),
        V(0.31, 0, 1),
        1.62,
        1.56,
      );
      f.quaternion
        .copy(k.quaternion)
        .invert()
        .multiply(h.quaternion.clone().invert());
      f.rotation.x += 0.29 * w;
    }
    j.body.rotation.x =
      0.06 +
      0.018 * Math.sin(t * 3) +
      0.21 * gait * run +
      tired * (0.86 + 0.085 * Math.sin(t * 12)) +
      w * (low * (floorPick ? 0.92 : 1.36) + (n === "bend" ? 0.82 : 0)) -
      0.12 * sit;
    if (floorPick) {
      j.body.rotation.z -= 0.59 * w;
      j.head.rotation.x += 0.26 * w;
    }
    j.head.rotation.y +=
      0.32 * Math.sin(0.82 * t) * (1 - gait) +
      w *
        (n === "back"
          ? 1.68
          : n === "refuse"
            ? 0.7 * Math.sin(16 * u)
            : n === "watch"
              ? -0.5
              : 0);
    j.head.rotation.x +=
      w *
      (n === "back"
        ? -0.32
        : n === "surprise"
          ? -0.55
          : n === "annoyed"
            ? 0.4
            : n === "watch"
              ? 0.52
              : low * 0.25);
    if (n === "back") {
      j.body.rotation.z += 0.24 * Math.sin(Math.PI * pulse(0, 0.32));
      j.pelvis.position.y += 0.21 * Math.sin(Math.PI * pulse(0, 0.32));
    }
    const params = {
      j,
      n,
      u,
      w,
      phase,
      sprint: gait * run,
      tired,
      anger,
      double: a?.double,
    };
    const hack = body(params);
    for (const s of sides) {
      j["eye" + s].scale.y =
        1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.56)), 290);
      j["shoulder" + s].rotation.x += s * 0.56 * Math.cos(phase) * gait;
    }
    function reach(s, p, f) {
      const h = j["shoulder" + s],
        e = j["elbow" + s],
        hand = j["wrist" + s];
      if (f <= 0.00001) return;
      const before = h.quaternion.clone(),
        fore = e.quaternion.clone();
      const end = at(s === 1 ? grip : left).lerp(p, f);
      solve(h, e, W(end), V(1.19 * s, -1.12, -0.31), 0.89, 1.115);
      const weight = smooth(f * 2);
      h.quaternion.copy(before.slerp(h.quaternion, weight));
      e.quaternion.copy(fore.slerp(e.quaternion, weight));
      hand.quaternion.slerp(new T.Quaternion(), f);
    }
    const lipPos = at(mouth),
      rest = V(0.99, 4.32, 0.92),
      bag = at(pocket);
    arms({ ...params, at, reach, free: !held && state !== "hand", hack });
    if (n === "cough") {
      if (a.smoking) {
        if (u >= 0.18 && !a.removed) {
          mount(cig, grip);
          a.removed = true;
          state = "hand";
        }
        if (u >= 0.825 && a.removed) {
          mount(cig, j.head, lip);
          state = "mouth";
        }
      }
      reach(
        -1,
        lipPos.clone().add(V(-0.2, -0.08, 0.16)),
        pulse(0.22, 0.365) * (1 - pulse(0.59, 0.71)),
      );
    }
    if (held && n !== "receive") reach(1, rest, 1);
    if (floorPick)
      reach(-1, j.pelvis.position.clone().add(V(-1.08, -0.37, 1.55)), w);
    if (point && n !== "look") {
      const goal = point.clone();
      if (n === "receive") goal.lerp(rest, pulse(0.51, 1));
      if (floorPick) {
        const lift = pulse(0.53, 0.87);
        goal.lerp(bag.clone().add(V(0.34, 0.06, 0.24)), lift);
        goal.x += 0.61 * Math.sin(Math.PI * lift);
        goal.z += 0.51 * Math.sin(Math.PI * lift);
      } else if (n === "pickup" && u > 0.53) goal.lerp(bag, pulse(0.53, 0.87));
      reach(
        1,
        goal,
        pulse(0, 0.43) *
          (n === "receive" ? 1 : 1 - pulse(n === "pickup" ? 0.88 : 0.65, 1)),
      );
      if (!a.contact && u >= 0.48) {
        a.contact = true;
        if (world(grip).distanceTo(o.point) < 0.045) {
          held = n === "receive";
          event(["drop", "give"].includes(n) ? "release" : "contact");
        } else {
          a.failed = true;
          event("cancel");
        }
      }
      if (n === "pickup" && !a.failed && !a.stored && u >= 0.87) {
        a.stored = true;
        event("store");
      }
    }
    const slide = n === "glasses" ? pulse(0.36, 0.68) : 0;
    const lens = worn ? 1 - slide : slide;
    j.glasses.position.set(
      0,
      1.108 - 0.532 * lens,
      0.447 + 0.166 * lens + 0.095 * Math.sin(Math.PI * lens),
    );
    j.glasses.rotation.x = -0.31 + 0.31 * lens;
    if (n === "glasses" && u >= 1) worn = !worn;
    const gestures = {
      glasses: at(j.glasses).add(V(0.28, 0, 0.03)),

      point: V(0.68, 5, 1.93),
      thumb: V(2.64, 5.17, 0),
      refuse: V(0.73, 5.5, 1),
      surprise: V(0.91, 5.72, 0.7),
      annoyed: lipPos,
    };
    if (gestures[n] && state !== "hand") reach(1, gestures[n], w);
    if (n === "look" && point) {
      j.head.rotation.y += w * Math.atan2(point.x, point.z);
      j.head.rotation.x +=
        w * Math.atan2(5.9 - point.y, Math.hypot(point.x, point.z));
    }

    if (!held && !tired && state === "mouth" && !n) {
      const puff = Math.pow(Math.max(0, Math.cos(t * 0.72 + Math.PI)), 14);
      reach(1, lipPos, puff * (1 - gait) * (1 - pulse(0, 0.27)));
      j.ember.scale.setScalar(1 + 0.16 * puff);
    } else j.ember.scale.setScalar(1);
    if (n === "take" || n === "return") {
      const take = n === "take";
      if (u >= 0.5 && !a.done) {
        a.done = true;
        state = take ? "hand" : "mouth";
        mount(cig, take ? grip : j.head, take ? V() : lip);
        event("contact");
      }
    }
    pack.visible = lighter.visible = flame.visible = false;
    if (n === "prepare" || n === "empty") {
      const drawn = a.drawn,
        lit = a.lit;
      lightUp({
        j,
        u,
        a,
        root,
        lip,
        at,
        mount,
        reach,
        props,
        empty: n === "empty",
      });
      if (a.drawn && !drawn) {
        reserve--;
        event("draw");
      }
      if (a.lit && !lit) event("light");
      if (n === "prepare" && u >= 1) state = "mouth";
    }
    cig.visible = state !== "absent" && (state !== "preparing" || u >= 0.095);
    j.ember.visible = j.smoke.visible =
      cig.visible && (state !== "preparing" || !!a.lit);
    j.smoke.scale.y =
      0.87 +
      0.18 * Math.sin(t * 4) +
      0.43 * Math.max(0, Math.cos(t * 0.72)) ** 12;
    motions[n]?.({ j, u, w, reach });
    garment(j, n === "back" && state === "hand" ? null : n, u, w);
    braceKnees(root, j, tired, held || state === "hand");
    pinching({ root, j, grip, n, u, a, state, pulse, lipPos });
    if (n === "pickup" || n === "receive" || n === "give" || held) {
      const curl =
        n === "pickup"
          ? pulse(0.4, 0.54) * (1 - pulse(0.83, 0.94))
          : n === "receive"
            ? pulse(0.4, 0.55)
            : n === "give"
              ? 1 - pulse(0.46, 0.59)
              : 1;
      for (let i = 0; i < 4; i++)
        j["digit1_" + i].rotation.x -= curl * (0.74 + 0.11 * i);
      j.thumb1.rotation.z -= 0.44 * curl;
    }
    station?.perform({ ...context, reach, local, grip, at });
    // Keep flexion on the palmar side, including blends between gestures.
    for (const side of sides)
      for (let i = 0; i < 4; i++) {
        const finger = j["digit" + side + "_" + i];
        finger.rotation.x = T.MathUtils.clamp(finger.rotation.x, -1.62, -0.045);
      }
    if (seat && !station && (n === "sit" || n === "stand" || !n)) {
      const raised =
        n === "sit" ? pulse(0, 0.39) : n === "stand" ? 1 - pulse(0.57, 1) : 1;
      for (const s of sides) {
        const target = j.pelvis.position
          .clone()
          .add(
            V(s * (0.55 + 0.45 * (1 - sit)), 0.042 + 0.698 * (1 - sit), 1.29),
          );
        reach(s, target, raised);
      }
    }
    clearSleeves(j);
    if (seat && !station && (n === "sit" || n === "stand" || !n)) {
      for (const s of sides) {
        const wrist = j["wrist" + s];
        const rot = wrist.parent
          .getWorldQuaternion(new T.Quaternion())
          .invert()
          .multiply(root.getWorldQuaternion(new T.Quaternion()))
          .multiply(
            new T.Quaternion().setFromEuler(new T.Euler(-1.61, s * Math.PI, 0)),
          );
        wrist.quaternion.slerp(rot, sit);
      }
    }
    if (lighter.visible) holdLighter(root, j, lighter);
    pinchSpot.visible = state === "hand" && !act;
    if (n === "stamp" || n === "throw") {
      const drop = n === "stamp";
      if (drop) j.head.rotation.x += 0.52 * w;
      if (u >= (drop ? 0.19 : 0.46)) {
        const first = !flight;
        flight = toss(root, j, drop, u, flight);
        if (first) {
          state = "thrown";
          event("release");
        }
        if (drop && u >= 0.655) {
          j.smoke.visible = j.ember.visible = false;
          if (!a.out) {
            event("extinguish");
            a.out = true;
          }
        }
        if (u >= 1) {
          event("land");
          flight = null;
          state = "absent";
          cig.visible = false;
        }
      }
    }
    j.smoke.quaternion
      .copy(cig.getWorldQuaternion(new T.Quaternion()))
      .invert();

    if (a && u >= 1) {
      if (station?.driving && n !== "stand") seat = station;
      if (n === "stand") seat = null;
      if (!a.failed) event("end");
      act = null;
    }
    if (!act && !breath && queued) {
      const fn = queued;
      queued = null;
      fn();
    }
  }
  reset();
  return {
    root,
    joints: j,
    moveTo,
    interact,
    playAction,
    touch,
    spots,
    update,
    reset,
    getAnchor: (k) => ({ grip, left, mouth, pocket })[k] || j[k],
    restock(count = 10) {
      if (!Number.isSafeInteger(count) || count <= 0) return false;
      reserve += count;
      return true;
    },
    getState: () => ({
      worn,
      reserve,
      remaining:
        reserve +
        Number(
          state === "mouth" ||
            state === "hand" ||
            (state === "preparing" && act?.drawn),
        ),
      state,
      anger,
      action: act?.name,
      seat: seat?.id,
      gait,
      run,
      breath,
      held,
      moving: !!dest || !!queued,
    }),
    dispose() {
      root.parent?.remove(root);
      root.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
    },
  };
}
