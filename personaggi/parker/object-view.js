import * as T from "three";

// Isolate the meshes carrying the original interaction target, including multipart seats.
export function inspectObject(scene, renderer, id) {
  const view = new T.Scene(), group = new T.Group();
  view.background = new T.Color(0xeee9dd);
  const light = new T.DirectionalLight(0xfff9ed, 2);
  light.position.set(3,5,4);
  view.add(group, light, new T.HemisphereLight(0xffffff,0x998676,1.9));
  scene.updateMatrixWorld(true);
  scene.traverseVisible(node=>{
    if(node.userData.target?.id!==id || node.parent?.userData.target?.id===id)return;
    const copy=node.clone();
    node.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);
    group.add(copy);
  });
  if(!group.children.length)throw Error('Oggetto assente '+id);
  const bounds=new T.Box3().setFromObject(group);
  const center=bounds.getCenter(new T.Vector3());
  for(const node of group.children)node.position.sub(center);
  const radius=bounds.getBoundingSphere(new T.Sphere()).radius;
  const canvas=renderer.domElement;
  for(const el of document.body.children)if(el!==canvas)el.style.display='none';
  const camera=new T.OrthographicCamera(-1,1,1,-1,.001,100);
  let angle=.6, elevation=.37, zoom=1;
  function draw(){
    const aspect=canvas.clientWidth/canvas.clientHeight;
    const h=radius*1.14/Math.min(1,aspect)/zoom;
    Object.assign(camera,{left:-h*aspect,right:h*aspect,top:h,bottom:-h});
    camera.updateProjectionMatrix();
    camera.position.setFromSphericalCoords(4*radius,Math.PI/2-elevation,angle);
    camera.lookAt(0,0,0);
    renderer.render(view,camera);
  }
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    angle-=e.movementX*.015;
    elevation=T.MathUtils.clamp(elevation+e.movementY*.01,-1.45,1.45);
    draw();
  };
  canvas.onpointerup=canvas.onpointercancel=null;
  canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.5,3);draw()};
  new ResizeObserver(draw).observe(canvas);
  draw();
}
