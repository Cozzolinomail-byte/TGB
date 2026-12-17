import * as T from 'three';
import {form,mesh} from './model.js';
let lace;
export function heels(shoe,leg,s,z,skin,black){
  if(!lace){
    const c=document.createElement('canvas');
    c.width=c.height=256;
    const g=c.getContext('2d');
    g.fillStyle='#ffffff';g.fillRect(0,0,256,256);
    g.strokeStyle='#1b1020';g.lineWidth=8;
    for(let i=-1;i<2;i++)for(let d of [-1,1]){
      g.beginPath();g.moveTo(256*i,0);g.lineTo(256*(i+d),256);g.stroke();
    }
    lace=new T.CanvasTexture(c);lace.wrapS=lace.wrapT=T.RepeatWrapping;
    lace.colorSpace=T.SRGBColorSpace;lace.anisotropy=4;
  }
  const rings=[
    [-3.27,.146,.11,z+.292,0],[-3.19,.151,.185,z+.125,0],[-3.04,.151,.166,z-.012,0],
    [-2.89,.142,.159,z-.05,0],[-2.65,.161,.18,z-.015,-s*.014],
    [-2.37,.181,.198,z+.062,-s*.023]];
  const stocking=form(leg,skin,rings,12);
  const uv=[];
  rings.forEach(([y])=>{for(let i=0;i<12;i++)uv.push(i*5/12,(y+3.23)*3.2)});
  const geo=stocking.geometry;
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  stocking.geometry=geo.toNonIndexed();
  const u=stocking.geometry.attributes.uv;
  for(let i=0;i<u.count;i+=3){
    if(Math.max(u.getX(i),u.getX(i+1),u.getX(i+2))>4)
      for(let j=i;j<i+3;j++)if(u.getX(j)===0)u.setX(j,5);
  }
  stocking.material.map=lace;
  form(leg,0x231826,[[-2.507,.198,.221,z+.024,-s*.02],[-2.46,.206,.223,z+.033,-s*.022]]);
  shoe.scale.x *= .90;
  shoe.scale.z *= .83;
  shoe.rotation.y=s*.15;
  // Sections from heel to pointed toe. The outsole follows the arch.
  const stations=[[-.223,.084,.303,.453],[-.145,.145,.299,.434],[-.045,.16,.244,.322],[.173,.156,.059,.188],[.285,.171,.001,.216],[.397,.175,.001,.194],[.558,.092,.016,.127],[.637,.018,.046,.09]];
  function shape(sole){
    const points=[],indices=[];
    stations.forEach(([v,w,b,t],i)=>{
      const lo=sole?b:b+.045,hi=sole?b+.046:t+.011;
      const r=sole?1.025:1;
      for(const [x,y] of [[-1,0],[1,0],[1,.54],[.73,1],[-.73,1],[-1,.54]])points.push(x*w*r,lo+(hi-lo)*y,v);
      if(i)for(let k=0;k<6;k++){
        const a=i*6+k,q=i*6+(k+1)%6;indices.push(a-6,q-6,a,q-6,q,a);
      }
    });
    const last=points.length/3-6;
    for(let i=1;i<5;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();
    mesh(shoe,sole?0xe40719:black,g);
  }
  shape(true);shape(false);
  form(shoe,black,[[0,.025,.026,-.163],[.227,.034,.038,-.163],[.316,.105,.08,-.143]]);
}
export function gloss(m){
  m.material.roughness=.19;m.material.metalness=.16;
  m.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=reflect(-normalize(vViewPosition),normal);
      float strip=pow(max(0.,1.-abs(n.x-.58+.15*n.y)),12.);
      float edge=pow(1.-abs(normal.z),3.);
      outgoingLight+=vec3(.55,.61,.8)*(.74*strip+.33*edge);
      #include <opaque_fragment>
    `);
  };
}
