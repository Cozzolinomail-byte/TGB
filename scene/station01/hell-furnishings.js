import {serviceYard} from "./hell-yard.js";
import {layoutResolver} from "./hell-layout.js";
import {safetySign,signSpecs,pictogram} from "./safety-signs.js";
import {drawHellWordmark,hellCaption} from "./hell-wordmark.js";
import {squirtDecal,squirtCan,coolerHeader,coolerSides,coolerTop,lettering} from "./squirt.js";
import {cornerFloor} from "./hell-corner.js";
import {desertProp} from "./desert-props.js";
import {SVGLoader} from "three/addons/loaders/SVGLoader.js";
import {trident} from "./hell-trident.js";
import {register} from "./cash-register.js";
import {dinerBooth,cocktailTable,boothArc,boothCollision} from "./hell-diner-seating.js";
import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import approved from "./hell-approved.json";
import {hellRed as red} from "./hell-palette.js";
import {hellWomanPaths} from "./hell-woman.js";
import {portal10} from "./hell-portal-v10.js";
import {carWashSign} from "./sexy-car-wash.js";
import {openAccordion,cagePendant,metalAdvert,fuelPriceBoard,paperScrap,crushedSquirt,satelliteDish,facadeFlag} from "./service-props.js";
export const unionNotice={title:"U.S.A. · UNITED STRIPPERS OF AMERICA",lines:["THIS IS NOT A TOILET.","THIS IS A TEMPORARY UNION DRESSING ROOM.","If management wants its toilet back, management can build us a real dressing room.","SOLIDARITY IS SEXY.","NO BACKSTAGE, NO ASS."]};

// Local coordinates in metres, with +Z facing the customer. Each recipe is
// used both by the showroom and the station. Batch the solid faces per model.
const black=0x26232c, steel=0x839399, chrome=0xcad3d1, white=0xfff8df,
  yellow=0xffd21c, blue=0x297797, mint=0x73ddc6, velvet=0x781837, tan=0xc28b52;
const colors=[red,yellow,blue,mint,white];
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65});
const ceramic=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:0,side:T.DoubleSide});
const latex=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.075,metalness:.12,clearcoat:1,clearcoatRoughness:.035,side:T.DoubleSide});
const sequins=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.095,metalness:.72,clearcoat:1,clearcoatRoughness:.045,flatShading:true,side:T.DoubleSide});
let textileEnv;
function textileLighting(){
 if(textileEnv)return;
 const cv=document.createElement("canvas");cv.width=256;cv.height=128;
 const c=cv.getContext("2d");c.fillStyle="#43404a";c.fillRect(0,0,256,128);
 for(const [x,y,w,h] of [[12,12,16,75],[66,5,39,19],[136,17,12,81],[191,25,48,13]]){
  c.fillStyle="#f8f3ff";c.fillRect(x,y,w,h);c.fillStyle="#ffffff";c.fillRect(x+2,y+2,w-4,h-4);
 }
 textileEnv=new T.CanvasTexture(cv);textileEnv.colorSpace=T.SRGBColorSpace;textileEnv.mapping=T.EquirectangularReflectionMapping;
 chromeFinish.envMap=textileEnv;chromeFinish.envMapIntensity=1.8;chromeFinish.needsUpdate=true;
 latex.envMap=sequins.envMap=textileEnv;latex.envMapIntensity=1.65;sequins.envMapIntensity=2.1;
 latex.needsUpdate=sequins.needsUpdate=true;
}
function tileTexture(floor=false){
 const cv=document.createElement("canvas");cv.width=floor?128:64;cv.height=floor?128:448;
 const c=cv.getContext("2d");c.fillStyle=floor?"#4d383b":"#b3acaa";c.fillRect(0,0,cv.width,cv.height);
 if(floor){for(let j=0;j<2;j++)for(let i=0;i<2;i++){c.fillStyle=(i+j)%2?"#211b23":"#bf1629";c.fillRect(i*64+1,j*64+1,62,62)}}
 else for(let j=0;j<7;j++){c.fillStyle=j===2?"#ce1629":"#f5eee3";c.fillRect(1,j*64+1,62,62);}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
function tilePanel(w,h,floor=false){
 const tex=tileTexture(floor);tex.repeat.set(w/(floor?.50:.24),floor?h/.50:1);
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:floor?.36:.29,side:T.DoubleSide}));
}
const chromeFinish=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.92,roughness:.16,clearcoat:1,clearcoatRoughness:.07});
const costumeColors={black:0x17141c,rose:0xf18dad,fuchsia:0xe51a86,red:0xc70c33,gold:0xe5b537};
export function prop(id){
 const group=new T.Group(), faces=[],finishes=new Map();
 group.name=approved[id][1];group.userData.id=id;
 if(id>=125&&id<=146){group.add(safetySign(id));return group;}
 if(id>=111&&id<=124){const model=({111:()=>openAccordion(5.9,3.08,true),112:cagePendant,113:()=>metalAdvert("ROUTE 69",.50,.66,"#444c48"),114:()=>metalAdvert("MOTOR OIL",.58,.78,"#8d3529"),115:()=>metalAdvert("AUTO PARTS",.65,.53,"#3d6263"),116:()=>metalAdvert("LUBE CHANGE",.55,.69,"#98733d"),117:()=>metalAdvert("SQUIRT",.52,.83,"#97362e",true),118:fuelPriceBoard,119:()=>paperScrap(false,0),120:()=>paperScrap(true,0),121:()=>crushedSquirt(false),122:()=>crushedSquirt(true),123:satelliteDish,124:facadeFlag})[id]();group.add(model);return group;}
 function add(g,x,y,z,c,rz=0){
  g.rotateZ(rz);g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c);
  for(let i=0;i<a.length;i+=3)color.toArray(a,i);
  g.setAttribute('color',new T.BufferAttribute(a,3));
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  faces.push(g);
 }
 const box=(x,y,z,w,h,d,c,a)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,a);
 const round=(x,y,z,r,h,c,a=0,r2=r)=>add(new T.CylinderGeometry(r,r2,h,14),x,y,z,c,a);
 function finish(g,x,y,z,c,material){
  g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c);
  for(let i=0;i<a.length;i+=3)color.toArray(a,i);
  g.setAttribute("color",new T.BufferAttribute(a,3));
  if(!finishes.has(material))finishes.set(material,[]);
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  finishes.get(material).push(g);
 }
 function drape(x,y,z,w,len,c,glitter,phase=0){
  textileLighting();
  // Cloth crest rests on the rail; asymmetric tails fall on both sides.
  const columns=12,rows=30;
  function point(u,v,offset=0){
   const a=Math.min(1,Math.abs(v)/.15)*Math.PI/2,tail=Math.max(0,(Math.abs(v)-.15)/.85);
   const wave=(.011*Math.cos(u*5*Math.PI+phase)+.008*Math.cos(u*9*Math.PI-phase))*tail;
   return new T.Vector3(x+u*w*.5*(1+.14*tail),y+.036*Math.cos(a)-tail*len*(v<0?.77:1)+tail*.022*Math.sin(u*7+phase),
    z+Math.sign(v)*(.045*Math.sin(a)+wave+.018*tail+offset));
  }
  const positions=[],indices=[],uv=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
   const p=point(i/columns*2-1,j/rows*2-1);
   positions.push(...p.toArray());uv.push(i/columns,j/rows);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
   const a=j*(columns+1)+i,b=a+1,d=a+columns+1,e=d+1;indices.push(a,b,d,b,e,d);
  }
  const cloth=new T.BufferGeometry();cloth.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  cloth.setAttribute("uv",new T.Float32BufferAttribute(uv,2));cloth.setIndex(indices);cloth.computeVertexNormals();
  finish(cloth,0,0,0,c,latex);
  if(glitter){
   // A dense grid of square, faceted paillettes follows every fold.
   const ps=[],cs=[],us=[],ix=[],base=new T.Color(c),light=new T.Color(c===costumeColors.black?0xa9a2bb:0xffe6bc);
   for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const u=(i+.5)/columns*2-1,v=(j+.5)/rows*2-1;
    const q=.83/columns,r=.83/rows,n=ps.length/3;
    const color=base.clone().lerp(light,((i*13+j*7)%17===0)?.90:.16+((i*3+j*5)%9)*.055);
    const corners=[[-q,-r],[q,-r],[q,r],[-q,r]];
    for(let k=0;k<4;k++){
     ps.push(...point(u+corners[k][0],v+corners[k][1],.004+(k===((i+j)%4)?.003:0)).toArray());
     cs.push(...color.toArray());us.push(k===1||k===2?1:0,k>=2?1:0);
    }
    ix.push(n,n+1,n+2,n,n+2,n+3);
   }
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("color",new T.Float32BufferAttribute(cs,3));g.setAttribute("uv",new T.Float32BufferAttribute(us,2));g.setIndex(ix);g.computeVertexNormals();
   if(!finishes.has(sequins))finishes.set(sequins,[]);finishes.get(sequins).push(g);
  }
 }
 function featherBoa(x,y,z,c){
  // Loop over the rail, with irregular narrow feather tips rather than beads.
  for(let i=0;i<25;i++){
   const t=i/24*2-1,a=Math.min(1,Math.abs(t)/.14)*Math.PI/2;
   const yy=y+.040*Math.cos(a)-Math.max(0,(Math.abs(t)-.14)/.86)*(.37+(t>0?.16:0));
   const zz=z+Math.sign(t)*(.058*Math.sin(a)+Math.abs(t)*.021);
   const xx=x+.027*Math.sin(i*.62);
   add(new T.IcosahedronGeometry(.034,0),xx,yy,zz,c);
   for(let k=0;k<5;k++){
    const a=k*1.256+i*2.39;
    const g=new T.ConeGeometry(.019,.087+((i+k)%3)*.016,4).rotateZ(Math.sin(a)*1.1).rotateX(Math.cos(a)*1.1);
    add(g,xx+.032*Math.sin(a),yy-.023,zz+.032*Math.cos(a),[c,0xffb5d3,0xf6579d][(i+k)%3]);
   }
  }
 }
 function sign(text,x,y,z,w,h,c=white,bg=black){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const ctx=cv.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);}
  ctx.fillStyle='#'+new T.Color(c).getHexString();ctx.font='900 100px Arial';
  ctx.textAlign='center';ctx.textBaseline='middle';if(/^HELL[’']S$/.test(text))hellCaption(ctx,text,256,69,482);else ctx.fillText(text,256,69,482);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:bg?0:.45}));
  m.position.set(x,y,z);group.add(m);
 }
 function shelves(w,h,d,n,c=steel){
  for(const s of [-1,1])box(s*(w-.036)/2,h/2,0,.036,h,d,c);
  for(let i=0;i<=n;i++)box(0,.04+i*(h-.06)/n,0,w-.072,.04,d,c);
 }
 function stock(w,base,depth,wall=false){
  const families=[
   {kind:"box",h:.29,sku:[[0xb7a17e,.91],[0x9b6246,.83],[0x596d72,.96]]},
   {kind:"tin",h:.26,sku:[[0x4a6172,.85],[0xd0a74c,.94],[0x86413e,.80]]},
   {kind:"bottle",h:.25,sku:[[0xc6c0a3,.95],[0x64837a,.87],[0x596371,.79]]},
   {kind:"roll",h:.18,sku:[[0xb9b29a,.93],[0x9a7960,.80],[0x52636c,.86]]},
   {kind:"pack",h:.09,sku:[[0xc7bba4,.95],[0x8e584c,.88],[0x89958b,.96],[0xc1aa61,.91]]}
  ];
  for(let j=0;j<families.length;j++)for(const side of (wall?[1]:[-1,1])){
   const {kind,h,sku}=families[j],y=[.15,.52,.91,1.30,1.65][j]+.024;
   const d=depth[j]??(wall?.23:.28),section=(w-.12)/sku.length;
   for(let k=0;k<sku.length;k++){
    const [color,factor]=sku[k],count=j===0?2:3,pitch=(section-.034)/count,ww=pitch*.87,hh=h*factor;
    const available=wall?d-.042:d/2-.033;
    const dd=Math.min(available*.44,ww*.75);
    for(let facing=0;facing<count;facing++)for(let row=0;row<2;row++){
     const x=-w/2+.06+k*section+.017+(facing+.5)*pitch;
     const z=wall?-base/2+.031+dd/2+row*(dd+.010):side*(.026+dd/2+row*(dd+.010));
     const label=0xe0d5b9,front=z+side*(dd/2+.001);
     if(kind==="tin"||kind==="roll"){
      const r=Math.min(ww,dd)*.48;
      round(x,y+hh/2,z,r,hh,color);
      round(x,y+hh-.004,z,r*1.015,.009,kind==="tin"?chrome:0xd9d3bb);
      if(kind==="tin")box(x,y+hh*.53,z+side*(r+.001),r*1.2,hh*.31,.002,label);
     }else if(kind==="bottle"){
      const shape=new T.BoxGeometry(ww,hh*.79,dd),pos=shape.attributes.position;
      for(let q=0;q<pos.count;q++)if(pos.getY(q)>0){pos.setX(q,pos.getX(q)*.72);pos.setZ(q,pos.getZ(q)*.84);}
      shape.computeVertexNormals();add(shape,x,y+hh*.395,z,color);
      round(x+ww*.13,y+hh*.86,z,Math.min(ww,dd)*.28,hh*.18,0x44484b);
      box(x,y+hh*.36,front,ww*.66,hh*.24,.002,label);
     }else{
      box(x,y+hh/2,z,ww,hh,dd,color);
      box(x,y+hh*.52,front,ww*.73,hh*.31,.002,label);
      box(x,y+hh*.66,front+side*.001,ww*.47,hh*.055,.002,color);
     }
    }
   }
  }
 }
 function cans(w,z,y,n,c){
  for(let i=0;i<n;i++){
   let x=w*((i+.5)/n-.5);
   round(x,y+.096,z,.049,.19,c||colors[i%5]);
   round(x,y+.2,z,.046,.017,chrome);
   round(x,y+.1,z,.05,.035,white);
  }
 }
 function screen(x,y,z,w,h){
  box(x,y,z,w,h,.07,black);box(x,y,z+.038,w*.88,h*.75,.01,blue);
 }
 switch(id){
 case 1: register(add);break;
 case 4:{
  // Same footprint. Close the risers all the way down to the counter.
  for(let j=0;j<3;j++){
   const h=.06+j*.04;
   box(0,h/2,.1-j*.1,.38,h,.1,black);
  }
  // Slim gum packs, taller folded candy bags and capped lighters.
  let left=-.176;
  for(const [w,h,c] of [[.078,.036,blue],[.059,.05,mint],[.072,.043,yellow],[.05,.055,velvet],[.069,.037,white]]){
   box(left+w/2,.06+h/2,.105,w,h,.069,c);
   box(left+w*.28,.06+h/2,.14,.012,h,.003,c===white?red:white);
   box(left+w*.64,.06+h*.56,.141,w*.36,.006,.003,c===white?black:white);
   left+=w+.006;
  }
  for(const [x,w,h,c] of [[-.132,.081,.087,yellow],[-.04,.086,.108,velvet],[.05,.076,.079,blue]]){
   const bag=new T.BoxGeometry(w,h,.07),p=bag.attributes.position;
   for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setZ(i,p.getZ(i)*.27);
   bag.computeVertexNormals();
   add(bag,x,.1+h/2,0,c);
   // Flat graphic bars follow the taper of the packet.
   for(const [t,length] of [[.62,.65],[.46,.42]]){
    const bar=new T.BoxGeometry(w*length,.007,.002).rotateX(-Math.atan(.02555/h));
    add(bar,x,.1+t*h,.036-.02555*t,c===yellow?black:white);
   }
   box(x,.1+h,0,w+.006,.009,.023,white);
  }
  for(let i=0;i<5;i++){
   const h=[.072,.094,.084,.103,.08][i],x=(i-2)*.049-.047;
   box(x,.14+h/2,-.091,.033,h,.025,[mint,white,yellow,blue,velvet][i]);
   box(x-.004,.149+h,-.091,.025,.018,.024,chrome);
   box(x+.012,.145+h,-.091,.008,.01,.024,black);
  }
  for(const [x,z,r,h,c] of [[.138,0,.033,.065,mint],[.132,-.095,.043,.097,yellow]]){
   const base=z===0?.1:.14;
   const tin=new T.CylinderGeometry(r,r,h,8).toNonIndexed();
   tin.computeVertexNormals();
   tin.setIndex(Array.from({length:tin.attributes.position.count},(_,i)=>i));
   add(tin,x,base+h/2,z,c);
   box(x,base+h+.005,z,r*1.6,.01,r*1.6,white);
  }
  // Die-cut backboard and a raised sale flash, visible in profile.
  function card(shape,x,y,z,depth,c){
   const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:3});
   g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
   add(g,x,y,z,c);
  }
  function panel(w,h,r){
   const s=new T.Shape();
   s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-r);
   s.quadraticCurveTo(w/2,h,w/2-r,h);s.lineTo(-w/2+r,h);
   s.quadraticCurveTo(-w/2,h,-w/2,h-r);s.closePath();
   return s;
  }
  card(panel(.38,.424,.046),0,0,-.158,.008,yellow);
  card(panel(.364,.416,.039),0,0,-.151,.003,red);
  // Lengthen only the shaft, rotating the whole fork about the centre tine.
  const path=trident.replace('M299 232','M299 390')+'V390Z';
  const svg=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+path+'"/></svg>');
  const fork=SVGLoader.createShapes(svg.paths[0])[0];
  const pivot=new T.Vector2();
  const outline=new T.Shape(fork.getPoints(3).map(p=>
   new T.Vector2(p.x-313,-p.y).multiplyScalar(.00081).rotateAround(pivot,.19)));
  card(outline,-.128,.451,-.148,.008,black);
  box(.009,.239,-.145,.126,.008,.004,white);
  box(-.011,.224,-.145,.086,.005,.004,white);
  const flash=new T.Shape();
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,r=i%2?.74:1;
   const x=.121*r*Math.cos(a),y=.083*r*Math.sin(a);
   if(i)flash.lineTo(x,y);else flash.moveTo(x,y);
  }
  flash.closePath();
  card(flash,.054,.332,-.148,.008,yellow);
  sign('1 FOR 2',.054,.332,-.138,.159,.053,black,null);
  break;}
 case 64:case 74:{
  const w=.54,h=.68,tilt=.20;
  for(const s of [-1,1]){
   const panel=new T.Group();panel.position.set(0,.43,s*.094);panel.rotation.x=-s*tilt;
   if(s<0)panel.rotation.y=Math.PI;
   const frame=new T.Mesh(new T.BoxGeometry(w,h,.035),new T.MeshStandardMaterial({color:0x28262c,roughness:.65}));panel.add(frame);
   const cv=document.createElement("canvas");cv.width=512;cv.height=640;const ctx=cv.getContext("2d");
   ctx.fillStyle=id===64?"#d91422":"#17141b";ctx.fillRect(0,0,512,640);
   ctx.strokeStyle="#f5d040";ctx.lineWidth=13;ctx.strokeRect(12,12,488,616);
   if(id===74){
    ctx.textAlign="center";ctx.fillStyle="#f9d32f";ctx.font="900 64px Arial";ctx.fillText("LIVE GIRLS",256,124,458);
    ctx.fillStyle="#fff0d9";ctx.font="900 55px Arial";ctx.fillText("SHOW EVERY",256,222,452);
    ctx.fillStyle="#f5394a";ctx.font="900 210px Arial";ctx.fillText("20",256,433,440);
    ctx.fillStyle="#fff0d9";ctx.font="900 76px Arial";ctx.fillText("MINUTES",256,538,445);
    ctx.fillStyle="#f5d040";ctx.font="bold 36px Arial";hellCaption(ctx,"HELL'S",256,594);
   }
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   const face=new T.Mesh(new T.PlaneGeometry(w-.045,h-.045),new T.MeshBasicMaterial({map:tex}));face.position.z=.0185;panel.add(face);
   if(id===64){const decal=squirtDecal();decal.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(decal),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());const fit=Math.min(.435/Math.max(.001,size.x),.53/Math.max(.001,size.y));decal.scale.setScalar(fit);decal.position.set(-center.x*fit,-center.y*fit,.020-center.z*fit);panel.add(decal);}
   for(const x of [-.235,.235]){
    const leg=new T.Mesh(new T.BoxGeometry(.04,.77,.045),frame.material);
    leg.position.set(x,-.045,0);panel.add(leg);
   }
   group.add(panel);
  }
  box(0,.756,0,.53,.027,.049,steel);break;}
 case 63:{
  textileLighting();
  finish(new T.CylinderGeometry(.151,.167,.061,20),0,.0305,0,red,latex);
  finish(new T.CylinderGeometry(.151,.151,.012,20),0,.065,0,chrome,chromeFinish);
  box(0,.032,.145,.20,.052,.045,red);
  sign("SQUIRT",0,.032,.169,.188,.041,white,red);
  const rotor=new T.Group();rotor.position.y=.074;rotor.userData.rpm=6;group.add(rotor);
  const iceBase=new T.Mesh(new T.CylinderGeometry(.145,.145,.012,16),new T.MeshStandardMaterial({color:0xc2e8e9,metalness:.22,roughness:.32}));iceBase.position.y=0;rotor.add(iceBase);
  for(const zero of [false,true]){const can=squirtCan(zero);can.position.set(zero?.081:-.081,.029,0);can.rotation.z=zero?-.28:.28;rotor.add(can);}
  const pole=new T.Mesh(new T.CylinderGeometry(.005,.005,.23,8),new T.MeshStandardMaterial({color:chrome,metalness:.65,roughness:.3}));pole.position.set(0,.193,0);pole.scale.y=1.29;group.add(pole);
  const cv=document.createElement("canvas");cv.width=512;cv.height=256;
  const cx=cv.getContext("2d");cx.fillStyle="#ffdc25";cx.strokeStyle="#18151b";cx.lineWidth=12;
  const flash=new Path2D("M12 119L63 88L34 16L152 43L190 4L236 45L328 9L343 45L478 20L454 86L504 126L455 161L479 233L362 207L328 249L258 212L192 248L158 209L35 240L59 164Z");
  cx.fill(flash);cx.stroke(flash);cx.textAlign="center";cx.fillStyle="#ac1527";cx.font="900 70px Arial";cx.fillText("TAKE A",256,85,340);cx.save();cx.translate(88,99);cx.scale(.95,.90);lettering(cx,"#18151b","#fff0bf");cx.restore();cx.fillStyle="#ac1527";cx.font="900 96px Arial";cx.fillText("!",440,203);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const badgeShape=new T.Shape();
  const outline=[[12,119],[63,88],[34,16],[152,43],[190,4],[236,45],[328,9],[343,45],[478,20],[454,86],[504,126],[455,161],[479,233],[362,207],[328,249],[258,212],[192,248],[158,209],[35,240],[59,164]];
  outline.forEach(([x,y],j)=>badgeShape[j?"lineTo":"moveTo"]((x/512-.5)*.245,(.5-y/256)*.122));badgeShape.closePath();
  const badge=new T.Mesh(new T.ExtrudeGeometry(badgeShape,{depth:.026,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xe4b91f,roughness:.48}));badge.position.set(0,.321,-.013);group.add(badge);
  for(const s of [-1,1]){const banner=new T.Mesh(new T.PlaneGeometry(.245,.122),new T.MeshBasicMaterial({map:tex,alphaTest:.5}));banner.position.set(0,.321,s*.014);banner.rotation.y=s<0?Math.PI:0;group.add(banner);}
  const mat=new T.MeshPhysicalMaterial({color:0xc4e9f1,roughness:.23,clearcoat:1,flatShading:true});
  for(let i=0;i<13;i++){const a=i*2.39996,r=.078+(i%3)*.016;
   const ice=new T.Mesh(new T.IcosahedronGeometry(.025+(i%3)*.004,0),mat);
   ice.position.set(r*Math.cos(a),.019+(i%3)*.005,r*Math.sin(a));ice.rotation.set(i*.41,i*.8,i*.21);rotor.add(ice);}
  break;}
 case 6:
  box(0,.065,0,.56,.13,.36,steel);
  for(let i=0;i<6;i++)round(0,.15,(i-2.5)*.052,.024,.52,chrome,Math.PI/2);
  for(let i=-1;i<=1;i++)round(0,.193,i*.104,.027,.33,0xac4926,Math.PI/2);
  for(const s of [-1,1])box(.26*s,.25,-.14,.026,.4,.026,black);
  box(0,.46,0,.58,.08,.38,red);sign('HOT DOGS',0,.46,.193,.43,.072,yellow,red);break;
 case 7:
  box(0,0,-.255,.14,.20,.025,steel);
  box(-.09,0,-.178,.045,.045,.165,steel,-.10);
  box(.035,0,-.108,.225,.045,.045,steel);
  round(-.085,0,-.11,.031,.072,chrome);
  round(.13,0,-.072,.028,.072,chrome);
  box(.13,0,-.041,.09,.13,.025,steel);
  screen(0,0,0,.59,.39);
  for(const x of [-.125,.125])for(const y of [-.076,.076]){
   box(x,y,.046,.24,.14,.012,0x243b3d);box(x,y-.025,.054,.21,.03,.008,steel);
   box(x-.04,y+.008,.055,.053,.065,.01,mint);
  }break;
 case 8:
  box(0,.036,0,.24,.072,.19,black);box(0,.105,-.05,.27,.055,.06,red);
  for(const x of [-.1,.1])box(x,.09,-.05,.067,.07,.078,red);
  for(let i=0;i<9;i++)box((i%3-1)*.032,.079,.01+Math.floor(i/3)*.035,.026,.014,.025,white);
  for(let i=0;i<11;i++)round(-.135+.012*Math.sin(i*2),.067,-.05+i*.014,.012,.022,black);break;
 case 10:{
  group.userData.animateNeon=portal10(group,null,{variant:"2",indoor:true});group.userData.animateNeon(true,0);break;}
 case 49:group.add(carWashSign());break;
 case 11:{
  // Faceted corners, open through the front, solid back.
  const shell=new T.Shape();
  shell.moveTo(-.274,.053);
  shell.lineTo(-.274,1.947);shell.quadraticCurveTo(-.274,1.984,-.237,1.984);
  shell.lineTo(.237,1.984);shell.quadraticCurveTo(.274,1.984,.274,1.947);
  shell.lineTo(.274,.053);shell.quadraticCurveTo(.274,.016,.237,.016);
  shell.lineTo(-.237,.016);shell.quadraticCurveTo(-.274,.016,-.274,.053);
  const opening=new T.Path();
  opening.moveTo(-.26,.256);opening.lineTo(.26,.256);opening.lineTo(.26,1.764);opening.lineTo(-.26,1.764);
  shell.holes.push(opening);
  const casing=new T.ExtrudeGeometry(shell,{depth:.548,curveSegments:2,bevelSize:.016,bevelThickness:.016,bevelSegments:1});
  casing.translate(0,0,-.274);
  group.add(new T.Mesh(casing,new T.MeshStandardMaterial({color:red,flatShading:true})));
  box(0,1.01,-.256,.52,1.508,.05,black);
  for(let i=0;i<5;i++)box(0,.068+i*.031,.293,.45,.016,.009,black);
  const header=coolerHeader();header.scale.set(.74,.87,1);header.position.set(0,1.875,.292);group.add(header);
  round(0,2.018,0,.098,.036,black);
  const rotor=coolerTop();rotor.position.y=2.034;group.add(rotor,coolerSides());
  for(const side of [-1,1]){
   box(side*.23,1.01,.22,.012,1.42,.02,white);
   box(side*.24,1.01,.286,.031,1.49,.032,black);
   box(0,1.01+side*.73,.286,.45,.03,.032,black);
   box(.24,1+side*.23,.325,.025,.03,.05,chrome);
  }
  round(.24,1,.352,.017,.49,chrome);
  const glass=new T.Mesh(new T.PlaneGeometry(.46,1.44),new T.MeshBasicMaterial({color:0xbceaff,transparent:true,opacity:.09,depthWrite:false}));
  glass.position.set(0,1.01,.284);group.add(glass);
  for(let j=0;j<9;j++){
   box(0,.319+j*.157,0,.48,.018,.46,steel);
   box(0,.319+j*.157,.233,.48,.02,.009,j%2?black:red);
  }
  // Two draw calls per flavour regardless of shelf count.
  for(const zero of [false,true]){
   for(const part of squirtCan(zero).children){
    const stock=new T.InstancedMesh(part.geometry,part.material,(zero?4:5)*6);
    let i=0;
    for(let j=zero?1:0;j<9;j+=2)for(let k=0;k<6;k++){
     stock.setMatrixAt(i++,new T.Matrix4().makeTranslation((k-2.5)*.073,.328+j*.157+part.position.y,.18));
    }
    group.add(stock);
   }
  }
  break;}
 case 12:
  box(0,1,-.24,.74,2,.1,black);shelves(.74,1.77,.57,5,steel);
  box(0,1.88,0,.74,.24,.58,blue);
  sign('BEER',0,1.88,.295,.67,.19,white,blue);
  for(let j=0;j<5;j++)cans(.61,.13,.06+j*.342,5,j%2?tan:blue);
  box(.29,.98,.31,.025,.5,.04,black);
  {const glass=new T.Mesh(new T.PlaneGeometry(.66,1.68),new T.MeshStandardMaterial({color:0xabdcff,transparent:true,opacity:.18,depthWrite:false}));
   glass.position.set(0,.9,.29);group.add(glass)}break;
 case 13:
  shelves(.92,1.80,.4,5,black);
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
   const x=(i-2)*.17,y=.06+j*.348;
   for(const s of [-1,1]){
    box(x,y+.14,s*.09,.14,.26,.12,colors[(i+j)%5],(i%2-.5)*.1);
    box(x,y+.14,s*.153,.095,.062,.008,white);
   }
  }break;
 case 14:{
  // Retail gondola, 1.50 m (three 50 cm floor tiles) long, 1.80 m high.
  // Two independently accessible faces; progressively shallower shelves.
  const length=1.50,body=0xd4d3cb,lip=0xb8bab4;
  box(0,.055,0,length,.11,.44,lip);
  box(0,.94,0,length-.09,1.72,.040,body);
  for(const x of [-.70,.70])box(x,.92,0,.05,1.76,.08,lip);
  for(const [y,depth] of [[.15,.44],[.52,.40],[.91,.36],[1.30,.32],[1.65,.28]]){
   box(0,y,0,length,.045,depth,body);
   for(const s of [-1,1]){
    box(0,y+.024,s*(depth/2-.012),length,.035,.024,lip);
   }
  }
  box(0,1.78,0,length,.04,.12,lip);
  stock(length,.44,[.44,.40,.36,.32,.28]);
  break;}
 case 65:{
  // Single-sided wall module, same finish and height as the gondolas.
  const length=1.48,body=0xd4d3cb,lip=0xb8bab4;
  box(0,.055,0,length,.11,.34,lip);
  box(0,.94,-.145,length-.04,1.72,.045,body);
  for(const x of [-.71,.71])box(x,.92,-.13,.04,1.76,.07,lip);
  for(const [y,depth] of [[.15,.34],[.52,.32],[.91,.29],[1.30,.26],[1.65,.23]]){
   const z=-.17+depth/2;
   box(0,y,z,length,.045,depth,body);
   box(0,y+.024,-.17+depth-.012,length,.035,.024,lip);
  }
  box(0,1.78,-.13,length,.04,.08,lip);
  stock(length,.34,[.34,.32,.29,.26,.23],true);
  break;}
 case 15:{
  round(0,.035,0,.265,.07,black);round(0,.87,0,.036,1.68,chrome);
  box(0,.97,0,.31,1.38,.31,steel);
  // Parker's exact angular lens outline, adapted to the smaller retail scale.
  const parker=[[-.235,.155],[.257,.155],[.257,.088],[.209,-.118],[.158,-.163],[-.133,-.163],[-.194,-.118],[-.235,.064]];
  const shapes=[parker,Array.from({length:14},(_,j)=>[.235*Math.cos(j*Math.PI/7),.20*Math.sin(j*Math.PI/7)]),[[-.245,.15],[.245,.15],[.20,-.16],[-.20,-.16]],[[ -.24,.12],[.27,.20],[.19,-.11],[0,-.18],[-.18,-.08]]];
  const frames=[0x28252b,0xb33537,0xeee3c5,0x6d8b8d,0xc59b42,0x553941];
  for(let side=0;side<4;side++){
   const face=new T.Group();face.rotation.y=side*Math.PI/2;group.add(face);
   for(let j=0;j<7;j++){
    const y=.43+j*.175,col=frames[(j+side)%frames.length];
    const g=new T.Group();g.position.set(0,y,.204);face.add(g);
    const mat=new T.MeshStandardMaterial({color:col,roughness:.37}),lens=new T.MeshStandardMaterial({color:0x242a34,metalness:.18,roughness:.24});
    for(const s of [-1,1]){
     const shape=new T.Shape();shapes[side].forEach(([x,y],j)=>shape[j?"lineTo":"moveTo"](s*x*.25,y*.25));shape.closePath();
     const obj=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false}),mat);obj.position.x=s*.067;g.add(obj);
     const glass=new T.Mesh(new T.ShapeGeometry(shape),lens);glass.position.set(s*.067,-.002,.013);glass.scale.set(.80,.76,1);g.add(glass);
     const temple=new T.Mesh(new T.BoxGeometry(.009,.013,.044),mat);temple.position.set(s*.119,.029,-.018);g.add(temple);
    }
    const bridge=new T.Mesh(new T.BoxGeometry(.032,.009,.012),mat);bridge.position.y=.018;g.add(bridge);
   }
  }
  break;}
 case 16:
  shelves(.78,1.80,.38,5,black);
  for(let i=0;i<5;i++)for(const x of [-.17,.17]){
   const y=.06+i*.348,c=i%2?red:yellow;
   round(x,y+.073,0,.092,.146,c,0,.133);box(x,y+.02,.14,.216,.026,.155,c);
   sign("HELL’S",x,y+.068,.121,.136,.04,white,black);
  }break;
 case 19:round(0,.035,0,.50,.07,black);round(0,.19,0,.48,.24,black);round(0,.319,0,.50,.018,yellow);round(0,.339,0,.49,.022,red);break;
 case 20:round(0,1.525,0,.033,3.05,chrome);for(const y of [.025,3.025])round(0,y,0,.085,.05,steel);break;
 case 21:return dinerBooth(group);
 case 22:return cocktailTable(group);
 case 23:{
  const h=.72;
  round(0,.027,0,.18,.054,steel);round(0,h/2,0,.035,h,chrome);
  round(0,h,0,.18,.053,chrome);round(0,h+.053,0,.18,.073,red);break;}
 case 24:
  for(let i=0;i<13;i++)round((i-6)*.115,1.48,i%2?.03:0,.076,2.93,i%2?velvet:red);
  box(0,2.97,0,1.59,.08,.15,yellow);break;
 case 72:{
  textileLighting();
  const segments=72,rows=9,r=1.155,start=Math.PI/2,end=Math.PI,ps=[],uv=[],ix=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=segments;i++){
   const a=start+(end-start)*i/segments,v=j/rows,rr=r+(.028*Math.cos(i/segments*24*Math.PI)+.012*Math.cos(i/segments*48*Math.PI))*(.75+.25*v);
   ps.push(Math.cos(a)*rr,.12+v*2.97+.019*Math.cos(i/segments*24*Math.PI)*(1-v),Math.sin(a)*rr);uv.push(i/segments,v);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+1,c=a+segments+1,d=c+1;ix.push(a,b,c,b,d,c);}
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(ps,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  finish(geo,0,0,0,0x9e1125,latex);
  const knots=Array.from({length:25},(_,i)=>{const a=start+(end-start)*i/24;return new T.Vector3(r*Math.cos(a),3.12,r*Math.sin(a));});
  add(new T.TubeGeometry(new T.CatmullRomCurve3(knots),24,.018,8,false),0,0,0,chrome);break;}
 case 26:{
  round(0,.40,0,.016,.34,black);
  textileLighting();
  const r=.23,cols=24,rows=12;
  // Individual quadrilateral mirrored tiles with narrow grout seams.
  const sphere=(a,b)=>new T.Vector3(r*Math.cos(b)*Math.cos(a),r*Math.sin(b),r*Math.cos(b)*Math.sin(a));
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   const a0=(k+.035)*2*Math.PI/cols,a1=(k+.965)*2*Math.PI/cols;
   const b0=-Math.PI/2+(j+.04)*Math.PI/rows,b1=-Math.PI/2+(j+.96)*Math.PI/rows;
   const vs=[sphere(a0,b0),sphere(a0,b1),sphere(a1,b1),sphere(a1,b0)];
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vs.flatMap(v=>v.toArray()),3));geo.setAttribute("uv",new T.Float32BufferAttribute([0,0,0,1,1,1,1,0],2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
   finish(geo,0,0,0,[0xd8dce2,0xadb7c5,0xf5eddf,0x8793aa][(k*7+j*3)%4],chromeFinish);
  }
  group.add(new T.Mesh(new T.SphereGeometry(r-.004,24,12),new T.MeshStandardMaterial({color:0x30313a,roughness:.45})));
  break;}
 case 27:{
  box(0,0,0,1.18,.065,.09,black);
  const lampMat=new T.MeshStandardMaterial({color:0x252329,roughness:.36,metalness:.35});
  const lensColors=[0xf34582,0x69d1ff,0xffd64b];
  for(let j=-1;j<=1;j++){
   const arm=new T.Group();arm.position.set(j*.42,-.14,0);
   arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(-j*.42,-1.7,.95).normalize());
   const body=new T.Mesh(new T.CylinderGeometry(.071,.094,.18,12),lampMat);arm.add(body);
   const lens=new T.Mesh(new T.CylinderGeometry(.077,.077,.014,12),new T.MeshBasicMaterial({color:lensColors[j+1],toneMapped:false}));lens.position.y=-.095;arm.add(lens);group.add(arm);
  }
  break;}
 case 85:{
  // Vintage desk fan, short pedestal, octagonal motor and cage.
  round(0,.023,0,.12,.046,0x686b66);round(0,.14,0,.025,.22,0x777d78);
  const y=.30;add(new T.CylinderGeometry(.067,.067,.095,8).rotateX(Math.PI/2),0,y,-.035,0x727c75);
  const rim=new T.TorusGeometry(.164,.009,5,16);add(rim,0,y,.045,steel);add(new T.TorusGeometry(.164,.009,5,16),0,y,-.035,steel);
  for(let j=0;j<12;j++){const a=j*Math.PI/6;box(Math.sin(a)*.078,y+Math.cos(a)*.078,.047,.006,.16,.006,steel,-a);}
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3;const blade=new T.Shape();blade.moveTo(-.025,.014);blade.quadraticCurveTo(-.065,.105,-.016,.14);blade.quadraticCurveTo(.047,.16,.053,.077);blade.lineTo(.021,.012);blade.closePath();
   add(new T.ExtrudeGeometry(blade,{depth:.008,bevelEnabled:false,curveSegments:3}).rotateZ(a),0,y,.012,0xa7aaa0);}
  add(new T.CylinderGeometry(.037,.037,.021,10).rotateX(Math.PI/2),0,y,.054,0x6d7777);break;}
 case 86:{
  for(const y of [.10,.43,.76]){
   box(0,y,0,1.05,.045,.25,0x9b8270);
   for(const x of [-.40,.40]){box(x,y-.07,-.09,.035,.14,.038,steel);box(x,y-.028,.02,.035,.035,.22,steel);}
  }
  for(const [x,y,w,h,d,col] of [[-.35,.247,.16,.25,.16,0xd2c4ac],[-.15,.202,.16,.16,.15,0x785348],[.12,.196,.29,.15,.18,0xc7b397],[-.31,.538,.21,.17,.15,0x585a59],[.04,.55,.31,.19,.16,0xb7aa8d],[.37,.535,.12,.16,.14,0xbfa54f],[-.22,.866,.28,.16,.17,0xa59c88],[.15,.87,.34,.17,.17,0xb86e53]])box(x,y,.012,w,h,d,col);
  break;}
 case 87:{
  // Beige CRT workstation and keyboard, recognisable from gameplay camera.
  box(0,.035,-.01,.26,.055,.23,0xb9ae96);
  box(0,.095,-.025,.14,.075,.14,0xa9a28d);
  const crt=new T.BoxGeometry(.37,.30,.34);const ps=crt.attributes.position;
  for(let j=0;j<ps.count;j++)if(ps.getZ(j)<0){ps.setX(j,ps.getX(j)*.67);ps.setY(j,ps.getY(j)*.73);}
  crt.computeVertexNormals();add(crt,0,.27,-.035,0xc8bea5);
  box(0,.28,.141,.32,.238,.015,0x5c5b52);box(0,.28,.153,.285,.205,.012,0x24352f);
  for(let j=0;j<4;j++)box(-.02,.332-j*.024,.16,.16-j*.021,.005,.002,0x7d9b78);
  box(.146,.145,.145,.026,.014,.009,0x6f806a);
  box(0,.023,.24,.35,.038,.15,0xc8bea5);
  for(let row=0;row<4;row++)for(let j=0;j<12;j++)box((j-5.5)*.026,.046,.188+row*.028,.021,.009,.021,0x9e9989);
  box(.016,.047,.294,.15,.008,.024,0x9e9989);break;}
 case 88:{
   // Vintage cognac leather, stitched channels, rounded cushions and curved armrests.
   const leather=0x87563c,light=0xa16e4b,seam=0x68422d;
   round(0,.27,0,.043,.38,steel);round(0,.12,0,.075,.08,black);
   for(let j=0;j<5;j++){const a=j*Math.PI*2/5;const g=new T.BoxGeometry(.061,.045,.30).rotateY(a);add(g,Math.sin(a)*.143,.085,Math.cos(a)*.143,steel);
    add(new T.CylinderGeometry(.039,.039,.045,10).rotateZ(Math.PI/2).rotateY(a),Math.sin(a)*.285,.044,Math.cos(a)*.285,black);}
   const cushion=(w,h,d,x,y,z,c)=>{const sh=new T.Shape(),a=w/2,b=h/2,r=Math.min(.045,h*.45);
    sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,-b+r);sh.lineTo(a,b-r);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,b-r);sh.lineTo(-a,-b+r);sh.quadraticCurveTo(-a,-b,-a+r,-b);
    const geo=new T.ExtrudeGeometry(sh,{depth:d-.018,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:1,curveSegments:3});geo.translate(0,0,-d/2);add(geo,x,y,z,c);};
   cushion(.48,.11,.45,0,.48,0,leather);
   for(let i=0;i<5;i++){box((i-2)*.087,.54,0,.081,.020,.37,i%2?light:leather);if(i<4)box((i-1.5)*.087,.552,0,.004,.004,.36,seam);}
   for(const side of [-1,1]){
    const x=side*.205;box(x,.68,-.19,.034,.32,.045,steel);
    const path=new T.CatmullRomCurve3([[side*.26,.48,-.15],[side*.31,.53,-.01],[side*.31,.69,.15],[side*.30,.73,.02],[side*.29,.73,-.17]].map(v=>new T.Vector3(...v)));
    add(new T.TubeGeometry(path,10,.015,7,false),0,0,0,steel);
    cushion(.093,.066,.235,side*.30,.735,-.045,leather);
   }
   cushion(.47,.36,.10,0,.84,-.23,leather);
   for(let j=0;j<5;j++){box((j-2)*.085,.84,-.176,.078,.28,.014,j%2?light:leather);if(j<4)box((j-1.5)*.085,.84,-.166,.004,.27,.005,seam);}
   box(.13,.41,.09,.13,.025,.025,black,-.30);break;}
 case 89:{
  for(let j=0;j<5;j++){const x=(j-2)*.075,col=[0x9e3d38,0x464d53,0x796f51,0x3f5150,0x88755e][j];
   box(x,.151,0,.067,.30,.23,col);
   box(x,.157,.007,.055,.28,.208,0xe7ddc6);
   box(x,.151,.117,.069,.30,.012,col);
   box(x,.218,.125,.042,.076,.003,0xe5dcc4);
   round(x,.048,.128,.012,.008,black,Math.PI/2);
  }break;}
 case 90:{
  box(0,.65,0,.43,1.30,.55,0x88918e);
  for(let j=0;j<4;j++){
   const y=.19+j*.30;box(0,y,.281,.391,.282,.023,0x9ba3a0);
   box(0,y+.045,.301,.13,.029,.026,steel);
   box(0,y+.106,.299,.082,.041,.013,0xbfc4b9);
   box(0,y+.106,.308,.064,.029,.003,0xe8e3d2);
  }break;}
 case 91:{
  // Faded old advertising boards, intentionally invented campaign copy.
  box(-.25,.53,0,.51,1.06,.029,0xa98d62);
  sign("FUEL YOUR SINS!",-.25,.76,.018,.48,.12,0xe3bd51,0x822328);
  sign("HELL'S",-.25,.49,.019,.48,.18,0xb82d22,0xe4c966);
  box(.29,.40,-.045,.48,.8,.025,0xd1b47d);
  sign("SQUIRT",.29,.50,-.030,.45,.16,0xf2da9c,0xa52b27);
  sign("ENERGY DRINK",.29,.25,-.029,.44,.085,0xe4d0ad,0x36323a);
  break;}
 case 92:{
   box(0,.017,0,.81,.032,.58,0xb09264);
   const shapes=["M0 0 H28 V51 H77 V0 H105 V129 H77 V77 H28 V129 H0Z","M0 0 H90 V27 H28 V51 H77 V77 H28 V102 H90 V129 H0Z","M0 0 H28 V102 H56 V129 H0Z","M0 0 H28 V102 H56 V129 H0Z"];
   for(const [j,d] of shapes.entries()){
    const xml='<svg xmlns="http://www.w3.org/2000/svg"><path d="'+d+'"/></svg>';
    const geo=new T.ExtrudeGeometry(new SVGLoader().parse(xml).paths.flatMap(p=>SVGLoader.createShapes(p)),{depth:.047,bevelEnabled:false,curveSegments:1});
    geo.scale(.0035,-.0035,1);geo.center();geo.rotateX(-Math.PI/2);geo.rotateY([-.23,.22,-.41,.51][j]);add(geo,[-.14,.12,-.07,.08][j],.068+j*.049,[.03,-.03,.10,-.04][j],red);
   }break;}
 case 93:case 94:{
  // Stamped steel lawn chair, integral tubular white cantilever frame.
  const enamel=id===93?0xc74842:0xe3c447,ivory=0xe6e1d1;
  const seat=new T.Shape();seat.moveTo(-.255,-.21);seat.quadraticCurveTo(0,-.255,.255,-.21);seat.quadraticCurveTo(.29,0,.255,.24);seat.quadraticCurveTo(0,.27,-.255,.24);seat.quadraticCurveTo(-.29,0,-.255,-.21);seat.closePath();
  add(new T.ExtrudeGeometry(seat,{depth:.034,bevelEnabled:false,curveSegments:4}).rotateX(-Math.PI/2),0,.43,.012,enamel);
  const back=new T.Shape();back.moveTo(-.205,0);back.quadraticCurveTo(-.24,.15,-.282,.28);back.quadraticCurveTo(-.32,.52,0,.55);back.quadraticCurveTo(.32,.52,.282,.28);back.quadraticCurveTo(.24,.15,.205,0);back.closePath();
  add(new T.ExtrudeGeometry(back,{depth:.027,bevelEnabled:false,curveSegments:5}).rotateX(-.13),0,.438,-.225,enamel);
  for(const side of [-1,1]){
   const x=side*.29;
   const frame=new T.CatmullRomCurve3([[x,.66,-.24],[x,.66,.17],[x,.61,.255],[x,.17,.255],[x,.055,.20],[x,.036,-.20],[x,.082,-.28]].map(v=>new T.Vector3(...v)));
   add(new T.TubeGeometry(frame,16,.017,7,false),0,0,0,ivory);
  }
  add(new T.CylinderGeometry(.017,.017,.58,7).rotateZ(Math.PI/2),0,.082,-.28,ivory);
  for(let j=-2;j<=2;j++){
    const a=j*.24;const line=new T.CatmullRomCurve3([[j*.025,.55,-.207],[j*.076,.75,-.238],[j*.103,.90-Math.abs(j)*.043,-.255]].map(v=>new T.Vector3(...v)));
    add(new T.TubeGeometry(line,3,.005,4,false),0,0,0,id===93?0xd2574c:0xeed465);
  }break;}
 case 100:case 109:{
  // Bolt-on enamel plate only. #100 wall; #109 shares the ENTER mast.
  const w=id===100?.70:.39,h=id===100?.30:.53;
  const metal=new T.MeshStandardMaterial({color:0x778387,metalness:.45,roughness:.65});
  group.add(new T.Mesh(new T.BoxGeometry(w,h,.026),metal));
  const cv=document.createElement("canvas");cv.width=512;cv.height=Math.round(512*h/w);const c=cv.getContext("2d"),H=cv.height;
  c.fillStyle="#ece9de";c.fillRect(0,0,512,H);c.strokeStyle="#444448";c.lineWidth=7;c.strokeRect(10,10,492,H-20);
  c.textAlign="center";c.textBaseline="middle";c.fillStyle=id===100?"#ab2029":"#242629";
  if(id===100){c.font="900 82px Arial";c.fillText("NO PARKING",256,H/2,465);}
  else{c.font="900 56px Arial";c.fillText("SPEED LIMIT",256,H*.18,460);c.font="900 260px Arial";c.fillText("5",256,H*.53);c.font="900 70px Arial";c.fillText("MPH",256,H*.86);}
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(w-.012,h-.012),new T.MeshStandardMaterial({map:tex,roughness:.7}));face.position.z=.014;group.add(face);break;
 }
 case 147:{
  // Stamped metal floor fan: pedestal, telescoping stem, motor, three blades and wire cage.
  const ivory=0xb6b8aa,dark=0x5d6668;
  round(0,.035,0,.225,.07,dark,0,.24);round(0,.12,0,.055,.17,ivory);
  round(0,.61,0,.023,.99,steel);round(0,.96,0,.036,.105,dark);
  round(0,1.12,-.04,.032,.24,chrome);
  add(new T.CylinderGeometry(.098,.086,.16,12).rotateX(Math.PI/2),0,1.31,-.085,ivory);
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3;const blade=new T.Shape();blade.moveTo(.034,-.025);blade.quadraticCurveTo(.12,-.10,.195,-.04);blade.quadraticCurveTo(.22,.04,.14,.085);blade.lineTo(.046,.025);blade.closePath();
   add(new T.ExtrudeGeometry(blade,{depth:.014,bevelEnabled:false,curveSegments:5}).rotateZ(a),0,1.31,.016,0x899799);
  }
  for(const z of [-.048,.095])for(const r of [.085,.145,.202,.232])add(new T.TorusGeometry(r,.006,5,24),0,1.31,z,steel);
  for(let j=0;j<16;j++){const a=j*Math.PI/8,x=Math.cos(a),y=Math.sin(a);
   const v=new T.CatmullRomCurve3([[0,1.31,.116],[x*.16,1.31+y*.16,.11],[x*.234,1.31+y*.234,.072],[x*.234,1.31+y*.234,-.048],[0,1.31,-.06]].map(v=>new T.Vector3(...v)));
   add(new T.TubeGeometry(v,6,.004,4,false),0,0,0,steel);
  }
  add(new T.CylinderGeometry(.039,.039,.045,12).rotateX(Math.PI/2),0,1.31,.108,ivory);break;
 }
 case 95:case 96:case 97:case 98:case 99:case 101:case 110:{
  const names={95:"ENTER",96:"EXIT",97:"ONE WAY ←",98:"STOP",99:"DIESEL ONLY",100:"NO PARKING",101:"CAR WASH ←",109:"5 MPH",110:"TRUCK PARKING"};
  const stop=id===98,w=stop?.61:id===97?.66:id===109?.39:.70,h=stop?.61:id===109?.53:.30;
  box(0,id===95?1.19:.88,0,.055,id===95?2.38:1.76,.055,steel);
  box(0,.026,0,.15,.052,.15,steel);
  const bg=id===98?0xa7252c:id===97?0x292d30:id===95||id===96||id===101||id===110?0x286443:0xe0ded3;
  const ink=[95,96,97,98,101,110].includes(id)?white:id===100?0xa7252c:0x303439;
  if(stop){
   const shape=new T.Shape();for(let j=0;j<8;j++){const a=(j+.5)*Math.PI/4;shape[j?"lineTo":"moveTo"](Math.cos(a)*w/2,Math.sin(a)*h/2);}shape.closePath();
   add(new T.ExtrudeGeometry(shape,{depth:.024,bevelEnabled:false}),0,1.66,.03,bg);
   const ring=new T.Shape(),hole=new T.Path();
   for(let j=0;j<8;j++){const a=(j+.5)*Math.PI/4,b=(7-j+.5)*Math.PI/4;ring[j?"lineTo":"moveTo"](Math.cos(a)*w*.47,Math.sin(a)*h*.47);hole[j?"lineTo":"moveTo"](Math.cos(b)*w*.44,Math.sin(b)*h*.44);}
   ring.closePath();hole.closePath();ring.holes.push(hole);add(new T.ShapeGeometry(ring),0,1.66,.059,white);
   sign("STOP",0,1.66,.060,.43,.17,white,null);
  }else{
   box(0,1.61,.043,w,h,.031,0x6f787b);box(0,1.61,.060,w-.024,h-.024,.008,bg);
   sign(id===109?"5":names[id],0,id===109?1.54:1.61,.069,w-.055,id===109?.23:.18,ink,null);
   if(id===109){sign("SPEED LIMIT",0,1.76,.069,.32,.075,ink,null);sign("MPH",0,1.39,.069,.23,.06,ink,null);}
  }break;}
 case 77:{
  box(0,-.055,0,1.8,.11,.21,black);
  const lit=new T.MeshStandardMaterial({color:0xfff0d7,emissive:0xfff1d0,emissiveIntensity:2.6,toneMapped:false});
  for(const z of [-.058,.058]){const tube=new T.Mesh(new T.CylinderGeometry(.018,.018,1.68,8).rotateZ(Math.PI/2),lit);tube.position.set(0,-.121,z);group.add(tube);}
  for(const x of [-.72,.72]){box(x,.19,0,.022,.38,.022,steel);box(x,.386,0,.12,.028,.12,steel);}
  break;}
 case 78:{
  box(0,-.018,0,.47,.036,.32,0xcac9c2);box(0,-.04,0,.395,.009,.25,black);
  for(let j=-4;j<=4;j++)box(j*.039,-.05,0,.023,.02,.245,0xb7b9b8);break;}
 case 79:{
  round(0,-.025,0,.077,.05,white);round(0,-.056,0,.059,.02,0xc3c6c1);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;box(.049*Math.cos(a),-.063,.049*Math.sin(a),.015,.007,.015,black);}
  round(0,-.069,0,.008,.004,red);break;}
 case 80:{
  round(0,-.013,0,.042,.026,chrome);round(0,-.048,0,.012,.06,steel);
  for(const x of [-.016,.016])box(x,-.077,0,.007,.05,.008,steel);
  round(0,-.10,0,.023,.009,chrome);round(0,-.079,0,.004,.046,red);break;}
 case 81:{
  for(const x of [-.38,.38]){box(x,.65,0,.05,1.30,.05,steel);box(x,.028,0,.16,.055,.16,steel);}
  box(0,1.08,0,1.10,.43,.075,0x43464a);box(0,1.08,.044,1.02,.35,.013,0xe2d6be);sign("KEEP OFF LANDSCAPING",0,1.08,.055,.95,.15,0x353d35,null);break;}
 case 82:case 83:case 84:case 102:case 103:case 104:case 105:case 106:case 107:case 108:group.add(desertProp(id));break;
 case 73:{
  // Shallow rectangular commercial ceiling luminaire.
  box(0,-.026,0,.60,.052,.27,0xd4d3cb);
  const panel=new T.Mesh(new T.BoxGeometry(.54,.012,.22),new T.MeshStandardMaterial({color:0xfff3dc,emissive:0xffe9c7,emissiveIntensity:1.55,roughness:.4}));panel.position.y=-.058;group.add(panel);
  break;}
 case 29:{
  // Standard porcelain toilet: rear cistern, oval bowl with a real open seat.
  const bowlProfile=[[.095,.06],[.108,.11],[.115,.20],[.14,.28],[.178,.34],[.195,.375],[.196,.405],[.164,.41],[.155,.38],[.13,.325],[.08,.285],[.015,.28]].map(([r,y])=>new T.Vector2(r,y));
  finish(new T.LatheGeometry(bowlProfile,16).scale(1,1,1.29),0,0,.105,white,ceramic);
  const seat=new T.Shape();seat.absellipse(0,0,.198,.257,0,Math.PI*2);
  const hole=new T.Path();hole.absellipse(0,0,.155,.207,0,Math.PI*2,true);seat.holes.push(hole);
  const ring=new T.ExtrudeGeometry(seat,{depth:.027,bevelEnabled:false,curveSegments:8}).rotateX(-Math.PI/2);
  ring.setIndex(Array.from({length:ring.attributes.position.count},(_,i)=>i));
  finish(ring,0,.405,.105,white,ceramic);
  finish(new T.CylinderGeometry(.076,.060,.012,12).scale(1,1,1.3),0,.286,.105,0xb8dbe5,ceramic);
  const tank=new T.BoxGeometry(.42,.39,.225);
  finish(tank,0,.62,-.235,white,ceramic);
  finish(new T.BoxGeometry(.44,.035,.245),0,.833,-.235,white,ceramic);
  round(.13,.855,-.235,.028,.018,chrome);
  break;}
 case 30:{
  const w=2.40,d=.54,shape=new T.Shape();
  shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();
  for(const x of [-.80,0,.80]){
   const hole=new T.Path();hole.absellipse(x,-.025,.205,.157,0,Math.PI*2,true);shape.holes.push(hole);
  }
  const top=new T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:false,curveSegments:6}).rotateX(-Math.PI/2);
  top.setIndex(Array.from({length:top.attributes.position.count},(_,i)=>i));finish(top,0,.86,0,white,ceramic);
  for(const x of [-.80,0,.80]){
   // Continuous porcelain inner surface, closed bottom and visible drain.
   const profile=[[0,.715],[.035,.715],[.105,.728],[.153,.772],[.187,.829],[.205,.879],[.205,.931]].map(([r,y])=>new T.Vector2(r,y));
   finish(new T.LatheGeometry(profile,20).scale(1,1,.157/.205),x,0,.025,white,ceramic);
   finish(new T.CylinderGeometry(.029,.029,.008,12),x,.723,.025,steel,ceramic);
   round(x,.728,.025,.012,.005,black);
   // Outer porcelain shell under the countertop.
   finish(new T.CylinderGeometry(.213,.116,.173,16,1,true).scale(1,1,.78),x,.799,.025,white,ceramic);
   round(x,.44,.02,.046,.64,steel);
   round(x,.99,-.191,.023,.18,chrome);box(x,1.073,-.123,.045,.044,.14,chrome);
   // Identical, broad frames on all three mirrors.
   box(x,1.46,-.247,.76,.86,.055,black);
   textileLighting();
   const silver=new T.Mesh(new T.PlaneGeometry(.55,.65),new T.MeshStandardMaterial({color:0xe2e5e9,metalness:1,roughness:.075,envMap:textileEnv,envMapIntensity:1.55}));
   silver.position.set(x,1.46,-.201);silver.name="Specchio argento";group.add(silver);
  }
  // The middle mirror alone is a Hollywood vanity.
  const bulbMaterial=new T.MeshStandardMaterial({color:0xfff5dc,emissive:0xffe6b3,emissiveIntensity:1.6,roughness:.25});
  const bulbGeometry=new T.SphereGeometry(.036,10,8);
  const bulbs=[];
  for(const x of [-.326,.326])for(const y of [1.12,1.29,1.46,1.63,1.80])bulbs.push([x,y]);
  for(const x of [-.16,0,.16])bulbs.push([x,1.826]);
  for(const [x,y] of bulbs){
   box(x,y,-.211,.064,.064,.024,steel);
   const m=new T.Mesh(bulbGeometry,bulbMaterial);m.position.set(x,y,-.17);group.add(m);
  }
  break;}
 case 66:{
  // Shorter fabric tails preserve the PRIVATE plaque below the rail.
  drape(-.19,1.61,-.03,.30,.26,costumeColors.black,true,.1);
  drape(.15,1.61,-.03,.29,.23,costumeColors.fuchsia,false,1.2);
  featherBoa(.37,1.66,-.03,costumeColors.rose);
  break;}
 case 67:{
  // Only one wig; the two accessory clusters sit between the three basins.
  const x=-.40,z=-.016,c=0x291e1a;
  round(x,.024,z,.08,.048,black);round(x,.09,z,.035,.12,tan);
  add(new T.SphereGeometry(.108,8,6).scale(.82,1.18,.92),x,.22,z,tan);
  add(new T.SphereGeometry(.12,8,5,0,Math.PI*2,0,Math.PI*.65).scale(.91,1.10,1.03),x,.245,z-.014,c);
  for(const s of [-1,1])for(let j=0;j<3;j++)
   add(new T.SphereGeometry(.044,6,4).scale(.77,1.65,.85),x+s*.083,.16-j*.047,z-.036,c,s*.16);
  // A lipstick and small bottle beside the wig, not over the opening.
  round(-.29,.061,.14,.021,.12,0xff679d);round(-.29,.127,.14,.017,.024,black);
  round(-.48,.04,.14,.034,.08,0xdbbf74);
  // Make-up and cosmetics on the second strip of solid countertop.
  box(.40,.018,.10,.20,.030,.12,black);
  for(let i=0;i<4;i++)round(.34+i*.04,.038,.10,.014,.013,[red,0xd18a94,0x70435b,tan][i]);
  round(.33,.077,-.09,.033,.15,0xecccb4);round(.33,.16,-.09,.025,.025,black);
  round(.46,.065,-.075,.026,.13,0xcc3869);round(.46,.136,-.075,.022,.021,chrome);
  for(let i=0;i<3;i++)box(.36+i*.038,.026,.185,.012,.014,.10,steel,.10);
  break;}
 case 68:{
  for(const x of [-.50,.50]){
   box(x,.035,0,.10,.07,.40,steel);round(x,.94,0,.025,1.82,chrome);
  }
  box(0,1.84,0,1.10,.04,.04,chrome);
  // Loose fabrics thrown over the rail, not suspended from invisible hangers.
  drape(-.32,1.84,0,.28,.66,costumeColors.black,true,0);
  drape(0,1.84,0,.27,.54,costumeColors.red,false,1);
  drape(.32,1.84,0,.27,.70,costumeColors.gold,true,2);
  featherBoa(.47,1.84,0,costumeColors.rose);
  for(let i=0;i<2;i++){
   const x=-.35+i*.17,c=costumeColors.black;
   finish(new T.CylinderGeometry(.065,.049,.35,8),x,.22,.025,c,latex);
   finish(new T.SphereGeometry(1,10,6).scale(.065,.049,.135),x,.064,.082,c,latex);
   finish(new T.CylinderGeometry(.026,.019,.067,8),x,.033,-.03,c,latex);
  }
  for(let i=0;i<2;i++){
   const x=.16+i*.15,c=costumeColors.fuchsia;
   finish(new T.SphereGeometry(1,10,6).scale(.054,.034,.10),x,.057,.058,c,latex);
   finish(new T.SphereGeometry(1,8,6).scale(.033,.065,.045),x,.088,-.025,c,latex);
   finish(new T.CylinderGeometry(.012,.009,.071,7),x,.035,-.047,c,latex);
  }
  break;}
 case 69:{
  // Make-up stool, compact low-poly red vinyl seat on a chrome pedestal.
  textileLighting();
  finish(new T.CylinderGeometry(.154,.17,.042,16),0,.022,0,0xe6e6e9,chromeFinish);
  finish(new T.CylinderGeometry(.025,.038,.45,10),0,.265,0,0xe6e6e9,chromeFinish);
  finish(new T.CylinderGeometry(.16,.16,.075,14),0,.515,0,costumeColors.red,latex);
  finish(new T.CylinderGeometry(.14,.14,.018,14),0,.475,0,0xd1d4d7,chromeFinish);break;}
 case 70:{
  textileLighting();
  finish(new T.BoxGeometry(.20,.13,.025),0,0,0,chrome,chromeFinish);
  for(const s of [-1,1])finish(new T.BoxGeometry(.025,.045,.112),s*.081,-.025,.052,chrome,chromeFinish);
  add(new T.CylinderGeometry(.052,.052,.138,16).rotateZ(Math.PI/2),0,-.025,.075,white);
  add(new T.CylinderGeometry(.019,.019,.141,12).rotateZ(Math.PI/2),0,-.025,.075,0xb6a28e);
  add(new T.CylinderGeometry(.010,.010,.145,10).rotateZ(Math.PI/2),0,-.025,.075,steel);
  const tail=new T.PlaneGeometry(.135,.102,1,3);
  const p=tail.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.014*Math.sin((p.getY(i)+.051)*24));
  const m=new T.Mesh(tail,new T.MeshStandardMaterial({color:0xfff8df,roughness:1,side:T.DoubleSide}));
  m.position.set(0,-.084,.124);group.add(m);break;}
 case 71:{
  function printPanel(w,h,x,y,draw,angle=0){
   const cv=document.createElement("canvas");cv.width=768;cv.height=Math.round(768*h/w);
   const c=cv.getContext("2d");draw(c,cv.width,cv.height);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.8,side:T.DoubleSide}));
   m.position.set(x,y,.002);m.rotation.z=angle;m.name="U.S.A. · avviso sindacale";m.userData.unionNotice=true;group.add(m);
  }
  function woman(c,x,y,scale,color){
   c.save();c.translate(x+1015*scale,y-285*scale);c.scale(-scale,scale);
   c.strokeStyle=color;c.lineWidth=19;c.lineCap="round";c.lineJoin="round";
   for(const path of hellWomanPaths)c.stroke(new Path2D(path));
   c.restore();
  }
  printPanel(.33,.36,-.10,.03,(c,w,h)=>{
   c.fillStyle="#f5edda";c.fillRect(0,0,w,h);c.fillStyle="#a51c24";c.fillRect(0,0,w,168);
   c.textAlign="center";c.fillStyle="#fff7df";c.font="900 112px Arial";c.fillText("U.S.A.",w*.5,116);
   c.font="bold 36px Arial";c.fillText("UNITED STRIPPERS OF AMERICA",w*.5,153);
   c.fillStyle="#232129";c.font="900 60px Arial";c.fillText("UNION NOTICE",w*.5,246);
   c.font="900 46px Arial";c.fillText("THIS IS NOT A TOILET.",w*.5,318);
   c.font="bold 34px Arial";c.fillText("THIS IS A TEMPORARY",w*.5,373);c.fillText("UNION DRESSING ROOM.",w*.5,418);
   c.font="32px Arial";["If management wants its toilet back,","management can build us","a real dressing room."].forEach((t,i)=>c.fillText(t,w*.5,484+i*41));
   c.fillStyle="#a51c24";c.fillRect(0,h-106,w,106);c.fillStyle="#fff7df";c.font="900 46px Arial";c.fillText("SOLIDARITY IS SEXY",w*.5,h-39);
  },-.025);
  printPanel(.245,.17,.205,-.045,(c,w,h)=>{
   c.fillStyle="#f5edda";c.fillRect(0,0,w,h);c.fillStyle="#a51c24";c.fillRect(9,9,w-18,h-18);
   woman(c,25,57,.41,"#fff7df");
   c.fillStyle="#fff7df";c.textAlign="center";c.font="900 104px Arial";c.fillText("U.S.A.",w*.73,132);
   c.font="900 43px Arial";c.fillText("NO BACKSTAGE,",w*.72,240);c.fillText("NO ASS.",w*.72,293);
  },.035);break;}
 case 31:{
  const s=new T.Shape(),w=.33,h=.34,r=.075,a=w/2,b=h/2;
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:.115,bevelEnabled:true,bevelSegments:2,bevelSize:.014,bevelThickness:.014,curveSegments:4});
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  finish(g,0,0,-.045,white,ceramic);
  box(0,-.115,.075,.22,.036,.023,black);
  box(0,-.132,.063,.16,.012,.04,steel);
  round(.10,.093,.083,.012,.009,steel);
  break;}
 case 32:case 33:
  if(id===32){
   box(0,0,0,.24,.31,.14,white);box(0,-.17,0,.055,.05,.05,black);
   box(0,.41,0,.32,.38,.16,steel);box(0,.196,.03,.21,.07,.012,white);
  }else{
   box(0,0,0,.38,.49,.18,id===31?white:red);
   box(0,-.133,.096,.264,.063,.029,black);
   sign(id===31?'AIR':'SAFE',0,.096,.095,.31,.105,id===31?black:white,id===31?white:red);
   if(id===33)box(.104,-.022,.101,.027,.077,.022,chrome);
  }break;
 case 34:{
  const panel=tilePanel(1.92,1.68);
  panel.position.y=.84;group.add(panel);
  break;}
 case 35:
  // Hand-drawn horned smiley. Dialogue and slogans stay with the author.
  {const cv=document.createElement('canvas');cv.width=cv.height=256;
   const ctx=cv.getContext('2d');ctx.strokeStyle='#321527';ctx.lineWidth=7;
   const path=new Path2D('M57 89 Q33 62 45 21 L96 55 Q130 41 166 53 L208 16 Q221 52 201 86 C258 254 3 249 57 89 M82 101 L111 115 M173 99 L145 115 M76 137 Q128 202 186 131');
   ctx.stroke(path);
   const m=new T.Mesh(new T.PlaneGeometry(.51,.51),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),alphaTest:.45}));
   group.add(m)}break;
 case 36:{
  shelves(1.48,2.1,.54,4,steel);
  for(let row=0;row<4;row++){
   const y=.06+row*.51;
   const widths=row===0?[.44,.40,.42]:row===1?[.34,.32,.30,.32]:row===2?[.42,.37,.45]:[.30,.35,.28,.34];
   let x=-.68;
   for(let j=0;j<widths.length;j++){
    const w=widths[j],h=.24+((row+j)%3)*.06,d=.34+(j%2)*.08,xx=x+w/2;
    box(xx,y+h/2,-.015,w,h,d,[0xb88d61,0xc1a080,0xa98157][(row+j)%3]);
    box(xx,y+h+.001,-.015,.043,.005,d-.003,0xd3ba91);
    box(xx,y+h*.63,d/2-.011,w*.34,.065,.003,0xe8dfce);
    x+=w+.022;
   }
  }break;}
 case 37:
  for(let j=0;j<2;j++){box(0,.185+j*.372,0,.54,.368,.43,tan);box(0,.185+j*.372,.218,.088,.368,.008,white)}
  box(.55,.14,0,.52,.28,.39,red);cans(.47,.02,.22,4,blue);break;
 case 38:
  box(0,.9,0,.59,1.8,.46,steel);box(0,.91,.24,.54,1.69,.035,0x617c81);
  for(let i=0;i<4;i++)box(0,1.47+.053*i,.26,.315,.019,.016,black);
  box(.19,.89,.28,.039,.14,.044,chrome);break;
 case 39:{
  // American commercial janitorial trolley: yellow wheeled bucket with wringer.
  const plastic=0xe7bd22, worn=0xc6a223, rubber=0x343338;
  box(-.075,.115,0,.45,.055,.43,rubber);
  for(const x of [-.25,.10])for(const z of [-.16,.16]){
   box(x,.082,z,.055,.07,.07,steel);
   add(new T.CylinderGeometry(.047,.047,.036,10).rotateZ(Math.PI/2),x,.047,z,rubber);
   add(new T.CylinderGeometry(.020,.020,.038,8).rotateZ(Math.PI/2),x,.047,z,steel);
  }
  // Hollow, tapered bucket, with a visibly used interior.
  const shell=new T.Shape();
  shell.moveTo(-.19,-.19);shell.lineTo(.19,-.19);shell.lineTo(.19,.19);
  shell.lineTo(-.19,.19);shell.closePath();
  const hole=new T.Path();
  hole.moveTo(-.16,-.16);hole.lineTo(-.16,.16);hole.lineTo(.16,.16);
  hole.lineTo(.16,-.16);hole.closePath();shell.holes.push(hole);
  const bucket=new T.ExtrudeGeometry(shell,{depth:.30,bevelEnabled:false}).rotateX(-Math.PI/2);
  bucket.setIndex(Array.from({length:bucket.attributes.position.count},(_,i)=>i));
  const pos=bucket.attributes.position;
  for(let i=0;i<pos.count;i++){
   const k=.82+.18*pos.getY(i)/.30;
   pos.setX(i,pos.getX(i)*k);pos.setZ(i,pos.getZ(i)*k);
  }
  bucket.computeVertexNormals();add(bucket,-.075,.145,0,plastic);
  box(-.075,.160,0,.30,.04,.30,worn);
  box(-.075,.194,.072,.285,.012,.14,0x73786d);
  for(const s of [-1,1]){
   box(-.075+s*.178,.452,0,.029,.036,.392,plastic);
   box(-.075,.452,s*.178,.392,.036,.029,plastic);
   box(-.075+s*.128,.57,-.105,.036,.22,.185,worn);
  }
  box(-.075,.49,-.105,.25,.04,.18,rubber);
  for(let j=0;j<4;j++)box(-.075,.53+j*.042,-.193,.235,.022,.032,worn);
  for(const z of [-.145,-.065])add(new T.CylinderGeometry(.042,.042,.212,9).rotateZ(Math.PI/2),-.075,.61,z,rubber);
  round(.085,.733,-.135,.015,.29,steel,-.27);
  round(.126,.875,-.135,.027,.09,rubber,-.27);
  sign("CAUTION",-.075,.334,.194,.25,.075,rubber,plastic);
  // A tired string mop leaning toward the wall, frayed irregular ends.
  const handleTop=new T.Vector3(.26,1.37,-.20),handleFoot=new T.Vector3(.23,.115,.18);
  const axis=handleTop.clone().sub(handleFoot),mid=handleTop.clone().add(handleFoot).multiplyScalar(.5);
  const shaft=new T.CylinderGeometry(.013,.016,axis.length(),8);
  shaft.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
  add(shaft,mid.x,mid.y,mid.z,0x987653);
  round(.23,.114,.18,.039,.08,steel);
  add(new T.SphereGeometry(1,10,6).scale(.067,.038,.070),.23,.037,.18,0xa39c8b);
  for(let j=0;j<26;j++){
   const a=j*2.39996,r=.045+(j%5)*.009;
   const points=[new T.Vector3(.23,.105,.18),new T.Vector3(.23+Math.cos(a)*r*.58,.058,.18+Math.sin(a)*r*.58),new T.Vector3(.23+Math.cos(a)*r,.019,.18+Math.sin(a)*r),new T.Vector3(.23+Math.cos(a+.25)*(r+.024),.014,.18+Math.sin(a+.25)*(r+.024))];
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points),5,.008+(j%3)*.001,5,false),0,0,0,[0xc0b8a4,0xa39c8b,0x817d73][j%3]);
  }
  // Half-used cleaner bottles, spray gun, and a folded rag next to the bucket.
  box(.205,.063,-.035,.155,.05,.27,rubber);
  box(.196,.184,-.105,.103,.188,.095,white);
  box(.196,.287,-.105,.043,.039,.044,blue);
  box(.196,.179,-.055,.075,.075,.009,blue);
  box(.215,.148,.037,.095,.133,.079,0x459791);
  box(.215,.232,.037,.032,.055,.034,white);
  box(.215,.268,.056,.055,.035,.086,red);
  box(.215,.239,.083,.012,.04,.012,red);
  box(.10,.486,.119,.11,.028,.11,0xaaa19b,.14);
  break;}
 case 40:
  box(0,.752,0,1.26,.08,.56,tan);
  for(const x of [-.54,.54])box(x,.36,0,.084,.72,.48,steel);
  for(let i=0;i<3;i++){box(.36,.6-i*.185,0,.36,.176,.46,tan);box(.36,.6-i*.185,.238,.14,.024,.024,black)}
  box(-.15,.815,0,.32,.04,.22,white,.01);break;
 case 41:
  box(0,0,0,.45,.56,.022,white);sign("HELL’S",0,.191,.014,.45,.164,yellow,red);
  for(let i=0;i<28;i++)box((i%7-3)*.056,.039-Math.floor(i/7)*.078,.014,.031,.034,.008,i%7?black:red);break;
 case 42:
  box(0,0,0,.31,.37,.16,steel);sign('09:00',0,.035,.082,.256,.1,mint);
  box(0,.215,0,.15,.087,.014,white);box(0,-.084,.095,.2,.031,.03,black);break;
 case 43:{
  const profile=new T.Shape();
  for(const [i,[x,y]] of [[-.105,.001],[-.105,.008],[-.039,.061],[-.030,.064],[.030,.064],[.039,.061],[.105,.008],[.105,.001]].entries())
   profile[i?"lineTo":"moveTo"](x,y);
  profile.closePath();
  const length=5.25;
  for(const x of [-1.08,1.08]){
   const geo=new T.ExtrudeGeometry(profile,{depth:length,bevelEnabled:false,curveSegments:1});
   geo.translate(0,0,-length/2);
   const p=geo.attributes.position;
   for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)-Math.sign(p.getZ(j))*.115*Math.max(0,(p.getY(j)-.001)/.063));
   geo.computeVertexNormals();add(geo,x,0,0,yellow);
  }
  group.userData.guideProfile="trapezoid";break;}
 case 44:
  box(0,0,0,.29,.62,.16,black);
  for(const s of [-1,1]){box(0,s*.135+.122,.12,.28,.024,.12,black);
   const g=new T.CylinderGeometry(.098,.098,.05,16).rotateX(Math.PI/2);add(g,0,s*.135,.099,s===1?red:0x29b663)}break;
 case 45:
  box(0,.6,0,.46,1.2,.27,steel);screen(0,1.06,.15,.34,.2);
  for(let i=-1;i<=1;i++)box(.125*i,.843,.154,.08,.08,.05,colors[i+1]);break;
 case 46:
  for(const i of [-1,1]){round(i*.22,.31,0,.195,.62,i===1?blue:yellow);
   for(const y of [.04,.58])round(i*.22,y,0,.201,.026,black);
   round(i*.22,.64,0,.054,.047,steel)}break;
 case 47:
  for(let i=0;i<3;i++)add(new T.TorusGeometry(.24,.024,6,18),0,0,i*.05,black);
  round(.34,0,0,.024,1.09,steel,-.09);box(.315,-.33,0,.1,.26,.07,red);break;
 case 48:
  box(0,.004,0,2.06,.008,.28,black);
  for(let i=-15;i<=15;i++)box(i*.066,.011,0,.035,.012,.27,steel);break;
 case 50:{
  // Local Y is the rotation axis of each independent brush.
  function brush(x,y,z,n,r,rpm,horizontal=false){
   const shaft=new T.Group();
   const strips=[];

   for(let i=0;i<n;i++){
    const radius=i%2?r:r*.93;
    const g=new T.CylinderGeometry(radius,radius,.095,10);
    g.rotateY(i*.065).translate(0,(i-(n-1)/2)*.1,0);
    const v=g.attributes.position, ink=new T.Color(i%Math.floor(n/2)<3?yellow:red);
    const data=new Float32Array(v.count*3);
    for(let j=0;j<v.count;j++) (v.getX(j)>radius*.75?new T.Color(velvet):ink).toArray(data,j*3);
    g.setAttribute('color',new T.BufferAttribute(data,3));strips.push(g);
   }
   shaft.add(new T.Mesh(mergeGeometries(strips),paint));
   const carrier=new T.Group();
   carrier.position.set(x,y,z);
   if(horizontal)carrier.rotation.z=Math.PI/2;
   carrier.add(shaft);group.add(carrier);
   shaft.userData.rpm=rpm;
  }
  for(const s of [-1,1]){
   round(1.52*s,1.43,0,.1,2.7,steel);
   brush(1.52*s,1.358,0,24,.4,18*s);
  }
  round(0,2.35,2.1,.09,3.6,steel,Math.PI/2);
  brush(0,2.35,2.1,26,.39,15,true);
  break;}
 case 51:{
  // Commercial swing-top waste bin, based on the approved reference photos.
  // Rectangular red cabinet, slightly projecting hood and inclined steel flap.
  textileLighting();
  const enamel=new T.MeshPhysicalMaterial({color:0xc41c28,roughness:.36,metalness:.18,clearcoat:.32,envMap:textileEnv});
  const rubber=new T.MeshStandardMaterial({color:0x28272a,roughness:.85});
  const flapMat=new T.MeshStandardMaterial({color:0xc7c9c8,metalness:.78,roughness:.31,envMap:textileEnv});
  const letterMat=new T.MeshStandardMaterial({color:0x979b9d,metalness:.77,roughness:.28,envMap:textileEnv});
  const W=.44,D=.40,bodyH=.745;
  const block=(w,h,d,x,y,z,mat)=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;
  };
  block(W+.005,.022,D+.006,0,.011,0,rubber);
  block(W,bodyH-.022,D,0,(bodyH+.022)/2,0,flapMat);
  // One closed polygonal hood; the cross section slopes to a short flat crest.
  const sh=new T.Shape();
  sh.moveTo(-.212,.718);sh.lineTo(.212,.718);sh.lineTo(.212,.765);
  sh.lineTo(.078,1.015);sh.lineTo(-.075,1.015);sh.lineTo(-.212,.765);sh.closePath();
  const hoodGeo=new T.ExtrudeGeometry(sh,{depth:.458,bevelEnabled:false,curveSegments:1});
  hoodGeo.translate(0,0,-.229);hoodGeo.rotateY(-Math.PI/2);
  const hood=new T.Mesh(hoodGeo,enamel);hood.castShadow=hood.receiveShadow=true;group.add(hood);
  const tilt=-Math.atan2(.134,.25),slopeLength=Math.hypot(.134,.25);
  const face=new T.Group();face.position.set(0,.765+.125,.212-.067);face.rotation.x=tilt;group.add(face);
  // Recess-like dark seam, with a slim brushed-metal swing plate.
  function plate(w,h,d,offset,mat){
   const obj=new T.Mesh(new T.BoxGeometry(w,h,d),mat);obj.position.z=offset;obj.castShadow=obj.receiveShadow=true;face.add(obj);
  }
  plate(.378,slopeLength-.053,.005,.002,rubber);
  plate(.362,slopeLength-.067,.008,.007,flapMat);
  // Raised block lettering; the P has a real opening, not a printed texture.
  const glyphs=[
   [[0,0],[.22,0],[.22,.39],[.76,.39],[1,.54],[1,.85],[.78,1],[0,1]],
   [[0,1],[.22,1],[.22,.23],[.78,.23],[.78,1],[1,1],[1,.12],[.85,0],[.15,0],[0,.12]],
   [[0,1],[1,1],[1,.79],[.23,.79],[.23,.60],[.84,.60],[1,.45],[1,.13],[.85,0],[0,0],[0,.21],[.77,.21],[.77,.39],[.16,.39],[0,.54]],
   [[0,0],[.22,0],[.22,.40],[.78,.40],[.78,0],[1,0],[1,1],[.78,1],[.78,.61],[.22,.61],[.22,1],[0,1]]
  ];
  const letterW=.034,letterH=.047,pitch=.044;
  for(let n=0;n<glyphs.length;n++){
   const shape=new T.Shape();glyphs[n].forEach(([x,y],j)=>shape[j?"lineTo":"moveTo"](x*letterW,y*letterH));shape.closePath();
   if(n===0){const hole=new T.Path();hole.moveTo(.23*letterW,.60*letterH);hole.lineTo(.23*letterW,.80*letterH);hole.lineTo(.75*letterW,.80*letterH);hole.lineTo(.75*letterW,.60*letterH);hole.closePath();shape.holes.push(hole);}
   const geo=new T.ExtrudeGeometry(shape,{depth:.0025,bevelEnabled:false});
   const letter=new T.Mesh(geo,letterMat);letter.position.set((n-1.5)*pitch-letterW/2,-letterH/2,.0113);letter.castShadow=true;face.add(letter);
  }
  break;}
 case 52:
  round(0,.23,0,.153,.46,black,0,.122);
  round(0,.61,0,.018,.55,chrome,-.14);box(.038,.88,0,.29,.062,.047,red);break;
 case 53:{
  // Mounted extinguisher, domed shoulder, distinct valve, squeeze handle, hose and nozzle.
  textileLighting();
  const fireBody=new T.LatheGeometry([[0,.05],[.096,.05],[.104,.065],[.104,.50],[.098,.54],[.075,.575],[.034,.60],[0,.60]].map(v=>new T.Vector2(...v)),8).toNonIndexed();fireBody.computeVertexNormals();add(fireBody,0,0,0,red);
  round(0,.045,0,.104,.043,black);
  round(0,.624,0,.036,.048,chrome);box(0,.658,0,.068,.035,.055,steel);
  box(-.033,.698,0,.145,.019,.042,black,-.12);
  box(-.046,.674,0,.124,.014,.031,black,.10);
  add(new T.TorusGeometry(.015,.003,6,10),.047,.669,.026,chrome);
  add(new T.CylinderGeometry(.022,.022,.012,12).rotateX(Math.PI/2),.033,.638,.035,white);
  const hose=new T.CatmullRomCurve3([[.035,.651,.006],[.112,.618,.035],[.139,.505,.032],[.139,.334,.018],[.117,.263,.016]].map(v=>new T.Vector3(...v)));
  add(new T.TubeGeometry(hose,8,.014,5,false),0,0,0,black);
  add(new T.CylinderGeometry(.018,.014,.072,6),.117,.232,.016,black);
  box(0,.37,.104,.13,.16,.008,white);
  sign("FIRE",0,.402,.109,.116,.045,red,white);
  box(0,.31,-.114,.16,.33,.022,steel);box(0,.47,-.103,.14,.026,.057,black);
  break;}
 case 75:case 76:{
  // Reusable ribbed 55-gallon-style drum, one gently crushed variant.
  const profile=[[0,0],[.257,0],[.278,.018],[.278,.045],[.265,.065],[.266,.25],[.288,.265],[.288,.292],[.266,.31],[.266,.58],[.288,.595],[.288,.622],[.266,.64],[.266,.80],[.28,.815],[.28,.85],[.252,.865],[0,.865]];
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10);
  if(id===76){const pos=geo.attributes.position;for(let j=0;j<pos.count;j++){const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),a=Math.atan2(z,x),dent=Math.exp(-((y-.67)**2)/.027)*Math.max(0,Math.cos(a+.6))**4;pos.setX(j,x*(1-.30*dent));pos.setZ(j,z*(1-.30*dent));pos.setY(j,y-.03*dent);}geo.computeVertexNormals();}
  const faceted=geo.toNonIndexed();faceted.computeVertexNormals();add(faceted,0,0,0,0xecc329);
  round(.13,.871,.05,.037,.016,steel);round(-.115,.87,-.065,.024,.016,steel);
  // Actual HELL artwork printed on a curved label section.
  const canvas=document.createElement("canvas");canvas.width=768;canvas.height=256;
  const ctx=canvas.getContext("2d");ctx.fillStyle="#d51d25";
  drawHellWordmark(ctx,canvas.width,canvas.height,"#d51d25");
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.CylinderGeometry(.270,.270,.203,10,1,true,-.94,1.88),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.4}));
  label.position.y=.445;group.add(label);break;}
 case 56:{
  const enamel=new T.MeshStandardMaterial({color:0xe9e6db,roughness:.58,flatShading:true});
  const metal=new T.MeshStandardMaterial({color:0xbfc6c9,metalness:.48,roughness:.48,flatShading:true});
  const dark=new T.MeshStandardMaterial({color:0x41464a,roughness:.68});
  const bodyW=1.44,depth=.76,base=.67,top=1.32,front=.38,upper=.12;
  const shape=new T.Shape();for(const [j,[z,y]] of [[-depth/2,.045],[front,.045],[front,base],[upper,top],[-depth/2,top]].entries())shape[j?"lineTo":"moveTo"](z,y);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:bodyW,bevelEnabled:false,curveSegments:1});geo.translate(0,0,-bodyW/2);geo.rotateY(-Math.PI/2);
  group.add(new T.Mesh(geo,enamel));box(0,.025,0,1.43,.05,.74,black);
  const tilt=-Math.atan2(front-upper,top-base),slope=Math.hypot(front-upper,top-base);
  for(const side of [-1,1]){
   const door=new T.Group();door.position.set(side*.345,(base+top)/2,(front+upper)/2);door.rotation.x=tilt;group.add(door);
   const part=(w,h,d,x,y,z,mat)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),mat);a.position.set(x,y,z);door.add(a);};
   part(.635,slope-.06,.022,0,0,.009,dark);part(.603,slope-.083,.025,0,0,.023,metal);
   for(const y of [-.21,.21])part(.041,.085,.025,side*.302,y,.040,metal);
   const x=-side*.212;
   for(const y of [-.065,.065])part(.027,.031,.064,x,y,.062,dark);
   part(.027,.153,.032,x,0,.092,dark);part(.045,.037,.023,-side*.285,-.13,.041,metal);
  }
  box(0,1.45,-.10,.59,.26,.48,0xdedbd2);
  for(let j=0;j<7;j++)box(0,1.35+j*.031,.144,.49,.016,.009,steel);
  for(const side of [-1,1])for(let j=0;j<7;j++)box(side*.298,1.35+j*.031,-.10,.009,.016,.39,steel);
  const cv=document.createElement("canvas");cv.width=768;cv.height=256;const ctx=cv.getContext("2d");
  ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.font="900 190px Arial";
   for(const [x,ch] of [[145,"I"],[384,"C"],[623,"E"]]){
     ctx.lineWidth=7;ctx.strokeStyle="#713028";ctx.strokeText(ch,x,210);ctx.fillStyle="#c52226";ctx.fillText(ch,x,210);
     const width=ctx.measureText(ch).width*.88, l=x-width/2,r=x+width/2;
     ctx.beginPath();ctx.moveTo(l-3,73);ctx.quadraticCurveTo(l-11,49,l+9,43);
     for(let j=0;j<6;j++){const t=j/6;ctx.quadraticCurveTo(l+width*(t+.08),32-(j%2)*12,l+width*(t+.16),43-(j%3)*4);}
     ctx.quadraticCurveTo(r+10,47,r+4,75);
     for(let j=5;j>=0;j--){const a=l+width*j/6;ctx.quadraticCurveTo(a+width/12,90+(j%3)*9,a,70+(j%2)*7);}
     ctx.closePath();ctx.fillStyle="#eaf7fc";ctx.fill();ctx.strokeStyle="#a5c1d0";ctx.lineWidth=3;ctx.stroke();
   }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  function iceLabel(w,h,x,y,z,angle){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.3,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=angle;group.add(m);}
  iceLabel(1.16,.41,0,.33,.382,0);
  for(const side of [-1,1]){const v=document.createElement("canvas");v.width=256;v.height=768;const q=v.getContext("2d");for(let j=0;j<3;j++)q.drawImage(cv,j*256,0,256,256,0,j*256,256,256);
   const tx=new T.CanvasTexture(v);tx.colorSpace=T.SRGBColorSpace;const a=new T.Mesh(new T.PlaneGeometry(.29,1.05),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,depthWrite:false}));a.position.set(side*.722,.665,-.11);a.rotation.y=side*Math.PI/2;group.add(a);}
  box(0,1.475,.19,.59,.285,.06,0xe6e1d5);
  sign("PACKAGED",0,1.55,.222,.54,.092,0x423e3e,0xe6e1d5);
  iceLabel(.44,.143,0,1.405,.222,0);
  break;}
 case 57:
  box(0,.72,0,1.89,1.16,1.04,0x335850);
  for(const s of [-1,1]){box(.48*s,1.34,0,.949,.1,1.1,black);for(const t of [-1,1])round(.75*s,.103,.38*t,.103,.07,black,Math.PI/2)}
  for(let i=-2;i<=2;i++)box(i*.35,.7,.536,.071,1.04,.046,0x41695c);break;
 case 59:{
  box(0,0,.009,.112,.156,.018,steel);
  box(0,-.025,.087,.052,.044,.148,steel);
  round(0,.012,.16,.036,.078,steel);
  const tilt=.23,pivot=new T.Vector3(0,.058,.175);
  function head(g,x,y,z,c){g.translate(x,y,z);g.rotateX(tilt);add(g,pivot.x,pivot.y,pivot.z,c);}
  head(new T.BoxGeometry(.155,.13,.245),0,0,.085,white);
  head(new T.BoxGeometry(.177,.024,.275),0,.073,.092,white);
  head(new T.CylinderGeometry(.052,.052,.025,12).rotateX(Math.PI/2),0,0,.218,black);
  head(new T.CylinderGeometry(.028,.028,.008,12).rotateX(Math.PI/2),0,0,.234,0x354552);
  break;}
 case 62:{
  // Vintage pull-knob cigarette machine, front towards local +Z.
  box(0,.08,0,.78,.16,.42,black);
  box(0,.94,0,.88,1.58,.46,red);
  box(0,1.743,0,.89,.032,.472,chrome);
  box(0,1.574,.237,.845,.265,.033,black);
  sign('CIGARETTES',0,1.576,.258,.804,.209,yellow,red);
  box(0,1.091,.235,.834,.661,.037,chrome);
  box(-.076,1.178,.256,.64,.423,.023,black);
  const packs=[red,blue,velvet,mint,black,yellow];
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.103-.076;
   for(let j=0;j<2;j++){
    const y=1.08+j*.193;
    box(x,y,.27,.088,.158,.025,white);
    box(x,y+.031,.285,.089,.073,.009,packs[(i+j*3)%6]);
    box(x,y-.025,.286,.043,.027,.009,tan,Math.PI/4);
    box(x,y-.059,.285,.072,.009,.009,steel);
   }
   box(x,.87,.258,.081,.117,.014,black);
   add(new T.CylinderGeometry(.018,.018,.064,10).rotateX(Math.PI/2),x,.87,.29,steel);
   add(new T.CylinderGeometry(.033,.033,.031,12).rotateX(Math.PI/2),x,.87,.328,white);
  }
  box(.326,1.09,.256,.143,.59,.029,steel);
  box(.326,1.259,.275,.023,.114,.015,black);
  box(.326,1.108,.28,.099,.042,.023,yellow);
  box(.326,.893,.278,.106,.107,.026,black);
  sign('PULL',0,.704,.235,.231,.062,white,red);
  box(0,.512,.24,.591,.206,.041,chrome);
  box(0,.51,.265,.548,.164,.021,black);
  box(0,.429,.293,.578,.026,.109,steel);
  sign("HELL’S",0,.283,.237,.336,.085,yellow,red);
  for(const s of [-1,1])box(s*.445,.622,0,.014,.049,.46,yellow);
  break;}
 case 61:{
  // Compact adult rack. All six print covers share one texture atlas.
  const pink=0xff5795, plum=0x45102f;
  box(0,1.04,-.155,.88,2.08,.055,plum);
  for(const s of [-1,1]) {
   box(s*.423,1.04,0,.034,2.08,.35,black);
   box(s*.423,1.04,.179,.018,2.08,.012,pink);
  }
  box(0,.12,0,.82,.24,.34,black);
  box(0,1.966,.018,.82,.225,.32,red);
  sign('SEX SHOP',0,1.969,.184,.77,.186,white,red);
  sign('XXX    •    18+',0,.125,.176,.61,.112,pink,black);
  for(const y of [.25,.606,.962,1.375,1.84]){
   box(0,y,0,.814,.024,.35,black);
   box(0,y,.178,.81,.015,.009,yellow);
  }
  const cv=document.createElement('canvas');cv.width=768;cv.height=704;
  const ctx=cv.getContext('2d');
  const titles=['HOT ROD','BUSTED','XXX','FILL UP','LUST','SIN CITY'];
  for(let i=0;i<6;i++){
   const x=(i%3-1)*.26,y=.432+Math.floor(i/3)*.356;
   box(x,y,.066,.235,.32,.11,white);
   ctx.save();ctx.translate(i%3*256,i<3?352:0);
   ctx.fillStyle=['#a40024','#381456','#171424','#842754','#161526','#cb192e'][i];
   ctx.fillRect(0,0,256,352);
   ctx.fillStyle=i%2?'#ffe600':'#ffb6ce';ctx.textAlign='center';
   ctx.font='italic 1000 65px sans-serif';ctx.fillText(titles[i],128,65,240);
   ctx.font='bold 174px sans-serif';ctx.fillText(['♥','♠','⚡','♦','♥','♣'][i],128,238,216);
   ctx.fillStyle='#100c19';ctx.fillRect(16,151,224,43);
   ctx.fillStyle='white';ctx.font='bold 27px sans-serif';ctx.fillText('ADULTS ONLY',128,182);
   ctx.font='bold 34px sans-serif';ctx.fillText('XXX   $6.66',118,313);
   ctx.restore();
  }
  const atlas=new T.CanvasTexture(cv);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const print=new T.MeshBasicMaterial({map:atlas});
  for(let i=0;i<6;i++){
   const g=new T.PlaneGeometry(.236,.321),uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+i%3)/3,(uv.getY(j)+Math.floor(i/3))/2);
   const cover=new T.Mesh(g,print);
   cover.position.set((i%3-1)*.26,.432+Math.floor(i/3)*.356,.126);group.add(cover);
  }
  for(const y of [.283,.639])box(0,y,.155,.81,.026,.018,red);
  // Massage wands, pocket gels, pink cuffs, blindfold, novelty dice.
  for(let i=0;i<3;i++){
   const x=-.313+i*.124,c=[pink,velvet,pink][i];
   round(x,1.09,.035,.04,.22,c);
   round(x,1.201,.035,.026,.045,chrome);
   add(new T.SphereGeometry(.056,10,7),x,1.27,.035,c);
   box(x,1.12,.074,.021,.036,.008,white);
  }
  for(let i=0;i<3;i++){
   const x=.067+i*.125;
   round(x,1.082,.04,.047,.213,i%2?velvet:red);
   round(x,1.207,.04,.03,.044,black);
   round(x,1.092,.04,.049,.083,pink);
  }
  for(const x of [-.298,-.105]){
   add(new T.TorusGeometry(.079,.022,6,16),x,1.585,.035,pink);
   box(x,1.728,.035,.013,.124,.014,chrome);
  }
  box(-.202,1.585,.035,.058,.032,.02,chrome);
  box(.205,1.673,0,.34,.085,.042,red);
  for(const x of [.13,.28]){
   add(new T.CylinderGeometry(.076,.076,.05,12).rotateX(Math.PI/2),x,1.668,.04,black);
   box(x,1.454,.04,.13,.13,.13,pink);
   for(const dx of [-.035,0,.035])box(x+dx,1.454+dx,.108,.018,.018,.01,black);
  }
  break;}
 case 60:{
  for(let i=-2;i<=2;i++)box(i*2.7,.003,.035,.095,.006,5.23,white);
  box(0,.003,-2.635,10.895,.006,.10,white);break;}
 }
 for(const [material,geometries] of finishes){
  const merged=mergeGeometries(geometries);
  if(!merged)throw Error("HELL material geometry merge failed for prop "+id);
  const mesh=new T.Mesh(merged,material);
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 if(faces.length){
  const merged=mergeGeometries(faces);
  if(!merged)throw Error("HELL paint geometry merge failed for prop "+id);
  const mesh=new T.Mesh(merged,paint);
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 // Match the visible furniture tops without deforming the rotating Squirt sign.
 if(id===11){
  const k=1.80/2.036;
  for(const child of group.children){
   child.position.y*=k;
   if(!child.userData.rpm)child.scale.y*=k;
  }
 }else if([15,61,62].includes(id)){
  const bounds=new T.Box3().setFromObject(group);
  group.scale.y=1.80/(bounds.max.y-bounds.min.y);
 }
 return group;
}

export function furnish(scene,world){
 const {parts,blocks,roofs,size}=world, floor=world.ground(1,0), right=Math.PI/2;
 const templates=new Map(),moving=[],batches=new Map();
 const place=layoutResolver("furniture"),post=layoutResolver("posts");
 function put(id,x,z,y=floor,angle=0,solid=false,ceiling=false){
  if(id<131){
   const oldGround=world.ground(x,z);
   [x,z,angle]=place(id,x,z,angle);
   if(solid&&Math.abs(y-oldGround)<.001)y=world.ground(x,z);
  }
  if(!templates.has(id))templates.set(id,prop(id));
  const m=templates.get(id).clone();
  m.position.set(x,y,z);m.rotation.y=angle;
  m.userData.kind='trim';scene.add(m);
  if(ceiling)roofs.push(m);
  if(solid){
   const b=new T.Box3().setFromObject(m), c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());
   if(id===21){
    m.userData.cameraBounds=boothCollision(angle).map(([u,v,a,b])=>{
     blocks.push({x:x+u,z:z+v,a,b,m});
     return new T.Box3(new T.Vector3(x+u-a,y,z+v-b),new T.Vector3(x+u+a,y+.95,z+v+b));
    });
   }else blocks.push({x:c.x,z:c.z,a:s.x/2,b:s.z/2,m});
   parts.push(m);
  }
  // Batch static painted surfaces by zone. Keep individual collision boxes.
  if(!ceiling && id!==15 && id!==50 && id!==75 && id!==76 && id!==93 && id!==94){ // drum parts stay local when tipped
   m.updateMatrixWorld(true);
   const area=approved[id][0];
   if(!batches.has(area))batches.set(area,[]);
   for(const child of m.children)if(child.material===paint){
    batches.get(area).push(child.geometry.clone().applyMatrix4(child.matrixWorld));
    child.visible=false;
   }
  }
  return m;
 }
 const stand=(id,x,z,a=0)=>put(id,x,z,floor,a,true);
 const layout54=globalThis.dam54?.placements ?? {board64:1.62,board74:-1.77,objects:[]};
 put(64,size.entry+layout54.board64,size.front+.53,floor,0,true);
 put(74,size.entry+layout54.board74,size.front+.53,floor,0,true);
 document.documentElement.dataset.hellSandwichBoards="2";
 const panelCanvas=document.createElement("canvas");panelCanvas.width=panelCanvas.height=128;
 const pc=panelCanvas.getContext("2d");
 const tiles=globalThis.dam54?.ceiling ?? [["#672028",0,0,128,128],["#ad222e",2,2,124,124],["#b72934",3,3,122,3]];
 for(const [color,x,y,w,h] of tiles){pc.fillStyle=color;pc.fillRect(x,y,w,h);}
 const panelTex=new T.CanvasTexture(panelCanvas);panelTex.colorSpace=T.SRGBColorSpace;panelTex.wrapS=panelTex.wrapT=T.RepeatWrapping;panelTex.repeat.set(size.width/.60,size.depth/.60);
 const ceiling=new T.Mesh(cornerFloor(size.width,size.depth,.022),new T.MeshStandardMaterial({map:panelTex,roughness:.76,side:T.DoubleSide}));
 ceiling.name="Controsoffitto rosso · pannelli 60 cm";ceiling.position.set(size.left+size.width/2,floor+3.378,size.front-size.depth/2);scene.add(ceiling);roofs.push(ceiling);
 put(77,5.94,-.66,floor+2.99,0,false,true);
 const counterLight=new T.PointLight(0xffeed6,5.3,4,2);counterLight.position.set(5.94,floor+2.76,-.66);scene.add(counterLight);
 for(const [x,z] of [[1.1,-.60],[4.4,-2.1],[-.25,-4.55],[5.3,-4.65]])put(78,x,z,floor+3.378,0,false,true);
 for(const [x,z] of [[.9,.45],[4.4,.15],[.3,-4.2]])put(79,x,z,floor+3.378,0,false,true);
 for(const [x,z] of [[-.35,-.65],[1.8,.15],[3.6,-.65],[6.3,-1.7],[.15,-4.85],[4.5,-4.85]])put(80,x,z,floor+3.378,0,false,true);
 document.documentElement.dataset.hellCeilingPanels="red-grid";
 const desk=floor+1.03;
 put(4,5.02,-.58,desk);put(1,5.56,-.39,desk);
 put(63,6.07,-.52,desk).traverse(child=>{if(child.userData.rpm)moving.push(child)});
 put(6,6.62,-2.53,desk);put(8,5.91,-2.52,desk);
 put(85,7.00,-.58,desk,-.20);put(86,7.16,-2.01,floor+1.35,-right);
 // Keep security monitor lower, clear of the centered neon.
 put(7,7.035,-.85,floor+2.10,-right);
 const mini=put(10,5.94,-2.80,floor+2.12);mini.scale.setScalar(.78);
 document.documentElement.dataset.hellMiniNeonCentered="true";
 // Sexy-shop against the left glass next to the bathroom, facing into the room.
 const adultRack=stand(61,-1.64,-2.69,0);
 stand(11,2.75,-2.57).traverse(child=>{if(child.userData.rpm)moving.push(child)});
 const wallShelves=[stand(65,1.67,-2.67)];
 document.documentElement.dataset.hellRetailStock="grouped-sku";
 document.documentElement.dataset.hellCounterPromo="fixed-wordmark";
 document.documentElement.dataset.hellMiniNeon="animated";
 // Compact parallel gondolas: clear walking space around all four sides.
 const gondolas=[stand(14,2.26,-.15,right),stand(14,3.62,-.15,right)];
 stand(13,7.14,.73,-right);
 const carousel=stand(15,4.76,1.46);
 document.documentElement.dataset.hellEyewearClearance='wide-four-face';
 document.documentElement.dataset.hellGondolaDepth="0.44";
 document.documentElement.dataset.hellWallShelves=String(wallShelves.length);
 document.documentElement.dataset.hellRetailHeight="1.80";
 document.documentElement.dataset.hellSexyShop="bathroom-wall";
 document.documentElement.dataset.hellGondolas=String(gondolas.length);
 document.documentElement.dataset.hellGondolaHeight="1.80";
 document.documentElement.dataset.hellGondolaLength="1.50";
 stand(62,5.51,1.52,Math.PI);
 stand(16,6.48,1.53,Math.PI);
 const clubX=-.50,clubZ=-.05;
 // Match the exact bathroom door centre in master.js: divider - 1.5, split.
 const doorX=size.bathDoorX,doorZ=size.split;
 const opening=Math.atan2(doorZ-clubZ,doorX-clubX),yaw=-opening;
 stand(19,clubX,clubZ);put(20,clubX,clubZ,floor+.35);
 const booth=stand(21,clubX,clubZ,yaw);
 put(72,-1.15,.65,floor);
 document.documentElement.dataset.hellCurtain='rounded-corner';
 // Three radial tables opposite the entry, leaving the full quarter opening clear.
 const cocktailTables=[Math.PI/2,Math.PI,3*Math.PI/2].map(a=>stand(22,clubX+.91*Math.cos(a+opening),clubZ+.91*Math.sin(a+opening)));
  // Geometric check of the approach from bathroom to the stage (not climbing animation).
 const occupied=blocks.filter(b=>b.m===booth||cocktailTables.includes(b.m)||b.m===adultRack);
 const doorDistance=Math.hypot(doorX-clubX,doorZ-clubZ);
 for(let r=.86;r<doorDistance-.30;r+=.04){
  const x=clubX+r*Math.cos(opening),z=clubZ+r*Math.sin(opening);
  if(occupied.some(b=>Math.max(0,Math.abs(x-b.x)-b.a)**2+Math.max(0,Math.abs(z-b.z)-b.b)**2<.32**2))
   throw Error("HELL backstage approach obstructed");
 }
 const gap=2*boothArc.inner*Math.sin(boothArc.start);
 document.documentElement.dataset.hellDiner="three-quarter";
 document.documentElement.dataset.hellBackstage="bathroom";
 document.documentElement.dataset.hellOpeningWidth=gap.toFixed(2);
 document.documentElement.dataset.hellStageHeight="0.35";
 document.documentElement.dataset.hellCocktailTables=String(cocktailTables.length);
 const ball=put(26,clubX-.95,clubZ+.54,floor+2.83,0,false,true);
 // The suspension reaches the 3.40 m ceiling; the sphere is separated from the pole.
 ball.scale.y=1;
 document.documentElement.dataset.hellDiscoOffset=Math.hypot(ball.position.x-clubX,ball.position.z-clubZ).toFixed(2);
 put(27,clubX,clubZ-.95,floor+3.36,0,false,true);
 put(27,clubX,clubZ+.88,floor+3.36,Math.PI,false,true);
 for(const [x,z] of [[1.50,.78],[3.58,.78],[1.68,-1.75],[3.7,-1.75],[5.87,-.25],[5.87,-2.25],[4.2,-4.55]])put(73,x,z,floor+3.36,0,false,true);
 const target=new T.Object3D();target.position.set(clubX,floor+1.20,clubZ);scene.add(target);
 for(const [x,z,col] of [[clubX-.42,clubZ-.95,0xff397c],[clubX+.42,clubZ+.88,0x4abaff],[clubX,clubZ-.95,0xffc635]]){
  const spot=new T.SpotLight(col,12,5,.36,.55,2);spot.position.set(x,floor+3.15,z);spot.target=target;scene.add(spot);
 }
 document.documentElement.dataset.hellCeilingLights="7";
 document.documentElement.dataset.hellPoleSpots="6";
 stand(29,-1.94,-3.82,right);stand(29,-1.94,-5.18,right);
 world.bathMirror=stand(30,1.62,-4.50,-right);
 put(66,-.75,-5.18,floor+.22,right);
 put(70,-1.47,-4.478,floor+.68,0);
 put(70,-1.47,-4.522,floor+.68,Math.PI);
 world.unionNotice=put(71,-.758,-5.18,floor+.87,right);
 document.documentElement.dataset.hellToiletRolls="2";
 document.documentElement.dataset.hellUnion="USA";
 // Both accessory clusters are on the solid strips between the bowls.
 put(67,1.62,-4.50,floor+.93,-right);
 stand(68,.03,-5.55);
 stand(69,.83,-4.50);
 document.documentElement.dataset.hellWigCount="1";
 document.documentElement.dataset.hellLitMirrorCount="1";
 document.documentElement.dataset.hellVanityBasins="unobstructed";
 // Dryer on the front wall, clear of the three mirrors.
 put(31,1.43,-3.12,floor+1.28,Math.PI);put(32,1.86,-5.77,floor+1.17,-right);
 put(33,-2.28,-3.69,floor+1.33,right);
 // Continuous wall cladding: measured from interior wall faces, interrupted only by doorway.
 templates.set(34,prop(34));
 const tileHeight=1.68;
 function wallTiles(x,z,w,a){
  const m=tilePanel(w,tileHeight);m.position.set(x,floor+tileHeight/2,z);m.rotation.y=a;
  m.name="Rivestimento bagno";scene.add(m);
 }
 wallTiles(-.20,-5.793,4.20,0);
 wallTiles(-2.293,-4.45,2.70,right);
 wallTiles(1.893,-4.45,2.70,-right);
 const innerLeft=-2.30,innerRight=1.90,doorL=size.bathDoorX-.60,doorR=size.bathDoorX+.60;
 wallTiles((innerLeft+doorL)/2,-3.107,doorL-innerLeft,Math.PI);
 wallTiles((doorR+innerRight)/2,-3.107,innerRight-doorR,Math.PI);
 const bathFloor=tilePanel(4.20,2.70,true);
 bathFloor.rotation.x=-Math.PI/2;bathFloor.position.set(-.20,floor+.003,-4.45);bathFloor.name="Pavimento bagno rosso nero";scene.add(bathFloor);
 // Continuous solid threshold is provided by master.js; no coplanar tile overlay.
 put(35,-2.28,-3.82,floor+1.66,right);
 document.documentElement.dataset.hellBathTiles="continuous-1.68";
 document.documentElement.dataset.hellBathFloor="red-black-0.25";
 document.documentElement.dataset.hellMakeupStool="1";
 document.documentElement.dataset.hellSinkBowls="closed";
 document.documentElement.dataset.hellDryer="side-wall";
 document.documentElement.dataset.hellBathSinks="3";
 document.documentElement.dataset.hellCostumeFinishes="latex-sequins";
 document.documentElement.dataset.hellDressingProps="3";
 stand(36,4.65,-5.51);stand(37,6.18,-5.51);
 templates.set(91,prop(91));put(92,6.80,-5.06,floor,-right);
 for(let j=0;j<4;j++)put(j%2?94:93,2.44,-3.69+j*.045,floor+j*.11,right,j===0);
 stand(147,5.65,-5.55,.18);
 document.documentElement.dataset.hellWarehouseFan="147";
 stand(38,2.36,-4.70,right);
 // Front bathroom wall, clear of the doorless WC and the main walking aisle.
 stand(39,1.00,-5.54,0);
 document.documentElement.dataset.hellCleaningCart="bathroom";
 stand(40,5.68,-3.46,Math.PI);put(41,5.72,-3.13,floor+1.6,Math.PI);
 put(87,5.36,-3.45,floor+.795,Math.PI);put(89,6.00,-3.46,floor+.795,Math.PI);
 stand(88,5.36,-4.22,0);stand(90,6.73,-3.48,Math.PI);
 put(42,3.04,-3.21,floor+1.42,Math.PI);
 const lane=size.ramp;
 put(43,lane,-2.49,.004);put(44,lane+2.05,.57,2.38);
 put(45,13.61,-.92,0,-right,true);put(46,13.59,-4.61,0,-right,true);
 put(47,13.66,-2.39,1.44,-right);
 for(const z of [-5.29,-3.18,-.93])put(48,lane,z,.006);
 const washCanvas=document.createElement("canvas");washCanvas.width=washCanvas.height=128;const wc=washCanvas.getContext("2d");
 wc.fillStyle="#a7a9a8";wc.fillRect(0,0,128,128);wc.fillStyle="#e9e9e4";wc.fillRect(2,2,124,124);wc.fillStyle="#f4f3ef";wc.fillRect(3,3,122,4);
 const washTex=new T.CanvasTexture(washCanvas);washTex.colorSpace=T.SRGBColorSpace;washTex.wrapS=washTex.wrapT=T.RepeatWrapping;washTex.repeat.set(size.gw/.40,size.gd/.40);
 const washFloor=new T.Mesh(new T.PlaneGeometry(size.gw,size.gd).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:washTex,roughness:.7,metalness:.03}));
 washFloor.position.set(lane,.002,size.garageFront-size.gd/2);washFloor.receiveShadow=true;washFloor.name="Lavaggio · piastrelle 40 cm";scene.add(washFloor);
 // White ceramic cladding on actual wash interior surfaces. Skip door openings.
 function washClad(x,z,w,a,h=3.35){
  const cv=document.createElement("canvas");cv.width=Math.max(128,Math.round(w*180));cv.height=Math.round(h*180);const c=cv.getContext("2d");
  const cols=Math.ceil(w/.30),rows=Math.ceil(h/.30),tw=cv.width/cols,th=cv.height/rows;
  c.fillStyle="#a7a6a2";c.fillRect(0,0,cv.width,cv.height);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){c.fillStyle=j===rows-5?(i%2?"#eac52b":"#c7292e"):((i+j)%3?"#f2f1e9":"#e7e8e3");c.fillRect(i*tw+1,j*th+1,tw-2,th-2);}
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,roughness:.43}));m.position.set(x,h/2,z);m.rotation.y=a;m.name="Lavaggio · ceramica bianca con fascia rosso/giallo";scene.add(m);
 }
 washClad(13.795,-2.5,5.98,-right);
 washClad(7.505,-5.50,.97,right);washClad(7.505,-1.50,3.98,right);
 for(const m of parts.filter(m=>/^(Portale|Montante|Architrave) lavaggio$/.test(m.name))){m.material=new T.MeshStandardMaterial({color:0xe9c029,metalness:.25,roughness:.53});m.userData.preserveFinish=true;}
 document.documentElement.dataset.hellWashTiles="white-band-3-drains";
 const washRoof=parts.find(m=>m.name==="Tetto rimessa");
 const washTop=new T.Box3().setFromObject(washRoof).max.y;
 put(49,lane,.29,washTop,0,false,true);
 document.documentElement.dataset.hellCarWashSign="vector-neon";
 const rollers=put(50,lane,-2.5,0);
 rollers.traverse(child=>{if(child.userData.rpm)moving.push(child)});
 for(const z of [size.pumpZ,laneZ(-1),laneZ(1)]){
  put(51,-2.86,z,.115,0,true);
 
 }
 function laneZ(s){return size.lane+2.6*s}
 // Mount on actual column faces, and on three walls.
 for(const col of parts.filter(m=>m.userData.hellIslandColumn)){
   const x=col.position.x,z=col.position.z;
   put(53,x,z+.352,1.00,0);
 }
 // The old bracket overlapped the Squirt fridge at x=2.75; use the wall to the right of the storeroom door.
 // Mount on the solid right shop wall above the front end of the service aisle, clear of the counter surfaces.
 put(53,7.158,.02,floor+1.12,-right);
 put(53,13.63,-1.55,.70,-right);
 put(53,6.95,-3.15,floor+.70,Math.PI);
 document.documentElement.dataset.hellMountedExtinguishers="7";
 // Front ice dispenser, against the facade left of the show board.
 put(56,-.56,2.40,floor,0,true);
 // Yellow oil drums in front of the dumpster, at the lower paved service yard.
 for(const [id,x,z,a] of [[75,-5.92,-8.52,.14],[76,-5.12,-8.49,-.30],[75,-4.32,-8.54,.46]])put(id,x,z,world.ground(x,z),a,true);
 const tipped=put(76,-6.95,-8.56,world.ground(-6.95,-8.56)+.289,0);
 tipped.rotation.set(0,.35,Math.PI/2);tipped.updateMatrixWorld(true);
 {const b=new T.Box3().setFromObject(tipped),center=b.getCenter(new T.Vector3()),extent=b.getSize(new T.Vector3());blocks.push({x:center.x,z:center.z,a:extent.x/2,b:extent.z/2,m:tipped});parts.push(tipped);}
 document.documentElement.dataset.hellOilDrums="4";
 put(57,-5.1,-7.26,world.ground(-5.1,-7.26),Math.PI,true);
 // Mount every camera to an actual scene member, with the plate flush against its face.
 const cameraMounts=[];
 function mountCamera(host,angle,offset,y){
  const outward=new T.Vector3(Math.sin(angle),0,Math.cos(angle));
  const pos=host.position.clone().addScaledVector(outward,offset);
  const camera=put(59,pos.x,pos.z,y,angle);
  camera.userData.mount=host.name;cameraMounts.push(camera);
 }
 const cornerPost=parts.find(m=>m.name==="Vetrata curva · montante");
 if(!cornerPost)throw Error("Missing camera mullion");
 mountCamera(cornerPost,cornerPost.rotation.y,.065/2,new T.Box3().setFromObject(cornerPost).max.y-.33);
 const frontPost=parts.filter(m=>m.name==="Stipite ingresso").sort((a,b)=>b.position.x-a.position.x)[0];
 if(!frontPost)throw Error("Missing camera entrance post");
 mountCamera(frontPost,0,frontPost.scale.z/2,new T.Box3().setFromObject(frontPost).max.y-.21);
 for(const col of parts.filter(m=>m.userData.hellIslandColumn)){
  const angle=Math.sign(col.position.x)*right;
  mountCamera(col,angle,col.scale.x/2,new T.Box3().setFromObject(col).max.y-.32);
 }
 if(cameraMounts.length!==6)throw Error("Incomplete camera mounting");
 document.documentElement.dataset.hellCamerasMounted=String(cameraMounts.length);
 document.documentElement.dataset.hellGuideProfile=templates.get(43).userData.guideProfile;
 document.documentElement.dataset.hellCarWashArtwork="reference-trace";
 // The old stock marking tile survives only as a reusable DAM asset.
 templates.set(60,prop(60));
 const parkPaint=new T.MeshBasicMaterial({color:0xe9e5d9,side:T.DoubleSide});
 let stripeCount=0;
 function paintBar(x,z,w,d){
   const g=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/1.5)),Math.max(1,Math.ceil(d/1.5))).rotateX(-Math.PI/2),p=g.attributes.position;
   for(let j=0;j<p.count;j++)p.setY(j,world.ground(x+p.getX(j),z+p.getZ(j))+.027);
   g.computeVertexNormals();const m=new T.Mesh(g,parkPaint);m.position.set(x,0,z);m.name="Parcheggio 54B · linea stallo";m.userData.hellPaint54b="stall";scene.add(m);stripeCount++;
 }
 // Two facing combs on the WEST, as drawn in the author's purple markup.
 // No stalls at the front median; no crossbars blocking the drive aisles.
 const west=[-5.3,-2.5,.3,3.1,6.7,9.5,12.3,15.1];
 for(const z of west)paintBar(-19.525,z,5.25,.10);
 paintBar(-22.15,(west[0]+west.at(-1))/2,.10,west.at(-1)-west[0]);
 const inner=[-5.3,-2,-.2,3.1];
 for(const z of inner)paintBar(-6.35,z,5.2,.10);
 paintBar(-3.75,-3.65,.10,3.3);
 paintBar(-3.75,1.45,.10,3.3);
 // Two accessible stalls share a 1.80 m transfer aisle, open at both ends.
 for(let j=0;j<8;j++){
   const x=-8.64+j*.65;
   const g=new T.PlaneGeometry(1.71,.105).rotateX(-Math.PI/2);
   const m=new T.Mesh(g,parkPaint);m.rotation.y=Math.atan2(1.64,.48);
   m.position.set(x,.03,-1.1);m.name="Fascia di trasferimento";m.userData.hellPaint54b="access";scene.add(m);
 }
 const symbol=document.createElement("canvas");symbol.width=symbol.height=256;
 const ctx=symbol.getContext("2d");ctx.fillStyle="#23528b";ctx.fillRect(0,0,256,256);
 pictogram(ctx,"access",128,128,149,"#fff");
 const map=new T.CanvasTexture(symbol);map.colorSpace=T.SRGBColorSpace;
 const marking=new T.MeshBasicMaterial({map});
 for(const z of [-3.65,1.45]){
   const m=new T.Mesh(new T.PlaneGeometry(1.45,1.45).rotateX(-Math.PI/2),marking);
   m.position.set(-6.37,.029,z);m.rotation.y=-right;m.name="Stallo accessibile";m.userData.hellPaint54b="symbol";scene.add(m);
 }
 // Rear lower apron: one perpendicular row at the foot of the west return,
 // leaving the actual inclined surface and the ramp mouths completely unpainted.
 for(let j=0;j<=4;j++)paintBar(-21+j*2.7,-17.1,.10,4.8);
 paintBar(-15.6,-19.5,10.8,.10);
 document.documentElement.dataset.hellParking="54f-access";
 document.documentElement.dataset.hellParkingStripes=String(stripeCount);
 const borderMat=new T.MeshStandardMaterial({color:0xd9cbb4,roughness:.95}),soilMat=new T.MeshStandardMaterial({color:0xb79a73,roughness:1});
 // Cast concrete planter just outside the wash sidewalk.
 {
   const key="HELL-PALMA-001";
   const {x,z,model,scale,angle}=globalThis.dam54?.instances?.[key]??{x:16.48,z:-4.85,model:108,scale:3.2,angle:0};
   const pot=new T.Mesh(new T.CylinderGeometry(1.02,.85,1.08,12),borderMat);
   pot.position.set(x,.54,z);pot.name="Vascone palma";pot.userData.instance=key;scene.add(pot);
   blocks.push({x,z,a:1.02,b:1.02,m:pot});
   const soil=new T.Mesh(new T.CylinderGeometry(.91,.91,.04,12),soilMat);
   soil.position.set(x,1.09,z);scene.add(soil);
   const palm=desertProp(model);palm.rotation.y=angle;palm.scale.setScalar(scale);palm.position.set(x,1.1,z);
   palm.name="Palma autolavaggio";scene.add(palm);
 }
 const near=size.traffic.roadZ-size.traffic.roadWidth/2,bedZ=(20.1+near)/2,bedD=near-20.1-.44;
 const beds=[[-21,5.4],[-7.1,6.5],[0,6.5],[7.1,6.5],[21,5.4]];
 for(const [index,[x,w]] of beds.entries()){
  const bed=new T.Mesh(new T.BoxGeometry(w,.15,bedD),borderMat);bed.position.set(x,.075,bedZ);bed.name="Aiuola desertica";scene.add(bed);parts.push(bed);bed.userData.kind="solid";blocks.push({x,z:bedZ,a:w/2,b:bedD/2,m:bed});
  const fill=new T.Mesh(new T.BoxGeometry(w-.23,.035,bedD-.23),soilMat);fill.position.set(x,.145,bedZ);scene.add(fill);
  const palette=[[102,103,105,107,84],[106,82,102,83,84],[102,107,106,82,84],[103,102,105,106,84],[108,104,102,83,84]][index];
  // Reserve view corridors and physical mast/tyre footprints before planting.
  const exclusions=[[-18.80,21.65],[-10.02,20.82],[-4.60,21.18],[-.9,21.15],[2.25,21.48],[8.1,bedZ],[10.25,21.48],[18.75,20.92],[-22.3,bedZ+.10]];
  const occupied=[];
  function plant(id,preferredX,preferredZ,angle,required=true){
   const radius=id===102?.73:[103,104,108].includes(id)?.42:[83,105,106,82].includes(id)?.31:.21;
   const points=[];for(let i=0;i<21;i++)for(const dz of [0,-.38,.38])points.push([x-w/2+.38+i*(w-.76)/20,bedZ+dz]);
   points.sort((a,b)=>Math.hypot(a[0]-preferredX,a[1]-preferredZ)-Math.hypot(b[0]-preferredX,b[1]-preferredZ));
   const p=points.find(([px,pz])=>px-radius>x-w/2+.08&&px+radius<x+w/2-.08&&exclusions.every(([sx,sz])=>Math.hypot(px-sx,pz-sz)>radius+.30)&&occupied.every(([ox,oz,rr])=>Math.hypot(px-ox,pz-oz)>radius+rr+.04));
   if(!p){if(!required)return;templates.set(id,templates.get(id)||prop(id));return;}
   const plantMesh=put(id,p[0],p[1],.165,angle);
   const {x:px,z:pz}=plantMesh.position;
   if(px-radius<=x-w/2+.08||px+radius>=x+w/2-.08||Math.abs(pz-bedZ)>.39||
      exclusions.some(([sx,sz])=>Math.hypot(px-sx,pz-sz)<=radius+.30)||
      occupied.some(([ox,oz,rr])=>Math.hypot(px-ox,pz-oz)<=radius+rr+.04))throw Error("Invalid planting position "+id);
   occupied.push([px,pz,radius]);
  }
  // Tires first so each planter remains visible and the count stays stable.
  const order=[102,...palette.filter(id=>id!==102)];
  for(let j=0;j<order.length;j++)plant(order[j],x+(j-2)*(w-.75)/5,bedZ+(j%2?.28:-.24),(j+index)*1.27);
  for(let j=0;j<5;j++)plant(84,x+(j-2)*w*.16,bedZ+.38*(j%2?-1:1),index*.9+j,false);
  plant(107,x-w*.28,bedZ-.40,index,false);plant(82,x+w*.30,bedZ-.40,index*.7,false);plant(106,x-w*.08,bedZ+.38,index+1.6,false);
 }
 templates.set(81,prop(81));
 document.documentElement.dataset.hellTirePlanters="5";
 document.documentElement.dataset.hellGardenBeds=String(beds.length);
 for(const [id,x,z,a] of [[93,-4.42,-2.86,-1.25],[94,-4.48,-4.96,-1.94],[93,-4.65,-3.93,-.7],[94,-5.45,-2.65,2.4],[93,16.3,-1.4,.62]])put(id,x,z,world.ground(x,z),a,true);
 const fallen=put(94,-22.3,bedZ+.10,.165,0);fallen.rotation.set(.12,-.40,Math.PI/2);fallen.position.y=.48;

 // Roadside posts sit in planting strips, on curbs or outside the paved travel lanes.
 const posted=[];
 function addPost(id,x,z,a,base=world.ground(x,z)){
   const m=put(id,x,z,base,a);m.userData.roadPost=true;
   x=m.position.x;z=m.position.z;
   blocks.push({x,z,a:.085,b:.085,m});parts.push(m);posted.push({id,x,z});return m;
 }
 for(const [id,x,z,a,base] of [
   [95,18.75,20.92,0,.165],
   [98,-18.80,21.65,Math.PI,.165],[96,-10.02,20.82,Math.PI,.165],
   [99,2.95,11.0,right,.12]
 ])addPost(id,x,z,a,base);
 // Removed instances are retained as catalogue assets, not as hidden scene duplicates.
 for(const id of [97,101,110,128,129,130,146])templates.set(id,prop(id));
 document.documentElement.dataset.hellStorageDress='stocked-vintage';
 // Patch 50–51: independent props preserve original approved asset IDs.
 function dress(m,x,y,z,a=0,solid=false,ceiling=false,id){
  if(id)[x,z,a]=place(id,x,z,a);
  if(id){if(!templates.has(id))templates.set(id,m.clone());m.userData.id=id;}
  m.position.set(x,y,z);m.rotation.y=a;m.userData.kind="trim";scene.add(m);
  if(ceiling)roofs.push(m);
  if(solid){const b=new T.Box3().setFromObject(m),p=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());blocks.push({x:p.x,z:p.z,a:s.x/2,b:s.z/2,m});parts.push(m);}
  return m;
 }
 const washOpening=size.gw-.6;
 dress(openAccordion(washOpening,3.08,true),lane,0,size.garageFront-.10,0,false,false,111);
 dress(openAccordion(washOpening,3.08,true),lane,0,-5.4,Math.PI,false,false,111);
 dress(openAccordion(1.5,2.44),7.4,floor,-4.25,right,false,false,111);
 document.documentElement.dataset.hellOpenAccordion="3";
 for(const x of [3.15,6.35])dress(cagePendant(),x,floor+3.355,-4.65,0,false,true,112);
 document.documentElement.dataset.hellWarehousePendants="2";
 for(const [id,x,z,label,w,h,tone,card] of [[113,-1.6,-6.27,"ROUTE 69",.50,.66,"#444c48",false],[114,-.92,-6.31,"MOTOR OIL",.58,.78,"#8d3529",false],[115,-.20,-6.30,"AUTO PARTS",.65,.53,"#3d6263",false],[116,.48,-6.35,"LUBE CHANGE",.55,.69,"#98733d",false],[117,-.75,-6.53,"SQUIRT",.52,.83,"#97362e",true]]){
  const m=dress(metalAdvert(label,w,h,tone,card),x,world.ground(x,z),z,0,false,false,id);m.rotation.x=.22;m.rotation.y=.08;
 }
 dress(fuelPriceBoard(),8.1,.165,bedZ,Math.PI/2,true,false,118);
 document.documentElement.dataset.hellPriceBoard="median-road-facing";
 for(const [i,[x,z]] of [[-17.5,7.1],[-21.5,13.2],[15.4,4.7],[-5.3,-4.8],[20.6,15.2],[.35,18.9],[-16.4,6.1],[-12.6,13.7],[12.2,6.3],[6.8,17.5],[1.3,15.2],[-7.6,17.9]].entries())dress(paperScrap(false,i),x,world.ground(x,z)+.006,z,i*1.72,false,false,119);
 for(const [i,[x,z]] of [[-1.35,-4.36],[.35,-5.11],[.90,-4.28],[-.55,-4.95],[1.35,-5.2],[1.18,-3.96]].entries())dress(paperScrap(true,i),x,floor+.009,z,i*1.36,false,false,120);
 for(const [i,[x,z]] of [[-18.2,6.8],[14.9,4.9],[-6.2,-5.7],[21.5,bedZ+.43],[-17.2,8.2],[12.4,5.4],[6.6,18.1]].entries())dress(crushedSquirt(i%2===1),x,i===3?.17:world.ground(x,z)+.009,z,i*1.21,false,false,i%2===1?122:121);
 dress(paperScrap(false,1),-20.1,.17,bedZ-.40,.66,false,false,119);
 dress(crushedSquirt(true),1.22,floor+.009,-5.25,.78,false,false,122);
 dress(paperScrap(false,0),-7.3,.17,bedZ+.35,1.2,false,false,119);
 serviceYard(scene,world);
 for(const [i,[x,z]] of [[-2.1,-10.28],[5.23,-10.13],[-4.17,-7.97],[15.46,-3.88],[-20.74,2.7],[.58,-9.14]].entries())dress(paperScrap(false,i),x,world.ground(x,z)+.007,z,i*2.39,false,false,119);
 dress(crushedSquirt(false),-1.97,-.74,-9.95,.63,false,false,121);
 const shopRoof=parts.find(m=>m.name==="Tetto negozio");
 if(!shopRoof)throw Error("Missing roof for HELL satellite dish");
 const roofY=new T.Box3().setFromObject(shopRoof).max.y;dress(satelliteDish(),5.9,roofY,.35,-.65,false,true,123);
 document.documentElement.dataset.hellDish="roof-front-visible";
 const roofBox=new T.Box3().setFromObject(shopRoof),cornerOffset=.68*(1-Math.SQRT1_2);
 dress(facadeFlag(),roofBox.max.x-cornerOffset+.024,roofY-.16,roofBox.max.z-cornerOffset+.024,Math.PI/4,false,true,124);
 // Door labels follow the actual sliding door leaves.
 const signPlacements=[];
 function mount(id,x,y,z,a,host){
  [x,z,a]=post("wall"+id,x,z,a);
  const m=put(id,x,z,y,a);m.userData.mount=host?.name||"surface";signPlacements.push(m);
  if(host){host.updateMatrixWorld(true);m.updateMatrixWorld(true);host.attach(m);}
  return m;
 }
 function leaf(name){const host=parts.find(m=>m.name===name&&m.scale.y>2.3&&m.scale.y<2.5);if(!host)throw Error("Missing sign door "+name);return host;}
 for(const [id,name] of [[133,"Porta bagno"],[134,"Porta magazzino"],[139,"Scarico"]]){
  const h=leaf(name),side=name==="Scarico"?-1:1;
  mount(id,h.position.x,floor+1.65,h.position.z+side*(h.scale.z/2+.019),side===1?0:Math.PI,h);
 }
 mount(139,-.78+.029,floor+1.38,-5.18,right,parts.find(m=>m.name==="Porta camerino occupato"));
 mount(138,3.0,floor+2.66,-5.781,0);
 for(const col of parts.filter(m=>m.userData.hellIslandColumn)){
   const x=col.position.x,z=col.position.z,dy=col.scale.z/2+.014;
   mount(125,x,1.94,z+dy,0,col);mount(126,x,1.94,z-dy,Math.PI,col);
   // Four redundant column extinguisher signs removed by the author; extinguishers themselves stay.
 }
 // Actual electrical cabinets: rear cabinet, exterior wash-side cabinet and control console.
 mount(136,-.8,1.91,-6.264,Math.PI);mount(135,-.8,1.50,-6.264,Math.PI);
 mount(135,14.243,1.91,-2,right);
 mount(135,13.457,.61,-.92,-right);
 // Front face of the actual lintel, not embedded in its thickness.
 mount(127,10.75,3.25,.515,0).scale.setScalar(.78);
 mount(145,13.785,1.90,-2.45,-right);
 // Fire signs sit on the wall above the valve, not on the cylinder.
 mount(137,7.282,floor+2.06,.02,-right);
 mount(137,13.777,1.62,-1.55,-right);
 mount(137,6.95,floor+1.68,-3.115,Math.PI);
 mount(100,14.018,1.78,-.60,right);
 const speed=mount(109,18.75,.165+2.20,20.92+.045,0);
 speed.userData.mount="Palo ENTER";
 const wrong=mount(144,-10.02,.165+1.61,20.82+.045,0);
 wrong.userData.mount="Palo EXIT";
 function verge(id,x,z,a,base=.165,y=1.65){
  [x,z,a]=post(id,x,z,a);
  const m=put(id,x+Math.sin(a)*.045,z+Math.cos(a)*.045,base+y,a);m.userData.roadPost=true;
  const metal=new T.MeshStandardMaterial({color:0x858b8a,metalness:.40,roughness:.72});
  const pole=new T.Mesh(new T.BoxGeometry(.058,y,.058),metal);pole.position.set(x,base+y/2,z);pole.name="Palo · "+signSpecs[id].head;scene.add(pole);
  blocks.push({x,z,a:.06,b:.06,m:pole});parts.push(pole);posted.push({id,x,z});return m;
 }
 mount(131,-18.80,.165+1.66,21.65+.062,0);
 verge(132,10.25,21.48,0);
 verge(140,-.9,21.15,right);
 verge(141,-4.60,21.18,right,.165,1.94);
 verge(142,2.25,21.48,right,.165,2.15);
 for(const z of [-3.65,1.45])verge(143,-3.84,z,-right,0,1.48);
 for(const p of posted){if(p.z>=20.1&&p.z<=22.3&&[size.traffic.entryX,size.traffic.exitX].some(x=>Math.abs(p.x-x)<size.traffic.drivewayWidth/2-.06))throw Error("Road sign in driveway "+p.id);if(p.z>22.3&&p.z<29.7)throw Error("Road sign on carriageway "+p.id);}
 const doorSigns=signPlacements.filter(m=>[133,134,139].includes(m.userData.id));
 if(doorSigns.length!==4||doorSigns.some(m=>m.parent===scene||m.parent.name!==m.userData.mount))throw Error("Door plaque missing its door host");
 const actualTires=scene.children.filter(m=>m.userData.id===102).length;
 if(actualTires!==5)throw Error("Missing truck tyre planter: "+actualTires);
 document.documentElement.dataset.hellDoorPlaques=doorSigns.length+"-mounted";
 document.documentElement.dataset.hellSafetySigns=String(new Set(signPlacements.map(m=>m.userData.id).filter(id=>id>=125&&id<=146)).size);
 document.documentElement.dataset.hellVerticalSigns=String(posted.length+3);
 document.documentElement.dataset.hellServiceDress="54";
 // Reuse the same red PUSH bin, facing the customer aisle and the wash approach.
 put(51,1.40,1.60,floor,Math.PI,true);
 put(51,14.55,.45,world.ground(14.55,.45),0,true);
 const bins=blocks.filter(b=>b.m.userData.id===51);
 if(bins.length!==5)throw Error("HELL bin placement incomplete");
 document.documentElement.dataset.hellBins=String(bins.length);
 for(const {id,x,z,angle} of layout54.objects){
  const m=put(id,x,z,world.ground(x,z),angle,true);
  m.userData.pilotInstance=true;
 }
 for(const [name,geometries] of batches){
  if(!geometries.length)continue;
  const mesh=new T.Mesh(mergeGeometries(geometries),paint);
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
 }
 // Ensure the shifted doorway clears the stall facade; keep the approach and stool area accessible.
 if(size.bathDoorX-.60<-.78+.32)throw Error("HELL bathroom entrance overlaps stall");
 if(![[-.15,-3.48],[.20,-3.48],[.20,-3.70],[-.35,-3.82],[.25,-4.55]].every(([x,z])=>world.free(x,z,floor)))
  throw Error("HELL bathroom circulation obstructed");
 document.documentElement.dataset.hellBathCirculation="clear";
 // The public WC has a walkable opening and a clear point in front of the bowl.
 if(![-.35,-.50,-.65,-.80,-.95,-1.08].every(x=>world.free(x,-3.82,floor)))
  throw Error("HELL public WC approach obstructed");
 document.documentElement.dataset.hellPublicWcAccess="clear";
 // Validate continuous walking loops around the gondolas, including both ends.
 function lineClear(x0,z0,x1,z1){
  const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.05);
  for(let i=0;i<=n;i++){
   const t=i/Math.max(1,n);
   if(!world.free(x0+(x1-x0)*t,z0+(z1-z0)*t,floor))return false;
  }
  return true;
 }
 const lanes=[1.68,2.94,4.20],rear=-1.29,front=.99;
 if(!lanes.every(x=>lineClear(x,rear,x,front))||
    !lineClear(lanes[0],rear,lanes[2],rear)||
    !lineClear(lanes[0],front,lanes[2],front))
  throw Error("HELL gondola circulation obstructed");
 // Verify a connected path to the bathroom-side nightclub approach on a 10 cm grid.
 const start=[29,41],goal=[Math.round((clubX+2.32*Math.cos(opening))*10),Math.round((clubZ+2.32*Math.sin(opening)+3)*10)],queue=[start],seen=new Set([start.join(",")]);
 let connected=false;
 for(let i=0;i<queue.length;i++){
  const [ix,iz]=queue[i];
  if(Math.abs(ix-goal[0])<=1&&Math.abs(iz-goal[1])<=1){connected=true;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=ix+dx,nz=iz+dz,key=nx+","+nz;
   if(nx< -20||nx>45||nz<4||nz>45||seen.has(key))continue;
   seen.add(key);
   if(world.free(nx*.1,nz*.1-3,floor))queue.push([nx,nz]);
  }
 }
 if(!connected)throw Error("HELL nightclub approach disconnected");
 document.documentElement.dataset.hellCentreAisle="clear";
 document.documentElement.dataset.hellGondolaLoops="clear";
 document.documentElement.dataset.hellClubApproach="clear";
 if(templates.size!==Object.keys(approved).length||moving.length!==5)throw Error('Incomplete HELL furnishings: '+Object.keys(approved).filter(id=>!templates.has(Number(id))).join(','));
 document.documentElement.dataset.hellProps=String(templates.size);
 return dt=>{
  carousel.rotation.y+=dt*.32;
  templates.get(10).userData.animateNeon?.(true);
  for(const m of moving)m.rotation.y+=dt*m.userData.rpm*Math.PI/30;
 };
}
