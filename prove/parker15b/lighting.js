import * as T from "three";
import { V, smooth, solve } from "./rig.js";

// The anatomical left hand is on screen right when facing the camera.
export function smokingProps(root) {
  const pack = new T.Group(),
    lighter = new T.Group();
  root.add(pack, lighter);
  pack.name = "softPack";
  lighter.name = "plasticLighter";
  function part(parent, c, pos, geo) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    m.position.copy(pos);
    parent.add(m);
    return m;
  }
  function box(p, c, y, w, h, d) {
    return part(p, c, V(0, y, 0), new T.BoxGeometry(w, h, d));
  }
  // Uneven paper sides, folded top and torn foil opening, no hinged lid.
  const wrapper = new T.BoxGeometry(0.32, 0.45, 0.153, 3, 4, 1);
  const v = wrapper.attributes.position;
  for (let i = 0; i < v.count; i++) {
    let { x, y, z } = V().fromBufferAttribute(v, i);
    v.setXYZ(
      i,
      x * (1 - 0.09 * Math.sin(13 * y + 1) ** 4),
      y + 0.009 * Math.sin(28 * x + 13 * z),
      z * (1 - 0.12 * Math.sin(y * 18 + x * 5)),
    );
  }
  wrapper.computeVertexNormals();
  part(pack, 0x972d26, V(), wrapper);
  box(pack, 0xffe6bc, 0.115, 0.326, 0.128, 0.16);
  box(pack, 0xc2833a, 0.038, 0.325, 0.018, 0.159);
  box(pack, 0xddd4bc, 0.22, 0.306, 0.026, 0.148);
  box(pack, 0x352524, 0.236, 0.13, 0.012, 0.12).position.x = -0.075;
  const paper = box(pack, 0xeccba1, 0.244, 0.134, 0.025, 0.14);
  paper.position.x = 0.077;
  paper.rotation.z = 0.09;
  for (const s of [-1, 1]) {
    const medallion = part(
      pack,
      0xbc5034,
      V(0.04, 0.115, s * 0.084),
      new T.CylinderGeometry(0.048, 0.048, 0.009, 8),
    );
    medallion.rotation.x = Math.PI / 2;
  }
  part(
    lighter,
    0xb32c21,
    V(),
    new T.CylinderGeometry(0.074, 0.073, 0.29, 8),
  ).scale.z = 0.68;
  box(lighter, 0x282229, 0.148, 0.139, 0.032, 0.085);
  box(lighter, 0xbeb9a7, 0.183, 0.09, 0.062, 0.088).position.x = 0.023;
  box(lighter, 0x4c3b32, 0.185, 0.045, 0.05, 0.077).position.x = -0.051;
  const flame = new T.Group();
  lighter.add(flame);
  flame.position.set(0.03, 0.213, 0);
  for (const [color, r, h] of [
    [0xff8c16, 0.044, 0.185],
    [0xffec8c, 0.032, 0.115],
  ]) {
    const fire = part(
      flame,
      color,
      V(0, h / 2, 0.006),
      new T.ConeGeometry(r, h, 6),
    );
    fire.material.emissive.setHex(color);
  }
  const glow = new T.PointLight(0xff9432, 0.09, 0.45, 1.4);
  flame.add(glow);
  return { pack, lighter, flame };
}
export function lightUp({
  j,
  u,
  a,
  root,
  lip,
  at,
  mount,
  reach,
  props,
  empty,
}) {
  const { pack, lighter, flame } = props;
  const pulse = (x, y) => smooth((u - x) / (y - x));
  const window = (x, y, z, end) => pulse(x, y) * (1 - pulse(z, end));
  const local = (o) =>
    root
      .getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(o.getWorldQuaternion(new T.Quaternion()));
  const axis = V(0.251, -0.075, 0.342);

  const lipPos = root.worldToLocal(j.head.localToWorld(lip.clone()));
  const head = local(j.head);
  const dir = axis.clone().normalize().applyQuaternion(head);
  const tip = lipPos.clone().add(axis.clone().applyQuaternion(head));
  const pocket = (s) =>
    root.worldToLocal(j.body.localToWorld(V(0.66 * s, -0.28, 0.393)));
  const outside = (s) => V(1.02 * s, 4.23, 0.73);
  function fingers(s, amount) {
    for (let i = 0; i < 4; i++)
      j["digit" + s + "_" + i].rotation.x -= amount * (0.59 + 0.14 * i);
    j["thumb" + s].rotation.z = s * (0.62 - 0.46 * amount);
  }
  const p = empty ? u * 0.52 : u;
  const out = smooth((p - 0.092) / 0.061) * (1 - smooth((p - 0.42) / 0.057));
  const near = smooth((p - 0.156) / 0.129) * (1 - smooth((p - 0.329) / 0.083));
  const hand = smooth(p / 0.088) * (1 - smooth((p - 0.48) / 0.04));
  const line = lipPos.clone().addScaledVector(dir, 0.383);
  const packQ = new T.Quaternion().setFromUnitVectors(
    V(0, 1, 0),
    dir.clone().negate(),
  );
  line.addScaledVector(V(1, 0, 0).applyQuaternion(packQ), 0.075);
  const shake = empty ? Math.sin(54 * u) * window(0.35, 0.47, 0.68, 0.78) : 0;
  pack.position
    .copy(pocket(1))
    .lerp(outside(1), out)
    .lerp(empty ? V(0.52, 5.08, 0.97) : line, near);
  pack.position.y += shake * 0.116;
  pack.quaternion.identity().slerp(packQ, empty ? near * 0.24 : near);
  pack.rotateZ(0.18 * shake);
  pack.visible = p >= 0.095 && p < 0.47;
  if (hand) {
    const target = pack.position
      .clone()
      .add(V(0.145, 0, -0.045).applyQuaternion(pack.quaternion));
    reach(1, target, hand);
    fingers(1, hand);
  }
  if (empty) {
    j.head.rotation.x += 0.52 * near;
    j.head.rotation.z += 0.14 * shake;
    j["brow1"].rotation.z += 0.32 * near;
    j.body.rotation.z += 0.075 * shake;
    return;
  }
  const cig = j.cigarette;
  if (u >= 0.095 && u < 0.309) {
    mount(cig, pack, V(-0.075, 0.383, 0));
    cig.quaternion.copy(pack.quaternion).invert().multiply(head);
    // Point into the soft pack until the opening meets the lips.
    cig.quaternion
      .setFromUnitVectors(axis.clone().normalize(), V(0, -1, 0))
      .slerp(pack.quaternion.clone().invert().multiply(head), near);
  }
  if (u >= 0.309 && !a.drawn) {
    mount(cig, j.head, lip);
    a.drawn = true;
  }
  const right = window(0.488, 0.554, 0.943, 1);
  const lift = window(0.556, 0.62, 0.865, 0.944);
  const spark = window(0.622, 0.714, 0.812, 0.867);
  lighter.visible = u >= 0.554 && u < 0.944;
  lighter.position
    .copy(pocket(-1))
    .lerp(outside(-1), lift)
    .lerp(
      tip
        .clone()
        .add(V(-0.03, 0, 0).applyAxisAngle(V(0, 1, 0), 0.85))
        .add(V(0, -0.29, 0)),
      spark,
    );
  if (right) {
    const wrist = j["wrist-1"],
      elbow = j["elbow-1"],
      shoulder = j["shoulder-1"];
    const basis = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)),
    );
    const rot = new T.Quaternion()
      .setFromAxisAngle(V(1, 0, 0), -1.04 * (1 - spark))
      .premultiply(
        new T.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.85 * spark),
      )
      .premultiply(
        new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -0.21 * spark),
      )
      .multiply(basis);
    const offset = V(0, -0.224, 0.134)
      .multiplyScalar(wrist.scale.x)
      .applyQuaternion(rot);
    const target = lighter.position.clone().sub(offset);
    const h = shoulder.quaternion.clone(),
      e = elbow.quaternion.clone();
    solve(
      shoulder,
      elbow,
      root.localToWorld(target),
      V(-4.6, -1.12, -0.45),
      0.89,
      0.865,
    );
    shoulder.quaternion.copy(h.slerp(shoulder.quaternion, right));
    elbow.quaternion.copy(e.slerp(elbow.quaternion, right));
    wrist.quaternion.slerp(local(elbow).invert().multiply(rot), right);
    for (let i = 0; i < 4; i++)
      j["digit-1_" + i].rotation.x = T.MathUtils.lerp(
        j["digit-1_" + i].rotation.x,
        -1.34 + 0.035 * i,
        right,
      );
    j["thumb-1"].rotation.set(
      -right * 1.05,
      0,
      -0.28 - 0.34 * window(0.688, 0.73, 0.756, 0.8),
    );
  }
  const cup = window(0.59, 0.708, 0.816, 0.909);
  if (cup) {
    reach(1, tip.clone().add(V(0.14, -0.065, 0.19)), cup);
    // Local +Z faces out of the palm. Aim it inward while keeping fingertips up.
    const inward = tip.clone().sub(at(j.wrist1));
    inward.y = 0;
    inward.normalize();
    const down = V(0, -1, 0);
    const frame = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(down.clone().cross(inward), down, inward),
    );
    j.wrist1.quaternion.slerp(local(j.elbow1).invert().multiply(frame), cup);
    fingers(1, cup * 0.62);
  }
  flame.visible = u > 0.725 && u < 0.811;
  flame.scale.y = 0.94 + 0.09 * Math.sin(214 * u);
  if (u >= 0.77 && !a.lit) a.lit = true;
  j.ember.scale.setScalar(1 + 0.22 * window(0.764, 0.8, 0.839, 0.914));
}

// Follow the final wrist pose, including any sleeve clearance adjustment.
export function holdLighter(root, j, lighter) {
  const wrist = j["wrist-1"];
  lighter.position.copy(
    root.worldToLocal(wrist.localToWorld(V(0, -0.224, 0.134))),
  );
  lighter.quaternion
    .copy(root.getWorldQuaternion(new T.Quaternion()))
    .invert()
    .multiply(wrist.getWorldQuaternion(new T.Quaternion()))
    .multiply(
      new T.Quaternion()
        .setFromRotationMatrix(
          new T.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)),
        )
        .invert(),
    );
}
