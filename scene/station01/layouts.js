// Fixed datum at the rear right corner (7.5, -6), metres.
export const layouts = {
  "01": {
    width: 15,
    depth: 12,
    bath: 5.5,
    rear: 4,
    gw: 6,
    gd: 8,
    entry: 2.2,
    setback: 9,
    gap: 10,
  },
  "02": {
    width: 12,
    depth: 9,
    bath: 3.5,
    rear: 3,
    gw: 4.5,
    gd: 6.5,
    entry: 2.4,
    setback: 6,
    gap: 7,
  },
  "03": {
    canopyHeight: 5.5,
    canopyWidth: 9,
    frontOverhang: 1.9,
    rearOverhang: 3.8,
    width: 10,
    depth: 8,
    bath: 3,
    rear: 3,
    gw: 4.5,
    gd: 6,
    entry: 2.95,
    setback: 4.8,
    gap: 6.8,
  },
};
// Approved stylized truck V03 and lower canopy shared by Station Master 04 and all four identities.
layouts["04"] = { ...layouts["03"], roadside: true, canopyHeight: 4.95, truckShorten: 7, truckHeight: 3.65, truckWidthScale: 0.90, traffic: { roadZ:26, roadWidth:7.4, entryX:14.5, exitX:-14.5, drivewayWidth:7, direction:-1 } };
for (const id of ["fossil", "hell", "gasino", "exx"]) {
  layouts[id] = {
    ...layouts["04"],
    identity: id,
    sign: id === "exx" ? -1 : 1,
    gw: id === "hell" ? 6.5 : layouts["04"].gw,
    ...(id==="hell"?{rearOverhang:4.55,canopyWidth:9.18,landingDepth:2.55,stairsX:3.0}:{}),
    ramp: id === "hell" ? 10.75 : id === "fossil" ? -4.6 : null,

  };
}
export function dimensions(id) {
  const spec = layouts[id],
    { width, depth, bath, rear, gd, setback, gap } = spec;
  const left = 7.5 - width,
    front = depth - 6,
    pumpZ = front + setback;
  return {
    sign: 1,
    ...spec,
    left,
    front,
    divider: left + bath,
    split: rear - 6,
    garageFront: gd - 5.5,
    pumpZ,
    lane: pumpZ + gap,
    ...(spec.traffic?{entrance:{x:id==="hell"?21.4:spec.traffic.entryX,z:id==="hell"?(20.1+spec.traffic.roadZ-spec.traffic.roadWidth/2)/2:pumpZ+gap,yaw:Math.PI/2},exit:{x:spec.traffic.exitX,z:pumpZ+gap}}:{}),
  };
}
