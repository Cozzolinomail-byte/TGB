import * as T from "three";
import {SVGLoader} from "three/addons/loaders/SVGLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
export const carWashPaths={"red":["M130 450 Q108 422 115 384 Q124 352 157 336 Q189 319 194 275 Q198 250 219 242 Q239 235 260 263 L308 317 Q330 339 380 345 L416 337 Q430 337 443 345 Q450 350 439 354 L403 365 Q355 370 299 347 L252 314","M219 242 L232 218 Q249 232 261 219 Q273 207 270 194 L276 185 L269 176 Q270 153 261 143","M158 336 Q194 330 210 369 Q223 392 230 427 Q233 447 216 474 L182 537 Q168 568 177 594 L195 606 Q203 615 190 617 L158 617 Q150 615 146 600 L139 580 L136 615","M115 384 Q112 421 138 459 L168 502 Q178 515 167 534 Q141 574 139 580","M252 314 Q236 347 210 369","M185 537 Q179 570 177 594","M400 263 Q456 172 493 161 Q664 145 830 161 Q867 165 917 263","M368 268 Q657 215 946 268 Q975 280 995 316","M383 266 Q350 271 341 253 Q336 231 355 227 Q378 220 395 237","M924 237 Q945 220 967 227 Q986 231 981 253 Q973 271 946 266"],"gold":["M261 143 Q248 113 216 119 Q184 121 171 154 Q163 175 164 192 Q159 218 143 224 Q122 231 130 252 Q139 266 159 257 Q173 250 176 233","M255 146 Q240 130 220 136 Q195 140 187 162 Q180 187 183 204 Q180 238 160 246","M406 337 L465 331 L483 345 L429 363 L404 356"],"sexy":["M544 400 Q532 374 487 374 Q444 374 444 407 Q444 430 491 439 Q541 447 541 479 Q541 509 490 509 Q445 509 433 485 Q429 478 422 484 Q412 492 422 507 Q440 532 490 532 Q565 532 565 480 Q565 433 497 419 Q469 414 469 406 Q469 397 489 397 Q515 397 525 412 Q533 422 542 415 Q549 409 544 400 Z","M597 376 H693 Q704 376 704 388 Q704 400 693 400 H615 V441 H679 Q690 441 690 452 Q690 464 679 464 H615 V505 H693 Q704 505 704 517 Q704 529 693 529 H597 Q588 529 588 518 V387 Q588 376 597 376 Z","M726 388 Q718 375 734 375 Q741 375 747 385 L786 435 L825 385 Q832 375 841 377 Q855 382 846 396 L803 451 L851 513 Q861 529 844 530 Q837 530 830 520 L786 466 L744 520 Q736 531 726 528 Q712 524 722 509 L769 451 Z","M874 388 Q867 376 881 375 Q891 375 898 386 L939 440 L980 386 Q988 374 997 376 Q1010 380 1002 394 L952 461 V518 Q952 530 939 530 Q926 530 926 518 V461 Z"]};
const letters=[{"d":"M100 0 H20 L0 20 V109 L20 129 H100 V101 H28 V28 H100 Z","x":235},{"d":"M0 129 L35 0 H70 L105 129 H76 L69 100 H36 L29 129 Z M43 74 H62 L52 32 Z","x":331.2},{"d":"M0 0 H82 L105 22 V59 L82 79 L110 129 H77 L48 82 H28 V129 H0 Z M28 26 V56 H77 V26 Z","x":427.4},{"d":"M0 0 H29 L48 88 L68 22 H94 L114 88 L133 0 H162 L132 129 H99 L81 70 L63 129 H30 Z","x":557.8},{"d":"M0 129 L35 0 H70 L105 129 H76 L69 100 H36 L29 129 Z M43 74 H62 L52 32 Z","x":701.8799999999999},{"d":"M0 20 L20 0 H105 V26 H28 V50 H85 L105 70 V109 L85 129 H0 V103 H77 V77 H20 L0 57 Z","x":798.0799999999999},{"d":"M0 0 H28 V51 H77 V0 H105 V129 H77 V77 H28 V129 H0 Z","x":894.28}];
export function carWashSign(){
 const group=new T.Group();group.name="SEXY CAR WASH · neon e lettere scatolate";
 const scale=.00465,point=(x,y,z=0)=>new T.Vector3((x-580)*scale,(640-y)*scale,z);
 const red=new T.MeshStandardMaterial({color:0xe52521,roughness:.43,metalness:.12});
 const steel=new T.MeshStandardMaterial({color:0x526168,roughness:.55,metalness:.45});
 function beam(x0,y0,x1,y1,w=.029){
  const a=point(x0,y0,-.10),b=point(x1,y1,-.10),dir=b.clone().sub(a);
  const m=new T.Mesh(new T.BoxGeometry(w,dir.length(),w),steel);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());group.add(m);
 }
 // Just two uprights, three discreet horizontal rails and a short base crossbar.
 for(const x of [253,864])beam(x,640,x,160,.048);
 for(const [a,y,b] of [[149,250,964],[151,390,998],[146,546,1000],[230,635,887]])beam(a,y,b,y,.026);
 for(const x of [253,864]){const m=new T.Mesh(new T.BoxGeometry(.24,.035,.28),steel);m.position.copy(point(x,639,-.10));group.add(m);}
 const xml='<svg xmlns="http://www.w3.org/2000/svg">'+letters.map(o=>'<path transform="translate('+o.x+' 553) scale(.84 .55)" d="'+o.d+'"/>').join("")+'</svg>';
 const geo=new T.ExtrudeGeometry(new SVGLoader().parse(xml).paths.flatMap(p=>SVGLoader.createShapes(p)),{depth:.105,bevelEnabled:false,curveSegments:2});
 geo.scale(scale,-scale,1);geo.translate(-580*scale,640*scale,-.04);geo.computeVertexNormals();group.add(new T.Mesh(geo,red));
 const ns="http://www.w3.org/2000/svg",helper=document.createElementNS(ns,"svg");helper.style.cssText="position:absolute;width:0;height:0;pointer-events:none";document.body.appendChild(helper);
 for(const [key,paths] of Object.entries(carWashPaths)){
  const material=new T.MeshStandardMaterial({color:key==="red"?0xff6a53:0xffe359,emissive:key==="red"?0xff291c:0xffce22,emissiveIntensity:2.5,roughness:.32});
  const tubes=[];
  for(const d of paths){
   const path=document.createElementNS(ns,"path");path.setAttribute("d",d);helper.appendChild(path);
   const length=path.getTotalLength(),count=Math.max(2,Math.ceil(length/8)),pts=[];
   for(let j=0;j<=count;j++){const v=path.getPointAtLength(j*length/count);pts.push(point(v.x,v.y,.055));}path.remove();
   const closed=d.trim().endsWith("Z");if(closed)pts.pop();
   const curve=new T.CatmullRomCurve3(pts,closed,"centripetal");
   tubes.push(new T.TubeGeometry(curve,count,.017,6,closed));
  }
  group.add(new T.Mesh(mergeGeometries(tubes),material));
 }
 helper.remove();return group;
}
