import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const {sin,cos,PI,hypot,min,max}=Math
const rng = seed => () => (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
const shape=rng(271), paint=rng(491), layout=rng(62)
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=a=>a.map(x=>x/hypot(...a))
const offset=(a,b,k)=>a.map((x,i)=>x+k*b[i])
const xyz=[],norm=[],colors=[]
function face(a,b,c,hex) {
  const n=unit(cross(sub(b,a),sub(c,a)))
  const tint=.91+.16*paint()
  for(const p of [a,b,c]){
    xyz.push(...p)
    norm.push(...n)
    colors.push(...[16,8,0].map(s=>min(1,(((hex>>s)&255)/255)**2.2*tint)))
  }
}
function limb(a,b,r,t,sides=5){
  const axis=unit(sub(b,a)), u=unit(cross(axis,[0,0,1])), v=cross(axis,u)
  function ring(p,r){
    return Array.from({length:sides},(_,i)=>{
      const angle=2*PI*i/sides
      return offset(offset(p,u,r*cos(angle)),v,r*sin(angle))
    })
  }
  const lo=ring(a,r), hi=ring(b,t)
  if(a[1]===0) for(const p of lo)p[1]=0
  for(let i=0;i<sides;i++){
    const j=(i+1)%sides
    face(lo[i],lo[j],hi[i],0x915136)
    face(hi[i],lo[j],hi[j],0x995d3c)
    if(a[1]===0)face(a,lo[j],lo[i],0x643832)
  }
}
// Offset polygon rings give each crown a broad skirt and broken, sunlit top.
function crown([x,y,z],w,h,palette){
  const phase=shape()*PI, sides=7
  const ring=(dy,r,twist)=>Array.from({length:sides},(_,i)=>{
    const a=phase+i*2*PI/sides+twist, d=r*w*(.88+.22*shape())
    return [x+d*cos(a),y+h*(dy+.24*(shape()-.5)),z+d*sin(a)]
  })
  const low=ring(-.35,1,0),high=ring(.48,.78,.41)
  const top=[x+.09*w,y+h,z-.14*w],base=[x,y-h*.8,z]
  for(let i=0;i<sides;i++){
    const j=(i+1)%sides
    face(base,low[i],low[j],palette[0])
    face(low[i],high[i],low[j],palette[1])
    face(high[i],high[j],low[j],palette[2])
    face(high[i],top,high[j],palette[3])
  }
}
const deep=[0x155347,0x237459,0x429358,0x88b94d]
const mid=[0x246647,0x488e45,0x73af42,0xbcd855]
const gold=[0x4d843c,0x8cb539,0xbdd742,0xebe66a]
const bend=[.12,.83,.02],fork=[-.09,1.57,.03],peak=[.16,2.57,-.05]
limb([0,0,0],bend,.275,.154,8)
limb(bend,fork,.16,.138,7)
limb(fork,peak,.14,.09,6)
limb(peak,[.08,3.32,0],.094,.046)
for(let i=0;i<8;i++){
  const a=i*2.4+.25,d=1.12-.055*i, y=2.02+.157*i
  const joint=[d*.57*cos(a),y-.54,d*.57*sin(a)]
  const tip=[d*cos(a),y,d*sin(a)]
  limb(i<3?bend:i<6?fork:peak,joint,.079,.058)
  limb(joint,tip,.06,.026)
  crown(tip,.72+.13*shape(),.55+shape()*.13,i<3?deep:mid)
}
crown([.075,3.34,0],.89,.66,gold)
const count=xyz.length/3
const bounds=fn=>[0,1,2].map(i=>fn(...xyz.filter((_,j)=>j%3===i)))
assert.equal(bounds(max)[1],4)
assert.equal(bounds(min)[1],0)
assert([...xyz,...norm,...colors].every(Number.isFinite))
assert(count/3*200<=100000)
const bin=Buffer.concat([xyz,norm,colors].map(a=>Buffer.from(new Float32Array(a).buffer)))
const grove=Array.from({length:200},(_,i)=>{
  const angle=layout()*PI,s=.72+.34*layout()
  return {name:'Linden_'+String(i+1).padStart(3,'0'),mesh:0,
    translation:[(i%15-7+layout()*.48-.24)*2.62,0,(Math.floor(i/15)-6.5+layout()*.48-.24)*2.78],
    rotation:[0,sin(angle),0,cos(angle)],scale:[s,s,s]}
})
function exportGLB(name,nodes){
  const doc={asset:{version:'2.0',generator:'G3OD grove experiment'},scene:0,
    scenes:[{name, nodes:nodes.map((_,i)=>i)}],nodes,
    buffers:[{byteLength:bin.length}],
    bufferViews:[0,1,2].map(i=>({buffer:0,byteOffset:i*count*12,byteLength:count*12,target:34962})),
    accessors:[0,1,2].map(i=>({bufferView:i,componentType:5126,type:'VEC3',count,
      ...(!i?{min:bounds(min),max:bounds(max)}:{})})),
    materials:[{name:'LindenPigment',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}],
    meshes:[{name:'SummerLinden',primitives:[{material:0,attributes:{POSITION:0,NORMAL:1,COLOR_0:2}}]}]}
  const json=JSON.stringify(doc),chunk=Buffer.from(json.padEnd(Math.ceil(json.length/4)*4))
  const words=(...args)=>Buffer.from(new Uint32Array(args).buffer)
  const glb=Buffer.concat([words(0x46546c67,2,28+chunk.length+bin.length,chunk.length,0x4e4f534a),
    chunk,words(bin.length,0x004e4942),bin])
  writeFileSync(name+'.glb',glb)
  console.log(name,{triangles:count/3*nodes.length,bytes:glb.length})
}
exportGLB('Linden',[{name:'Linden',mesh:0}])
exportGLB('Grove',grove)
