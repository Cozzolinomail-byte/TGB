import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";

function lettering(c,ink,cream){
 // Custom angular lettering, including the projecting tail of the Q.
 const word=new Path2D([
  "M58 0H15L0 16V52L34 79V96H1V121H43L58 106V67L24 42V25H58Z",
  "M66 31L80 18H107L120 31V105L114 111L126 126L110 138L96 121H79L66 108Z M86 41H100V98H86Z",
  "M128 18H149V98H163V18H184V107L170 121H142L128 107Z",
  "M192 18H213V121H192Z",
  "M221 18H264L278 32V67L263 80L282 121H258L242 82V121H221Z M242 40H257V59L242 66Z",
  "M284 18H342V40H324V121H302V40H284Z"
 ].join(" "));
  for(let i=14;i>=0;i-=2){
   c.fillStyle=i?ink:cream;c.fill(word,"evenodd");c.translate(-1,-2);
  }
}

export function coolerHeader(){
 const canvas=document.createElement("canvas");
 canvas.width=1024;canvas.height=320;
 const c=canvas.getContext("2d");
 c.fillStyle="#ce1015";c.fillRect(0,0,1024,320);
 c.fillStyle="#ffcb05";
 c.fill(new Path2D("M0 0H840L620 36L655 4L156 104L204 58L0 162Z M1024 320H165L410 270L366 311L900 198L862 242L1024 154Z"));
 c.transform(2.24,-.24,-.18,1.56,146,101);
 lettering(c,"#100c11","#fff0bf");
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.Mesh(new T.PlaneGeometry(.68,.216),new T.MeshBasicMaterial({map}));
}

// A single wrap for both faces. Keep the name clear at inventory scale.
function wrap(zero){
 const canvas=document.createElement("canvas");
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext("2d");
 const ink="#100c11",cream="#fff0bf",gold="#ffcb05",red="#d51016";
 const base=zero?"#1c1b22":red;
 c.fillStyle=base;c.fillRect(0,0,1024,512);
 function paint(color,d){
  c.fillStyle=color;c.fill(new Path2D(d),"evenodd");
 }
 c.textAlign="center";
 for(const x of [256,768]){
  c.save();c.translate(x,0);
  paint(zero?red:"#ff9400","M-125 169L-172 104L-136 111L-107 0H114L137 60L164 47L120 165L20 425L-83 470Z");
  paint(gold,"M-102 146L-133 67L-94 80L-75 0H78L99 51L118 41L105 157L87 439L-65 488Z");
  paint(ink,"M-12 188V119L-65 100V58H-80L-55 18L-29 58H-42V85L-12 94V42H-26L0 0L26 42H12V94L42 85V58H29L55 18L80 58H65V100L12 119V188Z");
  paint(zero?red:gold,"M-256 512V432L-221 466L-172 356L-180 434L-142 406L-127 320H127L148 456L195 351L185 443L217 413L256 512Z");
  paint(base,"M-256 512L-212 487L-189 450L-186 490L-131 512L-78 438L-86 483L-21 512L20 414L27 477L52 490L105 411L88 477L134 512L215 462L205 501L256 512Z");
  c.transform(1,-.16,-.075,1,0,0);
  paint(ink,"M-122 304H170L140 401H-89Z");
  paint(gold,"M-143 307H184L169 321H-125Z");
  paint(zero?"#36343b":"#c50c14","M-191 285L-166 146L-51 152L14 134L208 144L191 305L-163 308Z");
  c.save();c.translate(-151,158);
  lettering(c,ink,cream);
  c.restore();
  c.fillStyle=cream;c.font="900 35px sans-serif";
  c.fillText("ENERGY",25,356,193);
  c.fillStyle=zero?gold:cream;
  c.fillText(zero?"ZERO SUGAR":"DRINK",25,390,202);
  c.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

// 66 × 122 mm. The origin is at the base for shelf and counter placement.
export function squirtCan(zero=false){
 const can=new T.Group(),sides=12,angle=-Math.PI/2;
 const label=new T.CylinderGeometry(.033,.033,.1,sides,1,true,angle).toNonIndexed();
 label.computeVertexNormals();
 const body=new T.Mesh(label,new T.MeshStandardMaterial({map:wrap(zero),roughness:.48}));
 body.position.y=.059;can.add(body);
 const pieces=[];
 function piece(g,x,y,z,color){
  const geo=g.index?g.toNonIndexed():g;
  geo.translate(x,y,z);geo.computeVertexNormals();
  const data=new Float32Array(geo.attributes.position.count*3),rgb=new T.Color(color);
  for(let i=0;i<data.length;i+=3)rgb.toArray(data,i);
  geo.setAttribute("color",new T.BufferAttribute(data,3));pieces.push(geo);
 }
 const alloy=0xb9c7cd, bright=0xe7eeed, grey=0x758895;
 function band(y,h,base,top,color,open=true){
  piece(new T.CylinderGeometry(top,base,h,sides,1,open,angle),0,y+h/2,0,color);
 }
 band(0,.003,.028,.028,grey,false);
 band(.003,.006,.028,.033,alloy);
 band(.109,.009,.033,.027,zero?0x1c1b22:0xd51016);
 band(.118,.002,.027,.028,grey,false);
 band(.120,.002,.028,.028,bright);
 band(.120,.002,.026,.026,grey);
 piece(new T.RingGeometry(.026,.028,sides).rotateX(-Math.PI/2),0,.122,0,bright);
 piece(new T.CylinderGeometry(.009,.009,.0005,8).scale(1.2,1,.77),0,.1203,.011,grey);
 piece(new T.RingGeometry(.004,.008,8).rotateX(-Math.PI/2).scale(1,1,1.4),0,.121,-.007,0xe01219);
 piece(new T.BoxGeometry(.011,.0007,.008),0,.121,.002,0xe01219);
 piece(new T.CylinderGeometry(.002,.002,.001,8),0,.1213,.001,grey);
 can.add(new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.53,side:T.DoubleSide})));
 for(const m of can.children)m.castShadow=m.receiveShadow=true;
 return can;
}

// One print shared by both outward-facing side panels.
export function coolerSides(){
 const canvas=document.createElement("canvas");
 canvas.width=512;canvas.height=1792;
 const c=canvas.getContext("2d");
 function fill(color,path){c.fillStyle=color;c.fill(new Path2D(path))}
 c.fillStyle="#ce1015";c.fillRect(0,0,512,1792);
 const flames="M0 1792V986L66 1140L109 925L77 674L135 743L187 472L151 254L237 342L299 43L319 301L391 211L357 498L447 392L420 752L506 653L464 1002L512 922V1792Z";
 fill("#ff7900",flames);
 c.save();c.translate(26,144);c.scale(.88,.93);fill("#ffce05",flames);c.restore();
 fill("#140d12","M236 883V683L127 628V496H95L149 397L204 496H171V599L236 631V426H201L256 316L311 426H276V631L341 599V496H308L363 397L417 496H385V628L276 683V883Z");
 fill("#b20c12","M0 830L512 681V975L0 1117Z");
 c.save();c.transform(1.29,-.34,-.13,1.58,49,847);lettering(c,"#140d12","#fff0bf");c.restore();
 fill("#ce1015","M0 1792V1300L69 1431L133 1195L115 1513L180 1580L262 1321L230 1422L270 1211L344 1048L326 1363L390 1486L439 1257L512 1163V1792Z");
 fill("#ffca05","M50 1792L76 1638L125 1711L218 1514L188 1708L266 1792M322 1792L441 1455L420 1682L483 1627L466 1792Z");
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const panel=new T.Mesh(new T.PlaneGeometry(.536,1.87),new T.MeshStandardMaterial({map}));
 const sides=new T.Group();
 for(const sign of [-1,1]){
  const m=panel.clone();m.rotation.y=sign*Math.PI/2;m.position.set(sign*.291,1,0);sides.add(m);
 }
 return sides;
}

export function coolerTop(){
 const rotor=new T.Group();rotor.userData.rpm=4;
 const can=squirtCan(),tilt=new T.Group();
 can.scale.setScalar(3.2);can.position.y=-.061*3.2;
 tilt.add(can);tilt.rotation.z=-.42;tilt.position.y=.29;rotor.add(tilt);
 const dark=new T.MeshStandardMaterial({color:0x211920,flatShading:true});
 const shaft=new T.Mesh(new T.CylinderGeometry(.017,.017,.56,8),dark);
 shaft.position.y=.28;rotor.add(shaft);
 const fork=new T.Shape();
 fork.moveTo(-.017,.51);
 for(const [x,y] of [[-.119,.553],[-.119,.654],[-.14,.654],[-.102,.739],[-.064,.654],[-.085,.654],[-.085,.578],[-.017,.55],[-.017,.692],[-.041,.692],[0,.78],[.041,.692],[.017,.692],[.017,.55],[.085,.578],[.085,.654],[.064,.654],[.102,.739],[.14,.654],[.119,.654],[.119,.553],[.017,.51]])fork.lineTo(x,y);
 const head=new T.ExtrudeGeometry(fork,{depth:.027,bevelEnabled:false});
 head.translate(0,0,-.0135);rotor.add(new T.Mesh(head,dark));
 return rotor;
}
