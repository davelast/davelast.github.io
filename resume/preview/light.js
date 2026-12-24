// A moving macro lens. Trace the entry and exit of light through each liquid sphere.
function glassLight(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
 if(!gl)return null;
 const prog=gl.createProgram();
 function attach(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh);
 }
 attach(gl.VERTEX_SHADER,'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}');
 attach(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform vec2 res;
 uniform float t;
 uniform float scene;
 const vec3 milk=vec3(.94,.96,.99), sky=vec3(.37,.59,.89), blue=vec3(.06,.24,.55);
 float sq(float a){return a*a;}
 float lobe(float a,float w){return exp(-sq(a/w));}
 vec3 studio(vec3 d){
   float y=d.y+.21*d.x+.09*sin(t*.75+d.x*4.);
   vec3 col=mix(vec3(.06,.16,.39),vec3(.78,.90,1.),smoothstep(-.65,.22,y));
   col=mix(col,vec3(.99,.8,.64),lobe(y+.23,.125));
   col+=vec3(1.,.97,.9)*lobe(y+.08,.082);
   col+=vec3(.64,.81,1.)*lobe(y-.5,.18);
   col+=vec3(1.3)*smoothstep(.967,.99,dot(d,normalize(vec3(-.7,.65,.26))));
   col+=vec3(.9,.7,.52)*smoothstep(.84,1.,dot(d,normalize(vec3(.65,-.4,.62))));
   col*=1.-.55*lobe(d.x+.55,.032)*smoothstep(.1,.4,d.y);
   return col;
 }
 vec3 drop(vec3 bg,vec2 p,float radius,float blur){
   vec2 v=p/radius;
   float r=length(v);
   if(r>1.+blur)return bg;
   vec3 n=normalize(vec3(v,sqrt(max(.0001,1.-dot(v,v)))));
   vec3 ray=vec3(0.,0.,-1.);
   vec3 inside=refract(ray,n,.739);
   vec3 exitN=normalize(n-2.*dot(n,inside)*inside);
   vec3 outRay=refract(inside,-exitN,1.353);
   vec3 pass=studio(outRay);
   vec3 refl=studio(reflect(ray,n));
   float f=.04+.96*pow(1.-n.z,3.);
   vec3 col=mix(pass,refl,f);
   col+=refl*pow(max(0.,refl.r-.7),2.)*.85;
   col+=vec3(.34,.51,.7)*lobe(r-.98,.019);
   col-=vec3(.44,.38,.23)*lobe(r-.945,.026);
   col+=vec3(.75,.52,.32)*lobe(r-.905,.019)*max(0.,v.x);
   col+=vec3(.7,.85,1.)*lobe(r-.885,.026)*max(0.,-v.y);
   col+=vec3(.6,.7,.8)*lobe(r-.66,.012)*smoothstep(.15,.6,v.y);
   return mix(bg,col,1.-smoothstep(1.-blur,1.+blur,r));
 }
 void main(){
   vec2 uv=gl_FragCoord.xy/res;
   float aspect=res.x/res.y;
   vec2 scale=vec2(aspect,1.);
   bool tall=aspect<.8;
   float h=uv.y+.15*uv.x+.06*cos(t*.5+uv.x*4.);
   vec3 c=mix(vec3(.98,.84,.73),milk,smoothstep(-.08,.36,h));
   c=mix(c,sky,smoothstep(.34,1.5,h));
   c+=.09*lobe(h-.36,.068);
   float k=tall?aspect:1.;
   vec2 p=(uv-(tall?vec2(.68,.80):vec2(.795,.56)))*scale/k;
   p+=vec2(.08*cos(t*.62),.055*sin(t*.86));
   if(scene==2.){
     p=(uv-.5)*scale+vec2(-.42,.32+.15*sin(t));
     c=drop(c,p,1.08+.1*sin(t),.005)*blue;
   }else if(scene==6.){
     vec2 q=(uv-.5)*scale/k;
     c=drop(c,q-vec2(.43*aspect/k,.63/k+.065*sin(t)),.39,.005);
     c=drop(c,q+vec2(.48*aspect/k,.55/k+.055*cos(t)),.37,.005);
     c=drop(c,q+vec2(.28,.36/k+.04*sin(t)),.043,.015);
   }else{
     c=drop(c,p+vec2(.385,.335+.06*sin(t)),.082,.012);
     c=drop(c,p-vec2(.365,.38+.03*sin(t)),.12,.01);
     c=drop(c,p+vec2(.50,.19+.045*cos(t)),.028,.034);
     c=drop(c,p,.395+.044*cos(t*.7),.003);
   }
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   gl_FragColor=vec4(c+(grain-.5)*.032,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const time=gl.getUniformLocation(prog,'t'),size=gl.getUniformLocation(prog,'res'),scene=gl.getUniformLocation(prog,'scene');
 return (t,i)=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;
   const s=Math.min(devicePixelRatio,1920/Math.max(1,w,h));
   if(canvas.width!==Math.round(s*w)||canvas.height!==Math.round(s*h)){
     canvas.width=Math.round(w*s);canvas.height=Math.round(h*s);gl.viewport(0,0,canvas.width,canvas.height);
   }
   gl.uniform1f(time,t);gl.uniform1f(scene,i);gl.uniform2f(size,canvas.width,canvas.height);
   gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
