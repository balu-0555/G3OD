// A tiny procedural pose study. Local axes run from tail to nose (+X), up (+Y).
function fox(a,phase=null){
 const faces=[]
 const stride=phase===null?0:Math.sin(phase)
 const bob=phase===null?0:.025*Math.cos(phase*2)
 const fur=0xe47732,cream=0xffe3b1,dark=0x402c31
 function emit(p,q,r,color,shade){
   const rgb=[16,8,0].map(s=>Math.round(((color>>s)&255)*shade))
   faces.push([...p,...q,...r].map(n=>n*1000).concat(rgb))
 }
 // Tapered elliptical sections along each articulated segment.
 function segment(p,q,r1,r2,color,sides=7){
   const theta=Math.atan2(q[1]-p[1],q[0]-p[0])
   function ring(c,r){
     return Array.from({length:sides},(_,i)=>{
       const t=i*2*Math.PI/sides,d=r*Math.cos(t)
       return [c[0]-d*Math.sin(theta),c[1]+d*Math.cos(theta),c[2]+r*Math.sin(t)]
     })
   }
   const A=ring(p,r1),B=ring(q,r2)
   for(let i=0;i<sides;i++){
     const j=(i+1)%sides,k=.85+.14*Math.cos(i*2*Math.PI/sides)
     emit(A[i],B[i],A[j],color,k);emit(A[j],B[i],B[j],color,k*.96)
     emit(p,A[i],A[j],color,.8);emit(q,B[j],B[i],color,.95)
   }
 }
 for(const front of [-1,1])for(const side of [-1,1]){
   const z=.115*side,step=front*side*stride
   const hip=[front*.31,.57+bob,z],knee=[front*.36+.09*step,.28+bob,z]
   const foot=[front*.34+.2*step,.05+(phase===null?0:.09*Math.max(0,front*side*Math.cos(phase))),z]
   segment(hip,knee,front>0?.087:.127,.055,fur,5)
   segment(knee,foot,.056,.042,dark,5)
   segment(foot,[foot[0]+.095,foot[1]-.008,z],.05,.039,dark,5)
 }
 const length=a.tail/100,T=[-.39,.56+bob,0],mid=[-.39-.4*length,.4+bob+.04*stride,0]
 segment(T,mid,.083,.155,fur)
 segment(mid,[-.39-.77*length,.52+.12*stride,0],.155,.012,cream)
 segment([-.4,.56+bob,0],[.33,.59+bob,0],.195,.21,fur,9)
 segment([.29,.57+bob,0],[.46,.83+bob,0],.214,.171,cream)
 segment([.265,.85+bob,0],[.58,.84+bob,0],.198,.227,fur,8)
 segment([.56,.81+bob,0],[.84,.78+bob,0],.168,.052,cream)
 segment([.81,.8+bob,0],[.88,.8+bob,0],.06,.035,dark,6)
 for(const s of [-1,1]){
   segment([.4,.98+bob,s*.128],[.35,1.26+bob,s*.16],.115,.008,fur,4)
   segment([.467,1.032+bob,s*.14],[.379,1.205+bob,s*.16],.055,.005,dark,4)
   segment([.57,.9+bob,s*.194],[.623,.9+bob,s*.196],.038,.03,0x221d23,6)
 }
 return faces
}
