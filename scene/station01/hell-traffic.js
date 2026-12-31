import * as T from "three";

// Coordinates in metres. Traffic enters from +Z and crosses the apron towards -X.
export function routes(size){
  const islands=[size.pumpZ,size.lane-2.6,size.lane+2.6];
  const [a,b,c]=islands;
  const lanes=[(size.front+1.2+a-.55)/2,(a+b)/2,(b+c)/2,(c+.55+20.1)/2];
  return {islands,lanes};
}

// The original GLB is double sided. Only the local shop-facing service kit is omitted.
export function parkingSide(instance){
  let removed=0;
  instance.traverse(m=>{
    if(!m.isMesh||m.name.startsWith("HELLS_"))return;
    m.geometry.computeBoundingBox();
    const {max}=m.geometry.boundingBox;
    if(max.z<0&&max.y<1.92){m.visible=false;removed++}
  });
  if(!removed)throw Error("Check Pump 11 service kit");
  instance.userData.parkingSide=removed;
}

export function paintApron({scene,size,whitePaint,flow,legend,stroke,bentArrow}){
  const {islands,lanes}=routes(size);
  const [parking,auto,diesel,truck]=lanes;
  const {exitX}=size.traffic;
  const material=whitePaint.clone();
  material.side=T.DoubleSide;
  // Clip diagonal bands to a tapered end. Each station end uses one mesh.
  function hatch(name,map,n=5){
    const vertices=[];
    function quad(a,b,c,d){
      for(const point of [a,b,c,a,c,d])vertices.push(point[0],.033,point[1]);
    }
    function strip(lo,hi){
      const samples=[0,1];
      for(const t of [lo,hi,lo-.11,hi-.11])if(t>0&&t<1)samples.push(t);
      samples.sort((a,b)=>a-b);
      for(let i=1;i<samples.length;i++){
        const a=samples[i-1],b=samples[i];
        if(b<=a||a>=hi||b<=lo-.11)continue;
        const edge=(u,k)=>map(u,T.MathUtils.clamp((k-u)/.11,0,1));
        quad(edge(a,lo),edge(b,lo),edge(b,hi),edge(a,hi));
      }
    }
    for(let i=0;i<n;i++)strip((i+.12)/n,(i+.62)/n);
    for(let j=0;j<24;j++){
      const a=j/24,b=(j+1)/24;
      for(const [v,w] of [[0,.06],[.94,1]])quad(map(a,v),map(b,v),map(b,w),map(a,w));
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    const m=new T.Mesh(g,material);m.name=name;m.userData.hellPaint54b="hatch";scene.add(m);
  }
  for(const z of islands){
    for(const s of [-1,1]){
      hatch("Zebratura isola", (u,v)=>[s*(3.2+2.25*u),(2*v-1)*.68*(1-u*u)+z]);
    }
    for(const side of [-1,1])stroke([[-3.2,z+side*.68],[3.2,z+side*.68]],.08);
  }
  legend("ENTER",14.5,21.28,0,2.4,.74);
  flow(14.5,19.93,0,.93);
  bentArrow([[16.35,19.78],[16.35,17.65],[17.2,15.38],[18.85,14.58],[19.5,14.58]],.88);
  legend("TRUCK PARKING",20.1,13.16,0,4.9,.87);
  flow(21.95,14.58,-Math.PI/2,.95);
  // Four separate left turns. The truck leaves via the outermost corridor.
  for(const [i,z] of lanes.entries()){
    const x=i===3?12.42:13.12;
    const r=i===3?1.18:1.55;
    bentArrow([[x,z+r+.35],[x,z+r],[x-.293*r,z+.293*r],[x-r,z],[x-r-.5,z]],.92);
    if(i!==3)flow(6.6,z,Math.PI/2,1.02);
    flow(i===3?-9.12:-6.55,z,Math.PI/2,1.04);
  }
  legend("PARKING",8.6,parking,Math.PI/2,2.65,.85);
  legend("GAS",8.6,auto,Math.PI/2,2.15,.85);
  legend("DIESEL",8.6,diesel,Math.PI/2,2.55,.85);
  legend("TRUCK",9.1,truck,Math.PI/2,2.35,.85);
  bentArrow([[-10.5,parking],[-12.25,parking],[-13.53,parking-.44],[-14.05,parking-1.6],[-14.05,parking-2.25]],1);
  bentArrow([[-8.3,auto],[-10.6,auto],[-12.6,auto+.65],[-14,auto+2.35]],.98);
  bentArrow([[-8.3,diesel],[-10.6,diesel],[-12.6,diesel+.55],[-14,diesel+2.18]],.98);
  bentArrow([[-10.1,truck],[-11.7,truck],[-13.55,truck+.4],[exitX,19.46]],.85);
  legend("EXIT",exitX,20.18,Math.PI,2.45,.62);
  legend("STOP",exitX,21.02,Math.PI,2.45,.62);

  // The straight approach shifts to the wash axis and finishes perpendicular to the door.
  flow(15.42,14.4,0,1.12);
  legend("SLOW",15.42,12.58,0,2.45,.8);
  flow(15.42,9.3,0,1.12);
  const wash=size.ramp;
  stroke([[15.42,7.36],[15.05,6.16],[13.88,5.12],[11.57,3.85],[wash+.15,2.82],[wash,2.34]],.17);
  flow(wash,2.29,0,.78);
  legend("CAR WASH",wash,1.24,0,3.02,.68);
  hatch("Raccordo autolavaggio",(u,v)=>{
    const z=7.65-5.66*u;
    const inner=17.08-3.78*u*u*(3-2*u);
    return [inner+v*(17.18-inner),z];
  },12);
  stroke([[17.18,14.5],[17.18,7.65]],.11);
  document.documentElement.dataset.hellLanes=lanes.join(",");
}
