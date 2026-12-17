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
export function clerk(i,scene,scoutVariant=false) {
  const f = i === 0,
    h = i === 1,
    g = i === 2,
    e = i === 3;
  const skin = [0xc98152, 0xefaa82, 0x965437, 0xc6814f][i],
    shade = [0xaa5937, 0xd47458, 0x723824, 0x975333][i],
    hair = scoutVariant ? 0x682b20 : [0x472529, 0xb04721, 0x30202a, 0x744126][i];
  const shirt = [0x91c8e3, 0xd53929, 0x195d45, 0xa0b482][i],
    trim = [0xf47c32, 0xffbc2c, 0xf4b334, 0xb395d2][i],
    pants = [0xb9a47c, 0x563633, 0x26202e, 0x52667c][i];
  const root = group(scene);
  root.scale.set(0.199, 0.329, 0.214);
  const torso = group(root, 0, 3.54, 0),
    head = group(torso, 0, 2.77, h ? 0.34 : 0.145);
  torso.scale.y = 0.886;
  head.scale.set(1.054, 0.91, 1.065);
  if(scoutVariant){
    head.scale.set(1.09,.877,1.055);
  }
  head.position.y = 2.925;
  head.position.z = [0.32, 0.594, 0.449, 0.47][i];
  const specs = group(head, 0, 0.123, 0.63),
    eyes = [],
    arms = [];
  const neck = form(torso, skin, [
    [1.81, 0.283, 0.264],
    [2.28, 0.186, 0.183, head.position.z * 0.47],
    [2.84, 0.216, 0.224, head.position.z],
  ]);
  const size = h ? 1.13 : 1;
  const polo = form(
    torso,
    shirt,
    [
      e ? [-0.43, 0.756, 0.53, 0.065] : [h ? -0.39 : 0.045, h ? 0.803 : 0.638, h ? 0.548 : 0.44],
      e ? [0.32, 0.67, 0.47] : [0.32, 0.589 * size, 0.41],
      ...(scoutVariant ? [[.89,.65,.429],[1.235,.71,.44]] : []),
      [1.44, 0.74 * size, 0.447],
      [1.747, 0.746 * size, 0.43],
      f ? [2.104,.308,.26,.04] : [2.104, 0.356, 0.303],
    ],
    10,
  );
  if(scoutVariant){
    // Shape the front of the fabric only. Keep the seams and back intact.
    const pos=polo.geometry.attributes.position;
    for(const [row,center,side] of [[2,.046,.039],[3,.193,.165],[4,.177,.145]]){
      for(const k of [0,1,9]){
        const v=10*row+k;
        pos.setZ(v,pos.getZ(v)+(k===0?center:side));
      }
    }
    polo.geometry.computeVertexNormals();
  }
  form(root, pants, [
    [3.08, 0.536, 0.338],
    [3.5, 0.638, 0.432],
    [3.77, 0.57, 0.379],
  ]);
  if (!h && !e) {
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
    const trouser = form(leg, pants, scoutVariant ? [[-1.27,.286,.29,kneeZ-.04],[-1.16,.29,.298,kneeZ-.04],[-.367,.309,.342,.039],[.012,.288,.331]] : f ? [[-1.42,.265,.29,kneeZ-.04],[-1.32,.27,.30,kneeZ-.04],[-.367,.277,.323,.039],[.012,.302,.347]] : [
      g ? [.255,.387,.494,.032] : e ? [0.156, 0.515, 0.633, 0.047] : [-3.187, 0.348, 0.424, footZ + 0.033],
      g ? [.475,.354,.416,.012] : e ? [0.405, 0.458, 0.536, 0.023] : [-3.019, 0.323, 0.363, footZ],
      [-1.824, 0.203, 0.212, kneeZ - 0.037, -s * 0.047],
      [-1.535, 0.218, 0.221, kneeZ, -s * 0.054],
      [-0.367, 0.277, 0.323, 0.039],
      [0.012, 0.302, 0.347],
    ]);
    if(f){form(leg,skin,[[-2.65,.17,.19,footZ],[-1.85,.19,.20,kneeZ-.037],[scoutVariant?-1.17:-1.32,.21,.22,kneeZ]]);form(leg,0xf1e6ce,[[-3.29,.19,.22,footZ],[-2.65,.19,.21,footZ],[-2.57,.20,.22,footZ]]);form(leg,trim,[[-2.66,.196,.216,footZ],[-2.60,.20,.22,footZ]]);} const shoe = group(leg, 0, -3.39, footZ);
    root.userData[s].shoe = shoe;
    shoe.scale.set(1.142, 0.89, 1.297);
    shoe.rotation.z = -leg.rotation.z;
    shoe.rotation.y = s * (h ? -0.056 : 0.299);
    if (e || g) {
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
    if (h) box(shoe, trim, 0, 0.25, 0.502, 0.268, 0.044, 0.091);
    const a = group(torso, s * (h ? 0.842 : 0.749), 1.617, 0.089);
    a.scale.set(0.906, 1.101, 0.912);
    arms.push(a);
    a.rotation.z = s * (g ? 0.199 : h ? 0.063 : 0.115);
    form(a, shirt, [
      [h ? -0.914 : -0.691, h ? 0.33 : 0.275, 0.296],
      [-0.09, 0.304, 0.32],
      [0.144, 0.184, 0.211],
      [0.208, 0.073, 0.092],
    ]);
    const edge = h ? -0.915 : -0.685;
    form(a, trim, [
      [edge, 0.326, 0.309],
      [edge + 0.093, 0.322, 0.315],
    ]);
    form(a, skin, [
      [-1.219, 0.167, 0.172],
      [-0.606, 0.202, 0.215],
    ]);
    const fore = group(a, 0, -1.161, 0);
    fore.rotation.x = h ? -0.613 : g ? -0.47 : -0.351;
    fore.rotation.z = h ? -s * 0.49 : g ? -s * 0.24 : -s * 0.085;
    const forearm = form(fore, skin, [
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
    if(g) cardSuits(forearm,s);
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
    const side = (pts) => pts.map(([x, y, z]) => [x * s, y, z]);
    if(g || f) continue;
    patch(
      torso,
      trim,
      side([
        [0, 1.914, 0.451],
        [0.263, 2.136, 0.273],
        [0.48, 1.965, 0.381],
        [0.225, 1.641, 0.439],
      ]),
    );
  }
  if (g) {
    dealerCollar(torso);
  } else if (f) {
    scoutCollar(torso,trim);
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
  } else if(!f)
    for (let n = 0; n < 3; n++)
      gem(torso, white, 0, 1.565 - n * 0.216, 0.449, 0.037, 0.037, 0.037);
  if(f){
patch(torso,skin,[[-.19,2.105,.31],[.19,2.105,.31],[.14,1.94,.39],[0,1.68,.447],[-.14,1.94,.39]]);
for(let n=0;n<2;n++)gem(torso,white,0,1.58-n*.14,scoutVariant?(n?.632:.543):.458,.026,.026,.026);
const patchBadge=group(torso,-.38,1.35,.405);patchBadge.rotation.y=-.25;
if(scoutVariant){patchBadge.position.set(-.29,1.336,.575);patchBadge.rotation.y=-.223;patchBadge.rotation.x=.056;}
mesh(patchBadge,trim,new T.CircleGeometry(.17,16),0,0,.025);
const skull=group(patchBadge,0,0,.032);
patch(skull,white,[[-.125,.065,0],[-.075,.115,0],[.035,.10,0],[.065,.055,0],[.137,.032,0],[.13,-.018,0],[.02,-.025,0],[-.035,-.065,0],[-.11,-.035,0]]);
patch(skull,white,[[-.11,-.055,0],[-.04,-.085,0],[.12,-.047,0],[.11,-.075,0],[-.035,-.115,0],[-.12,-.085,0]]);
gem(skull,ink,-.052,.046,.006,.029,.026,.009);gem(skull,ink,.096,.018,.006,.016,.012,.008);
for(let n=0;n<4;n++){let x=.025+n*.027;patch(skull,white,[[x,-.018,.006],[x+.017,-.018,.006],[x+.009,-.047,.006]]);}
for(const [x,y,w,l,d] of [[-.40,1.87,.095,1.12,.32],[-.13,1.73,.065,.86,.27],[.15,1.61,.045,.58,.17]]){const z=(xx,yy)=>-(.447-.035*Math.abs(yy-1.44)-.16*Math.abs(xx))-.018;const pt=(a,b)=>[x+a,y-b,z(x+a,y-b)];patch(torso,0x793b2d,[pt(0,0),pt(w,.10),pt(d*.46,l*.40),pt(d,l),pt(d*.65,l*.78),pt(d*.19,l*.36)]);patch(torso,0xb96a45,[pt(w*.25,.06),pt(w*.75,.14),pt(d*.46,l*.40),pt(d*.78,l*.85),pt(d*.48,l*.60)]);patch(torso,0x542a27,[pt(w*.25,.12),pt(w*.67,.17),pt(d*.40,l*.38),pt(d*.30,l*.34)]);if(l>.8){patch(torso,0x63302b,[pt(d*.48,l*.56),pt(d*.62,l*.59),pt(d*.73,l*.77),pt(d*.55,l*.70)]);}}
form(head,0xb9a47c,[[.68,.92,.79,.06],[.75,.95,.82,.06],[.80,.69,.65],[1.08,.57,.53],[1.22,.37,.35]],12);form(head,trim,[[.79,.70,.66],[.88,.67,.63]],12);} const badge = group(torso, 0.405, 1.383, 0.387);
  badge.rotation.y = 0.324;
  if(scoutVariant){badge.position.set(.301,1.377,.578);badge.rotation.set(.078,.27,0);badge.scale.setScalar(.91);}
  badge.rotation.z = h ? -0.23 : g ? 0.19 : 0;
  box(badge, ink, 0, 0, 0, 0.432, 0.217, 0.045);
  box(badge, white, 0, 0, 0.029, 0.394, 0.181, 0.02);
  gem(badge, gold, -0.125, 0, 0.049, 0.057, 0.063, 0.017);
  for (let y of [-0.031, 0.031])
    box(badge, shirt, 0.066, y, 0.049, 0.191, 0.026, 0.008);
  // Angular cheeks, long jaw and a narrow chin
  form(head, skin, [
    scoutVariant?[-.635,.175,.245,.313]:[-0.754, 0.226, 0.261, 0.283],
    scoutVariant?[-.465,.387,.386,.168]:[-0.547, 0.382, 0.412, 0.153],
    [-0.139, 0.593, 0.498, 0.063],
    [0.236, 0.624, 0.556],
    [0.59, 0.528, 0.501],
    [0.769, 0.314, 0.322],
  ]);
  for (let s of [-1, 1]) {
    gem(head, skin, s * 0.592, -0.018, 0.011, 0.147, 0.219, 0.149);
    gem(head, shade, s * 0.652, -0.021, 0.108, 0.073, 0.102, 0.056);
    const eye = group(head, s * 0.254, 0.112, 0.519);
    eye.rotation.y = s * 0.352;
    if(scoutVariant){
      eye.scale.set(1.07,1.13,1);
      gem(head,gold,s*.656,-.148,.153,.059,.068,.046);
      for(const [x,y,z] of [[.27,-.071,.517],[.339,-.102,.494],[.387,-.063,.463]])
        gem(head,0x904125,x*s,y,z,.016,.016,.016);
    }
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
    patch(lid, skin, [
      [-0.203, 0, 0],
      [0.203, 0, 0],
      [0.19, -0.19, 0],
      [-0.19, -0.19, 0],
    ]);
    box(lid, 0x592f28, 0, -0.19, 0, 0.378, 0.02, 0.008);
    if(scoutVariant)patch(lid,ink,[[.114*s,-.184,.015],[.259*s,-.124,.016],[.182*s,-.201,.017]]);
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
      scoutVariant?.043:.067,
      0.083,
      s * (h ? -0.38 : g ? (s === 1 ? -0.13 : 0.105) : e ? -0.08 : -0.095),
    ).rotation.y = s * 0.359;
    if (h || e) {
      const rim = ring(
        specs,
        h ? ink : gold,
        s * 0.283,
        0,
        0,
        h ? 0.271 : 0.219,
        h ? 0.036 : 0.021,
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
      box(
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
      form(head,hair,[
        [-.032,.043,.059,.213,s*.521],
        [.129,.061,.084,.214,s*.533],
        [.341,.096,.142,.185,s*.516],
        [.49,.085,.136,.164,s*.509]
      ],6);
    }
  }
  if (e || h) box(specs, h ? ink : gold, 0, 0.046, 0.017, 0.19, 0.032, 0.066);
  form(
    head,
    skin,
    [
      [-0.201, 0.086, 0.092, 0.668],
      scoutVariant?[-.094,.109,.107,.641]:[-0.117, 0.157, 0.149, 0.676],
      [0.217, 0.057, 0.045, 0.54],
    ],
    5,
  );
  const mouth = group(head, 0, -0.341, 0.562);
  patch(
    mouth,
    scoutVariant?0x9f252c:0x5b2b2b,
    [
      [-0.273, 0.069],
      [0.273, 0.069],
      [0.166, -0.089],
      [0, -0.125],
      [-0.18, -0.086],
    ].map(([x, y]) => [x, y, 0]),
  );
  if(scoutVariant)mouth.position.y=-.298;
  if (f) box(mouth, white, 0, 0.024, 0.014, 0.404, 0.078, 0.016);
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
    if (scoutVariant) {
      // Swept copper bob, tucked behind the ears and clear of the back insignia.
      form(head,hair,[[-.55,.516,.243,-.322],[-.414,.69,.335,-.319],[.177,.692,.429,-.25],[.625,.584,.388,-.164]],10);
      for(const s of [-1,1]){
        form(head,hair,[[-.525,.092,.146,-.107,s*.559],[-.35,.124,.205,-.13,s*.597],[.268,.154,.258,.011,s*.534],[.572,.12,.233,.06,s*.491]],7);
        gem(head,hair,s*.54,.306,.287,.12,.302,.154).rotation.z=s*.21;
      }
      gem(head,hair,-.185,.547,.424,.486,.19,.207).rotation.z=.34;
      gem(head,hair,.366,.527,.397,.249,.163,.185).rotation.z=-.42;
      gem(head,0x913e24,-.257,.583,.503,.375,.094,.114).rotation.z=.31;
    } else if (f) {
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
      form(cap, red, [
        [0, 0.608, 0.574],
        [0.294, 0.529, 0.479],
        [0.381, 0.266, 0.254],
      ]);
      box(cap, trim, 0, 0.119, 0.539, 0.429, 0.113, 0.055);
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
    // Taper the crop down behind the ears, clear of the forehead.
    const crop=form(head,hair,[
      [.425,.644,.577,-.024],[.587,.613,.564,-.02],
      [.757,.471,.447,-.018],[.839,.293,.276]
    ],12);
    const pos=crop.geometry.attributes.position;
    for(let k=0;k<12;k++){
      const back=T.MathUtils.smoothstep(-pos.getZ(k),-.34,.38);
      pos.setY(k,.44-.486*back);
      pos.setX(k,pos.getX(k)*(1+.055*back));
      pos.setZ(k,pos.getZ(k)+.026*back);
    }
    crop.geometry.computeVertexNormals();
    const visor=group(head,0,.485,0);
    visor.rotation.z=.043;
    const band=form(visor,0x063b30,[[-.04,.692,.64],[.145,.676,.626]],12);
    form(visor,trim,[[.126,.68,.63],[.15,.68,.63]],12);
    // Single curved green shield with a polished edge.
    const verts=[],idx=[];
    for(let k=0;k<=12;k++){
      const a=(k-6)*Math.PI/12,c=Math.cos(a),x=Math.sin(a);
      verts.push(.676*x,.002,.615*c,.724*x,-.037+.018*c*c,1.103*c);
      const n=k*2;
      if(k)idx.push(n-2,n-1,n,n,n-1,n+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    const brim=mesh(visor,0x009d70,geo);
    const edge=[];
    for(let k=0;k<=12;k++)edge.push(new T.Vector3().fromBufferAttribute(geo.attributes.position,2*k+1));
    mesh(visor,0x005940,new T.TubeGeometry(new T.CatmullRomCurve3(edge),18,.017,5,false));
    Object.assign(brim.material,{transparent:true,opacity:.83,depthWrite:false});
    for(const part of [brim,band]){
      part.material.roughness=.12;
      part.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 r=reflect(-normalize(vViewPosition),normal);
          float u=.34*r.x+1.23*vViewPosition.x+.2*r.y;
          float shine=pow(max(0.,1.-abs(u-.29)),18.)+.55*pow(max(0.,1.-abs(u+.44)),29.);
          outgoingLight+=vec3(.69,1.,.89)*shine;
          #include <opaque_fragment>
        `);
      };
    }
    patch(visor, gold, [
      [0, 0.157, 0.655],
      [0.084, 0.064, 0.655],
      [0, -0.018, 0.655],
      [-0.084, 0.064, 0.655],
    ]);
  }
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
          ? -0.315
          : g
            ? 0.17
            : 0.237;
      mouth.scale.x = h ? 0.528 : g ? 0.574 : 1;
      mouth.rotation.z = g ? 0.209 : h ? -0.124 : 0;
    },
  };
}

export {ink,white,gold,red,add,group,mesh,box,gem,form,patch,ring};
export const clerks=scene=>[0,1,2,3].map(i=>clerk(i,scene));

// Each row runs from the outer seam to the neck. Use the same coordinates
// for the front panels and the turn over the shoulder, mirroring at the nape.
function collarStrip(parent,colors,rows){
  const width=colors.length+1,geo=new T.BufferGeometry(),indices=[];
  geo.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
  for(let col=0;col<colors.length;col++){
    const start=indices.length;
    for(let i=0;i<rows.length-1;i++){
      const a=i*width+col,b=a+width;
      indices.push(a,b,b+1,a,b+1,a+1);
    }
    geo.addGroup(start,indices.length-start,col);
  }
  geo.setIndex(indices);geo.computeVertexNormals();
  const part=new T.Mesh(geo,colors.map(color=>new T.MeshStandardMaterial({color,flatShading:true,side:T.DoubleSide})));
  part.castShadow=true;parent.add(part);
}
// Fold the outer edge into the shoulder to close the underside in profile.
function shoulderReturn(torso,color,rows){
  collarStrip(torso,[color],rows.map(([p])=>[
    p,[p[0]*.91,p[1]-.061,p[2]*.86]
  ]));
}
function scoutCollar(torso,orange){
  form(torso,orange,[[2.053,.327,.266,.063],[2.144,.275,.25,.111],[2.18,.229,.222,.12]],12);
  for(const s of [-1,1]){
    const fold=[s*.263,2.136,.273],tip=[s*.48,1.965,.381],center=[0,1.914,.451];
    patch(torso,orange,[center,fold,tip,[s*.225,1.641,.439]]);
    patch(torso,orange,[center,[s*.116,2.139,.341],fold]);
    const rim=[
      [tip,fold],
      [[s*.472,2.008,.141],[s*.269,2.173,.126]],
      [[s*.458,2.018,-.115],[s*.241,2.175,-.041]],
      [[s*.347,2.023,-.282],[s*.154,2.177,-.16]],
      [[s*.19,2.025,-.347],[s*.08,2.178,-.192]],
      [[0,2.025,-.37],[0,2.178,-.205]]
    ];
    collarStrip(torso,[orange],rim);
    shoulderReturn(torso,orange,rim);
    collarStrip(torso,[orange],rim.map(([,inner])=>[
      inner,[inner[0]*.78,2.11,inner[2]*.74+.04]
    ]));
  }
}
function dealerCollar(torso){
  const cotton=0xfffcf4, black=0x100e19;
  // Raised collar around the nape, sloping into the front panel.
  form(torso,cotton,[[1.953,.422,.35,.038],[2.107,.369,.329,.046],
    [2.192,.292,.272,.114],[2.211,.231,.222,.153]],12);
  for(const s of [-1,1]){
    const point=(x,y)=>[s*x,y,(y<1.44?.449+(y-1.44)*.034:y<1.747?.449-(y-1.44)*.055:.432-(y-1.747)*.35)+.016-.16*x];
    const heights=[1.985,1.747,1.44];
    const strip=tip=>[...heights,tip].map(y=>point((y-tip)*.435,y));
    const bands=[strip(.938),strip(1.153),strip(1.263)];
    const rows=[3,2,1,0].map(k=>bands.map(b=>b[k]));
    rows.push(
      [[s*.478,2.014,.158],[s*.392,2.078,.164],[s*.35,2.113,.168]],
      [[s*.465,2.02,-.102],[s*.39,2.084,-.085],[s*.342,2.114,-.065]],
      [[s*.356,2.023,-.275],[s*.291,2.087,-.224],[s*.255,2.115,-.198]],
      [[s*.192,2.023,-.35],[s*.164,2.087,-.306],[s*.14,2.115,-.263]],
      [[0,2.023,-.37],[0,2.087,-.321],[0,2.115,-.287]]
    );
    collarStrip(torso,[0xffc126,black],rows);
    shoulderReturn(torso,0xffc126,rows.slice(3));
    const inner=bands[2];
    for(let j=0;j<3;j++){
      const edge=[inner[j],inner[j+1]];
      if(j<2)edge.push(point(0,heights[j+1]));
      edge.push(point(0,heights[j]));
      patch(torso,cotton,edge);
    }
    const flap=[[0,1.968,.402],[s*.21,2.185,.29],[s*.335,2.11,.172],inner[0],[s*.177,1.728,.451]];
    patch(torso,cotton,flap);
    patch(torso,cotton,[flap[0],flap[1],[0,2.201,.376]]);
    const wing=form(torso,black,[
      [-.237,.131,.061],[-.188,.145,.092],[-.063,.073,.065],[0,.049,.043]
    ],8);
    glossBow(wing);wing.rotation.z=s*1.63;
    wing.position.set(s*.025,1.894,.447);
  }
  glossBow(gem(torso,black,0,1.893,.463,.092,.094,.093));
  function glossBow(part){
    part.material.roughness=.1;
    part.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 refl=reflect(-normalize(vViewPosition),normal);
        float glint=pow(max(0.,1.-abs(refl.y-.28+refl.x*.28)),7.);
        outgoingLight+=vec3(.76,.82,1.)*(glint+.22*pow(1.-abs(normal.z),2.));
        #include <opaque_fragment>
      `);
    };
  }
}

// Wrap the ink directly onto the skin, seam behind the arm.
function cardSuits(arm,side){
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
  const heart='M0 50 L-45 -4 Q-60 -42 -26 -45 Q-10 -47 0 -29 Q10 -47 26 -45 Q60 -42 45 -4 Z';
  const stem='M-6 10 H6 L10 38 L23 48 H-23 L-10 38 Z';
  const suits=[heart,'M0 -52 L41 -5 Q62 27 33 32 Q12 34 0 15 Q-12 34 -33 32 Q-62 27 -41 -5 Z',
    'M0 -52 L42 0 L0 52 L-42 0 Z','M-12 -6 C-65 -32 -59 53 -12 26 L0 13 L12 26 C59 53 65 -32 12 -6 C56 -65 -56 -65 -12 -6Z'];
  if(side<0) suits.forEach((path,k)=>{
    ctx.save();ctx.translate(246,90+k*86);ctx.scale(.93,.75);
    ctx.fillStyle=k%2?'#151220':'#c10918';
    ctx.fill(new Path2D(path));if(k%2)ctx.fill(new Path2D(stem));ctx.restore();
  });
  else for(let k=0;k<2;k++){
    ctx.save();ctx.translate(263,137+159*k);ctx.rotate(k?.21:-.21);
    ctx.fillStyle='#16101b';ctx.beginPath();ctx.roundRect(-58,-57,116,114,15);ctx.fill();
    ctx.fillStyle='#fff';
    for(const [x,y] of [[-30,-30],[30,30],...(k? [[0,0],[30,-30],[-30,30]]:[])]){
      ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const geo=arm.geometry.toNonIndexed(),pos=geo.attributes.position,uv=[];
  for(let i=0;i<pos.count;i+=3){
    const high=[0,1,2].some(j=>pos.getX(i+j)>.001);
    for(let j=i;j<i+3;j++){
      const x=pos.getX(j),z=pos.getZ(j);
      const u=Math.abs(x)<.001&&z<0?Number(high):.5+Math.atan2(x,z)/(2*Math.PI);
      uv.push(u,(pos.getY(j)+1.056)/1.114);
    }
  }
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  arm.geometry.dispose();arm.geometry=geo;arm.material.map=tex;
}
