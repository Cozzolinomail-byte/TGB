// Named overrides are applied before batching, collision and sign registration.
// Occurrences are scoped to a model so adding unrelated objects never renumbers it.
export function layoutResolver(group) {
  const cfg=globalThis.dam54,counts=new Map();
  return (model,x,z,angle=0)=>{
    const n=(counts.get(model)??0)+1;
    counts.set(model,n);
    const key=model+"-"+n;
    const change=cfg?.layout?.[group]?.[key]??{};
    if(cfg){
      const inventory=cfg.inventory??={};
      const items=inventory[group]??={};
      if(items[key])throw Error("Duplicate layout key "+key);
      items[key]={model,x,z,angle};
    }
    return [change.x??x,change.z??z,change.angle??angle];
  };
}
