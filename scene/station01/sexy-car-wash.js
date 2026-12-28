import * as T from "three";
import {meshPanel} from "./neon-mesh.js";
import {SVGLoader} from "three/addons/loaders/SVGLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
export const carWashPaths={"red":["M111 1007 L111 955 Q110 942 105 932 Q105 918 121 899 Q144 878 145 850 C149 789 152 771 180 726 L192 710 Q202 702 190 688 L117 608 Q91 581 96 548 Q101 517 130 501 C159 489 188 479 198 455 Q210 421 216 389 Q225 353 247 354 Q268 354 287 381 L337 449 Q361 466 418 484 Q435 491 447 485 Q463 478 482 484 Q496 488 505 495 Q499 501 487 496 L475 496 Q465 504 448 507 Q432 514 412 508 L343 492 Q315 484 296 461 L253 415","M257 354 Q262 330 270 320 Q284 330 296 331 Q307 331 307 319 L315 312 L313 306 L322 301 Q325 299 321 290 Q317 282 319 271 L324 252","M128 504 Q165 503 185 529 Q211 562 225 612 Q238 653 248 686 Q253 709 240 733 C210 789 192 838 176 884 Q168 909 175 941 L181 967 Q184 979 201 985 Q212 990 211 999 Q211 1006 197 1006 L162 1006 Q153 1006 149 994 Q143 972 135 960 L114 945","M117 609 C123 648 129 681 133 710 Q135 730 121 756 C99 799 104 836 113 863 Q121 888 121 899","M241 467 Q255 484 274 479 Q288 475 295 462","M254 480 Q222 521 211 560","M499 368 Q544 276 563 255 Q579 240 612 236 Q741 222 884 234 Q931 240 950 257 Q978 295 1017 370","M423 455 Q439 415 480 393 Q552 350 741 350 Q952 350 1039 401 Q1098 438 1117 499","M484 348 Q468 326 438 330 Q397 331 398 366 Q398 396 450 393","M1031 347 Q1048 324 1081 331 Q1124 339 1117 369 Q1110 394 1068 393"],"gold":["M324 252 Q339 248 338 236 Q337 224 318 220 C289 185 239 193 218 218 Q195 244 192 278 Q191 296 171 311 Q146 329 153 353 Q166 379 165 390 Q160 405 147 398 Q140 395 135 388 Q133 412 157 423 Q182 430 192 405 Q196 392 185 372 Q171 351 179 335 Q184 323 205 309 Q226 298 229 268 Q234 236 258 227 Q290 217 320 241","M497 479 L562 496 L481 543 L414 525 L428 517"],"sexy":["M465 578 C435 546 387 539 348 552 C311 564 295 586 296 613 C297 648 326 666 376 678 C419 688 446 693 448 715 C450 742 420 755 382 755 C349 755 327 742 320 723 C314 708 299 704 293 717 C285 734 307 765 336 778 C371 795 429 793 462 765 C490 741 489 700 468 679 C448 658 413 649 375 641 C343 634 329 626 330 610 C330 588 353 580 380 581 C406 581 428 590 441 605 C454 620 477 596 465 578 Z","M548 550 H684 Q700 550 700 566 Q700 582 684 582 H557 V645 H674 Q690 645 690 661 Q690 677 674 677 H557 V749 H684 Q700 749 700 765 Q700 781 684 781 H543 Q522 781 522 761 V570 Q522 550 548 550 Z","M736 559 Q748 543 763 555 L826 633 L889 555 Q901 543 914 557 Q924 568 913 583 L845 664 L918 756 Q928 771 914 780 Q902 788 889 774 L826 694 L764 774 Q751 789 738 779 Q724 768 735 754 L807 664 L735 582 Q723 569 736 559 Z","M944 559 Q956 543 972 558 L1042 646 L1113 558 Q1125 542 1138 555 Q1150 566 1139 582 L1058 684 V768 Q1058 784 1042 784 Q1026 784 1026 768 V684 L945 582 Q934 567 944 559 Z"]};
const letters=[{"d":"M100 0 H20 L0 20 V109 L20 129 H100 V101 H28 V28 H100 Z","x":290},{"d":"M0 129 L35 0 H70 L105 129 H76 L69 100 H36 L29 129 Z M43 74 H62 L52 32 Z","x":400.0377},{"d":"M0 0 H82 L105 22 V59 L82 79 L110 129 H77 L48 82 H28 V129 H0 Z M28 26 V56 H77 V26 Z","x":510.0755},{"d":"M0 0 H29 L48 88 L68 22 H94 L114 88 L133 0 H162 L132 129 H99 L81 70 L63 129 H30 Z","x":659.2326},{"d":"M0 129 L35 0 H70 L105 129 H76 L69 100 H36 L29 129 Z M43 74 H62 L52 32 Z","x":824.0376},{"d":"M0 20 L20 0 H105 V26 H28 V50 H85 L105 70 V109 L85 129 H0 V103 H77 V77 H20 L0 57 Z","x":934.0753},{"d":"M0 0 H28 V51 H77 V0 H105 V129 H77 V77 H28 V129 H0 Z","x":1044.113}];
export function carWashSign(){
 const group=new T.Group();group.name="SEXY CAR WASH · neon e lettere scatolate";
 const scale=.0035,point=(x,y,z=0)=>new T.Vector3((x-620)*scale,(1040-y)*scale,z);
 const red=new T.MeshStandardMaterial({color:0xe52521,roughness:.43,metalness:.12});
 const steel=new T.MeshStandardMaterial({color:0x526168,roughness:.55,metalness:.45});
 function beam(x0,y0,x1,y1,w=.029){
  const a=point(x0,y0,-.10),b=point(x1,y1,-.10),dir=b.clone().sub(a);
  const m=new T.Mesh(new T.BoxGeometry(w,dir.length(),w),steel);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());group.add(m);
 }
 // Two posts and three slim rails; no outer frame or diagonal lattice.
 for(const x of [260,1010])beam(x,1040,x,345,.044);
 for(const [a,y,b] of [[112,352,1138],[112,665,1142],[112,905,1142]])beam(a,y,b,y,.023);
 for(const x of [260,1010]){const foot=new T.Mesh(new T.BoxGeometry(.20,.04,.24),steel);foot.position.copy(point(x,1040,-.10));foot.position.y=.02;group.add(foot);}
 // Rear triangular supports connect each upright to a roof foot.
 for(const x of [260,1010]){
  const a=point(x,510,-.10),b=point(x,1034,-.78),axis=b.clone().sub(a);
  const brace=new T.Mesh(new T.BoxGeometry(.046,axis.length(),.046),steel);brace.position.copy(a).lerp(b,.5);brace.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());group.add(brace);
  const foot=new T.Mesh(new T.BoxGeometry(.22,.038,.22),steel);foot.position.copy(point(x,1040,-.78));foot.position.y=.019;group.add(foot);
 }
 group.add(meshPanel([[86,1017],[80,552],[138,325],[116,220],[220,178],[340,185],[370,315],[480,300],[545,217],[960,213],[1035,308],[1148,321],[1166,803],[1160,990],[232,990],[221,1022]].map(([x,y])=>[(x-620)*scale,(1040-y)*scale]),.032,-.042));
 // Small standoffs join the neon tubes to the frame at their actual crossing points.
 for(const [x,y] of [[195,352],[560,352],[1013,371],[133,665],[242,665],[300,665],[555,665],[826,665],[1042,665]]){
  const mount=new T.Mesh(new T.BoxGeometry(.024,.024,.15),steel);mount.position.copy(point(x,y,-.023));group.add(mount);
 }
 const xml='<svg xmlns="http://www.w3.org/2000/svg">'+letters.map(o=>'<path transform="translate('+o.x+' 835) scale(0.9608283833681168 1.105)" d="'+o.d+'"/>').join("")+'</svg>';
 const geo=new T.ExtrudeGeometry(new SVGLoader().parse(xml).paths.flatMap(p=>SVGLoader.createShapes(p)),{depth:.105,bevelEnabled:false,curveSegments:2});
 geo.scale(scale,-scale,1);geo.translate(-620*scale,1040*scale,-.04);geo.computeVertexNormals();group.add(new T.Mesh(geo,red));
 const ns="http://www.w3.org/2000/svg",helper=document.createElementNS(ns,"svg");helper.style.cssText="position:absolute;width:0;height:0;pointer-events:none";document.body.appendChild(helper);
 for(const [key,paths] of Object.entries(carWashPaths)){
  const material=new T.MeshStandardMaterial({color:key==="red"?0xff6a53:0xffe359,emissive:key==="red"?0xff291c:0xffce22,emissiveIntensity:3.6,roughness:.32,toneMapped:false});
  const tubes=[];
  for(const d of paths){
   const path=document.createElementNS(ns,"path");path.setAttribute("d",d);helper.appendChild(path);
   const length=path.getTotalLength(),count=Math.max(2,Math.ceil(length/7)),pts=[];
   for(let j=0;j<=count;j++){const v=path.getPointAtLength(j*length/count);pts.push(point(v.x,v.y,.055));}path.remove();
   const closed=d.trim().endsWith("Z");if(closed)pts.pop();
   const curve=new T.CatmullRomCurve3(pts,closed,"centripetal");
   tubes.push(new T.TubeGeometry(curve,count,.021,8,closed));
  }
  group.add(new T.Mesh(mergeGeometries(tubes),material));
 }
 helper.remove();return group;
}
