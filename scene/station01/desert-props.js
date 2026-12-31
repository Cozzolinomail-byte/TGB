import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
const cache=new Map(),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true,side:T.DoubleSide});
export function desertProp(id){
 if(cache.has(id))return cache.get(id).clone();
 const bits=[],group=new T.Group();
 function add(g,color,xyz=[0,0,0]){
  g=g.index?g.toNonIndexed():g;g.translate(...xyz);g.computeVertexNormals();
  const c=new T.Color(color),v=new Float32Array(g.attributes.position.count*3);
  for(let j=0;j<v.length;j+=3)c.toArray(v,j);
  g.setAttribute("color",new T.BufferAttribute(v,3));bits.push(g);
 }
 function stem(a,b,r,top,color,n=7){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A);
  const g=new T.CylinderGeometry(top,r,axis.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));add(g,color,A.lerp(B,.5).toArray());
 }
 function rock(x,y,z,r,h,c){add(new T.DodecahedronGeometry(r,0).scale(1,h/r,.83),c,[x,y+h*.70,z]);}
 function leaf(a,reach,rise,angle,width,color){
  const r=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),s=new T.Vector3(-r.z,0,r.x),base=new T.Vector3(...a),middle=base.clone().addScaledVector(r,reach*.48).add(new T.Vector3(0,rise*.52+.035,0)),end=base.clone().addScaledVector(r,reach).add(new T.Vector3(0,rise,0)),ridge=middle.clone().add(new T.Vector3(0,width*.37,0));
  const verts=[base,middle.clone().addScaledVector(s,width),ridge,middle.clone().addScaledVector(s,-width),end];
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts.flatMap(v=>v.toArray()),3));g.setAttribute("uv",new T.Float32BufferAttribute([.5,0,0,.5,.5,.5,1,.5,.5,1],2));g.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);g.computeVertexNormals();add(g,color);
 }
 function crown(a,r=.46,kind="yucca"){
  const col=kind==="agave"?[0x718c89,0x537d79,0x8ba59b,0x45675f]:[0x788b6b,0x96a48b,0x62775f,0x5e7151];
  const n=kind==="agave"?19:44;
  for(let j=0;j<n;j++){
   const h=j/(n-1),angle=j*2.399963;
   if(kind==="agave")leaf(a,r*(.38+.78*h),r*(.94-.80*h),angle,r*(.135-.045*h),col[j%4]);
   else{const latitude=-.63+1.55*h;leaf(a,r*Math.sqrt(1-latitude*latitude),r*latitude,angle,r*.059,col[j%4]);}
  }
 }
 function trunk(a,b,r,top){stem(a,b,r,top,0x8f785b);const A=new T.Vector3(...a),B=new T.Vector3(...b);for(let j=0;j<7;j++){const v=A.clone().lerp(B,(j+.5)/7);const rr=r+(top-r)*(j+.5)/7;const band=new T.CylinderGeometry(rr*1.04,rr*1.04,.025,7);add(band,0x9c876b,v.toArray());}}
 function ribbedCactus(a,points,r){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),N=16,M=10,frames=curve.computeFrenetFrames(M,false),ps=[],idx=[],uv=[];
  for(let j=0;j<=M;j++){
   const q=curve.getPointAt(j/M),radius=r*(j===M?.52:j===0?.89:1);
   for(let k=0;k<N;k++){const a=2*Math.PI*k/N,rad=radius*(k%2? .86:1),v=q.clone().addScaledVector(frames.normals[j],rad*Math.cos(a)).addScaledVector(frames.binormals[j],rad*Math.sin(a));ps.push(...v.toArray());uv.push(k/N,j/M);}
  }
  for(let j=0;j<M;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N;idx.push(a,b,a+N,b,b+N,a+N);}
  for(let k=1;k<N-1;k++)idx.push(M*N,M*N+k,M*N+k+1,k+1,k,0);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(g,0x768a50,a);
 }
 if(id===83){
  ribbedCactus([0,0,0],[[0,0,0],[.025,.6,0],[.015,1.3,0],[0,2.1,0]],.115);
  ribbedCactus([0,0,0],[[0,.72,0],[-.26,.83,0],[-.35,1.13,0],[-.35,1.58,0]],.085);
  ribbedCactus([0,0,0],[[.02,1.02,0],[.27,1.15,.015],[.34,1.52,.015],[.34,1.78,.015]],.076);
 }else if(id===103){
  trunk([0,0,0],[0,.83,0],.115,.09);crown([0,.80,0],.55);
 }else if(id===104){
  trunk([0,0,0],[.02,.92,0],.13,.09);
  for(const [a,b,c] of [[ [.02,.78,0],[-.36,1.26,.04],[-.49,1.75,.06] ],[[.02,.88,0],[.35,1.32,-.03],[.52,1.86,-.04]],[[.35,1.32,-.03],[.69,1.52,.20],[.79,1.73,.26]]]){
   stem(a,b,.085,.064,0x8c7557);stem(b,c,.066,.044,0x927c5d);crown(c,.36);
  }
  stem([.02,.88,0],[-.13,1.29,-.08],.067,.042,0x927c5d);crown([-.13,1.28,-.08],.31);
 }else if(id===105){
  const pads=[[[0,.23,0],.17,.29,0],[[.20,.48,.01],.16,.27,-.55],[[-.20,.43,0],.15,.25,.58],[[.25,.84,.025],.16,.25,-.10],[[-.33,.75,.03],.15,.25,.39],[[.48,.67,-.03],.13,.21,-.74]];
  for(let j=0;j<pads.length;j++){const [at,w,h,a]=pads[j];add(new T.SphereGeometry(1,9,6).scale(w,h,.045).rotateZ(a),[0x849351,0x778749,0x98a364][j%3],at);
   if(j>2)for(let k=0;k<3;k++)add(new T.IcosahedronGeometry(.044,0).scale(.8,1.35,.8),0xb94748,[at[0]+(k-1)*.075,at[1]+h*.91-Math.abs(k-1)*.025,at[2]+.025]);}
 }else if(id===106)crown([0,.045,0],.52,"agave");
 else if(id===107){
  const g=new T.SphereGeometry(1,16,8).scale(.25,.27,.25);const pos=g.attributes.position;
  for(let j=0;j<pos.count;j++){const a=Math.atan2(pos.getZ(j),pos.getX(j));const f=Math.round(a/(Math.PI/8))%2?.88:1;pos.setX(j,pos.getX(j)*f);pos.setZ(j,pos.getZ(j)*f);}add(g,0x7d8d4e,[0,.25,0]);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;add(new T.IcosahedronGeometry(.047,0).scale(.7,.5,1.3),0xbb4a46,[Math.cos(a)*.045,.526,Math.sin(a)*.045]);}
 }else if(id===108){
  stem([0,0,0],[.075,2.64,0],.13,.086,0x6f6250,8);
  for(let j=0;j<14;j++){const a=j*2.399963;leaf([.075,2.45,0],.32,-.39,a,.072,0x9c8258);}
  for(let j=0;j<12;j++){const a=j*2.399963,r=.78+(j%3)*.10;for(let k=-2;k<=2;k++)leaf([.075,2.62,0],r*(1-.07*Math.abs(k)),.12+.14*(j%3),a+k*.09,.065,[0x658047,0x728952,0x85965b][j%3]);}
 }else if(id===102||id==="bare-tyre"){
  // Genuine hollow worn tyre, horizontal as improvised planter.
  const profile=[[.37,.025],[.54,.02],[.65,.065],[.69,.13],[.69,.31],[.65,.38],[.53,.42],[.37,.41],[.36,.35],[.48,.30],[.49,.12],[.36,.08],[.37,.025]].map(([r,y])=>new T.Vector2(r,y));
  add(new T.LatheGeometry(profile,32),0x302f30);
  for(let j=0;j<32;j++){const a=j*Math.PI*2/32;for(const y of [.105,.215,.325]){const angle=a+(y===.215?.085:0);add(new T.BoxGeometry(.086,.082,.043).rotateY(angle),0x464447,[.682*Math.sin(angle),y,.682*Math.cos(angle)]);}}
  if(id===102){
  add(new T.CylinderGeometry(.365,.365,.13,24),0xab8b65,[0,.27,0]);
  crown([-.12,.335,0],.42,"agave");crown([.19,.335,-.08],.22);rock(.16,.335,.21,.105,.068,0xbba385);rock(-.22,.335,.14,.08,.06,0x92816d);
  }
 }else if(id===82)crown([0,.04,0],.52);
 else if(id===84){rock(0,0,0,.26,.16,0xa18b70);rock(.24,0,.13,.14,.08,0xb5a089);rock(-.22,0,.10,.10,.07,0x8f7c67);}
 const merged=mergeGeometries(bits);
 if(!merged)throw Error("Vegetation geometry merge failed "+id);
 const model=new T.Mesh(merged,paint);model.castShadow=model.receiveShadow=true;group.add(model);group.name="Vegetazione desertica "+id;cache.set(id,group);return group.clone();
}
