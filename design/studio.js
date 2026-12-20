const $=id=>document.getElementById(id)
const cv=$('preview'), ctx=cv.getContext('2d')
const names=['Summer Linden','Silver Fir','Amber Aspen']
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
const initial=()=>({type:0,height:4,width:100,palette:0,seed:271})
let state={world:location.hash==='#world',asset:initial(),view:'Canopy',layer:0,seeds:[16,31,80,43,9],landmark:null,editing:false}
let historyStack=[],angle=.25,zoom=1,drag=null
const stills={}
for(const key of ['Canopy','Trail']){
  const img=stills[key]=new Image()
  img.onload=draw
  img.src='../experiments/woodland/'+key.toLowerCase()+'.png'
}
function save(){historyStack.push(structuredClone(state));if(historyStack.length>32)historyStack.shift()}
function toast(s){$('hint').textContent=s}
function range(label,key,value,min,max,step,suffix){
  return `<label><span class="row">${label}<output id="${key}Out">${value}${suffix}</output></span><input type="range" aria-label="${label}" data-key="${key}" data-unit="${suffix}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
}
function tree(c,a,x,y,unit,yaw){
  const faces=fixtures.meshes[a.type],h=[4,5.75,4.88][a.type]
  const scale=unit*a.height/h, pitch=.16
  const s=Math.sin(yaw),co=Math.cos(yaw),w=a.width/100
  const tris=faces.map(f=>{
    const pts=[]
    let depth=0
    for(let i=0;i<9;i+=3){
      const X=f[i]*w,Y=f[i+1],Z=f[i+2]*w
      const z=(X*s+Z*co)
      const jitter=Math.sin(.013*Y+a.seed)*.055
      pts.push([x+scale*(X*co-Z*s)*(1+jitter)/1000,y-scale*(Y*.987-z*pitch)/1000])
      depth+=z+Y*pitch
    }
    return {pts,depth,f}
  }).sort((a,b)=>a.depth-b.depth)
  for(const {pts:[A,B,C],f} of tris){
    let rgb=f.slice(9)
    const leaf=a.type===2?rgb[0]>145&&rgb[2]<130:rgb[1]>rgb[0]
    const light=1+.19*Math.sin((A[0]+B[1]+C[0])*.06)
    if(a.palette&&leaf){
      const hex=palettes[a.palette][Math.min(2,Math.floor(Math.max(...rgb)/90))]
      rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
    }
    c.fillStyle=c.strokeStyle='rgb('+rgb.map(n=>Math.round(n*light)).join(',')+')'
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.closePath();c.lineWidth=.65;c.fill();c.stroke()
  }
}
function draw(){
  const W=cv.clientWidth,H=cv.clientHeight
  if(!W||!H)return
  const d=Math.min(devicePixelRatio,1.5)
  cv.width=W*d;cv.height=H*d;ctx.scale(d,d)
  if(!state.world){
    const base=H*.81,u=Math.min(H*.14,W*.135)*zoom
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
    ctx.fillStyle='#304036';ctx.font='12px Consolas';ctx.fillText(state.asset.height.toFixed(1)+' m',bar+7,(top+base)/2)
  }else if(state.view!=='Plan'){
    const img=stills[state.view]
    if(!img.naturalWidth)return
    const scale=Math.max(W/img.width,H/img.height)
    ctx.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale)
  }else plan(W,H)
}
function mapSize(){return Math.min(cv.clientWidth-36,cv.clientHeight-115)}
function plan(W,H){
  const side=mapSize(),u=side/40
  ctx.fillStyle='#222c27';ctx.fillRect(0,0,W,H)
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(u,u)
  ctx.fillStyle='#9baa70';ctx.fillRect(-20,-20,40,40)
  ctx.lineWidth=.04;ctx.strokeStyle='#eef6ba77'
  for(let i=-20;i<=20;i+=5){
    ctx.beginPath();ctx.moveTo(i,-20);ctx.lineTo(i,20);ctx.moveTo(-20,i);ctx.lineTo(20,i);ctx.stroke()
  }
  const circle=(x,z,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill()}
  circle(0,0,5,'#c5d18c')
  ctx.strokeStyle='#f4d598';ctx.lineWidth=2.4;ctx.beginPath()
  for(let z=-20;z<=20;z+=.5)ctx.lineTo(track(z),z)
  ctx.stroke()
  let n=0
  const dot=(i,x,z,r)=>{
    const layer=i<3?0:i-2,seed=state.seeds[layer]-[16,31,80,43,9][layer]
    n++
    if(seed){
      const X=x+Math.sin(n*seed)*1.4,Z=z+Math.cos(n*seed)*1.4
      if(valid(X,Z)){x=X;z=Z}
    }
    const size=r*[1.28,1,.84,.8,.66,.12,.14][i]
    const ink=['#7bba4d','#236453','#ea9b43','#817976','#4c873e','#cbdf6b','#fff2bf'][i]
    if(i<5)circle(x+.1,z+.15,size*1.05,'#21362964')
    circle(x,z,size,ink)
    if(i<3)circle(x-.12,z-.12,size*.62,'#fff39b44')
  }
  for(let k=1;k<1300;k++){
    const x=19.8*Math.sin(k*13.1),z=19.8*Math.cos(k*2.84)
    if(valid(x,z))dot(k%5?5:6,x,z,1)
  }
  fixtures.plan.slice().reverse().forEach(([i,x,z,r])=>dot(i,x/100,z/100,r/100))
  const m=state.landmark
  if(m){
    circle(m.x,m.z,1.85,'#18281c')
    circle(m.x,m.z,1.63,'#deff95')
    circle(m.x,m.z,1.32,palettes[m.asset.palette][1])
    ctx.font='bold 1.6px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#18281c';ctx.fillText('1',m.x,m.z+.54)
  }
  ctx.restore()
}
const track=z=>3.8*Math.sin(.25*z)+1.1*Math.sin(.41*z)
function valid(x,z){return Math.max(Math.abs(x),Math.abs(z))<18&&Math.hypot(x,z)>7&&Math.abs(x-track(z))>5}
function render(){
 const {asset:a,world,layer,view,landmark:m}=state
 $('tabs').innerHTML=['Asset','World'].map((v,i)=>button(icon(v.toLowerCase())+v+' Studio',v,world===!!i?'active':'',`aria-pressed="${world===!!i}"`)).join('')
 $('undo').innerHTML=icon('undo');$('undo').disabled=!historyStack.length
 $('export').innerHTML=icon('export')+'Export…'
 $('library').innerHTML=world?
 `<h2>World layers</h2><h3>Fern Hollow</h3>`+
 layers.map((l,i)=>button(`<span class="dot" style="--accent:${colors[i]}"></span>${l}<span class="mono push">${counts[i]}</span>`,'layer'+i,'item '+(layer===i?'active':''))).join('')+
 `<hr><h3>Protected areas</h3><div class="row">Trail <span class="mono">3 m wide</span></div><div class="row">Clearing <span class="mono">5 m radius</span></div><hr><h3>Landmarks</h3>`+
 (m?button(icon('lock')+names[m.asset.type],'select','item active'):'<p>Place a tree from Asset Studio to keep it through rerolls.</p>'):
 `<h2>Asset library</h2><h3>Tree recipes</h3>`+
 names.map((n,i)=>button(`<canvas width="92" height="104" class="thumb"></canvas><span>${n}<small>${fixtures.meshes[i].length} triangles</small></span>`,'type'+i,'item '+(i===a.type?'active':''))).join('')+
 `<hr><h3>Current world</h3>`+button(icon('world')+'Fern Hollow'+icon('right'),'World','item')+
 `<p>40 × 40 m woodland</p><hr><p>Design study · Trees only<br>Changes last until reload.</p>`
 document.querySelectorAll('.thumb').forEach((c,i)=>tree(c.getContext('2d'),{...initial(),type:i},46,94,19,.25))
 $('top').innerHTML=world?
 '<div class="pill">'+['Canopy','Trail','Plan'].map(v=>button(v,v,view===v?'active':'')).join('')+'</div><span class="tag">'+(view==='Plan'?'Layout sketch':'Godot still · Original')+'</span>':
 '<span class="tag">'+icon('asset')+' Shape preview</span><div class="pill">'+button('−','out','','aria-label="Zoom out"')+button(icon('frame'),'fit','','aria-label="Fit asset"')+button('+','in','','aria-label="Zoom in"')+'</div>'
 $('bottom').innerHTML=world?
 '<span class="tag">40 × 40 m &nbsp; · &nbsp; 1,440 base props</span>'+button(icon('add')+' Add tree','new','primary'):
 '<span class="tag">'+fixtures.meshes[a.type].length+' triangles &nbsp; · &nbsp; 1 material</span><span class="tag">Drag to rotate</span>'
 $('details').innerHTML=world?
 `<span class="micro">Layer settings</span><h1>${layers[layer]}</h1><p>${counts[layer]} original placements</p><hr><div class="row">Placement seed <output>${state.seeds[layer]}</output></div>`+
 button(icon('roll')+'Reroll '+layers[layer].toLowerCase(),'reroll','wide outline')+
 '<p style="margin-top:9px">Preview changes in Plan. Other layers and landmarks stay put.</p><hr>'+
 (m?`<h3>Landmark 01 · Locked</h3><h2>${names[m.asset.type]}</h2><div class="row">Height <output>${m.asset.height} m</output></div>`+button('Edit this tree','edit','primary wide')+button('Remove landmark','remove','wide'):'<h3>Original scene</h3><div class="row">Triangles <output>80,295</output></div><div class="row">Shared meshes <output>8</output></div>'):
 `<span class="micro">${state.editing?'Editing landmark 01':'Tree settings'}</span><h1>${names[a.type]}</h1><p>${state.editing?'Only this placement will change.':'Standalone asset'}</p><hr><div class="row">Shape seed <input class="number" aria-label="Shape seed" id="seed" type="number" min="0" max="99999" value="${a.seed}">${button(icon('roll'),'shape','outline','aria-label="Reroll shape"')}</div><hr><h3>Silhouette</h3>`+
 range('Height','height',a.height,2,5,.1,' m')+range('Crown width','width',a.width,70,125,1,'%')+
 `<h3>Foliage</h3><div class="palette">`+palettes.map((p,i)=>button(p.map(c=>'<b style="background:'+c+'"></b>').join(''),'color'+i,a.palette===i?'active':'','aria-label="'+['Original','Autumn','Coastal'][i]+'"')).join('')+
 `</div><p>${['Original colours','Autumn gold','Coastal pine'][a.palette]}</p><hr>`+
 button(icon('world')+(state.editing?'Apply to landmark':m?'Replace landmark…':'Place in world'),'place','primary wide')+
 (state.editing?button('Cancel edit','cancel','wide'):'<p style="margin-top:10px">Adds a locked copy to Fern Hollow.</p>')
 cv.style.cursor=world?(view==='Plan'&&m?'crosshair':'default'):'grab'
 draw()
}
function dialog(title,content){
 $('sheet').innerHTML='<h1>'+title+'</h1>'+content
 $('modal').showModal()
}
function place(){
 state.landmark={x:state.landmark?.x??-8,z:state.landmark?.z??5,asset:{...state.asset}}
 if(state.editing)state.asset=state.draft
 state.world=true;state.view='Plan';state.editing=false
 toast('Landmark 01 locked. Click open ground to reposition it.')
}
function undo(){
 if(historyStack.length){state=historyStack.pop();render();toast('Last change undone.')}
}
$('undo').onclick=undo
$('reset').onclick=()=>{location.hash='';location.reload()}
$('export').onclick=()=>dialog('Export preview','<p>Choose a GLB target. This mockup previews the handoff only. It does not write files.</p>'+
 (state.world?button('Whole woodland','full','wide outline')+(state.landmark?button('Landmark only','one','wide outline'):''):button('Current tree','one','wide outline')))
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 if(action==='full'||action==='one'){
   $('sheet').innerHTML='<h1>'+(action==='full'?'Fern Hollow':names[(state.world?state.landmark.asset:state.asset).type])+'.glb</h1><p>'+(action==='full'?'Terrain and named, individually editable props. Shared geometry is retained.':'One upright tree with the pivot at its base. No terrain or neighbouring objects.')+'</p><p>Preview only · No file created</p>'
   return
 }
 if(action==='place'&&state.landmark&&!state.editing){
   dialog('Replace landmark 01?','<p>This one-landmark study keeps the location and replaces its shape and colours.</p>'+button('Replace','confirm','primary wide'))
   return
 }
 if(action==='confirm')$('modal').close()
 if(!['Asset','World','Canopy','Trail','Plan','in','out','fit','select'].includes(action)&&!action.startsWith('layer'))save()
 const i=Number(action.at(-1))
 if(action.startsWith('type')){state.asset={...initial(),type:i};angle=.25;zoom=1}
 if(action.startsWith('color'))state.asset.palette=i
 if(action.startsWith('layer'))state.layer=i
 if(['Canopy','Trail','Plan'].includes(action))state.view=action
 if(action==='Asset'||action==='World')state.world=action==='World'
 if(action==='new'){state.world=false;state.editing=false;state.asset=initial()}
 if(action==='shape')state.asset.seed=(state.asset.seed+137)%100000
 if(action==='fit'){zoom=1;angle=.25}
 if(action==='in'||action==='out')zoom=Math.max(.6,Math.min(1.5,zoom+(action==='in'?.1:-.1)))
 if(action==='reroll'){state.seeds[state.layer]++;state.view='Plan'}
 if(action==='select')state.view='Plan'
 if(action==='remove'){state.landmark=null;state.editing=false}
 if(action==='edit'){if(!state.editing)state.draft={...state.asset};state.asset={...state.landmark.asset};state.editing=true;state.world=false}
 if(action==='cancel'){state.editing=false;state.asset=state.draft;state.world=true}
 toast(state.world?(state.view==='Plan'?'Plan is illustrative. Reroll one layer or select a landmark.':'Original render. Open Plan for edits.'):'Drag the tree to rotate. Changes are temporary.')
 if(action==='place'||action==='confirm')place()
 render()
})
document.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT')e.target.dataset.before=e.target.value})
document.addEventListener('input',e=>{
 const key=e.target.dataset.key
 if(!key)return
 state.asset[key]=Number(e.target.value)
 $(key+'Out').value=e.target.value+e.target.dataset.unit
 draw()
})
document.addEventListener('change',e=>{
 const key=e.target.dataset.key
 if(key){
   save();historyStack.at(-1).asset[key]=Number(e.target.dataset.before||e.target.defaultValue)
   e.target.dataset.before=e.target.value;$('undo').disabled=false
 }
 if(e.target.id==='seed'){
   save();state.asset.seed=Math.min(99999,Math.max(0,Math.floor(Number(e.target.value)||0)));render()
 }
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key.toLowerCase()==='z'&&e.target.tagName!=='INPUT'&&!$('modal').open){e.preventDefault();undo()}
})
cv.onpointerdown=e=>{
 if(!state.world){drag=e.clientX;cv.setPointerCapture(e.pointerId);return}
 if(state.view!=='Plan'||!state.landmark)return
 const u=mapSize()/40,x=(e.offsetX-cv.clientWidth/2)/u,z=(e.offsetY-cv.clientHeight/2)/u
 if(!valid(x,z)){toast('Keep clear of the path, clearing and map edges.');return}
 save();Object.assign(state.landmark,{x,z});render();toast('Landmark moved and locked.')
}
cv.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.012;drag=e.clientX;draw()}}
cv.onlostpointercapture=()=>drag=null
new ResizeObserver(draw).observe(cv)
render()
toast(state.world?'Original render. Open Plan for edits.':'Drag to rotate · Adjust your tree, then place it in Fern Hollow.')
if(location.search==='?check'){
 const script=document.createElement('script')
 script.src='check.js'
 document.body.append(script)
}
