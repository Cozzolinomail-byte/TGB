import * as T from "three";

// Octagonal profile with one flat bevel. Keep the faces split so that
// adjacent planes retain their own normals in the station's merged mesh.
function shellGeometry(w,h,d,cut){
  const bevel=cut*.35, x=w/2-bevel, y=h/2-bevel;
  const outline=new T.Shape();
  outline.moveTo(-x+cut,-y);
  outline.lineTo(x-cut,-y);
  outline.lineTo(x,-y+cut);
  outline.lineTo(x,y-cut);
  outline.lineTo(x-cut,y);
  outline.lineTo(-x+cut,y);
  outline.lineTo(-x,y-cut);
  outline.lineTo(-x,-y+cut);
  outline.closePath();
  const depth=d-2*bevel;
  const g=new T.ExtrudeGeometry(outline,{depth,bevelSegments:1,
    bevelSize:bevel,bevelThickness:bevel}).translate(0,0,-depth/2);
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  return g;
}

export function register(add){
  const shell=0xdadddc, drawer=0xc4c8c6, edge=0x8b9291, ink=0x333b40;
  const tilt=.17, axis=new T.Vector3(1,0,0);
  function body(x,y,z,w,h,d,c,cut=0,a=0){
    const g=cut?shellGeometry(w,h,d,cut):new T.BoxGeometry(w,h,d);
    add(g.rotateX(a).translate(x,y,z).rotateY(Math.PI),0,0,0,c);
  }

  body(0,.01,0,.393,.02,.317,ink);
  body(0,.064,0,.43,.102,.35,shell,.017);
  body(0,.062,.174,.391,.073,.01,ink);
  body(0,.062,.18,.381,.064,.012,drawer);
  body(0,.069,.187,.158,.016,.005,ink);
  body(0,.145,-.001,.401,.061,.305,shell,.013);

  const deck=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(axis,tilt)
    .add(new T.Vector3(0,.191,.064)).toArray();
  body(...deck(0,-.024,0),.398,.057,.228,shell,.012,tilt);
  body(...deck(0,.006,0),.365,.012,.188,ink,0,tilt);
  // Plain key caps. Width and colour identify the functional groups.
  for(let row=0;row<4;row++){
    for(let i=0;i<(row===3?7:8);i++){
      const total=row===3&&i===6;
      const x=(i-3.5)*.044+(total?.022:0),z=(row-1.5)*.043;
      const color=total?0xb53132:i<3?0x9caeae:i<6?0xf0f0ea:
        row===0&&i===6?0xf0bc43:0x647477;
      body(...deck(x,.018,z),total?.083:.039,.016,.037,color,0,tilt);
    }
  }

  body(0,.215,-.097,.393,.147,.128,shell,.018);
  body(.077,.271,-.043,.183,.061,.046,ink,.009,-.36);
  body(.095,.33,-.113,.036,.134,.034,edge);
  body(.095,.413,-.113,.197,.091,.044,shell,.012);
  body(.095,.413,-.135,.17,.065,.009,ink,.007);
}
