import { Box3, Ray, Vector3, MathUtils } from "three";

// Keep the azimuth fixed so walking relative to the camera stays predictable.
export function followCamera(parts) {
  const obstacles = parts.flatMap(mesh => mesh.userData.cameraBounds
    ? mesh.userData.cameraBounds.map(bounds=>({box:bounds.clone().expandByScalar(.105)}))
    : [{mesh,box:new Box3()}]);
  const ray = new Ray(),
    hit = new Vector3();
  let radius = Infinity,
    tilt = 0;
  function clearance(angle, yaw, limit) {
    ray.direction.setFromSphericalCoords(1, Math.PI / 2 - angle, yaw);
    for (const { box } of obstacles) {
      if (ray.intersectBox(box, hit))
        limit = Math.min(limit, hit.distanceTo(ray.origin));
    }
    return limit;
  }
  return function position(camera, focus, yaw, pitch, distance, dt) {
    for (const { mesh, box } of obstacles) {
      if(mesh) box.setFromObject(mesh).expandByScalar(0.105);
    }
    ray.origin.copy(focus);
    // Near a vertical surface raise the boom instead of pushing into Parker.
    const horizontal = clearance(0, yaw, 3);
    const required = Math.acos(Math.min(1, horizontal / 2.85));
    tilt = Math.max(required, MathUtils.damp(tilt, required, 7, dt));
    let angle = Math.max(pitch, tilt);
    let limit = clearance(angle, yaw, distance);
    // At a lintel prefer a shallower view through the doorway.
    if (limit < 1.85) {
      for (const candidate of [0.25, 0.1, 1.52]) {
        const available = clearance(candidate, yaw, distance);
        if (available > limit) {
          limit = available;
          angle = candidate;
        }
        if (limit >= 2.4) break;
      }
    }
    radius = Number.isFinite(radius)
      ? Math.min(limit, MathUtils.damp(radius, limit, 5, dt))
      : limit;
    camera.position
      .setFromSphericalCoords(radius, Math.PI / 2 - angle, yaw)
      .add(focus);
    camera.fov = MathUtils.clamp(
      MathUtils.radToDeg(2 * Math.atan(1.34 / radius)),
      43,
      78,
    );
    camera.updateProjectionMatrix();
  };
}
