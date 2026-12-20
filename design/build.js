// POV editing shares the map document. The motion preview never writes to it.
let building=false,brush=null,target=null,moving=false,pointer=null,editFloor=0
const motion={x:0,z:0,turn:0,step:0,bob:0}
function stopFeet(){
 Object.assign(motion,{x:0,z:0,turn:0,bob:0})
}
function renderedEye(){return {...eye,h:1.6+motion.bob}}
function baseRadius(a){
 return a.height*(a.width/100)*[.068,.043,.04,1.27,.7,.31,.21,.5,.35][a.type]
}
function walkStep(dt){
 const down=k=>Number(held.has(k))
 const forward=down('w')-down('s'),right=down('d')-down('a')
 const gain=1-Math.exp(-dt*(forward||right?10:15))
 motion.turn+=(1.65*(down('e')-down('q'))-motion.turn)*(1-Math.exp(-14*dt))
 eye.yaw+=motion.turn*dt
 const speed=2.65/Math.max(1,Math.hypot(forward,right))
 const s=Math.sin(eye.yaw),c=Math.cos(eye.yaw)
 motion.x+=((forward*s+right*c)*speed-motion.x)*gain
 motion.z+=((-forward*c+right*s)*speed-motion.z)*gain
 const prevX=eye.x,prevZ=eye.z
 // Resolve the two axes separately so a glancing step slides along a trunk.
 function free(x,z){
   return !viewRenderer.items.some(p=>{
     if(p.asset.type>3&&p.asset.type!==7)return false
     const r=baseRadius(p.asset)+.22
     if(Math.abs(x-p.x)>r||Math.abs(z-p.z)>r)return false
     const d=(x-p.x)**2+(z-p.z)**2
     return d<r*r&&d<(eye.x-p.x)**2+(eye.z-p.z)**2
   })
 }
 const nx=clamp(eye.x+motion.x*dt,-19.5,19.5),nz=clamp(eye.z+motion.z*dt,-19.5,19.5)
 if(free(nx,eye.z))eye.x=nx
 if(free(eye.x,nz))eye.z=nz
 const distance=Math.hypot(eye.x-prevX,eye.z-prevZ)
 motion.step+=distance*8
 const amplitude=matchMedia('(prefers-reduced-motion: reduce)').matches?0:.019*Math.min(1,distance/(dt*2||1))
 motion.bob+=(amplitude*Math.sin(motion.step)-motion.bob)*gain
 if(!held.size&&Math.hypot(motion.x,motion.z,motion.turn,motion.bob)<.008)stopFeet()
}
function rayAt(x,y){
 const v=$('view'),{pitch,yaw}=eye
 const u=(x-v.clientWidth/2)/(.73*v.clientHeight),h=(v.clientHeight/2-y)/(.73*v.clientHeight)
 const f=Math.cos(pitch)-h*Math.sin(pitch)
 return {origin:[eye.x,renderedEye().h,eye.z],direction:[u*Math.cos(yaw)+f*Math.sin(yaw),
   Math.sin(pitch)+h*Math.cos(pitch),u*Math.sin(yaw)-f*Math.cos(yaw)]}
}
// Double-sided ray/triangle intersections over the exact uploaded positions.
function pickMesh(items,data,{origin:[x,y,z],direction:[dx,dy,dz]}){
 let nearest=Infinity,result=null
 for(const item of items){
   const reach=item.asset.height*2.5+.6
   const along=((item.x-x)*dx+(item.z-z)*dz)/(dx*dx+dz*dz||1)
   if(Math.hypot(x+along*dx-item.x,z+along*dz-item.z)>reach)continue
   for(let i=item.first;i<item.last;i+=18){
     const ax=data[i],ay=data[i+1],az=data[i+2]
     const bx=data[i+6]-ax,by=data[i+7]-ay,bz=data[i+8]-az
     const cx=data[i+12]-ax,cy=data[i+13]-ay,cz=data[i+14]-az
     const px=dy*cz-dz*cy,py=dz*cx-dx*cz,pz=dx*cy-dy*cx
     const det=bx*px+by*py+bz*pz
     if(Math.abs(det)<1e-8)continue
     const sx=x-ax,sy=y-ay,sz=z-az,u=(sx*px+sy*py+sz*pz)/det
     if(u<0||u>1)continue
     const qx=sy*bz-sz*by,qy=sz*bx-sx*bz,qz=sx*by-sy*bx
     const v=(dx*qx+dy*qy+dz*qz)/det
     if(v<0||u+v>1)continue
     const t=(cx*qx+cy*qy+cz*qz)/det
     if(t>.06&&t<nearest){nearest=t;result=item}
   }
 }
 return result
}
function destination(ray){
 const [x,h,z]=ray.origin,[a,b,c]=ray.direction
 if(b>=-.001)return null
 const X=x-h*a/b,Z=z-h*c/b
 const r=baseRadius(brush||target.asset)
 let reason=''
 if(Math.max(Math.abs(X),Math.abs(Z))+r>20)reason='Outside the map. Aim closer.'
 else if($('protect').checked&&!valid(X,Z))reason='Protected area. Uncheck Protect trail and clearing to place here.'
 else if(Math.hypot(x-X,z-Z)<=r+.32)reason='Too close to your feet. Step back.'
 else if(viewRenderer.items.some(p=>p.id!==target?.id&&p.asset.type<=3&&Math.hypot(X-p.x,Z-p.z)<r+baseRadius(p.asset)))reason='A trunk or rock is in the way.'
 return {x:X,z:Z,ok:!reason,reason}
}
function marker(){
 if(!building)return null
 if(pointer&&(brush||moving))return destination(rayAt(...pointer))
 return target&&{x:target.x,z:target.z,ok:true}
}
function loadEditor(){
 viewRenderer.load(null)
 const animals=state.placed.filter(p=>p.asset.type===8)
 $('actor').innerHTML='<option value="demo">Demo fox</option>'+
   animals.map(p=>'<option value="'+p.id+'">Placed fox '+p.id+'</option>').join('')+
   '<option value="none">No actor</option>'
 if(!['demo','none'].includes(shot.actor)&&!animals.some(p=>String(p.id)===shot.actor))shot.actor='none'
 $('actor').value=shot.actor
}
function setMode(on){
 resetMotion();building=on
 $('buildPane').hidden=$('buildBar').hidden=!on
 $('shotPane').hidden=$('timeline').hidden=on
 $('buildTab').classList.toggle('active',on)
 $('directTab').classList.toggle('active',!on)
 $('director').scrollTop=0
 $('protectLabel').hidden=state.blank
 $('view').focus({preventScroll:true})
 toast(on?'Green for open ground · Red for blocked · Esc to select':'WASD to walk · Space to play · Esc to edit map')
 if(on)loadEditor()
 else viewRenderer.load(Number(shot.actor))
 choose()
 sizeWalk()
}
function buildInfo(message){
 $('objectActions').hidden=!target
 $('pickedName').textContent=target?names[target.asset.type]:''
 $('undoPOV').disabled=historyStack.length<=editFloor
 $('buildMode').textContent=brush?'Place '+names[brush.type]:moving?'Move '+names[target.asset.type]:'Select'
 $('placeHelp').textContent=message||(brush||moving?'Click open ground · Esc cancels':'Click an object to move, copy or delete it.')
 $('buildStatus').textContent=message||''
 $('view').style.cursor=building?'crosshair':'grab'
 for(const el of $('brushes').children)el.classList.toggle('active',Number(el.value)===brush?.type)
}
function choose(a=null){
 brush=a;moving=false;target=null;pointer=null
 buildInfo();drawWalk()
}
function commitEdit(){
 if(historyStack.length===32&&editFloor>0)editFloor--
 save()
}
function buildClick(x,y){
 const ray=rayAt(x,y)
 if(!brush&&!moving){
   target=viewRenderer.pick(ray)
   buildInfo(target?'Selected '+names[target.asset.type]+' · Choose Move to reposition.':'No object here. Click a visible surface.')
   drawWalk();return
 }
 const mark=destination(ray)
 if(!mark?.ok){
   buildInfo(mark?.reason||'Look down towards the ground to place here.')
   return
 }
 commitEdit()
 const item={x:mark.x,z:mark.z}
 if(moving){
   const yaw=target.asset.type===8?0:Math.sin(target.x*13+target.z)*3
   promote(target.id)
   Object.assign(selected(),item,{yaw:selected().yaw??yaw})
   moving=false
 }else{
   const id=Math.max(0,...state.placed.map(p=>p.id))+1
   state.placed.push({...item,id,asset:{...brush}})
   state.selected=id
 }
 loadEditor();target=brush?null:viewRenderer.items.find(p=>p.id===state.selected)
 buildInfo(brush?'Placed. Click again for another, or Esc to select.':'Moved and locked.');drawWalk()
}
$('brushes').innerHTML=names.map((n,i)=>'<button value="'+i+'"><canvas width="92" height="104"></canvas>'+['Linden','Fir','Aspen','Granite','Hazel','Sedge','Daisy','Form','Fox'][i]+'</button>').join('')
for(const el of $('brushes').children){
 const i=Number(el.value)
 tree(el.firstChild.getContext('2d'),initial(i),46,90,(i===8?32:i===3?24:i===4?28:68)/heights[i],.25)
 el.onclick=()=>choose(initial(i))
}
$('protect').onchange=()=>{buildInfo($('protect').checked?'Protection on for new edits.':'Manual placement allowed on the trail and clearing.');drawWalk()}
$('buildTab').onclick=()=>setMode(true)
$('directTab').onclick=()=>setMode(false)
$('draftBrush').onclick=()=>choose({...state.asset})
$('pick').onclick=()=>choose()
$('relocate').onclick=()=>{moving=true;buildInfo()}
$('clone').onclick=()=>choose({...target.asset})
$('erase').onclick=()=>{
 commitEdit()
 if(typeof target.id==='string')state.hidden.push(Number(target.id.slice(1)))
 else state.placed=state.placed.filter(p=>p.id!==target.id)
 state.selected=null;loadEditor();choose()
}
$('undoPOV').onclick=()=>{
 if(historyStack.length<=editFloor)return
 state=historyStack.pop().state;loadEditor();choose()
}
