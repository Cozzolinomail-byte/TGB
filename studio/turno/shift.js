import * as T from 'three';
import {group,box,gem} from '../../personaggi/commessi/model.js';
const V=(...v)=>new T.Vector3(...v),down=V(0,-1,0),ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const windowed=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

function gum(head,mouth){
  const bubble=gem(head,0xf578a5,0,0,0,1,1,1);
  bubble.material.roughness=.24;
  const bits=Array.from({length:6},()=>gem(head,0xee6894,0,0,0,.032,.016,.028));
  return (time,force,elapsed)=>{
    const phase=force?(elapsed+.92)%5.8:(time+4.4)%12.7;
    const r=windowed(phase,1.1,2.77,2.78,2.88);
    const chew=(1-r)*(.5+.5*Math.sin(time*8+.4*Math.sin(time*3)));
    mouth.position.set(.03*chew,-.341-.032*chew,.562);
    mouth.scale.y+=.21*chew;
    mouth.rotation.z+=.11*chew;
    bubble.visible=r>.002;
    bubble.scale.setScalar(.365*r);
    bubble.position.set(0,-.343,.574+.32*r);
    const u=(phase-2.78)/.19;
    bits.forEach((m,k)=>{
      m.visible=u>0&&u<1;
      if(!m.visible)return;
      const a=k*Math.PI/3,dist=.28+.21*u;
      m.position.set(Math.cos(a)*dist,-.34+Math.sin(a)*dist,.91);
      m.rotation.z=a;
    });
  };
}

// Two-link reach in torso coordinates. Keep the elbow outside the jacket.
function reach(a,fore,hand,wrist,tilt,side=1){
  const axis=wrist.clone().sub(a.position),d=axis.length();axis.normalize();
  const elbow=V(side*.74,-1,-.38);
  elbow.addScaledVector(axis,-axis.dot(elbow)).normalize();
  const upper=1.161,lower=1.045,along=(d*d+upper*upper-lower*lower)/(2*d);
  const mid=a.position.clone().addScaledVector(axis,along).addScaledVector(elbow,Math.sqrt(Math.max(0,upper*upper-along*along)));
  a.scale.setScalar(1);
  a.quaternion.setFromUnitVectors(down,mid.clone().sub(a.position).normalize());
  fore.quaternion.setFromUnitVectors(down,wrist.clone().sub(mid).normalize()).premultiply(a.quaternion.clone().invert());
  hand.quaternion.setFromEuler(new T.Euler(tilt,-1.44,.03));
  hand.quaternion.premultiply(a.quaternion.clone().multiply(fore.quaternion).invert());
}

function actor(p,i){
  const {root,head,torso,mouth}=p,{a,fore,hand}=root.userData[1];
  const left=root.userData[-1];
  const rest=[a,fore,hand,left.a,left.fore,left.hand].map(o=>[o,o.rotation.clone(),o.scale.clone()]);
  const phone=group(torso),stick=group(torso);
  box(phone,0x151c24,0,0,0,.326,.56,.054);
  box(phone,0x85e2da,0,0,-.029,.288,.51,.008);
  box(phone,0x3c474c,.091,.195,.031,.091,.114,.021);
  gem(phone,0x0b1215,.091,.213,.047,.029,.029,.009);
  for(let n=0;n<3;n++)box(phone,0xfaf4dd,0,.137-n*.086,-.035,.21,.03,.004);
  box(stick,0x222836,0,0,.29,.097,.098,.41);
  box(stick,0xf9ead2,0,0,.056,.052,.054,.137);
  box(stick,0x64e4dc,0,.05,.402,.05,.009,.025);
  const mist=Array.from({length:4},()=>{const m=gem(torso,0xfffcf4,0,0,0,1,1,1);m.material.transparent=true;m.material.depthWrite=false;return m});
  const chew=i===2?gum(head,mouth):null;
  return (t,mode,elapsed,moveHand,detail)=>{
    for(const [o,r,s] of rest){o.rotation.copy(r);o.scale.copy(s)}
    p.move(t);
    const clock=t*[.92,1.11,1,.75][i]+2.3*i;
    const glance=Math.sin(clock*1.25)*windowed(clock%7,1,1.55,3,3.8);
    head.rotation.y+=glance*[.21,.13,.32,.16][i];
    torso.rotation.z+=.017*Math.sin(clock);
    if(mode==='counter'&&!detail){
      moveHand(t,i,false);
      atCounter(p,i,t);
      if(chew)chew(t,false,elapsed);
      phone.visible=stick.visible=false;
      mist.forEach(m=>m.visible=false);
      return;
    }
    const auto=mode==='auto',cycle=(t+i*6.8)%27;
    const task=detail?'idle':auto?(cycle<8?'idle':cycle<18?'phone':'break'):mode;
    const life=auto?(cycle<8?cycle:cycle<18?cycle-8:cycle-18):elapsed;
    const read=task==='phone',smoke=task==='break'&&!chew;
    const up=windowed((life+i*.29)%6.3,.3,1.38,2.36,3.43);
    const weight=auto?windowed(life,0,.68,read?9.32:8.32,read?10:9):1;
    const initial=[a,fore,hand].map(o=>o.quaternion.clone());
    const look=read?weight*(.86+.14*Math.sin(clock)):0;
    head.rotation.x+=.56*look+.115*up*Number(smoke)*weight;
    head.rotation.y+=.19*look;
    if(chew)chew(t,!auto&&(task==='break'||task==='gum'),life);
    phone.visible=read&&weight>.04;stick.visible=smoke&&weight>.04;
    moveHand(t,i,detail,read?.51:smoke?.72:0);
    if(read){
      const tilt=-.36+.07*Math.sin(clock);
      phone.position.set(.285,1.265+.086*Math.sin(clock),1.05);
      phone.rotation.set(tilt,-.08,.06*Math.sin(clock));
      const wrist=phone.position.clone().add(V(.19,-.233,-.06));
      reach(a,fore,hand,wrist,-2.61);
      root.userData[1].hand.getObjectByName('thumb1').rotation.x-=.24*Math.max(0,Math.sin(clock*3));
    }
    const lips=head.localToWorld(V(0,-.34,.58));torso.worldToLocal(lips);
    if(smoke){
      stick.position.copy(V(.65,.52,1.06)).lerp(lips,up);
      stick.rotation.set(.85-.56*up,.17,0);
      const wrist=stick.position.clone().add(V(.105,-.18,.32).applyQuaternion(stick.quaternion));
      reach(a,fore,hand,wrist,-2.32-.54*up);
    }
    if((read||smoke)&&weight<1){
      const prop=read?phone:stick;
      const ref=hand.worldToLocal(prop.getWorldPosition(V()));
      [a,fore,hand].forEach((o,k)=>o.quaternion.slerp(initial[k],1-weight));
      a.scale.lerp(rest[0][2],1-weight);
      prop.position.copy(torso.worldToLocal(hand.localToWorld(ref)));
    }
    mist.forEach((m,k)=>{
      const u=((life+i*.29)%6.3-2.75-k*.14)/1.52;
      m.visible=smoke&&u>0&&u<1;
      if(!m.visible)return;
      m.position.copy(lips).add(V(.06*Math.sin(k+4*u),.6*u*u,.04+.85*u));
      m.scale.setScalar(.04+.15*u);m.material.opacity=.29*(1-u);
    });
  }
}
function atCounter({root,torso,head},i,t){
  if(i===1){
    const u=t%6.8, f=windowed(u,.7,1.15,3.35,3.51);
    const twitch=f*(.55+.45*Math.sin(10*t));
    torso.rotation.z+=.029*twitch;
    head.rotation.x+=.12*f-.11*windowed(u,3.5,3.9,5.6,6.1);
    for(const side of [-1,1]){
      const {a,fore}=root.userData[side];
      a.rotation.z+=side*.075*twitch;
      fore.rotation.x+=.18*twitch;
    }
    return;
  }
  if(i===0){torso.rotation.x=.055+.006*Math.sin(t*1.6);head.rotation.set(-.03,.035*Math.sin(t),0)}
  if(i===3){
    const nod=windowed(t%8,2,3.35,3.61,5.8);
    torso.rotation.z=.093+.018*Math.sin(.84*t);
    head.rotation.x+=.23*nod;
  }
  torso.updateMatrix();
  const inv=torso.matrix.clone().invert();
  for(const s of [-1,1]){
    const {a,fore,hand}=root.userData[s];
    const wrist=V(s*(i===0?.146:i===3?.177:.16),1.013,i===3&&s===1?.376:.328);
    wrist.divide(root.scale).applyMatrix4(inv);
    reach(a,fore,hand,wrist,0,s);
    const palm=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,Math.PI,s*(i===0?.11:.19),'XYZ'));
    const parent=torso.quaternion.clone().multiply(a.quaternion).multiply(fore.quaternion);
    hand.quaternion.copy(parent.invert().multiply(palm));
    for(let n=0;n<4;n++){
      const digit=hand.getObjectByName('digit'+s+'_'+n);
      const u=(t+.11*n)%4.7;
      const tap=i===2&&s===1?Math.max(0,Math.sin(9*u+.72*Math.sin(2.4*u)))**2*(1-ease(u,1.46,1.62)+windowed(u,2.77,2.85,3.45,3.58)):0;
      digit.rotation.x=-.065+1.12*tap;
    }
  }
}
export function shift(scene,people){
  const cast=people.map(actor),stage=group(scene),counter=group(stage,0,0,.455);
  people.forEach(p=>stage.add(p.root));
  box(counter,0x205351,0,.47,0,3.1,.94,.28);
  box(counter,0xdaa151,0,.951,0,3.14,.056,.31);
  box(counter,0xefa355,0,.81,.144,3.1,.02,.008);
  return (t,mode,elapsed,hands,detail,zoom,angle)=>{
    counter.visible=!detail&&mode==='counter';
    stage.rotation.y=counter.visible?angle:0;
    people.forEach((p,i)=>{
      cast[i](t,mode,elapsed,hands[i],detail);
      p.root.rotation.y=counter.visible?0:angle;
    });
  };
}
