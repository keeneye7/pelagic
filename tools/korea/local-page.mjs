// SPDX-License-Identifier: MIT
// Deterministic software WebGL 2 and WebGPU for local regression tests.
// One throw-away Chrome profile, one tab, no device permission or DevTools
// listener on the network. The suite never attaches to a personal browser.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {createServer} from 'vite'
import {koreaPlayer} from './play.mjs'

const chrome=process.env.CHROME_BIN||(process.platform==='darwin'?
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe':'chromium')
export const testGPU=process.env.PELAGIC_TEST_BACKEND==='webgpu'
export const softwareTitle=testGPU?'SwiftShader WebGPU':'SwiftShader WebGL 2'
export async function localPage(fn,{screens=process.env.PELAGIC_STILLS,built=false,gpu=testGPU}={}){
  const profile=await mkdtemp(join(tmpdir(),'pelagic-software-'))
  const vite=built?null:await createServer({server:{host:'127.0.0.1',port:0,open:false,hmr:false,watch:null},
    logLevel:'warn',clearScreen:false})
  let player
  const browser=spawn(chrome,['--headless=new','--use-gl=angle','--use-angle=swiftshader',
    ...(gpu?['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader',
      '--enable-features=Vulkan','--use-vulkan=swiftshader']:[]),
    '--enable-unsafe-swiftshader','--disable-default-apps','--disable-background-networking',
    '--disable-sync','--disable-extensions','--disable-component-update','--disable-prompt-on-repost',
    '--no-first-run','--no-default-browser-check','--no-startup-window','--disable-breakpad',
    '--disable-client-side-phishing-detection','--disable-dev-shm-usage','--num-raster-threads=1',
    '--user-data-dir='+profile,'--remote-debugging-pipe'],{stdio:['ignore','ignore','pipe','pipe','pipe']})
  const awaiting=new Map(),errors=[],messages=[]
  let last=0,raw='',gone=null,log=''
  browser.stderr.setEncoding('utf8').on('data',s=>log=(log+s).slice(-1900))
  function close(error){
    gone=error
    for(const item of awaiting.values())item.reject(error)
    awaiting.clear()
  }
  browser.on('error',close)
  browser.on('exit',code=>close(Error('Chrome closed ('+code+') '+log)))
  browser.stdio[4].setEncoding('utf8').on('data',chunk=>{
    raw+=chunk
    let k
    while((k=raw.indexOf('\0'))>=0){
      const data=JSON.parse(raw.slice(0,k))
      raw=raw.slice(k+1)
      const p=awaiting.get(data.id)
      if(p){
        awaiting.delete(data.id)
        if(data.error)p.reject(Error(data.error.message))
        else p.resolve(data.result)
      }else if(data.method==='Runtime.exceptionThrown'){
        const d=data.params.exceptionDetails
        errors.push(d.exception?.description??d.text)
      }else if(data.method==='Runtime.consoleAPICalled'){
        const d=data.params
        const msg=d.args.map(a=>a.description??a.value).join(' ')
        if(d.type==='error')errors.push(msg)
        else if(d.type==='warning')messages.push(msg.slice(0,200))
      }else if(data.method==='Network.responseReceived'){
        const {url,status}=data.params.response
        if(status>=400)errors.push(status+' '+url)
      }
    }
  })
  function send(method,params={},sessionId){
    if(gone)return Promise.reject(gone)
    const id=++last
    return new Promise((resolve,reject)=>{
      const expiry=setTimeout(()=>{awaiting.delete(id);reject(Error(method+' timed out '+log))},120000)
      awaiting.set(id,{resolve:x=>{clearTimeout(expiry);resolve(x)},reject:e=>{clearTimeout(expiry);reject(e)}})
      browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
    })
  }
  try{
    if(built)player=await koreaPlayer({port:0})
    else await vite.listen()
    const base='http://127.0.0.1:'+(built?player.server:vite.httpServer).address().port
    const {targetId}=await send('Target.createTarget',{url:'about:blank'})
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
    const call=(method,params)=>send(method,params,sessionId)
    await call('Runtime.enable')
    await call('Network.enable')
    await call('Page.enable')
    const tier=Number(process.env.PELAGIC_TIER)
    const quality=[0,1,2,3].includes(tier)?tier:1
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`
      // Do not request a hardware adapter during an automated audit.
      if(!${gpu})Object.defineProperty(navigator,'gpu',{value:undefined})
      else if(navigator.gpu){
        const api=navigator.gpu,request=api.requestAdapter.bind(api)
        api.requestAdapter=async init=>{
          const adapter=await request({...init,forceFallbackAdapter:true})
          if(adapter?.info?.architecture!=='swiftshader')throw Error('SwiftShader required')
          if(${process.env.PELAGIC_TEST_LIMITS==='minimum'}){
            const native=adapter.requestDevice.bind(adapter)
            adapter.requestDevice=desc=>native({...desc,requiredFeatures:[],
              requiredLimits:{...desc?.requiredLimits,maxVertexBuffers:8}})
          }
          return adapter
        }
      }
      if(location.origin==='${base}'){
        localStorage.setItem('pelagic.settings.v1',JSON.stringify({
          language:'en',sound:false,quality:${quality},reduced:true,collect:false
        }))
        // Hold the public demo between explicitly requested fixed-time steps.
        if(!${built}){
          let game
          Object.defineProperty(window,'lab',{configurable:true,get(){return game},
            set(v){game=v;game.fixed=true}})
        }
      }`})
    const evaluate=async expression=>{
      const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true})
      if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text)
      return result.result.value
    }
    const clean=()=>{
      if(errors.length)throw Error(errors.splice(0,3).join('\n').slice(0,4500))
    }
    async function wait(test,attempts=420){
      for(let n=0;n<attempts;n++){
        clean()
        if(await evaluate('Boolean('+test+')'))return
        await delay(75)
      }
      throw Error('Did not reach '+test+' '+await evaluate('document.body.innerText.slice(-310)'))
    }
    const run=(fn,...args)=>evaluate('('+fn.toString()+')(...'+JSON.stringify(args)+')')
    const resize=async (width,height)=>{
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
      await evaluate('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
    }
    async function open(query){
      await call('Page.navigate',{url:base+'/?'+query+(gpu?'&software=1':'')})
      if(built)await wait('document.querySelector(".kr-hub") || document.querySelector(".route-pick") || document.querySelector("[data-action=routes]")',820)
      else await wait('window.lab&&window.lab.fixed')
      await wait('!window.pelagicError')
      if(gpu){
        await requireBackend()
        clean()
        return
      }
      const software=await evaluate(`(()=>{
        const gl=document.querySelector('#ride').getContext('webgl2')
        const ext=gl.getExtension('WEBGL_debug_renderer_info')
        return gl instanceof WebGL2RenderingContext && ext && /SwiftShader/.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      })()`)
      if(!software)throw Error('Software WebGL 2 required')
      clean()
    }
    async function requireBackend(){
      const renderer=await evaluate('document.querySelector("#ride")?.dataset.renderer')
      if(renderer!==(gpu?'webgpu':'webgl2'))throw Error('Unexpected renderer '+renderer+' '+messages.slice(-2))
    }
    async function still(name,clip){
      clean()
      if(testGPU&&await evaluate('!!document.querySelector("#ride")?.dataset.renderer'))await requireBackend()
      if(!screens)return
      if(!/^[A-Za-z0-9_-]+$/.test(name))throw Error('Invalid still name')
      await mkdir(screens,{recursive:true})
      const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,clip})
      await writeFile(resolve(screens,name+'.png'),Buffer.from(data,'base64'))
    }
    const result=await fn({open,run,resize,wait,still,evaluate,clean,call,messages,base,requireBackend})
    if(testGPU&&await evaluate('!!document.querySelector("#ride")?.dataset.renderer'))await requireBackend()
    clean()
    return result
  }finally{
    try{
      if(browser.pid&&!gone){
        const exited=once(browser,'exit')
        await send('Browser.close').catch(()=>{})
        await Promise.race([exited,delay(3000,0,{ref:false})])
        if(browser.exitCode===null&&!gone)browser.kill()
      }
    }finally{
      // A stopped process may leave inherited debugging-pipe handles
      // open. All calls finished above. Do not wait on those descriptors.
      for(const pipe of browser.stdio)pipe?.destroy()
      if(vite)await vite.close()
      if(player?.server)await new Promise(done=>player.server.close(done))
      await rm(profile,{force:true,recursive:true,maxRetries:5})
    }
  }
}
