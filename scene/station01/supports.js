import { CylinderGeometry } from "three";

// Reference elevations are the actual paving and the underside of the roof.
export const pavement = -0.005;
export function column(box, name, x, z, w, d, top) {
  return box(name, x, z, w, d, top - pavement, pavement);
}
export function pedestal(box, x, z, h) {
  const mast = column(box, "Palo fiche", x, z, 0.82, 0.82, h - 0.84);
  mast.geometry = new CylinderGeometry(0.5, 0.5, 1, 16);
  const crown = box("Calice fiche", x, z, 1, 1, 0.68, h - 0.84, "trim");
  crown.geometry = new CylinderGeometry(1.47, 0.41, 1, 16);
  const seat = box("Appoggio fiche", x, z, 1, 1, 0.16, h - 0.16, "trim");
  seat.geometry = new CylinderGeometry(1.55, 1.55, 1, 32);
}
export function spine(box, start, end, pumpZ, lane, h) {
  const bottom = h - 0.36;
  box(
    "Trave di colmo rovesciato",
    0,
    (start + end) / 2,
    0.36,
    end - start - 0.14,
    0.36,
    bottom,
    "trim",
  );
  for (const z of [pumpZ + 3.1, lane + 3.44]) {
    column(box, "Montante centrale", 0, z, 0.38, 0.42, bottom - 0.15);
    box("Sella centrale", 0, z, 0.36, 0.66, 0.15, bottom - 0.15, "trim");
  }
}
