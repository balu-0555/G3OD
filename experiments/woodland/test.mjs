import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {layers,scatter,terrain,build} from './world.mjs'
import {assets} from './geometry.mjs'
const recipe=JSON.parse(readFileSync(new URL('./recipe.json',import.meta.url)))
const {ground,elevation}=terrain(recipe.terrain)
const models=assets()
const baseline=build(recipe,elevation)
assert.deepEqual(build(JSON.parse(JSON.stringify(recipe)),elevation),baseline)
assert.equal(new Set(baseline.map(p=>p.name)).size,1440)
const matrix=layers.map((key,i)=>scatter(recipe,key,recipe.counts[i]))
const radius=models.map(m=>Math.max(...m.pos.flatMap((v,i)=>i%3===0?[Math.hypot(v,m.pos[i+2])]:[])))
console.log('Horizontal bounds',radius)
for(const p of matrix.flat())assert(p.radius>=radius[p.type]*p.scale)
for(let i=0;i<ground.pos.length;i+=9){
  const [a,b,c]=[0,1,2].map(j=>(ground.pos[i+j]+ground.pos[i+3+j]+ground.pos[i+6+j])/3)
  assert(Math.abs(elevation(a,c)-b)<1e-7)
}
// Independent reference check against all 80 path segments.
const path=Array.from({length:81},(_,j)=>{
  const z=j/2-20
  return [3.8*Math.sin(.25*z)+1.1*Math.sin(.41*z),z]
})
function safe(p){
  assert(Math.hypot(p.x,p.z)>=5+p.radius)
  for(let j=1;j<81;j++){
    const [x,z]=path[j-1],dx=path[j][0]-x
    const u=Math.max(0,Math.min(1,((p.x-x)*dx+.5*(p.z-z))/(dx*dx+.25)))
    assert(Math.hypot(x+u*dx-p.x,z+.5*u-p.z)>=1.5+p.radius)
  }
}
matrix.flat().forEach(safe)
for(const [i,key] of layers.entries()){
  assert.deepEqual(scatter(recipe,key,recipe.counts[i]-1),matrix[i].slice(0,-1))
  assert.deepEqual(scatter(recipe,key,0),[])
  for(let seed=100;seed<130;seed++){
    const changed={...recipe,[key]:seed}
    const next=scatter(changed,key,recipe.counts[i])
    assert.notDeepEqual(next,matrix[i])
    next.forEach(safe)
    if(seed===100){
      const world=build(changed,elevation)
      const unaffected=p=>!p.name.startsWith(key+'_')
      assert.deepEqual(world.filter(unaffected),baseline.filter(unaffected))
    }
  }
}
const raised=build(recipe,terrain(151).elevation)
const horizontal=p=>({...p,translation:[p.translation[0],0,p.translation[2]]})
assert.deepEqual(raised.map(horizontal),baseline.map(horizontal))
assert.notDeepEqual(raised,baseline)
console.log('PASS replay, unique IDs, radii, 12800 terrain centroids, 150 rerolls, five isolation checks, count prefixes, terrain reprojection')
