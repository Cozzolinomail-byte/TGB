import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
// The same low-poly seating and tables are used in HELL'S and in the DAM viewer.
// Local coordinates for the booth are measured from its rear-left corner.
export const boothFootprints=[[.875,.31,.875,.31],[.31,2.38,.31,1.76]];
const vinyl=new T.MeshPhysicalMaterial({color:0xc71b22,roughness:.22,clearcoat:.85,clearcoatRoughness:.22});
const base=new T.MeshStandardMaterial({color:0x151519,roughness:.72});
const lacquer=new T.MeshPhysicalMaterial({color:0x121215,roughness:.18,clearcoat:1,clearcoatRoughness:.16});
const edge=new T.MeshStandardMaterial({color:0xa8a6a2,roughness:.46,metalness:.25});
const shadowRed=new T.MeshPhysicalMaterial({color:0x9e131b,roughness:.3,clearcoat:.65});
function bevel(w,h,d,c=.025){
 const a=w/2-c,b=h/2-c,s=new T.Shape();
 s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
 return new T.ExtrudeGeometry(s,{depth:d-2*c,bevelEnabled:true,bevelSize:c,bevelThickness:c,bevelSegments:1,steps:1,curveSegments:1}).translate(0,0,-d/2+c);
}
function collector(group){
 const batches=new Map();
 function add(g,mat,x,y,z,yaw=0){
  if(g.index)g=g.toNonIndexed();
  g.rotateY(yaw).translate(x,y,z);
  if(!batches.has(mat))batches.set(mat,[]);
  batches.get(mat).push(g);
 }
 function finish(){for(const [mat,gs] of batches){
  const m=new T.Mesh(mergeGeometries(gs),mat);m.castShadow=m.receiveShadow=true;group.add(m);
 }}
 return {add,finish};
}
export function dinerBooth(group){
 const {add,finish}=collector(group);
 // Rear length 1.75 m, left return 4.14 m; no armrests, no buttons.
 const d=.62;
 function run(length,ox,oz,yaw,corner=false){
  function put(g,mat,x,y,z){add(g,mat,ox+x*Math.cos(yaw)+z*Math.sin(yaw),y,oz-x*Math.sin(yaw)+z*Math.cos(yaw),yaw)}
  put(new T.BoxGeometry(length-.04,.16,d-.035),base,length/2,.08,d/2);
  put(bevel(length,.25,d,.015),shadowRed,length/2,.285,d/2);
  put(bevel(length,.13,d-.035,.027),vinyl,length/2,.475,d/2+.012);
  // One backing slab and regular vertical upholstered flutes.
  put(bevel(length,.82,.16,.02),shadowRed,length/2,.91,.08);
  const n=Math.max(1,Math.round(length/.205)),pitch=length/n;
  for(let i=0;i<n;i++)put(bevel(pitch-.012,.78,.12,.026),vinyl,(i+.5)*pitch,.935,.155);
 }
 run(1.75,0,0,0);
 // A perpendicular run joins the first one without a gap in the seat.
 run(3.52,0,4.14,Math.PI/2);
 // Close the rear corner of the perpendicular backrest (seat/base already covered).
 add(bevel(.19,.82,.62,.018),shadowRed,.095,.91,.31);
 for(let i=0;i<3;i++)add(bevel(.12,.78,.19,.023),vinyl,.17,.935,(i+.5)*.205,0);
 // Subtle end piping, as on the photographic reference.
 add(new T.BoxGeometry(.012,.012,.48),edge,1.746,.541,.33);
 add(new T.BoxGeometry(.48,.012,.012),edge,.33,.541,4.134);
 finish();
 group.userData.boothFootprints=boothFootprints;
 return group;
}
export function cocktailTable(group){
 const {add,finish}=collector(group);
 // Diameter 40 cm, height 58 cm, single pedestal; all glossy black.
 const disk=(r,h,y)=>add(new T.CylinderGeometry(r,r,h,16),lacquer,0,y,0);
 disk(.164,.045,.0225);disk(.038,.49,.2675);disk(.20,.045,.535);
 disk(.192,.018,.566);
 finish();return group;
}
