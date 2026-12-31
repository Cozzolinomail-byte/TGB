import assert from "node:assert/strict";
import * as T from "three";
import {paintApron,routes} from "../scene/station01/hell-traffic.js";
import {dimensions} from "../scene/station01/layouts.js";

const size=dimensions("hell"),scene=new T.Scene(),edges=[];
globalThis.document={documentElement:{dataset:{}}};
paintApron({scene,size,whitePaint:new T.MeshBasicMaterial(),marks:[],
  flow(){},legend(){},stroke(points,width){if(width===.08)edges.push(points)}});
const ends=scene.children.filter(m=>m.name==="Zebratura isola");
assert.equal(ends.length,6);
assert.equal(edges.length,6);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,`${a} vs ${b}`);
for(const [i,m] of ends.entries()){
  const data=m.geometry.attributes.position;
  const point=j=>new T.Vector2(data.getX(j),data.getZ(j));
  const z=routes(size).islands[Math.floor(i/2)],sign=i%2?1:-1;
  for(let j=0;j<65;j++){
    const k=j*6,a=point(k),b=point(k+1),c=point(k+2),d=point(k+4);
    const along=c.clone().sub(a).normalize();
    close(Math.abs(along.cross(b.clone().sub(a))),.08);
    close(Math.abs(along.cross(d.clone().sub(c))),.08);
    if(j<64){
      close(c.distanceTo(point(k+6)),0);
      close(d.distanceTo(point(k+7)),0);
    }
    if(j===32){
      close(a.x,c.x);
      assert.ok(Math.abs(a.y-c.y)>.3,"Flat end missing");
    }
  }
  for(const [k,side] of [[0,1],[64*6+2,-1]]){
    const edge=edges.find(([p])=>Math.abs(p[1]-z-side*.68)<1e-6);
    const joint=new T.Vector2(...edge[sign===1?1:0]);
    close(point(k).distanceTo(joint),.04);
    close(point(k).x,joint.x);
  }
}
console.log("6 flat ends, 390 constant-width segments and 12 straight joins verified");
