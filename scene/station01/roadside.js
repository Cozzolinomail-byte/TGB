import { Shape, ExtrudeGeometry } from "three";

// Folded fascia, made of three stepped courses with clipped corners.
export function roadsideRoof(box, name, x, z, w, d, y) {
  function layer(label, x, z, w, d, h, base) {
    return box(label, x, z, w, d, h, base, "roof");
  }
  function course(label, width, depth, base, h, c) {
    const slab = layer(label, x, z, width, depth, h, base);
    const a = width / 2,
      b = depth / 2;
    const outline = new Shape();
    outline.moveTo(-a + c, -b);
    for (const [u, v] of [
      [a - c, -b],
      [a, -b + c],
      [a, b - c],
      [a - c, b],
      [-a + c, b],
      [-a, b - c],
      [-a, -b + c],
    ])
      outline.lineTo(u, v);
    outline.closePath();
    slab.scale.setScalar(1);
    slab.geometry = new ExtrudeGeometry(outline, {
      depth: h,
      bevelEnabled: false,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, -h / 2, 0);
  }
  if (name === "Tetto rimessa") {
    layer(name, x, z, w, d, 0.13, y);
    for (let i = 0; i < 9; i++)
      layer(
        "Giunto lamiera",
        x - w / 2 + ((i + 0.5) * w) / 9,
        z,
        0.048,
        d,
        0.065,
        y + 0.13,
      );
    layer("Scossalina", x, z + d / 2, w, 0.15, 0.19, y);
    for (const offset of [-1.6, -0.55, 0.55, 1.6]) {
      layer(
        "Mensola portone",
        x + offset,
        z + d / 2 + 0.24,
        0.105,
        0.56,
        0.14,
        y - 0.16,
      );
    }
    layer("Visiera portone", x, z + d / 2 + 0.32, w, 0.72, 0.09, y - 0.02);
    return;
  }
  const canopy = name === "Pensilina";
  if (!canopy) {
    // Project chiefly over the storefront, keep the service side flush.
    z += 0.36;
    d += 0.84;
    x -= 0.12;
    w += 0.32;
  }
  const cut = canopy ? 0.64 : 0.32;
  const band = canopy ? 0.54 : 0.38;
  course(name, w - 0.22, d - 0.22, y, 0.13, cut - 0.08);
  course("Fascia · " + name, w, d, y + 0.13, band, cut);
  course("Gola · " + name, w - 0.17, d - 0.17, y + 0.13 + band, 0.085, cut);
  course("Bordo · " + name, w, d, y + 0.215 + band, 0.095, cut);
}
