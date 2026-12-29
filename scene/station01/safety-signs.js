import * as T from "three";
// Reusable US-style service signage. Artwork is vector-like canvas graphics on a physical enamel plate.
// Not a regulatory certification; placement is specific to the fictional station.
const steel=new T.MeshStandardMaterial({color:0x777d7c,roughness:.65,metalness:.32});
const specs={
 125:{head:"DANGER",lines:["FLAMMABLE","NO SMOKING"],type:"danger",w:.46,h:.34},
 126:{head:"NOTICE",lines:["STOP ENGINE","WHILE REFUELING"],type:"notice",w:.46,h:.34},
 127:{head:"CAUTION",lines:["AUTOMATIC","CAR WASH","STAY IN VEHICLE"],type:"caution",w:.54,h:.43},
 128:{head:"NOTICE",lines:["AUTHORIZED","PERSONNEL ONLY"],type:"notice",w:.39,h:.27},
 129:{head:"EXIT",lines:[],type:"exit",w:.34,h:.15},
 130:{head:"CAUTION",lines:["WET FLOOR"],type:"caution",w:.26,h:.39,stand:true},
 131:{head:"DO NOT",lines:["ENTER"],type:"restriction",w:.55,h:.55},
 132:{head:"CAUTION",lines:["SLOW","PEDESTRIANS"],type:"diamond",w:.58,h:.58}
};
function graphic(spec){
 const c=document.createElement("canvas");c.width=512;c.height=512;
 const g=c.getContext("2d");const W=512,H=512;
 const yellow=spec.type==="caution"||spec.type==="diamond";
 const base=yellow?"#eac333":spec.type==="exit"?"#a92329":"#eeeae1";
 g.fillStyle=base;g.fillRect(0,0,W,H);g.strokeStyle=yellow?"#28282a":"#6a6b69";g.lineWidth=7;g.strokeRect(10,10,W-20,H-20);
 g.textAlign="center";g.textBaseline="middle";
 function label(t,y,size,color){g.fillStyle=color;g.font="900 "+size+"px Arial";g.fillText(t,W/2,y,W-55);}
 if(spec.type==="restriction"){
  g.fillStyle="#b9242b";g.beginPath();g.arc(256,256,224,0,Math.PI*2);g.fill();g.fillStyle="#f2f0e7";g.fillRect(59,221,394,69);label("DO NOT",156,68,"#f2f0e7");label("ENTER",355,72,"#f2f0e7");
 }else if(spec.type==="exit"){label("EXIT",256,215,"#fff4e8");}
 else if(spec.type==="diamond"){g.save();g.translate(256,256);g.rotate(-Math.PI/4);g.translate(-256,-256);label("SLOW",215,86,"#242323");label("PEDESTRIANS",305,48,"#242323");g.restore();}
 else{
  const header=spec.type==="danger"?"#ad222c":spec.type==="notice"?"#22577a":"#252525";g.fillStyle=header;g.fillRect(18,18,476,126);
  label(spec.head,84,86,yellow?"#f6d344":"#f5f2e9");
  const count=spec.lines.length;for(let i=0;i<count;i++)label(spec.lines[i],count===1?305:224+i*(count===2?130:100),count===3?62:68,"#242323");
 }
 // Scuffed enamel, restrained so the safety message is still readable.
 for(let i=0;i<60;i++){g.fillStyle=i%2?"rgba(73,64,48,.09)":"rgba(255,255,255,.16)";g.fillRect((i*71)%480+16,(i*113)%480+16,2+i%4,1+i%3);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tex,roughness:.72});
}
export function safetySign(id){
 const spec=specs[id];if(!spec)throw Error("Unknown safety sign "+id);
 const g=new T.Group();g.name=spec.head+" "+spec.lines.join(" ");
 const mat=graphic(spec);const plate=new T.Mesh(new T.BoxGeometry(spec.w,spec.h,.022),steel);g.add(plate);
 const face=new T.Mesh(new T.PlaneGeometry(spec.w-.016,spec.h-.016),mat);face.position.z=.012;g.add(face);
 for(const x of [-1,1])for(const y of [-1,1]){const bolt=new T.Mesh(new T.SphereGeometry(.006,5,4),steel);bolt.position.set(x*(spec.w/2-.025),y*(spec.h/2-.025),.015);g.add(bolt);}
 if(spec.type==="diamond")g.rotation.z=Math.PI/4;
 if(spec.stand){
  const stand=new T.Group();g.position.y=.24;g.rotation.x=-.19;stand.add(g);
  const back=g.clone();back.rotation.y=Math.PI;back.position.z=-.12;back.rotation.x=.19;stand.add(back);
  return stand;
 }return g;
}
