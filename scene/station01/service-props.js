import * as T from "three";
import {hellCaption} from "./hell-wordmark.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {squirtCan} from "./squirt.js";

// Shared static low-poly service-station props. All dimensions in metres.
const steel=new T.MeshStandardMaterial({color:0x687275,roughness:.72,metalness:.45,flatShading:true});
const rust=new T.MeshStandardMaterial({color:0x655047,roughness:.96,flatShading:true});
const ivory=new T.MeshStandardMaterial({color:0xc9c4ad,roughness:.91,flatShading:true});
const dark=new T.MeshStandardMaterial({color:0x343338,roughness:.83});
const glow=new T.MeshStandardMaterial({color:0xffe6b9,emissive:0xffd69a,emissiveIntensity:.75});
const make=(name)=>{const g=new T.Group();g.name=name;return g;};
function mesh(g,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
const box=(g,w,h,d,x,y,z,mat=steel)=>mesh(g,new T.BoxGeometry(w,h,d),mat,x,y,z);
function rod(g,a,b,r=.014,mat=steel){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),m=mesh(g,new T.CylinderGeometry(r,r,v.length(),5),mat);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
function compact(g){g.updateMatrixWorld(true);const batches=new Map();for(const m of [...g.children]){if(!m.isMesh||Array.isArray(m.material)||m.material.map)continue;const geo=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix);if(!batches.has(m.material))batches.set(m.material,[]);batches.get(m.material).push(geo);g.remove(m);}for(const [mat,geos] of batches){const geo=mergeGeometries(geos);if(geo)mesh(g,geo,mat);else for(const x of geos)mesh(g,x,mat);}return g;}
function print(w,h,draw){const cv=document.createElement("canvas");cv.width=w;cv.height=h;draw(cv.getContext("2d"),w,h);const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map,roughness:.93,side:T.DoubleSide});}
export function openAccordion(width,height,yellow=false){
 const frame=yellow?new T.MeshStandardMaterial({color:0xe9c029,metalness:.35,roughness:.65}):steel;
 const g=make("Cancello estensibile a pantografo · aperto"),stack=Math.min(.35,width*.20),start=-width/2+.035,end=start+stack;
 box(g,width,.044,.08,0,height-.022,0,frame);box(g,.042,height,.065,start,height/2,0,frame);
 // A recessed lower track, with no raised sill in the walking or driving path.
 box(g,width,.008,.045,0,.004,0,dark);
 for(let i=0;i<5;i++){const x=start+i*stack/5,z=(i%2?.055:-.055),next=x+stack/5;for(let j=0;j<4;j++){const a=.08+j*(height-.16)/4,b=a+(height-.16)/4;rod(g,[x,a,z],[next,b,-z],.013,frame);rod(g,[x,b,z],[next,a,-z],.013,yellow?frame:rust);}}
 box(g,.037,height-.09,.06,end,height/2,0,frame);box(g,.035,.14,.08,end+.035,1.05,0,dark);
 return compact(g);
}
export function cagePendant(){
 const g=make("Lampada industriale sospesa · gabbia");
 rod(g,[0,0,0],[0,-.45,0],.014,dark);
 mesh(g,new T.CylinderGeometry(.075,.085,.12,8),steel,0,-.49,0);
 mesh(g,new T.SphereGeometry(.067,8,5),glow,0,-.62,0).scale.y=1.3;
 for(let j=0;j<8;j++){const a=j*Math.PI/4,x=Math.cos(a),z=Math.sin(a);rod(g,[.087*x,-.5,.087*z],[.103*x,-.72,.103*z],.009);rod(g,[.103*x,-.72,.103*z],[.053*x,-.79,.053*z],.009);}
 for(const y of [-.51,-.71])mesh(g,new T.TorusGeometry(y===-.51?.087:.103,.009,4,8).rotateX(Math.PI/2),steel,0,y,0);
 return compact(g);
}
export function metalAdvert(label,w=.54,h=.72,tone="#8d3529",cardboard=false){
 const g=make("Insegna dismessa · "+label);
 const mat=cardboard?ivory:rust;
 if(label==="ROUTE 69"){
  const points=[[-.50,.39],[-.34,.50],[0,.44],[.34,.50],[.50,.39],[.44,.15],[.42,-.19],[.25,-.36],[0,-.50],[-.25,-.36],[-.42,-.19],[-.44,.15]];
  const shape=new T.Shape();points.forEach(([x,y],i)=>shape[i?"lineTo":"moveTo"](x*w,y*h));shape.closePath();
  const body=new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false});mesh(g,body,rust,0,h/2,-.007);
  const c=document.createElement("canvas");c.width=256;c.height=320;const ctx=c.getContext("2d");ctx.fillStyle="#e0dac3";ctx.fillRect(0,0,256,320);ctx.strokeStyle="#303236";ctx.lineWidth=7;ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?"lineTo":"moveTo"](128+x*243,160-y*307));ctx.closePath();ctx.stroke();ctx.fillStyle="#292d30";ctx.textAlign="center";ctx.font="900 43px Arial";ctx.fillText("ROUTE",128,104);ctx.fillRect(40,119,176,6);ctx.font="900 111px Arial";ctx.fillText("69",128,233);
  for(let i=0;i<36;i++){ctx.fillStyle=i%2?"rgba(111,72,48,.25)":"rgba(132,112,85,.18)";ctx.fillRect((i*73+11)%256,(i*97+4)%320,2+i%8,2+i%5);}
  const geo=new T.ShapeGeometry(shape),p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const face=mesh(g,geo,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.88}),0,h/2,-.009);face.rotation.y=Math.PI;
  return g;
 }
 box(g,w,h,cardboard?.025:.014,0,h/2,0,mat);
 const tex=print(256,320,(c,W,H)=>{c.fillStyle=tone;c.fillRect(0,0,W,H);c.strokeStyle="#ddc999";c.lineWidth=7;c.strokeRect(12,12,W-24,H-24);c.fillStyle="#ede0b8";c.textAlign="center";c.font="900 42px Arial";const words=label.split(" ");words.forEach((s,i)=>c.fillText(s,W/2,88+i*48,W-28));c.fillStyle="#d4ab72";c.fillRect(25,H-60,W-50,10);for(let i=0;i<20;i++){c.fillStyle=i%2?"#72574a":"#b99770";c.fillRect((i*73+11)%W,(i*97+4)%H,3+i%9,2+i%4);}});
 mesh(g,new T.PlaneGeometry(w-.018,h-.018),tex,0,h/2,-.017).rotation.y=Math.PI;
 return g;
}
export function fuelPriceBoard(){
 const g=make("Tabellone carburante · prezzi provvisori");
 for(const x of [-.58,.58]){box(g,.11,2.38,.11,x,1.19,0);box(g,.28,.10,.26,x,.05,0,dark);}
 box(g,1.50,1.60,.14,0,2.32,0,dark);
 const mat=print(384,416,(c,W,H)=>{c.fillStyle="#221d22";c.fillRect(0,0,W,H);c.fillStyle="#d71920";c.fillRect(0,0,W,90);c.fillStyle="#ffe000";c.textAlign="center";c.font="900 59px Arial";hellCaption(c,"HELL’S",W/2,65);for(const [i,name,value] of [[0,"REGULAR","3.49"],[1,"ALFA MAIL","3.89"],[2,"DIESEL","3.79"]]){const y=111+i*99;c.fillStyle="#d9cdb5";c.font="bold 24px Arial";c.fillText(name,W/2,y+22);c.fillStyle="#ffe000";c.font="bold 50px monospace";c.fillText(value,W/2,y+69);}});
 mat.userData.priceLight=true;mat.emissiveMap=mat.map;
 for(const side of [-1,1]){const m=mesh(g,new T.PlaneGeometry(1.43,1.53),mat,0,2.32,side*.073);if(side<0)m.rotation.y=Math.PI;}
 return compact(g);
}
export function paperScrap(toilet=false,variant=0){
 const g=make(toilet?"Carta igienica a terra":"Carta abbandonata"),w=toilet?.095:.15,h=toilet?.105:.20;
 const p=[-w/2,.006,-h/2,w/2,.014,-h*.43,w*.47,.005,h*.48,-w*.43,.009,h/2,0,.027,0];
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setIndex([0,4,1,1,4,2,2,4,3,3,4,0]);geo.computeVertexNormals();
 mesh(g,geo,new T.MeshStandardMaterial({color:toilet?0xf2eee3:variant%2?0xa9a08c:0xc3bba4,side:T.DoubleSide,roughness:1,flatShading:true}));
 return g;
}
export function crushedSquirt(zero=false){
 const g=make("Lattina Squirt accartocciata"),can=squirtCan(zero);
 can.updateMatrixWorld(true);
 can.traverse(m=>{if(!m.isMesh)return;m.geometry=m.geometry.clone();const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const f=Math.max(.31,1-.66*Math.exp(-Math.pow((v.y-.057)/.024,2)));v.x*=f;v.z*=.77;v.x+=.014*Math.sin(v.y*42);v.y*=.77;v.applyMatrix4(m.matrixWorld.clone().invert());p.setXYZ(i,v.x,v.y,v.z);}m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();});
 can.rotation.z=Math.PI/2;can.position.y=.036;g.add(can);return g;
}
export function satelliteDish(){
 const g=make("Parabola satellitare");box(g,.32,.045,.30,0,.023,0);rod(g,[0,.04,0],[0,1.05,0],.055);const dish=make("Riflettore concavo");dish.position.set(0,1.05,0);dish.scale.setScalar(1.48);dish.rotation.x=-.48;
 const points=[new T.Vector2(0,0),new T.Vector2(.17,.015),new T.Vector2(.32,.058),new T.Vector2(.43,.11),new T.Vector2(.44,.125)];
 mesh(dish,new T.LatheGeometry(points,12),new T.MeshStandardMaterial({color:0xc2bdb0,roughness:.79,side:T.DoubleSide,flatShading:true})).rotation.x=Math.PI/2;
 rod(dish,[0,-.34,.08],[0,-.05,.44],.022);box(dish,.09,.08,.14,0,-.05,.44,dark);g.add(compact(dish));return g;
}
export function facadeFlag(){
 const g=make("Bandiera USA · asta facciata 45 gradi");box(g,.16,.22,.07,0,0,0);rod(g,[0,0,.035],[0,1.02,1.055],.025);mesh(g,new T.IcosahedronGeometry(.043,0),ivory,0,1.02,1.055);
 const mat=print(380,200,(c,W,H)=>{for(let j=0;j<13;j++){c.fillStyle=j%2?"#ddd6bc":"#a83f41";c.fillRect(0,j*H/13,W,H/13+1);}const a=W*.40,b=H*7/13;c.fillStyle="#384a6b";c.fillRect(0,0,a,b);c.fillStyle="#ded7be";for(let r=0;r<9;r++){const n=r%2?5:6;for(let j=0;j<n;j++){const x=(j+(r%2?1:.5))*a/6,y=(r+.5)*b/9;c.beginPath();for(let k=0;k<10;k++){const t=k*Math.PI/5-Math.PI/2,rr=k%2?1.5:3.3;k?c.lineTo(x+Math.cos(t)*rr,y+Math.sin(t)*rr):c.moveTo(x+Math.cos(t)*rr,y+Math.sin(t)*rr);}c.closePath();c.fill();}}});
 // Static hanging cloth: hoist stays on the inclined staff, free edge drops under gravity.
 const geo=new T.PlaneGeometry(1.02,.58,18,10),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
   const u=(p.getX(i)+.51)/1.02,v=(p.getY(i)+.29)/.58;
   const droop=u*u,fold=.036*Math.sin(u*11+v*2.7)*Math.sin(Math.PI*u);
   p.setXYZ(i,.12*u+fold,.39+v*.54-.63*droop-.14*u,.425+v*.54+.24*u+.05*Math.sin(u*7)*u);
 }
 geo.computeVertexNormals();mesh(g,geo,mat);return g;
}
