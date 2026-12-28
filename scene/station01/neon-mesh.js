import * as T from "three";
let material;
export function meshPanel(points,cell=.035,z=-.075){
 if(!material){const cv=document.createElement("canvas");cv.width=cv.height=64;const c=cv.getContext("2d");c.strokeStyle="#44474a";c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(64,0);c.lineTo(0,64);c.stroke();const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;material=new T.MeshStandardMaterial({map:tex,alphaTest:.45,side:T.DoubleSide,roughness:.72,metalness:.25});}
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));shape.closePath();
 const geo=new T.ShapeGeometry(shape),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j)/cell,p.getY(j)/cell);
 const mesh=new T.Mesh(geo,material);mesh.position.z=z;mesh.name="Rete sagomata porta-neon";return mesh;
}