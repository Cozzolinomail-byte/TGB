import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

// Dimensions in metres. Model the cashier side towards +Z, then turn the
// complete assembly towards the staff aisle, including both display faces.
export function register(group,add){
 const shell=0xdadddc, drawer=0xc4c8c6, edge=0x8b9291, ink=0x333b40;
 const tilt=.17, axis=new T.Vector3(1,0,0);
 function body(x,y,z,w,h,d,c,r=.006,a=0){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  add(g.rotateX(a).translate(x,y,z).rotateY(Math.PI),0,0,0,c);
 }
 function print(w,h,pos,angle,draw,reverse=false){
  const canvas=document.createElement("canvas");
  canvas.width=1024;canvas.height=Math.round(1024*h/w);
  const ctx=canvas.getContext("2d");
  ctx.textBaseline="middle";ctx.textAlign="center";draw(ctx);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const geometry=new T.PlaneGeometry(w,h).rotateX(angle);
  if(reverse)geometry.rotateY(Math.PI);
  geometry.translate(...pos).rotateY(Math.PI);
  group.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map,alphaTest:.25,polygonOffset:true,polygonOffsetUnits:-2})));
 }
 // Drawer, shadow gap, recessed pull and keyhole.
 body(0,.01,0,.393,.02,.317,ink);
 body(0,.064,0,.43,.102,.35,shell,.014);
 body(0,.062,.174,.404,.079,.009,ink,.004);
 body(0,.062,.18,.397,.073,.011,drawer,.005);
 body(0,.07,.186,.166,.019,.004,ink,.002);
 body(0,.082,.19,.177,.009,.017,shell,.004);
 add(new T.CylinderGeometry(.01,.01,.006,12).rotateX(Math.PI/2),-.153,.061,-.187,edge);
 body(.153,.061,.191,.003,.012,.002,ink,0);
 body(0,.116,0,.395,.009,.31,edge,.004);
 body(0,.145,-.005,.401,.061,.313,shell,.016);
 // Inclined keyboard, with a separate number pad and double-width total.
 const deck=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(axis,tilt).add(new T.Vector3(0,.191,.064)).toArray();
 body(...deck(0,-.024,0),.398,.057,.228,shell,.012,tilt);
 body(...deck(0,.006,0),.365,.012,.188,ink,.006,tilt);
 const rows=[
  ['FEED','VOID','REF','7','8','9','C','×'],
  ['D1','D2','D3','4','5','6','%','−'],
  ['D4','D5','D6','1','2','3','SUB','+'],
  ['PLU','TAX','CARD','0','00','.','TOTAL']
 ];
 print(.36,.18,deck(0,.0265,0),tilt-Math.PI/2,ctx=>{
  rows.forEach((row,j)=>row.forEach((text,i)=>{
   const total=text==='TOTAL',num=i>=3&&i<6;
   const x=(i-3.5)*.044+(total?.022:0),z=(j-1.5)*.043;
   const color=total?0xb53132:num?0xf0f0ea:text==='C'?0xf0bc43:i<3?0x9caeae:0x647477;
   body(...deck(x,.018,z),total?.083:.039,.016,.037,color,.003,tilt);
   ctx.fillStyle=total||(!num&&i>=6&&text!=='C')?'white':'#20292b';
   ctx.font='bold '+(num?48:30)+'px sans-serif';
   ctx.fillText(text,(x+.18)*1024/.36,(z+.09)*1024/.36);
  }));
 });
 // Integrated receipt printer and angled operator display.
 body(0,.215,-.097,.398,.147,.128,shell,.018);
 body(-.1,.29,-.097,.151,.012,.09,drawer,.005);
 body(-.1,.296,-.09,.113,.005,.014,ink,.002);
 body(-.1,.318,-.099,.098,.053,.002,0xfffcf1,0,-.34);
 for(let i=0;i<5;i++)body(-.1,.308+i*.006,-.094-i*.00212,.072-(i%3)*.011,.0015,.001,edge,0);
 body(.077,.271,-.043,.183,.061,.046,ink,.008,-.36);
 print(.165,.042,[.077,.280,-.020],-.36,ctx=>{
  ctx.fillStyle='#132a29';ctx.fillRect(0,0,1024,262);
  ctx.fillStyle='#a5ffcf';ctx.font='bold 131px monospace';ctx.fillText('TOTAL  6.66',512,133);
 });
 for(let i=0;i<7;i++)body(-.132+i*.019,.221,-.162,.008,.042,.003,edge,.001);
 body(.095,.33,-.113,.036,.134,.034,edge);
 body(.095,.413,-.113,.197,.091,.044,shell,.012);
 body(.095,.413,-.135,.18,.075,.009,ink,.004);
 print(.163,.053,[.095,.413,-.141],0,ctx=>{
  ctx.fillStyle='#142623';ctx.fillRect(0,0,1024,336);
  ctx.fillStyle='#a5ffcf';ctx.font='bold 240px monospace';ctx.fillText('$ 6.66',512,175);
 },true);
}
