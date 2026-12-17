export function inspect(canvas, rotate, center, redraw) {
  const pointers=new Map(), get=id=>document.getElementById(id);
  let scale=1, x=0, y=0;
  const bound=v=>Math.max(-(scale-1)/2,Math.min((scale-1)/2,v));
  function change(factor,from=[0,0],to=from){
    const old=scale;
    scale=Math.min(6,Math.max(1,old*factor));
    x=bound(to[0]-(from[0]-x)*scale/old);
    y=bound(to[1]-(from[1]-y)*scale/old);
    get('level').textContent=Number(scale.toFixed(1))+'×';
    redraw();
  }
  const reset=()=>change(0);
  get('plus').onclick=()=>change(1.4);
  get('minus').onclick=()=>change(1/1.4);
  get('center').onclick=center;
  get('center').onpointerdown=e=>{ if(e.pointerType==='touch')center(); };
  const point=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5];
  };
  function gesture(){
    const [a,b]=pointers.values();
    if(!b)return [a,0];
    return [[(a[0]+b[0])/2,(a[1]+b[1])/2],Math.max(2,Math.hypot((a[0]-b[0])*canvas.clientWidth,(a[1]-b[1])*canvas.clientHeight))];
  }
  canvas.onpointerdown=e=>{
    if(pointers.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,point(e));
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const [a,d]=gesture();
    pointers.set(e.pointerId,point(e));
    const [b,l]=gesture();
    if(d)change(l/d,a,b);
    else {
      rotate((b[0]-a[0])*canvas.clientWidth*.014/Math.sqrt(scale));
      change(1,a,[a[0],b[1]]);
    }
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();change(Math.exp(-e.deltaY*.0018),point(e));
  },{passive:false});
  return {reset,apply(camera){
    camera.setViewOffset(scale,scale,(scale-1)/2-x,(scale-1)/2-y,1,1);
  }};
}
