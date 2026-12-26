import {hellRed} from "./hell-palette.js";
import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";

// Static fittings share one draw per visibility group.
export function fitHell(scene,size,roofs,blocks,parts){
  const steel=0x768086, dark=0x343d43, zinc=0xb9c0bf, ivory=0xdedbd0;
  const red=hellRed, yellow=0xffc526;
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  let batch=[];
  function add(g,color,x,y,z){
    g.translate(x,y,z);
    const c=new T.Color(color), data=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<data.length;i+=3)c.toArray(data,i);
    g.setAttribute("color",new T.BufferAttribute(data,3));
    batch.push(g);
  }
  function box(x,y,z,w,h,d,c){add(new T.BoxGeometry(w,h,d),c,x,y,z)}
  function tube(a,b,r,c){
    const from=new T.Vector3(...a), to=new T.Vector3(...b);
    const axis=to.clone().sub(from);
    const g=new T.CylinderGeometry(r,r,axis.length(),10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    add(g,c,...from.lerp(to,.5).toArray());
  }
  function finish(name,roof=false){
    const geometry=mergeGeometries(batch);
    geometry.computeBoundingSphere();
    if(!Number.isFinite(geometry.boundingSphere.radius)) throw Error(name);
    const m=new T.Mesh(geometry,material);
    m.name=name;m.castShadow=m.receiveShadow=true;
    m.userData.kind=roof?"roof":"trim";
    scene.add(m);
    if(roof) roofs.push(m);
    else parts.push(m);
    batch=[];
    return m;
  }
  const {canopyHeight:h,canopyWidth:w,lane,pumpZ,frontOverhang,rearOverhang,ramp}=size;
  const start=pumpZ-frontOverhang, length=lane+rearOverhang-start;
  // Recessed joints, with the original rounded perimeter left visible.
  box(0,h-.012,start+length/2,w-.56,.024,length-.56,steel);
  const pitch=(w-.56)/24;
  for(let i=0;i<24;i++)
    box((i-11.5)*pitch,h-.032,start+length/2,pitch-.016,.02,length-.56,0xc4c8c6);
  for(const x of [-2.3,2.3]) for(const z of [pumpZ,lane,lane+3.45]){
    box(x,h-.065,z,.73,.05,.73,dark);
    box(x,h-.103,z,.64,.035,.64,0xfffef3);
  }
  finish("Intradosso dogato e sei plafoni",true);

  const top=parts.find(m=>m.name==="Tetto negozio").position.y+.73;
  for(const x of [-.7,1.35]){
    const z=-3.75;
    for(const dx of [-.6,.6]) box(x+dx,top+.08,z,.13,.16,1.33,dark);
    box(x,top+.61,z,1.7,.9,1.22,ivory);
    for(let i=0;i<7;i++)box(x,top+.32+i*.091,z+.625,1.43,.045,.045,steel);
    tube([x,top+1.06,z],[x,top+1.11,z],.49,dark);
    for(let i=-4;i<=4;i++)box(x+i*.1,top+1.125,z,.023,.024,2*Math.sqrt(.22-i*i*.01),zinc);
  }
  const tank=6.15;
  tube([tank,top,-4],[tank,top+.17,-4],.94,dark);
  tube([tank,top+.17,-4],[tank,top+1.68,-4],.84,0x899c9e);
  for(const y of [.27,1.56])tube([tank,top+y,-4],[tank,top+y+.07,-4],.87,steel);
  tube([tank,top+1.68,-4],[tank,top+1.8,-4],.33,dark);
  tube([tank,top+.45,-4.8],[tank,top+.45,-6.42],.06,steel);
  finish("Unità di climatizzazione e cisterna",true);

  tube([tank,.24,-6.42],[tank,top+.45,-6.42],.06,steel);
  tube([tank,.24,-6.42],[tank,.24,-5.98],.06,steel);
  for(const y of [.65,2.55])box(tank,y,-6.23,.16,.07,.5,dark);
  function cabinet(x,z){
    box(x,1.65,z,.85,1.07,.19,steel);
    box(x,1.65,z-.11,.76,.98,.04,zinc);
    box(x+.26,1.6,z-.145,.045,.21,.04,dark);
    box(x,1.91,z-.14,.22,.11,.015,yellow);
    for(const dx of [-.22,0,.22])tube([x+dx,.1,z],[x+dx,1.12,z],.035,steel);
    tube([x,2.18,z],[x,3.39,z],.06,steel);
  }
  cabinet(-.8,-6.1);
  const outer=ramp+size.gw/2;
  for(const z of [-3.6,-3.3]){
    tube([outer+.09,0,z],[outer+.09,3.1,z],.055,steel);
    tube([outer+.09,3.1,z],[outer,3.1,z],.055,steel);
  }
  box(outer+.1,1.6,-2,.2,.9,.72,steel);
  box(outer+.21,1.6,-2,.04,.81,.64,zinc);
  for(let i=0;i<4;i++)box(outer+.24,1.4+i*.07,-2,.035,.025,.46,dark);
  const obstacles=[[tank,-6.23,.09,.24],[-.8,-6.13,.43,.13],
    [outer+.12,-2,.13,.36],[outer+.07,-3.45,.08,.21]];
  for(const x of [1.4,3.6]){
    tube([x,.94,-7.35],[x,.94,-7.7],.043,steel);
    tube([x,.94,-7.7],[x,.19,-9.7],.043,steel);
    for(const [z,y,b] of [[-7.45,.94,0],[-8.5,.64,-.45],[-9.7,.19,-.75]])
      tube([x,b,z],[x,y,z],.034,steel);
    obstacles.push([x,-8.53,.045,1.22]);
  }
  // Parked wash brushes leave a 2.24 m vehicle opening and side aisles.
  for(const s of [-1,1]){
    const x=ramp+s*1.52;
    tube([x,.08,-2.5],[x,2.78,-2.5],.1,steel);
    for(let i=0;i<24;i++){
      const y=.16+i*.1;
      tube([x,y,-2.5],[x,y+.095,-2.5],i%2?.4:.37,i%12<3?yellow:red);
    }
    obstacles.push([x,-2.5,.4,.4]);
  }
  tube([ramp-1.8,2.35,-.4],[ramp+1.8,2.35,-.4],.09,steel);
  for(let i=0;i<26;i++){
    const x=ramp-1.3+i*.1;
    tube([x,2.35,-.4],[x+.095,2.35,-.4],i%2?.39:.36,i%13<3?yellow:red);
  }
  const fittings=finish("Impianti, corrimano e rulli");
  fittings.userData.cameraBounds=[];
  for(const [x,z,a,b] of obstacles){
    blocks.push({x,z,a,b,m:fittings});
    const height=z < -7 ? 1 : z===-2.5 ? 2.77 : 3.4;
    fittings.userData.cameraBounds.push(new T.Box3(
      new T.Vector3(x-a,-.75,z-b),new T.Vector3(x+a,height,z+b)));
  }
}
