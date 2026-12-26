import {hellRed} from "./hell-palette.js";
import * as T from "three";
export function portal10(scene,world,{variant='10'}={}){
 const goalpost=variant==='2';
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.style.cssText="position:absolute;width:0;height:0;pointer-events:none";document.body.appendChild(svg);
 function sample(d,step=9){let p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.appendChild(p);let l=p.getTotalLength(),n=Math.ceil(l/step),a=[];for(let i=0;i<=n;i++){let q=p.getPointAtLength(i*l/n);a.push([q.x,q.y])}p.remove();return a}
function outline(d){let tok=d.match(/[MLHVCQZ]|-?(?:\d+(?:\.\d*)?|\.\d+)/g),i=0,x=0,y=0,v=[];const num=()=>+tok[i++],put=(a,b)=>{x=a;y=b;v.push([x,y])};while(i<tok.length){let k=tok[i++];if(k==='M'||k==='L')put(num(),num());else if(k==='H')put(num(),y);else if(k==='V')put(x,num());else if(k==='C'){let a=x,b=y,c=num(),e=num(),f=num(),g=num(),h=num(),j=num();for(let n=1;n<=12;n++){let t=n/12,u=1-t;put(u*u*u*a+3*u*u*t*c+3*u*t*t*f+t*t*t*h,u*u*u*b+3*u*u*t*e+3*u*t*t*g+t*t*t*j)}}else if(k==='Q'){let a=x,b=y,c=num(),e=num(),f=num(),g=num();for(let n=1;n<=10;n++){let t=n/10,u=1-t;put(u*u*a+2*u*t*c+t*t*f,u*u*b+2*u*t*e+t*t*g)}}else if(k==='Z')break}return v}
const glyphs=[['M66 103 H94 V154 H143 V103 H171 V232 H143 V180 H94 V232 H66Z',-255,66],['M190 103 H280 V128 H218 V153 H270 V178 H218 V207 H280 V232 H190Z',-141,190],['M299 232 V94 C241 88 237 58 256 33 L243 35 L268 0 Q290 30 273 55 Q262 75 299 78 L305 32 L290 34 L313 0 L336 34 L321 32 L327 78 Q364 75 353 55 Q336 30 358 0 L383 35 L370 33 C389 58 385 88 327 94 V205 H355 V232Z',0,313],['M408 103 H436 V205 H498 V232 H408Z',51,408],['M0 123 L20 103 H105 V129 H30 V153 H85 L105 173 V212 L85 232 H0 V206 H75 V180 H20 L0 160Z',161,0],['M0 109 H13 V139 H0Z',144,0]].map(([d,o,x])=>[outline(d),o,x]);
const core=[
'M385 565 C350 531 315 552 301 610 C284 665 292 730 266 805 L239 922 Q229 968 209 978 Q177 979 142 1011 Q132 1022 149 1019 L209 1005 Q228 1001 217 1017 L211 1030 L253 1006 Q270 996 269 967 L328 812 L383 649',
'M358 740 C388 773 409 814 413 863 C414 918 420 955 447 984 Q469 1009 499 1016',
'M333 543 Q370 520 360 479 Q350 459 369 447 Q387 436 386 414 Q386 390 406 381 Q419 379 430 405 Q434 426 448 434 L458 442 L449 452 L457 463 L451 473 L459 485 Q465 506 444 510 Q415 514 418 542 C418 581 471 612 508 638 Q536 656 519 690 Q509 710 496 722 C505 744 495 772 507 796 L526 825',
'M440 711 Q463 732 489 725',
'M499 881 C552 816 625 741 683 704 Q727 674 751 722 C794 789 832 876 872 932 L933 1021 L954 1033 Q963 1042 944 1044 L920 1044 Q906 1043 893 1028 Q877 1015 859 1021 Q838 1024 840 988 C838 941 775 906 739 854 Q720 826 711 790 C680 851 657 917 608 967 Q557 1020 507 1017'];
const hair='M427 385 C443 355 409 327 375 343 Q362 347 348 343 C292 335 263 376 261 422 Q261 490 240 515 Q225 533 210 534 Q214 547 236 548 C207 580 214 601 222 624 Q228 646 195 649 Q210 669 238 659 Q260 662 232 707 Q267 712 282 675';
const legs=['M676 661 Q707 644 726 650 C790 663 890 664 918 650 Q931 642 952 643 Q984 640 998 622 Q1011 611 1012 632 Q1013 651 989 664 Q967 677 960 697 Q950 719 933 708 Q921 692 905 700 C863 712 822 741 784 737','M553 771 C565 704 552 635 587 592 Q611 570 629 519 L664 435 Q676 410 677 379 Q679 355 696 322 L696 293 Q699 278 713 291 Q735 309 728 348 Q727 368 742 393 Q754 416 733 421 Q707 428 704 470 C700 528 690 565 667 596 Q642 626 651 678'];
const mesh=[],steel=['#435158','#657379','#526168','#7c8688'];function face(v,col,kind='',shade=1){mesh.push({v,col,kind,shade})}function beam(u,v,r,cols=steel){let d=v.map((x,i)=>x-u[i]),l=Math.hypot(...d)||1;d=d.map(x=>x/l);const k=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[d[1]*k[2]-d[2]*k[1],d[2]*k[0]-d[0]*k[2],d[0]*k[1]-d[1]*k[0]],n=Math.hypot(...e);e=e.map(x=>x/n*r);let f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];let p=[u,v].map(q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>q.map((x,k)=>x+i*e[k]+j*f[k])));for(let i=0;i<4;i++){let j=(i+1)%4;face([p[0][i],p[0][j],p[1][j],p[1][i]],cols[i%cols.length])}face(p[0],cols[0]);face(p[1],cols[0])}
function inset(poly,r){let n=poly.length,area=poly.reduce((s,p,i)=>{let q=poly[(i+1)%n];return s+p[0]*q[1]-p[1]*q[0]},0),sign=area>=0?1:-1;function norm(a,b){let x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l*sign,x/l*sign]}return poly.map((p,i)=>{let a=norm(poly[(i+n-1)%n],p),b=norm(p,poly[(i+1)%n]),den=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+r*(a[0]+b[0])/den,p[1]+r*(a[1]+b[1])/den]})}
function channel(g,side,rim){let[poly,offset,origin]=g,pts=poly.map(([x,y])=>[side*(x-origin+offset)*.0105,3.98+(232-y)*.010]);let back=pts.map(([x,y])=>[x,y,.035*side]),front=pts.map(([x,y])=>[x,y,.31*side]);face(back,'#657379');for(let i=0;i<pts.length;i++){let j=(i+1)%pts.length,q=Math.atan2(pts[j][1]-pts[i][1],pts[j][0]-pts[i][0]);face([back[i],back[j],front[j],front[i]],Math.cos(q)>.4?'#ffe05a':Math.cos(q)<-.4?'#b68b00':'#eec100')}face(front,'#ffda27');face(inset(pts,rim).map(([x,y])=>[x,y,.312*side]),hellRed,'red')}
const half=2.76,low=.16,top=3.98,chord=3.40,inner=1.13,dep=.48;
if(!goalpost){
for(const z of [-dep,dep]){for(const side of [-1,1]){const x=side*half;beam([x,0,z],[x,low,z],.26,['#a6a396','#8f9189','#bdb9ac']);beam([x,low,z],[x,top,z],.062);const diag=y=>side*(half-(half-inner)*(y-low)/(top-low));beam([x,low,z],[side*inner,top,z],.052);let lv=[1.05,2.18,chord];for(let i=0;i<2;i++){let a=lv[i],b=lv[i+1];beam([x,a,z],[diag(b),b,z],.024);beam([diag(a),a,z],[x,b,z],.024);beam([x,a,z],[diag(a),a,z],.028)}}beam([-half,top,z],[half,top,z],.052);beam([-half,chord,z],[half,chord,z],.043);for(let j=0;j<3;j++){let x=-half+2*half*j/3,y=-half+2*half*(j+1)/3;beam([x,chord,z],[y,top,z],.026);beam([x,top,z],[y,chord,z],.026);beam([y,chord,z],[y,top,z],.030)}}
for(const x of [-half,-half/3,half/3,half]){beam([x,top,-dep],[x,top,dep],.043);beam([x,chord,-dep],[x,chord,dep],.035)}for(const x of [-half,half]){beam([x,chord,-dep],[x,top,dep],.026);beam([x,top,-dep],[x,chord,dep],.026)}}
if(goalpost){
 // One faceted steel mast, horizontal T crossarm and small upper sign rails.
 beam([0,0,0],[0,.16,0],.46,['#a6a396','#8f9189','#bdb9ac']);
 beam([0,.16,0],[0,3.98,0],.18);
 beam([-half,3.98,0],[half,3.98,0],.115);
 for(const side of [-1,1])beam([side*1.04,3.98,0],[side*1.04,4.18,0],.065);
}
beam([-half,4.14,0],[half,4.14,0],.035);beam([-half,5.08,0],[half,5.08,0],.033);for(const x of [-2.38,-1.34,0,1.34,2.38])beam([x,3.98,0],[x,5.08,0],.029);beam([0,5.08,0],[0,6.20,0],.025);for(const side of [-1,1])glyphs.forEach((g,i)=>channel(g,side,i===5?.012:.025));
function tube(path,kind,r=.018){let pts=sample(path).map(([x,y])=>[(500-x)*.00345,6.30+(1017-y)*.00285,0]),rings=pts.map((p,i)=>{let a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return Array.from({length:6},(_,j)=>{let t=j*Math.PI/3;return[p[0]-dy/l*r*Math.cos(t),p[1]+dx/l*r*Math.cos(t),p[2]+r*Math.sin(t)]})});for(let i=0;i<rings.length-1;i++)for(let j=0;j<6;j++){let k=(j+1)%6;face([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],'#ffdb3c',kind,[.90,1,.85,.90,1,.85][j])}face(rings[0],'#ffdb3c',kind);face(rings.at(-1),'#ffdb3c',kind)}core.forEach(v=>tube(v,'body'));tube(hair,'hair');legs.forEach((v,i)=>tube(v,'leg'+i));beam([0,6.27,-.065],[0,6.27,.065],.018);

 svg.remove();
 const entry=world.size.entrance;
 const group=new T.Group();group.name=goalpost?"HELL’S · Goalpost Sign v2":"HELL’S · Portal Sign v10";group.position.set(entry.x,0,entry.z);group.rotation.y=entry.yaw;scene.add(group);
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
 const animated=[];
 for(const batch of batches.values()){
   if(!batch.points.length)continue;
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(batch.points,3));geo.computeVertexNormals();
   const mat=new T.MeshBasicMaterial({color:batch.col,side:T.DoubleSide});
   if(batch.kind==="red") Object.assign(mat,{polygonOffset:true,polygonOffsetUnits:-3});
   const obj=new T.Mesh(geo,mat);obj.name=(goalpost?"Goalpost v2 · ":"Portale v10 · ")+(batch.kind||"struttura");group.add(obj);
   if(batch.kind) animated.push({mat,...batch});
 }
 for(const side of (goalpost?[0]:[-1,1])){
  const width=goalpost?.92:1.48,depth=goalpost?.92:.62;
  const m=new T.Mesh(new T.BoxGeometry(width,3.98,depth),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
  m.position.set(entry.x,1.99,entry.z-side*2.76);m.name=goalpost?"Goalpost HELL · palo":"Portale HELL · pilastro";m.userData.kind="solid";scene.add(m);world.parts.push(m);
  world.blocks.push({x:m.position.x,z:m.position.z,a:width/2,b:depth/2,m});
 }
 document.documentElement.dataset.hellPortal=variant;
 document.documentElement.dataset.hellSignPosts=goalpost?"1":"2";
 document.documentElement.dataset.hellEntrance=[entry.x,entry.z,entry.yaw].join(",");
 return (on,seconds=performance.now()/1000)=>{
  group.visible=on;
  const phase=Math.floor(seconds/.85)%4;
  for(const {mat,kind,shade} of animated){
   let c=kind==="red"?hellRed:kind==="hair"?(shade===1?"#ff8065":"#ff3828"):kind==="body"?(shade===1?"#fff3ac":"#ffdb3c"):((kind==="leg0"&&phase===1)||(kind==="leg1"&&phase===2))?(shade===1?"#fff3ac":"#ffdb3c"):"#655b46";
   mat.color.set(c);
  }
 };
}
