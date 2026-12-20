// Design-time snapshot only. No generator runs in the mockup.
import {assets} from '../experiments/woodland/geometry.mjs'
import {build} from '../experiments/woodland/world.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const recipe=JSON.parse(readFileSync(new URL('../experiments/woodland/recipe.json',import.meta.url)))
const meshes=assets().slice(0,3).map(m=>{
  const faces=[]
  for(let i=0;i<m.pos.length;i+=9){
    const points=m.pos.slice(i,i+9).map(n=>Math.round(n*1000))
    const rgb=m.color.slice(i,i+3).map(n=>Math.round(n**(1/2.2)*255))
    faces.push([...points,...rgb])
  }
  return faces
})
const plan=build(recipe,()=>0).filter(n=>n.mesh<=4).map(n=>
  [n.mesh,...[n.translation[0],n.translation[2],n.scale[0]].map(v=>Math.round(v*100))])
writeFileSync(new URL('fixtures.js',import.meta.url),'const fixtures='+JSON.stringify({meshes,plan})+';\n')
