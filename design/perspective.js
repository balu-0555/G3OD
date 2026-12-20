// Perspective study. One static buffer for the current world and a small dynamic fox.
function makeView(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,'#version 300 es\n'+source)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 pigment;
 uniform vec3 eye;
 uniform vec4 turn;
 uniform vec2 lens;
 uniform bool bake;
 out vec3 world;
 out vec3 rgb;
 out float distanceToEye;
 void main(){
   world=position;
   if(bake){
     gl_Position=vec4((position.xz+position.y*vec2(.81,.43))/26.,-position.y/12.,1.);
     return;
   }
   vec3 p=position-eye;
   float right=p.x*turn.x+p.z*turn.y;
   float f=p.x*turn.y-p.z*turn.x;
   float up=p.y*turn.z-f*turn.w;
   float depth=f*turn.z+p.y*turn.w;
   gl_Position=vec4(right*lens.x,up*lens.y,1.002*depth-.12,depth);
   rgb=pigment;
   distanceToEye=length(p);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 rgb;
 in float distanceToEye;
 in vec3 world;
 uniform highp sampler2DShadow shade;
 uniform bool bake;
 uniform float twilight;
 uniform vec3 eye;
 uniform vec3 pickup;
 out vec4 pixel;
 void main(){
   if(bake){pixel=vec4(1.);return;}
   vec2 uv=(world.xz+world.y*vec2(.81,.43))/52.+.5;
   float sun=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     sun+=texture(shade,vec3(uv+vec2(float(i),float(j))*.00085,.5-(world.y+.095)/24.))/9.;
   }
   vec3 atmosphere=mix(vec3(.94,.88,.69),vec3(.56,.49,.62),twilight);
   vec3 cool=mix(vec3(.51,.62,.70),vec3(.26,.35,.54),twilight);
   vec3 warm=mix(vec3(1.14,1.035,.87),vec3(.95,.72,.62),twilight);
   vec3 lit=rgb*mix(cool,warm,sun)+vec3(.015,.025,.056)*twilight;
   float rim=pow(max(0.,dot(normalize(world-eye),normalize(vec3(-.81,.16,-.43)))),6.);
   float fog=smoothstep(1.,32.,distanceToEye)*.90;
   lit=mix(lit,atmosphere,fog)+rim*vec3(.28,.14,.04)*smoothstep(2.,17.,distanceToEye);
   if(pickup.z!=0. && world.y<.025){
     float r=length(world.xz-pickup.xy);
     vec3 tint=pickup.z<0.?vec3(1.,.22,.09):vec3(.78,1.,.43);
     lit=mix(lit,tint,.34*(1.-smoothstep(.45,.5,r))+.65*(1.-smoothstep(.018,.045,abs(r-.5))));
   }
   pixel=vec4(lit,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uniforms=Object.fromEntries(['lens','eye','turn','twilight','bake','shade','pickup'].map(k=>[k,gl.getUniformLocation(program,k)]))
 const scenery=gl.createBuffer(),actor=gl.createBuffer()
 // Build the directional depth texture once per static edit, never per camera step.
 const depthMap=gl.createTexture(),shadowBuffer=gl.createFramebuffer()
 gl.bindTexture(gl.TEXTURE_2D,depthMap)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024)
 for(const [key,value] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],
   [gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
   [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])
   gl.texParameteri(gl.TEXTURE_2D,key,value)
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowBuffer)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthMap,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth map unavailable')
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 let count=0,vertices,items=[]
 function bind(buffer){
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   for(let i=0;i<2;i++){
     gl.enableVertexAttribArray(i)
     gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
   }
 }
 function load(hero){
   const data=[]
   landscape(data);items=[]
   for(const p of [...field(),...state.placed]){
     if(p.id===hero)continue
     const a=p.asset||{...initial(p.type),height:p.height}
     const first=data.length
     model(data,a,p.x,p.z,p.yaw??(a.type===8?0:Math.sin(p.x*13+p.z)*3),null)
     items.push({id:p.id,asset:a,x:p.x,z:p.z,first,last:data.length})
   }
   bind(scenery)
   count=data.length/6
   vertices=new Float32Array(data)
   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
   gl.bindTexture(gl.TEXTURE_2D,null)
   gl.bindFramebuffer(gl.FRAMEBUFFER,shadowBuffer)
   gl.viewport(0,0,1024,1024)
   gl.enable(gl.DEPTH_TEST)
   gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.uniform1i(uniforms.bake,1)
   gl.drawArrays(gl.TRIANGLES,0,count)
   gl.uniform1i(uniforms.bake,0)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.bindTexture(gl.TEXTURE_2D,depthMap)
 }
 function frame(camera,animal,dusk,mark){
   const {yaw,pitch,x,z}=camera
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clearColor(0,0,0,0)
   canvas.classList.toggle('twilight',dusk)
   gl.uniform3f(uniforms.pickup,mark?.x??0,mark?.z??0,mark?(mark.ok?1:-1):0)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.enable(gl.DEPTH_TEST)
   gl.uniform3f(uniforms.eye,x,camera.h??1.6,z)
   gl.uniform4f(uniforms.turn,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch))
   gl.uniform2f(uniforms.lens,1.46*canvas.height/canvas.width,1.46)
   gl.uniform1f(uniforms.twilight,Number(dusk))
   bind(scenery);gl.drawArrays(gl.TRIANGLES,0,count)
   if(animal){
     const data=[]
     model(data,animal.asset,animal.x,animal.z,animal.heading,animal.phase)
     bind(actor)
     gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
     gl.drawArrays(gl.TRIANGLES,0,data.length/6)
   }
 }
 return {load,frame,get items(){return items},pick:ray=>pickMesh(items,vertices,ray),error:()=>gl.getError()}
}
function triangle(data,a,b,c,color){
 for(const p of [a,b,c])data.push(...p,...color)
}
function landscape(data){
 const grass=state.blank?[.52,.66,.43]:[.49,.66,.28]
 const edge=(x,z)=>[x,0,z]
 for(let i=-22;i<22;i++)for(let j=-22;j<22;j++){
   const n=1+.08*Math.sin(i*.59+j*.42)+.04*Math.cos(j*.95+i)
   triangle(data,edge(i,j),edge(i+1,j),edge(i,j+1),grass.map(v=>v*n))
   triangle(data,edge(i+1,j),edge(i+1,j+1),edge(i,j+1),grass.map(v=>v*n*.98))
 }
 if(!state.blank)for(let i=-44;i<44;i++){
   const a=i/2,b=a+.5
   for(const [w,y,col] of [[1.55,.004,[.73,.72,.32]],[1.21,.009,[.87,.69,.4]]]){
     const p=[track(a)-w,y,a],q=[track(a)+w,y,a],r=[track(b)-w,y,b],s=[track(b)+w,y,b]
     triangle(data,p,q,r,col);triangle(data,r,q,s,col)
   }
 }
 // A distant, non-editable ridgeline frames the bounded test map.
 for(let j=0;j<72;j++){
   const ridge=(i,low)=>{
     const a=i*Math.PI/36
     return [Math.sin(a)*30,low?-4:6+2*Math.sin(a*5)+Math.cos(a*15),Math.cos(a)*30]
   }
   const tint=[.17,.38+.05*Math.sin(j),.33]
   triangle(data,ridge(j,true),ridge(j,false),ridge(j+1,false),tint)
   triangle(data,ridge(j,true),ridge(j+1,false),ridge(j+1,true),tint)
 }
}
function model(data,a,x,z,yaw,phase){
 const k=a.height/heights[a.type]/1000,c=Math.cos(yaw),s=Math.sin(yaw)
 const w=a.width/100
 // Only the animated actor needs a separate contact patch.
 const radius=a.height*(a.type<3?.31:a.type===3?1:.5)
 const shadowPoint=i=>[x+radius*(.3+Math.cos(i*Math.PI/5)),.014,z+radius*.7*Math.sin(i*Math.PI/5)]
 if(phase!==null)for(let i=0;i<10;i++)
   triangle(data,[x,.014,z],shadowPoint(i),shadowPoint(i+1),[.29,.43,.20])
 for(const f of facesFor(a,phase)){
   const points=[]
   for(let j=0;j<9;j+=3){
     const X=f[j]*k*w*(a.type>=7?1:1+.055*Math.sin(.013*f[j+1]+a.seed)),Z=f[j+2]*k*w
     points.push([x+c*X-s*Z,k*f[j+1],z+s*X+c*Z])
   }
   const [A,B,C]=points
   const u=B[0]-A[0],v=B[1]-A[1],h=B[2]-A[2],l=C[0]-A[0],m=C[1]-A[1],n=C[2]-A[2]
   const X=v*n-h*m,Y=h*l-u*n,Z=u*m-v*l
   const light=.75+.38*Math.max(0,(-.58*X+.73*Y-.31*Z)/(Math.hypot(X,Y,Z)||1))
   const rgb=shadeFor(a,f)
   triangle(data,A,B,C,rgb.map(v=>v*light/255))
 }
}
