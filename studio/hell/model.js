import {heels,gloss} from './details.js';
import * as T from "three";
const ink = 0x251d28,
  white = 0xfff1d2,
  gold = 0xf5b635,
  red = 0xd4412c;
function add(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
const group = (p, ...v) => add(p, new T.Group(), ...v);
function mesh(p, c, g, ...v) {
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      color: c,
      flatShading: true,
      side: T.DoubleSide,
    }),
  );
  m.castShadow = true;
  return add(p, m, ...v);
}
function box(p, c, x, y, z, w, h, d, a = 0) {
  const m = mesh(p, c, new T.BoxGeometry(w, h, d), x, y, z);
  m.rotation.z = a;
  return m;
}
function gem(p, c, x, y, z, w, h, d) {
  let m = mesh(p, c, new T.DodecahedronGeometry(1), x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function form(p, c, rows, n = 8) {
  const v = [],
    idx = [];
  rows.forEach(([y, w, d, z = 0, x = 0], r) => {
    for (let i = 0; i < n; i++) {
      let a = (i * 2 * Math.PI) / n,
        b = r * n + i,
        k = r * n + ((i + 1) % n);
      v.push(x + w * Math.sin(a), y, z + d * Math.cos(a));
      if (r) idx.push(b - n, k - n, b, k - n, k, b);
    }
  });
  let l = v.length / 3 - n;
  for (let i = 1; i < n - 1; i++) idx.push(0, i + 1, i, l, l + i, l + i + 1);
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(p, c, g);
}
function patch(p, c, pts) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3));
  let idx = [];
  for (let i = 2; i < pts.length; i++) idx.push(0, i - 1, i);
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(p, c, g);
}
function ring(p, c, x, y, z, r, w, n = 10) {
  return mesh(p, c, new T.TorusGeometry(r, w, 4, n), x, y, z);
}
export function clerk(i,scene) {
  const f = i === 0,
    h = i === 1,
    g = i === 2,
    e = i === 3;
  const skin = [0xc98152, 0xefaa82, 0x965437, 0xc6814f][i],
    shade = [0xaa5937, 0xd47458, 0x723824, 0x975333][i],
    hair = [0x472529, 0xb04721, 0x30202a, 0x744126][i];
  const shirt = [0x289991, 0xb41022, 0x195d45, 0xa0b482][i],
    trim = [0xff714c, 0xf6b539, 0xf4b334, 0xb395d2][i],
    pants = h ? 0x191624 : [0x28394a, 0x563633, 0x26202e, 0x52667c][i];
  const root = group(scene);
  root.scale.set(0.199, 0.329, 0.214);
  const torso = group(root, 0, 3.54, 0),
    head = group(torso, 0, 2.77, h ? 0.34 : 0.145);
  torso.scale.y = 0.886;
  head.scale.set(1.054, 0.91, 1.065);
  head.position.y = 2.925;
  head.position.z = [0.32, 0.594, 0.449, 0.47][i];
  const specs = group(head, 0, 0.123, h ? 0.658 : 0.63),
    eyes = [],
    arms = [];
  const neck = form(torso, skin, [
    [1.81, 0.283, 0.264],
    [2.28, 0.186, 0.183, head.position.z * 0.47],
    [2.84, 0.216, 0.224, head.position.z],
  ]);
  const size = h ? 1.13 : 1;
  form(
    torso,
    shirt,
    [
      e ? [-0.43, 0.756, 0.53, 0.065] : [h ? 0.012 : 0.045, h ? 0.69 : 0.638, h ? 0.482 : 0.44],
      e ? [0.32, 0.67, 0.47] : [0.32, 0.589 * size, 0.41],
      [1.44, 0.74 * size, 0.447],
      [1.747, 0.746 * size, 0.43],
      [2.104, 0.356, 0.303],
    ],
    10,
  );
  form(root, pants, [
    [3.08, 0.536, 0.338],
    [3.5, 0.638, 0.432],
    [3.77, 0.57, 0.379],
  ]);
  if (!e && !h) {
    form(
      torso,
      ink,
      [
        [-0.055, 0.688, 0.476],
        [0.132, 0.667, 0.469],
      ],
      10,
    );
    box(torso, g ? gold : 0xbdb6a1, 0, 0.048, 0.482, 0.259, 0.138, 0.047);
  }
  for (let s of [-1, 1]) {
    const leg = group(root, s * 0.332, 3.398, 0);
    root.userData[s] = { leg };
    leg.rotation.z = s * [0.048, 0.026, 0.099, 0.086][i];
    const footZ = 0.146 + s * [0.087, 0.092, 0.257, 0.198][i],
      kneeZ = [0.23, 0.419, 0.294, 0.355][i] + s * 0.077;
    const trouser = form(leg, pants, [
      h ? [-2.46,.214,.235,footZ+.033,-s*.023] : e ? [0.156, 0.515, 0.633, 0.047] : [-3.187, 0.348, 0.424, footZ + 0.033],
      h ? [-2.22,.233,.251,footZ+.107,-s*.031] : e ? [0.405, 0.458, 0.536, 0.023] : [-3.019, 0.323, 0.363, footZ],
      [-1.824, 0.203, 0.212, kneeZ - 0.037, -s * 0.047],
      [-1.535, 0.218, 0.221, kneeZ, -s * 0.054],
      [-0.367, 0.277, 0.323, 0.039],
      [0.012, 0.302, 0.347],
    ]);
    const shoe = group(leg, 0, -3.39, footZ);
    root.userData[s].shoe = shoe;
    shoe.scale.set(1.142, 0.89, 1.297);
    shoe.rotation.z = -leg.rotation.z;
    shoe.rotation.y = s * (h ? -0.056 : 0.299);
    if (e) {
      // Orient the bell with the shoe, lifting the hem over the instep.
      const geometry = trouser.geometry;
      const pos = geometry.attributes.position;
      const v = new T.Vector3();
      for (let k = 0; k < 16; k++) {
        v.fromBufferAttribute(pos, k);
        if (k < 8) v.y += 0.16 * Math.max(0, v.z - 0.08);
        v.applyQuaternion(shoe.quaternion).add(shoe.position);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
      geometry.computeVertexNormals();
    }
    if(h){
      heels(shoe,leg,s,footZ,skin,pants);
    }else{
    form(shoe, g ? white : ink, [
      [-0.008, 0.315, 0.505, 0.147],
      [0.11, 0.328, 0.522, 0.145],
    ]);
    form(shoe, h ? 0x80362a : g ? 0x263839 : e ? 0x95583a : 0x432729, [
      [0.11, 0.322, 0.52, 0.145],
      [0.222, 0.307, 0.508, 0.149],
      [0.354, 0.273, 0.337],
      [0.43, 0.258, 0.278],
    ]);
    if (h || g) box(shoe, trim, 0, 0.25, 0.502, 0.268, 0.044, 0.091);
    }
    const a = group(torso, s * (h ? 0.842 : 0.749), 1.617, 0.089);
    a.scale.set(0.906, 1.101, 0.912);
    arms.push(a);
    a.rotation.z = s * (g ? 0.199 : h ? 0.063 : 0.115);
    form(a, shirt, [
      h ? [-0.822, 0.327, 0.299] : [-0.691, 0.275, 0.296],
      [-0.09, 0.304, 0.32],
      [0.144, 0.184, 0.211],
      [0.208, 0.073, 0.092],
    ]);
    const edge = h ? -0.915 : -0.685;
    form(a, trim, [
      h ? [edge, 0.33, 0.296] : [edge, 0.326, 0.309],
      h ? [-0.822, 0.327, 0.299] : [edge + 0.093, 0.322, 0.315],
    ]);
    form(a, skin, [
      [-1.219, 0.167, 0.172],
      [-0.606, 0.202, 0.215],
    ]);
    const fore = group(a, 0, -1.161, 0);
    fore.rotation.x = h ? -0.613 : g ? -0.47 : -0.351;
    fore.rotation.z = h ? -s * 0.49 : g ? -s * 0.24 : -s * 0.085;
    form(fore, skin, [
      [-1.056, 0.121, 0.131],
      [-0.218, 0.183, 0.194],
      [0.058, 0.175, 0.169],
    ]);
    if (e || g)
      for (let k = 0; k < 3; k++)
        form(fore, [ink, trim, gold][k], [
          [-1 + k * 0.072, 0.16, 0.162],
          [-0.941 + k * 0.072, 0.16, 0.162],
        ]);
    if (g) {
      const tattoo = group(a, 0, -0.952, 0.198);
      patch(tattoo, ink, [
        [-0.098, 0.114, 0],
        [0.062, 0.129, 0],
        [0.003, 0.022, 0],
        [0.089, 0.022, 0],
        [-0.045, -0.143, 0],
        [-0.021, -0.021, 0],
        [-0.111, -0.021, 0],
      ]);
    }
    if (g)
      for (let k = 0; k < 3; k++)
        form(fore, ink, [
          [-0.54 + k * 0.115, 0.171, 0.179],
          [-0.483 + k * 0.115, 0.17, 0.179],
        ]);
    const hand = group(fore, 0, -1, 0);
    Object.assign(root.userData[s], { a, fore, hand });
    gem(hand, skin, 0, -0.183, 0, 0.157, 0.27, 0.189);
    for (let n = 0; n < 4; n++)
      box(
        hand,
        skin,
        -s * 0.014,
        -0.359,
        0.117 - n * 0.078,
        0.096,
        0.206 - 0.022 * Math.abs(n - 1),
        0.072,
        -s * 0.19,
      );
    gem(hand, skin, -s * 0.088, -0.19, 0.152, 0.073, 0.173, 0.085);
    if(h) continue;
    const side = (pts) => pts.map(([x, y, z]) => [x * s, y, z]);
    patch(
      torso,
      f ? white : trim,
      side([
        [0, 1.914, 0.451],
        [0.263, 2.136, 0.273],
        [0.48, 1.965, 0.381],
        [0.225, 1.641, 0.439],
      ]),
    );
  }
  if (f || g) {
    patch(torso, f ? white : ink, [
      [-0.324, 2.024, 0.362],
      [0.324, 2.024, 0.362],
      [0, 1.118, 0.49],
    ]);
    if (f) {
      gem(torso, trim, 0, 1.791, 0.486, 0.131, 0.132, 0.071);
      patch(torso, trim, [
        [0, 1.774, 0.496],
        [-0.128, 0.801, 0.482],
        [0, 0.637, 0.489],
        [0.128, 0.801, 0.482],
      ]);
    } else
      for (let s of [-1, 1])
        box(torso, ink, s * 0.119, 1.788, 0.48, 0.229, 0.181, 0.113, s * 0.24);
  } else if (e) {
    for (let q = 0; q < 15; q++) {
      let x = (q - 7) * 0.055;
      gem(
        torso,
        q % 2 ? 0x5b3526 : gold,
        x,
        1.255 + 4 * x * x,
        0.481 - 0.18 * Math.abs(x),
        0.049,
        0.058,
        0.045,
      );
    }
    ring(torso, gold, 0, 1.067, 0.49, 0.136, 0.021);
    box(torso, gold, 0, 1.07, 0.49, 0.023, 0.278, 0.021);
    for (let s of [-1, 1])
      box(torso, gold, s * 0.051, 1.012, 0.49, 0.023, 0.141, 0.02, s * 0.76);
  } else if (!h)
    for (let n = 0; n < 3; n++)
      gem(torso, white, 0, 1.565 - n * 0.216, 0.449, 0.037, 0.037, 0.037);
  if(h){
    for(let s of [-1,1]){
      for(let k=0;k<5;k++) gem(torso,gold,s*.21,.41+k*.254,.39+k*.009,.059,.059,.041);
      gem(torso,gold,s*.812,1.825,.065,.315,.089,.294);
      form(root,skin,[
        [3.092,.106,.086,-.305,s*.268],
        [3.175,.212,.157,-.311,s*.27],
        [3.357,.249,.174,-.322,s*.272],
        [3.492,.211,.125,-.331,s*.273],
        [3.54,.114,.072,-.334,s*.273]
      ],10);
    }
    gem(torso,gold,0,2.088,-.187,.06,.062,.047).name="backLoop";
    form(torso,ink,[[1.964,.34,.334,.076],[2.217,.312,.301,.214]],12);
    ring(torso,gold,0,1.995,.486,.134,.036).name="collar";
  }
  const badge = group(torso, 0.405, 1.383, 0.387);
  if(h) {badge.position.set(.475,1.61,.335);badge.scale.setScalar(.76)}
  badge.rotation.y = 0.324;
  badge.rotation.z = h ? -0.23 : g ? 0.19 : 0;
  box(badge, ink, 0, 0, 0, 0.432, 0.217, 0.045);
  box(badge, white, 0, 0, 0.029, 0.394, 0.181, 0.02);
  gem(badge, gold, -0.125, 0, 0.049, 0.057, 0.063, 0.017);
  for (let y of [-0.031, 0.031])
    box(badge, shirt, 0.066, y, 0.049, 0.191, 0.026, 0.008);
  // Angular cheeks, long jaw and a narrow chin
  const makeup = h ? 0xf3d9cc : skin;
  const face = form(head, skin, [
    [-0.754, 0.226, 0.261, 0.283],
    [-0.547, 0.382, 0.412, 0.153],
    [-0.139, 0.593, 0.498, 0.063],
    [0.236, 0.624, 0.556],
    [0.59, 0.528, 0.501],
    [0.769, 0.314, 0.322],
  ]);
  if(h){
    const pos=face.geometry.attributes.position, colors=[];
    for(let k=0;k<pos.count;k++){
      const front=Math.cos(k%8*Math.PI/4);
      const c=new T.Color(skin).lerp(new T.Color(makeup),T.MathUtils.smoothstep(front,-.1,.65));
      colors.push(c.r,c.g,c.b);
    }
    face.material.color.setHex(0xffffff);
    face.material.vertexColors=true;
    face.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  }
  for (let s of [-1, 1]) {
    gem(head, skin, s * 0.592, -0.018, 0.011, 0.147, 0.219, 0.149);
    gem(head, shade, s * 0.652, -0.021, 0.108, 0.073, 0.102, 0.056);
    const eye = group(head, s * 0.254, 0.112, 0.519);
    eye.rotation.y = s * 0.352;
    const pupil = h ? -0.038 : g ? 0.041 : 0;
    const whitePart = patch(eye, white, [
      [-0.183, 0.079, 0.049],
      [0.183, 0.079, 0.049],
      [0.125, -0.077, 0.049],
      [0, -0.106, 0.049],
      [-0.125, -0.077, 0.049],
    ]);
    const iris = gem(eye, ink, pupil, -0.019, 0.06, 0.061, 0.084, 0.013);
    const glint = gem(
      eye,
      white,
      pupil + 0.016,
      -0.025,
      0.074,
      0.013,
      0.012,
      0.004,
    );
    const lid = group(eye, 0, 0.117, 0.081);
    patch(lid, makeup, [
      [-0.203, 0, 0],
      [0.203, 0, 0],
      [0.19, -0.19, 0],
      [-0.19, -0.19, 0],
    ]);
    box(lid, 0x592f28, 0, -0.19, 0, 0.378, 0.02, 0.008);
    if (h)
      patch(eye, 0xb86556, [
        [-0.16, -0.075, 0.053],
        [0, -0.108, 0.053],
        [0.166, -0.071, 0.053],
        [0.091, -0.14, 0.051],
        [-0.055, -0.155, 0.051],
      ]);
    eyes.push((closed) => {
      const y = T.MathUtils.lerp(
        [0.012, -0.003, -0.032, -0.061][i],
        -0.106,
        closed,
      );
      lid.scale.y = (0.117 - y) / 0.19;
      whitePart.visible = iris.visible = closed < 0.97;
      glint.visible = y > -0.02;
    });
    box(
      head,
      hair,
      s * 0.261,
      h ? 0.294 : g && s === 1 ? 0.329 : 0.241,
      0.507,
      0.349,
      0.067,
      0.083,
      s * (h ? -0.38 : g ? (s === 1 ? -0.13 : 0.105) : e ? -0.08 : -0.095),
    ).rotation.y = s * 0.359;
    if (h || e) {
      const rim = ring(
        specs,
        h ? ink : gold,
        s * (h ? 0.297 : 0.283),
        0,
        0,
        h ? 0.247 : 0.219,
        h ? 0.032 : 0.021,
        12,
      );
      rim.rotation.y = s * 0.22;
      if (e) {
        const tint = mesh(
          specs,
          0x834459,
          new T.CircleGeometry(0.21, 12),
          s * 0.283,
          0,
          -0.011,
        );
        tint.material.transparent = true;
        tint.material.opacity = 0.58;
        tint.rotation.y = s * 0.22;
      }
      if (h) {
        const hinge = new T.Vector3(s*.53,.06,-.052);
        const ear = new T.Vector3(s*.646,.026,-.695);
        const mid = hinge.clone().lerp(ear,.5);
        const arm = box(specs,ink,mid.x,mid.y,mid.z,.043,.045,ear.distanceTo(hinge));
        arm.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),ear.clone().sub(hinge).normalize());
      } else box(
        specs,
        h ? ink : gold,
        s * 0.573,
        0.062,
        -0.258,
        0.048,
        0.045,
        0.636,
      ).rotation.y = -s * 0.18;
    }
    if (h)
      for (let k = 0; k < 3; k++)
        gem(
          head,
          0xc54832,
          s * (0.317 + k * 0.057),
          -0.167 + 0.048 * (k % 2),
          0.483 - 0.026 * k,
          0.025,
          0.025,
          0.02,
        );
    if (g) {
      ring(head, gold, s * 0.653, -0.189, 0.079, 0.081, 0.017);
      box(head, hair, s * 0.557, 0.322, 0.149, 0.124, 0.441, 0.197);
    }
  }
  if (h) box(specs,ink,0,.048,.052,.15,.043,.051);
  if (e) box(specs, gold, 0, 0.046, 0.017, 0.19, 0.032, 0.066);
  form(
    head,
    makeup,
    [
      [-0.201, 0.086, 0.092, 0.668],
      [-0.117, 0.157, 0.149, 0.676],
      [0.217, 0.057, 0.045, 0.54],
    ],
    5,
  );
  const mouth = group(head, 0, -0.341, 0.562);
  patch(
    mouth,
    h ? 0x180d1c : 0x5b2b2b,
    [
      [-0.273, 0.069],
      [0.273, 0.069],
      [0.166, -0.089],
      [0, -0.125],
      [-0.18, -0.086],
    ].map(([x, y]) => [x, y, 0]),
  );
  if (f) box(mouth, white, 0, 0.024, 0.014, 0.404, 0.078, 0.016);
  if (g) gem(head, 0xf1839f, 0.162, -0.341, 0.624, 0.083, 0.073, 0.076);
  if (e) {
    gem(head, hair, 0, -0.675, 0.366, 0.284, 0.227, 0.157);
    for (let s of [-1, 1])
      box(head, hair, s * 0.146, -0.259, 0.596, 0.297, 0.072, 0.062, -s * 0.23);
  }
  if (f || h || e) {
    if (!e)
      form(head, hair, [
        [-0.163, 0.422, 0.203, -0.355],
        [0.158, 0.587, 0.369, -0.238],
        [0.52, 0.588, 0.369, -0.162],
      ]);

    form(
      head,
      hair,
      [
        [0.354, 0.653, 0.599, -0.03],
        [0.658, 0.605, 0.593],
        [0.856, 0.408, 0.411],
      ],
      10,
    );
    if (f) {
      gem(head, hair, -0.183, 0.61, 0.367, 0.537, 0.273, 0.302).rotation.z =
        0.22;
      gem(head, hair, 0.422, 0.585, 0.298, 0.218, 0.193, 0.279).rotation.z =
        -0.42;
      for (let s of [-1, 1])
        box(head, hair, s * 0.547, 0.377, 0.204, 0.12, 0.348, 0.144);
    } else if (h) {
      for (let q = 0; q < 7; q++)
        gem(
          head,
          q % 2 ? hair : 0xce5922,
          (q - 3) * 0.172,
          0.591 + 0.107 * Math.sin(q * 2),
          0.432 - 0.047 * Math.abs(q - 3),
          0.2,
          0.226,
          0.194,
        );
      const cap = group(head, 0, 0.775, 0);
      cap.rotation.z = -0.192;
      form(cap,shirt,[[0,.48,.46],[.407,.48,.46]],12);
      for(const y of [.014,.364]) form(cap,trim,[[y,.49,.47],[y+.042,.49,.47]],12);
      gem(cap,gold,0,.205,.46,.085,.094,.035);
    } else {
      for (let q = -3; q <= 3; q++)
        gem(
          head,
          hair,
          q * 0.194,
          -0.127,
          -0.358 + 0.044 * q * q,
          0.272,
          1.02 - 0.047 * Math.abs(q),
          0.323,
        );
      for (let s of [-1, 1])
        gem(
          head,
          hair,
          s * 0.611,
          -0.071,
          0.103,
          0.188,
          0.77,
          0.226,
        ).rotation.z = s * 0.121;
      form(
        head,
        trim,
        [
          [0.435, 0.792, 0.646, -0.024],
          [0.619, 0.767, 0.619, -0.014],
        ],
        12,
      );
      gem(head, gold, 0, 0.527, 0.628, 0.088, 0.091, 0.032);
    }
  } else {
    form(head, hair, [
      [0.398, 0.62, 0.554],
      [0.657, 0.514, 0.489],
      [0.801, 0.331, 0.35],
    ]);
    const visor = group(head, 0, 0.477, 0);
    visor.rotation.z = 0.122;
    form(visor, shirt, [
      [-0.033, 0.669, 0.62],
      [0.148, 0.662, 0.629],
    ]);
    form(visor, trim, [
      [-0.06, 0.689, 0.488, 0.509],
      [-0.008, 0.689, 0.488, 0.509],
    ]);
    patch(visor, gold, [
      [0, 0.157, 0.655],
      [0.084, 0.064, 0.655],
      [0, -0.018, 0.655],
      [-0.084, 0.064, 0.655],
    ]);
  }
  if(h)root.traverse(m=>{
    if(m.isMesh && m.material.color.getHex()===pants){
      gloss(m);
    }
  });
  return {
    root,
    torso,
    head,
    mouth,
    skin,
    specs,
    badge,
    move(t) {
      const b = Math.sin(1.82 * t + i),
        blink = Math.pow(
          Math.max(
            0,
            Math.cos([1.23, 1.37, 1.09, 0.94][i] * t + 1.6 + i * 0.8),
          ),
          26,
        );
      torso.rotation.x = [0.092, 0.261, 0.158, 0.17][i] + 0.009 * b;
      arms.forEach(
        (arm, n) =>
          (arm.rotation.x = 0.021 + 0.033 * Math.sin(t * 1.82 + n + i)),
      );
      torso.rotation.z = [0, 0.036, -0.116, 0.054][i];
      head.rotation.set(
        [-0.119, -0.164, -0.335, -0.259][i] + 0.024 * b,
        0.069 * Math.sin(0.82 * t + i),
        [0, -0.082, 0.19, -0.069][i],
      );
      eyes.forEach((update) => update(blink));
      mouth.scale.y = f
        ? 0.71 - 0.44 * Math.pow(Math.max(0, Math.sin(0.96 * t - 0.78)), 4)
        : h
          ? -0.64
          : g
            ? 0.17
            : 0.237;
      mouth.scale.x = h ? 0.74 : g ? 0.574 : 1;
      mouth.rotation.z = g ? 0.209 : h ? -0.124 : 0;
    },
  };
}

export {ink,white,gold,red,add,group,mesh,box,gem,form,patch,ring};
export const clerks=scene=>[0,1,2,3].map(i=>clerk(i,scene));
