import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {assets} from './geometry.mjs'
import {terrain,build} from './world.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const recipe=JSON.parse(readFileSync('recipe.json'))
const {ground,elevation}=terrain(recipe.terrain)
const meshes=[...assets(),ground]
const nodes=[...build(recipe,elevation),{name:'Ground',mesh:7}]
const bufferViews=[],accessors=[],chunks=[]
let byteLength=0
function attribute(values,position=false){
  const a=Float32Array.from(values)
  if(!a.every(Number.isFinite))throw Error('Invalid coordinates')
  const view=bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:a.byteLength,target:34962})-1
  byteLength+=a.byteLength
  chunks.push(Buffer.from(a.buffer))
  const info={bufferView:view,componentType:5126,type:'VEC3',count:a.length/3}
  if(position){
    info.min=[Infinity,Infinity,Infinity]
    info.max=[-Infinity,-Infinity,-Infinity]
    a.forEach((x,i)=>{
      info.min[i%3]=Math.min(info.min[i%3],x)
      info.max[i%3]=Math.max(info.max[i%3],x)
    })
  }
  return accessors.push(info)-1
}
const doc={asset:{version:'2.0',generator:'G3OD woodland experiment'},scene:0,
  scenes:[{name:'Fern Hollow',nodes:nodes.map((_,i)=>i)}],nodes,bufferViews,accessors,
  materials:[{name:'Woodland',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}],
  meshes:meshes.map(m=>({name:m.name,primitives:[{material:0,attributes:{
    POSITION:attribute(m.pos,true),NORMAL:attribute(m.normal),COLOR_0:attribute(m.color)}}]})),
  buffers:[{byteLength}]}
const json=JSON.stringify(doc),chunk=Buffer.from(json.padEnd(Math.ceil(json.length/4)*4))
const words=(...args)=>Buffer.from(new Uint32Array(args).buffer)
const glb=Buffer.concat([words(0x46546c67,2,28+chunk.length+byteLength,chunk.length,0x4e4f534a),
  chunk,words(byteLength,0x004e4942),...chunks])
writeFileSync('Woodland.glb',glb)
const result={bytes:glb.length,placements:nodes.length-1,
  triangles:nodes.reduce((t,n)=>t+meshes[n.mesh].pos.length/9,0),
  counts:Object.fromEntries(meshes.map((m,i)=>[m.name,nodes.filter(n=>n.mesh===i).length]))}
console.log(result)
writeFileSync('scene.json',JSON.stringify(result,null,2)+'\n')
