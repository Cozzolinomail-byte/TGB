import * as T from "three";
import { world, V } from "./rig.js";

// Shared by Prove 03 and playable scenes. Keep the timing per actor.
export function gestures(scene) {
  let timer;
  const butts = [];
  function touch(actor, hot) {
    if (
      (hot === "hand" || hot === "cig") &&
      actor.getState().state === "hand"
    ) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
        return actor.playAction("stamp");
      }
      timer = setTimeout(() => {
        timer = null;
        actor.playAction("throw");
      }, 325);
      return true;
    }
    if (hot) return actor.touch(hot);
    if (actor.getState().seat) return actor.playAction("stand");
    return false;
  }
  function land(actor, lit) {
    const c = actor.joints.cigarette,
      butt = c.clone();
    butt.userData.ignore = true;
    butt.position.copy(world(c));
    butt.quaternion.copy(c.getWorldQuaternion(new T.Quaternion()));
    butt.scale.copy(c.getWorldScale(V()));
    butt.getObjectByName("ember").visible = lit;
    butt.getObjectByName("smoke").visible = lit;
    scene.add(butt);
    butts.push({ butt, life: lit ? 5 : 0 });
    if (butts.length > 12) scene.remove(butts.shift().butt);
  }
  function update(dt) {
    for (const entry of butts)
      if (entry.life > 0 && (entry.life -= dt) <= 0) {
        entry.butt.getObjectByName("ember").visible = false;
        entry.butt.getObjectByName("smoke").visible = false;
      }
  }
  return { touch, land, update };
}

export function eyes(actor, camera, pan, tilt) {
  const status = actor.getState();
  camera.position
    .copy(world(actor.joints["eye1"]))
    .lerp(world(actor.joints["eye-1"]), 0.5);
  const heading = actor.root.rotation.y + pan;
  // Keep head turns and side-to-side gait out of first-person travel.
  if (!status.seat && status.action !== "car" && status.action !== "stand") {
    camera.position.x = actor.root.position.x;
    camera.position.z = actor.root.position.z;
  }
  camera.lookAt(
    camera.position
      .clone()
      .add(V(Math.sin(heading), -Math.tan(0.16 + tilt), Math.cos(heading))),
  );
}
