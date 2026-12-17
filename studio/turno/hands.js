// Share Parker's meshes, keeping the local skin material and independent joints.
export function fitHands(root, joints) {
  const rigs = [-1,1].map(s => {
    const {hand} = root.userData[s];
    const skin = hand.children[0].material;
    const wrist = joints["wrist"+s];
    hand.clear();
    hand.position.y = -1.045;
    hand.scale.set(1.13,1.02,1.12);
    hand.rotation.y = -s*1.41;
    function attach(part) {
      const copy = part.clone(false);
      if (copy.isMesh) copy.material = skin;
      for (const mesh of part.children.filter(o=>o.isMesh)) {
        const child = mesh.clone(false);
        child.material = skin;
        copy.add(child);
      }
      hand.add(copy);
      return copy;
    }
    wrist.children.filter(o=>o.isMesh).forEach(attach);
    const digits = Array.from({length:4},(_,n)=>attach(joints['digit'+s+'_'+n]));
    const thumb = attach(joints['thumb'+s]);
    return {hand,s,digits,thumb};
  });
  return (time,index,show,hold=0) => {
    for(const {hand,s,digits,thumb} of rigs) {
      const phase = time*1.7 + index + s*.45;
      const grip = s===1 && hold ? hold : show ? .5-.5*Math.cos(time*2.35) : .15+.035*Math.sin(phase);
      hand.rotation.z = s*(.08+.025*Math.sin(phase));
      digits.forEach((finger,n)=>{
        finger.rotation.x = -(.055+grip*1.25)*(.8+.09*n);
        finger.rotation.z = -s*(n-1.5)*.045*(1-grip);
      });
      thumb.rotation.z = s*(.55-.76*grip);
      thumb.rotation.x = -.12-.65*grip;
    }
  };
}

export function fitTeam(people, joints) {
  return people.map(({root}, i) => {
    root.scale.y = [0.261, 0.248, 0.264, 0.257][i];
    return fitHands(root, joints);
  });
}
