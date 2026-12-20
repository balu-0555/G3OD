import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const run=file=>execFileSync(process.execPath,[file],{stdio:'inherit'})
run('test.mjs')
const digest=()=>{
  run('make.mjs')
  const file=readFileSync('Woodland.glb')
  assert.equal(file.readUInt32LE(0),0x46546c67)
  assert.equal(file.readUInt32LE(8),file.length)
  const gltf=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  assert.equal(gltf.nodes.length,1441)
  assert.equal(gltf.meshes.length,8)
  assert.equal(gltf.buffers.length,1)
  assert(!gltf.buffers[0].uri)
  return createHash('sha256').update(file).digest('hex')
}
const a=digest()
assert.equal(digest(),a)
console.log('PASS two byte-identical exports',a)
