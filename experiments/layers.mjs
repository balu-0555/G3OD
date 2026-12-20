// Synthetic control experiment. Values stand in for placements, not rendered assets.
import {deepEqual, notDeepEqual} from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
const recipe = {version:1, seeds:{trees:11,rocks:22,bushes:33,grass:44}}
function stream(seed) {
  let x = seed
  return () => (x = (Math.imul(x,1664525) + 1013904223) >>> 0)
}
function generate(input, shared, extra) {
  const common = stream(1)
  return Object.fromEntries(Object.entries(input.seeds).map(([family,seed]) => {
    const draw = shared ? common : stream(seed)
    return [family, Array.from({length:50 + (family === 'trees' ? extra : 0)}, draw)]
  }))
}
const start = process.cpuUsage()
const before = generate(recipe,false,0)
deepEqual(before,generate(JSON.parse(JSON.stringify(recipe)),false,0))
const changed = generate({...recipe,seeds:{...recipe.seeds,bushes:34}},false,0)
notDeepEqual(before.bushes,changed.bushes)
for (const family of ['trees','rocks','grass']) deepEqual(before[family],changed[family])
notDeepEqual(generate(recipe,true,0).rocks,generate(recipe,true,1).rocks)
deepEqual(before.rocks,generate(recipe,false,1).rocks)
const json = JSON.stringify(recipe)
console.log(JSON.stringify({node:process.version,recipe,seedOnlyBytes:Buffer.byteLength(json),
  gzipBytes:gzipSync(json).length,replay:true,bushIsolation:true,
  extraTreeShiftsRocks:{shared:true,separate:false},cpuMicroseconds:process.cpuUsage(start),
  processPeakRssKiB:process.resourceUsage().maxRSS},null,2))
