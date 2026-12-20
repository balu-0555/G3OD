const $=id=>document.getElementById(id)
const cv=$('preview'), ctx=cv.getContext('2d')
const names=['Summer Linden','Silver Fir','Amber Aspen','Granite','Hazel','Sedge','Daisy','Custom form','Red fox']
const palettes=[['#1e6650','#77ad42','#c5dc59'],['#a34b32','#e58935','#ffcc56'],['#1e524d','#43827c','#9dca89']]
const layers=['Trees','Rocks','Shrubs','Grass','Flowers']
const counts=[125,65,100,920,230],colors=['#94bf78','#b6aaa8','#598257','#bacd60','#f7d573']
const paths={
 asset:'M12 2 22 7.5 12 13 2 7.5Z M2 7.5V17L12 22 22 17V7.5M12 13V22',
 world:'M2 6 9 3 15 6 22 3V18L15 21 9 18 2 21Z M9 3V18M15 6V21',
 undo:'M9 5 3 11 9 17M3 11H14Q21 11 21 19',
 export:'M12 15V2M7 7 12 2 17 7M3 14V21H21V14',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 add:'M12 4V20M4 12H20',roll:'M20 5V10H15M4 19V14H9M20 10A8 8 0 0 0 5 7M4 14A8 8 0 0 0 19 17',
 right:'M4 12H20M14 6 20 12 14 18', frame:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const button=(label,action,cls='',attr='')=>`<button class="${cls}" data-do="${action}" ${attr}>${label}</button>`

const heights=[4,5.75,4.88,.75,.8,.39,.65,2,1.26]
const initial=(type=0)=>({type,height:heights[type],width:100,palette:0,seed:271,tint:'',sides:7,base:72,tail:100,middle:100,tip:32})
const fresh=blank=>({blank,asset:initial(),seeds:[16,31,80,43,9],placed:[],hidden:[],layer:0,selected:null,editing:false})
let state=fresh(false),page=location.hash.slice(1)||'home',historyStack=[],angle=.25,zoom=1,drag=null
let tool='select',advanced=false,cam={x:0,z:0,yaw:0,pitch:.61,span:30},hit=[],fx=0
const sprites=new Map()
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const selected=()=>state.placed.find(p=>p.id===state.selected)
function save(){historyStack.push({state:structuredClone(state),page});if(historyStack.length>32)historyStack.shift()}
function toast(s){$('hint').textContent=s}
function range(label,key,value,min,max,step,suffix){
  return `<label><span class="row">${label}<output id="${key}Out">${value}${suffix}</output></span><input type="range" aria-label="${label}" data-key="${key}" data-unit="${suffix}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
}

// Closed polygon rings let designers trade silhouette detail for triangles.
function facesFor(a,phase=null){
 if(a.type===8)return fox(a,phase)
 if(a.type!==7)return fixtures.meshes[a.type]
 const faces=[],N=a.sides
 const rings=[a.base,a.middle,a.tip].map((r,k)=>Array.from({length:N},(_,i)=>{
   const theta=2*Math.PI*i/N
   return [r*10*Math.cos(theta),k*1000,r*10*Math.sin(theta)]
 }))
 for(let i=0;i<N;i++){
   const j=(i+1)%N
   const add=(a,b,c,v)=>faces.push([...a,...b,...c,Math.round(v*.42),v,Math.round(v*.88)])
   for(let k=0;k<2;k++){
     const lo=rings[k],hi=rings[k+1],v=Math.round(136+32*k+45*Math.cos(i*6.28/N))
     add(lo[i],hi[i],lo[j],v);add(hi[i],hi[j],lo[j],v+9)
   }
   add([0,0,0],rings[0][i],rings[0][j],85)
   add([0,2000,0],rings[2][j],rings[2][i],226)
 }
 return faces
}
function tree(c,a,x,y,unit,yaw){
  const faces=facesFor(a,c===ctx&&fx&&page==="asset"?performance.now()*.007:null),h=heights[a.type]
  const scale=unit*a.height/h, pitch=c===ctx?.16:.28
  const s=Math.sin(yaw),co=Math.cos(yaw),w=a.width/100
  const tris=faces.map(f=>{
    const pts=[]
    let depth=0
    for(let i=0;i<9;i+=3){
      const X=f[i]*w,Y=f[i+1],Z=f[i+2]*w
      const z=(X*s+Z*co)
      const jitter=a.type>=7?0:Math.sin(.013*Y+a.seed)*.055
      pts.push([x+scale*(X*co-Z*s)*(1+jitter)/1000,y-scale*(Y*.987-z*pitch)/1000])
      depth+=z+Y*pitch
    }
    return {pts,depth,f}
  }).sort((a,b)=>a.depth-b.depth)
  for(const {pts:[A,B,C],f} of tris){
    let rgb=f.slice(9)
    const leaf=a.type===8?rgb[0]>100&&rgb[2]<80:a.type>=3?true:a.type===2?rgb[0]>145&&rgb[2]<130:rgb[1]>rgb[0]
    const light=1+.19*Math.sin((A[0]+B[1]+C[0])*.06)
    if(a.tint&&leaf){
      const k=.35+Math.max(...rgb)/280
      rgb=[1,3,5].map(i=>parseInt(a.tint.slice(i,i+2),16)*k)
    }else if(a.palette&&leaf){
      const hex=palettes[a.palette][Math.min(2,Math.floor(Math.max(...rgb)/90))]
      rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
    }
    c.fillStyle=c.strokeStyle='rgb('+rgb.map(n=>Math.round(n*light)).join(',')+')'
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.closePath();c.lineWidth=.65;c.fill();c.stroke()
  }
}

const track=z=>3.8*Math.sin(.25*z)+1.1*Math.sin(.41*z)
function project(x,z){
 const {yaw,pitch,span}=cam,u=cv.clientWidth/span,s=Math.sin(yaw),c=Math.cos(yaw)
 x-=cam.x;z-=cam.z
 return [cv.clientWidth/2+u*(x*c-z*s),cv.clientHeight/2+u*pitch*(x*s+z*c)]
}
function ground(X,Y){
 const {yaw,pitch,span}=cam,u=cv.clientWidth/span,s=Math.sin(yaw),c=Math.cos(yaw)
 const a=(X-cv.clientWidth/2)/u,b=(Y-cv.clientHeight/2)/(pitch*u)
 return [cam.x+a*c+b*s,cam.z-a*s+b*c]
}
function valid(x,z){
 return Math.max(Math.abs(x),Math.abs(z))<=20&&(state.blank||Math.hypot(x,z)>5&&Math.abs(x-track(z))>2)
}
function field(){
 if(state.blank)return []
 const rows=[]
 fixtures.plan.forEach(([t,X,Z,S],i)=>{
   if(state.hidden.includes(i))return
   const layer=t<3?0:t-2,delta=state.seeds[layer]-[16,31,80,43,9][layer]
   let x=X/100,z=Z/100
   if(delta){
     const a=x+Math.sin((i+1)*delta)*1.9,b=z+Math.cos((i+1)*delta)*1.9
     if(valid(a,b)){x=a;z=b}
   }
   rows.push({id:'g'+i,x,z,type:t,height:heights[t]*S/100})
 })
 return rows
}
function sprite(a,yaw){
 const key=JSON.stringify([a,Math.round(yaw*8)])
 if(!sprites.has(key)){
   if(sprites.size>60)sprites.clear()
   const buffer=document.createElement('canvas')
   buffer.width=buffer.height=256
   const size=Math.max(a.height,a.type===8?2.14*a.height:0,heights[a.type]===.75?3*a.height:0,a.type===4?2.6*a.height:0,a.type===5?2*a.height:0,a.type===6?1.4*a.height:0)
   tree(buffer.getContext('2d'),a,128,207,140/size,yaw)
   sprites.set(key,{buffer,size})
 }
 return sprites.get(key)
}
function world(W,H){
 ctx.fillStyle='#263b36';ctx.fillRect(0,0,W,H)
 const u=W/cam.span,plan=cam.pitch===1
 ctx.save()
 const poly=(points,color)=>{
   ctx.beginPath();points.forEach(p=>ctx.lineTo(...project(...p)));ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 poly([[-20,-20],[20,-20],[20,20],[-20,20]],state.blank?'#9db783':'#9bb65e')
 ctx.clip()
 for(let i=-20;i<20;i+=2)for(let j=-20;j<20;j+=2){
   const alpha=.04+.035*Math.sin(i*.4+j*.37)
   poly([[i,j],[i+2,j],[i+2,j+2],[i,j+2]],'rgba(32,73,27,'+alpha+')')
   if(state.blank||plan){ctx.strokeStyle='#314b3433';ctx.stroke()}
 }
 if(!state.blank){
   const points=Array.from({length:81},(_,i)=>i/2-20)
   for(const [r,color] of [[1.73,'#c7c060'],[1.33,'#e7b976']]){
     poly([...points.map(z=>[track(z)-r,z]),...points.slice().reverse().map(z=>[track(z)+r,z])],color)
   }
 }
 const rows=[...field(),...state.placed].map(p=>{
   const [x,y]=project(p.x,p.z),type=p.asset?.type??p.type,h=p.asset?.height??p.height
   return {...p,x,y,h,type}
 }).filter(p=>p.x>-u*6&&p.x<W+u*6&&p.y>-u*3&&p.y<H+u*8).sort((a,b)=>a.y-b.y)
 const oval=(x,y,r,color,ratio=cam.pitch)=>{
   ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
 }
 for(const p of rows){
   const r=u*p.h*(p.type<3?.34:.66)
   oval(p.x+r*.4,p.y,r*1.12,'#19342142')
 }
 ctx.restore()
 hit=[]
 for(const p of rows){
   const {x,y,h,type:t}=p
   const r=Math.max(2,u*h*(t<3?.3:t===3?1.23:.65))
   if(plan){
     oval(x,y,r+1,'#30483088')
     oval(x,y,r,p.asset?.tint||['#8ec53f','#237454','#ed9045','#898589','#49783e','#bbdc63','#fff2ac','#46baa3','#dc803c'][t])
   }else{
     const a=p.asset||initial(t)
     const {buffer,size}=sprite(a,cam.yaw)
     const factor=u*h/a.height*size/140
     ctx.drawImage(buffer,x-128*factor,y-207*factor,256*factor,256*factor)
   }
   hit.push({id:p.id,x,y,r,h:plan?r:h*u,plan})
 }
 const mark=hit.find(p=>p.id===state.selected)
 if(mark){
   ctx.strokeStyle='#f3ff9d';ctx.lineWidth=3;ctx.beginPath()
   ctx.ellipse(mark.x,mark.y,mark.r+5,(mark.r+5)*cam.pitch,0,0,Math.PI*2);ctx.stroke()
   oval(mark.x,mark.y-mark.h-10,6,'#f5ffb0',1)
 }
 if(fx){
   const t=performance.now()/1000
   for(let i=0;i<65;i++){
     const [x,y]=project(8*Math.sin(i*1.7+t*.15),9*Math.cos(i*2.1+t*.18))
     const Y=y-u*(1+.6*Math.cos(i+t))
     oval(x,Y,8,'#fffc7880',1);oval(x,Y,2.2,'#fffecd',1)
   }
 }
}
function draw(){
  const W=cv.clientWidth,H=cv.clientHeight
  if(!W||!H)return
  const d=Math.min(devicePixelRatio,1.5)
  cv.width=W*d;cv.height=H*d;ctx.scale(d,d)
  if(page==="asset"){
    const base=H*.81,u=Math.min(H*.58,W*([3,8].includes(state.asset.type)?.25:.46))/Math.max(1,state.asset.height)*zoom
    const fade=ctx.createLinearGradient(0,H*.15,0,H*.77)
    fade.addColorStop(0,'#3a5c4e00');fade.addColorStop(1,'#3a5c4e2b')
    ctx.strokeStyle=fade;ctx.lineWidth=1
    for(let k=-24;k<=24;k++){
      for(const dir of [-1,1]){
        ctx.beginPath();ctx.moveTo(W/2+k*u-4*H,base-dir*H*1.26);ctx.lineTo(W/2+k*u+4*H,base+dir*H*1.26);ctx.stroke()
      }
    }
    const shade=ctx.createRadialGradient(0,0,0,0,0,1)
    shade.addColorStop(0,'#37463062');shade.addColorStop(1,'#49553100')
    ctx.save();ctx.translate(W/2,base);ctx.scale(1.86*u,.41*u);ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
    tree(ctx,state.asset,W/2,base,u,angle)
    const bar=Math.min(W*.88,W/2+1.98*u),top=base-u*state.asset.height*.987
    ctx.strokeStyle='#364c42aa';ctx.beginPath();ctx.moveTo(bar-5,top);ctx.lineTo(bar+5,top);ctx.moveTo(bar,top);ctx.lineTo(bar,base);ctx.moveTo(bar-5,base);ctx.lineTo(bar+5,base);ctx.stroke()
    ctx.fillStyle='#304036';ctx.font='12px Consolas';ctx.fillText(Number(state.asset.height.toFixed(2))+' m',bar+7,(top+base)/2)
  }else world(W,H)
}
