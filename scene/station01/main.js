import {twilight} from "./hell-twilight.js";
import {weatherMarkings} from "./hell-road-wear.js";
import {mountSignCensus} from "./sign-census.js";
import {furnish,unionNotice} from "./hell-furnishings.js";
import { dressHell } from "./hell-skin.js";
import { mountSkinConfigurator } from "./configurator-ui.js";
import { portal10 } from "./hell-portal-v10.js";
import {desertLandscape} from "./desert-landscape.js";
import { mirrorPanes } from "./identities.js";
import { gestures, eyes } from "../../personaggi/parker/gestures.js";
import { followCamera } from "./camera.js";
import { planner } from "./navigation.js";
import * as T from "three";
import { createParker } from "../../personaggi/parker/actor.js";
import { master } from "./master.js";
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const safeStore={getItem(k){try{return window.localStorage.getItem(k)}catch{return null}},setItem(k,v){try{window.localStorage.setItem(k,v)}catch{}}};
const $ = (s) => document.querySelector(s),
  V = T.Vector3,
  scene = new T.Scene(),
  r = new T.WebGLRenderer({ antialias: true }),
  canvas = r.domElement;
document.body.prepend(canvas);
scene.background = new T.Color(0xe4e4e4);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
const sun = new T.DirectionalLight(0xffffff, 1.52);
sun.position.set(-14, 28, 21);
sun.target.position.z = 8;
scene.add(sun, sun.target, new T.HemisphereLight(0xffffff, 0xdddddd, 1.64));
sun.castShadow = true;
sun.shadow.mapSize.set(mobile?1024:2048, mobile?1024:2048);
Object.assign(sun.shadow.camera, {
  left: -26,
  right: 26,
  bottom: -26,
  top: 26,
  far: 90,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.018;
sun.shadow.bias = -0.0002;
const query = new URLSearchParams(document.documentElement.dataset.params ?? location.search);
const selector = $("#layout");
selector.value = query.get("pianta") || "fossil";
const layout = selector.value || "01";
selector.value = layout;
if (document.documentElement.dataset.params) selector.disabled = true;
const fill = new T.DirectionalLight(0xffffff, 0.93);
fill.position.set(6, 1, 2);
scene.add(fill);
const world = master(scene, { layout }),
  size = world.size,
  actions = gestures(scene),
  actor = createParker({
    auto: true,
    fatigue: 1.32,
    recovery: 2.65,
    emit(e) {
      if (e.type === "land") actions.land(actor, e.action === "throw");
    },
  }),
  p = actor.root.position;
 const skin=layout==="hell"?dressHell(scene,world,T):null;
scene.add(actor.root);
const animateProps=layout==="hell"?furnish(scene,world):null;
if(layout==="hell")weatherMarkings(scene);
const reflect = layout === "hell" ? mirrorPanes(scene, world) : null;
const sign=layout==="hell"?portal10(scene,world,{variant:query.get("insegna")==="10"?"10":"2"}):null;
const desertReturn=layout==="hell"?desertLandscape(scene,world):null;
const twilightFrame=layout==="hell"?twilight(scene,sun,fill,query,world):null;
let desertRetreat=false;
world.pumpReady.catch(e=>{document.documentElement.dataset.hellPump="error";console.error(e);});
p.set(size.sign, 0, layout === "01" ? 2.4 : size.front - 1.6);
if(layout==="hell"){
  // Start in the public aisle just inside the entrance, outside the nightclub.
  // Furnishings and collision proxies are already loaded at this point.
  const candidates=[[size.entry+.30,size.front-.88],[size.entry,size.front-.90],[size.entry+.65,size.front-.88],[size.entry+.95,size.front-.9]];
  const spawn=candidates.find(([x,z])=>{
    const y=world.ground(x,z);
    return [[0,0],[.15,0],[-.15,0],[0,.15],[0,-.15]].every(([dx,dz])=>world.free(x+dx,z+dz,y));
  });
  if(!spawn)throw Error("HELL: no clear Parker spawn in the entrance aisle");
  p.set(spawn[0],world.ground(...spawn),spawn[1]);
  document.documentElement.dataset.hellParkerSpawn=p.toArray().map(n=>n.toFixed(2)).join(",");
  document.documentElement.dataset.hellParkerSpawnClear=String(world.free(p.x,p.z,p.y));
}
const initialYaw = layout === "01" ? -0.36 : -1.55 * size.sign;
actor.root.rotation.y = initialYaw - 0.34;
actor.root.traverse((m) => {
  if (m.isMesh) m.castShadow = true;
});
// Contact under the shoes, independent of the shadow-map resolution.
const disc = new T.Mesh(
  new T.PlaneGeometry(1.05, 0.72),
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.26*(1.-smoothstep(0.,.5,length(v-.5))));}",
  }),
);
disc.rotation.x = -Math.PI / 2;
scene.add(disc);
const perspective = new T.PerspectiveCamera(43, 1, 0.04, 320),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 320);
let pov = false,
  pan = 0,
  tilt = 0,
  manualYaw = null;
let camera = perspective,
  review = false,
  plan = false,
  roofs = false,
  adding = false,
  yaw = initialYaw,
  pitch = 0.41,
  distance = 6.4,
  center = new V(),
  keys = {},
  joy = [0, 0];
let viewportWidth=0,viewportHeight=0,viewportDpr=0;
function resize() {
  const box=canvas.getBoundingClientRect();
  const width=Math.max(1,Math.floor(box.width)),height=Math.max(1,Math.floor(box.height));
  const dpr=Math.min(mobile?1.15:1.65,window.devicePixelRatio||1);
  if(width===viewportWidth&&height===viewportHeight&&dpr===viewportDpr)return;
  viewportWidth=width;viewportHeight=height;viewportDpr=dpr;
  if(r.getPixelRatio()!==dpr)r.setPixelRatio(dpr);
  // Only allocate the render buffer. CSS owns the canvas layout.
  r.setSize(width,height,false);
  perspective.aspect=width/height;
  perspective.updateProjectionMatrix();
}
let resizePending=false;
function requestStageResize(){
  if(resizePending)return;
  resizePending=true;
  requestAnimationFrame(()=>{resizePending=false;resize()});
}
window.addEventListener("resize",requestStageResize,{passive:true});
document.addEventListener("fullscreenchange",requestStageResize);
if(typeof ResizeObserver!=="undefined")new ResizeObserver(requestStageResize).observe(document.body);
resize();
if (query.get("vista") === "pompa") {
  p.set(1.35 * size.sign, 0, size.pumpZ);
  actor.root.rotation.y = -0.45;
  yaw = 0.12;
}
if (layout === "fossil" && query.get("vista") === "ritiro") {
  p.set(6.34, 0, 0.62);
  actor.root.rotation.y = 0;
  yaw = Math.PI;
  world.animate(p, 1);
}
function reset() {
  yaw = review ? -0.62 : initialYaw;
  pitch = review ? 0.61 : 0.41;
  distance = review ? Math.max(41, 32 / perspective.aspect) : 6.4;
  center.set(1, 0, 7);
}
function ui() {
  for (let [id, v] of Object.entries({
    play: !review,
    review,
    plan,
    roof: roofs,
    note: adding,
  }))
    $("#" + id).classList.toggle("on", v);
  $("#tools").hidden = $("#marks").hidden = !review;
  $("#pad").hidden = review;
  $("#gestures").hidden = review;
  if (review) $("#gestures").open = false;
  $("#plan").textContent = plan ? "Orbita" : "Pianta";
  $("footer").textContent = review
    ? "Trascina per " +
      (plan ? "spostare" : "orbitare") +
      "   ·   Due dita o tasto destro per spostare"
    : "Tocca per camminare · Doppio tocco per correre · Trascina per ruotare";
}
function mode(v) {
  review = v;
  plan = adding = false;
  joy = [0, 0];
  keys = {};
  reset();
  ui();
}
$("#review").onclick = () => mode(true);
const pumpFocus=$("#focusPump");
pumpFocus.hidden=layout!=="hell";
pumpFocus.onclick=()=>{mode(true);center.set(0,1.27,size.pumpZ);yaw=.43;pitch=.12;distance=Math.max(3.9,2.1/perspective.aspect);};
$("#play").onclick = () => mode(false);
$("#home").onclick = () => {
  reset();
  pan = tilt = 0;
};
$("#remove").onclick = () => {
  if (!actor.touch("glasses")) panel.open = true;
};
$("#plan").onclick = () => {
  plan = !plan;
  ui();
};
$("#roof").onclick = () => {
  roofs = !roofs;
  ui();
};
$("#note").onclick = () => {
  adding = !adding;
  ui();
};
selector.onchange = () => {
  const next = new URL(location.href);
  next.searchParams.set("pianta", selector.value);
  next.searchParams.set("modo", review ? (plan ? "alto" : "orbita") : "gioco");
  next.searchParams.set("tetti", Number(roofs));
  if (review)
    next.searchParams.set(
      "camera",
      [yaw, pitch, distance, ...center.toArray()].join(","),
    );
  else next.searchParams.delete("camera");
  location.assign(next);
};
if (["alto", "orbita"].includes(query.get("modo"))) {
  review = true;
  plan = query.get("modo") === "alto";
  roofs = query.get("tetti") === "1";
  reset();
  if (query.get("vista") === "esterno") {
    yaw = 1.04 * size.sign;
    pitch = 0.43;
    distance = Math.max(32, 34 / perspective.aspect);
    center.set(size.traffic?0:2*size.sign,2,size.traffic?12:6);
    if(size.traffic){yaw=.65;pitch=.56;distance=Math.max(51,42/perspective.aspect);}
  }
  if(layout==="hell" && query.get("vista")==="arredi"){
    yaw=0;pitch=1.14;distance=Math.max(14,14.4/perspective.aspect);
    center.set(2.5,.65,-2);
  }
  if (layout === "hell" && query.get("vista") === "insegna") {
    yaw=Math.PI/2-.24;pitch=.12;distance=Math.max(15,9/perspective.aspect);center.set(size.entrance.x,4,size.entrance.z);
  }
  const saved = query.get("camera")?.split(",").map(Number);
  if (
    saved?.length === 6 &&
    saved.every(Number.isFinite) &&
    saved[2] >= 2 &&
    saved[2] <= 160
  ) {
    [yaw, pitch, distance] = saved;
    center.fromArray(saved, 3);
  }
}
ui();
const census=mountSignCensus({scene,world,layout,canvas,store:safeStore,
  focus(target,point){
    if(!review)mode(true);
    plan=false;adding=false;center.copy(target);
    const v=point.clone().sub(target);
    distance=Math.max(.35,v.length());yaw=Math.atan2(v.x,v.z);pitch=Math.asin(v.y/distance);
    ui();
  },
  showPlan(){
    if(!review)mode(true);plan=true;adding=false;
    center.set(-2,0,7);distance=Math.max(63,57/perspective.aspect);ui();
  },
  leave(){},canShow:()=>review
});
function zoom(f) {
  if(review) markReviewInteraction();
  distance = T.MathUtils.clamp(
    distance * f,
    review ? 2 : 2.6,
    review ? 160 : 26,
  );
}
$("#plus").onclick = () => zoom(0.8);
$("#minus").onclick = () => zoom(1.25);
canvas.onwheel = (e) => {e.preventDefault();zoom(Math.exp(T.MathUtils.clamp(e.deltaY,-240,240)*0.001));};
const dialog = $("dialog"),
  input = $("textarea"),
  store = "tgb.station" + layout + ".notes";
let notes = JSON.parse(safeStore.getItem(store) || "[]"),
  markers = [];
function refresh() {
  $("#marks").replaceChildren();
  markers = notes.map((n) => {
    let b = document.createElement("button");
    b.textContent = n.id;
    b.title = n.text;
    b.onclick = () => edit(n);
    $("#marks").append(b);
    return b;
  });
  safeStore.setItem(store, JSON.stringify(notes));
}
function edit(n) {
  adding = false;
  ui();
  keys = {};
  $("strong").textContent = "#" + n.id + " · " + n.element;
  input.value = n.text || "";
  dialog.showModal();
  $("#cancel").onclick = () => dialog.close();
  $("#del").hidden = !notes.includes(n);
  $("#del").onclick = () => {
    notes = notes.filter((x) => x !== n);
    dialog.close();
    refresh();
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    n.text = input.value.trim();
    if (!notes.includes(n)) notes.push(n);
    dialog.close();
    refresh();
  };
}
refresh();
$("#save").onclick = () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          {
            version: "Station Master 01",
            layout,
            width: size.width,
            depth: size.depth,
            units: "m",
            notes,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    ),
  );
  a.download = "station-" + layout + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
const ray = new T.Raycaster();
const navigate = planner(world);
const ring = new T.Mesh(
  new T.RingGeometry(0.19, 0.235, 32),
  new T.MeshBasicMaterial({ color: 0x444444 }),
);
ring.rotation.x = -Math.PI / 2;
ring.visible = false;
scene.add(ring);
let path = [],
  last,
  fast = false,
  blocked = 0,
  warning = 0;
function go(e, hit) {
  if (!hit || hit.object.userData.kind !== "floor" || hit.face.normal.y < 0.9)
    return;
  const now = performance.now(),
    x = e.clientX,
    y = e.clientY;
  fast = !!(
    last &&
    now - last.t < 355 &&
    Math.hypot(last.x - x, last.y - y) < 34
  );
  last = { x, y, t: now };
  path = navigate(p, hit.point);
  if (pov && path.length) {
    actor.root.rotation.y += pan;
    pan = 0;
  }
  blocked = 0;
  warning = path.length ? 0 : now + 1200;
  ring.visible = !!path.length;
  ring.position.copy(hit.point).y += 0.02;
}
const panel = $("#gestures");
function info() {
  const state = actor.getState();
  panel.querySelector("output").textContent =
    state.remaining +
    " sigarette · " +
    (state.state === "hand"
      ? "In mano"
      : state.state === "mouth"
        ? "In bocca"
        : "Nel pacchetto");
  for (const b of panel.querySelectorAll(
    "[data-action=throw],[data-action=stamp]",
  ))
    b.hidden = state.state !== "hand";
}
panel.ontoggle = info;
for (const [id, title] of Object.entries({
  glasses: "Occhiali",
  cig: "Sigaretta",
  throw: "Lancia",
  stamp: "Spegni a terra",
  watch: "Polso",
  pocket: "Tasche",
  collar: "Colletto",
  glance: "Sguardo",
  adjust: "Pantaloni",
  scratch: "Grattata",
  cough: "Tosse",
  back: "Fastidio",
  point: "Indica",
  thumb: "Pollice",
  refuse: "Rifiuta",
  surprise: "Sorpresa",
})) {
  const b = document.createElement("button");
  b.dataset.action = id;
  b.textContent = title;
  b.onclick = () => {
    const state = actor.getState();
    const ok =
      id === "cig"
        ? actor.touch(state.state === "hand" ? "mouth" : "cig")
        : actor.playAction(id);
    if (ok) panel.open = false;
    else
      panel.querySelector("output").textContent =
        "Aspetta che Parker finisca il gesto o si fermi.";
  };
  panel.querySelector("div").append(b);
}
function pick(e) {
  const bounds=canvas.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  ray.setFromCamera(
    {
      x: ((e.clientX-bounds.left)/bounds.width)*2-1,
      y: 1-((e.clientY-bounds.top)/bounds.height)*2,
    },
    camera,
  );
  let hit = ray.intersectObjects(
    world.parts.filter(
      (m) => m.visible && (review || m.userData.kind !== "glass"),
    ),
    false,
  )[0];
  if (!review) {
    if(world.unionNotice){
      const noticeHit=ray.intersectObject(world.unionNotice,true)[0];
      if(noticeHit&&(!hit||noticeHit.distance<=hit.distance+.02)&&Math.hypot(p.x-noticeHit.point.x,p.z-noticeHit.point.z)<2.0){
        keys={};joy=[0,0];path=[];ring.visible=false;
        let notice=document.getElementById("usa-union-notice");
        if(!notice){
          notice=document.createElement("dialog");notice.id="usa-union-notice";
          notice.style.cssText="max-width:min(420px,86vw);padding:24px;border:3px solid #a51c24;border-radius:4px;background:#f5edda;color:#232129;font:16px/1.45 Arial;box-shadow:0 12px 40px #0007";
          const title=document.createElement("h2");title.textContent=unionNotice.title;title.style.color="#a51c24";notice.append(title);
          for(const line of unionNotice.lines){const p=document.createElement("p");p.textContent=line;notice.append(p);}
          const close=document.createElement("button");close.textContent="CLOSE";close.onclick=()=>notice.close();notice.append(close);document.body.append(notice);
        }
        notice.showModal();return;
      }
    }
    panel.open = false;
    if (pov) return go(e, hit);
    for (const bodyHit of ray.intersectObject(actor.root, true)) {
      if (hit && bodyHit.distance > hit.distance) break;
      let hot,
        skip = false;
      for (let m = bodyHit.object; m; m = m.parent) {
        if (!m.visible || m.userData.ignore) skip = true;
        hot ||= m.userData.hot;
      }
      if (skip) continue;
      if (hot) actions.touch(actor, hot);
      else panel.open = true;
      return;
    }
    return go(e, hit);
  }
  if (hit)
    edit({
      id: Math.max(0, ...notes.map((n) => n.id)) + 1,
      element: hit.object.name,
      xyz: hit.point.toArray().map((x) => +x.toFixed(3)),
    });
}
onkeydown = (e) => {
  if (!dialog.open && !document.getElementById("usa-union-notice")?.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"")) keys[e.code] = 1;
};
onkeyup = (e) => delete keys[e.code];
onblur = () => {
  keys = {};
  joy = [0, 0];
};
const pad = $("#pad");
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  stick(e);
};
function stick(e) {
  let b = pad.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    y = e.clientY - b.y - b.height / 2,
    k = Math.max(32, Math.hypot(x, y));
  joy = [x / k, y / k];
  $("i").style.transform =
    "translate(" + joy[0] * 32 + "px," + joy[1] * 32 + "px)";
}
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) stick(e);
};
pad.onlostpointercapture = () => {
  joy = [0, 0];
  $("i").style.transform = "";
};

let pointers = new Map(), drag = 0;
let reviewGestureUntil=0, reviewPair=null, pinchMode=null, pendingReviewPinch=false;
function markReviewInteraction(){reviewGestureUntil=performance.now()+180}
function pairSnapshot(){
 const ps=[...pointers.values()];if(ps.length<2)return null;
 const [a,b]=ps;
 return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,span:Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
}
function moveReviewCenter(dx,dy){
 const a=plan?0:yaw,s=(0.8*distance)/Math.max(1,viewportHeight);
 center.x-=s*(dx*Math.cos(a)+dy*Math.sin(a));
 center.z-=s*(dy*Math.cos(a)-dx*Math.sin(a));
}
function flushReviewGesture(){
 if(!pendingReviewPinch||!review||pointers.size<2)return;
 pendingReviewPinch=false;
 const next=pairSnapshot();if(!next)return;
 if(!reviewPair){reviewPair=next;return}
 const dx=next.x-reviewPair.x,dy=next.y-reviewPair.y;
 const translation=Math.hypot(dx,dy),spread=Math.abs(next.span-reviewPair.span);
 // Classify once from the combined positions, not individual pointer events.
 // A pinch locks the orbit target; parallel fingers pan instead.
 if(!pinchMode){
   if(spread<3&&translation<4)return;
   pinchMode=spread>=Math.max(3,translation*.9)?"zoom":"pan";
 }
 if(pinchMode==="zoom")zoom(T.MathUtils.clamp(reviewPair.span/next.span,.65,1.55));
 else moveReviewCenter(dx,dy);
 reviewPair=next;markReviewInteraction();
}
function resetReviewPair(){reviewPair=pairSnapshot();pinchMode=null;pendingReviewPinch=false}
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  pointers.set(e.pointerId,e);
  drag=pointers.size>1?10:0;
  if(review){if(e.cancelable)e.preventDefault();markReviewInteraction();if(pointers.size>=2)resetReviewPair()}
};
canvas.onpointermove = (e) => {
 let prev=pointers.get(e.pointerId);if(!prev)return;
 let dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY;
 drag+=Math.hypot(dx,dy);
 let other=[...pointers.values()].find(x=>x!==prev);
 if(review){
   if(e.cancelable)e.preventDefault();
   pointers.set(e.pointerId,e);markReviewInteraction();
   if(other){pendingReviewPinch=true;return}
   if(plan||e.buttons===2||e.shiftKey)moveReviewCenter(dx,dy);
   else {
     const gain=viewportWidth<600?.009:.007;
     yaw-=dx*gain;
     pitch=T.MathUtils.clamp(pitch+dy*gain*.85,-.5,1.54);
   }
   return;
 }
 // Original exploration gestures and actor controls.
 if(other){
   const len=q=>Math.max(1,Math.hypot(q.clientX-other.clientX,q.clientY-other.clientY));
   zoom(len(prev)/len(e));
 }
 if(!other&&!plan){
   if(pov){pan-=dx*.007;tilt=T.MathUtils.clamp(tilt+dy*.006,-.95,1.22)}
   else {yaw-=dx*.007;pitch=T.MathUtils.clamp(pitch+dy*.006,.09,1.54)}
 }
 pointers.set(e.pointerId,e);
};
canvas.onpointerup = (e) => {
 if(review&&pointers.size>=2){flushReviewGesture();drag=Math.max(10,drag)}
 if((adding||!review)&&pointers.has(e.pointerId)&&e.button===0&&drag<6)pick(e);
 pointers.delete(e.pointerId);
 if(review){resetReviewPair();markReviewInteraction()}
};
function cancelPointer(e){pointers.delete(e.pointerId);resetReviewPair()}
canvas.onpointercancel=cancelPointer;
canvas.onlostpointercapture=cancelPointer;
function walk(dt) {
  world.animate(p, dt);
  let x =
      joy[0] +
      !!(keys.KeyD || keys.ArrowRight) -
      !!(keys.KeyA || keys.ArrowLeft),
    z =
      joy[1] + !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
  if (!pov || Math.hypot(x, z) < 0.1) manualYaw = null;
  else if (manualYaw === null) {
    manualYaw = actor.root.rotation.y + pan + Math.PI;
    actor.root.rotation.y += pan;
    pan = 0;
  }
  let dir = new V(x, 0, z).applyAxisAngle(new V(0, 1, 0), manualYaw ?? yaw);
  if(!review&&desertReturn){
    if(desertRetreat&&!path.length)desertRetreat=false;
    if(!desertRetreat&&!actor.getState().action){const target=desertReturn(p);if(target){path=navigate(p,target);desertRetreat=path.length>0;fast=false;ring.visible=false;}}
    if(desertRetreat)dir.setScalar(0);
  }else if(review)desertRetreat=false;
  if (review || dir.length() < 0.1) dir.setScalar(0);
  let old = p.clone();
  if (review || dir.lengthSq()) {
    path = [];
    last = null;
    ring.visible = false;
  }
  if (path.length) {
    const goal = path[0];
    goal.y = p.y;
    actor.moveTo(goal, fast, null, true);
  } else if (
    dir.lengthSq() ||
    (actor.getState().moving && !actor.getState().action)
  )
    actor.moveTo(old.clone().add(dir.normalize()), !!keys.ShiftLeft);
  actions.update(dt);
  actor.update(dt);
  if (!world.free(p.x, old.z, old.y)) p.x = old.x;
  if (!world.free(p.x, p.z, old.y)) p.z = old.z;
  p.y = world.ground(p.x, p.z);
  if (path.length) {
    if (Math.hypot(p.x - path[0].x, p.z - path[0].z) < 0.012) {
      path.shift();
      blocked = 0;
      ring.visible = !!path.length;
    } else if (
      !actor.getState().action &&
      !actor.getState().breath &&
      p.distanceTo(old) < 0.00001
    ) {
      blocked += dt;
      if (blocked > 1.5) {
        path = [];
        ring.visible = false;
        warning = performance.now() + 1200;
      }
    } else blocked = 0;
  }
}
const follow = followCamera(world.parts);
const clock = new T.Clock();
function draw() {
  flushReviewGesture();
  const cameraInteracting=review&&(pointers.size>0||performance.now()<reviewGestureUntil);
  let dt = Math.min(0.09, clock.getDelta());
  const elapsed = dt;
  animateProps?.(dt);
  while (dt > 0) {
    walk(Math.min(dt, 0.02));
    dt -= 0.02;
  }
  if (!review) center.copy(p).y += 0.99;
  camera = plan ? ortho : perspective;
  const worn = !review && actor.getState().worn;
  if (pov !== worn) {
    pov = worn;
    pan = tilt = 0;
    manualYaw = null;
    $("#lenses").hidden = $("#remove").hidden = !pov;
  }
  // Increase depth precision for distant decals without clipping first-person views.
  perspective.near = review && layout==="hell" ? T.MathUtils.clamp(distance*.012,.04,.65) : .04;
  if (pov) {
    camera.fov = 78;
    camera.updateProjectionMatrix();
    eyes(actor, camera, pan, tilt);
  } else if (!review) follow(camera, center, yaw, pitch, distance, elapsed);
  else if (plan) {
    let size = distance * 0.4;
    Object.assign(ortho, {
      left: -size * perspective.aspect,
      right: size * perspective.aspect,
      top: size,
      bottom: -size,
    });
    ortho.updateProjectionMatrix();
    camera.position.copy(center).add(new V(0, 110, 0.0001));
  } else {
    camera.fov =
      sign && query.get("vista") === "insegna"
        ? T.MathUtils.clamp(
            (2 * Math.atan(0.48 / camera.aspect) * 180) / Math.PI,
            43,
            100,
          )
        : 43;
    camera.updateProjectionMatrix();
    camera.position
      .setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw)
      .add(center);
  }
  if (!pov) camera.lookAt(center);
  camera.updateMatrixWorld();
  census?.frame(camera,plan);
  if(skin)skin.showRoofs(!review||roofs);
  for (let m of world.roofs) {
    if(!skin)m.visible = !review || roofs;
    m.castShadow = review && roofs;
  }
  if (review)
    notes.forEach((n, i) => {
      let v = new V(...n.xyz).project(camera),
        m = markers[i];
      m.hidden = Math.abs(v.z) > 1;
      m.style.left = (1 + v.x) * 50 + "%";
      m.style.top = (1 - v.y) * 50 + "%";
    });
  const localX = p.x * size.sign;
  let zone =
    p.z < -6
      ? "Scarico"
      : localX > 7.5 &&
          localX < 7.5 + size.gw &&
          p.z < size.garageFront &&
          p.z > -5.5
        ? layout === "hell"
          ? "Lavaggio"
          : "Rimessa"
        : localX > size.left && localX < 7.5 && p.z < size.front
          ? p.z < size.split
            ? localX < (size.bathEnd??size.divider)
              ? "Bagno"
              : "Magazzino"
            : localX < size.divider
              ? "Area tematica"
              : localX > 3.7 && p.z < size.split + 3.6
                ? "Banco"
                : "Area vendita"
          : p.z > size.lane - 4
            ? "Corsia diesel"
            : "Piazzale";
  $("#area").textContent = review
    ? adding
      ? "Tocca un elemento"
      : notes.length + " note · " + (plan ? "Pianta" : "Orbita")
    : performance.now() < warning
      ? "Qui non ci arrivo"
      : path.length
        ? fast
          ? "Corsa"
          : "In cammino"
        : !last && innerWidth < 761
          ? "Tocca a terra"
          : zone;
  disc.position.copy(p);
  disc.position.y += 0.009;
  if (pov) actor.joints.head.visible = false;
  fill.visible = review && roofs;
  const seconds=performance.now()/1000;
  sign?.(true,seconds);twilightFrame?.(seconds);
  reflect?.(camera,cameraInteracting||mobile,r);
  r.shadowMap.autoUpdate=!cameraInteracting;
  r.render(scene, camera);
  actor.joints.head.visible = true;
}
if(globalThis.__damStill && new URLSearchParams(location.search).has("test")){
  world.pumpReady.then(()=>{
    draw();
    r.getContext().finish();
    document.documentElement.dataset.rendered="yes";
  });
}else r.setAnimationLoop(draw);
// The compiled station embeds layout parameters. Read the explicit test flag
// independently, without replacing the embedded station identity or camera.
if (query.has("test") || new URLSearchParams(location.search).has("test"))
  window.test = {
    scene,
    walk,
    get path() {
      return path;
    },
    get fast() {
      return fast;
    },
    world,
    census,
    actor,
    p,
    face: (a) => (yaw = a),
    flushReviewGesture,
    get cameraState(){return {yaw,pitch,distance,center:center.toArray(),review,plan,pinchMode,interactive:review&&(pointers.size>0||performance.now()<reviewGestureUntil)}},
  };

mountSkinConfigurator(skin);
$("#fullScreen").onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen()}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen()}else throw Error("non disponibile")}catch(e){$("#fullScreen").textContent="Espandi il riquadro dall’app";}};
