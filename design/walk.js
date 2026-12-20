// Temporary camera and actor tracks are separate from the project document.
const shotDefaults=()=>({
  cameras:[{x:1.5,z:5.5,yaw:-.25,pitch:-.14},{x:-1.2,z:3.6,yaw:.25,pitch:-.13}],
  route:[{x:-1.9,z:.35},{x:1.75,z:-.8}],seconds:6,actor:'demo',glow:true,dusk:true
})
let shot=shotDefaults(),eye,viewRenderer,progress=0,playing=false,walkTimer=0,then=0,elapsed=0
let lastBlank=null,look=null,needsLook=false
const held=new Set()
function openWalk(){
 stopFx();stopFeet();$('protect').checked=true;building=false;editFloor=historyStack.length
 $('buildPane').hidden=$('buildBar').hidden=true
 $('shotPane').hidden=$('timeline').hidden=false
 $('buildTab').classList.remove('active');$('directTab').classList.add('active')
 $('view').style.cursor='grab'
 if(lastBlank!==state.blank){shot=shotDefaults();lastBlank=state.blank}
 const animals=state.placed.filter(p=>p.asset.type===8)
 const chosen=animals.find(p=>p.id===state.selected)
 $('actor').innerHTML='<option value="demo">Demo fox</option>'+
   animals.map(p=>'<option value="'+p.id+'">Placed fox '+p.id+'</option>').join('')+
   '<option value="none">No actor</option>'
 if(chosen&&String(chosen.id)!==shot.actor)useActor(String(chosen.id))
 else if(!['none','demo'].includes(shot.actor)&&!animals.some(p=>String(p.id)===shot.actor))useActor('demo')
 $('actor').value=shot.actor
 $('duration').value=shot.seconds
 $('work').hidden=true;$('home').hidden=true;$('walk').hidden=false
 $('undo').disabled=true;$('export').disabled=true
 try{
   viewRenderer??=makeView($('view'))
   if(!viewRenderer)throw Error('WebGL 2 unavailable')
   viewRenderer.load(Number(shot.actor))
 }catch(error){
   closeWalk()
   dialog('Walk mode unavailable','<p>This preview needs WebGL 2. Try a browser with WebGL available. The map editor still works.</p>')
   console.error(error);return
 }
 $('director').scrollTop=0
 progress=0;eye={...shot.cameras[0]}
 updateControls()
 sizeWalk()
 toast('Drag to look · WASD or arrow keys to walk · Space to play · Esc to edit map')
 $('view').focus({preventScroll:true})
 wake()
}
function cleanPreview(on){
 $('walk').classList.toggle('clean',on)
 $('clean').textContent=on?'Show controls':'Clean view'
 sizeWalk()
}
function closeWalk(){
 $('walk').classList.remove('clean')
 $('clean').textContent='Clean view'
 clearTimeout(walkTimer);walkTimer=0;held.clear();playing=false;look=null
 $('walk').hidden=true;page='world';render()
}
function sizeWalk(){
 if($('walk').hidden||!viewRenderer)return
 const v=$('view'),k=Math.min(1,960/v.clientWidth,640/v.clientHeight)
 for(const c of [v,$('lights')]){
   c.width=Math.max(1,Math.round(v.clientWidth*k));c.height=Math.max(1,Math.round(v.clientHeight*k))
 }
 drawWalk()
}
window.addEventListener('resize',sizeWalk)
function updateControls(){
 $('glow').setAttribute('aria-pressed',shot.glow)
 $('glow').textContent=shot.glow?'✦ Fireflies on':'✦ Fireflies off'
 $('light').textContent=shot.dusk?'Dusk ▸ Day':'Day ▸ Dusk'
 $('play').textContent=playing?'Ⅱ Pause':'▶ Play shot'
 $('foxA').disabled=$('foxB').disabled=shot.actor==='none'
}
function interpolate(a,b,t){
 const result={}
 for(const k of Object.keys(a)){
   let d=b[k]-a[k]
   if(k==='yaw')d=Math.atan2(Math.sin(d),Math.cos(d))
   result[k]=a[k]+t*d
 }
 return result
}
function pose(t){
 progress=clamp(t,0,1)
 eye=interpolate(...shot.cameras,progress*progress*(3-2*progress))
}
function actorPose(){
 if(shot.actor==='none')return null
 const [a,b]=shot.route,dx=b.x-a.x,dz=b.z-a.z
 const asset=state.placed.find(p=>String(p.id)===shot.actor)?.asset||initial(8)
 const distance=Math.hypot(dx,dz)
 return {...interpolate(a,b,progress),asset,heading:Math.atan2(dz,dx),
   phase:distance>.02?progress*distance*6/asset.height:null}
}
function useActor(id){
 shot.actor=id
 const p=state.placed.find(item=>String(item.id)===id)
 if(p){
   shot.route=[{x:p.x,z:p.z},{x:p.x+(p.x>15?-3:3),z:p.z}]
   shot.cameras=shot.route.map(q=>({x:q.x,z:q.z+(q.z>14?-4:4),yaw:q.z>14?Math.PI:0,pitch:-.19}))
 }else{
   shot.route=shotDefaults().route
   if(id==='demo')shot.cameras=shotDefaults().cameras
 }
}
function drawWalk(){
 if($('walk').hidden||!viewRenderer)return
 viewRenderer.frame(renderedEye(),building?null:actorPose(),shot.dusk,marker())
 particles()
 $('time').value=progress*1000
 $('clock').textContent=(progress*shot.seconds).toFixed(1)+' / '+shot.seconds+' s'
}
function particles(){
 const cv=$('lights'),c=cv.getContext('2d'),W=cv.width,H=cv.height
 c.clearRect(0,0,W,H)
 if(!shot.glow)return
 const {sin,cos}=Math,t=elapsed,height=renderedEye().h
 const fade=c.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,Math.max(W,H)*.73)
 fade.addColorStop(0,'#0f193900');fade.addColorStop(1,'#08133188')
 c.fillStyle=fade;c.fillRect(0,0,W,H)
 // Stable scene-space swarms with additive screen halos. No depth test on the halos.
 c.globalCompositeOperation='lighter'
 for(let i=0;i<540;i++){
   const radius=i<190?7:26
   const x=radius*sin(i*8.35)+.33*cos(i+t*.9)-eye.x
   const z=radius*cos(i*3.13+i*.034)+.39*sin(i+t*.53)-eye.z
   const y=.27+1.68*(.5+.5*sin(i*1.41))+.21*sin(i+t*1.2)-height
   const f=x*sin(eye.yaw)-z*cos(eye.yaw)
   const depth=f*cos(eye.pitch)+y*sin(eye.pitch)
   if(depth<.65||depth>12)continue
   const k=.73*H/depth
   const X=W/2+(x*cos(eye.yaw)+z*sin(eye.yaw))*k
   const Y=H/2-(y*cos(eye.pitch)-f*sin(eye.pitch))*k
   if(X<0||X>W||Y<0||Y>H)continue
   const r=clamp(65/depth,5,24)*(.79+.21*sin(t*2+i*1.3))
   const light=c.createRadialGradient(X,Y,0,X,Y,r)
   light.addColorStop(0,'#fffed9');light.addColorStop(.12,'#efff77')
   light.addColorStop(.24,'#c4ed4a85');light.addColorStop(1,'#d6fa4100')
   c.fillStyle=light;c.fillRect(X-r,Y-r,r*2,r*2)
 }
 c.globalCompositeOperation='source-over'
}
function pauseShot(){
 playing=false;updateControls()
}
function wake(){
 if(walkTimer||document.hidden||$('walk').hidden)return
 then=performance.now();walkTimer=setTimeout(tick,50)
}
function tick(){
 walkTimer=0
 if(document.hidden||$('walk').hidden)return
 const now=performance.now(),dt=Math.min(.15,(now-then)/1000)
 then=now;elapsed+=dt
 const stepping=held.size||motion.x||motion.z||motion.turn||motion.bob
 const sceneChanged=playing||look||stepping
 if(playing){
   pose(progress+dt/shot.seconds)
   if(progress>=1)pauseShot()
 }
 if(stepping&&!playing)walkStep(dt)
 if(sceneChanged||needsLook)drawWalk()
 else particles()
 needsLook=false
 if(stepping||playing||look||shot.glow)walkTimer=setTimeout(tick,stepping||playing||look?34:100)
}
function keepWalking(k){
 if(playing)pauseShot()
 held.add(k);wake()
}
function resetMotion(){
 held.clear();stopFeet();look=null;pauseShot()
}
window.addEventListener('blur',()=>{if(!$('walk').hidden)resetMotion()})
document.addEventListener('visibilitychange',()=>{
 if($('walk').hidden)return
 if(document.hidden){resetMotion();clearTimeout(walkTimer);walkTimer=0}
 else wake()
})
const keyName=k=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[k]||k.toLowerCase())
document.addEventListener('keydown',e=>{
 if($('walk').hidden||$('modal').open)return
 const k=keyName(e.key)
 if(k==='escape'&&building&&(moving||brush||target)){choose();return}
 if(k==='escape'){if($('walk').classList.contains('clean'))cleanPreview(false);else closeWalk();return}
 if(k==='h'){cleanPreview(!$('walk').classList.contains('clean'));return}
 if(e.target.matches?.('select,input')&&(!'wasdqe'.includes(k)||k.length!==1))return
 if(k===' '&&!building&&!e.repeat){e.preventDefault();$('play').click()}
 if(['w','a','s','d','q','e'].includes(k)){e.preventDefault();keepWalking(k)}
})
document.addEventListener('keyup',e=>held.delete(keyName(e.key)))
for(const b of document.querySelectorAll('[data-keypad]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keepWalking(b.dataset.keypad)}
 b.onlostpointercapture=()=>held.delete(b.dataset.keypad)
}
let downAt=null
$('view').onpointerdown=e=>{
 pauseShot();look=[e.clientX,e.clientY];downAt=look;pointer=null;$('view').setPointerCapture(e.pointerId)
}
$('view').onpointermove=e=>{
 if(!look){
   if(building&&(brush||moving)){pointer=[e.offsetX,e.offsetY];needsLook=true;wake()}
   return
 }
 if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<4)return
 downAt=null
 eye.yaw-=(e.clientX-look[0])*.004
 eye.pitch=clamp(eye.pitch+(e.clientY-look[1])*.0035,-1.12,1.1)
 look=[e.clientX,e.clientY];needsLook=true;wake()
}
$('view').onpointerup=e=>{
 if(downAt&&building)buildClick(e.offsetX,e.offsetY)
 downAt=look=null
}
$('view').onlostpointercapture=()=>look=null
$('clean').onclick=()=>cleanPreview(!$('walk').classList.contains('clean'))
$('backMap').onclick=closeWalk
$('glow').onclick=()=>{
 shot.glow=!shot.glow
 if(shot.glow)shot.dusk=true
 updateControls();drawWalk();wake()
}
$('light').onclick=()=>{shot.dusk=!shot.dusk;updateControls();drawWalk()}
$('recenter').onclick=()=>{resetMotion();pose(0);drawWalk()}
$('play').onclick=()=>{
 if(playing){pauseShot();return}
 held.clear();stopFeet()
 pose(progress>=1?0:progress)
 playing=true;updateControls();wake()
}
$('time').oninput=e=>{pauseShot();pose(+e.target.value/1000);drawWalk()}
$('duration').onchange=e=>{shot.seconds=Number(e.target.value);drawWalk()}
$('actor').onchange=e=>{
 pauseShot();useActor(e.target.value);viewRenderer.load(Number(shot.actor))
 pose(0);updateControls();drawWalk()
}
$('defaults').onclick=()=>{
 resetMotion();shot=shotDefaults();$('actor').value='demo';$('duration').value='6'
 viewRenderer.load(0);pose(0);updateControls();drawWalk();wake()
}
for(const [i,label] of ['A','B'].entries()){
 $('cam'+label).onclick=()=>{
   pauseShot();shot.cameras[i]={...eye};progress=i;drawWalk()
   toast('Camera '+(i?'end':'start')+' saved. Play to preview the move.')
 }
 $('fox'+label).onclick=()=>{
   pauseShot();shot.route[i]={x:clamp(eye.x+4*Math.sin(eye.yaw),-19,19),z:clamp(eye.z-4*Math.cos(eye.yaw),-19,19)}
   progress=i;drawWalk();toast('Actor '+(i?'end':'start')+' set ahead of you. Playback follows the saved camera.')
 }
}
