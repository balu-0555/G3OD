import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
let hold
const server=createServer(async(req,res)=>{
  if(req.url==='/wait'){hold=res;return}
  if(req.url==='/report' && req.method==='POST'){
    let body=''
    for await(const piece of req) body+=piece
    const data=JSON.parse(body)
    if(data.error){console.error(data);process.exitCode=1}
    else{
      writeFileSync('webgl.json',JSON.stringify(data))
      console.log(JSON.stringify(data,(key,v)=>key==='intervals'?undefined:v))
    }
    res.end()
    hold?.end()
    server.close()
    return
  }
  if(!['/','/Grove.glb'].includes(req.url)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',req.url==='/'?'text/html':'model/gltf-binary')
  res.end(readFileSync(req.url==='/'?'bench.html':'Grove.glb'))
})
server.listen(0,'127.0.0.1',()=>{
  const browser=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
    '--headless=new','--no-first-run','--disable-sync','--disable-background-networking',
    '--user-data-dir='+mkdtempSync(join(tmpdir(),'grove-')),'--dump-dom',
    'http://127.0.0.1:'+server.address().port+'/'],{windowsHide:true,stdio:'ignore'})
  const timer=setTimeout(()=>{browser.kill();process.exit(1)},260000)
  browser.on('exit',()=>{clearTimeout(timer);if(server.listening)process.exit(1)})
})
