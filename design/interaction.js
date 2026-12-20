const baseColors=['#78ac48','#328062','#e88d43','#998f87','#76aa4a','#98be42','#fff6ab','#439b8e','#e47732']
const empty=()=>!state.placed.length&&state.blank
function home(){
 return `<div class="homeWrap"><span class="micro tint">G3OD &nbsp; / &nbsp; Workspace</span><h1>What will you make?</h1>
 <p>Build a single asset or compose a world. Move between both studios at any time.</p>
 <div class="choices">
 <article class="hero"><span class="micro">Sample woodland &nbsp; · &nbsp; 40 × 40 m</span><h2>Fern Hollow</h2>
 <p>Walk the trail at dusk and direct a fox through the fireflies.</p>
 ${button('Walk inside'+icon('right'),'sample','primary')}</article>
 <div class="starts">
 <article><span class="micro">Asset Studio</span><h2>Design an asset</h2><p>Shape trees, stones and custom forms.</p>${button('Open assets '+icon('right'),'asset','outline')}</article>
 <article><span class="micro">World Studio</span><h2>Blank terrain</h2><p>Place objects freely on an open map.</p>${button(state.blank?'Return to map':'Start blank '+icon('right'),'blank','outline')}</article></div></div>
 <div class="row"><p>Current project · ${state.blank?'Blank terrain':'Fern Hollow'} &nbsp; / &nbsp; ${state.placed.length} manual objects</p>${button('Resume '+icon('right'),'world','outline')}</div></div>`
}
const list=(mode)=>names.map((name,i)=>button(`<canvas width="92" height="104" class="thumb"></canvas><span>${name}<small>${i===8?'Walk study':i===7?'Editable profile':fixtures.meshes[i].length+' triangles'}</small></span>`,mode+i,'item '+(state.asset.type===i&&(mode==='type'||tool==='place')?'active':''))).join('')
function assetPanel(){
 const a=state.asset
 return `<span class="micro">${state.editing?'Editing placement':'Asset settings'}</span><h1>${names[a.type]}</h1>
 <p>${state.editing?'Only this object will change.':'Standalone draft'}</p><hr>`+
 range('Height','height',a.height,.25,6,.01,' m')+range(a.type===8?'Body width':a.type<3?'Width':'Spread','width',a.width,55,145,1,'%')+
 `<div class="row"><label for="tint">${a.type<3?'Foliage colour':'Colour'}</label><input type="color" id="tint" value="${a.tint||baseColors[a.type]}"></div>
 <div class="palette">`+palettes.map((p,i)=>button(p.map(c=>'<b style="background:'+c+'"></b>').join(''),'color'+i,'','aria-label="'+['Original','Autumn','Coastal'][i]+'"')).join('')+
 '</div><p>First swatch restores original colours.</p>'+
 (a.type===8?button(fx?'Stop walk':'Preview walk · 5s','fx','outline wide'):a.type===7?'<hr><h3>Profile</h3>'+range('Base','base',a.base,10,115,1,'%')+range('Middle','middle',a.middle,10,115,1,'%')+range('Top','tip',a.tip,4,115,1,'%'):'')+
 `<details ${advanced||a.type===7?'open':''}><summary>Advanced controls</summary>`+
 (a.type===8?range('Tail length','tail',a.tail,45,130,1,'%'):a.type===7?range('Sides','sides',a.sides,3,20,1,'')+'<p>More sides add triangles and round the silhouette.</p>':
 `<div class="row">Shape number <input class="number" aria-label="Shape number" id="seed" type="number" min="0" max="99999" value="${a.seed}"></div><p>Repeat a number for the same shape variation.</p>`+button(icon('roll')+'Vary shape','shape','wide outline'))+
 '</details>'+button(icon('world')+(state.editing?'Apply to object':'Place in world'),'place','primary wide')+
 (state.editing?button('Cancel edit','cancel','wide'):'')
}
function worldPanel(){
 const p=selected(),k=state.layer
 return (p?`<span class="micro tint">Selected · Locked</span><h1>${names[p.asset.type]}</h1><p>Protected from layer shuffles.</p>`+
 button('Edit in Asset Studio','edit','primary wide')+button(tool==='move'?'Click a destination':'Move object','move','outline wide')+
 '<div class="row">'+button('Duplicate','copy','wide')+button('Delete','remove','wide')+'</div><hr>':
 tool==='place'?'<span class="micro tint">Placement brush</span><h1>'+names[state.asset.type]+'</h1><p>Click the ground to add a copy. Drag to pan. Escape finishes.</p>'+button('Done placing','select','outline wide')+'<hr>':'')+
 (state.blank?'<h2>Open terrain</h2><p>Place any object within the map. Select it to move, duplicate or edit.</p>':
 '<h3>Generated layers</h3>'+layers.map((l,i)=>button(`<i style="--accent:${colors[i]}"></i>${l}<span class="mono push">${counts[i]-state.hidden.filter(id=>{const t=fixtures.plan[id][0];return (t<3?0:t-2)===i}).length}</span>`,'layer'+i,'item '+(i===k?'active':''))).join('')+
 button(icon('roll')+'Shuffle '+layers[k].toLowerCase(),'reroll','wide outline')+
 `<details ${advanced?'open':''}><summary>Advanced controls</summary>
 <div class="row">Layout number <input aria-label="Layout number" id="layout" class="number" type="number" min="0" max="99999" value="${state.seeds[k]}"></div>
 <p>This number repeats the arrangement of ${layers[k].toLowerCase()}. Shuffle picks the next number. Your hand-placed objects stay put.</p></details>`)+
 '<hr>'+button('✦ Fireflies & animation','walk','wide outline')
}
function render(message){
 const homePage=page==='home',asset=page==='asset'
 $('home').hidden=!homePage;$('work').hidden=homePage
 $('tabs').innerHTML=['asset','world'].map(k=>button(icon(k)+(k==='asset'?'Asset':'World')+' Studio',k,page===k?'active':'')).join('')
 $('undo').disabled=homePage||!historyStack.length;$('undo').innerHTML=icon('undo')
 $('export').disabled=homePage;$('export').innerHTML=icon('export')+'Export…'
 toast(message||(homePage?'Local design study · Changes last until reload.':asset?'Drag to rotate. Use the colour square for a custom tint.':'Drag to pan · Scroll to zoom · Q / E to turn · Esc to select'))
 if(homePage){$('home').innerHTML=home();return}
 $('library').innerHTML='<h2>'+(asset?'Asset library':'Place objects')+'</h2>'+
 (asset?'':button('Walk inside','walk','primary wide')+button(icon('add')+'Current draft','place','outline wide')+'<p>Pick a brush and click the map.</p>')+list(asset?'type':'brush')
 document.querySelectorAll('.thumb').forEach((c,i)=>tree(c.getContext('2d'),initial(i),46,90,(i===8?32:i===3?24:i===4?28:68)/heights[i],.25))
 $('details').innerHTML=asset?assetPanel():worldPanel()
 $('details').querySelector('details')?.addEventListener('toggle',e=>advanced=e.target.open)
 $('top').innerHTML=asset?'<span class="tag">'+icon('asset')+' Shape preview</span>':
 '<div class="pill">'+button('Select','select',tool==='select'?'active':'')+button('Angled','explore',cam.pitch!==1?'active':'')+button('Plan','plan',cam.pitch===1?'active':'')+'</div>'
 $('top').innerHTML+='<div class="pill">'+(asset?'':button('↶','left','','aria-label="Turn left"')+button('↷','right','','aria-label="Turn right"'))+button('−','out','','aria-label="Zoom out"')+button(icon('frame'),'fit','','aria-label="Reset view"')+button('+','in','','aria-label="Zoom in"')+'</div>'
 $('bottom').innerHTML=asset?'<span class="tag" id="tris">'+facesFor(state.asset).length+' triangles</span><span class="tag">Drag to rotate</span>':
 '<span class="tag">'+(state.blank?'Blank terrain':'Fern Hollow')+' · '+((state.blank?0:1440)-state.hidden.length+state.placed.length)+' objects</span><span class="tag">'+(tool==='place'?'Place '+names[state.asset.type]:tool==='move'?'Move selected':'Pan / Select')+'</span>'
 cv.style.cursor=asset||tool==='select'?'grab':'crosshair'
 draw()
}
function dialog(title,content){
 $('sheet').innerHTML='<h1>'+title+'</h1>'+content
 $('modal').showModal()
}
function undo(){
 stopFx()
 if(!historyStack.length)return
 const old=historyStack.pop()
 state=old.state;page=old.page;tool='select';render('Last change undone.')
}
$('undo').onclick=undo
$('reset').onclick=()=>dialog('Reset this study?', '<p>This clears all temporary changes.</p>'+button('Reset','reset','wide primary'))
$('export').onclick=()=>dialog('Export preview','<p>This design study does not create files.</p>'+
 (page==='world'?button('Whole world · GLB','full','wide outline')+(selected()?button('Selected object · GLB','one','wide outline'):''):button('Current asset · GLB','one','wide outline')))
function switchProject(blank){
 if(blank!==state.blank){save();state={...fresh(blank),asset:state.asset};resetCam()}
 page='world';tool='select';render()
 if(!blank)openWalk()
}
function resetCam(){cam={x:0,z:0,yaw:0,pitch:.61,span:state.blank?52:30};zoom=1;angle=.25}
function zoomBy(factor){
 if(page==='asset')zoom=clamp(zoom*factor,.45,1.6)
 else cam.span=clamp(cam.span/factor,8,80)
 draw()
}
let effectTimer
function stopFx(){clearTimeout(effectTimer);fx=0}
function effect(){
 if(!fx||page==='home'||document.hidden||performance.now()>=fx){stopFx();render();return}
 draw();effectTimer=setTimeout(effect,85)
}
function promote(id){
 if(typeof id==='string'){
   const p=field().find(p=>p.id===id)
   state.hidden.push(Number(id.slice(1)))
   id=state.placed.length?Math.max(...state.placed.map(q=>q.id))+1:1
   state.placed.push({id,x:p.x,z:p.z,asset:{...initial(p.type),height:+p.height.toFixed(2)}})
 }
 state.selected=id
}
function placeAt(x,z){
 if(!valid(x,z)){toast('Choose open ground away from the path and clearing, or use Blank terrain.');return}
 save()
 if(tool==='move'&&selected()){Object.assign(selected(),{x,z});tool='select'}
 else {
   const id=Math.max(0,...state.placed.map(p=>p.id))+1
   state.placed.push({id,x,z,asset:{...state.asset}})
   state.selected=id
 }
 render('Locked copy placed. Escape finishes placement.')
}
function clickAt(x,y){
 if(tool==='place'||tool==='move'){placeAt(...ground(x,y));return}
 const found=hit.findLast(p=>Math.abs(x-p.x)<=Math.max(p.r,4)&&y<=p.y+(p.plan?p.r:4)&&y>=p.y-p.h)
 if(found){save();promote(found.id)}
 else state.selected=null
 render(found?'Selected object locked against shuffles. Undo restores its previous state.':'Select an object or pick a brush.')
}

document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 const i=Number(action.at(-1))
 if(!$('walk').hidden)closeWalk()
 if(action==='reset'){location.reload();return}
 if(action==='one'||action==='full'){
   $('sheet').innerHTML='<h1>'+(action==='one'?names[(page==='asset'?state.asset:selected().asset).type]:'Woodland')+'.glb</h1><p>'+(action==='one'?'One upright object centred at its base.':'Ground and individual named objects sharing meshes.')+'</p><p>Preview only · No file created</p>'
   return
 }
 if(action==='walk'){openWalk();return}
 if(action==='fx'){
   if(fx)stopFx()
   else{fx=performance.now()+5000;effect()}
   render();return
 }
 stopFx()
 if(action==='sample'||action==='blank'){
   if(state.blank!==(action==='blank')&&(state.placed.length||state.hidden.length||state.seeds.join()!=='16,31,80,43,9')){
     dialog('Switch project?','<p>The other map replaces your current layout. Undo restores it.</p>'+button('Switch','go'+action,'wide primary'));return
   }
   switchProject(action==='blank');return
 }
 if(action.startsWith('go')){$('modal').close();switchProject(action==='goblank');return}
 if(action==='in'||action==='out'){zoomBy(action==='in'?1.18:1/1.18);return}
 if(action==='fit'){resetCam();if(page==='world')cam.span=52}
 if(action==='left'||action==='right')cam.yaw+=action==='left'?-.35:.35
 if(action==='plan'){cam.pitch=1;cam.span=48;cam.x=cam.z=cam.yaw=0}
 if(action==='explore'){cam.pitch=.61;cam.span=30}
 if(action==='select')tool='select'
 if(['home','asset','world'].includes(action)){
   if(state.editing&&action!=='asset'){toast('Apply or cancel this object edit before switching.');return}
   page=action;tool='select'
 }
 if(action.startsWith('type')||action.startsWith('brush')){
   save();state.asset=initial(i);angle=i===8?.48:.25;zoom=1
   if(action.startsWith('brush')){tool='place';state.selected=null}
 }
 if(action.startsWith('color')){save();state.asset.palette=i;state.asset.tint=''}
 if(action==='shape'){save();state.asset.seed=(state.asset.seed+137)%100000}
 if(action.startsWith('layer')){state.layer=i;state.selected=null;tool='select'}
 if(action==='reroll'){save();state.seeds[state.layer]=(state.seeds[state.layer]+1)%100000}
 if(action==='edit'){
   zoom=1;angle=selected().asset.type===8?.48:.25;save();state.draft=state.asset;state.asset={...selected().asset};state.editing=true;page='asset';tool='select'
 }
 if(action==='place'||action==='cancel'){
   if(state.editing){
     save()
     if(action==='place')selected().asset={...state.asset}
     state.asset=state.draft;state.editing=false;tool='select'
   }else{tool='place';state.selected=null}
   page='world'
 }
 if(action==='copy'){state.asset={...selected().asset};tool='place';state.selected=null}
 if(action==='move')tool='move'
 if(action==='remove'){save();state.placed=state.placed.filter(p=>p.id!==state.selected);state.selected=null;tool='select'}
 render(tool==='place'?'Click the ground to place copies. Esc finishes.':undefined)
 if(action.startsWith('type')||action.startsWith('brush')||action==='edit')$('details').scrollTop=0
})
let beforeInput
document.addEventListener('input',e=>{
 const key=e.target.dataset.key
 if(!key&&e.target.id!=='tint')return
 beforeInput??=structuredClone(state)
 if(key){
   state.asset[key]=Number(e.target.value)
   $(key+'Out').value=e.target.value+e.target.dataset.unit
   $('tris').textContent=facesFor(state.asset).length+' triangles'
 }else state.asset.tint=e.target.value
 draw()
})
document.addEventListener('change',e=>{
 if(beforeInput){
   save();historyStack.at(-1).state=beforeInput;beforeInput=null;$('undo').disabled=false
 }
 if(e.target.id==='seed'||e.target.id==='layout'){
   save()
   const n=clamp(Math.floor(Number(e.target.value)||0),0,99999)
   if(e.target.id==='seed')state.asset.seed=n
   else state.seeds[state.layer]=n
   render()
 }
})
function pan(dx,dy){
 const [x,z]=ground(cv.clientWidth/2+dx,cv.clientHeight/2+dy)
 cam.x=clamp(x,-20,20);cam.z=clamp(z,-20,20)
}
document.addEventListener('keydown',e=>{
 if(!$('walk').hidden||e.target.tagName==='INPUT'||$('modal').open||page==='home')return
 const k=e.key.toLowerCase()
 if(e.ctrlKey&&k==='z'){e.preventDefault();undo();return}
 if(page!=='world')return
 if(k==='escape'){tool='select';render();return}
 if(!'wasdqe'.includes(k)||k.length!==1)return
 if(k==='q'||k==='e')cam.yaw+=k==='q'?-.13:.13
 else pan(k==='a'?-22:k==='d'?22:0,k==='w'?-22:k==='s'?22:0)
 schedule()
})
let pending=false
function schedule(){
 if(pending)return
 pending=true;setTimeout(()=>{pending=false;if(page!=='home')draw()},34)
}
cv.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY>0?.92:1.08)}
cv.onpointerdown=e=>{
 drag={x:e.clientX,y:e.clientY,moved:false}
 cv.setPointerCapture(e.pointerId)
}
cv.onpointermove=e=>{
 if(!drag)return
 const dx=drag.x-e.clientX,dy=drag.y-e.clientY
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 drag={x:e.clientX,y:e.clientY,moved:true}
 if(page==='asset')angle-=dx*.012
 else pan(dx,dy)
 schedule()
}
cv.onpointerup=e=>{
 if(drag&&!drag.moved&&page==='world')clickAt(e.offsetX,e.offsetY)
 drag=null
}
cv.onlostpointercapture=()=>drag=null
new ResizeObserver(()=>{if(page!=='home')draw()}).observe(cv)
render()
if(location.hash==='#walk'){page='world';render();openWalk()}
if(location.search==='?day')$('light').click()
if(location.search==='?build'){$('buildTab').click();$('light').click();choose(initial(3))}
if(location.search==='?sample'&&!$('walk').hidden){
 $('play').click()
 setTimeout(()=>console.info('POV sample '+JSON.stringify({progress,rendererReady:!!viewRenderer,
   glError:viewRenderer.error(),size:[$('view').width,$('view').height]})),6800)
}
if(location.search==='?check'){
 const test=document.createElement('script')
 test.src='check.js';document.body.append(test)
}
