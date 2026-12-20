// Run in the local mockup with ?check. Only the temporary page state changes.
function verify(){
 let checks=0
 function check(ok,name){if(!ok)throw Error(name);checks++}
 const click=k=>document.querySelector('[data-do="'+k+'"]').click()
 function fit(){
   for(const id of ['library','details','stage']){
     const el=$(id)
     check(el.scrollWidth<=el.clientWidth+1,'overflow '+id)
   }
 }
 fit()
 click('type1');click('color2');click('place')
 check(state.world&&state.view==='Plan','placement view')
 check(state.landmark.asset.type===1&&state.landmark.asset.palette===2,'copy')
 fit()
 const saved=JSON.stringify(state.landmark)
 click('layer2');click('reroll')
 check(state.seeds.join()==='16,31,81,43,9','isolated seed')
 check(JSON.stringify(state.landmark)===saved,'lock')
 $('undo').click()
 check(state.seeds[2]===80,'undo')
 click('Asset');click('type2');click('World')
 check(JSON.stringify(state.landmark)===saved,'draft independence')
 click('edit');click('type0');click('cancel')
 check(JSON.stringify(state.landmark)===saved&&state.asset.type===2,'cancel')
 click('edit');click('type0');click('place')
 check(state.asset.type===2&&state.landmark.asset.type===0,'apply and restore draft')
 check(!valid(0,0)&&!valid(track(12),12)&&valid(-8,5),'placement guards')
 $('export').click();click('one')
 check($('sheet').textContent.includes('Summer Linden.glb'),'selected export')
 $('modal').close()
 $('export').click();click('full')
 check($('sheet').textContent.includes('Fern Hollow.glb'),'world export')
 $('modal').close()
 click('Asset');click('place')
 check($('modal').open,'confirm replacement')
 $('modal').close()
 return checks
}
try{document.title='PASS '+verify()+' checks'}catch(e){document.title='FAIL '+e.message}
