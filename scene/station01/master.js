import {cutApron,cutGrade} from "./hell-palm-bed.js";
import {dust} from "./hell-yard.js";
import {routes,paintApron,parkingSide} from "./hell-traffic.js";
import {hellRed,pumpGraphics} from "./hell-palette.js";
import { fitHell } from "./hell-equipment.js";
import {hellCornerRadius,hellFloorCornerRadius,cornerFloor,cornerPavement,cornerPlinth} from "./hell-corner.js";
import { column, pedestal, spine, pavement } from "./supports.js";
import { signatureRoof, forks } from "./identities.js";
import { roadsideRoof } from "./roadside.js";
import { dimensions } from "./layouts.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export const variants = {
  "FOSSIL FOOL": ["Ristoro", "Gommista"],
  HELL: ["Lap dance", "Sexy car wash"],
  GASino: ["Casinò", "Pegni e compravendita auto"],
  EXXAUST: ["Coffeeshop", null],
};
export function master(
  scene,
  { h = 3.4, t = 0.2, layout = "01", canopyHeight } = {},
) {
  const size = dimensions(layout);
  const bounds=layout==="hell"?{x:34,zMin:-24,zMax:40}:{x:59.6,zMin:-33.6,zMax:59.6};
  function inBounds(x,z){return Math.abs(x)<bounds.x&&z>bounds.zMin&&z<bounds.zMax;}
  const { sign: mirror, ramp } = size;
  canopyHeight ??= size.canopyHeight ?? 7;
  const {
    left,
    front,
    divider,
    split,
    garageFront,
    gw,
    gd,
    width,
    depth,
    entry,
    lane,
    pumpZ,
  } = size;
  // Move only the rear partition; retain the bathroom entrance and nightclub datum.
  const bathEnd=layout==="hell"?2.0:divider;
  size.bathEnd=bathEnd;
  size.bathDoorX=divider-1.5+(layout==="hell"?1.20:0);
  const shift = split + 2;
  const parts = [],
    blocks = [],
    roofs = [],
    doors = [];
  let hatch;
  const paving = new T.MeshStandardMaterial({ color: 0xcacaca });
  const cube = new T.BoxGeometry(),
    white = new T.MeshStandardMaterial({ color: 0xe5e5e5 }),
    glass = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      roughness: 0.08,
      ...(layout==="hell"?{color:0x626267,opacity:0.5}:{}),
    });
  function box(name, x, z, w, d, height, y = 0, kind = "solid") {
    let m = new T.Mesh(cube, kind === "glass" ? glass : white);
    if (
      size.identity &&
      ["Piazzale", "Sbancamento", "Rampa carrabile"].includes(name)
    )
      m.material = paving;
    m.scale.set(w, height, d);
    m.position.set(x, y + height / 2, z);
    m.name = name;
    m.userData.kind = kind;
    m.castShadow = !["glass", "floor", "roof"].includes(kind);
    m.receiveShadow = true;
    scene.add(m);
    parts.push(m);
    if (kind === "roof") roofs.push(m);
    if (kind === "solid" || kind === "glass")
      blocks.push({ x, z, a: w / 2, b: d / 2, m });
    return m;
  }
  function roof(name, x, z, w, d, y = h) {
    if (size.identity && signatureRoof(box, layout, name, x, z, w, d, y))
      return;
    if (size.roadside) return roadsideRoof(box, name, x, z, w, d, y);
    box(name, x, z, w, d, 0.22, y, "roof");
  }
  function wall(name, x, z, length, side = false, type = "wall") {
    function piece(l, offset, height, y = 0, k = "solid", depth = t) {
      return box(
        name,
        x + (side ? 0 : offset),
        z + (side ? offset : 0),
        side ? depth : l,
        side ? l : depth,
        height,
        y,
        k,
      );
    }
    if (layout === "gasino" && ["window", "high"].includes(type)) {
      const closed = piece(length, 0, h);
      closed.name = "Parete cieca";
      if (length > 3) {
        const pane = piece(1.34, 0, 0.62, 1.93, "trim", 0.29);
        pane.name = "Finestra oscurata";
        for (let i = 0; i < 5; i++)
          piece(1.38, 0, 0.064, 1.97 + i * 0.12, "trim", 0.37).name =
            "Lamella oscurante";
      }
      return;
    }
    if (type === "wall") return piece(length, 0, h);
    if (type === "door") {
      piece(length, 0, h - 2.45, 2.45, "trim");
      let m = piece(length, 0, 2.45, 0, "trim", 0.065);
      if(layout==="hell"&&(name==="Porta bagno"||name==="Porta magazzino")){
        m.material=new T.MeshStandardMaterial({color:hellRed,roughness:.36});
        m.scale.x-=.036;m.scale.y-=.036; // recessed leaf, no coincident jamb surfaces
      }
      if(layout==="hell"&&name==="Scarico"){
        m.material=new T.MeshStandardMaterial({color:0x899397,metalness:.43,roughness:.55});
        const fittings=new T.Group();fittings.scale.set(1/m.scale.x,1/m.scale.y,1/m.scale.z);m.add(fittings);
        const steel=new T.MeshStandardMaterial({color:0x77838a,metalness:.56,roughness:.45});
        const dark=new T.MeshStandardMaterial({color:0x343b40,roughness:.58});
        const hardware=(w,h,d,x,y,z,mat=steel)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);fittings.add(mesh);return mesh;};
        function rib(a,b,s){const A=new T.Vector3(a[0],a[1],s*.043),B=new T.Vector3(b[0],b[1],s*.043),v=B.clone().sub(A);
          const beam=hardware(.065,v.length(),.023,0,0,0);beam.position.copy(A).lerp(B,.5);beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());}
        for(const s of [-1,1]){
          rib([-length/2+.065,-1.12],[length/2-.065,1.12],s);
          rib([-length/2+.065,1.12],[length/2-.065,-1.12],s);
          for(const x of [-length/2+.04,length/2-.04])hardware(.055,2.38,.028,x,0,s*.043);
          for(const y of [-1.19,1.19])hardware(length-.04,.055,.028,0,y,s*.043);
        }
        for(const x of [-length*.37,length*.37])hardware(.10,.09,.075,x,-.18,.081,dark);
        hardware(length*.76,.065,.060,0,-.18,.132,steel);
        hardware(.12,.25,.016,length*.34,-.16,-.043,steel);
        hardware(.038,.038,.115,length*.34,-.105,-.095,dark);
        hardware(.15,.038,.036,length*.34-.055,-.105,-.145,steel);
        document.documentElement.dataset.hellRearDoor="ribbed-panic-bar";
      }
      doors.push({ x, z, m, side, length });
      return;
    }
    const full = layout === "hell" && type !== "high";
    const top = full ? h : 2.94;
    const skirt = layout==="hell" && type==="window";
    const base = skirt ? .35 :
      type === "high"
        ? 2.15
        : full || type === "entry"
          ? 0
          : size.identity
            ? 1.45
            : 0.32;
    if (base) {
      const lower = piece(length, 0, base);
      if (skirt) lower.name="Zoccolo opaco";
    }
    if (top < h) piece(length, 0, h - top, top, "trim");
    if (type === "entry") {
      for (let sign of [-1, 1]) {
        let m = piece(length / 2, (sign * length) / 4, top, 0, "glass", 0.04);
        blocks.pop();
        if (layout === "gasino") {
          m.material = white;
          m.userData.kind = "trim";
          m.castShadow = true;
        }
        doors.push({
          x,
          z,
          m,
          side,
          length: length / 2,
          offset: (sign * length) / 4,
          sign,
        });
      }
    } else piece(length, 0, top - base, base, "glass", 0.045);
    // The full-height entry posts already extend through the adjoining
    // window ends. Do not duplicate the top three metres of each post.
    const n = type === "entry" ? 1 : Math.ceil(length / 1.85);
    for (let i = 0; i <= n; i++){
      const offset=length*(i/n-.5);
      if(layout==="hell"&&!side&&type==="window"&&Math.abs(z-(front-.1))<.001&&
         Math.abs(Math.abs(x+offset-entry)-1)<.001)continue;
      // Project the entry mullions slightly beyond the adjacent window sill.
      piece(.075,offset,top-base,base,"solid",layout==="hell"&&type==="entry"?t+.014:t);
    }
  }
  function span(name, start, end, z, type = "wall") {
    wall(name, (start + end) / 2, z, end - start, false, type);
  }
  function side(name, x, start, end, type = "wall") {
    wall(name, x, (start + end) / 2, end - start, true, type);
  }
  function bathroom() {
    const x = left + 0.1,
      z = (-6 + split) / 2;
    if(layout==="hell"){
      const wx=.03,ww=1.42,lo=2.19,hi=2.62,z=-5.9;
      span("Bagno · retro",left,wx-ww/2,z);
      span("Bagno · retro",wx+ww/2,bathEnd,z);
      box("Bagno · sottofinestra",wx,z,ww,t,lo);
      box("Bagno · architrave finestra",wx,z,ww,t,h-hi,hi,"trim");
      const fm=new T.MeshStandardMaterial({color:0x9ca5a6,metalness:.6,roughness:.32});
      const gm=new T.MeshStandardMaterial({color:0xc2d8d8,transparent:true,opacity:.58,roughness:.45,side:T.DoubleSide});
      for(const s of [-1,1]){
        box("Telaio vasistas",wx+s*(ww/2-.022),z,.044,.19,hi-lo-.088,lo+.044,"trim").material=fm;
        box("Telaio vasistas",wx,z,ww,.19,.044,s<0?lo:hi-.044,"trim").material=fm;
      }
      const angle=.29,hy=lo+.055,hz=z+.045,sh=hi-lo-.10,sw=ww-.10;
      function sash(name,x,y,w,height,depth,mat){
        const m=box(name,wx+x,hz+y*Math.sin(angle),w,depth,height,hy+y*Math.cos(angle)-height/2,"trim");
        m.rotation.x=angle;m.material=mat;return m;
      }
      sash("Vetro vasistas aperto",0,sh/2,sw-.068,sh-.068,.018,gm);
      for(const s of [-1,1]){
        sash("Anta vasistas",s*(sw/2-.017),sh/2,.034,sh-.068,.048,fm);
        sash("Anta vasistas",0,s<0?.017:sh-.017,sw,.034,.048,fm);
      }
      sash("Maniglia vasistas",0,sh-.07,.115,.025,.048,fm).position.z+=.04;
      document.documentElement.dataset.hellRearVent="tilt-open";
    }else span("Bagno · retro", left, bathEnd, -5.9);
    side("Bagno", x, -6, z - 0.5);
    side("Bagno · finestra alta", x, z - 0.5, z + 0.5, "high");
    side("Bagno", x, z + 0.5, split);
    const doorX=size.bathDoorX;
    span("Bagno", left, doorX-.60, split);
    span("Porta bagno", doorX-.60, doorX+.60, split, "door");
    span("Bagno", doorX+.60, bathEnd, split);
    if(layout==="hell"){
      const jamb=new T.MeshStandardMaterial({color:0x555057,metalness:.28,roughness:.38});
      for(const s of [-1,1])box("Stipite bagno",doorX+s*.60,split,.038,.232,2.45,0,"trim").material=jamb;
      box("Traversa stipite bagno",doorX,split,1.238,.232,.038,2.45,"trim").material=jamb;
      box("Soglia bagno",doorX,split,1.162,.232,.014,.001,"floor").material=new T.MeshStandardMaterial({color:0x4c494d,roughness:.48,metalness:.15});
      document.documentElement.dataset.hellBathThreshold="single";
      // Side-by-side stalls at the left end, opening toward the vanity.
      // Standard suspended 30 mm laminate panels and a 22 cm foot gap.
      const face=-.78,partition=1.68,gap=.22;
      const stallMat=new T.MeshStandardMaterial({color:0x85898a,roughness:.7});
      const metal=new T.MeshStandardMaterial({color:0xb8bfc2,metalness:.7,roughness:.32});
      function panel(name,x,z,w,d,height=partition){
        const m=box(name,x,z,w,d,height,gap);m.material=stallMat;return m;
      }
      function post(x,z){
        box("Montante separé",x,z,.038,.038,1.96,0,"trim").material=metal;
        box("Piede separé",x,z,.092,.092,.025,0,"trim").material=metal;
      }
      panel("Separazione WC",(-2.30+face)/2,-4.50,face+2.30,.030);
      for(const z of [-5.72,-4.64,-4.36,-3.28]){
        panel("Fronte separé",face,z,.030,.26);
      }
      // Shared support, with two outer posts; omit redundant feet.
      post(face,-5.72);post(face,-4.50);post(face,-3.28);
      panel("Porta camerino occupato",face,-5.18,.030,.82,1.61).material=new T.MeshStandardMaterial({color:hellRed,roughness:.35});
      box("Maniglia camerino",face+.044,-4.84,.045,.10,.045,1.03,"trim").material=metal;
      // The public cubicle at Z=-3.82 has no door.
      document.documentElement.dataset.hellBathDoorX=doorX.toFixed(2);
      document.documentElement.dataset.hellStallGap=gap.toFixed(2);
      document.documentElement.dataset.hellStallThickness="0.03";
      document.documentElement.dataset.hellStallLayout="side-by-side";
      document.documentElement.dataset.hellBathStalls="2";
      document.documentElement.dataset.hellBathWidth=(bathEnd-left).toFixed(2);
      document.documentElement.dataset.hellPublicWcDoor="none";
      document.documentElement.dataset.hellDressingDoor="closed";
    }
  }
  function storage() {
    side("Divisorio", bathEnd, -6, split);
    const doorL=layout==="hell"?3.20:2.2,doorR=layout==="hell"?4.40:3.6;
    span("Magazzino", bathEnd, doorL, split);
    span("Porta magazzino", doorL, doorR, split, "door");
    span("Magazzino", doorR, 7.5, split);
    if(layout==="hell"){
      const jamb=new T.MeshStandardMaterial({color:0x555057,metalness:.28,roughness:.38});
      for(const x of [doorL,doorR])box("Stipite magazzino",x,split,.038,.232,2.45,0,"trim").material=jamb;
      box("Traversa stipite magazzino",(doorL+doorR)/2,split,doorR-doorL+.038,.232,.038,2.45,"trim").material=jamb;
      document.documentElement.dataset.hellStorageDoor=((doorL+doorR)/2).toFixed(2);
      document.documentElement.dataset.hellMatchingDoors="true";
    }
    const loadingL=layout==="hell"?2.2:1.7,loadingR=layout==="hell"?3.8:3.3;
    span("Magazzino", bathEnd, loadingL, -5.9);
    span("Scarico", loadingL, loadingR, -5.9, "door");
    span("Magazzino", loadingR, 7.5, -5.9);
    side("Magazzino", 7.4, -6, -5);
    if(layout==="hell")box("Architrave accesso rimessa",7.4,-4.25,t,1.5,h-2.45,2.45,"trim");
    else side("Accesso rimessa", 7.4, -5, -3.5, "door");
    side("Magazzino", 7.4, -3.5, split);
  }
  function garage() {
    const x = 7.5 + gw / 2,
      z = garageFront - gd / 2;
    box("Rimessa", x, z, gw, gd, 0.18, -0.18, "floor");
    const opening=layout==="hell" ? gw-.6 : 4;
    if (layout === "hell") {
      for (const sign of [-1, 1])
        wall("Uscita lavaggio", x + sign * (gw+opening)/4, -5.4, (gw-opening)/2);
      box("Architrave lavaggio", x, -5.4, opening, 0.2, 0.3, 3.1, "trim");
      for (const depth of [-4.6, -2.5, -0.4]) {
        box("Portale lavaggio", x, depth, 4, 0.32, 0.23, 2.77, "trim");
        for (const s of [-1, 1])
          box("Montante lavaggio", x + s * 1.9, depth, 0.2, 0.32, 2.77);
      }
    } else wall("Rimessa", x, -5.4, gw);
    wall("Rimessa", 7.4 + gw, z, gd, true);
    for (const sign of [-1, 1])
      wall(
        "Rimessa · portale",
        x + (sign * (gw + opening)) / 4,
        garageFront - 0.1,
        (gw - opening) / 2,
      );
    box("Architrave rimessa", x, garageFront - 0.1, opening, t, 0.3, 3.1, "trim");
    roof("Tetto rimessa", x, z, gw, gd);
  }
  function counter() {
    function fixture(name, x, z, ...args) {
      return box(name, x, z + shift, ...args);
    }
    if (layout==="hell") {
      // One operator. Leave 1.20 m between the edges of the two worktops.
      const x=5.94, width=2.64, front=.43, rear=-1.55;
      function roundedCounter(name,w,d,height,bottom,kind="solid"){
        const m=fixture(name,x,front,w,d,height,bottom,kind);
        const a=w/2,b=d/2,r=Math.min(.29,d*.46),s=new T.Shape();
        s.moveTo(-a+r,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
        s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI,false);s.closePath();
        m.geometry=new T.ExtrudeGeometry(s,{depth:height,bevelEnabled:false,curveSegments:5}).rotateX(-Math.PI/2);
        m.scale.set(1,1,1);m.position.y=bottom;
        if(kind==="solid"){
          const i=blocks.findIndex(b=>b.m===m);if(i>=0)blocks.splice(i,1);
          // Cover the flat part plus five small strips at the curved end.
          blocks.push({x:x+r/2,z:front+shift,a:a-r/2,b,m});
          for(let j=0;j<5;j++){
            const l=r*j/5,u=r*(j+1)/5,reach=Math.sqrt(Math.max(0,r*r-(r-u)**2));
            const zmin=front+shift-b,zmax=front+shift+b-r+reach;
            blocks.push({x:x-a+(l+u)/2,z:(zmin+zmax)/2,a:(u-l)/2,b:(zmax-zmin)/2,m});
          }
        }
      }
      roundedCounter("Bancone",width-.08,.68,.85,.11);
      roundedCounter("Zoccolo banco",width-.16,.60,.11,0);
      roundedCounter("Profilo banco",width-.03,.72,.035,.905,"trim");
      roundedCounter("Piano banco",width,.78,.07,.96);
      fixture("Retrobanco",x,rear,width-.08,.68,.85,.11);
      fixture("Zoccolo banco",x,rear,width-.16,.60,.11);
      fixture("Profilo banco",x,rear,width-.03,.72,.035,.905,"trim");
      fixture("Piano banco",x,rear,width,.78,.07,.96);
      const ribs=new T.InstancedMesh(cube,white,17);
      for(let i=0;i<14;i++){
        const matrix=new T.Matrix4().makeScale(.145,.735,.04);
        matrix.setPosition((i-5.5)*.158,0,.345);ribs.setMatrixAt(i,matrix);
      }
      for(let j=0;j<3;j++){
        const a=-Math.PI/2+(j+.5)*Math.PI/6,r=.29;
        const matrix=new T.Matrix4().compose(new T.Vector3(-1.28+r+(r+.015)*Math.sin(a),0,.34-r+(r+.015)*Math.cos(a)),
          new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(.13,.735,.04));
        ribs.setMatrixAt(14+j,matrix);
      }
      document.documentElement.dataset.hellRoundedCounter="true";
      ribs.position.set(x,.51,front+shift);
      ribs.name="Doghe banco";ribs.userData.kind="trim";
      scene.add(ribs);parts.push(ribs);
      // The separate hot-dog machine occupies this rear worktop; no duplicate warmer.
      fixture("Caffè",5.27,rear-.16,.87,.27,.68,1.03);
      for(const y of [1.03,1.53])fixture("Caffè",5.27,rear+.09,.87,.46,.09,y);
      for(const dx of [-.2,.2])fixture("Gruppo caffè",5.27+dx,rear+.15,.11,.11,.13,1.41);
      const hinge=front-.39, span=front-rear-.78-.02;
      const flap=fixture("Ribalta",4.92,hinge-span/2,.6,span,.07,.96);
      flap.geometry=cube.clone().translate(0,0,-.5);
      flap.position.z=hinge+shift;
      return flap;
    }
    function bench(name, x, z, w, d) {
      fixture(name, x, z, w, d, 0.96);
      fixture(name, x, z, w + 0.09, d + 0.09, 0.07, 0.96);
    }
    if (layout === "fossil") {
      // The short arm meets the exterior sill. Serve walk-ins on the long arm.
      bench("Bancone", 4.58, 1.66, 1.6, 0.68);
      bench("Bancone · ritorno", 5.04, 2.38, 0.68, 0.76);
      bench("Banco ritiro", 6.34, 2.42, 1.92, 0.68);
    } else {
      bench("Bancone", 5.54, 1.25, 3.52, 0.68);
      bench("Bancone · ritorno", 4.12, 0.52, 0.68, 0.78);
    }
    bench("Retrobanco", 5.57, -1.55, 3.38, 0.67);
    fixture("Scaldavivande", 6.45, -1.56, 1, 0.49, 0.5, 1.03);
    fixture(
      "Sportello scaldavivande",
      6.45,
      -1.29,
      0.83,
      0.04,
      0.37,
      1.09,
      "glass",
    );
    fixture("Caffè", 4.6, -1.72, 0.87, 0.27, 0.68, 1.03);
    for (let y of [1.03, 1.53])
      fixture("Caffè", 4.6, -1.47, 0.87, 0.46, 0.09, y);
    for (let x of [4.4, 4.8])
      fixture("Gruppo caffè", x, -1.4, 0.11, 0.11, 0.13, 1.41);
    if (layout === "fossil")
      bench("Bancone · ingresso staff", 4.12, 0.725, 0.68, 1.19);
    let flap = fixture("Ribalta", 4.12, -0.49, 0.68, 1.23, 0.075, 0.95);
    flap.geometry = cube.clone().translate(0, 0, -0.5);
    flap.position.z = 0.13 + shift;
    return flap;
  }
  // Keep the wash bay at driveway level. Lift the complete shop with its doors.
  const walk = layout === "hell" ? 1.2 : 0;
  const shopLevel = walk ? pavement + 0.12 : 0;
  // Rounded front-left glass corner. The glass is one curved mesh, not a series
  // of 45-degree walls. Collision and camera bounds follow its 12 small facets.
  function roundedHellWindow(){
    const radius=hellCornerRadius,cx=left+.1+radius,cz=front-.1-radius,n=12;
    const base=box("Zoccolo opaco",cx,cz,1,1,1,0,"trim");
    base.geometry=cornerPlinth(radius,.2,.35);base.position.y=0;
    const mat=glass.clone();mat.side=T.DoubleSide;
    const pane=new T.Mesh(new T.CylinderGeometry(radius,radius,1,n,1,true,-Math.PI/2,Math.PI/2),mat);
    pane.name="Vetrata curva nightclub";pane.userData.kind="glass";pane.userData.hellCorner={radius,segments:n};
    pane.scale.y=h-.35;pane.position.set(cx,.35+(h-.35)/2,cz);scene.add(pane);parts.push(pane);
    pane.userData.cameraBounds=[];
    for(let i=0;i<n;i++){
      const a=-Math.PI/2+i*Math.PI/(2*n),b=a+Math.PI/(2*n);
      const x0=cx+radius*Math.sin(a),z0=cz+radius*Math.cos(a);
      const x1=cx+radius*Math.sin(b),z1=cz+radius*Math.cos(b);
      const x=(x0+x1)/2,z=(z0+z1)/2,w=Math.abs(x1-x0)/2+.10,d=Math.abs(z1-z0)/2+.10;
      blocks.push({x,z,a:w,b:d,m:pane});
      pane.userData.cameraBounds.push(new T.Box3(new T.Vector3(x-w,shopLevel,z-d),new T.Vector3(x+w,shopLevel+h,z+d)));
    }
    // Two tangent end posts are provided by the adjacent straight windows.
    // The curved glass is held by two intermediate, slender vertical mullions.
    for(const a of [-Math.PI/3,-Math.PI/6]){
      const x=cx+radius*Math.sin(a),z=cz+radius*Math.cos(a);
      const post=box("Vetrata curva · montante",x,z,.065,.065,h-.35,.35,"trim");
      post.rotation.y=a;
    }
    document.documentElement.dataset.hellRoundedCorner=String(n);
  }
  function architecture() {
    const first = parts.length;
    const x = 7.5 - width / 2,
      z = front - depth / 2;
    const shopFloor=box("Negozio", x, z, width, depth, 0.18, -0.18, "floor");
    if(layout==="hell"){
      shopFloor.geometry=cornerFloor(width,depth,.18);shopFloor.scale.set(1,1,1);shopFloor.position.y=-.18;
      // Fill the portion removed from the shop with pavement at the same level.
      const fill=box("Marciapiede",left+hellFloorCornerRadius,front-hellFloorCornerRadius,1,1,1,0,"floor");
      fill.geometry=cornerPavement(.18);fill.position.y=-.18;
      span("Vetrata frontale",left+.1+hellCornerRadius,entry-1,front-.1,"window");
      roundedHellWindow();
    }else span("Vetrata frontale", left, entry - 1, front - 0.1, "window");
    span("Ingresso", entry - 1, entry + 1, front - (layout==="hell" ? .045 : .1), "entry");
    if (layout === "fossil") {
      const x = 6.34,
        z = front - 0.1;
      span("Vetrata diner", entry + 1, x - 0.93, z, "window");
      span("Spalla ritiro", x + 0.93, 7.5, z);
      box("Sottofinestra ritiro", x, z, 1.86, 0.2, 0.96);
      box("Sopraluce ritiro", x, z, 1.86, 0.2, h - 2.1, 2.1, "trim");
      hatch = box(
        "Ritiro al finestrino",
        x,
        z,
        1.86,
        0.045,
        1.07,
        1.03,
        "trim",
      );
      hatch.material = glass;
      hatch.castShadow = false;
      for (const sign of [-1, 1])
        box(
          "Telaio ritiro",
          x + sign * 0.9,
          z,
          0.065,
          0.24,
          1.07,
          1.03,
          "trim",
        );
      box("Piano ritiro", x, front + 0.075, 1.95, 0.55, 0.07, 0.96);
      box("Visiera ritiro", x, front + 0.43, 2.28, 1.06, 0.17, 2.65, "trim");
    } else span("Vetrata frontale", entry + 1, 7.5, front - 0.1, "window");
    side("Vetrata area tematica", left + 0.1, split, layout==="hell"?front-.1-hellCornerRadius:front, "window");
    side("Negozio", 7.4, split, garageFront);
    side("Vetrata destra", 7.4, garageFront, front, "window");
    if (size.roadside) {
      box(
        "Architrave ingresso",
        entry,
        front + 0.16,
        2.4,
        0.48,
        0.29,
        3.02,
        "trim",
      );
      for (const sign of [-1, 1]) {
        box(
          "Stipite ingresso",
          entry + sign * 1.1,
          front - (layout==="hell" ? .075 : .065),
          0.16,
          layout==="hell" ? .29 : .27,
          3.02,
          0,
          "trim",
        );
      }
    }
    roof("Tetto negozio", x, z, width, depth);
    bathroom();
    storage();
    if (!walk) {
      garage();
      return counter();
    }
    const flap = counter();
    for (const part of parts.slice(first)) part.position.y += shopLevel;
    garage();
    return flap;
  }
  const slabs = [];
  function sidewalk() {
    const concrete = new T.MeshStandardMaterial({color:layout==='hell'?0xaaa8a0:0xe1ddd3, roughness:0.94});
    const edge = new T.MeshStandardMaterial({color:layout==='hell'?0xe2ddd1:0x99978f, roughness:0.95});
    const right = left + width, outer = right + gw;
    function slab(l, r, back, end, top = shopLevel) {
      const bottom = back < -6 ? -0.75 : pavement;
      slabs.push({l,r,back,end,top});
      const m = box("Marciapiede", (l+r)/2, (back+end)/2, r-l, end-back,
                    top-bottom, bottom, "floor");
      m.material = concrete;
    }
    slab(left-walk, right+walk, front, front+walk);
    slab(left-walk, left, -6, front);
    slab(right, right+walk, garageFront, front);
    slab(outer, outer+walk, -6, garageFront);
    // Retaining base matches the existing rear landing, leaving the ramp clear.
    slab(left-walk, 1.3, layout==="hell"?-8.55:-6-walk, -6, 0);
    // Leave enough depth for a pedestrian to clear the existing tank pipe.
    slab(layout==="hell"?5.4:3.7, right, layout==="hell"?-8.55:-6-walk, -6, 0);
    // Flush border and expansion joints share a single mesh.
    const lines = [];
    function strip(x,z,w,d) {
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,y=shopLevel+.001;
      lines.push(a,y,c,a,y,e,b,y,e,a,y,c,b,y,e,b,y,c);
    }
    strip((left+right)/2,front+walk-.06,width+2*walk,.12);
    strip(left-walk+.06,(front-6)/2,.12,front+6);
    strip(right+walk-.06,(front+garageFront)/2,.12,front-garageFront);
    strip(outer+walk-.06,(garageFront-6)/2,.12,garageFront+6);
    for(let i=0;i<=6;i++) strip(left+i*width/6,front+walk/2,.016,walk);
    for(let i=1;i<=5;i++) {
      const z=front-i*depth/5;
      strip(left-walk/2,z,.016,walk);
      if(z> -6 && z<garageFront) strip(outer+walk/2,z,.016,walk);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(lines,3));
    geometry.computeVertexNormals();
    const joints = new T.Mesh(geometry,edge);
    joints.name="Giunti marciapiede";
    joints.receiveShadow=true;
    joints.userData.kind="floor";
    scene.add(joints);
    parts.push(joints);
  }
  // Western return grade follows the author's orange outline.
  const westReturn={left:-22,right:-3.7,top:-6,bottom:-14.5};
  function returnGrade(z){return -.75*T.MathUtils.clamp((westReturn.top-z)/(westReturn.top-westReturn.bottom),0,1);}
  function onReturn(x,z){return layout==="hell"&&(x<westReturn.right||x>=ramp+1.8)&&z<westReturn.top&&z>westReturn.bottom;}
  function terrain() {
    const lot=box("Piazzale", 0, 27, 120, 66, 0.25, pavement - 0.25, "floor");
    const rear=box("Sbancamento", 0, -20, 120, 28, 0.25, -1, "floor");
    if(layout==="hell"){
      // Keep both pick surfaces for Parker. The visible desert is cut to
      // the actual asphalt outline, without a second sand layer below it.
      lot.material=rear.material=new T.MeshBasicMaterial({visible:false});
      function surround(shape,centerZ,y,far){
        const contour=shape.getPoints().map(v=>new T.Vector2(v.x,v.y-centerZ));
        const points=[new T.Vector2(-220,6),new T.Vector2(220,6),
          new T.Vector2(220,-far),new T.Vector2(-220,-far)];
        // The front apron shares a straight boundary with the shoulder.
        // The rear outline has an irregular return on that side instead.
        if(far>0)points.splice(1,0,...contour.slice(1).reverse());
        const desert=new T.Shape(points);
        if(far<0)desert.holes.push(new T.Path(contour));
        const geo=new T.ShapeGeometry(desert).rotateX(-Math.PI/2);
        const sand=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xc9a47a,roughness:1}));
        sand.position.y=y;sand.receiveShadow=true;sand.name="Sabbia · perimetro piazzale";scene.add(sand);
      }
      const cv=document.createElement("canvas");cv.width=1024;cv.height=512;
      const c=cv.getContext("2d");c.fillStyle="#83817d";c.fillRect(0,0,1024,512);
      let seed=8129;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      for(let i=0;i<6500;i++){const x=rand()*1024,y=rand()*512;c.fillStyle=i%2?"rgba(70,67,61,.045)":"rgba(214,203,182,.055)";c.fillRect(x,y,1+rand()*5,1+rand()*4);}
      for(let i=0;i<22;i++){const x=rand()*1024,y=rand()*512,w=18+rand()*78,d=12+rand()*44;
       c.fillStyle=i%3?"rgba(72,73,71,.16)":"rgba(175,166,148,.15)";c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.82,y-3);c.lineTo(x+w,y+d*.65);c.lineTo(x+w*.69,y+d);c.lineTo(x+3,y+d*.9);c.closePath();c.fill();}
      dust(c);
      const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      // Keep driveway frontage and parking geometry fixed; chip the desert-facing sides only.
      const outline=new T.Shape();outline.moveTo(-24,13.05);outline.lineTo(24,13.05);
      for(let j=1;j<=26;j++){const v=13.05-j*26.1/26;outline.lineTo(24+7*T.MathUtils.smoothstep(8-v,0,10)-(j===26?0:.05+rand()*.36),v);}
      outline.lineTo(-24,-13.05);
      for(let j=1;j<=26;j++){const v=-13.05+j*26.1/26;outline.lineTo(-24+(j===26?0:.05+rand()*.36),v);}
      outline.closePath();
      surround(outline,7.05,pavement+.002,20.1);
      const surfaceGeo=new T.ShapeGeometry(cutApron(outline)),pos=surfaceGeo.attributes.position,uv=surfaceGeo.attributes.uv;
      for(let j=0;j<pos.count;j++)uv.setXY(j,(pos.getX(j)+24)/55,(pos.getY(j)+13.05)/26.1);
      surfaceGeo.rotateX(-Math.PI/2);
      const asphalt=new T.Mesh(surfaceGeo,new T.MeshStandardMaterial({map:tex,roughness:.99}));
      asphalt.position.set(0,pavement+.002,7.05);asphalt.receiveShadow=true;asphalt.name="Piazzale · asfalto vissuto";scene.add(asphalt);
      // Rear service apron at the lower datum; the ramp and stairs remain unchanged.
       const rearOutline=new T.Shape();rearOutline.moveTo(-22,6.8);rearOutline.lineTo(22,6.8);
       for(let j=1;j<=18;j++){const v=6.8-j*13.6/18;rearOutline.lineTo(22-(.15+rand()*.36),v);}
       for(let j=1;j<=32;j++)rearOutline.lineTo(22-j*44/32,-6.8+rand()*.28);
       for(let j=1;j<=18;j++)rearOutline.lineTo(-22+rand()*.35,-6.8+j*13.6/18);
       rearOutline.closePath();surround(rearOutline,-12.8,-.748,-220);const rg=new T.ShapeGeometry(rearOutline),rp=rg.attributes.position,ru=rg.attributes.uv;
       for(let j=0;j<rp.count;j++)ru.setXY(j,(rp.getX(j)+22)/44,(rp.getY(j)+6.8)/13.6);rg.rotateX(-Math.PI/2);
       const rearAsphalt=new T.Mesh(rg,asphalt.material);rearAsphalt.position.set(0,-.748,-12.8);rearAsphalt.receiveShadow=true;rearAsphalt.name="Piazzale asfaltato di servizio";scene.add(rearAsphalt);
       // Actual inclined slab meets both upper and lower asphalt datums.
       const {left,right,top:zTop,bottom:zBottom}=westReturn;
       // Continue the slope in sand beyond the paved returns.
       for(const [wL,wR,side] of [[left,right,"ovest"],[ramp+1.8,24,"est"],[-220,left,null],[24,220,null]]){
       const end=-.748;
       const points=[wL,-.003,zTop,wR,-.003,zTop,wL,end,zBottom,wR,end,zBottom];
       const rise=new T.BufferGeometry();rise.setAttribute("position",new T.Float32BufferAttribute(points,3));
       rise.setAttribute("uv",new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));rise.setIndex([0,1,2,1,3,2]);rise.computeVertexNormals();
       const grade=new T.Mesh(side==="est"?cutGrade(wL,wR,zTop,zBottom,end):rise,side?asphalt.material:new T.MeshStandardMaterial({color:0xc9a47a,roughness:1}));grade.name=side?"Raccordo carrabile "+side+" · salita asfaltata":"Raccordo sabbioso";grade.receiveShadow=true;grade.userData.kind="floor";scene.add(grade);parts.push(grade);
       }
       document.documentElement.dataset.hellReturnGrade="both-0.75-to-0";
       document.documentElement.dataset.hellRearAsphalt="44x13.6";
       document.documentElement.dataset.hellAsphalt="worn";
    }
    if(layout==="hell"){
      for(const [a,b] of [[westReturn.right,ramp-1.8]])box("Dislivello",(a+b)/2,-5.99,b-a,.02,.74,-.75,"floor");
    }else box("Dislivello", 0, -5.99, 120, 0.02, 0.74, -0.75, "floor");
    if (ramp != null) {
      const road = box(
        "Rampa carrabile",
        ramp,
        -9.75,
        3.6,
        Math.hypot(7.5, 0.75),
        0.1,
        -0.475,
        "floor",
      );
      road.rotation.x = -Math.atan(0.1);
      if(layout==="hell"){
        const cv=document.createElement("canvas");cv.width=cv.height=128;const ctx=cv.getContext("2d");
        ctx.fillStyle="#818b90";ctx.fillRect(0,0,128,128);
        for(let j=0;j<4;j++)for(let q=0;q<4;q++){
          ctx.save();ctx.translate(q*32+16,j*32+16);ctx.rotate((j+q)%2?Math.PI/4:-Math.PI/4);
          ctx.fillStyle="#57636a";ctx.fillRect(-3,-11,6,22);ctx.fillStyle="#b1babd";ctx.fillRect(-2,-11,3,20);ctx.restore();
        }
        const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(10,20);
        road.material=new T.MeshStandardMaterial({map:tex,metalness:.42,roughness:.59});road.userData.preserveFinish=true;
        const skirtMat=new T.MeshStandardMaterial({color:0x67737a,metalness:.44,roughness:.63});
        const shape=new T.Shape();shape.moveTo(-13.5,-.75);shape.lineTo(-6,-.75);shape.lineTo(-6,0);shape.closePath();
        for(const s of [-1,1]){
          const geo=new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:false});geo.rotateY(-Math.PI/2);
          const panel=new T.Mesh(geo,skirtMat);panel.position.x=ramp+s*1.78+.04;panel.name="Fianco chiuso rampa";scene.add(panel);
        }
        document.documentElement.dataset.hellRamp="metal-closed";
      }
      for (const s of [-1, 1]) {
        const edge = box(
          "Bordo rampa",
          ramp + s * 1.8,
          -9.75,
          0.12,
          7.54,
          0.18,
          -0.385,
        );
        edge.rotation.x = road.rotation.x;
        if(layout==="hell"){
          // Individual painted steel sections follow the ramp gradient on all faces.
          const colors=[0xc82b2c,0xe5c42e].map(color=>new T.MeshStandardMaterial({color,roughness:.72}));
          edge.material=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
          edge.userData.preserveFinish=true;edge.castShadow=false;
          const n=12,seg=7.54/n,axis=new T.Vector3(0,0,1).applyEuler(edge.rotation);
          for(let j=0;j<n;j++){const m=new T.Mesh(new T.BoxGeometry(.12,.18,seg-.002),colors[j%2]);m.position.copy(edge.position).addScaledVector(axis,(j-(n-1)/2)*seg);m.rotation.copy(edge.rotation);m.castShadow=m.receiveShadow=true;m.name="Cordolo rampa · "+(j%2?"giallo":"rosso");scene.add(m);}
          document.documentElement.dataset.hellRampCurb="red-yellow";
        }
      }
    }
    const landing=size.landingDepth??1.7,extra=landing-1.7,stairsX=size.stairsX??2.5;
    if(layout==="hell"){
      box("Pianerottolo continuo",3.35,-6-landing/2,4.1,landing,.75,-.75,"floor");
      document.documentElement.dataset.hellLanding="2.55";
      // Complete the stair-side wing, preserving the 3.60 m ramp opening.
       box("Pianerottolo ala lavaggio sinistra",(7.5+ramp-1.8)/2,-6-landing/2,ramp-1.8-7.5,landing,.75,-.75,"floor");
       document.documentElement.dataset.hellLandingContinuous="stairs-only";
    }else box("Pianerottolo",2.5,-6-landing/2,2.4,landing,.75,-.75,"floor");
    for (let i = 0; i < 4; i++)
      box(
        "Gradino " + (i + 1),
        stairsX,
        -7.9 - extra - i * 0.4,
        2.4,
        0.4,
        0.6 - i * 0.15,
        -0.75,
        "floor",
      );
  }
  function ground(x, z) {
    if (walk) {
      if (x >= left && x <= left+width && z >= -6 && z <= front) return shopLevel;
      for (const s of slabs)
        if (x>=s.l && x<=s.r && z>=s.back && z<=s.end) return s.top;
    }
    if (z >= -6) return 0;
    if(onReturn(x,z))return returnGrade(z);
    if (ramp != null && Math.abs(x - ramp) < 1.8)
      return Math.max(-0.75, (z + 6) * 0.1);
    x *= mirror;
    if(layout==="hell"&&x>=left-walk&&x<=ramp-1.8&&z>=-8.55&&z<=-6)return 0;
    if (Math.abs(x - (size.stairsX??2.5)) > 1.2) return -0.75;
    return -0.15 * Math.min(5, Math.max(0, 1 + Math.floor((-z - 6 - (size.landingDepth??1.7)) / 0.4)));
  }
  function canopy() {
    const { canopyWidth = 13, frontOverhang = 3, rearOverhang = 4 } = size;
    const start = pumpZ - frontOverhang,
      end = lane + rearOverhang;
    const chip = layout === "gasino";
    // Move the entire disc off the diesel island, keeping both dispensers covered.
    const cx = chip ? -1.45 : 0,
      cz = (start + end) / 2 - (chip ? 0.24 : 0);
    roof("Pensilina", cx, cz, canopyWidth, end - start, canopyHeight);
    if (chip) return pedestal(box, cx, cz, canopyHeight);
    if (layout === "exx")
      return spine(box, start, end, pumpZ, lane, canopyHeight);
    if (layout === "fossil") {
      for (const station of [pumpZ + 2.96, lane + 3.45])
        forks(box, station, canopyHeight);
      return;
    }
    const support = layout === "hell" ? 2.3 : Math.min(5, canopyWidth / 2 - 1);
    for (const x of [-support, support])
      for (const z of (layout==="hell"?[lane-2.6,lane+2.6]:[pumpZ + Math.min(4, size.gap - 2.9), lane + 2.9])) {
        const columnTop=canopyHeight-(size.roadside?.78:.32);
        if(layout==="hell"){
          const m=box("Pilastro",x,z,.46,.46,columnTop-pavement-.12,pavement+.12);
          m.userData.hellIslandColumn=true;
        }else column(box,"Pilastro",x,z,.46,.46,columnTop);
        if (size.roadside) {
          const collar = box(
            "Raccordo pilastro",
            x,
            z,
            1,
            1,
            0.46,
            canopyHeight - 0.78,
            "trim",
          );
          collar.geometry = new T.CylinderGeometry(0.74, 0.33, 1, 4).rotateY(
            Math.PI / 4,
          );
        }
        const cap = 1.15;
        box("Capitello", x, z, cap, cap, 0.32, canopyHeight - 0.32, "trim");
      }
  }

  // HELL pump V01: original simple geometry, flat brand panels and no added decoration meshes.
  let hellPumpPaint;
  function pumpPaint(){
    if(hellPumpPaint)return hellPumpPaint;
    const red="#c52323",yellow="#efc500",dark="#424448",cream="#fff3cd";
    const flat=c=>new T.MeshStandardMaterial({color:c,roughness:.86});
    const bodyRed=flat(red),capYellow=flat(yellow),base=flat(dark),screen=flat("#171c20"),metal=flat("#aeb0b1");
    const makeGraphic=(w,h,paint)=>{
      if(typeof document==="undefined")return bodyRed;
      const c=document.createElement("canvas");c.width=w;c.height=h;
      const g=c.getContext("2d");paint(g,w,h);
      const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
      return new T.MeshStandardMaterial({map:tx,roughness:.88});
    };
    function poly(g,points,color){g.fillStyle=color;g.beginPath();for(let i=0;i<points.length;i++){const p=points[i];if(i)g.lineTo(...p);else g.moveTo(...p)}g.closePath();g.fill()}
    function label(g,s,x,y,px,color){g.fillStyle=color;g.font="900 "+px+"px Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y)}
    function lower(auto){return makeGraphic(384,448,(g,w,h)=>{
      g.fillStyle=red;g.fillRect(0,0,w,h);
      poly(g,[[0,h],[0,212],[49,134],[42,258],[109,178],[143,266],[213,110],[205,247],[276,171],[297,262],[384,130],[384,h]],yellow);
      if(auto){
        g.fillStyle=dark;g.fillRect(24,277,336,147);
        label(g,"TRY ALPHA MALE!",192,310,30,yellow);
        label(g,"69 OCTANE",192,351,36,cream);
        label(g,"PREMIUM FUEL",192,391,21,yellow);
      }else{
        g.fillStyle=dark;g.fillRect(32,309,320,104);
        label(g,"DIESEL",192,361,47,yellow);
      }
    })}
    function upper(auto,satellite){return makeGraphic(512,384,(g,w,h)=>{
      g.fillStyle=red;g.fillRect(0,0,w,h);
      g.fillStyle=yellow;g.fillRect(0,0,w,115);
      label(g,"HELL'S",w/2-24,57,58,red);
      // A deliberately tiny, flat trident pictogram.
      g.fillStyle=red;g.fillRect(425,18,12,79);g.fillRect(400,42,62,11);g.fillRect(400,18,10,35);g.fillRect(452,18,10,35);
      if(satellite){label(g,"DIESEL",w/2,255,57,yellow);return}
      if(auto){
        const names=["REGULAR","MACHO","ALPHA MALE"];
        names.forEach((s,i)=>label(g,s,w/2+(i-1)*142,285,i===2?18:23,cream));
      }else label(g,"DIESEL",w/2,285,32,cream);
    })}
    const autoLower=lower(true),dieselLower=lower(false),autoUpper=upper(true,false),dieselUpper=upper(false,false),satUpper=upper(false,true);
    const faces=panel=>[bodyRed,bodyRed,capYellow,bodyRed,panel,panel];
    hellPumpPaint={red:bodyRed,yellow:capYellow,base,screen,metal,autoBody:faces(autoLower),dieselBody:faces(dieselLower),autoHead:faces(autoUpper),dieselHead:faces(dieselUpper),satHead:faces(satUpper)};
    return hellPumpPaint;
  }

  function pump(
    name,
    z,
    { width = 0.88, faces = [-1, 1], satellite = false } = {},
  ) {
    const top = satellite ? 1.27 : 1.72;
    const edge = width / 2;
    const hp=layout==="hell"?pumpPaint():null,auto=name==="Bifacciale auto";
    const plinth=box(name, 0, z, width + 0.86, 0.76, 0.12);
    const body=box(name, 0, z, width - 0.08, 0.44, 0.88, 0.12);
    const head=box(name, 0, z, width, 0.51, top - 1.06, 1);
    const cap=box(name, 0, z, width + 0.06, 0.55, 0.06, top - 0.06);
    if(hp){plinth.material=hp.base;body.material=auto?hp.autoBody:hp.dieselBody;head.material=auto?hp.autoHead:satellite?hp.satHead:hp.dieselHead;cap.material=hp.yellow;body.userData.pumpSkin="hell-v01";}
    for (const s of faces) {
      if (!satellite) {
        const display=box(name, 0, z + s * 0.264, width * 0.67, 0.025, 0.23, 1.235);
        if(hp){
          display.material=hp.screen;
          for(const i of auto?[-1,0,1]:[0]){
            const button=box(name,i*width*.277,z+s*.265,auto?width*.19:width*.22,.03,.046,1.055);
            button.material=hp.yellow;
          }
        }else{
          box(name, 0, z + s * 0.28, width * 0.52, 0.06, 0.035, 1.135);
          for (let i = -1; i <= 1; i++)
            box(name, i * 0.105, z + s * 0.265, 0.074, 0.03, 0.046, 1.055);
        }
      }
      const high = top - 0.16;
      const points = [
        [edge, high],
        [edge + 0.25, high - 0.19],
        [edge + 0.3, 0.46],
        [edge + 0.19, 0.28],
        [edge + 0.08, 0.45],
        [edge + 0.08, 0.94],
      ];
      const hose = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            points.map(([x, y]) => new T.Vector3(s * x, y, z + s * 0.1)),
          ),
          22,
          0.022,
          6,
        ),
        hp?hp.screen:white,
      );
      hose.name = name;
      hose.castShadow = true;
      scene.add(hose);
      parts.push(hose);
      const grip=box(name, s * (edge + 0.066), z + s * 0.1, 0.074, 0.095, 0.23, 0.91);
      const tip=box(name, s * edge, z + s * 0.1, 0.18, 0.1, 0.07, 1.11);
      if(hp){grip.material=hp.screen;tip.material=hp.metal;}
    }
  }
  function truck(z) {
    const name = "Autoarticolato";
    const shorten = size.truckShorten ?? 0;
    const targetHeight = size.truckHeight ?? 4.2;
    const widthScale = size.truckWidthScale ?? 1;
    // Scale transverse positions and widths together so the wheels, tanks and collision boxes stay aligned.
    function truckBox(label,x,pz,w,d,h,y=0) {
      return box(label,x,z+(pz-z)*widthScale,w,d*widthScale,h,y);
    }
    // Keep wheels round and the tractor/tank position fixed; shorten the trailer at the rear.
    const mapY = y => y <= 1.08 ? y : 1.08 + (y - 1.08) * (targetHeight - 1.08) / (4.2 - 1.08);
    function body(x, w, d, h, y) {
      truckBox(name, x, z, w, d, mapY(y + h) - mapY(y), mapY(y));
    }
    body(-6.5 + shorten/2, 16.15 - shorten, 2.59, 2.95, 1.15);
    body(-5 + shorten/2, 18 - shorten, 1.72, 0.48, 0.68);
    body(2.84, 2.44, 2.5, 3.1, 0.86);
    body(4.63, 1.14, 2.45, 1.52, 0.93);
    body(4.53, 0.91, 2.18, 0.97, 2.45);
    for (let x of [4.1, 5.13]) body(x, 0.09, 2.45, 0.97, 2.45);
    body(4.63, 1.12, 2.38, 0.78, 3.42);
    body(6.26, 2.12, 2.09, 1.22, 1);
    body(7.32, 0.19, 2.5, 0.44, 0.49);
    for (let s of [-1, 1]) {
      truckBox("Serbatoio", 2.95, z + s * 1.03, 1.85, 0.54, 0.6, 0.45);
      truckBox("Specchio", 5, z + s * 1.41, 0.2, 0.34, mapY(2.95) - mapY(2.45), mapY(2.45));
      for (let x of [-12.9 + shorten, -11.65 + shorten, -0.95, 0.36, 5.85]) {
        let wheel = truckBox("Ruota", x, z + s * 1.03, 1.08, 0.46, 1.08);
        wheel.geometry = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(
          Math.PI / 2,
        );
        let hub = truckBox("Mozzo", x, z + s * 1.28, 0.59, 0.08, 0.59, 0.245);
        hub.geometry = wheel.geometry;
      }
    }
  }
  terrain();
  if (walk) sidewalk();
  const flap = architecture();
  canopy();
  if (walk) fitHell(scene, size, roofs, blocks, parts);
  let pumpReady=Promise.resolve(null);
  if(layout==="hell"){
    const positions=[{z:pumpZ,label:"Auto"},{z:lane-2.6,label:"Diesel"},{z:lane+2.6,label:"Satellite"}];
    const curbMaterial=new T.MeshStandardMaterial({color:0xd9d5c9,roughness:.92});
    const proxyMaterial=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
    // Long shared pump / column islands, with sufficient width for six impact guards.
    const islandW=6.4,islandD=1.1,islandH=.12,r=.24;
    const s=new T.Shape(),x=islandW/2,z=islandD/2;
    s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);
    s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);
    s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
    const islandGeo=new T.ExtrudeGeometry(s,{depth:islandH,bevelEnabled:false,curveSegments:5}).rotateX(-Math.PI/2);
    const guardMat=new T.MeshStandardMaterial({color:hellRed,roughness:.65,metalness:.1});
    const baseMat=new T.MeshStandardMaterial({color:0x687278,roughness:.85});
    function guard(x,z,label){
      const top=pavement+islandH,bot=top+.025,high=top+.78,half=.34,bend=.13;
      const v=(y,d)=>new T.Vector3(x,y,z+d),path=new T.CurvePath();
      path.add(new T.LineCurve3(v(bot,-half),v(high-bend,-half)));
      path.add(new T.QuadraticBezierCurve3(v(high-bend,-half),v(high,-half),v(high,-half+bend)));
      path.add(new T.LineCurve3(v(high,-half+bend),v(high,half-bend)));
      path.add(new T.QuadraticBezierCurve3(v(high,half-bend),v(high,half),v(high-bend,half)));
      path.add(new T.LineCurve3(v(high-bend,half),v(bot,half)));
      const m=new T.Mesh(new T.TubeGeometry(path,24,.048,8,false),guardMat);
      m.name="Protezione antiurto U · "+label;m.castShadow=true;m.receiveShadow=true;m.userData.kind="trim";m.userData.hellGuard=true;
      scene.add(m);parts.push(m);
      for(const d of [-half,half]){const foot=box("Piastra protezione U",x,z+d,.15,.15,.032,top,"trim");foot.material=baseMat;}
    }
    // Static contact occlusion baked once per distinct set of footprints.
    const contacts=new Map();
    function islandAO(z,index){
      const shift=globalThis.dam54?.layout?.pumpX[index]??0;
      const feet=[[shift,0,.59,.29,.21,.92]];
      for(const side of [-1,1])for(const d of [-.34,.34])
        feet.push([side*1.17,d,.075,.075,.085,.79]);
      for(const m of parts)if(m.userData.hellIslandColumn&&Math.abs(m.position.z-z)<islandD/2)
        feet.push([m.position.x,m.position.z-z,.23,.23,.19,.91]);
      const key=JSON.stringify(feet);
      if(contacts.has(key))return contacts.get(key);
      const w=512,h=96,data=new Uint8Array(w*h);
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const px=((i+.5)/w-.5)*islandW,pz=(.5-(j+.5)/h)*islandD;
        let light=1;
        for(const [cx,cz,a,b,r,strength] of feet){
          const dx=Math.max(0,Math.abs(px-cx)-a),dz=Math.max(0,Math.abs(pz-cz)-b);
          if(dx<4*r&&dz<4*r)light*=1-strength*Math.exp(-Math.sqrt(dx*dx+dz*dz)/r);
        }
        data[j*w+i]=Math.round(255*light);
      }
      const map=new T.DataTexture(data,w,h,T.RedFormat);
      map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
      map.generateMipmaps=true;
      // ExtrudeGeometry cap UVs are the original shape coordinates.
      map.repeat.set((islandW-.24)/islandW/islandW,(islandD-.24)/islandD/islandD);
      map.offset.set(.5,.5);map.needsUpdate=true;
      contacts.set(key,map);
      return map;
    }
    const proxies=positions.map(({z,label},index)=>{
      const island=box("Isola rifornimento · "+label,0,z,islandW,islandD,islandH,pavement);
      island.geometry=islandGeo;island.scale.set(1,1,1);island.position.y=pavement;island.material=curbMaterial;
      island.userData.hellIsland=true;
      const top=new T.Mesh(islandGeo,new T.MeshStandardMaterial({color:0xaaa8a0,roughness:.94,aoMap:islandAO(z,index)}));
      top.scale.set((islandW-.24)/islandW,.012,(islandD-.24)/islandD);top.position.set(0,pavement+islandH+.001,z);top.receiveShadow=true;scene.add(top);
      for(const side of [-1,1])guard(side*1.17,z,label);
      const proxy=box("HELL'S Pump 11 · "+label,0,z,1.412,.755,2.205,pavement+islandH);
      proxy.material=proxyMaterial;proxy.castShadow=false;proxy.receiveShadow=false;
      return proxy;
    });
    const bytes=Uint8Array.from(atob(TGB_HELL_PUMP_BASE64),c=>c.charCodeAt(0));
    pumpReady=new Promise((resolve,reject)=>new GLTFLoader().parse(bytes.buffer,"",g=>{
      const root=g.scene,bounds=new T.Box3().setFromObject(root),extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
      if(extent.x>islandW||extent.z>islandD)throw Error("Pump exceeds island footprint");
      pumpGraphics(root);
      root.traverse(m=>{
        if(m.material?.map && m.material.alphaTest>0){
          Object.assign(m.material,{polygonOffset:true,polygonOffsetUnits:-3,alphaToCoverage:true});
        }
      });
      const instances=positions.map(({z,label},i)=>{
        const instance=i===0?root:root.clone(true);
        instance.name="HELL'S Pump 11 · "+label;instance.userData.hellPumpInstance=true;
        const shift=globalThis.dam54?.layout?.pumpX[i]??0;
        if(Math.abs(shift)+extent.x/2>=1.10)throw Error("Pump meets guard");
        instance.position.set(shift-center.x,pavement+islandH-bounds.min.y,z-center.z);
        instance.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
        scene.add(instance);
        const proxy=proxies[i];proxy.position.x=shift;proxy.scale.copy(extent);proxy.position.y=pavement+islandH+extent.y/2;
        const block=blocks.find(b=>b.m===proxy);block.x=shift;block.a=extent.x/2;block.b=extent.z/2;
        return instance;
      });
      parkingSide(instances[0]);
      for (const s of slabs) {
        const x=(s.l+s.r)/2, z=(s.back+s.end)/2;
        if (ground(x,z)!==s.top || !free(x,z,0)) throw Error("Sidewalk blocked at "+x.toFixed(2)+","+z.toFixed(2));
      }
      if (ground(entry,front+.5)!==ground(entry,front-.5) ||
          ground(ramp,garageFront+.5)!==0) throw Error("Incorrect threshold");
      if(layout==="hell"){
         const samples=[-6,-7.7,-9.4,-11.1,-12.8,-14.5].map(z=>ground(-12,z));
         if(Math.abs(samples[0])>.001||Math.abs(samples.at(-1)+.75)>.001||samples.some((y,i)=>i&&Math.abs(y-samples[i-1]+.15)>.003))throw Error("Western return elevation mismatch");
         if(![-6,-8,-10,-12,-14,-15].every(z=>free(-12,z,ground(-12,z))))throw Error("Western return approach obstructed");
       }
       document.documentElement.dataset.hellWalk=String(slabs.length);
      document.documentElement.dataset.hellPump="11";
      document.documentElement.dataset.hellPumpCount=String(instances.length);
      document.documentElement.dataset.hellIslandCount=String(parts.filter(m=>m.userData.hellIsland).length);
      document.documentElement.dataset.hellGuardCount=String(parts.filter(m=>m.userData.hellGuard).length);
      const columns=parts.filter(m=>m.userData.hellIslandColumn);
      if(columns.length!==4||columns.some(c=>!positions.some(p=>Math.abs(p.z-c.position.z)+.23<=islandD/2&&Math.abs(c.position.x)+.23<=islandW/2)))throw Error("Canopy column outside its island");
      document.documentElement.dataset.hellIslandColumns=String(columns.length);
      resolve(instances);
    },reject));
  }else pump("Bifacciale auto", pumpZ);
  const truckLane=layout==="hell"?routes(size).lanes[3]:lane;
  let start=parts.length;
  truck(truckLane);
  const truckParts=parts.slice(start);
  for(const m of truckParts){
    m.position.x-=2.95;
    if(size.traffic){m.position.x*=-mirror;m.position.z=2*truckLane-m.position.z;if(layout==="hell")m.position.x-=4.1;}
  }
  for(const b of blocks)if(parts.indexOf(b.m)>=start){
    b.x=b.m.position.x;b.z=b.m.position.z;
  }
  if(size.traffic){
    const cab=truckParts.find(m=>m.name==="Autoarticolato"&&Math.abs(m.scale.x-2.12)<.001);
    if(!cab||cab.position.x*mirror>=0)throw Error("Truck cab must face exit");
    document.documentElement.dataset.trafficTruck="exit";
  }
  if(layout!=="hell"){
    pump("Diesel",lane-2.6,{faces:[1],width:.76});
    pump("Satellite",lane+2.6,{faces:[-1],width:.56,satellite:true});
  }
  if (mirror < 0) {
    for (const m of parts) {
      m.position.x *= -1;
      m.scale.x *= -1;
      m.rotation.z *= -1;
    }
    for (const b of blocks) b.x *= -1;
    for (const door of doors) {
      door.x *= -1;
      if (!door.side) {
        door.offset = -(door.offset || 0);
        door.sign = -(door.sign || 1);
      }
    }
  }
  // Common road access for all Station Master 04 identities. Added AFTER architecture
  // mirroring so EXX retains its mirrored building, but US traffic never reverses.
  if(size.traffic){
    const {roadZ,roadWidth,entryX,exitX,drivewayWidth}=size.traffic;
    const asphalt=new T.MeshStandardMaterial({color:layout==='hell'?0x777773:0x606468,roughness:.97});
    const apron=new T.MeshStandardMaterial({color:0x777b7b,roughness:.96});
    const shoulder=new T.MeshStandardMaterial({color:0xbab09a,roughness:1});
    const yellow=new T.MeshBasicMaterial({color:0xd9b13f});
    const whitePaint=new T.MeshBasicMaterial({color:0xe6e4dc});
    function surface(label,x,z,w,d,mat,y=.003){
      // Close the vertical seam where the raised driveways meet the road.
      const depth=layout==="hell"&&(mat===apron||mat===shoulder)?y-pavement:.012;
      const m=box(label,x,z,w,d,depth,y-depth,"floor");m.material=mat;return m;
    }
    const roadNear=roadZ-roadWidth/2,roadFar=roadZ+roadWidth/2;
    surface("Strada americana · asfalto",0,roadZ,120,roadWidth,asphalt);
    // Dry shoulder/lot frontage broken at the two driveway openings.
    const edgeZ=20.1,breaks=[-60,exitX-drivewayWidth/2,exitX+drivewayWidth/2,entryX-drivewayWidth/2,entryX+drivewayWidth/2,60];
    for(let i=0;i<breaks.length;i+=2){
      const a=breaks[i],b=breaks[i+1];
      surface("Banchina · separazione piazzale",(a+b)/2,(edgeZ+roadNear)/2,b-a,roadNear-edgeZ,shoulder,.019);
    }
    for(const x of [entryX,exitX])surface(x>0?"Accesso · entrata":"Accesso · uscita",x,(edgeZ+roadNear)/2,drivewayWidth,roadNear-edgeZ,apron,.02);
    // Continuous yellow centre lines, broken white edge line only at driveway mouths.
    for(const offset of [-.11,.11])surface("Linea centrale gialla",0,roadZ+offset,120,.075,yellow,.026);
    surface("Margine strada esterno",0,roadFar-.15,120,.09,whitePaint,.026);
    for(let i=0;i<breaks.length;i+=2){
      const a=breaks[i],b=breaks[i+1];
      surface("Margine strada lato stazione",(a+b)/2,roadNear+.15,b-a,.09,whitePaint,.026);
    }
    // Painted arrows use a single ground-plane polygon and rotate to actual direction.
    function arrow(x,z,yaw,scale=1){
      const shape=new T.Shape();
      for(const [i,p] of [[0,[-.10,-.72]],[1,[.10,-.72]],[2,[.10,.18]],[3,[.33,.18]],[4,[0,.82]],[5,[-.33,.18]],[6,[-.10,.18]]])i?shape.lineTo(...p):shape.moveTo(...p);
      shape.closePath();
      const mesh=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),whitePaint);
      // Shape points toward -Z before rotation.
      mesh.position.set(x,.032,z);mesh.rotation.y=yaw;mesh.scale.setScalar(scale);mesh.name="Freccia senso di marcia";scene.add(mesh);
    }
    function word(label,x,z,rotation,w=3,h=.75){
      const canvas=document.createElement("canvas");canvas.width=768;canvas.height=256;
      const ctx=canvas.getContext("2d");ctx.fillStyle="#ece8de";ctx.font="900 174px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,384,128,720);
      // HELL uses a shared ground-space mask.
      if(layout!=="hell"){
        ctx.globalCompositeOperation="destination-out";
        for(let i=0;i<100;i++){ctx.globalAlpha=.30;ctx.fillRect((i*73)%768,(i*113)%256,2+i%8,1+i%3);}
      }
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
      const mesh=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.1}));
      mesh.position.set(x,.036,z);mesh.rotation.y=rotation;mesh.name="Segnaletica · "+label;scene.add(mesh);
    }
    if(layout!=="hell"){
      for(const x of [-23,-8,8,23]){arrow(x,roadZ-1.85,Math.PI/2,1.1);arrow(x,roadZ+1.85,-Math.PI/2,1.1);}
      arrow(entryX,21.1,0,1.45);arrow(exitX,21.1,Math.PI,1.45);
      for(const x of [-7,7]){arrow(x,lane,Math.PI/2,1.25);arrow(x,pumpZ-2.1,Math.PI/2,1);}
      word("ENTER",entryX,19,0);word("EXIT",exitX,19,Math.PI);
    }else{
      // Rebuilt from the director's annotated plan, not an overlay on revision 53.
      // Ground marks are exclusively white inside the lot. The orange marks in the
      // reference designate the west return elevation, not painted lines.
      const marks=[];
      function flow(x,z,yaw,scale=1){arrow(x,z,yaw,scale);const m=scene.children.at(-1);m.userData.hellPaint54b="arrow";marks.push(m);}
      function legend(label,x,z,yaw,w,h){word(label,x,z,yaw,w,h);const m=scene.children.at(-1);m.userData.hellPaint54b="legend";marks.push(m);}
      function stroke(points,width=.13){
        const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,"centripetal");
        const ps=[];const n=36;
        for(let i=0;i<n;i++){
          const a=curve.getPoint(i/n),b=curve.getPoint((i+1)/n),v=b.clone().sub(a).normalize(),side=new T.Vector3(-v.z,0,v.x).multiplyScalar(width/2);
          const corners=[a.clone().add(side),b.clone().add(side),a.clone().sub(side),b.clone().sub(side)];
          for(const j of [0,1,2,2,1,3]){const p=corners[j];p.y=ground(p.x,p.z)+.032;ps.push(...p.toArray());}
        }
        const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.computeVertexNormals();
        const m=new T.Mesh(g,whitePaint.clone());m.material.side=T.DoubleSide;m.name="Segnaletica 54B · bordo corsia";m.userData.hellPaint54b="edge";scene.add(m);marks.push(m);
      }
      paintApron({scene,size,whitePaint,flow,legend,stroke,marks});
      const stop=surface("Linea arresto uscita",exitX,21.57,6.65,.18,whitePaint,.038);
      stop.userData.hellPaint54b="stop";marks.push(stop);
      if(marks.filter(m=>m.userData.hellPaint54b==="legend").length!==9)throw Error("Incomplete HELL road legends");
      document.documentElement.dataset.hellRoadPaint="54e-worn";
      document.documentElement.dataset.hellRoadLegends=marks.filter(m=>m.userData.hellPaint54b==="legend").map(m=>m.name.replace("Segnaletica · ","")).join("|");
      document.documentElement.dataset.hellRoadArrows=String(marks.filter(m=>m.userData.hellPaint54b==="arrow").length);
    }
    document.documentElement.dataset.trafficFlow="right-in-left-out";
    document.documentElement.dataset.trafficAccess=[entryX,exitX,roadZ].join(",");
  }
  function animate(p, dt) {
    for (let { x, z, m, side, length, offset = 0, sign = 1 } of doors) {
      let k = side ? "z" : "x";
      m.position[k] = T.MathUtils.damp(
        m.position[k],
        (side ? z : x) +
          offset +
          (Math.hypot(p.x - x, p.z - z) < 1.9 ? length * sign : 0),
        10,
        dt,
      );
    }
    if (hatch)
      hatch.position.y = T.MathUtils.damp(
        hatch.position.y,
        Math.abs(p.x - hatch.position.x) < 1.25 && Math.abs(p.z - front) < 1.65
          ? 2.635
          : 1.565,
        7,
        dt,
      );
    flap.rotation.x = T.MathUtils.damp(
      flap.rotation.x,
      Math.hypot(p.x - flap.position.x, p.z - flap.position.z + flap.scale.z/2) < 1.55 ? 1.57 : 0,
      9,
      dt,
    );
  }
  function free(x, z, y) {
    return (
      !doors.some(
        ({ m, side, length }) =>
          Math.abs(x - m.position.x) < (side ? 0.36 : length / 2 + 0.31) &&
          Math.abs(z - m.position.z) < (side ? length / 2 + 0.31 : 0.36),
      ) &&
      inBounds(x,z) &&
      Math.abs(ground(x, z) - y) < 0.16 &&
      !blocks.some(
        (b) =>
          !(b.m === flap && flap.rotation.x > 1.3) &&
          Math.max(0, Math.abs(x - b.x) - b.a) ** 2 +
            Math.max(0, Math.abs(z - b.z) - b.b) ** 2 <
            0.32 ** 2,
      )
    );
  }
  return { size, walk, blocks, parts, roofs, animate, free, ground, pumpReady, inBounds, bounds };
}
