import * as T from 'three';
import {desertProp} from './desert-props.js';

// The missing quadrant is the sidewalk. Each quadrant has 16 equal chords.
const cx=15.2,cz=-6,radius=2.2;
export function bedOutline(inset=0,centerZ=0){
 const r=radius-inset,trim=Math.asin(inset/r);
 const point=(x,z)=>new T.Vector2(cx+x,centerZ-cz-z);
 const points=[point(inset,-inset)];
 for(let i=0;i<=48;i++){
  const a=trim+(1.5*Math.PI-2*trim)*i/48;
  points.push(point(r*Math.sin(a),r*Math.cos(a)));
 }
 return points;
}

// The flat apron and the sloped return meet at the east point of the arc.
export function cutApron(outline){
 const points=outline.getPoints();
 points.splice(1,0,...bedOutline(0,7.05).slice(0,18));
 return new T.Shape(points);
}
export function cutGrade(left,right,top,bottom,end){
 const v=(x,z)=>new T.Vector2(x,-z);
 const points=[v(left,top),...bedOutline().slice(17).reverse(),v(right,top),v(right,bottom),v(left,bottom)];
 const geo=new T.ShapeGeometry(new T.Shape(points)).rotateX(-Math.PI/2);
 const {position:p,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
  const fraction=(p.getZ(i)-top)/(bottom-top);
  p.setY(i,-.003+(end+.003)*fraction);
  uv.setXY(i,(p.getX(i)-left)/(right-left),1-fraction);
 }
 geo.computeVertexNormals();
 return geo;
}

export function palmBed(scene,world,concrete){
 const key='HELL-PALMA-001';
 const {x,z,model,scale,angle}=globalThis.dam54?.instances?.[key]??{x:15.96,z:-6.27,model:108,scale:3.2,angle:0};
 const shape=new T.Shape(bedOutline());
 const soil=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xc39d70,roughness:1}));
 soil.name='Terra aiuola lavaggio';soil.position.y=.012;soil.receiveShadow=true;scene.add(soil);
 shape.holes.push(new T.Path(bedOutline(.15)));
 const curb=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:false}).rotateX(-Math.PI/2),concrete);
 curb.position.y=-.21;curb.name='Cordolo aiuola lavaggio';curb.castShadow=curb.receiveShadow=true;
 scene.add(curb);world.parts.push(curb);
 // Narrow collision strips follow the bend without blocking the open corner.
 for(let i=0;i<48;i++){
  const dz=radius/24,mid=cz-radius+(i+.5)*dz;
  const span=Math.sqrt(radius**2-(mid-cz)**2);
  const left=mid<cz?cx-span:cx,right=cx+span;
  world.blocks.push({x:(left+right)/2,z:mid,a:(right-left)/2,b:dz/2,m:curb});
 }
 const palm=desertProp(model);
 palm.name='Palma autolavaggio';palm.userData.instance=key;
 palm.position.set(x,soil.position.y,z);palm.scale.setScalar(scale);palm.rotation.y=angle;scene.add(palm);
 const plants=[
  [84,14.18,-6.94,1.46,.27],[84,16.56,-5.27,1.03,1.5],[84,15.43,-7.55,.88,.42],
  [106,15.79,-4.86,.93,.3],[106,15.01,-6.62,.96,1.6],[106,16.45,-7.02,.68,2],
  [105,14.76,-7.5,.70,.2],[107,16.88,-6.01,.8,.6],[107,13.68,-6.45,.76,.7],
  [82,16.07,-7.42,.51,2],[82,15.57,-5.49,.45,.3],[107,15.71,-4.42,.62,1]
 ];
 for(const [id,px,pz,s,rotation] of plants){
  if(Math.hypot(x-px,z-pz)<.5)continue;
  const plant=desertProp(id);plant.scale.setScalar(s);plant.rotation.y=rotation;
  plant.position.set(px,soil.position.y,pz);scene.add(plant);
 }
 const gravel=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1,flatShading:true}),90);
 let seed=548;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pebble=new T.Object3D();
 for(let i=0;i<90;i++){
  let px,pz;
  do{px=cx+(rand()-.5)*4;pz=cz+(rand()-.5)*4;}
  while(Math.hypot(px-cx,pz-cz)>1.95||(px<cx+.25&&pz>cz-.25));
  const r=.017+rand()**3*.068;
  pebble.position.set(px,.014,pz);pebble.scale.set(r,.52*r,.79*r);pebble.rotation.y=rand()*6.28;
  pebble.updateMatrix();gravel.setMatrixAt(i,pebble.matrix);
  gravel.setColorAt(i,new T.Color([0x9f7959,0xc0a284,0xe2c399,0x896d55][i%4]));
 }
 gravel.name='Ghiaia aiuola lavaggio';gravel.receiveShadow=true;scene.add(gravel);
}
