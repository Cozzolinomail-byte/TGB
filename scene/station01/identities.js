import { column } from "./supports.js";
import {hellRoofCornerRadius} from "./hell-corner.js";
import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

// The four silhouettes share the same shop, moving doors and pump islands.
export function signatureRoof(box, id, name, x, z, w, d, y) {
  const shop = name === "Tetto negozio";
  if (name === "Tetto rimessa" && id !== "hell") return false;
  function slab(label, a, b, h, base, dx = 0, dz = 0) {
    return box(label, x + dx, z + dz, a, b, h, base, "roof");
  }
  function folded(label, width, depth, base, rise, thick, inverted) {
    const half = width / 2;
    for (const s of [-1, 1]) {
      const panel = slab(
        label,
        Math.hypot(half, rise),
        depth,
        thick,
        base + rise / 2,
        (s * half) / 2,
      );
      panel.rotation.z = (inverted ? 1 : -1) * s * Math.atan2(rise, half);
    }
  }
  if (id === "fossil") {
    if (shop) {
      slab("Cornicione diner", w + 0.5, d + 0.85, 0.25, y, 0, 0.2);
      folded("Falda diner", w + 0.55, d + 0.95, y + 0.18, 1.65, 0.27, false);
      const shape = new T.Shape();
      shape.moveTo(-w / 2, 0);
      shape.lineTo(0, 1.57);
      shape.lineTo(w / 2, 0);
      shape.closePath();
      for (const s of [-1, 1]) {
        const g = slab("Frontone", 1, 1, 1, y - 0.28, 0, s * (d / 2 - 0.1));
        g.geometry = new T.ExtrudeGeometry(shape, {
          depth: 0.12,
          bevelEnabled: false,
        });
        for (const sign of [-1, 1]) {
          const strut = slab(
            "Costola diner",
            0.2,
            0.32,
            2.1,
            y - 0.29,
            sign * 3.4,
            (s * d) / 2 + s * 0.3,
          );
          strut.rotation.z = sign * 0.33;
        }
      }
    } else {
      slab(name, w, d, 0.38, y);
      slab("Gronda a gradino", w - 0.3, d - 0.3, 0.14, y + 0.38);
      slab("Bordo pensilina", w, d, 0.12, y + 0.52);
    }
  } else if (id === "exx") {
    const span = shop ? w + 0.72 : w;
    const rise = (1.55 * span) / 9;
    slab("Canale centrale", 0.38, d, 0.27, y);
    folded(
      "Falde inverse",
      span,
      d + (shop ? 1 : 0),
      y + 0.08,
      rise,
      0.29,
      true,
    );
    if (shop) {
      // Close the gables under the two wings without modifying the canopy.
      const slope = rise / (span / 2);
      const gable = new T.Shape();
      gable.moveTo(-w / 2, 0);
      gable.lineTo(-w / 2, (w / 2) * slope);
      gable.lineTo(0, 0.01);
      gable.lineTo(w / 2, (w / 2) * slope);
      gable.lineTo(w / 2, 0);
      gable.closePath();
      for (const sign of [-1, 1]) {
        const face = slab(
          "Frontone inverso",
          1,
          1,
          1,
          y - 0.5,
          0,
          sign * (d / 2 - 0.08) - 0.08,
        );
        face.geometry = new T.ExtrudeGeometry(gable, {
          depth: 0.16,
          bevelEnabled: false,
        });
        slab(
          "Chiusura laterale",
          0.16,
          d,
          (w / 2) * slope - 0.07,
          y,
          sign * (w / 2 - 0.08),
        );
      }
    }
  } else if (id === "gasino") {
    if (shop) {
      slab(name, w + 0.2, d + 0.25, 0.32, y);
      for (let i = 0; i < 3; i++)
        slab(
          "Portale a gradoni",
          3.9 - i * 0.65,
          1.7 - i * 0.28,
          0.36,
          y + 0.32 + i * 0.36,
          0.45,
          d / 2,
        );
    } else {
      const radius = d / 2;
      function disc(label, r, base, h) {
        slab(label, 1, 1, 1, base + h / 2 - 0.5).geometry =
          new T.CylinderGeometry(r, r, h, 64);
      }
      disc("Fiche · base", radius, y, 0.16);
      disc("Fiche · anima", radius - 0.15, y + 0.16, 0.61);
      disc("Fiche · bordo", radius, y + 0.77, 0.15);
      disc("Fiche · faccia", radius - 0.86, y + 0.92, 0.07);
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 10;
        const panel = slab(
          "Fiche · settore",
          0.9,
          0.8,
          0.82,
          y + 0.16,
          (radius - 0.39) * Math.sin(a),
          (radius - 0.39) * Math.cos(a),
        );
        panel.rotation.y = a;
      }
    }
  } else if (id === "hell") {
    if (name==="Tetto rimessa") {
      // Continuous trapezoidal metal profile running along the wash lane.
      const width=w+.12, depth=d+.36, pitch=width/16;
      const profile=new T.Shape();
      profile.moveTo(-width/2,0);
      profile.lineTo(-width/2,.12);
      for(let i=0;i<16;i++){
        const start=-width/2+i*pitch;
        for(const [u,v] of [[.28,.12],[.4,.19],[.6,.19],[.72,.12],[1,.12]])
          profile.lineTo(start+u*pitch,v);
      }
      profile.lineTo(width/2,0);
      profile.closePath();
      const sheet=slab(name,1,1,1,y-.5);
      sheet.geometry=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false}).translate(0,0,-depth/2);
      sheet.userData.corrugated=true;
      return true;
    }
    const a=w/2+(shop?.28:0),b=d/2+(shop?.28:0);
    const r=Math.min(.68,a*.35,b*.35),height=.815,trim=.085;
    const s=new T.Shape();
    const corner=shop?hellRoofCornerRadius:r;
    s.moveTo(-a+corner,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
    s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
    s.lineTo(-a,-b+corner);
    if(shop)s.absarc(-a+corner,-b+corner,corner,Math.PI,Math.PI*1.5,false);
    else s.quadraticCurveTo(-a,-b,-a+r,-b);
    s.closePath();
    function band(label,base,thickness,isTrim=false){
      const m=slab(label,1,1,1,base-.5);
      m.geometry=new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:8}).rotateX(-Math.PI/2);
      m.userData.hellRoofTrim=isTrim;
      m.userData.hellSmoothRoof=true;
      if(!isTrim){
        const g=m.geometry, normals=g.attributes.normal;
        g.clearGroups();
        let start=0,previous=-1;
        for(let i=0;i<normals.count;i+=3){
          const material=normals.getY(i)>.95?1:0;
          if(material!==previous){
            if(i>start)g.addGroup(start,i-start,previous);
            start=i;previous=material;
          }
        }
        g.addGroup(start,normals.count-start,previous);
        m.userData.hellBitumen=true;
      }
    }
    band(name+" · fascia rossa",y,trim,true);
    band(name,y+trim,height-trim);
  } else return false;
  return true;
}

export function forks(box, z, height) {
  column(box, "Fusto a Y", 0, z, 0.54, 0.52, height - 1.95);
  for (const sign of [-1, 1]) {
    const arm = box(
      "Braccio a Y",
      sign * 1.6,
      z,
      Math.hypot(3.2, 2),
      0.49,
      0.4,
      height - 1.42,
      "trim",
    );
    arm.rotation.z = sign * Math.atan2(2, 3.2);
    box("Piastra a Y", sign * 3.2, z, 0.67, 0.54, 0.12, height - 0.12, "trim");
  }
}

// Planar reflection only on the outward face. The glass behind it stays transparent.
export function mirrorPanes(scene, world) {
  const panes = [];
  let interacting=false;
  for (const m of world.parts) {
    if (m.userData.kind !== "glass" || m.name.includes("scaldavivande") || m.userData.hellCorner)
      continue;
    const side = m.scale.z > m.scale.x;
    const plane = new Reflector(
      new T.PlaneGeometry(side ? m.scale.z : m.scale.x, m.scale.y),
      {
        textureWidth: 384,
        textureHeight: 384,
        multisample: 0,
        color: 0x55555b,
        clipBias: 0.003,
      },
    );
    plane.rotation.y = side ? (Math.sign(m.position.x) * Math.PI) / 2 : 0;
    const render = plane.onBeforeRender;
    let lastUpdate=-Infinity;
    plane.onBeforeRender = function(renderer,scene,camera,...args){
      if(camera.isOrthographicCamera||renderer.getRenderTarget())return;
      const now=performance.now();
      // Keep the existing mirror texture while orbiting; refresh at most ~10Hz.
      // At rest and in exploration use the original full-rate reflection.
      if(interacting&&now-lastUpdate<100)return;
      lastUpdate=now;
      return render.call(this,renderer,scene,camera,...args);
    };
    scene.add(plane);
    panes.push({ m, plane, side });
  }
  return (camera, moving=false) => {
    interacting=moving;
    for (const { m, plane, side } of panes) {
      plane.position.copy(m.position);
      if (side) plane.position.x += Math.sign(m.position.x) * 0.026;
      else plane.position.z += m.name === "Ingresso" ? 0.031 : 0.026;
      plane.visible =
        !camera.isOrthographicCamera &&
        (side
          ? (camera.position.x - plane.position.x) * Math.sign(m.position.x)
          : camera.position.z - plane.position.z) > 0.01;
    }
  };
}
