import {ClampToEdgeWrapping,MeshStandardMaterial} from "three";
import {drawHellWordmark} from "./hell-wordmark.js";
// Pump 11 painted red, shared by the standalone viewer and the station.
export const hellRed = "#d71920";
export function pumpGraphics(root) {
  const seen = new Set();
  const paints = new Map();
  root.traverse(mesh => {
    let m=mesh.material;
    if(m?.name==="HELLS_flames_graphic" && m.isMeshBasicMaterial){
      // The GLB uses unlit quads without normals. Share the paint across all sides.
      if(!mesh.geometry.attributes.normal)mesh.geometry.computeVertexNormals();
      if(!paints.has(m)){
        const map=m.map;
        // Prevent the opaque bottom row from filtering into the transparent top.
        map.wrapT=ClampToEdgeWrapping;
        map.needsUpdate=true;
        paints.set(m,new MeshStandardMaterial({
          name:m.name,map,alphaTest:m.alphaTest,side:m.side,roughness:.78,metalness:0
        }));
      }
      mesh.material=m=paints.get(m);
      mesh.receiveShadow=true;
    }
    if (!m?.map || seen.has(m)) return;
    const flames=m.name==="HELLS_flames_graphic";
    if (!flames && m.name!=="HELLS_horizontal_wordmark") return;
    seen.add(m);
    // Keep the approved pump geometry/UVs and texture dimensions; update only the wordmark artwork.
    if(!flames&&m.map.image){
      const original=m.map,im=original.image,cv=document.createElement("canvas");
      cv.width=im.width||1024;cv.height=im.height||239;
      drawHellWordmark(cv.getContext("2d"),cv.width,cv.height,hellRed);
      const revised=original.clone();revised.image=cv;revised.needsUpdate=true;m.map=revised;m.needsUpdate=true;
    }
    // Keep original alpha, yellow and UVs. Replace only the printed red ink.
    m.customProgramCacheKey=()=>flames?"hell-flames":"hell-wordmark";
    m.onBeforeCompile=shader=>{
      shader.uniforms.hellInk={value:m.color.clone().set(hellRed)};
      shader.fragmentShader="uniform vec3 hellInk;\n"+shader.fragmentShader.replace(
        "#include <map_fragment>",
        "#include <map_fragment>\n"+(flames?
          "if(diffuseColor.g < diffuseColor.r * 0.35) diffuseColor.rgb=hellInk;":
          "diffuseColor.rgb=hellInk;")
      );
    };
  });
}
