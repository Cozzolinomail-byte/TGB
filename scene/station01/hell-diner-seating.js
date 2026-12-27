import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
// The same low-poly seating and tables are used in HELL'S and in the DAM viewer.
// Local origin is the stage centre. Three-quarter circular banquette opens toward +X.
// Regenerate world-aligned collision boxes from the actual arc after rotation.
export const boothArc={outer:1.75,inner:1.17,start:Math.PI*.25,end:Math.PI*1.75,segments:36};
export function boothCollision(yaw=0){
 const n=27;
 return Array.from({length:n},(_,i)=>{
  const a=boothArc.start+(boothArc.end-boothArc.start)*(i+.5)/n-yaw;
  const r=(boothArc.outer+boothArc.inner)/2;
  const tang=r*(boothArc.end-boothArc.start)/(2*n)+.025,rad=(boothArc.outer-boothArc.inner)/2;
  return [r*Math.cos(a),r*Math.sin(a),Math.abs(Math.cos(a))*rad+Math.abs(Math.sin(a))*tang,Math.abs(Math.sin(a))*rad+Math.abs(Math.cos(a))*tang];
 });
}
export const boothFootprints=boothCollision();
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
// Polygonal annular shell; circular in plan, flat-shaded on the small facets.
function annulus(r0,r1,y0,y1,start,end,n){
 const positions=[];
 const p=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 const quad=(a,b,c,d)=>positions.push(...a,...b,...c,...a,...c,...d);
 for(let i=0;i<n;i++){
  const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
  quad(p(r0,a,y1),p(r0,b,y1),p(r1,b,y1),p(r1,a,y1));
  quad(p(r1,a,y0),p(r1,b,y0),p(r0,b,y0),p(r0,a,y0));
  quad(p(r1,a,y0),p(r1,a,y1),p(r1,b,y1),p(r1,b,y0));
  quad(p(r0,b,y0),p(r0,b,y1),p(r0,a,y1),p(r0,a,y0));
 }
 quad(p(r0,start,y0),p(r0,start,y1),p(r1,start,y1),p(r1,start,y0));
 quad(p(r1,end,y0),p(r1,end,y1),p(r0,end,y1),p(r0,end,y0));
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.computeVertexNormals();
 // Standard geometries in the collector carry UV coordinates too.
 g.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));
 return g;
}
export function dinerBooth(group){
 const {add,finish}=collector(group);
 const {outer:R,inner:r,start,end,segments:n}=boothArc;
 const band=(a,b,y0,y1,mat)=>add(annulus(a,b,y0,y1,start,end,n),mat,0,0,0);
 band(r+.035,R-.025,0,.15,base);
 band(r,R,.15,.39,shadowRed);
 band(r+.012,R-.10,.39,.50,vinyl);
 band(R-.17,R,.43,.95,shadowRed);
 const count=38,pitch=(end-start)/count,mid=R-.17;
 // Individual fluted pads follow the radius continuously, not a 45-degree corner.
 for(let i=0;i<count;i++){
  const a=start+(i+.5)*pitch;
  add(bevel(mid*pitch-.009,.42,.12,.021),vinyl,mid*Math.cos(a),.73,mid*Math.sin(a),Math.PI/2-a);
 }
 band(r+.004,r+.014,.466,.477,edge);
 finish();group.userData.boothFootprints=boothFootprints;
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
