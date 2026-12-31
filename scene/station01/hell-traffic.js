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

export function paintApron({scene,size,whitePaint,flow,legend,stroke,marks}){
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
  // Short pavement arrows. One centreline per branch, with a triangular tip
  // tangent to the last segment. A fork shares a single stem.
  function turn(x,z,yaw,side,split=false){
    const points=[];
    const put=(u,v)=>points.push(x+u*Math.cos(yaw)+v*Math.sin(yaw),.035,z-u*Math.sin(yaw)+v*Math.cos(yaw));
    if(!split)for(const p of [[-.105,.98],[.105,.98],[.105,0],[-.105,.98],[.105,0],[-.105,0]])put(...p);
    for(let i=0;i<12;i++){
      const point=(j,r)=>[side*(.66-r*Math.cos(j*Math.PI/24)),-r*Math.sin(j*Math.PI/24)];
      for(const [j,r] of [[i,.555],[i,.765],[i+1,.765],[i,.555],[i+1,.765],[i+1,.555]])put(...point(j,r));
    }
    put(side*.65,-1.03);put(side*1.36,-.66);put(side*.65,-.29);
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(points,3));
    const m=new T.Mesh(g,material);m.name="Freccia di svolta";
    m.userData.hellPaint54b="arrow";m.userData.turn=[x,z,yaw,side,split];
    scene.add(m);marks.push(m);
  }
  const left=Math.PI/2;
  legend("ENTER",14.5,21.32,0,4.75,1.22);
  turn(12.52,truck+.66,0,-1);
  flow(14.5,truck+.66,0,1.27);
  turn(16.48,truck+.66,0,1);
  legend("FUEL",11.33,17.13,0,2.25,.84);
  legend("CAR WASH",14.5,17.13,0,3.28,.84);
  legend("TRUCK PARKING",18.54,17.13,0,4.24,.84);
  for(const [i,z] of lanes.entries()){
    if(i<3)turn(i===0?11.33:12.15,z+.66,0,-1);
    flow(i===3?7.53:6.42,z,left,.97);
    flow(i===3?-9.2:-6.55,z,left,.97);
  }
  legend("PARKING",8.44,parking,left,2.55,.86);
  for(const z of [auto,diesel]){
    legend("CARS ONLY",8.55,z,left,2.82,.9);
    turn(-12.45,z,left,1);
    turn(-12.45,z,left,-1,true);
    legend("PARKING",-13.11,z-2.05,0,2.85,.85);
    legend("EXIT",-13.11,z+2.01,Math.PI,2.12,.78);
  }
  legend("TRUCK ONLY",9.56,truck,left,2.76,.86);
  turn(-13.32,parking,left,1);
  turn(exitX+.66,truck,left,-1);
  legend("TRUCK EXIT",-11.43,truck,left,2.96,.89);
  legend("EXIT",exitX,20.36,Math.PI,2.15,.59);
  legend("STOP",exitX,21.06,Math.PI,2.45,.62);

  flow(14.5,14.57,0,1.15);
  legend("SLOW",14.5,12.4,0,2.46,.82);
  flow(14.5,9.52,0,1.15);
  // A single shallow bend settles on the actual centre of the wash door.
  const wash=size.ramp;
  stroke([[wash+1.45,3.96],[wash+.52,3.25],[wash+.08,2.66],[wash,2.16]],.20);
  flow(wash,1.93,0,.96);

  // Clip equally spaced parallel bands against the curved verge. Carry the
  // inside line all the way to the outer edge of the wash opening.
  const shoulder=[],verts=[];
  for(let i=0;i<=48;i++){
    const u=i/48;
    shoulder.push([17.1-3.1*u*u*(3-2*u),8.35-7.85*u]);
  }
  function clip(poly,k,sign){
    const out=[],d=([x,z])=>sign*(z-.55*(x-14)-k);
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],da=d(a),db=d(b);
      if(da>=0)out.push(a);
      if((da<0)!==(db<0))out.push(a.map((v,j)=>v+(b[j]-v)*da/(da-db)));
    });
    return out;
  }
  for(let i=1;i<shoulder.length;i++){
    const a=shoulder[i-1],b=shoulder[i];
    for(let k=-1;k<7;k+=.57){
      const polygon=clip(clip([a,b,[17.1,b[1]],[17.1,a[1]]],k,1),k+.24,-1);
      for(let j=2;j<polygon.length;j++)for(const p of [polygon[0],polygon[j-1],polygon[j]])verts.push(p[0],.033,p[1]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
  const wedge=new T.Mesh(g,material);
  wedge.name="Raccordo autolavaggio";wedge.userData.hellPaint54b="hatch";scene.add(wedge);
  stroke(shoulder,.12);
  stroke([[17.1,14.9],[17.1,.5]],.12);
  stroke([[17.1,.5],[15.2,.5]],.12);
  document.documentElement.dataset.hellLanes=lanes.join(",");
}
