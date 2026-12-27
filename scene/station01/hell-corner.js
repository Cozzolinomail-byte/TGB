import * as T from "three";
// Shared datum: wall centerline radius, wall setback, roof overhang.
export const hellCornerRadius=1.25;
export const hellFloorCornerRadius=hellCornerRadius+.10;
export const hellRoofCornerRadius=hellFloorCornerRadius+.28;
// The shape lies in XY, with its negative Y mapping to the shop front (+Z).
export function cornerFloor(w,d,h){
 const a=w/2,b=d/2,r=hellFloorCornerRadius;
 const s=new T.Shape();
 s.moveTo(-a+r,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.lineTo(-a,-b+r);
 s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5,false);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:6}).rotateX(-Math.PI/2);
 // Preserve the checkerboard's existing metres-per-tile UV scale.
 const p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getZ(i)/d+.5);
 return g;
}
export function cornerPavement(h){
 const r=hellFloorCornerRadius,s=new T.Shape();
 s.moveTo(-r,-r);s.lineTo(0,-r);
 s.absarc(0,0,r,Math.PI*1.5,Math.PI,true);s.closePath();
 return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:6}).rotateX(-Math.PI/2);
}
export function cornerPlinth(radius,depth,height){
 const s=new T.Shape(),outer=radius+depth/2,inner=radius-depth/2;
 s.absarc(0,0,outer,Math.PI,Math.PI*1.5,false);
 s.absarc(0,0,inner,Math.PI*1.5,Math.PI,true);
 s.closePath();
 return new T.ExtrudeGeometry(s,{depth:height,bevelEnabled:false,curveSegments:6}).rotateX(-Math.PI/2);
}
