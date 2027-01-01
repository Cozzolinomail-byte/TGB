const gradeCanvas=document.createElement("canvas");
const gl=gradeCanvas.getContext("webgl2",{preserveDrawingBuffer:true});
const program=gl.createProgram();
function compile(type,src){
 const shader=gl.createShader(type);
 gl.shaderSource(shader,"#version 300 es\n"+src);
 gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
 gl.attachShader(program,shader);
}
compile(gl.VERTEX_SHADER,`out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`);
compile(gl.FRAGMENT_SHADER,`precision highp float;
uniform sampler2D frame;uniform int mode;
in vec2 uv;out vec4 color;
void main(){
 vec3 c=texture(frame,uv).rgb;
 float l=dot(c,vec3(.27,.62,.11));
 vec3 low=vec3(.055,.105,.135);
 vec3 mid=vec3(.64,.66,.57);
 vec3 high=vec3(1.,.945,.78);
 vec3 base=mix(low,mid,min(1.,l*2.));
 base=mix(base,high,max(0.,2.*l-1.));
 float warm=smoothstep(.0,.13,c.r-c.b);
 float cool=smoothstep(.0,.09,c.b-c.r);
 vec3 tint=mix(vec3(-.055,.035,.075),vec3(.135,-.047,-.025),warm);
 base+=tint*4.*l*(1.-l);
 base+=cool*vec3(-.055,.06,.02)*(1.-smoothstep(.38,.63,l));
 vec3 result=base+(c-l)*vec3(.96,.82,.86);
 float sat=max(c.r,max(c.b,c.g))-min(c.r,min(c.g,c.b));
 result=mix(result,c*vec3(.98,.85,.77)+vec3(.035,.045,.045),smoothstep(.3,.78,sat));
 float k=4.*l*(1.-l);
 vec3 d=c-l;
 vec3 blue=vec3(.045,.105,.235);
 float red=smoothstep(.04,.31,c.r-c.g);
 float gold=smoothstep(.12,.48,c.g-c.b)*smoothstep(.2,.6,c.r);
 if(mode==0 || mode>=11)result=c;
 if(mode==1 || mode==4){
   float keep=mode==1?max(red,gold):gold;
   float t=smoothstep(.0,.63,l);
   vec3 paper=mix(blue,vec3(.97,.965,.91),l);
   result=mix(paper,vec3(l),t*.85)+d*mix(.32,1.14,keep);
   result=max(result,blue*pow(1.-l,2.)*.93);
 }
 if(mode==2){
   vec3 sep=mix(vec3(.104,.105,.066),vec3(1.,.931,.745),l);
   result=sep+vec3(.10,.059,-.035)*k+d*vec3(.84,.72,.56);
   result+=.028*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.545)-.5);
 }
 if(mode==3 || mode==5){
   vec3 a=mode==3?vec3(.065,.04,.32):vec3(-.06,.22,.115);
   vec3 b=mode==3?vec3(.38,-.16,.19):vec3(.41,.02,-.16);
   result=vec3((l-.38)*1.13+.36)+d*1.35+k*mix(a,b,smoothstep(.23,.77,l+.18*(.5-uv.x)));
 }
 if(mode==6)result=vec3((l-.4)*1.28+.37)+d*1.21+vec3(.128,.07,-.12)*k;
 if(mode==7)result=vec3(.045,.075,.08)+vec3(.92,.9,.82)*l+d*.54+vec3(-.07,.028,.05)*k;
 if(mode==8)result=vec3(.014,.009,.05)+vec3(.97,.84,.83)*pow(l,1.58)+d*vec3(1.34,.73,.68)+vec3(.07,-.045,.025)*k;
 if(mode==9)result=vec3(.09,.046,.017)+vec3(.99,.88,.69)*l+d*.63+vec3(.215,.054,-.067)*k;
 color=vec4(result,1.);
}`);
gl.linkProgram(program);gl.useProgram(program);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
function grade(){
 const source=E.domElement;
 gradeCanvas.width=source.width;gradeCanvas.height=source.height;
 gl.viewport(0,0,source.width,source.height);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 gl.drawArrays(gl.TRIANGLES,0,3);
 gradeCanvas.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:99999";
 document.body.append(gradeCanvas);
}

window.showGrade=(m,label)=>{
 const sky=v.getObjectByName("Cielo · gradiente desertico").material;
 if(!sky.userData.rose){
 sky.fragmentShader=sky.fragmentShader.replace("gl_FragColor=vec4(mix(day,afterglow,dusk),1.);",
 "afterglow=mix(vec3(.94,.24,.185),vec3(.49,.13,.345),smoothstep(.0,.15,h)); afterglow=mix(afterglow,vec3(.045,.109,.33),smoothstep(.095,.305,h)); afterglow+=vec3(.25,.087,.033)*pow(west,7.)*(1.-smoothstep(.04,.31,h));gl_FragColor=vec4(mix(day,afterglow,dusk),1.);");
 sky.needsUpdate=true;sky.userData.rose=true;
 }
 const amb=v.children.find(o=>o.isHemisphereLight);
 amb.color.set(m===11?0xb7d2ff:0x93bdff);
 amb.groundColor.set(m===11?0xb0a1ae:0x8895c1);
 amb.intensity=m===11?1.26:1.39;
 Ie();
 gl.uniform1i(gl.getUniformLocation(program,'mode'),m);
 gl.drawArrays(gl.TRIANGLES,0,3);
 let tag=document.getElementById('gradeName')||document.createElement('div');
 tag.id='gradeName';tag.textContent=label;
 tag.style.cssText='position:fixed;top:15px;left:16px;background:#10203aef;color:#fff4d6;font:700 29px Arial;letter-spacing:1px;padding:8px 14px;z-index:100001;border-left:6px solid #ffbc57';
 document.body.append(tag);
};
