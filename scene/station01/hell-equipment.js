
import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";

// Static fittings share one draw per visibility group.
export function fitHell(scene,size,roofs,blocks,parts){
  const steel=0x768086, dark=0x343d43, zinc=0xb9c0bf, ivory=0xdedbd0;
  const yellow=0xffc526;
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
  const fixtures=[];
  for(const x of [-2.3,2.3]) for(const z of [pumpZ,lane,lane+3.45]){
    box(x,h-.065,z,.73,.05,.73,dark);
    fixtures.push([x,h-.103,z]);
  }
  finish("Intradosso dogato e sei plafoni",true);
  const thickness=.035;
  for(const [x,y,z] of fixtures)box(x,y,z,.64,thickness,.64,0xfffef3);
  const lenses=finish("Diffusori delle sei plafoniere",true);
  lenses.material=material.clone();
  lenses.userData.emitters=fixtures.map(([x,y,z])=>[x,y-thickness/2,z]);

  const top=new T.Box3().setFromObject(parts.find(m=>m.name==="Tetto negozio")).max.y;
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
  for(const y of [.65,2.55])box(tank,y,-6.23,.16,.07,.5,steel);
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
  const extra=(size.landingDepth??1.7)-1.7;
  const stairX=size.stairsX??2.5;
  for(const x of [stairX-1.1,stairX+1.1]){
    tube([x,.94,-7.35-extra],[x,.94,-7.7-extra],.043,steel);
    tube([x,.94,-7.7-extra],[x,.19,-9.7-extra],.043,steel);
    for(const [z,y,b] of [[-7.45,.94,0],[-8.5,.64,-.30],[-9.7,.19,-.75]]){
      tube([x,b,z-extra],[x,y,z-extra],.034,steel);box(x,b+.016,z-extra,.125,.032,.125,steel);
    }
    obstacles.push([x,-8.53-extra,.045,1.22]);
  }
  // Protect the full platform edge, with the original 2.4 m stair opening.
  const railL=size.left-1.2,railR=ramp-1.8,railZ=-8.55;
  for(const [a,b] of [[railL,stairX-1.2],[stairX+1.2,railR]]){
   tube([a,.94,railZ],[b,.94,railZ],.043,steel);
   const n=Math.ceil((b-a)/1.35);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;tube([x,0,railZ],[x,.94,railZ],.034,steel);box(x,.016,railZ,.13,.032,.13,steel);}
   obstacles.push([(a+b)/2,railZ,(b-a)/2,.045]);
  }
  for(const x of [railL]){tube([x,.94,railZ],[x,.94,-6.02],.043,steel);for(const z of [railZ,-7.27,-6.02]){tube([x,0,z],[x,.94,z],.034,steel);box(x,.016,z,.13,.032,.13,steel);}obstacles.push([x,-7.285,.045,1.265]);}
  document.documentElement.dataset.hellRailFlanges="true";
  // Fixed iron service ladder on the rear wall, between the stairs and tank pipe.
  // Lower ground -0.75 m; rails rise 0.95 m beyond the existing roof.
  const ladderX=4.72, ladderZ=-6.43, ladderBottom=0, ladderTop=top+.95;
  // Finish existing fittings separately so their existing camera bounds remain local.
  const ladderStart=batch.length;
  for(const s of [-1,1]){
    const x=ladderX+s*.29;
    tube([x,ladderBottom,ladderZ],[x,ladderTop-.32,ladderZ],.036,steel);
    let last=[x,ladderTop-.32,ladderZ];
    for(let j=1;j<=10;j++){
      const a=j*Math.PI/20,next=[x,ladderTop-.32+.32*Math.sin(a),ladderZ+.32*(1-Math.cos(a))];
      tube(last,next,.036,steel);last=next;
    }
    const endZ=-5.32,bend=.24;
    tube(last,[x,ladderTop,endZ-bend],.036,steel);last=[x,ladderTop,endZ-bend];
    for(let j=1;j<=8;j++){const a=j*Math.PI/16,next=[x,ladderTop-bend*(1-Math.cos(a)),endZ-bend+bend*Math.sin(a)];tube(last,next,.036,steel);last=next;}
    tube(last,[x,top+.035,endZ],.036,steel);
    box(x,top+.018,endZ,.15,.036,.17,steel);
    for(const y of [.42,1.35,2.25,3.12]){
      tube([x,y,ladderZ],[x,y,-6.02],.031,steel);
      box(x,y,-6.025,.15,.17,.055,steel);
    }
    box(x,ladderBottom+.035,ladderZ,.14,.07,.17,steel);
  }
  let rungCount=0;
  for(let y=ladderBottom+.24;y<top+.08;y+=.24){
    tube([ladderX-.29,y,ladderZ],[ladderX+.29,y,ladderZ],.024,zinc);rungCount++;
  }
  // Light semi-circular safety cage, open towards the concrete wall.
  for(const y of [2.05,2.65,3.25,3.85]){
    let last=[ladderX-.37,y,ladderZ];
    for(let j=1;j<=12;j++){
      const a=Math.PI*j/12,next=[ladderX-.37*Math.cos(a),y,ladderZ-.58*Math.sin(a)];
      tube(last,next,.018,zinc);last=next;
    }
  }
  for(const a of [Math.PI/4,Math.PI/2,3*Math.PI/4]){
    const x=ladderX-.37*Math.cos(a),z=ladderZ-.58*Math.sin(a);
    tube([x,2.05,z],[x,3.85,z],.016,steel);
  }
  const ladderBatch=batch.splice(ladderStart);
  document.documentElement.dataset.hellLadderCage="4";
  document.documentElement.dataset.hellLadderRoofFeet="2";
  document.documentElement.dataset.hellRoofLadder=String(rungCount);
  // Keep the swept footprint blocked while the brushes rotate.
  for(const s of [-1,1]) obstacles.push([ramp+s*1.52,-2.5,.4,.4]);
  const fittings=finish("Impianti, corrimano e rulli");
  batch=ladderBatch;
  const ladder=finish("Scala a pioli esterna · ferro");
  ladder.userData.cameraBounds=[new T.Box3(new T.Vector3(ladderX-.39,ladderBottom,ladderZ-.60),new T.Vector3(ladderX+.36,ladderTop,-6))];
  blocks.push({x:ladderX,z:ladderZ,a:.36,b:.09,m:ladder});
  fittings.userData.cameraBounds=[];
  for(const [x,z,a,b] of obstacles){
    blocks.push({x,z,a,b,m:fittings});
    const height=z < -7 ? 1 : z===-2.5 ? 2.77 : 3.4;
    fittings.userData.cameraBounds.push(new T.Box3(
      new T.Vector3(x-a,-.75,z-b),new T.Vector3(x+a,height,z+b)));
  }
}
