import * as T from "three";
// Shared modular terrain: real nearby sand, distant layered mesas, gradient sky.
export function desertLandscape(scene,world){
 const sand=new T.MeshStandardMaterial({color:0xc9a47a,roughness:1}),haze=0xe6c6a2;
 scene.background=new T.Color(haze);scene.fog=new T.Fog(haze,64,205);
 const sky=new T.Mesh(new T.SphereGeometry(244,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x5d9dcb)},horizon:{value:new T.Color(0xf4d8b8)}},
  vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`varying vec3 v;uniform vec3 top;uniform vec3 horizon;void main(){float t=smoothstep(-.04,.72,normalize(v).y);gl_FragColor=vec4(mix(horizon,top,t),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
 }));
 sky.name="Cielo · gradiente desertico";sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
 function plane(w,d,x,z,y){const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),sand);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);}
 plane(440,226,0,107,-.004);plane(440,214,0,-113,-.754);
 let state=1733;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(const [distance,count,height,palette] of [[77,21,6,[0xb29378,0xb89c82,0xa88b76]],[119,19,12,[0xc5ac95,0xbba28f,0xcab4a0]],[172,16,19,[0xd6bda8,0xcbb6a7,0xd7c1b2]]]){
  for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2+(rand()-.5)*.14,r=distance+(rand()-.5)*14,w=9+rand()*17,d=7+rand()*15,h=height*(.45+rand()*.85),n=7,ps=[],idx=[];
   for(let j=0;j<n;j++){const b=j/n*Math.PI*2,rr=.82+rand()*.28;ps.push(Math.cos(b)*w*rr,-1,Math.sin(b)*d*rr);}
   for(let j=0;j<n;j++){const b=j/n*Math.PI*2,rr=.50+rand()*.25;ps.push(Math.cos(b)*w*rr,h*(.78+rand()*.25),Math.sin(b)*d*rr);}
   for(let j=0;j<n;j++){const k=(j+1)%n;idx.push(j,k,j+n,k,k+n,j+n);}
   for(let j=1;j<n-1;j++)idx.push(n,n+j+1,n+j);
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(ps,3));geo.setIndex(idx);geo.computeVertexNormals();
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:palette[i%3],flatShading:true,roughness:1,side:T.DoubleSide}));
   m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.rotation.y=rand()*Math.PI;m.name="Fondale · mesa";scene.add(m);
  }
 }
 const cloudMat=new T.MeshBasicMaterial({color:0xfff1de,fog:false}),cloudGeo=new T.IcosahedronGeometry(1,1);
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,d=100+rand()*35,yy=27+rand()*22;const g=new T.Group();g.position.set(Math.cos(a)*d,yy,Math.sin(a)*d);
  for(let j=0;j<5;j++){const m=new T.Mesh(cloudGeo,cloudMat);m.position.set((j-2)*3.2,Math.sin(j*1.1)*.8,Math.cos(j)*.8);m.scale.set(4+rand()*2,1.1+rand()*1.5,2.1+rand());g.add(m);}g.rotation.y=a+Math.PI/2;scene.add(g);}
 const greens=[0x697b4f,0x7d8956,0x596f48].map(color=>new T.MeshStandardMaterial({color,roughness:.93,flatShading:true}));
 const rockMat=new T.MeshStandardMaterial({color:0x987b62,roughness:1,flatShading:true}),rockGeo=new T.DodecahedronGeometry(1,0);
 function stem(g,a,b,r,mat){const v=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r*.88,r,v.length(),7),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;g.add(m);}
 const sites=[[-26,4],[-28,14],[-27,34],[-17,35],[0,35],[20,35],[28,14],[26,1],[-20,-13],[-11,-18],[21,-16],[28,-11]];
 sites.forEach(([x,z],i)=>{const h=1.1+rand()*1.15,g=new T.Group(),mat=greens[i%3],v=(x,y)=>new T.Vector3(x,y,0);
  g.name="Deserto · cactus";g.position.set(x,world.ground(x,z),z);stem(g,v(0,0),v(0,h),.095*h,mat);
  for(const s of [-1,1]){const y=h*(s<0?.43:.57),end=h*(s<0?.76:.91),r=h*.066;stem(g,v(0,y),v(s*h*.26,y+.10*h),r,mat);stem(g,v(s*h*.26,y+.10*h),v(s*h*.26,end),r,mat);const cap=new T.Mesh(new T.SphereGeometry(r,7,4),mat);cap.position.set(s*h*.26,end,0);g.add(cap);}
  const cap=new T.Mesh(new T.SphereGeometry(.084*h,7,4),mat);cap.position.y=h;g.add(cap);g.rotation.y=i*1.7;scene.add(g);world.blocks.push({x,z,a:h*.33,b:h*.33,m:g});});
 for(let i=0;i<44;i++){const zone=i%4;let x,z;if(zone===0){x=-25-rand()*12;z=-3+rand()*41;}else if(zone===1){x=25+rand()*12;z=-3+rand()*41;}else if(zone===2){x=-29+rand()*58;z=32+rand()*12;}else{x=-28+rand()*56;z=-12-rand()*14;if(Math.abs(x-world.size.ramp)<3)continue;}
  const m=new T.Mesh(rockGeo,rockMat),s=.07+rand()*.29;m.position.set(x,world.ground(x,z)+s*.29,z);m.scale.set(s*(1.1+rand()),s*.55,s);m.rotation.y=rand()*6.28;scene.add(m);}
 document.documentElement.dataset.hellLandscape="three-depths";document.documentElement.dataset.hellDesertLimit=[world.bounds.x,world.bounds.zMin,world.bounds.zMax].join(",");
 return p=>Math.abs(p.x)>32||p.z<-22||p.z>38?new T.Vector3(T.MathUtils.clamp(p.x,-29,29),p.y,T.MathUtils.clamp(p.z,-19,35)):null;
}
