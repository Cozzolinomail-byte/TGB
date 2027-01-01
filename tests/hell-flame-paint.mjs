import assert from "node:assert/strict";
import * as T from "three";
import {pumpGraphics} from "../scene/station01/hell-palette.js";

const root=new T.Group();
const ink=new T.MeshBasicMaterial({map:new T.Texture(),alphaTest:.25});
ink.name="HELLS_flames_graphic";
ink.map.wrapT=T.RepeatWrapping;
for(let side=0;side<4;side++){
  const g=new T.PlaneGeometry();
  g.deleteAttribute("normal");
  root.add(new T.Mesh(g,ink));
}
pumpGraphics(root);
const paint=root.children[0].material;
assert(paint.isMeshStandardMaterial);
assert.equal(paint.emissive.getHex(),0);
assert.equal(paint.map.wrapT,T.ClampToEdgeWrapping);
assert.equal(paint.alphaTest,.25);
for(const mesh of root.children){
  assert.equal(mesh.material,paint);
  assert(mesh.receiveShadow);
  assert.equal(mesh.geometry.attributes.normal.getZ(0),1);
}
console.log("Shared flame paint, edge sampling, alpha mask and normals OK");
