import * as T from 'three';
import {desertProp} from './desert-props.js';

// Straight sides meet the sidewalk and the start of the rear grade.
// Both the asphalt cut and the outer curb use these same world coordinates.
export function bedOutline(inset=0,centerZ=0){
 const points=[[15.2+inset,-5.985+inset],[18.85-inset,-5.985+inset]];
 for(let i=0;i<=9;i++){
  const a=i*Math.PI/18;
  points.push([16.45+(2.4-inset)*Math.cos(a),-4.85+(2.4-inset)*Math.sin(a)]);
 }
 points.push([15.2+inset,-2.45-inset]);
 return points.map(([x,z])=>new T.Vector2(x,centerZ-z));
}

export function palmBed(scene,world,concrete){
 const key='HELL-PALMA-001';
 const {x,z,model,scale,angle}=globalThis.dam54?.instances?.[key]??{x:16.48,z:-4.85,model:108,scale:3.2,angle:0};
 const shape=new T.Shape(bedOutline());
 const soil=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xc39d70,roughness:1}));
 soil.name='Terra aiuola lavaggio';soil.position.y=.012;soil.receiveShadow=true;scene.add(soil);
 shape.holes.push(new T.Path(bedOutline(.15)));
 const curb=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.157,bevelEnabled:false}).rotateX(-Math.PI/2),concrete);
 curb.position.y=-.007;curb.name='Cordolo aiuola lavaggio';curb.castShadow=curb.receiveShadow=true;
 scene.add(curb);world.parts.push(curb);
 // Narrow collision strips follow the bend without blocking the open corner.
 for(let i=0;i<14;i++){
  const dz=3.535/14,mid=-5.985+(i+.5)*dz;
  const right=16.45+Math.sqrt(2.4**2-Math.max(0,mid+4.85)**2);
  world.blocks.push({x:(15.2+right)/2,z:mid,a:(right-15.2)/2,b:dz/2,m:curb});
 }
 const palm=desertProp(model);
 palm.name='Palma autolavaggio';palm.userData.instance=key;
 palm.position.set(x,soil.position.y,z);palm.scale.setScalar(scale);palm.rotation.y=angle;scene.add(palm);
 const plants=[
  [84,17.74,-5.18,1.66,.25],[84,17.99,-4.41,.84,2],[84,15.92,-3.18,1.04,.6],
  [106,15.88,-4.09,.92,.3],[106,17.23,-4.12,1.14,1.6],[106,16.56,-3.06,.58,2],
  [105,17.22,-5.49,.73,.32],[107,18.34,-4.96,.79,.6],[107,15.69,-5.47,.85,.7],
  [82,16.95,-3.44,.55,2],[82,15.65,-3.65,.43,.3],[107,17.76,-3.85,.61,1]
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
  do{px=15.46+rand()*3.12;pz=-5.72+rand()*3.02;}
  while(Math.hypot(Math.max(px-16.45,0),Math.max(pz+4.85,0))>2.12);
  const r=.017+rand()**3*.068;
  pebble.position.set(px,.014,pz);pebble.scale.set(r,.52*r,.79*r);pebble.rotation.y=rand()*6.28;
  pebble.updateMatrix();gravel.setMatrixAt(i,pebble.matrix);
  gravel.setColorAt(i,new T.Color([0x9f7959,0xc0a284,0xe2c399,0x896d55][i%4]));
 }
 gravel.name='Ghiaia aiuola lavaggio';gravel.receiveShadow=true;scene.add(gravel);
}
