import {readFileSync} from 'node:fs'
const {sin,cos,PI,hypot}=Math
export function random(seed){
  let state=seed>>>0
  return ()=> {
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
}
export function geometry(name){
  const pos=[],normal=[],color=[]
  function face(a,b,c,hex){
    const [u,v,w]=b.map((q,i)=>q-a[i]),[x,y,z]=c.map((q,i)=>q-a[i])
    const n=[v*z-w*y,w*x-u*z,u*y-v*x],len=hypot(...n)
    if(!len)throw Error('Degenerate face '+name)
    const rgb=[16,8,0].map(s=>(((hex>>s)&255)/255)**2.2)
    for(const p of [a,b,c]){
      pos.push(...p)
      normal.push(...n.map(s=>s/len))
      color.push(...rgb)
    }
  }
  // Faceted sections with a shared vertical axis. Profiles run bottom to top.
  function lathe(x,z,profile,palette,sides=7,phase=0,aspect=1){
    const rings=profile.map(([h,r,lean=0],k)=>Array.from({length:sides},(_,j)=>{
      const a=phase+j*2*PI/sides+.13*k
      const radius=r*(1+.085*sin(5*j+phase))
      return [x+lean+cos(a)*radius,h,z+sin(a)*radius*aspect]
    }))
    for(let k=1;k<rings.length;k++)for(let i=0;i<sides;i++){
      const j=(i+1)%sides,lo=rings[k-1],hi=rings[k]
      if(profile[k-1][1])face(lo[i],hi[i],lo[j],palette[k-1])
      if(profile[k][1])face(hi[i],hi[j],lo[j],palette[k-1])
    }
  }
  return {name,pos,normal,color,face,lathe}
}
export function assets(){
  const linden=geometry('Linden')
  const raw=readFileSync(new URL('../grove/Linden.glb',import.meta.url))
  const offset=28+raw.readUInt32LE(12)
  const floats=new Float32Array(raw.buffer,raw.byteOffset+offset,(raw.length-offset)/4)
  for(const [i,key] of ['pos','normal','color'].entries())
    linden[key].push(...floats.subarray(i*floats.length/3,(i+1)*floats.length/3))
  const pine=geometry('Fir'),birch=geometry('Aspen')
  pine.lathe(0,0,[[-.22,.21],[1,.14],[4,.06]],[0x714334,0x854435])
  for(let i=0;i<4;i++){
    const h=.86+i*.93,r=1.37-.21*i
    pine.lathe(0,0,[[h,.1],[h+.2,r],[h+.64,r*.82],[h+2.1,0]],
      [0x173f3b,0x206054,[0x226354,0x2e7961,0x408962,0x64a165][i]],9,i*1.3)
  }
  birch.lathe(0,0,[[-.2,.17],[.35,.12],[3.5,.054,.13]],[0x685345,0xecd7af])
  for(let i=0;i<5;i++){
    const y=1.46+.41*i,r=.79-i*.055
    birch.lathe(.13+.34*cos(2.4*i),.34*sin(2.4*i),[[y,0],[y+.48,r],[y+1.18,r*.78],[y+1.78,0]],
      [0x985034,0xe58635,i===4?0xffdc65:0xffb53c],7,i)
  }
  const rock=geometry('Granite')
  rock.lathe(0,0,[[-.36,.85],[.12,1],[.64,.71,.15],[.75,0,.23]],
    [0x625668,0x837c81,0xb5a99a],7,.3,.79)
  const shrub=geometry('Hazel')
  for(let i=0;i<3;i++)shrub.lathe(.32*cos(i*2.1),.32*sin(i*2.1),
    [[-.12,0],[.23,.5],[.54,.34],[.8-i*.09,0]],[0x28624b,0x529646,0x99be4a],6,i)
  const grass=geometry('Sedge'),flower=geometry('Daisy')
  for(let i=0;i<9;i++){
    const a=i*2.4,x=.16*cos(a),z=.16*sin(a)
    grass.face([x-z*.35,-.05,z+x*.35],[x+z*.35,-.05,z-x*.35],[2*x,.25+.14*cos(i),2*z],
      [0x589338,0x98be42,0xd0cf59][i%3])
  }
  for(let i=0;i<3;i++){
    const x=.21*cos(i*2.1),z=.21*sin(i*2.1),h=.35+.12*i
    flower.lathe(x,z,[[-.05,.017],[h,.01]],[0x488148],3)
    flower.lathe(x,z,[[h-.04,0],[h,.108],[h+.041,.07],[h+.06,0]],
      [0xf3cd8b,0xfff9d6,0xffae14],5,i)
  }
  return [linden,pine,birch,rock,shrub,grass,flower]
}
