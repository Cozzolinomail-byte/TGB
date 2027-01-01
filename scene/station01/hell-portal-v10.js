import {hellGlyphs} from "./hell-wordmark.js";
import {hellRed} from "./hell-palette.js";
import * as T from "three";
import {hellWomanPaths} from "./hell-woman.js";
export function portal10(scene,world,{variant='10',indoor=false}={}){
 const goalpost=variant==='2';
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.style.cssText="position:absolute;width:0;height:0;pointer-events:none";document.body.appendChild(svg);
 function sample(d,step=9){let p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.appendChild(p);let l=p.getTotalLength(),n=Math.ceil(l/step),a=[];for(let i=0;i<=n;i++){let q=p.getPointAtLength(i*l/n);a.push([q.x,q.y])}p.remove();return a}
function outline(d){let tok=d.match(/[MLHVCQZ]|-?(?:\d+(?:\.\d*)?|\.\d+)/g),i=0,x=0,y=0,v=[];const num=()=>+tok[i++],put=(a,b)=>{x=a;y=b;v.push([x,y])};while(i<tok.length){let k=tok[i++];if(k==='M'||k==='L')put(num(),num());else if(k==='H')put(num(),y);else if(k==='V')put(x,num());else if(k==='C'){let a=x,b=y,c=num(),e=num(),f=num(),g=num(),h=num(),j=num();for(let n=1;n<=12;n++){let t=n/12,u=1-t;put(u*u*u*a+3*u*u*t*c+3*u*t*t*f+t*t*t*h,u*u*u*b+3*u*u*t*e+3*u*t*t*g+t*t*t*j)}}else if(k==='Q'){let a=x,b=y,c=num(),e=num(),f=num(),g=num();for(let n=1;n<=10;n++){let t=n/10,u=1-t;put(u*u*a+2*u*t*c+t*t*f,u*u*b+2*u*t*e+t*t*g)}}else if(k==='Z')break}return v}
const glyphs=hellGlyphs.map(([d,o,x])=>[outline(d),o,x]);
const core=hellWomanPaths.slice(0,5),hair=hellWomanPaths[5],legs=hellWomanPaths.slice(6);
const mesh=[],steel=['#435158','#657379','#526168','#7c8688'];function face(v,col,kind='',shade=1){mesh.push({v,col,kind,shade})}function beam(u,v,r,cols=steel){let d=v.map((x,i)=>x-u[i]),l=Math.hypot(...d)||1;d=d.map(x=>x/l);const k=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[d[1]*k[2]-d[2]*k[1],d[2]*k[0]-d[0]*k[2],d[0]*k[1]-d[1]*k[0]],n=Math.hypot(...e);e=e.map(x=>x/n*r);let f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];let p=[u,v].map(q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>q.map((x,k)=>x+i*e[k]+j*f[k])));for(let i=0;i<4;i++){let j=(i+1)%4;face([p[0][i],p[0][j],p[1][j],p[1][i]],cols[i%cols.length])}face(p[0],cols[0]);face(p[1],cols[0])}
function inset(poly,r){let n=poly.length,area=poly.reduce((s,p,i)=>{let q=poly[(i+1)%n];return s+p[0]*q[1]-p[1]*q[0]},0),sign=area>=0?1:-1;function norm(a,b){let x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l*sign,x/l*sign]}return poly.map((p,i)=>{let a=norm(poly[(i+n-1)%n],p),b=norm(p,poly[(i+1)%n]),den=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+r*(a[0]+b[0])/den,p[1]+r*(a[1]+b[1])/den]})}
function channel(g,side,rim){let[poly,offset,origin]=g,pts=poly.map(([x,y])=>[side*(x-origin+offset)*.0105,3.98+(232-y)*.010]);let back=pts.map(([x,y])=>[x,y,.035*side]),front=pts.map(([x,y])=>[x,y,.31*side]);face(back,'#657379');for(let i=0;i<pts.length;i++){let j=(i+1)%pts.length,q=Math.atan2(pts[j][1]-pts[i][1],pts[j][0]-pts[i][0]);face([back[i],back[j],front[j],front[i]],Math.cos(q)>.4?'#ffe05a':Math.cos(q)<-.4?'#b68b00':'#eec100')}face(front,'#ffda27');face(inset(pts,rim).map(([x,y])=>[x,y,.312*side]),hellRed,'red')}
const half=2.76,low=.16,top=3.98,chord=3.40,inner=1.13,dep=.48;
if(!indoor&&!goalpost){
for(const z of [-dep,dep]){for(const side of [-1,1]){const x=side*half;beam([x,0,z],[x,low,z],.26,['#a6a396','#8f9189','#bdb9ac']);beam([x,low,z],[x,top,z],.062);const diag=y=>side*(half-(half-inner)*(y-low)/(top-low));beam([x,low,z],[side*inner,top,z],.052);let lv=[1.05,2.18,chord];for(let i=0;i<2;i++){let a=lv[i],b=lv[i+1];beam([x,a,z],[diag(b),b,z],.024);beam([diag(a),a,z],[x,b,z],.024);beam([x,a,z],[diag(a),a,z],.028)}}beam([-half,top,z],[half,top,z],.052);beam([-half,chord,z],[half,chord,z],.043);for(let j=0;j<3;j++){let x=-half+2*half*j/3,y=-half+2*half*(j+1)/3;beam([x,chord,z],[y,top,z],.026);beam([x,top,z],[y,chord,z],.026);beam([y,chord,z],[y,top,z],.030)}}
for(const x of [-half,-half/3,half/3,half]){beam([x,top,-dep],[x,top,dep],.043);beam([x,chord,-dep],[x,chord,dep],.035)}for(const x of [-half,half]){beam([x,chord,-dep],[x,top,dep],.026);beam([x,top,-dep],[x,chord,dep],.026)}}
if(!indoor&&goalpost){
 // One faceted steel mast, horizontal T crossarm and small upper sign rails.
 beam([0,0,0],[0,.16,0],.46,['#a6a396','#8f9189','#bdb9ac']);
 beam([0,.16,0],[0,3.98,0],.18);
 beam([-half,3.98,0],[half,3.98,0],.115);
 for(const side of [-1,1])beam([side*1.04,3.98,0],[side*1.04,4.18,0],.065);
}
if(!indoor){beam([-half,4.14,0],[half,4.14,0],.035);beam([-half,5.08,0],[half,5.08,0],.033);for(const x of [-2.38,-1.34,0,1.34,2.38])beam([x,3.98,0],[x,5.08,0],.029);beam([0,5.08,0],[0,6.20,0],.025);}for(const side of (indoor?[1]:[-1,1]))glyphs.forEach((g,i)=>channel(g,side,i===5?.012:.025));
function tube(path,kind,r=.024){let pts=sample(path).map(([x,y])=>[(500-x)*.00345,6.30+(1017-y)*.00285,0]),rings=pts.map((p,i)=>{let a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return Array.from({length:6},(_,j)=>{let t=j*Math.PI/3;return[p[0]-dy/l*r*Math.cos(t),p[1]+dx/l*r*Math.cos(t),p[2]+r*Math.sin(t)]})});for(let i=0;i<rings.length-1;i++)for(let j=0;j<6;j++){let k=(j+1)%6;face([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],'#ffdb3c',kind,[.90,1,.85,.90,1,.85][j])}face(rings[0],'#ffdb3c',kind);face(rings.at(-1),'#ffdb3c',kind)}core.forEach(v=>tube(v,'body'));tube(hair,'hair');legs.forEach((v,i)=>tube(v,'leg'+i));if(!indoor)beam([0,6.27,-.065],[0,6.27,.065],.018);

 svg.remove();
 const entry=world?.size.entrance;
 const group=new T.Group();group.name=indoor?"HELL’S · Mini neon":goalpost?"HELL’S · Goalpost Sign v2":"HELL’S · Portal Sign v10";
 if(indoor){group.scale.setScalar(.29);group.position.y=-3.98*.29;}else{group.position.set(entry.x,0,entry.z);group.rotation.y=entry.yaw;}scene.add(group);
 // Patch 52: open neon silhouette, no mesh backing.
 const batches=new Map();
 for(const f of mesh){
   const key=f.col+"|"+f.kind+"|"+f.shade;
   if(!batches.has(key))batches.set(key,{col:f.col,kind:f.kind,shade:f.shade,points:[]});
   const out=batches.get(key).points,pts=f.v.map(p=>new T.Vector3(...p));
   if(pts.length<3)continue;
   const normal=new T.Vector3();
   for(let i=0;i<pts.length;i++)normal.add(new T.Vector3().crossVectors(pts[i],pts[(i+1)%pts.length]));
   if(normal.lengthSq()<1e-14)continue;
   const abs=[Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z)],axis=abs.indexOf(Math.max(...abs));
   const flat=pts.map(p=>axis===0?new T.Vector2(p.y,p.z):axis===1?new T.Vector2(p.x,p.z):new T.Vector2(p.x,p.y));
   for(const tri of T.ShapeUtils.triangulateShape(flat,[]))for(const i of tri)out.push(...pts[i].toArray());
 }
 // Bake the halo once in sign space, sharing it between both faces.
 const letterLights=[];
 if(goalpost&&!indoor){
   const mask=document.createElement("canvas");
   mask.width=640;mask.height=320;
   const ctx=mask.getContext("2d");
   ctx.fillStyle="white";
   for(const [path,offset,origin] of hellGlyphs){
     ctx.setTransform(1.05,0,0,1,320+(offset-origin)*1.05,44);
     ctx.fill(new Path2D(path));
   }
   const canvas=mask.cloneNode(),blur=canvas.getContext("2d");
   for(const radius of [18,6]){
     blur.filter="blur("+radius+"px)";
     blur.drawImage(mask,0,0);
   }
   // Keep the additive halo outside the lettering so it cannot wash out the ink.
   blur.filter="none";
   blur.globalCompositeOperation="destination-out";
   blur.drawImage(mask,0,0);
   const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),color:hellRed,
     transparent:true,blending:T.AdditiveBlending,opacity:.76,depthWrite:false,toneMapped:false});
   const plane=new T.PlaneGeometry(6.4,3.2);
   for(const side of [-1,1]){
     const glow=new T.Mesh(plane,mat);
     glow.name="Alone lettere HELL’S";
     glow.position.set(0,5.14,side*.318);
     glow.rotation.y=side===1?0:Math.PI;
     glow.visible=false;
     group.add(glow);letterLights.push(glow);
   }
 }
 const animated=[];
 for(const batch of batches.values()){
   if(!batch.points.length)continue;
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(batch.points,3));geo.computeVertexNormals();
   const mat=new T.MeshBasicMaterial({color:batch.col,side:T.DoubleSide,toneMapped:false});
   mat.userData.lightFace=batch.shade===.85;
   if(batch.kind==="red") Object.assign(mat,{polygonOffset:true,polygonOffsetUnits:-3});
   const obj=new T.Mesh(geo,mat);obj.name=(goalpost?"Goalpost v2 · ":"Portale v10 · ")+(batch.kind||"struttura");group.add(obj);
   if(batch.kind) animated.push({mat,...batch});
 }
 if(!indoor){
 for(const side of (goalpost?[0]:[-1,1])){
  const width=goalpost?.92:1.48,depth=goalpost?.92:.62;
  const m=new T.Mesh(new T.BoxGeometry(width,3.98,depth),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
  m.position.set(entry.x,1.99,entry.z-side*2.76);m.name=goalpost?"Goalpost HELL · palo":"Portale HELL · pilastro";m.userData.kind="solid";scene.add(m);world.parts.push(m);
  world.blocks.push({x:m.position.x,z:m.position.z,a:width/2,b:depth/2,m});
 }
 document.documentElement.dataset.hellPortal=variant;
 document.documentElement.dataset.hellSignPosts=goalpost?"1":"2";
 document.documentElement.dataset.hellEntrance=[entry.x,entry.z,entry.yaw].join(",");
 }
 return (on,seconds=performance.now()/1000)=>{
  group.visible=on;
  const phase=Math.floor(seconds/.85)%4;
  for(const {mat,kind,shade} of animated){
   let c=kind==="red"?(mat.userData.lit?"#ff4132":hellRed):kind==="hair"?(shade===1?"#ffb299":"#ff4935"):kind==="body"?(shade===1?"#fffbd7":"#ffe449"):((kind==="leg0"&&phase===1)||(kind==="leg1"&&phase===2))?(shade===1?"#fff3ac":"#ffdb3c"):"#655b46";
   if(kind==="red"&&letterLights.length){
     for(const light of letterLights)light.visible=!!mat.userData.lit&&!mat.userData.off;
     c=hellRed;
   }
   mat.color.set(c);
   if(kind==="red"&&letterLights.length&&mat.userData.lit)mat.color.multiplyScalar(1.65);
   if(mat.userData.off)mat.color.multiplyScalar(kind==="red"?.28:.12);
  }
 };
}
