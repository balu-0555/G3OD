import {random,geometry} from './geometry.mjs'
const {hypot,sin,cos,floor,min,max,abs}=Math
export const layers=['trees','rocks','shrubs','grass','flowers']
const track=z=>3.8*sin(.25*z)+1.1*sin(.41*z)
const path=Array.from({length:81},(_,i)=>[track(i/2-20),i/2-20])
export function clearance(x,z){
  let gap=hypot(x,z)-5
  for(let i=max(0,floor(2*z+40)-10);i<min(80,2*z+51);i++){
    const [a,b]=path[i],dx=path[i+1][0]-a
    const t=min(1,max(0,((x-a)*dx+(z-b)*.5)/(dx*dx+.25)))
    gap=min(gap,hypot(x-a-t*dx,z-b-t*.5)-1.5)
  }
  return gap
}
export function terrain(seed){
  const rand=random(seed),phase=rand()*6.28
  const ground=geometry('Meadow')
  // Keep the trail at columns 38..42 and taper the deformation to zero at the boundary.
  function gridX(i,j){
    const z=j/2-20, center=track(z), u=i/2-20
    const width=1.02*hypot(1,.95*cos(.25*z)+.451*cos(.41*z))
    if(abs(u)<=1)return center+u*width
    const edge=center+Math.sign(u)*width
    return edge+(Math.sign(u)*20-edge)*(abs(u)-1)/19
  }
  const grid=Array.from({length:81},(_,i)=>Array.from({length:81},(_,j)=>{
    const z=j/2-20,x=gridX(i,j)
    const y=(.68*sin(x*.34+phase)*cos(.26*z)+.22*sin(.76*z+.21*x)+.0028*(x*x+z*z))
      *min(1,hypot(x,z)/7)
    return [x,y,z]
  }))
  const moss=[0x80a853,0x91b353,0xa5bb56,0x749d52]
  for(let i=0;i<80;i++)for(let j=0;j<80;j++){
    const x=i/2-19.75,z=j/2-19.75
    const d=abs(x)
    const patch=sin(x*.69+z*.48)+cos(z*.76-x*.31)+.53*sin(x*1.51)
    const tint=d<1?(rand()<.65?0xd9ac6d:0xe0b877):
      d<1.26?0xbcb65b:moss[patch>1?3:patch< -1?2:rand()<.64?0:1]
    ground.face(grid[i][j],grid[i][j+1],grid[i+1][j],tint)
    ground.face(grid[i+1][j],grid[i][j+1],grid[i+1][j+1],tint)
  }
  // Sample the actual triangle under the pivot, not the underlying analytic wave.
  function elevation(x,z){
    const b=2*z+40,j=floor(b),v=b-j
    const edge=i=>grid[i][j][0]*(1-v)+grid[i][j+1][0]*v
    let i=0
    while(i<79&&edge(i+1)<x)i++
    const diagonal=grid[i+1][j][0]*(1-v)+grid[i][j+1][0]*v
    const u=x<=diagonal?(x-edge(i))/(grid[i+1][j][0]-grid[i][j][0]):
      1-(edge(i+1)-x)/(grid[i+1][j+1][0]-grid[i][j+1][0])
    const h=grid[i][j][1],r=grid[i+1][j][1],s=grid[i][j+1][1],t=grid[i+1][j+1][1]
    return u+v<=1?h+(r-h)*u+(s-h)*v:t+(s-t)*(1-u)+(r-t)*(1-v)
  }
  return {ground,elevation}
}
export function scatter(recipe,layer,count){
  const index=layers.indexOf(layer),rand=random(recipe[layer]),points=[]
  // Reserve stable outcrops independently of the rock and vegetation streams.
  const outcrop=(x,z)=>sin(.55*x+.2*z)+cos(.6*z-.13*x)
  for(let id=0;points.length<count && id<15000;id++){
    const x=rand()*39-19.5,z=rand()*39-19.5
    const scale=[.76,.35,.61,.57,.65][index]+rand()*[.62,.68,.81,.87,.6][index]
    const yaw=rand()*Math.PI
    const type=index===0?(z< -7||x< -10?1:rand()<.22?2:rand()<.38?1:0):index+2
    const radius=[1.96,1.54,1.28,1.13,.9,.36,.34][type]*scale
    if(max(abs(x),abs(z))+radius>=20||clearance(x,z)<radius)continue
    const band=outcrop(x,z)
    if(index===0&&band>1.03 || index===1&&band<1.46)continue
    const patch=sin(x*.73+z*.39)+cos(.83*z-x*.21)
    if(index>=2 && patch<(index===4?.84:-.32) && rand()<.88)continue
    const spacing=index===0?2.1:index===1?.98:index===2?.91:.24
    if(points.some(p=>(x-p.x)**2+(z-p.z)**2<(spacing*(p.scale+scale)/2)**2))continue
    points.push({id:layer+'_'+id,x,z,scale,yaw,type,radius})
  }
  if(points.length<count)throw Error('Unsatisfied '+layer+' '+points.length+'/'+count)
  return points
}
export function build(recipe,elevation){
  return layers.flatMap((layer,i)=>scatter(recipe,layer,recipe.counts[i])).map(p=>({
    name:p.id,mesh:p.type,translation:[p.x,elevation(p.x,p.z),p.z],
    rotation:[0,sin(p.yaw),0,cos(p.yaw)],scale:Array(3).fill(p.scale)
  }))
}
