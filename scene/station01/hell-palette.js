// Pump 11 painted red, shared by the standalone viewer and the station.
export const hellRed = "#d71920";
export function pumpGraphics(root) {
  const seen = new Set();
  root.traverse(({material:m}) => {
    if (!m?.map || seen.has(m)) return;
    const flames=m.name==="HELLS_flames_graphic";
    if (!flames && m.name!=="HELLS_horizontal_wordmark") return;
    seen.add(m);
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
