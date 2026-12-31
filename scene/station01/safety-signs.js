import * as T from "three";
// Fictional US-style signs, reusable enamel plates. Direction and mounting are scene data.
const steel=new T.MeshStandardMaterial({color:0x858b8a,metalness:.45,roughness:.65});
export const signSpecs={
 125:{head:"DANGER",lines:["FLAMMABLE","NO SMOKING"],type:"danger",w:.52,h:.37,icon:"flame"},
 126:{head:"NOTICE",lines:["STOP ENGINE","WHILE REFUELING"],type:"notice",w:.50,h:.32},
 127:{head:"CAUTION",lines:["AUTOMATIC CAR WASH","STAY IN VEHICLE"],type:"caution",w:.78,h:.43},
 128:{head:"NOTICE",lines:["AUTHORIZED","PERSONNEL ONLY"],type:"notice",w:.40,h:.29},
 129:{head:"EXIT",lines:[],type:"exit",w:.48,h:.20},
 130:{head:"CAUTION",lines:["WET FLOOR"],type:"caution",w:.29,h:.43,stand:true,icon:"slip"},
 131:{head:"DO NOT",lines:["ENTER"],type:"restriction",w:.64,h:.64},
 132:{head:"SLOW",lines:["PEDESTRIANS"],type:"diamond",w:.58,h:.58},
 133:{head:"RESTROOM",lines:[],type:"room",w:.39,h:.24,icon:"restroom"},
 134:{head:"STAFF ONLY",lines:["STORAGE"],type:"room",w:.43,h:.24},
 135:{head:"DANGER",lines:["HIGH VOLTAGE","RISK OF DEATH"],type:"danger",w:.40,h:.28,icon:"bolt"},
 136:{head:"ELECTRICAL",lines:["PANEL"],type:"notice",w:.34,h:.20},
 137:{head:"FIRE",lines:["EXTINGUISHER"],type:"fire",w:.19,h:.30,icon:"ext"},
 138:{head:"EMERGENCY",lines:["EXIT"],type:"exit",w:.52,h:.22},
 139:{head:"PRIVATE",lines:["STAFF ONLY"],type:"room",w:.38,h:.22},
 140:{head:"ROUTE",lines:["69"],type:"shield",w:.73,h:.81},
 141:{head:"CAUTION",lines:[],type:"family",w:1.04,h:.70},
 142:{head:"LAS VEGAS",lines:["WEST  ↑"],type:"guide",w:1.10,h:.46},
 143:{head:"RESERVED",lines:["PARKING"],type:"parking",w:.34,h:.48,icon:"access"},
 144:{head:"WRONG WAY",lines:[],type:"red",w:.74,h:.37},
 145:{head:"DANGER",lines:["MOVING PARTS","KEEP CLEAR"],type:"danger",w:.43,h:.31},
 146:{head:"NO PARKING",lines:["FIRE LANE"],type:"white",w:.46,h:.31}
};
const shield=[[-.5,.36],[-.34,.5],[0,.43],[.34,.5],[.5,.36],[.44,.13],[.44,-.13],[.25,-.36],[0,-.50],[-.25,-.36],[-.44,-.13],[-.44,.13]];
function polygon(g,pts){g.beginPath();pts.forEach(([x,y],i)=>g[i?"lineTo":"moveTo"](x,y));g.closePath();g.fill();}
export function pictogram(g,kind,x,y,s,ink){
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=g.strokeStyle=ink;g.lineCap="round";g.lineJoin="round";
 const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
 const line=(pts,w)=>{g.beginPath();pts.forEach((p,i)=>g[i?"lineTo":"moveTo"](...p));g.lineWidth=w;g.stroke();};
 const person=(x,y,scale,skirt=false,run=false)=>{g.save();g.translate(x,y);g.scale(scale,scale);dot(0,-.65,.115);if(skirt)polygon(g,[[-.16,-.46],[.16,-.46],[.29,.19],[-.29,.19]]);else{g.fillRect(-.14,-.46,.28,.62);}if(run){line([[-.10,-.39],[-.42,-.13],[-.65,-.18]],.11);line([[.1,-.38],[.38,-.16],[.60,-.33]],.11);line([[0,.10],[.40,.33],[.22,.69]],.15);line([[-.03,.12],[-.31,.43],[-.66,.47]],.15);}else{line([[-.12,-.40],[-.28,.08]],.10);line([[.12,-.40],[.28,.08]],.10);line([[-.09,.11],[-.09,.64]],.13);line([[.09,.11],[.09,.64]],.13);}g.restore();};
 if(kind==="restroom"){person(-1.04,0,.83);person(0,0,.83,true);line([[-.52,-.65],[-.52,.65]],.027);line([[.52,-.65],[.52,.65]],.027);pictogram(g,"access",1.02,0,.76,ink);}
 if(kind==="family"){
  // Linked running silhouettes, child trailing to the left, adult woman centre,
  // adult man leading right, matching the archived California roadside reference.
  const runner=(x,y,k,skirt=false,child=false)=>{
    g.save();g.translate(x,y);g.scale(k,k);dot(.25,-.66,.14);
    polygon(g,[[-.02,-.48],[.18,-.52],[.34,-.38],[.13,.02],[-.16,-.02],[-.19,-.25]]);
    if(skirt)polygon(g,[[-.13,-.11],[.14,-.07],[.22,.25],[-.43,.22]]);
    if(child)polygon(g,[[.09,-.78],[-.12,-.70],[-.12,-.53],[.08,-.58]]);
    line([[.07,-.38],[-.24,-.20],[-.59,-.34]],.12);
    line([[.22,-.38],[.44,-.16],[.73,-.28]],.115);
    line([[.01,.08],[.38,.29],[.18,.69],[.37,.72]],.15);
    line([[-.12,.08],[-.38,.41],[-.70,.47],[-.79,.58]],.14);
    g.restore();
  };
  runner(-1.02,.33,.52,true,true);runner(-.17,.03,.87,true);runner(.75,-.08,1.04,false);
  line([[-.65,.18],[-.68,-.08]],.085);line([[.40,-.21],[.14,-.27]],.10);
}
 if(kind==="bolt")polygon(g,[[.13,-.75],[-.48,.08],[-.07,.08],[-.25,.75],[.50,-.17],[.06,-.17]]);
 if(kind==="flame"){g.beginPath();g.moveTo(-.08,-.78);g.bezierCurveTo(.12,-.28,.63,-.21,.52,.35);g.bezierCurveTo(.43,.88,-.55,.86,-.56,.23);g.bezierCurveTo(-.6,-.19,-.12,-.31,-.08,-.78);g.fill();}
 if(kind==="ext"){g.fillRect(-.28,-.35,.49,1.04);line([[-.05,-.35],[-.05,-.54],[.31,-.54]],.13);line([[.03,-.52],[.42,-.26],[.38,.29]],.09);}
 if(kind==="slip"){person(0,0,.85,false,true);line([[-.68,.7],[.68,.7]],.055);}
 if(kind==="access"){dot(-.09,-.60,.14);line([[-.08,-.37],[-.05,.10],[.36,.10],[.58,.53]],.15);g.beginPath();g.arc(-.16,.22,.43,-.22,Math.PI*1.35);g.lineWidth=.11;g.stroke();}
 g.restore();
}
function graphic(spec){
 const c=document.createElement("canvas");c.width=768;c.height=Math.round(768*spec.h/spec.w);const W=c.width,H=c.height,g=c.getContext("2d");g.scale(W/768,H/512);
 const ink="#232628",white="#fffdf4",yellow="#f2cd3c",red="#b7222a",blue="#255b8b";
 let base=["caution","diamond","family"].includes(spec.type)?yellow:["exit","fire","red"].includes(spec.type)?red:spec.type==="room"||spec.type==="parking"?blue:spec.type==="guide"?"#286745":"#f5f2e9";
 g.fillStyle=base;g.fillRect(0,0,768,512);g.strokeStyle=["exit","room","fire","red","guide","parking"].includes(spec.type)?white:ink;g.lineWidth=7;g.strokeRect(13,13,742,486);
 g.textAlign="center";g.textBaseline="middle";
 function label(t,y,size,color=ink){g.fillStyle=color;g.font="900 "+size+"px Arial";g.fillText(t,384,y,704);}
 if(spec.type==="restriction"){g.fillStyle=red;g.beginPath();g.ellipse(384,256,328,218,0,0,Math.PI*2);g.fill();g.fillStyle=white;g.fillRect(95,222,578,69);label("DO NOT",151,72,white);label("ENTER",367,77,white);}
 else if(spec.type==="shield"){g.fillStyle=white;g.fillRect(0,0,768,512);g.strokeStyle=ink;g.lineWidth=10;g.beginPath();shield.forEach(([x,y],i)=>g[i?"lineTo":"moveTo"](384+x*710,256-y*474));g.closePath();g.stroke();label("ROUTE",106,86);g.fillStyle=ink;g.fillRect(115,170,538,8);label("69",316,234);}
 else if(spec.type==="family"){label("CAUTION",86,108);pictogram(g,"family",384,320,215,ink);}
 else if(spec.type==="room"||spec.type==="parking"||spec.type==="fire"){
  if(spec.icon==="restroom"){pictogram(g,"restroom",384,256,217,white);}
  else if(spec.icon){pictogram(g,spec.icon,384,190,115,white);label(spec.head,365,65,white);if(spec.lines.length)label(spec.lines[0],447,55,white);}
  else{label(spec.head,186,95,white);if(spec.lines.length)label(spec.lines[0],355,83,white);}
 }else if(spec.type==="exit"||spec.type==="red"||spec.type==="guide"){
  label(spec.head,spec.lines.length?160:256,spec.lines.length?94:170,white);if(spec.lines.length)label(spec.lines[0],365,124,white);
  }else if(spec.type==="diamond"){
  // Canvas uses a non-uniform 768×512 design grid; rotate in actual square pixel coordinates.
  g.save();g.setTransform(1,0,0,1,W/2,H/2);g.rotate(Math.PI/4);
  g.fillStyle=ink;g.textAlign="center";g.textBaseline="middle";
  g.font="900 "+Math.round(W*.145)+"px Arial";g.fillText("SLOW",0,-W*.065,W*.65);
  g.font="900 "+Math.round(W*.070)+"px Arial";g.fillText("PEDESTRIANS",0,W*.09,W*.68);
  g.restore();
 }
 else{
  const header=spec.type==="danger"?red:spec.type==="notice"?blue:spec.type==="white"?"#f5f2e9":ink;
  g.fillStyle=header;g.fillRect(22,22,724,116);label(spec.head,83,87,spec.type==="white"?red:spec.type==="caution"?yellow:white);
  if(spec.icon){pictogram(g,spec.icon,130,320,115,ink);g.save();g.translate(116,0);g.scale(.73,1);}
  for(let i=0;i<spec.lines.length;i++)label(spec.lines[i],spec.lines.length===1?318:237+i*115,72);
  if(spec.icon)g.restore();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:.65,emissive:spec.type==="exit"?0x9b2828:0,emissiveIntensity:spec.type==="exit"?.30:0});
}
export function safetySign(id){
 const spec=signSpecs[id];if(!spec)throw Error("Unknown safety sign "+id);
 const g=new T.Group();g.name=spec.head+" "+spec.lines.join(" ");g.userData.signId=id;
 let geo,faceGeo;
 if(spec.type==="shield"){const shape=new T.Shape();shield.forEach(([x,y],i)=>shape[i?"lineTo":"moveTo"](x*spec.w,y*spec.h));shape.closePath();geo=new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false}).translate(0,0,-.009);faceGeo=new T.ShapeGeometry(shape);const p=faceGeo.attributes.position,u=faceGeo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/spec.w+.5,p.getY(i)/spec.h+.5);}
 else{geo=new T.BoxGeometry(spec.w,spec.h,.018);faceGeo=new T.PlaneGeometry(spec.w-.008,spec.h-.008);}
 g.add(new T.Mesh(geo,steel));const face=new T.Mesh(faceGeo,graphic(spec));face.position.z=.010;g.add(face);
 for(const x of [-1,1])for(const y of [-1,1]){if(spec.type==="shield")continue;const bolt=new T.Mesh(new T.SphereGeometry(.005,5,4),steel);bolt.position.set(x*(spec.w/2-.022),y*(spec.h/2-.022),.013);g.add(bolt);}
 if(spec.type==="diamond")g.rotation.z=Math.PI/4;
 if(spec.stand){const stand=new T.Group();g.position.y=.24;g.rotation.x=-.19;stand.add(g);const back=g.clone();back.rotation.y=Math.PI;back.position.z=-.12;back.rotation.x=.19;stand.add(back);return stand;}
 return g;
}
