import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";

// A single wrap for both faces. Keep the name clear at inventory scale.
function wrap(){
 const canvas=document.createElement("canvas");
 canvas.width=1024;canvas.height=512;
 const c=canvas.getContext("2d");
 c.fillStyle="#1ad3dc";c.fillRect(0,0,1024,512);
 const navy="#102249",pink="#ff275d",ice="#e5ffff";
 function polygon(color,points){
  c.fillStyle=color;c.beginPath();
  points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
 }
 function sparkle(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r);
  polygon(ice,[[0,-1.4],[.2,-.25],[1,0],[.2,.25],[0,1.4],[-.2,.25],[-1,0],[-.2,-.25]]);
  c.restore();
 }
 for(const x of [256,768]){
  c.save();c.translate(x,0);
  polygon("#079fc4",[[-256,406],[-164,360],[-189,305],[16,369],[225,266],[186,369],[256,406],[256,512],[-256,512]]);
  polygon(navy,[[-256,475],[-174,431],[-200,394],[-85,417],[81,393],[188,348],[153,416],[256,475],[256,512],[-256,512]]);
  polygon(ice,[[29,25],[-107,285],[-27,282],[-78,486],[121,205],[39,211],[112,25]]);
  polygon(pink,[[40,38],[-91,273],[-10,268],[-58,452],[103,219],[21,226],[94,38]]);
  for(const args of [[-144,144,24],[142,315,27],[106,352,10],[-108,103,10],[123,91,14]])sparkle(...args);
  c.save();c.translate(0,233);c.rotate(-.16);c.transform(1,0,-.17,1,0,0);
  c.font="1000 134px Arial, sans-serif";c.textAlign="center";c.textBaseline="middle";
  c.scale(338/c.measureText("SQUIRT").width,1.16);
  c.lineJoin="round";
  for(const [dy,width,color] of [[10,35,navy],[0,35,navy],[0,17,pink]]){
   c.lineWidth=width;c.strokeStyle=color;c.strokeText("SQUIRT",0,dy);
  }
  c.fillStyle="white";c.fillText("SQUIRT",0,0);c.restore();
  c.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

// 66 × 122 mm. The origin is at the base for shelf and counter placement.
export function squirtCan(){
 const can=new T.Group(),sides=12,angle=-Math.PI/2;
 const label=new T.CylinderGeometry(.033,.033,.1,sides,1,true,angle).toNonIndexed();
 label.computeVertexNormals();
 const body=new T.Mesh(label,new T.MeshStandardMaterial({map:wrap(),roughness:.48}));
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
 band(.109,.009,.033,.027,alloy);
 band(.118,.002,.027,.028,grey,false);
 band(.120,.002,.028,.028,bright);
 band(.120,.002,.026,.026,grey);
 piece(new T.RingGeometry(.026,.028,sides).rotateX(-Math.PI/2),0,.122,0,bright);
 piece(new T.CylinderGeometry(.009,.009,.0005,8).scale(1.2,1,.77),0,.1203,.011,grey);
 piece(new T.RingGeometry(.004,.008,8).rotateX(-Math.PI/2).scale(1,1,1.4),0,.121,-.007,bright);
 piece(new T.BoxGeometry(.011,.0007,.008),0,.121,.002,bright);
 piece(new T.CylinderGeometry(.002,.002,.001,8),0,.1213,.001,grey);
 can.add(new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.53,side:T.DoubleSide})));
 for(const m of can.children)m.castShadow=m.receiveShadow=true;
 return can;
}
