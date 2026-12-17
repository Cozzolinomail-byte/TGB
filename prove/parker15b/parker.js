// Parker v14, extracted from the approved TGB model. Rigid batching shared with Cinema & Touch.
import * as T from "three";
import { palette as Tl } from "./materials.js";
export { palette } from "./materials.js";
import { accessories as Al } from "./accessories.js";
const {
  Group: on,
  MeshStandardMaterial: Ki,
  DoubleSide: Pe,
  Mesh: _e,
  DodecahedronGeometry: ir,
  BufferGeometry: le,
  Float32BufferAttribute: Zt,
  Vector3: P,
  CylinderGeometry: nr,
  BoxGeometry: Hn,
} = T;
function El(i, { panel: t, joint: e }, { coat: n, ivory: s, red: r, skin: o }) {
  let a = e(i, "lapels", 0, 0, 0),
    c = e(i, "points", 0, 0, 0);
  for (let l of [-1, 1]) {
    let u = function (S, x, C) {
        for (let z = 1; z < x.length; z++)
          (h(S, x[z - 1], x[z], C[z - 1]), h(S, C[z - 1], x[z], C[z]));
      },
      I = function (S, x, C, z, F, V) {
        let J = (ht, B, nt, O) =>
          t(S, ht, ...[B, nt, O].flatMap(([H, et, $]) => [H * l, et, $]));
        function X(ht, B, nt, O, H) {
          (J(ht, B, nt, O), J(ht, O, H, B));
        }
        let rt = (ht) =>
            ht.map(([B, nt, O], H) => {
              let et = S === c ? (H === 6 ? 0.074 : 0.137) : 0.098;
              return H < 4
                ? [B * 0.88, nt - 0.102, O * 0.86]
                : [B * 0.97, nt - z * 0.47, O - et];
            }),
          q = rt(F),
          at = rt(V);
        for (let ht = 1; ht < q.length; ht++) {
          let B = ht - 1;
          (X(x, F[B], V[B], V[ht], F[ht]),
            X(C, q[B], q[ht], at[ht], at[B]),
            X(C, V[B], at[B], at[ht], V[ht]),
            X(C, F[B], F[ht], q[ht], q[B]));
        }
        X(C, F[0], q[0], at[0], V[0]);
        let ft = q.length - 1;
        X(C, F[ft], V[ft], at[ft], q[ft]);
      },
      h = (S, x, C, z) =>
        t(i, S, ...[x, C, z].flatMap(([F, V, J]) => [F * l, V, J])),
      d = (S, x, C, z, F) => [
        [0, S, -C],
        [x * 0.73, S, -C * 0.91],
        [x, S, -C * 0.48],
        [x, S, C * 0.52],
        [x * 0.75, S, C * 0.926],
        [z, S, F],
      ],
      f = [
        [0, 1.56, -0.34],
        [0.51, 1.49, -0.318],
        [1, 1.32, -0.211],
        [1, 1.32, 0.19],
        [0.665, 1.41, 0.335],
        [0.319, 1.52, 0.343],
      ],
      g = [0.331, 0.34, 0.407],
      v = [0, 0.804, 0.377],
      m = [
        d(-0.66, 0.86, 0.454, 0.538, 0.31),
        d(-0.23, 0.783, 0.42, 0.421, 0.382),
        d(0.06, 0.738, 0.397, 0.355, 0.392),
        d(0.34, 0.754, 0.401, 0.331, 0.407),
        d(0.74, 0.831, 0.422, 0.324, 0.421),
        d(1.13, 0.973, 0.443, 0.319, 0.43),
        f,
      ];
    f[5] = [0.409, 1.52, 0.352];
    for (let S = 1; S < m.length; S++) u(n, m[S - 1], m[S]);
    let p = m.map((S, x) =>
      S.map(([C, z, F]) => [
        C * (x === 0 ? 0.617 : 0.84),
        z + (x === 0 ? 0.036 : 0),
        F * (x === 0 ? 0.46 : 0.68),
      ]),
    );
    for (let S = 1; S < m.length; S++) u(11368799, p[S], p[S - 1]);
    (u(12555125, m[0], p[0]),
      u(
        13673090,
        m.map((S) => S[5]),
        p.map((S) => S[5]),
      ),
      u(n, p.at(-1), f));
    let w = [
      [0, 1.581, -0.31],
      [0.22, 1.58, -0.26],
      [0.319, 1.56, -0.09],
      [0.32, 1.553, 0.133],
      [0.303, 1.534, 0.268],
      [0.247, 1.52, 0.351],
    ];
    u(n, f, w);
    let M = [
      [0, 1.69, -0.273],
      [0.213, 1.68, -0.215],
      [0.299, 1.66, -0.061],
      [0.297, 1.641, 0.119],
      [0.26, 1.601, 0.247],
      [0.217, 1.553, 0.341],
    ];
    u(r, w, M);
    let _ = M.map(([S, x, C]) => [0.65 * S, x - 0.083, 0.62 * C]);
    (u(r, M, _), u(8395814, _, w));
    let L = [0.394, 1.452, 0.239];
    (u(
      r,
      [[0, 0.09, 0.347], [0, 0.225, 0.369], v, M[5]],
      [[0.56, 0.09, 0.29], [0.56, 0.225, 0.324], [0.56, 0.804, 0.332], L],
    ),
      h(r, M[5], L, w[5]),
      h(r, w[5], L, f[5]));
    let R = [0, 1.577, 0.25],
      A = [0, 1.24, 0.354];
    (h(o, v, A, M[5]),
      h(o, A, R, M[5]),
      h(o, R, M[4], M[5]),
      h(o, R, M[3], M[4]),
      I(
        a,
        s,
        12950402,
        0.026,
        [
          [0, 1.628, -0.303],
          [0.221, 1.624, -0.241],
          [0.321, 1.604, -0.06],
          [0.339, 1.572, 0.105],
          [0.356, 1.48, 0.346],
          [0.344, 1.314, 0.446],
          [0.323, 1.21, 0.451],
          [0.312, 1.101, 0.455],
          g,
        ],
        [
          [0, 1.512, -0.371],
          [0.283, 1.51, -0.326],
          [0.432, 1.478, -0.102],
          [0.468, 1.445, 0.154],
          [0.521, 1.386, 0.373],
          [0.667, 1.229, 0.446],
          [0.487, 1.17, 0.471],
          [0.624, 1.066, 0.475],
          [0.352, 0.364, 0.43],
        ],
      ),
      I(
        c,
        r,
        7870505,
        0.021,
        [
          M[0],
          M[1],
          M[2],
          M[3],
          [0.252, 1.599, 0.308],
          [0.215, 1.545, 0.393],
          [0.149, 1.319, 0.465],
        ],
        [
          [0, 1.617, -0.329],
          [0.248, 1.604, -0.269],
          [0.351, 1.59, -0.083],
          [0.384, 1.57, 0.211],
          [0.413, 1.545, 0.408],
          [0.427, 1.399, 0.482],
          [0.461, 1.186, 0.511],
        ],
      ));
  }
}
export function Parker({ colors: i = {}, headScale: t = 1 } = {}) {
  let {
      coat: e,
      trim: n,
      dark: s,
      skin: r,
      hair: o,
      red: a,
      ivory: c,
    } = { ...Tl, ...i },
    l = new on(),
    h = {},
    u = new Map();
  function d(B, nt, O, H, et) {
    return (B.add(nt), nt.position.set(O, H, et), nt);
  }
  function f(B, nt, ...O) {
    let H = d(B, new on(), ...O);
    return ((H.name = nt), (h[nt] = H));
  }
  function g(B, nt, O, ...H) {
    return (
      u.has(nt) || u.set(nt, new Ki({ color: nt, flatShading: !0, side: Pe })),
      d(B, new _e(O, u.get(nt)), ...H)
    );
  }
  function v(B, nt, O, H, et, $, ut, Tt) {
    let At = g(B, nt, new ir(1), O, H, et);
    return (At.scale.set($, ut, Tt), At);
  }
  function m(B, nt, O, H, et, $, ut = 10) {
    let Tt = [],
      At = [];
    $.forEach(([j, T, Et, st = 0], yt) => {
      for (let ct = 0; ct < ut; ct++) {
        let Ut = (2 * Math.PI * (ct + 0.5)) / ut,
          _t = yt * ut + ct,
          E = yt * ut + ((ct + 1) % ut);
        (Tt.push(T * Math.sin(Ut), j, st + Et * Math.cos(Ut)),
          yt && At.push(_t - ut, E - ut, _t, _t, E - ut, E));
      }
    });
    let Rt = ($.length - 1) * ut;
    for (let j = 1; j < ut - 1; j++)
      At.push(0, j + 1, j, Rt, Rt + j, Rt + j + 1);
    let Z = new le();
    return (
      Z.setAttribute("position", new Zt(Tt, 3)),
      Z.setIndex(At),
      Z.computeVertexNormals(),
      g(B, nt, Z, O, H, et)
    );
  }
  function p(B, nt, ...O) {
    let H = new le();
    return (
      H.setAttribute("position", new Zt(O, 3)),
      H.computeVertexNormals(),
      g(B, nt, H, 0, 0, 0)
    );
  }
  function w(B, nt, O, H, et) {
    let $ = new P(...O),
      ut = new P(...H),
      Tt = ut.clone().sub($),
      At = g(
        B,
        nt,
        new nr(et, et, Tt.length(), 7),
        ...$.lerp(ut, 0.5).toArray(),
      );
    return (
      At.quaternion.setFromUnitVectors(new P(0, 1, 0), Tt.normalize()),
      At
    );
  }
  function M(B, nt, O, H, et, $, ut, Tt) {
    return g(B, nt, new Hn($, ut, Tt), O, H, et);
  }
  let _ = f(l, "pelvis", 0, 3.8, 0),
    L = f(_, "body", 0, 0, 0);
  (m(_, e, 0, 0, 0, [
    [-0.747, 0.331, 0.114],
    [-0.666, 0.508, 0.261],
    [-0.586, 0.622, 0.339],
    [-0.4, 0.691, 0.358],
    [0.04, 0.61, 0.345],
  ]),
    m(L, s, 0, 0, 0, [
      [-0.08, 0.65, 0.375],
      [0.09, 0.65, 0.375],
    ]),
    M(L, n, 0, 0, 0.37, 0.31, 0.196, 0.05),
    M(L, o, 0, 0, 0.4, 0.211, 0.106, 0.025));
  let R = f(L, "neck", 0, 1.42, 0);
  (m(R, r, 0, 0, 0, [
    [-0.38, 0.18, 0.22],
    [0.06, 0.29, 0.26],
    [0.57, 0.209, 0.211, 0.055],
  ]),
    El(L, { panel: p, joint: f }, { coat: e, ivory: c, red: a, skin: r }));
  for (let B of [-1, 1]) {
    let nt = f(_, "hip" + B, B * 0.32, -0.21, 0);
    ((nt.rotation.z = B * 0.054 - 0.061),
      (nt.rotation.y = B * 0.235),
      m(nt, e, 0, 0, 0, [
        [-1.66, 0.301, 0.305],
        [-0.44, 0.373, 0.354],
        [0, 0.36, 0.359],
      ]));
    let O = f(nt, "knee" + B, 0, -1.62, 0);
    m(O, e, 0, 0, 0, [
      [-1.56, 0.369, 0.36],
      [-1.44, 0.364, 0.375],
      [-1.32, 0.314, 0.317],
      [-1.21, 0.34, 0.327],
      [-0.1, 0.294, 0.307],
      [0.05, 0.302, 0.308],
    ]);
    let H = f(O, "ankle" + B, 0, -1.56, 0);
    ((H.rotation.z = -nt.rotation.z),
      (H.position.y -= 3.18 * (1 - Math.cos(nt.rotation.z))),
      m(
        H,
        5383478,
        0,
        0,
        0,
        [
          [-0.41, 0.327, 0.556, 0.167],
          [-0.387, 0.33, 0.559, 0.167],
        ],
        8,
      ),
      m(
        H,
        c,
        0,
        0,
        0,
        [
          [-0.387, 0.33, 0.559, 0.167],
          [-0.29, 0.329, 0.559, 0.166],
        ],
        8,
      ),
      m(
        H,
        10625587,
        0,
        0,
        0,
        [
          [-0.29, 0.324, 0.554, 0.165],
          [-0.188, 0.314, 0.549, 0.161],
          [-0.147, 0.291, 0.483, 0.121],
          [0.076, 0.248, 0.292, -0.038],
        ],
        8,
      ));
    let et = [
      [-0.293, 0.327, 0.558, 0.165],
      [-0.186, 0.317, 0.553, 0.161],
      [-0.145, 0.294, 0.487, 0.121],
    ].map(([Rt, Z, j, T]) => {
      let Et = Z * 0.383,
        st = T + j * 0.924;
      return [
        [-0.218, Rt, 0.507],
        [-Et, Rt, st],
        [Et, Rt, st],
        [0.218, Rt, 0.507],
      ];
    });
    for (let Rt = 1; Rt < 3; Rt++)
      for (let Z = 0; Z < 3; Z++) {
        let j = et[Rt - 1],
          T = et[Rt];
        (p(H, c, ...j[Z], ...j[Z + 1], ...T[Z]),
          p(H, c, ...T[Z], ...j[Z + 1], ...T[Z + 1]));
      }
    for (let Rt = 0; Rt < 3; Rt++) {
      let Z = 0.323 + 0.078 * Rt,
        j = 0.017 - 0.051 * Rt;
      w(H, c, [-0.121, j, Z], [0.121, j, Z], 0.021);
    }
    w(_, 9984312, [B * 0.672, -0.155, 0.162], [B * 0.475, -0.488, 0.29], 0.023);
    let $ = f(L, "shoulder" + B, B * 0.82, 1.174, 0);
    m($, e, 0, 0, 0, [
      [-0.93, 0.246, 0.244],
      [-0.762, 0.286, 0.275],
      [-0.72, 0.234, 0.226],
      [-0.15, 0.237, 0.281],
      [0.089, 0.209, 0.211],
      [0.126, 0.134, 0.142],
    ]);
    let ut = f($, "elbow" + B, 0, -0.89, 0);
    (m(ut, r, 0, 0, 0, [
      [-0.89, 0.121, 0.121],
      [-0.39, 0.159, 0.176],
      [0, 0.17, 0.18],
    ]),
      m(ut, e, 0, 0, 0, [
        [-0.427, 0.238, 0.241],
        [-0.39, 0.265, 0.267],
        [-0.213, 0.282, 0.276],
        [-0.176, 0.227, 0.221],
        [0, 0.26, 0.26],
        [0.112, 0.196, 0.188],
      ]));
    let Tt = f(ut, "wrist" + B, 0, -0.865, 0);
    (Tt.scale.setScalar(1.185),
      m(
        Tt,
        r,
        0,
        0,
        0,
        [
          [-0.233, 0.178, 0.073],
          [-0.134, 0.183, 0.095],
          [0.016, 0.125, 0.11],
          [0.075, 0.096, 0.083],
        ],
        8,
      ));
    for (let Rt = 0; Rt < 4; Rt++) {
      let Z = f(Tt, "digit" + B + "_" + Rt, -B * (Rt - 1.5) * 0.081, -0.202, 0),
        j = [0.242, 0.266, 0.241, 0.188][Rt] * 1.12;
      m(
        Z,
        r,
        0,
        0,
        0,
        [
          [-j * 0.955, 0.033, 0.031, 0.076],
          [-j * 0.52, 0.043, 0.044, 0.015],
          [0.025, 0.046, 0.054],
        ],
        6,
      );
    }
    let At = f(Tt, "thumb" + B, B * 0.122, -0.082, 0.04);
    m(
      At,
      r,
      0,
      0,
      0,
      [
        [-0.211, 0.042, 0.044, 0.063],
        [-0.104, 0.061, 0.064],
        [0.045, 0.066, 0.059],
      ],
      6,
    );
  }
  let A = f(R, "head", 0, 0.44, 0.075);
  (A.scale.setScalar(t),
    m(
      A,
      r,
      0,
      0,
      0,
      [
        [0, 0.229, 0.234, 0.327],
        [0.115, 0.341, 0.308, 0.237],
        [0.351, 0.439, 0.427, 0.092],
        [0.644, 0.478, 0.463, 0.045],
        [1, 0.491, 0.469],
        [1.17, 0.329, 0.328],
      ],
      12,
    ),
    m(
      A,
      12349517,
      0,
      0,
      0,
      [
        [-0.046, 0.241, 0.244, 0.381],
        [0.09, 0.321, 0.302, 0.288],
        [0.22, 0.361, 0.316, 0.231],
      ],
      8,
    ));
  function I(B, nt) {
    let O = (nt * Math.PI) / 6,
      H = Math.sin(B),
      et = H * Math.cos(O),
      $ = -Math.cos(B);
    return [
      0.706 * H * Math.sin(O),
      0.68 + 0.773 * (et * 0.969 - $ * 0.247),
      -0.219 +
        0.649 * ($ * 0.969 + et * 0.247) -
        0.126 *
          Math.max(
            0,
            1 - Math.abs(0.68 + 0.773 * (et * 0.969 - $ * 0.247) - 0.84) / 0.32,
          ) *
          Math.min(1, Math.abs(H * Math.sin(O)) * 1.6) *
          Math.max(0, $ * 0.969 + et * 0.247 + 0.4) -
        0.139 *
          Math.max(
            0,
            1 - Math.abs(0.68 + 0.773 * (et * 0.969 - $ * 0.247) - 0.31) / 0.37,
          ) *
          Math.max(0, $ * 0.969 + et * 0.247 + 0.5),
    ];
  }
  let S = [1, 3, 6, 9, 11, 13],
    x = [0.351, 0.395, 0.33, 0.365, 0.382, 0.351],
    C = S.map((B, nt) => I(x[nt], B));
  for (let B = 0; B < 5; B++) {
    let nt = C[B],
      O = C[B + 1],
      H = S[B],
      et = S[B + 1];
    p(A, 14255448, ...I(0, 0), ...nt, ...O);
    for (let $ = H; $ < et; $++)
      ($ === H + 1 && p(A, o, ...nt, ...O, ...I(0.65, $)),
        p(A, o, ...($ === H ? nt : O), ...I(0.65, $), ...I(0.65, $ + 1)));
  }
  let z = [0.65, 1.08, 1.55, 2.04, 2.59, Math.PI];
  for (let B = 1; B < z.length; B++)
    for (let nt = 0; nt < 12; nt++) {
      let O = I(z[B - 1], nt),
        H = I(z[B - 1], nt + 1),
        et = I(z[B], nt),
        $ = I(z[B], nt + 1);
      (p(A, o, ...O, ...H, ...et),
        B < z.length - 1 && p(A, o, ...H, ...$, ...et));
    }
  for (let B = 0; B < 10; B++) {
    let nt = B * 0.6283;
    v(
      A,
      B % 2 ? o : 6102838,
      0.473 * Math.sin(nt),
      0.778 + 0.44 * Math.cos(nt),
      -0.596,
      0.219,
      0.225,
      0.194,
    ).rotation.z = nt;
  }
  for (let B of [-1, 1]) {
    (v(A, r, B * 0.479, 0.369, 0.059, 0.142, 0.159, 0.107),
      v(A, 12341048, B * 0.526, 0.37, 0.123, 0.068, 0.084, 0.049),
      M(A, o, B * 0.443, 0.631, 0.178, 0.124, 0.598, 0.118).rotation.set(
        -0.235,
        B * 0.295,
        -B * 0.078,
      ));
    let O = f(A, "eye" + B, B * 0.212, 0.573, 0.451);
    ((O.rotation.y = B * 0.394),
      (O.rotation.z = -B * 0.18),
      v(O, s, 0, 0, 0, 0.157, 0.117, 0.041),
      v(O, c, 0, 0, 0.014, 0.142, 0.099, 0.043),
      v(O, s, 0.027, 0.005, 0.051, 0.041, 0.067, 0.021),
      v(O, 13854017, 0, 0.056, 0.046, 0.16, 0.076, 0.044),
      w(O, o, [-0.126, 0.028, 0.075], [0.124, 0.016, 0.075], 0.014));
    let H = f(A, "brow" + B, B * 0.225, B < 0 ? 0.808 : 0.766, 0.431);
    ((H.rotation.y = B * 0.37), M(H, s, 0, 0, 0, 0.332, 0.092, 0.087));
    for (let et = 0; et < 5; et++) {
      let $ = B * [0.398, 0.598, 0.676, 0.649, 0.48][et];
      v(
        A,
        et % 2 ? 6299704 : o,
        $,
        0.14 + et * 0.239,
        -0.311 + et * 0.071 - (et === 1 ? 0.069 : 0),
        0.258,
        0.233,
        0.278,
      ).rotation.set(0.24 * et, 0.41 * et, B * 0.483);
    }
  }
  for (let B = -2; B <= 2; B++)
    v(
      A,
      o,
      B * 0.226,
      1.305 - 0.049 * B * B + (B % 2) * 0.044,
      -0.111,
      0.256,
      0.239,
      0.361,
    ).rotation.z = 0.62;
  let F = m(
      A,
      r,
      0,
      0,
      0,
      [
        [0.329, 0.087, 0.085, 0.568],
        [0.405, 0.16, 0.212, 0.666],
        [0.709, 0.042, 0.059, 0.461],
      ],
      5,
    ),
    V = 0.821,
    J = [],
    X = [],
    rt = F.geometry.toNonIndexed().attributes.position,
    q = (B) => {
      for (let nt = 2; nt < B.length; nt++)
        X.push(...B[0].toArray(), ...B[nt - 1].toArray(), ...B[nt].toArray());
    };
  for (let B = 0; B < rt.count; B += 3) {
    let nt = [0, 1, 2].map((H) => new P().fromBufferAttribute(rt, B + H)),
      O = [];
    (nt.forEach((H, et) => {
      let $ = nt[(et + 1) % 3];
      if ((H.z <= V && O.push(H), H.z > V != $.z > V)) {
        let ut = H.clone().lerp($, (V - H.z) / ($.z - H.z));
        ((ut.z = V),
          O.push(ut),
          J.some((Tt) => Tt.distanceTo(ut) < 1e-6) || J.push(ut));
      }
    }),
      q(O));
  }
  let at = J.reduce((B, nt) => B.add(nt), new P()).divideScalar(J.length),
    ft = (B) => Math.atan2(B.y - at.y, B.x - at.x);
  (J.sort((B, nt) => ft(B) - ft(nt)),
    q([at, ...J, J[0]]),
    F.geometry.dispose(),
    (F.geometry = new le()),
    F.geometry.setAttribute("position", new Zt(X, 3)),
    F.geometry.computeVertexNormals());
  for (let B = 0; B < 44; B++) {
    let nt = ((B % 11) - 5) * 0.224,
      O = 0.066 + Math.floor(B / 11) * 0.057;
    v(
      A,
      9192244,
      Math.sin(nt) * (0.289 + O * 0.464),
      O,
      0.249 + (0.336 - O * 0.141) * Math.cos(nt),
      0.009,
      0.012,
      0.009,
    );
  }
  let ht = f(A, "mouth", 0, 0.198, 0.57);
  for (let B of [-1, 1])
    w(ht, s, [0, 0.012, 0.017], [B * 0.175, -0.027, -0.036], 0.016);
  return (
    v(ht, s, 0, -0.004, 0, 0.151, 0.02, 0.031),
    Al(
      A,
      { joint: f, mesh: g, rod: w, oval: v },
      { trim: n, dark: s, ivory: c },
    ),
    batchRigidParts(l),
    { root: l, joints: h }
  );
}
function mergeGeometries(parts) {
  const g = new T.BufferGeometry();
  for (const k of ["position", "normal", "color"])
    g.setAttribute(
      k,
      new T.Float32BufferAttribute(
        parts.flatMap((p) => Array.from(p.attributes[k].array)),
        3,
      ),
    );
  return g;
}
// Preserve the joint hierarchy while baking rigid details into vertex colors.
function batchRigidParts(root) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  });
  const discarded = new Set();
  function visit(group) {
    const parts = [];
    for (const node of [...group.children]) {
      if (!node.isMesh) {
        visit(node);
        continue;
      }
      node.updateMatrix();
      const g = node.geometry.index
        ? node.geometry.toNonIndexed()
        : node.geometry;
      g.applyMatrix4(node.matrix);
      const pos = g.getAttribute("position"),
        colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++)
        node.material.color.toArray(colors, 3 * i);
      const part = new T.BufferGeometry();
      part.setAttribute("position", pos);
      part.setAttribute("normal", g.getAttribute("normal"));
      part.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(part);
      group.remove(node);
      discarded.add(node.material);
      node.geometry.dispose();
    }
    if (parts.length) group.add(new T.Mesh(mergeGeometries(parts), material));
  }
  visit(root);
  discarded.forEach((m) => m.dispose());
}
