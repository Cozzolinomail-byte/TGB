import assert from 'node:assert/strict'
import * as T from 'three'
import {bedOutline,palmBed} from '../scene/station01/hell-palm-bed.js'

const outer=bedOutline(),inner=bedOutline(.15)
assert(Math.abs(Math.abs(T.ShapeUtils.area(outer))-11.644)<.001)
for(const [i,p] of bedOutline(0,7.05).entries()){
 assert(Math.abs(outer[i].y-(p.y-7.05))<1e-8)
 assert(p.x>=15.2&&7.05-p.y> -6)
}
assert(Math.abs(T.ShapeUtils.area(inner))<Math.abs(T.ShapeUtils.area(outer)))
for(const x of [16.25,16.48,17])for(const z of [-4.96,-4.6]){
 globalThis.dam54={instances:{'HELL-PALMA-001':{x,z,scale:3.2,model:108,angle:0}}}
 const scene=new T.Scene(),world={blocks:[],parts:[]}
 palmBed(scene,world,new T.MeshStandardMaterial())
 const blocked=(x,z)=>world.blocks.some(b=>Math.abs(x-b.x)<=b.a&&Math.abs(z-b.z)<=b.b)
 assert(blocked(x,z))
 assert(!blocked(14.55,-4.75)&&!blocked(18.5,-2.8)&&!blocked(16.48,-6.1))
 assert.equal(scene.getObjectByName('Palma autolavaggio').position.y,scene.getObjectByName('Terra aiuola lavaggio').position.y)
 assert.equal(scene.getObjectByName('Ghiaia aiuola lavaggio').count,90)
}
console.log('54H · bed footprint, soil, palm and sidewalk clearances OK')
