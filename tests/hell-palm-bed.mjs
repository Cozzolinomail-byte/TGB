import assert from 'node:assert/strict'
import * as T from 'three'
import {bedOutline,palmBed,cutApron,cutGrade} from '../scene/station01/hell-palm-bed.js'
const outer=bedOutline(),inner=bedOutline(.15)
assert(Math.abs(Math.abs(T.ShapeUtils.area(outer))-.75*Math.PI*2.2**2)<.02)
for(const [i,p] of outer.entries()){
 if(i)assert(Math.abs(p.distanceTo(outer[0])-2.2)<1e-8)
 if(i)assert(Math.abs(inner[i].distanceTo(outer[0])-2.05)<1e-8)
 assert(p.x>=13-1e-8 && !(p.x<15.2&&p.y<6))
}
const grade=cutGrade(12.55,24,-6,-14.5,-.748)
const apron=new T.ShapeGeometry(cutApron(new T.Shape([[-24,13.05],[24,13.05],[24,-13.05],[-24,-13.05]].map(p=>new T.Vector2(...p))))).rotateX(-Math.PI/2)
function projectedArea(g){
 const p=g.attributes.position
 let sum=0
 for(let i=0;i<g.index.count;i+=3){
  const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,g.index.getX(i+j)))
  const area=b.sub(a).cross(c.sub(a)).y/2
  assert(area>=-1e-6);sum+=area
 }
 return sum
}
assert(Math.abs(projectedArea(grade)+projectedArea(apron)+Math.abs(T.ShapeUtils.area(outer))-48*26.1-11.45*8.5)<.001)
for(const x of [15.8,15.96,16.15])for(const z of [-6.44,-6.1]){
 globalThis.dam54={instances:{'HELL-PALMA-001':{x,z,scale:3.2,model:108,angle:0}}}
 const scene=new T.Scene(),world={blocks:[],parts:[]}
 palmBed(scene,world,new T.MeshStandardMaterial())
 const blocked=(x,z)=>world.blocks.some(b=>Math.abs(x-b.x)<=b.a&&Math.abs(z-b.z)<=b.b)
 assert(blocked(x,z)&&blocked(14,-6.7)&&blocked(15.6,-4.85))
 assert(!blocked(14.55,-4.75)&&!blocked(12.55,-6.2)&&!blocked(15.2,-8.4))
 assert.equal(scene.getObjectByName('Palma autolavaggio').position.y,scene.getObjectByName('Terra aiuola lavaggio').position.y)
 assert.equal(scene.getObjectByName('Ghiaia aiuola lavaggio').count,90)
}
console.log('54J · 270° curb, two asphalt cuts and access OK')
