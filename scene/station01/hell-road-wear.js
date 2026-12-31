import * as T from "three";

// Seeded, flat polygonal chips in a repeating 6 m tile. The green channel
// drives alpha, so exposed patches show the real pavement and its shadows.
function mask(count){
  const cv=document.createElement("canvas");
  cv.width=cv.height=1024;
  const g=cv.getContext("2d");
  g.fillStyle="white";g.fillRect(0,0,1024,1024);
  let seed=5471;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<count;i++){
    const x=rand()*1024,y=rand()*1024,r=1.5+Math.pow(rand(),3)*11;
    const angle=rand()*Math.PI,stretch=.42+rand()*.54;
    const n=4+Math.floor(rand()*3);
    const points=Array.from({length:n},(_,j)=>{
      const a=2*Math.PI*(j+rand()*.45)/n,rr=r*(.72+rand()*.48);
      return [rr*Math.cos(a),rr*Math.sin(a)*stretch];
    });
    g.fillStyle=rand()<.65?"#000":"#777";
    for(const dx of [0,x<512?1024:-1024])for(const dy of [0,y<512?1024:-1024]){
      if(x+dx< -16||x+dx>1040||y+dy< -16||y+dy>1040)continue;
      g.save();g.translate(x+dx,y+dy);g.rotate(angle);g.beginPath();
      for(const point of points)g.lineTo(...point);
      g.closePath();g.fill();g.restore();
    }
  }
  const texture=new T.CanvasTexture(cv);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.channel=1;texture.anisotropy=4;
  return texture;
}

export function weatherMarkings(scene){
  const colors=globalThis.dam54?.layout?.paint;
  const maps=new Map(),materials=new Map();
  scene.children.forEach(m=>{
    const kind=m.userData.hellPaint54b;
    if(!kind)return;
    const amount=kind==="stop"||/ · (ENTER|STOP)$/.test(m.name)?5600:
      kind==="legend"?5000:kind==="arrow"?4500:kind==="hatch"?3700:2500;
    if(!maps.has(amount))maps.set(amount,mask(Math.round(amount*(colors?.wear??1))));
    const key=m.material.uuid+"/"+amount;
    if(!materials.has(key)){
      const mat=m.material.clone();
      mat.alphaMap=maps.get(amount);
      mat.color.set(kind==="legend"||kind==="symbol"?(colors?.text??0xfff9ec):(colors?.line??0xe6dfcd));
      mat.transparent=true;mat.depthWrite=false;
      mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1;
      materials.set(key,mat);
    }
    m.material=materials.get(key);
    // Keep the text and wheelchair artwork on uv0. uv1 is shared by adjacent
    // paint segments and stays fixed on the ground through camera movements.
    m.updateMatrixWorld(true);
    if(kind==="stop")m.geometry=m.geometry.clone();
    const pos=m.geometry.attributes.position,uv=[],v=new T.Vector3();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
      uv.push(v.x/6,v.z/6);
    }
    m.geometry.setAttribute("uv1",new T.Float32BufferAttribute(uv,2));
  });
}
