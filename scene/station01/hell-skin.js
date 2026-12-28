import {trident} from "./hell-trident.js";
import {hellRed} from "./hell-palette.js";
import preset from "./skins/hell.json";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
const DEFAULT_HELL=preset;
function normalizeHell(x={}){
 const d=DEFAULT_HELL,f=x?.flames||{};
 const col=(v,b)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v.toLowerCase():b;
 const num=(v,b,l,h)=>typeof v==='number'&&Number.isFinite(v)?Math.max(l,Math.min(h,v)):b;
 const flag=(v,b)=>typeof v==='boolean'?v:b;
 return {schema:1,station:'hell',canopy:col(x?.canopy,d.canopy),logo:col(x?.logo,d.logo),walls:col(x?.walls,d.walls),columns:col(x?.columns,d.columns),frames:col(x?.frames,d.frames),logoScale:num(x?.logoScale,1,.5,1.3),logosVisible:flag(x?.logosVisible,true),flames:{outer:col(f.outer,d.flames.outer),inner:col(f.inner,d.flames.inner),height:num(f.height,.25,.05,.6),visible:flag(f.visible,true)}};
}
export function dressHell(scene,world,T,initial=DEFAULT_HELL) {
  let state=normalizeHell(initial),roofsVisible=true;
  const logos=[],flames=[];
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.82});
  const wall=mat(state.walls),roof=mat(state.canopy),frame=mat(state.frames),column=mat(state.columns),trim=mat(hellRed);
  roof.roughness=.85;
  const metal=new T.MeshStandardMaterial({color:0x444e54,metalness:.28,roughness:.65});
  const bitumen=new T.MeshStandardMaterial({color:0x414345,roughness:1,metalness:0});
  const lacquer=new T.MeshStandardMaterial({color:hellRed,roughness:.34});
  const black=mat("#272328"), brass=mat("#ffe000"), chrome=mat("#91999c");
  const plinth=mat("#444e54");
  const tile=document.createElement("canvas");
  tile.width=tile.height=128;
  const ctx=tile.getContext("2d");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,128,128);
  ctx.fillStyle="#cdd1d3";ctx.fillRect(0,0,64,64);ctx.fillRect(64,64,64,64);
  const pattern=texture(tile);
  pattern.wrapS=pattern.wrapT=T.RepeatWrapping;
  pattern.repeat.set(world.size.width,world.size.depth);
  const floor=new T.MeshStandardMaterial({map:pattern,roughness:.72});
  const canopy=world.parts.find(m=>m.name==="Pensilina");
  if(!canopy)throw Error("Pensilina HELL non trovata");
  const cx=canopy.position.x,cz=canopy.position.z;
  const w=world.size.canopyWidth, d=world.size.lane+world.size.rearOverhang-(world.size.pumpZ-world.size.frontOverhang);
  const h=world.size.canopyHeight;
  const frontGlass=world.parts.filter(m=>m.name.startsWith("Vetrata")&&m.userData.kind==="glass");
  const brick=document.createElement("canvas");brick.width=512;brick.height=512;
  const bc=brick.getContext("2d");bc.fillStyle="#555458";bc.fillRect(0,0,512,512);
  for(let row=0;row<6;row++)for(let j=-1;j<3;j++){
   const x=j*256+(row%2)*128,y=row*512/6;
   bc.fillStyle=["#252428","#29282c","#2f2c30","#232226"][(row*7+j+8)%4];
   bc.fillRect(x+3,y+3,250,512/6-6);
   bc.fillStyle="#39373b";bc.fillRect(x+4,y+4,248,3);
  }
  const brickTex=texture(brick);brickTex.wrapS=brickTex.wrapT=T.RepeatWrapping;
  for(const m of world.parts){
    if(m.userData.preserveFinish)continue;
    if(m.name==="Magazzino"&&Math.abs(m.position.z-world.size.split)<.03&&m.position.x>4.55&&m.scale.y>2){const map=brickTex.clone();map.repeat.set(m.scale.x/.48,m.scale.y/.48);map.needsUpdate=true;m.material=new T.MeshStandardMaterial({map,roughness:.89});}
    else if(["Bancone","Retrobanco","Doghe banco"].includes(m.name)) m.material=lacquer;
    else if(["Piano banco","Zoccolo banco","Ribalta"].includes(m.name)) m.material=black;
    else if(m.name==="Profilo banco") m.material=brass;
    else if(m.name==="Caffè") m.material=m.scale.y>.2?lacquer:black;
    else if(["Gruppo caffè","Scaldavivande"].includes(m.name)) m.material=chrome;
    else if(/^(Gradino |Pianerottolo|Rampa carrabile|Bordo rampa|Dislivello|Architrave lavaggio|Portale lavaggio|Architrave rimessa)/.test(m.name) ||
      (m.name==="Rimessa" && m.userData.kind==="floor")) m.material=wall;
    else if(m.userData.corrugated) m.material=metal;
    else if(m.name==="Zoccolo opaco") m.material=plinth;
    else if(m.name==="Negozio" && m.userData.kind==="floor") m.material=floor;
    else if(m.userData.hellIslandColumn){
      // Three contiguous bands on one surface, no overlapping paint shells.
      const shaft=new T.BoxGeometry(1,1,1,1,3,1);
      const points=shaft.attributes.position;
      const bands=[[],[],[]];
      shaft.clearGroups();
      for(let i=0;i<points.count;i++){
        const row=Math.round((points.getY(i)+.5)*3);
        points.setY(i, [0,1.2,1.34,m.scale.y][row]/m.scale.y-.5);
      }
      for(let i=0;i<shaft.index.count;i+=6){
        let y=0;
        for(let j=0;j<6;j++) y+=points.getY(shaft.index.getX(i+j));
        const level=(y/6+.5)*m.scale.y;
        bands[level<1.2?0:level<1.34?1:2].push(...shaft.index.array.slice(i,i+6));
      }
      shaft.setIndex(bands.flat());
      let first=0;
      bands.forEach((indices,k)=>{shaft.addGroup(first,indices.length,k);first+=indices.length});
      m.geometry=shaft;
      m.material=[trim,roof,column];
    } else if(m.userData.kind==="roof"){
      m.material=m.userData.hellRoofTrim?trim:m.userData.hellBitumen?[roof,bitumen]:roof;
    }else if(m.name.startsWith("Pilastro")||m.name==="Raccordo pilastro"||m.name==="Capitello")m.material=column;
    else if(m.name.startsWith("Vetrata")&&m.userData.kind!=="glass")m.material=frame;
    else if(/Stipite ingresso|Architrave ingresso/.test(m.name))m.material=frame;
    else if(m.userData.kind==="solid"&&/Bagno|Magazzino|Divisorio|Negozio|Rimessa|lavaggio|Scarico|Accesso rimessa/.test(m.name)&&m.scale.y>1.2)m.material=wall;
  }
  function texture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
  // Approved v10 outlines, without the neon figure.
  const glyphs=[
  ['M66 103 H94 V154 H143 V103 H171 V232 H143 V180 H94 V232 H66Z',-255,66],
  ['M190 103 H280 V128 H218 V153 H270 V178 H218 V207 H280 V232 H190Z',-141,190],
  [trident+'V205 H355 V232Z',0,313],
  ['M408 103 H436 V205 H498 V232 H408Z',51,408],
  ['M0 123 L20 103 H105 V129 H30 V153 H85 L105 173 V212 L85 232 H0 V206 H75 V180 H20 L0 160Z',161,0],
  ['M0 109 H13 V139 H0Z',144,0]];
  // Preserve the approved glyph outlines; extrude the actual lettering in metres.
  // Normal letter height .645 m fills the .73 m yellow fascia. The trident rises above it.
  const xml='<svg xmlns="http://www.w3.org/2000/svg">'+glyphs.map(([path,o,x])=>'<path transform="translate('+(o-x)+' 0)" d="'+path+'"/>').join('')+'</svg>';
  const svg=new SVGLoader().parse(xml);
  const shapes=svg.paths.flatMap(path=>SVGLoader.createShapes(path));
  if(shapes.length<6)throw Error("Missing approved HELL logo glyphs");
  const logoGeo=new T.ExtrudeGeometry(shapes,{depth:.065,bevelEnabled:false,curveSegments:8});
  logoGeo.scale(.005,-.005,1);
  logoGeo.translate(0,232*.005,0);
  logoGeo.computeVertexNormals();
  const logoMat=new T.MeshStandardMaterial({color:state.logo,roughness:.65,side:T.DoubleSide});
  function paintLogo(){logoMat.color.set(state.logo);}
  for(const [x,z,a] of [[cx,cz+d/2+.018,0],[cx,cz-d/2-.018,Math.PI],[cx+w/2+.018,cz,Math.PI/2],[cx-w/2-.018,cz,-Math.PI/2]]){
    const m=new T.Mesh(logoGeo,logoMat);
    m.name="HELL'S · lettering 3D fascia";m.position.set(x,h+.11,z);m.rotation.y=a;
    m.userData.skinLogo=true;m.userData.hellRaisedLogo=true;m.castShadow=true;
    scene.add(m);world.roofs.push(m);logos.push(m);
  }
  document.documentElement.dataset.hellRaisedLogos=String(logos.length);
  // Reuse Pump 11's unlit wordmark, including its original alpha mask.
  world.pumpReady.then(([root])=>{
    let ink;
    root.traverse(m=>{if(m.material?.name==="HELLS_horizontal_wordmark") ink=m.material;});
    if(!ink) throw Error("Pump 11 wordmark missing");
    const panel=new T.PlaneGeometry(3.0,3*239/1024);
    const uv=panel.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setY(i,1-uv.getY(i));
    const shop=world.parts.find(m=>m.name==="Tetto negozio");
    const {entry,left,front}=world.size;
    const rear=front-world.size.depth, right=left+world.size.width;
    const signs=[[entry,front+.29,0],[left-.29,front-3.05,-Math.PI/2],
      [right+.29,rear+1.85,Math.PI/2],[left+1.85,rear-.29,Math.PI]];
    for(const [x,z,angle] of signs){
      const sign=new T.Mesh(panel,ink);
      sign.name="HELL'S · marchio Pump 11";
      sign.position.set(x,shop.position.y+.365,z);
      sign.rotation.y=angle;
      sign.userData.skinLogo=true;
      sign.visible=roofsVisible&&state.logosVisible;
      sign.scale.setScalar(state.logoScale);
      scene.add(sign);world.roofs.push(sign);logos.push(sign);
    }
    document.documentElement.dataset.hellShopSigns=String(signs.length);
  });
  for(const pane of frontGlass){
    const corner=pane.userData.hellCorner;
    const side=pane.scale.z>pane.scale.x, width=corner?corner.radius*Math.PI/2:side?pane.scale.z:pane.scale.x;
    const height=pane.scale.y;
    const c=document.createElement('canvas');c.width=Math.max(128,Math.ceil(width*240));c.height=256;
    const ctx=c.getContext('2d'), n=Math.max(1,Math.round(width/.82));
    const tex=texture(c);
    function paint(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.scale(c.width/n/100,c.height/100);
    for(let i=0;i<n;i++){
      ctx.save();ctx.translate(i*100,0);
      ctx.fillStyle=state.flames.outer;ctx.fill(new Path2D('M0 100 V68 C12 48 30 56 18 7 C57 25 31 65 50 72 C40 38 70 42 73 0 C108 36 77 57 88 76 C95 82 100 79 100 100 Z'));
      ctx.fillStyle=state.flames.inner;ctx.fill(new Path2D('M7 100 V82 C20 65 38 66 29 36 C47 50 40 77 57 85 C50 59 72 61 78 28 C91 55 77 78 92 90 L100 100 Z'));
      ctx.restore();
    }tex.needsUpdate=true;}
    const fm=new T.MeshBasicMaterial({map:tex,alphaTest:.15,side:T.DoubleSide});
    const geometry=corner?new T.CylinderGeometry(corner.radius+.034,corner.radius+.034,height,corner.segments,1,true,-Math.PI/2,Math.PI/2):new T.PlaneGeometry(width-.02,height);
    const m=new T.Mesh(geometry,fm);
    m.position.copy(pane.position);m.position.y=pane.position.y-pane.scale.y/2+height/2+.012;
    if(!corner){
      if(side){const sign=Math.sign(pane.position.x);m.position.x+=sign*.034;m.rotation.y=sign*Math.PI/2}
      else m.position.z+=.034;
    }
    m.name="Vetrofania Hot Rod";scene.add(m);flames.push({m,pane,paint});
  }
  function apply(next){
    const previous=state;state=normalizeHell(next);
    wall.color.set(state.walls);roof.color.set(state.canopy);frame.color.set(state.frames);column.color.set(state.columns);
    roof.emissive.setRGB(.18,.13,0).multiplyScalar(state.canopy.toLowerCase()==="#ffe000"?1:0);
    if(!initialized||previous.logo!==state.logo)paintLogo();
    if(!initialized||previous.flames.outer!==state.flames.outer||previous.flames.inner!==state.flames.inner)for(const f of flames)f.paint();
    for(const m of logos){m.scale.setScalar(state.logoScale);m.visible=roofsVisible&&state.logosVisible}
    for(const {m,pane} of flames){m.scale.y=state.flames.height;m.position.y=pane.position.y-pane.scale.y/2+pane.scale.y*state.flames.height/2+.012;m.visible=state.flames.visible}
    initialized=true;return get();
  }
  function get(){return JSON.parse(JSON.stringify(state))}
  function showRoofs(value){roofsVisible=!!value;for(const m of world.roofs)m.visible=roofsVisible&&(!m.userData.skinLogo||state.logosVisible)}
  let initialized=false;apply(state);
  document.documentElement.dataset.hellSmoothRoofs=String(world.roofs.filter(m=>m.userData.hellSmoothRoof&&!m.userData.hellRoofTrim).length);
  document.documentElement.dataset.hellRedTrim=String(world.roofs.filter(m=>m.userData.hellRoofTrim).length);
  document.documentElement.dataset.hellBitumen=String(world.roofs.filter(m=>m.userData.hellBitumen).length);
  return {get,apply,showRoofs,reset:()=>apply(DEFAULT_HELL),counts:{logos:logos.length,flames:flames.length}};
}

