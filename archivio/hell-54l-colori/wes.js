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
uniform sampler2D frame;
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
