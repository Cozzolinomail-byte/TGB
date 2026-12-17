import { studio } from "./shapes.js";
import { face } from "./face.js";
var skin = 12673336,
  gold = 16758041,
  pink = 14288731,
  red = 12783659;
export function Consuelo() {
  let s = studio(),
    { joint: t, joints: e, form: n, ball: i, line: r, ring: a } = s,
    o = t(null, "root"),
    c = t(o, "pelvis", 0, 3.65),
    l = t(c, "body", 0, 0.54);
  l.rotation.z = -0.055;
  let h = t(l, "neck", 0, 1.43);
  h.rotation.x = -0.075;
  h.rotation.z = 0.09;
  (n(h, skin, [
    [0, 0.256, 0.218],
    [0.24, 0.2, 0.207],
    [0.56, 0.244, 0.254, 0.05],
  ]),
    face(s, t(h, "head", 0, 0.84, 0.065), skin, gold),
    n(
      l,
      pink,
      [
        [0.436, 0.592, 0.402],
        [0.508, 0.618, 0.425],
        [0.72, 0.679, 0.444],
        [0.871, 0.699, 0.418],
      ],
      16,
    ),
    n(
      l,
      9831486,
      [
        [0.414, 0.593, 0.406],
        [0.48, 0.614, 0.427],
      ],
      16,
    ));
  for (let d of [-1, 1]) {
    let u = d * 0.314;
    (i(l, skin, u, 0.933, 0.285, 0.32, 0.3, 0.29, 12),
      n(
        l,
        pink,
        [
          [0.474, 0.261, 0.212, 0.19, u * 0.89],
          [0.591, 0.344, 0.275, 0.27, u],
          [0.814, 0.37, 0.33, 0.29, u],
          [0.955, 0.32, 0.29, 0.3, u * 1.135],
          [1.134, 0.136, 0.178, 0.354, u * 1.48],
          [1.21, 0.061, 0.071, 0.352, u * 1.62],
        ],
        12,
      ),
      r(
        l,
        pink,
        [
          [d * 0.49, 1.115, 0.466],
          [d * 0.49, 1.343, 0.25],
          [d * 0.49, 1.427, 0],
          [d * 0.49, 1.34, -0.25],
          [d * 0.422, 0.815, -0.36],
        ],
        0.052,
      ));
    for (let f = 0; f < 30; f++) {
      let m = ((f % 8) - 3.5) * 0.298,
        _ = Math.floor(f / 8) * 0.094 + 0.65,
        g = (_ - 0.591) / 0.223,
        p =
          _ < 0.814
            ? 0.27 + 0.02 * g + (0.275 + 0.055 * g) * Math.cos(m)
            : 0.29 + 0.31 * Math.cos(m);
      i(
        l,
        [16733839, 16755909, 16003449, 16772594, 16267382][f % 5],
        u + d * (0.348 + 0.038 * Math.min(1, g)) * Math.sin(m),
        _,
        p - 0.009,
        0.021,
        0.022,
        0.021,
        5,
      );
    }
    (leg(s, c, d), arm(s, l, d));
  }
  const finish = { value: 1 };
  const styled = new Set();
  o.traverse((m) => {
    if (
      !m.isMesh ||
      styled.has(m.material) ||
      m.material.color.getHex() !== skin
    )
      return;
    styled.add(m.material);
    m.material.customProgramCacheKey = () => "consuelo-gold-v25";
    m.material.onBeforeCompile = (shader) => {
      shader.uniforms.goldFinish = finish;
      shader.fragmentShader =
        "uniform float goldFinish;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        #if NUM_DIR_LIGHTS > 0
          vec3 viewer=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
          float glint=0.0;
          for(int k=0;k<NUM_DIR_LIGHTS;k++){
            vec3 L=directionalLights[k].direction;
            float facing=max(dot(normal,L),0.);
            float h=max(dot(normal,normalize(viewer+L)),0.);
            float energy=dot(directionalLights[k].color, vec3(.299,.587,.114));
            glint+=energy*facing*(.088*pow(h,13.)+.145*pow(h,56.));
          }
          outgoingLight+=goldFinish*glint*vec3(1.,.57,.108);
        #endif
        #include <opaque_fragment>
      `,
        );
    };
  });
  return {
    root: o,
    joints: e,
    setGold: (on) => {
      finish.value = on ? 1 : 0;
    },
  };
}
function leg({ joint: s, form: t, ball: e, line: n }, i, r) {
  let a = s(i, "hip" + r, r * 0.39, -0.222);
  a.rotation.z = r === 1 ? 0.1 : -0.035;
  let o = s(a, "knee" + r, 0, -1.52, 0.04);
  let c = s(o, "ankle" + r, 0, -1.398, -0.07);
  for (let l = 0; l < 5; l++)
    e(
      c,
      skin,
      r * (l - 2) * 0.078,
      -0.372,
      0.657 - l * 0.016,
      0.049,
      0.061,
      0.092,
    );
  (t(c, red, [
    [-0.51, 0.2, 0.2, 0.32],
    [-0.43, 0.205, 0.24, 0.31],
    [-0.32, 0.19, 0.24, 0.27],
    [-0.19, 0.15, 0.19, 0.05],
    [-0.107, 0.145, 0.154, -0.053],
  ]),
    t(c, red, [
      [-0.51, 0.205, 0.25, 0.49],
      [-0.39, 0.224, 0.27, 0.49],
    ]),
    t(c, red, [
      [-0.51, 0.145, 0.15, -0.075],
      [-0.34, 0.153, 0.16, -0.075],
      [-0.114, 0.126, 0.133, -0.068],
    ]),
    n(
      c,
      red,
      [
        [-0.202, -0.448, 0.504],
        [-0.192, -0.321, 0.5],
        [0, -0.256, 0.5],
        [0.192, -0.321, 0.5],
        [0.202, -0.448, 0.504],
      ],
      0.052,
    ),
    t(c, red, [
      [-0.04, 0.153, 0.187, 0.01],
      [0.035, 0.147, 0.165],
    ]),
    e(c, gold, r * 0.147, 0, 0, 0.044));
}
function arm({ joint: s, form: t, ball: e, ring: n }, i, r) {
  let a = s(i, "shoulder" + r, r * 0.64, 1.3);
  a.rotation.z = r === 1 ? 0.83 : -0.12;
  a.scale.y = 1.12;
  t(
    a,
    skin,
    [
      [-0.924, 0.156, 0.165],
      [-0.68, 0.19, 0.21],
      [-0.43, 0.235, 0.25, 0.025],
      [-0.23, 0.226, 0.237],
      [0, 0.235, 0.235],
      [0.105, 0.21, 0.205],
      [0.2, 0.12, 0.14],
    ],
    12,
  );
  let o = s(a, "elbow" + r, 0, -0.907);
  o.scale.y = 1.07;
  ((o.rotation.x = -0.129),
    (o.rotation.z = r === 1 ? -2.03 : 0.12),
    e(o, skin, 0, 0, 0, 0.161),
    t(o, skin, [
      [-0.827, 0.106, 0.116],
      [-0.604, 0.135, 0.145],
      [-0.32, 0.19, 0.194],
      [-0.16, 0.19, 0.195],
      [0, 0.154, 0.158],
    ]));
  for (let h = 0; h < 1; h++)
    n(o, gold, 0, -0.76 + h * 0.073, 0, 0.133, 0.017).rotation.x = 1.57;
  let c = s(o, "wrist" + r, 0, -0.812);
  c.scale.set(1.12, 1.22, 1.17);
  c.rotation.z = r === 1 ? 0.82 : 0;
  t(c, skin, [
    [-0.273, 0.081, 0.152],
    [-0.13, 0.098, 0.159],
    [0.028, 0.1, 0.113],
  ]);
  for (let h = 0; h < 4; h++) {
    let d = s(c, "digit" + r + "_" + h, 0, -0.236, 0.106 - h * 0.07),
      u = [0.29, 0.32, 0.28, 0.22][h];
    (t(
      d,
      skin,
      [
        [-u, 0.026, 0.023, 0, r * 0.019],
        [-u * 0.52, 0.04, 0.034, 0, r * 0.006],
        [0, 0.052, 0.04],
      ],
      7,
    ),
      e(d, red, r * 0.026, -u + 0.02, 0, 0.021, 0.058, 0.031),
      h === 2 && (n(d, gold, 0, -0.076, 0, 0.049, 0.012).rotation.x = 1.57));
  }
  let l = s(c, "thumb" + r, -r * 0.018, -0.111, 0.126);
  ((l.rotation.x = -0.51), e(l, skin, 0, -0.087, 0, 0.064, 0.136, 0.057));
}
