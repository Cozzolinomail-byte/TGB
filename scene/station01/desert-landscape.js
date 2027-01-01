import {layoutResolver} from "./hell-layout.js";
import * as T from "three";
import {desertProp} from "./desert-props.js";
// Shared modular terrain: real nearby sand, distant layered mesas, gradient sky.
export function desertLandscape(scene,world){
 const sand=new T.MeshStandardMaterial({color:0xc9a47a,roughness:1}),haze=0xe6c6a2;
 scene.background=new T.Color(haze);scene.fog=new T.Fog(haze,64,205);
 const sky=new T.Mesh(new T.SphereGeometry(244,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0},top:{value:new T.Color(0x5d9dcb)},horizon:{value:new T.Color(0xf4d8b8)}},
  vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`varying vec3 v;uniform vec3 top;uniform vec3 horizon;uniform float dusk;
void main(){
 vec3 ray=normalize(v);
 float h=ray.y;
 vec3 day=mix(horizon,top,smoothstep(-.04,.72,h));
 float west=max(0.,dot(ray,normalize(vec3(-25.,2.,-19.))));
 vec3 afterglow=mix(vec3(.94,.24,.185),vec3(.49,.13,.345),smoothstep(.0,.15,h));
 afterglow=mix(afterglow,vec3(.045,.109,.33),smoothstep(.095,.305,h));
 afterglow+=vec3(.25,.087,.033)*pow(west,7.)*(1.-smoothstep(.04,.31,h));
 gl_FragColor=vec4(mix(day,afterglow,dusk),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
 }));
 sky.name="Cielo · gradiente desertico";sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
 function plane(w,d,x,z,y){const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),sand);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);}
 // The lot supplies the sand up to the shoulder. Only fill the far side
 // of the highway and its two lateral continuations here.
 const {roadZ,roadWidth}=world.size.traffic,far=roadZ+roadWidth/2;
 plane(440,220-far,0,(220+far)/2,-.004);
 for(const side of [-1,1])plane(160,far-20.1,side*140,(far+20.1)/2,-.004);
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
 // Asset library shared with the forecourt. Low density near the playable boundaries.
 const plants=[83,104,106,103,105,107,82,84];
 const sites=[[-26,4],[-28,14],[-27,34],[-17,35],[0,35],[20,35],[35,14],[29,1],[-26,-13],[-11,-22],[25,-18],[28,-11]];
 const plant=layoutResolver("plants");
 for(const [j,site] of sites.entries()){
  const id=plants[j%plants.length],g=desertProp(id),scale=.75+rand()*.65;
  const [x,z,angle]=plant(id,...site,j*1.7);
  g.position.set(x,world.ground(x,z),z);g.rotation.y=angle;g.scale.setScalar(scale);scene.add(g);
  const box=new T.Box3().setFromObject(g),s=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  if(id===83||id===104||id===103)world.blocks.push({x:center.x,z:center.z,a:s.x*.5,b:s.z*.5,m:g});
  for(let k=0;k<4;k++){
   const angle=rand()*6.283,dist=1.1+rand()*2.2,px=x+Math.cos(angle)*dist,pz=z+Math.sin(angle)*dist;
   if(Math.abs(px)<24&&pz>-6&&pz<31)continue;
   if(Math.abs(px)<22.3&&pz>=-19.8&&pz<=-6)continue;
   if(Math.abs(px-world.size.ramp)<3.1&&pz<-6&&pz>-14)continue;
   const q=desertProp([84,106,107,82][k]);q.position.set(px,world.ground(px,pz),pz);q.rotation.y=angle;q.scale.setScalar(.6+rand()*.55);scene.add(q);
  }
 }
 for(const [x,z] of [[-36,37],[34,38]]){const g=desertProp(108);g.position.set(x,world.ground(x,z),z);g.scale.setScalar(1.7);scene.add(g);}
 document.documentElement.dataset.hellDesertFlora="shared-seven-species";
 document.documentElement.dataset.hellLandscape="three-depths";document.documentElement.dataset.hellDesertLimit=[world.bounds.x,world.bounds.zMin,world.bounds.zMax].join(",");
 return p=>Math.abs(p.x)>32||p.z<-22||p.z>38?new T.Vector3(T.MathUtils.clamp(p.x,-29,29),p.y,T.MathUtils.clamp(p.z,-19,35)):null;
}
